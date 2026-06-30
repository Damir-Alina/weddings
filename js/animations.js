/* ==========================================================================
   ANIMATIONS.JS — Smooth scroll (Lenis) + GSAP ScrollTrigger setup
   Phase 3 scope: Lenis smooth scrolling, ScrollTrigger sync, the reusable
   scroll-reveal system, parallax utility, split-text reveal utility,
   and shared button hover micro-interactions.
   Phase 2 hero entrance/particles/zoom remain untouched below.
   ========================================================================== */

let lenis;

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
}

document.addEventListener('app:loaded', () => {
  initHeroParticles();
  playHeroEntrance();
  initSmoothScroll();
  initScrollReveal();
  initParallax();
  initButtonHovers();
  initTimelineDraw();
  initSwatchStagger();
  splitTextReveal('#thankyouMessage', { type: 'words', stagger: 0.06 });
  initResizeRefresh();
});

/**
 * Debounced ScrollTrigger.refresh() on resize/orientation change.
 * Prevents layout thrash from firing a refresh on every pixel of a drag-resize,
 * and keeps Lenis' internal measurements (and therefore all scroll-synced
 * animations) accurate after viewport or font-loading shifts.
 */
function initResizeRefresh() {
  if (!window.ScrollTrigger) return;

  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 200);
  });
}

/* ==========================================================================
   LENIS SMOOTH SCROLL
   ========================================================================== */

/**
 * Initializes Lenis for buttery smooth scrolling and wires it into
 * GSAP's ticker so ScrollTrigger stays perfectly in sync on every frame.
 */
function initSmoothScroll() {
  if (!window.Lenis || prefersReducedMotion) return;

  lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // smooth expo-out
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.2,
  });

  // Keep ScrollTrigger's internal scroll position in sync with Lenis
  lenis.on('scroll', ScrollTrigger.update);

  // Drive Lenis from GSAP's ticker instead of its own rAF loop,
  // so every animation frame is perfectly synchronized.
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  // GSAP's ticker is already frame-perfect; disable its internal lag smoothing
  // so long tasks don't cause Lenis/ScrollTrigger to jump.
  gsap.ticker.lagSmoothing(0);

  // Re-measure ScrollTrigger positions once images/layout settle.
  ScrollTrigger.refresh();
}

/* ==========================================================================
   SCROLL REVEAL SYSTEM
   Sections (Phase 4+) mark elements with:
     data-reveal-scroll              → fade up (default)
     data-reveal-scroll="fade"       → fade in only
     data-reveal-scroll="blur"       → blur reveal
     data-reveal-scroll="slide-left" → slide in from left
     data-reveal-scroll="slide-right"→ slide in from right
   Optional data-reveal-delay="0.15" for stagger offsets within a group.
   ========================================================================== */

function initScrollReveal() {
  if (!window.gsap || !window.ScrollTrigger) return;

  const items = gsap.utils.toArray('[data-reveal-scroll]');

  items.forEach((el) => {
    const type = el.dataset.revealScroll || 'fade-up';
    const delay = parseFloat(el.dataset.revealDelay) || 0;

    const fromVars = { opacity: 0 };
    const toVars = {
      opacity: 1,
      duration: 1.1,
      delay,
      ease: 'power3.out',
    };

    switch (type) {
      case 'fade':
        break;
      case 'blur':
        fromVars.filter = 'blur(14px)';
        fromVars.scale = 1.03;
        toVars.filter = 'blur(0px)';
        toVars.scale = 1;
        break;
      case 'slide-left':
        fromVars.x = -60;
        toVars.x = 0;
        break;
      case 'slide-right':
        fromVars.x = 60;
        toVars.x = 0;
        break;
      case 'fade-up':
      default:
        fromVars.y = 48;
        toVars.y = 0;
        break;
    }

    gsap.set(el, fromVars);

    gsap.to(el, {
      ...toVars,
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    });
  });

  // Section titles + dividers get a slightly quicker, lighter reveal
  gsap.utils.toArray('.section-title, .divider').forEach((el) => {
    if (el.hasAttribute('data-reveal-scroll')) return; // avoid double-binding
    gsap.fromTo(
      el,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      }
    );
  });
}

/**
 * Reusable letter/word split-reveal for headings, used by future sections
 * (e.g. Love Story intro line, Thank You message).
 * Usage: splitTextReveal('.story__intro', { type: 'words' })
 */
function splitTextReveal(selector, { type = 'chars', stagger = 0.02 } = {}) {
  if (!window.SplitType || !window.gsap) return;

  document.querySelectorAll(selector).forEach((el) => {
    const split = new SplitType(el, { types: type });
    const targets = type === 'words' ? split.words : split.chars;

    gsap.set(targets, { opacity: 0, y: 16 });

    gsap.to(targets, {
      opacity: 1,
      y: 0,
      duration: 0.7,
      stagger,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    });
  });
}

/* ==========================================================================
   PARALLAX UTILITY
   Any element with data-parallax="0.3" drifts vertically as the page
   scrolls past it. Positive values move slower than scroll (background
   feel), values are intentionally subtle for a premium, non-gimmicky look.
   ========================================================================== */

function initParallax() {
  if (!window.gsap || !window.ScrollTrigger || prefersReducedMotion) return;

  gsap.utils.toArray('[data-parallax]').forEach((el) => {
    const strength = parseFloat(el.dataset.parallax) || 0.2;
    const distance = 80 * strength;

    gsap.fromTo(
      el,
      { y: -distance },
      {
        y: distance,
        ease: 'none',
        scrollTrigger: {
          trigger: el.closest('section') || el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      }
    );
  });
}

/* ==========================================================================
   TIMELINE — animated progress line
   The gold line "draws" itself down the timeline as the user scrolls
   through the section, using stroke-dashoffset scrubbed to scroll position.
   ========================================================================== */

function initTimelineDraw() {
  if (!window.gsap || !window.ScrollTrigger) return;

  const wrap = document.querySelector('.timeline__wrap');
  const progressLine = document.querySelector('.timeline__line-progress');
  if (!wrap || !progressLine) return;

  gsap.fromTo(
    progressLine,
    { strokeDashoffset: 100 },
    {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: wrap,
        start: 'top 75%',
        end: 'bottom 70%',
        scrub: 0.6,
      },
    }
  );
}

/* ==========================================================================
   DRESS CODE — swatch stagger pop-in
   Overrides the generic group fade-up with a per-circle staggered
   scale+fade, so each color "pops" into place individually.
   ========================================================================== */

function initSwatchStagger() {
  if (!window.gsap || !window.ScrollTrigger) return;

  const list = document.querySelector('.dresscode__swatches');
  const swatches = document.querySelectorAll('.dresscode__swatch');
  if (!list || !swatches.length) return;

  gsap.set(list, { clearProps: 'all' }); // skip the generic fade-up bound to data-reveal-scroll
  gsap.set(swatches, { opacity: 0, scale: 0.4, y: 16 });

  gsap.to(swatches, {
    opacity: 1,
    scale: 1,
    y: 0,
    duration: 0.6,
    stagger: 0.08,
    ease: 'back.out(1.8)',
    scrollTrigger: {
      trigger: list,
      start: 'top 85%',
      toggleActions: 'play none none none',
    },
  });
}

/* ==========================================================================
   SHARED BUTTON MICRO-INTERACTIONS
   Subtle scale + glow on hover for every .btn / .hero__open-btn,
   smoothed with GSAP rather than abrupt CSS transitions.
   ========================================================================== */

function initButtonHovers() {
  if (!window.gsap) return;

  const buttons = document.querySelectorAll('.btn, .hero__open-btn');

  buttons.forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      gsap.to(btn, { scale: 1.04, duration: 0.4, ease: 'power3.out' });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { scale: 1, duration: 0.4, ease: 'power3.out' });
    });
    btn.addEventListener('mousedown', () => {
      gsap.to(btn, { scale: 0.97, duration: 0.15, ease: 'power2.out' });
    });
    btn.addEventListener('mouseup', () => {
      gsap.to(btn, { scale: 1.04, duration: 0.2, ease: 'power2.out' });
    });
  });
}

/* ==========================================================================
   PHASE 2 — HERO ANIMATIONS (unchanged)
   ========================================================================== */

/**
 * Generates floating gold particles inside the hero photo.
 * Randomized size, position, drift duration and delay for an organic feel.
 */
function initHeroParticles(count = 18) {
  const container = document.getElementById('heroParticles');
  if (!container || prefersReducedMotion) return; // skip decorative motion for sensitive users

  for (let i = 0; i < count; i++) {
    const particle = document.createElement('span');
    particle.className = 'hero__particle';

    const size = 3 + Math.random() * 4; // 3px–7px
    const left = Math.random() * 100; // %
    const duration = 9 + Math.random() * 10; // 9s–19s
    const delay = Math.random() * 12; // 0s–12s

    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${left}%`;
    particle.style.animationDuration = `${duration}s`;
    particle.style.animationDelay = `${delay}s`;

    container.appendChild(particle);
  }
}

/**
 * Hero entrance: staggered fade-up of eyebrow / names / date / button / scroll hint,
 * plus a slow continuous zoom on the background photo.
 * Uses SplitType for a refined per-letter reveal on the couple's names.
 */
function playHeroEntrance() {
  if (!window.gsap) return;

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  // Slow continuous zoom on the hero photo (runs independently, never stops)
  const heroImg = document.getElementById('heroImg');
  if (heroImg && !prefersReducedMotion) {
    gsap.to(heroImg, {
      scale: 1.12,
      duration: 18,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
  }

  // Split names into characters for a refined letter-by-letter reveal
  let nameChars = [];
  if (window.SplitType) {
    const splitInstances = document.querySelectorAll('[data-split-name]');
    splitInstances.forEach((el) => {
      const split = new SplitType(el, { types: 'chars' });
      nameChars.push(...split.chars);
    });
    gsap.set(nameChars, { opacity: 0, y: 24 });
  }

  gsap.set('[data-reveal]', { opacity: 0, y: 24 });
  gsap.set('.hero__amp', { opacity: 0, y: 24 });

  tl.to('.hero__eyebrow', { opacity: 1, y: 0, duration: 1 }, 0.2)
    .to(nameChars.length ? nameChars : '.hero__names', {
      opacity: 1,
      y: 0,
      duration: 0.9,
      stagger: nameChars.length ? 0.035 : 0,
    }, 0.5)
    .to('.hero__amp', { opacity: 0.85, y: 0, duration: 0.8 }, 0.9)
    .to('.hero__date', { opacity: 1, y: 0, duration: 0.9 }, 1.3)
    .to('.hero__open-btn', { opacity: 1, y: 0, duration: 0.9 }, 1.6)
    .to('.hero__scroll-hint', { opacity: 1, y: 0, duration: 0.9 }, 1.9)
    .add(() => ScrollTrigger.refresh()); // ensure reveal triggers measure correctly after hero settles
}
