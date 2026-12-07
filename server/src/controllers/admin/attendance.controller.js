import { AttendanceModel } from '../../models/attendance/attendance.model.js';
import { SettingsModel } from '../../models/attendance/attendanceSetting.model.js';
import { EmployeeModel } from '../../models/employee/employee.model.js';
import { queryOne } from '../../config/db.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getAttendanceOverview = async (req, res) => {
  try {
    const { date, role } = req.query;
    const overview = await AttendanceModel.getOverview(date, role);
    return sendSuccess(res, overview, 'Attendance overview retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch attendance overview.', 500);
  }
};

export const getAttendanceLogs = async (req, res) => {
  try {
    const { date, employeeId, department, role } = req.query;
    const logs = await AttendanceModel.getLogs({ date, employeeId, department, role });
    return sendSuccess(res, { count: logs.length, logs }, 'Attendance logs retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch attendance logs.', 500);
  }
};

export const getLateArrivals = async (req, res) => {
  try {
    const { date, role } = req.query;
    const allLate = await AttendanceModel.getLateArrivals(date);
    const late = role ? allLate.filter((r) => r.employeeRole === role) : allLate;
    return sendSuccess(res, late, 'Late arrivals retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch late arrivals.', 500);
  }
};

export const checkIn = async (req, res) => {
  try {
    const { employeeId, status = 'Present', checkIn: checkInTime, checkOut, date, checkInIp, lateMinutes } = req.body || {};
    if (!employeeId) {
      return sendError(res, 'employeeId is required.', 400);
    }
    const targetEmp = await EmployeeModel.resolveRawByIdentifier(employeeId);
    if (!targetEmp) {
      return sendError(res, `Employee "${employeeId}" not found.`, 404);
    }
    const isTargetHead =
      targetEmp.user_role === 'DEPARTMENT_HEAD' ||
      (targetEmp.dept_head_employee_id && Number(targetEmp.dept_head_employee_id) === Number(targetEmp.employee_id));
    let deptHasHead = Boolean(targetEmp.dept_head_employee_id);
    if (!deptHasHead && targetEmp.department_id) {
      const headRow = await queryOne(
        `SELECT 1 FROM employees eh
         INNER JOIN users uh ON uh.user_id = eh.user_id
         WHERE eh.department_id = ? AND uh.role = 'DEPARTMENT_HEAD' LIMIT 1`,
        [targetEmp.department_id]
      );
      deptHasHead = Boolean(headRow);
    }
    if (!isTargetHead && targetEmp.user_role === 'EMPLOYEE' && deptHasHead) {
      return sendError(
        res,
        "Department employee daily attendance is controlled by their Department Head. HR Admin manages Department Heads' attendance.",
        403
      );
    }
    const log = await AttendanceModel.recordAdminAttendance({
      employeeId,
      date: date || new Date().toISOString().slice(0, 10),
      status,
      checkIn: checkInTime || null,
      checkOut: checkOut || null,
      checkInIp: checkInIp || req.ip || '127.0.0.1',
      checkInVerification: 'VERIFIED',
      lateMinutes,
    });
    return sendSuccess(res, log, 'Attendance recorded successfully.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to record attendance.', err.statusCode || 400);
  }
};

export const getAttendanceSettings = async (_req, res) => {
  try {
    const settings = await SettingsModel.getAttendanceSettings();
    return sendSuccess(res, settings, 'Attendance settings retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch attendance settings.', 500);
  }
};

export const updateAttendanceSettings = async (req, res) => {
  try {
    const settings = await SettingsModel.updateAttendanceSettings(req.body);
    return sendSuccess(res, settings, 'Attendance settings updated.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to update attendance settings.', 400);
  }
};
