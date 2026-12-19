
import { Router } from "express";
import {
  createUrlController,
  getUrlController,
  deactivateUrlController,
} from "../controllers/url.controller";

const router = Router();

router.post("/", createUrlController);

router.patch(
  "/:shortCode/deactivate",
  deactivateUrlController
);

router.get("/:shortCode", getUrlController);

export default router;
