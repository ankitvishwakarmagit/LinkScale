# Day 2 — Short-Code Generation and Base62 Encoding

## 1. Objective

Understand how a URL shortening platform generates unique short codes, how Base62 encoding works, and how uniqueness is maintained when multiple requests arrive concurrently.

## 2. The Short-Code Generation Problem

A URL shortener converts long URLs into shorter, shareable URLs.

Example:

**Original URL:**
```text
https://www.google.com/products/electronics/smartphones
```

**Short URL:**
```text
https://linkscale.example/21
```

Every URL must have a unique short code so that the system can correctly identify its original destination.

## 3. Random String Generation

One approach is to generate a random string containing six characters.

Example:
```text
a8Kp2Q
x9Lm4B
T7wR3z
```

Our character set contains:

- 10 digits: 0–9
- 26 lowercase letters: a–z
- 26 uppercase letters: A–Z

Total characters:

```text
10 + 26 + 26 = 62
```

For a six-character code, the total number of possible combinations is:

\[
62^6 = 56,800,235,584
\]

This provides approximately 56.8 billion possible combinations.

### Collision Problem

A collision occurs when two different URLs receive the same short code.

Example:

```text
URL 1 → a8Kp2Q
URL 2 → a8Kp2Q
```

This creates ambiguity because one short code cannot represent two different URL records.

Random generation therefore requires collision checking and a database uniqueness constraint.

## 4. Base62 Encoding

Base62 is a positional numeral system that uses 62 characters.

Our alphabet:

```text
0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ
```

Character values:

| Character | Value |
|---|---:|
| 0–9 | 0–9 |
| a–z | 10–35 |
| A–Z | 36–61 |

Base62 allows large numeric identifiers to be represented using relatively short strings.

### Decimal to Base62 Conversion

Example: Convert decimal number 125 into Base62.

Step 1:

```text
125 / 62 = 2 remainder 1
```

Step 2:

```text
2 / 62 = 0 remainder 2
```

Read the remainders from bottom to top:

```text
21
```

Therefore:

\[
125_{10} = 21_{62}
\]

Some additional examples:

| Decimal ID | Base62 |
|---:|---|
| 1 | 1 |
| 10 | a |
| 35 | z |
| 36 | A |
| 61 | Z |
| 62 | 10 |
| 125 | 21 |

## 5. Auto-Increment ID + Base62

For LinkScale, our initial short-code generation strategy will use PostgreSQL-generated numeric IDs followed by Base62 encoding.

Example:

| Original URL | Numeric ID | Short Code |
|---|---:|---|
| google.com | 1 | 1 |
| youtube.com | 2 | 2 |
| github.com | 3 | 3 |
| openai.com | 4 | 4 |

The generation process:

1. Receive the original URL.
2. Insert the URL into PostgreSQL.
3. PostgreSQL generates a unique numeric ID.
4. Convert the numeric ID into Base62.
5. Store the generated short code.
6. Return the short URL.

The actual implementation will use a database transaction or an appropriately designed insert flow to ensure that URL creation remains consistent.

## 6. Database Uniqueness Constraints

Example PostgreSQL table:

```sql
CREATE TABLE urls (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    short_code VARCHAR(20) UNIQUE NOT NULL,
    original_url TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

Important constraints:

- PRIMARY KEY ensures that each numeric ID is unique.
- UNIQUE ensures that no two records can have the same short code.
- NOT NULL ensures that required values are present.

### Why Are Database Constraints Important?

Consider two requests arriving simultaneously.

Both requests check whether a short code exists and find that it does not.

Both then attempt to insert the same code.

This is called a race condition.

The database UNIQUE constraint acts as the final protection against duplicate short codes.

Application-level checks alone are not sufficient.

## 7. Distributed ID Generation

Suppose LinkScale runs three backend instances.

```text
Instance 1 → ID 101
Instance 2 → ID 101
Instance 3 → ID 101
```

If every instance independently starts generating IDs from the same number, collisions can occur.

We need a strategy to coordinate ID generation.

Three approaches:

### A. PostgreSQL Sequence

A shared PostgreSQL sequence generates unique IDs.

Advantages:
- Simple to implement.
- Supports concurrent requests.
- Database manages ID allocation.

Limitation:
- ID generation depends on the shared database.

### B. UUID

UUID generates large identifiers with an extremely low probability of collision.

Advantages:
- Can be generated independently.
- Useful in distributed applications.

Limitation:
- Longer identifiers and less compact short-code representations.

### C. Snowflake-Inspired ID Generator

A Snowflake-inspired identifier combines:

- Timestamp
- Worker or machine ID
- Sequence number

This allows independent backend instances to generate IDs with distinct worker identities.

Limitation:
- Requires careful worker ID allocation and clock rollback handling.

### LinkScale's Initial Decision

We will start with PostgreSQL-generated IDs and Base62 encoding.

After implementing the basic URL shortening flow, we will study and evaluate Snowflake-inspired ID generation.

## 8. Base62 Encoding vs Hashing

| Base62 Encoding | Hashing |
|---|---|
| Converts a number into another representation | Produces a hash value from input |
| Reversible using decoding | Generally not reversible |
| Deterministic | Deterministic for a fixed algorithm and input |
| Does not inherently provide secrecy | Does not inherently guarantee uniqueness |

For LinkScale, Base62 will encode numeric identifiers rather than hash the original URL.

## 9. URL Redirection Flow

Suppose the database contains:

| ID | Short Code | Original URL |
|---:|---|---|
| 125 | 21 | https://google.com |

A visitor requests:

```http
GET /21
```

The backend retrieves the corresponding original URL and redirects the visitor.

We can look up the record using the short code directly through its unique database index, or decode the code to an ID if we choose an ID-based lookup design.

## 10. Key Learnings

- Random short-code generation can produce collisions.
- Base62 uses 62 characters to represent numeric identifiers compactly.
- PostgreSQL sequences provide unique numeric IDs within a shared database.
- Database uniqueness constraints protect against duplicate inserts.
- Race conditions can occur when multiple requests execute concurrently.
- Distributed systems require careful ID generation strategies.
- Snowflake-inspired IDs are one possible approach to independent ID generation.

## 11. Day 2 Conclusion

Today, we understood the fundamental algorithms and database concepts behind short-code generation.

Our initial LinkScale design will use PostgreSQL-generated IDs combined with Base62 encoding.

Implementation will begin after we complete the necessary backend and database fundamentals.

---

**Project:** LinkScale  
**Day:** 2 of 42  
**Status:** Learning and system design
