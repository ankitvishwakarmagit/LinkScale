
import { Request, Response } from "express";
import { getDashboardOverview } from "../services/dashboard.service";

export async function getDashboardOverviewController(
  req: Request,
  res: Response
) {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const overview = await getDashboardOverview(userId);

    return res.status(200).json({
      success: true,
      data: overview,
    });
  } catch (error) {
    console.error("Dashboard overview failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard overview",
    });
  }
}
