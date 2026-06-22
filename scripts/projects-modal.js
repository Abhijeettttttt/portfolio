// Projects modal module: project data, card rendering, and modal behavior

/**
 * Project data array containing all six portfolio projects.
 */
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
    name: "Smart Client Portal with AI-Powered Data Automation",
    tagline: "AI-Powered Data Automation Platform",
    techTags: ["N8N", "OAuth 2.0", "React", "REST APIs", "Git"],
    briefBullets: [
      "Real-time dashboard with Google Sheets API for instant website updates",
      "AI automation in N8N using Gemini API and Telegram Bot API",
      "OAuth 2.0 with Google Sheets and Gmail APIs for automated email notifications"
    ],
    fullBullets: [
      "Developed a real-time dashboard with Google Sheets API for instant website updates",
      "Built AI automation in N8N using Gemini API and Telegram Bot API for dynamic client data updates",
      "Integrated OAuth 2.0 with Google Sheets and Gmail APIs for automated email notifications"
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

/**
 * Escape HTML special characters to prevent XSS.
 *
 * @param {string} str - The string to escape
 * @returns {string} Escaped string safe for HTML insertion
 */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Render a project card.
 * Limits visible tech tags to max 6 and brief bullets to 2–3.
 *
 * Returns an object with:
 * - html: the rendered card HTML string
 * - visibleTags: the constrained array of tech tags (max 6)
 * - visibleBullets: the constrained array of brief bullets (2–3)
 *
 * @param {Object} project - A project data object
 * @returns {{ html: string, visibleTags: string[], visibleBullets: string[] }}
 */
function renderProjectCard(project) {
  // Limit tech tags to max 6
  var visibleTags = (project.techTags || []).slice(0, 6);

  // Limit brief bullets to between 2 and 3
  var bullets = project.briefBullets || [];
  var visibleBullets = bullets.slice(0, 3);
  // Ensure at least 2 if available (minimum constraint)
  if (visibleBullets.length < 2 && bullets.length >= 2) {
    visibleBullets = bullets.slice(0, 2);
  }

  // Build tech tags HTML
  var tagsHtml = visibleTags.map(function (tag) {
    return '      <span class="neo-tag">' + escapeHtml(tag) + '</span>';
  }).join('\n');

  // Build bullets HTML
  var bulletsHtml = visibleBullets.map(function (bullet) {
    return '      <li>' + escapeHtml(bullet) + '</li>';
  }).join('\n');

  var id = project.id || '';
  var name = project.name || '';
  var tagline = project.tagline || '';

  var html =
    '<article class="neo-card project-card" data-project-id="' + escapeHtml(id) + '" tabindex="0" role="button" aria-label="View details for ' + escapeHtml(name) + '">\n' +
    '  <h3 class="project-card__name">' + escapeHtml(name) + '</h3>\n' +
    '  <p class="project-card__tagline">' + escapeHtml(tagline) + '</p>\n' +
    '  <div class="project-card__tags">\n' +
    tagsHtml + '\n' +
    '  </div>\n' +
    '  <ul class="project-card__bullets">\n' +
    bulletsHtml + '\n' +
    '  </ul>\n' +
    '</article>';

  return {
    html: html,
    visibleTags: visibleTags,
    visibleBullets: visibleBullets
  };
}

/**
 * Render modal content for a given project.
 * Returns an object with name, allTags, bullets, and repoUrl.
 *
 * @param {Object} project - A project data object
 * @returns {{ name: string, allTags: string[], bullets: string[], repoUrl: string|null }}
 */
function renderModalContent(project) {
  if (!project) {
    return { name: '', allTags: [], bullets: [], repoUrl: null };
  }

  var name = project.name || '';
  var allTags = (project.techTags || []).slice(); // ALL tags, not truncated
  var bullets = (project.fullBullets || []).slice(0, 5); // 3–5 bullets
  if (bullets.length < 3) {
    bullets = (project.fullBullets || []).slice(0, 3);
  }
  var repoUrl = project.repoUrl || null;

  return {
    name: name,
    allTags: allTags,
    bullets: bullets,
    repoUrl: repoUrl
  };
}

// --- Modal DOM interaction (browser only) ---

var _modalDebounceTimer = null;
var _savedOverflow = '';

/**
 * Get all focusable elements inside the modal.
 * @returns {HTMLElement[]}
 */
function _getModalFocusableElements() {
  var modal = document.getElementById('project-modal');
  if (!modal) return [];
  var selectors = 'a[href]:not([hidden]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';
  return Array.prototype.slice.call(modal.querySelectorAll(selectors));
}

/**
 * Focus trap keydown handler.
 * @param {KeyboardEvent} e
 */
function _focusTrapHandler(e) {
  if (e.key !== 'Tab') return;

  var focusable = _getModalFocusableElements();
  if (focusable.length === 0) return;

  var first = focusable[0];
  var last = focusable[focusable.length - 1];

  if (e.shiftKey) {
    // Shift+Tab: if on first, go to last
    if (document.activeElement === first) {
      e.preventDefault();
      last.focus();
    }
  } else {
    // Tab: if on last, go to first
    if (document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

/**
 * Open the project modal for a given project ID.
 * Populates the modal content and shows it.
 *
 * @param {string} projectId - The project id to display
 */
function openModal(projectId) {
  if (_modalDebounceTimer) return; // debounce active, ignore

  var project = null;
  for (var i = 0; i < projects.length; i++) {
    if (projects[i].id === projectId) {
      project = projects[i];
      break;
    }
  }
  if (!project) return;

  var modal = document.getElementById('project-modal');
  if (!modal) return;

  var content = renderModalContent(project);

  // Populate title
  var titleEl = document.getElementById('modal-title');
  if (titleEl) titleEl.textContent = content.name;

  // Populate tech tags (ALL tags, not truncated)
  var tagsContainer = modal.querySelector('.modal-tech-tags');
  if (tagsContainer) {
    tagsContainer.innerHTML = content.allTags.map(function (tag) {
      return '<span class="tech-tag neo-raised">' + escapeHtml(tag) + '</span>';
    }).join('');
  }

  // Populate description bullets
  var descList = modal.querySelector('.modal-description');
  if (descList) {
    descList.innerHTML = content.bullets.map(function (bullet) {
      return '<li>' + escapeHtml(bullet) + '</li>';
    }).join('');
  }

  // Populate repo link
  var repoLink = modal.querySelector('.modal-repo-link');
  if (repoLink) {
    if (content.repoUrl) {
      repoLink.href = content.repoUrl;
      repoLink.removeAttribute('hidden');
    } else {
      repoLink.setAttribute('hidden', '');
      repoLink.removeAttribute('href');
    }
  }

  // Show modal
  modal.removeAttribute('hidden');

  // Lock body scroll
  _savedOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  // Add focus trap
  document.addEventListener('keydown', _focusTrapHandler);

  // Focus close button
  var closeBtn = modal.querySelector('.modal-close');
  if (closeBtn) closeBtn.focus();

  // Start debounce timer
  _modalDebounceTimer = setTimeout(function () {
    _modalDebounceTimer = null;
  }, 100);
}

/**
 * Close the project modal.
 * Hides modal, restores body scroll, releases focus trap.
 */
function closeModal() {
  if (_modalDebounceTimer) return; // debounce active, ignore

  var modal = document.getElementById('project-modal');
  if (!modal) return;

  // Hide modal
  modal.setAttribute('hidden', '');

  // Restore body scroll
  document.body.style.overflow = _savedOverflow || '';

  // Remove focus trap
  document.removeEventListener('keydown', _focusTrapHandler);

  // Start debounce timer
  _modalDebounceTimer = setTimeout(function () {
    _modalDebounceTimer = null;
  }, 100);
}

/**
 * Initialize modal event listeners (browser only).
 */
function _initModalListeners() {
  // Click on project cards to open modal
  document.addEventListener('click', function (e) {
    var card = e.target.closest('.project-card');
    if (card) {
      var projectId = card.getAttribute('data-project-id');
      if (projectId) openModal(projectId);
    }
  });

  // Keyboard activation on project cards (Enter/Space)
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      var card = e.target.closest('.project-card');
      if (card) {
        e.preventDefault();
        var projectId = card.getAttribute('data-project-id');
        if (projectId) openModal(projectId);
      }
    }
  });

  // Close button
  var closeBtn = document.querySelector('.modal-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      closeModal();
    });
  }

  // Backdrop click
  var backdrop = document.querySelector('.modal-backdrop');
  if (backdrop) {
    backdrop.addEventListener('click', function () {
      closeModal();
    });
  }

  // Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var modal = document.getElementById('project-modal');
      if (modal && !modal.hasAttribute('hidden')) {
        closeModal();
      }
    }
  });
}

// Browser global (IIFE-style): ProjectsModal namespace
if (typeof window !== 'undefined') {
  window.ProjectsModal = {
    projects: projects,
    renderProjectCard: renderProjectCard,
    escapeHtml: escapeHtml,
    renderModalContent: renderModalContent,
    openModal: openModal,
    closeModal: closeModal
  };

  // Initialize event listeners when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _initModalListeners);
  } else {
    _initModalListeners();
  }
}

// ES module export for testing (Vitest)
export { projects, renderProjectCard, escapeHtml, renderModalContent };
