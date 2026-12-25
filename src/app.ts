
import express from "express";
import helmet from "helmet";
import cors from "cors";

import healthRoutes from "./routes/health.routes";
import dbHealthRoutes from "./routes/db-health.routes";
import urlRoutes from "./routes/url.routes";
import redirectRoutes from "./routes/redirect.routes";
import analyticsRoutes from "./routes/analytics.routes";
import authRoutes from "./routes/auth.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import { errorHandler } from "./middleware/error.middleware";

const app = express();

const allowedOrigins = process.env.CORS_ORIGIN
  ?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean) ?? [];

// Security headers
app.use(helmet());

// Configurable CORS
app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : false,
  })
);

// Request body size limit
app.use(express.json({ limit: "10kb" }));

app.use("/health", healthRoutes);
app.use("/health/db", dbHealthRoutes);

app.use("/api/urls", urlRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Public short URL redirects
app.use("/", redirectRoutes);

app.use(errorHandler);

export default app;
