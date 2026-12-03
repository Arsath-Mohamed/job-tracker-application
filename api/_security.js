export function applySecurityHeaders(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Cache-Control", "no-store");

  const origin = req.headers?.origin;
  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  const isLocalDev = process.env.NODE_ENV !== "production" && origin === "http://localhost:3000";

  if (origin && ((allowedOrigin && origin === allowedOrigin) || isLocalDev)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  }

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return true;
  }
  return false;
}

export function safeServerError(res, err) {
  const isProd = process.env.NODE_ENV === "production";
  return res.status(500).json({
    message: isProd ? "Internal server error" : err?.message || "Internal server error",
  });
}
