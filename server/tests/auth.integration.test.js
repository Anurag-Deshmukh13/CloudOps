import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import app from "../src/app.js";
import {
  startTestDatabase,
  stopTestDatabase,
} from "./helpers/database.js";

before(async () => {
  await startTestDatabase();
});

after(async () => {
  await stopTestDatabase();
});

const testUser = {
  name: "Test User",
  email: "integration-test@example.com",
  password: "StrongPass123",
};

test("Registration should create a reporter account", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      ...testUser,
      role: "admin",
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.user.role, "reporter");
  assert.ok(response.body.token);
  assert.equal(response.body.user.email, testUser.email);
  assert.equal(response.body.user.password, undefined);
});

test("Registration should reject duplicate email addresses", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send(testUser);

  assert.equal(response.status, 409);
  assert.equal(response.body.success, false);
});

test("Login should accept valid credentials", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: testUser.email,
      password: testUser.password,
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.ok(response.body.token);
  assert.equal(response.body.user.role, "reporter");
});

test("Login should reject an incorrect password", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: testUser.email,
      password: "WrongPassword123",
    });

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

test("GET /api/auth/me should return the authenticated user", async () => {
  const loginResponse = await request(app)
    .post("/api/auth/login")
    .send({
      email: testUser.email,
      password: testUser.password,
    });

  const token = loginResponse.body.token;

  const response = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${token}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.user.email, testUser.email);
  assert.equal(response.body.user.role, "reporter");
  assert.equal(response.body.user.password, undefined);
});

test("GET /api/auth/me should reject requests without a token", async () => {
  const response = await request(app)
    .get("/api/auth/me");

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});