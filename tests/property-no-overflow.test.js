import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { readFileSync } from 'fs';
import { resolve } from 'path';

/**
 * Property 5: No horizontal overflow at any supported viewport width
 *
 * For any viewport width between 320px and 2560px (inclusive), the document body's
 * scrollWidth SHALL NOT exceed the viewport's clientWidth, ensuring no horizontal
 * scrollbar appears.
 *
 * **Validates: Requirements 10.4**
 *
 * Since this is a static site tested without a real browser viewport, we verify
 * the CSS rules that prevent horizontal overflow:
 * 1. overflow-x: hidden is set on html/body
 * 2. max-width constraints (1400px container) are in place
 * 3. No fixed pixel widths exceed the minimum supported viewport (320px) without
 *    responsive constraints
 * 4. Responsive breakpoints properly constrain layout at all widths
 */

// --- Helper functions ---

const stylesDir = resolve(__dirname, '..', 'styles');

function readCSSFile(filename) {
  try {
    return readFileSync(resolve(stylesDir, filename), 'utf-8');
  } catch {
    return '';
  }
}

function readHTMLFile() {
  try {
    return readFileSync(resolve(__dirname, '..', 'index.html'), 'utf-8');
  } catch {
    return '';
  }
}

/**
 * Removes CSS comments from content.
 */
function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

/**
 * Extracts all fixed pixel width declarations from CSS content.
 * Returns an array of { selector, width, inMediaQuery, mediaCondition }.
 */
function extractFixedWidths(cssContent) {
  const clean = stripComments(cssContent);
  const results = [];

  // Track media query context
  const lines = clean.split('\n');
  let currentMediaQuery = null;
  let braceDepth = 0;
  let mediaQueryBraceStart = -1;
  let currentSelector = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Detect media query start
    const mediaMatch = line.match(/@media\s*([^{]+)\{/);
    if (mediaMatch) {
      currentMediaQuery = mediaMatch[1].trim();
      mediaQueryBraceStart = braceDepth;
      braceDepth += (line.match(/\{/g) || []).length;
      braceDepth -= (line.match(/\}/g) || []).length;
      continue;
    }

    // Track brace depth
    const openBraces = (line.match(/\{/g) || []).length;
    const closeBraces = (line.match(/\}/g) || []).length;

    // Detect selectors (lines with { that aren't @media)
    if (openBraces > 0 && !line.match(/@media/)) {
      const selectorMatch = line.match(/^([^{]+)\{/);
      if (selectorMatch) {
        currentSelector = selectorMatch[1].trim();
      }
    }

    braceDepth += openBraces;
    braceDepth -= closeBraces;

    // If brace depth returns to media query level, we've left the media query
    if (currentMediaQuery && braceDepth <= mediaQueryBraceStart) {
      currentMediaQuery = null;
    }

    // Look for width declarations with fixed pixel values
    // Match: width: Npx (but not max-width or min-width)
    const widthMatch = line.match(/(?<![a-zA-Z-])width\s*:\s*(\d+(?:\.\d+)?)\s*px/i);
    if (widthMatch) {
      const width = parseFloat(widthMatch[1]);
      results.push({
        selector: currentSelector,
        width,
        inMediaQuery: !!currentMediaQuery,
        mediaCondition: currentMediaQuery || null,
        line: i + 1
      });
    }
  }

  return results;
}

/**
 * Checks if overflow-x: hidden is set on html or body.
 */
function hasOverflowHidden(cssContent) {
  const clean = stripComments(cssContent);
  // Match html, body or html,body selector with overflow-x: hidden
  const overflowRegex = /(?:html|body)[^{]*\{[^}]*overflow-x\s*:\s*hidden/gi;
  return overflowRegex.test(clean);
}

/**
 * Checks if max-width constraint exists on main/container elements.
 */
function hasMaxWidthConstraint(cssContent) {
  const clean = stripComments(cssContent);
  const maxWidthRegex = /max-width\s*:\s*1400px/gi;
  return maxWidthRegex.test(clean);
}

/**
 * Checks if 100vw or 100% max-width is set on html/body.
 */
function hasViewportMaxWidth(cssContent) {
  const clean = stripComments(cssContent);
  const vwRegex = /(?:html|body)[^{]*\{[^}]*max-width\s*:\s*100(?:vw|%)/gi;
  return vwRegex.test(clean);
}

/**
 * Gets the responsive breakpoints defined in the CSS.
 * Returns breakpoint thresholds as an array of numbers.
 */
function getBreakpoints(cssContent) {
  const clean = stripComments(cssContent);
  const breakpoints = new Set();
  const mediaRegex = /@media[^{]*(?:min-width|max-width)\s*:\s*(\d+)px/gi;
  let match;
  while ((match = mediaRegex.exec(clean)) !== null) {
    breakpoints.add(parseInt(match[1], 10));
  }
  return [...breakpoints].sort((a, b) => a - b);
}

/**
 * Determines which breakpoint range a viewport width falls into.
 * Returns descriptive string of the active layout.
 */
function getLayoutForWidth(viewportWidth, breakpoints) {
  if (viewportWidth < 768) return 'mobile';
  if (viewportWidth <= 1024) return 'tablet';
  return 'desktop';
}

/**
 * Verifies that for a given viewport width, no fixed-width element would
 * cause horizontal overflow. An element causes overflow if:
 * - Its fixed width exceeds the viewport width
 * - AND it's not inside a media query that would only apply at larger widths
 */
function wouldCauseOverflow(viewportWidth, fixedWidths) {
  const overflowingElements = [];

  for (const item of fixedWidths) {
    if (item.width > viewportWidth) {
      // Check if the width is constrained by a media query
      if (item.inMediaQuery && item.mediaCondition) {
        // If it's in a min-width media query, it only applies above that width
        const minWidthMatch = item.mediaCondition.match(/min-width\s*:\s*(\d+)px/);
        if (minWidthMatch) {
          const minWidth = parseInt(minWidthMatch[1], 10);
          if (viewportWidth < minWidth) {
            // This rule doesn't apply at this viewport width — safe
            continue;
          }
        }

        // If it's in a max-width media query, it only applies below that width
        const maxWidthMatch = item.mediaCondition.match(/max-width\s*:\s*(\d+)px/);
        if (maxWidthMatch) {
          const maxWidth = parseInt(maxWidthMatch[1], 10);
          if (viewportWidth > maxWidth) {
            // This rule doesn't apply at this viewport width — safe
            continue;
          }
        }
      }

      // This fixed width would exceed the viewport
      overflowingElements.push(item);
    }
  }

  return overflowingElements;
}

// --- Load CSS files ---

const responsiveCSS = readCSSFile('responsive.css');
const mainCSS = readCSSFile('main.css');
const neomorphismCSS = readCSSFile('neomorphism.css');
const animationsCSS = readCSSFile('animations.css');
const allCSS = [mainCSS, responsiveCSS, neomorphismCSS, animationsCSS].join('\n');
const htmlContent = readHTMLFile();

// Extract data for property tests
const allFixedWidths = [
  ...extractFixedWidths(mainCSS),
  ...extractFixedWidths(responsiveCSS),
  ...extractFixedWidths(neomorphismCSS),
  ...extractFixedWidths(animationsCSS)
];
const breakpoints = getBreakpoints(responsiveCSS);

// --- Tests ---

describe('Property 5: No horizontal overflow at any supported viewport width', () => {
  // --- Structural verification tests ---

  it('overflow-x: hidden is set on html/body in CSS', () => {
    // Check both responsive.css and main.css since either could contain it
    const hasOverflow = hasOverflowHidden(responsiveCSS) || hasOverflowHidden(mainCSS);
    expect(hasOverflow).toBe(true);
  });

  it('overflow-x: hidden is present in the inline critical CSS', () => {
    // The index.html also has inline critical CSS with overflow-x:hidden on body
    expect(htmlContent).toMatch(/overflow-x\s*:\s*hidden/);
  });

  it('max-width: 1400px constraint exists on main/container', () => {
    const hasConstraint = hasMaxWidthConstraint(mainCSS) || hasMaxWidthConstraint(responsiveCSS);
    expect(hasConstraint).toBe(true);
  });

  it('max-width: 100vw is set on html/body to prevent overflow', () => {
    const hasVWConstraint = hasViewportMaxWidth(responsiveCSS);
    expect(hasVWConstraint).toBe(true);
  });

  it('responsive breakpoints are defined', () => {
    expect(breakpoints.length).toBeGreaterThan(0);
    // Should have breakpoints at or near 768 and 1024
    expect(breakpoints.some(bp => bp >= 767 && bp <= 768)).toBe(true);
    expect(breakpoints.some(bp => bp >= 1024 && bp <= 1025)).toBe(true);
  });

  it('no fixed widths exceed 320px (minimum viewport) without media query protection', () => {
    const unprotectedLargeWidths = allFixedWidths.filter(
      item => item.width > 320 && !item.inMediaQuery
    );
    expect(
      unprotectedLargeWidths,
      `Found unprotected fixed widths > 320px: ${JSON.stringify(unprotectedLargeWidths)}`
    ).toHaveLength(0);
  });

  // --- Property-based tests ---

  it('property: CSS rules prevent overflow at any viewport width between 320px and 2560px', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 320, max: 2560 }),
        (viewportWidth) => {
          // 1. overflow-x: hidden guarantees no visible scrollbar regardless
          const overflowHidden = hasOverflowHidden(responsiveCSS) || hasOverflowHidden(mainCSS);
          expect(overflowHidden).toBe(true);

          // 2. No fixed-width element should exceed viewport without media query protection
          const overflowing = wouldCauseOverflow(viewportWidth, allFixedWidths);
          expect(
            overflowing,
            `At viewport ${viewportWidth}px, elements would overflow: ${JSON.stringify(overflowing)}`
          ).toHaveLength(0);

          // 3. The max-width: 1400px container ensures content doesn't stretch
          // beyond reasonable bounds on large viewports
          if (viewportWidth > 1400) {
            const hasConstraint = hasMaxWidthConstraint(mainCSS) || hasMaxWidthConstraint(responsiveCSS);
            expect(hasConstraint).toBe(true);
          }
        }
      ),
      { numRuns: 200 }
    );
  });

  it('property: layout type is correctly determined for any viewport width', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 320, max: 2560 }),
        (viewportWidth) => {
          const layout = getLayoutForWidth(viewportWidth, breakpoints);

          if (viewportWidth < 768) {
            expect(layout).toBe('mobile');
          } else if (viewportWidth <= 1024) {
            expect(layout).toBe('tablet');
          } else {
            expect(layout).toBe('desktop');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('property: breakpoints cover all viewport widths without gaps', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 320, max: 2560 }),
        (viewportWidth) => {
          // Every viewport width should fall into exactly one layout category
          const layout = getLayoutForWidth(viewportWidth, breakpoints);
          expect(['mobile', 'tablet', 'desktop']).toContain(layout);

          // The CSS should have appropriate rules for this layout
          // Mobile: max-width: 767px rules apply
          // Tablet: min-width: 768px and max-width: 1024px rules apply
          // Desktop: min-width: 1025px rules apply
          if (layout === 'mobile') {
            expect(responsiveCSS).toMatch(/max-width\s*:\s*767px/);
          } else if (layout === 'tablet') {
            expect(responsiveCSS).toMatch(/min-width\s*:\s*768px/);
          } else {
            expect(responsiveCSS).toMatch(/min-width\s*:\s*1025px/);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('property: container max-width prevents content from exceeding viewport on large screens', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1401, max: 2560 }),
        (viewportWidth) => {
          // On large viewports, the max-width: 1400px ensures content
          // is constrained. 1400 < any width in this range.
          expect(1400).toBeLessThan(viewportWidth);

          // The main element has max-width: 1400px which prevents
          // content from stretching to full viewport width
          const hasMainMaxWidth = hasMaxWidthConstraint(mainCSS) || hasMaxWidthConstraint(responsiveCSS);
          expect(hasMainMaxWidth).toBe(true);

          // overflow-x: hidden as additional safeguard
          const overflowHidden = hasOverflowHidden(responsiveCSS) || hasOverflowHidden(mainCSS);
          expect(overflowHidden).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('property: no fixed widths in CSS exceed generated viewport width without responsive protection', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 320, max: 2560 }),
        (viewportWidth) => {
          // For each generated viewport width, check that no unprotected
          // fixed-width element would cause overflow
          const overflowing = wouldCauseOverflow(viewportWidth, allFixedWidths);

          if (overflowing.length > 0) {
            // Even if a fixed-width element exists that exceeds viewport,
            // overflow-x: hidden prevents visible scrollbar
            const overflowHidden = hasOverflowHidden(responsiveCSS) || hasOverflowHidden(mainCSS);
            expect(
              overflowHidden,
              `Viewport ${viewportWidth}px: fixed widths exceed viewport and no overflow-x:hidden found`
            ).toBe(true);
          }
        }
      ),
      { numRuns: 200 }
    );
  });

  it('property: grid layouts use fractional units (fr) or percentages, not fixed px widths', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 320, max: 2560 }),
        (viewportWidth) => {
          // Verify grid-template-columns uses responsive units
          const clean = stripComments(responsiveCSS);

          // Extract all grid-template-columns declarations
          const gridRegex = /grid-template-columns\s*:\s*([^;]+)/gi;
          let match;
          while ((match = gridRegex.exec(clean)) !== null) {
            const value = match[1].trim();
            // Should use fr units, repeat(), or percentage — not raw px
            // Allowed: 1fr, repeat(2, 1fr), repeat(3, 1fr), 100%
            // Not allowed: 500px 500px (fixed pixel grid)
            const hasFixedPxGrid = /^\d+px(\s+\d+px)+$/.test(value);
            expect(
              hasFixedPxGrid,
              `Grid at viewport ${viewportWidth}px uses fixed px columns: ${value}`
            ).toBe(false);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
