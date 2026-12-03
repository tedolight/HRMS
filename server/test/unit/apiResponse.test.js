import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sendSuccess, sendError } from '../../src/utils/apiResponse.js';

describe('ApiResponse Helper Unit Tests', () => {
  it('should format sendSuccess properly', () => {
    let statusCode = null;
    let jsonPayload = null;
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(payload) {
        jsonPayload = payload;
        return this;
      },
    };

    sendSuccess(res, { count: 5 }, 'Operation successful', 200);
    assert.strictEqual(statusCode, 200);
    assert.strictEqual(jsonPayload.success, true);
    assert.strictEqual(jsonPayload.message, 'Operation successful');
    assert.deepStrictEqual(jsonPayload.data, { count: 5 });
    assert.ok(jsonPayload.timestamp, 'Timestamp should be included');
  });

  it('should format sendError properly', () => {
    let statusCode = null;
    let jsonPayload = null;
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(payload) {
        jsonPayload = payload;
        return this;
      },
    };

    sendError(res, 'Access denied', 403);
    assert.strictEqual(statusCode, 403);
    assert.strictEqual(jsonPayload.success, false);
    assert.strictEqual(jsonPayload.message, 'Access denied');
    assert.ok(jsonPayload.timestamp, 'Timestamp should be included');
  });
});
