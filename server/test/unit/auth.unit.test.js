import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ensureSchemaReady } from '../../src/database/schemaBootstrapper.js';
import { UserModel } from '../../src/models/auth/user.model.js';
import { EmployeeModel } from '../../src/models/employee/employee.model.js';
import { queryOne, closePool } from '../../src/config/db.js';
import { isPasswordHashed, verifyPassword } from '../../src/utils/password.js';

describe('Auth Unit Tests (MySQL Schema)', () => {
  const uniqueEmail = `unit.auth.${Date.now()}@test.et`;
  const uniqueSerial = `UNIT-AUTH-${Date.now()}`;

  before(async () => {
    await ensureSchemaReady();
    await EmployeeModel.create({
      id: uniqueSerial,
      name: 'Unit Auth Employee',
      email: uniqueEmail,
      department: 'Cybersecurity & Quality Assurance',
      portalRole: 'Employee',
      temporaryPassword: 'TempAuth123!',
    });
  });

  after(async () => {
    await EmployeeModel.delete(uniqueSerial);
    await closePool();
  });

  it('should authenticate valid admin user from MySQL users table', async () => {
    const admin = await UserModel.findAdminByCredentials('admin@hadiya.gov.et', 'HRMS-demo-2026');
    assert.ok(admin, 'Admin user should be found');
    assert.strictEqual(admin.email, 'admin@hadiya.gov.et');
    assert.strictEqual(admin.role, 'HR_MANAGER');
    assert.strictEqual(admin.password, undefined);
  });

  it('should reject invalid admin credentials', async () => {
    const badAdmin = await UserModel.findAdminByCredentials('admin@hadiya.gov.et', 'wrong-pass');
    assert.strictEqual(badAdmin, null);
  });

  it('should authenticate valid employee user from MySQL employees + users', async () => {
    const emp = await UserModel.findEmployeeByCredentials(uniqueSerial, 'TempAuth123!');
    assert.ok(emp, 'Employee user should be found');
    assert.strictEqual(emp.serialNumber, uniqueSerial);
    assert.strictEqual(emp.role, 'EMPLOYEE');
  });

  it('should reject non-existent employee identifier', async () => {
    const notFound = await UserModel.findEmployeeByCredentials('nonexistent_id_9999', 'TempAuth123!');
    assert.strictEqual(notFound, null);
  });

  it('should update employee password with bcrypt hash in MySQL and reject old password', async () => {
    const updated = await UserModel.updateEmployeePassword(uniqueSerial, 'NewPass123!');
    assert.ok(updated, 'Password update should succeed');
    assert.strictEqual(updated.mustChangePassword, false);
    assert.ok(updated.passwordChangedAt, 'Password changed timestamp should be set');

    const userRow = await queryOne(
      'SELECT u.password_hash FROM users u INNER JOIN employees e ON e.user_id = u.user_id WHERE e.employee_serial_no = ?',
      [uniqueSerial]
    );
    assert.ok(isPasswordHashed(userRow.password_hash), 'Stored password must be bcrypt-hashed');
    assert.ok(verifyPassword('NewPass123!', userRow.password_hash));
    assert.strictEqual(await UserModel.findEmployeeByCredentials(uniqueSerial, 'TempAuth123!'), null);
  });
});
