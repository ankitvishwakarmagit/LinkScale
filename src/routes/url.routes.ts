
import { Router } from "express";
import {
  createUrlController,
  getUrlController,
  deactivateUrlController,
} from "../controllers/url.controller";

import { createUrlRateLimiter } from "../middleware/rate-limiter";

const router = Router();

router.post("/", createUrlRateLimiter, createUrlController);

router.patch(
  "/:shortCode/deactivate",
  deactivateUrlController
);

router.get("/:shortCode", getUrlController);

export default router;
