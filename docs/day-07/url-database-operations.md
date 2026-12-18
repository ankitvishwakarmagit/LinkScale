# Day 7 – URL Database Operations

- Created the `urls` table using a SQL migration.
- Added POST and GET endpoints for URL mappings.
- Encoded PostgreSQL IDs into Base62 short codes.
- Used a transaction to save each URL and its short code together.
- Verified that GET returns the URL created by POST and that an empty POST body is rejected.
