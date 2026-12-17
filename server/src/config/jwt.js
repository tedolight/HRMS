import { randomBytes, randomUUID } from 'node:crypto';
import { linkSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import './env.js';

const localKey = new URL('../../data/jwt-secret', import.meta.url);
const secondsPerUnit = { s: 1, m: 60, h: 3600, d: 86400 };

function localSigningKey() {
  try {
    return readFileSync(localKey, 'utf8').trim();
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  mkdirSync(new URL('.', localKey), { recursive: true });
  const secret = randomBytes(32).toString('hex');
  const candidate = new URL(`.jwt-secret-${randomUUID()}`, localKey);
  writeFileSync(candidate, `${secret}\n`, { flag: 'wx', mode: 0o600 });
  try {
    // Publish a complete key so simultaneous local starts use the same value.
    linkSync(candidate, localKey);
    return secret;
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    return readFileSync(localKey, 'utf8').trim();
  } finally {
    unlinkSync(candidate);
  }
}

let jwtConfig;

export function getJwtConfig() {
  if (jwtConfig) return jwtConfig;

  const lifetime = /^([1-9]\d*)([smhd])?$/.exec(process.env.JWT_EXPIRES_IN?.trim() || '8h');
  const seconds = lifetime && Number(lifetime[1]) * secondsPerUnit[lifetime[2] || 's'];
  if (!Number.isSafeInteger(seconds * 1000) || seconds < 1) {
    throw new Error('Set JWT_EXPIRES_IN to a positive duration such as 8h or 30m.');
  }

  let secret = process.env.JWT_SECRET?.trim();
  if (!secret && process.env.NODE_ENV !== 'production') secret = localSigningKey();
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('Set JWT_SECRET to a random secret of at least 32 bytes in server/.env.');
  }

  jwtConfig = { secret, seconds };
  return jwtConfig;
}
