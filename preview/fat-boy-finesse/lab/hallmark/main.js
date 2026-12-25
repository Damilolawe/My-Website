// Videos play in place. Without script every one is an ordinary link to YouTube.
(() => {
  const play = (link) => {
    const frame = document.createElement('iframe');
    frame.className = 'player';
    frame.src = `https://www.youtube.com/embed/${link.dataset.video}?autoplay=1&rel=0`;
    frame.title = link.dataset.title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    link.replaceWith(frame);
    frame.focus();
  };
  document.addEventListener('click', (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    let link = e.target.closest('a[data-video]');
    const trigger = e.target.closest('a[data-plays]');
    if (trigger) {
      const box = document.getElementById(trigger.dataset.plays);
      link = box.querySelector('a[data-video]');
      if (!link) { e.preventDefault(); box.querySelector('iframe').focus(); return; }
      box.scrollIntoView({ block: 'nearest' });
    }
    if (!link) return;
    e.preventDefault();
    play(link);
  });
})();
