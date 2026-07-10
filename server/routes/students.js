import express from "express";
import pool from "../db/db.js";
import { authenticateJWT } from "../middleware/auth.js";

const router = express.Router();

// Helper to compute ledger formulas
const formatStudentFees = (row) => {
  const prevPending = parseFloat(row.previous_pending) || 0;
  const tuition = parseFloat(row.tuition_fees) || 0;
  const other = parseFloat(row.other_fees) || 0;
  const bus = parseFloat(row.bus_fee) || 0;
  const scholarship = parseFloat(row.scholarship_amount) || 0;
  const paid = parseFloat(row.paid_amount) || 0;
  const fine = parseFloat(row.fine_amount) || 0;
  const activity = parseFloat(row.activity_amt) || 0;
  const uniform = parseFloat(row.uniform_fee) || 0;
  const sportsUniform = parseFloat(row.sports_uniform_fee) || 0;
  const exam = parseFloat(row.exam_fee) || 0;
  const studyYear = row.year_of_study || 1;

  let quotaGroupId = row.quota_group_id || 1;
  const quotaLower = (row.quota || "").toLowerCase().trim();
  if (quotaLower === "government" || quotaLower === "govt") {
    quotaGroupId = 1;
  } else if (quotaLower === "management" || quotaLower === "mgmt") {
    quotaGroupId = 2;
  }

  const total = tuition + other + bus + activity + prevPending - scholarship;
  const balanceAmount = total - paid;
  const toBePaid = balanceAmount + fine;
  const pendingTuition = Math.max(0, tuition - paid);
  const pendingOther = Math.max(0, other - paid);
  const pendingBus = Math.max(0, bus - paid);

  return {
    id: row.roll_no,
    dept: row.dept,
    rollNo: row.roll_no,
    studentName: row.student_name,
    quota: row.quota,
    admissionType: row.admission_type,
    community: row.community,
    annaUnivRegNo: row.anna_univ_reg_no,
    fatherName: row.father_name,
    phone: row.phone,
    address1: row.address1,
    address2: row.address2,
    city: row.city,
    pincode: row.pincode,
    quotaGroupId,
    permissionDate: row.permission_date,
    remarks: row.remarks,
    previousPending: prevPending,
    tuitionFees: tuition,
    otherFees: other,
    busFee: bus,
    scholarshipAmount: scholarship,
    activityAmt: activity,
    paidAmount: paid,
    fineAmount: fine,
    yearOfStudy: studyYear,
    uniformFee: uniform,
    sportsUniformFee: sportsUniform,
    examFee: exam,
    total,
    balanceAmount,
    toBePaid,
    pendingTuition,
    pendingOther,
    pendingBus
  };
};

/**
 * GET /api/students
 * Retrieve all student records. (Admin/Faculty/Principal only)
 */
router.get("/", authenticateJWT, async (req, res) => {
  if (req.user.role === "student") {
    return res.status(403).json({ error: "Access denied. Students are not authorized to view the master student grid." });
  }

  try {
    const [rows] = await pool.query(
      `SELECT s.*, f.previous_pending, f.tuition_fees, f.other_fees, f.bus_fee, f.scholarship_amount, f.activity_amt, f.paid_amount, f.fine_amount,
              f.year_of_study, f.uniform_fee, f.sports_uniform_fee, f.exam_fee
       FROM students s 
       LEFT JOIN student_fees f ON s.roll_no = f.roll_no`
    );

    const formatted = rows.map(formatStudentFees);
    return res.json(formatted);
  } catch (error) {
    console.error("Fetch students error:", error);
    return res.status(500).json({ error: "Failed to fetch student master records." });
  }
});

/**
 * GET /api/students/:rollNo
 * Retrieve single student record. Enforces ownership check.
 */
router.get("/:rollNo", authenticateJWT, async (req, res) => {
  const { rollNo } = req.params;

  if (req.user.role === "student" && req.user.rollNo.trim().toLowerCase() !== rollNo.trim().toLowerCase()) {
    return res.status(403).json({ error: "Access denied. You can only view your own student record." });
  }

  try {
    const [rows] = await pool.query(
      `SELECT s.*, f.previous_pending, f.tuition_fees, f.other_fees, f.bus_fee, f.scholarship_amount, f.activity_amt, f.paid_amount, f.fine_amount,
              f.year_of_study, f.uniform_fee, f.sports_uniform_fee, f.exam_fee
       FROM students s 
       LEFT JOIN student_fees f ON s.roll_no = f.roll_no 
       WHERE s.roll_no = ?`,
      [rollNo]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Student record not found." });
    }

    return res.json(formatStudentFees(rows[0]));
  } catch (error) {
    console.error("Fetch student details error:", error);
    return res.status(500).json({ error: "Failed to fetch student details." });
  }
});

/**
 * POST /api/students
 * Add single student or bulk import list of students. (Admin only)
 */
router.post("/", authenticateJWT, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Only administrators are authorized to add students." });
  }

  const payload = req.body;
  const isBatch = Array.isArray(payload);
  const studentsList = isBatch ? payload : [payload];

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    for (const s of studentsList) {
      const {
        rollNo, dept, studentName, quota, admissionType, community, annaUnivRegNo,
        fatherName, phone, address1, address2, city, pincode, permissionDate, remarks,
        previousPending, tuitionFees, otherFees, busFee, scholarshipAmount, activityAmt, paidAmount, fineAmount,
        yearOfStudy, uniformFee, sportsUniformFee, examFee
      } = s;

      if (!rollNo || !dept || !studentName) {
        throw new Error(`Missing rollNo, dept, or studentName for record: ${JSON.stringify(s)}`);
      }

      // Check if student already exists
      const [existing] = await connection.query("SELECT roll_no FROM students WHERE roll_no = ?", [rollNo]);

      if (existing.length > 0) {
        // Update existing student details
        await connection.query(
          `UPDATE students SET 
            dept = ?, student_name = ?, quota = ?, admission_type = ?, community = ?, anna_univ_reg_no = ?, 
            father_name = ?, phone = ?, address1 = ?, address2 = ?, city = ?, pincode = ?, 
            permission_date = ?, remarks = ?
           WHERE roll_no = ?`,
          [
            dept, studentName, quota || "Government", admissionType || "Regular", community || "BC", annaUnivRegNo || null,
            fatherName || "N/A", phone || "0000000000", address1 || "N/A", address2 || null, city || "N/A", pincode || "000000",
            permissionDate || new Date().toISOString().split("T")[0], remarks || null, rollNo
          ]
        );

        // Update existing student fees
        await connection.query(
          `UPDATE student_fees SET 
            previous_pending = ?, tuition_fees = ?, other_fees = ?, bus_fee = ?, scholarship_amount = ?, activity_amt = ?, paid_amount = ?, fine_amount = ?,
            year_of_study = ?, uniform_fee = ?, sports_uniform_fee = ?, exam_fee = ?
           WHERE roll_no = ?`,
          [
            parseFloat(previousPending) || 0, parseFloat(tuitionFees) || 0, parseFloat(otherFees) || 0, parseFloat(busFee) || 0,
            parseFloat(scholarshipAmount) || 0, parseFloat(activityAmt) || 0, parseFloat(paidAmount) || 0, parseFloat(fineAmount) || 0,
            parseInt(yearOfStudy) || 1, parseFloat(uniformFee) || 0, parseFloat(sportsUniformFee) || 0, parseFloat(examFee) || 0,
            rollNo
          ]
        );
      } else {
        // Insert new student
        await connection.query(
          `INSERT INTO students (
            roll_no, dept, student_name, quota, admission_type, community, anna_univ_reg_no, 
            father_name, phone, address1, address2, city, pincode, permission_date, remarks
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            rollNo, dept, studentName, quota || "Government", admissionType || "Regular", community || "BC", annaUnivRegNo || null,
            fatherName || "N/A", phone || "0000000000", address1 || "N/A", address2 || null, city || "N/A", pincode || "000000",
            permissionDate || new Date().toISOString().split("T")[0], remarks || null
          ]
        );

        // Initialize student fees
        await connection.query(
          `INSERT INTO student_fees (
            roll_no, previous_pending, tuition_fees, other_fees, bus_fee, scholarship_amount, activity_amt, paid_amount, fine_amount,
            year_of_study, uniform_fee, sports_uniform_fee, exam_fee
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            rollNo, parseFloat(previousPending) || 0, parseFloat(tuitionFees) || 0, parseFloat(otherFees) || 0, parseFloat(busFee) || 0,
            parseFloat(scholarshipAmount) || 0, parseFloat(activityAmt) || 0, parseFloat(paidAmount) || 0, parseFloat(fineAmount) || 0,
            parseInt(yearOfStudy) || 1, parseFloat(uniformFee) || 0, parseFloat(sportsUniformFee) || 0, parseFloat(examFee) || 0
          ]
        );
      }
    }

    await connection.commit();
    return res.status(201).json({ message: `Successfully saved ${studentsList.length} student record(s).` });
  } catch (error) {
    await connection.rollback();
    console.error("Bulk/Single student save error:", error);
    return res.status(500).json({ error: error.message || "Failed to save student record(s)." });
  } finally {
    connection.release();
  }
});

/**
 * DELETE /api/students
 * Bulk delete list of students. (Admin only)
 */
router.post("/delete-bulk", authenticateJWT, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Only administrators are authorized to delete students." });
  }

  const { rollNos } = req.body;
  if (!rollNos || !Array.isArray(rollNos) || rollNos.length === 0) {
    return res.status(400).json({ error: "rollNos array is required." });
  }

  try {
    await pool.query("DELETE FROM students WHERE roll_no IN (?)", [rollNos]);
    return res.json({ message: `Successfully deleted ${rollNos.length} student(s).` });
  } catch (error) {
    console.error("Bulk delete error:", error);
    return res.status(500).json({ error: "Failed to delete selected student(s)." });
  }
});

export default router;
