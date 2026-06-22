// Navigation module: smooth scroll, active section highlight, hamburger menu
const Navigation = (function () {
  'use strict';

  let hamburger;
  let navLinks;
  let navLinkAnchors;
  let sections;
  let observer;

  /**
   * Smooth-scroll to a target element over ~600ms.
   * Uses scrollIntoView with smooth behavior; the CSS `scroll-behavior: smooth`
   * on <html> backs this up, but we also manually control via JS for consistency.
   */
  function smoothScrollTo(targetEl) {
    if (!targetEl) return;

    const start = window.scrollY;
    const targetTop = targetEl.getBoundingClientRect().top + window.scrollY;
    const distance = targetTop - start;
    const duration = 600;
    let startTime = null;

    function easeInOutCubic(t) {
      return t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function step(currentTime) {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeInOutCubic(progress);

      window.scrollTo(0, start + distance * eased);

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  /**
   * Set the active nav link by adding .neo-inset and removing it from others.
   */
  function setActiveLink(sectionId) {
    navLinkAnchors.forEach(function (link) {
      const href = link.getAttribute('href');
      if (href === '#' + sectionId) {
        link.classList.add('neo-inset');
      } else {
        link.classList.remove('neo-inset');
      }
    });
  }

  /**
   * IntersectionObserver callback — highlights the link for the most-visible section.
   */
  function handleIntersection(entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        setActiveLink(entry.target.id);
      }
    });
  }

  /**
   * Set up the IntersectionObserver for all main sections.
   */
  function initObserver() {
    if (!('IntersectionObserver' in window)) return;

    var options = {
      root: null,
      rootMargin: '0px',
      threshold: 0.5
    };

    observer = new IntersectionObserver(handleIntersection, options);

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /**
   * Handle nav link clicks — smooth scroll and close mobile menu.
   */
  function handleNavLinkClick(e) {
    var href = e.currentTarget.getAttribute('href');
    if (!href || href.charAt(0) !== '#') return;

    e.preventDefault();

    var targetId = href.substring(1);
    var targetEl = document.getElementById(targetId);

    if (targetEl) {
      smoothScrollTo(targetEl);
    }

    // Close mobile menu if open
    closeMobileMenu();
  }

  /**
   * Toggle the hamburger menu open/closed.
   */
  function toggleMobileMenu() {
    var isExpanded = hamburger.getAttribute('aria-expanded') === 'true';

    if (isExpanded) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  }

  /**
   * Open the mobile menu.
   */
  function openMobileMenu() {
    hamburger.setAttribute('aria-expanded', 'true');
    navLinks.classList.add('open');
  }

  /**
   * Close the mobile menu.
   */
  function closeMobileMenu() {
    hamburger.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('open');
  }

  /**
   * Handle keydown events for accessibility.
   * Escape key closes the mobile menu if open.
   */
  function handleKeyDown(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      if (navLinks.classList.contains('open')) {
        closeMobileMenu();
        hamburger.focus();
      }
    }
  }

  /**
   * Initialize the navigation module.
   */
  function init() {
    hamburger = document.querySelector('.hamburger');
    navLinks = document.querySelector('.nav-links');
    navLinkAnchors = document.querySelectorAll('.nav-links a');
    sections = document.querySelectorAll('main > section');

    if (!hamburger || !navLinks || !navLinkAnchors.length) return;

    // Smooth-scroll on nav link click
    navLinkAnchors.forEach(function (link) {
      link.addEventListener('click', handleNavLinkClick);
    });

    // Hamburger menu toggle
    hamburger.addEventListener('click', toggleMobileMenu);

    // Keyboard accessibility — Escape closes mobile menu
    document.addEventListener('keydown', handleKeyDown);

    // IntersectionObserver for active section highlighting
    initObserver();
  }

  /**
   * Tear down — useful for testing or cleanup.
   */
  function destroy() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }

    if (navLinkAnchors) {
      navLinkAnchors.forEach(function (link) {
        link.removeEventListener('click', handleNavLinkClick);
      });
    }

    if (hamburger) {
      hamburger.removeEventListener('click', toggleMobileMenu);
    }

    document.removeEventListener('keydown', handleKeyDown);
  }

  // Public API
  return {
    init: init,
    destroy: destroy
  };
})();
