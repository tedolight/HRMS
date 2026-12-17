import bcrypt from 'bcryptjs';
import { getPool, isDbConnected } from '../../config/db.js';

export async function upsertHeadUser(emp) {
  if (!isDbConnected() || !emp?.id || !emp?.email) return;
  const hash = emp.passwordHash || '';
  if (!hash) return;
  await getPool().execute(
    `INSERT INTO head_users (id, name, email, password_hash, role, department, contact_email, must_change_password, password_changed_at)
     VALUES (?, ?, ?, ?, 'HEAD_DEPARTMENT', ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       name = VALUES(name),
       email = VALUES(email),
       password_hash = VALUES(password_hash),
       department = VALUES(department),
       contact_email = VALUES(contact_email),
       must_change_password = VALUES(must_change_password),
       password_changed_at = VALUES(password_changed_at)`,
    [
      String(emp.id),
      String(emp.name || 'Head Department'),
      String(emp.email).trim().toLowerCase(),
      hash,
      String(emp.department || 'Executive Governance'),
      String(emp.email).trim().toLowerCase(),
      emp.mustChangePassword ? 1 : 0,
      emp.passwordChangedAt || null,
    ]
  );
}

export async function findHeadUserByIdentifier(identifier, password) {
  if (!isDbConnected()) return null;
  const clean = String(identifier || '').trim().toLowerCase();
  if (!clean || !password) return null;
  const [[row]] = await getPool().execute(
    `SELECT * FROM head_users WHERE LOWER(id) = ? OR LOWER(email) = ? LIMIT 1`,
    [clean, clean]
  );
  if (!row || !row.password_hash) return null;
  if (!bcrypt.compareSync(password, row.password_hash)) return null;
  return row;
}

export async function listHeadUsers() {
  if (!isDbConnected()) return [];
  const [rows] = await getPool().execute(
    `SELECT id, name, email, role, department, contact_email, phone, created_at FROM head_users ORDER BY created_at DESC`
  );
  return rows;
}
