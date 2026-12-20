
import { redis } from "./config/redis";
import { startOutboxWorker } from "./workers/outbox.worker";

async function startServer() {
  if (redis.status !== "ready") {
    await new Promise<void>((resolve) => {
      redis.once("ready", resolve);
    });
  }

  await redis.ping();

  const appModule = await import("./app.js");

const app = (
  appModule as unknown as {
    default: import("express").Express;
  }
).default;

const PORT = process.env.PORT || 3000;

app.listen(Number(PORT), () => {
  console.log(`LinkScale server running on port ${PORT}`);
  startOutboxWorker();
});
}

startServer().catch((error) => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
