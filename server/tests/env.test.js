import test from "node:test";
import assert from "node:assert/strict";
import validateEnvironment from "../src/config/env.js";

test("Environment validation", async (t) => {
  const originalMongoURI = process.env.MONGODB_URI;
  const originalJWTSecret = process.env.JWT_SECRET;

  try {
    process.env.MONGODB_URI = "mongodb://localhost:27017/cloudops";
    process.env.JWT_SECRET = "a".repeat(32);

    await t.test("Rejects missing MONGODB_URI", () => {
      delete process.env.MONGODB_URI;

      assert.throws(
        () => validateEnvironment(),
        /MONGODB_URI/
      );
    });

    await t.test("Rejects missing JWT_SECRET", () => {
      process.env.MONGODB_URI = "mongodb://localhost:27017/cloudops";
      delete process.env.JWT_SECRET;

      assert.throws(
        () => validateEnvironment(),
        /JWT_SECRET/
      );
    });

    await t.test("Rejects JWT_SECRET shorter than 32 characters", () => {
      process.env.JWT_SECRET = "short";

      assert.throws(
        () => validateEnvironment(),
        /at least 32 characters/
      );
    });

    await t.test("Accepts valid environment variables", () => {
      process.env.JWT_SECRET = "a".repeat(32);

      assert.doesNotThrow(() => validateEnvironment());
    });
  } finally {
    if (originalMongoURI === undefined) {
      delete process.env.MONGODB_URI;
    } else {
      process.env.MONGODB_URI = originalMongoURI;
    }

    if (originalJWTSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJWTSecret;
    }
  }
});