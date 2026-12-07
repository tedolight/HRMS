import { sendError } from '../../utils/apiResponse.js';

export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 60,
  keyPrefix = 'rl',
  message = 'Too many requests. Please try again later.',
} = {}) {
  const hits = new Map();

  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [k, entry] of hits.entries()) {
      if (entry.resetAt <= now) {
        hits.delete(k);
      }
    }
  }, Math.max(windowMs, 60000));
  if (typeof cleanup.unref === 'function') {
    cleanup.unref();
  }

  return (req, res, next) => {
    const isTestEnv =
      process.env.NODE_ENV === 'test' ||
      process.env.npm_lifecycle_event === 'test' ||
      process.argv.some((a) => a.includes('--test'));

    // Only enforce rate limiter during automated test suites if explicitly requested via header
    if (isTestEnv && req.headers['x-test-rate-limit'] !== 'enforce') {
      return next();
    }

    const now = Date.now();
    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${clientIp}`;

    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
    }
    entry.count += 1;
    hits.set(key, entry);

    const remaining = Math.max(0, max - entry.count);
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(entry.resetAt / 1000)));

    if (entry.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return sendError(res, message, 429);
    }

    return next();
  };
}
