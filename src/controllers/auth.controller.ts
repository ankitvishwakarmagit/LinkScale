
import { Request, Response } from "express";
import {
  registerUser,
  verifySignup as verifySignupService,
  generateAccessToken,
  loginUser,
} from "../services/auth.service";

export async function register(req: Request, res: Response) {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid signup details",
      });
    }

    const result = await registerUser(name, email, password);

    if (result === "cooldown") {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting another OTP",
      });
    }

    // Same response for new and already-registered emails.
    return res.status(200).json({
      success: true,
      message: "If eligible, a verification OTP has been sent.",
    });
  } catch (error) {
  console.error("Signup error:", error);

  if (error instanceof Error && error.message === "Invalid signup details") {
    return res.status(400).json({
      success: false,
      message: "Name must be valid and password must contain 8–72 bytes.",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Unable to process signup",
  });
}
}

export async function verifySignup(req: Request, res: Response) {
  try {
    const { email, otp } = req.body;

    if (
      typeof email !== "string" ||
      typeof otp !== "string" ||
      !/^\d{4}$/.test(otp)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email and four-digit OTP are required",
      });
    }

    const result = await verifySignupService(email, otp);

    if (result.status === "expired") {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please register again.",
      });
    }

    if (result.status !== "verified") {
      return res.status(400).json({
        success: false,
        message: "Invalid verification request or OTP",
      });
    }

    const token = generateAccessToken(result.userId);

    return res.status(201).json({
      success: true,
      message: "Email verified and account created",
      data: {
        userId: result.userId,
        token,
      },
    });
  } catch (error) {
    console.error("OTP verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify signup",
    });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const result = await loginUser(email, password);

    if (!result) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        userId: result.userId,
        token: result.token,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process login",
    });
  }
}



export async function getCurrentUser(
  req: Request,
  res: Response
) {
  try {
    const { pool } = await import("../config/database.js");

    const result = await pool.query(
      `SELECT id, name, email, created_at
       FROM users
       WHERE id = $1`,
      [req.user?.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve user profile",
    });
  }
}
