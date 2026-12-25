/* Head guards from the kit's starter, in a file: the host forbids inline scripts. */
var c = document.documentElement.classList;
c.add('m-enter', 'mo-js');
setTimeout(function () { c.add('m-enter-done'); }, 700);
setTimeout(function () { c.add('mo-safe'); }, 2500);
/* Phone menu open: the page behind it is inert and the first menu link takes focus. */
document.addEventListener('DOMContentLoaded', function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var was = false;
  new MutationObserver(function () {
    var open = nav.classList.contains('is-open');
    if (open === was) return;
    was = open;
    document.querySelectorAll('main, footer').forEach(function (el) { el.inert = open; });
    var first = open && nav.querySelector('.nav__links a[href]');
    if (first) setTimeout(function () { first.focus(); }, 60);
  }).observe(nav, { attributes: true, attributeFilter: ['class'] });
});
