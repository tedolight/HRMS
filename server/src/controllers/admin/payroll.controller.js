import { randomUUID } from 'node:crypto';
import { dataStore } from '../../models/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';
import { submissionError } from '../../utils/employeeSubmission.js';
import { createPayrollWorkbook, PAYROLL_XLSX_TYPE } from '../../utils/payrollWorkbook.js';

const validMonth = (value) => typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
const isLocked = (run) => Boolean(run && !['DRAFT', 'GENERATED'].includes(run.status));

export const getDeductions = (req, res) => {
  const { month } = req.params;
  if (!validMonth(month)) return sendError(res, 'Month (YYYY-MM) is required.', 400);
  const run = dataStore.getPayrollRuns().find((record) => record.month === month);
  return sendSuccess(res, { deductions: dataStore.getPayrollDeductions(month), locked: isLocked(run) });
};

export const changeDeduction = async (req, res) => {
  const { month, id } = req.params;
  if (!validMonth(month)) return sendError(res, 'Month (YYYY-MM) is required.', 400);
  const updated = await dataStore.change(() => {
    if (isLocked(dataStore.getPayrollRuns().find((run) => run.month === month))) {
      throw submissionError('This payroll month is already locked.', 409);
    }
    const deductions = dataStore.getPayrollDeductions(month);
    const previous = id ? deductions.find((deduction) => deduction.id === id) : null;
    if (id && !previous) throw submissionError('Deduction not found.', 404);

    let updated;
    if (req.method === 'DELETE') {
      updated = deductions.filter((deduction) => deduction.id !== id);
    } else if (req.method === 'PATCH') {
      if (typeof req.body?.active !== 'boolean') throw submissionError('Choose an active status.', 400);
      updated = deductions.map((deduction) => deduction.id === id ? { ...deduction, active: req.body.active } : deduction);
    } else {
      const { name, description = '', kind, value, appliesTo, employeeIds = [] } = req.body || {};
      if (typeof name !== 'string' || !name.trim() || name.length > 150 ||
          typeof description !== 'string' || description.length > 500 ||
          !['fixed', 'percent', 'automatic'].includes(kind) ||
          (kind === 'automatic' ? previous?.type !== 'incomeTax' :
            !Number.isFinite(value) || !Number.isSafeInteger(Math.round(value * 100)) ||
            value < 0 || (kind === 'percent' && value > 100)) ||
          !['all', 'selected'].includes(appliesTo) ||
          (appliesTo === 'selected' && (!Array.isArray(employeeIds) || !employeeIds.length ||
            employeeIds.some((employeeId) => typeof employeeId !== 'string' || !dataStore.getEmployeeById(employeeId))))) {
        throw submissionError('Enter a valid deduction name, amount or rate, and employee scope.', 400);
      }
      const deduction = {
        ...previous, id: id || randomUUID(), name: name.trim(), description: description.trim(), kind,
        value: kind === 'automatic' ? null : Math.round(value * 100) / 100,
        appliesTo, employeeIds: appliesTo === 'selected' ? [...new Set(employeeIds)] : [],
        active: previous?.active ?? true,
      };
      updated = id ? deductions.map((item) => item.id === id ? deduction : item) : [...deductions, deduction];
    }
    dataStore.savePayrollDeductions(month, updated);
    return updated;
  });
  return sendSuccess(res, { deductions: updated, locked: false }, 'Deductions saved.', id ? 200 : 201);
};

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

export const exportPayrollRun = (req, res) => {
  const run = dataStore.getPayrollRunById(req.params.id);
  if (!run) return sendError(res, 'Payroll run not found.', 404);
  if (run.deductionsChanged) return sendError(res, 'Regenerate payroll to apply the latest deductions before exporting.', 409);
  const filename = validMonth(run.month) ? `Payroll_${run.month}.xlsx` : 'Payroll.xlsx';
  res.attachment(filename);
  res.set('Cache-Control', 'no-store');
  return res.type(PAYROLL_XLSX_TYPE).send(createPayrollWorkbook(run));
};

export const generatePayrollRun = async (req, res) => {
  const { month, preparedBy } = req.body || {};
  if (!validMonth(month)) {
    return sendError(res, 'Month (YYYY-MM) is required.', 400);
  }

  const run = await dataStore.change(() => {
    const existing = dataStore.getPayrollRuns().find((run) => run.month === month);
    if (isLocked(existing)) {
      throw submissionError('This payroll month is already locked.', 409);
    }
    const run = dataStore.generatePayrollRun(month, req.account?.name || preparedBy || 'Admin');
    return run;
  });
  return sendSuccess(res, run, 'Payroll run generated for ' + month + '.', 201);
};

export const forwardPayrollRun = async (req, res) => {
  const { run, alreadyForwarded } = await dataStore.change(() => {
    const run = dataStore.getPayrollRunById(req.params.id);
    if (!run) {
      throw submissionError(`Payroll run "${req.params.id}" not found.`, 404);
    }
    if (run.status === 'FORWARDED_TO_FINANCE') return { run, alreadyForwarded: true };
    if (isLocked(run)) throw submissionError('Only a draft payroll can be marked as forwarded.', 409);
    if (run.deductionsChanged) {
      throw submissionError('Regenerate payroll to apply the latest deductions before forwarding.', 409);
    }
    if (req.body?.generatedAt !== undefined && req.body.generatedAt !== (run.generatedAt ?? null)) {
      throw submissionError('This payroll was regenerated. Review and send the latest workbook before marking it as forwarded.', 409);
    }
    return { run: dataStore.forwardPayrollRun(run.id), alreadyForwarded: false };
  });
  return sendSuccess(res, run, alreadyForwarded ? 'Payroll is already marked as forwarded.' : 'Payroll run marked as forwarded to Finance.');
};

export const getPayrollPolicy = (req, res) => {
  const policy = dataStore.getPayrollPolicy();
  return sendSuccess(res, policy, 'Payroll tax and pension policy retrieved.');
};

export const updatePayrollPolicy = async (req, res) => {
  const policy = await dataStore.change(() => dataStore.updatePayrollPolicy(req.body));
  return sendSuccess(res, policy, 'Payroll policy updated.');
};

