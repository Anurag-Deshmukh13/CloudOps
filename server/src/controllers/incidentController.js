import mongoose from "mongoose";
import Incident from "../models/Incident.js";
import Activity from "../models/Activity.js";
import User from "../models/User.js";
import {
  createIncidentService,
  getIncidentsService,
} from "../services/incidentService.js";
import {
  createIncidentSchema,
  updateIncidentSchema,
} from "../utils/validators.js";

// Create a new incident
export const createIncident = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    const validation = createIncidentSchema.safeParse({
      title,
      description,
      category,
      priority,
    });

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident data",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "Title, description and category are required",
      });
    }

    const incident = await createIncidentService(
      validation.data,
      req.user.id
    );

    return res.status(201).json({
      success: true,
      message: "Incident created successfully",
      incident,
    });
  } catch (error) {
    console.error("Create incident error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create incident",
    });
  }
};


// Get all incidents with filtering and pagination

export const getIncidents = async (req, res) => {
  try {
    const result = await getIncidentsService(
      req.query,
      req.user
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Get incidents error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve incidents",
    });
  }
};

// Get a single incident by ID

export const getIncidentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    const incident = await Incident.findById(id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email");

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    // Enforce role-based access
    const userId = req.user.id;

    const isAdmin = req.user.role === "admin";

    const isReporter =
      req.user.role === "reporter" &&
      incident.createdBy?._id?.toString() === userId;

    const isAssignedEngineer =
      req.user.role === "engineer" &&
      incident.assignedTo?._id.toString() === userId;

    if (!isAdmin && !isReporter && !isAssignedEngineer) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this incident",
      });
    }

    const activities = await Activity.find({
      incident: incident._id,
    })
      .populate("actor", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      incident,
      activities,
    });
  } catch (error) {
    console.error("Get incident error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve incident",
    });
  }
};

export const updateIncident = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority } = req.body;

    const validation = updateIncidentSchema.safeParse({
      status,
      priority,
    });

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident update data",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    if (!status && !priority) {
      return res.status(400).json({
        success: false,
        message: "Provide a status or priority to update",
      });
    }

    const updates = {};

    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    const isAdmin = req.user.role === "admin";

    const isAssignedEngineer =
      req.user.role === "engineer" &&
      incident.assignedTo?.toString() === req.user.id;

    if (!isAdmin && !isAssignedEngineer) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this incident",
      });
    }

    const activities = [];

    if (status && status !== incident.status) {
      activities.push({
        incident: incident._id,
        actor: req.user.id,
        type: "status_change",
        message: `Status changed from ${incident.status} to ${status}`,
        metadata: {
          oldValue: incident.status,
          newValue: status,
        },
      });
    }

    if (priority && priority !== incident.priority) {
      activities.push({
        incident: incident._id,
        actor: req.user.id,
        type: "priority_change",
        message: `Priority changed from ${incident.priority} to ${priority}`,
        metadata: {
          oldValue: incident.priority,
          newValue: priority,
        },
      });
    }

    Object.assign(incident, updates);
    await incident.save();

    if (activities.length > 0) {
      await Activity.insertMany(activities);
    }

    return res.status(200).json({
      success: true,
      message: "Incident updated successfully",
      incident,
    });
  } catch (error) {
    console.error("Update incident error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update incident",
    });
  }
};

export const assignIncident = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    if (!mongoose.isValidObjectId(assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "A valid engineer ID is required",
      });
    }

    const engineer = await User.findById(assignedTo);

    if (!engineer || engineer.role !== "engineer") {
      return res.status(400).json({
        success: false,
        message: "Assigned user must have the engineer role",
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    const previousAssignee = incident.assignedTo;

    incident.assignedTo = engineer._id;
    await incident.save();

    await Activity.create({
      incident: incident._id,
      actor: req.user.id,
      type: "assignment",
      message: `Incident assigned to ${engineer.name}`,
      metadata: {
        previousAssignee,
        newAssignee: engineer._id,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Incident assigned successfully",
      incident,
    });
  } catch (error) {
    console.error("Assign incident error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to assign incident",
    });
  }
};

export const addIncidentComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Comment must contain 1 to 2000 characters",
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    // Check whether the user is authorized to comment
    const isAdmin = req.user.role === "admin";

    const isReporterOwner =
      req.user.role === "reporter" &&
      incident.createdBy?.toString() === req.user.id;

    const isAssignedEngineer =
      req.user.role === "engineer" &&
      incident.assignedTo?.toString() === req.user.id;

    if (!isAdmin && !isReporterOwner && !isAssignedEngineer) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to comment on this incident",
      });
    }

    const activity = await Activity.create({
      incident: incident._id,
      actor: req.user.id,
      type: "comment",
      message: message.trim(),
    });

    await activity.populate("actor", "name email");

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      activity,
    });
  } catch (error) {
    console.error("Add comment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to add comment",
    });
  }
};

export const getEngineers = async (req, res) => {
  try {
    const engineers = await User.find({ role: "engineer" })
      .select("name email");

    return res.status(200).json({
      success: true,
      engineers,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve engineers",
    });
  }
};