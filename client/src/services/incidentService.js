
import api from "./api";

const incidentService = {
  // Retrieve incidents with optional filters
  async getAll(params = {}) {
    const response = await api.get("/incidents", { params });
    return response.data;
  },

  async getEngineers() {
    const response = await api.get("/incidents/engineers");
    return response.data;
  },

  // Retrieve one incident with its activity history
  async getById(id) {
    const response = await api.get(`/incidents/${id}`);
    return response.data;
  },

  // Create a new incident
  async create(incidentData) {
    const response = await api.post("/incidents", incidentData);
    return response.data;
  },

  // Update incident status or priority
  async update(id, updates) {
    const response = await api.put(`/incidents/${id}`, updates);
    return response.data;
  },

  // Assign an incident to an engineer
  async assign(id, assignedTo) {
    const response = await api.patch(`/incidents/${id}/assign`, {
      assignedTo,
    });
    return response.data;
  },

  // Add a comment to an incident
  async addComment(id, message) {
    const response = await api.post(`/incidents/${id}/comments`, {
      message,
    });
    return response.data;
  },
};

export default incidentService;
