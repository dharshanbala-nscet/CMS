import express from "express";
import pool from "../db/db.js";
import { authenticateJWT } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /api/reminders/student/:rollNo
 * Retrieve active (unread) reminders for a specific student.
 */
router.get("/student/:rollNo", authenticateJWT, async (req, res) => {
  const { rollNo } = req.params;

  try {
    const [rows] = await pool.query(
      "SELECT * FROM reminders WHERE roll_no = ? AND is_read = 0 ORDER BY created_at DESC",
      [rollNo]
    );

    return res.json(rows);
  } catch (error) {
    console.error("Fetch student reminders error:", error);
    return res.status(500).json({ error: "Failed to retrieve reminders." });
  }
});

/**
 * POST /api/reminders
 * Send a new reminder notification to a student (Admin/Faculty only).
 */
router.post("/", authenticateJWT, async (req, res) => {
  if (req.user.role !== "admin" && req.user.role !== "faculty") {
    return res.status(403).json({ error: "Access denied. Unauthorized role permissions." });
  }

  const { rollNo, title, message } = req.body;

  if (!rollNo || !title || !message) {
    return res.status(400).json({ error: "Missing required parameters: rollNo, title, and message are required." });
  }

  try {
    await pool.query(
      "INSERT INTO reminders (roll_no, title, message) VALUES (?, ?, ?)",
      [rollNo, title, message]
    );

    return res.json({ message: "Reminder notice sent successfully." });
  } catch (error) {
    console.error("Create reminder error:", error);
    return res.status(500).json({ error: "Failed to send reminder." });
  }
});

/**
 * PUT /api/reminders/:id/read
 * Mark a reminder as read.
 */
router.put("/:id/read", authenticateJWT, async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query(
      "UPDATE reminders SET is_read = 1 WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Reminder not found." });
    }

    return res.json({ message: "Reminder marked as read." });
  } catch (error) {
    console.error("Update reminder read state error:", error);
    return res.status(500).json({ error: "Failed to dismiss reminder." });
  }
});

export default router;
