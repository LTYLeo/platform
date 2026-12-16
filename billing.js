/* Billing UI: add credit by email.
 *
 * Payment is arranged by hand: the buyer emails us, we confirm the payment and
 * add the credit to the account ourselves. There is no automatic checkout, no
 * card form and no redeem code.
 *
 * Loaded after auth.js. Exposes window.TAIBilling.
 */
(function () {
  'use strict';

  var root = null;      // the overlay element, built once

  // --------------------------------------------------------------------- //
  // Small helpers
  // --------------------------------------------------------------------- //

  function t(s) {
    return window.TAIi18n && window.TAIi18n.t ? window.TAIi18n.t(s) : s;
  }

  // --------------------------------------------------------------------- //
  // Markup
  // --------------------------------------------------------------------- //

  // Which language the cached dialog was built in. The strings are resolved
  // once, when the markup is assembled, so a language switch has to discard it -
  // re-scanning the DOM cannot help once the English source text is gone.
  var builtLang = null;

  function build() {
    var lang = (window.TAIi18n && window.TAIi18n.lang) || 'en';
    if (root && builtLang === lang) return root;
    if (root) { root.remove(); root = null; }
    builtLang = lang;

    root = document.createElement('div');
    root.className = 'modal-overlay';
    root.id = 'billingOverlay';
    root.hidden = true;
    root.classList.add('hidden');

    root.innerHTML =
      '<div class="modal-content" role="dialog" aria-modal="true" aria-labelledby="billingTitle">' +
        '<button class="modal-close" id="billingClose" aria-label="Close">&times;</button>' +
        '<h2 id="billingTitle" style="margin-top:0;">' + t('Top up your account') + '</h2>' +

        '<p class="muted small">' + t('Email us at contact@tairesearch.net with the amount or the plan you want, and pay directly. We confirm the payment and add the credit to your account by hand.') + '</p>' +
        '<div class="contact-card">' +
          '<div class="contact-row">' +
            '<span class="contact-label">' + t('Email') + '</span>' +
            '<span class="contact-value" data-copy="contact@tairesearch.net">contact@tairesearch.net</span>' +
          '</div>' +
        '</div>' +
        '<p class="muted small">' + t('Tell us your account email too, so the credit goes to the right account.') + '</p>' +

        '<a class="btn block" href="mailto:contact@tairesearch.net" style="margin-top:16px;">' + t('Email us') + '</a>' +
      '</div>';

    document.body.appendChild(root);

    root.querySelector('#billingClose').addEventListener('click', close);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !root.classList.contains('hidden')) close();
    });

    // Click the address to copy it. Typing it out by hand is the usual way a
    // top-up ends up sent to the wrong place.
    root.querySelectorAll('[data-copy]').forEach(function (el) {
      el.addEventListener('click', function () {
        const value = el.dataset.copy;
        const done = function () {
          const was = el.innerHTML;
          el.innerHTML = t('Copied');
          setTimeout(function () { el.innerHTML = was; }, 1200);
        };
        if (navigator.clipboard) navigator.clipboard.writeText(value).then(done, done);
        else done();
      });
    });

    return root;
  }

  // --------------------------------------------------------------------- //
  // Public
  // --------------------------------------------------------------------- //

  function open() {
    build();
    // Both: the attribute is what assistive technology reads, the class is what
    // actually removes it from the layer.
    root.hidden = false;
    root.classList.remove('hidden');
    if (window.TAIi18n && window.TAIi18n.translate) window.TAIi18n.translate(root);
  }

  function close() {
    if (!root) return;
    // `.modal-overlay` sets `display: flex`, which outranks the UA rule for
    // `[hidden]` - so setting the attribute alone left the dialog on screen with
    // a close button that appeared to do nothing.
    root.classList.add('hidden');
    root.hidden = true;
  }

  window.TAIBilling = { open: open, close: close };
})();
