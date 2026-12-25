// Videos play in place. Without script every one is an ordinary link to YouTube.
(() => {
  const play = (link) => {
    const media = link.closest('.vid').querySelector('.vid__media');
    let frame = media.querySelector('iframe');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.src = `https://www.youtube.com/embed/${link.dataset.video}?autoplay=1&rel=0`;
      frame.title = link.dataset.title;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      media.replaceChildren(frame);
      media.classList.add('is-playing');
    }
    frame.focus();
  };
  document.addEventListener('click', (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    let link = e.target.closest('a[data-video]');
    const trigger = e.target.closest('a[data-plays]');
    if (trigger) {
      link = document.getElementById(trigger.dataset.plays).querySelector('a[data-video]');
      link.closest('.vid').scrollIntoView({ block: 'nearest' });
    }
    if (!link) return;
    e.preventDefault();
    play(link);
  });
})();

// Copy the brand address. The button only appears where the clipboard exists.
(() => {
  const button = document.querySelector('[data-copy]');
  if (!button || !navigator.clipboard) return;
  const status = document.querySelector('.close__status');
  button.hidden = false;
  button.addEventListener('click', () => {
    navigator.clipboard.writeText(button.dataset.copy)
      .then(() => { status.textContent = 'Address copied.'; })
      .catch(() => { status.textContent = 'Copying was blocked. Select the address above instead.'; });
  });
})();
