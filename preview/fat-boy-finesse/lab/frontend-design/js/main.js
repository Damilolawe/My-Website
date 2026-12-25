(function () {
  'use strict';
  var frame = document.getElementById('frame');
  var cap = document.getElementById('cap');
  var hint = document.getElementById('hint');
  var strips = Array.prototype.slice.call(document.querySelectorAll('.strip'));
  var current = strips[0];

  function plain(e) { return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey; }

  // Put a still and a play control for the chosen review on the screen.
  function show(strip) {
    var id = strip.dataset.id, title = strip.dataset.title;
    var link = document.createElement('a');
    link.id = 'play';
    link.href = 'https://www.youtube.com/watch?v=' + id;
    var img = new Image(1280, 720);
    img.alt = '';
    img.src = 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg';
    var mark = document.createElement('span');
    mark.className = 'playmark';
    mark.setAttribute('aria-hidden', 'true');
    var label = document.createElement('span');
    label.className = 'sr';
    label.textContent = 'Play: ' + title;
    link.append(img, mark, label);
    frame.replaceChildren(link);
    cap.textContent = title;
    strips.forEach(function (s) {
      s.setAttribute('aria-pressed', String(s === strip));
      if (s === strip) s.setAttribute('aria-current', 'true'); else s.removeAttribute('aria-current');
    });
    current = strip;
  }

  strips.forEach(function (strip) {
    strip.setAttribute('role', 'button');
    strip.setAttribute('aria-pressed', String(strip === current));
    strip.addEventListener('click', function (e) {
      if (!plain(e)) return;
      e.preventDefault();
      show(strip);
    });
    strip.addEventListener('keydown', function (e) {
      if (e.key === ' ') { e.preventDefault(); show(strip); }
    });
  });

  // Play in place; without this script the link opens YouTube.
  frame.addEventListener('click', function (e) {
    if (!e.target.closest('a') || !plain(e)) return;
    e.preventDefault();
    var player = document.createElement('iframe');
    player.src = 'https://www.youtube.com/embed/' + current.dataset.id + '?autoplay=1&rel=0';
    player.title = current.dataset.title;
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.replaceChildren(player);
    player.focus();
  });

  var copy = document.getElementById('copy');
  var status = document.getElementById('copied');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText('hifatboyfinesse@gmail.com').then(
        function () { status.textContent = 'Email address copied.'; },
        function () { status.textContent = 'Copy failed. Select the address above to copy it.'; }
      );
    });
  }

  if (hint) hint.hidden = false;
})();
