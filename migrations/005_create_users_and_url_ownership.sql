
-- Create users table
CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add user ownership to existing URLs
ALTER TABLE urls
ADD COLUMN user_id BIGINT REFERENCES users(id) ON DELETE SET NULL;

-- Optimize queries that retrieve URLs by owner
CREATE INDEX idx_urls_user_id
ON urls(user_id);
