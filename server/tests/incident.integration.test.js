import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import User from "../src/models/User.js";
import Incident from "../src/models/Incident.js";

import app from "../src/app.js";
import {
  startTestDatabase,
  stopTestDatabase,
} from "./helpers/database.js";

let engineerToken;
let adminToken;
let engineerId;
let secondReporterToken;
let incidentId;
let reporterToken;

before(async () => {
  await startTestDatabase();

  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Incident Reporter",
      email: "incident-reporter@example.com",
      password: "StrongPass123",
    });

  reporterToken = response.body.token;

  const secondReporterResponse = await request(app)
    .post("/api/auth/register")
    .send({
        name: "Second Reporter",
        email: "second-reporter@example.com",
        password: "StrongPass123",
    });

    secondReporterToken = secondReporterResponse.body.token;

    const admin = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test Admin",
            email: "test-admin@example.com",
            password: "StrongPass123",
        });

        const engineer = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test Engineer",
            email: "test-engineer@example.com",
            password: "StrongPass123",
        });
    await User.findOneAndUpdate(
        { email: "test-admin@example.com" },
        { role: "admin" }
    );

    const engineerUser = await User.findOneAndUpdate(
        { email: "test-engineer@example.com" },
        { role: "engineer" },
        { returnDocument: "after" }
    );

    adminToken = admin.body.token;
    engineerId = engineerUser._id.toString();
    engineerToken = engineer.body.token;
});

after(async () => {
  await stopTestDatabase();
});

test("Reporter should be able to create an incident", async () => {
  const response = await request(app)
    .post("/api/incidents")
    .set("Authorization", `Bearer ${reporterToken}`)
    .send({
      title: "Production API Failure",
      description: "The production API is returning server errors.",
      category: "application",
      priority: "high",
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.ok(response.body.incident);

  incidentId = response.body.incident._id;
});

test("Reporter should be able to retrieve their own incident", async () => {
  const response = await request(app)
    .get(`/api/incidents/${incidentId}`)
    .set("Authorization", `Bearer ${reporterToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.incident._id, incidentId);
});

test("Reporter should not access another reporter's incident", async () => {
  const response = await request(app)
    .get(`/api/incidents/${incidentId}`)
    .set("Authorization", `Bearer ${secondReporterToken}`);

  assert.equal(response.status, 403);
  assert.equal(response.body.success, false);
});

test("Reporter should see their own incidents in the incident list", async () => {
  const response = await request(app)
    .get("/api/incidents")
    .set("Authorization", `Bearer ${reporterToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.ok(Array.isArray(response.body.incidents));
  assert.equal(response.body.incidents.length, 1);
  assert.equal(response.body.incidents[0]._id, incidentId);
});

test("Unauthenticated users should not access incidents", async () => {
  const response = await request(app)
    .get("/api/incidents");

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

test("Admin should be able to assign an incident to an engineer", async () => {
  const response = await request(app)
    .patch(`/api/incidents/${incidentId}/assign`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      assignedTo: engineerId,
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
});

test("Reporter should not be allowed to assign an incident", async () => {
  const response = await request(app)
    .patch(`/api/incidents/${incidentId}/assign`)
    .set("Authorization", `Bearer ${reporterToken}`)
    .send({
      assignedTo: engineerId,
    });

  assert.equal(response.status, 403);
  assert.equal(response.body.success, false);
});

test("Assigned engineer should be able to retrieve their incident", async () => {
  const response = await request(app)
    .get(`/api/incidents/${incidentId}`)
    .set("Authorization", `Bearer ${engineerToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.incident._id, incidentId);
});

test("Engineer should not access an incident assigned to another engineer", async () => {
  const anotherEngineer = await User.create({
    name: "Another Engineer",
    email: "another-engineer@example.com",
    password: "HashedPassword123",
    role: "engineer",
  });

  const incident = await Incident.findById(incidentId);

  incident.assignedTo = anotherEngineer._id;
  await incident.save();

  const response = await request(app)
    .get(`/api/incidents/${incidentId}`)
    .set("Authorization", `Bearer ${engineerToken}`);

  assert.equal(response.status, 403);
  assert.equal(response.body.success, false);

  // Restore the original engineer assignment
  incident.assignedTo = engineerId;
  await incident.save();
});

test("Assigned engineer should be able to update incident status", async () => {
  const response = await request(app)
    .put(`/api/incidents/${incidentId}`)
    .set("Authorization", `Bearer ${engineerToken}`)
    .send({
      status: "in_progress",
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
});

test("Reporter should not be allowed to update incident status", async () => {
  const response = await request(app)
    .put(`/api/incidents/${incidentId}`)
    .set("Authorization", `Bearer ${reporterToken}`)
    .send({
      status: "resolved",
    });

  assert.equal(response.status, 403);
  assert.equal(response.body.success, false);
});

test("Reporter should be able to comment on their own incident", async () => {
  const response = await request(app)
    .post(`/api/incidents/${incidentId}/comments`)
    .set("Authorization", `Bearer ${reporterToken}`)
    .send({
        message: "We are investigating the production API failure.",
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
});

test("Reporter should not comment on another reporter's incident", async () => {
  const response = await request(app)
    .post(`/api/incidents/${incidentId}/comments`)
    .set("Authorization", `Bearer ${secondReporterToken}`)
    .send({
      message: "Unauthorized comment attempt.",
    });

  assert.equal(response.status, 403);
  assert.equal(response.body.success, false);
});

test("API should reject an invalid incident ID", async () => {
  const response = await request(app)
    .get("/api/incidents/invalid-id")
    .set("Authorization", `Bearer ${reporterToken}`);

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("API should reject empty incident comments", async () => {
  const response = await request(app)
    .post(`/api/incidents/${incidentId}/comments`)
    .set("Authorization", `Bearer ${reporterToken}`)
    .send({
      message: "   ",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("Assigned engineer should be able to update incident priority", async () => {
  const response = await request(app)
    .put(`/api/incidents/${incidentId}`)
    .set("Authorization", `Bearer ${engineerToken}`)
    .send({
      priority: "critical",
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
});

test("API should reject an invalid incident priority", async () => {
  const response = await request(app)
    .put(`/api/incidents/${incidentId}`)
    .set("Authorization", `Bearer ${engineerToken}`)
    .send({
      priority: "urgent",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("Incident list should support pagination", async () => {
  const response = await request(app)
    .get("/api/incidents?page=1&limit=1")
    .set("Authorization", `Bearer ${reporterToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.incidents.length, 1);
});

test("Incident list should support searching by title", async () => {
  const response = await request(app)
    .get("/api/incidents?search=Production API Failure")
    .set("Authorization", `Bearer ${reporterToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.incidents.length, 1);
  assert.equal(response.body.incidents[0]._id, incidentId);
});

test("Incident list should support filtering by status", async () => {
  const response = await request(app)
    .get("/api/incidents?status=in_progress")
    .set("Authorization", `Bearer ${engineerToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.ok(response.body.incidents.length >= 1);

  assert.ok(
    response.body.incidents.every(
      (incident) => incident.status === "in_progress"
    )
  );
});

test("Incident list should support filtering by priority", async () => {
  const response = await request(app)
    .get("/api/incidents?priority=critical")
    .set("Authorization", `Bearer ${engineerToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.ok(response.body.incidents.length >= 1);

  assert.ok(
    response.body.incidents.every(
      (incident) => incident.priority === "critical"
    )
  );
});

test("Incident list should support filtering by category", async () => {
  const response = await request(app)
    .get("/api/incidents?category=application")
    .set("Authorization", `Bearer ${engineerToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.ok(response.body.incidents.length >= 1);

  assert.ok(
    response.body.incidents.every(
      (incident) => incident.category === "application"
    )
  );
});