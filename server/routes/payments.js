import express from "express";
import pool from "../db/db.js";
import { authenticateJWT } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /api/fee-payments
 * Fetch full payment ledger, newest first. (Admin/Faculty/Principal only; students cannot view global logs)
 */
router.get("/", authenticateJWT, async (req, res) => {
  if (req.user.role === "student") {
    return res.status(403).json({ error: "Access denied. Students are not authorized to view the global payment ledger." });
  }

  try {
    const [rows] = await pool.query(
      "SELECT * FROM fee_payments ORDER BY payment_date DESC, payment_id DESC"
    );

    const formatted = rows.map((p) => ({
      paymentId: p.payment_id,
      rollNo: p.roll_no,
      studentName: p.student_name,
      dept: p.dept,
      feeType: p.fee_type,
      amount: parseFloat(p.amount),
      paymentDate: p.payment_date,
      paymentMode: p.payment_mode,
      receivedBy: p.received_by,
      receiptNo: p.receipt_no,
      remarks: p.remarks
    }));

    return res.json(formatted);
  } catch (error) {
    console.error("Fetch all payments error:", error);
    return res.status(500).json({ error: "Failed to fetch payment ledger." });
  }
});

/**
 * GET /api/fee-payments/:rollNo
 * Fetch one student's transaction history. Enforces ownership: students can only view their own history.
 */
router.get("/:rollNo", authenticateJWT, async (req, res) => {
  const { rollNo } = req.params;

  if (req.user.role === "student" && req.user.rollNo.trim().toLowerCase() !== rollNo.trim().toLowerCase()) {
    return res.status(403).json({ error: "Access denied. You can only view your own payment history." });
  }

  try {
    const [rows] = await pool.query(
      "SELECT * FROM fee_payments WHERE roll_no = ? ORDER BY payment_date DESC, payment_id DESC",
      [rollNo]
    );

    const formatted = rows.map((p) => ({
      paymentId: p.payment_id,
      rollNo: p.roll_no,
      studentName: p.student_name,
      dept: p.dept,
      feeType: p.fee_type,
      amount: parseFloat(p.amount),
      paymentDate: p.payment_date,
      paymentMode: p.payment_mode,
      receivedBy: p.received_by,
      receiptNo: p.receipt_no,
      remarks: p.remarks
    }));

    return res.json(formatted);
  } catch (error) {
    console.error("Fetch student payments error:", error);
    return res.status(500).json({ error: "Failed to fetch student transactions history." });
  }
});

/**
 * POST /api/fee-payments
 * Add a payment record. (Admin only)
 */
router.post("/", authenticateJWT, async (req, res) => {
  // Restrict payment recording to Admin role only
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Only administrators are authorized to record new payments." });
  }

  const { rollNo, studentName, dept, feeType, amount, paymentDate, paymentMode, receivedBy, remarks } = req.body;

  if (!rollNo || !amount || !paymentDate || !paymentMode) {
    return res.status(400).json({ error: "Missing required payment fields." });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Generate unique paymentId (PAY-XXXX)
    const [payments] = await connection.query(
      "SELECT payment_id FROM fee_payments ORDER BY payment_id DESC LIMIT 1"
    );
    let nextIdNum = 1;
    if (payments.length > 0) {
      const match = payments[0].payment_id.match(/PAY-(\d+)/);
      if (match) {
        nextIdNum = parseInt(match[1], 10) + 1;
      }
    }
    const paymentId = `PAY-${String(nextIdNum).padStart(4, "0")}`;

    // 2. Generate receiptNo (CN-<rollNo>-XXXX)
    const [studentReceipts] = await connection.query(
      "SELECT receipt_no FROM fee_payments WHERE roll_no = ? ORDER BY receipt_no DESC LIMIT 1",
      [rollNo]
    );
    let nextReceiptNum = 1;
    if (studentReceipts.length > 0) {
      const match = studentReceipts[0].receipt_no.match(/CN-[\w\d]+-(\d+)/);
      if (match) {
        nextReceiptNum = parseInt(match[1], 10) + 1;
      }
    }
    const receiptNo = `CN-${rollNo.toUpperCase()}-${String(nextReceiptNum).padStart(4, "0")}`;

    // 3. Insert transaction log
    await connection.query(
      `INSERT INTO fee_payments (payment_id, roll_no, fee_type, amount, payment_date, payment_mode, received_by, receipt_no, remarks) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [paymentId, rollNo.toUpperCase(), feeType, parseFloat(amount), paymentDate, paymentMode, receivedBy || req.user.name, receiptNo, remarks || null]
    );

    // 4. Update student_fees table atomically
    await connection.query(
      "UPDATE student_fees SET paid_amount = paid_amount + ? WHERE roll_no = ?",
      [parseFloat(amount), rollNo]
    );

    await connection.commit();

    return res.status(201).json({
      paymentId,
      rollNo: rollNo.toUpperCase(),
      studentName: studentName || "Student",
      dept: dept || "N/A",
      feeType,
      amount: parseFloat(amount),
      paymentDate,
      paymentMode,
      receivedBy: receivedBy || req.user.name,
      receiptNo,
      remarks: remarks || ""
    });
  } catch (error) {
    await connection.rollback();
    console.error("Record payment transaction error:", error);
    return res.status(500).json({ error: "Transaction failed. Payment could not be recorded." });
  } finally {
    connection.release();
  }
});

export default router;
