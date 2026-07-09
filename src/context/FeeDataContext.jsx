import React, { createContext, useContext, useState, useEffect } from "react";
import { studentMasterService } from "../services/studentMasterService";
import { feePaymentService } from "../services/feePaymentService";

import { useAuth } from "./AuthContext";

const FeeDataContext = createContext(null);

export const FeeDataProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (user.role === "student") {
        const [studentRec, studentPmts] = await Promise.all([
          studentMasterService.getStudentRecordByRollNo(user.rollNo),
          feePaymentService.getPaymentsByRollNo(user.rollNo)
        ]);
        setStudents(studentRec ? [studentRec] : []);
        setPayments(studentPmts || []);
      } else {
        const [studentsData, paymentsData] = await Promise.all([
          studentMasterService.getStudentMasterRecords(),
          feePaymentService.getAllPayments()
        ]);
        setStudents(studentsData);
        setPayments(paymentsData);
      }
    } catch (error) {
      console.error("Failed to load fee ledger details:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      refreshData();
    } else {
      setStudents([]);
      setPayments([]);
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  const recordPayment = async (paymentInput) => {
    const newRecord = await feePaymentService.addPayment(paymentInput);
    // Refresh context state from the modified local services
    await refreshData();
    return newRecord;
  };

  return (
    <FeeDataContext.Provider
      value={{
        students,
        payments,
        loading,
        refreshData,
        recordPayment
      }}
    >
      {children}
    </FeeDataContext.Provider>
  );
};

export const useFeeData = () => {
  const context = useContext(FeeDataContext);
  if (!context) {
    throw new Error("useFeeData must be used within a FeeDataProvider");
  }
  return context;
};
