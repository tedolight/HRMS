import crypto from 'crypto';
import { query, queryOne } from '../../config/db.js';
import { EmployeeModel } from '../employee/employee.model.js';
import { NotificationModel } from '../notification/notification.model.js';

function mapReportType(rawCategory, hasEmployee) {
  if (hasEmployee) return 'EMPLOYEE_SUBMISSION';
  const up = String(rawCategory || '').trim().toUpperCase();
  if (up.includes('PAYROLL')) return 'PAYROLL_SUMMARY';
  if (up.includes('ATTEND')) return 'ATTENDANCE_SUMMARY';
  if (up.includes('LEAVE')) return 'LEAVE_REPORT';
  if (up.includes('RECRUIT')) return 'RECRUITMENT_SUMMARY';
  if (up.includes('DISCIPLIN')) return 'DISCIPLINARY_REPORT';
  return 'EMPLOYEE_SUBMISSION';
}

function formatReportRow(r) {
  const iso = r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString();
  return {
    id: r.report_code || `REP-${r.report_id}`,
    dbId: r.report_id,
    employeeId: r.employee_serial_no || undefined,
    submittedBy: r.submitted_by || r.employee_name || 'Admin',
    title: r.title,
    content: r.report_parameters || '',
    summary: r.report_parameters || '',
    attachmentUrl: r.file_data && r.file_data !== 'N/A' ? r.file_data : '',
    category: r.category || 'General',
    date: iso.slice(0, 10),
    generatedAt: iso.slice(0, 10),
    createdAt: iso,
    format: r.format || 'PDF / XLSX',
    clientRequestId: r.client_request_id || null,
  };
}

export class ReportModel {
  static async getAll() {
    const rows = await query(
      `SELECT sr.*, e.employee_serial_no, e.full_name AS employee_name
       FROM system_reports sr
       LEFT JOIN employees e ON e.employee_id = sr.employee_id
       ORDER BY sr.created_at DESC, sr.report_id DESC`
    );
    return rows.map(formatReportRow);
  }

  static async add(reportData = {}) {
    let empDbId = null;
    let submittedBy = reportData.submittedBy || 'Admin';

    if (reportData.employeeId) {
      const emp = await EmployeeModel.resolveRawByIdentifier(reportData.employeeId);
      if (emp) {
        empDbId = emp.employee_id;
        submittedBy = reportData.submittedBy || emp.full_name;
      }
    }

    if (empDbId && reportData.clientRequestId) {
      const existing = await queryOne(
        `SELECT sr.*, e.employee_serial_no, e.full_name AS employee_name
         FROM system_reports sr
         LEFT JOIN employees e ON e.employee_id = sr.employee_id
         WHERE sr.employee_id = ? AND sr.client_request_id = ? LIMIT 1`,
        [empDbId, reportData.clientRequestId]
      );
      if (existing) return formatReportRow(existing);
    }

    const code = reportData.id || `REP-${crypto.randomInt(100, 999)}${String(Date.now()).slice(-2)}`;
    const content = reportData.content || reportData.summary || '';
    const res = await query(
      `INSERT INTO system_reports
        (report_code, title, report_type, category, employee_id, submitted_by, report_parameters, file_data, format, client_request_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code,
        reportData.title,
        mapReportType(reportData.category, Boolean(empDbId)),
        reportData.category || 'General',
        empDbId,
        submittedBy,
        content,
        reportData.attachmentUrl || 'N/A',
        reportData.format || 'PDF / XLSX',
        reportData.clientRequestId || null,
      ]
    );

    await NotificationModel.add({
      title: 'New Work Report Submitted',
      message: `${reportData.title} was submitted to HR management.`,
      type: 'system',
      category: 'REPORT',
      audience: 'ADMIN',
      link: '/reports',
    });

    const created = await queryOne(
      `SELECT sr.*, e.employee_serial_no, e.full_name AS employee_name
       FROM system_reports sr
       LEFT JOIN employees e ON e.employee_id = sr.employee_id
       WHERE sr.report_id = ?`,
      [res.insertId]
    );
    return formatReportRow(created);
  }

  static async getEmployeeReports(employeeIdOrSerial) {
    const emp = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
    if (!emp) {
      throw Object.assign(new Error('Employee account not found.'), { statusCode: 404 });
    }
    const rows = await query(
      `SELECT sr.*, e.employee_serial_no, e.full_name AS employee_name
       FROM system_reports sr
       LEFT JOIN employees e ON e.employee_id = sr.employee_id
       WHERE sr.employee_id = ?
       ORDER BY sr.created_at DESC, sr.report_id DESC`,
      [emp.employee_id]
    );
    const records = rows.map((r) => {
      const f = formatReportRow(r);
      return {
        id: f.id,
        employeeId: emp.employee_serial_no,
        submittedByUserId: emp.employee_serial_no,
        submittedBy: f.submittedBy,
        submittedRole: emp.user_role || 'EMPLOYEE',
        category: 'EMPLOYEE_SUBMISSION',
        date: f.date,
        createdAt: f.createdAt,
        title: f.title,
        content: f.content,
        attachmentUrl: f.attachmentUrl,
        clientRequestId: f.clientRequestId,
      };
    });

    return {
      employeeId: emp.employee_serial_no,
      userId: emp.employee_serial_no,
      canSubmit: true,
      message: '',
      records,
    };
  }

  static async submitEmployeeReport(employeeIdOrSerial, reportData = {}) {
    const emp = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
    if (!emp) {
      throw Object.assign(new Error('Employee account not found.'), { statusCode: 404 });
    }
    const created = await this.add({
      employeeId: emp.employee_serial_no,
      submittedBy: emp.full_name,
      title: reportData.title,
      content: reportData.content,
      attachmentUrl: reportData.attachmentUrl || '',
      clientRequestId: reportData.clientRequestId || null,
    });
    const list = await this.getEmployeeReports(emp.employee_serial_no);
    return {
      ...list,
      submittedReportId: created.id,
    };
  }
}
