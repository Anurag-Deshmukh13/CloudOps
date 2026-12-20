
import Incident from "../models/Incident.js";
import Activity from "../models/Activity.js";

// Create an incident and record its creation activity
export const createIncidentService = async (data, userId) => {
  const incident = await Incident.create({
    title: data.title,
    description: data.description,
    category: data.category,
    priority: data.priority || "medium",
    createdBy: userId,
  });

  await Activity.create({
    incident: incident._id,
    actor: userId,
    type: "created",
    message: "Incident created",
  });

  return incident;
};


export const getIncidentsService = async (query, user) => {
  const {
    status,
    priority,
    category,
    search,
    page = 1,
    limit = 10,
  } = query;

  const filters = {};

  if (user.role === "reporter") {
    filters.createdBy = user.id;
  } else if (user.role === "engineer") {
    filters.assignedTo = user.id;
  }

  if (status) filters.status = status;
  if (priority) filters.priority = priority;
  if (category) filters.category = category;

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filters.title = {
      $regex: escapedSearch,
      $options: "i",
    };
  }

  const currentPage = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));

  const [incidents, total] = await Promise.all([
    Incident.find(filters)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize),

    Incident.countDocuments(filters),
  ]);

  return {
    incidents,
    total,
    page: currentPage,
    pages: Math.ceil(total / pageSize),
  };
};
