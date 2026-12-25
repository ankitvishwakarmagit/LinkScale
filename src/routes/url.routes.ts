
import { Router } from "express";
import {
  createUrlController,
  getUrlController,
  deactivateUrlController,
} from "../controllers/url.controller";
import { authenticateToken } from "../middleware/auth.middleware";

import { createUrlRateLimiter } from "../middleware/rate-limiter";

const router = Router();

router.post(
  "/",
  authenticateToken,
  createUrlRateLimiter,
  createUrlController
);

router.patch(
  "/:shortCode/deactivate",
  authenticateToken,
  deactivateUrlController
);

router.get("/:shortCode", authenticateToken, getUrlController);

export default router;
