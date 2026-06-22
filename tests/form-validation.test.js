import { describe, it, expect } from 'vitest';
import { validateForm } from '../scripts/form-validation.js';

describe('validateForm', () => {
  it('should return valid for correct inputs', () => {
    const result = validateForm({
      name: 'John Doe',
      email: 'john@example.com',
      message: 'Hello, this is a test message.'
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('should reject empty name', () => {
    const result = validateForm({
      name: '',
      email: 'john@example.com',
      message: 'Hello'
    });
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBe('This field is required');
  });

  it('should reject whitespace-only name', () => {
    const result = validateForm({
      name: '   ',
      email: 'john@example.com',
      message: 'Hello'
    });
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBe('This field is required');
  });

  it('should reject empty email', () => {
    const result = validateForm({
      name: 'John',
      email: '',
      message: 'Hello'
    });
    expect(result.valid).toBe(false);
    expect(result.errors.email).toBe('This field is required');
  });

  it('should reject invalid email format', () => {
    const result = validateForm({
      name: 'John',
      email: 'notanemail',
      message: 'Hello'
    });
    expect(result.valid).toBe(false);
    expect(result.errors.email).toBe('Please enter a valid email address');
  });

  it('should reject email without @ symbol', () => {
    const result = validateForm({
      name: 'John',
      email: 'john.example.com',
      message: 'Hello'
    });
    expect(result.valid).toBe(false);
    expect(result.errors.email).toBe('Please enter a valid email address');
  });

  it('should reject empty message', () => {
    const result = validateForm({
      name: 'John',
      email: 'john@example.com',
      message: ''
    });
    expect(result.valid).toBe(false);
    expect(result.errors.message).toBe('This field is required');
  });

  it('should reject whitespace-only message', () => {
    const result = validateForm({
      name: 'John',
      email: 'john@example.com',
      message: '    \t\n   '
    });
    expect(result.valid).toBe(false);
    expect(result.errors.message).toBe('This field is required');
  });

  it('should reject name exceeding 100 characters', () => {
    const result = validateForm({
      name: 'a'.repeat(101),
      email: 'john@example.com',
      message: 'Hello'
    });
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBe('Maximum 100 characters allowed');
  });

  it('should reject email exceeding 254 characters', () => {
    const result = validateForm({
      name: 'John',
      email: 'a'.repeat(246) + '@test.com',
      message: 'Hello'
    });
    expect(result.valid).toBe(false);
    expect(result.errors.email).toBe('Maximum 254 characters allowed');
  });

  it('should reject message exceeding 1000 characters', () => {
    const result = validateForm({
      name: 'John',
      email: 'john@example.com',
      message: 'a'.repeat(1001)
    });
    expect(result.valid).toBe(false);
    expect(result.errors.message).toBe('Maximum 1000 characters allowed');
  });

  it('should report multiple errors at once', () => {
    const result = validateForm({
      name: '',
      email: '',
      message: ''
    });
    expect(result.valid).toBe(false);
    expect(Object.keys(result.errors).length).toBe(3);
    expect(result.errors.name).toBe('This field is required');
    expect(result.errors.email).toBe('This field is required');
    expect(result.errors.message).toBe('This field is required');
  });

  it('should accept name at exactly 100 characters', () => {
    const result = validateForm({
      name: 'a'.repeat(100),
      email: 'john@example.com',
      message: 'Hello'
    });
    expect(result.valid).toBe(true);
  });

  it('should accept message at exactly 1000 characters', () => {
    const result = validateForm({
      name: 'John',
      email: 'john@example.com',
      message: 'a'.repeat(1000)
    });
    expect(result.valid).toBe(true);
  });

  it('should handle undefined/null data fields gracefully', () => {
    const result = validateForm({});
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBe('This field is required');
    expect(result.errors.email).toBe('This field is required');
    expect(result.errors.message).toBe('This field is required');
  });
});
