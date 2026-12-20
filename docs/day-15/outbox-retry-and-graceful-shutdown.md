# Day 15 – Outbox Retry and Graceful Shutdown

## 1. Retry Mechanism
- Implemented exponential retry backoff.
- Configured a maximum of 5 attempts.
- Added `next_retry_at` to schedule retries.
- Added `failed_at` to identify permanently failed events.
- Prevented processing of failed events.

## 2. Graceful Worker Shutdown
- Added worker shutdown control.
- Tracked worker execution using a Promise.
- Waited for ongoing processing to finish.
- Integrated SIGINT and SIGTERM handlers.

## 3. Resource Cleanup
- Closed the HTTP server.
- Gracefully closed Redis.
- Closed the PostgreSQL connection pool.

## 4. Testing
- Verified retry delays of 2, 4, 8 and 16 seconds.
- Verified permanent failure after 5 attempts.
- Tested Redis failure and recovery.
- Verified graceful shutdown using SIGINT.

## Key Learnings
- Exponential backoff reduces unnecessary retry pressure.
- Failed-event tracking prevents infinite retries.
- Graceful shutdown protects ongoing operations.
- Reliable background workers improve system resilience.