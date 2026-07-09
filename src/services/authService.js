import api from "./api";
import { mockUsers } from "../data/mockData";

export const authService = {
  /**
   * Log in a user by validating their role and email.
   * Resolves with the user profile on success.
   */
  login: async (role, email, password) => {
    try {
      const response = await api.post("/auth/login", { role, email, password });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.error || "Login request failed. Please check your credentials.";
      throw new Error(message);
    }
  },

  /**
   * Retrieves the mock profile details for the selected role.
   * Useful for showing details in the preview card before logging in.
   */
  getPreviewDetails: (role) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const user = mockUsers[role.toLowerCase()];
        resolve(user || null);
      }, 50);
    });
  }
};
