import { applySecurityHeaders } from "./_security.js";

export default function handler(req, res) {
  if (applySecurityHeaders(req, res)) return;

  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  return res.status(200).json({
    status: "ok",
    service: "job-tracker-api",
    timestamp: new Date().toISOString(),
  });
}
