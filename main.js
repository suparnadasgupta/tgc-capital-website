/* ═══════════════════════════════════════════════════════
   TGC Capital Partners — Main JavaScript
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── NAV SCROLL EFFECT ──────────────────────────── */
  const nav = document.getElementById('nav');
  let lastScroll = 0;

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    lastScroll = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ─── SMOOTH SCROLL ─────────────────────────────── */
  function smoothScrollTo(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;
    const navHeight = nav.offsetHeight;
    const top = el.getBoundingClientRect().top + window.scrollY - navHeight - 20;
    window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }

  // Handle all anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const targetId = href.substring(1);
      smoothScrollTo(targetId);
      // Close mobile nav if open
      closeMobileNav();
    });
  });

  // Handle data-scroll-to buttons
  document.querySelectorAll('[data-scroll-to]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      smoothScrollTo(btn.dataset.scrollTo);
      closeMobileNav();
    });
  });

  /* ─── SCROLL SPY (Active Nav Link) ──────────────── */
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = [];

  navLinks.forEach(function (link) {
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      const section = document.getElementById(href.substring(1));
      if (section) sections.push({ el: section, link: link });
    }
  });

  const spyObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function (l) { l.classList.remove('active'); });
        var match = sections.find(function (s) { return s.el === entry.target; });
        if (match) match.link.classList.add('active');
      }
    });
  }, {
    rootMargin: '-20% 0px -75% 0px',
    threshold: 0
  });

  sections.forEach(function (s) { spyObserver.observe(s.el); });

  /* ─── MOBILE NAV ────────────────────────────────── */
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileOverlay = document.getElementById('mobile-overlay');

  function openMobileNav() {
    document.body.classList.add('nav-open');
    navToggle.setAttribute('aria-expanded', 'true');
    mobileNav.setAttribute('aria-hidden', 'false');
    // Focus first link
    var firstLink = mobileNav.querySelector('a');
    if (firstLink) setTimeout(function () { firstLink.focus(); }, 350);
  }

  function closeMobileNav() {
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    mobileNav.setAttribute('aria-hidden', 'true');
  }

  navToggle.addEventListener('click', function () {
    var isOpen = document.body.classList.contains('nav-open');
    if (isOpen) closeMobileNav();
    else openMobileNav();
  });

  // Close on overlay click
  mobileOverlay.addEventListener('click', closeMobileNav);

  // Close on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
      closeMobileNav();
      navToggle.focus();
    }
  });

  // Close mobile nav on link clicks
  mobileNav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      closeMobileNav();
    });
  });

  // Focus trap in mobile nav
  mobileNav.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var focusables = mobileNav.querySelectorAll('a, button');
    var first = focusables[0];
    var last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* ─── SCROLL REVEAL ─────────────────────────────── */
  var revealElements = document.querySelectorAll('[data-reveal]');

  if (prefersReducedMotion) {
    revealElements.forEach(function (el) { el.classList.add('revealed'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ─── ANIMATED COUNTERS ─────────────────────────── */
  var counterElements = document.querySelectorAll('[data-counter]');
  var countersAnimated = false;

  function animateCounter(el) {
    var target = parseFloat(el.dataset.target);
    var suffix = el.dataset.suffix || '';
    var duration = target > 100 ? 2200 : 1800;
    var decimals = target % 1 !== 0 ? 1 : 0;

    if (prefersReducedMotion) {
      el.textContent = Math.round(target) + suffix;
      return;
    }

    el.classList.add('counting');
    var start = performance.now();

    function update(now) {
      var elapsed = now - start;
      var progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = target * eased;

      if (decimals > 0) {
        el.textContent = current.toFixed(decimals) + suffix;
      } else {
        el.textContent = Math.round(current) + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = (decimals > 0 ? target.toFixed(decimals) : Math.round(target)) + suffix;
        el.classList.remove('counting');
        el.classList.add('counted');
      }
    }

    requestAnimationFrame(update);
  }

  // Observe hero KPIs
  var heroKpiGrid = document.querySelector('.hero-kpi-grid');
  if (heroKpiGrid) {
    var heroCounterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !entry.target.dataset.animated) {
          entry.target.dataset.animated = 'true';
          entry.target.querySelectorAll('[data-counter]').forEach(function (c, i) {
            setTimeout(function () { animateCounter(c); }, i * 150);
          });
          heroCounterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    heroCounterObserver.observe(heroKpiGrid);
  }

  // Observe metrics strip
  var metricsGrid = document.querySelector('.metrics-grid');
  if (metricsGrid) {
    var metricsObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !countersAnimated) {
          countersAnimated = true;
          metricsGrid.querySelectorAll('[data-counter]').forEach(function (c, i) {
            setTimeout(function () { animateCounter(c); }, i * 200);
          });
          metricsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    metricsObserver.observe(metricsGrid);
  }

  /* ─── VIDEO MODAL ────────────────────────────────── */
  var videoModal = document.getElementById('video-modal');
  var modalPlayer = document.getElementById('video-modal-player');
  var modalClose = document.getElementById('video-modal-close');
  var modalBackdrop = document.getElementById('video-modal-backdrop');
  var watchCta = document.getElementById('hero-watch-cta');

  function openVideoModal() {
    if (!videoModal || !modalPlayer) return;
    videoModal.classList.add('open');
    videoModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modalPlayer.currentTime = 0;
    modalPlayer.play();
    // Focus the close button for accessibility
    setTimeout(function () { modalClose.focus(); }, 350);
  }

  function closeVideoModal() {
    if (!videoModal || !modalPlayer) return;
    videoModal.classList.remove('open');
    videoModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    modalPlayer.pause();
    modalPlayer.currentTime = 0;
    // Return focus to the CTA
    if (watchCta) watchCta.focus();
  }

  if (watchCta) {
    watchCta.addEventListener('click', openVideoModal);
  }

  var discoverCta = document.getElementById('discover-cta');
  if (discoverCta) {
    discoverCta.addEventListener('click', openVideoModal);
  }

  if (modalClose) {
    modalClose.addEventListener('click', closeVideoModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', closeVideoModal);
  }

  // Close on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && videoModal && videoModal.classList.contains('open')) {
      closeVideoModal();
    }
  });

  // When modal video ends, keep it on last frame (user can replay via controls)
  if (modalPlayer) {
    modalPlayer.addEventListener('ended', function () {
      // Stay on the last frame — user can close or replay
    });
  }

  /* ─── TGC ADVANTAGE ACCORDION ────────────────────── */
  document.querySelectorAll('.tgc-adv-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.parentElement;
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.tgc-adv-item').forEach(function (i) {
        i.classList.remove('open');
        i.querySelector('.tgc-adv-q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ─── QUOTE VIDEO PLAY/PAUSE ─────────────────────── */
  var quoteVideo = document.getElementById('quote-video');
  var quoteBtn = document.getElementById('quote-video-btn');

  if (quoteVideo && quoteBtn) {
    quoteBtn.addEventListener('click', function () {
      if (quoteVideo.paused) {
        quoteVideo.play();
        quoteBtn.classList.add('is-playing');
      } else {
        quoteVideo.pause();
        quoteBtn.classList.remove('is-playing');
      }
    });
    quoteVideo.addEventListener('ended', function () {
      quoteBtn.classList.remove('is-playing');
    });
  }

  /* ─── FAQ ACCORDION ─────────────────────────────── */
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.parentElement;
      var isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.faq-item').forEach(function (i) {
        i.classList.remove('open');
        i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });

      // Toggle current
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ─── CONTACT FORM (Formspree) ──────────────────── */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = document.getElementById('submit-btn');
      var status = document.getElementById('form-status');
      var data = new FormData(form);

      btn.textContent = 'Sending…';
      btn.disabled = true;
      btn.style.background = '#8B2238';
      status.textContent = '';
      status.className = 'form-status';

      fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      })
        .then(function (response) {
          if (response.ok) {
            status.textContent = 'Thank you! We\'ll be in touch shortly.';
            status.className = 'form-status success';
            btn.textContent = 'Enquiry Received';
            btn.style.background = '#2A6A3A';
            form.reset();
          } else {
            throw new Error('Submission failed');
          }
        })
        .catch(function () {
          status.textContent = 'Something went wrong. Please try again or email us directly.';
          status.className = 'form-status error';
          btn.textContent = 'Submit Enquiry →';
          btn.style.background = '';
          btn.disabled = false;
        });
    });
  }

  /* ─── PARALLAX (Hero) ───────────────────────────── */
  if (!prefersReducedMotion) {
    var heroGridOverlay = document.querySelector('.hero-grid-overlay');
    var heroRightBg = document.querySelector('.hero-right-bg');

    if (heroGridOverlay || heroRightBg) {
      window.addEventListener('scroll', function () {
        var y = window.scrollY;
        if (y > window.innerHeight) return; // Skip when hero is offscreen
        if (heroGridOverlay) {
          heroGridOverlay.style.transform = 'translateY(' + (y * 0.15) + 'px)';
        }
        if (heroRightBg) {
          heroRightBg.style.transform = 'scale(1.05) translateY(' + (y * 0.08) + 'px)';
        }
      }, { passive: true });
    }
  }

})();
