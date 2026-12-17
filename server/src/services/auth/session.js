import { createHash, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { getPool } from '../../config/db.js';
import { getJwtConfig } from '../../config/jwt.js';
import { findAdminById } from '../../models/auth/user.model.js';
import { dataStore } from '../../models/dataStore.js';
import { sendError } from '../../utils/apiResponse.js';

const cookies = {
  admin: ['hrms_admin_session', '/api/admin'],
  applicant: ['hrms_applicant_session', '/api/client'],
  employee: ['hrms_token', '/api'],
};
const issuer = 'hadiya-hrms';
const algorithm = 'HS256';
const hash = value => createHash('sha256').update(value).digest();
const cookieOptions = portal => ({
  path: cookies[portal][1], httpOnly: true, sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
});

export async function startSession(res, portal, account) {
  const pool = getPool();
  await pool.execute('DELETE FROM portal_sessions WHERE expires_at <= UTC_TIMESTAMP()');
  const token = await createSession(pool, portal, account);
  setSessionCookie(res, portal, token);
  return token;
}

export async function createSession(connection, portal, account) {
  const { secret, seconds } = getJwtConfig();
  const accountId = String(account.id);
  const token = jwt.sign({}, secret, {
    algorithm, issuer, audience: portal, subject: accountId, jwtid: randomUUID(), expiresIn: seconds,
  });
  await connection.execute(
    `INSERT INTO portal_sessions (token_hash, portal, account_id, credential_version, expires_at)
     VALUES (?, ?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? SECOND))`,
    [hash(token), portal, accountId, account.passwordChangedAt || 'initial', seconds],
  );
  return token;
}

export function setSessionCookie(res, portal, token) {
  res.cookie(cookies[portal][0], token, { ...cookieOptions(portal), maxAge: getJwtConfig().seconds * 1000 });
  res.set('Cache-Control', 'no-store');
}

function requestToken(req, portal) {
  if (req.headers.authorization) return /^Bearer\s+(\S+)$/i.exec(req.headers.authorization)?.[1];
  const prefix = cookies[portal][0] + '=';
  return req.headers.cookie?.split(';').map(item => item.trim()).find(item => item.startsWith(prefix))?.slice(prefix.length);
}

function verifySubject(token, portal) {
  if (!token) return;
  const { secret } = getJwtConfig();
  try {
    const claims = jwt.verify(token, secret, { algorithms: [algorithm], issuer, audience: portal });
    if (typeof claims.sub === 'string') return claims.sub;
  } catch {
    return;
  }
}

async function findAccount(portal, id) {
  if (portal === 'admin') return findAdminById(id);
  if (portal === 'applicant') {
    const [rows] = await getPool().execute(
      'SELECT id, name, email, phone, UNIX_TIMESTAMP(created_at) AS registeredAtSeconds FROM applicant_accounts WHERE id = ?',
      [id],
    );
    return rows[0];
  }
  return dataStore.data.employees?.find(account => String(account.id) === id);
}

export const requireSession = portal => async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const token = requestToken(req, portal);
  const accountId = verifySubject(token, portal);
  if (accountId) {
    const [rows] = await getPool().execute(
      `SELECT credential_version FROM portal_sessions
       WHERE token_hash = ? AND portal = ? AND account_id = ? AND expires_at > UTC_TIMESTAMP()`,
      [hash(token), portal, accountId],
    );
    if (rows.length) {
      const account = await findAccount(portal, accountId);
      if (account && rows[0].credential_version === (account.passwordChangedAt || 'initial')) {
        req.account = account;
        return next();
      }
    }
  }
  return sendError(res, 'Please sign in to continue.', 401);
};

export const endSession = portal => async (req, res) => {
  const token = requestToken(req, portal);
  if (verifySubject(token, portal)) {
    await getPool().execute('DELETE FROM portal_sessions WHERE token_hash = ? AND portal = ?', [hash(token), portal]);
  }
  res.clearCookie(cookies[portal][0], cookieOptions(portal));
  return res.json({ success: true });
};
