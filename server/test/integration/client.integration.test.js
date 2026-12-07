import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from '../helpers/testServer.js';
import { ApplicationModel } from '../../src/models/recruitment/application.model.js';
import { EnquiryModel } from '../../src/models/public/enquiry.model.js';
import { NotificationModel } from '../../src/models/notification/notification.model.js';

describe('Public Client Portal API Integration Tests (MySQL)', () => {
  let baseUrl;
  let closeServer;
  const createdAppIds = [];
  const createdEnquiryTickets = [];
  let notifIdsBefore = new Set();

  before(async () => {
    const srv = await startTestServer();
    baseUrl = srv.baseUrl;
    closeServer = srv.close;
    notifIdsBefore = new Set((await NotificationModel.getAll()).map((n) => n.id));
  });

  after(async () => {
    for (const ref of createdAppIds) {
      await ApplicationModel.deleteByReference(ref);
    }
    for (const ticket of createdEnquiryTickets) {
      await EnquiryModel.deleteByTicket(ticket);
    }
    const allNotifs = await NotificationModel.getAll();
    for (const n of allNotifs) {
      if (!notifIdsBefore.has(n.id)) {
        await NotificationModel.delete(n.id);
      }
    }
    await closeServer?.();
  });

  it('GET /client - should return public services index overview', async () => {
    const res = await fetch(`${baseUrl}/client`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(data.data.endpoints);
  });

  it('GET /client/vacancies - should return published job opportunities', async () => {
    const res = await fetch(`${baseUrl}/client/vacancies`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data?.vacancies || data.data || data));
  });

  it('POST /client/applications - should register candidate job application in MySQL', async () => {
    const uniqueSuffix = Date.now();
    const vacanciesRes = await fetch(`${baseUrl}/client/vacancies`);
    const vacanciesData = await vacanciesRes.json();
    const openVacancy = (vacanciesData.data || []).find((v) => v.status === 'OPEN') || vacanciesData.data?.[0];
    assert.ok(openVacancy, 'At least one open vacancy must exist in MySQL');

    const res = await fetch(`${baseUrl}/client/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Ephrem Tadesse',
        email: `ephrem.${uniqueSuffix}@example.com`,
        phone: '0911234567',
        nationalId: String(uniqueSuffix).slice(-10),
        jobId: openVacancy.id,
        coverNote: 'Applying with 5 years experience in civil service systems.',
      }),
    });
    const data = await res.json();
    assert.ok([200, 201].includes(res.status), `Status was ${res.status}: ${data.message}`);
    assert.strictEqual(data.success, true);
    assert.ok(data.data.referenceNumber);
    createdAppIds.push(data.data.referenceNumber);
  });

  it('GET /client/documents - should list official public documents & forms', async () => {
    const res = await fetch(`${baseUrl}/client/documents`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data?.documents || data.data || data));
  });

  it('GET /client/public-services - should return available citizen public services', async () => {
    const res = await fetch(`${baseUrl}/client/public-services`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data?.services || data.data || data));
  });

  it('GET /client/news - should return departmental news and press releases', async () => {
    const res = await fetch(`${baseUrl}/client/news`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data?.news || data.data || data));
  });

  it('POST /client/enquiries - should register citizen enquiry ticket in MySQL', async () => {
    const res = await fetch(`${baseUrl}/client/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Marta Worku',
        email: 'marta.worku@example.com',
        phone: '+251 92 987 6543',
        departmentId: 5,
        subject: 'General Inquiry on Public Digital Services',
        message: 'Requesting clarification regarding digital service registration requirements.',
      }),
    });
    const data = await res.json();
    assert.ok([200, 201].includes(res.status));
    assert.strictEqual(data.success, true);
    assert.ok(data.data.ticketId);
    createdEnquiryTickets.push(data.data.ticketId);
  });

  it('GET /client/portal/summary - should return zonal indicators and statistics', async () => {
    const res = await fetch(`${baseUrl}/client/portal/summary`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(typeof data.data.openVacancies === 'number');
  });
});
