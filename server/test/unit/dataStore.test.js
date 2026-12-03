import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { dataStore } from '../../src/database/dataStore.js';

describe('DataStore Unit Tests', () => {
  it('should have initialized core collections', () => {
    assert.ok(Array.isArray(dataStore.data.employees), 'employees collection exists');
    assert.ok(Array.isArray(dataStore.data.departments), 'departments collection exists');
    assert.ok(Array.isArray(dataStore.data.vacancies), 'vacancies collection exists');
    assert.ok(Array.isArray(dataStore.data.news), 'news collection exists');
    assert.ok(Array.isArray(dataStore.data.documents), 'documents collection exists');
  });

  it('should find employee Tedwodros Kifle by ID or login', () => {
    const emp = dataStore.getEmployeeById('T2323');
    assert.ok(emp, 'Employee T2323 should exist');
    assert.strictEqual(emp.name, 'Tedwodros Kifle');

    const user = dataStore.findEmployeeUser('tiblet', 'HRMS-demo-2026');
    assert.ok(user, 'User should be found by login');
    assert.strictEqual(user.id, 'T2323');
    assert.strictEqual(user.fullName, 'Tedwodros Kifle');
  });

  it('should correctly calculate attendance today', () => {
    const att = dataStore.getEmployeeAttendance('T2323');
    assert.ok(att, 'Attendance object should exist');
    assert.strictEqual(att.timeZone, 'Africa/Addis_Ababa');
    assert.strictEqual(att.configured, true);
    assert.strictEqual(att.ipAuthorized, true);
    assert.strictEqual(att.schedule.startTime, '08:30');
    assert.strictEqual(att.schedule.endTime, '17:30');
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

  it('should reconcile payroll earnings and deductions', () => {
    const payroll = dataStore.getEmployeePayroll('T2323');
    assert.ok(payroll.records.length > 0, 'Should have payroll records');
    const first = payroll.records[0];
    const totalDeductions = first.incomeTax + first.pension + first.otherDeductions;
    assert.strictEqual(first.gross, totalDeductions + first.net, 'Gross must equal deductions plus net pay');
  });

  it('should manage administrative settings', () => {
    const settings = dataStore.getSettings();
    assert.ok(settings.organizationName, 'Organization name should exist');
    const updated = dataStore.updateSettings({ shortName: 'Hadiya S&T Dept' });
    assert.strictEqual(updated.shortName, 'Hadiya S&T Dept');
  });
});
