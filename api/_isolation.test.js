import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { signToken } from "./_auth.js";

function createMockRes() {
  const headers = {};
  return {
    statusCode: 200,
    body: null,
    headers,
    setHeader(k, v) {
      headers[k] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    end() {
      return this;
    },
  };
}

test("User A receives 404 when attempting GET, PUT, or DELETE on User B's job", async (t) => {
  process.env.MONGO_URI = "mongodb://localhost:27017/test-isolation";
  global._mongoose = { conn: {}, promise: Promise.resolve({}) };

  const { default: Job } = await import("../lib/models/Job.js");
  const { default: jobByIdHandler } = await import("./jobs/[id].js");

  const userAId = new mongoose.Types.ObjectId().toString();
  const userBId = new mongoose.Types.ObjectId().toString();
  const jobId = new mongoose.Types.ObjectId().toString();
  const userBJob = { _id: jobId, userId: userBId, company: "Stripe", position: "Engineer", status: "Applied" };

  t.mock.method(Job, "findOne", async (filter) =>
    filter._id === jobId && filter.userId === userBId ? userBJob : null
  );
  t.mock.method(Job, "findOneAndUpdate", async (filter) =>
    filter._id === jobId && filter.userId === userBId ? userBJob : null
  );
  t.mock.method(Job, "findOneAndDelete", async (filter) =>
    filter._id === jobId && filter.userId === userBId ? userBJob : null
  );

  const tokenA = signToken({ userId: userAId, email: "a@example.com", name: "User A" });
  const tokenB = signToken({ userId: userBId, email: "b@example.com", name: "User B" });

  // User A -> GET User B's job => 404
  const getRes = createMockRes();
  await jobByIdHandler(
    { method: "GET", query: { id: jobId }, headers: { authorization: `Bearer ${tokenA}` } },
    getRes
  );
  assert.equal(getRes.statusCode, 404);
  assert.equal(getRes.body.message, "Job not found");

  // User A -> PUT User B's job => 404
  const putRes = createMockRes();
  await jobByIdHandler(
    {
      method: "PUT",
      query: { id: jobId },
      headers: { authorization: `Bearer ${tokenA}` },
      body: { status: "Offer" },
    },
    putRes
  );
  assert.equal(putRes.statusCode, 404);
  assert.equal(putRes.body.message, "Job not found");

  // User A -> DELETE User B's job => 404
  const delRes = createMockRes();
  await jobByIdHandler(
    { method: "DELETE", query: { id: jobId }, headers: { authorization: `Bearer ${tokenA}` } },
    delRes
  );
  assert.equal(delRes.statusCode, 404);
  assert.equal(delRes.body.message, "Job not found");

  // User B -> GET User B's own job => 200
  const ownerRes = createMockRes();
  await jobByIdHandler(
    { method: "GET", query: { id: jobId }, headers: { authorization: `Bearer ${tokenB}` } },
    ownerRes
  );
  assert.equal(ownerRes.statusCode, 200);
  assert.equal(ownerRes.body.company, "Stripe");
});
