# Day 12 – Redis Cache Invalidation and Failure Handling

## 1. URL Deactivation
- Implemented `deactivateUrl()` in the URL service.
- Added `PATCH /api/urls/:shortCode/deactivate` endpoint.
- Updated the URL's `is_active` status to `FALSE` in PostgreSQL.
- Returned HTTP 404 when the requested short code does not exist.

## 2. Redis Cache Invalidation
- Integrated cache deletion using `deleteCachedUrl()`.
- Removed the corresponding Redis key after successful database deactivation.
- Ensured subsequent requests fetch updated URL metadata from PostgreSQL.
- Prevented inactive URLs from being served through previously cached metadata.

## 3. Failure Handling
- Tested URL deactivation while Redis was unavailable.
- PostgreSQL successfully updated the URL even though Redis invalidation failed.
- Returned HTTP 503 to indicate partial operation failure.
- Identified the possibility of stale cache data when invalidation fails.
- Restarted Redis and manually deleted the stale cache entry to restore consistency.

## 4. Testing and Verification

| Test case | Expected result | Actual result |
|---|---|---|
| Deactivate an existing URL | HTTP 200 | Passed |
| Verify database status | `is_active = FALSE` | Passed |
| Verify Redis key deletion | Key does not exist | Passed |
| Redirect inactive URL | HTTP 410 | Passed |
| Deactivate with Redis unavailable | HTTP 503 | Passed |
| Verify DB after Redis failure | Database update persists | Passed |
| Recover stale cache | Redis key deleted | Passed |
| Redirect after recovery | HTTP 410 | Passed |

## 5. System Design Learnings
- **Cache Invalidation:** Removing outdated cache entries after database updates.
- **Cache Consistency:** Keeping cached data synchronized with the source of truth.
- **Partial Failure:** Understanding that PostgreSQL updates can succeed while Redis operations fail.
- **Graceful Error Handling:** Returning an appropriate error when cache invalidation cannot complete.
- **Recovery Mechanism:** Retrying failed cache invalidation to restore consistency.
- **Transactional Outbox Pattern:** Learned how persistent events and background workers can help make cache invalidation reliable.

## Key Takeaways
- PostgreSQL remains the primary source of truth.
- Redis improves read performance but introduces cache consistency challenges.
- Database updates and cache invalidation are not atomic.
- Failed invalidation can cause stale reads until recovery.
- Reliable distributed systems require failure detection and recovery mechanisms.