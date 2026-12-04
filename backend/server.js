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

app.use(
  cors({
    origin: [process.env.CLIENT_URL || "http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  }),
);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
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
    app.listen(port, "127.0.0.1", () => {
      console.log(`TripMaster API listening on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start TripMaster API:", error.message);
    process.exitCode = 1;
  }
}

startServer();
