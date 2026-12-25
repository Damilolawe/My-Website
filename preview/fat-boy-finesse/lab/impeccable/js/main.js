(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wide = window.matchMedia('(min-width: 961px)');
  root.classList.add('js');

  /* Intro: one short turn, then the record rests until a track plays. */

  var cover = document.querySelector('.cover');
  var record = document.querySelector('.record');
  var disc = document.querySelector('.disc');

  /* The record: idles slowly, runs at 33 rpm while a track plays, and can be dragged. */
  var angle = 0, speed = 0, target = 0, dragging = false, lastPointer = 0, last = 0, frame = 0, visible = true;

  function paint() { disc.style.transform = 'rotate(' + angle.toFixed(2) + 'deg)'; }
  function tick(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!dragging) {
      var goal = reduce.matches ? 0 : target;

      speed += (goal - speed) * Math.min(dt * 1.6, 1);
      angle = (angle + speed * dt) % 360;
      paint();
    }
    frame = (visible && (dragging || (!reduce.matches && (target || Math.abs(speed) > 2)))) ? requestAnimationFrame(tick) : 0;
  }
  function run() { if (!frame && visible) { last = performance.now(); frame = requestAnimationFrame(tick); } }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; run(); }).observe(cover);
  }
  run();

  function pointerAngle(event) {
    var box = record.getBoundingClientRect();
    return Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180 / Math.PI;
  }
  var lastMove = 0;
  record.addEventListener('pointerdown', function (event) {
    dragging = true; speed = 0; lastPointer = pointerAngle(event); lastMove = event.timeStamp;
    record.setPointerCapture(event.pointerId);
    run();
  });
  record.addEventListener('pointermove', function (event) {
    if (!dragging) return;
    var next = pointerAngle(event);
    var delta = ((next - lastPointer + 540) % 360) - 180;
    var dt = Math.max((event.timeStamp - lastMove) / 1000, 0.008);
    angle = (angle + delta) % 360;
    speed = Math.max(-900, Math.min(900, delta / dt));
    lastPointer = next; lastMove = event.timeStamp;
    paint();
  });
  function release() { dragging = false; run(); }
  record.addEventListener('pointerup', release);
  record.addEventListener('pointercancel', release);
  record.addEventListener('lostpointercapture', release);

  /* Video: a frame replaces the thumbnail only when asked for. One plays at a time. */
  function makeFrame(id, title) {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0';
    f.title = title;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen *';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    return f;
  }
  var restore = null;
  function stop() { if (restore) { restore(); restore = null; } cover.classList.remove('is-playing'); target = 0;
    document.querySelectorAll('.track.on').forEach(function (li) { li.classList.remove('on'); });
    tracks.forEach(function (t) { if (!t.closest('.side-list')) t.removeAttribute('aria-current'); });
  }
  function playIn(stage, id, title) {
    stop();
    var old = Array.prototype.slice.call(stage.childNodes);
    var f = makeFrame(id, title);
    stage.textContent = '';
    stage.appendChild(f);
    restore = function () { stage.textContent = ''; old.forEach(function (n) { stage.appendChild(n); }); playing = ''; };
    f.focus({ preventScroll: true });
  }
  function playHero(link) {
    playIn(link.parentNode, link.dataset.video, link.dataset.title);
    cover.classList.add('is-playing'); target = 200; run();
  }

  var player = document.querySelector('.player');
  var stage = player.querySelector('.stage');
  var tracks = Array.prototype.slice.call(document.querySelectorAll('.track a'));
  var screenLink = stage.querySelector('a');
  var announce = document.querySelector('[data-now]');
  var playing = '';
  player.hidden = false;
  if (wide.matches) tracks[0].setAttribute('aria-current', 'true');

  function mark(track) {
    tracks.forEach(function (t) { t.removeAttribute('aria-current'); });
    track.setAttribute('aria-current', 'true');
  }
  function select(track) {
    var d = track.dataset;
    screenLink.href = track.href;
    screenLink.dataset.video = d.video;
    screenLink.dataset.title = d.title;
    screenLink.querySelector('img').src = 'https://i.ytimg.com/vi/' + d.video + '/maxresdefault.jpg';
    player.querySelector('.now-code').textContent = d.code;
    player.querySelector('.now-title').textContent = d.title;
    player.querySelector('.out').href = track.href;
  }
  function playRow(a) {
    var d = a.dataset;
    if (playing === d.video) return;
    stop();
    mark(a);
    if (wide.matches && a.closest('.side-list')) {
      select(a);
      var old = Array.prototype.slice.call(stage.childNodes);
      stage.textContent = '';
      stage.appendChild(makeFrame(d.video, d.title));
      restore = function () { stage.textContent = ''; old.forEach(function (n) { stage.appendChild(n); }); playing = ''; };
      announce.textContent = 'Now playing in the player: ' + d.title;
    } else {
      var slot = document.createElement('div');
      slot.className = 'stage';
      var f = makeFrame(d.video, d.title);
      slot.appendChild(f);
      a.parentNode.insertBefore(slot, a);
      a.parentNode.classList.add('live');
      restore = function () { slot.remove(); a.parentNode.classList.remove('live'); playing = ''; };
      f.focus({ preventScroll: true });
      slot.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce.matches ? 'auto' : 'smooth' });
    }
    playing = d.video;
    a.parentNode.classList.add('on');
  }

  document.addEventListener('click', function (event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var latest = event.target.closest('[data-play-latest]');
    if (latest) {
      var link = document.querySelector('#latest [data-video]');
      event.preventDefault();
      document.getElementById('latest').scrollIntoView({ block: 'nearest', behavior: reduce.matches ? 'auto' : 'smooth' });
      if (link) playHero(link);
      return;
    }
    var a = event.target.closest('a[data-video]');
    if (!a) return;
    event.preventDefault();
    if (a.closest('#latest')) { playHero(a); playing = a.dataset.video; return; }
    if (a.closest('.player')) { playIn(stage, a.dataset.video, a.dataset.title); playing = a.dataset.video; return; }
    playRow(a);
  });

  /* Keep a side-scrolled sleeve fully on screen when it receives keyboard focus. */
  var shelf = document.querySelector('.side-box .tracks');
  shelf.addEventListener('focusin', function (event) {
    if (!event.target.matches(':focus-visible')) return;
    event.target.closest('.track').scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'auto' });
  });

  /* Show which part of the page is in view. */
  var links = Array.prototype.slice.call(document.querySelectorAll('.top nav a'));
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        links.forEach(function (l) {
          if (l.hash !== '#' + entry.target.id) return;
          if (entry.isIntersecting) l.setAttribute('aria-current', 'true');
          else l.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (l) { spy.observe(document.querySelector(l.hash)); });
  }

  var copy = document.querySelector('[data-copy]');
  var status = document.querySelector('.status');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(copy.dataset.copy).then(
        function () { status.textContent = 'Address copied.'; },
        function () { status.textContent = 'Copy did not work. Select the address above instead.'; }
      );
    });
  }
  reduce.addEventListener('change', run);
})();
