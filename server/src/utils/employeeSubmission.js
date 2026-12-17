const requestIdPattern = /^[A-Za-z0-9_-]{1,100}$/;

export const isRequestId = (value) => typeof value === 'string' && requestIdPattern.test(value);

export function submissionError(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

export function validateRequestId(value) {
  if (value == null) return null;
  if (!isRequestId(value)) throw submissionError('Invalid idempotency key.');
  return value;
}

export function normalizeReportLink(value) {
  if (typeof value !== 'string' || value.length > 255) return '';
  try {
    const url = new URL(value);
    if (['http:', 'https:'].includes(url.protocol) && !url.username && !url.password && url.href.length <= 255) {
      return url.href;
    }
  } catch {
    return '';
  }
  return '';
}

export function isoTimestamp(value) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
    ? new Date(value).toISOString()
    : null;
}
