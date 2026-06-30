/* ==========================================================================
   TIMER.JS — Wedding countdown logic
   Updates every second, animates digit changes with a subtle tick effect,
   and gracefully handles the moment the wedding date arrives.
   ========================================================================== */

// Wedding date/time target (20 июля 2025, 17:00 — guest arrival time)
const WEDDING_DATE = new Date('2026-08-21T16:00:00');

document.addEventListener('DOMContentLoaded', () => {
  initCountdown();
});

function initCountdown() {
  const elDays = document.getElementById('cdDays');
  const elHours = document.getElementById('cdHours');
  const elMinutes = document.getElementById('cdMinutes');
  const elSeconds = document.getElementById('cdSeconds');

  if (!elDays || !elHours || !elMinutes || !elSeconds) return;

  const elements = { days: elDays, hours: elHours, minutes: elMinutes, seconds: elSeconds };
  let previousValues = { days: null, hours: null, minutes: null, seconds: null };

  function tick() {
    const now = new Date();
    const diff = WEDDING_DATE - now;

    if (diff <= 0) {
      // Wedding day has arrived (or passed) — freeze at zero, swap label tone.
      setUnit('days', 0);
      setUnit('hours', 0);
      setUnit('minutes', 0);
      setUnit('seconds', 0);
      clearInterval(intervalId);
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    setUnit('days', days);
    setUnit('hours', hours);
    setUnit('minutes', minutes);
    setUnit('seconds', seconds);
  }

  function setUnit(unit, value) {
    const padded = String(value).padStart(2, '0');
    const el = elements[unit];

    if (previousValues[unit] === value) return; // no change, skip animation/DOM write

    el.textContent = padded;

    // Tiny tick animation on change (skipped on first paint to avoid flash)
    if (previousValues[unit] !== null) {
      el.classList.remove('is-ticking');
      // Force reflow so the animation can replay on consecutive identical triggers
      void el.offsetWidth;
      el.classList.add('is-ticking');
    }

    previousValues[unit] = value;
  }

  tick(); // immediate first paint, no need to wait a full second
  const intervalId = setInterval(tick, 1000);
}
