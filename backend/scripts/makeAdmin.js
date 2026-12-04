import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";
import { connectDatabase } from "../config/database.js";

const email = process.argv[2]?.trim().toLowerCase();

try {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Usage: npm run make-admin -- registered-user@example.com");
  }

  await connectDatabase();
  const user = await User.findOneAndUpdate(
    { email },
    { role: "admin" },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw new Error("No registered account was found for that email.");
  }

  console.log("Administrator access granted to the registered account.");
} catch (error) {
  console.error("Could not grant administrator access:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
