// Contact form (MSN Messenger window): sends through Formspree without leaving the page,
// and says clearly whether the message was sent.
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('contactForm');
    if (!form) return;
    const status = document.getElementById('contactStatus');
    const button = form.querySelector('button[type="submit"]');

    function say(text, kind) {
      status.textContent = text;
      status.className = 'form-status ' + (kind || '');
    }

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      button.disabled = true;
      say('Sending…', '');
      const controller = new AbortController();
      const abort = setTimeout(function () { controller.abort(); }, 15000);
      try {
        const response = await fetch(form.action, {
          method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' },
          credentials: 'omit', signal: controller.signal
        });
        if (!response.ok) throw new Error('http');
        form.reset();
        say('Message sent. Thank you! I will reply by email.', 'ok');
      } catch (error) {
        say('The message could not be sent. Please try again, or email aayushshukla11@gmail.com.', 'error');
      } finally {
        clearTimeout(abort);
        button.disabled = false;
      }
    });
  });
})();
