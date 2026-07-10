import api from "./api";
import { mockKPIs, mockSchedules } from "../data/mockData";

export const dataService = {
  /**
   * Get notices / circulars filtered by user role from the backend API.
   */
  getNotices: async (role) => {
    if (!role) return [];
    try {
      const response = await api.get("/announcements");
      const filtered = response.data.filter((notice) =>
        notice.roles.map(r => r.toLowerCase()).includes(role.toLowerCase())
      );
      return filtered;
    } catch (error) {
      console.error("Failed to fetch announcements from API:", error);
      return [];
    }
  },

  /**
   * Get departments details from the backend API.
   */
  getDepartments: async () => {
    try {
      const response = await api.get("/departments");
      return response.data;
    } catch (error) {
      console.error("Failed to fetch departments from API:", error);
      throw error;
    }
  },

  /**
   * Create a new department via the backend API.
   */
  addDepartment: async (deptData) => {
    try {
      const response = await api.post("/departments", deptData);
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.error || "Failed to create department.";
      throw new Error(msg);
    }
  },

  /**
   * Update an existing department via the backend API.
   */
  updateDepartment: async (id, deptData) => {
    try {
      const response = await api.put(`/departments/${id}`, deptData);
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.error || "Failed to update department.";
      throw new Error(msg);
    }
  },

  /**
   * Delete an existing department via the backend API.
   */
  deleteDepartment: async (id) => {
    try {
      const response = await api.delete(`/departments/${id}`);
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.error || "Failed to delete department.";
      throw new Error(msg);
    }
  },
  /**
   * Fetch standard college fee structures.
   */
  getFeeStructures: async () => {
    try {
      const response = await api.get("/fee-structures");
      return response.data;
    } catch (error) {
      console.error("Failed to fetch fee structures:", error);
      throw error;
    }
  },

  /**
   * Modify standard college fee configuration.
   */
  updateFeeStructure: async (id, data) => {
    try {
      const response = await api.put(`/fee-structures/${id}`, data);
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.error || "Failed to update fee structure.";
      throw new Error(msg);
    }
  },

  /**
   * Create or upsert standard fee configuration.
   */
  saveFeeStructure: async (data) => {
    try {
      const response = await api.post("/fee-structures", data);
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.error || "Failed to save fee structure.";
      throw new Error(msg);
    }
  },

  /**
   * Apply a standard fee template to all matching student records in the database.
   */
  applyFeeStructure: async (id) => {
    try {
      const response = await api.post("/fee-structures/apply", { id });
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.error || "Failed to apply fee structure.";
      throw new Error(msg);
    }
  },

  /**
   * Retrieve active reminders for a logged-in student.
   */
  getStudentReminders: async (rollNo) => {
    try {
      const response = await api.get(`/reminders/student/${rollNo}`);
      return response.data;
    } catch (error) {
      console.error("Failed to load reminders:", error);
      throw error;
    }
  },

  /**
   * Send a new due reminder notice.
   */
  sendReminder: async (rollNo, title, message) => {
    try {
      const response = await api.post("/reminders", { rollNo, title, message });
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.error || "Failed to send reminder.";
      throw new Error(msg);
    }
  },

  /**
   * Mark a student reminder as dismissed/read.
   */
  dismissReminder: async (id) => {
    try {
      const response = await api.put(`/reminders/${id}/read`);
      return response.data;
    } catch (error) {
      console.error("Failed to dismiss reminder:", error);
      throw error;
    }
  },
  /**
   * Get KPI metrics list for the given role.
   */
  getKPIs: (role) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!role || !mockKPIs[role.toLowerCase()]) {
          reject(new Error("No KPIs found for this role"));
          return;
        }
        resolve(mockKPIs[role.toLowerCase()]);
      }, 300);
    });
  },

  /**
   * Get scheduled class/event details for the given role and day.
   */
  getSchedule: (role, day) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!role || !mockSchedules[role.toLowerCase()]) {
          resolve(null);
          return;
        }
        const schedule = mockSchedules[role.toLowerCase()][day];
        resolve(schedule || null);
      }, 400);
    });
  }
};
