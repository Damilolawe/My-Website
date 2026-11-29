/* Awe Concepts — reusable WebGL hero backdrop harness.
   Reads a fragment shader from <script id="fxFrag" type="x-shader/x-fragment">
   and drives it over a fullscreen triangle. Provides these uniforms:
     uniform vec2  uRes;   // drawing-buffer size in pixels
     uniform float uTime;  // seconds since start (reduced motion: fixed 8.0)
     uniform vec2  uMouse; // -1..1, eased, from the hero's pointer
   Degrades silently to whatever static backdrop the hero already has if
   WebGL is unavailable or the shader fails to compile. No external assets.
   Capped DPR, paused when the hero is off-screen or the tab is hidden,
   and draws a single settled frame when prefers-reduced-motion is set. */
(function () {
  var canvas = document.getElementById('fxCanvas');
  var fragEl = document.getElementById('fxFrag');
  if (!canvas || !fragEl) return;
  var hero = canvas.closest('header, section, .hero') || canvas.parentElement;
  if (!hero) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'low-power' })
        || canvas.getContext('experimental-webgl');
  if (!gl) return; // keep the existing static backdrop

  var vsrc = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fsrc = fragEl.textContent;

  function sh(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
    return s;
  }
  var vs = sh(gl.VERTEX_SHADER, vsrc), fs = sh(gl.FRAGMENT_SHADER, fsrc);
  if (!vs || !fs) return;
  var prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var uRes = gl.getUniformLocation(prog, 'uRes');
  var uTime = gl.getUniformLocation(prog, 'uTime');
  var uMouse = gl.getUniformLocation(prog, 'uMouse');

  var mx = 0, my = 0, tmx = 0, tmy = 0;
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    var w = hero.clientWidth, h = hero.clientHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    tmx = ((e.clientX - r.left) / r.width) * 2 - 1;
    tmy = -(((e.clientY - r.top) / r.height) * 2 - 1);
  }, { passive: true });

  hero.classList.add('gl-active');

  var running = true, start = performance.now();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { running = es[0].isIntersecting; if (running) loop(); }, { threshold: 0 }).observe(hero);
  }
  document.addEventListener('visibilitychange', function () { running = !document.hidden; if (running) loop(); });

  var queued = false;
  function loop() {
    if (!running || queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }
  function frame(now) {
    queued = false;
    if (!running) return;
    mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, reduce ? 8.0 : (now - start) / 1000);
    gl.uniform2f(uMouse, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!reduce) loop(); // reduced motion: one settled frame only
  }
  loop();
})();
