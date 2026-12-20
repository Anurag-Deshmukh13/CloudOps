import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import request from "supertest";

import protect from "../src/middleware/authMiddleware.js";

const app = express();

app.get("/api/protected", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

test("Protected route should reject requests without a token", async () => {
  const response = await request(app).get("/api/protected");

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Authentication required");
});

test("Protected route should reject an invalid JWT", async () => {
  const response = await request(app)
    .get("/api/protected")
    .set("Authorization", "Bearer invalid-token");

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Invalid or expired token");
});