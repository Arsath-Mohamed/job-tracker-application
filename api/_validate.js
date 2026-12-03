export const VALID_STATUSES = new Set(["Applied", "Interview", "Offer", "Rejected"]);

export function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function stripMongoOperators(value) {
  if (Array.isArray(value)) {
    return value.map(stripMongoOperators);
  }
  if (value && typeof value === "object") {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith("$") || k.includes(".")) continue;
      clean[k] = stripMongoOperators(v);
    }
    return clean;
  }
  return value;
}

export function isValidHttpUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateJobPayload(rawBody, { partial = false } = {}) {
  const body = stripMongoOperators(rawBody || {});
  const errors = [];
  const data = {};

  if (!partial || body.company !== undefined) {
    const company = typeof body.company === "string" ? body.company.trim() : "";
    if (!company) {
      errors.push("company is required");
    } else {
      data.company = company;
    }
  }

  if (!partial || body.position !== undefined) {
    const position = typeof body.position === "string" ? body.position.trim() : "";
    if (!position) {
      errors.push("position is required");
    } else {
      data.position = position;
    }
  }

  if (body.status !== undefined) {
    if (!VALID_STATUSES.has(body.status)) {
      errors.push("status must be one of: Applied, Interview, Offer, Rejected");
    } else {
      data.status = body.status;
    }
  }

  if (body.jobUrl !== undefined) {
    const jobUrl = typeof body.jobUrl === "string" ? body.jobUrl.trim() : "";
    if (!isValidHttpUrl(jobUrl)) {
      errors.push("jobUrl must be a valid http or https URL");
    } else {
      data.jobUrl = jobUrl;
    }
  }

  if (body.location !== undefined) {
    data.location = typeof body.location === "string" ? body.location.trim() : "";
  }
  if (body.salary !== undefined) {
    data.salary = typeof body.salary === "string" ? body.salary.trim() : "";
  }
  if (body.notes !== undefined) {
    data.notes = typeof body.notes === "string" ? body.notes : "";
  }
  if (body.appliedDate !== undefined && body.appliedDate !== "") {
    const d = new Date(body.appliedDate);
    if (Number.isNaN(d.getTime())) {
      errors.push("appliedDate must be a valid date");
    } else {
      data.appliedDate = d;
    }
  }

  return { valid: errors.length === 0, errors, data };
}
