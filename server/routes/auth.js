import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../db/db.js";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "campus_nexus_secret_key_2026";
const REFRESH_SECRET = process.env.REFRESH_SECRET || "campus_nexus_refresh_secret_key_2026";

// In-memory store for active refresh tokens to support rotation/invalidation
// In a production app, this would be stored in Redis or a database table
const activeRefreshTokens = new Set();

/**
 * Validates password strength (length >= 8, not purely numeric)
 */
const isValidPassword = (pwd) => {
  if (pwd.length < 8) return false;
  // Check if password is not purely numeric
  const isPureNumber = /^\d+$/.test(pwd);
  return !isPureNumber;
};

/**
 * POST /api/auth/login
 * Log in a user. Issues a short-lived access token and a rotating refresh token in a secure cookie.
 */
router.post("/login", async (req, res) => {
  const { role, email, password } = req.body;

  if (!role || !email || !password) {
    return res.status(400).json({ error: "Please fill in all the required fields." });
  }

  // Server-side password strength validation
  if (!isValidPassword(password)) {
    return res.status(400).json({ 
      error: "Password must be at least 8 characters long and cannot be purely numeric." 
    });
  }

  try {
    const [rows] = await pool.query(
      "SELECT * FROM users WHERE email = ? AND role = ?",
      [email.trim().toLowerCase(), role.toLowerCase().trim()]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or role selected." });
    }

    const dbUser = rows[0];

    const isMatch = await bcrypt.compare(password, dbUser.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid password." });
    }

    // Generate short-lived Access Token (15 minutes)
    const accessToken = jwt.sign(
      {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        rollNo: dbUser.roll_no
      },
      JWT_SECRET,
      { expiresIn: "15m" }
    );

    // Generate Refresh Token (7 days)
    const refreshToken = jwt.sign(
      { id: dbUser.id, email: dbUser.email, role: dbUser.role },
      REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    // Add to active refresh tokens store
    activeRefreshTokens.add(refreshToken);

    // Set refresh token in httpOnly secure cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Secure in prod
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in ms
    });

    return res.json({
      accessToken,
      user: {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        designation: dbUser.designation,
        department: dbUser.department,
        initials: dbUser.initials,
        rollNo: dbUser.roll_no
      }
    });
  } catch (error) {
    console.error("Login route error:", error);
    return res.status(500).json({ error: "Database error or server failure." });
  }
});

/**
 * POST /api/auth/refresh
 * Refresh access token. Rotates refresh token.
 */
router.post("/refresh", async (req, res) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    return res.status(401).json({ error: "Refresh token is missing." });
  }

  // Token reuse / theft detection: If token is not in active set, it might have been stolen and revoked
  if (!activeRefreshTokens.has(token)) {
    // Clear cookie
    res.clearCookie("refreshToken");
    return res.status(403).json({ error: "Token reuse detected or token is revoked." });
  }

  try {
    const decoded = jwt.verify(token, REFRESH_SECRET);

    // Retrieve user details to populate access token payload
    const [rows] = await pool.query(
      "SELECT * FROM users WHERE id = ?",
      [decoded.id]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: "User no longer exists." });
    }

    const dbUser = rows[0];

    // Generate new Access Token (15m)
    const newAccessToken = jwt.sign(
      {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        rollNo: dbUser.roll_no
      },
      JWT_SECRET,
      { expiresIn: "15m" }
    );

    // Rotate Refresh Token: generate new, revoke old
    const newRefreshToken = jwt.sign(
      { id: dbUser.id, email: dbUser.email, role: dbUser.role },
      REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    // Invalidate old token, register new one
    activeRefreshTokens.delete(token);
    activeRefreshTokens.add(newRefreshToken);

    // Send new refresh token in cookie
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({ accessToken: newAccessToken });
  } catch (err) {
    // Token is expired or invalid
    activeRefreshTokens.delete(token);
    res.clearCookie("refreshToken");
    return res.status(403).json({ error: "Invalid or expired refresh token." });
  }
});

/**
 * POST /api/auth/logout
 * Logs out user by clearing the cookie and revoking the refresh token.
 */
router.post("/logout", (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) {
    activeRefreshTokens.delete(token);
  }
  res.clearCookie("refreshToken");
  return res.json({ message: "Successfully logged out." });
});

export default router;
