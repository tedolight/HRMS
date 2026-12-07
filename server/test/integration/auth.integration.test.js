import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from '../helpers/testServer.js';
import { UserModel } from '../../src/models/auth/user.model.js';
import { EmployeeModel } from '../../src/models/employee/employee.model.js';

describe('Authentication & Password Reset Integration Tests (MySQL)', () => {
  let baseUrl;
  let closeServer;
  let adminToken;
  const createdPublicEmails = [];
  const createdEmployeeSerials = [];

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
    for (const email of createdPublicEmails) {
      await UserModel.deletePublicUserByEmail(email);
    }
    for (const serial of createdEmployeeSerials) {
      await EmployeeModel.delete(serial);
    }
    await closeServer?.();
  });

  it('POST /admin/auth/login - authenticates HR_MANAGER from MySQL with signed JWT', async () => {
    const res = await fetch(`${baseUrl}/admin/auth/login`, {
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
    const token = data.data?.token || data.token;
    assert.ok(token && token.split('.').length === 3);
    assert.ok(['HR_MANAGER', 'Super Admin', 'HR Admin'].includes((data.data?.user || data.user).role));
  });

  it('POST /auth/login - authenticates employee credentials from MySQL', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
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
    assert.ok(data.token);
    assert.strictEqual(data.user.fullName, 'Tedwodros Kifle');
    assert.strictEqual(data.user.role, 'EMPLOYEE');
    assert.strictEqual(data.user.serialNumber, 'T2323');
  });

  it('POST /auth/login - rejects invalid credentials', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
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

  it('GET /auth/session - rejects unauthenticated and restores authenticated session', async () => {
    const unauthRes = await fetch(`${baseUrl}/auth/session`);
    assert.strictEqual(unauthRes.status, 401);

    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'tiblet',
        password: 'HRMS-demo-2026',
        portal: 'employee',
      }),
    });
    const loginData = await loginRes.json();

    const res = await fetch(`${baseUrl}/auth/session`, {
      headers: { Authorization: `Bearer ${loginData.token}` },
    });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.user.id, 'T2323');
  });

  it('POST /auth/register & GET /auth/me - registers job seeker and enforces portal role boundary', async () => {
    const email = `seeker.${Date.now()}@test.et`;
    createdPublicEmails.push(email);

    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Applicant',
        email,
        phone: '+251911223344',
        password: 'Password123!',
      }),
    });
    const regData = await regRes.json();
    assert.strictEqual(regRes.status, 201);
    assert.ok(regData.data.token);
    assert.strictEqual(regData.data.user.role, 'JOB_SEEKER');

    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${regData.data.token}` },
    });
    const meData = await meRes.json();
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meData.user.email, email);

    // JOB_SEEKER token must be rejected from Employee Portal routes
    const forbiddenEmpRes = await fetch(`${baseUrl}/employee/dashboard`, {
      headers: { Authorization: `Bearer ${regData.data.token}` },
    });
    assert.strictEqual(forbiddenEmpRes.status, 403);
  });

  it('POST /auth/forgot-password & /auth/reset-password & admin reset-password work end-to-end in MySQL', async () => {
    const uniqueEmail = `reset.test.${Date.now()}@test.et`;
    const uniqueSerial = `RST-${Date.now()}`;
    createdEmployeeSerials.push(uniqueSerial);

    await EmployeeModel.create({
      id: uniqueSerial,
      name: 'Reset Flow Employee',
      email: uniqueEmail,
      department: 'Cybersecurity & Quality Assurance',
      portalRole: 'Employee',
      temporaryPassword: 'InitialPass123!',
    });

    // 1. Self-service forgot-password
    const forgotRes = await fetch(`${baseUrl}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: uniqueEmail, portal: 'employee' }),
    });
    const forgotData = await forgotRes.json();
    assert.strictEqual(forgotRes.status, 200);
    assert.ok(forgotData.data.otpCode);

    // 2. Reject wrong OTP & accept valid OTP
    const badResetRes = await fetch(`${baseUrl}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: uniqueEmail,
        otpCode: '000000',
        newPassword: 'UpdatedPass123!',
        portal: 'employee',
      }),
    });
    assert.strictEqual(badResetRes.status, 400);

    const resetRes = await fetch(`${baseUrl}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: uniqueEmail,
        otpCode: forgotData.data.otpCode,
        newPassword: 'UpdatedPass123!',
        portal: 'employee',
      }),
    });
    assert.strictEqual(resetRes.status, 200);

    // 3. Sign in with new password succeeds
    const loginNewRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: uniqueEmail,
        password: 'UpdatedPass123!',
        portal: 'employee',
      }),
    });
    assert.strictEqual(loginNewRes.status, 200);

    // 4. Admin-initiated employee password reset
    const adminResetRes = await fetch(`${baseUrl}/admin/employees/${uniqueSerial}/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({}),
    });
    const adminResetData = await adminResetRes.json();
    assert.strictEqual(adminResetRes.status, 200);
    assert.ok(adminResetData.data.temporaryPassword);
    assert.strictEqual(adminResetData.data.employee.mustChangePassword, true);
  });

  it('rejects XSS markup and weak passwords cleanly', async () => {
    const xssRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: '<script>alert(1)</script>',
        email: `xss.${Date.now()}@test.et`,
        password: 'Password123!',
      }),
    });
    assert.strictEqual(xssRes.status, 400);

    const weakPwdRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Weak Pwd User',
        email: `weak.${Date.now()}@test.et`,
        password: '123',
      }),
    });
    assert.strictEqual(weakPwdRes.status, 400);
  });

  it('POST /auth/logout - terminates session', async () => {
    const res = await fetch(`${baseUrl}/auth/logout`, { method: 'POST' });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
  });
});
