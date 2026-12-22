# Day 17 – Analytics REST API

## Objective
Expose URL click statistics through a REST API.

## Implementation
- Created analytics retrieval functionality in `analytics.service.ts`.
- Implemented `GET /api/analytics/:shortCode`.
- Added analytics controller and route.
- Used PostgreSQL aggregated analytics data.
- Handled URLs with no click records using default values.

## API Testing
- Existing short code: `200 OK`.
- Invalid short code: `404 Not Found`.
- URL with zero clicks: `200 OK`, `totalClicks: 0`.

## Security Decision
- Kept single-URL analytics for development and testing.
- Did not expose an all-URLs analytics endpoint.
- Production access control remains future work.

## Outcome
Successfully retrieved asynchronous click analytics through a REST API.