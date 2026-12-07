import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';
import { ReportModel } from '../../models/report/report.model.js';
import { sendError } from '../../utils/apiResponse.js';

export const getReports = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const data = await ReportModel.getEmployeeReports(employeeId);
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load reports.', err.statusCode || 500);
  }
};

export const submitReport = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const clientRequestId = req.headers['idempotency-key'] || req.body?.clientRequestId || null;
    const data = await ReportModel.submitEmployeeReport(employeeId, {
      ...req.body,
      clientRequestId,
    });
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to submit report.', err.statusCode || 500);
  }
};
