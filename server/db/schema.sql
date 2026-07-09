-- MySQL Database Schema for Campus Nexus Portal

CREATE DATABASE IF NOT EXISTS campus_nexus_db;
USE campus_nexus_db;

-- 1. Departments Table
CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  HOD VARCHAR(100) NOT NULL,
  intake INT DEFAULT 0,
  established INT DEFAULT 2000
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Users Table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'faculty', 'student', 'principal') NOT NULL,
  designation VARCHAR(100) NOT NULL,
  department VARCHAR(50) NOT NULL,
  roll_no VARCHAR(50) NULL,
  initials VARCHAR(10) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Students Table
CREATE TABLE IF NOT EXISTS students (
  roll_no VARCHAR(50) PRIMARY KEY,
  dept VARCHAR(50) NOT NULL,
  student_name VARCHAR(100) NOT NULL,
  quota VARCHAR(100) NOT NULL,
  admission_type VARCHAR(100) NOT NULL,
  community VARCHAR(50) NOT NULL,
  anna_univ_reg_no VARCHAR(100) NULL,
  father_name VARCHAR(100) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  address1 VARCHAR(255) NOT NULL,
  address2 VARCHAR(255) NULL,
  city VARCHAR(100) NOT NULL,
  pincode VARCHAR(20) NOT NULL,
  quota_group_id INT DEFAULT 1,
  permission_date VARCHAR(50) NOT NULL,
  remarks VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Student Fees Table
CREATE TABLE IF NOT EXISTS student_fees (
  roll_no VARCHAR(50) PRIMARY KEY,
  previous_pending DECIMAL(12,2) DEFAULT 0.00,
  tuition_fees DECIMAL(12,2) DEFAULT 0.00,
  other_fees DECIMAL(12,2) DEFAULT 0.00,
  bus_fee DECIMAL(12,2) DEFAULT 0.00,
  scholarship_amount DECIMAL(12,2) DEFAULT 0.00,
  activity_amt DECIMAL(12,2) DEFAULT 0.00,
  paid_amount DECIMAL(12,2) DEFAULT 0.00,
  fine_amount DECIMAL(12,2) DEFAULT 0.00,
  FOREIGN KEY (roll_no) REFERENCES students(roll_no) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Fee Payments Table (Transactions ledger)
CREATE TABLE IF NOT EXISTS fee_payments (
  payment_id VARCHAR(50) PRIMARY KEY,
  roll_no VARCHAR(50) NOT NULL,
  fee_type VARCHAR(100) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  payment_date VARCHAR(50) NOT NULL,
  payment_mode VARCHAR(50) NOT NULL,
  received_by VARCHAR(100) NOT NULL,
  receipt_no VARCHAR(100) UNIQUE NOT NULL,
  remarks VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (roll_no) REFERENCES students(roll_no) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Announcements Table
CREATE TABLE IF NOT EXISTS announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  excerpt TEXT NOT NULL,
  timestamp VARCHAR(50) NOT NULL,
  roles_json JSON NOT NULL,
  category VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
