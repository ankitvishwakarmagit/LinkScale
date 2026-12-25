
import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware";
import { getDashboardOverviewController } from "../controllers/dashboard.controller";

const router = Router();

router.get(
  "/overview",
  authenticateToken,
  getDashboardOverviewController
);

export default router;
