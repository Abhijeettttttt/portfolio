// ScrollAnimator class using IntersectionObserver
'use strict';

/**
 * ScrollAnimator — observes elements and triggers entrance animations
 * when they scroll into view (20% visibility threshold).
 *
 * Behavior:
 * - Adds `.animate-in` and removes `.animate-target` when element enters viewport
 * - Removes `.animate-in` and re-adds `.animate-target` when element exits (replay on re-entry)
 * - Respects prefers-reduced-motion: shows final state immediately, skips observer
 * - Falls back to final state if IntersectionObserver is not supported
 */
var ScrollAnimator = (function () {

  /**
   * @param {Object} [options]
   * @param {number} [options.threshold=0.2] - Visibility threshold (0–1)
   * @param {string} [options.rootMargin='0px'] - Root margin for observer
   */
  function ScrollAnimator(options) {
    var opts = options || {};
    this.threshold = typeof opts.threshold === 'number' ? opts.threshold : 0.2;
    this.rootMargin = opts.rootMargin || '0px';
    this._observer = null;
    this._elements = [];
  }

  /**
   * Check if user prefers reduced motion.
   * @returns {boolean}
   */
  ScrollAnimator.prototype._prefersReducedMotion = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /**
   * Show elements in their final state (no animation).
   * @param {NodeList|Array} elements
   */
  ScrollAnimator.prototype._showFinalState = function (elements) {
    for (var i = 0; i < elements.length; i++) {
      elements[i].classList.remove('animate-target');
      elements[i].classList.add('animate-in');
    }
  };

  /**
   * IntersectionObserver callback.
   * @param {IntersectionObserverEntry[]} entries
   */
  ScrollAnimator.prototype._handleIntersection = function (entries) {
    for (var i = 0; i < entries.length; i++) {
      var entry = entries[i];
      if (entry.isIntersecting) {
        // Element entering viewport — animate in
        entry.target.classList.add('animate-in');
        entry.target.classList.remove('animate-target');
      } else {
        // Element leaving viewport — reset for replay on re-entry
        entry.target.classList.remove('animate-in');
        entry.target.classList.add('animate-target');
      }
    }
  };

  /**
   * Start observing the given elements.
   * @param {NodeList|Array} elements
   */
  ScrollAnimator.prototype.observe = function (elements) {
    if (!elements || elements.length === 0) return;

    this._elements = elements;

    // Reduced motion: show final state immediately, skip observer
    if (this._prefersReducedMotion()) {
      this._showFinalState(elements);
      return;
    }

    // Fallback: if IntersectionObserver not supported, show final state
    if (!('IntersectionObserver' in window)) {
      this._showFinalState(elements);
      return;
    }

    // Create observer
    var self = this;
    this._observer = new IntersectionObserver(
      function (entries) {
        self._handleIntersection(entries);
      },
      {
        root: null,
        rootMargin: this.rootMargin,
        threshold: this.threshold
      }
    );

    // Observe each element
    for (var i = 0; i < elements.length; i++) {
      this._observer.observe(elements[i]);
    }
  };

  /**
   * Disconnect the observer and clean up.
   */
  ScrollAnimator.prototype.disconnect = function () {
    if (this._observer) {
      this._observer.disconnect();
      this._observer = null;
    }
    this._elements = [];
  };

  return ScrollAnimator;
})();

// Expose on window for browser use
if (typeof window !== 'undefined') {
  window.ScrollAnimator = ScrollAnimator;
}

// ES module export for testing
export { ScrollAnimator };
