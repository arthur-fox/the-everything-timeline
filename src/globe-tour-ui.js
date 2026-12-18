/**
 * Globe Play Tour controller + lightweight two-button first-visit welcome prompt.
 *
 * - First visit to the Globe (tracked in localStorage under `et_globe_welcomed_v1`, skipped
 *   on specific deep-links/share params) displays a compact navy-and-gold card with
 *   "Play through history" and "Explore".
 * - Play tour glides through the curated TOUR_STOPS (from src/globe-tour.js), smoothly
 *   interpolating the Globe year and flying the camera while showing a 1-line callout card
 *   and a "Following events" control pill.
 * - Any user pointer drag or zoom immediately switches to "Free view" (yielding camera
 *   control so the globe never fights the user); manual scrubbing pauses playback.
 */
import './globe-tour.css';

const WELCOME_STORAGE_KEY = 'et_globe_welcomed_v1';
const DWELL_MS = 3800;
const FLIGHT_MS = 1600;
const YEAR_STEP_MS = 60;

function readWelcomed() {
  try {
    return localStorage.getItem(WELCOME_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function markWelcomed() {
  try {
    localStorage.setItem(WELCOME_STORAGE_KEY, '1');
  } catch {
    // ignore storage errors in private browsing
  }
}

function formatStopYear(y) {
  if (y < 0) return `${Math.abs(y).toLocaleString()} BCE`;
  if (y === 0) return '1 BCE';
  return `${y} CE`;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function createGlobeTourController({
  getGlobeApp,
  isGlobeView,
  setGlobeYear,
  getGlobeYear,
  ensureYearInScrubWindow,
  onSyncUrl,
}) {
  const stageEl = document.querySelector('#globe-view .globe-stage');
  const triggerBtn = document.getElementById('globe-tour-btn');

  // Build welcome card DOM inside .globe-stage
  const welcomeEl = document.createElement('div');
  welcomeEl.id = 'globe-welcome-card';
  welcomeEl.className = 'globe-welcome-card';
  welcomeEl.setAttribute('role', 'dialog');
  welcomeEl.setAttribute('aria-label', 'Welcome to Globe mode');
  welcomeEl.hidden = true;
  welcomeEl.innerHTML = `
    <div class="globe-welcome-head">
      <div class="globe-welcome-title">Watch history unfold on the globe</div>
      <button type="button" class="globe-welcome-close" aria-label="Dismiss welcome prompt" title="Dismiss">&times;</button>
    </div>
    <p class="globe-welcome-hint">Follow 39 turning points from 3000 BCE to today, or drag and scrub freely on your own.</p>
    <div class="globe-welcome-actions">
      <button type="button" class="globe-welcome-btn is-primary" data-welcome-action="play">
        <span aria-hidden="true">&#9654;</span> Play through history
      </button>
      <button type="button" class="globe-welcome-btn is-secondary" data-welcome-action="explore">
        Explore
      </button>
    </div>
  `;

  // Build active Play Tour bar inside .globe-stage
  const barEl = document.createElement('div');
  barEl.id = 'globe-tour-bar';
  barEl.className = 'globe-tour-bar';
  barEl.setAttribute('role', 'region');
  barEl.setAttribute('aria-label', 'History tour playback');
  barEl.hidden = true;
  barEl.innerHTML = `
    <div class="globe-tour-pill">
      <span class="globe-tour-status" id="globe-tour-status">
        <span class="globe-tour-dot" aria-hidden="true"></span>
        <span class="globe-tour-status-label">Following events</span>
      </span>
      <button type="button" class="globe-tour-ctrl is-refollow" data-tour-action="refollow" hidden>Re-follow</button>
      <span class="globe-tour-pill-sep" aria-hidden="true"></span>
      <button type="button" class="globe-tour-ctrl is-icon" data-tour-action="prev" aria-label="Previous moment" title="Previous moment">&#8249;</button>
      <button type="button" class="globe-tour-ctrl" data-tour-action="toggle-pause">Pause</button>
      <button type="button" class="globe-tour-ctrl is-icon" data-tour-action="next" aria-label="Next moment" title="Next moment">&#8250;</button>
      <span class="globe-tour-count" id="globe-tour-count">1 / 39</span>
      <button type="button" class="globe-tour-ctrl is-icon" data-tour-action="exit" aria-label="Exit tour" title="Exit tour">&times;</button>
    </div>
    <div class="globe-tour-callout" aria-live="polite">
      <span class="globe-tour-year" id="globe-tour-year">3000 BCE</span>
      <div class="globe-tour-text">
        <span class="globe-tour-title" id="globe-tour-title"></span>
        <span class="globe-tour-note" id="globe-tour-note"></span>
      </div>
      <div class="globe-tour-progress" aria-hidden="true">
        <div class="globe-tour-progress-fill" id="globe-tour-progress-fill"></div>
      </div>
    </div>
  `;

  if (stageEl) {
    stageEl.appendChild(welcomeEl);
    stageEl.appendChild(barEl);
  }

  const statusEl = barEl.querySelector('#globe-tour-status');
  const statusLabelEl = barEl.querySelector('.globe-tour-status-label');
  const refollowBtn = barEl.querySelector('[data-tour-action="refollow"]');
  const pauseBtn = barEl.querySelector('[data-tour-action="toggle-pause"]');
  const countEl = barEl.querySelector('#globe-tour-count');
  const yearEl = barEl.querySelector('#globe-tour-year');
  const titleEl = barEl.querySelector('#globe-tour-title');
  const noteEl = barEl.querySelector('#globe-tour-note');
  const progressFillEl = barEl.querySelector('#globe-tour-progress-fill');

  let stops = [];
  let active = false;
  let paused = false;
  let following = true;
  let currentIndex = 0;
  let dwellTimer = null;
  let animRaf = null;
  let internalYearUpdate = false;

  function clearTimers() {
    if (dwellTimer != null) {
      clearTimeout(dwellTimer);
      dwellTimer = null;
    }
    if (animRaf != null) {
      cancelAnimationFrame(animRaf);
      animRaf = null;
    }
  }

  function updateUI() {
    barEl.hidden = !active;
    if (triggerBtn) {
      triggerBtn.classList.toggle('is-active', active);
      triggerBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      const lbl = triggerBtn.querySelector('.globe-tour-trigger-label');
      if (lbl) lbl.textContent = active ? 'Tour active' : 'Play tour';
    }
    if (!active || !stops.length) return;

    const stop = stops[currentIndex];
    statusEl.classList.toggle('is-free', !following);
    statusLabelEl.textContent = following ? 'Following events' : 'Free view';
    refollowBtn.hidden = following;
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    countEl.textContent = `${currentIndex + 1} / ${stops.length}`;
    yearEl.textContent = formatStopYear(stop.year);
    titleEl.textContent = stop.title;
    noteEl.textContent = stop.note;
    progressFillEl.style.width = `${((currentIndex + 1) / stops.length) * 100}%`;
  }

  function setYearSafe(y, syncUrl = false) {
    internalYearUpdate = true;
    try {
      setGlobeYear(y, { syncUrl });
      if (ensureYearInScrubWindow) ensureYearInScrubWindow(y);
    } finally {
      internalYearUpdate = false;
    }
  }

  function flyToStop(stop, durationMs = FLIGHT_MS) {
    if (!following) return;
    getGlobeApp().then((G) => {
      if (!active || !following || !isGlobeView()) return;
      G.flyGlobeTo(stop.lat, stop.lng, stop.alt, durationMs);
    }).catch(() => {});
  }

  function scheduleNext() {
    clearTimers();
    if (!active || paused) return;
    dwellTimer = setTimeout(() => {
      if (!active || paused) return;
      if (currentIndex >= stops.length - 1) {
        paused = true;
        updateUI();
        if (onSyncUrl) onSyncUrl();
        return;
      }
      goToStop(currentIndex + 1, { animate: true });
    }, DWELL_MS);
  }

  function goToStop(idx, { animate = true } = {}) {
    if (!stops.length) return;
    clearTimers();
    currentIndex = Math.max(0, Math.min(stops.length - 1, idx));
    const stop = stops[currentIndex];
    updateUI();

    const startYear = getGlobeYear();
    const targetYear = stop.year;

    if (following) flyToStop(stop, animate ? FLIGHT_MS : 900);

    if (!animate || startYear === targetYear) {
      setYearSafe(targetYear, false);
      scheduleNext();
      return;
    }

    const t0 = performance.now();
    let lastTick = 0;
    const step = (now) => {
      if (!active || paused) return;
      const u = Math.min(1, (now - t0) / FLIGHT_MS);
      if (u >= 1) {
        animRaf = null;
        setYearSafe(targetYear, false);
        scheduleNext();
        return;
      }
      if (now - lastTick >= YEAR_STEP_MS) {
        lastTick = now;
        const y = Math.round(startYear + (targetYear - startYear) * easeInOutCubic(u));
        setYearSafe(y, false);
      }
      animRaf = requestAnimationFrame(step);
    };
    animRaf = requestAnimationFrame(step);
  }

  function startTour(startIdx = 0) {
    hideWelcome(true);
    return getGlobeApp().then(async (G) => {
      if (!isGlobeView()) return;
      stops = G.getTourStops ? await G.getTourStops() : [];
      if (!stops.length) return;
      active = true;
      paused = false;
      following = true;
      goToStop(startIdx, { animate: false });
    }).catch(() => {});
  }

  function stopTour({ syncUrl = true } = {}) {
    clearTimers();
    if (!active) return;
    active = false;
    paused = false;
    following = true;
    updateUI();
    if (syncUrl && onSyncUrl) onSyncUrl();
  }

  function handleUserCameraInteract() {
    if (!active || !following) return;
    following = false;
    paused = true;
    clearTimers();
    updateUI();
  }

  function handleUserManualScrub() {
    if (!active || internalYearUpdate) return;
    if (!paused) {
      paused = true;
      clearTimers();
      updateUI();
    }
  }

  function showWelcomeIfEligible({ skipForDeepLink = false } = {}) {
    if (skipForDeepLink || active || readWelcomed() || !isGlobeView()) return;
    welcomeEl.hidden = false;
  }

  function hideWelcome(remember = false) {
    if (remember) markWelcomed();
    welcomeEl.hidden = true;
  }

  // Event listeners
  welcomeEl.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('.globe-welcome-close');
    if (closeBtn) {
      hideWelcome(true);
      return;
    }
    const btn = e.target.closest('[data-welcome-action]');
    if (!btn) return;
    const action = btn.dataset.welcomeAction;
    if (action === 'play') {
      startTour(0);
    } else if (action === 'explore') {
      hideWelcome(true);
    }
  });

  barEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tour-action]');
    if (!btn) return;
    const action = btn.dataset.tourAction;
    if (action === 'exit') {
      stopTour({ syncUrl: true });
    } else if (action === 'toggle-pause') {
      paused = !paused;
      if (paused) {
        clearTimers();
        updateUI();
      } else {
        if (currentIndex >= stops.length - 1) {
          goToStop(0, { animate: false });
        } else {
          updateUI();
          scheduleNext();
        }
      }
    } else if (action === 'refollow') {
      following = true;
      paused = false;
      updateUI();
      if (stops[currentIndex]) flyToStop(stops[currentIndex], 1100);
      scheduleNext();
    } else if (action === 'prev') {
      goToStop(Math.max(0, currentIndex - 1), { animate: false });
    } else if (action === 'next') {
      goToStop(Math.min(stops.length - 1, currentIndex + 1), { animate: false });
    }
  });

  if (triggerBtn) {
    triggerBtn.addEventListener('click', () => {
      if (active) stopTour({ syncUrl: true });
      else startTour(0);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!welcomeEl.hidden) {
        hideWelcome(true);
        e.stopImmediatePropagation();
      } else if (active) {
        stopTour({ syncUrl: true });
        e.stopImmediatePropagation();
      }
    }
  }, true);

  return {
    startTour,
    stopTour,
    showWelcomeIfEligible,
    hideWelcome,
    handleUserCameraInteract,
    handleUserManualScrub,
    isActive: () => active,
    isFollowing: () => active && following,
    isWelcomeOpen: () => !welcomeEl.hidden,
  };
}
