/* Click-to-play: the thumbnail link becomes a YouTube frame. Without script the link opens YouTube. */
document.addEventListener('click', function (e) {
  var a = e.target.closest('a[data-yt]');
  if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  var f = document.createElement('iframe');
  f.src = 'https://www.youtube.com/embed/' + encodeURIComponent(a.dataset.yt) + '?autoplay=1&rel=0';
  f.title = a.dataset.title;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  a.parentNode.replaceChildren(f);
  f.focus();
});
