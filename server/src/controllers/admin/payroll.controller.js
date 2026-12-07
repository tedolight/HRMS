import { PayrollModel } from '../../models/payroll/payroll.model.js';
import { DeductionModel } from '../../models/payroll/deduction.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getPayrollRuns = async (_req, res) => {
  try {
    const runs = await PayrollModel.getRuns();
    return sendSuccess(res, runs, 'Payroll runs retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch payroll runs.', 500);
  }
};

export const getPayrollRunById = async (req, res) => {
  try {
    const run = await PayrollModel.getRunById(req.params.id);
    if (!run) {
      return sendError(res, `Payroll run "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, run, 'Payroll run details retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch payroll run.', 500);
  }
};

export const generatePayrollRun = async (req, res) => {
  try {
    const { month, preparedBy } = req.body || {};
    if (!month) {
      return sendError(res, 'Month (YYYY-MM) is required.', 400);
    }
    const run = await PayrollModel.generateRun(month, preparedBy || req.user?.name || 'Admin');
    return sendSuccess(res, run, `Payroll run generated for ${month}.`, 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to generate payroll run.', err.statusCode || 400);
  }
};

export const forwardPayrollRun = async (req, res) => {
  try {
    const forwarded = await PayrollModel.forwardRun(req.params.id);
    if (!forwarded) {
      return sendError(res, `Payroll run "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, forwarded, 'Payroll run forwarded to finance.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to forward payroll run.', 500);
  }
};

export const getPayrollPolicy = async (_req, res) => {
  try {
    const policy = await DeductionModel.getPolicy();
    return sendSuccess(res, policy, 'Payroll tax and pension policy retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to load payroll policy.', 500);
  }
};

export const updatePayrollPolicy = async (req, res) => {
  try {
    const policy = await DeductionModel.updatePolicy(req.body);
    return sendSuccess(res, policy, 'Payroll policy updated.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to update payroll policy.', 400);
  }
};
