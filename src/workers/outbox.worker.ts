
import { pool } from "../config/database";
import { deleteCachedUrl } from "../services/cache.service";

const MAX_ATTEMPTS = 5;
const BASE_RETRY_DELAY_SECONDS = 2;
const POLL_INTERVAL_MS = 2000;

interface OutboxEvent {
  id: string;
  event_type: string;
  payload: {
    shortCode: string;
  };
  attempts: number;
}

export async function processOutboxEvent(): Promise<boolean> {
  const client = await pool.connect();

  let event: OutboxEvent | undefined;

  try {
    await client.query("BEGIN");

    const result = await client.query<OutboxEvent>(
      `SELECT id, event_type, payload, attempts
       FROM outbox_events
       WHERE processed_at IS NULL
         AND failed_at IS NULL
         AND (next_retry_at IS NULL OR next_retry_at <= NOW())
       ORDER BY created_at
       FOR UPDATE SKIP LOCKED
       LIMIT 1`
    );

    event = result.rows[0];

    if (!event) {
      await client.query("COMMIT");
      return false;
    }

    if (
      event.event_type !== "URL_DEACTIVATED" ||
      typeof event.payload?.shortCode !== "string"
    ) {
      throw new Error("Invalid outbox event");
    }

    await deleteCachedUrl(event.payload.shortCode);

    await client.query(
      `UPDATE outbox_events
       SET processed_at = NOW(),
           attempts = attempts + 1,
           last_error = NULL,
           next_retry_at = NULL
       WHERE id = $1`,
      [event.id]
    );

    await client.query("COMMIT");

    console.log(`Processed outbox event: ${event.id}`);

    return true;
  } catch (error) {
    await client.query("ROLLBACK");

    if (event) {
      const nextAttempts = event.attempts + 1;
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      if (nextAttempts >= MAX_ATTEMPTS) {
        await pool.query(
          `UPDATE outbox_events
           SET attempts = $2,
               last_error = $3,
               failed_at = NOW(),
               next_retry_at = NULL
           WHERE id = $1`,
          [event.id, nextAttempts, errorMessage]
        );

        console.error(`Outbox event permanently failed: ${event.id}`);
      } else {
        const delaySeconds =
          BASE_RETRY_DELAY_SECONDS ** nextAttempts;

        await pool.query(
          `UPDATE outbox_events
           SET attempts = $2,
               last_error = $3,
               next_retry_at = NOW() + ($4 * INTERVAL '1 second')
           WHERE id = $1`,
          [event.id, nextAttempts, errorMessage, delaySeconds]
        );

        console.log(
          `Outbox event ${event.id} will retry in ${delaySeconds} seconds`
        );
      }
    }

    console.error("Outbox processing failed:", error);

    return false;
  } finally {
    client.release();
  }
}

// Worker polling and shutdown management

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let workerStarted = false;
let shutdownRequested = false;
let workerPromise: Promise<void> | null = null;

export function startOutboxWorker() {
  if (workerStarted) return;

  workerStarted = true;

  console.log("Outbox worker started");

  workerPromise = runWorker();
}

async function runWorker(): Promise<void> {
  while (!shutdownRequested) {
    try {
      const processed = await processOutboxEvent();

      if (!processed && !shutdownRequested) {
        await delay(POLL_INTERVAL_MS);
      }
    } catch (error) {
      console.error("Outbox worker error:", error);

      if (!shutdownRequested) {
        await delay(POLL_INTERVAL_MS);
      }
    }
  }
}

export function stopOutboxWorker() {
  console.log("Stopping outbox worker...");
  shutdownRequested = true;
}

export async function waitForOutboxWorker(): Promise<void> {
  if (workerPromise) {
    await workerPromise;
  }

  console.log("Outbox worker stopped");
}
