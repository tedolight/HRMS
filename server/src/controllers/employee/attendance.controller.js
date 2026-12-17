import { dataStore } from '../../models/dataStore.js';
import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';

export const getAttendanceStatus = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeeAttendance(employeeId);
  return res.json(data);
};

export const recordAttendance = async (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const { action } = req.params;
  const ip = req.ip || '127.0.0.1';
  const data = await dataStore.change(() => dataStore.recordEmployeeAttendanceAction(employeeId, action, ip));
  return res.json(data);
};

export const getAttendanceHistory = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const limit = Number(req.query.limit) || 30;
  const data = dataStore.getEmployeeAttendanceHistory(employeeId, limit);
  return res.json(data);
};
