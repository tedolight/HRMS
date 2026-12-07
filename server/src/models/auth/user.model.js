import crypto from 'crypto';
import { query, queryOne, withTransaction } from '../../config/db.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import { EmployeeModel } from '../employee/employee.model.js';

function sha256(value) {
  return crypto.createHash('sha256').update(String(value || '')).digest('hex');
}

export class UserModel {
  static async findAdminByCredentials(emailOrUsername, password) {
    if (!emailOrUsername || !password) return null;
    const clean = String(emailOrUsername).trim().toLowerCase();
    const row = await queryOne(
      `SELECT user_id, full_name, email, phone, department, password_hash, role, must_change_password, password_changed_at
       FROM users
       WHERE role = 'HR_MANAGER' AND is_active = TRUE
         AND (LOWER(email) = ? OR (? = 'admin' AND LOWER(email) = 'admin@hadiya.gov.et') OR (? = 'admin@hadiyast.gov.et' AND LOWER(email) = 'admin@hadiya.gov.et'))
       LIMIT 1`,
      [clean, clean, clean]
    );
    if (!row || !verifyPassword(password, row.password_hash)) {
      return null;
    }
    return {
      id: `ADM-${String(row.user_id).padStart(3, '0')}`,
      userId: row.user_id,
      name: row.full_name,
      email: row.email,
      role: row.role,
      department: row.department || 'Executive Governance',
      mustChangePassword: Boolean(row.must_change_password),
      passwordChangedAt: row.password_changed_at ? new Date(row.password_changed_at).toISOString() : null,
    };
  }

  static async findEmployeeByCredentials(identifier, password) {
    if (!identifier || !password) return null;
    const clean = String(identifier).trim().toLowerCase();
    const row = await queryOne(
      `SELECT e.*,
              d.department_name,
              d.head_employee_id AS dept_head_employee_id,
              jg.grade_name,
              jg.base_salary,
              u.user_id,
              u.email AS user_email,
              u.role AS user_role,
              u.password_hash,
              u.is_active,
              u.must_change_password,
              u.password_changed_at
       FROM employees e
       INNER JOIN users u ON u.user_id = e.user_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       LEFT JOIN job_grades jg ON jg.grade_id = e.grade_id
       WHERE u.is_active = TRUE
         AND (
           LOWER(e.employee_serial_no) = ?
           OR LOWER(COALESCE(e.login_identifier, '')) = ?
           OR LOWER(COALESCE(e.email, '')) = ?
           OR LOWER(u.email) = ?
           OR LOWER(e.full_name) = ?
         )
       LIMIT 1`,
      [clean, clean, clean, clean, clean]
    );

    if (!row || !row.password_hash || !verifyPassword(password, row.password_hash)) {
      return null;
    }

    const emp = await EmployeeModel.getById(row.employee_id);
    return EmployeeModel.toEmployeeUser(emp);
  }

  static async findPublicUserByCredentials(email, password) {
    if (!email || !password) return null;
    const clean = String(email).trim().toLowerCase();
    const row = await queryOne(
      `SELECT user_id, full_name, email, phone, password_hash, role, created_at
       FROM users
       WHERE LOWER(email) = ? AND role = 'JOB_SEEKER' AND is_active = TRUE
       LIMIT 1`,
      [clean]
    );
    if (!row || !verifyPassword(password, row.password_hash)) {
      return null;
    }
    return {
      id: `USR-${row.user_id}`,
      userId: row.user_id,
      name: row.full_name,
      email: row.email,
      phone: row.phone || '',
      role: row.role,
      createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
    };
  }

  static async getPublicUserById(idOrUserId) {
    const clean = String(idOrUserId || '').trim();
    const numericPart = clean.startsWith('USR-') ? clean.slice(4) : clean;
    const numId = /^\d+$/.test(numericPart) ? Number(numericPart) : -1;
    const row = await queryOne(
      `SELECT user_id, full_name, email, phone, role, created_at
       FROM users
       WHERE user_id = ? AND role = 'JOB_SEEKER' AND is_active = TRUE
       LIMIT 1`,
      [numId]
    );
    if (!row) return null;
    return {
      id: `USR-${row.user_id}`,
      userId: row.user_id,
      name: row.full_name,
      email: row.email,
      phone: row.phone || '',
      role: row.role,
      createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
    };
  }

  static async deletePublicUserByEmail(email) {
    await query("DELETE FROM users WHERE LOWER(email) = LOWER(?) AND role = 'JOB_SEEKER'", [email]);
  }

  static async registerPublicUser({ name, email, phone = '', password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const existing = await queryOne('SELECT user_id FROM users WHERE LOWER(email) = ?', [cleanEmail]);
    if (existing) {
      throw Object.assign(
        new Error('An account with this email already exists. Please sign in.'),
        { statusCode: 409 }
      );
    }

    const res = await query(
      `INSERT INTO users (full_name, email, phone, password_hash, role, is_active, must_change_password)
       VALUES (?, ?, ?, ?, 'JOB_SEEKER', TRUE, FALSE)`,
      [String(name).trim(), cleanEmail, String(phone || '').trim(), hashPassword(password)]
    );
    return this.getPublicUserById(res.insertId);
  }

  static async verifyEmployeeCurrentPassword(employeeIdOrSerial, currentPassword) {
    const row = await queryOne(
      `SELECT u.password_hash
       FROM employees e
       INNER JOIN users u ON u.user_id = e.user_id
       WHERE LOWER(e.employee_serial_no) = LOWER(?) OR e.employee_id = ?
       LIMIT 1`,
      [String(employeeIdOrSerial), /^\d+$/.test(String(employeeIdOrSerial)) ? Number(employeeIdOrSerial) : -1]
    );
    if (!row || !row.password_hash || !currentPassword) return false;
    return verifyPassword(currentPassword, row.password_hash);
  }

  static async updateEmployeePassword(employeeIdOrSerial, newPassword) {
    const empRow = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
    if (!empRow || !empRow.user_id) return null;

    await query(
      `UPDATE users
       SET password_hash = ?, must_change_password = FALSE, password_changed_at = NOW()
       WHERE user_id = ?`,
      [hashPassword(newPassword), empRow.user_id]
    );

    const updatedEmp = await EmployeeModel.getById(empRow.employee_id);
    return EmployeeModel.toEmployeeUser(updatedEmp);
  }

  static async adminResetEmployeePassword(employeeIdOrSerial, temporaryPassword) {
    const empRow = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
    if (!empRow || !empRow.user_id) return null;

    const rawPass = temporaryPassword || `Hrms-${crypto.randomInt(100000, 999999)}a1`;
    await query(
      `UPDATE users
       SET password_hash = ?, must_change_password = TRUE, password_changed_at = NOW()
       WHERE user_id = ?`,
      [hashPassword(rawPass), empRow.user_id]
    );

    const updatedEmp = await EmployeeModel.getById(empRow.employee_id);
    return {
      employee: EmployeeModel.toEmployeeUser(updatedEmp),
      temporaryPassword: rawPass,
    };
  }

  static async resolveAccountForReset(identifier, portal) {
    const clean = String(identifier || '').trim().toLowerCase();
    if (!clean) return null;

    if (!portal || portal === 'admin') {
      const adm = await queryOne(
        `SELECT user_id, full_name, email, role FROM users
         WHERE role = 'HR_MANAGER' AND is_active = TRUE
           AND (LOWER(email) = ? OR (? = 'admin' AND LOWER(email) = 'admin@hadiya.gov.et'))
         LIMIT 1`,
        [clean, clean]
      );
      if (adm) {
        return { portal: 'admin', userId: adm.user_id, email: adm.email, fullName: adm.full_name };
      }
      if (portal === 'admin') return null;
    }

    if (!portal || portal === 'employee') {
      const emp = await queryOne(
        `SELECT u.user_id, u.full_name, u.email, e.employee_serial_no
         FROM employees e
         INNER JOIN users u ON u.user_id = e.user_id
         WHERE u.is_active = TRUE
           AND (LOWER(e.employee_serial_no) = ? OR LOWER(COALESCE(e.login_identifier, '')) = ? OR LOWER(u.email) = ? OR LOWER(COALESCE(e.email, '')) = ?)
         LIMIT 1`,
        [clean, clean, clean, clean]
      );
      if (emp) {
        return { portal: 'employee', userId: emp.user_id, email: emp.email, fullName: emp.full_name };
      }
      if (portal === 'employee') return null;
    }

    if (!portal || portal === 'client') {
      const pub = await queryOne(
        `SELECT user_id, full_name, email FROM users
         WHERE role = 'JOB_SEEKER' AND is_active = TRUE AND LOWER(email) = ?
         LIMIT 1`,
        [clean]
      );
      if (pub) {
        return { portal: 'client', userId: pub.user_id, email: pub.email, fullName: pub.full_name };
      }
    }

    return null;
  }

  static async createPasswordReset({ identifier, portal }) {
    const account = await this.resolveAccountForReset(identifier, portal);
    if (!account) return null;

    const rawToken = crypto.randomBytes(32).toString('hex');
    const otpCode = String(crypto.randomInt(100000, 999999));
    const expiresAtDate = new Date(Date.now() + 15 * 60 * 1000);

    await withTransaction(async (conn) => {
      await query('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0', [account.userId], conn);
      await query(
        `INSERT INTO password_resets (user_id, email, token, otp_code, expires_at, used, attempts)
         VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE), 0, 0)`,
        [account.userId, account.email.toLowerCase(), sha256(rawToken), sha256(otpCode)],
        conn
      );
    });

    return {
      email: account.email,
      portal: account.portal,
      fullName: account.fullName,
      token: rawToken,
      otpCode,
      expiresAt: expiresAtDate.toISOString(),
    };
  }

  static async resetPasswordWithTokenOrOtp({ identifier, otpCode, token, newPassword, portal }) {
    const account = await this.resolveAccountForReset(identifier, portal);
    if (!account) {
      throw Object.assign(new Error('Account not found for the provided email or username.'), { statusCode: 404 });
    }

    const cleanOtp = String(otpCode || '').trim();
    const cleanToken = String(token || '').trim();
    const hashedOtp = cleanOtp ? sha256(cleanOtp) : '';
    const hashedToken = cleanToken ? sha256(cleanToken) : '';

    return withTransaction(async (conn) => {
      const latestReset = await queryOne(
        `SELECT * FROM password_resets
         WHERE user_id = ? AND used = 0 AND expires_at > NOW()
         ORDER BY id DESC LIMIT 1`,
        [account.userId],
        conn
      );

      if (!latestReset) {
        throw Object.assign(new Error('Invalid or expired password reset code.'), { statusCode: 400 });
      }

      if (Number(latestReset.attempts || 0) >= 5) {
        await query('UPDATE password_resets SET used = 1 WHERE id = ?', [latestReset.id], conn);
        throw Object.assign(
          new Error('Too many failed verification attempts. Please request a new reset code.'),
          { statusCode: 429 }
        );
      }

      const otpMatches = hashedOtp && latestReset.otp_code === hashedOtp;
      const tokenMatches = hashedToken && latestReset.token === hashedToken;

      if (!otpMatches && !tokenMatches) {
        await query('UPDATE password_resets SET attempts = attempts + 1 WHERE id = ?', [latestReset.id], conn);
        throw Object.assign(new Error('Invalid or expired password reset code.'), { statusCode: 400 });
      }

      await query('UPDATE password_resets SET used = 1 WHERE id = ?', [latestReset.id], conn);
      await query(
        `UPDATE users
         SET password_hash = ?, must_change_password = FALSE, password_changed_at = NOW()
         WHERE user_id = ?`,
        [hashPassword(newPassword), account.userId],
        conn
      );

      return {
        email: account.email,
        portal: account.portal,
        fullName: account.fullName,
      };
    });
  }
}
