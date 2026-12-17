import { dataStore } from '../../models/dataStore.js';
import { createPayslipPdf } from '../../utils/payslipPdf.js';
import { sendError } from '../../utils/apiResponse.js';
import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';

export const getPayroll = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeePayroll(employeeId);
  return res.json(data);
};

export const getPayslip = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeePayslip(employeeId, req.params.runId);
  if (!data) {
    return sendError(res, 'Payslip not found.', 404);
  }
  return res.json(data);
};

export const downloadPayslipPdf = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeePayslip(employeeId, req.params.runId);
  if (!data) {
    return sendError(res, 'Payslip not found.', 404);
  }
  res.set('Cache-Control', 'no-store');
  res.attachment(`payslip-${data.record.month}.pdf`);
  return res.send(createPayslipPdf(data.record));
};
