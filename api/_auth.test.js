import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword, signToken, verifyToken } from "./_auth.js";

test("hashPassword and verifyPassword validate matching passwords", () => {
  const hash = hashPassword("super-secret-pass");
  assert.ok(hash.includes(":"));
  assert.equal(verifyPassword("super-secret-pass", hash), true);
  assert.equal(verifyPassword("wrong-password", hash), false);
  assert.equal(verifyPassword("anything", "malformed"), false);
});

test("signToken and verifyToken round-trip user payload", () => {
  const token = signToken({ userId: "123", email: "alex@example.com", name: "Alex" });
  const req = { headers: { authorization: `Bearer ${token}` } };
  const decoded = verifyToken(req);
  assert.equal(decoded.userId, "123");
  assert.equal(decoded.email, "alex@example.com");
  assert.equal(decoded.name, "Alex");
});

test("verifyToken rejects missing or tampered tokens", () => {
  assert.equal(verifyToken({ headers: {} }), null);
  assert.equal(verifyToken({ headers: { authorization: "Bearer invalid.token.here" } }), null);

  const token = signToken({ userId: "123" });
  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(verifyToken({ headers: { authorization: `Bearer ${tampered}` } }), null);
});
