/* Runs before first paint so the pinned layout never flashes in. If the app fails, undo. */
(function (d) {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    d.classList.add('reveal');
    if (matchMedia('(min-height: 560px)').matches) d.classList.add('cinema');
  }
  setTimeout(function () {
    if (!window.fbfReady) d.classList.remove('cinema', 'reveal');
  }, 4000);
})(document.documentElement);
