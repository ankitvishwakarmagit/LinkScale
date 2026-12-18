
import { redis } from "../config/redis";

const CACHE_TTL = 3600;

export interface CachedUrl {
  original_url: string;
  is_active: boolean;
  expires_at: string | null;
}

export async function getCachedUrl(
  shortCode: string
): Promise<CachedUrl | null> {
  const cachedData = await redis.get(`url:${shortCode}`);

  if (!cachedData) {
    return null;
  }

  try {
    const url: CachedUrl = JSON.parse(cachedData);

    if (
      typeof url.original_url !== "string" ||
      typeof url.is_active !== "boolean" ||
      !(
        url.expires_at === null ||
        typeof url.expires_at === "string"
      )
    ) {
      return null;
    }

    return url;
  } catch {
    return null;
  }
}

export async function setCachedUrl(
  shortCode: string,
  url: CachedUrl
) {
  await redis.set(
    `url:${shortCode}`,
    JSON.stringify(url),
    "EX",
    CACHE_TTL
  );
}

export async function deleteCachedUrl(shortCode: string) {
  await redis.del(`url:${shortCode}`);
}
