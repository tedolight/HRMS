import { dataStore } from '../../database/dataStore.js';
import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';

export const getCareer = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeeCareer(employeeId);
  return res.json(data);
};
