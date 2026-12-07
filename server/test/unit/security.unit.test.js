import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeString,
  stripPrototypePollution,
  containsUnsafeMarkup,
  escapeHtml,
  isSafeUrlOrPath,
  isStrongPassword,
} from '../../src/utils/sanitize.js';

describe('User Input Security Unit Tests', () => {
  it('strips prototype pollution keys recursively', () => {
    const payload = JSON.parse('{"name":"Alice","__proto__":{"isAdmin":true},"nested":{"constructor":{"polluted":1}}}');
    const clean = stripPrototypePollution(payload);
    assert.strictEqual(Object.hasOwn(clean, '__proto__'), false);
    assert.strictEqual(clean.isAdmin, undefined);
    assert.strictEqual(Object.hasOwn(clean.nested, 'constructor'), false);
    assert.strictEqual(clean.name, 'Alice');
  });

  it('strips null bytes, BiDi overrides, and control chars', () => {
    const dirty = '  Hello\x00World\u202E!\x07  ';
    assert.strictEqual(sanitizeString(dirty), 'HelloWorld!');
  });

  it('detects XSS vectors accurately while allowing normal text', () => {
    assert.strictEqual(containsUnsafeMarkup('<script>alert(1)</script>'), true);
    assert.strictEqual(containsUnsafeMarkup('<img src=x onerror=alert(1)>'), true);
    assert.strictEqual(containsUnsafeMarkup('javascript:alert(1)'), true);
    assert.strictEqual(containsUnsafeMarkup('Abebe Bekele (Software Engineering)'), false);
  });

  it('escapes HTML entities cleanly', () => {
    assert.strictEqual(escapeHtml('<script>"test" & \'x\'</script>'), '&lt;script&gt;&quot;test&quot; &amp; &#39;x&#39;&lt;/script&gt;');
  });

  it('validates safe URLs and rejects traversal or script schemes', () => {
    assert.strictEqual(isSafeUrlOrPath('/uploads/photos/emp.jpg'), true);
    assert.strictEqual(isSafeUrlOrPath('https://hadiya.gov.et/doc.pdf'), true);
    assert.strictEqual(isSafeUrlOrPath('javascript:alert(1)'), false);
    assert.strictEqual(isSafeUrlOrPath('/uploads/../../etc/passwd'), false);
    assert.strictEqual(isSafeUrlOrPath('data:text/html,<script>alert(1)</script>', { allowDataImage: true }), false);
    assert.strictEqual(isSafeUrlOrPath('data:image/png;base64,AAAA', { allowDataImage: true }), true);
  });

  it('enforces strong password rules', () => {
    assert.strictEqual(isStrongPassword('short1'), false);
    assert.strictEqual(isStrongPassword('onlyletters'), false);
    assert.strictEqual(isStrongPassword('12345678'), false);
    assert.strictEqual(isStrongPassword('ValidPass123!'), true);
  });
});
