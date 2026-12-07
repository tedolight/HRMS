import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';
import { LeaveModel } from '../../models/leave/leave.model.js';
import { sendError } from '../../utils/apiResponse.js';

export const getLeave = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const data = await LeaveModel.getEmployeeLeave(employeeId);
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load leave records.', err.statusCode || 500);
  }
};

export const submitLeave = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const clientRequestId = req.headers['idempotency-key'] || req.body?.clientRequestId || null;
    const data = await LeaveModel.submitEmployeeLeaveRequest(employeeId, {
      ...req.body,
      clientRequestId,
    });
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to submit leave request.', err.statusCode || 500);
  }
};
