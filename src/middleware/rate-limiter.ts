
import { rateLimit } from "express-rate-limit";
import { RedisStore, type RedisReply } from "rate-limit-redis";
import { redis } from "../config/redis";

function createRedisRateLimiter(
  windowMs: number,
  limit: number,
  prefix: string,
  message: string
) {
  return rateLimit({
    windowMs,
    limit,

    standardHeaders: true,
    legacyHeaders: false,

    message: {
      success: false,
      message,
    },

    store: new RedisStore({
      prefix,
      sendCommand: (command: string, ...args: string[]) =>
        redis.call(command, ...args) as Promise<RedisReply>,
    }),
  });
}

export const createUrlRateLimiter = createRedisRateLimiter(
  60 * 1000,
  5,
  "rl:url:",
  "Too many URL creation requests. Please try again later."
);

export const registerRateLimiter = createRedisRateLimiter(
  60 * 60 * 1000,
  5,
  "rl:auth:register:",
  "Too many signup requests. Please try again later."
);

export const verifySignupRateLimiter = createRedisRateLimiter(
  15 * 60 * 1000,
  5,
  "rl:auth:verify:",
  "Too many OTP verification attempts. Please try again later."
);

export const loginRateLimiter = createRedisRateLimiter(
  15 * 60 * 1000,
  10,
  "rl:auth:login:",
  "Too many login attempts. Please try again later."
);
