import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { readFileSync } from 'fs';
import { resolve } from 'path';

/**
 * Property 7: Accessibility attributes are present and well-formed
 *
 * For any `<img>` element in the document, the `alt` attribute SHALL be present,
 * non-empty, and between 1 and 150 characters in length.
 * For any button element without visible text content, the `aria-label` attribute
 * SHALL be present and non-empty.
 *
 * **Validates: Requirements 12.3**
 */

// --- Validation functions under test ---

/**
 * Validates that an alt text string is well-formed:
 * - Present (not null/undefined)
 * - Non-empty (not whitespace-only)
 * - Between 1 and 150 characters
 */
function isValidAltText(alt) {
  if (alt === null || alt === undefined) return false;
  const trimmed = alt.trim();
  return trimmed.length >= 1 && trimmed.length <= 150;
}

/**
 * Validates that a button element has proper accessibility:
 * - If it has visible text content, no aria-label needed
 * - If it has NO visible text content, aria-label must be present and non-empty
 */
function isButtonAccessible(hasVisibleText, ariaLabel) {
  if (hasVisibleText) return true;
  if (ariaLabel === null || ariaLabel === undefined) return false;
  return ariaLabel.trim().length > 0;
}

// --- Helper: extract img elements from HTML ---
function extractImgElements(html) {
  const imgRegex = /<img\b([^>]*)>/gi;
  const elements = [];
  let match;
  while ((match = imgRegex.exec(html)) !== null) {
    const attrs = match[1];
    const altMatch = attrs.match(/alt=["']([^"']*)["']/i);
    const alt = altMatch ? altMatch[1] : null;
    elements.push({ tag: match[0], alt });
  }
  return elements;
}

// --- Helper: extract button elements from HTML ---
function extractButtonElements(html) {
  const buttonRegex = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
  const elements = [];
  let match;
  while ((match = buttonRegex.exec(html)) !== null) {
    const attrs = match[1];
    const content = match[2];

    // Extract aria-label from attributes
    const ariaLabelMatch = attrs.match(/aria-label=["']([^"']*)["']/i);
    const ariaLabel = ariaLabelMatch ? ariaLabelMatch[1] : null;

    // Determine visible text: strip HTML tags, trim whitespace
    const textContent = content.replace(/<[^>]*>/g, '').trim();
    const hasVisibleText = textContent.length > 0;

    elements.push({ tag: match[0], ariaLabel, hasVisibleText, textContent });
  }
  return elements;
}

describe('Property 7: Accessibility attributes are present and well-formed', () => {
  // --- Property-based tests for alt text validation ---
  describe('Alt text validation property', () => {
    it('should reject null/undefined alt attributes', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(null, undefined),
          (alt) => {
            expect(isValidAltText(alt)).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should reject empty or whitespace-only alt text', () => {
      fc.assert(
        fc.property(
          fc.array(fc.constantFrom(' ', '\t', '\n', '\r'), { minLength: 0, maxLength: 20 }).map(arr => arr.join('')),
          (whitespace) => {
            expect(isValidAltText(whitespace)).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should reject alt text exceeding 150 characters', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 151, maxLength: 500 }).filter(s => s.trim().length > 150),
          (longAlt) => {
            expect(isValidAltText(longAlt)).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should accept valid alt text between 1 and 150 characters', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 150 }).filter(s => s.trim().length >= 1 && s.trim().length <= 150),
          (validAlt) => {
            expect(isValidAltText(validAlt)).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // --- Property-based tests for button accessibility validation ---
  describe('Button accessibility validation property', () => {
    it('should always be accessible when button has visible text', () => {
      fc.assert(
        fc.property(
          fc.oneof(fc.string(), fc.constant(null), fc.constant(undefined)),
          (ariaLabel) => {
            // A button with visible text is always accessible, regardless of aria-label
            expect(isButtonAccessible(true, ariaLabel)).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should require non-empty aria-label when button has no visible text', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(null, undefined, '', '   ', '\t', '\n'),
          (invalidAriaLabel) => {
            expect(isButtonAccessible(false, invalidAriaLabel)).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should accept non-empty aria-label for buttons without visible text', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
          (validAriaLabel) => {
            expect(isButtonAccessible(false, validAriaLabel)).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should reject buttons without visible text AND without aria-label', () => {
      fc.assert(
        fc.property(
          fc.record({
            hasVisibleText: fc.constant(false),
            ariaLabel: fc.oneof(
              fc.constant(null),
              fc.constant(undefined),
              fc.constant(''),
              fc.array(fc.constantFrom(' ', '\t', '\n'), { minLength: 0, maxLength: 10 }).map(arr => arr.join(''))
            ),
          }),
          ({ hasVisibleText, ariaLabel }) => {
            expect(isButtonAccessible(hasVisibleText, ariaLabel)).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // --- Concrete test: verify the actual index.html ---
  describe('Concrete verification of index.html', () => {
    const htmlPath = resolve(import.meta.dirname, '..', 'index.html');
    const html = readFileSync(htmlPath, 'utf-8');

    it('all <img> elements should have valid alt text (1-150 chars)', () => {
      const imgElements = extractImgElements(html);

      // Each img must have a valid alt attribute
      for (const img of imgElements) {
        expect(
          isValidAltText(img.alt),
          `Image element has invalid alt text: ${img.tag}`
        ).toBe(true);
      }

      // If no images exist (current site uses SVGs), test passes trivially
      // This is expected behavior for this portfolio site
    });

    it('all <button> elements without visible text should have aria-label', () => {
      const buttonElements = extractButtonElements(html);

      for (const button of buttonElements) {
        const accessible = isButtonAccessible(button.hasVisibleText, button.ariaLabel);
        expect(
          accessible,
          `Button without visible text is missing aria-label: ${button.tag.substring(0, 100)}...`
        ).toBe(true);
      }
    });

    it('should have at least one button element to validate', () => {
      const buttonElements = extractButtonElements(html);
      expect(buttonElements.length).toBeGreaterThan(0);
    });

    it('all buttons without visible text have non-empty aria-label', () => {
      const buttonElements = extractButtonElements(html);
      const noTextButtons = buttonElements.filter(b => !b.hasVisibleText);

      for (const button of noTextButtons) {
        expect(button.ariaLabel).not.toBeNull();
        expect(button.ariaLabel.trim().length).toBeGreaterThan(0);
      }
    });
  });
});
