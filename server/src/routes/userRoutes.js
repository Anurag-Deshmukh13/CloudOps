
import express from "express";

import {
  getUsers,
  updateUserRole,
} from "../controllers/userController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// All user-management routes require authentication
router.use(protect);

// Only administrators can manage users
router.use(authorizeRoles("admin"));

// List all users
router.get("/", getUsers);

// Change a user's role
router.patch("/:id/role", updateUserRole);

export default router;
