import { Router } from "express";
import { getAnalyticsController } from "../controllers/analytics.controller";
import { getAnalyticsMetricsController } from "../controllers/analytics-metrics.controller";
import { authenticateToken } from "../middleware/auth.middleware";

const router = Router();

router.get("/metrics", authenticateToken, getAnalyticsMetricsController);
router.get("/:shortCode", authenticateToken, getAnalyticsController);

export default router;