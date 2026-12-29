
import { Request, Response } from "express";
import {
  registerUser,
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

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        userId: result.userId,
        token: result.token,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "Invalid signup details") {
        return res.status(400).json({
          success: false,
          message: "Please provide valid signup details. Password must contain 8–72 bytes.",
        });
      }

      if (error.message === "Email already registered") {
        return res.status(409).json({
          success: false,
          message: "An account with this email already exists.",
        });
      }
    }

    console.error("Signup error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create account",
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