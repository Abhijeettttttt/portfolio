import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { readFileSync } from 'fs';
import { resolve } from 'path';

/**
 * Property 6: All CSS transitions respect the 400ms maximum
 *
 * For any DOM element with a computed transition-duration property, the duration
 * value SHALL be less than or equal to 400ms.
 *
 * **Validates: Requirements 11.3**
 */

// --- Helper: Parse all transition durations from CSS content ---

/**
 * Extracts all transition duration values (in ms) from CSS content.
 * Handles:
 * - transition-duration: Xms | Xs
 * - transition: ... Xms | Xs ... (shorthand)
 * - CSS variable definitions like --neo-transition: 200ms ease
 */
function parseDurationsFromCSS(cssContent) {
  const durations = [];

  // Remove CSS comments
  const cleanCSS = cssContent.replace(/\/\*[\s\S]*?\*\//g, '');

  // Match transition-duration property values
  const transitionDurationRegex = /transition-duration\s*:\s*([^;]+)/gi;
  let match;
  while ((match = transitionDurationRegex.exec(cleanCSS)) !== null) {
    const value = match[1].trim();
    // Skip 0s values from prefers-reduced-motion overrides
    if (isInsideReducedMotionBlock(cleanCSS, match.index)) continue;
    extractDurationsFromValue(value, durations);
  }

  // Match transition shorthand property values
  const transitionRegex = /(?<![a-zA-Z-])transition\s*:\s*([^;]+)/gi;
  while ((match = transitionRegex.exec(cleanCSS)) !== null) {
    const value = match[1].trim();
    // Skip values inside prefers-reduced-motion blocks
    if (isInsideReducedMotionBlock(cleanCSS, match.index)) continue;
    // Skip 'none' values
    if (value === 'none') continue;
    extractDurationsFromShorthand(value, durations);
  }

  // Match CSS variable definitions that contain transition timing
  const varTransitionRegex = /--[\w-]*transition[\w-]*\s*:\s*([^;]+)/gi;
  while ((match = varTransitionRegex.exec(cleanCSS)) !== null) {
    const value = match[1].trim();
    if (isInsideReducedMotionBlock(cleanCSS, match.index)) continue;
    extractDurationsFromValue(value, durations);
  }

  return durations;
}

/**
 * Checks if a given position in the CSS is inside a prefers-reduced-motion block.
 * Durations inside these blocks are overrides (e.g., 0s) and should be excluded.
 */
function isInsideReducedMotionBlock(cssContent, position) {
  // Find the nearest @media block enclosing this position
  const beforePosition = cssContent.substring(0, position);
  const reducedMotionIndex = beforePosition.lastIndexOf('prefers-reduced-motion');
  if (reducedMotionIndex === -1) return false;

  // Count braces between the @media declaration and our position
  const between = cssContent.substring(reducedMotionIndex, position);
  let braceCount = 0;
  for (const char of between) {
    if (char === '{') braceCount++;
    if (char === '}') braceCount--;
  }
  // If braceCount > 0, we're still inside the block
  return braceCount > 0;
}

/**
 * Extracts duration values in ms from a CSS value string (e.g., "200ms" or "0.3s").
 */
function extractDurationsFromValue(value, durations) {
  const durationPattern = /(\d+(?:\.\d+)?)(ms|s)\b/gi;
  let match;
  while ((match = durationPattern.exec(value)) !== null) {
    const num = parseFloat(match[1]);
    const unit = match[2].toLowerCase();
    const ms = unit === 's' ? num * 1000 : num;
    durations.push(ms);
  }
}

/**
 * Extracts duration values from transition shorthand.
 * Shorthand format: property duration timing-function delay, ...
 * We need to find the duration portion (first time value after property name).
 */
function extractDurationsFromShorthand(value, durations) {
  // Split multiple transitions by comma
  const parts = value.split(',');
  for (const part of parts) {
    extractDurationsFromValue(part.trim(), durations);
    // In shorthand, the first time value is duration, second is delay.
    // We only care about durations (first time value), but since we're checking
    // that ALL time values are ≤ 400ms, extracting all is conservative and correct.
  }
}

/**
 * Converts a duration string (e.g., "200ms", "0.3s") to milliseconds.
 */
function parseDurationToMs(durationStr) {
  const match = durationStr.match(/^(\d+(?:\.\d+)?)(ms|s)$/i);
  if (!match) return null;
  const num = parseFloat(match[1]);
  const unit = match[2].toLowerCase();
  return unit === 's' ? num * 1000 : num;
}

// --- Load CSS files ---

const cssFiles = ['neomorphism.css', 'main.css', 'responsive.css', 'animations.css'];
const stylesDir = resolve(__dirname, '..', 'styles');

const allDurations = [];
const durationsByFile = {};

for (const file of cssFiles) {
  const filePath = resolve(stylesDir, file);
  let content;
  try {
    content = readFileSync(filePath, 'utf-8');
  } catch {
    content = '';
  }
  const durations = parseDurationsFromCSS(content);
  durationsByFile[file] = durations;
  allDurations.push(...durations.map(d => ({ file, durationMs: d })));
}

// --- Property Tests ---

describe('Property 6: All CSS transitions respect the 400ms maximum', () => {
  it('should find transition durations in the CSS files', () => {
    // Sanity check: we should find at least some transition durations
    expect(allDurations.length).toBeGreaterThan(0);
  });

  it('should have --neo-transition variable set to 200ms', () => {
    const neoCss = readFileSync(resolve(stylesDir, 'neomorphism.css'), 'utf-8');
    const neoTransitionMatch = neoCss.match(/--neo-transition\s*:\s*([^;]+)/);
    expect(neoTransitionMatch).not.toBeNull();
    const value = neoTransitionMatch[1].trim();
    // Should be "200ms ease"
    const ms = parseDurationToMs(value.split(/\s+/)[0]);
    expect(ms).toBeLessThanOrEqual(400);
    expect(ms).toBe(200);
  });

  it('all parsed transition durations from CSS files are ≤ 400ms', () => {
    // Property test: for each duration found in CSS files, verify it does not exceed 400ms
    for (const { file, durationMs } of allDurations) {
      expect(
        durationMs,
        `Transition duration ${durationMs}ms in ${file} exceeds 400ms maximum`
      ).toBeLessThanOrEqual(400);
    }
  });

  it('property: duration parsing correctly identifies values ≤ 400ms', () => {
    // Use fast-check to verify our parsing and comparison logic handles
    // arbitrary valid duration values correctly
    fc.assert(
      fc.property(
        fc.oneof(
          // Generate duration in ms (1-400ms range - valid)
          fc.integer({ min: 1, max: 400 }).map(n => ({ str: `${n}ms`, ms: n })),
          // Generate duration in seconds (0.001s - 0.4s range - valid)
          fc.integer({ min: 1, max: 400 }).map(n => ({
            str: `${(n / 1000).toFixed(3)}s`,
            ms: n
          }))
        ),
        (duration) => {
          const parsed = parseDurationToMs(duration.str);
          expect(parsed).toBe(duration.ms);
          expect(parsed).toBeLessThanOrEqual(400);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('property: durations exceeding 400ms are correctly detected', () => {
    // Use fast-check to verify our parsing correctly identifies violations
    fc.assert(
      fc.property(
        fc.oneof(
          // Generate duration in ms (401-2000ms range - invalid)
          fc.integer({ min: 401, max: 2000 }).map(n => ({ str: `${n}ms`, ms: n })),
          // Generate duration in seconds (0.401s - 2s range - invalid)
          fc.integer({ min: 401, max: 2000 }).map(n => ({
            str: `${(n / 1000).toFixed(3)}s`,
            ms: n
          }))
        ),
        (duration) => {
          const parsed = parseDurationToMs(duration.str);
          expect(parsed).toBe(duration.ms);
          expect(parsed).toBeGreaterThan(400);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('property: CSS content with random valid transitions all respect 400ms cap', () => {
    // Generate random CSS transition declarations and verify parsing works
    const transitionPropertyArb = fc.constantFrom(
      'all', 'opacity', 'transform', 'box-shadow', 'color', 'background-color'
    );
    const validDurationArb = fc.integer({ min: 1, max: 400 });
    const timingFunctionArb = fc.constantFrom('ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out');

    fc.assert(
      fc.property(
        transitionPropertyArb,
        validDurationArb,
        timingFunctionArb,
        (prop, durationMs, timing) => {
          const cssRule = `transition: ${prop} ${durationMs}ms ${timing};`;
          const durations = [];
          extractDurationsFromShorthand(`${prop} ${durationMs}ms ${timing}`, durations);
          expect(durations.length).toBe(1);
          expect(durations[0]).toBe(durationMs);
          expect(durations[0]).toBeLessThanOrEqual(400);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('property: CSS content with seconds-based transitions correctly parsed', () => {
    // Generate transitions using seconds notation
    fc.assert(
      fc.property(
        fc.double({ min: 0.01, max: 0.4, noNaN: true })
          .map(n => Math.round(n * 1000) / 1000), // round to 3 decimal places
        (durationSec) => {
          const cssValue = `opacity ${durationSec}s ease`;
          const durations = [];
          extractDurationsFromShorthand(cssValue, durations);
          expect(durations.length).toBe(1);
          // Allow floating point tolerance
          expect(durations[0]).toBeLessThanOrEqual(400 + 0.001);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Validate each CSS file individually
  for (const file of cssFiles) {
    it(`${file}: all transition durations are ≤ 400ms`, () => {
      const durations = durationsByFile[file] || [];
      for (const ms of durations) {
        expect(
          ms,
          `Found ${ms}ms transition in ${file}, which exceeds the 400ms maximum`
        ).toBeLessThanOrEqual(400);
      }
    });
  }
});
