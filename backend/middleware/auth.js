import jwt from "jsonwebtoken";
import User from "../models/User.js";

export function assertAuthConfiguration() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET must be set to at least 32 characters.");
  }
}

export async function requireAuth(req, res, next) {
  const token = req.cookies?.tripmaster_session;
  if (!token) {
    return res.status(401).json({ message: "Please sign in to continue." });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { issuer: "tripmaster" });
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }

  if (!payload || typeof payload !== "object" || typeof payload.sub !== "string") {
    return res.status(401).json({ message: "Your session is invalid. Please sign in again." });
  }

  try {
    const user = await User.findById(payload.sub).select("_id name email role");
    if (!user) {
      return res.status(401).json({ message: "Your account is no longer available." });
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Administrator access is required." });
  }

  return next();
}
