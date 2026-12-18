import dotenv from "dotenv";
import Redis from "ioredis";

dotenv.config();

if (!process.env.REDIS_URL) {
  throw new Error("REDIS_URL is not configured");
}

export const redis = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: 2,
  enableOfflineQueue: false,
});

redis.on("connect", () => {
  console.log("Redis connection established");
});

redis.on("error", (error) => {
  console.error("Redis connection error:", error);
});