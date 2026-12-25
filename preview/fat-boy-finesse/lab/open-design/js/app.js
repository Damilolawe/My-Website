/* Progressive enhancement only: every link and section works without this file. */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* halftone atomizer mist (OpenDesign webgl-experience shape) */
  let mist = null;
  const startMist = () => (() => {
    const canvas = $('.mist');
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    /* software rasterisers would block the main thread: use the CSS halftone instead */
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    if (info && /swiftshader|llvmpipe|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) return null;
    const MAX = 5;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;
uniform vec2 res; uniform float t, cell; uniform vec3 puff[${MAX}];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.03)*.3+n(p*4.01)*.15;}
void main(){
  vec2 c=(floor(gl_FragCoord.xy/cell)+.5)*cell;
  vec2 uv=c/res.y; float wide=res.x/res.y;
  float drift=fbm(uv*2.6+vec2(-t*.07,t*.03)+fbm(uv*1.7+t*.04));
  float d=smoothstep(.34,.82,drift)*smoothstep(.45,1.,c.x/res.x)*.9;
  for(int k=0;k<${MAX};k++){
    float age=t-puff[k].z;
    if(puff[k].z<0.||age<0.||age>3.2) continue;
    vec2 o=puff[k].xy*vec2(wide,1.);
    float r=.12+1.25*(1.-exp(-age*1.6));
    float q=length(uv-o)/r;
    d+=exp(-q*q*1.3)*(1.-age/3.2)*(.8+1.2*fbm(uv*7.-(uv-o)*age*2.));
  }
  float rad=clamp(d,0.,1.)*cell*.56;
  float a=1.-smoothstep(rad-1.,rad+1.,length(gl_FragCoord.xy-c));
  a*=step(.6,rad);
  gl_FragColor=vec4(vec3(.84,.05,.05)*a,a);
}`;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (name) => gl.getUniformLocation(prog, name);
    const uRes = U('res'), uT = U('t'), uCell = U('cell'), uPuff = U('puff');
    const puffs = new Float32Array(MAX * 3).fill(-1);
    let next = 0, clock = 4, last = 0, raf = 0, visible = true, paused = false, until = 7;

    const draw = () => {
      gl.uniform1f(uT, clock);
      gl.uniform3fv(uPuff, puffs);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uCell, 10 * dpr);
      draw();
    };
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 32) return; /* 30 fps is plenty for drifting mist */
      clock += Math.min((now - last) / 1000, 0.05);
      last = now;
      draw();
      if (clock > until) { cancelAnimationFrame(raf); raf = 0; }
    };
    const sync = () => {
      const run = visible && !paused && !still.matches && !document.hidden && clock < until;
      if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    new ResizeObserver(size).observe(canvas);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(canvas);
    document.addEventListener('visibilitychange', sync);
    still.addEventListener('change', sync);
    sync();
    return {
      /* x, y: 0..1 from the bottom left of the masthead */
      spray(x, y) {
        const frozen = paused || still.matches;
        puffs.set([x, y, frozen ? clock - 0.45 : clock], (next++ % MAX) * 3);
        if (frozen) draw();
        else { until = clock + 3.4; sync(); }
      },
      pause(v) { paused = v; sync(); }
    };
  })();

  const spray = $('.spray');
  const armMist = () => {
    mist = startMist();
    if (!mist) { spray.hidden = true; $('.masthead').classList.add('nogl'); return; }
    $('.masthead').addEventListener('pointerdown', (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      mist.spray((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    });
    let n = 0;
    spray.addEventListener('click', () => {
      const rows = [0.62, 0.34, 0.5];
      const y = rows[n++ % rows.length];
      [0.18, 0.48, 0.78].forEach((x, i) => setTimeout(() => mist.spray(x, y), i * 140));
      const r = $('.masthead').getBoundingClientRect();
      if (r.bottom < innerHeight * 0.3) scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' });
    });
    mist.spray(0.84, 0.55);
    if (root.classList.contains('paused')) mist.pause(true);
  };
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  if (document.readyState === 'complete') idle(armMist);
  else addEventListener('load', () => idle(armMist), { once: true });

  const toggle = $('.motion-toggle');
  toggle.addEventListener('click', () => {
    const on = !root.classList.contains('paused');
    toggle.textContent = on ? 'Play motion' : 'Pause motion';
    root.classList.toggle('paused', on);
    mist?.pause(on);
  });

  /* review filters */
  const grid = $('.grid');
  const buttons = $$('.filters button');
  const cells = $$('.cell[data-group]');
  const more = $('.more');
  const FIRST = 6;
  let filter = 'all', expanded = false;
  const apply = () => {
    const collapsed = filter === 'all' && !expanded;
    grid.classList.toggle('filtered', filter !== 'all');
    grid.classList.toggle('collapsed', collapsed);
    let count = 0;
    cells.forEach((c, i) => {
      c.hidden = filter !== 'all' && c.dataset.group !== filter;
      c.classList.toggle('hide', collapsed && i >= FIRST);
      if (!c.hidden && !c.classList.contains('hide')) count++;
    });
    more.hidden = filter !== 'all';
    more.textContent = expanded ? 'Show fewer' : `Show all ${cells.length}`;
    more.setAttribute('aria-expanded', expanded);
    return count;
  };
  const report = (n) => { $('#filter-status').textContent = `${n} reviews shown`; };
  buttons.forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.filter;
    buttons.forEach((x) => x.setAttribute('aria-pressed', x === b));
    report(apply());
  }));
  more.addEventListener('click', () => {
    expanded = !expanded;
    report(apply());
    if (!expanded) more.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  apply();

  const menu = $('.menu');
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); } });

  /* in-page player; modified clicks still open YouTube */
  const dialog = $('.player');
  if (dialog.showModal && location.protocol !== 'file:') {
    const screen = $('.screen');
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-video]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube.com/embed/${encodeURIComponent(a.dataset.video)}?autoplay=1&rel=0`;
      frame.title = a.dataset.title;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      screen.replaceChildren(frame);
      $('#player-title').textContent = a.dataset.title;
      $('.player-out').href = a.href;
      dialog.showModal();
    });
    $('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => screen.replaceChildren());
  }

  const copy = $('.copy');
  copy.addEventListener('click', async () => {
    let msg = 'Address copied';
    try { await navigator.clipboard.writeText(copy.dataset.copy); }
    catch { msg = 'Copy did not work. Select the address above.'; }
    $('#copy-status').textContent = msg;
  });
})();
