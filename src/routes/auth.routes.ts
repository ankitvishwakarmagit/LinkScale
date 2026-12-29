
import { Router } from "express";
import {
  register,
  login,
  getCurrentUser,
} from "../controllers/auth.controller";
import { authenticateToken } from "../middleware/auth.middleware";
import {
  registerRateLimiter,
  loginRateLimiter,
} from "../middleware/rate-limiter";

const router = Router();

router.post("/register", registerRateLimiter, register);
router.post("/login", loginRateLimiter, login);
router.get("/me", authenticateToken, getCurrentUser);

export default router;