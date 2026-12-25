
import { Request, Response } from "express";
import { pool } from "../config/database";
import { getUrlAnalytics } from "../services/analytics.service";

export async function getAnalyticsController(
  req: Request,
  res: Response
) {
  const shortCode = req.params.shortCode;
  const userId = req.user?.id;

  if (typeof shortCode !== "string") {
    return res.status(400).json({
      success: false,
      message: "Invalid short code",
    });
  }

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const urlResult = await pool.query(
      `SELECT short_code, original_url, is_active
       FROM urls
       WHERE short_code = $1
         AND user_id = $2`,
      [shortCode, userId]
    );

    if (urlResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Short URL not found",
      });
    }

    const url = urlResult.rows[0];
    const analytics = await getUrlAnalytics(shortCode);

    return res.status(200).json({
      success: true,
      data: {
        shortCode,
        originalUrl: url.original_url,
        isActive: url.is_active,
        totalClicks: Number(analytics?.total_clicks ?? 0),
        lastClickedAt: analytics?.last_clicked_at ?? null,
      },
    });
  } catch (error) {
    console.error("Analytics retrieval failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve URL analytics",
    });
  }
}
