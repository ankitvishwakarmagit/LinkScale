
interface AnalyticsMetrics {
  processedEvents: number;
  failedAttempts: number;
  totalProcessingTimeMs: number;
  workerStartedAt: number | null;
}

const metrics: AnalyticsMetrics = {
  processedEvents: 0,
  failedAttempts: 0,
  totalProcessingTimeMs: 0,
  workerStartedAt: null,
};

export function startMetrics() {
  metrics.workerStartedAt = Date.now();
}

export function recordProcessedEvent(durationMs: number) {
  metrics.processedEvents++;
  metrics.totalProcessingTimeMs += durationMs;
}

export function recordFailedAttempt(durationMs: number) {
  metrics.failedAttempts++;
  metrics.totalProcessingTimeMs += durationMs;
}

export function getAnalyticsMetrics() {
  const totalAttempts =
    metrics.processedEvents + metrics.failedAttempts;

  return {
    ...metrics,
    averageProcessingTimeMs:
      totalAttempts === 0
        ? 0
        : Number(
            (metrics.totalProcessingTimeMs / totalAttempts).toFixed(2)
          ),
    uptimeSeconds:
      metrics.workerStartedAt === null
        ? 0
        : Math.floor(
            (Date.now() - metrics.workerStartedAt) / 1000
          ),
  };
}
