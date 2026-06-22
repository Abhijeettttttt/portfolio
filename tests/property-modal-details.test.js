import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { renderModalContent } from '../scripts/projects-modal.js';

/**
 * Property 4: Project modal displays complete details
 *
 * For any project data object, opening its modal SHALL display the project name,
 * all technology tags from the source data (full stack, not truncated to 6),
 * between 3 and 5 description bullet points, and a repository link if one exists
 * in the source data.
 *
 * **Validates: Requirements 7.3**
 */
describe('Property 4: Project modal displays complete details', () => {
  // Generator for project data with varying tag counts (0-20), fullBullets (0-10), and optional repoUrl
  const projectArbitrary = fc.record({
    name: fc.string({ minLength: 1, maxLength: 50 }),
    techTags: fc.array(fc.string({ minLength: 1, maxLength: 30 }), { minLength: 0, maxLength: 20 }),
    fullBullets: fc.array(fc.string({ minLength: 1, maxLength: 200 }), { minLength: 0, maxLength: 10 }),
    repoUrl: fc.oneof(
      fc.constant(null),
      fc.webUrl()
    ),
  });

  it('should display project name matching the source', () => {
    fc.assert(
      fc.property(projectArbitrary, (project) => {
        const result = renderModalContent(project);
        expect(result.name).toBe(project.name);
      }),
      { numRuns: 100 }
    );
  });

  it('should display ALL tech tags (count equals source techTags length)', () => {
    fc.assert(
      fc.property(projectArbitrary, (project) => {
        const result = renderModalContent(project);
        expect(result.allTags.length).toBe(project.techTags.length);
        expect(result.allTags).toEqual(project.techTags);
      }),
      { numRuns: 100 }
    );
  });

  it('should display between 3 and 5 description bullets when source has enough', () => {
    // Use projects that have at least 3 fullBullets to test the constraint
    const projectWithBullets = fc.record({
      name: fc.string({ minLength: 1, maxLength: 50 }),
      techTags: fc.array(fc.string({ minLength: 1, maxLength: 30 }), { minLength: 0, maxLength: 20 }),
      fullBullets: fc.array(fc.string({ minLength: 1, maxLength: 200 }), { minLength: 3, maxLength: 10 }),
      repoUrl: fc.oneof(fc.constant(null), fc.webUrl()),
    });

    fc.assert(
      fc.property(projectWithBullets, (project) => {
        const result = renderModalContent(project);
        expect(result.bullets.length).toBeGreaterThanOrEqual(3);
        expect(result.bullets.length).toBeLessThanOrEqual(5);
      }),
      { numRuns: 100 }
    );
  });

  it('should display repo link if and only if repoUrl is non-null in source', () => {
    fc.assert(
      fc.property(projectArbitrary, (project) => {
        const result = renderModalContent(project);
        if (project.repoUrl !== null && project.repoUrl !== '') {
          expect(result.repoUrl).toBe(project.repoUrl);
        } else {
          expect(result.repoUrl).toBeNull();
        }
      }),
      { numRuns: 100 }
    );
  });
});
