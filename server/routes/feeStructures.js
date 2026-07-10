import express from "express";
import pool from "../db/db.js";
import { authenticateJWT } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /api/fee-structures
 * Retrieve standard fee structures mapped by department, quota, regulation, and batch.
 */
router.get("/", authenticateJWT, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM fee_structures ORDER BY batch_year DESC, regulation DESC, dept ASC, quota ASC"
    );
    
    const formatted = rows.map((r) => ({
      id: r.id,
      batchYear: r.batch_year,
      regulation: r.regulation,
      dept: r.dept,
      quota: r.quota,
      tuitionFees: parseFloat(r.tuition_fees) || 0,
      otherFees: parseFloat(r.other_fees) || 0,
      busFee: parseFloat(r.bus_fee) || 0,
      activityAmt: parseFloat(r.activity_amt) || 0,
      yearOfStudy: r.year_of_study || 1,
      uniformFee: parseFloat(r.uniform_fee) || 0,
      sportsUniformFee: parseFloat(r.sports_uniform_fee) || 0,
      examFee: parseFloat(r.exam_fee) || 0
    }));

    return res.json(formatted);
  } catch (error) {
    console.error("Fetch fee structures error:", error);
    return res.status(500).json({ error: "Failed to fetch fee structures." });
  }
});

/**
 * POST /api/fee-structures
 * Create or Upsert a fee structure template. (Admin only)
 */
router.post("/", authenticateJWT, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Only administrators are authorized to save fee structures." });
  }

  const {
    dept,
    quota,
    batchYear,
    regulation,
    yearOfStudy,
    tuitionFees,
    busFee,
    activityAmt,
    uniformFee,
    sportsUniformFee,
    examFee
  } = req.body;

  const calculatedOtherFees = (parseFloat(uniformFee) || 0) + (parseFloat(sportsUniformFee) || 0) + (parseFloat(examFee) || 0);

  try {
    // Check if duplicate exists or use insert-on-duplicate
    const [result] = await pool.query(
      `INSERT INTO fee_structures 
       (dept, quota, batch_year, regulation, year_of_study, tuition_fees, other_fees, bus_fee, activity_amt, uniform_fee, sports_uniform_fee, exam_fee)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
         tuition_fees = VALUES(tuition_fees),
         other_fees = VALUES(other_fees),
         bus_fee = VALUES(bus_fee),
         activity_amt = VALUES(activity_amt),
         uniform_fee = VALUES(uniform_fee),
         sports_uniform_fee = VALUES(sports_uniform_fee),
         exam_fee = VALUES(exam_fee)`,
      [
        dept,
        quota,
        batchYear || "2026",
        regulation || "R2025",
        parseInt(yearOfStudy) || 1,
        parseFloat(tuitionFees) || 0,
        calculatedOtherFees,
        parseFloat(busFee) || 0,
        parseFloat(activityAmt) || 0,
        parseFloat(uniformFee) || 0,
        parseFloat(sportsUniformFee) || 0,
        parseFloat(examFee) || 0
      ]
    );

    return res.json({ message: "Fee structure saved successfully.", id: result.insertId || null });
  } catch (error) {
    console.error("Save fee structure error:", error);
    return res.status(500).json({ error: "Failed to save fee structure configuration." });
  }
});

/**
 * PUT /api/fee-structures/:id
 * Modify a standard fee configuration. (Admin only)
 */
router.put("/:id", authenticateJWT, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Only administrators are authorized to update fee structures." });
  }

  const { id } = req.params;
  const { tuitionFees, busFee, activityAmt, yearOfStudy, uniformFee, sportsUniformFee, examFee } = req.body;
  const calculatedOtherFees = (parseFloat(uniformFee) || 0) + (parseFloat(sportsUniformFee) || 0) + (parseFloat(examFee) || 0);

  try {
    const [result] = await pool.query(
      `UPDATE fee_structures 
       SET tuition_fees = ?, 
           other_fees = ?, 
           bus_fee = ?, 
           activity_amt = ?, 
           year_of_study = ?, 
           uniform_fee = ?, 
           sports_uniform_fee = ?, 
           exam_fee = ? 
       WHERE id = ?`,
      [
        parseFloat(tuitionFees) || 0,
        calculatedOtherFees,
        parseFloat(busFee) || 0,
        parseFloat(activityAmt) || 0,
        parseInt(yearOfStudy) || 1,
        parseFloat(uniformFee) || 0,
        parseFloat(sportsUniformFee) || 0,
        parseFloat(examFee) || 0,
        id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Fee structure not found." });
    }

    return res.json({ message: "Fee structure updated successfully." });
  } catch (error) {
    console.error("Update fee structure error:", error);
    return res.status(500).json({ error: "Failed to update fee structure." });
  }
});

/**
 * POST /api/fee-structures/apply
 * Apply a fee structure template to all existing student records. (Admin only)
 */
router.post("/apply", authenticateJWT, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Only administrators are authorized to apply fee structures." });
  }

  const { id } = req.body;

  if (!id) {
    return res.status(400).json({ error: "Missing required parameter: fee structure id is required." });
  }

  try {
    // 1. Fetch fee structure config
    const [configs] = await pool.query("SELECT * FROM fee_structures WHERE id = ?", [id]);
    if (configs.length === 0) {
      return res.status(404).json({ error: "Fee structure configuration template not found." });
    }
    const config = configs[0];

    // 2. Perform bulk update inside student_fees joining students matching batch_year, regulation, dept, and quota
    const [result] = await pool.query(
      `UPDATE student_fees sf
       JOIN students s ON sf.roll_no = s.roll_no
       SET sf.tuition_fees = ?,
           sf.other_fees = ?,
           sf.bus_fee = ?,
           sf.activity_amt = ?,
           sf.year_of_study = ?,
           sf.uniform_fee = ?,
           sf.sports_uniform_fee = ?,
           sf.exam_fee = ?
       WHERE s.batch_year = ? AND s.regulation = ? AND s.dept = ? AND s.quota = ?`,
      [
        config.tuition_fees,
        config.other_fees,
        config.bus_fee,
        config.activity_amt,
        config.year_of_study,
        config.uniform_fee,
        config.sports_uniform_fee,
        config.exam_fee,
        config.batch_year,
        config.regulation,
        config.dept,
        config.quota
      ]
    );

    return res.json({ 
      message: `Successfully applied configurations. Updated ${result.affectedRows} student record(s) matching ${config.dept} - ${config.quota} (Batch: ${config.batch_year}, Regulation: ${config.regulation}).` 
    });
  } catch (error) {
    console.error("Apply fee structure error:", error);
    return res.status(500).json({ error: "Failed to apply fee structure configurations." });
  }
});

export default router;
