import { Request, Response } from "express";
import { getUrlByShortCode } from "../services/url.service";
import { isValidHttpUrl } from "../utils/validate-url";

export async function redirectController(req: Request, res: Response) {
  const shortCode = req.params.shortCode;

  if (typeof shortCode !== "string") {
    return res.status(400).json({ message: "Invalid short code" });
  }

  try {
    const url = await getUrlByShortCode(shortCode);

    if (!url) {
  return res.status(404).json({ message: "URL not found" });
}

if (!url.is_active) {
  return res.status(410).json({ message: "URL is disabled" });
}

    if (url.expires_at && new Date(url.expires_at) <= new Date()) {
      return res.status(410).json({ message: "URL expired" });
    }

    if (!isValidHttpUrl(url.original_url)) {
      return res.status(500).json({ message: "Invalid stored URL" });
    }

    return res.redirect(302, url.original_url);
  } catch (error) {
    console.error("Redirect failed:", error);
    return res.status(500).json({ message: "Redirect failed" });
  }
}