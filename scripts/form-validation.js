// Form validation module: client-side validation and submission
var FormValidation = (function () {
  'use strict';

  var FORMSPREE_URL = 'https://formspree.io/f/your-form-id';

  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var VALIDATION_RULES = {
    name: { required: true, maxLength: 100 },
    email: { required: true, maxLength: 254, pattern: EMAIL_PATTERN },
    message: { required: true, maxLength: 1000 }
  };

  var ERROR_MESSAGES = {
    required: 'This field is required',
    email: 'Please enter a valid email address',
    maxLength: function (max) {
      return 'Maximum ' + max + ' characters allowed';
    }
  };

  /**
   * Validate form data object.
   * @param {object} data - { name, email, message }
   * @returns {object} - { valid: boolean, errors: { fieldName: "error message" } }
   */
  function validateForm(data) {
    var errors = {};

    // Validate name
    var name = (data.name || '').trim();
    if (!name) {
      errors.name = ERROR_MESSAGES.required;
    } else if (name.length > VALIDATION_RULES.name.maxLength) {
      errors.name = ERROR_MESSAGES.maxLength(VALIDATION_RULES.name.maxLength);
    }

    // Validate email
    var email = (data.email || '').trim();
    if (!email) {
      errors.email = ERROR_MESSAGES.required;
    } else if (email.length > VALIDATION_RULES.email.maxLength) {
      errors.email = ERROR_MESSAGES.maxLength(VALIDATION_RULES.email.maxLength);
    } else if (!EMAIL_PATTERN.test(email)) {
      errors.email = ERROR_MESSAGES.email;
    }

    // Validate message
    var message = (data.message || '').trim();
    if (!message) {
      errors.message = ERROR_MESSAGES.required;
    } else if (message.length > VALIDATION_RULES.message.maxLength) {
      errors.message = ERROR_MESSAGES.maxLength(VALIDATION_RULES.message.maxLength);
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors: errors
    };
  }

  /**
   * Display inline error messages below invalid fields.
   */
  function showErrors(errors) {
    clearErrors();

    Object.keys(errors).forEach(function (field) {
      var input = document.getElementById(field);
      if (!input) return;

      var errorSpan = input.parentElement.querySelector('.error-message');
      if (errorSpan) {
        errorSpan.textContent = errors[field];
        errorSpan.classList.add('visible');
      }

      input.classList.add('invalid');
    });
  }

  /**
   * Clear all error messages and invalid states.
   */
  function clearErrors() {
    var errorSpans = document.querySelectorAll('#contact-form .error-message');
    errorSpans.forEach(function (span) {
      span.textContent = '';
      span.classList.remove('visible');
    });

    var inputs = document.querySelectorAll('#contact-form .invalid');
    inputs.forEach(function (input) {
      input.classList.remove('invalid');
    });
  }

  /**
   * Show a success message after successful form submission.
   */
  function showSuccessMessage() {
    var successEl = document.querySelector('#contact-form .success-message');
    if (successEl) {
      successEl.textContent = 'Thank you! Your message has been sent.';
      successEl.classList.add('visible');

      setTimeout(function () {
        successEl.textContent = '';
        successEl.classList.remove('visible');
      }, 5000);
    }
  }

  /**
   * Show a network error message.
   */
  function showNetworkError() {
    var successEl = document.querySelector('#contact-form .success-message');
    if (successEl) {
      successEl.textContent = 'Something went wrong. Please try again.';
      successEl.classList.add('visible', 'error');

      setTimeout(function () {
        successEl.textContent = '';
        successEl.classList.remove('visible', 'error');
      }, 5000);
    }
  }

  /**
   * Clear all form fields.
   */
  function clearForm() {
    var form = document.getElementById('contact-form');
    if (form) {
      form.reset();
    }
  }

  /**
   * Submit form data via POST to Formspree.
   */
  function submitForm(data) {
    return fetch(FORMSPREE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(data)
    }).then(function (response) {
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    });
  }

  /**
   * Handle form submission event.
   */
  function handleSubmit(e) {
    e.preventDefault();

    var nameInput = document.getElementById('name');
    var emailInput = document.getElementById('email');
    var messageInput = document.getElementById('message');

    if (!nameInput || !emailInput || !messageInput) return;

    var data = {
      name: nameInput.value,
      email: emailInput.value,
      message: messageInput.value
    };

    var result = validateForm(data);

    if (!result.valid) {
      showErrors(result.errors);
      return;
    }

    // Clear previous errors
    clearErrors();

    // Submit the form
    submitForm(data)
      .then(function () {
        showSuccessMessage();
        clearForm();
      })
      .catch(function () {
        showNetworkError();
      });
  }

  /**
   * Initialize the form validation module.
   */
  function init() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', handleSubmit);
  }

  /**
   * Tear down — remove event listeners.
   */
  function destroy() {
    var form = document.getElementById('contact-form');
    if (form) {
      form.removeEventListener('submit', handleSubmit);
    }
  }

  // Public API
  return {
    init: init,
    destroy: destroy,
    validateForm: validateForm
  };
})();

// ES module export for testing
export { FormValidation };
var validateForm = FormValidation.validateForm;
export { validateForm };
