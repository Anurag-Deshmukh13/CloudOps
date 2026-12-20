
import api from "./api";

const userService = {
  async getAll() {
    const response = await api.get("/users");
    return response.data;
  },

  async updateRole(id, role) {
    const response = await api.patch(`/users/${id}/role`, {
      role,
    });
    return response.data;
  },
};

export default userService;
