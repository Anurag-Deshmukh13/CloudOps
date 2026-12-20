
import api from "./api";

const authService = {
  async register(userData) {
    const response = await api.post("/auth/register", userData);

    if (response.data.token) {
      sessionStorage.setItem(
        "cloudops_token",
        response.data.token
      );
    }

    return response.data;
  },

  async login(credentials) {
    const response = await api.post("/auth/login", credentials);

    if (response.data.token) {
      sessionStorage.setItem(
        "cloudops_token",
        response.data.token
      );
    }

    return response.data;
  },

  async getMe() {
    const response = await api.get("/auth/me");
    return response.data;
  },

  logout() {
    sessionStorage.removeItem("cloudops_token");
  },
};

export default authService;
