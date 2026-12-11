import { dataStore } from '../../database/dataStore.js';
import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';

export const getRewards = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeeRewards(employeeId);
  return res.json(data);
};
