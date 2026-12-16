// Khleo Thomas — Player Select interactions
(function () {
  var site = document.getElementById('sitenav');
  function onScroll(){ if(site) site.classList.toggle('scrolled', window.scrollY>30); }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  if (burger && nav){
    burger.addEventListener('click', function(){ var o=nav.classList.toggle('open'); burger.setAttribute('aria-expanded',o?'true':'false'); });
    nav.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ nav.classList.remove('open'); burger.setAttribute('aria-expanded','false'); }); });
  }

  document.body.classList.add('sig-on');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var els = [].slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function(e){e.classList.add('seen');}); }
  else {
    var io=new IntersectionObserver(function(en){en.forEach(function(e){ if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target);} });},{threshold:0,rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(e){io.observe(e);});
  }

  document.querySelectorAll('img[data-fallback]').forEach(function(img){
    function rec(){ var l=img.getAttribute('data-fallback'); if(!l) return; img.removeAttribute('data-fallback'); img.src=l; }
    img.addEventListener('error', rec, {once:true}); if(img.complete && img.naturalWidth===0) rec();
  });

  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){ var h=a.getAttribute('href'); if(h==='#'||h.length<2) return; var t=document.querySelector(h); if(t){ e.preventDefault(); t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'}); if(!t.hasAttribute('tabindex')) t.setAttribute('tabindex','-1'); t.focus({preventScroll:true}); } });
  });
})();
