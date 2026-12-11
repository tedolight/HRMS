import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:3000/api';

describe('Employee Portal API Integration Tests', () => {
  it('GET /employee/dashboard - should return dashboard metrics, duty status and notices', async () => {
    const res = await fetch(`${BASE_URL}/employee/dashboard?employeeId=T2323`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(data.user, 'User object should exist');
    assert.strictEqual(data.user.fullName, 'Tedwodros Kifle');
    assert.ok(data.attendance, 'Attendance state should exist');
    assert.strictEqual(data.attendance.timeZone, 'Africa/Addis_Ababa');
    assert.ok(typeof data.leaveBalance === 'number');
    assert.ok(Array.isArray(data.announcements));
  });

  it('GET /employee/profile - should return employee personal and civil service records', async () => {
    const res = await fetch(`${BASE_URL}/employee/profile?employeeId=T2323`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.user.serialNumber, 'T2323');
    assert.ok(data.profile, 'Profile details object should exist');
    assert.ok(data.profile.qualification);
  });

  it('GET /employee/attendance/status - should return current shift and check-in eligibility', async () => {
    const res = await fetch(`${BASE_URL}/employee/attendance/status?employeeId=T2323`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.timeZone, 'Africa/Addis_Ababa');
    assert.strictEqual(data.configured, true);
    assert.strictEqual(data.ipAuthorized, true);
  });

  it('POST /employee/attendance/check-in - should record duty check-in timestamp', async () => {
    const res = await fetch(`${BASE_URL}/employee/attendance/check-in?employeeId=T2323`, {
      method: 'POST',
    });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(data.record?.checkIn, 'Check-in timestamp should be saved');
    assert.strictEqual(data.canCheckIn, false);
    assert.strictEqual(data.canCheckOut, true);
  });

  it('GET /employee/attendance/history - should return chronological attendance history', async () => {
    const res = await fetch(`${BASE_URL}/employee/attendance/history?employeeId=T2323`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, 'T2323');
    assert.ok(Array.isArray(data.records));
  });

  it('GET /employee/leave - should return Ethiopian calendar period and leave history', async () => {
    const res = await fetch(`${BASE_URL}/employee/leave?employeeId=T2323`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, 'T2323');
    assert.ok(data.period.year > 0);
    assert.ok(data.balance);
    assert.ok(Array.isArray(data.requests));
  });

  it('GET /employee/payroll - should return salary advices with reconciled deductions', async () => {
    const res = await fetch(`${BASE_URL}/employee/payroll?employeeId=T2323`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, 'T2323');
    assert.ok(data.records.length > 0);
    const first = data.records[0];
    assert.strictEqual(first.gross, first.incomeTax + first.pension + first.otherDeductions + first.net);
  });

  it('GET /employee/career - should return professional milestone history', async () => {
    const res = await fetch(`${BASE_URL}/employee/career?employeeId=T2323`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, 'T2323');
    assert.ok(Array.isArray(data.records));
  });

  it('GET /employee/rewards - should return honors, awards and commendations', async () => {
    const res = await fetch(`${BASE_URL}/employee/rewards?employeeId=T2323`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, 'T2323');
    assert.ok(Array.isArray(data.records));
  });

  it('GET /employee/reports - should return employee submitted reports', async () => {
    const res = await fetch(`${BASE_URL}/employee/reports?employeeId=T2323`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, 'T2323');
    assert.ok(Array.isArray(data.records));
  });

  it('GET /notifications - should return staff notifications', async () => {
    const res = await fetch(`${BASE_URL}/notifications`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data));
  });
});
