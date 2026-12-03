import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { dataStore } from '../../src/database/dataStore.js';

const baseUrl = process.env.TEST_API_URL || 'http://localhost:3000/api';

async function apiFetch(url, options) {
  for (let i = 0; i < 8; i++) {
    try {
      return await fetch(url, options);
    } catch (err) {
      if (i === 7) throw err;
      await new Promise((r) => setTimeout(r, 500));
    }
  }
}

describe('Head, Employee & Client Portal Integration Tests', () => {
  const createdEnquiryTickets = [];
  const createdAppIds = [];
  const createdNotifIds = [];
  const createdEmployeeIds = [];

  after(() => {
    dataStore.data.enquiries = (dataStore.data.enquiries || []).filter(
      (e) => !createdEnquiryTickets.includes(e.ticketId)
    );
    dataStore.data.applications = (dataStore.data.applications || []).filter(
      (a) => !createdAppIds.includes(a.id)
    );
    dataStore.data.notifications = (dataStore.data.notifications || []).filter(
      (n) => !createdNotifIds.includes(n.id)
    );
    dataStore.data.employees = (dataStore.data.employees || []).filter(
      (e) => !createdEmployeeIds.includes(String(e.id))
    );
    dataStore.save();
  });

  it('authenticates Department Head and scopes profile/payroll/leave/career/rewards to that Head ID', async () => {
    const loginRes = await apiFetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'emp001',
        password: 'HRMS-demo-2026',
        portal: 'employee',
      }),
    });
    assert.strictEqual(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.strictEqual(loginData.user.id, 'HD-IT-001');
    assert.strictEqual(loginData.user.role, 'DEPARTMENT_HEAD');

    const headers = { Authorization: `Bearer ${loginData.token}` };
    const [profile, payroll, leave, career, rewards] = await Promise.all([
      apiFetch(`${baseUrl}/employee/profile`, { headers }).then((r) => r.json()),
      apiFetch(`${baseUrl}/employee/payroll`, { headers }).then((r) => r.json()),
      apiFetch(`${baseUrl}/employee/leave`, { headers }).then((r) => r.json()),
      apiFetch(`${baseUrl}/employee/career`, { headers }).then((r) => r.json()),
      apiFetch(`${baseUrl}/employee/rewards`, { headers }).then((r) => r.json()),
    ]);

    assert.strictEqual(profile.user.id, 'HD-IT-001');
    assert.strictEqual(payroll.employeeId, 'HD-IT-001');
    assert.strictEqual(leave.employeeId, 'HD-IT-001');
    assert.strictEqual(career.employeeId, 'HD-IT-001');
    assert.strictEqual(rewards.employeeId, 'HD-IT-001');
  });

  it('changes password for the signed-in employee rather than hardcoded T2323', async () => {
    const tempEmail = `int.temp.${Date.now()}@test.et`;
    const createRes = await apiFetch(`${baseUrl}/admin/employees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Integration Temp',
        email: tempEmail,
        department: 'Software Engineering',
        portalRole: 'Head of Department',
        temporaryPassword: 'OldPassword123!',
      }),
    });
    assert.ok(createRes.ok);
    const createJson = await createRes.json();
    const createdId = createJson.data?.id || createJson.employee?.id;

    try {
      const loginRes = await apiFetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: tempEmail,
          password: 'OldPassword123!',
          portal: 'employee',
        }),
      });
      const loginData = await loginRes.json();
      assert.strictEqual(loginRes.status, 200);

      const changeRes = await apiFetch(`${baseUrl}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${loginData.token}`,
        },
        body: JSON.stringify({
          currentPassword: 'OldPassword123!',
          newPassword: 'NewPassword123!',
        }),
      });
      const changeData = await changeRes.json();
      assert.strictEqual(changeRes.status, 200);
      assert.strictEqual(changeData.user.id, createdId || loginData.user.id);
      assert.strictEqual(changeData.user.mustChangePassword, false);
    } finally {
      if (createdId) {
        await apiFetch(`${baseUrl}/admin/employees/${createdId}`, { method: 'DELETE' }).catch(() => {});
      }
    }
  });

  it('routes official enquiries exclusively to the selected directorate Department Head', async () => {
    const beforeIds = new Set((dataStore.getNotifications() || []).map((n) => n.id));
    const res = await apiFetch(`${baseUrl}/client/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Integration Citizen',
        email: 'int.citizen@test.et',
        phone: '+251911000011',
        department: 'Cybersecurity & Quality Assurance',
        subject: 'Integration Enquiry',
        message: 'Routing test message',
      }),
    });
    assert.strictEqual(res.status, 201);
    const json = await res.json();
    createdEnquiryTickets.push(json.data.ticketId);
    (dataStore.getNotifications() || [])
      .filter((n) => !beforeIds.has(n.id))
      .forEach((n) => createdNotifIds.push(n.id));

    assert.strictEqual(json.data.targetHeadId, '2121');

    const headNotifs = await apiFetch(`${baseUrl}/notifications`, {
      headers: { 'X-Employee-Id': '2121' },
    }).then((r) => r.json());
    const otherEmpNotifs = await apiFetch(`${baseUrl}/notifications`, {
      headers: { 'X-Employee-Id': 'T2323' },
    }).then((r) => r.json());

    assert.ok(headNotifs.some((n) => n.ticketId === json.data.ticketId));
    assert.ok(!otherEmpNotifs.some((n) => n.ticketId === json.data.ticketId));
  });

  it('rejects duplicate job applications for the same vacancy with 409', async () => {
    const email = `int.dup.${Date.now()}@test.et`;
    const nationalId = String(Math.floor(1000000000 + Math.random() * 8999999999));
    const payload = {
      jobId: 'JOB-INT-1',
      jobTitle: 'Integration Role',
      fullName: 'Integration Applicant',
      nationalId,
      email,
      phone: '+251911555555',
    };

    const first = await apiFetch(`${baseUrl}/client/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const firstJson = await first.json();
    assert.strictEqual(first.status, 201);
    createdAppIds.push(firstJson.data.referenceNumber);

    const second = await apiFetch(`${baseUrl}/client/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.strictEqual(second.status, 409);
  });
});
