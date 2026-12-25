(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.documentElement.classList.add('js');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function plain(e) { return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey; }

  /* Arrow keys, Home and End for a set of tabs; one tab stop for the set. */
  function tabset(list, buttons, select, vertical) {
    list.setAttribute('role', 'tablist');
    if (vertical) list.setAttribute('aria-orientation', 'vertical');
    function pick(i) {
      buttons.forEach(function (b, n) {
        b.setAttribute('aria-selected', String(n === i));
        b.tabIndex = n === i ? 0 : -1;
      });
      select(i);
    }
    buttons.forEach(function (b, i) {
      b.setAttribute('role', 'tab');
      b.addEventListener('click', function () { pick(i); });
      b.addEventListener('keydown', function (e) {
        var last = buttons.length - 1, to = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = i === last ? 0 : i + 1;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = i === 0 ? last : i - 1;
        if (e.key === 'Home') to = 0;
        if (e.key === 'End') to = last;
        if (to === null) return;
        e.preventDefault();
        pick(to);
        buttons[to].focus();
      });
    });
    pick(0);
  }

  /* Test strips: without this script they are links to YouTube. */
  var frame = $('frame'), cap = $('cap'), screen = $('screen');
  var strips = all('.strip').map(function (link) {
    var b = el('button', 'strip');
    b.type = 'button';
    b.dataset.id = link.dataset.id;
    b.dataset.title = link.dataset.title;
    b.append.apply(b, Array.prototype.slice.call(link.childNodes));
    link.replaceWith(b);
    return b;
  });
  var current = strips[0];
  strips[0].setAttribute('aria-pressed', 'true');

  function poster(id, title) {
    var link = el('a');
    link.id = 'play';
    link.href = 'https://www.youtube.com/watch?v=' + id;
    var img = new Image(1280, 720);
    img.alt = '';
    img.fetchPriority = 'high';
    img.src = 'https://i.ytimg.com/vi/' + id + (window.matchMedia('(max-width: 700px)').matches ? '/sddefault.jpg' : '/maxresdefault.jpg');
    var mark = el('span', 'playmark');
    mark.setAttribute('aria-hidden', 'true');
    link.append(img, mark, el('span', 'sr', 'Play: ' + title));
    return link;
  }

  function player(strip) {
    var f = el('iframe');
    f.src = 'https://www.youtube.com/embed/' + strip.dataset.id + '?autoplay=1&rel=0';
    f.title = strip.dataset.title;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    return f;
  }

  function show(strip) {
    current = strip;
    var id = strip.dataset.id, title = strip.dataset.title;
    // A playing video carries on with the new review; otherwise show its still.
    if (frame.querySelector('iframe')) frame.replaceChildren(player(strip));
    else frame.replaceChildren(poster(id, title));
    cap.textContent = title;
    strips.forEach(function (s) { s.setAttribute('aria-pressed', String(s === strip)); });
    var box = screen.getBoundingClientRect();
    if (box.top < 0 || box.bottom > window.innerHeight) {
      screen.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
    }
    spray(strip);
  }
  strips.forEach(function (s) {
    s.setAttribute('aria-pressed', String(s === current));
    s.addEventListener('click', function () { show(s); });
  });

  frame.addEventListener('click', function (e) {
    if (!e.target.closest('a') || !plain(e)) return;
    e.preventDefault();
    stopAll();
    var f = player(current);
    frame.replaceChildren(f);
    f.focus();
  });

  /* A puff of mist from the tip of the chosen strip. */
  var puff = $('puff'), run = 0;
  function sizeCanvas(c) {
    var r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    c.width = r.width * d;
    c.height = r.height * d;
    var g = c.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: r.width, h: r.height, box: r };
  }
  function spray(strip) {
    if (still.matches) return;
    var c = sizeCanvas(puff), from = strip.getBoundingClientRect(), mine = ++run;
    var x = from.left - c.box.left + 8, y = from.top - c.box.top + from.height / 2;
    var drops = [];
    for (var i = 0; i < 150; i++) {
      var a = Math.PI + (Math.random() - 0.5) * 1.3, v = 30 + Math.random() * 190;
      drops.push({ dx: Math.cos(a) * v, dy: Math.sin(a) * v, r: 0.6 + Math.random() * 2.4 });
    }
    var start = null;
    function step(t) {
      if (mine !== run) return;
      if (start === null) start = t;
      var p = Math.min((t - start) / 700, 1), ease = 1 - Math.pow(1 - p, 3);
      c.g.clearRect(0, 0, c.w, c.h);
      c.g.fillStyle = '#fff';
      c.g.globalAlpha = 1 - p;
      drops.forEach(function (d) {
        c.g.beginPath();
        c.g.arc(x + d.dx * ease, y + d.dy * ease + 20 * p * p, d.r, 0, 7);
        c.g.fill();
      });
      if (p < 1) requestAnimationFrame(step); else c.g.clearRect(0, 0, c.w, c.h);
    }
    requestAnimationFrame(step);
  }

  /* A still spray behind the brand contact block. Same pattern every time. */
  var mist = $('mist');
  function drawMist() {
    var c = sizeCanvas(mist), g = c.g, seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var to = document.querySelector('.big').getBoundingClientRect();
    var tx = to.right - c.box.left + 28, ty = to.top - c.box.top + to.height / 2;
    var narrow = c.w < 700;
    var ox = c.w + 20, oy = narrow ? 20 : c.h * 0.3;
    if (narrow) { tx = c.w * 0.3; ty = 90; }
    var dx = tx - ox, dy = ty - oy, len = Math.hypot(dx, dy), px = -dy / len, py = dx / len;
    g.clearRect(0, 0, c.w, c.h);
    function at(t, side) {
      var w = 8 + t * (narrow ? 50 : 130);
      return [ox + dx * t + px * side * w, oy + dy * t + py * side * w];
    }
    // the cloud: a few large, very faint soft discs
    for (var i = 0; i < 70; i++) {
      var t = rnd() * 0.92, p = at(t, rnd() - 0.5), r = 14 + t * (narrow ? 40 : 90);
      var soft = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
      soft.addColorStop(0, 'rgba(224,20,29,' + (0.2 * (1 - t) + 0.03) + ')');
      soft.addColorStop(1, 'rgba(224,20,29,0)');
      g.fillStyle = soft;
      g.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
    }
    // fine droplets
    for (var k = 0; k < (narrow ? 250 : 700); k++) {
      var u = Math.pow(rnd(), 1.4), q = at(u, rnd() + rnd() - 1);
      g.globalAlpha = (1 - u) * 0.7;
      g.fillStyle = rnd() > 0.8 ? '#fff' : '#ff3b43';
      g.beginPath();
      g.arc(q[0], q[1], 0.4 + rnd() * 0.9, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  drawMist();
  document.fonts.ready.then(drawMist);
  var wait;
  window.addEventListener('resize', function () { clearTimeout(wait); wait = setTimeout(drawMist, 150); });

  /* Review index: rows play in the preview, or under the row on a narrow screen */
  var panels = all('.panel'), stage = $('stage'), previewTitle = $('preview-title');
  var narrowScreen = window.matchMedia('(max-width: 860px)');
  var chosen = null;
  function stopAll() {
    all('.row-player').forEach(function (p) { p.remove(); });
    var f = stage.querySelector('iframe');
    if (f) {
      f.remove();
      feature(chosen);
    }
  }
  /* One video at a time: the hero goes back to its still. */
  function restHero() {
    if (frame.querySelector('iframe')) frame.replaceChildren(poster(current.dataset.id, current.dataset.title));
  }
  // The preview is hidden on a narrow screen, so it must not keep playing there.
  narrowScreen.addEventListener('change', function (e) {
    if (e.matches && stage.querySelector('iframe')) stopAll();
  });
  function feature(row) {
    // Pointing at a row never interrupts a video that is playing.
    if (stage.querySelector('iframe')) return;
    all('.row.on').forEach(function (r) { r.classList.remove('on'); });
    row.classList.add('on');
    chosen = row;
    var title = row.textContent.trim();
    var link = poster(row.dataset.id, title);
    link.id = 'preview-link';
    link.querySelector('img').fetchPriority = 'auto';
    link.querySelector('img').loading = 'lazy';
    stage.replaceChildren(link);
    previewTitle.textContent = title;
  }
  function playRow(row) {
    stopAll();
    restHero();
    var f = player({ dataset: { id: row.dataset.id, title: row.textContent.trim() } });
    if (narrowScreen.matches) {
      f.className = 'row-player';
      row.parentNode.append(f);
    } else {
      feature(row);
      stage.replaceChildren(f);
    }
    f.focus({ preventScroll: true });
    f.scrollIntoView({ block: 'nearest' });
  }
  all('.row').forEach(function (r) {
    r.addEventListener('pointerenter', function () { feature(r); });
    r.addEventListener('focus', function () { feature(r); });
    r.addEventListener('click', function (e) {
      if (!plain(e)) return;
      e.preventDefault();
      playRow(r);
    });
  });
  stage.addEventListener('click', function (e) {
    if (!e.target.closest('a') || !plain(e) || !chosen) return;
    e.preventDefault();
    playRow(chosen);
  });
  var tabs = panels.map(function (p) {
    var h = p.querySelector('h3'), b = el('button', '', h.textContent);
    b.type = 'button';
    b.id = 'tab-' + p.id;
    b.setAttribute('aria-controls', p.id);
    p.setAttribute('role', 'tabpanel');
    p.setAttribute('aria-labelledby', b.id);
    $('tabs').append(b);
    return b;
  });
  $('tabs').setAttribute('aria-label', 'Review groups');
  tabset($('tabs'), tabs, function (i) {
    panels.forEach(function (p, n) { p.hidden = n !== i; });
    stopAll();
    feature(panels[i].querySelector('.row'));
  });

  /* Quick links appear once the hero buttons have scrolled away */
  var dock = $('dock');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var e = entries[0];
      dock.hidden = e.isIntersecting || e.boundingClientRect.top > 0;
    }).observe($('hero-actions'));
  }

  var copy = $('copy'), status = $('copied');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText('hifatboyfinesse@gmail.com').then(
        function () { status.textContent = 'Email address copied.'; },
        function () { status.textContent = 'Copy failed. Select the address above to copy it.'; }
      );
    });
  }
})();
