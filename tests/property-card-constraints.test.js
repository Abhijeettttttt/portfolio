import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { renderProjectCard } from '../scripts/projects-modal.js';

/**
 * Property 3: Project card rendering respects tag and bullet constraints
 * 
 * For any valid project data object, rendering it as a project card SHALL produce
 * at most 6 visible technology tags and between 2 and 3 visible description bullet
 * points, regardless of how many tags or bullets exist in the source data.
 * 
 * **Validates: Requirements 7.2**
 */
describe('Property 3: Project card rendering respects tag and bullet constraints', () => {
  // Generator for project data with varying tag counts (0-20) and bullet counts (0-10)
  const projectArbitrary = fc.record({
    name: fc.string({ minLength: 1, maxLength: 50 }),
    techTags: fc.array(fc.string({ minLength: 1, maxLength: 30 }), { minLength: 0, maxLength: 20 }),
    briefBullets: fc.array(fc.string({ minLength: 1, maxLength: 150 }), { minLength: 2, maxLength: 10 }),
  });

  it('should render at most 6 visible technology tags', () => {
    fc.assert(
      fc.property(projectArbitrary, (project) => {
        const result = renderProjectCard(project);
        expect(result.visibleTags.length).toBeLessThanOrEqual(6);
      }),
      { numRuns: 100 }
    );
  });

  it('should render between 2 and 3 visible description bullet points', () => {
    fc.assert(
      fc.property(projectArbitrary, (project) => {
        const result = renderProjectCard(project);
        expect(result.visibleBullets.length).toBeGreaterThanOrEqual(2);
        expect(result.visibleBullets.length).toBeLessThanOrEqual(3);
      }),
      { numRuns: 100 }
    );
  });

  it('should never exceed 6 tags regardless of input size', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 30 }), { minLength: 0, maxLength: 20 }),
        (techTags) => {
          const result = renderProjectCard({
            name: 'Test Project',
            techTags,
            briefBullets: ['Bullet 1', 'Bullet 2'],
          });
          expect(result.visibleTags.length).toBeLessThanOrEqual(6);
          // Visible tags should be a prefix of the original
          expect(result.visibleTags).toEqual(techTags.slice(0, Math.min(techTags.length, 6)));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should constrain bullets to 2-3 regardless of input count', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 150 }), { minLength: 2, maxLength: 10 }),
        (briefBullets) => {
          const result = renderProjectCard({
            name: 'Test Project',
            techTags: ['JS'],
            briefBullets,
          });
          expect(result.visibleBullets.length).toBeGreaterThanOrEqual(2);
          expect(result.visibleBullets.length).toBeLessThanOrEqual(3);
        }
      ),
      { numRuns: 100 }
    );
  });
});
