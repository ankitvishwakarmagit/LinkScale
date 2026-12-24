# Day 21 — URL Ownership and Authorization

## Overview

Implemented user-level URL ownership and authorization in LinkScale using JWT authentication. Users can create, deactivate, and view analytics only for URLs associated with their accounts.

## Implementation

### 1. URL Ownership
- Added `user_id` association when creating URLs.
- Authenticated users are required to create new URLs.
- Existing URLs with `user_id = NULL` remain publicly accessible through redirects.

### 2. Protected URL Operations
- Added JWT authentication to URL creation.
- Protected URL deactivation with JWT authentication.
- Added owner verification using both `short_code` and `user_id`.
- Preserved transactional outbox processing and Redis cache invalidation.

### 3. Analytics Authorization
- Protected individual URL analytics with JWT authentication.
- Added ownership filtering to analytics retrieval.
- Users cannot retrieve analytics belonging to other accounts.
- Worker monitoring metrics endpoint remains unchanged.

### 4. Protected Endpoints

| Method | Endpoint | Authorization |
|---|---|---|
| POST | `/api/urls` | JWT required |
| PATCH | `/api/urls/:shortCode/deactivate` | JWT + ownership |
| GET | `/api/analytics/:shortCode` | JWT + ownership |
| GET | `/api/analytics/metrics` | Currently public |
| GET | `/:shortCode` | Public redirect |

## Testing and Verification

- Verified authenticated URL creation.
- Verified unauthenticated URL creation returns `401`.
- Verified URL ownership is stored in PostgreSQL.
- Verified URL owner can deactivate their URL.
- Verified another user cannot deactivate the URL (`404`).
- Verified public redirects continue working.
- Verified authenticated users can access their own analytics (`200`).
- Verified unauthenticated analytics requests return `401`.
- Verified another user cannot access the URL's analytics (`404`).

## Outcome

Implemented and tested user-level authorization for URL management and individual analytics. LinkScale now enforces ownership boundaries while preserving public URL redirection and existing cache invalidation workflows.

## Next Steps

- Implement dashboard overview and URL listing APIs.
- Add pagination and per-URL click statistics.
- Restrict worker monitoring metrics before public deployment.