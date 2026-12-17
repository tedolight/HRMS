import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

export const base = process.env.TEST_API_URL || 'http://localhost:3000/api';
export const adminCredentials = {
  email: process.env.TEST_ADMIN_EMAIL || 'admin@hadiya.gov.et',
  password: process.env.TEST_ADMIN_PASSWORD,
};
export const employeeCredentials = {
  identifier: 'tiblet', portal: 'employee', password: process.env.TEST_EMPLOYEE_PASSWORD,
};

export function post(path, body, cookie) {
  return fetch(base + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
    body: JSON.stringify(body),
  });
}

export async function signIn(portal) {
  let path, credentials;
  if (portal === 'applicant') {
    path = '/client/auth/login';
    credentials = { email: randomUUID() + '@example.test', password: randomUUID() };
    const res = await post('/client/auth/register', { ...credentials, name: 'QA Applicant', phone: '0900000000' });
    assert.equal(res.status, 201);
  } else {
    path = portal === 'admin' ? '/admin/auth/login' : '/auth/login';
    credentials = portal === 'admin' ? adminCredentials : employeeCredentials;
    assert.ok(credentials.password, `Set the TEST_${portal.toUpperCase()}_PASSWORD for the disposable test server.`);
  }
  const res = await post(path, credentials);
  assert.equal(res.status, 200);
  return res.headers.getSetCookie()[0].split(';')[0];
}
