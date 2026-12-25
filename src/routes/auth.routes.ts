
import { Router } from "express";
import {
  register,
  verifySignup,
  login,
  getCurrentUser,
} from "../controllers/auth.controller";
import { authenticateToken } from "../middleware/auth.middleware";
import {
  registerRateLimiter,
  verifySignupRateLimiter,
  loginRateLimiter,
} from "../middleware/rate-limiter";

const router = Router();

router.post("/register", registerRateLimiter, register);
router.post("/verify-signup", verifySignupRateLimiter, verifySignup);
router.post("/login", loginRateLimiter, login);

router.get("/me", authenticateToken, getCurrentUser);

export default router;
