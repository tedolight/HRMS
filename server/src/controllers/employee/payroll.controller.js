import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';
import { PayrollModel } from '../../models/payroll/payroll.model.js';
import { sendError } from '../../utils/apiResponse.js';
import { escapeHtml } from '../../utils/sanitize.js';

export const getPayroll = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const data = await PayrollModel.getEmployeePayroll(employeeId);
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load payroll records.', err.statusCode || 500);
  }
};

export const getPayslip = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const data = await PayrollModel.getEmployeePayslip(employeeId, req.params.runId);
    if (!data) {
      return sendError(res, 'Payslip not found.', 404);
    }
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load payslip.', err.statusCode || 500);
  }
};

export const downloadPayslipPdf = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const data = await PayrollModel.getEmployeePayslip(employeeId, req.params.runId);
    if (!data) {
      return sendError(res, 'Payslip not found.', 404);
    }

    const r = data.record;
    const safeMonth = escapeHtml(r.month);
    const safeName = escapeHtml(r.employee.fullName);
    const safeSerial = escapeHtml(r.employee.serialNumber);
    const safeDept = escapeHtml(r.employee.department);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Payslip - ${safeMonth}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; color: #1e293b; }
          .header { border-bottom: 2px solid #087f6d; padding-bottom: 16px; margin-bottom: 24px; }
          .title { font-size: 20px; font-weight: bold; color: #087f6d; }
          .subtitle { font-size: 13px; color: #64748b; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
          th { background: #f8fafc; font-weight: 600; }
          .total { font-weight: bold; font-size: 15px; color: #087f6d; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">Hadiya Zone Science &amp; Technology Department</div>
          <div class="subtitle">Official Payroll Remuneration Advice &middot; Ethiopian Public Service</div>
        </div>
        <div class="grid">
          <div><strong>Employee:</strong> ${safeName}</div>
          <div><strong>ID / Serial:</strong> ${safeSerial}</div>
          <div><strong>Department:</strong> ${safeDept}</div>
          <div><strong>Period:</strong> ${safeMonth}</div>
        </div>
        <table>
          <thead>
            <tr><th>Description</th><th>Type</th><th>Amount (ETB)</th></tr>
          </thead>
          <tbody>
            <tr><td>Basic Salary</td><td>Gross Earnings</td><td>${Number(r.gross).toLocaleString()}</td></tr>
            <tr><td>Income Tax</td><td>Statutory Deduction</td><td>-${Number(r.incomeTax).toLocaleString()}</td></tr>
            <tr><td>Pension (7%)</td><td>Statutory Deduction</td><td>-${Number(r.pension).toLocaleString()}</td></tr>
            <tr class="total"><td>Net Disbursement</td><td>Take-Home Pay</td><td>${Number(r.net).toLocaleString()} ETB</td></tr>
          </tbody>
        </table>
      </body>
    </html>
  `);
  } catch (err) {
    return sendError(res, err.message || 'Unable to generate payslip.', err.statusCode || 500);
  }
};
