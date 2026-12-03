import { connectDB } from "../_db.js";
import { verifyToken } from "../_auth.js";
import { applySecurityHeaders, safeServerError } from "../_security.js";
import { escapeRegex, VALID_STATUSES, validateJobPayload } from "../_validate.js";
import Job from "../../lib/models/Job.js";

export default async function handler(req, res) {
  if (applySecurityHeaders(req, res)) return;

  const auth = verifyToken(req);
  if (!auth) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    await connectDB();

    if (req.method === "GET") {
      const { status, search, page, limit } = req.query || {};
      const filter = { userId: auth.userId };

      if (typeof status === "string" && status !== "All") {
        if (!VALID_STATUSES.has(status)) {
          return res.status(400).json({ message: "Invalid status filter" });
        }
        filter.status = status;
      }
      if (typeof search === "string" && search.trim()) {
        const regex = new RegExp(escapeRegex(search.trim()), "i");
        filter.$or = [{ company: regex }, { position: regex }, { notes: regex }, { location: regex }];
      }

      if (page !== undefined || limit !== undefined) {
        const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
        const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));
        const [items, total] = await Promise.all([
          Job.find(filter)
            .sort({ appliedDate: -1, createdAt: -1 })
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum),
          Job.countDocuments(filter),
        ]);
        return res.status(200).json({
          items,
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        });
      }

      const jobs = await Job.find(filter).sort({ appliedDate: -1, createdAt: -1 });
      return res.status(200).json(jobs);
    }

    if (req.method === "POST") {
      const validation = validateJobPayload(req.body || {}, { partial: false });
      if (!validation.valid) {
        return res.status(400).json({ message: validation.errors.join("; ") });
      }
      const job = await Job.create({
        userId: auth.userId,
        ...validation.data,
        appliedDate: validation.data.appliedDate || Date.now(),
      });
      return res.status(201).json(job);
    }

    res.setHeader("Allow", ["GET", "POST"]);
    return res.status(405).json({ message: "Method Not Allowed" });
  } catch (err) {
    return safeServerError(res, err);
  }
}
