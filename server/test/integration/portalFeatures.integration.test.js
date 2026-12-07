import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { startTestServer } from '../helpers/testServer.js';
import { JWT_SECRET } from '../../src/config/jwt.js';
import { EmployeeModel } from '../../src/models/employee/employee.model.js';
import { ApplicationModel } from '../../src/models/recruitment/application.model.js';
import { EnquiryModel } from '../../src/models/public/enquiry.model.js';
import { NotificationModel } from '../../src/models/notification/notification.model.js';
import { JobPostingModel } from '../../src/models/recruitment/jobPosting.model.js';

describe('Head, Employee & Client Portal Integration Tests (MySQL)', () => {
  let baseUrl;
  let closeServer;
  let adminToken;
  let testHeadSerial;
  let testHeadEmail;
  const createdEnquiryTickets = [];
  const createdAppIds = [];
  const createdNotifIds = [];
  const createdEmployeeIds = [];
  const createdJobIds = [];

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

    const suffix = Date.now().toString().slice(-6);
    testHeadSerial = `HD-HEAD-${suffix}`;
    testHeadEmail = `head.${suffix}@hadiyast.gov.et`;
    const head = await EmployeeModel.create({
      id: testHeadSerial,
      serialNumber: testHeadSerial,
      name: 'Test Department Head',
      email: testHeadEmail,
      department: 'Software & Systems Engineering',
      grade: 'Grade IV',
      basicSalary: 24000,
      portalRole: 'Head of Department',
      password: 'HeadPass123',
      mustChangePassword: false,
    });
    createdEmployeeIds.push(head.id);
  });

  after(async () => {
    for (const ticket of createdEnquiryTickets) {
      await EnquiryModel.deleteByTicket(ticket);
    }
    for (const ref of createdAppIds) {
      await ApplicationModel.deleteByReference(ref);
    }
    for (const jobId of createdJobIds) {
      await JobPostingModel.delete(jobId);
    }
    for (const nId of createdNotifIds) {
      await NotificationModel.delete(nId);
    }
    for (const empId of createdEmployeeIds) {
      await EmployeeModel.delete(empId);
    }
    await closeServer?.();
  });

  it('authenticates Department Head and scopes profile/payroll/leave/career/rewards to that Head ID', async () => {
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: testHeadEmail,
        password: 'HeadPass123',
        portal: 'employee',
      }),
    });
    assert.strictEqual(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.strictEqual(loginData.user.id, testHeadSerial);
    assert.strictEqual(loginData.user.role, 'DEPARTMENT_HEAD');

    const headers = { Authorization: `Bearer ${loginData.token}` };
    const [profile, payroll, leave, career, rewards] = await Promise.all([
      fetch(`${baseUrl}/employee/profile`, { headers }).then((r) => r.json()),
      fetch(`${baseUrl}/employee/payroll`, { headers }).then((r) => r.json()),
      fetch(`${baseUrl}/employee/leave`, { headers }).then((r) => r.json()),
      fetch(`${baseUrl}/employee/career`, { headers }).then((r) => r.json()),
      fetch(`${baseUrl}/employee/rewards`, { headers }).then((r) => r.json()),
    ]);

    assert.strictEqual(profile.user.id, testHeadSerial);
    assert.strictEqual(payroll.employeeId, testHeadSerial);
    assert.strictEqual(leave.employeeId, testHeadSerial);
    assert.strictEqual(career.employeeId, testHeadSerial);
    assert.strictEqual(rewards.employeeId, testHeadSerial);
  });

  it('prevents non-admin employees from spoofing another employee via query param', async () => {
    const headToken = jwt.sign({ id: testHeadSerial, role: 'DEPARTMENT_HEAD', portal: 'employee' }, JWT_SECRET);
    const res = await fetch(`${baseUrl}/employee/payroll?employeeId=T2323`, {
      headers: { Authorization: `Bearer ${headToken}` },
    });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.employeeId, testHeadSerial);
  });

  it('changes password for the signed-in employee rather than hardcoded T2323', async () => {
    const tempEmail = `int.temp.${Date.now()}@test.et`;
    const createRes = await fetch(`${baseUrl}/admin/employees`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Integration Temp',
        email: tempEmail,
        department: 'Software & Systems Engineering',
        portalRole: 'Employee',
        temporaryPassword: 'OldPassword123!',
      }),
    });
    assert.ok(createRes.ok);
    const createJson = await createRes.json();
    const createdId = createJson.data?.id || createJson.employee?.id;
    createdEmployeeIds.push(String(createdId));

    try {
      const loginRes = await fetch(`${baseUrl}/auth/login`, {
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

      const changeRes = await fetch(`${baseUrl}/auth/change-password`, {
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
        await fetch(`${baseUrl}/admin/employees/${createdId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        }).catch(() => {});
      }
    }
  });

  it('routes official enquiries exclusively to the selected directorate Department Head', async () => {
    const beforeIds = new Set((await NotificationModel.getAll()).map((n) => n.id));
    const res = await fetch(`${baseUrl}/client/enquiries`, {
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

    const afterNotifs = await NotificationModel.getAll();
    afterNotifs.filter((n) => !beforeIds.has(n.id)).forEach((n) => createdNotifIds.push(n.id));

    assert.strictEqual(json.data.targetHeadId, '2121');

    const headToken = jwt.sign({ id: '2121', role: 'DEPARTMENT_HEAD', portal: 'employee' }, JWT_SECRET);
    const empToken = jwt.sign({ id: 'T2323', role: 'EMPLOYEE', portal: 'employee' }, JWT_SECRET);

    const headNotifs = await fetch(`${baseUrl}/notifications`, {
      headers: { Authorization: `Bearer ${headToken}` },
    }).then((r) => r.json());
    const otherEmpNotifs = await fetch(`${baseUrl}/notifications`, {
      headers: { Authorization: `Bearer ${empToken}` },
    }).then((r) => r.json());

    assert.ok(headNotifs.some((n) => n.ticketId === json.data.ticketId));
    assert.ok(!otherEmpNotifs.some((n) => n.ticketId === json.data.ticketId));
  });

  it('rejects duplicate job applications for the same vacancy with 409', async () => {
    const job = await JobPostingModel.save({
      id: `JOB-INT-${Date.now()}`,
      title: 'Integration Role',
      department: 'Cybersecurity & Quality Assurance',
      deadline: '2026-12-31',
      status: 'OPEN',
    });
    createdJobIds.push(job.id);

    const email = `int.dup.${Date.now()}@test.et`;
    const nationalId = String(Math.floor(1000000000 + Math.random() * 8999999999));
    const payload = {
      jobId: job.id,
      fullName: 'Integration Applicant',
      nationalId,
      email,
      phone: '+251911555555',
    };

    const first = await fetch(`${baseUrl}/client/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const firstJson = await first.json();
    assert.strictEqual(first.status, 201);
    createdAppIds.push(firstJson.data.referenceNumber);

    const second = await fetch(`${baseUrl}/client/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.strictEqual(second.status, 409);
  });

  it('supports POST & GET /employee/leave/requests, /admin/recruitment/applicants, and /client/notifications/:id/read', async () => {
    const headToken = jwt.sign({ id: testHeadSerial, role: 'DEPARTMENT_HEAD', portal: 'employee' }, JWT_SECRET);
    const idempotencyKey = `leave-key-${Date.now()}`;

    const leavePost = await fetch(`${baseUrl}/employee/leave/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${headToken}`,
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({
        leaveType: 'Annual Leave',
        startDate: '2027-01-10',
        endDate: '2027-01-12',
        reason: 'Integration route verification',
      }),
    });
    const leaveJson = await leavePost.json();
    assert.strictEqual(leavePost.status, 200, leaveJson.message);
    assert.ok(leaveJson.submittedRequestId);
    assert.strictEqual(leaveJson.employeeId, testHeadSerial);

    const leaveGet = await fetch(`${baseUrl}/employee/leave/requests`, {
      headers: { Authorization: `Bearer ${headToken}` },
    });
    assert.strictEqual(leaveGet.status, 200);

    const applicantsRes = await fetch(`${baseUrl}/admin/recruitment/applicants`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(applicantsRes.status, 200);

    const missingClientNotif = await fetch(`${baseUrl}/client/notifications/NO_SUCH_ID/read`, {
      method: 'PUT',
    });
    assert.strictEqual(missingClientNotif.status, 404);
  });

  it('enforces Department Head team leave/attendance control and Admin Department Head leave/attendance control', async () => {
    const suffix = Date.now().toString().slice(-6);
    const deptEmp = await EmployeeModel.create({
      id: `HD-TEAM-${suffix}`,
      serialNumber: `HD-TEAM-${suffix}`,
      name: 'Department Team Employee',
      email: `team.${suffix}@hadiyast.gov.et`,
      department: 'Software & Systems Engineering',
      grade: 'Grade II',
      basicSalary: 11200,
      portalRole: 'Employee',
      password: 'TeamPass123',
    });
    createdEmployeeIds.push(deptEmp.id);

    const otherEmp = await EmployeeModel.create({
      id: `HD-OTHR-${suffix}`,
      serialNumber: `HD-OTHR-${suffix}`,
      name: 'Other Dept Employee',
      email: `other.${suffix}@hadiyast.gov.et`,
      department: 'Network & Infrastructure',
      grade: 'Grade II',
      basicSalary: 11200,
      portalRole: 'Employee',
      password: 'OtherPass123',
    });
    createdEmployeeIds.push(otherEmp.id);

    const headToken = jwt.sign({ id: testHeadSerial, role: 'DEPARTMENT_HEAD', portal: 'employee' }, JWT_SECRET);
    const empToken = jwt.sign({ id: deptEmp.id, role: 'EMPLOYEE', portal: 'employee' }, JWT_SECRET);

    // 1. Department Head marks daily attendance for their team employee -> 201
    const markTeamAtt = await fetch(`${baseUrl}/employee/department/attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${headToken}` },
      body: JSON.stringify({ employeeId: deptEmp.id, date: '2027-01-15', status: 'PRESENT', checkIn: '08:15' }),
    });
    assert.strictEqual(markTeamAtt.status, 201);

    // 2. Department Head cannot mark attendance for an employee in another department -> 403
    const markOtherAtt = await fetch(`${baseUrl}/employee/department/attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${headToken}` },
      body: JSON.stringify({ employeeId: otherEmp.id, date: '2027-01-15', status: 'PRESENT' }),
    });
    assert.strictEqual(markOtherAtt.status, 403);

    // 3. Employee submits leave -> Admin blocked (403), Dept Head approves (200)
    const empLeaveRes = await fetch(`${baseUrl}/employee/leave/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${empToken}`,
        'Idempotency-Key': `emp-lv-${suffix}`,
      },
      body: JSON.stringify({ startDate: '2027-02-10', endDate: '2027-02-12', reason: 'Team member leave' }),
    });
    const empLeave = await empLeaveRes.json();
    assert.strictEqual(empLeaveRes.status, 200);

    const adminBlockedEmpLeave = await fetch(
      `${baseUrl}/admin/leave/requests/${encodeURIComponent(empLeave.submittedRequestId)}/status`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ status: 'APPROVED' }),
      }
    );
    assert.strictEqual(adminBlockedEmpLeave.status, 403);

    const headApproveEmpLeave = await fetch(
      `${baseUrl}/employee/department/leave/${encodeURIComponent(empLeave.submittedRequestId)}/status`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${headToken}` },
        body: JSON.stringify({ status: 'APPROVED', decisionReason: 'Approved by Dept Head' }),
      }
    );
    const approvedJson = await headApproveEmpLeave.json();
    assert.strictEqual(headApproveEmpLeave.status, 200);
    assert.strictEqual(approvedJson.request.status, 'APPROVED');

    // 4. Dept Head submits leave -> Dept Head blocked from self-approval (403), Admin approves (200)
    const headLeaveRes = await fetch(`${baseUrl}/employee/leave/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${headToken}`,
        'Idempotency-Key': `head-lv-${suffix}`,
      },
      body: JSON.stringify({ startDate: '2027-03-01', endDate: '2027-03-02', reason: 'Head leave' }),
    });
    const headLeave = await headLeaveRes.json();
    assert.strictEqual(headLeaveRes.status, 200);

    const headSelfApprove = await fetch(
      `${baseUrl}/employee/department/leave/${encodeURIComponent(headLeave.submittedRequestId)}/status`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${headToken}` },
        body: JSON.stringify({ status: 'APPROVED' }),
      }
    );
    assert.strictEqual(headSelfApprove.status, 403);

    const adminApproveHeadLeave = await fetch(
      `${baseUrl}/admin/leave/requests/${encodeURIComponent(headLeave.submittedRequestId)}/status`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ status: 'APPROVED', decisionReason: 'Approved by HR Admin' }),
      }
    );
    const adminApprovedJson = await adminApproveHeadLeave.json();
    assert.strictEqual(adminApproveHeadLeave.status, 200);
    assert.strictEqual(adminApprovedJson.data.status, 'APPROVED');

    // 5. Admin controls Department Head attendance -> 201; Admin blocked from marking team employee attendance -> 403
    const adminMarkHeadAtt = await fetch(`${baseUrl}/admin/attendance/check-in`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ employeeId: testHeadSerial, date: '2027-01-15', status: 'Present', checkIn: '08:10' }),
    });
    assert.strictEqual(adminMarkHeadAtt.status, 201);

    const adminBlockedTeamAtt = await fetch(`${baseUrl}/admin/attendance/check-in`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ employeeId: deptEmp.id, date: '2027-01-15', status: 'Present' }),
    });
    assert.strictEqual(adminBlockedTeamAtt.status, 403);
  });
});
