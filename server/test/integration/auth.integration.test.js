import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:3000/api';

describe('Authentication Integration Tests', () => {
  it('POST /auth/login - should authenticate admin credentials', async () => {
    const res = await fetch(`${BASE_URL}/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@hadiya.gov.et',
        password: 'HRMS-demo-2026',
      }),
    });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(data.data?.token || data.token, 'Token should be returned');
    assert.strictEqual((data.data?.user || data.user).role, 'Super Admin');
  });

  it('POST /auth/login - should authenticate employee credentials', async () => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'tiblet',
        password: 'HRMS-demo-2026',
        portal: 'employee',
      }),
    });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(data.token, 'Session token should be returned');
    assert.strictEqual(data.user.fullName, 'Tedwodros Kifle');
    assert.strictEqual(data.user.role, 'EMPLOYEE');
    assert.strictEqual(data.user.serialNumber, 'T2323');
  });

  it('POST /auth/login - should reject invalid credentials', async () => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'tiblet',
        password: 'WrongPassword999',
      }),
    });
    const data = await res.json();
    assert.strictEqual(res.status, 401);
    assert.strictEqual(data.success, false);
  });

  it('GET /auth/session - should restore authenticated session', async () => {
    const res = await fetch(`${BASE_URL}/auth/session`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(data.user, 'Session user should be populated');
    assert.strictEqual(data.user.id, 'T2323');
  });

  it('POST /auth/logout - should terminate session', async () => {
    const res = await fetch(`${BASE_URL}/auth/logout`, {
      method: 'POST',
    });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
  });
});
