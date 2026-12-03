import mongoose from "mongoose";
import { connectDB } from "../_db.js";
import { verifyToken } from "../_auth.js";
import { applySecurityHeaders, safeServerError } from "../_security.js";
import { validateJobPayload } from "../_validate.js";
import Job from "../../lib/models/Job.js";

export default async function handler(req, res) {
  if (applySecurityHeaders(req, res)) return;

  const auth = verifyToken(req);
  if (!auth) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const { id } = req.query || {};
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid or missing job id" });
  }

  try {
    await connectDB();

    if (req.method === "GET") {
      const job = await Job.findOne({ _id: id, userId: auth.userId });
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      return res.status(200).json(job);
    }

    if (req.method === "PUT" || req.method === "PATCH") {
      const validation = validateJobPayload(req.body || {}, { partial: true });
      if (!validation.valid) {
        return res.status(400).json({ message: validation.errors.join("; ") });
      }
      if (Object.keys(validation.data).length === 0) {
        return res.status(400).json({ message: "No fields provided to update" });
      }

      const updatedJob = await Job.findOneAndUpdate(
        { _id: id, userId: auth.userId },
        { $set: validation.data },
        { new: true, runValidators: true }
      );
      if (!updatedJob) {
        return res.status(404).json({ message: "Job not found" });
      }
      return res.status(200).json(updatedJob);
    }

    if (req.method === "DELETE") {
      const deleted = await Job.findOneAndDelete({ _id: id, userId: auth.userId });
      if (!deleted) {
        return res.status(404).json({ message: "Job not found" });
      }
      return res.status(200).json({ message: "Job deleted" });
    }

    res.setHeader("Allow", ["GET", "PUT", "PATCH", "DELETE"]);
    return res.status(405).json({ message: "Method Not Allowed" });
  } catch (err) {
    return safeServerError(res, err);
  }
}
