# Day 9 – Indexing and Query Optimization

- Studied B-Tree indexes, Sequential Scans, Index Scans, and Bitmap Heap Scans.
- Inspected PostgreSQL indexes on the `urls` table.
- Used `EXPLAIN ANALYZE` to examine query execution plans.
- Created 10,000 temporary records for performance experiments.
- Compared indexed and sequential lookups.
- Observed approximately 1.15 ms for Index Scan and 15.51 ms for Sequential Scan in a single test.
- Identified the existing unique index on `short_code` as sufficient for URL lookup.
- Removed temporary benchmark records.