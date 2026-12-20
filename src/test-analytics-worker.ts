import { processAnalyticsEvent } from "./workers/analytics.worker";
import { pool } from "./config/database";

async function testWorker() {
  try {
    const processed = await processAnalyticsEvent();

    console.log(
      processed
        ? "Analytics event processed successfully"
        : "No pending analytics events"
    );
  } finally {
    await pool.end();
  }
}

testWorker().catch(console.error);