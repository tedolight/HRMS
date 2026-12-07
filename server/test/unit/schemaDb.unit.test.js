import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ensureSchemaReady } from '../../src/database/schemaBootstrapper.js';
import { queryOne, closePool } from '../../src/config/db.js';
import { EmployeeModel } from '../../src/models/employee/employee.model.js';
import { DepartmentModel } from '../../src/models/department/department.model.js';
import { JobPostingModel } from '../../src/models/recruitment/jobPosting.model.js';
import { NewsModel } from '../../src/models/public/news.model.js';
import { DocumentModel } from '../../src/models/public/document.model.js';
import { AttendanceModel } from '../../src/models/attendance/attendance.model.js';
import { LeaveModel } from '../../src/models/leave/leave.model.js';
import { PayrollModel } from '../../src/models/payroll/payroll.model.js';
import { SettingsModel } from '../../src/models/attendance/attendanceSetting.model.js';
import { UserModel } from '../../src/models/auth/user.model.js';

describe('MySQL Relational Schema Unit Tests', () => {
  before(async () => {
    await ensureSchemaReady();
  });

  after(async () => {
    await closePool();
  });

  it('should not contain legacy hrms_store_collections table', async () => {
    const legacy = await queryOne(
      `SELECT 1 AS found FROM INFORMATION_SCHEMA.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hrms_store_collections' LIMIT 1`
    );
    assert.strictEqual(legacy, null, 'Legacy hrms_store_collections must be dropped');
  });

  it('should read core relational collections directly from MySQL', async () => {
    const [employees, departments, vacancies, news, documents] = await Promise.all([
      EmployeeModel.getAll(),
      DepartmentModel.getAll(),
      JobPostingModel.getAll({ status: 'ALL' }),
      NewsModel.getAll(),
      DocumentModel.getAll(),
    ]);
    assert.ok(Array.isArray(employees) && employees.length > 0);
    assert.ok(Array.isArray(departments) && departments.length > 0);
    assert.ok(Array.isArray(vacancies) && vacancies.length > 0);
    assert.ok(Array.isArray(news));
    assert.ok(Array.isArray(documents));
  });

  it('should find employee Tedwodros Kifle (T2323) by serial or login', async () => {
    const emp = await EmployeeModel.getById('T2323');
    assert.ok(emp, 'Employee T2323 should exist');
    assert.strictEqual(emp.name, 'Tedwodros Kifle');

    const user = await UserModel.findEmployeeByCredentials('tiblet', 'HRMS-demo-2026');
    assert.ok(user, 'User should be found by login');
    assert.strictEqual(user.id, 'T2323');
    assert.strictEqual(user.fullName, 'Tedwodros Kifle');
  });

  it('should retrieve attendance state from attendance_logs + system_settings', async () => {
    const att = await AttendanceModel.getEmployeeAttendance('T2323');
    assert.ok(att);
    assert.strictEqual(att.timeZone, 'Africa/Addis_Ababa');
    assert.strictEqual(att.configured, true);
    assert.strictEqual(att.ipAuthorized, true);
    assert.ok(att.schedule.startTime);
    assert.ok(att.schedule.endTime);
  });

  it('should compute Ethiopian leave period and balance from MySQL', async () => {
    const leave = await LeaveModel.getEmployeeLeave('T2323');
    assert.ok(leave.period.year > 0);
    assert.match(leave.period.start, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(leave.period.end, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(leave.balance);
    assert.strictEqual(leave.balance.remaining, leave.balance.accrued - leave.balance.used);
  });

  it('should reconcile payroll earnings and deductions from payroll_records generated columns', async () => {
    const payroll = await PayrollModel.getEmployeePayroll('T2323');
    assert.ok(Array.isArray(payroll.records));
    if (payroll.records.length > 0) {
      const first = payroll.records[0];
      const totalDeductions = first.incomeTax + first.pension + first.otherDeductions;
      assert.strictEqual(first.gross, totalDeductions + first.net);
    }
  });

  it('should read and update administrative settings in system_settings', async () => {
    const settings = await SettingsModel.getGeneralSettings();
    assert.ok(settings.organizationName);
    const updated = await SettingsModel.updateGeneralSettings({ shortName: 'Hadiya S&T Dept' });
    assert.strictEqual(updated.shortName, 'Hadiya S&T Dept');
  });
});
