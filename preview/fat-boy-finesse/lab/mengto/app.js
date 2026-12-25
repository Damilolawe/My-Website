(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  root.classList.add('js');

  /* Masked word reveal (IntersectionObserver + CSS) */
  if (!reduce.matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.2 });
    $$('[data-reveal]').forEach(h => {
      const words = h.textContent.trim().split(/\s+/);
      h.textContent = '';
      words.forEach((word, i) => {
        const mask = document.createElement('span'), inner = document.createElement('span');
        mask.className = 'w';
        inner.textContent = word;
        inner.style.setProperty('--i', i);
        mask.append(inner);
        h.append(mask, ' ');
      });
      io.observe(h);
    });
  }

  /* Filters */
  const filters = $('.filters'), list = $('.vids');
  filters.hidden = false;
  filters.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    const key = button.dataset.filter;
    $$('button', filters).forEach(b => b.setAttribute('aria-pressed', b === button));
    let shown = 0;
    $$('.vid', list).forEach(v => {
      v.hidden = key !== 'all' && v.dataset.tags !== key;
      if (!v.hidden) shown++;
    });
    list.classList.toggle('filtered', key !== 'all');
    $('[data-count]').textContent = shown + ' videos shown';
  });

  /* In-page player; the plain link stays as the fallback */
  const dialog = $('.player'), frame = $('.frame', dialog);
  if (typeof dialog.showModal === 'function') {
    document.addEventListener('click', e => {
      const link = e.target.closest('a[data-video]');
      if (!link || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/' + link.dataset.video + '?autoplay=1&rel=0';
      f.title = link.dataset.title;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.replaceChildren(f);
      $('#player-title').textContent = link.dataset.title;
      $('[data-ytlink]', dialog).href = link.href;
      dialog.showModal();
    });
    $('[data-close]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => frame.replaceChildren());
  }

  /* Copy email */
  const copy = $('[data-copy]');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', () => navigator.clipboard.writeText(copy.dataset.copy).then(
      () => { $('.copied').textContent = 'Address copied.'; },
      () => { $('.copied').textContent = 'Copy failed. Select the address above instead.'; }));
  }

  /* Atomizer mist: motes are emitted by distance travelled, not by time */
  const hero = $('.hero'), canvas = $('.mist'), ctx = canvas.getContext('2d');
  const sprayer = $('.sprayer'), sprayBtn = $('[data-spray]'), pauseBtn = $('[data-pause]');
  if (!ctx) return;
  sprayer.hidden = false;

  const COUNT = matchMedia('(hover: none)').matches ? 600 : 1400;
  const STEP = 4;
  const motes = Array.from({ length: COUNT }, () => ({ life: 0, max: 1, x: 0, y: 0, vx: 0, vy: 0, r: 1, p: 0, haze: false }));
  let next = 0, w = 0, h = 0, raf = 0, last = 0, acc = 0, visible = true, paused = false;
  const emitter = { x: 0, y: 0, tx: 0, ty: 0, on: false };

  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  const s = sprite.getContext('2d'), g = s.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,240,190,.95)');
  g.addColorStop(0.18, 'rgba(255,214,70,.45)');
  g.addColorStop(1, 'rgba(255,190,0,0)');
  s.fillStyle = g;
  s.fillRect(0, 0, 64, 64);

  const rand = (a, b) => a + Math.random() * (b - a);
  function spawn(x, y, vx, vy, scatter, life) {
    const m = motes[next];          // take the slot before advancing
    next = (next + 1) % COUNT;
    m.x = x + rand(-scatter, scatter); m.y = y + rand(-scatter, scatter);
    m.vx = vx; m.vy = vy;
    m.life = m.max = life || rand(1.4, 2.7);
    // mostly fine droplets, a few wide faint clouds that make it read as mist
    m.haze = Math.random() < 0.07;
    m.r = m.haze ? rand(30, 70) : rand(1.5, 5.5); m.p = rand(0, 6.28);
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const m of motes) {
      if (m.life <= 0) continue;
      const u = 1 - m.life / m.max, size = m.r * (1 + 0.8 * u) * 2;
      ctx.globalAlpha = Math.min(1, u / 0.1) * Math.min(1, (1 - u) / 0.75) * (m.haze ? 0.09 : 0.85);
      ctx.drawImage(sprite, m.x - size / 2, m.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(1 / 30, (now - last) / 1000 || 1 / 60);
    last = now;
    if (emitter.on) {
      const px = emitter.x, py = emitter.y, k = 1 - Math.exp(-16 * dt);
      emitter.x += (emitter.tx - px) * k; emitter.y += (emitter.ty - py) * k;
      const dx = emitter.x - px, dy = emitter.y - py, moved = Math.hypot(dx, dy);
      acc += moved;
      let guard = 0;
      while (acc >= STEP && guard++ < 24) {
        acc -= STEP;
        const t = Math.min(1, guard * STEP / moved);
        spawn(px + dx * t, py + dy * t, rand(-18, 18), rand(-18, 18), 9);
      }
      if (guard >= 24) acc = 0;
    }
    let alive = 0;
    for (const m of motes) {
      if (m.life <= 0) continue;
      alive++;
      m.life -= dt;
      const drag = 1 - 0.9 * dt;
      m.vx = m.vx * drag + Math.sin(now / 760 + m.p) * 7 * dt;
      m.vy = m.vy * drag - 9 * dt;
      m.x += m.vx * dt; m.y += m.vy * dt;
    }
    draw();
    if (alive || (emitter.on && Math.hypot(emitter.tx - emitter.x, emitter.ty - emitter.y) > 0.5)) run();
  }
  function run() {
    if (!raf && !paused && visible && !document.hidden && !reduce.matches) raf = requestAnimationFrame(tick);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; last = 0; }

  /* A cone of spray from the button toward the headline */
  function puff(n) {
    const hr = hero.getBoundingClientRect(), br = sprayBtn.getBoundingClientRect();
    const x = br.left - hr.left + br.width / 2, y = br.top - hr.top + br.height / 2;
    const aim = Math.atan2(h * 0.18 - y, w * 0.62 - x), reach = Math.hypot(w * 0.62 - x, h * 0.18 - y);
    for (let i = 0; i < n; i++) {
      const a = aim + rand(-0.3, 0.3), speed = rand(0.15, 1.1) * reach;
      spawn(x, y, Math.cos(a) * speed, Math.sin(a) * speed, 4, rand(1.5, 2.8));
    }
    run();
  }
  /* Reduced motion: a composed still trail that the button redraws */
  function still() {
    motes.forEach(m => { m.life = 0; });
    for (let i = 0; i < COUNT * 0.7; i++) {
      const t = i / (COUNT * 0.7);
      spawn(w * (0.02 + 0.9 * t), h * (0.42 - 0.22 * Math.sin(t * 3.1)), 0, 0, 6 + 46 * t, 2);
      motes[(next + COUNT - 1) % COUNT].life = rand(0.8, 1.6);
    }
    draw();
  }
  function resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduce.matches) still(); else draw();
  }

  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    emitter.tx = e.clientX - r.left; emitter.ty = e.clientY - r.top;
    if (!emitter.on) { emitter.x = emitter.tx; emitter.y = emitter.ty; emitter.on = true; }
    run();
  });
  hero.addEventListener('pointerleave', () => { emitter.on = false; });
  hero.addEventListener('pointercancel', () => { emitter.on = false; });
  sprayBtn.addEventListener('click', () => {
    if (reduce.matches) return still();
    if (paused) setPaused(false);
    puff(480);
  });
  function setPaused(value) {
    paused = value;
    pauseBtn.setAttribute('aria-pressed', value);
    pauseBtn.textContent = value ? 'Resume motion' : 'Pause motion';
    root.classList.toggle('paused', value);
    if (value) stop(); else run();
  }
  pauseBtn.addEventListener('click', () => setPaused(!paused));
  const syncReduce = () => { pauseBtn.hidden = reduce.matches; stop(); resize(); };
  reduce.addEventListener('change', syncReduce);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else run(); });
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run(); else stop(); }).observe(hero);
  syncReduce();
  setTimeout(() => { if (!reduce.matches) puff(420); }, 450);
})();
