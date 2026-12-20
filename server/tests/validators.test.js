import { test } from "node:test";
import assert from "node:assert/strict";

import {
  registerSchema,
  loginSchema,
  createIncidentSchema,
  updateIncidentSchema,
} from "../src/utils/validators.js";

// Registration tests
test("Registration should accept valid user data", () => {
  const result = registerSchema.safeParse({
    name: "Anurag",
    email: "anurag@example.com",
    password: "StrongPass123",
  });

  assert.equal(result.success, true);
});

test("Registration should reject passwords shorter than 8 characters", () => {
  const result = registerSchema.safeParse({
    name: "Anurag",
    email: "anurag@example.com",
    password: "short",
  });

  assert.equal(result.success, false);
});

// Login tests
test("Login should accept valid credentials", () => {
  const result = loginSchema.safeParse({
    email: "anurag@example.com",
    password: "password123",
  });

  assert.equal(result.success, true);
});

test("Login should reject an invalid email", () => {
  const result = loginSchema.safeParse({
    email: "invalid-email",
    password: "password123",
  });

  assert.equal(result.success, false);
});

// Incident creation tests
test("Incident creation should accept valid incident data", () => {
  const result = createIncidentSchema.safeParse({
    title: "Database connection failure",
    description: "The production database is unavailable.",
    category: "database",
    priority: "critical",
  });

  assert.equal(result.success, true);
});

test("Incident creation should reject an invalid category", () => {
  const result = createIncidentSchema.safeParse({
    title: "Database connection failure",
    description: "The production database is unavailable.",
    category: "invalid-category",
  });

  assert.equal(result.success, false);
});

// Incident update tests
test("Incident update should accept a valid status", () => {
  const result = updateIncidentSchema.safeParse({
    status: "in_progress",
  });

  assert.equal(result.success, true);
});

test("Incident update should reject an empty update", () => {
  const result = updateIncidentSchema.safeParse({});

  assert.equal(result.success, false);
});

test("Login should reject passwords longer than 128 characters", () => {
  const result = loginSchema.safeParse({
    email: "anurag@example.com",
    password: "a".repeat(129),
  });

  assert.equal(result.success, false);
});

test("Login accepts a password of exactly 72 UTF-8 bytes", () => {
  const result = loginSchema.safeParse({
    email: "test@example.com",
    password: "a".repeat(72),
  });

  assert.equal(result.success, true);
});

test("Login rejects passwords exceeding 72 UTF-8 bytes", () => {
  const result = loginSchema.safeParse({
    email: "test@example.com",
    password: "a".repeat(73),
  });

  assert.equal(result.success, false);
});

test("Login rejects whitespace-only passwords", () => {
  const result = loginSchema.safeParse({
    email: "test@example.com",
    password: "   ",
  });

  assert.equal(result.success, false);
});

test("Registration rejects whitespace-only passwords", () => {
  const result = registerSchema.safeParse({
    name: "Test User",
    email: "test@example.com",
    password: "        ",
  });

  assert.equal(result.success, false);
});

test("Login rejects multibyte passwords exceeding 72 UTF-8 bytes", () => {
  const result = loginSchema.safeParse({
    email: "test@example.com",
    password: "é".repeat(37),
  });

  assert.equal(result.success, false);
});