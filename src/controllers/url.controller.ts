
import { Request, Response } from "express";
import {
  createUrl,
  getUrlByShortCode,
  deactivateUrl,
} from "../services/url.service";
import { deleteCachedUrl } from "../services/cache.service";
import { isValidHttpUrl } from "../utils/validate-url";

export async function createUrlController(
  req: Request,
  res: Response
) {
  try {
    const { originalUrl } = req.body;

    if (!isValidHttpUrl(originalUrl)) {
      return res.status(400).json({
        success: false,
        message: "A valid HTTP or HTTPS URL is required",
      });
    }

    const url = await createUrl(originalUrl);

    return res.status(201).json({
      success: true,
      data: url,
    });
  } catch (error) {
    console.error("URL creation failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create URL",
    });
  }
}

export async function getUrlController(
  req: Request,
  res: Response
) {
  try {
    const shortCode = req.params.shortCode;

    if (typeof shortCode !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid short code",
      });
    }

    const url = await getUrlByShortCode(shortCode);

    if (!url) {
      return res.status(404).json({
        success: false,
        message: "URL not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: url,
    });
  } catch (error) {
    console.error("URL retrieval failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve URL",
    });
  }
}

// Deactivate URL and invalidate Redis cache
export async function deactivateUrlController(
  req: Request,
  res: Response
) {
  try {
    const shortCode = req.params.shortCode;

    if (typeof shortCode !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid short code",
      });
    }

    const url = await deactivateUrl(shortCode);

    if (!url) {
      return res.status(404).json({
        success: false,
        message: "URL not found",
      });
    }

    try {
      await deleteCachedUrl(shortCode);
    } catch (error) {
      console.error("Redis cache invalidation failed:", error);

      return res.status(503).json({
        success: false,
        message:
          "URL deactivated in database, but cache invalidation failed. Retry cache invalidation.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "URL deactivated successfully",
    });
  } catch (error) {
    console.error("URL deactivation failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate URL",
    });
  }
}
