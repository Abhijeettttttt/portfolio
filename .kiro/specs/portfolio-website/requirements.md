# Requirements Document

## Introduction

This document defines the requirements for Abhijeet Raj's personal portfolio website. The website uses a neomorphism design language throughout — featuring soft shadows, raised and inset elements on a light background (#e0e5ec or similar). The site is interactive yet minimal, showcasing education, work experience, technical skills, certifications, and projects in a clean, engaging layout.

## Glossary

- **Portfolio_Website**: The complete single-page or multi-section web application serving as Abhijeet Raj's personal portfolio
- **Neomorphism_Engine**: The design system responsible for applying soft shadow styling (raised/inset effects) consistently across all UI elements
- **Hero_Section**: The top section displaying the owner's name, title, and key contact links
- **Navigation_Bar**: The fixed or sticky navigation component providing access to all sections
- **Education_Section**: The section displaying academic background and qualifications
- **Experience_Section**: The section displaying professional work history
- **Skills_Section**: The section displaying technical competencies organized by category
- **Projects_Section**: The section displaying portfolio projects with details and links
- **Certifications_Section**: The section displaying professional certifications
- **Contact_Section**: The section providing contact information and a contact form or links
- **Interactive_Element**: Any UI component that responds to user interaction (hover, click, scroll) with visual feedback
- **Card_Component**: A reusable container element styled with neomorphic raised or inset shadows

## Requirements

### Requirement 1: Neomorphism Design System

**User Story:** As a visitor, I want the website to have a consistent neomorphism aesthetic, so that it feels modern, cohesive, and visually distinctive.

#### Acceptance Criteria

1. THE Neomorphism_Engine SHALL apply a background color of #e0e5ec as the base for all page sections
2. THE Neomorphism_Engine SHALL render raised elements using a light shadow (offset toward top-left) and a dark shadow (offset toward bottom-right) with an offset between 5px and 10px and a blur radius between 10px and 20px to create a 3D convex appearance
3. THE Neomorphism_Engine SHALL render inset elements using inward-directed light and dark shadows with the same offset and blur ranges as raised elements to create a concave pressed appearance
4. THE Neomorphism_Engine SHALL style all buttons as pill shapes with a border-radius equal to half the element height and with soft outer shadows matching the raised element shadow parameters
5. WHEN a user hovers over an Interactive_Element, THE Neomorphism_Engine SHALL transition the element from a raised state to a pressed (inset) state within 200ms
6. THE Neomorphism_Engine SHALL apply a uniform border-radius of 15px and identical shadow offset, blur, and color values across all Card_Component instances on a given page
7. WHILE the viewport width is less than 768px, THE Neomorphism_Engine SHALL reduce shadow offset and blur values by 50% to maintain the neomorphism effect at smaller scales

### Requirement 2: Hero Section

**User Story:** As a visitor, I want to immediately see who this portfolio belongs to and how to reach them, so that I can quickly understand the portfolio owner's identity.

#### Acceptance Criteria

1. THE Hero_Section SHALL display the name "Abhijeet Raj" as an h1 heading with a font size of at least 2.5rem, positioned as the first visible content within the viewport on page load
2. THE Hero_Section SHALL display a professional title or tagline of no more than 100 characters describing the portfolio owner's role
3. THE Hero_Section SHALL provide links to email (abhijeetchauhan9631@gmail.com) using a mailto: link, LinkedIn, and GitHub as neomorphic icon buttons that open external profiles in a new tab
4. THE Hero_Section SHALL include a call-to-action button labeled "View My Work" that smooth-scrolls to the Projects_Section
5. WHEN the page loads, THE Hero_Section SHALL render with a fade-in and upward translate entrance animation completing within 500ms
6. THE Hero_Section SHALL be fully visible without scrolling on viewports of 320px width or greater

### Requirement 3: Navigation

**User Story:** As a visitor, I want easy navigation between sections, so that I can quickly find the information I need.

#### Acceptance Criteria

1. THE Navigation_Bar SHALL provide links to all major sections: About, Education, Experience, Skills, Projects, Certifications, and Contact
2. THE Navigation_Bar SHALL remain visible while scrolling by using a sticky or fixed position at the top of the viewport
3. WHEN a navigation link is clicked, THE Portfolio_Website SHALL smooth-scroll to the corresponding section within 600ms
4. WHEN the viewport width is less than 768px, THE Navigation_Bar SHALL collapse into a hamburger menu with a neomorphic toggle button that expands and collapses the menu on click
5. WHILE a section occupies more than 50% of the visible viewport, THE Navigation_Bar SHALL highlight the corresponding navigation link with a neomorphic inset style to indicate the active section

### Requirement 4: Education Section

**User Story:** As a visitor, I want to see Abhijeet's educational background, so that I can understand his academic qualifications.

#### Acceptance Criteria

1. THE Education_Section SHALL display a section heading titled "Education" and three education entries in reverse-chronological order: VIT Vellore (B.Tech CSE, CGPA 8.80/10, 2022–2026 Expected), Gyansthali High School (Senior Secondary CBSE, 79.2%, 2020–2022), and Lohia Nagar Mt. Carmel High School (Secondary ICSE, 78.6%, 2018–2020)
2. THE Education_Section SHALL present each entry in a separate Card_Component with neomorphic raised styling, arranged in a vertical stack on viewports below 768px and in a horizontal row on viewports 768px and above
3. THE Education_Section SHALL display institution name, degree/level, score, and duration for each entry, with the institution name as the most prominent text element within each card
4. IF the Education_Section contains fewer than three education entries due to a rendering failure, THEN THE Education_Section SHALL still display the successfully rendered entries without breaking the page layout

### Requirement 5: Experience Section

**User Story:** As a visitor, I want to see Abhijeet's professional experience, so that I can evaluate his industry exposure.

#### Acceptance Criteria

1. THE Experience_Section SHALL display a section heading titled "Experience" and three experience entries: Ericsson (Data and Automation Engineer, March 2025 – Present), Kalki NI (AI Intern, Apr 2025 – Jun 2025), and Krizpay (Frontend Intern under VITTBI, Feb 2025 – May 2025)
2. THE Experience_Section SHALL present each entry in a Card_Component displaying the role title, company name, duration, and a description of responsibilities between 20 and 150 characters in length
3. THE Experience_Section SHALL arrange entries in reverse chronological order (most recent first), determined by start date
4. THE Experience_Section SHALL visually distinguish each Card_Component as a separate block with visible boundaries or spacing of at least 8px between entries

### Requirement 6: Skills Section

**User Story:** As a visitor, I want to see Abhijeet's technical skills organized by category, so that I can quickly assess his technical breadth.

#### Acceptance Criteria

1. THE Skills_Section SHALL organize skills into categories: Languages, Web Development, ML & Data Science, Cloud & Dev Tools, and Practices, each with a visible category heading displayed above its group of skill tags
2. THE Skills_Section SHALL display each skill as an individual neomorphic pill-shaped tag within its category, with a minimum tap target size of 44×44 CSS pixels
3. THE Skills_Section SHALL include the following skills per category: Languages (JAVA, Python, JavaScript, SQL), Web Development (React.js, Node.js, CSS3, MongoDB), ML & Data Science (Seaborn, Pandas, NumPy, Matplotlib, TensorFlow), Cloud & Dev Tools (Azure, AWS, Git, GitHub, VS Code, Postman), Practices (Agile, Scrum, SDLC, Code Reviews)
4. WHEN a user hovers over a skill tag on a pointer-enabled device, THE Neomorphism_Engine SHALL transition the tag from a raised state to a pressed inset state within 200ms
5. WHEN a user taps a skill tag on a touch device, THE Neomorphism_Engine SHALL briefly apply the pressed inset effect for 300ms before returning to the raised state

### Requirement 7: Projects Section

**User Story:** As a visitor, I want to see Abhijeet's projects with details, so that I can evaluate his practical development experience.

#### Acceptance Criteria

1. THE Projects_Section SHALL display six projects: GeoLive, Last Attempt, Personality-Mimicking AI Chatbot, Smart Client Portal, Bus Tracking Application, and Shinelix
2. THE Projects_Section SHALL present each project in a Card_Component displaying the project name, up to 6 technology tags, and a brief description of 2–3 bullet points summarizing key accomplishments
3. WHEN a user clicks on a project Card_Component, THE Portfolio_Website SHALL open an expanded view or modal displaying the project name, full technology stack, all description bullet points (3–5), and a link to the project or repository if available
4. THE Projects_Section SHALL display the technology tags for each project as pill-shaped neomorphic badges
5. WHEN the expanded view or modal is open, IF the user clicks a close button or clicks outside the expanded content area, THEN THE Portfolio_Website SHALL dismiss the expanded view and return to the default Projects_Section layout

### Requirement 8: Certifications Section

**User Story:** As a visitor, I want to see Abhijeet's certifications, so that I can understand his validated credentials.

#### Acceptance Criteria

1. THE Certifications_Section SHALL display seven certifications: Azure AI Engineer Associate (AI-102), Oracle Cloud Infrastructure 2025 Data Science Professional, Oracle Certified Foundations Associate, TCS iON Career Edge, Accenture Nordics Software Engineering Simulation, Programming for Everybody (Python), and C for Everyone
2. THE Certifications_Section SHALL present each certification in a neomorphic Card_Component displaying the certification name and the issuing organization (Microsoft, Oracle, TCS, Accenture, or University of Michigan as applicable) without expanded descriptions
3. THE Certifications_Section SHALL visually distinguish cloud certifications (Azure AI Engineer Associate, Oracle Cloud Infrastructure 2025 Data Science Professional, Oracle Certified Foundations Associate) from course completions (TCS iON Career Edge, Accenture Nordics Software Engineering Simulation, Programming for Everybody, C for Everyone) by applying a dedicated icon or a distinct background accent color to cloud certification cards that is not present on course completion cards
4. THE Certifications_Section SHALL arrange certification cards in a responsive grid layout displaying a maximum of 3 columns on viewports above 1024px, 2 columns between 768px and 1024px, and a single column below 768px

### Requirement 9: Contact Section

**User Story:** As a visitor, I want to easily contact Abhijeet, so that I can reach out for opportunities or collaboration.

#### Acceptance Criteria

1. THE Contact_Section SHALL display email (abhijeetchauhan9631@gmail.com) as a clickable mailto: link and phone (+91 9142257108) as a clickable tel: link
2. THE Contact_Section SHALL provide icon links to LinkedIn and GitHub profiles styled as neomorphic buttons that open in a new browser tab
3. THE Contact_Section SHALL include a contact form with required fields for name (maximum 100 characters), email (maximum 254 characters), and message (maximum 1000 characters), styled with neomorphic inset input fields and a raised submit button
4. IF the visitor submits the contact form with an empty required field or an invalid email format, THEN THE Contact_Section SHALL display an inline error message below the invalid field indicating the validation issue and SHALL NOT submit the form
5. WHEN the visitor submits the contact form with all fields valid, THE Contact_Section SHALL display a success confirmation message within 2 seconds and clear all form fields

### Requirement 10: Responsive Design

**User Story:** As a visitor on any device, I want the portfolio to display correctly, so that I can view it on mobile, tablet, or desktop.

#### Acceptance Criteria

1. THE Portfolio_Website SHALL adapt its layout from single-column on mobile (below 768px) to two-column on tablet (768px–1024px) to multi-column on desktop (above 1024px)
2. THE Portfolio_Website SHALL maintain readable font sizes (minimum 16px body text) across all viewport widths from 320px to 2560px
3. THE Portfolio_Website SHALL preserve neomorphic shadow effects proportionally across all breakpoints, reducing shadow values by 50% on viewports below 768px
4. WHEN the viewport width changes, THE Portfolio_Website SHALL reflow content without horizontal scrolling at any width between 320px and 2560px

### Requirement 11: Interactivity and Animations

**User Story:** As a visitor, I want subtle animations and interactive feedback, so that the website feels alive and engaging without being distracting.

#### Acceptance Criteria

1. WHEN at least 20% of a section's height enters the viewport, THE Portfolio_Website SHALL animate its content with a fade-in (opacity 0 to 1) and upward translate of 20px completing within 400ms
2. WHEN a user hovers over a Card_Component, THE Neomorphism_Engine SHALL increase shadow offset by 2px and blur by 4px to create a lift effect, transitioning within 150ms
3. THE Portfolio_Website SHALL limit all CSS transition durations to a maximum of 400ms
4. WHEN the user has enabled the "prefers-reduced-motion" accessibility setting, THE Portfolio_Website SHALL disable all transform and opacity animations, displaying content in its final state immediately
5. WHEN a section scrolls out of the viewport and then re-enters, THE Portfolio_Website SHALL replay the entrance animation

### Requirement 12: Performance and Accessibility

**User Story:** As a visitor, I want the website to load fast and be accessible, so that I can use it efficiently regardless of connection speed or assistive technology.

#### Acceptance Criteria

1. THE Portfolio_Website SHALL achieve a Lighthouse Performance score of 90 or above on mobile using default Lighthouse mobile emulation settings
2. THE Portfolio_Website SHALL use semantic HTML elements (header, nav, main, section, footer) for document structure
3. THE Portfolio_Website SHALL provide alt text for all images (between 1 and 150 characters describing the image content) and aria-labels for all icon-only buttons
4. THE Portfolio_Website SHALL support keyboard navigation for all interactive elements in a logical reading order (top-to-bottom, left-to-right) with visible focus indicators having at least a 2px outline and a minimum 3:1 contrast ratio against adjacent colors, styled in neomorphic fashion
5. THE Portfolio_Website SHALL maintain a color contrast ratio of at least 4.5:1 for normal text (below 18pt) and at least 3:1 for large text (18pt or above, or 14pt bold) and non-text UI components against the neomorphic background
6. THE Portfolio_Website SHALL deliver a total initial page transfer size of no more than 1500 KB over the network to ensure usability on slow connections
