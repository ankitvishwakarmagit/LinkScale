import { Request, Response } from "express";
import { getUrlByShortCode } from "../services/url.service";
import { getCachedUrl, setCachedUrl } from "../services/cache.service";
import { isValidHttpUrl } from "../utils/validate-url";
import { recordClickEvent } from "../services/analytics.service";
import { getUrlForRedirect } from "../services/url.service";

export async function redirectController(req: Request, res: Response) {
  const shortCode = req.params.shortCode;

  if (typeof shortCode !== "string") {
    return res.status(400).json({
      message: "Invalid short code",
    });
  }

  try {
    let url = null;

    // Step 1: Check Redis first
    try {
      url = await getCachedUrl(shortCode);
    } catch (error) {
      console.error("Redis cache read failed:", error);
    }

    // Step 2: Cache miss - fetch from PostgreSQL
    if (!url) {
      const dbUrl = await getUrlForRedirect(shortCode);
      if (!dbUrl) {
        return res.status(404).json({
          message: "URL not found",
        });
      }

      url = {
        original_url: dbUrl.original_url,
        is_active: dbUrl.is_active,
        expires_at: dbUrl.expires_at
          ? new Date(dbUrl.expires_at).toISOString()
          : null,
      };

      // Step 3: Store the record in Redis
      try {
        await setCachedUrl(shortCode, url);
      } catch (error) {
        console.error("Redis cache write failed:", error);
      }
    }

    // Step 4: Check URL status
    if (!url.is_active) {
      return res.status(410).json({
        message: "URL is disabled",
      });
    }

    if (url.expires_at && new Date(url.expires_at) <= new Date()) {
      return res.status(410).json({
        message: "URL expired",
      });
    }

    // Step 5: Validate stored URL
    if (!isValidHttpUrl(url.original_url)) {
      return res.status(500).json({
        message: "Invalid stored URL",
      });
    }

    // Step 6: Record click event
    try {
      await recordClickEvent(
        shortCode,
        req.get("referer") ?? null,
        req.get("user-agent") ?? null,
      );
    } catch (error) {
      console.error("Analytics event recording failed:", error);
    }

    // Step 7: Redirect
    return res.redirect(302, url.original_url);
    
  } catch (error) {
    console.error("Redirect failed:", error);

    return res.status(500).json({
      message: "Redirect failed",
    });
  }
}
