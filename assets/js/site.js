/* La Cocina Eats: forms, smooth scrolling and two motion moments. */
(function () {
  'use strict';

  /* ---------- Forms: validation, spam honeypot, thank-you ---------- */
  var today = new Date();
  var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  document.querySelectorAll('input[data-future]').forEach(function (el) { el.min = iso; });

  document.querySelectorAll('form[data-thanks]').forEach(function (form) {
    form.noValidate = true;
    var error = form.querySelector('[data-form-error]');
    var fields = form.querySelectorAll('input, select, textarea');

    fields.forEach(function (el) {
      el.addEventListener('input', function () {
        if (el.getAttribute('aria-invalid') === 'true' && el.checkValidity()) el.removeAttribute('aria-invalid');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var honeypot = form.querySelector('[name="company_website"]');
      var firstBad = null;
      fields.forEach(function (el) {
        if (el === honeypot) return;
        if (el.checkValidity()) { el.removeAttribute('aria-invalid'); }
        else { el.setAttribute('aria-invalid', 'true'); if (!firstBad) firstBad = el; }
      });
      if (firstBad) {
        if (error) error.hidden = false;
        firstBad.focus();
        if (!error) firstBad.reportValidity();
        return;
      }
      if (error) error.hidden = true;
      /* Bots fill the hidden field; quietly drop those. */
      if (honeypot && honeypot.value) { form.reset(); return; }
      /* TODO when connecting a form service: send new FormData(form) here. */
      form.hidden = true;
      var thanks = document.getElementById(form.dataset.thanks);
      if (thanks) { thanks.hidden = false; if (thanks.focus) thanks.focus(); }
    });
  });


  /* ---------- Motion ---------- */
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap) { root.classList.remove('anim'); return; }

  var gsap = window.gsap;
  if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(window.SplitText);

  /* Smooth scrolling, kept in step with ScrollTrigger */
  if (window.Lenis) {
    var lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    if (window.ScrollTrigger) lenis.on('scroll', window.ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    /* in-page # links scroll smoothly too */
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length > 1 && document.querySelector(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -16 }); }
      });
    });
  }

  function start() {
    root.classList.remove('anim');

    /* Moment 1: the page headline rises in, word by word */
    var h1 = document.querySelector('[data-anim="headline"]');
    if (h1 && window.SplitText) {
      var split = window.SplitText.create(h1, { type: 'words', mask: 'words' });
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from(split.words, { yPercent: 110, duration: 0.9, stagger: 0.06 });
      var hero = h1.parentElement;
      var after = hero ? Array.prototype.filter.call(hero.children, function (el) { return el !== h1 && el.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_PRECEDING; }) : [];
      if (after.length) tl.from(after, { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.08 }, '-=0.45');
    }

    /* Moment 2: Chef Johana's quote lights up as you read it */
    var quote = document.querySelector('[data-anim="quote"]');
    if (quote && window.SplitText && window.ScrollTrigger) {
      var q = window.SplitText.create(quote, { type: 'words' });
      gsap.fromTo(q.words, { opacity: 0.22 }, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: quote, start: 'top 82%', end: 'top 40%', scrub: true }
      });
    }

  }

  /* Wait for the fonts so words split at their real widths */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
