import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { base, signIn, post, adminCredentials } from './session.js';

describe('Portal authentication', () => {
  it('rejects a wrong admin password and an anonymous admin request', async () => {
    const response = await post('/admin/auth/login', { ...adminCredentials, password: 'incorrect' });
    assert.equal(response.status, 401);
    assert.equal(response.headers.get('set-cookie'), null);
    assert.equal((await fetch(base + '/admin/employees')).status, 401);
  });

  it('restores the signed-in admin and revokes the session on logout', async () => {
    const Cookie = await signIn('admin');
    const profile = () => fetch(base + '/admin/auth/me', { headers: { Cookie } });
    const { data } = await (await profile()).json();
    assert.equal(data.email, adminCredentials.email);
    assert.equal(data.passwordHash, undefined);
    assert.equal((await post('/admin/auth/logout', {}, Cookie)).status, 200);
    assert.equal((await profile()).status, 401);
  });

  it('requires a signed-in employee and restores their identity', async () => {
    assert.equal((await fetch(base + '/auth/session')).status, 401);
    const Cookie = await signIn('employee');
    const res = await fetch(base + '/auth/session', { headers: { Cookie } });
    assert.equal((await res.json()).user.id, 'T2323');
    assert.equal((await post('/auth/logout', {}, Cookie)).status, 200);
    assert.equal((await fetch(base + '/auth/session', { headers: { Cookie } })).status, 401);
  });

  it('keeps applicant sessions separate from staff sessions', async () => {
    const Cookie = await signIn('applicant');
    const profile = await fetch(base + '/client/auth/me', { headers: { Cookie } });
    assert.equal((await profile.json()).data.name, 'QA Applicant');
    const token = Cookie.slice(Cookie.indexOf('=') + 1);
    for (const path of ['/admin/employees', '/employee/profile', '/auth/session']) {
      const response = await fetch(base + path, { headers: { Authorization: 'Bearer ' + token } });
      assert.equal(response.status, 401);
    }
    await post('/client/auth/logout', {}, Cookie);
    assert.equal((await fetch(base + '/client/auth/me', { headers: { Cookie } })).status, 401);
  });
});
