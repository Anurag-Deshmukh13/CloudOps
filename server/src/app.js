import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./routes/authRoutes.js";
import incidentRoutes from "./routes/incidentRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

// Security middleware
app.use(helmet());

// Frontend communication
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// JSON request handling
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/users", userRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CloudOps API is running",
    timestamp: new Date().toISOString(),
  });
});

// Handle undefined routes
app.use(notFound);

// Centralized error handling
app.use(errorHandler);

export default app;