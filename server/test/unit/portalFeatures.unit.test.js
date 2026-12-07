import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { resolveEmployeeIdFromRequest } from '../../src/controllers/auth/auth.controller.js';
import { ensureSchemaReady } from '../../src/database/schemaBootstrapper.js';
import { EmployeeModel } from '../../src/models/employee/employee.model.js';
import { ApplicationModel } from '../../src/models/recruitment/application.model.js';
import { EnquiryModel } from '../../src/models/public/enquiry.model.js';
import { NotificationModel } from '../../src/models/notification/notification.model.js';
import { JobPostingModel } from '../../src/models/recruitment/jobPosting.model.js';
import { JWT_SECRET } from '../../src/config/jwt.js';
import { isPasswordHashed, verifyPassword } from '../../src/utils/password.js';
import { queryOne, closePool } from '../../src/config/db.js';
import { ApplicationService } from '../../src/services/client/application.service.js';
import { EnquiryService } from '../../src/services/client/enquiry.service.js';

describe('Portal Features Unit Tests (MySQL)', () => {
  const createdEmployeeIds = [];
  const createdEnquiryTickets = [];
  const createdAppIds = [];
  const createdNotifIds = [];
  const createdJobIds = [];

  before(async () => {
    await ensureSchemaReady();
  });

  after(async () => {
    await closePool();
  });

  afterEach(async () => {
    for (const id of createdEmployeeIds.splice(0)) {
      await EmployeeModel.delete(id);
    }
    for (const ticket of createdEnquiryTickets.splice(0)) {
      await EnquiryModel.deleteByTicket(ticket);
    }
    for (const ref of createdAppIds.splice(0)) {
      await ApplicationModel.deleteByReference(ref);
    }
    for (const jobId of createdJobIds.splice(0)) {
      await JobPostingModel.delete(jobId);
    }
    for (const notifId of createdNotifIds.splice(0)) {
      await NotificationModel.delete(notifId);
    }
  });

  describe('resolveEmployeeIdFromRequest', () => {
    it('enforces authenticated user identity for non-admin tokens (IDOR guard)', () => {
      const req = {
        user: { id: 'HD-IT-001', role: 'DEPARTMENT_HEAD' },
        query: { employeeId: 'T2323' },
      };
      assert.strictEqual(resolveEmployeeIdFromRequest(req), 'HD-IT-001');
    });

    it('extracts employee id from Bearer JWT token', () => {
      const token = jwt.sign({ id: 'HD-IT-001', role: 'DEPARTMENT_HEAD' }, JWT_SECRET);
      const req = { query: {}, headers: { authorization: `Bearer ${token}` } };
      assert.strictEqual(resolveEmployeeIdFromRequest(req), 'HD-IT-001');
    });

    it('extracts employee id from hrms_token cookie', () => {
      const token = jwt.sign({ id: '2121', role: 'DEPARTMENT_HEAD' }, JWT_SECRET);
      const req = { query: {}, headers: { cookie: `other=1; hrms_token=${token}` } };
      assert.strictEqual(resolveEmployeeIdFromRequest(req), '2121');
    });
  });

  describe('EmployeeModel.create & update', () => {
    it('persists portalRole, DEPARTMENT_HEAD role, bcrypt password, and mustChangePassword in MySQL', async () => {
      const testId = `UNIT-HEAD-${Date.now()}`;
      createdEmployeeIds.push(testId);

      const created = await EmployeeModel.create({
        id: testId,
        name: 'Unit Test Head',
        email: `unit.head.${Date.now()}@test.et`,
        department: 'Software & Systems Engineering',
        portalRole: 'Head of Department',
        temporaryPassword: 'TempPassword123!',
      });

      assert.strictEqual(created.role, 'DEPARTMENT_HEAD');
      assert.strictEqual(created.portalRole, 'Head of Department');
      assert.strictEqual(created.mustChangePassword, true);

      const uRow = await queryOne('SELECT password_hash FROM users WHERE user_id = ?', [created.userId]);
      assert.ok(isPasswordHashed(uRow.password_hash));
      assert.ok(verifyPassword('TempPassword123!', uRow.password_hash));

      const updated = await EmployeeModel.update(testId, {
        portalRole: 'Employee',
        temporaryPassword: 'ResetPassword123!',
      });
      assert.strictEqual(updated.role, 'EMPLOYEE');

      const uRow2 = await queryOne('SELECT password_hash FROM users WHERE user_id = ?', [created.userId]);
      assert.ok(isPasswordHashed(uRow2.password_hash));
      assert.ok(verifyPassword('ResetPassword123!', uRow2.password_hash));
    });
  });

  describe('ApplicationService.submitApplication', () => {
    it('allows first application and rejects duplicate for same vacancy', async () => {
      const uniqueEmail = `unit.app.${Date.now()}@test.et`;
      const uniqueNatId = String(Math.floor(1000000000 + Math.random() * 8999999999));

      const job = await JobPostingModel.save({
        id: `JOB-U-${Date.now()}`,
        title: 'QA Engineer Unit',
        department: 'Cybersecurity & Quality Assurance',
        deadline: '2026-12-31',
        status: 'OPEN',
      });
      createdJobIds.push(job.id);

      const first = await ApplicationService.submitApplication({
        jobId: job.id,
        fullName: 'Unit Applicant',
        nationalId: uniqueNatId,
        email: uniqueEmail,
        phone: '+251911000000',
      });
      createdAppIds.push(first.referenceNumber);
      assert.ok(first.referenceNumber);

      await assert.rejects(
        () =>
          ApplicationService.submitApplication({
            jobId: job.id,
            fullName: 'Unit Applicant',
            nationalId: uniqueNatId,
            email: uniqueEmail,
            phone: '+251911000000',
          }),
        (err) => err.statusCode === 409 && /already submitted/i.test(err.message)
      );
    });
  });

  describe('EnquiryService.submitEnquiry', () => {
    it('routes enquiry to selected directorate Department Head and logs notification', async () => {
      const beforeIds = new Set((await NotificationModel.getAll()).map((n) => n.id));
      const res = await EnquiryService.submitEnquiry({
        fullName: 'Unit Citizen',
        email: 'unit.citizen@test.et',
        phone: '+251911223344',
        department: 'Cybersecurity & Quality Assurance',
        subject: 'Unit Enquiry Subject',
        message: 'Unit enquiry body message',
      });
      createdEnquiryTickets.push(res.ticketId);

      const newNotifs = (await NotificationModel.getAll()).filter((n) => !beforeIds.has(n.id));
      newNotifs.forEach((n) => createdNotifIds.push(n.id));

      assert.strictEqual(res.targetHeadId, '2121');
      assert.strictEqual(res.targetHeadName, 'Tsedeke Wondimu');
      assert.ok(
        newNotifs.some(
          (n) => n.ticketId === res.ticketId && n.targetEmployeeId === '2121' && n.type === 'enquiry'
        )
      );
    });
  });
});
