import express from "express";
import pool from "../db/db.js";
import { authenticateJWT } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /api/announcements
 * Retrieve notices/circulars.
 */
router.get("/", authenticateJWT, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM announcements ORDER BY id DESC");

    const formatted = rows.map((a) => {
      let roles = [];
      try {
        roles = typeof a.roles_json === "string" ? JSON.parse(a.roles_json) : a.roles_json;
      } catch (e) {
        roles = ["student", "faculty"];
      }

      return {
        id: a.id,
        title: a.title,
        excerpt: a.excerpt,
        content: a.excerpt, // map content to excerpt for AnnouncementsPage.jsx fallback
        timestamp: a.timestamp,
        date: a.timestamp, // map date to timestamp for announcementsData compat
        roles,
        type: a.category,
        category: a.category,
        priority: "Normal",
        read: true
      };
    });

    return res.json(formatted);
  } catch (error) {
    console.error("Fetch announcements error:", error);
    return res.status(500).json({ error: "Failed to fetch announcements." });
  }
});

export default router;
