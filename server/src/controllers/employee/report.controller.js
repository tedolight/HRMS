import { dataStore } from '../../models/dataStore.js';
import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';

export const getReports = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeeReports(employeeId);
  return res.json(data);
};

export const submitReport = async (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = await dataStore.change(() => dataStore.submitEmployeeReport(employeeId, {
    ...req.body,
    clientRequestId: req.get('Idempotency-Key') ?? req.body?.clientRequestId,
  }));
  return res.json(data);
};
