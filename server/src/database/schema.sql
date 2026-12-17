-- ====================================================================
-- HADIYA ZONE SCIENCE & TECHNOLOGY DEPARTMENT HRMS DATABASE SCHEMA
-- Database: hrms_hadiya_db
-- Character Set: utf8mb4 / Collation: utf8mb4_unicode_ci
-- ====================================================================

-- Startup selects and creates the database before applying this schema.

-- 1. Executive Directorates
CREATE TABLE IF NOT EXISTS `departments` (
  `id` VARCHAR(50) PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL UNIQUE,
  `code` VARCHAR(20) NOT NULL,
  `icon` VARCHAR(50) DEFAULT 'Building2',
  `description` TEXT,
  `head_id` VARCHAR(50) DEFAULT NULL,
  `status` VARCHAR(20) DEFAULT 'Active',
  `functions` JSON DEFAULT NULL,
  `programmes` JSON DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Job Grades & Civil Service Salary Scales
CREATE TABLE IF NOT EXISTS `job_grades` (
  `id` VARCHAR(50) PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `salary` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `display_order` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
  `numeric_id` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Employees (Staff Workforce)
CREATE TABLE IF NOT EXISTS `employees` (
  `id` VARCHAR(50) PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `department` VARCHAR(150) NOT NULL,
  `grade` VARCHAR(100) NOT NULL,
  `basic_salary` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `status` ENUM('Active', 'On Leave', 'Inactive', 'Onboarding') DEFAULT 'Active',
  `hired_date` DATE NOT NULL,
  `qualification` VARCHAR(200) DEFAULT '',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `department_id` VARCHAR(50) NULL,
  `role` VARCHAR(50) NULL,
  `portal_role` VARCHAR(50) NULL,
  `password_hash` VARCHAR(60) NULL,
  `password_changed_at` VARCHAR(64) NULL,
  `must_change_password` TINYINT(1) NULL,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Attendance Records
CREATE TABLE IF NOT EXISTS `attendance` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `employee_id` VARCHAR(50) NOT NULL,
  `employee_name` VARCHAR(150),
  `department` VARCHAR(150),
  `date` DATE NOT NULL,
  `status` ENUM('Present', 'Late', 'Absent', 'On Leave') NOT NULL DEFAULT 'Present',
  `check_in` DATETIME DEFAULT NULL,
  `check_out` DATETIME DEFAULT NULL,
  `late_minutes` INT DEFAULT 0,
  `check_in_ip` VARCHAR(50) DEFAULT NULL,
  `check_out_ip` VARCHAR(50) DEFAULT NULL,
  `check_in_verification` VARCHAR(50) DEFAULT 'Verified',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uniq_emp_date` (`employee_id`, `date`),
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Attendance Settings
CREATE TABLE IF NOT EXISTS `attendance_settings` (
  `id` INT PRIMARY KEY DEFAULT 1,
  `start_time` VARCHAR(10) DEFAULT '08:00',
  `end_time` VARCHAR(10) DEFAULT '17:00',
  `grace_period` VARCHAR(10) DEFAULT '15',
  `allowed_ips` TEXT DEFAULT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Leave Requests
CREATE TABLE IF NOT EXISTS `leave_requests` (
  `id` VARCHAR(50) PRIMARY KEY,
  `employee_id` VARCHAR(50) NOT NULL,
  `employee_name` VARCHAR(150),
  `department` VARCHAR(150),
  `start_date` DATE NOT NULL,
  `end_date` DATE NOT NULL,
  `days_requested` INT NOT NULL DEFAULT 1,
  `reason` TEXT,
  `status` ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
  `decision_reason` TEXT DEFAULT NULL,
  `decision_date` DATE DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Payroll Runs
CREATE TABLE IF NOT EXISTS `payroll_runs` (
  `id` VARCHAR(50) PRIMARY KEY,
  `month` VARCHAR(10) NOT NULL UNIQUE,
  `status` ENUM('DRAFT', 'FORWARDED_TO_FINANCE', 'PAID') DEFAULT 'DRAFT',
  `prepared_by` VARCHAR(150) DEFAULT 'Admin',
  `total_gross` DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
  `total_net` DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
  `rows_data` JSON NOT NULL,
  `policy_data` JSON DEFAULT NULL,
  `generated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `forwarded_at` TIMESTAMP NULL DEFAULT NULL,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Job Vacancies (Recruitment)
CREATE TABLE IF NOT EXISTS `vacancies` (
  `id` VARCHAR(50) PRIMARY KEY,
  `title` VARCHAR(200) NOT NULL,
  `department` VARCHAR(150) NOT NULL,
  `department_id` INT DEFAULT NULL,
  `type` VARCHAR(50) DEFAULT 'Full Time',
  `level` VARCHAR(50) DEFAULT 'Mid-level',
  `positions` INT DEFAULT 1,
  `deadline` DATE NOT NULL,
  `status` ENUM('OPEN', 'CLOSED') DEFAULT 'OPEN',
  `description` TEXT NOT NULL,
  `requirements` JSON DEFAULT NULL,
  `posted_at` DATE DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Candidate Applications
CREATE TABLE IF NOT EXISTS `applications` (
  `id` VARCHAR(50) PRIMARY KEY,
  `job_id` VARCHAR(50) NOT NULL,
  `job_title` VARCHAR(200) NOT NULL,
  `department` VARCHAR(150),
  `full_name` VARCHAR(150) NOT NULL,
  `national_id` VARCHAR(50) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(50) NOT NULL,
  `education` VARCHAR(100),
  `cover_note` TEXT,
  `cv_url` VARCHAR(255) DEFAULT '',
  `stage` INT DEFAULT 0,
  `status` VARCHAR(100) DEFAULT 'Application Received / Under Review',
  `scheduled_date` VARCHAR(150) DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `applied_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_national_id` (`national_id`),
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. News & Bulletins
CREATE TABLE IF NOT EXISTS `news` (
  `id` VARCHAR(50) PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) DEFAULT 'Announcement',
  `date` DATE NOT NULL,
  `author` VARCHAR(150) DEFAULT 'Admin Office',
  `excerpt` TEXT,
  `content` JSON DEFAULT NULL,
  `read_time` VARCHAR(50) DEFAULT '2 min read',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Public Governance Documents
CREATE TABLE IF NOT EXISTS `documents` (
  `id` VARCHAR(50) PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) DEFAULT 'Policies',
  `type` VARCHAR(20) DEFAULT 'PDF',
  `size` VARCHAR(50) DEFAULT '2.0 MB',
  `date` DATE NOT NULL,
  `downloads` INT DEFAULT 0,
  `description` TEXT,
  `download_url` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Public Service Delivery Charters
CREATE TABLE IF NOT EXISTS `services` (
  `id` VARCHAR(50) PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) DEFAULT 'Public Service',
  `timeframe` VARCHAR(100) DEFAULT '3-5 working days',
  `description` TEXT NOT NULL,
  `requirements` JSON DEFAULT NULL,
  `steps` JSON DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Citizen Enquiries & Tickets
CREATE TABLE IF NOT EXISTS `enquiries` (
  `ticket_id` VARCHAR(50) PRIMARY KEY,
  `full_name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(50) DEFAULT '',
  `subject` VARCHAR(200) NOT NULL,
  `department` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `status` VARCHAR(50) DEFAULT 'Received / Queued for Response',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Rewards & Recognitions
CREATE TABLE IF NOT EXISTS `rewards` (
  `id` VARCHAR(50) PRIMARY KEY,
  `employee_id` VARCHAR(50) NOT NULL,
  `employee_name` VARCHAR(150),
  `department` VARCHAR(150),
  `award_title` VARCHAR(200) NOT NULL,
  `category` VARCHAR(100),
  `date_granted` DATE NOT NULL,
  `citation` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Discipline & Penalties
CREATE TABLE IF NOT EXISTS `discipline` (
  `id` VARCHAR(50) PRIMARY KEY,
  `employee_id` VARCHAR(50) NOT NULL,
  `employee_name` VARCHAR(150),
  `department` VARCHAR(150),
  `offence` VARCHAR(255) NOT NULL,
  `penalty_type` VARCHAR(150) NOT NULL,
  `action_date` DATE NOT NULL,
  `notes` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Career Tracking Records
CREATE TABLE IF NOT EXISTS `career_records` (
  `id` VARCHAR(50) PRIMARY KEY,
  `employee_id` VARCHAR(50) NOT NULL,
  `employee_name` VARCHAR(150),
  `event_type` VARCHAR(50) NOT NULL DEFAULT 'Promotion',
  `previous_grade` VARCHAR(100),
  `new_grade` VARCHAR(100),
  `previous_salary` DECIMAL(12, 2),
  `new_salary` DECIMAL(12, 2),
  `effective_date` DATE NOT NULL,
  `approved_by` VARCHAR(150) DEFAULT 'Executive Committee',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Reports Archive
CREATE TABLE IF NOT EXISTS `reports` (
  `id` VARCHAR(50) PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) DEFAULT 'General',
  `generated_at` DATE NOT NULL,
  `format` VARCHAR(50) DEFAULT 'PDF / XLSX',
  `summary` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `portal_order` BIGINT UNSIGNED NULL,
  `portal_details` JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Admin accounts and migration records
CREATE TABLE IF NOT EXISTS admin_users (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'Super Admin',
  department VARCHAR(150) DEFAULT 'Executive Governance',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  contact_email VARCHAR(254),
  phone VARCHAR(40),
  password_changed_at VARCHAR(64)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Head Department accounts
CREATE TABLE IF NOT EXISTS head_users (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'HEAD_DEPARTMENT',
  department VARCHAR(150) DEFAULT 'Executive Governance',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  contact_email VARCHAR(254),
  phone VARCHAR(40),
  must_change_password TINYINT(1) NOT NULL DEFAULT 0,
  password_changed_at VARCHAR(64)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS schema_migrations (
  name VARCHAR(100) PRIMARY KEY
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Applicant accounts and portal sessions
CREATE TABLE IF NOT EXISTS applicant_accounts (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  password_hash VARCHAR(60) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS portal_sessions (
  token_hash BINARY(32) PRIMARY KEY,
  portal ENUM('admin', 'applicant', 'employee') NOT NULL,
  account_id VARCHAR(64) NOT NULL,
  credential_version VARCHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  INDEX (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Staff notifications, portal configuration, and payroll deduction schedules
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(100) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  audience VARCHAR(32),
  target_employee_id VARCHAR(50),
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME,
  portal_order BIGINT UNSIGNED NULL,
  portal_details JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS portal_settings (
  setting_name VARCHAR(50) PRIMARY KEY,
  value_data JSON NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payroll_deductions (
  month VARCHAR(10) PRIMARY KEY,
  value_data JSON NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS portal_data_revision (
  id TINYINT UNSIGNED PRIMARY KEY,
  revision BIGINT UNSIGNED NOT NULL
) ENGINE=InnoDB;

-- Large values are stored in pieces so default XAMPP packet limits can be used.
CREATE TABLE IF NOT EXISTS portal_record_chunks (
  table_name VARCHAR(64) CHARACTER SET ascii NOT NULL,
  row_key CHAR(64) CHARACTER SET ascii NOT NULL,
  column_name VARCHAR(64) CHARACTER SET ascii NOT NULL,
  part_index INT UNSIGNED NOT NULL,
  contents BLOB NOT NULL,
  PRIMARY KEY (table_name, row_key, column_name, part_index)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
