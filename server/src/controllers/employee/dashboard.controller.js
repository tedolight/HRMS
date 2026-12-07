import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';
import { EmployeeSelfService } from '../../services/employee/dashboard.service.js';
import { sendError } from '../../utils/apiResponse.js';

export const getDashboard = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const data = await EmployeeSelfService.getDashboard(employeeId);
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load dashboard.', err.statusCode || 500);
  }
};
