# Implementation Plan: Portfolio Website

## Overview

Build Abhijeet Raj's personal portfolio website using vanilla HTML, CSS, and JavaScript with a neomorphism design system. The implementation proceeds from foundational file structure and design tokens, through section-by-section HTML/CSS/JS development, to integration testing and accessibility validation.

## Tasks

- [x] 1. Set up project structure and neomorphism design system
  - [x] 1.1 Create directory structure and base HTML file
    - Create `index.html` with semantic structure (header, nav, main with section elements, footer)
    - Create `styles/` and `scripts/` directories
    - Add meta viewport tag, charset, and page title
    - Link all CSS and JS files in correct order
    - _Requirements: 12.2_

  - [x] 1.2 Implement neomorphism CSS custom properties and utility classes
    - Create `styles/neomorphism.css` with all CSS variables (--neo-bg, --neo-light-shadow, --neo-dark-shadow, offsets, blur, radii, transition)
    - Implement `.neo-raised`, `.neo-inset`, `.neo-card`, `.neo-btn` utility classes
    - Add hover/active state transitions on `.neo-btn` (raised → inset within 200ms)
    - Add mobile media query reducing shadow offset/blur by 50% below 768px
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

  - [x] 1.3 Create base layout and responsive CSS
    - Create `styles/main.css` with reset, typography (min 16px body), and base styles
    - Create `styles/responsive.css` with breakpoints: mobile (<768px single-column), tablet (768–1024px two-column), desktop (>1024px multi-column)
    - Set max-width container (1400px) for large viewports
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

  - [x] 1.4 Create animations CSS file
    - Create `styles/animations.css` with keyframes for fade-in + translateY(20px → 0)
    - Define `.animate-in` class with opacity and transform transition (≤400ms)
    - Add `prefers-reduced-motion` media query that disables all animations
    - _Requirements: 11.1, 11.3, 11.4_

- [x] 2. Implement navigation and hero sections
  - [x] 2.1 Build navigation bar HTML and CSS
    - Add sticky nav with logo/name link and anchor links to all sections (About, Education, Experience, Skills, Projects, Certifications, Contact)
    - Style with neomorphism (raised bar, inset active link)
    - Add hamburger toggle button for mobile (<768px) with neomorphic styling
    - Ensure visible focus indicators (2px outline, 3:1 contrast) on all nav links
    - _Requirements: 3.1, 3.2, 3.4, 12.4_

  - [x] 2.2 Implement navigation JavaScript
    - Create `scripts/navigation.js` with smooth-scroll behavior (600ms) for nav links
    - Implement IntersectionObserver (threshold: 0.5) to highlight active section link with `.neo-inset`
    - Implement hamburger menu toggle (expand/collapse) for mobile
    - Ensure keyboard accessibility for hamburger menu
    - _Requirements: 3.3, 3.4, 3.5_

  - [x] 2.3 Build hero section HTML and CSS
    - Add h1 "Abhijeet Raj" (≥2.5rem), tagline paragraph (≤100 chars), social icon buttons (email mailto:, LinkedIn, GitHub opening in new tab), and "View My Work" CTA button
    - Style with neomorphism: icon buttons as `.neo-btn`, CTA as pill button
    - Ensure hero is fully visible without scrolling at 320px width
    - Add aria-labels on icon-only buttons
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.6, 12.3_

  - [x] 2.4 Implement hero entrance animation
    - Apply fade-in + translateY(20px → 0) animation on page load, completing within 500ms
    - Respect `prefers-reduced-motion` (show final state immediately)
    - _Requirements: 2.5, 11.4_

- [x] 3. Checkpoint - Verify base structure
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Implement content sections (Education, Experience, Skills, Certifications)
  - [x] 4.1 Build education section
    - Add "Education" heading and three cards in reverse-chronological order: VIT Vellore (B.Tech CSE, CGPA 8.80/10, 2022–2026 Expected), Gyansthali High School (Senior Secondary CBSE, 79.2%, 2020–2022), Lohia Nagar Mt. Carmel High School (Secondary ICSE, 78.6%, 2018–2020)
    - Each card displays institution name (prominent), degree/level, score, duration
    - Style as `.neo-card` with vertical stack on mobile, horizontal row on tablet/desktop
    - Add hover lift effect (shadow offset +2px, blur +4px, 150ms transition)
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 11.2_

  - [x] 4.2 Build experience section
    - Add "Experience" heading and three cards in reverse chronological order: Ericsson (Data and Automation Engineer, March 2025 – Present), Kalki NI (AI Intern, Apr 2025 – Jun 2025), Krizpay/VITTBI (Frontend Intern, Feb 2025 – May 2025)
    - Each card shows role title, company name, duration, and description (20–150 chars)
    - At least 8px spacing between cards, neomorphic raised styling
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 11.2_

  - [x] 4.3 Build skills section
    - Add "Skills" heading with category groups: Languages, Web Development, ML & Data Science, Cloud & Dev Tools, Practices
    - Each skill rendered as a neomorphic pill tag with min 44×44px tap target
    - Add hover interaction (raised → inset, 200ms) and touch interaction (inset 300ms then revert)
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [x] 4.4 Build certifications section
    - Add "Certifications" heading and seven certification cards
    - Each card shows certification name and issuing organization
    - Visually distinguish cloud certs (Azure, Oracle OCI, Oracle Foundations) from course completions with distinct icon or accent color
    - Responsive grid: 3 columns (>1024px), 2 columns (768–1024px), 1 column (<768px)
    - _Requirements: 8.1, 8.2, 8.3, 8.4_

  - [x] 4.5 Write property tests for card rendering constraints
    - **Property 3: Project card rendering respects tag and bullet constraints**
    - **Validates: Requirements 7.2**

- [x] 5. Implement projects section with modal
  - [x] 5.1 Build projects section HTML and CSS
    - Add "Projects" heading and six project cards: GeoLive, Last Attempt, Personality-Mimicking AI Chatbot, Smart Client Portal, Bus Tracking Application, Shinelix
    - Each card shows project name, up to 6 tech tags as pill badges, and 2–3 brief bullet points
    - Style cards with neomorphic raised effect and hover lift
    - _Requirements: 7.1, 7.2, 7.4, 11.2_

  - [x] 5.2 Implement project data module
    - Create `scripts/projects-modal.js` with project data array containing all six projects (id, name, tagline, techTags, briefBullets, fullBullets, repoUrl)
    - Implement card rendering function that limits visible tags to 6 and bullets to 2–3
    - _Requirements: 7.2_

  - [x] 5.3 Implement project modal functionality
    - Build modal overlay with project name, full tech stack (all tags), 3–5 description bullets, repo link (if available), and close button
    - Implement open on card click, close on: close button, backdrop click, Escape key
    - Add focus trap inside modal for accessibility
    - Lock body scroll when modal is open
    - Debounce modal toggle (100ms) to prevent rapid open/close flicker
    - _Requirements: 7.3, 7.5, 12.4_

  - [x] 5.4 Write property test for modal complete details
    - **Property 4: Project modal displays complete details**
    - **Validates: Requirements 7.3**

- [x] 6. Implement contact section with form validation
  - [x] 6.1 Build contact section HTML and CSS
    - Add email (mailto:) and phone (tel:) links, LinkedIn and GitHub icon buttons (new tab)
    - Build contact form with name (maxlength=100), email (maxlength=254), message (maxlength=1000) fields
    - Style inputs with `.neo-inset`, submit button with `.neo-btn`
    - Add aria-labels and proper form labels for accessibility
    - _Requirements: 9.1, 9.2, 9.3, 12.3, 12.4_

  - [x] 6.2 Implement form validation JavaScript
    - Create `scripts/form-validation.js` with `validateForm` function
    - Validate: required fields (reject empty/whitespace-only), email pattern, max lengths
    - Display inline error messages below invalid fields
    - On valid submission: POST to Formspree/EmailJS, show success message within 2s, clear fields
    - Handle network failure gracefully (show error, keep form data)
    - _Requirements: 9.4, 9.5_

  - [x] 6.3 Write property tests for form validation
    - **Property 1: Form validation rejects all invalid inputs**
    - **Property 2: Form validation accepts all valid inputs**
    - **Validates: Requirements 9.4, 9.5**

- [x] 7. Checkpoint - Verify all sections render correctly
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Implement scroll animations and finalize interactivity
  - [x] 8.1 Implement scroll animation controller
    - Create `scripts/animations.js` with ScrollAnimator class using IntersectionObserver (threshold: 0.2)
    - Add `.animate-in` class on section entry, replay on re-entry
    - Respect `prefers-reduced-motion`: skip animations, show final state
    - Cap all transitions at 400ms
    - Provide fallback if IntersectionObserver not supported (show all content in final state)
    - _Requirements: 11.1, 11.3, 11.4, 11.5_

  - [x] 8.2 Create main.js entry point and wire all modules together
    - Create `scripts/main.js` that initializes navigation, animations, form validation, and project modal modules
    - Ensure all event listeners are registered on DOMContentLoaded
    - Verify graceful degradation with JavaScript disabled (nav links work as standard anchors)
    - _Requirements: 3.3, 11.1_

  - [x] 8.3 Write property test for transition duration maximum
    - **Property 6: All CSS transitions respect the 400ms maximum**
    - **Validates: Requirements 11.3**

- [x] 9. Accessibility and performance validation
  - [x] 9.1 Ensure accessibility compliance
    - Verify all images have alt text (1–150 chars), all icon buttons have aria-labels
    - Verify keyboard tab order is logical (top-to-bottom, left-to-right)
    - Add visible focus indicators (2px outline, neomorphic styled, 3:1 contrast)
    - Verify color contrast ≥4.5:1 for normal text and ≥3:1 for large text against #e0e5ec
    - Use semantic HTML throughout (header, nav, main, section, footer)
    - _Requirements: 12.2, 12.3, 12.4, 12.5_

  - [x] 9.2 Write property test for accessibility attributes
    - **Property 7: Accessibility attributes are present and well-formed**
    - **Validates: Requirements 12.3**

  - [x] 9.3 Write property test for no horizontal overflow
    - **Property 5: No horizontal overflow at any supported viewport width**
    - **Validates: Requirements 10.4**

  - [x] 9.4 Optimize for performance
    - Inline critical CSS in `<head>` for fast first paint
    - Ensure total page transfer size ≤1500 KB
    - Verify Lighthouse Performance score target ≥90
    - Add gzip-friendly asset structure
    - _Requirements: 12.1, 12.6_

- [x] 10. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- The site uses no build tools — files are directly served as static assets
- Form submission integrates with a third-party service (Formspree or EmailJS); the endpoint URL should be configured during implementation
- All interactivity degrades gracefully when JavaScript is disabled

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "1.4"] },
    { "id": 2, "tasks": ["2.1", "2.3"] },
    { "id": 3, "tasks": ["2.2", "2.4"] },
    { "id": 4, "tasks": ["4.1", "4.2", "4.3", "4.4", "5.1"] },
    { "id": 5, "tasks": ["4.5", "5.2", "6.1"] },
    { "id": 6, "tasks": ["5.3", "5.4", "6.2"] },
    { "id": 7, "tasks": ["6.3", "8.1"] },
    { "id": 8, "tasks": ["8.2", "8.3"] },
    { "id": 9, "tasks": ["9.1", "9.4"] },
    { "id": 10, "tasks": ["9.2", "9.3"] }
  ]
}
```
