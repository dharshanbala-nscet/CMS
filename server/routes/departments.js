import express from "express";
import pool from "../db/db.js";
import { authenticateJWT } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /api/departments
 * Fetch all departments details.
 */
router.get("/", authenticateJWT, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM departments ORDER BY code ASC");

    const formatted = rows.map((d) => ({
      id: d.id,
      code: d.code,
      name: d.name,
      hod: d.HOD,
      studentCount: d.intake,
      facultyCount: 24, // Seed fallback count
      established: String(d.established),
      status: "Active"
    }));

    return res.json(formatted);
  } catch (error) {
    console.error("Fetch departments error:", error);
    return res.status(500).json({ error: "Failed to fetch departments." });
  }
});

/**
 * POST /api/departments
 * Create a new department. (Admin only)
 */
router.post("/", authenticateJWT, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Only administrators are authorized to add departments." });
  }

  const { code, name, HOD, intake, established } = req.body;

  if (!code || !name || !HOD) {
    return res.status(400).json({ error: "Missing required fields: code, name, and HOD are required." });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO departments (code, name, HOD, intake, established) VALUES (?, ?, ?, ?, ?)",
      [
        code.trim().toUpperCase(),
        name.trim(),
        HOD.trim(),
        parseInt(intake, 10) || 0,
        parseInt(established, 10) || 2026
      ]
    );

    return res.status(201).json({
      id: result.insertId,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      hod: HOD.trim(),
      studentCount: parseInt(intake, 10) || 0,
      facultyCount: 24,
      established: String(established || 2026),
      status: "Active"
    });
  } catch (error) {
    console.error("Create department error:", error);
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ error: "A department with this code already exists." });
    }
    return res.status(500).json({ error: "Failed to create department." });
  }
});

/**
 * PUT /api/departments/:id
 * Modify an existing department. (Admin only)
 */
router.put("/:id", authenticateJWT, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Only administrators are authorized to edit departments." });
  }

  const { id } = req.params;
  const { code, name, HOD, intake, established } = req.body;

  if (!code || !name || !HOD) {
    return res.status(400).json({ error: "Missing required fields: code, name, and HOD are required." });
  }

  try {
    const [result] = await pool.query(
      "UPDATE departments SET code = ?, name = ?, HOD = ?, intake = ?, established = ? WHERE id = ?",
      [
        code.trim().toUpperCase(),
        name.trim(),
        HOD.trim(),
        parseInt(intake, 10) || 0,
        parseInt(established, 10) || 2026,
        id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Department not found." });
    }

    return res.json({
      id: parseInt(id, 10),
      code: code.trim().toUpperCase(),
      name: name.trim(),
      hod: HOD.trim(),
      studentCount: parseInt(intake, 10) || 0,
      facultyCount: 24,
      established: String(established || 2026),
      status: "Active"
    });
  } catch (error) {
    console.error("Update department error:", error);
    return res.status(500).json({ error: "Failed to update department." });
  }
});

/**
 * DELETE /api/departments/:id
 * Delete an existing department. (Admin only)
 */
router.delete("/:id", authenticateJWT, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Only administrators are authorized to delete departments." });
  }

  const { id } = req.params;

  try {
    const [result] = await pool.query("DELETE FROM departments WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Department not found." });
    }

    return res.json({ message: "Department deleted successfully." });
  } catch (error) {
    console.error("Delete department error:", error);
    return res.status(500).json({ error: "Failed to delete department." });
  }
});

export default router;
