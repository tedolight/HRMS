import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { dataStore } from '../../src/database/dataStore.js';

describe('Auth Unit Tests', () => {
  it('should authenticate valid admin demo user', () => {
    const admin = dataStore.findAdminUser('admin@hadiya.gov.et', 'HRMS-demo-2026');
    assert.ok(admin, 'Admin user should be found');
    assert.strictEqual(admin.email, 'admin@hadiya.gov.et');
  });

  it('should reject invalid admin credentials', () => {
    const badAdmin = dataStore.findAdminUser('admin@hadiya.gov.et', 'wrong-pass');
    assert.strictEqual(badAdmin, undefined);
  });

  it('should authenticate valid employee user with demo password', () => {
    const emp = dataStore.findEmployeeUser('T2323', 'HRMS-demo-2026');
    assert.ok(emp, 'Employee user should be found');
    assert.strictEqual(emp.serialNumber, 'T2323');
    assert.strictEqual(emp.role, 'EMPLOYEE');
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
