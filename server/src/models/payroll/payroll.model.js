import { query, queryOne, withTransaction } from '../../config/db.js';
import { EmployeeModel } from '../employee/employee.model.js';
import { NotificationModel } from '../notification/notification.model.js';
import { DeductionModel, calculateEthiopianIncomeTax } from './deduction.model.js';

function groupRowsIntoRuns(rows) {
  const byMonth = new Map();
  for (const r of rows) {
    const month = r.payroll_month;
    if (!byMonth.has(month)) {
      byMonth.set(month, {
        id: r.run_ref || `PR-${month}`,
        month,
        status: r.status === 'GENERATED' ? 'DRAFT' : r.status,
        dbStatus: r.status,
        generatedAt: r.created_at ? new Date(r.created_at).toISOString() : `${month}-01T08:00:00.000Z`,
        forwardedAt: r.forwarded_at ? new Date(r.forwarded_at).toISOString() : null,
        preparedBy: r.prepared_by || 'Admin',
        totalGross: 0,
        totalNet: 0,
        rows: [],
      });
    }
    const run = byMonth.get(month);
    const gross = Number(r.gross_salary || 0);
    const incomeTax = Number(r.income_tax || 0);
    const pension = Number(r.pension_deduction || 0);
    const employerPension = Number(r.employer_pension || 0);
    const otherDeductions =
      Number(r.party_contribution || 0) +
      Number(r.hadiya_dev_contribution || 0) +
      Number(r.voluntary_contribution || 0);
    const net = Number(r.net_salary ?? gross - incomeTax - pension - otherDeductions);

    run.totalGross += gross;
    run.totalNet += net;
    run.rows.push({
      employeeId: r.employee_serial_no,
      employeeName: r.employee_name,
      department: r.department_name || '',
      gross,
      incomeTax,
      pension,
      employerPension,
      otherDeductions,
      net,
    });
  }
  return Array.from(byMonth.values());
}

export class PayrollModel {
  static async getRuns() {
    const rows = await query(
      `SELECT pr.*, e.employee_serial_no, e.full_name AS employee_name, d.department_name
       FROM payroll_records pr
       INNER JOIN employees e ON e.employee_id = pr.employee_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       ORDER BY pr.payroll_month DESC, e.employee_id ASC`
    );
    return groupRowsIntoRuns(rows);
  }

  static async getRunById(runIdOrMonth) {
    const clean = String(runIdOrMonth || '').trim();
    const month = clean.startsWith('PR-') ? clean.slice(3) : clean;
    const rows = await query(
      `SELECT pr.*, e.employee_serial_no, e.full_name AS employee_name, d.department_name
       FROM payroll_records pr
       INNER JOIN employees e ON e.employee_id = pr.employee_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       WHERE pr.run_ref = ? OR pr.payroll_month = ?
       ORDER BY e.employee_id ASC`,
      [clean, month]
    );
    if (!rows.length) return null;
    return groupRowsIntoRuns(rows)[0] || null;
  }

  static async generateRun(month, preparedBy = 'Admin') {
    const cleanMonth = String(month || '').trim().slice(0, 7);
    const runRef = `PR-${cleanMonth}`;
    const policy = await DeductionModel.getPolicy();
    const employees = await EmployeeModel.getAll({ status: 'Active' });

    await withTransaction(async (conn) => {
      // Replace existing unforwarded draft run for the month
      await query(
        "DELETE FROM payroll_records WHERE payroll_month = ? AND status = 'GENERATED'",
        [cleanMonth],
        conn
      );

      for (const emp of employees) {
        const gross = Number(emp.basicSalary || 11200);
        const incomeTax = calculateEthiopianIncomeTax(gross, policy);
        const pension =
          policy.pensionStatus === 'active'
            ? Math.round((gross * Number(policy.pensionRate || 7)) / 100)
            : 0;
        const employerPension =
          policy.pensionStatus === 'active'
            ? Math.round((gross * Number(policy.employerPensionRate || 11)) / 100)
            : 0;

        await query(
          `INSERT INTO payroll_records
            (run_ref, employee_id, payroll_month, gross_salary, income_tax, pension_deduction, employer_pension, party_contribution, hadiya_dev_contribution, voluntary_contribution, status, prepared_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 'GENERATED', ?)
           ON DUPLICATE KEY UPDATE
             gross_salary = IF(status = 'GENERATED', VALUES(gross_salary), gross_salary),
             income_tax = IF(status = 'GENERATED', VALUES(income_tax), income_tax),
             pension_deduction = IF(status = 'GENERATED', VALUES(pension_deduction), pension_deduction),
             employer_pension = IF(status = 'GENERATED', VALUES(employer_pension), employer_pension)`,
          [runRef, emp.dbId, cleanMonth, gross, incomeTax, pension, employerPension, preparedBy],
          conn
        );
      }

      await NotificationModel.add(
        {
          title: `Monthly Payroll Generated (${cleanMonth})`,
          message: `Payroll for ${cleanMonth} has been generated for ${employees.length} employees.`,
          type: 'PAYROLL_GENERATED',
          category: 'PAYROLL',
          audience: 'ALL',
          link: '/payroll',
        },
        conn
      );
    });

    return this.getRunById(runRef);
  }

  static async forwardRun(runIdOrMonth) {
    const existing = await this.getRunById(runIdOrMonth);
    if (!existing) return null;

    await query(
      `UPDATE payroll_records
       SET status = 'FORWARDED_TO_FINANCE', forwarded_at = NOW()
       WHERE payroll_month = ?`,
      [existing.month]
    );

    await NotificationModel.add({
      title: `Payroll Forwarded to Finance (${existing.month})`,
      message: `Payroll run ${existing.month} has been forwarded to Finance for disbursement.`,
      type: 'PAYROLL_GENERATED',
      category: 'PAYROLL',
      audience: 'ALL',
      link: '/payroll',
    });

    return this.getRunById(existing.id);
  }

  static async getEmployeePayroll(employeeIdOrSerial) {
    const emp = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
    if (!emp) {
      throw Object.assign(new Error('Employee account not found.'), { statusCode: 404 });
    }

    const rows = await query(
      `SELECT pr.*, e.employee_serial_no, e.full_name AS employee_name, d.department_name
       FROM payroll_records pr
       INNER JOIN employees e ON e.employee_id = pr.employee_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       WHERE pr.employee_id = ?
       ORDER BY pr.payroll_month DESC`,
      [emp.employee_id]
    );

    const records = rows.map((r) => {
      const gross = Number(r.gross_salary || 0);
      const incomeTax = Number(r.income_tax || 0);
      const pension = Number(r.pension_deduction || 0);
      const employerPension = Number(r.employer_pension || 0);
      const otherDeductions =
        Number(r.party_contribution || 0) +
        Number(r.hadiya_dev_contribution || 0) +
        Number(r.voluntary_contribution || 0);
      const net = Number(r.net_salary ?? gross - incomeTax - pension - otherDeductions);

      return {
        id: `PAY-${r.run_ref || `PR-${r.payroll_month}`}-${emp.employee_serial_no}`,
        payrollId: r.payroll_id,
        month: r.payroll_month,
        status: r.status || 'GENERATED',
        employee: {
          id: emp.employee_serial_no,
          serialNumber: emp.employee_serial_no,
          fullName: emp.full_name,
          department: emp.department_name || '',
        },
        gross,
        incomeTax,
        pension,
        employerPension,
        otherDeductions,
        net,
        incomeTaxLabel: 'Progressive Employment Income Tax',
        pensionLabel: 'Public Servants Social Security Agency (7%)',
        deductionItems: [],
        generatedAt: r.created_at
          ? new Date(r.created_at).toISOString()
          : `${r.payroll_month}-01T08:00:00.000Z`,
        forwardedAt: r.forwarded_at ? new Date(r.forwarded_at).toISOString() : null,
        canDownload: true,
      };
    });

    return {
      employeeId: emp.employee_serial_no,
      records,
    };
  }

  static async getEmployeePayslip(employeeIdOrSerial, runIdOrMonth) {
    const payroll = await this.getEmployeePayroll(employeeIdOrSerial);
    const clean = String(runIdOrMonth || '').trim();
    const record =
      payroll.records.find(
        (r) => r.id === clean || r.month === clean || `PR-${r.month}` === clean
      ) || payroll.records[0];
    if (!record) return null;
    return {
      employeeId: payroll.employeeId,
      record,
    };
  }
}
