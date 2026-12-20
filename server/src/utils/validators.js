
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1),
});

export const createIncidentSchema = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(10).max(5000),
  category: z.enum([
    "infrastructure",
    "network",
    "application",
    "database",
    "security",
    "other",
  ]),
  priority: z.enum([
    "low",
    "medium",
    "high",
    "critical",
  ]).optional(),
});

export const updateIncidentSchema = z.object({
  status: z.enum([
    "open",
    "acknowledged",
    "in_progress",
    "resolved",
    "closed",
  ]).optional(),

  priority: z.enum([
    "low",
    "medium",
    "high",
    "critical",
  ]).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided" }
);
