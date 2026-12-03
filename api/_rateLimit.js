const buckets = new Map();

export function checkRateLimit(key, { maxRequests = 20, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const entry = buckets.get(key) || [];
  const recent = entry.filter((ts) => now - ts < windowMs);

  if (recent.length >= maxRequests) {
    buckets.set(key, recent);
    return { allowed: false, remaining: 0 };
  }

  recent.push(now);
  buckets.set(key, recent);
  return { allowed: true, remaining: maxRequests - recent.length };
}

export function getClientIp(req) {
  const forwarded = req.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}
