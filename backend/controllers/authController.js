import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

const SESSION_COOKIE = "tripmaster_session";
const SESSION_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function setSessionCookie(user, res) {
  const token = jwt.sign(
    { sub: String(user._id) },
    process.env.JWT_SECRET,
    { expiresIn: "7d", issuer: "tripmaster" },
  );

  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });
}

function validEmail(value) {
  return (
    typeof value === "string" &&
    value.trim().length <= 254 &&
    emailPattern.test(value.trim())
  );
}

function getRegistrationInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const { name, email, password } = body;
  const normalizedName = typeof name === "string" ? name.trim() : "";
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (
    normalizedName.length < 2 ||
    normalizedName.length > 100 ||
    !validEmail(normalizedEmail) ||
    typeof password !== "string" ||
    Buffer.byteLength(password, "utf8") < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return null;
  }

  return { name: normalizedName, email: normalizedEmail, password };
}

function getLoginInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const { email, password } = body;
  if (
    !validEmail(email) ||
    typeof password !== "string" ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return null;
  }

  return { email: email.trim().toLowerCase(), password };
}

export async function register(req, res, next) {
  const input = getRegistrationInput(req.body);
  if (!input) {
    return res.status(400).json({
      message: "Enter a valid name and email, and a password of 8 to 72 bytes.",
    });
  }

  try {
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    setSessionCookie(user, res);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "An account with that email already exists." });
    }
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: "The account details are invalid." });
    }
    return next(error);
  }
}

export async function login(req, res, next) {
  const input = getLoginInput(req.body);
  if (!input) {
    return res.status(400).json({ message: "Enter a valid email and password." });
  }

  try {
    const user = await User.findOne({ email: input.email }).select("+passwordHash");
    const passwordMatches =
      user?.passwordHash && (await bcrypt.compare(input.password, user.passwordHash));

    if (!passwordMatches) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }

    setSessionCookie(user, res);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}

export async function googleLogin(req, res, next) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const credential = req.body?.credential;

  if (!clientId) {
    return res.status(503).json({
      message: "Google sign-in is not configured. Add GOOGLE_CLIENT_ID to backend/.env.",
    });
  }
  if (typeof credential !== "string" || credential.length > 10_000) {
    return res.status(400).json({ message: "A Google credential is required." });
  }

  let googleProfile;
  try {
    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({ idToken: credential, audience: clientId });
    googleProfile = ticket.getPayload();
  } catch (error) {
    console.error("Google credential verification failed:", error.message);
    return res.status(401).json({ message: "Google could not verify this sign-in." });
  }

  if (
    !googleProfile?.sub ||
    typeof googleProfile.email !== "string" ||
    googleProfile.email.length > 254 ||
    !emailPattern.test(googleProfile.email.trim()) ||
    googleProfile.email_verified !== true
  ) {
    return res.status(401).json({ message: "Use a Google account with a verified email." });
  }

  try {
    const email = googleProfile.email.trim().toLowerCase();
    let user = await User.findOne({ googleId: googleProfile.sub });

    if (!user) {
      user = await User.findOne({ email });
      if (user && user.googleId && user.googleId !== googleProfile.sub) {
        return res.status(409).json({ message: "That email is linked to another Google account." });
      }

      if (user) {
        user.googleId = googleProfile.sub;
        if (googleProfile.name) {
          user.name = googleProfile.name.slice(0, 100);
        }
        await user.save();
      } else {
        user = await User.create({
          name: (googleProfile.name?.trim().length >= 2
            ? googleProfile.name.trim()
            : email.split("@")[0]).slice(0, 100),
          email,
          googleId: googleProfile.sub,
        });
      }
    }

    setSessionCookie(user, res);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "This Google account is already linked." });
    }
    return next(error);
  }
}

export function currentUser(req, res) {
  return res.json({ user: publicUser(req.user) });
}

export function logout(req, res) {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return res.json({ message: "Signed out successfully." });
}
