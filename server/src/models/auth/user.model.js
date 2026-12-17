import bcrypt from "bcryptjs";
import { getPool } from "../../config/db.js";

const accountColumns = `id, name, email, role, department, contact_email AS contactEmail,
  phone, password_hash AS passwordHash, password_changed_at AS passwordChangedAt`;

export async function findAdminById(id, connection = getPool()) {
  const [rows] = await connection.execute(
    `SELECT ${accountColumns} FROM admin_users WHERE id = ?`,
    [id],
  );
  return rows[0];
}

export async function findAdminUser(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const [rows] = await getPool().execute(
    `SELECT ${accountColumns} FROM admin_users WHERE email = ?`,
    [normalizedEmail],
  );
  const user = rows[0];
  if (
    user?.email.toLowerCase() === normalizedEmail &&
    (await bcrypt.compare(password, user.passwordHash))
  )
    return user;
}

export async function updateAdminProfile(id, { name, contactEmail, phone }) {
  await getPool().execute(
    "UPDATE admin_users SET name = ?, contact_email = ?, phone = ? WHERE id = ?",
    [name, contactEmail, phone, id],
  );
  return findAdminById(id);
}

export async function updateAdminCredentials(
  connection,
  user,
  { email, passwordHash, passwordChangedAt },
) {
  const [result] = await connection.execute(
    `UPDATE admin_users SET email = ?, password_hash = ?, password_changed_at = ?
     WHERE id = ? AND BINARY password_hash = ?`,
    [email, passwordHash, passwordChangedAt, user.id, user.passwordHash],
  );
  if (result.affectedRows) return findAdminById(user.id, connection);
}
