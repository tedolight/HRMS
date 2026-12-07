import { query, queryOne } from '../../config/db.js';
import { EmployeeModel } from '../employee/employee.model.js';
import { SettingsModel } from './attendanceSetting.model.js';

function toUtcIso(dtVal, dateStr) {
  if (!dtVal) return null;
  const s = String(dtVal).trim();
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return s;
  const normalized = s.includes(' ') ? s.replace(' ', 'T') + 'Z' : `${dateStr}T${s}Z`;
  const parsed = Date.parse(normalized);
  return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
}

function toMysqlDateTime(isoOrSql, fallback = null, targetDate = null) {
  if (!isoOrSql) return fallback;
  const raw = String(isoOrSql).trim();
  const timeOnlyMatch = raw.match(/^(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (timeOnlyMatch && targetDate) {
    // Convert East Africa Time (UTC+3) clock string to UTC timestamp cleanly
    const hh = timeOnlyMatch[1];
    const mm = timeOnlyMatch[2];
    const ss = timeOnlyMatch[3] || '00';
    const d = new Date(`${targetDate}T${hh}:${mm}:${ss}+03:00`);
    if (!Number.isNaN(d.getTime())) {
      return d.toISOString().slice(0, 19).replace('T', ' ');
    }
  }
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

function formatAdminStatus(dbStatus) {
  const up = String(dbStatus || 'PRESENT').toUpperCase();
  if (up === 'LATE') return 'Late';
  if (up === 'ABSENT') return 'Absent';
  if (up === 'ON_LEAVE') return 'On Leave';
  return 'Present';
}

function formatAttendanceRow(r) {
  const dateStr = r.attendance_date
    ? String(r.attendance_date).slice(0, 10)
    : r.check_in
      ? String(r.check_in).slice(0, 10)
      : '';
  const checkInIso = toUtcIso(r.check_in, dateStr);
  const checkOutIso = toUtcIso(r.check_out, dateStr);
  const isHrManager = r.user_role === 'HR_MANAGER';
  const isHead =
    !isHrManager &&
    (r.user_role === 'DEPARTMENT_HEAD' ||
      (r.dept_head_employee_id && Number(r.dept_head_employee_id) === Number(r.employee_id)));
  const employeeRole = isHrManager ? 'HR_MANAGER' : isHead ? 'DEPARTMENT_HEAD' : 'EMPLOYEE';

  return {
    id: r.log_code || `ATT-${dateStr}-${r.employee_serial_no}`,
    dbId: r.log_id,
    employeeId: r.employee_serial_no,
    employeeName: r.employee_name,
    name: r.employee_name,
    department: r.department_name || '',
    employeeRole,
    isHead,
    date: dateStr,
    checkIn: checkInIso,
    checkOut: checkOutIso,
    checkInIp: r.ip_address || null,
    checkOutIp: r.check_out_ip || null,
    checkInVerification: r.check_in_verification || (checkInIso ? 'VERIFIED' : null),
    checkOutVerification: r.check_out_verification || (checkOutIso ? 'VERIFIED' : null),
    lateMinutes: Number(r.late_minutes || 0),
    status: String(r.status || 'PRESENT').toUpperCase(),
    displayStatus: formatAdminStatus(r.status),
  };
}

function calculateLateMinutes(checkInIso, startTimeStr = '08:30', graceMins = 15) {
  const dt = new Date(checkInIso);
  if (Number.isNaN(dt.getTime())) return 0;
  // Convert UTC timestamp to Africa/Addis_Ababa (UTC+3) clock minutes
  const addisHour = (dt.getUTCHours() + 3) % 24;
  const addisMin = dt.getUTCMinutes();
  const actualTotalMins = addisHour * 60 + addisMin;

  const [sh, sm] = String(startTimeStr || '08:30')
    .split(':')
    .map((n) => parseInt(n, 10) || 0);
  const expectedMins = sh * 60 + sm + (Number(graceMins) || 0);
  return actualTotalMins > expectedMins ? actualTotalMins - (sh * 60 + sm) : 0;
}

export class AttendanceModel {
  static async getLogs(filters = {}) {
    const conditions = [];
    const params = [];

    if (filters.date) {
      conditions.push('al.attendance_date = ?');
      params.push(String(filters.date).slice(0, 10));
    }
    if (filters.employeeId) {
      const clean = String(filters.employeeId).trim();
      const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
      conditions.push('(LOWER(e.employee_serial_no) = LOWER(?) OR e.employee_id = ?)');
      params.push(clean, numId);
    }
    if (filters.department && filters.department !== 'All') {
      conditions.push('LOWER(d.department_name) = LOWER(?)');
      params.push(String(filters.department).trim());
    }
    if (filters.role === 'DEPARTMENT_HEAD') {
      conditions.push("(u.role = 'DEPARTMENT_HEAD' OR d.head_employee_id = e.employee_id)");
    } else if (filters.role === 'EMPLOYEE') {
      conditions.push("(COALESCE(u.role, 'EMPLOYEE') = 'EMPLOYEE' AND (d.head_employee_id IS NULL OR d.head_employee_id <> e.employee_id))");
    }

    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const limit = Math.min(Math.max(Number(filters.limit) || 200, 1), 500);
    const rows = await query(
      `SELECT al.*,
              e.employee_serial_no,
              e.full_name AS employee_name,
              d.department_name,
              d.head_employee_id AS dept_head_employee_id,
              u.role AS user_role
       FROM attendance_logs al
       INNER JOIN employees e ON e.employee_id = al.employee_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       LEFT JOIN users u ON u.user_id = e.user_id
       ${whereSql}
       ORDER BY al.attendance_date DESC, al.log_id DESC
       LIMIT ?`,
      [...params, limit]
    );
    return rows.map(formatAttendanceRow);
  }

  static async getOverview(date, role = null) {
    const targetDate = date || new Date().toISOString().slice(0, 10);
    const records = await this.getLogs({ date: targetDate, role });
    const countQuery =
      role === 'DEPARTMENT_HEAD'
        ? `SELECT COUNT(*) AS c FROM employees e
           LEFT JOIN users u ON u.user_id = e.user_id
           LEFT JOIN departments d ON d.department_id = e.department_id
           WHERE u.role = 'DEPARTMENT_HEAD' OR d.head_employee_id = e.employee_id`
        : 'SELECT COUNT(*) AS c FROM employees';
    const countRow = await queryOne(countQuery);
    const totalEmployees = Number(countRow?.c || 0);

    const present = records.filter((r) => r.status === 'PRESENT').length;
    const late = records.filter((r) => r.status === 'LATE').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;
    const onLeave = records.filter((r) => r.status === 'ON_LEAVE').length;

    return {
      date: targetDate,
      totalEmployees,
      present,
      late,
      absent,
      onLeave,
      attendanceRate: totalEmployees > 0 ? Math.round(((present + late) / totalEmployees) * 100) : 0,
      records,
    };
  }

  static async getLateArrivals(date) {
    const records = await this.getLogs({ date });
    return records.filter((r) => r.status === 'LATE' || r.lateMinutes > 0);
  }

  static async recordAdminAttendance(logData = {}) {
    const emp = await EmployeeModel.resolveRawByIdentifier(logData.employeeId);
    if (!emp) {
      throw Object.assign(new Error(`Employee "${logData.employeeId}" not found.`), { statusCode: 404 });
    }
    const targetDate = String(logData.date || new Date().toISOString().slice(0, 10)).slice(0, 10);
    const upStatus = String(logData.status || 'PRESENT').toUpperCase().replace(/\s+/g, '_');
    const dbStatus = ['PRESENT', 'ABSENT', 'LATE', 'ON_LEAVE'].includes(upStatus) ? upStatus : 'PRESENT';

    const defaultCheckIn =
      dbStatus === 'ABSENT' || dbStatus === 'ON_LEAVE'
        ? null
        : `${targetDate} 05:30:00`; // 08:30 EAT (UTC+3)
    const checkInSql = logData.checkIn
      ? toMysqlDateTime(logData.checkIn, defaultCheckIn, targetDate)
      : defaultCheckIn;
    const checkOutSql = logData.checkOut
      ? toMysqlDateTime(logData.checkOut, null, targetDate)
      : null;

    let computedLateMinutes = logData.lateMinutes !== undefined ? Number(logData.lateMinutes) : null;
    if (computedLateMinutes === null) {
      if (dbStatus === 'ABSENT' || dbStatus === 'ON_LEAVE') {
        computedLateMinutes = 0;
      } else if (checkInSql) {
        const settings = await SettingsModel.getAttendanceSettings();
        const checkInIso = toUtcIso(checkInSql, targetDate);
        computedLateMinutes = checkInIso
          ? calculateLateMinutes(checkInIso, settings.startTime, settings.gracePeriod)
          : 0;
      } else {
        computedLateMinutes = dbStatus === 'LATE' ? 15 : 0;
      }
    }

    const logCode = `ATT-${targetDate}-${emp.employee_serial_no}`;
    const checkInVerif = checkInSql ? logData.checkInVerification || 'VERIFIED' : 'UNAVAILABLE';
    const checkOutVerif = checkOutSql ? logData.checkOutVerification || 'VERIFIED' : null;

    await query(
      `INSERT INTO attendance_logs
        (log_code, employee_id, attendance_date, check_in, check_out, status, ip_address, check_out_ip, check_in_verification, check_out_verification, late_minutes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         check_in = CASE WHEN VALUES(status) IN ('ABSENT', 'ON_LEAVE') THEN NULL ELSE COALESCE(VALUES(check_in), check_in) END,
         check_out = CASE WHEN VALUES(status) IN ('ABSENT', 'ON_LEAVE') THEN NULL ELSE COALESCE(VALUES(check_out), check_out) END,
         status = VALUES(status),
         ip_address = COALESCE(VALUES(ip_address), ip_address),
         check_out_ip = COALESCE(VALUES(check_out_ip), check_out_ip),
         check_in_verification = VALUES(check_in_verification),
         check_out_verification = COALESCE(VALUES(check_out_verification), check_out_verification),
         late_minutes = VALUES(late_minutes)`,
      [
        logCode,
        emp.employee_id,
        targetDate,
        checkInSql,
        checkOutSql,
        dbStatus,
        checkInSql ? logData.checkInIp || '127.0.0.1' : null,
        checkOutSql ? logData.checkOutIp || logData.checkInIp || '127.0.0.1' : null,
        checkInVerif,
        checkOutVerif,
        computedLateMinutes,
      ]
    );

    const rows = await this.getLogs({ date: targetDate, employeeId: emp.employee_serial_no, limit: 1 });
    return rows[0];
  }

  static async getEmployeeAttendance(employeeIdOrSerial) {
    const emp = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
    if (!emp) {
      throw Object.assign(new Error('Employee account not found.'), { statusCode: 404 });
    }

    const today = new Date().toISOString().slice(0, 10);
    const nowIso = new Date().toISOString();
    const settings = await SettingsModel.getAttendanceSettings();
    const schedule = {
      startTime: settings.startTime || '08:30',
      endTime: settings.endTime || '17:30',
      gracePeriod: String(settings.gracePeriod ?? '15'),
    };

    const existingRow = await queryOne(
      `SELECT al.*, e.employee_serial_no, e.full_name AS employee_name, d.department_name
       FROM attendance_logs al
       INNER JOIN employees e ON e.employee_id = al.employee_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       WHERE al.employee_id = ? AND al.attendance_date = ?
       LIMIT 1`,
      [emp.employee_id, today]
    );

    let record = null;
    let canCheckIn = true;
    let canCheckOut = false;

    if (existingRow) {
      const formatted = formatAttendanceRow(existingRow);
      record = {
        id: formatted.id,
        date: today,
        checkIn: formatted.checkIn,
        checkOut: formatted.checkOut,
        checkInIp: formatted.checkInIp || '127.0.0.1',
        checkOutIp: formatted.checkOutIp,
        checkInVerification: formatted.checkInVerification,
        checkOutVerification: formatted.checkOutVerification,
        status: formatted.status,
      };
      if (record.checkIn && !record.checkOut) {
        canCheckIn = false;
        canCheckOut = true;
      } else if (record.checkIn && record.checkOut) {
        canCheckIn = false;
        canCheckOut = false;
      }
    }

    return {
      date: today,
      serverTime: nowIso,
      timeZone: 'Africa/Addis_Ababa',
      schedule,
      ipAddress: record?.checkInIp || '127.0.0.1',
      ipAuthorized: true,
      configured: true,
      record,
      checkoutAt: `${today}T${schedule.endTime}:00.000Z`,
      code: null,
      message: record?.checkOut
        ? 'Workday completed. Check-out recorded.'
        : record?.checkIn
          ? 'Checked in. Active duty on portal.'
          : 'Awaiting shift check-in.',
      canCheckIn,
      canCheckOut,
    };
  }

  static async recordEmployeeAttendanceAction(employeeIdOrSerial, action = 'check-in', ip = '127.0.0.1') {
    const emp = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
    if (!emp) {
      throw Object.assign(new Error('Employee account not found.'), { statusCode: 404 });
    }
    const today = new Date().toISOString().slice(0, 10);
    const nowIso = new Date().toISOString();
    const nowSql = toMysqlDateTime(nowIso);
    const settings = await SettingsModel.getAttendanceSettings();
    const logCode = `ATT-${today}-${emp.employee_serial_no}`;

    const existing = await queryOne(
      'SELECT * FROM attendance_logs WHERE employee_id = ? AND attendance_date = ? LIMIT 1',
      [emp.employee_id, today]
    );

    if (action === 'check-in') {
      if (!existing) {
        const lateMins = calculateLateMinutes(nowIso, settings.startTime, settings.gracePeriod);
        const status = lateMins > 0 ? 'LATE' : 'PRESENT';
        await query(
          `INSERT INTO attendance_logs
            (log_code, employee_id, attendance_date, check_in, status, ip_address, check_in_verification, late_minutes)
           VALUES (?, ?, ?, ?, ?, ?, 'VERIFIED', ?)`,
          [logCode, emp.employee_id, today, nowSql, status, ip, lateMins]
        );
      } else if (!existing.check_in) {
        await query(
          `UPDATE attendance_logs
           SET check_in = ?, ip_address = ?, check_in_verification = 'VERIFIED', status = 'PRESENT'
           WHERE log_id = ?`,
          [nowSql, ip, existing.log_id]
        );
      }
    } else if (action === 'check-out') {
      if (!existing) {
        await query(
          `INSERT INTO attendance_logs
            (log_code, employee_id, attendance_date, check_in, check_out, status, ip_address, check_out_ip, check_in_verification, check_out_verification)
           VALUES (?, ?, ?, ?, ?, 'PRESENT', ?, ?, 'VERIFIED', 'VERIFIED')`,
          [logCode, emp.employee_id, today, nowSql, nowSql, ip, ip]
        );
      } else {
        await query(
          `UPDATE attendance_logs
           SET check_out = ?, check_out_ip = ?, check_out_verification = 'VERIFIED'
           WHERE log_id = ?`,
          [nowSql, ip, existing.log_id]
        );
      }
    }

    return this.getEmployeeAttendance(emp.employee_serial_no);
  }

  static async getEmployeeAttendanceHistory(employeeIdOrSerial, limit = 30) {
    const emp = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
    if (!emp) {
      throw Object.assign(new Error('Employee account not found.'), { statusCode: 404 });
    }

    const safeLimit = Math.min(Math.max(Number(limit) || 30, 1), 200);
    const logs = await this.getLogs({ employeeId: emp.employee_serial_no, limit: safeLimit });

    return {
      employeeId: emp.employee_serial_no,
      timeZone: 'Africa/Addis_Ababa',
      records: logs.map((r) => ({
        id: r.id,
        date: r.date,
        checkIn: r.checkIn,
        checkOut: r.checkOut,
        checkInIp: r.checkInIp,
        checkOutIp: r.checkOutIp,
        checkInVerification: r.checkInVerification,
        checkOutVerification: r.checkOutVerification,
        status: r.status,
      })),
    };
  }

  static async deleteByEmployeeAndDate(employeeIdOrSerial, date) {
    const emp = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
    if (!emp) return false;
    await query('DELETE FROM attendance_logs WHERE employee_id = ? AND attendance_date = ?', [
      emp.employee_id,
      date,
    ]);
    return true;
  }
}
