import { dataStore } from '../../database/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getPayrollRuns = (req, res) => {
  const runs = dataStore.getPayrollRuns();
  return sendSuccess(res, runs, 'Payroll runs retrieved.');
};

export const getPayrollRunById = (req, res) => {
  const run = dataStore.getPayrollRunById(req.params.id);
  if (!run) {
    return sendError(res, `Payroll run "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, run, 'Payroll run details retrieved.');
};

export const generatePayrollRun = (req, res) => {
  const { month, preparedBy } = req.body;
  if (!month) {
    return sendError(res, 'Month (YYYY-MM) is required.', 400);
  }

  const run = dataStore.generatePayrollRun(month, preparedBy || 'Admin');
  return sendSuccess(res, run, `Payroll run generated for ${month}.`, 201);
};

export const forwardPayrollRun = (req, res) => {
  const forwarded = dataStore.forwardPayrollRun(req.params.id);
  if (!forwarded) {
    return sendError(res, `Payroll run "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, forwarded, 'Payroll run forwarded to finance.');
};

export const getPayrollPolicy = (req, res) => {
  const policy = dataStore.getPayrollPolicy();
  return sendSuccess(res, policy, 'Payroll tax and pension policy retrieved.');
};

export const updatePayrollPolicy = (req, res) => {
  const policy = dataStore.updatePayrollPolicy(req.body);
  return sendSuccess(res, policy, 'Payroll policy updated.');
};

