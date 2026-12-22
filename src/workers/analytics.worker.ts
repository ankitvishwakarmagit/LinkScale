
import { pool } from "../config/database";
import {
  startMetrics,
  recordProcessedEvent,
  recordFailedAttempt,
} from "../services/analytics.metrics";

interface ClickEvent {
  id: string;
  short_code: string;
  clicked_at: Date;
  attempts: number;
}

const MAX_ATTEMPTS = 5;
const BASE_RETRY_DELAY_SECONDS = 2;

export async function processAnalyticsEvent(): Promise<boolean> {
  const startedAt = Date.now();
  const client = await pool.connect();

  let event: ClickEvent | undefined;

  try {
    await client.query("BEGIN");

    // Step 1: Fetch and lock one pending event
    const result = await client.query<ClickEvent>(
      `SELECT id, short_code, clicked_at, attempts
       FROM click_events
       WHERE processed_at IS NULL
         AND failed_at IS NULL
         AND (next_retry_at IS NULL OR next_retry_at <= NOW())
       ORDER BY clicked_at, id
       FOR UPDATE SKIP LOCKED
       LIMIT 1`
    );

    event = result.rows[0];

    if (!event) {
      await client.query("COMMIT");
      return false;
    }

    // Step 2: Update aggregated analytics
    await client.query(
      `INSERT INTO url_analytics (
         short_code,
         total_clicks,
         last_clicked_at
       )
       VALUES ($1, 1, $2)
       ON CONFLICT (short_code)
       DO UPDATE SET
         total_clicks = url_analytics.total_clicks + 1,
         last_clicked_at = GREATEST(
           url_analytics.last_clicked_at,
           EXCLUDED.last_clicked_at
         ),
         updated_at = NOW()`,
      [event.short_code, event.clicked_at]
    );

    // Step 3: Mark event as processed
    await client.query(
      `UPDATE click_events
       SET processed_at = NOW(),
           attempts = attempts + 1,
           last_error = NULL,
           next_retry_at = NULL
       WHERE id = $1`,
      [event.id]
    );

    await client.query("COMMIT");

    recordProcessedEvent(Date.now() - startedAt);

    console.log(`Analytics event processed: ${event.id}`);

    return true;

  } catch (error) {
    await client.query("ROLLBACK");
    recordFailedAttempt(Date.now() - startedAt);

    if (event) {
      const nextAttempts = event.attempts + 1;

      const errorMessage =
        error instanceof Error ? error.message : String(error);

      if (nextAttempts >= MAX_ATTEMPTS) {
        await pool.query(
          `UPDATE click_events
           SET attempts = $2,
               last_error = $3,
               failed_at = NOW(),
               next_retry_at = NULL
           WHERE id = $1`,
          [event.id, nextAttempts, errorMessage]
        );
      } else {
        const delaySeconds =
          BASE_RETRY_DELAY_SECONDS ** nextAttempts;

        await pool.query(
          `UPDATE click_events
           SET attempts = $2,
               last_error = $3,
               next_retry_at =
                 NOW() + ($4 * INTERVAL '1 second')
           WHERE id = $1`,
          [event.id, nextAttempts, errorMessage, delaySeconds]
        );
      }
    }

    console.error("Analytics processing failed:", error);

    return false;

  } finally {
    client.release();
  }
}



const POLL_INTERVAL_MS = 2000;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let workerStarted = false;
let shutdownRequested = false;
let workerPromise: Promise<void> | null = null;

export function startAnalyticsWorker() {
  if (workerStarted) return;

  workerStarted = true;
  startMetrics();

  console.log("Analytics worker started");

  workerPromise = runAnalyticsWorker();
}

async function runAnalyticsWorker(): Promise<void> {
  while (!shutdownRequested) {
    try {
      const processed = await processAnalyticsEvent();

      if (!processed && !shutdownRequested) {
        await delay(POLL_INTERVAL_MS);
      }
    } catch (error) {
      console.error("Analytics worker error:", error);

      if (!shutdownRequested) {
        await delay(POLL_INTERVAL_MS);
      }
    }
  }
}

export function stopAnalyticsWorker() {
  console.log("Stopping analytics worker...");
  shutdownRequested = true;
}

export async function waitForAnalyticsWorker(): Promise<void> {
  if (workerPromise) {
    await workerPromise;
  }

  console.log("Analytics worker stopped");
}
