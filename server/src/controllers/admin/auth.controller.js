import bcrypt from 'bcryptjs';
import { getPool } from '../../config/db.js';
import { findAdminUser, updateAdminProfile as saveProfile, updateAdminCredentials as saveCredentials } from '../../models/auth/user.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';
import { createSession, setSessionCookie, startSession } from '../../services/auth/session.js';

function adminProfile({ id, name, email, role, department, contactEmail, phone, passwordChangedAt }) {
  return { id, name, email, role, department, contactEmail, phone, passwordChangedAt };
}

export async function authenticateAdmin(res, user) {
  const token = await startSession(res, 'admin', user);
  return { token, user: adminProfile(user) };
}

export async function adminLogin(req, res) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return sendError(res, 'Email and password are required.', 400);
  }
  const user = await findAdminUser(email, password);
  if (!user) return sendError(res, 'Incorrect email or password.', 401);
  return sendSuccess(res, await authenticateAdmin(res, user));
}

export const getAdminProfile = (req, res) => sendSuccess(res, adminProfile(req.account));

const validEmail = value => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export async function updateAdminProfile(req, res) {
  const { name, contactEmail, phone } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 150 || !validEmail(contactEmail) ||
      typeof phone !== 'string' || phone.trim().length > 40) {
    return sendError(res, 'Enter a name, contact email and valid phone field.', 400);
  }
  const user = await saveProfile(req.account.id, { name: name.trim(), contactEmail: contactEmail.trim(), phone: phone.trim() });
  if (!user) return sendError(res, 'Please sign in to continue.', 401);
  return sendSuccess(res, adminProfile(user));
}

export async function updateAdminCredentials(req, res) {
  const { currentPassword, newPassword, email } = req.body || {};
  if (typeof currentPassword !== 'string' || !await bcrypt.compare(currentPassword, req.account.passwordHash)) {
    return sendError(res, 'Current password is incorrect.', 400);
  }
  if (!validEmail(email)) return sendError(res, 'Enter a valid sign-in email.', 400);
  if (newPassword && (typeof newPassword !== 'string' || newPassword.length < 8 || bcrypt.truncates(newPassword))) {
    return sendError(res, 'Use at least 8 characters and at most 72 bytes for your password.', 400);
  }
  const passwordHash = await bcrypt.hash(newPassword || currentPassword, 12);
  const previousChange = Date.parse(req.account.passwordChangedAt) || 0;
  const passwordChangedAt = new Date(Math.max(Date.now(), previousChange + 1)).toISOString();
  const connection = await getPool().getConnection();
  let user, token;
  try {
    await connection.beginTransaction();
    user = await saveCredentials(connection, req.account, { email: email.toLowerCase(), passwordHash, passwordChangedAt });
    if (!user) {
      await connection.rollback();
      return sendError(res, 'Your credentials have changed. Please sign in again.', 401);
    }
    token = await createSession(connection, 'admin', user);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') return sendError(res, 'This sign-in email is already in use.', 409);
    throw error;
  } finally {
    connection.release();
  }
  setSessionCookie(res, 'admin', token);
  return sendSuccess(res, { token, user: adminProfile(user) });
}
