import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { validateForm } from '../scripts/form-validation.js';

/**
 * Property 1: Form validation rejects all invalid inputs
 *
 * For any combination of form inputs where at least one required field is empty
 * (including whitespace-only strings) or the email field does not match a valid
 * email pattern, the validateForm function SHALL return a failure result with at
 * least one error message, and the form SHALL NOT be submitted.
 *
 * **Validates: Requirements 9.4**
 */
describe('Property 1: Form validation rejects all invalid inputs', () => {
  // Generator for whitespace-only or empty strings
  const emptyOrWhitespaceArb = fc.oneof(
    fc.constant(''),
    fc.array(fc.constantFrom(' ', '\t', '\n', '\r'), { minLength: 1, maxLength: 20 })
      .map(arr => arr.join(''))
  );

  // Generator for invalid email patterns
  const invalidEmailArb = fc.oneof(
    // No @ symbol at all
    fc.stringMatching(/^[a-zA-Z0-9.]{1,50}$/).filter(s => !s.includes('@')),
    // Has space in it (invalid)
    fc.tuple(
      fc.stringMatching(/^[a-z]{1,10}$/),
      fc.stringMatching(/^[a-z]{1,10}$/)
    ).map(([a, b]) => `${a} ${b}@domain.com`),
    // Nothing before @ symbol
    fc.stringMatching(/^[a-z]{1,10}$/).map(s => `@${s}.com`),
    // Nothing after @ symbol
    fc.stringMatching(/^[a-z]{1,10}$/).map(s => `${s}@`)
  );

  // Generator for over-length name (>100 chars)
  const overLengthNameArb = fc.integer({ min: 101, max: 200 })
    .map(len => 'a'.repeat(len));

  // Generator for over-length email (>254 chars) with valid pattern
  const overLengthEmailArb = fc.integer({ min: 246, max: 300 })
    .map(len => 'a'.repeat(len) + '@test.com');

  // Generator for over-length message (>1000 chars)
  const overLengthMessageArb = fc.integer({ min: 1001, max: 1200 })
    .map(len => 'b'.repeat(len));

  // Valid helpers for fields that are NOT the focus of invalidation
  const validNameArb = fc.stringMatching(/^[a-zA-Z][a-zA-Z ]{0,49}$/).filter(s => s.trim().length > 0);
  const validEmailArb = fc.tuple(
    fc.stringMatching(/^[a-z0-9]{1,10}$/),
    fc.stringMatching(/^[a-z0-9]{1,10}$/),
    fc.stringMatching(/^[a-z]{2,5}$/)
  ).map(([local, domain, tld]) => `${local}@${domain}.${tld}`);
  const validMessageArb = fc.stringMatching(/^[a-zA-Z0-9 .,!?]{1,100}$/).filter(s => s.trim().length > 0);

  it('should reject when name is empty or whitespace-only', () => {
    fc.assert(
      fc.property(emptyOrWhitespaceArb, validEmailArb, validMessageArb, (name, email, message) => {
        const result = validateForm({ name, email, message });
        expect(result.valid).toBe(false);
        expect(Object.keys(result.errors).length).toBeGreaterThanOrEqual(1);
        expect(result.errors.name).toBeDefined();
      }),
      { numRuns: 100 }
    );
  });

  it('should reject when email has an invalid pattern', () => {
    fc.assert(
      fc.property(validNameArb, invalidEmailArb, validMessageArb, (name, email, message) => {
        const result = validateForm({ name, email, message });
        expect(result.valid).toBe(false);
        expect(Object.keys(result.errors).length).toBeGreaterThanOrEqual(1);
        expect(result.errors.email).toBeDefined();
      }),
      { numRuns: 100 }
    );
  });

  it('should reject when message is empty or whitespace-only', () => {
    fc.assert(
      fc.property(validNameArb, validEmailArb, emptyOrWhitespaceArb, (name, email, message) => {
        const result = validateForm({ name, email, message });
        expect(result.valid).toBe(false);
        expect(Object.keys(result.errors).length).toBeGreaterThanOrEqual(1);
        expect(result.errors.message).toBeDefined();
      }),
      { numRuns: 100 }
    );
  });

  it('should reject when name exceeds 100 characters', () => {
    fc.assert(
      fc.property(overLengthNameArb, validEmailArb, validMessageArb, (name, email, message) => {
        const result = validateForm({ name, email, message });
        expect(result.valid).toBe(false);
        expect(Object.keys(result.errors).length).toBeGreaterThanOrEqual(1);
        expect(result.errors.name).toBeDefined();
      }),
      { numRuns: 100 }
    );
  });

  it('should reject when email exceeds 254 characters', () => {
    fc.assert(
      fc.property(validNameArb, overLengthEmailArb, validMessageArb, (name, email, message) => {
        const result = validateForm({ name, email, message });
        expect(result.valid).toBe(false);
        expect(Object.keys(result.errors).length).toBeGreaterThanOrEqual(1);
        expect(result.errors.email).toBeDefined();
      }),
      { numRuns: 100 }
    );
  });

  it('should reject when message exceeds 1000 characters', () => {
    fc.assert(
      fc.property(validNameArb, validEmailArb, overLengthMessageArb, (name, email, message) => {
        const result = validateForm({ name, email, message });
        expect(result.valid).toBe(false);
        expect(Object.keys(result.errors).length).toBeGreaterThanOrEqual(1);
        expect(result.errors.message).toBeDefined();
      }),
      { numRuns: 100 }
    );
  });
});

/**
 * Property 2: Form validation accepts all valid inputs
 *
 * For any combination of form inputs where name is a non-empty, non-whitespace
 * string of ≤100 characters, email matches a valid email pattern and is ≤254
 * characters, and message is a non-empty, non-whitespace string of ≤1000
 * characters, the validateForm function SHALL return a success result with zero
 * error messages.
 *
 * **Validates: Requirements 9.4, 9.5**
 */
describe('Property 2: Form validation accepts all valid inputs', () => {
  // Generator for valid name: non-empty after trim, 1-100 chars
  const validNameArb = fc.stringMatching(/^[a-zA-Z][a-zA-Z0-9 '\-]{0,99}$/)
    .filter(s => s.trim().length > 0 && s.trim().length <= 100);

  // Generator for valid email using fast-check's emailAddress() constrained to ≤254 chars
  const validEmailArb = fc.emailAddress().filter(e => e.length <= 254);

  // Generator for valid message: non-empty after trim, 1-1000 chars
  const validMessageArb = fc.stringMatching(/^[a-zA-Z0-9][a-zA-Z0-9 .,!?\n\-]{0,999}$/)
    .filter(s => s.trim().length > 0 && s.trim().length <= 1000);

  it('should accept all valid form inputs', () => {
    fc.assert(
      fc.property(validNameArb, validEmailArb, validMessageArb, (name, email, message) => {
        const result = validateForm({ name, email, message });
        expect(result.valid).toBe(true);
        expect(result.errors).toEqual({});
      }),
      { numRuns: 100 }
    );
  });

  it('should accept valid inputs at boundary lengths', () => {
    fc.assert(
      fc.property(
        // Name at various valid lengths (1-100)
        fc.integer({ min: 1, max: 100 }).map(len => 'a'.repeat(len)),
        // Valid email
        validEmailArb,
        // Message at various valid lengths (1-1000)
        fc.integer({ min: 1, max: 1000 }).map(len => 'b'.repeat(len)),
        (name, email, message) => {
          const result = validateForm({ name, email, message });
          expect(result.valid).toBe(true);
          expect(result.errors).toEqual({});
        }
      ),
      { numRuns: 100 }
    );
  });
});
