const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const CONTROL_CHARS_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;
const ALL_CONTROL_CHARS_RE = /[\x00-\x1F\x7F]/g;
const BIDI_OVERRIDE_RE = /[\u202A-\u202E\u2066-\u2069]/g;
const XSS_PATTERN_RE =
  /<\s*script\b|<\/\s*script\s*>|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|<\s*iframe\b|<\s*object\b|<\s*embed\b|\bon(?:error|load|click|mouseover|focus|blur|submit|input|change)\s*=/i;

export function sanitizeString(value, { allowNewlines = true, maxLength = 5000 } = {}) {
  if (typeof value !== 'string') return value;
  const ctrlRe = allowNewlines ? CONTROL_CHARS_RE : ALL_CONTROL_CHARS_RE;
  let cleaned = value.replace(ctrlRe, '').replace(BIDI_OVERRIDE_RE, '').trim();
  if (maxLength && cleaned.length > maxLength) {
    cleaned = cleaned.slice(0, maxLength);
  }
  return cleaned;
}

export function stripPrototypePollution(value, depth = 0) {
  if (depth > 10 || value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripPrototypePollution(item, depth + 1));
  }
  const clean = {};
  for (const key of Object.keys(value)) {
    if (DANGEROUS_KEYS.has(key)) continue;
    clean[key] = stripPrototypePollution(value[key], depth + 1);
  }
  return clean;
}

export function sanitizeRequestPayload(value, keyName = '', depth = 0) {
  if (depth > 10) return value;
  if (typeof value === 'string') {
    // Allow large base64 data URIs ONLY on explicit upload fields (validated separately in file helpers)
    if ((keyName === 'cvUrl' || keyName === 'fileDataUrl' || keyName === 'photoUrl') && value.startsWith('data:')) {
      return value.replace(CONTROL_CHARS_RE, '').trim();
    }
    return sanitizeString(value, { allowNewlines: true, maxLength: 10000 });
  }
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 500).map((item) => sanitizeRequestPayload(item, keyName, depth + 1));
  }
  const clean = {};
  for (const key of Object.keys(value)) {
    if (DANGEROUS_KEYS.has(key)) continue;
    clean[key] = sanitizeRequestPayload(value[key], key, depth + 1);
  }
  return clean;
}

export function containsUnsafeMarkup(value) {
  if (typeof value !== 'string') return false;
  return XSS_PATTERN_RE.test(value);
}

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isSafeUrlOrPath(value, { allowDataImage = false } = {}) {
  if (!value) return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (/[\x00-\x1F\x7F]/.test(trimmed) || trimmed.includes('..')) return false;
  if (/^(javascript|vbscript|data:text\/html|data:image\/svg\+xml)/i.test(trimmed)) return false;

  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/downloads/')) {
    return !trimmed.includes('..');
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }
  if (allowDataImage) {
    return /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed);
  }
  return false;
}

export function isStrongPassword(password) {
  if (typeof password !== 'string') return false;
  if (password.length < 8 || password.length > 128) return false;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /\d/.test(password);
  return hasLetter && hasNumber;
}
