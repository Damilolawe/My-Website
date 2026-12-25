/* One rAF loop for the page. Scroll progress is arithmetic on windows (0 to 1). */
(function () {
  'use strict';
  window.fbfReady = true;
  var root = document.documentElement;
  var reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
  var tallQuery = matchMedia('(min-height: 600px)');

  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var range = function (v, a, b) { return clamp((v - a) / (b - a)); };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  var hero = $('.hero');
  var copy = $('.hero__copy');
  var wall = $('.wall');
  var latest = $('.latest');
  var hint = $('.hint');
  var nears = $$('.near');
  var reel = $('.reel');
  var track = $('.reel__track');
  var cards = $$('.card');
  var bar = $('.bar > span');
  var now = $('.now');

  /* direction each near card leaves in: [x in vw, y in vh] */
  var AWAY = { a: [-30, -36], b: [32, -40], c: [-34, 30], d: [30, 34] };
  /* 0.00-0.45 the wall parts; 0.04-0.34 title lifts; 0.16-0.54 latest lands; 0.84-1 leaves */
  function drawHero(p) {
    var still = reducedQuery.matches;
    var part = smooth(range(p, 0, 0.45));
    nears.forEach(function (el) {
      var v = AWAY[el.dataset.near];
      el.style.transform = 'translate3d(' + v[0] * part + 'vw,' + v[1] * part + 'vh,0) scale(' + (still ? 1 : 1 + part * 0.5) + ')';
      el.style.opacity = String(1 - range(p, 0.34, 0.45));
    });
    var out = range(p, 0.08, 0.26);
    copy.style.opacity = String(1 - out);
    copy.style.transform = 'translate3d(0,' + (-22 * smooth(range(p, 0.04, 0.34))) + 'vh,0)';
    copy.style.pointerEvents = out > 0.6 ? 'none' : '';
    var exit = range(p, 0.84, 1);
    wall.style.transform = still ? '' : 'scale(' + lerp(1.14, 1, easeOut(range(p, 0, 0.55))) + ')';
    wall.style.opacity = String(lerp(0.2, 0.34, range(p, 0.1, 0.5)) * (1 - exit));
    var rise = easeOut(range(p, 0.16, 0.54));
    latest.style.opacity = String(range(p, 0.18, 0.32));
    latest.style.transform = 'translate(-50%, calc(-50% + ' + (lerp(70, 0, rise) - exit * 10 + 3) + 'vh)) scale(' + (still ? 1 : lerp(0.86, 1, rise)) + ')';
    latest.style.pointerEvents = p > 0.26 ? '' : 'none';
    hint.style.opacity = String(1 - range(p, 0.02, 0.12));
  }

  var lastIndex = -1;
  function drawReel(p) {
    var vw = root.clientWidth;
    var k = range(p, 0.05, 0.95);
    var mobile = vw < 768;
    var travel = Math.max(0, track.offsetLeft + track.scrollWidth - vw * (mobile ? 0.94 : 0.95));
    track.style.transform = 'translate3d(' + -k * travel + 'px,0,0)';
    var focus = mobile ? 0.5 : 0.6;
    var rects = cards.map(function (c) { return c.getBoundingClientRect(); });
    var nearest = 0, best = Infinity;
    rects.forEach(function (r, i) {
      var off = (r.left + r.width / 2 - vw * focus) / vw;
      var a = clamp(Math.abs(off) * 1.5);
      var img = cards[i].querySelector('img');
      cards[i].style.opacity = String(1 - a * 0.5);
      cards[i].style.transform = 'scale(' + (1 - a * 0.08) + ')';
      img.style.transform = reducedQuery.matches ? '' : 'translate3d(' + off * -24 + 'px,0,0) scale(1.07)';
      if (Math.abs(off) < best) { best = Math.abs(off); nearest = i; }
    });
    bar.style.transform = 'scaleX(' + k + ')';
    if (nearest !== lastIndex) { lastIndex = nearest; now.textContent = String(nearest + 1).padStart(2, '0'); }
  }

  var stages = [{ el: hero, draw: drawHero }, { el: reel, draw: drawReel }];
  var pinned = false;
  var raf = 0;

  function progress(el) {
    var r = el.getBoundingClientRect();
    return { r: r, p: clamp(-r.top / Math.max(1, r.height - innerHeight)) };
  }

  /* Eases toward the real scroll position, then stops the loop until the next scroll. */
  function frame() {
    var moving = false;
    stages.forEach(function (s) {
      var target = progress(s.el).p;
      if (s.p === undefined || reducedQuery.matches) s.p = target;
      else s.p += (target - s.p) * 0.14;
      if (Math.abs(target - s.p) < 0.0004) s.p = target; else moving = true;
      if (s.p !== s.last) { s.last = s.p; s.draw(s.p); }
    });
    raf = moving ? requestAnimationFrame(frame) : 0;
  }
  function kick() { if (pinned && !raf) raf = requestAnimationFrame(frame); }

  function setMode() {
    pinned = tallQuery.matches;
    root.classList.toggle('pin', pinned);
    if (!pinned) {
      $$('.hero *, .reel *').forEach(function (el) { el.removeAttribute('style'); });
    }
    stages.forEach(function (s) { s.p = s.last = undefined; });
    kick();
  }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', function () { stages.forEach(function (s) { s.last = undefined; }); kick(); });
  tallQuery.addEventListener('change', setMode);
  reducedQuery.addEventListener('change', setMode);
  setMode();

  function scrollToProgress(el, p) {
    var top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + p * (el.offsetHeight - innerHeight), behavior: 'auto' });
  }
  /* Keyboard focus inside a stage moves the scroll to where that thing is visible. */
  function keyboardFocus(el) { return pinned && el.matches(':focus-visible'); }
  copy.addEventListener('focusin', function (e) { if (keyboardFocus(e.target)) scrollToProgress(hero, 0); });
  latest.addEventListener('focusin', function (e) { if (keyboardFocus(e.target)) scrollToProgress(hero, 0.7); });
  cards.forEach(function (card, i) {
    card.addEventListener('focusin', function (e) {
      if (!keyboardFocus(e.target)) return;
      scrollToProgress(reel, 0.05 + 0.9 * (i / (cards.length - 1)));
    });
  });

  /* Latest upload plays in place; modified clicks still open YouTube. */
  var screen = $('[data-video]');
  screen.addEventListener('click', function (e) {
    if (screen.classList.contains('is-playing') || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube.com/embed/' + screen.dataset.video + '?autoplay=1&rel=0';
    f.title = latest.querySelector('h2').textContent;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    var box = document.createElement('div');
    box.className = screen.className + ' is-playing';
    box.appendChild(f);
    screen.replaceWith(box);
    screen = box;
    f.focus();
  });

  /* Reveals: once, never replayed. */
  var targets = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting || en.boundingClientRect.top < 0) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  } else targets.forEach(function (el) { el.classList.add('is-in'); });

  /* Closing wordmark fitted by measurement. */
  var mark = $('.mark__text');
  function fit() {
    mark.style.fontSize = '100px';
    var natural = mark.offsetWidth;
    if (natural) mark.style.fontSize = (100 * mark.parentElement.clientWidth) / natural * 0.995 + 'px';
  }
  fit();
  if (document.fonts) document.fonts.ready.then(function () { fit(); stages.forEach(function (s) { s.last = undefined; }); kick(); });
  addEventListener('resize', fit);
})();
