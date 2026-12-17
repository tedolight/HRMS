import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { getPool } from '../../config/db.js';
import { startSession } from '../../services/auth/session.js';
import { sendError, sendSuccess } from '../../utils/apiResponse.js';

export async function registerApplicant(req, res) {
  const { password } = req.body || {};
  const { name, email, phone } = applicantFields(req.body);
  if (!name || name.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !phone || phone.length > 40) {
    return sendError(res, 'Enter your full name, a valid email and a phone number.', 400);
  }
  if (typeof password !== 'string' || password.length < 8 || bcrypt.truncates(password)) {
    return sendError(res, 'Use at least 8 characters and at most 72 bytes for your password.', 400);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  try {
    await getPool().execute('INSERT INTO applicant_accounts (id, name, email, phone, password_hash) VALUES (?, ?, ?, ?, ?)',
      [randomUUID(), name, email, phone, passwordHash]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return sendError(res, 'An account with this email already exists. Please sign in.', 409);
    throw error;
  }
  return sendSuccess(res, null, 'Account created. Please sign in.', 201);
}

function applicantFields(body = {}) {
  const clean = value => typeof value === 'string' ? value.trim() : '';
  return { name: clean(body.name), phone: clean(body.phone), email: clean(body.email).toLowerCase() };
}

export async function loginApplicant(req, res) {
  const { email } = applicantFields(req.body);
  const password = req.body?.password;
  if (!email || typeof password !== 'string' || !password) return sendError(res, 'Enter your email and password.', 400);
  const [rows] = await getPool().execute('SELECT id, name, email, phone, password_hash FROM applicant_accounts WHERE email = ?', [email]);
  const row = rows[0];
  if (!row || bcrypt.truncates(password) || !await bcrypt.compare(password, row.password_hash)) {
    return sendError(res, 'Incorrect email or password.', 401);
  }
  const { password_hash, ...user } = row;
  await startSession(res, 'applicant', user);
  return sendSuccess(res, user);
}
