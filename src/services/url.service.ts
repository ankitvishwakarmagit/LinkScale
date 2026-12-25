
import { pool } from "../config/database";
import { encodeBase62 } from "../utils/base62";

export async function createUrl(originalUrl: string,
  userId: string) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const inserted = await client.query(
      `INSERT INTO urls (original_url,user_id)
       VALUES ($1,$2)
       RETURNING id`,
      [originalUrl,userId]
    );

    const id = inserted.rows[0].id;
    const shortCode = encodeBase62(BigInt(id));

    const updated = await client.query(
      `UPDATE urls
       SET short_code = $1
       WHERE id = $2
       RETURNING id, short_code, original_url, created_at`,
      [shortCode, id]
    );

    await client.query("COMMIT");
    return updated.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}


export async function getUrlByShortCode(
  shortCode: string,
  userId: string
) {
  const result = await pool.query(
    `SELECT id, short_code, original_url, created_at,
            expires_at, is_active
     FROM urls
     WHERE short_code = $1 AND user_id = $2`,
    [shortCode, userId]
  );

  return result.rows[0] ?? null;
}

export async function getUrlForRedirect(shortCode: string) {
  const result = await pool.query(
    `SELECT original_url, is_active, expires_at
     FROM urls
     WHERE short_code = $1`,
    [shortCode]
  );

  return result.rows[0] ?? null;
}



// Deactivate an existing URL

export async function deactivateUrl(shortCode: string,
  userId: string) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `UPDATE urls
       SET is_active = FALSE
       WHERE short_code = $1 AND user_id = $2
       RETURNING short_code`,
      [shortCode, userId]
    );

    // No URL found: don't create an outbox event.
    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    // Persist the cache invalidation event.
    await client.query(
      `INSERT INTO outbox_events (event_type, payload)
       VALUES ($1, $2::jsonb)`,
      [
        "URL_DEACTIVATED",
        JSON.stringify({
          shortCode: result.rows[0].short_code,
        }),
      ]
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

