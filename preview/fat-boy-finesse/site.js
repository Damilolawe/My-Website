// Fat Boy Finesse — No Gatekeeping interactions
// Long-form uploads (auto-synced; newest first). Hero embed uses the first id.
const longFormVideoIds=["JZDmA0w6nvA","UBbtyJ0vch0","fLd6aGAc7ZI","awSPhJQPWxM","qV0OFwGX4aY","_UkgZykod2o","I97RDnOmewQ","OAoxEMV98LE","-6pNvBstsT8","PhddUEsSEL8","HDSEbV_UNdI","FatRLDgXjCc","DJb4xBSUryc","oQbOUW6HLoQ","Gqj1NNd6qqY"];
(function () {
  // Keep the hero embed in sync with the newest long-form upload if the list updates.
  try{
    if(longFormVideoIds&&longFormVideoIds[0]){
      var f=document.querySelector('.hero-media .vframe iframe');
      if(f){var want='https://www.youtube-nocookie.com/embed/'+longFormVideoIds[0];if(f.getAttribute('src').indexOf(longFormVideoIds[0])===-1)f.setAttribute('src',want);}
    }
  }catch(e){}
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
  var els = [].slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function(e){e.classList.add('seen');}); }
  else {
    var io=new IntersectionObserver(function(en){en.forEach(function(e){ if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target);} });},{threshold:0,rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(e){io.observe(e);});
  }

  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){ var h=a.getAttribute('href'); if(h==='#'||h.length<2) return; var t=document.querySelector(h); if(t){ e.preventDefault(); t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'}); } });
  });
})();
