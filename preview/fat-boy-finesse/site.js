/* ═══════════════════════════════════════════
   Fat Boy Finesse — Chaptered Editorial JS
   GSAP ScrollTrigger + Scent Trail + Reveals
   ═══════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Video IDs (latest first) ── */
  const longFormVideoIds = [
    'JZDmA0w6nvA','UBbtyJ0vch0','fLd6aGAc7ZI','awSPhJQPWxM',
    'qV0OFwGX4aY','_UkgZykod2o','I97RDnOmewQ','OAoxEMV98LE',
    '-6pNvBstsT8','PhddUEsSEL8','HDSEbV_UNdI','FatRLDgXjCc',
    'DJb4xBSUryc','oQbOUW6HLoQ','Gqj1NNd6qqY'
  ];

  /* ── Reduced motion ── */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Sync latest video ── */
  function syncVideo() {
    const iframe = document.querySelector('.video-frame iframe');
    if (!iframe || !longFormVideoIds.length) return;
    iframe.src = 'https://www.youtube.com/embed/' + longFormVideoIds[0]
      + '?rel=0&modestbranding=1&color=white';
  }

  /* ── Nav scroll class ── */
  function initNav() {
    const nav = document.querySelector('.nav-bar');
    if (!nav) return;

    let ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(function () {
          nav.classList.toggle('scrolled', window.scrollY > 60);
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ── Menu overlay toggle ── */
  function initMenu() {
    const toggle = document.querySelector('.nav-toggle');
    const overlay = document.querySelector('.menu-overlay');
    if (!toggle || !overlay) return;

    toggle.addEventListener('click', function () {
      const isOpen = overlay.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    overlay.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        overlay.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── Smooth scroll for anchor links ── */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        const id = this.getAttribute('href');
        if (id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    });
  }

  /* ── GSAP ScrollTrigger animations ── */
  function initAnimations() {
    if (prefersReduced) return;
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    /* Hero entrance */
    var heroTl = gsap.timeline({ delay: 0.3 });

    heroTl
      .to('.hero-eyebrow', {
        opacity: 1,
        duration: 0.8,
        ease: 'power2.out'
      })
      .to('.name-line[data-line="1"]', {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out'
      }, '-=0.3')
      .to('.name-line[data-line="2"]', {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out'
      }, '-=0.5')
      .to('.hero-sub', {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power2.out'
      }, '-=0.4')
      .to('.hero-scroll-hint', {
        opacity: 0.6,
        duration: 1,
        ease: 'power2.out'
      }, '-=0.2');

    /* Fade out scroll hint on scroll */
    ScrollTrigger.create({
      trigger: '.hero',
      start: 'top top',
      end: '30% top',
      onUpdate: function (self) {
        gsap.set('.hero-scroll-hint', { opacity: 0.6 * (1 - self.progress) });
      }
    });

    /* Chapter reveal animations */
    gsap.utils.toArray('.reveal-text').forEach(function (el) {
      gsap.to(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out'
      });
    });

    gsap.utils.toArray('.reveal-up').forEach(function (el) {
      gsap.to(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power2.out',
        delay: 0.1
      });
    });

    /* Chapter number parallax drift */
    gsap.utils.toArray('.ch-num').forEach(function (num) {
      gsap.to(num, {
        scrollTrigger: {
          trigger: num.closest('.ch'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1
        },
        y: -30,
        ease: 'none'
      });
    });

    /* Connect heading scale entrance */
    var connectHeading = document.querySelector('.connect-heading');
    if (connectHeading) {
      gsap.fromTo(connectHeading, {
        scale: 0.85,
        opacity: 0
      }, {
        scrollTrigger: {
          trigger: connectHeading,
          start: 'top 80%',
          toggleActions: 'play none none none'
        },
        scale: 1,
        opacity: 1,
        duration: 1,
        ease: 'power3.out'
      });
    }

    /* Merch items stagger */
    var merchItems = gsap.utils.toArray('.merch-item');
    if (merchItems.length) {
      gsap.to(merchItems, {
        scrollTrigger: {
          trigger: '.merch-stack',
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: 'power2.out'
      });
    }
  }

  /* ── Scent Trail progress ── */
  function initScentTrail() {
    if (prefersReduced) return;

    var trail = document.querySelector('.scent-trail');
    if (!trail) return;

    var labelTop = trail.querySelector('.trail-top');
    var labelHeart = trail.querySelector('.trail-heart');
    var labelBase = trail.querySelector('.trail-base');
    var dots = trail.querySelectorAll('.trail-dot');

    /* Section boundaries map to fragrance notes:
       Top notes    = hero + the-person       (opening, first impression)
       Heart notes  = the-channel + the-conversation (the core, the peak)
       Base notes   = the-family + the-trail  (the lasting impression) */

    var sections = [
      { el: document.getElementById('hero'),              note: 'top' },
      { el: document.getElementById('the-person'),        note: 'top' },
      { el: document.getElementById('the-channel'),       note: 'heart' },
      { el: document.getElementById('the-conversation'),  note: 'heart' },
      { el: document.getElementById('the-family'),        note: 'base' },
      { el: document.getElementById('the-trail'),         note: 'base' }
    ].filter(function (s) { return s.el; });

    var ticking = false;

    function update() {
      var scrollY = window.scrollY;
      var viewH = window.innerHeight;
      var mid = scrollY + viewH * 0.4;

      /* Find which section the viewport midpoint falls in */
      var current = 'top';
      for (var i = sections.length - 1; i >= 0; i--) {
        if (mid >= sections[i].el.offsetTop) {
          current = sections[i].note;
          break;
        }
      }

      /* Activate matching label */
      labelTop.classList.toggle('active', current === 'top');
      labelHeart.classList.toggle('active', current === 'heart');
      labelBase.classList.toggle('active', current === 'base');

      /* Move dot on first trail line based on overall progress */
      var docH = document.documentElement.scrollHeight - viewH;
      var progress = docH > 0 ? Math.min(scrollY / docH, 1) : 0;

      /* Map progress to which third of the trail */
      if (dots.length >= 2) {
        if (progress < 0.33) {
          dots[0].style.top = (progress / 0.33 * 100) + '%';
          dots[1].style.top = '0%';
        } else if (progress < 0.66) {
          dots[0].style.top = '100%';
          dots[1].style.top = ((progress - 0.33) / 0.33 * 100) + '%';
        } else {
          dots[0].style.top = '100%';
          dots[1].style.top = '100%';
        }
      }

      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    update();
  }

  /* ── Init ── */
  function init() {
    syncVideo();
    initNav();
    initMenu();
    initSmoothScroll();
    initAnimations();
    initScentTrail();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
