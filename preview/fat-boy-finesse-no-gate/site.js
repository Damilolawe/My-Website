/* Fat Boy Finesse — "No Gate" concept · Awe Concepts
   One rAF loop drives the page off native scroll position (no external scroll lib,
   so it stays within a strict script-src CSP). Each scroll-driven section reads its
   own rect and writes styles directly; nothing re-renders mid-scroll. */
(function () {
  "use strict";
  var clamp = function (v, min, max) { min = min == null ? 0 : min; max = max == null ? 1 : max; return Math.min(max, Math.max(min, v)); };
  var range = function (v, a, b) { return clamp((v - a) / (b - a)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var subs = [];
  function onFrame(fn) { subs.push(fn); }
  function loop() { for (var i = 0; i < subs.length; i++) subs[i](); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  function pinProgress(el) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight;
    return { p: clamp(-r.top / Math.max(1, r.height - vh)), rect: r, vh: vh };
  }
  function drive(section, render) {
    var last = -1;
    onFrame(function () {
      var s = pinProgress(section);
      if (s.rect.bottom < 0 || s.rect.top > s.vh) return;
      if (Math.abs(s.p - last) < 0.00005) return;
      last = s.p; render(s.p, s.rect, s.vh);
    });
  }

  /* progress bar + auto-hide header */
  var pbar = document.getElementById('pbar');
  var nav = document.querySelector('header.nav');
  var lastY = 0;
  onFrame(function () {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var y = window.scrollY || window.pageYOffset || 0;
    var k = max > 0 ? clamp(y / max) : 0;
    if (pbar) pbar.style.transform = 'scaleX(' + k + ')';
    if (nav) {
      if (y > 170 && y > lastY + 1.5) nav.classList.add('hide');
      else if (y < lastY - 1.5 || y < 120) nav.classList.remove('hide');
    }
    lastY = y;
  });

  /* side rail active state */
  var railLinks = [].slice.call(document.querySelectorAll('.rail a'));
  var secs = railLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var railIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = secs.indexOf(e.target);
        railLinks.forEach(function (l, j) { l.classList.toggle('on', j === i); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { if (s) railIo.observe(s); });
  }

  /* THE BLIND PANEL — sideways reel, verdict reveals at the focus line */
  var stage = document.getElementById('panel');
  if (stage) {
    var track = document.getElementById('reel-track');
    var strips = [].slice.call(stage.querySelectorAll('.strip'));
    var bar = document.getElementById('reel-bar');
    var now = document.getElementById('reel-now');
    var FOCUS = 0.60;
    drive(stage, function (p) {
      var vw = window.innerWidth;
      var k = range(p, 0.05, 0.95);
      var travel = Math.max(0, track.offsetLeft + track.scrollWidth - vw * 0.92);
      track.style.transform = 'translate3d(' + (-k * travel) + 'px,0,0)';
      var nearest = 0, best = Infinity;
      var rects = strips.map(function (c) { return c.getBoundingClientRect(); });
      rects.forEach(function (r, i) {
        var off = (r.left + r.width / 2 - vw * FOCUS) / vw;
        var a = clamp(Math.abs(off) * 1.7);
        strips[i].style.opacity = String(1 - a * 0.5);
        strips[i].style.transform = 'scale(' + (1 - a * 0.06) + ')';
        if (Math.abs(off) < best) { best = Math.abs(off); nearest = i; }
      });
      strips.forEach(function (s, i) { s.classList.toggle('is-focus', i === nearest && best < 0.16); });
      bar.style.transform = 'scaleX(' + k + ')';
      now.textContent = String(nearest + 1).padStart(2, '0');
    });
    var mobileReveal = function () {
      if (window.matchMedia('(max-width:760px)').matches) {
        strips.forEach(function (s) { s.classList.add('is-focus'); s.style.opacity = ''; s.style.transform = ''; });
      }
    };
    mobileReveal();
    window.addEventListener('resize', mobileReveal);
  }

  /* hero ticker */
  var ticker = document.getElementById('ticker');
  if (ticker && !reduced) {
    var lines = ['Blind · designer vs dupe', '$30 vs $300 · same blotter', 'Niche, decoded', 'Dupe of the week', 'What I actually wore today'];
    var li = 0;
    setInterval(function () {
      li = (li + 1) % lines.length;
      ticker.style.opacity = '0';
      setTimeout(function () { ticker.textContent = lines[li]; ticker.style.opacity = '1'; }, 220);
    }, 2600);
  }

  /* reveals */
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('[data-reveal]').forEach(function (el) { ro.observe(el); });
    setTimeout(function () { document.querySelectorAll('[data-reveal]:not(.is-in)').forEach(function (el) { el.classList.add('is-in'); }); }, 2500);
  } else {
    document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
  }
})();
