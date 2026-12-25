// Videos play in place. Without script every one is an ordinary link to YouTube.
(() => {
  let current; // the one player on the page, with the nodes it replaced
  const stop = () => {
    if (!current) return;
    current.media.replaceChildren(...current.nodes);
    current.media.classList.remove('is-playing');
    current.card.classList.remove('is-playing');
    current = null;
  };
  const play = (link) => {
    const card = link.closest('.vid');
    const media = card.querySelector('.vid__media');
    let frame = media.querySelector('iframe');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.src = `https://www.youtube.com/embed/${link.dataset.video}?autoplay=1&rel=0`;
      frame.title = link.dataset.title;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      stop();
      current = { card, media, nodes: [...media.childNodes] };
      media.replaceChildren(frame);
      media.classList.add('is-playing');
      card.classList.add('is-playing');
      frame.scrollIntoView({ block: 'nearest' });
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
