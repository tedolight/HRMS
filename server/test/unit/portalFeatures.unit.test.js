import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { resolveEmployeeIdFromRequest } from '../../src/controllers/auth/auth.controller.js';
import { dataStore } from '../../src/database/dataStore.js';
import { ApplicationService } from '../../src/services/client/application.service.js';
import { EnquiryService } from '../../src/services/client/enquiry.service.js';

const JWT_SECRET = process.env.JWT_SECRET || 'hadiya-hrms-unified-secret-key-2026';

describe('Portal Features Unit Tests', () => {
  const createdEmployeeIds = [];
  const createdEnquiryTickets = [];
  const createdAppIds = [];
  const createdNotifIds = [];

  afterEach(() => {
    if (createdEmployeeIds.length) {
      dataStore.data.employees = (dataStore.data.employees || []).filter(
        (e) => !createdEmployeeIds.includes(String(e.id))
      );
      createdEmployeeIds.length = 0;
    }
    if (createdEnquiryTickets.length) {
      dataStore.data.enquiries = (dataStore.data.enquiries || []).filter(
        (e) => !createdEnquiryTickets.includes(e.ticketId)
      );
      createdEnquiryTickets.length = 0;
    }
    if (createdAppIds.length) {
      dataStore.data.applications = (dataStore.data.applications || []).filter(
        (a) => !createdAppIds.includes(a.id)
      );
      createdAppIds.length = 0;
    }
    if (createdNotifIds.length) {
      dataStore.data.notifications = (dataStore.data.notifications || []).filter(
        (n) => !createdNotifIds.includes(n.id)
      );
      createdNotifIds.length = 0;
    }
    dataStore.save();
  });

  describe('resolveEmployeeIdFromRequest', () => {
    it('prefers query.employeeId when present', () => {
      const req = { query: { employeeId: '2121' }, headers: { 'x-employee-id': 'T2323' } };
      assert.strictEqual(resolveEmployeeIdFromRequest(req), '2121');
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

    it('falls back to x-employee-id header and then default T2323', () => {
      assert.strictEqual(
        resolveEmployeeIdFromRequest({ query: {}, headers: { 'x-employee-id': '5601' } }),
        '5601'
      );
      assert.strictEqual(resolveEmployeeIdFromRequest({ query: {}, headers: {} }), 'T2323');
    });
  });

  describe('dataStore.addEmployee & updateEmployee', () => {
    it('persists portalRole, DEPARTMENT_HEAD role, password, and mustChangePassword', () => {
      const testId = `UNIT-HEAD-${Date.now()}`;
      createdEmployeeIds.push(testId);

      const created = dataStore.addEmployee({
        id: testId,
        name: 'Unit Test Head',
        email: `unit.head.${Date.now()}@test.et`,
        department: 'Software Engineering',
        portalRole: 'Head of Department',
        temporaryPassword: 'TempPassword123!',
      });

      assert.strictEqual(created.role, 'DEPARTMENT_HEAD');
      assert.strictEqual(created.portalRole, 'Head of Department');
      assert.strictEqual(created.password, 'TempPassword123!');
      assert.strictEqual(created.mustChangePassword, true);

      const updated = dataStore.updateEmployee(testId, {
        portalRole: 'Employee',
        temporaryPassword: 'ResetPassword123!',
      });
      assert.strictEqual(updated.role, 'EMPLOYEE');
      assert.strictEqual(updated.password, 'ResetPassword123!');
    });
  });

  describe('ApplicationService.submitApplication', () => {
    it('allows first application and rejects duplicate for same vacancy', async () => {
      const uniqueEmail = `unit.app.${Date.now()}@test.et`;
      const uniqueNatId = String(Math.floor(1000000000 + Math.random() * 8999999999));

      const first = await ApplicationService.submitApplication({
        jobId: 'JOB-UNIT-1',
        jobTitle: 'QA Engineer',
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
            jobId: 'JOB-UNIT-1',
            jobTitle: 'QA Engineer',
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
    it('routes enquiry to the selected directorate Department Head and logs notification', () => {
      const beforeIds = new Set((dataStore.getNotifications() || []).map((n) => n.id));
      const res = EnquiryService.submitEnquiry({
        fullName: 'Unit Citizen',
        email: 'unit.citizen@test.et',
        phone: '+251911223344',
        department: 'Cybersecurity & Quality Assurance',
        subject: 'Unit Enquiry Subject',
        message: 'Unit enquiry body message',
      });
      createdEnquiryTickets.push(res.ticketId);

      const newNotifs = (dataStore.getNotifications() || []).filter((n) => !beforeIds.has(n.id));
      newNotifs.forEach((n) => createdNotifIds.push(n.id));

      assert.strictEqual(res.targetHeadId, '2121');
      assert.strictEqual(res.targetHeadName, 'Tsedeke Wondimu');
      assert.ok(
        newNotifs.some(
          (n) =>
            n.ticketId === res.ticketId &&
            n.targetEmployeeId === '2121' &&
            n.type === 'enquiry'
        )
      );
    });
  });
});
