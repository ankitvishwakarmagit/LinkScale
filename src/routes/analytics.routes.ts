
import { Router } from "express";
import { getAnalyticsController } from "../controllers/analytics.controller";
import { getAnalyticsMetricsController } from "../controllers/analytics-metrics.controller";

const router = Router();

router.get("/metrics", getAnalyticsMetricsController);
router.get("/:shortCode", getAnalyticsController);

export default router;
