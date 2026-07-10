import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import authRouter from "./routes/auth.js";
import studentsRouter from "./routes/students.js";
import paymentsRouter from "./routes/payments.js";
import departmentsRouter from "./routes/departments.js";
import announcementsRouter from "./routes/announcements.js";
import feeStructuresRouter from "./routes/feeStructures.js";
import remindersRouter from "./routes/reminders.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Configure CORS to permit local Vite dev origin
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"],
  credentials: true
}));

app.use(cookieParser());
app.use(express.json());

// Logging Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Configure Route Bindings
app.use("/api/auth", authRouter);
app.use("/api/students", studentsRouter);
app.use("/api/fee-payments", paymentsRouter);
app.use("/api/departments", departmentsRouter);
app.use("/api/announcements", announcementsRouter);
app.use("/api/fee-structures", feeStructuresRouter);
app.use("/api/reminders", remindersRouter);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandle exception:", err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

// Start listening
app.listen(PORT, () => {
  console.log(`Campus Nexus Backend server running on port ${PORT}`);
});
