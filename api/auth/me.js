import { connectDB } from "../_db.js";
import { verifyToken } from "../_auth.js";
import { applySecurityHeaders, safeServerError } from "../_security.js";
import User from "../../lib/models/User.js";

export default async function handler(req, res) {
  if (applySecurityHeaders(req, res)) return;

  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const auth = verifyToken(req);
  if (!auth) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    await connectDB();
    const user = await User.findById(auth.userId).select("-passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({
      id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    });
  } catch (err) {
    return safeServerError(res, err);
  }
}
