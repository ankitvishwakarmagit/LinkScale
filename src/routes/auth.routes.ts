
import { Router } from "express";
import {
  register,
  verifySignup,
  login,
} from "../controllers/auth.controller";
import { authenticateToken } from "../middleware/auth.middleware";
import { getCurrentUser } from "../controllers/auth.controller";

const router = Router();

router.post("/register", register);
router.post("/verify-signup", verifySignup);
router.post("/login", login);
router.get("/me", authenticateToken, getCurrentUser);

export default router;
