# Design Document: Portfolio Website

## Overview

This design document describes the technical architecture for Abhijeet Raj's personal portfolio website. The site is a single-page application (SPA) built with vanilla HTML, CSS, and JavaScript — no framework overhead — to maximize performance and minimize bundle size. The entire visual identity is driven by a neomorphism design system: soft shadows on a light (#e0e5ec) background creating raised and inset 3D effects.

The website comprises eight content sections (Hero, About/Education, Experience, Skills, Projects, Certifications, Contact) plus a sticky navigation bar. It targets viewports from 320px to 2560px with three responsive breakpoints (mobile < 768px, tablet 768–1024px, desktop > 1024px).

Key design decisions:
- **Vanilla stack (HTML + CSS + JS)**: No React/Next.js build step means faster load, simpler deployment, and a total transfer size well under 1500 KB.
- **CSS custom properties for the neomorphism engine**: All shadow values, colors, and border-radii are defined as CSS variables, making them easy to scale across breakpoints.
- **Intersection Observer for scroll animations**: Lightweight, performant, and respects `prefers-reduced-motion`.
- **Client-side form validation**: No backend dependency for the contact form; integrates with a third-party service (e.g., Formspree or EmailJS) for submission.

## Architecture

```mermaid
graph TD
    subgraph Browser
        A[index.html] --> B[styles/main.css]
        A --> C[styles/neomorphism.css]
        A --> D[styles/responsive.css]
        A --> E[styles/animations.css]
        A --> F[scripts/main.js]
        F --> G[scripts/navigation.js]
        F --> H[scripts/animations.js]
        F --> I[scripts/form-validation.js]
        F --> J[scripts/projects-modal.js]
    end

    subgraph External
        K[Formspree / EmailJS API]
        L[LinkedIn Profile]
        M[GitHub Profile]
    end

    I -->|POST form data| K
    A -->|Links| L
    A -->|Links| M
```

### Layer Breakdown

| Layer | Responsibility | Files |
|-------|---------------|-------|
| Structure | Semantic HTML layout, accessibility | `index.html` |
| Design System | Neomorphism variables, shadow mixins, base styles | `styles/neomorphism.css` |
| Layout | Grid, flexbox, responsive breakpoints | `styles/responsive.css` |
| Motion | Transitions, keyframe animations | `styles/animations.css` |
| Behavior | Navigation, scroll observation, form validation, modals | `scripts/*.js` |

### Deployment

Static hosting on Vercel or GitHub Pages. No server-side rendering or build step required. Assets served with gzip/brotli compression.

## Components and Interfaces

### 1. Neomorphism Engine (CSS Custom Properties)

The engine is implemented as a set of CSS custom properties and utility classes — not a JavaScript runtime.

```css
:root {
  /* Base */
  --neo-bg: #e0e5ec;
  --neo-light-shadow: #ffffff;
  --neo-dark-shadow: #a3b1c6;

  /* Raised element (convex) */
  --neo-raised-offset: 8px;
  --neo-raised-blur: 16px;
  --neo-raised-shadow:
    calc(-1 * var(--neo-raised-offset)) calc(-1 * var(--neo-raised-offset)) var(--neo-raised-blur) var(--neo-light-shadow),
    var(--neo-raised-offset) var(--neo-raised-offset) var(--neo-raised-blur) var(--neo-dark-shadow);

  /* Inset element (concave / pressed) */
  --neo-inset-shadow:
    inset calc(-1 * var(--neo-raised-offset)) calc(-1 * var(--neo-raised-offset)) var(--neo-raised-blur) var(--neo-light-shadow),
    inset var(--neo-raised-offset) var(--neo-raised-offset) var(--neo-raised-blur) var(--neo-dark-shadow);

  /* Card */
  --neo-card-radius: 15px;

  /* Button (pill) */
  --neo-btn-radius: 9999px;

  /* Transition */
  --neo-transition: 200ms ease;
}

/* Mobile override (<768px): reduce by 50% */
@media (max-width: 767px) {
  :root {
    --neo-raised-offset: 4px;
    --neo-raised-blur: 8px;
  }
}
```

**Utility classes:**
- `.neo-raised` — applies raised shadow
- `.neo-inset` — applies inset shadow
- `.neo-card` — card with radius + raised shadow
- `.neo-btn` — pill button with raised shadow
- `.neo-btn:hover` / `.neo-btn:active` — transitions to inset

### 2. Navigation Component

**Interface:**
```
NavigationBar
├── Logo / Name (link to top)
├── NavLinks[] — anchor links with smooth-scroll
├── HamburgerToggle (mobile only)
└── ActiveSectionHighlight (IntersectionObserver driven)
```

**Behavior:**
- `position: sticky; top: 0;` with a z-index above content
- JavaScript `IntersectionObserver` with `threshold: 0.5` monitors each section
- Active link receives `.neo-inset` class
- Hamburger opens/closes a slide-down menu on mobile (< 768px) with a neomorphic toggle button

### 3. Hero Section

**Interface:**
```
HeroSection
├── Heading (h1: "Abhijeet Raj")
├── Tagline (p: professional title, ≤100 chars)
├── SocialIcons[] — neomorphic icon buttons (email, LinkedIn, GitHub)
└── CTAButton — "View My Work" → smooth-scrolls to #projects
```

**Behavior:**
- Entrance animation: `opacity: 0 → 1`, `translateY(20px → 0)` over 500ms on page load
- Fully visible without scroll at 320px minimum

### 4. Section Cards (Education, Experience, Certifications)

**Interface:**
```
SectionCard
├── Title (institution / company / cert name)
├── Subtitle (degree / role / issuer)
├── Meta (duration, score)
└── Description (optional, 20–150 chars for experience)
```

**Behavior:**
- Hover: shadow offset increases by 2px, blur by 4px (lift effect) within 150ms
- Layout: vertical stack (mobile) → horizontal row or grid (tablet/desktop)

### 5. Skills Tags

**Interface:**
```
SkillsSection
├── CategoryGroup[]
│   ├── CategoryHeading
│   └── SkillTag[] — pill-shaped, min 44×44px tap target
```

**Behavior:**
- Hover (pointer): raised → inset in 200ms
- Touch: inset for 300ms then revert
- Implemented via `:hover` and a JS `touchstart`/`touchend` handler

### 6. Projects Section + Modal

**Interface:**
```
ProjectsSection
├── ProjectCard[]
│   ├── ProjectName
│   ├── TechTags[] (≤6 pill badges)
│   └── BriefDescription (2–3 bullet points)
└── ProjectModal (overlay)
    ├── ProjectName
    ├── FullTechStack
    ├── FullDescription (3–5 bullets)
    ├── RepoLink (if available)
    └── CloseButton
```

**Behavior:**
- Click card → open modal (overlay with backdrop)
- Close on: close button click, backdrop click, Escape key
- Focus trap inside modal for accessibility
- Body scroll lock when modal open

### 7. Contact Form

**Interface:**
```
ContactForm
├── NameInput (required, max 100 chars)
├── EmailInput (required, max 254 chars, email pattern)
├── MessageTextarea (required, max 1000 chars)
├── SubmitButton (.neo-btn)
├── InlineErrorMessages[]
└── SuccessMessage
```

**Behavior:**
- Client-side validation on submit
- Inline error displayed below invalid fields
- On valid submission: POST to Formspree/EmailJS → show success message within 2s → clear fields
- All inputs styled with `.neo-inset`

### 8. Animation Controller

**Interface:**
```javascript
// animations.js
class ScrollAnimator {
  constructor(options: { threshold: number, rootMargin: string })
  observe(elements: NodeList): void
  disconnect(): void
}
```

**Behavior:**
- Uses `IntersectionObserver` with `threshold: 0.2` (20% visibility)
- Adds `.animate-in` class triggering CSS transition (opacity + translateY)
- Re-triggers on re-entry (unobserves then re-observes after animation ends)
- Respects `prefers-reduced-motion`: skips animation, shows final state immediately
- All transitions capped at 400ms

## Data Models

Since this is a static site, "data" is embedded in HTML or defined as JavaScript constants for rendering. No database or API data layer is needed beyond the contact form submission.

### Project Data Structure

```javascript
const projects = [
  {
    id: "geolive",
    name: "GeoLive",
    tagline: "Real-Time Geopolitical Intelligence Dashboard",
    techTags: ["Next.js", "TypeScript", "Tailwind CSS", "Leaflet.js", "Framer Motion"],
    briefBullets: [
      "Live geopolitics dashboard with interactive world map and real-time event tracking",
      "Integrated GNews, NewsData, and GDELT APIs with fallback strategy",
      "Significance scoring engine (1–10) prioritizing events by impact and recency"
    ],
    fullBullets: [
      "Designed and developed a full-stack live geopolitics dashboard with interactive world map",
      "Integrated GNews, NewsData, and GDELT APIs for live headline aggregation with 60s polling",
      "Built a significance scoring engine (1–10) to prioritize global events",
      "Implemented responsive UI with Framer Motion animations and dark/light theme",
      "Deployed on Vercel with CI/CD via GitHub integration"
    ],
    repoUrl: null
  },
  {
    id: "last-attempt",
    name: "Last Attempt",
    tagline: "Exam Discovery Portal",
    techTags: ["React 18", "TypeScript", "Tailwind CSS", "Vite", "Fuse.js", "Recharts"],
    briefBullets: [
      "Centralized SPA for discovering 500+ competitive exams across India",
      "Client-side fuzzy search with interactive data visualizations",
      "WCAG 2.1 AA compliant with 187 passing unit tests"
    ],
    fullBullets: [
      "Built centralized SPA for 500+ competitive and professional exams across India",
      "Implemented client-side fuzzy search with Fuse.js and Recharts visualizations",
      "Designed polymorphic theme system with CSS custom properties",
      "Achieved WCAG 2.1 AA compliance and 187 passing Vitest tests",
      "Deployed on Vercel with static JSON data layer for zero-backend architecture"
    ],
    repoUrl: null
  },
  {
    id: "personality-chatbot",
    name: "Personality-Mimicking AI Chatbot",
    tagline: "LLM-Powered Conversational AI",
    techTags: ["Next.js", "TypeScript", "Tailwind CSS", "Groq API", "Llama 3.3"],
    briefBullets: [
      "Real-time AI chatbot replicating a person's communication style",
      "Personality extraction pipeline from WhatsApp chat logs",
      "Custom sticker response system with keyword-triggered delivery"
    ],
    fullBullets: [
      "Built real-time conversational AI replicating a person's communication style",
      "Engineered personality extraction pipeline from WhatsApp chat logs and behavioral reports",
      "Designed custom system prompt with NLP-extracted vocabulary and emoji frequency analysis",
      "Integrated Groq API (Llama 3.3 70B) with token budget enforcement (8000 tokens)",
      "Implemented stateless session management with 30s timeout and retry mechanism"
    ],
    repoUrl: null
  },
  {
    id: "smart-client-portal",
    name: "Smart Client Portal",
    tagline: "Client Management Platform",
    techTags: ["React.js", "Node.js", "MongoDB", "Express"],
    briefBullets: [
      "Full-stack client management portal with role-based access",
      "RESTful API backend with MongoDB integration",
      "Responsive dashboard with data visualization"
    ],
    fullBullets: [
      "Developed full-stack client management portal with role-based access control",
      "Built RESTful API backend with Node.js, Express, and MongoDB",
      "Implemented responsive dashboard with data visualization components",
      "Designed secure authentication flow with JWT tokens"
    ],
    repoUrl: null
  },
  {
    id: "bus-tracking",
    name: "Bus Tracking Application",
    tagline: "Real-Time Transit Tracker",
    techTags: ["JavaScript", "Node.js", "Maps API", "WebSocket"],
    briefBullets: [
      "Real-time bus location tracking with live map updates",
      "WebSocket-based position streaming for minimal latency",
      "Route visualization and ETA estimation"
    ],
    fullBullets: [
      "Built real-time bus location tracking application with live map visualization",
      "Implemented WebSocket-based position streaming for sub-second updates",
      "Developed route visualization with ETA estimation algorithms",
      "Designed mobile-first responsive interface for commuters"
    ],
    repoUrl: null
  },
  {
    id: "shinelix",
    name: "Shinelix",
    tagline: "Digital Services Platform",
    techTags: ["React.js", "CSS3", "JavaScript", "Node.js"],
    briefBullets: [
      "Professional services platform with modern UI",
      "Component-based architecture with reusable elements",
      "Optimized for performance and SEO"
    ],
    fullBullets: [
      "Developed professional digital services platform with modern component architecture",
      "Built reusable UI component library with consistent styling",
      "Optimized for performance (Lighthouse 90+) and search engine visibility",
      "Implemented responsive design across all device form factors"
    ],
    repoUrl: null
  }
];
```

### Education Data Structure

```javascript
const education = [
  {
    institution: "VIT Vellore",
    degree: "B.Tech Computer Science and Engineering",
    score: "CGPA 8.80/10",
    duration: "2022–2026 (Expected)"
  },
  {
    institution: "Gyansthali High School",
    degree: "Senior Secondary (CBSE)",
    score: "79.2%",
    duration: "2020–2022"
  },
  {
    institution: "Lohia Nagar Mt. Carmel High School",
    degree: "Secondary (ICSE)",
    score: "78.6%",
    duration: "2018–2020"
  }
];
```

### Experience Data Structure

```javascript
const experience = [
  {
    company: "Ericsson",
    role: "Data and Automation Engineer",
    duration: "March 2025 – Present",
    description: "Automating data pipelines and analytics workflows"
  },
  {
    company: "Kalki NI",
    role: "AI Intern",
    duration: "Apr 2025 – Jun 2025",
    description: "Developing AI/ML models and integration solutions"
  },
  {
    company: "Krizpay (VITTBI)",
    role: "Frontend Intern",
    duration: "Feb 2025 – May 2025",
    description: "Building responsive frontend interfaces under VIT TBI"
  }
];
```

### Certifications Data Structure

```javascript
const certifications = [
  { name: "Azure AI Engineer Associate (AI-102)", issuer: "Microsoft", type: "cloud" },
  { name: "Oracle Cloud Infrastructure 2025 Data Science Professional", issuer: "Oracle", type: "cloud" },
  { name: "Oracle Certified Foundations Associate", issuer: "Oracle", type: "cloud" },
  { name: "TCS iON Career Edge", issuer: "TCS", type: "course" },
  { name: "Accenture Nordics Software Engineering Simulation", issuer: "Accenture", type: "course" },
  { name: "Programming for Everybody (Python)", issuer: "University of Michigan", type: "course" },
  { name: "C for Everyone", issuer: "University of Michigan", type: "course" }
];
```

### Skills Data Structure

```javascript
const skills = {
  "Languages": ["Java", "Python", "JavaScript", "SQL"],
  "Web Development": ["React.js", "Node.js", "CSS3", "MongoDB"],
  "ML & Data Science": ["Seaborn", "Pandas", "NumPy", "Matplotlib", "TensorFlow"],
  "Cloud & Dev Tools": ["Azure", "AWS", "Git", "GitHub", "VS Code", "Postman"],
  "Practices": ["Agile", "Scrum", "SDLC", "Code Reviews"]
};
```

### Form Validation Rules

```javascript
const validationRules = {
  name: { required: true, maxLength: 100 },
  email: { required: true, maxLength: 254, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  message: { required: true, maxLength: 1000 }
};
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Form validation rejects all invalid inputs

*For any* combination of form inputs where at least one required field is empty (including whitespace-only strings) or the email field does not match a valid email pattern, the `validateForm` function SHALL return a failure result with at least one error message, and the form SHALL NOT be submitted.

**Validates: Requirements 9.4**

### Property 2: Form validation accepts all valid inputs

*For any* combination of form inputs where name is a non-empty, non-whitespace string of ≤100 characters, email matches a valid email pattern and is ≤254 characters, and message is a non-empty, non-whitespace string of ≤1000 characters, the `validateForm` function SHALL return a success result with zero error messages.

**Validates: Requirements 9.4, 9.5**

### Property 3: Project card rendering respects tag and bullet constraints

*For any* valid project data object, rendering it as a project card SHALL produce at most 6 visible technology tags and between 2 and 3 visible description bullet points, regardless of how many tags or bullets exist in the source data.

**Validates: Requirements 7.2**

### Property 4: Project modal displays complete details

*For any* project data object, opening its modal SHALL display the project name, all technology tags from the source data (full stack, not truncated to 6), between 3 and 5 description bullet points, and a repository link if one exists in the source data.

**Validates: Requirements 7.3**

### Property 5: No horizontal overflow at any supported viewport width

*For any* viewport width between 320px and 2560px (inclusive), the document body's `scrollWidth` SHALL NOT exceed the viewport's `clientWidth`, ensuring no horizontal scrollbar appears.

**Validates: Requirements 10.4**

### Property 6: All CSS transitions respect the 400ms maximum

*For any* DOM element with a computed `transition-duration` property, the duration value SHALL be less than or equal to 400ms.

**Validates: Requirements 11.3**

### Property 7: Accessibility attributes are present and well-formed

*For any* `<img>` element in the document, the `alt` attribute SHALL be present, non-empty, and between 1 and 150 characters in length. *For any* button element without visible text content, the `aria-label` attribute SHALL be present and non-empty.

**Validates: Requirements 12.3**

## Error Handling

### Form Validation Errors

| Scenario | Handling |
|----------|----------|
| Empty required field | Inline error message below field: "This field is required" |
| Whitespace-only input | Treat as empty — same error message |
| Invalid email format | Inline error: "Please enter a valid email address" |
| Field exceeds max length | Prevent input beyond limit via `maxlength` attribute; show character counter |
| Form submission network failure | Display error message: "Something went wrong. Please try again." Keep form data intact. |

### Modal Errors

| Scenario | Handling |
|----------|----------|
| Project data missing fields | Render modal with available data; hide missing sections rather than showing empty placeholders |
| Multiple rapid open/close clicks | Debounce modal toggle (100ms) to prevent flicker |

### Animation Errors

| Scenario | Handling |
|----------|----------|
| IntersectionObserver not supported | Fallback: show all elements in final state (no animation) |
| `prefers-reduced-motion: reduce` | Disable all transform/opacity animations; content appears immediately |

### Navigation Errors

| Scenario | Handling |
|----------|----------|
| Section anchor target doesn't exist | `scrollIntoView` fails silently — no user-visible error |
| JavaScript disabled | Navigation links work as standard anchor links (browser native scroll) |

### Performance Degradation

| Scenario | Handling |
|----------|----------|
| Slow connection | CSS inlined in `<head>` for critical path; non-critical styles loaded async |
| Large viewport (4K) | Max-width container (1400px) centers content; no infinite stretching |

## Testing Strategy

### Unit Tests (Example-Based)

Unit tests cover specific scenarios, edge cases, and content accuracy:

- **Neomorphism system**: Verify computed shadow values match spec at desktop and mobile breakpoints
- **Hero section**: Verify h1 content, tagline length, link targets
- **Navigation**: Verify all section links present, sticky positioning, hamburger toggle
- **Content sections**: Verify correct number of cards, proper ordering, data completeness
- **Skills**: Verify all categories and skills rendered correctly
- **Certifications**: Verify visual distinction between cloud certs and courses
- **Modal**: Verify open/close behavior for all three dismiss mechanisms (button, backdrop, Escape)
- **Accessibility**: Verify keyboard tab order, focus indicators, semantic HTML structure
- **Responsive**: Verify layout changes at 768px and 1024px breakpoints

**Framework**: Vitest + jsdom (fast, lightweight, compatible with vanilla JS)

### Property-Based Tests

Property tests verify universal correctness across generated inputs:

| Property | Generator | Iterations |
|----------|-----------|------------|
| P1: Invalid form inputs rejected | Random strings (empty, whitespace, over-length, malformed emails) | 100+ |
| P2: Valid form inputs accepted | Random valid names (1-100 chars), valid emails, valid messages (1-1000 chars) | 100+ |
| P3: Card tag/bullet constraints | Random project objects with varying tag counts (0-20) and bullet counts (0-10) | 100+ |
| P4: Modal complete details | Random project objects with/without repo URLs, varying descriptions | 100+ |
| P5: No horizontal overflow | Random viewport widths in [320, 2560] range | 100+ |
| P6: Transition ≤ 400ms | Query all transitioned elements in rendered DOM | 100+ (varied content states) |
| P7: Accessibility attributes | Random image/button elements with/without required attributes | 100+ |

**Framework**: Vitest + fast-check (property-based testing library)

**Configuration**:
- Minimum 100 iterations per property test
- Each test tagged with: `Feature: portfolio-website, Property {N}: {title}`

### Integration Tests

- **Contact form submission**: Mock Formspree endpoint, verify POST payload and success/error handling
- **Lighthouse audit**: Run Lighthouse CI to verify Performance ≥ 90 and total transfer ≤ 1500 KB
- **Cross-browser**: Visual regression tests on Chrome, Firefox, Safari (latest)

### Accessibility Testing

- Automated: axe-core integration for WCAG 2.1 AA violations
- Manual: Screen reader testing (NVDA/VoiceOver), keyboard-only navigation
- Contrast: Automated color contrast verification against #e0e5ec background

