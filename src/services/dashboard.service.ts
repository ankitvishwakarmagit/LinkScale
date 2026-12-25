
import { pool } from "../config/database";

export async function getDashboardOverview(userId: string) {
  // Fetch dashboard summary
  const summaryResult = await pool.query(
    `SELECT
       COUNT(*)::int AS total_urls,

       COUNT(*) FILTER (
         WHERE u.is_active = TRUE
         AND (u.expires_at IS NULL OR u.expires_at > NOW())
       )::int AS active_urls,

       COUNT(*) FILTER (
         WHERE u.is_active = FALSE
       )::int AS inactive_urls,

       COUNT(*) FILTER (
         WHERE u.is_active = TRUE
         AND u.expires_at IS NOT NULL
         AND u.expires_at <= NOW()
       )::int AS expired_urls,

       COALESCE(SUM(ua.total_clicks), 0)::text AS total_clicks

     FROM urls u
     LEFT JOIN url_analytics ua
       ON u.short_code = ua.short_code

     WHERE u.user_id = $1`,
    [userId]
  );

  // Fetch five most recently created URLs
  const recentUrlsResult = await pool.query(
    `SELECT
       u.short_code,
       u.original_url,
       u.created_at,
       u.is_active,
       u.expires_at,
       COALESCE(ua.total_clicks, 0)::text AS total_clicks,
       ua.last_clicked_at

     FROM urls u
     LEFT JOIN url_analytics ua
       ON u.short_code = ua.short_code

     WHERE u.user_id = $1

     ORDER BY u.created_at DESC
     LIMIT 5`,
    [userId]
  );

  const summary = summaryResult.rows[0];

  return {
    totalUrls: Number(summary.total_urls),
    totalClicks: Number(summary.total_clicks),
    activeUrls: Number(summary.active_urls),
    inactiveUrls: Number(summary.inactive_urls),
    expiredUrls: Number(summary.expired_urls),

    recentUrls: recentUrlsResult.rows.map((url) => ({
      ...url,
      total_clicks: Number(url.total_clicks),
    })),
  };
}


