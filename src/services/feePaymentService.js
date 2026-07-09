import api from "./api";

export const feePaymentService = {
  /**
   * Returns full payment ledger, sorted newest first
   */
  getAllPayments: async () => {
    try {
      const response = await api.get("/fee-payments");
      return response.data;
    } catch (error) {
      console.error("Failed to fetch all payment records from API:", error);
      throw error;
    }
  },

  /**
   * Returns one student's transaction history, sorted newest first
   */
  getPaymentsByRollNo: async (rollNo) => {
    try {
      const response = await api.get(`/fee-payments/${rollNo}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch payment records for roll number ${rollNo} from API:`, error);
      throw error;
    }
  },

  /**
   * Records a new payment transaction.
   */
  addPayment: async (paymentInput) => {
    try {
      const response = await api.post("/fee-payments", paymentInput);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.error || "Failed to record payment transaction.";
      throw new Error(message);
    }
  }
};
