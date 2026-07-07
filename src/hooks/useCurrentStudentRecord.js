import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { studentMasterService } from "../services/studentMasterService";

/**
 * Custom React hook to retrieve the current logged-in student's record
 * from the unified studentMasterData source.
 * 
 * Returns: { record, loading, notFound }
 */
export const useCurrentStudentRecord = () => {
  const { user } = useAuth();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    // If no user or not a student role, or no rollNo is set, flag not found
    if (!user || user.role !== "student" || !user.rollNo) {
      setRecord(null);
      setLoading(false);
      setNotFound(true);
      return;
    }

    setLoading(true);
    setNotFound(false);

    studentMasterService.getStudentMasterRecords()
      .then((records) => {
        const studentRow = records.find(
          (r) => (r.rollNo || "").trim().toLowerCase() === (user.rollNo || "").trim().toLowerCase()
        );

        if (studentRow) {
          setRecord(studentRow);
          setNotFound(false);
        } else {
          setRecord(null);
          setNotFound(true);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching current student record:", err);
        setRecord(null);
        setNotFound(true);
        setLoading(false);
      });
  }, [user]);

  return { record, loading, notFound };
};
