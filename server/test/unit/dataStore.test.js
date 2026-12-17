import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { dataStore } from '../../src/models/dataStore.js';
import { shiftDate } from '../../src/utils/leaveDates.js';

describe('DataStore Unit Tests', () => {
  it('should have initialized core collections', () => {
    assert.ok(Array.isArray(dataStore.data.employees), 'employees collection exists');
    assert.ok(Array.isArray(dataStore.data.departments), 'departments collection exists');
    assert.ok(Array.isArray(dataStore.data.vacancies), 'vacancies collection exists');
    assert.ok(Array.isArray(dataStore.data.news), 'news collection exists');
    assert.ok(Array.isArray(dataStore.data.documents), 'documents collection exists');
  });

  it('should find an employee by ID', (t) => {
    const previous = dataStore.data;
    t.after(() => { dataStore.data = previous; });
    const employee = { id: 'EMP-TEST', name: 'Example Employee' };
    dataStore.data = { ...previous, employees: [employee] };

    const found = dataStore.getEmployeeById(employee.id);
    assert.equal(found, employee);
    const user = dataStore.mapToEmployeeUser(found);
    assert.equal(user.id, employee.id);
    assert.equal(user.fullName, employee.name);
  });

  it('should correctly calculate attendance today', () => {
    const att = dataStore.getEmployeeAttendance('T2323');
    assert.ok(att, 'Attendance object should exist');
    assert.strictEqual(att.timeZone, 'Africa/Addis_Ababa');
    assert.strictEqual(att.configured, true);
    assert.strictEqual(att.ipAuthorized, true);
    assert.strictEqual(att.schedule.startTime, dataStore.getAttendanceSettings().startTime);
    assert.strictEqual(att.schedule.endTime, dataStore.getAttendanceSettings().endTime);
  });

  it('should return valid Ethiopian leave year period and balances', () => {
    const leave = dataStore.getEmployeeLeave('T2323');
    assert.ok(leave.period, 'Leave period must exist');
    assert.ok(leave.period.year > 0, 'Year should be positive');
    assert.match(leave.period.start, /^\d{4}-\d{2}-\d{2}$/, 'Valid start date');
    assert.match(leave.period.end, /^\d{4}-\d{2}-\d{2}$/, 'Valid end date');
    assert.ok(leave.balance, 'Balance must exist');
    assert.strictEqual(leave.balance.remaining, leave.balance.accrued - leave.balance.used);
  });

  it('uses only saved rows for the signed-in employee in published payroll', (t) => {
    const row = {
      employeeId: 'T2323', employeeName: 'Saved Name', department: 'Saved Department',
      gross: 11200, incomeTax: 2258, pension: 784, employerPension: 1232, otherDeductions: 250, net: 7908,
    };
    t.mock.method(dataStore, 'getPayrollRuns', () => [
      { id: 'draft', month: '2026-12', status: 'DRAFT', rows: [row] },
      { id: 'draft-nov', month: '2026-11', status: 'DRAFT', rows: [row] },
      { id: 'different-employee', month: '2026-11', status: 'PAID', rows: [{ ...row, employeeId: 'T5678' }] },
      { id: 'published', month: '2026-11', status: 'FORWARDED', rows: [row] },
    ]);
    const { records } = dataStore.getEmployeePayroll('T2323');
    assert.equal(records.length, 1);
    assert.equal(records[0].net, 7908);
    assert.equal(records[0].employee.fullName, 'Saved Name');
    assert.equal(records[0].status, 'FORWARDED_TO_FINANCE');
    assert.equal(records[0].deductionItems[0].amount, 250);
    assert.equal(dataStore.getEmployeePayslip('T2323', 'PAY-published-T2323').record.net, 7908);
    assert.equal(dataStore.getEmployeePayslip('T2323', 'PAY-draft-T2323'), null);
    assert.equal(dataStore.getEmployeePayslip('T2323', 'PAY-different-employee-T5678'), null);
    assert.equal(dataStore.getEmployeePayslip('T2323', 'unknown'), null);
    assert.deepEqual(dataStore.getEmployeePayroll('T0000').records, []);
  });

  it('validates employee submissions, saves receipts atomically, and replays requests once', (t) => {
    const previous = dataStore.data;
    t.after(() => { dataStore.data = previous; });
    dataStore.data = { ...previous, leaveRequests: [], reports: [], notifications: [], leaveSettings: {} };
    const save = t.mock.method(dataStore, 'save', () => {});
    const { today, period } = dataStore.getEmployeeLeave('T2323');
    const startDate = today === period.end ? period.nextStart : today;
    const dates = { startDate, endDate: startDate };
    const leave = { ...dates, reason: '  QA leave  ', daysRequested: 500, clientRequestId: 'leave-key' };
    const report = { title: 'QA report', content: 'QA report findings', attachmentUrl: 'https://example.com', clientRequestId: 'report-key' };

    assert.throws(() => dataStore.submitEmployeeLeaveRequest('T2323', { ...leave, reason: ' ' }), { status: 400 });
    assert.throws(() => dataStore.submitEmployeeLeaveRequest('T2323', { ...leave, startDate: '2026-02-30' }), { status: 400 });
    assert.throws(() => dataStore.submitEmployeeLeaveRequest('T2323', { ...leave, endDate: shiftDate(startDate, -1) }), { status: 400 });
    assert.throws(() => dataStore.submitEmployeeReport('T2323', { ...report, content: ' ' }), { status: 400 });
    assert.throws(() => dataStore.submitEmployeeReport('T2323', { ...report, attachmentUrl: 'https://user@example.com' }), { status: 400 });
    assert.equal(save.mock.callCount(), 0);

    const createdLeave = dataStore.submitEmployeeLeaveRequest('T2323', leave);
    assert.equal(createdLeave.requests[0].reason, 'QA leave');
    assert.equal(createdLeave.requests[0].daysRequested, 1);
    assert.equal(createdLeave.requests[0].dayCounting, 'calendar');
    assert.equal(dataStore.submitEmployeeLeaveRequest('T2323', leave).submittedRequestId, createdLeave.submittedRequestId);
    assert.throws(() => dataStore.submitEmployeeLeaveRequest('T2323', { ...leave, reason: 'Different' }), { status: 409 });
    assert.throws(() => dataStore.submitEmployeeLeaveRequest('T2323', { ...leave, clientRequestId: 'overlap' }), { status: 409 });

    const createdReport = dataStore.submitEmployeeReport('T2323', report);
    assert.equal(createdReport.records[0].attachmentUrl, 'https://example.com/');
    assert.equal(dataStore.submitEmployeeReport('T2323', report).submittedReportId, createdReport.submittedReportId);
    assert.throws(() => dataStore.submitEmployeeReport('T2323', { ...report, content: 'Different content' }), { status: 409 });
    assert.equal(save.mock.callCount(), 2);
    assert.equal(dataStore.data.notifications.length, 2);

    save.mock.mockImplementation(() => { throw new Error('simulated disk failure'); });
    assert.throws(() => dataStore.submitEmployeeReport('T2323', { ...report, clientRequestId: 'new-key' }), /simulated disk failure/);
    assert.equal(dataStore.getEmployeeReports('T2323').records.length, 1);
    assert.equal(dataStore.data.notifications.length, 2);
  });

  it('should manage administrative settings', t => {
    t.mock.method(dataStore, 'save', () => {});
    const settings = dataStore.getSettings();
    assert.ok(settings.organizationName, 'Organization name should exist');
    const updated = dataStore.updateSettings({ shortName: 'Hadiya S&T Dept' });
    assert.strictEqual(updated.shortName, 'Hadiya S&T Dept');
  });
});
