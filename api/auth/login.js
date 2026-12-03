import { connectDB } from "../_db.js";
import { verifyPassword, signToken } from "../_auth.js";
import { checkRateLimit, getClientIp } from "../_rateLimit.js";
import { applySecurityHeaders, safeServerError } from "../_security.js";
import User from "../../lib/models/User.js";

export default async function handler(req, res) {
  if (applySecurityHeaders(req, res)) return;

  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`login:${ip}`, { maxRequests: 15, windowMs: 60_000 });
  res.setHeader("X-RateLimit-Remaining", String(limit.remaining));
  if (!limit.allowed) {
    return res.status(429).json({ message: "Too many login attempts. Please try again later." });
  }

  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(400).json({ message: "email and password are required" });
  }

  try {
    await connectDB();
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signToken({ userId: user._id.toString(), email: user.email, name: user.name });
    return res.status(200).json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    return safeServerError(res, err);
  }
}
