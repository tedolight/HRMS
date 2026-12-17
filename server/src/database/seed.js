import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import bcrypt from 'bcryptjs';
import { getPool } from '../config/db.js';

async function setupInitialAdmin(connection, { email, password }) {
  const login = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!login || login.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(login)) {
    throw new Error('Set HRMS_INITIAL_ADMIN_EMAIL to the first admin’s email address.');
  }
  if (typeof password !== 'string' || password.length < 8 || bcrypt.truncates(password)) {
    throw new Error('Set HRMS_INITIAL_ADMIN_PASSWORD to a new password of at least 8 characters and at most 72 bytes.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const [result] = await connection.execute(
      `INSERT INTO admin_users (id, name, email, password_hash, role, password_changed_at)
       SELECT 'ADM-INITIAL', 'HRMS Administrator', ?, ?, 'Super Admin', ? FROM DUAL
       WHERE NOT EXISTS (SELECT 1 FROM admin_users)`,
      [login, passwordHash, new Date().toISOString()],
    );
    return result.affectedRows === 1;
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return false;
    throw error;
  }
}

async function promptForCredentials() {
  let hidden = false;
  const output = new Writable({
    write(chunk, encoding, done) {
      if (hidden) done();
      else process.stdout.write(chunk, encoding, done);
    },
  });
  const terminal = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
  const canceled = new AbortController();
  const options = { signal: canceled.signal };
  terminal.once('SIGINT', () => canceled.abort());
  terminal.once('close', () => canceled.abort());

  try {
    console.log('[Setup] Create the first Super Admin. Save these sign-in details for the Admin portal.');
    const email = await terminal.question('Admin email: ', options);
    process.stdout.write('Admin password (8+ characters, hidden): ');
    hidden = true;
    const password = await terminal.question('', options);
    return { email, password };
  } catch (error) {
    if (canceled.signal.aborted) throw new Error('First admin setup was canceled. Start HRMS again to retry.');
    throw error;
  } finally {
    terminal.close();
    if (hidden) process.stdout.write('\n');
  }
}

export async function ensureFirstAdmin({ required = false } = {}) {
  const connection = getPool();
  const [accounts] = await connection.query('SELECT 1 FROM admin_users LIMIT 1');
  if (accounts.length) return;

  let credentials = {
    email: process.env.HRMS_INITIAL_ADMIN_EMAIL,
    password: process.env.HRMS_INITIAL_ADMIN_PASSWORD,
  };
  if (!credentials.email && !credentials.password) {
    if (process.stdin.isTTY && process.stdout.isTTY) {
      credentials = await promptForCredentials();
    } else {
      const message = 'Open an interactive terminal and run npm run setup:admin, or supply HRMS_INITIAL_ADMIN_EMAIL and HRMS_INITIAL_ADMIN_PASSWORD.';
      if (required) throw new Error(message);
      console.warn('[Setup]', message);
      return;
    }
  }

  if (await setupInitialAdmin(connection, credentials)) {
    console.log('[Setup] First Super Admin created.');
  }
}
