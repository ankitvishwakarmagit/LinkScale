# Day 23 – Production Security Hardening

## Implemented

- Added Helmet for HTTP security headers.
- Configured CORS through the `CORS_ORIGIN` environment variable.
- Restricted JSON request payloads to 10 KB.
- Added centralized Express error handling.
- Standardized malformed JSON (400), oversized payload (413), and internal server error (500) responses.
- Protected analytics metrics and URL metadata endpoints with JWT authentication.
- Enforced owner-based access for URL metadata and deactivation.
- Added Redis-backed rate limiting for registration, OTP verification, and login.
- Preserved public short-link redirects.
- Verified Redis cache invalidation after URL deactivation.

## Testing

- Verified Helmet security headers.
- Verified CORS preflight requests.
- Tested normal and oversized JSON payloads.
- Tested malformed JSON handling.
- Verified authenticated URL creation and public redirects.
- Verified URL ownership and cache invalidation.

## Outcome

Strengthened API security, request validation, authentication, rate limiting, and error handling in preparation for full-stack deployment.
