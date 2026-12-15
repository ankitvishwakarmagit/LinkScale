# Day 5 — PostgreSQL Fundamentals

## Objective
Understand PostgreSQL fundamentals and design the initial database schema for LinkScale.

## 1. Why PostgreSQL?

PostgreSQL was selected as the primary database because it provides:

- Reliable data consistency through constraints.
- ACID-compliant transactions.
- Indexing for efficient URL lookups.
- Identity columns for unique numeric ID generation.
- Powerful SQL querying capabilities.

## 2. Relational Database Fundamentals

A relational database stores structured data in tables containing rows and columns.

For LinkScale:
- Table: `urls`
- Row: An individual URL mapping.
- Columns: `id`, `short_code`, `original_url`, etc.

## 3. Primary Keys and Unique Constraints

- **Primary Key:** Uniquely identifies each database record.
- **Unique Constraint:** Prevents duplicate values in a column.

We use:
- `id` as the primary key.
- `short_code` as a unique column.

Unique constraints protect against duplicate short codes, including concurrent insertion attempts.

## 4. Database Indexes

Indexes improve the efficiency of database lookups.

PostgreSQL automatically creates a unique index for a UNIQUE constraint.

Our `short_code` column uses this index to support efficient URL redirection queries.

## 5. Transactions and ACID

Transactions group multiple database operations into one logical unit.

ACID properties:

- **Atomicity:** All operations succeed or none do.
- **Consistency:** Database rules remain satisfied.
- **Isolation:** Concurrent transactions are managed safely.
- **Durability:** Committed changes persist.

We will use transactions when generating and storing short codes.

## 6. Initial URLs Table Schema

```sql
CREATE TABLE urls (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    short_code VARCHAR(20) UNIQUE,
    original_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);
```

The `short_code` column is temporarily nullable because the application generates it after receiving the database-generated ID. The application must ensure it is populated before committing the transaction.

## 7. ID-to-Base62 Generation Flow

LinkScale uses PostgreSQL-generated numeric IDs and converts them into Base62 short codes.

**Flow:**

1. Insert URL and obtain the generated ID.
2. Convert the ID into Base62 using Node.js.
3. Update the record with the generated short code.
4. Commit the transaction.

Example:

```text
125 (Decimal) = 21 (Base62)
```

Base62 uses 62 characters: `0-9`, `a-z`, and `A-Z`.

## 8. Key Learnings

- PostgreSQL relational database fundamentals.
- Primary keys and unique constraints.
- Database indexes and efficient lookups.
- Transactions and ACID properties.
- Initial URL table design.
- PostgreSQL identity columns.
- Base62 encoding of database-generated IDs.

## Current Status

**Completed:** Database fundamentals and initial `urls` table design.

**Upcoming:** PostgreSQL installation, Node.js database connection, connection pooling, and actual database operations.
