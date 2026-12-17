import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';

import { signIn } from './session.js';

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:3000/api';

describe('Admin Portal API Integration Tests', () => {
  let cookie;
  before(async () => { cookie = await signIn('admin'); });
  const request = (url, options = {}) => fetch(url, { ...options, headers: { Cookie: cookie } });
  it('GET /admin - should retrieve administrative service directory', async () => {
    const res = await request(`${BASE_URL}/admin`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(data.data.modules, 'Module directory should be returned');
  });

  it('GET /admin/dashboard/summary - should return workforce and operations stats', async () => {
    const res = await request(`${BASE_URL}/admin/dashboard/summary`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(typeof data.data.totalEmployees === 'number');
    assert.ok(typeof data.data.activeDepartments === 'number');
  });

  it('GET /admin/employees - should list civil service staff members', async () => {
    const res = await request(`${BASE_URL}/admin/employees`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    const list = data.data?.employees || data.data;
    assert.ok(Array.isArray(list));
  });

  it('GET /admin/departments - should return executive directorates', async () => {
    const res = await request(`${BASE_URL}/admin/departments`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data || data));
  });

  it('GET /admin/attendance/overview - should return daily attendance statistics', async () => {
    const res = await request(`${BASE_URL}/admin/attendance/overview`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(typeof data.data.attendanceRate === 'number');
  });

  it('GET /admin/leave/requests - should retrieve pending and approved leave logs', async () => {
    const res = await request(`${BASE_URL}/admin/leave/requests`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    const list = data.data?.requests || data.data;
    assert.ok(Array.isArray(list));
  });

  it('GET /admin/payroll/runs - should return historical and active payroll cycles', async () => {
    const res = await request(`${BASE_URL}/admin/payroll/runs`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data || data));
  });

  it('GET /admin/recruitment/jobs - should return public and internal vacancy listings', async () => {
    const res = await request(`${BASE_URL}/admin/recruitment/jobs`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    const list = data.data?.jobs || data.data;
    assert.ok(Array.isArray(list));
  });

  it('GET /admin/notifications - should return administrative alerts', async () => {
    const res = await request(`${BASE_URL}/admin/notifications`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data || data));
  });

  it('GET /admin/settings - should return institutional governance configurations', async () => {
    const res = await request(`${BASE_URL}/admin/settings`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(data.data.organizationName, 'Organization name should be configured');
  });
});
