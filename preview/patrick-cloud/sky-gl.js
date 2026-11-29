/* Cloud Village — live volumetric sky (WebGL).
   A generative GLSL cloud/sun backdrop for the hero. Degrades to the
   existing SVG sky if WebGL is unavailable or reduced motion is on.
   No external assets. Capped DPR, paused when the hero is off-screen. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.getElementById('skyGL');
  var hero = document.getElementById('top');
  if (!canvas || !hero) return;

  var gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' })
        || canvas.getContext('experimental-webgl');
  if (!gl) return; // keep the SVG fallback

  var vsrc = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fsrc = [
    'precision highp float;',
    'uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uGrade;',
    'float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}',
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' float a=hash(i),b=hash(i+vec2(1.,0.)),c=hash(i+vec2(0.,1.)),d=hash(i+vec2(1.,1.));',
    ' return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}',
    'mat2 m2=mat2(1.6,1.2,-1.2,1.6);',
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*noise(p);p=m2*p;a*=.5;}return v;}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/uRes.xy;',
    ' float asp=uRes.x/uRes.y;',
    ' vec2 m=uMouse;',
    // sky gradient: warmer low, deep blue high; uGrade shifts toward a dramatic dusk
    ' vec3 top=mix(vec3(0.21,0.47,0.84),vec3(0.08,0.09,0.30),uGrade);',
    ' vec3 bot=mix(vec3(0.82,0.91,0.99),vec3(1.0,0.52,0.40),uGrade);',
    ' vec3 col=mix(bot,top,clamp(uv.y*1.08,0.,1.));',
    // sun position (upper right), nudged by the cursor; sinks toward the horizon at dusk
    ' vec2 sun=vec2(0.74+m.x*0.06,0.74-uGrade*0.30+m.y*0.05);',
    ' vec2 d=vec2((uv.x-sun.x)*asp,uv.y-sun.y);',
    ' float sd=length(d);',
    ' vec3 sunCol=mix(vec3(1.0,0.90,0.60),vec3(1.0,0.48,0.28),uGrade);',
    ' col+=sunCol*smoothstep(0.30,0.0,sd)*0.45;',          // soft golden halo
    ' col+=sunCol*smoothstep(0.12,0.015,sd)*0.8;',         // inner glow
    ' col+=vec3(1.0,0.97,0.88)*smoothstep(0.038,0.0,sd);', // tight disc',
    // cloud field: domain-warped fbm scrolling, parallaxed by the cursor
    ' vec2 q=vec2(uv.x*asp,uv.y)*1.7;',
    ' q+=vec2(uTime*0.028,uTime*0.008);',                   // faster drift
    ' q+=m*0.12;',
    ' float warp=fbm(q*0.55+uTime*0.022);',
    ' float f=fbm(q+warp*1.25);',
    ' f=f*1.42-0.10;',                                      // more contrast / billow
    ' float lower=smoothstep(1.02,0.12,uv.y);',             // cloudier, fuller sky
    ' float cl=smoothstep(0.42,0.70,f)*lower;',
    // light the clouds toward the sun: bright rims, cooler shadowed bellies
    ' float lit=smoothstep(0.62,0.0,sd);',
    ' vec3 cloudCol=mix(vec3(0.99,0.995,1.0),sunCol,lit*0.55);',
    ' float belly=smoothstep(0.74,0.52,f);',               // denser cores sit in shadow
    ' cloudCol=mix(cloudCol,vec3(0.78,0.82,0.92),belly*(1.0-lit)*0.55);',
    ' col=mix(col,cloudCol,cl*0.98);',
    // a faint second high layer for depth
    ' float f2=fbm(q*0.5+vec2(uTime*0.006,0.0)-m*0.05);',
    ' float cl2=smoothstep(0.58,0.9,f2)*smoothstep(1.0,0.4,uv.y)*0.35;',
    ' col=mix(col,vec3(1.0),cl2);',
    ' col=pow(col,vec3(0.95));',                            // gentle lift
    ' gl_FragColor=vec4(col,1.0);',
    '}'
  ].join('\n');

  function sh(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { return null; }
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
  var uGrade = gl.getUniformLocation(prog, 'uGrade');

  var mx = 0, my = 0, tmx = 0, tmy = 0, grade = 0;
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

  // Tie the sky grade to the existing "forecast" button if present (click = warmer dusk, cycling back).
  var fc = document.getElementById('forecastButton');
  var gradeTarget = 0;
  if (fc) fc.addEventListener('click', function () { gradeTarget = gradeTarget > 0.3 ? 0 : 0.6; });

  hero.classList.add('gl-active'); // hide the SVG sky now that the shader is up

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
    grade += (gradeTarget - grade) * 0.03;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, reduce ? 8.0 : (now - start) / 1000);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uGrade, grade);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!reduce) loop(); // reduced motion: draw one settled frame only
  }
  loop();
})();
