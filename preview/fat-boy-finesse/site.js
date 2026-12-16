/* ═══════════════════════════════════════════
   Fat Boy Finesse — Chaptered Editorial JS
   Enhanced: smoke reveal, char splits, parallax
   atmosphere breaks, staggered choreography
   ═══════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Video IDs (latest first) ── */
  var longFormVideoIds = [
    'JZDmA0w6nvA','UBbtyJ0vch0','fLd6aGAc7ZI','awSPhJQPWxM',
    'qV0OFwGX4aY','_UkgZykod2o','I97RDnOmewQ','OAoxEMV98LE',
    '-6pNvBstsT8','PhddUEsSEL8','HDSEbV_UNdI','FatRLDgXjCc',
    'DJb4xBSUryc','oQbOUW6HLoQ','Gqj1NNd6qqY'
  ];

  /* ── Reduced motion ── */
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Sync latest video ── */
  function syncVideo() {
    var iframe = document.querySelector('.video-frame iframe');
    if (!iframe || !longFormVideoIds.length) return;
    iframe.src = 'https://www.youtube.com/embed/' + longFormVideoIds[0]
      + '?rel=0&modestbranding=1&color=white';
  }

  /* ── Nav scroll class ── */
  function initNav() {
    var nav = document.querySelector('.nav-bar');
    if (!nav) return;

    var ticking = false;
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
    var toggle = document.querySelector('.nav-toggle');
    var overlay = document.querySelector('.menu-overlay');
    if (!toggle || !overlay) return;

    toggle.addEventListener('click', function () {
      var isOpen = overlay.classList.toggle('open');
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
        var id = this.getAttribute('href');
        if (id === '#') return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    });
  }

  /* ── Character-split utility ── */
  function splitChars(el) {
    var text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-label', text);
    for (var i = 0; i < text.length; i++) {
      var span = document.createElement('span');
      span.className = 'char';
      span.setAttribute('aria-hidden', 'true');
      if (text[i] === ' ') {
        span.innerHTML = '&nbsp;';
      } else {
        span.textContent = text[i];
      }
      el.appendChild(span);
    }
  }

  /* ── GSAP ScrollTrigger animations ── */
  function initAnimations() {
    if (prefersReduced) return;
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    /* ---- Hero smoke layer ---- */
    var smokeImg = document.querySelector('.hero-smoke-img');
    if (smokeImg) {
      gsap.to('.hero-smoke', {
        opacity: 0.4,
        duration: 2.5,
        ease: 'power2.inOut',
        delay: 0.1
      });
    }

    /* ---- Hero entrance choreography ---- */
    var heroTl = gsap.timeline({ delay: 0.5 });

    heroTl
      .to('.hero-eyebrow', {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out'
      })
      .to('.name-line[data-line="1"]', {
        clipPath: 'inset(0 0 0% 0)',
        opacity: 1,
        duration: 1,
        ease: 'power3.out'
      }, '-=0.3')
      .to('.name-line[data-line="2"]', {
        clipPath: 'inset(0 0 0% 0)',
        opacity: 1,
        duration: 1,
        ease: 'power3.out'
      }, '-=0.6')
      .to('.hero-sub', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out'
      }, '-=0.4')
      .to('.hero-scroll-hint', {
        opacity: 0.6,
        duration: 1.2,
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

    /* ---- Character-split text reveals ---- */
    var splitEls = document.querySelectorAll('.reveal-split');
    splitEls.forEach(function (el) {
      splitChars(el);
      var chars = el.querySelectorAll('.char');
      gsap.to(chars, {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.03,
        ease: 'power3.out'
      });
    });

    /* ---- Reveal-up elements ---- */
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
        ease: 'power2.out'
      });
    });

    /* ---- Chapter number parallax drift ---- */
    gsap.utils.toArray('.ch-num').forEach(function (num) {
      gsap.to(num, {
        scrollTrigger: {
          trigger: num.closest('.ch') || num.parentElement,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1
        },
        y: -40,
        ease: 'none'
      });
    });

    /* ---- Atmosphere break parallax + fade-in ---- */
    gsap.utils.toArray('.atmo-break').forEach(function (brk) {
      var imgWrap = brk.querySelector('.atmo-img-wrap');
      var img = brk.querySelector('.atmo-img');

      /* Parallax on the image wrapper */
      if (imgWrap) {
        gsap.fromTo(imgWrap, {
          yPercent: -8
        }, {
          scrollTrigger: {
            trigger: brk,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1
          },
          yPercent: 8,
          ease: 'none'
        });
      }

      /* Fade in and scale the image */
      if (img) {
        ScrollTrigger.create({
          trigger: brk,
          start: 'top 80%',
          onEnter: function () { img.classList.add('visible'); },
          once: true
        });
      }
    });

    /* ---- Connect heading scale entrance ---- */
    var connectHeading = document.querySelector('.connect-heading');
    if (connectHeading) {
      /* Split chars in connect heading too */
      var connectChars = connectHeading.querySelectorAll('.char');
      if (connectChars.length) {
        gsap.to(connectChars, {
          scrollTrigger: {
            trigger: connectHeading,
            start: 'top 82%',
            toggleActions: 'play none none none'
          },
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
          stagger: 0.025,
          ease: 'power3.out'
        });
      } else {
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
    }

    /* ---- Merch items stagger ---- */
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
        stagger: 0.15,
        ease: 'power2.out'
      });
    }

    /* ---- Connect links stagger ---- */
    var connectLinks = gsap.utils.toArray('.connect-links a');
    if (connectLinks.length) {
      gsap.to(connectLinks, {
        scrollTrigger: {
          trigger: '.connect-links',
          start: 'top 88%',
          toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out'
      });
    }

    /* ---- Hero parallax on scroll ---- */
    ScrollTrigger.create({
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: function (self) {
        var p = self.progress;
        gsap.set('.hero-content', { y: p * 80, opacity: 1 - p * 0.6 });
        if (smokeImg) {
          gsap.set('.hero-smoke', { y: p * 40 });
        }
      }
    });

    /* ---- Tags stagger ---- */
    var tags = gsap.utils.toArray('.ch-tags .tag');
    if (tags.length) {
      gsap.fromTo(tags, {
        opacity: 0,
        scale: 0.85
      }, {
        scrollTrigger: {
          trigger: '.ch-tags',
          start: 'top 88%',
          toggleActions: 'play none none none'
        },
        opacity: 1,
        scale: 1,
        duration: 0.5,
        stagger: 0.1,
        ease: 'back.out(1.4)'
      });
    }

    /* ---- Podcast card entrance ---- */
    var podcastCard = document.querySelector('.podcast-card');
    if (podcastCard) {
      gsap.fromTo(podcastCard, {
        opacity: 0,
        y: 40,
        scale: 0.97
      }, {
        scrollTrigger: {
          trigger: podcastCard,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.9,
        ease: 'power3.out'
      });
    }

    /* ---- Video stage entrance ---- */
    var videoStage = document.querySelector('.video-stage');
    if (videoStage) {
      gsap.fromTo(videoStage, {
        opacity: 0,
        y: 30
      }, {
        scrollTrigger: {
          trigger: videoStage,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        duration: 0.8,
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

      var current = 'top';
      for (var i = sections.length - 1; i >= 0; i--) {
        if (mid >= sections[i].el.offsetTop) {
          current = sections[i].note;
          break;
        }
      }

      labelTop.classList.toggle('active', current === 'top');
      labelHeart.classList.toggle('active', current === 'heart');
      labelBase.classList.toggle('active', current === 'base');

      var docH = document.documentElement.scrollHeight - viewH;
      var progress = docH > 0 ? Math.min(scrollY / docH, 1) : 0;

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
