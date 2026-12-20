
import express from "express";

import {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  assignIncident,
  addIncidentComment,
  getEngineers,
} from "../controllers/incidentController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// All incident routes require authentication
router.use(protect);

router.post("/", createIncident);
router.get("/", getIncidents);

// Specific route before dynamic ID route
router.get("/engineers", authorizeRoles("admin"), getEngineers);

router.get("/:id", getIncidentById);
router.put("/:id", updateIncident);
router.patch("/:id/assign", authorizeRoles("admin"), assignIncident);
router.post("/:id/comments", addIncidentComment);

export default router;

