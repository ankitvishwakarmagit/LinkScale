import { Router } from "express";
import { checkDatabase } from "../controllers/db-health.controller";

const router = Router();

router.get("/", checkDatabase);

export default router;