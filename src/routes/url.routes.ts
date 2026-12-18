
import { Router } from "express";
import {
  createUrlController,
  getUrlController,
} from "../controllers/url.controller";

const router = Router();

router.post("/", createUrlController);
router.get("/:shortCode", getUrlController);

export default router;