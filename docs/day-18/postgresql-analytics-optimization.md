# Day 18 – PostgreSQL Analytics Optimization

## Objective
Understand PostgreSQL indexing and optimize analytics lookup performance.

## Index Inspection
- Inspected indexes on `url_analytics` and `click_events`.
- Verified the B-tree primary-key index on `url_analytics.short_code`.
- Inspected the partial index used for pending click events.

## Query Analysis
Used `EXPLAIN (ANALYZE, BUFFERS)` to examine the analytics lookup query.

- Confirmed PostgreSQL uses `url_analytics_pkey`.
- Observed an execution time of 0.849 ms.

## Benchmark Experiment
Created a temporary table containing 100,000 records.

| Measurement | Without Index | With Index |
|---|---:|---:|
| Scan type | Sequential Scan | Index Scan |
| Execution time | 129.076 ms | 1.663 ms |

Observed approximately 77.6× faster execution in this local experiment.

## Key Learnings
- B-tree indexes accelerate selective lookups.
- Sequential scans inspect table rows.
- Indexes improve reads but introduce storage and write overhead.
- `EXPLAIN ANALYZE` helps evaluate query execution.

## Cleanup
Dropped the temporary benchmark table and verified the original LinkScale tables remained intact.

## Outcome
Completed PostgreSQL index analysis and a controlled analytics lookup performance experiment.