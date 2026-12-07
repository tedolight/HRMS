import { sanitizeRequestPayload, containsUnsafeMarkup } from '../../utils/sanitize.js';
import { sendError } from '../../utils/apiResponse.js';

const FILE_FIELDS = new Set(['cvUrl', 'fileDataUrl', 'photoUrl']);

function findXssField(obj, currentPath = '') {
  if (typeof obj === 'string') {
    if (FILE_FIELDS.has(currentPath.split('.').pop())) {
      if (/^data:(?:text\/html|image\/svg\+xml)/i.test(obj.trim()) || /^javascript:/i.test(obj.trim())) {
        return currentPath || 'input';
      }
      return null;
    }
    return containsUnsafeMarkup(obj) ? currentPath || 'input' : null;
  }
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i += 1) {
      const found = findXssField(obj[i], `${currentPath}[${i}]`);
      if (found) return found;
    }
    return null;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      const found = findXssField(v, currentPath ? `${currentPath}.${k}` : k);
      if (found) return found;
    }
  }
  return null;
}

export const sanitizeInputs = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeRequestPayload(req.body);
    const unsafeField = findXssField(req.body);
    if (unsafeField) {
      return sendError(
        res,
        `Potentially unsafe HTML or script content is not allowed in "${unsafeField}".`,
        400
      );
    }
  }

  if (req.params && typeof req.params === 'object') {
    for (const key of Object.keys(req.params)) {
      if (typeof req.params[key] === 'string') {
        req.params[key] = sanitizeRequestPayload(req.params[key], key);
        if (containsUnsafeMarkup(req.params[key])) {
          return sendError(res, `Invalid characters in path parameter "${key}".`, 400);
        }
      }
    }
  }

  if (req.query && typeof req.query === 'object') {
    for (const key of Object.keys(req.query)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        delete req.query[key];
        continue;
      }
      if (typeof req.query[key] === 'string') {
        const cleaned = sanitizeRequestPayload(req.query[key], key);
        if (containsUnsafeMarkup(cleaned)) {
          return sendError(res, `Invalid characters in query parameter "${key}".`, 400);
        }
        try {
          req.query[key] = cleaned;
        } catch {
          // Express 5 req.query might be read-only depending on parser; validated safely above
        }
      }
    }
  }

  return next();
};
