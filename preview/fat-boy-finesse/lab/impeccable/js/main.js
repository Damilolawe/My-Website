(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Play in place: a thumbnail link becomes a YouTube frame. Modified clicks still open YouTube.
  function play(link) {
    var frame = document.createElement('iframe');
    frame.src = 'https://www.youtube.com/embed/' + link.dataset.video + '?autoplay=1&rel=0';
    frame.title = link.dataset.title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    var card = link.closest('.print');
    var out = document.createElement('a');
    out.className = 'name';
    out.href = link.href;
    out.textContent = link.dataset.title + ' (open on YouTube)';
    card.classList.add('playing');
    link.replaceWith(frame, out);
    frame.focus();
  }

  document.addEventListener('click', function (event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var jump = event.target.closest('[data-jump]');
    if (jump) {
      var target = document.getElementById(jump.dataset.jump);
      var link = target.querySelector('[data-video]');
      event.preventDefault();
      target.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'auto' : 'smooth' });
      if (link) play(link);
      return;
    }
    var thumb = event.target.closest('a[data-video]');
    if (thumb) { event.preventDefault(); play(thumb); }
  });

  // Trays: filter the reviews.
  var trays = document.querySelector('.trays');
  var list = document.querySelector('.prints');
  var count = document.querySelector('.count');
  trays.hidden = false;
  trays.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button) return;
    var group = button.dataset.filter;
    function apply() {
      var shown = 0;
      trays.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
      list.querySelectorAll('.print[data-group]').forEach(function (item) {
        item.hidden = group !== 'all' && item.dataset.group !== group;
        if (!item.hidden) shown += 1;
      });
      list.classList.toggle('filtered', group !== 'all');
      count.textContent = group === 'all' ? '' : shown + ' reviews in this tray';
    }
    if (document.startViewTransition && !reduce.matches) document.startViewTransition(apply);
    else apply();
  });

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
})();
