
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
