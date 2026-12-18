# Day 11 – Redis Caching and Cache-Aside

## 1. Redis Integration
- Added Redis 7 to Docker Compose.
- Integrated Redis with Node.js using `ioredis`.
- Configured Redis connection and error handling.

## 2. Cache Service
- Implemented GET, SET, and DELETE operations.
- Configured a cache TTL of 3600 seconds.
- Stored URL metadata as JSON, including original URL, active status, and expiry time.

## 3. Cache-Aside Pattern
- Updated the redirect controller to check Redis before PostgreSQL.
- On a cache hit, used cached URL metadata.
- On a cache miss, fetched data from PostgreSQL and populated Redis.
- Preserved URL validation, expiry, and disabled-status checks.
- Added PostgreSQL fallback when Redis is unavailable.

## 4. Testing and Verification
- Verified Redis connection using PING/PONG.
- Tested cache GET, SET, TTL, and DELETE operations.
- Verified cache hits and misses through backend logs.
- Confirmed successful HTTP 302 redirects.
- Stopped Redis and verified that redirects continued through PostgreSQL.
- Restarted Redis and confirmed container health.

## Key Learnings
- Redis reduces repeated PostgreSQL lookups.
- PostgreSQL remains the source of truth.
- Cache-aside improves read performance.
- Cache invalidation is necessary when URL metadata changes.