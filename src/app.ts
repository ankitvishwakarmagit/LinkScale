
import express from "express";
import healthRoutes from "./routes/health.routes";
import dbHealthRoutes from "./routes/db-health.routes";
import urlRoutes from "./routes/url.routes";



const app = express();

app.use(express.json());

app.use("/health", healthRoutes);

app.use("/health/db", dbHealthRoutes);

app.use("/api/urls", urlRoutes);

export default app;
