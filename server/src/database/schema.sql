-- ============================================================
-- HRMS Zone DB — Hadiya Science Information Technology Dept.
-- Unified Relational Database Schema (Normalized MySQL/MariaDB)
-- ============================================================

CREATE DATABASE IF NOT EXISTS hrms_hadiya_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hrms_hadiya_db;

-- ── 1. USERS & AUTHENTICATION ────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL DEFAULT '',
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(30) DEFAULT NULL,
    department VARCHAR(120) DEFAULT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('JOB_SEEKER', 'EMPLOYEE', 'DEPARTMENT_HEAD', 'HR_MANAGER') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    must_change_password BOOLEAN DEFAULT FALSE,
    password_changed_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── 2. DEPARTMENTS & JOB GRADES ──────────────────────────────
CREATE TABLE IF NOT EXISTS departments (
    department_id INT PRIMARY KEY AUTO_INCREMENT,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(20) DEFAULT NULL,
    icon VARCHAR(50) DEFAULT 'Building2',
    description TEXT,
    functions_json LONGTEXT DEFAULT NULL,
    programmes_json LONGTEXT DEFAULT NULL,
    status VARCHAR(20) DEFAULT 'Active',
    head_employee_id INT DEFAULT NULL COMMENT 'Employee designated as Department Head'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS job_grades (
    grade_id INT PRIMARY KEY AUTO_INCREMENT,
    grade_name VARCHAR(60) NOT NULL UNIQUE,
    base_salary DECIMAL(10, 2) NOT NULL
) ENGINE=InnoDB;

-- ── 3. EMPLOYEES & LIFECYCLE MANAGEMENT ──────────────────────
CREATE TABLE IF NOT EXISTS employees (
    employee_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE,
    employee_serial_no VARCHAR(50) UNIQUE NOT NULL,
    login_identifier VARCHAR(100) UNIQUE DEFAULT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) DEFAULT NULL,
    phone VARCHAR(30) DEFAULT NULL,
    gender ENUM('MALE', 'FEMALE') NOT NULL DEFAULT 'MALE',
    birth_date DATE NULL,
    photo_url VARCHAR(255) DEFAULT NULL,
    photo_data LONGBLOB DEFAULT NULL,
    photo_mime_type VARCHAR(50) DEFAULT NULL,
    photo_original_name VARCHAR(255) DEFAULT NULL,
    education_doc_data LONGBLOB NULL,
    qualification VARCHAR(225),
    department_id INT,
    grade_id INT,
    employment_type ENUM('PERMANENT', 'CONTRACT', 'TRANSFER') DEFAULT 'PERMANENT',
    status ENUM('ACTIVE', 'TRANSFERRED', 'RETIRED', 'SUSPENDED', 'TERMINATED') DEFAULT 'ACTIVE',
    hired_date DATE NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    FOREIGN KEY (department_id) REFERENCES departments(department_id) ON DELETE SET NULL,
    FOREIGN KEY (grade_id) REFERENCES job_grades(grade_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Note: Circular FK fk_department_head -> employees(employee_id) is ensured idempotently by schemaBootstrapper.js

-- ── 4. CAREER MILESTONES & PROMOTIONS ────────────────────────
CREATE TABLE IF NOT EXISTS career_milestones (
    milestone_id INT PRIMARY KEY AUTO_INCREMENT,
    milestone_code VARCHAR(30) UNIQUE DEFAULT NULL,
    employee_id INT NOT NULL,
    milestone_type ENUM('PROMOTION', 'STEP_INCREMENT', 'GRADE_CHANGE', 'AWARD_MILESTONE') NOT NULL,
    previous_grade_id INT,
    new_grade_id INT,
    previous_grade_label VARCHAR(80) DEFAULT NULL,
    new_grade_label VARCHAR(80) DEFAULT NULL,
    previous_salary DECIMAL(10, 2) DEFAULT NULL,
    new_salary DECIMAL(10, 2) DEFAULT NULL,
    description TEXT NOT NULL,
    effective_date DATE NOT NULL,
    status VARCHAR(30) DEFAULT 'APPLIED',
    approved_by_hr_id INT,
    approved_by_name VARCHAR(100) DEFAULT 'Executive Committee',
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE,
    FOREIGN KEY (previous_grade_id) REFERENCES job_grades(grade_id) ON DELETE SET NULL,
    FOREIGN KEY (new_grade_id) REFERENCES job_grades(grade_id) ON DELETE SET NULL,
    FOREIGN KEY (approved_by_hr_id) REFERENCES employees(employee_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ── 5. REWARDS & RECOGNITIONS ────────────────────────────────
CREATE TABLE IF NOT EXISTS rewards_and_recognitions (
    reward_id INT PRIMARY KEY AUTO_INCREMENT,
    reward_code VARCHAR(30) UNIQUE DEFAULT NULL,
    employee_id INT NOT NULL,
    award_title VARCHAR(150) NOT NULL,
    award_category ENUM('EXCELLENCE', 'INNOVATION', 'LONG_SERVICE', 'PUNCTUALITY') NOT NULL DEFAULT 'EXCELLENCE',
    category_label VARCHAR(80) DEFAULT NULL,
    reward_description TEXT,
    award_date DATE NOT NULL,
    certificate_url VARCHAR(255),
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── 6. ATTENDANCE TRACKING ───────────────────────────────────
CREATE TABLE IF NOT EXISTS attendance_logs (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    log_code VARCHAR(60) UNIQUE DEFAULT NULL,
    employee_id INT NOT NULL,
    attendance_date DATE NOT NULL,
    check_in DATETIME NULL,
    check_out DATETIME NULL,
    status ENUM('PRESENT', 'ABSENT', 'LATE', 'ON_LEAVE') DEFAULT 'PRESENT',
    ip_address VARCHAR(45),
    check_out_ip VARCHAR(45) DEFAULT NULL,
    check_in_verification VARCHAR(20) DEFAULT 'VERIFIED',
    check_out_verification VARCHAR(20) DEFAULT NULL,
    late_minutes INT DEFAULT 0,
    UNIQUE KEY uq_attendance_emp_date (employee_id, attendance_date),
    INDEX idx_attendance_emp_checkin (employee_id, check_in),
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── 7. LEAVE MANAGEMENT & 90-DAY CAP RULE ────────────────────
CREATE TABLE IF NOT EXISTS leave_requests (
    leave_id INT PRIMARY KEY AUTO_INCREMENT,
    leave_code VARCHAR(30) UNIQUE DEFAULT NULL,
    employee_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days_requested INT NOT NULL,
    day_counting VARCHAR(20) DEFAULT 'calendar',
    reason TEXT,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    decided_at TIMESTAMP NULL DEFAULT NULL,
    decision_note TEXT,
    client_request_id VARCHAR(100) NULL,
    INDEX idx_leave_emp_status (employee_id, status),
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS leave_balances (
    employee_id INT PRIMARY KEY,
    total_accrued_days INT DEFAULT 30,
    used_days INT DEFAULT 0,
    remaining_balance INT GENERATED ALWAYS AS (total_accrued_days - used_days) STORED,
    CONSTRAINT chk_max_leave_cap CHECK (remaining_balance <= 90),
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── 8. DISCIPLINE & PENALTIES ────────────────────────────────
CREATE TABLE IF NOT EXISTS disciplinary_records (
    record_id INT PRIMARY KEY AUTO_INCREMENT,
    record_code VARCHAR(30) UNIQUE DEFAULT NULL,
    employee_id INT NOT NULL,
    incident_date DATE NOT NULL,
    violation_type VARCHAR(150) NOT NULL,
    penalty_action ENUM('WARNING', 'FINE', 'SUSPENSION', 'TERMINATION') NOT NULL DEFAULT 'WARNING',
    penalty_label VARCHAR(150) DEFAULT NULL,
    description TEXT,
    status VARCHAR(30) DEFAULT 'Active',
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── 9. PAYROLL & DEDUCTIONS ENGINE ───────────────────────────
CREATE TABLE IF NOT EXISTS payroll_records (
    payroll_id INT PRIMARY KEY AUTO_INCREMENT,
    run_ref VARCHAR(30) NOT NULL DEFAULT 'PR-2026-01',
    employee_id INT NOT NULL,
    payroll_month VARCHAR(7) NOT NULL,
    gross_salary DECIMAL(10, 2) NOT NULL,
    income_tax DECIMAL(10, 2) NOT NULL,
    pension_deduction DECIMAL(10, 2) NOT NULL,
    employer_pension DECIMAL(10, 2) DEFAULT 0.00,
    party_contribution DECIMAL(10, 2) DEFAULT 0.00,
    hadiya_dev_contribution DECIMAL(10, 2) DEFAULT 0.00,
    voluntary_contribution DECIMAL(10, 2) DEFAULT 0.00,
    total_deductions DECIMAL(10, 2) GENERATED ALWAYS AS (
        income_tax + pension_deduction + party_contribution + hadiya_dev_contribution + voluntary_contribution
    ) STORED,
    net_salary DECIMAL(10, 2) GENERATED ALWAYS AS (gross_salary - total_deductions) STORED,
    status ENUM('GENERATED', 'FORWARDED_TO_FINANCE', 'PAID') DEFAULT 'GENERATED',
    prepared_by VARCHAR(100) DEFAULT 'Admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    forwarded_at TIMESTAMP NULL,
    UNIQUE KEY uq_payroll_emp_month (employee_id, payroll_month),
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── 10. RECRUITMENT & JOB POSTINGS ───────────────────────────
CREATE TABLE IF NOT EXISTS job_postings (
    job_id INT PRIMARY KEY AUTO_INCREMENT,
    job_code VARCHAR(30) UNIQUE DEFAULT NULL,
    title VARCHAR(100) NOT NULL,
    department_id INT NOT NULL,
    job_type VARCHAR(50) DEFAULT 'Full Time',
    level VARCHAR(50) DEFAULT 'Professional',
    positions INT DEFAULT 1,
    requirements_json LONGTEXT DEFAULT NULL,
    description TEXT NOT NULL,
    deadline DATE NOT NULL,
    status ENUM('OPEN', 'CLOSED') DEFAULT 'OPEN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (department_id) REFERENCES departments(department_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS job_applications (
    application_id INT PRIMARY KEY AUTO_INCREMENT,
    reference_number VARCHAR(30) UNIQUE NOT NULL,
    job_id INT NOT NULL,
    user_id INT,
    full_name VARCHAR(100) NOT NULL,
    national_id VARCHAR(30) NOT NULL DEFAULT '',
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    education VARCHAR(100) DEFAULT 'BSc / BA Degree',
    cover_note TEXT,
    resume_name VARCHAR(255) DEFAULT '',
    credentials_url VARCHAR(255) NOT NULL DEFAULT '',
    resume_size INT DEFAULT 0,
    resume_type VARCHAR(120) DEFAULT '',
    status ENUM('PENDING', 'SHORTLISTED', 'HIRED', 'REJECTED') DEFAULT 'PENDING',
    stage INT DEFAULT 0,
    scheduled_date VARCHAR(150) DEFAULT 'Pending credentials verification',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES job_postings(job_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ── 11. INSTITUTIONAL DOCUMENTS ──────────────────────────────
CREATE TABLE IF NOT EXISTS institutional_documents (
    doc_id INT PRIMARY KEY AUTO_INCREMENT,
    doc_code VARCHAR(30) UNIQUE DEFAULT NULL,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(60) DEFAULT 'Guidelines',
    audience VARCHAR(60) DEFAULT 'Public & Staff',
    file_type VARCHAR(20) DEFAULT 'PDF',
    file_size VARCHAR(30) DEFAULT '1.0 MB',
    downloads INT DEFAULT 0,
    file_name VARCHAR(255) DEFAULT '',
    file_data VARCHAR(255) NOT NULL DEFAULT '',
    description TEXT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── 12. SYSTEM REPORTS ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS system_reports (
    report_id INT PRIMARY KEY AUTO_INCREMENT,
    report_code VARCHAR(30) UNIQUE DEFAULT NULL,
    title VARCHAR(200) NOT NULL,
    report_type ENUM('PAYROLL_SUMMARY', 'ATTENDANCE_SUMMARY', 'LEAVE_REPORT', 'RECRUITMENT_SUMMARY', 'DISCIPLINARY_REPORT', 'EMPLOYEE_SUBMISSION') NOT NULL DEFAULT 'EMPLOYEE_SUBMISSION',
    category VARCHAR(60) DEFAULT 'General',
    generated_by_user_id INT NULL,
    employee_id INT NULL,
    submitted_by VARCHAR(100) DEFAULT '',
    report_parameters TEXT,
    file_data VARCHAR(255) NOT NULL DEFAULT 'N/A',
    format VARCHAR(50) DEFAULT 'PDF / XLSX',
    client_request_id VARCHAR(100) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (generated_by_user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ── 13. ANNOUNCEMENTS ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS announcements (
    announcement_id INT PRIMARY KEY AUTO_INCREMENT,
    announcement_code VARCHAR(30) UNIQUE DEFAULT NULL,
    title VARCHAR(150) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(50) DEFAULT 'Announcement',
    posted_by_user_id INT NULL,
    posted_by_name VARCHAR(100) DEFAULT 'HR Management',
    target_audience ENUM('ALL', 'EMPLOYEES', 'PUBLIC') DEFAULT 'ALL',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (posted_by_user_id) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ── 14. NEWS POSTS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS news_posts (
    news_id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL UNIQUE COMMENT 'URL-friendly unique slug',
    summary VARCHAR(500) DEFAULT NULL COMMENT 'Short excerpt shown in listing cards',
    body LONGTEXT NOT NULL COMMENT 'Full news article body',
    cover_image VARCHAR(255) DEFAULT NULL COMMENT 'Path or URL to the cover image',
    category ENUM('GENERAL', 'EVENTS', 'ACHIEVEMENTS', 'TENDERS', 'IT_UPDATES', 'TRAINING') NOT NULL DEFAULT 'GENERAL',
    status ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    published_at DATETIME DEFAULT NULL COMMENT 'NULL while still a draft',
    posted_by_user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_news_status_published (status, published_at),
    FOREIGN KEY (posted_by_user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── 15. PUBLIC SERVICES ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS public_services (
    service_id INT PRIMARY KEY AUTO_INCREMENT,
    service_code VARCHAR(30) UNIQUE DEFAULT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    icon VARCHAR(100) DEFAULT NULL COMMENT 'Icon class or asset name used in the UI',
    category ENUM('IT_SUPPORT', 'TRAINING', 'CERTIFICATION', 'CONSULTING', 'RESEARCH', 'INFRASTRUCTURE', 'OTHER') NOT NULL DEFAULT 'OTHER',
    category_label VARCHAR(80) DEFAULT 'Public Service',
    timeframe VARCHAR(80) DEFAULT '3-5 working days',
    requirements_json LONGTEXT DEFAULT NULL,
    steps_json LONGTEXT DEFAULT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by_user_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_public_services_active (is_active),
    FOREIGN KEY (created_by_user_id) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ── 16. ENQUIRIES (CONTACT FORM) ─────────────────────────────
CREATE TABLE IF NOT EXISTS enquiries (
    enquiry_id INT PRIMARY KEY AUTO_INCREMENT,
    ticket_id VARCHAR(30) UNIQUE NOT NULL,
    user_id INT DEFAULT NULL COMMENT 'Logged-in user, or NULL for anonymous',
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    department VARCHAR(120) DEFAULT 'General Public Enquiry',
    target_head_employee_id INT DEFAULT NULL,
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    status ENUM('NEW', 'IN_REVIEW', 'RESOLVED', 'CLOSED') NOT NULL DEFAULT 'NEW',
    resolved_by_user_id INT DEFAULT NULL COMMENT 'HR/admin who resolved this enquiry',
    resolved_at DATETIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_enquiries_status (status, created_at),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    FOREIGN KEY (target_head_employee_id) REFERENCES employees(employee_id) ON DELETE SET NULL,
    FOREIGN KEY (resolved_by_user_id) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ── 17. NOTIFICATIONS ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
    notification_id INT PRIMARY KEY AUTO_INCREMENT,
    notif_code VARCHAR(30) UNIQUE DEFAULT NULL,
    recipient_user_id INT NULL,
    target_employee_id INT NULL,
    type ENUM(
        'LEAVE_APPROVED', 'LEAVE_REJECTED', 'LEAVE_PENDING',
        'PAYROLL_GENERATED', 'PAYROLL_PAID',
        'ATTENDANCE_ALERT',
        'ANNOUNCEMENT',
        'RECRUITMENT_UPDATE',
        'SYSTEM'
    ) NOT NULL DEFAULT 'SYSTEM',
    category VARCHAR(40) DEFAULT 'SYSTEM',
    audience VARCHAR(30) DEFAULT 'ALL',
    department VARCHAR(120) DEFAULT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    entity_type VARCHAR(50) DEFAULT NULL COMMENT 'e.g. leave_request, payroll_record',
    entity_id INT DEFAULT NULL COMMENT 'PK of the related entity row',
    link VARCHAR(150) DEFAULT '',
    ticket_id VARCHAR(30) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_notifications_user_read (recipient_user_id, is_read, created_at),
    FOREIGN KEY (recipient_user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (target_employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── 18. PASSWORD RESETS ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS password_resets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    email VARCHAR(150) NOT NULL,
    token VARCHAR(255) NOT NULL,
    otp_code VARCHAR(255) NULL,
    expires_at DATETIME NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    attempts INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX (token),
    INDEX (otp_code),
    INDEX (email),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── 19. SYSTEM SETTINGS ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS system_settings (
    setting_id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_ip VARCHAR(100) NOT NULL DEFAULT '',
    setting_value TEXT NOT NULL,
    description VARCHAR(255) DEFAULT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- BASELINE SEED DATA (Non-destructive INSERT IGNORE / UPSERT)
-- ============================================================

INSERT IGNORE INTO departments (department_id, department_name) VALUES
(1, 'Hadiya Science Information Technology'),
(2, 'Software & Systems Engineering'),
(3, 'Network & Infrastructure'),
(4, 'Database & Cloud Administration'),
(5, 'Cybersecurity & Quality Assurance');

INSERT IGNORE INTO job_grades (grade_id, grade_name, base_salary) VALUES
(1, 'Grade I', 7500.00),
(2, 'Grade II', 11200.00),
(3, 'Grade III', 16500.00),
(4, 'Grade IV', 24000.00),
(5, 'Grade V', 32000.00);

INSERT IGNORE INTO system_settings (setting_key, setting_ip, setting_value, description) VALUES
('ORGANIZATION_NAME', '', 'Hadiya Zone Science and Information Technology Department', 'Official organization name displayed across the system'),
('ORGANIZATION_SHORT_NAME', '', 'Hadiya S&T Dept', 'Short organization name'),
('REGIONAL_STATE', '', 'Central Ethiopia Regional State', 'Regional State of the department'),
('ADMINISTRATIVE_ZONE', '', 'Hadiya Zone', 'Zonal administrative division'),
('ADMINISTRATIVE_CAPITAL', '', 'Hossana', 'Administrative capital city'),
('DIRECTORATE_HEAD', '', 'Dr. Tadesse Bekele', 'Directorate head or cabinet leader name'),
('CONTACT_EMAIL', '', 'contact@hadiyast.gov.et', 'Official contact email address'),
('CONTACT_PHONE', '', '+251 46 555 1234', 'Official contact telephone number'),
('OFFICE_HEADQUARTERS', '', 'Zonal Administration Complex, Block A', 'Physical headquarters building and address'),
('MANAGER_ALLOWED_IPS', '127.0.0.1', '127.0.0.1, ::1', 'Authorized IP addresses / subnets for manager space access'),
('MANAGER_IP_RESTRICTION_ENABLED', '', 'false', 'Flag to enforce strict IP address restriction for manager portal'),
('ATTENDANCE_ALLOWED_IPS', '', '', 'Optional authorized office Wi-Fi / LAN IP addresses for attendance logging'),
('ATTENDANCE_START_TIME', '', '08:30', 'Standard duty start time for civil servants'),
('ATTENDANCE_END_TIME', '', '17:30', 'Standard duty end time for civil servants'),
('ATTENDANCE_GRACE_PERIOD_MINS', '', '15', 'Late threshold grace period in minutes'),
('TAX_PENSION_RATE', '', '7', 'Standard employee pension deduction rate (%)'),
('EMPLOYER_PENSION_RATE', '', '11', 'Statutory government / employer pension contribution rate (%)'),
('PAYROLL_INCOME_TAX_STATUS', '', 'active', 'Income tax active status'),
('PAYROLL_PENSION_STATUS', '', 'active', 'Pension active status'),
('PAYROLL_TAX_BANDS_JSON', '', '[{"upTo":600,"rate":0,"offset":0},{"upTo":1650,"rate":10,"offset":60},{"upTo":3200,"rate":15,"offset":142.5},{"upTo":5250,"rate":20,"offset":302.5},{"upTo":7800,"rate":25,"offset":565},{"upTo":10900,"rate":30,"offset":955},{"upTo":null,"rate":35,"offset":1500}]', 'Ethiopian progressive tax brackets'),
('MAX_LEAVE_CAP', '', '90', 'Maximum accrued leave balance cap allowed per employee'),
('LEAVE_DEFAULT_ENTITLEMENT', '', '90', 'Default annual leave entitlement'),
('LEAVE_DAY_COUNTING', '', 'calendar', 'Leave day counting mode'),
('LEAVE_NOTICE_DAYS', '', '0', 'Minimum advance notice days'),
('LEAVE_REQUIRE_REJECTION_REASON', '', 'true', 'Require rejection reason for leave denial'),
('DEFAULT_CURRENCY', '', 'ETB (Ethiopian Birr)', 'Default currency label used in payroll'),
('WORKING_HOURS', '', 'Monday - Friday (8:30 AM - 5:30 PM)', 'Office working hours'),
('FISCAL_CALENDAR', '', 'Ethiopian Calendar (EC)', 'Fiscal calendar convention'),
('NOTIFICATIONS_ENABLED', '', 'true', 'Global notifications flag'),
('EMAIL_ALERTS_ENABLED', '', 'true', 'Email alerts flag'),
('ATTENDANCE_IP_VERIFICATION', '', 'true', 'Attendance IP verification toggle'),
('SYSTEM_MAINTENANCE_MODE', '', 'false', 'Flag to toggle global maintenance mode');
