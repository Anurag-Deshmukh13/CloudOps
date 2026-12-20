import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import app from "../src/app.js";

test("GET /api/health should return API health status", async () => {
  const response = await request(app)
    .get("/api/health");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.message, "CloudOps API is running");
  assert.ok(response.body.timestamp);
});

test("Unknown API routes should return 404", async () => {
  const response = await request(app)
    .get("/api/nonexistent-route");

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.equal(
    response.body.message,
    "Route not found: /api/nonexistent-route"
  );
});