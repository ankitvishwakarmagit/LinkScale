# Day 22 — Dashboard Overview API

## Objective
Implement an authenticated dashboard overview API that provides users with a summary of their URL-shortening activity.

## Implementation

### Endpoint
`GET /api/dashboard/overview`

- Requires JWT authentication.
- Retrieves data only for the authenticated user.
- Returns dashboard statistics and the five most recently created URLs.

### Dashboard Statistics
- **Total URLs:** Total URLs created by the user.
- **Active URLs:** Active URLs that have not expired.
- **Inactive URLs:** URLs manually deactivated.
- **Expired URLs:** Active URLs whose expiration time has passed.
- **Total Clicks:** Aggregate clicks across the user's URLs.

### Recent URLs
Returns up to five recently created URLs, including:
- Short code
- Original URL
- Creation timestamp
- Active status
- Expiration timestamp
- Total clicks
- Last clicked timestamp

## Database Optimization
- Uses PostgreSQL `LEFT JOIN` to combine URL and analytics data.
- Uses aggregate functions and conditional `FILTER` clauses for dashboard statistics.
- Filters all queries by authenticated `user_id`.

## Security
- Protected using JWT authentication middleware.
- Prevents users from accessing another user's dashboard data.

## Testing
- Verified dashboard overview for User A.
- Verified User B receives only their own dashboard data.
- Verified an unauthenticated request is rejected with HTTP 401.
- Confirmed click statistics and URL status are returned correctly.

## Outcome
Implemented a user-specific dashboard overview API with aggregated statistics and recent URL activity.