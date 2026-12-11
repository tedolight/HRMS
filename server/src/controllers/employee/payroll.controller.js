import { dataStore } from '../../database/dataStore.js';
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
  res.setHeader('Content-Type', 'text/html');
  return res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Payslip - ${data.record.month}</title>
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
          <div class="title">Hadiya Zone Science & Technology Department</div>
          <div class="subtitle">Official Payroll Remuneration Advice · Ethiopian Public Service</div>
        </div>
        <div class="grid">
          <div><strong>Employee:</strong> ${data.record.employee.fullName}</div>
          <div><strong>ID / Serial:</strong> ${data.record.employee.serialNumber}</div>
          <div><strong>Department:</strong> ${data.record.employee.department}</div>
          <div><strong>Period:</strong> ${data.record.month}</div>
        </div>
        <table>
          <thead>
            <tr><th>Description</th><th>Type</th><th>Amount (ETB)</th></tr>
          </thead>
          <tbody>
            <tr><td>Basic Salary</td><td>Gross Earnings</td><td>${data.record.gross.toLocaleString()}</td></tr>
            <tr><td>Income Tax (15%)</td><td>Statutory Deduction</td><td>-${data.record.incomeTax.toLocaleString()}</td></tr>
            <tr><td>Pension (7%)</td><td>Statutory Deduction</td><td>-${data.record.pension.toLocaleString()}</td></tr>
            <tr class="total"><td>Net Disbursement</td><td>Take-Home Pay</td><td>${data.record.net.toLocaleString()} ETB</td></tr>
          </tbody>
        </table>
      </body>
    </html>
  `);
};
