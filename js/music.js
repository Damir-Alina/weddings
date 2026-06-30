/* ==========================================================================
   MUSIC.JS — Background music controls (play/pause/mute)
   Autoplay-safe: playback only starts after a user gesture
   ("Открыть приглашение" button or the header music toggle).
   ========================================================================== */

const bgMusic = document.getElementById('bgMusic');
let isMusicPlaying = false;

document.addEventListener('DOMContentLoaded', () => {
  initMusicToggle();
});

/**
 * Header music icon: toggles play/pause.
 * Visual state (playing/paused) reflected via class on the button.
 */
function initMusicToggle() {
  const musicToggle = document.getElementById('musicToggle');
  if (!musicToggle || !bgMusic) return;

  musicToggle.addEventListener('click', () => {
    toggleMusic();
    musicToggle.classList.toggle('is-playing', isMusicPlaying);
  });
}

/**
 * Starts playback. Safe to call repeatedly — no-ops if already playing.
 * Used by the "Open Invitation" button (first real user gesture).
 */
function playMusic() {
  if (!bgMusic || isMusicPlaying) return;
  bgMusic.volume = 0.6;
  const playPromise = bgMusic.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        isMusicPlaying = true;
        document.getElementById('musicToggle')?.classList.add('is-playing');
      })
      .catch(() => {
        // Browser blocked playback (no audio file yet, or stricter policy) — fail silently.
        isMusicPlaying = false;
      });
  }
}

function pauseMusic() {
  if (!bgMusic) return;
  bgMusic.pause();
  isMusicPlaying = false;
}

function toggleMusic() {
  if (isMusicPlaying) {
    pauseMusic();
  } else {
    playMusic();
  }
}
