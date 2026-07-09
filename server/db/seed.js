import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";
import bcrypt from "bcrypt";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Resolve paths to data files
const __dirname = path.resolve();
const schemaPath = path.join(__dirname, "db", "schema.sql");
const studentMasterPath = path.join(__dirname, "../src/data/studentMasterData.json");
const feePaymentsPath = path.join(__dirname, "../src/data/feePaymentsData.json");

// Import JS data files dynamically
const mockDataPath = "file://" + path.join(__dirname, "../src/data/mockData.js").replace(/\\/g, "/");
const departmentsDataPath = "file://" + path.join(__dirname, "../src/data/departmentsData.js").replace(/\\/g, "/");
const announcementsDataPath = "file://" + path.join(__dirname, "../src/data/announcementsData.js").replace(/\\/g, "/");

async function seed() {
  console.log("Starting database seeding process...");

  // Setup connection (without database first, to ensure DB exists)
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true
  });

  try {
    // Read and run schema.sql
    console.log("Running schema.sql database setup...");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    await connection.query(schemaSql);
    console.log("Database schema initialized successfully.");

    // Select the database
    await connection.changeUser({ database: process.env.DB_NAME || "campus_nexus_db" });

    // Load data from files
    const studentMasterData = JSON.parse(fs.readFileSync(studentMasterPath, "utf8"));
    const feePaymentsData = JSON.parse(fs.readFileSync(feePaymentsPath, "utf8"));

    const { mockUsers, mockNotices } = await import(mockDataPath);
    const { departmentsData } = await import(departmentsDataPath);
    const { announcementsData } = await import(announcementsDataPath);

    // Clear existing tables (order matters due to foreign keys)
    console.log("Clearing existing tables...");
    await connection.query("SET FOREIGN_KEY_CHECKS = 0");
    await connection.query("TRUNCATE TABLE fee_payments");
    await connection.query("TRUNCATE TABLE student_fees");
    await connection.query("TRUNCATE TABLE students");
    await connection.query("TRUNCATE TABLE users");
    await connection.query("TRUNCATE TABLE departments");
    await connection.query("TRUNCATE TABLE announcements");
    await connection.query("SET FOREIGN_KEY_CHECKS = 1");

    // 1. Seed Departments
    console.log(`Seeding ${departmentsData.length} departments...`);
    for (const d of departmentsData) {
      await connection.query(
        "INSERT INTO departments (code, name, HOD, intake, established) VALUES (?, ?, ?, ?, ?)",
        [d.code, d.name, d.hod, d.studentCount || 0, parseInt(d.established, 10)]
      );
    }

    // 2. Seed Users (with hashed passwords)
    console.log("Seeding mock users...");
    const roles = Object.keys(mockUsers);
    for (const r of roles) {
      const u = mockUsers[r];
      // Default password to role + "123" e.g. "admin123", "student123", or standard "password123"
      const plainPassword = "password123"; 
      const passwordHash = await bcrypt.hash(plainPassword, 12);
      
      await connection.query(
        "INSERT INTO users (id, name, email, password_hash, role, designation, department, roll_no, initials) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [u.id, u.name, u.email, passwordHash, u.role, u.designation, u.department, u.rollNo || null, u.initials || null]
      );
    }

    // 3. Seed Students & Student Fees
    console.log(`Seeding ${studentMasterData.length} student profiles and fee ledgers...`);
    for (const s of studentMasterData) {
      // Resolve Quota Group ID
      let quotaGroupId = s.quotaGroupId || 1;
      const quotaLower = (s.quota || "").toLowerCase().trim();
      if (quotaLower === "government" || quotaLower === "govt") {
        quotaGroupId = 1;
      } else if (quotaLower === "management" || quotaLower === "mgmt") {
        quotaGroupId = 2;
      }

      await connection.query(
        `INSERT INTO students (
          roll_no, dept, student_name, quota, admission_type, community, anna_univ_reg_no, 
          father_name, phone, address1, address2, city, pincode, quota_group_id, permission_date, remarks
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          s.rollNo, s.dept, s.studentName, s.quota, s.admissionType, s.community, s.annaUnivRegNo || null,
          s.fatherName, s.phone, s.address1, s.address2 || null, s.city, s.pincode, quotaGroupId, s.permissionDate, s.remarks || null
        ]
      );

      await connection.query(
        `INSERT INTO student_fees (
          roll_no, previous_pending, tuition_fees, other_fees, bus_fee, scholarship_amount, activity_amt, paid_amount, fine_amount
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          s.rollNo, s.previousPending || 0, s.tuitionFees || 0, s.otherFees || 0, s.busFee || 0,
          s.scholarshipAmount || 0, s.activityAmt || 0, s.paidAmount || 0, s.fineAmount || 0
        ]
      );

      // Create a user record for the student if not already seeded
      const studentEmail = `${s.studentName.toLowerCase().replace(/\s+/g, "")}@nscet.org`;
      const existsQuery = await connection.query("SELECT id FROM users WHERE roll_no = ?", [s.rollNo]);
      if (existsQuery[0].length === 0) {
        const studentPassHash = await bcrypt.hash("password123", 12);
        // Initials extraction
        const initials = s.studentName.split(" ").map(n => n[0]).join("").substring(0, 3);
        await connection.query(
          "INSERT INTO users (id, name, email, password_hash, role, designation, department, roll_no, initials) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [s.rollNo, s.studentName, studentEmail, studentPassHash, "student", "B.Tech Student", s.dept, s.rollNo, initials]
        );
      }
    }

    // 4. Seed Fee Payments
    console.log(`Seeding ${feePaymentsData.length} fee payment records...`);
    for (const p of feePaymentsData) {
      await connection.query(
        `INSERT INTO fee_payments (
          payment_id, roll_no, fee_type, amount, payment_date, payment_mode, received_by, receipt_no, remarks
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.paymentId, p.rollNo, p.feeType, p.amount, p.paymentDate, p.paymentMode, p.receivedBy, p.receiptNo, p.remarks || null
        ]
      );
    }

    // 5. Seed Announcements (Merging mockNotices and announcementsData)
    console.log("Seeding announcements and notices...");
    const uniqueAnnouncements = new Map();

    // Map mockNotices
    for (const n of mockNotices) {
      uniqueAnnouncements.set(n.title, {
        title: n.title,
        excerpt: n.excerpt,
        timestamp: n.timestamp,
        roles: n.roles || ["student", "faculty"],
        category: n.category
      });
    }

    // Map announcementsData
    for (const a of announcementsData) {
      if (!uniqueAnnouncements.has(a.title)) {
        uniqueAnnouncements.set(a.title, {
          title: a.title,
          excerpt: a.content,
          timestamp: a.date,
          roles: ["student", "faculty"],
          category: a.type
        });
      }
    }

    for (const a of uniqueAnnouncements.values()) {
      await connection.query(
        "INSERT INTO announcements (title, excerpt, timestamp, roles_json, category) VALUES (?, ?, ?, ?, ?)",
        [a.title, a.excerpt, a.timestamp, JSON.stringify(a.roles), a.category]
      );
    }

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error during database seeding:", error);
  } finally {
    await connection.end();
  }
}

seed();
