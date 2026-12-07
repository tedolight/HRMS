import crypto from 'crypto';
import { query, queryOne, withTransaction } from '../../config/db.js';
import { hashPassword } from '../../utils/password.js';
import { deleteUploadedFileByUrl } from '../../utils/fileHelper.js';

function titleCase(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .split(/[\s_]+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

function mapGender(raw) {
  return String(raw || 'MALE').trim().toUpperCase() === 'FEMALE' ? 'FEMALE' : 'MALE';
}

function mapEmploymentType(raw) {
  const up = String(raw || 'PERMANENT').trim().toUpperCase();
  if (up.includes('CONTRACT')) return 'CONTRACT';
  if (up.includes('TRANSFER')) return 'TRANSFER';
  return 'PERMANENT';
}

function mapStatus(raw) {
  const up = String(raw || 'ACTIVE').trim().toUpperCase();
  if (['ACTIVE', 'TRANSFERRED', 'RETIRED', 'SUSPENDED', 'TERMINATED'].includes(up)) return up;
  return 'ACTIVE';
}

function safeDate(val, fallback = null) {
  if (!val) return fallback;
  const m = String(val).trim().match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : fallback;
}

const BASE_EMPLOYEE_SELECT = `
  SELECT e.*,
         d.department_name,
         d.head_employee_id AS dept_head_employee_id,
         jg.grade_name,
         jg.base_salary,
         u.email AS user_email,
         u.role AS user_role,
         u.is_active AS user_is_active,
         u.must_change_password,
         u.password_changed_at,
         u.created_at AS user_created_at
  FROM employees e
  LEFT JOIN departments d ON d.department_id = e.department_id
  LEFT JOIN job_grades jg ON jg.grade_id = e.grade_id
  LEFT JOIN users u ON u.user_id = e.user_id
`;

function formatEmployeeRecord(row) {
  if (!row) return null;
  const isHrManager = row.user_role === 'HR_MANAGER';
  const isHead =
    !isHrManager &&
    (row.user_role === 'DEPARTMENT_HEAD' ||
      (row.dept_head_employee_id && Number(row.dept_head_employee_id) === Number(row.employee_id)));

  const role = isHrManager ? 'HR_MANAGER' : isHead ? 'DEPARTMENT_HEAD' : 'EMPLOYEE';
  const portalRole = isHrManager
    ? 'HR Manager'
    : isHead
      ? 'Head of Department'
      : 'Employee';

  return {
    id: row.employee_serial_no,
    dbId: row.employee_id,
    userId: row.user_id,
    serialNumber: row.employee_serial_no,
    login: row.login_identifier || row.email || row.employee_serial_no,
    name: row.full_name,
    email: row.email || row.user_email || '',
    phone: row.phone || '',
    gender: titleCase(row.gender || 'MALE'),
    birthDate: row.birth_date ? String(row.birth_date).slice(0, 10) : '',
    photoUrl: row.photo_url || null,
    qualification: row.qualification || '',
    department: row.department_name || '',
    departmentId: row.department_id || null,
    grade: row.grade_name || 'Grade II',
    gradeId: row.grade_id || null,
    basicSalary: Number(row.base_salary || 11200),
    salary: Number(row.base_salary || 11200),
    employmentType: titleCase(row.employment_type || 'PERMANENT'),
    status: titleCase(row.status || 'ACTIVE'),
    hiredDate: row.hired_date ? String(row.hired_date).slice(0, 10) : '',
    joinDate: row.hired_date ? String(row.hired_date).slice(0, 10) : '',
    role,
    portalRole,
    mustChangePassword: Boolean(row.must_change_password),
    passwordChangedAt: row.password_changed_at
      ? new Date(row.password_changed_at).toISOString()
      : null,
    createdAt: row.user_created_at ? new Date(row.user_created_at).toISOString() : null,
  };
}

export class EmployeeModel {
  static async resolveRawByIdentifier(idOrSerialOrEmail, conn = null) {
    if (!idOrSerialOrEmail) return null;
    const clean = String(idOrSerialOrEmail).trim();
    const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
    return queryOne(
      `${BASE_EMPLOYEE_SELECT}
       WHERE LOWER(e.employee_serial_no) = LOWER(?)
          OR LOWER(COALESCE(e.login_identifier, '')) = LOWER(?)
          OR LOWER(COALESCE(e.email, '')) = LOWER(?)
          OR LOWER(COALESCE(u.email, '')) = LOWER(?)
          OR e.employee_id = ?
       LIMIT 1`,
      [clean, clean, clean, clean, numId],
      conn
    );
  }

  static async getAll(filters = {}) {
    const conditions = [];
    const params = [];

    if (filters.department && filters.department !== 'All') {
      conditions.push('LOWER(d.department_name) = LOWER(?)');
      params.push(String(filters.department).trim());
    }
    if (filters.status && filters.status !== 'All') {
      conditions.push('LOWER(e.status) = LOWER(?)');
      params.push(String(filters.status).trim());
    }
    if (filters.grade && filters.grade !== 'All') {
      conditions.push('LOWER(jg.grade_name) = LOWER(?)');
      params.push(String(filters.grade).trim());
    }
    if (filters.q) {
      const term = `%${String(filters.q).trim()}%`;
      conditions.push(
        '(e.full_name LIKE ? OR e.employee_serial_no LIKE ? OR e.email LIKE ? OR d.department_name LIKE ?)'
      );
      params.push(term, term, term, term);
    }

    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(
      `${BASE_EMPLOYEE_SELECT} ${whereSql} ORDER BY e.employee_id DESC`,
      params
    );
    return rows.map(formatEmployeeRecord);
  }

  static async getById(idOrSerial) {
    const row = await this.resolveRawByIdentifier(idOrSerial);
    return formatEmployeeRecord(row);
  }

  static async resolveDeptId(deptNameOrId, conn) {
    if (deptNameOrId !== undefined && deptNameOrId !== null && deptNameOrId !== '') {
      const numId = /^\d+$/.test(String(deptNameOrId)) ? Number(deptNameOrId) : -1;
      const found = await queryOne(
        'SELECT department_id FROM departments WHERE department_id = ? OR LOWER(department_name) = LOWER(?) LIMIT 1',
        [numId, String(deptNameOrId).trim()],
        conn
      );
      if (found) return found.department_id;
    }
    const first = await queryOne('SELECT department_id FROM departments ORDER BY department_id ASC LIMIT 1', [], conn);
    return first ? first.department_id : null;
  }

  static async resolveGradeId(gradeNameOrId, basicSalary, conn) {
    if (gradeNameOrId !== undefined && gradeNameOrId !== null && gradeNameOrId !== '') {
      const numId = /^\d+$/.test(String(gradeNameOrId)) ? Number(gradeNameOrId) : -1;
      const found = await queryOne(
        'SELECT grade_id FROM job_grades WHERE grade_id = ? OR LOWER(grade_name) = LOWER(?) LIMIT 1',
        [numId, String(gradeNameOrId).trim()],
        conn
      );
      if (found) return found.grade_id;

      // Auto-create custom grade if admin supplied a specific grade + salary
      if (Number(basicSalary) > 0) {
        const ins = await query(
          'INSERT INTO job_grades (grade_name, base_salary) VALUES (?, ?)',
          [String(gradeNameOrId).trim(), Number(basicSalary)],
          conn
        );
        return ins.insertId;
      }
    }
    const defaultGrade = await queryOne('SELECT grade_id FROM job_grades ORDER BY grade_id ASC LIMIT 1', [], conn);
    return defaultGrade ? defaultGrade.grade_id : null;
  }

  static async create(empData = {}) {
    return withTransaction(async (conn) => {
      const serial = String(
        empData.serialNumber || empData.id || `HD-EMP-${crypto.randomInt(1000, 9999)}`
      ).trim();

      const existingSerial = await queryOne(
        'SELECT employee_id FROM employees WHERE LOWER(employee_serial_no) = LOWER(?)',
        [serial],
        conn
      );
      if (existingSerial) {
        throw Object.assign(new Error(`Employee ID "${serial}" already exists.`), { statusCode: 409 });
      }

      const rawEmail = String(empData.email || `${serial.toLowerCase()}@hadiyast.gov.et`)
        .trim()
        .toLowerCase();

      const existingUser = await queryOne(
        'SELECT user_id, role FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1',
        [rawEmail],
        conn
      );

      const isHrManager =
        empData.role === 'HR_MANAGER' || empData.portalRole === 'HR Manager';
      const isHead =
        !isHrManager &&
        (empData.role === 'DEPARTMENT_HEAD' || empData.portalRole === 'Head of Department');
      const role = isHrManager ? 'HR_MANAGER' : isHead ? 'DEPARTMENT_HEAD' : 'EMPLOYEE';

      const initialPassword = empData.temporaryPassword || empData.password || 'HRMS-emp-2026';
      const passwordHash = hashPassword(initialPassword);
      const mustChange =
        empData.temporaryPassword
          ? true
          : Boolean(empData.mustChangePassword ?? false);

      let userId;
      if (existingUser) {
        if (existingUser.role === 'JOB_SEEKER') {
          await query(
            `UPDATE users SET full_name = ?, phone = COALESCE(?, phone), department = ?, password_hash = ?, role = ?, must_change_password = ?
             WHERE user_id = ?`,
            [
              String(empData.name).trim(),
              empData.phone || null,
              empData.department || null,
              passwordHash,
              role,
              mustChange ? 1 : 0,
              existingUser.user_id,
            ],
            conn
          );
          userId = existingUser.user_id;
        } else {
          throw Object.assign(
            new Error(`An employee or admin account with email "${rawEmail}" already exists.`),
            { statusCode: 409 }
          );
        }
      } else {
        const userRes = await query(
          `INSERT INTO users (full_name, email, phone, department, password_hash, role, is_active, must_change_password)
           VALUES (?, ?, ?, ?, ?, ?, TRUE, ?)`,
          [
            String(empData.name).trim(),
            rawEmail,
            empData.phone || null,
            empData.department || null,
            passwordHash,
            role,
            mustChange ? 1 : 0,
          ],
          conn
        );
        userId = userRes.insertId;
      }

      const deptId = await this.resolveDeptId(empData.departmentId ?? empData.department, conn);
      const gradeId = await this.resolveGradeId(empData.gradeId ?? empData.grade, empData.basicSalary, conn);

      const empRes = await query(
        `INSERT INTO employees
          (user_id, employee_serial_no, login_identifier, full_name, email, phone, gender, birth_date, photo_url, qualification, department_id, grade_id, employment_type, status, hired_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          serial,
          empData.login ? String(empData.login).trim().toLowerCase() : null,
          String(empData.name).trim(),
          rawEmail,
          empData.phone || null,
          mapGender(empData.gender),
          safeDate(empData.birthDate),
          empData.photoUrl || null,
          empData.qualification || 'BSc Degree',
          deptId,
          gradeId,
          mapEmploymentType(empData.employmentType),
          mapStatus(empData.status),
          safeDate(empData.hiredDate || empData.joinDate, new Date().toISOString().slice(0, 10)),
        ],
        conn
      );

      const newEmpDbId = empRes.insertId;

      await query(
        'INSERT IGNORE INTO leave_balances (employee_id, total_accrued_days, used_days) VALUES (?, 30, 0)',
        [newEmpDbId],
        conn
      );

      if (isHead && deptId) {
        await query('UPDATE departments SET head_employee_id = ? WHERE department_id = ?', [
          newEmpDbId,
          deptId,
        ], conn);
      }

      const fullRow = await this.resolveRawByIdentifier(newEmpDbId, conn);
      return formatEmployeeRecord(fullRow);
    });
  }

  static async update(idOrSerial, empData = {}) {
    return withTransaction(async (conn) => {
      const existing = await this.resolveRawByIdentifier(idOrSerial, conn);
      if (!existing) return null;

      let deptId = existing.department_id;
      if (empData.departmentId !== undefined || empData.department !== undefined) {
        deptId = await this.resolveDeptId(empData.departmentId ?? empData.department, conn);
      }

      let gradeId = existing.grade_id;
      if (empData.gradeId !== undefined || empData.grade !== undefined || empData.basicSalary !== undefined) {
        gradeId = await this.resolveGradeId(
          empData.gradeId ?? empData.grade ?? existing.grade_name,
          empData.basicSalary,
          conn
        );
      }

      const nextRole =
        empData.portalRole !== undefined
          ? empData.portalRole === 'HR Manager'
            ? 'HR_MANAGER'
            : empData.portalRole === 'Head of Department'
              ? 'DEPARTMENT_HEAD'
              : 'EMPLOYEE'
          : empData.role !== undefined
            ? ['HR_MANAGER', 'DEPARTMENT_HEAD', 'EMPLOYEE'].includes(empData.role)
              ? empData.role
              : 'EMPLOYEE'
            : existing.user_role || 'EMPLOYEE';
      const isHead = nextRole === 'DEPARTMENT_HEAD';

      const nextName = empData.name !== undefined ? String(empData.name).trim() : existing.full_name;
      const nextEmail =
        empData.email !== undefined ? String(empData.email).trim().toLowerCase() : existing.email;

      await query(
        `UPDATE employees
         SET full_name = ?,
             email = ?,
             phone = ?,
             gender = ?,
             birth_date = ?,
             qualification = ?,
             department_id = ?,
             grade_id = ?,
             employment_type = ?,
             status = ?,
             hired_date = ?
         WHERE employee_id = ?`,
        [
          nextName,
          nextEmail,
          empData.phone !== undefined ? empData.phone : existing.phone,
          empData.gender !== undefined ? mapGender(empData.gender) : existing.gender,
          empData.birthDate !== undefined ? safeDate(empData.birthDate) : existing.birth_date,
          empData.qualification !== undefined ? empData.qualification : existing.qualification,
          deptId,
          gradeId,
          empData.employmentType !== undefined
            ? mapEmploymentType(empData.employmentType)
            : existing.employment_type,
          empData.status !== undefined ? mapStatus(empData.status) : existing.status,
          empData.hiredDate !== undefined ? safeDate(empData.hiredDate, existing.hired_date) : existing.hired_date,
          existing.employee_id,
        ],
        conn
      );

      if (existing.user_id) {
        let nextPassHash = null;
        let nextMustChange = Boolean(existing.must_change_password);

        if (empData.temporaryPassword) {
          nextPassHash = hashPassword(empData.temporaryPassword);
          nextMustChange = true;
        } else if (empData.password) {
          nextPassHash = hashPassword(empData.password);
          if (empData.mustChangePassword !== undefined) {
            nextMustChange = Boolean(empData.mustChangePassword);
          }
        }

        await query(
          `UPDATE users
           SET full_name = ?,
               email = ?,
               department = COALESCE(?, department),
               role = ?,
               password_hash = COALESCE(?, password_hash),
               must_change_password = ?
           WHERE user_id = ?`,
          [
            nextName,
            nextEmail,
            empData.department || null,
            nextRole,
            nextPassHash,
            nextMustChange ? 1 : 0,
            existing.user_id,
          ],
          conn
        );
      }

      if (isHead && deptId) {
        await query('UPDATE departments SET head_employee_id = ? WHERE department_id = ?', [
          existing.employee_id,
          deptId,
        ], conn);
      } else if (empData.portalRole !== undefined || empData.role !== undefined) {
        await query('UPDATE departments SET head_employee_id = NULL WHERE head_employee_id = ?', [
          existing.employee_id,
        ], conn);
      }

      const updated = await this.resolveRawByIdentifier(existing.employee_id, conn);
      return formatEmployeeRecord(updated);
    });
  }

  static async delete(idOrSerial) {
    return withTransaction(async (conn) => {
      const existing = await this.resolveRawByIdentifier(idOrSerial, conn);
      if (!existing) return false;

      if (existing.photo_url) {
        deleteUploadedFileByUrl(existing.photo_url);
      }

      await query(
        'UPDATE departments SET head_employee_id = NULL WHERE head_employee_id = ?',
        [existing.employee_id],
        conn
      );
      await query('DELETE FROM employees WHERE employee_id = ?', [existing.employee_id], conn);
      if (existing.user_id) {
        await query(
          "DELETE FROM users WHERE user_id = ? AND role <> 'HR_MANAGER'",
          [existing.user_id],
          conn
        );
      }
      return true;
    });
  }

  static async importBatch(empList = []) {
    const added = [];
    for (const item of empList) {
      if (item && item.name) {
        const created = await this.create(item);
        added.push(created);
      }
    }
    return added;
  }

  static async updatePhoto(idOrSerial, { photoUrl, buffer = null, mimeType = null, originalName = null } = {}) {
    const existing = await this.resolveRawByIdentifier(idOrSerial);
    if (!existing) return null;

    if (existing.photo_url && existing.photo_url !== photoUrl) {
      deleteUploadedFileByUrl(existing.photo_url);
    }

    await query(
      `UPDATE employees
       SET photo_url = ?, photo_data = ?, photo_mime_type = ?, photo_original_name = ?
       WHERE employee_id = ?`,
      [photoUrl || null, buffer, mimeType, originalName, existing.employee_id]
    );
    return this.getProfile(existing.employee_serial_no);
  }

  static async getProfile(idOrSerial) {
    const emp = await this.getById(idOrSerial);
    if (!emp) return null;
    return {
      user: this.toEmployeeUser(emp),
      profile: {
        qualification: emp.qualification || 'BSc in Computer Science',
        gender: emp.gender || 'Male',
        birthDate: emp.birthDate || '',
        hiredDate: emp.hiredDate || '',
        photoUrl: emp.photoUrl || null,
      },
    };
  }

  static toEmployeeUser(emp) {
    if (!emp) return null;
    return {
      id: emp.serialNumber,
      dbId: emp.dbId,
      fullName: emp.name,
      login: emp.login || emp.email || emp.serialNumber,
      email: emp.email || '',
      role: emp.role,
      department: emp.department || '',
      employeeId: emp.serialNumber,
      serialNumber: emp.serialNumber,
      mustChangePassword: Boolean(emp.mustChangePassword),
      passwordChangedAt: emp.passwordChangedAt || null,
      grade: emp.grade || 'Grade II',
      baseSalary: Number(emp.basicSalary || 11200),
      employmentStatus: emp.status || 'Active',
      employmentType: emp.employmentType || 'Permanent',
      photoUrl: emp.photoUrl || null,
    };
  }
}
