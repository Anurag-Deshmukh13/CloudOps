import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import request from "supertest";

import authorizeRoles from "../src/middleware/roleMiddleware.js";

const app = express();

app.get(
  "/api/admin",
  (req, res, next) => {
    req.user = { id: "test-user", role: req.headers["x-test-role"] };
    next();
  },
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted",
    });
  }
);

test("Admin should access admin-only routes", async () => {
  const response = await request(app)
    .get("/api/admin")
    .set("x-test-role", "admin");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
});

test("Engineer should be denied admin-only routes", async () => {
  const response = await request(app)
    .get("/api/admin")
    .set("x-test-role", "engineer");

  assert.equal(response.status, 403);
  assert.equal(response.body.success, false);
});

test("Reporter should be denied admin-only routes", async () => {
  const response = await request(app)
    .get("/api/admin")
    .set("x-test-role", "reporter");

  assert.equal(response.status, 403);
  assert.equal(response.body.success, false);
});

test("Request without an authenticated user should be denied", async () => {
  const testApp = express();

  testApp.get(
    "/api/admin",
    authorizeRoles("admin"),
    (req, res) => res.status(200).json({ success: true })
  );

  const response = await request(testApp).get("/api/admin");

  assert.equal(response.status, 403);
});