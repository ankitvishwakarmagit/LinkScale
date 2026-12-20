
CREATE TABLE url_analytics (
    short_code VARCHAR(20) PRIMARY KEY
        REFERENCES urls(short_code),

    total_clicks BIGINT NOT NULL DEFAULT 0,

    last_clicked_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
