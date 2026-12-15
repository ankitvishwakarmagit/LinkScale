# Day 6 — PostgreSQL Setup & Node.js Integration

## Objective
Set up PostgreSQL using Docker and establish a connection with the Express + TypeScript backend.

## 1. Docker Setup
- Configured PostgreSQL 18.7 using Docker Compose.
- Created a persistent Docker volume for database storage.
- Configured environment variables for database credentials.
- Verified the container health using Docker health checks.

## 2. Database Verification
Created the `linkscale` database and verified connectivity using `psql`.

Executed:
- `SELECT version();`
- `SELECT current_database();`
- `SELECT NOW();`

## 3. Node.js Integration
Installed:
- `pg` — PostgreSQL client.
- `dotenv` — Environment variable management.
- `@types/pg` — TypeScript definitions.

Created `src/config/database.ts` with a reusable PostgreSQL connection pool.

## 4. Express Integration
- Created a database health controller.
- Added `GET /health/db` endpoint.
- Verified database connectivity through the Express application.
- Configured connection pooling with a maximum of 10 connections.

## 5. Key Learnings
- Dockerized PostgreSQL setup and persistent volumes.
- PostgreSQL CLI (`psql`).
- Node.js database connectivity using `pg`.
- Connection pooling.
- Environment variable management.
- Database health monitoring through Express.

## Current Status
**Completed:** PostgreSQL setup, database connectivity, and Express integration.

**Next:** Implement URL storage operations using PostgreSQL.
