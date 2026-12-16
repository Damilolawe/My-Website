// WorksbyNET — Made Slowly interactions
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

  document.body.classList.add('sig-on');
  document.querySelectorAll('.hero h1 .w').forEach(function(w,i){ w.style.animationDelay=(i*0.1).toFixed(2)+'s'; });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els = [].slice.call(document.querySelectorAll('.reveal, [data-reveal]'));
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function(e){e.classList.add('seen');}); }
  else {
    var io=new IntersectionObserver(function(en){en.forEach(function(e){ if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target);} });},{threshold:0,rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(e){io.observe(e);});
  }

  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){ var h=a.getAttribute('href'); if(h==='#'||h.length<2) return; var t=document.querySelector(h); if(t){ e.preventDefault(); t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'}); } });
  });
})();
