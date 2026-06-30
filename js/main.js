/* ==========================================================================
   MAIN.JS — App entry point: preloader, header & nav menu interactions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initNavMenu();
  initOpenInvitation();
  initStoryReadMore();
  initVideoModal();
  initAnchorScroll();
  initRsvpForm();
});

/**
 * Preloader: simple progress bar fill, then fade out.
 * Real asset-based progress can be wired in later phases once
 * hero images are finalized.
 */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const fill = preloader?.querySelector('.preloader__bar-fill');

  if (!preloader) return;

  window.addEventListener('load', () => {
    if (fill) fill.style.transition = 'width 0.8s ease';
    if (fill) fill.style.width = '100%';

    setTimeout(() => {
      preloader.style.transition = 'opacity 0.6s ease';
      preloader.style.opacity = '0';
      setTimeout(() => {
        preloader.style.display = 'none';
        document.body.classList.add('is-loaded');
        // Custom event other modules (animations.js) can hook into
        document.dispatchEvent(new CustomEvent('app:loaded'));
      }, 600);
    }, 400);
  });
}

/**
 * Off-canvas navigation menu toggle.
 */
function initNavMenu() {
  const menuToggle = document.getElementById('menuToggle');
  const navOverlay = document.getElementById('navOverlay');

  if (!menuToggle || !navOverlay) return;

  menuToggle.addEventListener('click', () => {
    const isOpen = navOverlay.classList.toggle('is-open');
    navOverlay.setAttribute('aria-hidden', String(!isOpen));
  });

  navOverlay.querySelectorAll('.nav-overlay__link').forEach((link) => {
    link.addEventListener('click', () => {
      navOverlay.classList.remove('is-open');
      navOverlay.setAttribute('aria-hidden', 'true');
    });
  });
}

/**
 * "Открыть приглашение" — the first real user gesture.
 * Starts background music (autoplay-safe) and gives a subtle
 * confirmation by fading the button into a quieter state.
 */
function initOpenInvitation() {
  const openBtn = document.getElementById('openInvitationBtn');
  if (!openBtn) return;

  openBtn.addEventListener('click', () => {
    if (typeof playMusic === 'function') {
      playMusic();
    }
    openBtn.classList.remove('glow-pulse');
    openBtn.textContent = 'Приглашение открыто';
    openBtn.disabled = true;
    setTimeout(() => {
      openBtn.classList.add('is-hidden');
    }, 900);
  }, { once: true });
}

/**
 * Love Story "Читать далее" — smoothly expands the extra paragraph
 * using GSAP height auto-tweening, then swaps the button label.
 */
function initStoryReadMore() {
  const readBtn = document.getElementById('storyReadBtn');
  const extra = document.getElementById('storyTextExtra');
  const wrap = document.getElementById('storyText')?.closest('.story__text-wrap');

  if (!readBtn || !extra || !wrap) return;

  let isExpanded = false;

  readBtn.addEventListener('click', () => {
    isExpanded = !isExpanded;

    if (window.gsap) {
      if (isExpanded) {
        wrap.classList.add('is-expanded');
        gsap.set(extra, { height: 'auto' });
        gsap.from(extra, { height: 0, duration: 0.7, ease: 'power3.inOut' });
      } else {
        gsap.to(extra, {
          height: 0,
          duration: 0.6,
          ease: 'power3.inOut',
          onComplete: () => wrap.classList.remove('is-expanded'),
        });
      }
    } else {
      // Fallback without GSAP
      wrap.classList.toggle('is-expanded');
      extra.style.height = isExpanded ? 'auto' : '0';
    }

    readBtn.textContent = isExpanded ? 'Свернуть' : 'Читать далее';
  });
}

/**
 * Love Story play button → opens a lightweight video modal.
 * Video pauses automatically when the modal closes.
 */
function initVideoModal() {
  const playBtn = document.getElementById('storyPlayBtn');
  const modal = document.getElementById('videoModal');
  const backdrop = document.getElementById('videoModalBackdrop');
  const closeBtn = document.getElementById('videoModalClose');
  const player = document.getElementById('videoModalPlayer');

  if (!playBtn || !modal || !player) return;

  function openModal() {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    player.play().catch(() => {
      // No video source provided yet — fail silently, modal still shows the poster.
    });
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    player.pause();
  }

  playBtn.addEventListener('click', openModal);
  backdrop?.addEventListener('click', closeModal);
  closeBtn?.addEventListener('click', closeModal);
}

/**
 * Smooth in-page anchor scrolling for any `href="#section"` link
 * (nav menu, "Показать на карте" button, etc).
 * Uses the Lenis instance from animations.js when it's ready,
 * falling back to native smooth scroll otherwise.
 */
function initAnchorScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      if (typeof lenis !== 'undefined' && lenis) {
        lenis.scrollTo(target, { duration: 1.4 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

/**
 * RSVP form: shows/hides the guest-count field based on attendance answer,
 * validates required fields with inline error states, then plays a
 * success animation in place of the form (no backend — simulated submit).
 */
function initRsvpForm() {
  const form = document.getElementById('rsvpForm');
  const nameField = document.getElementById('rsvpName');
  const attendanceField = document.getElementById('rsvpAttendance');
  const guestsWrap = document.getElementById('rsvpGuestsField');
  const submitBtn = document.getElementById('rsvpSubmit');
  const successBox = document.getElementById('rsvpSuccess');

  if (!form) return;

  // Toggle the guest-count field: only relevant when attending.
  attendanceField?.addEventListener('change', () => {
    const isAttending = attendanceField.value === 'yes';
    guestsWrap?.classList.toggle('is-hidden', !isAttending);
  });

  function setFieldError(field, errorId, hasError) {
    const wrap = field.closest('.form-field');
    wrap?.classList.toggle('is-invalid', hasError);
  }

  function validate() {
    let valid = true;

    if (!nameField.value.trim()) {
      setFieldError(nameField, 'rsvpNameError', true);
      valid = false;
    } else {
      setFieldError(nameField, 'rsvpNameError', false);
    }

    if (!attendanceField.value) {
      setFieldError(attendanceField, 'rsvpAttendanceError', true);
      valid = false;
    } else {
      setFieldError(attendanceField, 'rsvpAttendanceError', false);
    }

    return valid;
  }

  // Clear error state as soon as the person starts fixing it.
  nameField?.addEventListener('input', () => setFieldError(nameField, 'rsvpNameError', false));
  attendanceField?.addEventListener('change', () => setFieldError(attendanceField, 'rsvpAttendanceError', false));

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validate()) {
      // Gentle shake on the first invalid field for clear feedback
      const firstInvalid = form.querySelector('.form-field.is-invalid .form-field__input');
      if (firstInvalid && window.gsap) {
        gsap.fromTo(
          firstInvalid,
          { x: -6 },
          { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' }
        );
        firstInvalid.focus();
      }
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправка...';

    // Simulated submission (no backend wired yet) — swap form for success state.
    setTimeout(() => {
      if (window.gsap) {
        gsap.to(form, {
          opacity: 0,
          y: -16,
          duration: 0.5,
          ease: 'power3.out',
          onComplete: () => {
            form.style.display = 'none';
            successBox.classList.add('is-visible');
            successBox.setAttribute('aria-hidden', 'false');
            gsap.fromTo(
              successBox,
              { opacity: 0, y: 16 },
              { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }
            );
          },
        });
      } else {
        form.style.display = 'none';
        successBox.classList.add('is-visible');
      }
    }, 600);
  });
}
