
import { rateLimit } from "express-rate-limit";
import { RedisStore, type RedisReply } from "rate-limit-redis";
import { redis } from "../config/redis";

export const createUrlRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 5, // Maximum 5 requests per IP

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many URL creation requests. Please try again later.",
  },

  store: new RedisStore({
    sendCommand: (command: string, ...args: string[]) =>
      redis.call(command, ...args) as Promise<RedisReply>,
  }),
});
