import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { getPool } from '../../src/config/db.js';
import { findAdminUser } from '../../src/models/auth/user.model.js';
import { dataStore } from '../../src/models/dataStore.js';

const adminRecord = {
  id: 'test-admin', email: 'admin@hadiya.gov.et', passwordHash: bcrypt.hashSync('admin-fixture', 4),
};

describe('Auth Unit Tests', () => {
  let original;
  beforeEach(t => {
    original = dataStore.data;
    dataStore.data = { employees: [{ id: 'T2323', email: 'tiblet', password: 'employee-fixture' }] };
    t.mock.method(dataStore, 'save', () => {});
  });
  afterEach(() => { dataStore.data = original; });

  it('authenticates an admin against the database with a normalized email', async t => {
    t.mock.method(getPool(), 'execute', async (sql, params) => {
      assert.match(sql, /FROM admin_users WHERE email = \?/);
      assert.deepEqual(params, [adminRecord.email]);
      return [[adminRecord]];
    });
    const admin = await findAdminUser(' ADMIN@HADIYA.GOV.ET ', 'admin-fixture');
    assert.equal(admin?.email, adminRecord.email);
  });

  it('rejects an admin password that does not match the database hash', async t => {
    t.mock.method(getPool(), 'execute', async () => [[adminRecord]]);
    assert.equal(await findAdminUser(adminRecord.email, 'wrong-pass'), undefined);
    assert.equal(await findAdminUser(adminRecord.email, 'HRMS-demo-2026'), undefined);
  });

  it('rejects a legacy JSON admin when the database has no matching record', async t => {
    dataStore.data.adminUsers = [adminRecord];
    t.mock.method(getPool(), 'execute', async () => [[]]);
    assert.equal(await findAdminUser(adminRecord.email, 'admin-fixture'), undefined);
  });

  it('should authenticate the employee with their own password', () => {
    const emp = dataStore.findEmployeeUser('T2323', 'employee-fixture');
    assert.ok(emp, 'Employee user should be found');
    assert.strictEqual(emp.serialNumber, 'T2323');
    assert.strictEqual(emp.role, 'EMPLOYEE');
  });

  it('rejects the legacy shared employee password', () => {
    assert.equal(dataStore.findEmployeeUser('tiblet', 'HRMS-demo-2026'), null);
  });

  it('hashes legacy passwords without changing which password works', () => {
    dataStore.hashLegacyPasswords();
    for (const user of dataStore.data.employees) {
      assert.equal(user.password, undefined);
      assert.ok(user.passwordHash);
    }
    assert.ok(dataStore.findEmployeeUser('tiblet', 'employee-fixture'));
  });

  it('should reject non-existent employee identifier', () => {
    const notFound = dataStore.findEmployeeUser('nonexistent_id_9999', 'HRMS-demo-2026');
    assert.strictEqual(notFound, null);
  });

  it('should update employee password successfully', () => {
    const updated = dataStore.updateEmployeePassword('T2323', 'NewPass123!');
    assert.ok(updated, 'Password update should succeed');
    assert.strictEqual(updated.mustChangePassword, false);
    assert.ok(updated.passwordChangedAt, 'Password changed timestamp should be set');
  });
});
