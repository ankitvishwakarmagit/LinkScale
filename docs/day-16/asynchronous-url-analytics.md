# Day 16 – Asynchronous URL Analytics

## 1. Click Event Collection
- Created PostgreSQL `click_events` table.
- Captured short code, referrer, user agent and click timestamp.
- Integrated click-event recording into the redirect controller.
- Preserved redirects when analytics insertion fails.

## 2. Analytics Storage
- Created `url_analytics` table.
- Stored aggregated click counts per short URL.
- Tracked the latest click timestamp.

## 3. Background Analytics Worker
- Implemented asynchronous event processing.
- Used `FOR UPDATE SKIP LOCKED` for concurrent worker safety.
- Used PostgreSQL transactions for atomic aggregation and event acknowledgement.
- Implemented retry backoff and permanent failure tracking.
- Added continuous polling.

## 4. Server Integration
- Integrated analytics worker into server startup.
- Added graceful worker shutdown.
- Ensured PostgreSQL connections close properly.

## 5. Testing
- Verified HTTP 302 redirects.
- Verified click-event insertion.
- Verified six recorded and processed events.
- Confirmed aggregated click count of six.
- Confirmed zero pending events.
- Verified graceful shutdown.

## Key Learnings
- Event-driven architecture separates request handling from analytics processing.
- PostgreSQL can serve as a durable event queue.
- Transactions prevent duplicate aggregation during retries.
- `SKIP LOCKED` supports concurrent workers.
- Background processing improves application scalability.