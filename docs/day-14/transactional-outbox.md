# Day 14 – Transactional Outbox Pattern

## 1. Outbox Implementation
- Created the `outbox_events` PostgreSQL table.
- Added an index for pending events.
- Stored cache invalidation events transactionally with URL updates.
- Used PostgreSQL transactions to ensure atomic event persistence.

## 2. Background Worker
- Implemented a polling-based outbox worker.
- Used `FOR UPDATE SKIP LOCKED` for safe event selection.
- Integrated Redis cache deletion.
- Marked successfully processed events with `processed_at`.
- Recorded processing attempts and errors.

## 3. Failure and Recovery Testing
- Verified automatic event processing.
- Stopped Redis and deactivated a cached URL.
- Confirmed the API succeeded and the event remained pending.
- Restarted Redis and verified automatic event processing.
- Confirmed the stale Redis key was deleted.

## 4. Key Learnings
- Transactional Outbox provides reliable event persistence.
- PostgreSQL transactions prevent lost events during database updates.
- Background workers enable asynchronous processing.
- Idempotent operations support safe event reprocessing.
- Eventual consistency allows recovery from temporary Redis failures.
- `SKIP LOCKED` supports concurrent workers.

## Current Limitation
- The worker currently retries every 2 seconds without exponential backoff or a maximum retry limit.