import { dataStore } from '../../models/dataStore.js';
import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';

export const getRewards = async (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = await dataStore.withSnapshot(() => dataStore.getEmployeeRewards(employeeId), { refreshGrowth: true });
  return res.json(data);
};
