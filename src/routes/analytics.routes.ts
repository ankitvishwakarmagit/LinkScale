
import { Router } from "express";
import { getAnalyticsController } from "../controllers/analytics.controller";

const router = Router();

router.get("/:shortCode", getAnalyticsController);

export default router;
