import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from '../helpers/testServer.js';
import { AttendanceModel } from '../../src/models/attendance/attendance.model.js';

describe('Employee Portal API Integration Tests (MySQL)', () => {
  let baseUrl;
  let closeServer;
  let empToken;
  const today = new Date().toISOString().slice(0, 10);

  before(async () => {
    const srv = await startTestServer();
    baseUrl = srv.baseUrl;
    closeServer = srv.close;

    await AttendanceModel.deleteByEmployeeAndDate('T2323', today);

    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'T2323',
        password: 'HRMS-demo-2026',
        portal: 'employee',
      }),
    });
    const loginData = await loginRes.json();
    empToken = loginData.token;
  });

  after(async () => {
    await AttendanceModel.deleteByEmployeeAndDate('T2323', today);
    await closeServer?.();
  });

  const authHeaders = () => ({ Authorization: `Bearer ${empToken}` });

  it('rejects unauthenticated employee API requests with 401', async () => {
    const res = await fetch(`${baseUrl}/employee/dashboard`);
    assert.strictEqual(res.status, 401);
  });

  it('GET /employee/dashboard - should return dashboard metrics, duty status and notices', async () => {
    const res = await fetch(`${baseUrl}/employee/dashboard`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(data.user);
    assert.strictEqual(data.user.fullName, 'Tedwodros Kifle');
    assert.ok(data.attendance);
    assert.strictEqual(data.attendance.timeZone, 'Africa/Addis_Ababa');
    assert.ok(typeof data.leaveBalance === 'number');
    assert.ok(Array.isArray(data.announcements));
  });

  it('GET /employee/profile - should return employee personal and civil service records', async () => {
    const res = await fetch(`${baseUrl}/employee/profile`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.user.serialNumber, 'T2323');
    assert.ok(data.profile);
    assert.ok(data.profile.qualification);
  });

  it('GET /employee/attendance/status - should return current shift and check-in eligibility', async () => {
    const res = await fetch(`${baseUrl}/employee/attendance/status`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.timeZone, 'Africa/Addis_Ababa');
    assert.strictEqual(data.configured, true);
    assert.strictEqual(data.ipAuthorized, true);
  });

  it('POST /employee/attendance/check-in - should record duty check-in timestamp in MySQL', async () => {
    const res = await fetch(`${baseUrl}/employee/attendance/check-in`, {
      method: 'POST',
      headers: authHeaders(),
    });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(data.record?.checkIn);
    assert.strictEqual(data.canCheckIn, false);
    assert.strictEqual(data.canCheckOut, true);
  });

  it('GET /employee/attendance/history - should return chronological attendance history', async () => {
    const res = await fetch(`${baseUrl}/employee/attendance/history`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, 'T2323');
    assert.ok(Array.isArray(data.records));
  });

  it('GET /employee/leave - should return Ethiopian calendar period and leave history', async () => {
    const res = await fetch(`${baseUrl}/employee/leave`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, 'T2323');
    assert.ok(data.period.year > 0);
    assert.ok(data.balance);
    assert.ok(Array.isArray(data.requests));
  });

  it('GET /employee/payroll - should return salary advices with reconciled deductions', async () => {
    const res = await fetch(`${baseUrl}/employee/payroll`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, 'T2323');
    assert.ok(Array.isArray(data.records));
    if (data.records.length > 0) {
      const first = data.records[0];
      assert.strictEqual(first.gross, first.incomeTax + first.pension + first.otherDeductions + first.net);
    }
  });

  it('GET /employee/career - should return professional milestone history', async () => {
    const res = await fetch(`${baseUrl}/employee/career`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, 'T2323');
    assert.ok(Array.isArray(data.records));
  });

  it('GET /employee/rewards - should return honors, awards and commendations', async () => {
    const res = await fetch(`${baseUrl}/employee/rewards`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, 'T2323');
    assert.ok(Array.isArray(data.records));
  });

  it('GET /employee/reports - should return employee submitted reports', async () => {
    const res = await fetch(`${baseUrl}/employee/reports`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, 'T2323');
    assert.ok(Array.isArray(data.records));
  });

  it('GET /notifications - should return staff notifications', async () => {
    const res = await fetch(`${baseUrl}/notifications`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data));
  });
});
