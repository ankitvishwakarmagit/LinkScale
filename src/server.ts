
import { redis } from "./config/redis";
import {
  startOutboxWorker,
  stopOutboxWorker,
  waitForOutboxWorker,
} from "./workers/outbox.worker";
import {
  startAnalyticsWorker,
  stopAnalyticsWorker,
  waitForAnalyticsWorker,
} from "./workers/analytics.worker";

import { pool } from "./config/database";
import type { Server } from "node:http";

let server: Server | undefined;
let isShuttingDown = false;

async function startServer() {
  // Wait until Redis is ready.
  if (redis.status !== "ready") {
    await new Promise<void>((resolve) => {
      redis.once("ready", resolve);
    });
  }

  await redis.ping();

  // Load Express app only after Redis is ready.
  const appModule = await import("./app.js");
  const app = appModule.default as unknown as import("express").Express;

  const PORT = Number(process.env.PORT || 3000);

  server = app.listen(PORT,"0.0.0.0", () => {
    console.log(`LinkScale server running on port ${PORT}`);

    startOutboxWorker();
    startAnalyticsWorker();
  });
}

async function shutdown(signal: string) {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down LinkScale...`);

  stopOutboxWorker();
  stopAnalyticsWorker();

  await waitForOutboxWorker();
  await waitForAnalyticsWorker();

  if (server) {
    await new Promise<void>((resolve, reject) => {
      server!.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }

  await redis.quit();
  await pool.end();

  console.log("LinkScale shutdown complete");
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

startServer().catch((error) => {
  console.error("Server startup failed:", error);
  process.exitCode = 1;
});
