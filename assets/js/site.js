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


  /* ---------- Exploded plate: fit the drawing to the screen ---------- */
  var xpWrap = document.querySelector('.xp-wrap');
  var xpStage = document.querySelector('.xp-stage');
  function fitPlate() {
    if (!xpWrap || !xpStage) return;
    var wide = window.matchMedia('(min-width: 900px)').matches;
    var w = xpWrap.clientWidth;
    var s = wide ? Math.min(w / 1000, (window.innerHeight - 80) / 1180, 1) : Math.min(w / 520, 0.85);
    xpWrap.style.setProperty('--s', s.toFixed(4));
    xpStage.style.marginLeft = wide ? '0px' : Math.max(0, (w - 520 * s) / 2) + 'px';
  }
  fitPlate();
  window.addEventListener('resize', fitPlate);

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

    /* Moment 3: the plate comes apart as you scroll */
    var xp = document.querySelector('.xp');
    if (xp && window.ScrollTrigger) {
      var layers = xp.querySelectorAll('.xp-layer');
      var labels = xp.querySelectorAll('.xp-label');
      var guide = xp.querySelector('.xp-guide');
      function build(pinIt) {
        var tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: pinIt
            ? { trigger: xp.querySelector('.xp-pin'), start: 'center center', end: '+=1100', pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true }
            : { trigger: xpWrap, start: 'top 85%', end: 'bottom 70%', scrub: 0.6, invalidateOnRefresh: true }
        });
        tl.fromTo(guide, { scaleY: 0, transformOrigin: 'bottom center' }, { scaleY: 1, duration: 1.1, ease: 'power2.inOut' }, 0);
        layers.forEach(function (el, i) {
          tl.fromTo(el, { y: Number(el.dataset.dy) || 0 }, { y: 0, duration: 1, ease: 'power2.inOut' }, 0.05 * (layers.length - 1 - i));
        });
        if (labels.length) tl.fromTo(labels, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.25, stagger: 0.09 }, 0.55);
        tl.to({}, { duration: 0.25 });
        return tl;
      }
      var mm = gsap.matchMedia();
      mm.add('(min-width: 900px)', function () { fitPlate(); build(true); });
      mm.add('(max-width: 899px)', function () { fitPlate(); build(false); });
    }
  }

  /* Wait for the fonts so words split at their real widths */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
