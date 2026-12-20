
import { pool } from "../config/database";
import { deleteCachedUrl } from "../services/cache.service";

interface OutboxEvent {
  id: string;
  event_type: string;
  payload: {
    shortCode: string;
  };
}

export async function processOutboxEvent() {
  const client = await pool.connect();

  let event: OutboxEvent | undefined;

  try {
    await client.query("BEGIN");

    const result = await client.query<OutboxEvent>(
      `SELECT id, event_type, payload
       FROM outbox_events
       WHERE processed_at IS NULL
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
           last_error = NULL
       WHERE id = $1`,
      [event.id]
    );

    await client.query("COMMIT");

    console.log(`Processed outbox event: ${event.id}`);

    return true;
  } catch (error) {
    await client.query("ROLLBACK");

    if (event) {
      await pool.query(
        `UPDATE outbox_events
         SET attempts = attempts + 1,
             last_error = $2
         WHERE id = $1`,
        [
          event.id,
          error instanceof Error ? error.message : String(error),
        ]
      );
    }

    console.error("Outbox processing failed:", error);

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

export function startOutboxWorker() {
  if (workerStarted) return;

  workerStarted = true;

  console.log("Outbox worker started");

  void runWorker();
}

async function runWorker() {
  while (true) {
    try {
      const processed = await processOutboxEvent();

      // Wait when no event is available or processing fails.
      if (!processed) {
        await delay(POLL_INTERVAL_MS);
      }
    } catch (error) {
      console.error("Outbox worker error:", error);
      await delay(POLL_INTERVAL_MS);
    }
  }
}
