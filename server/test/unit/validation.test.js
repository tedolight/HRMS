import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { closePool, getPool } from '../../src/config/db.js';
import { dataStore } from '../../src/models/dataStore.js';
import { shiftDate } from '../../src/utils/leaveDates.js';
import { createEmployee } from '../../src/controllers/admin/employee.controller.js';
import { createJobGrade, updateJobGrade } from '../../src/controllers/admin/grade.controller.js';
import { createDepartment } from '../../src/controllers/admin/department.controller.js';
import { updateLeaveStatus } from '../../src/controllers/admin/leave.controller.js';
import { checkIn } from '../../src/controllers/admin/attendance.controller.js';
import {
  createAnnouncement,
  createDocument,
  createOrUpdateService,
  createReport,
} from '../../src/controllers/admin/communication.controller.js';
import {
  createDepartmentEmployee,
  updateDepartmentLeaveStatus,
} from '../../src/controllers/employee/department.controller.js';
import { updateHeadDepartmentLeaveStatus } from '../../src/controllers/employee/headDepartment.controller.js';
import { adminLogin } from '../../src/controllers/admin/auth.controller.js';
import { login as portalLogin, changePassword } from '../../src/controllers/auth/auth.controller.js';
import { registerApplicant, loginApplicant } from '../../src/controllers/client/applicantAuth.controller.js';
import { submitApplication } from '../../src/controllers/client/application.controller.js';
import { submitEnquiry } from '../../src/controllers/client/enquiry.controller.js';

after(async () => {
  await closePool().catch(() => {});
});

function mockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    cookie() {
      return this;
    },
    clearCookie() {
      return this;
    },
    set() {
      return this;
    },
  };
  return res;
}

describe('Deep Input Validation Tests', () => {
  describe('Auth & Account Validation', () => {
    it('rejects empty or invalid portal login payloads', async () => {
      for (const body of [{}, { identifier: '   ', password: 'secret' }, { identifier: 'u1', password: '' }]) {
        const res = mockRes();
        await portalLogin({ body }, res);
        assert.equal(res.statusCode, 400);
      }
    });

    it('rejects invalid password change payloads', async () => {
      const reqBase = { account: { id: 'T2323' }, session: { portal: 'employee' } };
      for (const body of [
        {},
        { currentPassword: 'old', newPassword: 'short' },
        { currentPassword: 'old', newPassword: 'a'.repeat(73) },
      ]) {
        const res = mockRes();
        await changePassword({ ...reqBase, body }, res);
        assert.equal(res.statusCode, 400);
      }
    });

    it('rejects invalid applicant registration and login payloads', async () => {
      for (const body of [
        { fullName: '', email: 'a@b.com', password: 'password123' },
        { fullName: 'Test', email: 'not-an-email', password: 'password123' },
        { fullName: 'Test', email: 'a@b.com', password: '123' },
      ]) {
        const res = mockRes();
        await registerApplicant({ body }, res);
        assert.equal(res.statusCode, 400);
      }

      const loginRes = mockRes();
      await loginApplicant({ body: { email: '', password: '' } }, loginRes);
      assert.equal(loginRes.statusCode, 400);
    });

    it('rejects empty admin login credentials', async () => {
      const res = mockRes();
      await adminLogin({ body: { email: '', password: '' } }, res);
      assert.equal(res.statusCode, 400);
    });
  });

  describe('Job Grade & Employee Registration Validation', () => {
    it('rejects invalid job grade names and salaries', async () => {
      for (const body of [
        { name: '', salary: 10000 },
        { name: '   ', salary: 10000 },
        { name: 'x'.repeat(101), salary: 10000 },
        { name: 'Grade V', salary: 'not-a-number' },
        { name: 'Grade V', salary: '' },
        { name: 'Grade V', salary: 99999999999 },
      ]) {
        const res = mockRes();
        await createJobGrade({ body }, res);
        assert.equal(res.statusCode, 400);
      }

      const updateRes = mockRes();
      await updateJobGrade({ params: { id: '1' }, body: { salary: 'bad' } }, updateRes);
      assert.equal(updateRes.statusCode, 400);
    });

    it('rejects employee registration with missing fields, missing grades, invalid grade, or zero salary', async (t) => {
      const previous = dataStore.data;
      t.after(() => { dataStore.data = previous; });
      t.mock.method(dataStore, 'save', () => {});
      t.mock.method(dataStore, 'change', async (fn) => fn());

      // Missing mandatory fields
      const missingRes = mockRes();
      await createEmployee({ body: { name: 'Jane' } }, missingRes);
      assert.equal(missingRes.statusCode, 400);

      // No grades exist in system -> 400 (mock empty job_grades query)
      const pool = getPool();
      t.mock.method(pool, 'query', async () => [[]]);
      const noGradeRes = mockRes();
      await createEmployee(
        { body: { name: 'Jane', email: 'jane@example.com', department: 'IT', grade: 'Grade II', basicSalary: 11200 } },
        noGradeRes
      );
      assert.equal(noGradeRes.statusCode, 400);

      // Grade exists with 0 salary -> 400
      t.mock.method(pool, 'query', async () => [[{ id: '1', name: 'Grade Zero', salary: 0, numeric_id: 1 }]]);
      const zeroSalaryRes = mockRes();
      await createEmployee(
        { body: { name: 'Jane', email: 'jane@example.com', department: 'IT', grade: 'Grade Zero', basicSalary: 0 } },
        zeroSalaryRes
      );
      assert.equal(zeroSalaryRes.statusCode, 400);

      // Invalid grade name when grades exist -> 400
      const badGradeRes = mockRes();
      await createEmployee(
        { body: { name: 'Jane', email: 'jane@example.com', department: 'IT', grade: '__NON_EXISTENT_GRADE__' } },
        badGradeRes
      );
      assert.equal(badGradeRes.statusCode, 400);
    });
  });

  describe('Department Validation', () => {
    it('rejects empty department name, duplicate name, and cross-department head assignment', async (t) => {
      const previous = dataStore.data;
      t.after(() => { dataStore.data = previous; });
      t.mock.method(dataStore, 'save', () => {});

      const emptyRes = mockRes();
      await createDepartment({ body: { name: '   ' } }, emptyRes);
      assert.equal(emptyRes.statusCode, 400);

      dataStore.data = {
        ...previous,
        departments: [
          { id: '1', name: 'Engineering', headId: '' },
          { id: '2', name: 'Finance', headId: '' },
        ],
        employees: [
          { id: 'E1', name: 'Emp One', department: 'Finance', departmentId: '2', role: 'EMPLOYEE' },
        ],
      };

      assert.throws(() => dataStore.addDepartment({ name: 'engineering' }), { status: 409 });
      assert.throws(() => dataStore.addDepartment({ name: 'New Dept', headId: 'E1' }), { status: 400 });
      assert.throws(() => dataStore.updateDepartment('1', { headId: 'E1' }), { status: 400 });
    });
  });

  describe('Leave Submission & Hierarchy Validation (Employee -> Team Leader -> Admin)', () => {
    it('enforces Employee -> Team Leader and Team Leader -> Admin approval rules', async (t) => {
      const previous = dataStore.data;
      t.after(() => { dataStore.data = previous; });
      t.mock.method(dataStore, 'save', () => {});
      t.mock.method(dataStore, 'change', async (fn) => fn());

      dataStore.data = {
        ...previous,
        departments: [
          { id: '1', name: 'Software Engineering', headId: 'TL-1' },
          { id: '2', name: 'Finance', headId: 'TL-2' },
        ],
        employees: [
          { id: 'EMP-1', name: 'Emp One', department: 'Software Engineering', departmentId: '1', role: 'EMPLOYEE', portalRole: 'Employee' },
          { id: 'EMP-2', name: 'Emp Two', department: 'Finance', departmentId: '2', role: 'EMPLOYEE', portalRole: 'Employee' },
          { id: 'TL-1', name: 'Leader One', department: 'Software Engineering', departmentId: '1', role: 'DEPARTMENT_HEAD', portalRole: 'Team Leader' },
          { id: 'TL-2', name: 'Leader Two', department: 'Finance', departmentId: '2', role: 'DEPARTMENT_HEAD', portalRole: 'Team Leader' },
          { id: 'HD-1', name: 'Head Dept', department: 'Executive', role: 'HEAD_DEPARTMENT', portalRole: 'Head Department' },
        ],
        leaveRequests: [],
        notifications: [],
        leaveSettings: { defaultEntitlement: '90', maxBalance: '90', dayCounting: 'calendar', noticeDays: '0' },
      };

      const { today, period } = dataStore.getEmployeeLeave('EMP-1');
      const startDate = today === period.end ? period.nextStart : today;

      // Invalid leave inputs
      assert.throws(() => dataStore.submitEmployeeLeaveRequest('EMP-1', { startDate: '2026-99-99', endDate: startDate, reason: 'Ok' }), { status: 400 });
      assert.throws(() => dataStore.submitEmployeeLeaveRequest('EMP-1', { startDate, endDate: shiftDate(startDate, -1), reason: 'Ok' }), { status: 400 });
      assert.throws(() => dataStore.submitEmployeeLeaveRequest('EMP-1', { startDate, endDate: startDate, reason: '' }), { status: 400 });
      assert.throws(() => dataStore.submitEmployeeLeaveRequest('EMP-1', { startDate, endDate: startDate, reason: 'x'.repeat(1001) }), { status: 400 });

      // Employee submits leave -> routed to DEPARTMENT_HEAD (Team Leader)
      const empSub = dataStore.submitEmployeeLeaveRequest('EMP-1', {
        startDate,
        endDate: startDate,
        reason: 'Medical checkup',
      });
      const empReq = dataStore.getLeaveRequestById(empSub.submittedRequestId);
      assert.equal(empReq.approverRole, 'DEPARTMENT_HEAD');

      // Overlapping dates -> 409
      assert.throws(
        () => dataStore.submitEmployeeLeaveRequest('EMP-1', { startDate, endDate: startDate, reason: 'Duplicate' }),
        { status: 409 }
      );

      // Admin CANNOT approve/reject an Employee leave request -> 403
      await assert.rejects(
        () => updateLeaveStatus({ params: { id: empReq.id }, body: { status: 'APPROVED' }, account: { id: 'ADM-1', name: 'Admin' } }, mockRes()),
        { status: 403 }
      );

      // Team Leader from ANOTHER department CANNOT approve EMP-1 -> 403
      await assert.rejects(
        () => updateDepartmentLeaveStatus({ params: { id: empReq.id }, body: { status: 'APPROVED' }, account: { id: 'TL-2' } }, mockRes()),
        { status: 403 }
      );

      // Team Leader invalid status / non-string reason -> 400
      const badStatusRes = mockRes();
      await updateDepartmentLeaveStatus({ params: { id: empReq.id }, body: { status: 'PENDING' }, account: { id: 'TL-1' } }, badStatusRes);
      assert.equal(badStatusRes.statusCode, 400);

      const badReasonRes = mockRes();
      await updateDepartmentLeaveStatus({ params: { id: empReq.id }, body: { status: 'REJECTED', decisionReason: 123 }, account: { id: 'TL-1' } }, badReasonRes);
      assert.equal(badReasonRes.statusCode, 400);

      // Own Team Leader TL-1 approves EMP-1 -> 200
      const tlOkRes = mockRes();
      await updateDepartmentLeaveStatus({ params: { id: empReq.id }, body: { status: 'APPROVED', decisionReason: 'Verified' }, account: { id: 'TL-1' } }, tlOkRes);
      assert.equal(tlOkRes.statusCode, 200);
      assert.equal(tlOkRes.body.request.status, 'APPROVED');

      // Team Leader TL-1 submits leave -> routed to ADMIN
      const tlSub = dataStore.submitEmployeeLeaveRequest('TL-1', {
        startDate,
        endDate: startDate,
        reason: 'Annual leave',
      });
      const tlReq = dataStore.getLeaveRequestById(tlSub.submittedRequestId);
      assert.equal(tlReq.approverRole, 'ADMIN');

      // Admin approves Team Leader leave -> 200
      const adminOkRes = mockRes();
      await updateLeaveStatus({ params: { id: tlReq.id }, body: { status: 'APPROVED', decisionReason: 'Approved by Admin' }, account: { id: 'ADM-1', name: 'Super Admin' } }, adminOkRes);
      assert.equal(adminOkRes.statusCode, 200);
      assert.equal(adminOkRes.body.data.status, 'APPROVED');

      // Head Department cannot approve Employee leave -> 403
      await assert.rejects(
        () => updateHeadDepartmentLeaveStatus({ params: { id: empReq.id }, body: { status: 'APPROVED' }, account: { id: 'HD-1' } }, mockRes()),
        { status: 403 }
      );
    });
  });

  describe('Team Leader Employee Creation, Attendance, & Communication Validation', () => {
    it('rejects invalid Team Leader employee creation payloads', async () => {
      const missingRes = mockRes();
      await createDepartmentEmployee({ account: { id: 'TL-1' }, body: { fullName: '' } }, missingRes);
      assert.equal(missingRes.statusCode, 400);

      const shortPassRes = mockRes();
      await createDepartmentEmployee(
        { account: { id: 'TL-1' }, body: { fullName: 'Test', email: 't@e.com', temporaryPassword: '123' } },
        shortPassRes
      );
      assert.equal(shortPassRes.statusCode, 400);
    });

    it('rejects missing required fields in attendance and communications', async () => {
      const attRes = mockRes();
      await checkIn({ body: {} }, attRes);
      assert.equal(attRes.statusCode, 400);

      const annRes = mockRes();
      await createAnnouncement({ body: { title: 'Only title' } }, annRes);
      assert.equal(annRes.statusCode, 400);

      const docRes = mockRes();
      await createDocument({ body: {} }, docRes);
      assert.equal(docRes.statusCode, 400);

      const svcRes = mockRes();
      await createOrUpdateService({ body: {} }, svcRes);
      assert.equal(svcRes.statusCode, 400);

      const repRes = mockRes();
      await createReport({ body: {} }, repRes);
      assert.equal(repRes.statusCode, 400);
    });
  });

  describe('Head Department & Client Public Portal Validation', () => {
    it('rejects invalid Head Department leave decision inputs', async () => {
      const badStatus = mockRes();
      await updateHeadDepartmentLeaveStatus({ params: { id: 'LV-1' }, body: { status: 'PENDING' }, account: { id: 'HD-1' } }, badStatus);
      assert.equal(badStatus.statusCode, 400);

      const badReason = mockRes();
      await updateHeadDepartmentLeaveStatus({ params: { id: 'LV-1' }, body: { status: 'REJECTED', decisionReason: 999 }, account: { id: 'HD-1' } }, badReason);
      assert.equal(badReason.statusCode, 400);
    });

    it('rejects invalid client job application and enquiry submissions', async () => {
      const appRes = mockRes();
      await submitApplication({ body: {}, account: { id: 'APP-1', email: 'app@example.com' } }, appRes);
      assert.equal(appRes.statusCode, 400);

      const enqRes = mockRes();
      await submitEnquiry({ body: {} }, enqRes);
      assert.equal(enqRes.statusCode, 400);
    });
  });
});
