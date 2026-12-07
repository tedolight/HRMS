import crypto from 'crypto';
import { query, queryOne, withTransaction } from '../../config/db.js';
import { EmployeeModel } from '../employee/employee.model.js';
import { SettingsModel } from '../attendance/attendanceSetting.model.js';
import { NotificationModel } from '../notification/notification.model.js';
import { LeaveBalanceModel } from './leaveBalance.model.js';

function getCurrentEthiopianPeriod(todayStr) {
  const dayMs = 86400000;
  const instant = new Date(`${todayStr}T00:00:00Z`);
  const ethiopicCalendar = new Intl.DateTimeFormat('en-u-ca-ethiopic-nu-latn', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
  const parts = ethiopicCalendar.formatToParts(instant);
  const number = (name) => Number(parts.find((part) => part.type === name).value);
  const year = number('year');
  const start = instant.getTime() - ((number('month') - 1) * 30 + number('day') - 1) * dayMs;
  const next = start + (year % 4 === 3 ? 366 : 365) * dayMs;
  return {
    year,
    start: new Date(start).toISOString().slice(0, 10),
    end: new Date(next - dayMs).toISOString().slice(0, 10),
    nextStart: new Date(next).toISOString().slice(0, 10),
  };
}

function calcCalendarDays(startStr, endStr) {
  const dayMs = 86400000;
  const ms = Date.parse(`${endStr}T00:00:00Z`) - Date.parse(`${startStr}T00:00:00Z`);
  if (Number.isNaN(ms) || ms < 0) return 1;
  return Math.round(ms / dayMs) + 1;
}

function formatLeaveRow(row) {
  const isHrManager = row.user_role === 'HR_MANAGER';
  const isHead =
    !isHrManager &&
    (row.user_role === 'DEPARTMENT_HEAD' ||
      (row.dept_head_employee_id && Number(row.dept_head_employee_id) === Number(row.employee_id)));
  const employeeRole = isHrManager ? 'HR_MANAGER' : isHead ? 'DEPARTMENT_HEAD' : 'EMPLOYEE';
  const portalRole = isHrManager ? 'HR Manager' : isHead ? 'Head of Department' : 'Employee';

  return {
    id: row.leave_code || `LV-${row.leave_id}`,
    dbId: row.leave_id,
    employeeId: row.employee_serial_no,
    employeeName: row.employee_name,
    department: row.department_name || '',
    employeeRole,
    portalRole,
    isDepartmentHead: isHead,
    hasDepartmentHead: Boolean(row.dept_head_employee_id || Number(row.dept_has_head_user) > 0),
    startDate: String(row.start_date).slice(0, 10),
    endDate: String(row.end_date).slice(0, 10),
    daysRequested: Number(row.days_requested || 1),
    dayCounting: row.day_counting || 'calendar',
    reason: row.reason || 'Annual leave',
    status: String(row.status || 'PENDING').toUpperCase(),
    requestedAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
    decisionDate: row.decided_at ? new Date(row.decided_at).toISOString().slice(0, 10) : undefined,
    decidedAt: row.decided_at ? new Date(row.decided_at).toISOString() : null,
    decisionReason: row.decision_note || '',
    decisionNote: row.decision_note || '',
    clientRequestId: row.client_request_id || null,
  };
}

const LEAVE_SELECT_SQL = `
  SELECT lr.*,
         e.employee_serial_no,
         e.full_name AS employee_name,
         e.department_id,
         d.department_name,
         d.head_employee_id AS dept_head_employee_id,
         EXISTS (
           SELECT 1
           FROM employees eh
           INNER JOIN users uh ON uh.user_id = eh.user_id
           WHERE eh.department_id = e.department_id
             AND uh.role = 'DEPARTMENT_HEAD'
         ) AS dept_has_head_user,
         u.role AS user_role
  FROM leave_requests lr
  INNER JOIN employees e ON e.employee_id = lr.employee_id
  LEFT JOIN departments d ON d.department_id = e.department_id
  LEFT JOIN users u ON u.user_id = e.user_id
`;

export class LeaveModel {
  static async getAll(statusOrFilter = null) {
    const filters =
      typeof statusOrFilter === 'object' && statusOrFilter !== null
        ? statusOrFilter
        : { status: statusOrFilter };
    const conditions = [];
    const params = [];
    if (filters.status && filters.status !== 'ALL') {
      conditions.push('UPPER(lr.status) = UPPER(?)');
      params.push(filters.status);
    }
    if (filters.role === 'DEPARTMENT_HEAD') {
      conditions.push("(u.role = 'DEPARTMENT_HEAD' OR d.head_employee_id = e.employee_id)");
    } else if (filters.role === 'EMPLOYEE') {
      conditions.push("(COALESCE(u.role, 'EMPLOYEE') = 'EMPLOYEE' AND (d.head_employee_id IS NULL OR d.head_employee_id <> e.employee_id))");
    }
    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(
      `${LEAVE_SELECT_SQL}
       ${whereSql}
       ORDER BY lr.created_at DESC, lr.leave_id DESC`,
      params
    );
    return rows.map(formatLeaveRow);
  }

  static async create(reqData = {}) {
    const emp = await EmployeeModel.resolveRawByIdentifier(reqData.employeeId);
    if (!emp) {
      throw Object.assign(new Error(`Employee "${reqData.employeeId}" not found.`), { statusCode: 404 });
    }

    const startDate = String(reqData.startDate).slice(0, 10);
    const endDate = String(reqData.endDate).slice(0, 10);
    if (endDate < startDate) {
      throw Object.assign(new Error('End date must not be earlier than start date.'), { statusCode: 400 });
    }
    const days = Number(reqData.daysRequested) || calcCalendarDays(startDate, endDate);
    const leaveCode = reqData.id || `LV-${crypto.randomInt(100, 999)}${String(Date.now()).slice(-2)}`;

    const created = await withTransaction(async (conn) => {
      if (reqData.clientRequestId) {
        const dup = await queryOne(
          `SELECT lr.*, e.employee_serial_no, e.full_name AS employee_name, d.department_name
           FROM leave_requests lr
           INNER JOIN employees e ON e.employee_id = lr.employee_id
           LEFT JOIN departments d ON d.department_id = e.department_id
           WHERE lr.employee_id = ? AND lr.client_request_id = ? LIMIT 1`,
          [emp.employee_id, reqData.clientRequestId],
          conn
        );
        if (dup) return formatLeaveRow(dup);
      }

      const res = await query(
        `INSERT INTO leave_requests
          (leave_code, employee_id, start_date, end_date, days_requested, day_counting, reason, status, client_request_id)
         VALUES (?, ?, ?, ?, ?, 'calendar', ?, 'PENDING', ?)`,
        [
          leaveCode,
          emp.employee_id,
          startDate,
          endDate,
          days,
          reqData.reason || 'Annual leave',
          reqData.clientRequestId || null,
        ],
        conn
      );

      const isEmpHead =
        emp.user_role === 'DEPARTMENT_HEAD' ||
        (emp.dept_head_employee_id && Number(emp.dept_head_employee_id) === Number(emp.employee_id));
      const routeToHead = !isEmpHead && Boolean(emp.dept_head_employee_id);

      await NotificationModel.add(
        {
          title: isEmpHead
            ? 'Department Head Leave Request'
            : 'New Leave Request Awaiting Approval',
          message: `${emp.full_name} (${emp.employee_serial_no}) requested ${days} days leave.`,
          type: 'leave',
          category: 'LEAVE',
          audience: routeToHead ? 'DEPARTMENT_HEAD' : 'ADMIN',
          department: routeToHead ? emp.department_name : null,
          entityType: 'leave_request',
          entityId: res.insertId,
          link: routeToHead ? '/head/team-leave' : '/leave/requests',
        },
        conn
      );

      const inserted = await queryOne(
        `${LEAVE_SELECT_SQL}
         WHERE lr.leave_id = ?`,
        [res.insertId],
        conn
      );
      return formatLeaveRow(inserted);
    });

    return created;
  }

  static async updateStatus(idOrCode, status, decisionReason = '') {
    const cleanStatus = String(status || '').toUpperCase();
    return withTransaction(async (conn) => {
      const clean = String(idOrCode || '').trim();
      const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
      const existing = await queryOne(
        `${LEAVE_SELECT_SQL}
         WHERE lr.leave_code = ? OR lr.leave_id = ? LIMIT 1`,
        [clean, numId],
        conn
      );
      if (!existing) return null;

      const prevStatus = String(existing.status).toUpperCase();
      if (prevStatus !== 'APPROVED' && cleanStatus === 'APPROVED') {
        await LeaveBalanceModel.adjustUsedDays(existing.employee_id, existing.days_requested, conn);
      } else if (prevStatus === 'APPROVED' && cleanStatus !== 'APPROVED') {
        await LeaveBalanceModel.adjustUsedDays(existing.employee_id, -existing.days_requested, conn);
      }

      await query(
        `UPDATE leave_requests
         SET status = ?, decided_at = NOW(), decision_note = ?
         WHERE leave_id = ?`,
        [cleanStatus, decisionReason || '', existing.leave_id],
        conn
      );

      await NotificationModel.add(
        {
          title: `Leave Request ${cleanStatus === 'APPROVED' ? 'Approved' : 'Updated'}`,
          message: `${existing.employee_name} leave request ${existing.leave_code || existing.leave_id} (${existing.days_requested} days) was ${cleanStatus.toLowerCase()}.`,
          type: cleanStatus === 'APPROVED' ? 'LEAVE_APPROVED' : 'LEAVE_REJECTED',
          category: 'LEAVE',
          audience: 'EMPLOYEE',
          targetEmployeeId: existing.employee_serial_no,
          entityType: 'leave_request',
          entityId: existing.leave_id,
          link: '/leave',
        },
        conn
      );

      const updated = await queryOne(
        `${LEAVE_SELECT_SQL}
         WHERE lr.leave_id = ?`,
        [existing.leave_id],
        conn
      );
      return formatLeaveRow(updated);
    });
  }

  static async resolveLeaveRow(idOrCode) {
    const clean = String(idOrCode || '').trim();
    const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
    const row = await queryOne(
      `${LEAVE_SELECT_SQL}
       WHERE lr.leave_code = ? OR lr.leave_id = ? LIMIT 1`,
      [clean, numId]
    );
    return formatLeaveRow(row ? row : null);
  }

  static async resolveDepartmentForHead(headEmployeeIdOrSerial) {
    const head = await EmployeeModel.resolveRawByIdentifier(headEmployeeIdOrSerial);
    if (!head) {
      throw Object.assign(new Error('Department head account not found.'), { statusCode: 404 });
    }
    const dept =
      (await queryOne(
        'SELECT department_id, department_name, head_employee_id FROM departments WHERE head_employee_id = ? LIMIT 1',
        [head.employee_id]
      )) ||
      (head.department_id
        ? await queryOne(
            'SELECT department_id, department_name, head_employee_id FROM departments WHERE department_id = ? LIMIT 1',
            [head.department_id]
          )
        : null);
    if (!dept) {
      throw Object.assign(new Error('Assigned department not found for this Department Head.'), {
        statusCode: 404,
      });
    }
    return { head, dept };
  }

  static async getDepartmentLeave(headEmployeeIdOrSerial, { status = null } = {}) {
    const { head, dept } = await this.resolveDepartmentForHead(headEmployeeIdOrSerial);
    const conditions = [
      'e.department_id = ?',
      'e.employee_id <> ?',
      "COALESCE(u.role, 'EMPLOYEE') = 'EMPLOYEE'",
    ];
    const params = [dept.department_id, head.employee_id];
    if (status && status !== 'ALL') {
      conditions.push('UPPER(lr.status) = UPPER(?)');
      params.push(status);
    }
    const rows = await query(
      `${LEAVE_SELECT_SQL}
       WHERE ${conditions.join(' AND ')}
       ORDER BY lr.created_at DESC, lr.leave_id DESC`,
      params
    );
    const settings = await SettingsModel.getLeaveSettings();
    const maxCap = Math.min(90, Number(settings.maxBalance || 90));
    const requests = await Promise.all(
      rows.map(async (row) => {
        const formatted = formatLeaveRow(row);
        const balRow = await LeaveBalanceModel.getForEmployee(row.employee_id);
        const accrued = Number(balRow?.total_accrued_days || maxCap);
        const used = Number(balRow?.used_days || 0);
        return {
          ...formatted,
          balance: {
            accrued,
            used,
            remaining: Math.max(0, accrued - used),
          },
        };
      })
    );
    return {
      department: { id: String(dept.department_id), name: dept.department_name },
      maxBalance: maxCap,
      requests,
    };
  }

  static async updateDepartmentLeaveStatus(headEmployeeIdOrSerial, idOrCode, status, decisionReason = '') {
    const { head, dept } = await this.resolveDepartmentForHead(headEmployeeIdOrSerial);
    const clean = String(idOrCode || '').trim();
    const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
    const target = await queryOne(
      `${LEAVE_SELECT_SQL}
       WHERE lr.leave_code = ? OR lr.leave_id = ? LIMIT 1`,
      [clean, numId]
    );
    if (!target) return null;

    if (Number(target.department_id) !== Number(dept.department_id)) {
      throw Object.assign(
        new Error('You can only approve or reject leave requests from employees in your own department.'),
        { statusCode: 403 }
      );
    }
    if (
      Number(target.employee_id) === Number(head.employee_id) ||
      target.user_role === 'DEPARTMENT_HEAD' ||
      target.user_role === 'HR_MANAGER'
    ) {
      throw Object.assign(
        new Error('Department Head leave requests must be approved by HR Management (Admin).'),
        { statusCode: 403 }
      );
    }
    return this.updateStatus(idOrCode, status, decisionReason);
  }

  static async getEmployeeLeave(employeeIdOrSerial) {
    const emp = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
    if (!emp) {
      throw Object.assign(new Error('Employee account not found.'), { statusCode: 404 });
    }

    const today = new Date().toISOString().slice(0, 10);
    const period = getCurrentEthiopianPeriod(today);
    const settings = await SettingsModel.getLeaveSettings();

    const rows = await query(
      `SELECT lr.*, e.employee_serial_no, e.full_name AS employee_name, d.department_name
       FROM leave_requests lr
       INNER JOIN employees e ON e.employee_id = lr.employee_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       WHERE lr.employee_id = ?
       ORDER BY lr.created_at DESC, lr.leave_id DESC`,
      [emp.employee_id]
    );
    const requests = rows.map(formatLeaveRow);

    const usedInPeriod = requests
      .filter((r) => r.status === 'APPROVED' && r.startDate >= period.start && r.startDate <= period.end)
      .reduce((sum, r) => sum + r.daysRequested, 0);

    const balRow = await LeaveBalanceModel.getForEmployee(emp.employee_id);
    const maxCap = Math.min(90, Number(settings.maxBalance || 90));
    const accrued = Math.max(Number(balRow?.total_accrued_days || maxCap), usedInPeriod);
    const used = Math.max(usedInPeriod, Number(balRow?.used_days || 0));

    return {
      employeeId: emp.employee_serial_no,
      today,
      timeZone: 'Africa/Addis_Ababa',
      period,
      settings: {
        defaultEntitlement: String(settings.defaultEntitlement || '90'),
        maxBalance: String(maxCap),
        noticeDays: String(settings.noticeDays || '0'),
        dayCounting: settings.dayCounting || 'calendar',
        requireRejectionReason: Boolean(settings.requireRejectionReason),
      },
      balance: {
        employeeId: emp.employee_serial_no,
        yearStart: period.start,
        accrued,
        used,
        remaining: Math.max(0, accrued - used),
      },
      requests,
      canRequest: true,
      message: null,
    };
  }

  static async submitEmployeeLeaveRequest(employeeIdOrSerial, leaveData = {}) {
    const created = await this.create({
      employeeId: employeeIdOrSerial,
      startDate: leaveData.startDate,
      endDate: leaveData.endDate,
      daysRequested: leaveData.daysRequested,
      reason: leaveData.reason,
      clientRequestId: leaveData.clientRequestId,
    });
    const state = await this.getEmployeeLeave(employeeIdOrSerial);
    return {
      ...state,
      submittedRequestId: created.id,
    };
  }
}
