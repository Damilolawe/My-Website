// KevOnStage — "The Network" concept interactions
(function () {
  var nav = document.getElementById('nav');
  var fill = document.getElementById('playheadFill');

  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    if (fill) fill.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  // Mobile nav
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

  // Wordmark "signal lock" stagger, then arm the sequence
  var letters = document.querySelectorAll('.wordmark .wm-line > span');
  letters.forEach(function (s, i) { s.style.animationDelay = (i * 0.055).toFixed(3) + 's'; });
  document.body.classList.add('sig-on');

  // Live local clock in the hero "on air" strip
  var clock = document.getElementById('liveClock');
  if (clock) {
    var tick = function () {
      try {
        clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      } catch (e) { clock.textContent = ''; }
    };
    tick();
    setInterval(tick, 30000);
  }

  // Horizontal content rails
  document.querySelectorAll('[data-row]').forEach(function (row) {
    var track = row.querySelector('[data-track]');
    if (!track) return;
    var ctrls = row.querySelectorAll('.rail-ctrl');
    var step = function () {
      var first = track.firstElementChild;
      var w = first ? first.getBoundingClientRect().width : track.clientWidth * 0.8;
      return (w + 18) * Math.max(1, Math.floor(track.clientWidth / (w + 18)));
    };
    var update = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      var scrollable = max > 2;
      ctrls.forEach(function (b) {
        var dir = parseInt(b.getAttribute('data-dir'), 10);
        b.hidden = !scrollable || (dir < 0 && track.scrollLeft <= 2) || (dir > 0 && track.scrollLeft >= max);
      });
    };
    ctrls.forEach(function (b) {
      b.addEventListener('click', function () {
        track.scrollBy({ left: parseInt(b.getAttribute('data-dir'), 10) * step(), behavior: 'smooth' });
      });
    });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  });

  // THE GUIDE — filterable program list drives the preview monitor
  (function () {
    var list = document.getElementById('guideList');
    var art = document.getElementById('monitorArt');
    var net = document.getElementById('monitorNet');
    var title = document.getElementById('monitorTitle');
    var watch = document.getElementById('monitorWatch');
    var index = document.getElementById('monitorIndex');
    var total = document.getElementById('monitorTotal');
    var live = document.getElementById('monitorLive');
    if (!list || !art || !title) return;
    var rows = Array.prototype.slice.call(list.querySelectorAll('.guide-row'));
    var CAT = { "The Hospital":"series","Churchy":"series","Safe Space":"series","The Airport":"series",
      "Bald Brothers":"series","Here's The Thing":"podcast","What's Good?!":"series","That's Cap":"series",
      "Coming To The Stage":"series","Keep Your Distance":"series","Not My Best Moment":"podcast",
      "Successful Failure":"book","Marriage Be Hard":"book" };
    rows.forEach(function (r) { r.dataset.cat = CAT[r.getAttribute('data-title')] || 'series'; });
    var visible = rows.slice();

    function pad(n) { return (n < 10 ? '0' : '') + n; }

    function setActive(row) {
      if (!row) return;
      rows.forEach(function (r) { r.classList.remove('active'); });
      row.classList.add('active');
      var src = row.getAttribute('data-art');
      var fb = row.getAttribute('data-fallback');
      art.classList.remove('show');
      art.onerror = function () { art.onerror = null; if (fb) art.src = fb; art.classList.add('show'); };
      art.onload = function () { art.classList.add('show'); };
      if (art.getAttribute('src') === src) { art.classList.add('show'); } else { art.src = src; }
      art.alt = 'Preview artwork for ' + row.getAttribute('data-title');
      net.textContent = row.getAttribute('data-net');
      title.textContent = row.getAttribute('data-title');
      watch.href = row.getAttribute('href');
      watch.setAttribute('aria-label', 'Open ' + row.getAttribute('data-title'));
      var pos = visible.indexOf(row); if (pos < 0) pos = 0;
      if (index) index.textContent = pad(pos + 1);
      if (total) total.textContent = visible.length;
      if (live) {
        var st = row.getAttribute('data-status');
        if (st === 'on') { live.classList.add('is-on'); live.lastChild.textContent = 'On air'; }
        else { live.classList.remove('is-on'); live.lastChild.textContent = st || 'Featured'; }
      }
    }

    var chips = Array.prototype.slice.call(document.querySelectorAll('#guideFilters .gchip'));
    function applyFilter(cat) {
      visible = [];
      rows.forEach(function (r) { var show = cat === 'all' || r.dataset.cat === cat; r.hidden = !show; if (show) visible.push(r); });
      chips.forEach(function (c) { c.classList.toggle('active', c.getAttribute('data-cat') === cat); });
      if (visible.length) setActive(visible[0]);
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { applyFilter(c.getAttribute('data-cat')); }); });

    rows.forEach(function (row) {
      row.addEventListener('mouseenter', function () { setActive(row); });
      row.addEventListener('focus', function () { setActive(row); });
    });

    applyFilter('all');
  })();

  // Branded hero video: load the real player only on click (facade pattern)
  var heroVideo = document.getElementById('heroVideo');
  if (heroVideo) {
    heroVideo.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = heroVideo.getAttribute('data-embed');
      f.title = 'KevOnStage on YouTube';
      f.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      f.setAttribute('allowfullscreen', '');
      f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
      var frame = heroVideo.parentElement;
      if (!frame || !frame.classList.contains('screen-frame')) return;
      frame.classList.add('is-playing');
      frame.appendChild(f);
      f.focus();
    });
  }

  // Quiet reveal-on-scroll — off under reduced motion
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    var revealEls = document.querySelectorAll('.profile-grid,.rail-head,.guide-head,.guide-monitor,.studio-head,.studio-card,.tour-inner,.shop-inner,.booking-inner');
    revealEls.forEach(function (el) { el.classList.add('reveal'); });
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); rio.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { rio.observe(el); });
  }

  // Smooth anchor scrolling + focus move
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href');
      if (href === '#' || href.length < 2) return;
      var t = document.querySelector(href);
      if (t) {
        e.preventDefault();
        t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
        t.focus({ preventScroll: true });
      }
    });
  });
})();

// Image fallback — local, CSP-safe replacement for unavailable external media.
(function () {
  function wire() {
    document.querySelectorAll('img[data-fallback]').forEach(function (img) {
      function recover() {
        var local = img.getAttribute('data-fallback');
        if (!local) return;
        img.removeAttribute('data-fallback');
        img.src = local;
      }
      img.addEventListener('error', recover, { once: true });
      if (img.complete && img.naturalWidth === 0) recover();
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wire, { once: true });
  } else { wire(); }
})();
