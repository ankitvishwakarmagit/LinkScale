# Day 13 – Redis-Backed Rate Limiting

## 1. Rate Limiter Integration
- Installed `express-rate-limit` and `rate-limit-redis`.
- Configured a fixed-window rate limit of 5 requests per minute per IP.
- Applied rate limiting to `POST /api/urls`.

## 2. Redis Integration
- Configured Redis as the shared rate-limit store.
- Used atomic Lua scripts for counter updates.
- Set a 60-second counter expiry.
- Ensured multiple backend instances can share rate-limit counters.

## 3. Testing and Verification
- Verified successful URL creation with HTTP 201.
- Verified excess requests return HTTP 429.
- Confirmed Redis counter creation and increments using `MONITOR`.
- Verified the rate-limit counter's 60-second expiry.
- Confirmed successful TypeScript compilation.

## Key Learnings
- Rate limiting protects APIs from excessive requests.
- Redis provides shared counters across backend instances.
- Atomic operations help prevent race conditions.
- HTTP 429 indicates that the request limit has been exceeded.