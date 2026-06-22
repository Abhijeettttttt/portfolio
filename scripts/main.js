// Entry point — initializes all modules on DOMContentLoaded.
// Navigation links work as standard anchor links without JavaScript (graceful degradation).

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    // 1. Initialize navigation (smooth scroll, active section highlight, hamburger)
    if (typeof Navigation !== 'undefined' && Navigation.init) {
      Navigation.init();
    }

    // 2. Initialize form validation (client-side validation and submission)
    if (typeof FormValidation !== 'undefined' && FormValidation.init) {
      FormValidation.init();
    }

    // 3. Initialize scroll animations
    if (typeof window.ScrollAnimator === 'function') {
      var animator = new window.ScrollAnimator({ threshold: 0.2 });
      var targets = document.querySelectorAll('.animate-target');
      if (targets.length > 0) {
        animator.observe(targets);
      }
    }

    // 4. ProjectsModal self-initializes on DOMContentLoaded — verify availability
    if (typeof window.ProjectsModal === 'undefined') {
      // ProjectsModal not loaded; project cards still display as static content
    }
  });
})();
