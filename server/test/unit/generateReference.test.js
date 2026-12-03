import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateApplicationRef, generateEnquiryTicket } from '../../src/utils/generateReference.js';

describe('Reference Generator Unit Tests', () => {
  it('should generate valid job application reference code', () => {
    const ref = generateApplicationRef();
    assert.match(ref, /^HZ-\d{4}$/, 'Application reference format HZ-XXXX');
  });

  it('should generate valid enquiry ticket code', () => {
    const ticket = generateEnquiryTicket();
    assert.match(ticket, /^ENQ-\d{5}$/, 'Enquiry ticket format ENQ-XXXXX');
  });
});
