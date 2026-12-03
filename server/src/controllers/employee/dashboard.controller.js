import { dataStore } from '../../database/dataStore.js';
import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';

export const getDashboard = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeeDashboard(employeeId);
  return res.json(data);
};
