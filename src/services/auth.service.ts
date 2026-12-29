
import bcrypt from "bcryptjs";
import { pool } from "../config/database";
import jwt from "jsonwebtoken";

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<{ userId: string; token: string }> {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (
    !normalizedName ||
    normalizedName.length > 100 ||
    !normalizedEmail ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
    Buffer.byteLength(password, "utf8") < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new Error("Invalid signup details");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [normalizedName, normalizedEmail, passwordHash]
    );

    const userId = String(result.rows[0].id);
    const token = generateAccessToken(userId);

    return { userId, token };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new Error("Email already registered");
    }

    throw error;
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