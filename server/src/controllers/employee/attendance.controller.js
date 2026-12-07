import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';
import { AttendanceModel } from '../../models/attendance/attendance.model.js';
import { sendError } from '../../utils/apiResponse.js';

export const getAttendanceStatus = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const data = await AttendanceModel.getEmployeeAttendance(employeeId);
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load attendance status.', err.statusCode || 500);
  }
};

export const recordAttendance = async (req, res) => {
  try {
    const { action } = req.params;
    if (action !== 'check-in' && action !== 'check-out') {
      return sendError(res, 'Invalid attendance action. Use check-in or check-out.', 400);
    }
    const employeeId = resolveEmployeeIdFromRequest(req);
    const ip = req.ip || '127.0.0.1';
    const data = await AttendanceModel.recordEmployeeAttendanceAction(employeeId, action, ip);
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to record attendance.', err.statusCode || 500);
  }
};

export const getAttendanceHistory = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const limit = Number(req.query.limit) || 30;
    const data = await AttendanceModel.getEmployeeAttendanceHistory(employeeId, limit);
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load attendance history.', err.statusCode || 500);
  }
};
