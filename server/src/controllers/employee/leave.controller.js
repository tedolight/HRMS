import { dataStore } from '../../database/dataStore.js';
import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';

export const getLeave = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeeLeave(employeeId);
  return res.json(data);
};

export const submitLeave = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.submitEmployeeLeaveRequest(employeeId, req.body);
  return res.json(data);
};
