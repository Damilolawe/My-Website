// Ice McGowan — The Ice Channel
(function () {
  // ---- live clock (channel feel) ----
  var clock = document.getElementById('clock');
  function tick(){
    if(!clock) return;
    var d=new Date();
    var h=d.getHours(), m=d.getMinutes();
    clock.textContent = (h<10?'0':'')+h+':'+(m<10?'0':'')+m;
  }
  tick(); setInterval(tick, 1000*20);

  // ---- program switcher ----
  var tabs = [].slice.call(document.querySelectorAll('.prog'));
  var bug = document.getElementById('bugLabel');
  var iframes = {
    film: document.getElementById('iframe-film'),
    pod:  document.getElementById('iframe-pod')
  };

  function loadVideo(key){
    var f = iframes[key];
    if (f && !f.getAttribute('src') && f.dataset.src) f.setAttribute('src', f.dataset.src);
  }
  function stopVideo(key){
    var f = iframes[key];
    if (f && f.getAttribute('src')) f.removeAttribute('src'); // stops audio
  }

  function select(prog){
    tabs.forEach(function(t){
      var on = t.dataset.prog === prog;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('.panel').forEach(function(p){ p.classList.remove('live'); });
    var panel = document.getElementById('panel-' + prog);
    if (panel) panel.classList.add('live');
    var btn = document.querySelector('.prog[data-prog="'+prog+'"]');
    if (bug && btn) bug.textContent = btn.dataset.label || '';
    // manage videos: load the one we need, stop the others
    Object.keys(iframes).forEach(function(k){ k === prog ? loadVideo(k) : stopVideo(k); });
  }

  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ select(t.dataset.prog); });
    t.addEventListener('keydown', function(e){
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){
        e.preventDefault();
        var dir = e.key === 'ArrowRight' ? 1 : -1;
        var next = tabs[(i + dir + tabs.length) % tabs.length];
        next.focus(); select(next.dataset.prog);
      }
    });
  });

  // default: load the film video (first panel is live in markup)
  loadVideo('film');

  // smooth anchors
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){
      var h=a.getAttribute('href'); if(h==='#'||h.length<2) return;
      var t=document.querySelector(h); if(t){ e.preventDefault(); t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'}); }
    });
  });
})();
