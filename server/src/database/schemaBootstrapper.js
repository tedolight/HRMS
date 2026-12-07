import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import { query, queryOne, withTransaction, dbConfig, connectDB } from '../config/db.js';
import { hashPassword, isPasswordHashed } from '../utils/password.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let bootstrapPromise = null;

function safeDate(val, fallback = null) {
  if (!val) return fallback;
  const s = String(val).trim();
  const m = s.match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : fallback;
}

function safeDateTime(val, fallback = null) {
  if (!val) return fallback;
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

function mapEmployeeStatus(raw) {
  const up = String(raw || 'ACTIVE').trim().toUpperCase();
  if (['ACTIVE', 'TRANSFERRED', 'RETIRED', 'SUSPENDED', 'TERMINATED'].includes(up)) return up;
  return 'ACTIVE';
}

function mapEmploymentType(raw) {
  const up = String(raw || 'PERMANENT').trim().toUpperCase();
  if (up.includes('CONTRACT')) return 'CONTRACT';
  if (up.includes('TRANSFER')) return 'TRANSFER';
  return 'PERMANENT';
}

function mapGender(raw) {
  return String(raw || 'MALE').trim().toUpperCase() === 'FEMALE' ? 'FEMALE' : 'MALE';
}

function mapApplicationStatus(raw) {
  const up = String(raw || '').trim().toUpperCase();
  if (up.includes('SHORTLIST')) return 'SHORTLISTED';
  if (up.includes('HIRE') || up.includes('SELECT')) return 'HIRED';
  if (up.includes('REJECT')) return 'REJECTED';
  return 'PENDING';
}

function mapEnquiryStatus(raw) {
  const up = String(raw || '').trim().toUpperCase();
  if (up.includes('RESOLV')) return 'RESOLVED';
  if (up.includes('CLOSE')) return 'CLOSED';
  if (up.includes('REVIEW')) return 'IN_REVIEW';
  return 'NEW';
}

function mapRewardCategory(raw) {
  const up = String(raw || '').trim().toUpperCase();
  if (up.includes('INNOV')) return 'INNOVATION';
  if (up.includes('LONG') || up.includes('SERVICE')) return 'LONG_SERVICE';
  if (up.includes('PUNCTUAL')) return 'PUNCTUALITY';
  return 'EXCELLENCE';
}

function mapPenaltyAction(raw) {
  const up = String(raw || '').trim().toUpperCase();
  if (up.includes('TERM')) return 'TERMINATION';
  if (up.includes('SUSP')) return 'SUSPENSION';
  if (up.includes('FINE')) return 'FINE';
  return 'WARNING';
}

function mapMilestoneType(raw) {
  const up = String(raw || '').trim().toUpperCase();
  if (up.includes('STEP')) return 'STEP_INCREMENT';
  if (up.includes('GRADE')) return 'GRADE_CHANGE';
  if (up.includes('AWARD') || up.includes('ACHIEV')) return 'AWARD_MILESTONE';
  return 'PROMOTION';
}

function mapServiceCategory(raw) {
  const up = String(raw || '').trim().toUpperCase();
  if (up.includes('TRAIN')) return 'TRAINING';
  if (up.includes('CERT')) return 'CERTIFICATION';
  if (up.includes('CONSULT') || up.includes('ADVIS')) return 'CONSULTING';
  if (up.includes('RESEARCH')) return 'RESEARCH';
  if (up.includes('INFRA')) return 'INFRASTRUCTURE';
  if (up.includes('IT') || up.includes('PUBLIC') || up.includes('SUPPORT')) return 'IT_SUPPORT';
  return 'OTHER';
}

function mapReportType(rawCategory, hasEmployeeId) {
  if (hasEmployeeId) return 'EMPLOYEE_SUBMISSION';
  const up = String(rawCategory || '').trim().toUpperCase();
  if (up.includes('PAYROLL')) return 'PAYROLL_SUMMARY';
  if (up.includes('ATTEND')) return 'ATTENDANCE_SUMMARY';
  if (up.includes('LEAVE')) return 'LEAVE_REPORT';
  if (up.includes('RECRUIT')) return 'RECRUITMENT_SUMMARY';
  if (up.includes('DISCIPLIN')) return 'DISCIPLINARY_REPORT';
  return 'EMPLOYEE_SUBMISSION';
}

function mapNotificationType(rawType, rawCategory) {
  const key = `${String(rawType || '').toUpperCase()}_${String(rawCategory || '').toUpperCase()}`;
  if (key.includes('LEAVE')) return 'LEAVE_PENDING';
  if (key.includes('PAYROLL')) return 'PAYROLL_GENERATED';
  if (key.includes('ATTEND')) return 'ATTENDANCE_ALERT';
  if (key.includes('ANNOUNC') || key.includes('NEWS')) return 'ANNOUNCEMENT';
  if (key.includes('RECRUIT') || key.includes('APP')) return 'RECRUITMENT_UPDATE';
  return 'SYSTEM';
}

function mapAudience(raw) {
  const up = String(raw || '').trim().toUpperCase();
  if (up === 'EMPLOYEES') return 'EMPLOYEES';
  if (up === 'PUBLIC' || up === 'JOB_SEEKERS') return 'PUBLIC';
  return 'ALL';
}

async function columnExists(tableName, colName) {
  const row = await queryOne(
    `SELECT 1 AS found FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ? LIMIT 1`,
    [dbConfig.database, tableName, colName]
  );
  return Boolean(row);
}

async function constraintExists(tableName, constraintName) {
  const row = await queryOne(
    `SELECT 1 AS found FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND CONSTRAINT_NAME = ? LIMIT 1`,
    [dbConfig.database, tableName, constraintName]
  );
  return Boolean(row);
}

async function ensureColumn(tableName, colName, definitionSql) {
  if (!(await columnExists(tableName, colName))) {
    await query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${colName}\` ${definitionSql}`);
  }
}

async function ensureSchemaExtensions() {
  // Fast check: if schema sentinel column `password_changed_at` and `notif_code` and `attempts` already exist, skip DDL
  const [sentinelRows] = await Promise.all([
    query(
      `SELECT TABLE_NAME, COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = ? AND (
         (TABLE_NAME = 'users' AND COLUMN_NAME = 'password_changed_at')
         OR (TABLE_NAME = 'notifications' AND COLUMN_NAME = 'notif_code')
         OR (TABLE_NAME = 'password_resets' AND COLUMN_NAME = 'attempts')
         OR (TABLE_NAME = 'employees' AND COLUMN_NAME = 'login_identifier')
       )`,
      [dbConfig.database]
    ),
  ]);
  if (Array.isArray(sentinelRows) && sentinelRows.length >= 4) {
    return;
  }

  if (!(await constraintExists('departments', 'fk_department_head'))) {
    await query(
      `ALTER TABLE departments ADD CONSTRAINT fk_department_head FOREIGN KEY (head_employee_id) REFERENCES employees(employee_id) ON DELETE SET NULL`
    ).catch(() => {});
  }

  // Ensure normalized schema extensions exist without losing any existing rows
  await ensureColumn('users', 'phone', 'VARCHAR(30) DEFAULT NULL AFTER email');
  await ensureColumn('users', 'department', 'VARCHAR(120) DEFAULT NULL AFTER phone');
  await ensureColumn('users', 'password_changed_at', 'TIMESTAMP NULL DEFAULT NULL AFTER must_change_password');

  await ensureColumn('departments', 'code', 'VARCHAR(20) DEFAULT NULL AFTER department_name');
  await ensureColumn('departments', 'icon', "VARCHAR(50) DEFAULT 'Building2' AFTER code");
  await ensureColumn('departments', 'description', 'TEXT AFTER icon');
  await ensureColumn('departments', 'functions_json', 'LONGTEXT DEFAULT NULL AFTER description');
  await ensureColumn('departments', 'programmes_json', 'LONGTEXT DEFAULT NULL AFTER functions_json');
  await ensureColumn('departments', 'status', "VARCHAR(20) DEFAULT 'Active' AFTER programmes_json");

  await query('ALTER TABLE job_grades MODIFY COLUMN grade_name VARCHAR(60) NOT NULL');

  await ensureColumn('employees', 'login_identifier', 'VARCHAR(100) UNIQUE DEFAULT NULL AFTER employee_serial_no');
  await ensureColumn('employees', 'phone', 'VARCHAR(30) DEFAULT NULL AFTER email');
  await ensureColumn('employees', 'photo_url', 'VARCHAR(255) DEFAULT NULL AFTER birth_date');
  await query('ALTER TABLE employees MODIFY COLUMN birth_date DATE NULL');

  await ensureColumn('career_milestones', 'milestone_code', 'VARCHAR(30) UNIQUE DEFAULT NULL AFTER milestone_id');
  await ensureColumn('career_milestones', 'previous_grade_label', 'VARCHAR(80) DEFAULT NULL AFTER new_grade_id');
  await ensureColumn('career_milestones', 'new_grade_label', 'VARCHAR(80) DEFAULT NULL AFTER previous_grade_label');
  await ensureColumn('career_milestones', 'previous_salary', 'DECIMAL(10, 2) DEFAULT NULL AFTER new_grade_label');
  await ensureColumn('career_milestones', 'new_salary', 'DECIMAL(10, 2) DEFAULT NULL AFTER previous_salary');
  await ensureColumn('career_milestones', 'status', "VARCHAR(30) DEFAULT 'APPLIED' AFTER effective_date");
  await ensureColumn('career_milestones', 'approved_by_name', "VARCHAR(100) DEFAULT 'Executive Committee' AFTER approved_by_hr_id");

  await ensureColumn('rewards_and_recognitions', 'reward_code', 'VARCHAR(30) UNIQUE DEFAULT NULL AFTER reward_id');
  await ensureColumn('rewards_and_recognitions', 'category_label', 'VARCHAR(80) DEFAULT NULL AFTER award_category');

  await ensureColumn('attendance_logs', 'log_code', 'VARCHAR(60) UNIQUE DEFAULT NULL AFTER log_id');
  await ensureColumn('attendance_logs', 'attendance_date', 'DATE NULL AFTER employee_id');
  await query('ALTER TABLE attendance_logs MODIFY COLUMN check_in DATETIME NULL');
  await ensureColumn('attendance_logs', 'check_out_ip', 'VARCHAR(45) DEFAULT NULL AFTER ip_address');
  await ensureColumn('attendance_logs', 'check_in_verification', "VARCHAR(20) DEFAULT 'VERIFIED' AFTER check_out_ip");
  await ensureColumn('attendance_logs', 'check_out_verification', 'VARCHAR(20) DEFAULT NULL AFTER check_in_verification');
  await ensureColumn('attendance_logs', 'late_minutes', 'INT DEFAULT 0 AFTER check_out_verification');
  await query('UPDATE attendance_logs SET attendance_date = DATE(check_in) WHERE attendance_date IS NULL AND check_in IS NOT NULL');

  await ensureColumn('leave_requests', 'leave_code', 'VARCHAR(30) UNIQUE DEFAULT NULL AFTER leave_id');

  await ensureColumn('disciplinary_records', 'record_code', 'VARCHAR(30) UNIQUE DEFAULT NULL AFTER record_id');
  await ensureColumn('disciplinary_records', 'penalty_label', 'VARCHAR(150) DEFAULT NULL AFTER penalty_action');
  await ensureColumn('disciplinary_records', 'status', "VARCHAR(30) DEFAULT 'Active' AFTER description");
  await query('ALTER TABLE disciplinary_records MODIFY COLUMN violation_type VARCHAR(255) NOT NULL');

  await ensureColumn('payroll_records', 'run_ref', "VARCHAR(30) NOT NULL DEFAULT 'PR-2026-01' AFTER payroll_id");
  await ensureColumn('payroll_records', 'employer_pension', 'DECIMAL(10, 2) DEFAULT 0.00 AFTER pension_deduction');
  await ensureColumn('payroll_records', 'prepared_by', "VARCHAR(100) DEFAULT 'Admin' AFTER status");
  await ensureColumn('payroll_records', 'created_at', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER prepared_by');

  await ensureColumn('job_postings', 'job_code', 'VARCHAR(30) UNIQUE DEFAULT NULL AFTER job_id');
  await ensureColumn('job_postings', 'job_type', "VARCHAR(50) DEFAULT 'Full Time' AFTER department_id");
  await ensureColumn('job_postings', 'level', "VARCHAR(50) DEFAULT 'Professional' AFTER job_type");
  await ensureColumn('job_postings', 'positions', 'INT DEFAULT 1 AFTER level');
  await ensureColumn('job_postings', 'requirements_json', 'LONGTEXT DEFAULT NULL AFTER positions');
  await ensureColumn('job_postings', 'created_at', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER status');
  await ensureColumn('job_postings', 'updated_at', 'TIMESTAMP NULL DEFAULT NULL AFTER created_at');

  await ensureColumn('job_applications', 'reference_number', 'VARCHAR(30) UNIQUE NULL AFTER application_id');
  await ensureColumn('job_applications', 'national_id', "VARCHAR(30) NOT NULL DEFAULT '' AFTER full_name");
  await ensureColumn('job_applications', 'education', "VARCHAR(100) DEFAULT 'BSc / BA Degree' AFTER phone");
  await ensureColumn('job_applications', 'cover_note', 'TEXT AFTER education');
  await ensureColumn('job_applications', 'resume_name', "VARCHAR(255) DEFAULT '' AFTER cover_note");
  await ensureColumn('job_applications', 'resume_size', 'INT DEFAULT 0 AFTER credentials_url');
  await ensureColumn('job_applications', 'resume_type', "VARCHAR(120) DEFAULT '' AFTER resume_size");
  await ensureColumn('job_applications', 'stage', 'INT DEFAULT 0 AFTER status');
  await ensureColumn('job_applications', 'scheduled_date', "VARCHAR(150) DEFAULT 'Pending credentials verification' AFTER stage");
  await ensureColumn('job_applications', 'notes', 'TEXT AFTER scheduled_date');
  await ensureColumn('job_applications', 'updated_at', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at');

  await ensureColumn('institutional_documents', 'doc_code', 'VARCHAR(30) UNIQUE DEFAULT NULL AFTER doc_id');
  await ensureColumn('institutional_documents', 'category', "VARCHAR(60) DEFAULT 'Guidelines' AFTER title");
  await ensureColumn('institutional_documents', 'audience', "VARCHAR(60) DEFAULT 'Public & Staff' AFTER category");
  await ensureColumn('institutional_documents', 'file_type', "VARCHAR(20) DEFAULT 'PDF' AFTER audience");
  await ensureColumn('institutional_documents', 'file_size', "VARCHAR(30) DEFAULT '1.0 MB' AFTER file_type");
  await ensureColumn('institutional_documents', 'downloads', 'INT DEFAULT 0 AFTER file_size');
  await ensureColumn('institutional_documents', 'file_name', "VARCHAR(255) DEFAULT '' AFTER downloads");
  await ensureColumn('institutional_documents', 'description', 'TEXT AFTER file_data');

  await ensureColumn('system_reports', 'report_code', 'VARCHAR(30) UNIQUE DEFAULT NULL AFTER report_id');
  await ensureColumn('system_reports', 'title', "VARCHAR(200) NOT NULL DEFAULT 'HRMS Report' AFTER report_code");
  await ensureColumn('system_reports', 'category', "VARCHAR(60) DEFAULT 'General' AFTER report_type");
  await ensureColumn('system_reports', 'employee_id', 'INT NULL AFTER generated_by_user_id');
  await ensureColumn('system_reports', 'submitted_by', "VARCHAR(100) DEFAULT '' AFTER employee_id");
  await ensureColumn('system_reports', 'format', "VARCHAR(50) DEFAULT 'PDF / XLSX' AFTER file_data");
  await ensureColumn('system_reports', 'client_request_id', 'VARCHAR(100) NULL AFTER format');
  await query('ALTER TABLE system_reports MODIFY COLUMN generated_by_user_id INT NULL');

  await ensureColumn('announcements', 'announcement_code', 'VARCHAR(30) UNIQUE DEFAULT NULL AFTER announcement_id');
  await ensureColumn('announcements', 'category', "VARCHAR(50) DEFAULT 'Announcement' AFTER content");
  await ensureColumn('announcements', 'posted_by_name', "VARCHAR(100) DEFAULT 'HR Management' AFTER posted_by_user_id");
  await query('ALTER TABLE announcements MODIFY COLUMN posted_by_user_id INT NULL');

  await ensureColumn('public_services', 'service_code', 'VARCHAR(30) UNIQUE DEFAULT NULL AFTER service_id');
  await ensureColumn('public_services', 'category_label', "VARCHAR(80) DEFAULT 'Public Service' AFTER category");
  await ensureColumn('public_services', 'timeframe', "VARCHAR(80) DEFAULT '3-5 working days' AFTER category_label");
  await ensureColumn('public_services', 'requirements_json', 'LONGTEXT DEFAULT NULL AFTER timeframe');
  await ensureColumn('public_services', 'steps_json', 'LONGTEXT DEFAULT NULL AFTER requirements_json');
  await query(
    "ALTER TABLE public_services MODIFY COLUMN category ENUM('IT_SUPPORT','TRAINING','CERTIFICATION','CONSULTING','RESEARCH','INFRASTRUCTURE','OTHER') NOT NULL DEFAULT 'OTHER'"
  );
  await query('ALTER TABLE public_services MODIFY COLUMN created_by_user_id INT NULL');

  await ensureColumn('enquiries', 'ticket_id', 'VARCHAR(30) UNIQUE NULL AFTER enquiry_id');
  await ensureColumn('enquiries', 'department', "VARCHAR(120) DEFAULT 'General Public Enquiry' AFTER phone");
  await ensureColumn('enquiries', 'target_head_employee_id', 'INT NULL AFTER department');

  await ensureColumn('notifications', 'notif_code', 'VARCHAR(30) UNIQUE DEFAULT NULL AFTER notification_id');
  await ensureColumn('notifications', 'target_employee_id', 'INT NULL AFTER recipient_user_id');
  await ensureColumn('notifications', 'category', "VARCHAR(40) DEFAULT 'SYSTEM' AFTER type");
  await ensureColumn('notifications', 'audience', "VARCHAR(30) DEFAULT 'ALL' AFTER category");
  await ensureColumn('notifications', 'department', 'VARCHAR(120) DEFAULT NULL AFTER audience');
  await ensureColumn('notifications', 'link', "VARCHAR(150) DEFAULT '' AFTER entity_id");
  await ensureColumn('notifications', 'ticket_id', 'VARCHAR(30) DEFAULT NULL AFTER link');
  await query('ALTER TABLE notifications MODIFY COLUMN recipient_user_id INT NULL');

  await ensureColumn('password_resets', 'attempts', 'INT DEFAULT 0 AFTER used');
  await query('ALTER TABLE password_resets MODIFY COLUMN otp_code VARCHAR(255) NULL');

  const defaultDepts = [
    ['Hadiya Science Information Technology', 'HSIT'],
    ['Software & Systems Engineering', 'SWE'],
    ['Network & Infrastructure', 'NET'],
    ['Database & Cloud Administration', 'DCA'],
    ['Cybersecurity & Quality Assurance', 'CQA'],
  ];
  for (const [deptName, code] of defaultDepts) {
    await query('UPDATE departments SET code = ? WHERE department_name = ? AND (code IS NULL OR code = "")', [
      code,
      deptName,
    ]);
  }

  const defaultSettings = [
    ['ORGANIZATION_SHORT_NAME', 'Hadiya S&T Dept', 'Short organization name'],
    ['ATTENDANCE_START_TIME', '08:30', 'Standard duty start time'],
    ['ATTENDANCE_END_TIME', '17:30', 'Standard duty end time'],
    ['ATTENDANCE_GRACE_PERIOD_MINS', '15', 'Grace period minutes'],
    ['TAX_PENSION_RATE', '7', 'Employee pension %'],
    ['EMPLOYER_PENSION_RATE', '11', 'Employer pension %'],
    ['PAYROLL_INCOME_TAX_STATUS', 'active', 'Income tax active status'],
    ['PAYROLL_PENSION_STATUS', 'active', 'Pension active status'],
    [
      'PAYROLL_TAX_BANDS_JSON',
      '[{"upTo":600,"rate":0,"offset":0},{"upTo":1650,"rate":10,"offset":60},{"upTo":3200,"rate":15,"offset":142.5},{"upTo":5250,"rate":20,"offset":302.5},{"upTo":7800,"rate":25,"offset":565},{"upTo":10900,"rate":30,"offset":955},{"upTo":null,"rate":35,"offset":1500}]',
      'Ethiopian progressive income tax bands',
    ],
    ['LEAVE_DEFAULT_ENTITLEMENT', '90', 'Default leave entitlement'],
    ['LEAVE_DAY_COUNTING', 'calendar', 'Day counting mode'],
    ['LEAVE_NOTICE_DAYS', '0', 'Notice days required'],
    ['LEAVE_REQUIRE_REJECTION_REASON', 'true', 'Require rejection note'],
    ['WORKING_HOURS', 'Monday - Friday (8:30 AM - 5:30 PM)', 'Working hours'],
    ['FISCAL_CALENDAR', 'Ethiopian Calendar (EC)', 'Fiscal calendar'],
    ['NOTIFICATIONS_ENABLED', 'true', 'Notifications enabled'],
    ['EMAIL_ALERTS_ENABLED', 'true', 'Email alerts enabled'],
    ['ATTENDANCE_IP_VERIFICATION', 'true', 'Attendance IP verification'],
  ];
  for (const [k, v, desc] of defaultSettings) {
    await query(
      `INSERT IGNORE INTO system_settings (setting_key, setting_ip, setting_value, description) VALUES (?, '', ?, ?)`,
      [k, v, desc]
    );
  }
}

async function migrateLegacyStoreCollectionsIfPresent() {
  const hasLegacyTable = await queryOne(
    `SELECT 1 AS found FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'hrms_store_collections' LIMIT 1`,
    [dbConfig.database]
  );
  if (!hasLegacyTable) return;

  const rows = await query('SELECT collection_key, payload FROM hrms_store_collections');
  const col = {};
  for (const r of rows) {
    try {
      col[r.collection_key] = JSON.parse(r.payload);
    } catch {
      col[r.collection_key] = null;
    }
  }

  await withTransaction(async (conn) => {
    // 1. Admin user(s)
    if (Array.isArray(col.adminUsers)) {
      for (const adm of col.adminUsers) {
        if (!adm?.email) continue;
        const email = String(adm.email).trim().toLowerCase();
        const passHash = adm.password ? (isPasswordHashed(adm.password) ? adm.password : hashPassword(adm.password)) : hashPassword('HRMS-demo-2026');
        await query(
          `INSERT INTO users (full_name, email, department, password_hash, role, is_active, must_change_password)
           VALUES (?, ?, ?, ?, 'HR_MANAGER', TRUE, FALSE)
           ON DUPLICATE KEY UPDATE
             full_name = VALUES(full_name),
             department = COALESCE(VALUES(department), department),
             password_hash = COALESCE(NULLIF(VALUES(password_hash), ''), password_hash),
             role = 'HR_MANAGER'`,
          [adm.name || 'HR Administrator', email, adm.department || 'Executive Governance', passHash],
          conn
        );
      }
    }

    // 2. Public users
    if (Array.isArray(col.publicUsers)) {
      for (const pub of col.publicUsers) {
        if (!pub?.email) continue;
        const email = String(pub.email).trim().toLowerCase();
        const passHash = pub.password ? (isPasswordHashed(pub.password) ? pub.password : hashPassword(pub.password)) : hashPassword('ChangeMe123!');
        await query(
          `INSERT IGNORE INTO users (full_name, email, phone, password_hash, role, is_active, must_change_password)
           VALUES (?, ?, ?, ?, 'JOB_SEEKER', TRUE, FALSE)`,
          [pub.name || 'Applicant', email, pub.phone || null, passHash],
          conn
        );
      }
    }

    // 3. Departments
    if (Array.isArray(col.departments)) {
      for (const d of col.departments) {
        if (!d?.name) continue;
        await query(
          `INSERT INTO departments (department_name, code, icon, description, functions_json, programmes_json, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             code = COALESCE(VALUES(code), code),
             icon = COALESCE(VALUES(icon), icon),
             description = COALESCE(VALUES(description), description),
             functions_json = COALESCE(VALUES(functions_json), functions_json),
             programmes_json = COALESCE(VALUES(programmes_json), programmes_json),
             status = COALESCE(VALUES(status), status)`,
          [
            d.name.trim(),
            d.code || d.name.slice(0, 3).toUpperCase(),
            d.icon || 'Building2',
            d.description || '',
            JSON.stringify(Array.isArray(d.functions) ? d.functions : []),
            JSON.stringify(Array.isArray(d.programmes) ? d.programmes : []),
            d.status || 'Active',
          ],
          conn
        );
      }
    }

    // 4. Job grades
    if (Array.isArray(col.grades)) {
      for (const g of col.grades) {
        if (!g?.name) continue;
        await query(
          `INSERT INTO job_grades (grade_name, base_salary)
           VALUES (?, ?)
           ON DUPLICATE KEY UPDATE base_salary = VALUES(base_salary)`,
          [g.name.trim(), Number(g.salary) || 0],
          conn
        );
      }
    }

    const dbDepts = await query('SELECT department_id, department_name FROM departments', [], conn);
    const dbGrades = await query('SELECT grade_id, grade_name FROM job_grades', [], conn);

    const resolveDeptId = (deptName, deptId) => {
      if (deptName) {
        const clean = String(deptName).trim().toLowerCase();
        const found = dbDepts.find((d) => d.department_name.toLowerCase() === clean);
        if (found) return found.department_id;
        // Fallback matching "Software Engineering" -> "Software & Systems Engineering" if exact name didn't insert
        const partial = dbDepts.find((d) => d.department_name.toLowerCase().includes(clean) || clean.includes(d.department_name.toLowerCase()));
        if (partial) return partial.department_id;
      }
      if (deptId) {
        const byId = dbDepts.find((d) => Number(d.department_id) === Number(deptId));
        if (byId) return byId.department_id;
      }
      return dbDepts[0]?.department_id || null;
    };

    const resolveGradeId = (gradeName) => {
      if (!gradeName) return dbGrades[0]?.grade_id || null;
      const clean = String(gradeName).trim().toLowerCase();
      const found = dbGrades.find((g) => g.grade_name.toLowerCase() === clean);
      if (found) return found.grade_id;
      const partial = dbGrades.find((g) => clean.startsWith(g.grade_name.toLowerCase()));
      return partial ? partial.grade_id : null;
    };

    // 5. Employees + linked users + leave_balances
    if (Array.isArray(col.employees)) {
      for (const emp of col.employees) {
        if (!emp?.id || !emp?.name) continue;
        const serial = String(emp.id).trim();
        const rawEmail = String(emp.email || `${serial.toLowerCase()}@hadiyast.gov.et`).trim().toLowerCase();
        const isHead = emp.role === 'DEPARTMENT_HEAD' || emp.portalRole === 'Head of Department';
        const role = isHead ? 'DEPARTMENT_HEAD' : 'EMPLOYEE';
        const passHash = emp.password
          ? (isPasswordHashed(emp.password) ? emp.password : hashPassword(emp.password))
          : hashPassword('HRMS-demo-2026');

        // Ensure unique user email per employee if duplicate email in store (e.g. Abush vs public user)
        let userRow = await queryOne('SELECT user_id, role FROM users WHERE LOWER(email) = ?', [rawEmail], conn);
        let userId = userRow?.user_id || null;
        if (userRow && userRow.role === 'JOB_SEEKER') {
          await query(
            `UPDATE users SET full_name = ?, role = ?, password_hash = ?, must_change_password = ? WHERE user_id = ?`,
            [emp.name.trim(), role, passHash, Boolean(emp.mustChangePassword) ? 1 : 0, userId],
            conn
          );
        } else if (!userRow) {
          const ins = await query(
            `INSERT INTO users (full_name, email, phone, department, password_hash, role, is_active, must_change_password, password_changed_at)
             VALUES (?, ?, ?, ?, ?, ?, TRUE, ?, ?)`,
            [
              emp.name.trim(),
              rawEmail,
              emp.phone || null,
              emp.department || null,
              passHash,
              role,
              Boolean(emp.mustChangePassword) ? 1 : 0,
              safeDateTime(emp.passwordChangedAt),
            ],
            conn
          );
          userId = ins.insertId;
        } else {
          await query(
            `UPDATE users SET full_name = ?, department = ?, password_hash = ?, role = ?, must_change_password = ?, password_changed_at = COALESCE(?, password_changed_at) WHERE user_id = ?`,
            [
              emp.name.trim(),
              emp.department || null,
              passHash,
              role,
              Boolean(emp.mustChangePassword) ? 1 : 0,
              safeDateTime(emp.passwordChangedAt),
              userId,
            ],
            conn
          );
        }

        const deptId = resolveDeptId(emp.department, emp.departmentId);
        const gradeId = resolveGradeId(emp.grade);
        const loginIdent = !rawEmail.includes('@') ? rawEmail : (emp.login ? String(emp.login).trim().toLowerCase() : null);

        // Link existing employee by serial or user_id
        const existingEmp = await queryOne(
          'SELECT employee_id FROM employees WHERE employee_serial_no = ? OR user_id = ?',
          [serial, userId],
          conn
        );
        let empDbId;
        if (existingEmp) {
          empDbId = existingEmp.employee_id;
          await query(
            `UPDATE employees SET user_id = ?, employee_serial_no = ?, login_identifier = COALESCE(?, login_identifier),
              full_name = ?, email = ?, phone = COALESCE(?, phone), gender = ?, birth_date = COALESCE(?, birth_date),
              photo_url = COALESCE(?, photo_url), qualification = COALESCE(?, qualification),
              department_id = COALESCE(?, department_id), grade_id = COALESCE(?, grade_id),
              employment_type = ?, status = ?, hired_date = COALESCE(?, hired_date)
             WHERE employee_id = ?`,
            [
              userId,
              serial,
              loginIdent,
              emp.name.trim(),
              rawEmail,
              emp.phone || null,
              mapGender(emp.gender),
              safeDate(emp.birthDate),
              emp.photoUrl || null,
              emp.qualification || 'BSc Degree',
              deptId,
              gradeId,
              mapEmploymentType(emp.employmentType),
              mapEmployeeStatus(emp.status),
              safeDate(emp.hiredDate, '2026-01-01'),
              empDbId,
            ],
            conn
          );
        } else {
          const insEmp = await query(
            `INSERT INTO employees (user_id, employee_serial_no, login_identifier, full_name, email, phone, gender, birth_date, photo_url, qualification, department_id, grade_id, employment_type, status, hired_date)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              userId,
              serial,
              loginIdent,
              emp.name.trim(),
              rawEmail,
              emp.phone || null,
              mapGender(emp.gender),
              safeDate(emp.birthDate),
              emp.photoUrl || null,
              emp.qualification || 'BSc Degree',
              deptId,
              gradeId,
              mapEmploymentType(emp.employmentType),
              mapEmployeeStatus(emp.status),
              safeDate(emp.hiredDate, '2026-01-01'),
            ],
            conn
          );
          empDbId = insEmp.insertId;
        }

        await query(
          `INSERT IGNORE INTO leave_balances (employee_id, total_accrued_days, used_days) VALUES (?, 30, 0)`,
          [empDbId],
          conn
        );
      }
    }

    // 6. Wire department heads
    const dbEmps = await query('SELECT employee_id, employee_serial_no FROM employees', [], conn);
    const empIdBySerial = new Map(dbEmps.map((e) => [String(e.employee_serial_no).toUpperCase(), e.employee_id]));
    if (Array.isArray(col.departments)) {
      for (const d of col.departments) {
        if (!d?.name || !d?.headId) continue;
        const headDbId = empIdBySerial.get(String(d.headId).toUpperCase());
        if (headDbId) {
          await query(
            'UPDATE departments SET head_employee_id = ? WHERE department_name = ?',
            [headDbId, d.name.trim()],
            conn
          );
        }
      }
    }

    // 7. Job Postings
    if (Array.isArray(col.vacancies)) {
      for (const v of col.vacancies) {
        if (!v?.title) continue;
        const jobCode = String(v.id || `JOB-${Date.now()}`);
        const deptId = resolveDeptId(v.department, v.departmentId) || dbDepts[0]?.department_id;
        await query(
          `INSERT INTO job_postings (job_code, title, department_id, job_type, level, positions, requirements_json, description, deadline, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE title = VALUES(title), status = VALUES(status), deadline = VALUES(deadline)`,
          [
            jobCode,
            v.title,
            deptId,
            v.type || 'Full Time',
            v.level || 'Mid-level',
            Number(v.positions) || 1,
            JSON.stringify(Array.isArray(v.requirements) ? v.requirements : []),
            v.description || '',
            safeDate(v.deadline, '2026-12-31'),
            String(v.status || 'OPEN').toUpperCase() === 'CLOSED' ? 'CLOSED' : 'OPEN',
          ],
          conn
        );
      }
    }

    const dbJobs = await query('SELECT job_id, job_code, title FROM job_postings', [], conn);
    const jobIdByCode = new Map(dbJobs.map((j) => [String(j.job_code || j.job_id), j.job_id]));

    // 8. Job Applications
    if (Array.isArray(col.applications)) {
      for (const a of col.applications) {
        if (!a?.id) continue;
        const jobId =
          jobIdByCode.get(String(a.jobId)) ||
          dbJobs.find((j) => j.title.toLowerCase() === String(a.jobTitle || '').toLowerCase())?.job_id ||
          dbJobs[0]?.job_id;
        if (!jobId) continue;
        await query(
          `INSERT IGNORE INTO job_applications
            (reference_number, job_id, full_name, national_id, email, phone, education, cover_note, resume_name, credentials_url, resume_size, resume_type, status, stage, scheduled_date, notes, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, NOW()))`,
          [
            String(a.id),
            jobId,
            a.fullName || 'Applicant',
            String(a.nationalId || ''),
            String(a.email || '').trim().toLowerCase(),
            String(a.phone || ''),
            a.education || 'BSc / BA Degree',
            a.coverNote || '',
            a.resume || '',
            a.cvUrl || a.credentialsUrl || '',
            Number(a.resumeSize) || 0,
            a.resumeType || '',
            mapApplicationStatus(a.status),
            Number(a.stage) || 0,
            a.scheduledDate || 'Pending credentials verification',
            a.notes || null,
            safeDateTime(a.appliedAt),
          ],
          conn
        );
      }
    }

    // 9. Attendance Logs
    if (Array.isArray(col.attendance)) {
      for (const att of col.attendance) {
        const empDbId = empIdBySerial.get(String(att.employeeId || '').toUpperCase());
        const attDate = safeDate(att.date || att.checkIn);
        if (!empDbId || !attDate) continue;
        await query(
          `INSERT IGNORE INTO attendance_logs
            (log_code, employee_id, attendance_date, check_in, check_out, status, ip_address, check_out_ip, check_in_verification, check_out_verification)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            att.id ? String(att.id) : null,
            empDbId,
            attDate,
            safeDateTime(att.checkIn, `${attDate} 08:30:00`),
            safeDateTime(att.checkOut),
            ['PRESENT', 'ABSENT', 'LATE', 'ON_LEAVE'].includes(String(att.status || '').toUpperCase())
              ? String(att.status).toUpperCase()
              : 'PRESENT',
            att.checkInIp || '127.0.0.1',
            att.checkOutIp || null,
            att.checkInVerification || 'VERIFIED',
            att.checkOutVerification || null,
          ],
          conn
        );
      }
    }

    // 10. Leave Requests + Update Approved Leave Balances Safely
    if (Array.isArray(col.leaveRequests)) {
      const approvedByEmp = new Map();
      for (const lr of col.leaveRequests) {
        const empDbId = empIdBySerial.get(String(lr.employeeId || '').toUpperCase());
        if (!empDbId) continue;
        const startD = safeDate(lr.startDate, '2026-10-01');
        const endD = safeDate(lr.endDate, startD);
        const days = Math.max(1, Number(lr.daysRequested) || 1);
        const st = ['PENDING', 'APPROVED', 'REJECTED'].includes(String(lr.status || '').toUpperCase())
          ? String(lr.status).toUpperCase()
          : 'PENDING';
        await query(
          `INSERT IGNORE INTO leave_requests
            (leave_code, employee_id, start_date, end_date, days_requested, day_counting, reason, status, created_at, decided_at, decision_note)
           VALUES (?, ?, ?, ?, ?, 'calendar', ?, ?, COALESCE(?, NOW()), ?, ?)`,
          [
            lr.id ? String(lr.id) : null,
            empDbId,
            startD,
            endD,
            days,
            lr.reason || 'Annual leave',
            st,
            safeDateTime(lr.requestedAt),
            lr.decisionDate ? `${safeDate(lr.decisionDate)} 10:00:00` : null,
            lr.decisionReason || '',
          ],
          conn
        );
        if (st === 'APPROVED') {
          approvedByEmp.set(empDbId, (approvedByEmp.get(empDbId) || 0) + days);
        }
      }
      for (const [empDbId, used] of approvedByEmp.entries()) {
        const accrued = Math.min(90 + used, Math.max(90, used));
        await query(
          'UPDATE leave_balances SET total_accrued_days = ?, used_days = ? WHERE employee_id = ?',
          [accrued, used, empDbId],
          conn
        );
      }
    }

    // 11. Payroll Records
    if (Array.isArray(col.payrollRuns)) {
      for (const run of col.payrollRuns) {
        const month = String(run.month || '2026-11').slice(0, 7);
        const runRef = String(run.id || `PR-${month}`);
        const st = ['GENERATED', 'FORWARDED_TO_FINANCE', 'PAID'].includes(String(run.status || '').toUpperCase())
          ? String(run.status).toUpperCase()
          : 'GENERATED';
        if (!Array.isArray(run.rows)) continue;
        for (const r of run.rows) {
          const empDbId = empIdBySerial.get(String(r.employeeId || '').toUpperCase());
          if (!empDbId) continue;
          await query(
            `INSERT IGNORE INTO payroll_records
              (run_ref, employee_id, payroll_month, gross_salary, income_tax, pension_deduction, employer_pension, voluntary_contribution, status, prepared_by, forwarded_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              runRef,
              empDbId,
              month,
              Number(r.gross) || 0,
              Number(r.incomeTax) || 0,
              Number(r.pension) || 0,
              Number(r.employerPension) || 0,
              Number(r.otherDeductions) || 0,
              st,
              run.preparedBy || 'Admin',
              safeDateTime(run.forwardedAt),
            ],
            conn
          );
        }
      }
    }

    // 12. Career Milestones
    if (Array.isArray(col.careerRecords)) {
      for (const c of col.careerRecords) {
        const empDbId = empIdBySerial.get(String(c.employeeId || '').toUpperCase());
        if (!empDbId) continue;
        await query(
          `INSERT IGNORE INTO career_milestones
            (milestone_code, employee_id, milestone_type, previous_grade_id, new_grade_id, previous_grade_label, new_grade_label, previous_salary, new_salary, description, effective_date, status, approved_by_name)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            c.id ? String(c.id) : null,
            empDbId,
            mapMilestoneType(c.milestoneType || c.eventType),
            resolveGradeId(c.previousGrade || c.previousGradeName),
            resolveGradeId(c.newGrade || c.newGradeName),
            c.previousGrade || c.previousGradeName || '',
            c.newGrade || c.newGradeName || '',
            c.previousSalary !== undefined ? Number(c.previousSalary) : null,
            c.newSalary !== undefined ? Number(c.newSalary) : null,
            c.description || 'Career progression update',
            safeDate(c.effectiveDate, '2026-01-01'),
            c.status || 'APPLIED',
            c.approvedBy || 'Executive Committee',
          ],
          conn
        );
      }
    }

    // 13. Rewards & Recognitions
    if (Array.isArray(col.rewards)) {
      for (const rw of col.rewards) {
        const empDbId = empIdBySerial.get(String(rw.employeeId || '').toUpperCase());
        if (!empDbId) continue;
        await query(
          `INSERT IGNORE INTO rewards_and_recognitions
            (reward_code, employee_id, award_title, award_category, category_label, reward_description, award_date)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            rw.id ? String(rw.id) : null,
            empDbId,
            rw.awardTitle || rw.title || 'Recognition Award',
            mapRewardCategory(rw.category),
            rw.category || 'Excellence',
            rw.citation || rw.description || '',
            safeDate(rw.dateGranted || rw.date, '2026-10-01'),
          ],
          conn
        );
      }
    }

    // 14. Discipline Records
    if (Array.isArray(col.discipline)) {
      for (const dis of col.discipline) {
        const empDbId = empIdBySerial.get(String(dis.employeeId || '').toUpperCase());
        if (!empDbId) continue;
        await query(
          `INSERT IGNORE INTO disciplinary_records
            (record_code, employee_id, incident_date, violation_type, penalty_action, penalty_label, description, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            dis.id ? String(dis.id) : null,
            empDbId,
            safeDate(dis.actionDate || dis.date, '2026-10-01'),
            dis.offence || dis.violation || 'Compliance violation',
            mapPenaltyAction(dis.penaltyType || dis.sanction),
            dis.penaltyType || dis.sanction || 'Warning',
            dis.notes || dis.description || '',
            dis.status || 'Active',
          ],
          conn
        );
      }
    }

    // 15. Documents
    if (Array.isArray(col.documents)) {
      for (const doc of col.documents) {
        if (!doc?.name && !doc?.title) continue;
        await query(
          `INSERT IGNORE INTO institutional_documents
            (doc_code, title, category, audience, file_type, file_size, downloads, file_name, file_data, description)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            doc.id ? String(doc.id) : null,
            doc.name || doc.title,
            doc.category || 'Guidelines',
            doc.audience || 'Public & Staff',
            doc.type || doc.fileType || 'PDF',
            doc.size || doc.fileSize || '1.0 MB',
            Number(doc.downloads) || 0,
            doc.fileName || '',
            doc.fileDataUrl || doc.downloadUrl || '',
            doc.description || '',
          ],
          conn
        );
      }
    }

    // 16. Public Services
    if (Array.isArray(col.services)) {
      for (const srv of col.services) {
        if (!srv?.name) continue;
        await query(
          `INSERT IGNORE INTO public_services
            (service_code, name, description, category, category_label, timeframe, requirements_json, steps_json, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
          [
            srv.id ? String(srv.id) : null,
            srv.name,
            srv.description || '',
            mapServiceCategory(srv.category),
            srv.category || 'Public Service',
            srv.timeframe || '3-5 working days',
            JSON.stringify(Array.isArray(srv.requirements) ? srv.requirements : []),
            JSON.stringify(Array.isArray(srv.steps) ? srv.steps : []),
          ],
          conn
        );
      }
    }

    // 17. Announcements & News
    if (Array.isArray(col.news)) {
      for (const a of col.news) {
        if (!a?.title) continue;
        const contentStr = Array.isArray(a.content) ? a.content.join('\n\n') : String(a.content || a.excerpt || '');
        await query(
          `INSERT INTO announcements
            (announcement_code, title, content, category, posted_by_name, target_audience, created_at)
           VALUES (?, ?, ?, ?, ?, ?, COALESCE(?, NOW()))
           ON DUPLICATE KEY UPDATE title = VALUES(title), content = VALUES(content)`,
          [
            a.id ? String(a.id) : null,
            a.title,
            contentStr,
            a.category || 'Announcement',
            a.postedBy || a.author || 'HR Management',
            mapAudience(a.targetAudience),
            a.date ? `${safeDate(a.date, '2026-10-22')} 09:00:00` : null,
          ],
          conn
        );
      }
    }

    // 18. System Reports
    if (Array.isArray(col.reports)) {
      for (const rep of col.reports) {
        if (!rep?.title) continue;
        const empDbId = rep.employeeId ? empIdBySerial.get(String(rep.employeeId).toUpperCase()) || null : null;
        await query(
          `INSERT IGNORE INTO system_reports
            (report_code, title, report_type, category, employee_id, submitted_by, report_parameters, file_data, format, client_request_id, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, NOW()))`,
          [
            rep.id ? String(rep.id) : null,
            rep.title,
            mapReportType(rep.category, Boolean(empDbId)),
            rep.category || 'General',
            empDbId,
            rep.submittedBy || 'Admin',
            rep.summary || rep.content || '',
            rep.attachmentUrl || 'N/A',
            rep.format || 'PDF / XLSX',
            rep.clientRequestId || null,
            safeDateTime(rep.createdAt || rep.date),
          ],
          conn
        );
      }
    }

    // 19. Enquiries
    if (Array.isArray(col.enquiries)) {
      for (const enq of col.enquiries) {
        if (!enq?.ticketId) continue;
        const headDbId = enq.targetHeadId ? empIdBySerial.get(String(enq.targetHeadId).toUpperCase()) || null : null;
        await query(
          `INSERT IGNORE INTO enquiries
            (ticket_id, full_name, email, phone, department, target_head_employee_id, subject, message, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, NOW()))`,
          [
            String(enq.ticketId),
            enq.fullName || 'Citizen',
            enq.email || '',
            enq.phone || '',
            enq.department || 'General Public Enquiry',
            headDbId,
            enq.subject || 'Public Enquiry',
            enq.message || '',
            mapEnquiryStatus(enq.status),
            safeDateTime(enq.createdAt),
          ],
          conn
        );
      }
    }

    // 20. Notifications
    if (Array.isArray(col.notifications)) {
      for (const n of col.notifications) {
        if (!n?.title) continue;
        const empDbId = n.targetEmployeeId
          ? empIdBySerial.get(String(n.targetEmployeeId).toUpperCase()) || null
          : null;
        await query(
          `INSERT IGNORE INTO notifications
            (notif_code, target_employee_id, type, category, audience, department, title, message, is_read, link, ticket_id, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, NOW()))`,
          [
            n.id ? String(n.id) : null,
            empDbId,
            mapNotificationType(n.type, n.category),
            n.category || 'SYSTEM',
            n.audience || 'ALL',
            n.department || null,
            n.title,
            n.message || '',
            n.read ? 1 : 0,
            n.link || '',
            n.ticketId || null,
            safeDateTime(n.createdAt || n.timestamp),
          ],
          conn
        );
      }
    }

    // 21. Drop legacy JSON store collections table permanently!
    await query('DROP TABLE IF EXISTS hrms_store_collections', [], conn);
  });
}

async function tableExists(tableName) {
  const row = await queryOne(
    `SELECT 1 AS found FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? LIMIT 1`,
    [dbConfig.database, tableName]
  );
  return Boolean(row);
}

async function applyBaseSchemaIfMissing() {
  if (await tableExists('users')) return;
  const schemaPath = path.join(__dirname, 'schema.sql');
  if (!fs.existsSync(schemaPath)) return;

  const rawSql = fs.readFileSync(schemaPath, 'utf8');
  // Run statements directly against configured dbConfig.database
  const cleanSql = rawSql
    .replace(/^\s*CREATE DATABASE IF NOT EXISTS\s+[^;]+;/im, '')
    .replace(/^\s*USE\s+[^;]+;/im, '');

  const conn = await mysql.createConnection({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.database,
    multipleStatements: true,
  });
  try {
    await conn.query(cleanSql);
  } finally {
    await conn.end();
  }
}

async function seedBaselineOperationalDataIfEmpty() {
  const userCountRow = await queryOne('SELECT COUNT(*) AS c FROM users');
  if (Number(userCountRow?.c || 0) > 0) return;

  const defaultHash = hashPassword('HRMS-demo-2026');

  await withTransaction(async (conn) => {
    // 1. HR Manager (Admin Portal)
    await query(
      `INSERT IGNORE INTO users (full_name, email, department, password_hash, role, is_active, must_change_password)
       VALUES ('Ato Besufekad Ermias', 'admin@hadiya.gov.et', 'Executive Governance', ?, 'HR_MANAGER', TRUE, FALSE)`,
      [defaultHash],
      conn
    );

    // 2. Core staff accounts (Employee & Department Head Portals)
    const staffSeeds = [
      {
        serial: 'HD-IT-001',
        login: 'emp001',
        name: 'Sisay Kebede',
        email: 'emp001@hadiya.gov.et',
        dept: 'Hadiya Science Information Technology',
        gradeId: 3,
        role: 'DEPARTMENT_HEAD',
        qualification: 'MSc in Computer Science',
        hiredDate: '2022-01-15',
      },
      {
        serial: 'T2323',
        login: 'tiblet',
        name: 'Tedwodros Kifle',
        email: 'tiblet@hadiyast.gov.et',
        dept: 'Cybersecurity & Quality Assurance',
        gradeId: 2,
        role: 'EMPLOYEE',
        qualification: 'BSc in Computer Science',
        hiredDate: '2025-10-24',
      },
      {
        serial: '2121',
        login: 'teddy',
        name: 'Tsedeke Wondimu',
        email: 'teddy@hadiyast.gov.et',
        dept: 'Cybersecurity & Quality Assurance',
        gradeId: 4,
        role: 'DEPARTMENT_HEAD',
        qualification: 'MSc in Cybersecurity',
        hiredDate: '2023-03-10',
      },
      {
        serial: 'HD-EMP-1378',
        login: 'almaz.a',
        name: 'Almaz Ayana',
        email: 'almaz.a@hadiyast.gov.et',
        dept: 'Network & Infrastructure',
        gradeId: 3,
        role: 'EMPLOYEE',
        qualification: 'BSc in Network Engineering',
        hiredDate: '2024-06-01',
      },
    ];

    for (const s of staffSeeds) {
      const uRes = await query(
        `INSERT INTO users (full_name, email, department, password_hash, role, is_active, must_change_password)
         VALUES (?, ?, ?, ?, ?, TRUE, FALSE)`,
        [s.name, s.email, s.dept, defaultHash, s.role],
        conn
      );
      const deptRow = await queryOne(
        'SELECT department_id FROM departments WHERE department_name = ? LIMIT 1',
        [s.dept],
        conn
      );
      const eRes = await query(
        `INSERT INTO employees
          (user_id, employee_serial_no, login_identifier, full_name, email, gender, qualification, department_id, grade_id, employment_type, status, hired_date)
         VALUES (?, ?, ?, ?, ?, 'MALE', ?, ?, ?, 'PERMANENT', 'ACTIVE', ?)`,
        [
          uRes.insertId,
          s.serial,
          s.login,
          s.name,
          s.email,
          s.qualification,
          deptRow?.department_id || 1,
          s.gradeId,
          s.hiredDate,
        ],
        conn
      );
      await query(
        'INSERT IGNORE INTO leave_balances (employee_id, total_accrued_days, used_days) VALUES (?, 30, 0)',
        [eRes.insertId],
        conn
      );
      if (s.role === 'DEPARTMENT_HEAD' && deptRow?.department_id) {
        await query(
          'UPDATE departments SET head_employee_id = ? WHERE department_id = ?',
          [eRes.insertId, deptRow.department_id],
          conn
        );
      }
    }

    // 3. Seed baseline vacancies, announcements, documents, services, payroll if empty
    await query(
      `INSERT IGNORE INTO job_postings (job_code, title, department_id, job_type, level, positions, requirements_json, description, deadline, status) VALUES
       ('JOB-001', 'Senior Full Stack Software Engineer', 2, 'Full Time', 'Senior Professional', 2, '["BSc in Computer Science or Software Engineering","Proficiency in React, Node.js, and MySQL"]', 'Develop institutional software using Node.js, React, and MySQL to modernize zonal public services.', '2026-12-31', 'OPEN'),
       ('JOB-002', 'Network Infrastructure Administrator', 3, 'Full Time', 'Associate Specialist', 1, '["Degree in Networking or IT","Experience with enterprise routing and Linux servers"]', 'Manage regional fiber-optic network backbone, data center connections, and server infrastructure.', '2026-12-25', 'OPEN'),
       ('JOB-003', 'Cybersecurity Officer', 5, 'Full Time', 'Professional', 1, '["BSc in Cybersecurity or CS","Knowledge of OWASP standards and incident response"]', 'Implement security policies, vulnerability auditing, and incident response across zonal systems.', '2026-12-20', 'OPEN')`,
      [],
      conn
    );

    await query(
      `INSERT IGNORE INTO announcements (announcement_code, title, content, category, posted_by_name, target_audience) VALUES
       ('ANN-001', 'Welcome to Hadiya Science & IT Department HRMS', 'The department is pleased to launch our unified MySQL-backed HRMS portal for staff management, recruitment tracking, attendance, and payroll services.', 'Announcement', 'Ato Besufekad Ermias', 'ALL'),
       ('ANN-002', 'Mandatory Password Security Update', 'All staff members must keep their account credentials confidential and change initial passwords upon first sign-in.', 'Policy', 'Ato Besufekad Ermias', 'EMPLOYEES'),
       ('ANN-003', '2026 Q4 IT Positions Open for Application', 'Qualified civil service candidates may apply online through the Careers portal using valid Fayda National ID credentials.', 'Recruitment', 'Ato Besufekad Ermias', 'PUBLIC')`,
      [],
      conn
    );

    await query(
      `INSERT IGNORE INTO institutional_documents (doc_code, title, category, audience, file_type, file_size, downloads, file_data, description) VALUES
       ('DOC-001', 'Civil Service Employee Regulations & Code of Conduct 2026', 'Policies', 'Public & Staff', 'PDF', '2.4 MB', 0, '/downloads/DOC-001.pdf', 'Official regulations and ethical standards governing civil servants in Hadiya Zone.'),
       ('DOC-002', 'Citizen Service Delivery Charter & SLA Guidelines', 'Charters', 'Public', 'PDF', '1.9 MB', 0, '/downloads/DOC-002.pdf', 'Timeframes, resolution SLAs, and public commitment metrics for all zonal services.')`,
      [],
      conn
    );

    await query(
      `INSERT IGNORE INTO public_services (service_code, name, description, icon, category, category_label, timeframe, requirements_json, steps_json, is_active) VALUES
       ('SRV-001', 'Institutional IT & Network Support', 'Technical diagnosis, LAN maintenance, and network connectivity troubleshooting for zonal sector bureaus.', 'Server', 'IT_SUPPORT', 'Public Service', '3-5 working days', '["Official sector bureau request letter","Valid National ID (Fayda)"]', '["Submit online enquiry or visit zonal helpdesk","Technical inspection & SLA resolution"]', TRUE),
       ('SRV-002', 'Citizen Digital Literacy & ICT Training', 'Accredited practical computer competency, database handling, and civil service software training.', 'GraduationCap', 'TRAINING', 'Training', '5 working days', '["Resident of Hadiya Zone","Valid National ID (Fayda)"]', '["Register online for upcoming cohort","Complete coursework and obtain certification"]', TRUE)`,
      [],
      conn
    );

    // 4. Initial payroll run for seeded staff (2026-11)
    const emps = await query(
      'SELECT e.employee_id, jg.base_salary FROM employees e LEFT JOIN job_grades jg ON jg.grade_id = e.grade_id',
      [],
      conn
    );
    for (const emp of emps) {
      const gross = Number(emp.base_salary || 11200);
      const pension = Math.round(gross * 0.07);
      const employerPension = Math.round(gross * 0.11);
      const tax = gross > 10900 ? Math.round(gross * 0.35 - 1500) : Math.max(0, Math.round(gross * 0.15 - 142.5));
      await query(
        `INSERT IGNORE INTO payroll_records
          (run_ref, employee_id, payroll_month, gross_salary, income_tax, pension_deduction, employer_pension, party_contribution, hadiya_dev_contribution, voluntary_contribution, status, prepared_by)
         VALUES ('PR-2026-11', ?, '2026-11', ?, ?, ?, ?, 0, 0, 0, 'FORWARDED_TO_FINANCE', 'Ato Besufekad Ermias')`,
        [emp.employee_id, gross, tax, pension, employerPension],
        conn
      );
    }
  });
}

export async function ensureSchemaReady() {
  if (bootstrapPromise) return bootstrapPromise;
  bootstrapPromise = (async () => {
    const connStatus = await connectDB();
    if (!connStatus.connected) {
      throw new Error(`MySQL connection failed: ${connStatus.error}`);
    }
    await applyBaseSchemaIfMissing();
    await ensureSchemaExtensions();
    await migrateLegacyStoreCollectionsIfPresent();
    await seedBaselineOperationalDataIfEmpty();
  })();

  try {
    await bootstrapPromise;
  } catch (err) {
    bootstrapPromise = null;
    throw err;
  }
}
