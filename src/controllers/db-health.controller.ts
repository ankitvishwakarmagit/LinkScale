import { Request, Response } from "express";
import { pool } from "../config/database";

export async function checkDatabase(
  req: Request,
  res: Response
) {
  try {
    const result = await pool.query("SELECT NOW()");

    res.status(200).json({
      success: true,
      message: "Database connected",
      databaseTime: result.rows[0].now,
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(503).json({
      success: false,
      message: "Database unavailable",
    });
  }
}