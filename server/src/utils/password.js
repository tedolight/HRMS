import bcrypt from 'bcryptjs';

const BCRYPT_PREFIX_RE = /^\$2[aby]\$\d{2}\$/;

export function isPasswordHashed(value) {
  return typeof value === 'string' && BCRYPT_PREFIX_RE.test(value);
}

export function hashPassword(plainPassword) {
  if (!plainPassword || typeof plainPassword !== 'string') {
    throw new Error('Password must be a non-empty string.');
  }
  if (isPasswordHashed(plainPassword)) {
    return plainPassword;
  }
  return bcrypt.hashSync(plainPassword, 10);
}

export function verifyPassword(plainPassword, storedPassword) {
  if (!plainPassword || !storedPassword) return false;
  if (isPasswordHashed(storedPassword)) {
    return bcrypt.compareSync(plainPassword, storedPassword);
  }
  return plainPassword === storedPassword;
}
