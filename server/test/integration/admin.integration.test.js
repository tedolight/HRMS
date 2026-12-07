import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from '../helpers/testServer.js';

describe('Admin Portal API Integration Tests', () => {
  let baseUrl;
  let closeServer;
  let adminToken;

  before(async () => {
    const srv = await startTestServer();
    baseUrl = srv.baseUrl;
    closeServer = srv.close;

    const loginRes = await fetch(`${baseUrl}/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@hadiya.gov.et',
        password: 'HRMS-demo-2026',
      }),
    });
    const loginData = await loginRes.json();
    adminToken = loginData.data?.token || loginData.token;
  });

  after(async () => {
    await closeServer?.();
  });

  const authHeaders = () => ({ Authorization: `Bearer ${adminToken}` });

  it('rejects unauthenticated access to protected admin endpoints with 401', async () => {
    const res = await fetch(`${baseUrl}/admin/employees`);
    assert.strictEqual(res.status, 401);
  });

  it('GET /admin - should retrieve administrative service directory', async () => {
    const res = await fetch(`${baseUrl}/admin`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(data.data.modules, 'Module directory should be returned');
  });

  it('GET /admin/dashboard/summary - should return workforce and operations stats', async () => {
    const res = await fetch(`${baseUrl}/admin/dashboard/summary`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(typeof data.data.totalEmployees === 'number');
    assert.ok(typeof data.data.activeDepartments === 'number');
  });

  it('GET /admin/employees - should list civil service staff members without password hashes', async () => {
    const res = await fetch(`${baseUrl}/admin/employees`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    const list = data.data?.employees || data.data;
    assert.ok(Array.isArray(list));
    assert.ok(list.every((e) => e.password === undefined), 'Passwords must not be exposed');
  });

  it('GET /admin/departments - should return executive directorates', async () => {
    const res = await fetch(`${baseUrl}/admin/departments`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data || data));
  });

  it('GET /admin/attendance/overview - should return daily attendance statistics', async () => {
    const res = await fetch(`${baseUrl}/admin/attendance/overview`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(typeof data.data.attendanceRate === 'number');
  });

  it('GET /admin/leave/requests - should retrieve pending and approved leave logs', async () => {
    const res = await fetch(`${baseUrl}/admin/leave/requests`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    const list = data.data?.requests || data.data;
    assert.ok(Array.isArray(list));
  });

  it('GET /admin/payroll/runs - should return historical and active payroll cycles', async () => {
    const res = await fetch(`${baseUrl}/admin/payroll/runs`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data || data));
  });

  it('GET /admin/recruitment/jobs - should return public and internal vacancy listings', async () => {
    const res = await fetch(`${baseUrl}/admin/recruitment/jobs`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    const list = data.data?.jobs || data.data;
    assert.ok(Array.isArray(list));
  });

  it('GET /admin/notifications - should return administrative alerts', async () => {
    const res = await fetch(`${baseUrl}/admin/notifications`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data || data));
  });

  it('GET /admin/settings - should return institutional governance configurations', async () => {
    const res = await fetch(`${baseUrl}/admin/settings`, { headers: authHeaders() });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(data.data.organizationName, 'Organization name should be configured');
  });

  it('POST /admin/employees -> GET /admin/employees -> DELETE /admin/employees/:id persists and returns created employee', async () => {
    const uniqueSuffix = Date.now().toString().slice(-6);
    const serial = `HD-INT-${uniqueSuffix}`;
    const email = `int.emp.${uniqueSuffix}@hadiya.gov.et`;

    const createRes = await fetch(`${baseUrl}/admin/employees`, {
      method: 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: serial,
        serialNumber: serial,
        name: 'Dawit Bekele Tadesse',
        gender: 'Male',
        birthDate: '1996-04-12',
        qualification: 'BSc in Computer Science',
        department: 'Software & Systems Engineering',
        grade: 'Grade II',
        basicSalary: 11200,
        employmentType: 'Permanent',
        status: 'Active',
        hiredDate: '2026-12-07',
        email,
        portalRole: 'Employee',
        temporaryPassword: 'Pass1234',
      }),
    });
    const createdJson = await createRes.json();
    assert.strictEqual(createRes.status, 201, createdJson.message);
    assert.strictEqual(createdJson.success, true);
    assert.strictEqual(createdJson.data.id, serial);
    assert.strictEqual(createdJson.data.email, email);

    try {
      const listRes = await fetch(`${baseUrl}/admin/employees`, { headers: authHeaders() });
      const listJson = await listRes.json();
      assert.strictEqual(listRes.status, 200);
      const found = (listJson.data?.employees || []).find((e) => e.id === serial);
      assert.ok(found, 'Created employee should appear in GET /admin/employees');
      assert.strictEqual(found.name, 'Dawit Bekele Tadesse');
      assert.strictEqual(found.department, 'Software & Systems Engineering');
    } finally {
      await fetch(`${baseUrl}/admin/employees/${encodeURIComponent(serial)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
    }
  });
});
