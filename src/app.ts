
import express from "express";
import healthRoutes from "./routes/health.routes";
import dbHealthRoutes from "./routes/db-health.routes";

const app = express();

app.use(express.json());

app.use("/health", healthRoutes);

app.use("/health/db", dbHealthRoutes);

export default app;
