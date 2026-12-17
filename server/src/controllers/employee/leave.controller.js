import { dataStore } from '../../models/dataStore.js';
import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';

export const getLeave = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeeLeave(employeeId);
  return res.json(data);
};

export const submitLeave = async (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = await dataStore.change(() => dataStore.submitEmployeeLeaveRequest(employeeId, {
    ...req.body,
    clientRequestId: req.get('Idempotency-Key') ?? req.body?.clientRequestId,
  }));
  return res.json(data);
};
