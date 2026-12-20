
CREATE TABLE click_events (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    short_code VARCHAR(20) NOT NULL
        REFERENCES urls(short_code),

    clicked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    referrer TEXT,
    user_agent TEXT,

    processed_at TIMESTAMPTZ,

    attempts INTEGER NOT NULL DEFAULT 0,

    last_error TEXT,

    next_retry_at TIMESTAMPTZ,

    failed_at TIMESTAMPTZ
);

CREATE INDEX idx_click_events_pending
ON click_events (clicked_at)
WHERE processed_at IS NULL
  AND failed_at IS NULL;
