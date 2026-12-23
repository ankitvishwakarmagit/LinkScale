
import bcrypt from "bcryptjs";
import { pool } from "../config/database";
import jwt from "jsonwebtoken";

import { sendVerificationOtp } from "./email.service";
import { generateOtp, hashOtp, verifyOtp } from "../utils/otp";

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<"sent" | "already_registered" | "cooldown"> {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (
    !normalizedName ||
    normalizedName.length > 100 ||
    !normalizedEmail ||
    Buffer.byteLength(password, "utf8") < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new Error("Invalid signup details");
  }

  // Do not create another pending signup for an existing user.
  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [normalizedEmail]
  );

  if (existingUser.rows.length > 0) {
    return "already_registered";
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const otp = generateOtp();
  const otpHash = hashOtp(otp);

  // Insert a new pending signup, or update an old one
  // only when the 60-second resend cooldown has passed.
  const result = await pool.query(
    `INSERT INTO signup_verifications
       (name, email, password_hash, otp_hash, expires_at, last_sent_at)
     VALUES ($1, $2, $3, $4, NOW() + INTERVAL '5 minutes', NOW())
     ON CONFLICT (email)
     DO UPDATE SET
       name = EXCLUDED.name,
       password_hash = EXCLUDED.password_hash,
       otp_hash = EXCLUDED.otp_hash,
       attempts = 0,
       expires_at = EXCLUDED.expires_at,
       last_sent_at = NOW()
     WHERE signup_verifications.last_sent_at
       <= NOW() - INTERVAL '60 seconds'
     RETURNING id`,
    [normalizedName, normalizedEmail, passwordHash, otpHash]
  );

  if (result.rowCount === 0) {
    return "cooldown";
  }

  try {
    await sendVerificationOtp(normalizedEmail, otp);
  } catch (error) {
    // Remove this pending request if email delivery fails.
    await pool.query(
      `DELETE FROM signup_verifications
       WHERE email = $1 AND otp_hash = $2`,
      [normalizedEmail, otpHash]
    );

    throw error;
  }

  return "sent";
}



export async function verifySignup(
  email: string,
  otp: string
): Promise<
  | { status: "verified"; userId: string }
  | { status: "invalid" }
  | { status: "expired" }
  | { status: "already_registered" }
> {
  const normalizedEmail = email.trim().toLowerCase();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the pending signup to prevent concurrent verification.
    const result = await client.query(
      `SELECT id, name, email, password_hash,
              otp_hash, attempts, expires_at
       FROM signup_verifications
       WHERE email = $1
       FOR UPDATE`,
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return { status: "invalid" };
    }

    const signup = result.rows[0];

    // Check OTP expiry.
    if (new Date(signup.expires_at).getTime() <= Date.now()) {
      await client.query(
        "DELETE FROM signup_verifications WHERE id = $1",
        [signup.id]
      );

      await client.query("COMMIT");
      return { status: "expired" };
    }

    // Enforce the maximum of five attempts.
    if (signup.attempts >= 5) {
      await client.query("ROLLBACK");
      return { status: "invalid" };
    }

    // Verify the supplied OTP.
    if (!verifyOtp(otp, signup.otp_hash)) {
      await client.query(
        `UPDATE signup_verifications
         SET attempts = attempts + 1
         WHERE id = $1`,
        [signup.id]
      );

      await client.query("COMMIT");
      return { status: "invalid" };
    }

    // Create the actual user only after successful verification.
    const userResult = await client.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [signup.name, signup.email, signup.password_hash]
    );

    const userId = String(userResult.rows[0].id);

    // Remove the pending signup.
    await client.query(
      "DELETE FROM signup_verifications WHERE id = $1",
      [signup.id]
    );

    await client.query("COMMIT");

    return { status: "verified", userId };
  } catch (error) {
    await client.query("ROLLBACK");

    // Handle a duplicate email safely.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return { status: "already_registered" };
    }

    throw error;
  } finally {
    client.release();
  }
}



export function generateAccessToken(userId: string): string {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN;

  if (!secret || !expiresIn) {
    throw new Error("JWT configuration is incomplete");
  }

  return jwt.sign(
    { userId },
    secret,
    {
      algorithm: "HS256",
      expiresIn: expiresIn as jwt.SignOptions["expiresIn"],
    }
  );
}


export async function loginUser(
  email: string,
  password: string
): Promise<{ userId: string; token: string } | null> {
  const normalizedEmail = email.trim().toLowerCase();

  const result = await pool.query(
    `SELECT id, password_hash
     FROM users
     WHERE email = $1`,
    [normalizedEmail]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const user = result.rows[0];

  const passwordMatches = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!passwordMatches) {
    return null;
  }

  const userId = String(user.id);
  const token = generateAccessToken(userId);

  return { userId, token };
}
