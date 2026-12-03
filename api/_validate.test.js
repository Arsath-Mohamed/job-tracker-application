import test from "node:test";
import assert from "node:assert/strict";
import { escapeRegex, isValidHttpUrl, stripMongoOperators, validateJobPayload } from "./_validate.js";
import { checkRateLimit } from "./_rateLimit.js";

test("escapeRegex escapes special regex characters", () => {
  assert.equal(escapeRegex("C++ (Senior).*"), "C\\+\\+ \\(Senior\\)\\.\\*");
});

test("isValidHttpUrl allows http/https and rejects javascript: URLs", () => {
  assert.equal(isValidHttpUrl(""), true);
  assert.equal(isValidHttpUrl("https://stripe.com/jobs"), true);
  assert.equal(isValidHttpUrl("http://localhost:3000"), true);
  assert.equal(isValidHttpUrl("javascript:alert(1)"), false);
  assert.equal(isValidHttpUrl("not-a-url"), false);
});

test("validateJobPayload validates required and optional fields", () => {
  const bad = validateJobPayload({ company: "", position: "Dev", jobUrl: "javascript:void(0)" });
  assert.equal(bad.valid, false);
  assert.equal(bad.errors.length, 2);

  const ok = validateJobPayload({
    company: "  Stripe ",
    position: " Engineer ",
    status: "Interview",
    jobUrl: "https://stripe.com/jobs",
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.data.company, "Stripe");
  assert.equal(ok.data.position, "Engineer");
});

test("stripMongoOperators removes $ and dotted keys", () => {
  const cleaned = stripMongoOperators({
    company: "Stripe",
    $gt: "",
    nested: { $ne: null, "a.b": 1, ok: "yes" },
  });
  assert.deepEqual(cleaned, { company: "Stripe", nested: { ok: "yes" } });
});

test("checkRateLimit enforces maxRequests within window", () => {
  const key = `test-key-${Date.now()}`;
  assert.equal(checkRateLimit(key, { maxRequests: 2, windowMs: 1000 }).allowed, true);
  assert.equal(checkRateLimit(key, { maxRequests: 2, windowMs: 1000 }).allowed, true);
  assert.equal(checkRateLimit(key, { maxRequests: 2, windowMs: 1000 }).allowed, false);
});
