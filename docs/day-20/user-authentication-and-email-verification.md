# Day 20 - User Authentication and Email Verification

## Objective
Implement secure user registration, email verification, password-based login, and JWT authentication.

## Features Implemented

### 1. User Registration
- Added POST /api/auth/register.
- Accepts name, email, and password.
- Normalizes email addresses.
- Hashes passwords using bcryptjs.
- Stores pending registrations in signup_verifications.

### 2. Email Verification
- Integrated Gmail SMTP using Nodemailer.
- Generates cryptographically secure four-digit OTPs.
- Stores only HMAC-SHA256 hashes of OTPs.
- OTP validity: 5 minutes.
- Maximum verification attempts: 5.
- Resend cooldown: 60 seconds.
- Creates the user account only after successful verification.
- Deletes the pending verification record after successful signup.

### 3. JWT Authentication
- Implemented JWT access tokens using HS256.
- Configured token expiry through environment variables.
- Added authenticateToken middleware.
- Validates Bearer tokens and attaches the authenticated user ID to the request.

### 4. Login
- Added POST /api/auth/login.
- Authenticates users using email and password.
- Verifies passwords using bcrypt.
- Returns a JWT access token after successful login.

### 5. Current User Endpoint
- Added GET /api/auth/me.
- Protected using JWT middleware.
- Returns the authenticated user's profile.

## Database Changes

Created the signup_verifications table with:
- User registration details.
- Password hash and OTP hash.
- Verification attempt counter.
- OTP expiration timestamp.
- Last OTP sent timestamp.

The users table stores registered user accounts.
The urls table already supports user_id ownership.

## Environment Configuration

Required environment variables:

- SMTP_HOST
- SMTP_PORT
- SMTP_USER
- SMTP_PASS
- SMTP_FROM
- JWT_SECRET
- JWT_EXPIRES_IN
- OTP_SECRET

Sensitive configuration is stored in .env and excluded from Git.

## Testing

Successfully tested:

- Gmail SMTP connection.
- Verification email delivery.
- User registration.
- Four-digit OTP verification.
- User account creation.
- Password-based login.
- JWT generation.
- Protected GET /api/auth/me endpoint.

The authenticated user profile was returned successfully.

## Security Considerations

- Passwords are hashed using bcrypt.
- OTPs are stored as HMAC hashes.
- OTP comparison uses timing-safe comparison.
- OTP expiry and attempt limits are enforced.
- JWT verification restricts the accepted algorithm to HS256.
- Authentication-specific rate limiting remains a pre-deployment task.

## Next Steps

- Associate newly created URLs with authenticated users.
- Protect private URL operations using ownership checks.
- Implement dashboard overview and URL listing APIs.