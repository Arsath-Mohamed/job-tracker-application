import { connectDB } from "../_db.js";
import { hashPassword, signToken } from "../_auth.js";
import { checkRateLimit, getClientIp } from "../_rateLimit.js";
import { applySecurityHeaders, safeServerError } from "../_security.js";
import User from "../../lib/models/User.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  if (applySecurityHeaders(req, res)) return;

  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`register:${ip}`, { maxRequests: 10, windowMs: 60_000 });
  res.setHeader("X-RateLimit-Remaining", String(limit.remaining));
  if (!limit.allowed) {
    return res.status(429).json({ message: "Too many registration attempts. Please try again later." });
  }

  const { name, email, password } = req.body || {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({ message: "name, email, and password are required" });
  }

  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (trimmedName.length > 100) {
    return res.status(400).json({ message: "Name must be 100 characters or fewer" });
  }
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return res.status(400).json({ message: "Please provide a valid email address" });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: "Password must be between 8 and 128 characters" });
  }

  try {
    await connectDB();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      passwordHash: hashPassword(password),
    });

    const token = signToken({ userId: user._id.toString(), email: user.email, name: user.name });
    return res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    return safeServerError(res, err);
  }
}
