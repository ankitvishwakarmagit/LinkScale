
import { pool } from "../config/database";
import { encodeBase62 } from "../utils/base62";

export async function createUrl(originalUrl: string) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const inserted = await client.query(
      `INSERT INTO urls (original_url)
       VALUES ($1)
       RETURNING id`,
      [originalUrl]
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

export async function getUrlByShortCode(shortCode: string) {
  const result = await pool.query(
    `SELECT id, short_code, original_url, created_at,
            expires_at, is_active
     FROM urls
     WHERE short_code = $1`,
    [shortCode]
  );

  return result.rows[0] ?? null;
}

// Deactivate an existing URL
export async function deactivateUrl(shortCode: string) {
  const result = await pool.query(
    `UPDATE urls
     SET is_active = FALSE
     WHERE short_code = $1
     RETURNING short_code`,
    [shortCode]
  );

  return result.rows[0] ?? null;
}
