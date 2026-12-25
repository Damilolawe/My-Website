(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  // Enlarged text: unstick the header so it cannot cover the page
  function checkText() {
    var big = parseFloat(getComputedStyle(root).fontSize) >= 24;
    root.classList.toggle('big-text', big);
  }
  checkText();

  /* ---------- Chapters: tabs by default, pinned sideways reel on large screens ---------- */
  var watch = $('.watch'), tablist = $('.tabs', watch), panels = $$('.panel', watch);
  var links = $$('.tab', tablist);
  var selected = 0, mode = null, reel = null;

  function select(i, focus) {
    selected = i;
    links.forEach(function (t, n) {
      t.setAttribute('aria-selected', String(n === i));
      t.tabIndex = n === i ? 0 : -1;
      panels[n].hidden = n !== i;
    });
    if (focus) links[i].focus();
    if (hasGsap) ScrollTrigger.refresh();
  }
  function tabsOn() {
    mode = 'tabs';
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-label', 'Review chapters');
    links.forEach(function (t, n) {
      t.setAttribute('role', 'tab');
      t.setAttribute('aria-controls', panels[n].id);
      panels[n].setAttribute('role', 'tabpanel');
      panels[n].setAttribute('aria-labelledby', t.id);
    });
    select(selected);
  }
  function tabsOff() {
    tablist.removeAttribute('role');
    tablist.removeAttribute('aria-label');
    links.forEach(function (t, n) {
      ['role', 'aria-controls', 'aria-selected', 'tabindex'].forEach(function (a) { t.removeAttribute(a); });
      panels[n].hidden = false;
      panels[n].removeAttribute('role');
      panels[n].setAttribute('aria-labelledby', panels[n].querySelector('h3').id);
    });
  }
  function reelPosition(i) {
    var st = reel.scrollTrigger;
    return st.start + (st.end - st.start) * (i / (panels.length - 1));
  }
  function goTo(i, instant) {
    window.scrollTo({ top: reelPosition(i), behavior: instant ? 'instant' : 'smooth' });
  }
  function markChapter(i) {
    links.forEach(function (t, n) {
      if (n === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
  }
  links.forEach(function (t, i) {
    t.addEventListener('click', function (e) {
      e.preventDefault();
      if (mode === 'reel') { selected = i; goTo(i); } else select(i);
    });
    t.addEventListener('keydown', function (e) {
      if (mode !== 'tabs') return;
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: links.length - 1 }[e.key];
      if (e.key === ' ') { e.preventDefault(); select(i); return; }
      if (n === undefined) return;
      e.preventDefault();
      select((n + links.length) % links.length, true);
    });
  });
  // Keyboard focus inside an off-screen chapter brings that chapter into view
  panels.forEach(function (p, i) {
    p.addEventListener('focusin', function () {
      if (mode !== 'reel') return;
      watch.scrollLeft = 0;
      goTo(i, true);
    });
  });

  tabsOn();

  if (hasGsap) {
    var mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)', function () {
      if (root.classList.contains('big-text')) return;
      tabsOff();
      mode = 'reel';
      var track = $('.track', watch);
      function size() { watch.style.setProperty('--vw', root.clientWidth + 'px'); }
      size();
      watch.classList.add('is-reel');
      markChapter(selected);
      reel = gsap.to(track, {
        x: function () { return -(panels.length - 1) * root.clientWidth; },
        ease: 'none',
        scrollTrigger: {
          trigger: watch, start: 'top top', pin: true, scrub: 0.5, invalidateOnRefresh: true,
          end: function () { return '+=' + (panels.length - 1) * window.innerHeight; },
          snap: { snapTo: 1 / (panels.length - 1), directional: false, inertia: false, duration: { min: 0.2, max: 0.5 }, delay: 0.15, ease: 'power1.inOut' },
          onRefreshInit: size,
          onUpdate: function (s) {
            var i = Math.round(s.progress * (panels.length - 1));
            // ignore updates fired while the layout is switching at the breakpoint
            if (window.innerWidth !== lastWidth) return;
            selected = i;
            markChapter(i);
          }
        }
      });
      return function () {
        reel = null;
        watch.classList.remove('is-reel');
        links.forEach(function (t) { t.removeAttribute('aria-current'); });
        tabsOn();
      };
    });

    mm.add('(prefers-reduced-motion: no-preference)', function () {
      // Headline: characters rise once, then the DOM is restored
      var split;
      if (window.SplitText && window.scrollY < 100) {
        document.fonts.ready.then(function () {
          split = SplitText.create('.h1-a, .h1-b', { type: 'words,chars', mask: 'words', aria: 'none' });
          gsap.from(split.chars, {
            yPercent: 110, duration: 0.6, stagger: 0.018, ease: 'expo.out',
            onComplete: function () { split.revert(); split = null; }
          });
        });
      }
      // Short staggered entrances; content is visible without them
      $$('.episodes, .tee-grid, .socials').forEach(function (list) {
        gsap.from(list, { y: 32, duration: 0.45, ease: 'power2.out', scrollTrigger: { trigger: list, start: 'top 90%', once: true } });
      });
      return function () { if (split) split.revert(); };
    });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  /* ---------- Progress bar and current nav item ---------- */
  var bar = $('.progress span');
  var navLinks = $$('.site-header nav a');
  var marks = [['#watch', 0], ['#podcast', 1], ['#tees', 2], ['.finale', -1], ['#contact', 3]];
  var ticking = false, lastWidth = window.innerWidth, place = -1;
  function update() {
    ticking = false;
    var max = root.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
    var line = window.innerHeight * 0.45, current = -1;
    marks.forEach(function (m) {
      var el = $(m[0]);
      var box = (el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el).getBoundingClientRect();
      if (box.top <= line) current = m[1];
    });
    if (max > 0 && window.scrollY >= max - 2) current = 3;
    if (window.innerWidth === lastWidth) place = current;
    navLinks.forEach(function (a, i) {
      if (i === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  function queue() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', function () { checkText(); queue(); });
  update();

  /* ---------- Deep links, "Watch" and breakpoint changes ---------- */
  function fromHash() {
    var i = panels.findIndex(function (p) { return '#' + p.id === location.hash; });
    if (i < 0) return;
    if (mode === 'reel') { ScrollTrigger.refresh(); goTo(i, true); }
    else { select(i); watch.scrollIntoView({ behavior: 'instant' }); }
  }
  window.addEventListener('load', function () { setTimeout(fromHash, 100); });
  window.addEventListener('hashchange', fromHash);
  $$('a[href="#watch"]').forEach(function (a) {
    a.addEventListener('click', function (e) { if (mode === 'reel') { e.preventDefault(); goTo(0); } });
  });
  // Keep the reader's section when the layout switches between reel and tabs
  window.addEventListener('resize', function () {
    if ((window.innerWidth < 1024) === (lastWidth < 1024)) { lastWidth = window.innerWidth; return; }
    setTimeout(function () {
      if (hasGsap) ScrollTrigger.refresh();
      if (place === 0 && mode === 'reel') goTo(selected, true);
      else if (place >= 0) $(['#watch', '#podcast', '#tees', '#contact'][place]).scrollIntoView({ behavior: 'instant' });
      lastWidth = window.innerWidth;
    }, 300);
  });

  /* ---------- Click-to-load YouTube player ---------- */
  var box = $('.player'), playLink = $('a', box);
  playLink.addEventListener('click', function (e) {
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

  /* ---------- Copy email ---------- */
  var copy = $('#copy-email'), status = $('#copy-status');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(copy.dataset.email).then(
        function () { status.textContent = 'Address copied.'; },
        function () { status.textContent = 'Could not copy. Select the address above.'; }
      );
    });
  }
})();
