
import express from "express";
import healthRoutes from "./routes/health.routes";
import dbHealthRoutes from "./routes/db-health.routes";
import urlRoutes from "./routes/url.routes";
import redirectRoutes from "./routes/redirect.routes";
import analyticsRoutes from "./routes/analytics.routes";
import authRoutes from "./routes/auth.routes";
import dashboardRoutes from "./routes/dashboard.routes";



const app = express();

app.use(express.json());

app.use("/health", healthRoutes);

app.use("/health/db", dbHealthRoutes);

app.use("/api/urls", urlRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/analytics", analyticsRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.use("/", redirectRoutes);

export default app;
