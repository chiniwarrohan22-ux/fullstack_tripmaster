import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import { connectDatabase } from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import { assertAuthConfiguration } from "./middleware/auth.js";

const app = express();

const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:5173",
  "http://127.0.0.1:5173",
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : null,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : null,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use(async (req, res, next) => {
  try {
    assertAuthConfiguration();
    await connectDatabase();
    next();
  } catch (error) {
    next(error);
  }
});
app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api", healthRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error, req, res, next) => {
  const statusCode =
    Number.isInteger(error.status) && error.status >= 400 && error.status < 500
      ? error.status
      : 500;

  if (statusCode === 500) {
    console.error("Unhandled server error:", error);
  }

  const message =
    statusCode === 400
      ? "Invalid request body."
      : statusCode === 413
        ? "Request body is too large."
        : "Internal server error.";

  res.status(statusCode).json({ message });
});

const port = process.env.PORT || 5000;

async function startServer() {
  try {
    assertAuthConfiguration();
    await connectDatabase();
    app.listen(port, "0.0.0.0", () => {
      console.log(`TripMaster API listening on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start TripMaster API:", error.message);
    process.exitCode = 1;
  }
}

if (process.env.VERCEL !== "1") {
  startServer();
}

export default app;
