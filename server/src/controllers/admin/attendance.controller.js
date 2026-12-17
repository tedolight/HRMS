import { dataStore } from '../../models/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getAttendanceOverview = (req, res) => {
  const { date } = req.query;
  const overview = dataStore.getAttendanceOverview(date);
  return sendSuccess(res, overview, 'Attendance overview retrieved.');
};

export const getAttendanceLogs = (req, res) => {
  const { date, employeeId, department } = req.query;
  const logs = dataStore.getAttendanceLogs({ date, employeeId, department });
  return sendSuccess(res, { count: logs.length, logs }, 'Attendance logs retrieved.');
};

export const getLateArrivals = (req, res) => {
  const { date } = req.query;
  const late = dataStore.getLateArrivals(date);
  return sendSuccess(res, late, 'Late arrivals retrieved.');
};

export const checkIn = async (req, res) => {
  const { employeeId, status = 'Present', checkIn, checkOut, checkInIp } = req.body;
  if (!employeeId) {
    return sendError(res, 'employeeId is required.', 400);
  }
  const employee = dataStore.getEmployeeById(employeeId);
  const date = new Date().toISOString().split('T')[0];

  const log = await dataStore.change(() => dataStore.recordAttendance({
    employeeId,
    employeeName: employee ? employee.name : 'Staff Member',
    department: employee ? employee.department : 'General IT',
    date,
    status,
    checkIn: checkIn || new Date().toISOString(),
    checkOut: checkOut || null,
    checkInIp: checkInIp || req.ip || '127.0.0.1',
    checkInVerification: 'Verified',
  }));

  return sendSuccess(res, log, 'Attendance recorded successfully.', 201);
};

export const getAttendanceSettings = (req, res) => {
  const settings = dataStore.getAttendanceSettings();
  return sendSuccess(res, settings, 'Attendance settings retrieved.');
};

export const updateAttendanceSettings = async (req, res) => {
  const settings = await dataStore.change(() => dataStore.updateAttendanceSettings(req.body));
  return sendSuccess(res, settings, 'Attendance settings updated.');
};

