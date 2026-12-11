import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:3000/api';

describe('Public Client Portal API Integration Tests', () => {
  it('GET /client - should return public services index overview', async () => {
    const res = await fetch(`${BASE_URL}/client`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(data.data.endpoints);
  });

  it('GET /client/vacancies - should return published job opportunities', async () => {
    const res = await fetch(`${BASE_URL}/client/vacancies`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data?.vacancies || data.data || data));
  });

  it('POST /client/applications - should register candidate job application', async () => {
    const res = await fetch(`${BASE_URL}/client/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Ephrem Tadesse',
        email: 'ephrem.tadesse@example.com',
        phone: '0911234567',
        nationalId: '9876543210',
        jobId: 'JOB-001',
        coverLetter: 'Applying with 5 years experience in civil service systems.',
      }),
    });
    const data = await res.json();
    assert.ok([200, 201].includes(res.status), `Status was ${res.status}`);
    assert.strictEqual(data.success, true);
    assert.ok(data.data.referenceNumber, 'Application reference must be returned');
  });

  it('GET /client/documents - should list official public documents & forms', async () => {
    const res = await fetch(`${BASE_URL}/client/documents`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data?.documents || data.data || data));
  });

  it('GET /client/public-services - should return available citizen public services', async () => {
    const res = await fetch(`${BASE_URL}/client/public-services`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data?.services || data.data || data));
  });

  it('GET /client/news - should return departmental news and press releases', async () => {
    const res = await fetch(`${BASE_URL}/client/news`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(data.data?.news || data.data || data));
  });

  it('POST /client/enquiries - should register citizen enquiry ticket', async () => {
    const res = await fetch(`${BASE_URL}/client/enquiries`, {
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
    assert.ok(data.data.ticketId, 'Enquiry ticketId must be returned');
  });

  it('GET /client/portal/summary - should return zonal indicators and statistics', async () => {
    const res = await fetch(`${BASE_URL}/client/portal/summary`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(typeof data.data.openVacancies === 'number');
  });
});
