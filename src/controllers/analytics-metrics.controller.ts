
import { Request, Response } from "express";
import { getAnalyticsMetrics } from "../services/analytics.metrics";

export function getAnalyticsMetricsController(
  req: Request,
  res: Response
) {
  return res.status(200).json({
    success: true,
    data: getAnalyticsMetrics(),
  });
}
