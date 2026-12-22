
import { pool } from "../config/database";

export async function recordClickEvent(
  shortCode: string,
  referrer: string | null,
  userAgent: string | null
): Promise<void> {
  await pool.query(
    `INSERT INTO click_events (
      short_code,
      referrer,
      user_agent
    )
    VALUES ($1, $2, $3)`,
    [shortCode, referrer, userAgent]
  );
}


export async function getUrlAnalytics(shortCode: string) {
  const result = await pool.query(
    `SELECT
      short_code,
      total_clicks,
      last_clicked_at
    FROM url_analytics
    WHERE short_code = $1`,
    [shortCode]
  );

  return result.rows[0] ?? null;
}

