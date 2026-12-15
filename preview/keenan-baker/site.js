// Keenan Baker — "The Observer" interactions
(function () {
  var nav = document.getElementById('nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
  }

  document.body.classList.add('sig-on');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Signature vinyl: spin on hover (desktop) and while in view (touch)
  var art = document.getElementById('albumArt');
  if (art && !reduce) {
    art.addEventListener('mouseenter', function () { art.classList.add('spinning'); });
    art.addEventListener('mouseleave', function () { if (!art.dataset.inview) art.classList.remove('spinning'); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { art.dataset.inview = '1'; art.classList.add('spinning'); }
          else { delete art.dataset.inview; art.classList.remove('spinning'); }
        });
      }, { threshold: 0.4 }).observe(art);
    }
  }

  if (!reduce && 'IntersectionObserver' in window) {
    var revealEls = document.querySelectorAll('.bio-left,.bio-right,.album-copy,.watch-card,.press-row,.merch-inner,.contact-inner');
    revealEls.forEach(function (el) { el.classList.add('reveal'); });
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); rio.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { rio.observe(el); });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href');
      if (href === '#' || href.length < 2) return;
      var t = document.querySelector(href);
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    });
  });
})();
