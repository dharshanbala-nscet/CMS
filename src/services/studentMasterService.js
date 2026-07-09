import api from "./api";

export const studentMasterService = {
  /**
   * Fetch all student master spreadsheet records from the backend API.
   * Returns a Promise resolving to the array of students with computed columns pre-populated.
   */
  getStudentMasterRecords: async () => {
    try {
      const response = await api.get("/students");
      return response.data;
    } catch (error) {
      console.error("Failed to fetch student master records from API:", error);
      throw error;
    }
  },

  /**
   * Fetch a single student record by roll number from the backend API.
   */
  getStudentRecordByRollNo: async (rollNo) => {
    try {
      const response = await api.get(`/students/${rollNo}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch student record for ${rollNo} from API:`, error);
      throw error;
    }
  },

  /**
   * Save a single student or list of students (creates or updates).
   */
  saveStudents: async (studentsList) => {
    try {
      const response = await api.post("/students", studentsList);
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.error || "Failed to save student record(s).";
      throw new Error(msg);
    }
  },

  /**
   * Bulk delete list of students by roll numbers.
   */
  deleteStudents: async (rollNos) => {
    try {
      const response = await api.post("/students/delete-bulk", { rollNos });
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.error || "Failed to delete student(s).";
      throw new Error(msg);
    }
  },

  /**
   * Updates a student's paidAmount in-memory.
   * (Kept for compatibility, backend handles it during payment transaction)
   */
  updateStudentPaidAmount: () => {
    // No-op. Handled at the API layer.
  }
};
