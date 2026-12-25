(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Staggered reveal (skipped entirely under reduced motion)
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      var order = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--delay', Math.min(order++, 6) * 60 + 'ms');
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.documentElement.classList.add('js');
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  }

  // Reading progress and current section in the nav
  var bar = document.querySelector('.progress span');
  var links = Array.prototype.slice.call(document.querySelectorAll('nav a'));
  // Each nav item covers every section from its target up to the next target
  var targets = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var climax = document.querySelector('.climax');
  var ticking = false;
  function update() {
    ticking = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
    var line = window.innerHeight * 0.4;
    var current = -1;
    targets.forEach(function (t, i) { if (t.getBoundingClientRect().top <= line) current = i; });
    var c = climax.getBoundingClientRect();
    if (c.top <= line && c.bottom > line) current = -1;
    if (max > 0 && window.scrollY >= max - 2) current = links.length - 1;
    links.forEach(function (a, i) {
      if (i === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  function queue() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();

  // Click-to-load YouTube player; without JS the link opens YouTube
  document.querySelectorAll('.player').forEach(function (box) {
    var link = box.querySelector('a');
    link.addEventListener('click', function (e) {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/' + box.dataset.video + '?autoplay=1&rel=0';
      f.title = box.dataset.title;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      box.replaceChildren(f);
      f.focus();
    });
  });

  var copy = document.getElementById('copy-email');
  var status = document.getElementById('copy-status');
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(copy.dataset.email).then(
        function () { status.textContent = 'Address copied.'; },
        function () { status.textContent = 'Could not copy. Select the address above.'; }
      );
    });
  }
})();
