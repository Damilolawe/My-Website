// Patrick Cloud — Cloud Village interactions
(function () {
  var nav = document.getElementById('nav');
  function onScroll(){ if(nav) nav.classList.toggle('scrolled', window.scrollY>30); }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  var burger = document.getElementById('burger');
  var links = document.getElementById('navLinks');
  if (burger && links){
    burger.addEventListener('click', function(){ var o=links.classList.toggle('open'); burger.setAttribute('aria-expanded',o?'true':'false'); });
    links.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ links.classList.remove('open'); burger.setAttribute('aria-expanded','false'); }); });
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // hero letter drop
  document.body.classList.add('sig-on');
  document.querySelectorAll('.hero-title .l').forEach(function(l,i){ l.style.animationDelay=(i*0.04).toFixed(2)+'s'; });

  // Reveal
  var els = [].slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function(e){e.classList.add('seen');}); }
  else {
    var io=new IntersectionObserver(function(en){en.forEach(function(e){ if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target);} });},{threshold:0,rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(e){io.observe(e);});
  }

  // Forecast chip
  var fc = document.getElementById('fcText');
  var fb = document.getElementById('forecastButton');
  if (fc && fb){
    var casts=['100% good energy','Partly funny with a chance of bars','Sunny with scattered hot takes','High pressure system of good vibes','Clear skies, full uploads','Light jokes, heavy laughs'];
    var i=0; fb.addEventListener('click', function(){ i=(i+1)%casts.length; fc.textContent=casts[i]; });
  }

  // Video facades (any element carrying data-embed)
  document.querySelectorAll('[data-embed]').forEach(function(el){
    function play(){
      var f=document.createElement('iframe');
      f.src=el.getAttribute('data-embed');
      f.title='Patrick Cloud video'; f.loading='eager';
      f.setAttribute('allow','accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      f.setAttribute('referrerpolicy','strict-origin-when-cross-origin'); f.setAttribute('allowfullscreen','');
      f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;z-index:5';
      el.appendChild(f); f.focus();
    }
    el.addEventListener('click', play);
    el.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); play(); } });
  });

  // Count-up
  if(!reduce && 'IntersectionObserver' in window){
    var cio=new IntersectionObserver(function(en){en.forEach(function(e){ if(!e.isIntersecting) return; var b=e.target; cio.unobserve(b);
      var tgt=parseFloat(b.getAttribute('data-count')); if(isNaN(tgt)) return; var dec=parseInt(b.getAttribute('data-dec')||'0',10); var suf=b.getAttribute('data-suffix')||''; var t0=performance.now(), dur=1100;
      function step(now){ var p=Math.min(1,(now-t0)/dur); var v=(tgt*(1-Math.pow(1-p,3))).toFixed(dec); b.textContent=v+suf; if(p<1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    });},{threshold:.4});
    document.querySelectorAll('b[data-count]').forEach(function(b){cio.observe(b);});
  }

  // Image fallback
  document.querySelectorAll('img[data-fallback]').forEach(function(img){
    function rec(){ var l=img.getAttribute('data-fallback'); if(!l) return; img.removeAttribute('data-fallback'); img.src=l; }
    img.addEventListener('error', rec, {once:true}); if(img.complete && img.naturalWidth===0) rec();
  });

  // Smooth anchors
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){ var h=a.getAttribute('href'); if(h==='#'||h.length<2) return; var t=document.querySelector(h); if(t){ e.preventDefault(); t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'}); } });
  });
})();
