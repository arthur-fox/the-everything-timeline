import { events, eras } from './events.js';
import {
  drawSwimLaneView,
  drawSwimLaneMinimap,
  getItemAtPos,
  getSwimLaneDefaults,
  minimapClickToYear,
} from './swim-lane-view.js';
import { civilisations, regions } from './civilisations.js';
import { technologies, technologyCategories } from './technology.js';
import { sciences, scienceCategories } from './science.js';
import { religionItems, religionCategories } from './religion.js';
import { philosophyItems, philosophyCategories } from './philosophy.js';
import { artItems, artCategories } from './art.js';
import { economicsItems, economicsCategories } from './economics.js';
import { warsItems, warsCategories } from './wars.js';
import { cosmicHistoryItems, cosmicHistoryCategories, COSMIC_LOG_MIN, COSMIC_LOG_MAX } from './cosmic-history.js';
import COUNTRIES_INDEX from './generated/countries-index.json';
import { currentTheme, initTheme, toggleTheme } from './theme.js';
import { GLOBE_LAYER_KEYS, NATIONS_START as GLOBE_NATIONS_START } from './globe-constants.js';

// Day 51: all globe code + content is one lazy chunk (src/globe-app.js). `G` is its module
// once loaded; setter calls made before that are queued and replayed in order.
let G = null;
let globeAppPromise = null;
const globeCallQueue = [];
function loadGlobeApp() {
  if (!globeAppPromise) {
    // globe.gl + three are requested alongside (not after) the globe chunk so they download in parallel.
    import('globe.gl').catch(() => {});
    import('three').catch(() => {});
    new Image().src = new URL('./data/earth-1024.webp', import.meta.url).href; // first-paint texture
    globeAppPromise = import('./globe-app.js').then((m) => {
      G = m;
      for (const [name, args] of globeCallQueue.splice(0)) m[name](...args);
      return m;
    }, (err) => {
      globeAppPromise = null;
      throw err;
    });
  }
  return globeAppPromise;
}
// Cradles of civilisation view state (see setCradlesOn): off by default.
let cradlesOn = false;
let cradlesPanel = null;
function globeSet(name, ...args) {
  if (G) return G[name](...args);
  globeCallQueue.push([name, args]);
  return undefined;
}
import { initFeedback, openFeedback } from './feedback.js';
import { initSupport } from './support.js';
import { initShare } from './share.js';
import { initMobileMenu } from './mobile-menu.js';
import { initGlobeInfoToggle } from './globe-info-toggle.js';
import { createGlobeTourController } from './globe-tour-ui.js';
import { cradleHighlightSpec, CRADLE_TIMELINE_IDS } from './cradles.js';
import { initCradlesPanel } from './cradles-ui.js';
import { confidenceForEntity, confidenceForNationPeriod, CONFIDENCE_LABEL, CONFIDENCE_DRAWING } from './globe-confidence.js';

// ============================================================
// Country registry — add new countries here to scale to 190+
// ============================================================
// Day 51: country timelines live in data/countries/<id>.json (see docs/DATA.md). The list
// (name, flag, years) and a light item index come from src/generated/countries-index.json
// (scripts/build-data.mjs); each country's full file is fetched only when it is opened.
const COUNTRY_FILES = import.meta.glob('../data/countries/*.json', { import: 'default' });
const countryDataCache = new Map();
function loadCountryData(id) {
  if (!countryDataCache.has(id)) {
    const loader = COUNTRY_FILES[`../data/countries/${id}.json`];
    if (!loader) return Promise.reject(new Error(`Unknown country ${id}`));
    countryDataCache.set(id, loader().catch((err) => {
      countryDataCache.delete(id);
      throw err;
    }));
  }
  return countryDataCache.get(id);
}
const COUNTRY_REGISTRY = COUNTRIES_INDEX.map(({ id, name, flag, minYear, maxYear }) => ({ id, name, flag, minYear, maxYear }));
/** id → { item: {id, name, icon}, country } for items in countries not opened yet (globe links). */
const COUNTRY_ITEM_INDEX = new Map();
for (const c of COUNTRIES_INDEX) for (const [id, name, icon] of c.items) if (!COUNTRY_ITEM_INDEX.has(id)) COUNTRY_ITEM_INDEX.set(id, { item: { id, name, icon }, country: c.id });

// ============================================================
// Logarithmic scale mapping (cosmic timeline)
// ============================================================
const REFERENCE_YEAR = 2025;
const MIN_YEAR = -13_800_000_000;
const MAX_YEAR = 2025;

function yearToLog(year) {
  const offset = REFERENCE_YEAR - year;
  if (offset <= 0) return 0;
  return -Math.log10(1 + offset);
}

function logToYear(logVal) {
  const offset = Math.pow(10, -logVal) - 1;
  return REFERENCE_YEAR - offset;
}

const LOG_MIN = yearToLog(MIN_YEAR);
const LOG_MAX = yearToLog(MAX_YEAR);
const LOG_RANGE = LOG_MAX - LOG_MIN;

// Padded range so edge events aren't clipped by their circle radius on initial load
const VIEW_PAD = LOG_RANGE * 0.03;
const LOG_MIN_PADDED = LOG_MIN - VIEW_PAD;
const LOG_MAX_PADDED = LOG_MAX + VIEW_PAD;

// ============================================================
// Date formatting
// ============================================================
function formatYear(year) {
  if (year <= -1_000_000_000) {
    return (Math.abs(year) / 1_000_000_000).toFixed(1) + ' billion years ago';
  }
  if (year <= -1_000_000) {
    return Math.round(Math.abs(year) / 1_000_000) + ' million years ago';
  }
  if (year <= -10_000) {
    return Math.round(Math.abs(year) / 1000).toLocaleString() + ',000 years ago';
  }
  if (year < 0) return Math.abs(Math.round(year)).toLocaleString() + ' BCE';
  return Math.round(year) + ' CE';
}

function formatYearShort(year) {
  if (year <= -1_000_000_000) return (Math.abs(year) / 1e9).toFixed(1) + 'B ya';
  if (year <= -1_000_000) return Math.round(Math.abs(year) / 1e6) + 'M ya';
  if (year <= -10_000) return Math.round(Math.abs(year) / 1000) + 'K ya';
  if (year < 0) return Math.abs(Math.round(year)).toLocaleString() + ' BCE';
  return Math.round(year) + ' CE';
}

// ============================================================
// Shared state
// ============================================================
let currentView = 'cosmic'; // 'cosmic' | 'civilisations' | 'technology' | 'science'

// Cosmic view state
let viewStart = LOG_MIN_PADDED;
let viewEnd = LOG_MAX_PADDED;
let targetViewStart = viewStart;
let targetViewEnd = viewEnd;
let hoveredEvent = null;
let selectedEvent = null;

// ============================================================
// Swim-lane state (generic for all swim-lane views)
// ============================================================
function createSwimLaneState(items, categories, minYear, maxYear) {
  const defaults = getSwimLaneDefaults(minYear, maxYear);
  return {
    items,
    categories,
    defaults,
    viewStart: defaults.startYear,
    viewEnd: defaults.endYear,
    targetStart: defaults.startYear,
    targetEnd: defaults.endYear,
    scrollY: 0,
    maxScrollY: 0,
    hoveredItem: null,
    selectedItem: null,
    hitAreas: [],
    // null = show all categories; Set of category ids when filtering
    activeFilters: null,
  };
}

// --- Category filters (Phase 3 #8) ---
function isFilterActive(state) {
  return Boolean(state && state.activeFilters && state.activeFilters.size > 0);
}

function getVisibleCategories(state) {
  if (!state) return [];
  if (!isFilterActive(state)) return state.categories;
  return state.categories.filter(c => state.activeFilters.has(c.id));
}

function getVisibleItems(state) {
  if (!state) return [];
  if (!isFilterActive(state)) return state.items;
  return state.items.filter(it => state.activeFilters.has(it.region));
}

function clearFiltersForView() {
  const state = currentSwimState();
  if (!state) return;
  state.activeFilters = null;
  state.scrollY = 0;
}

function setFilterSelection(categoryIds) {
  const state = currentSwimState();
  if (!state) return;
  const valid = new Set(state.categories.map(c => c.id));
  const next = new Set();
  for (const id of categoryIds) {
    if (valid.has(id)) next.add(id);
  }
  // Empty or full selection ⇒ show all
  if (next.size === 0 || next.size === valid.size) {
    state.activeFilters = null;
  } else {
    state.activeFilters = next;
  }
  state.scrollY = 0;
  // Drop selection if the selected item is now hidden
  if (state.selectedItem && state.activeFilters && !state.activeFilters.has(state.selectedItem.region)) {
    state.selectedItem = null;
    document.getElementById('event-detail').classList.add('hidden');
  }
}

const swimStates = {
  'cosmic-history': createSwimLaneState(cosmicHistoryItems, cosmicHistoryCategories, COSMIC_LOG_MIN, COSMIC_LOG_MAX),
  civilisations: createSwimLaneState(civilisations, regions, -3600, 2050),
  technology: createSwimLaneState(technologies, technologyCategories, -3500, 2050),
  science: createSwimLaneState(sciences, scienceCategories, -3100, 2050),
  religion: createSwimLaneState(religionItems, religionCategories, -3500, 2025),
  philosophy: createSwimLaneState(philosophyItems, philosophyCategories, -620, 2025),
  art: createSwimLaneState(artItems, artCategories, -40000, 2025),
  economics: createSwimLaneState(economicsItems, economicsCategories, -3500, 2025),
  wars: createSwimLaneState(warsItems, warsCategories, -499, 2025),
};

// Day 51: country swim states are created when the country's JSON arrives. Until then this
// returns null (views draw empty behind the loader) and `then` (if given) runs once it's ready
// (deep links, bookmarks, related links re-run themselves); otherwise the view just redraws.
const countryReadyCallbacks = new Map();
function getOrCreateCountryState(countryId, then = null) {
  if (swimStates[countryId]) return swimStates[countryId];
  const entry = COUNTRY_REGISTRY.find(c => c.id === countryId);
  if (!entry) return null;
  if (then) countryReadyCallbacks.set(countryId, then);
  loadCountryData(countryId).then(({ items, categories }) => {
    if (!swimStates[countryId]) swimStates[countryId] = createSwimLaneState(items, categories, entry.minYear, entry.maxYear);
    const cb = countryReadyCallbacks.get(countryId);
    countryReadyCallbacks.delete(countryId);
    if (cb) cb();
    else {
      if (compareMode) rebuildCompareSharedRange();
      updateFiltersUI();
      draw();
    }
  }, (err) => console.warn('Country timeline failed to load:', countryId, err));
  return null;
}

/** Promise for the data the current view still needs (null when nothing is pending). */
function pendingViewData() {
  const ids = compareMode ? [compareLeft, compareRight] : [currentView];
  const waits = ids.filter((id) => isCountryViewId(id) && !swimStates[id]).map((id) => loadCountryData(id).catch(() => null));
  return waits.length ? Promise.all(waits) : null;
}

function currentSwimState() {
  if (currentView === 'globe') return null;
  const isCountry = COUNTRY_REGISTRY.some(c => c.id === currentView);
  if (isCountry) return getOrCreateCountryState(currentView);
  return swimStates[currentView] || null;
}

function isSwimLaneView() {
  return currentView !== 'cosmic' && currentView !== 'globe';
}

function isGlobeView() {
  return currentView === 'globe';
}

// ============================================================
// Compare mode (Phase 3 #9) — two synchronized swim-lane panels
// ============================================================
const COMPARE_TOPIC_VIEWS = [
  { id: 'civilisations', label: 'Civilisations' },
  { id: 'technology', label: 'Technology' },
  { id: 'science', label: 'Science' },
  { id: 'religion', label: 'Religion' },
  { id: 'philosophy', label: 'Philosophy' },
  { id: 'art', label: 'Art & Culture' },
  { id: 'economics', label: 'Economics' },
  { id: 'wars', label: 'Wars & Conflicts' },
];

const COMPARE_DIVIDER_H = 30;

let compareMode = false;
/** Day 37: full-screen globe (only the globe, its key and the year scrubber). */
let globeFullscreen = false;
/** Day 40: map layers switched off from the key ('polities' | 'peoples' | 'presence'); all on by default. */
let globeHiddenLayers = new Set();
// Day 42: country / place labels on the globe (key toggle; `&labels=0` when off).
let globeLabelsOn = true;
// Day 44: certainty styling on the globe (solid / soft / dotted edges; `&certainty=0` when off).
let globeCertaintyOn = true;
// Day 43: dated cities and event pins on the globe (key toggles; `&cities=0` / `&events=0`).
let globeCitiesOn = true;
let globeEventsOn = true;
// Day 53: trade-route flows on the globe (key "Flows" toggle; `&flows=0` when off).
let globeFlowsOn = true;
// Day 55: migrations on the globe (key "Migrations" toggle; `&migrations=0` when off).
let globeMigrationsOn = true;
// Day 62: constellation lines/names on the globe (key "Constellations" toggle).
// Day 67: off by default (Arthur: they make the space background hard to see); `&constellations=1` turns them on.
let globeConstellationsOn = false;
// Day 63: lidar "hidden cities" pins on the globe (key "Lidar finds" toggle; `&lidar=0` when off).
let globeLidarOn = true;
let compareLeft = 'technology';
let compareRight = 'wars';
let compareShared = null; // { viewStart, viewEnd, targetStart, targetEnd, minYear, maxYear }
let compareDragPanel = null; // 'left' | 'right' | null
let compareHover = { panel: null, item: null };
let compareSelected = { panel: null, item: null };
let compareHitAreas = { left: [], right: [] };
let compareMaxScroll = { left: 0, right: 0 };
let compareScroll = { left: 0, right: 0 };
let compareBeforeView = 'cosmic';

function isComparableViewId(id) {
  if (!id) return false;
  if (id === 'cosmic' || id === 'cosmic-history' || id === 'countries') return false;
  if (COMPARE_TOPIC_VIEWS.some(v => v.id === id)) return true;
  return isCountryViewId(id);
}

function resolveSwimStateForView(viewId) {
  if (!isComparableViewId(viewId)) return null;
  if (isCountryViewId(viewId)) return getOrCreateCountryState(viewId);
  return swimStates[viewId] || null;
}

function getCompareViewLabel(viewId) {
  const topic = COMPARE_TOPIC_VIEWS.find(v => v.id === viewId);
  if (topic) return topic.label;
  const country = COUNTRY_REGISTRY.find(c => c.id === viewId);
  if (country) return country.flag + ' ' + country.name;
  return viewId;
}

function encodeCompareViewParam(viewId) {
  return isCountryViewId(viewId) ? ('country:' + viewId) : viewId;
}

function parseComparePair(raw) {
  if (raw == null || raw === '') return null;
  const parts = String(raw).split(',').map(s => s.trim()).filter(Boolean);
  if (parts.length !== 2) return null;
  const a = resolveViewParam(parts[0]);
  const b = resolveViewParam(parts[1]);
  if (!a || !b) return null;
  if (!isComparableViewId(a.id) || !isComparableViewId(b.id)) return null;
  return { left: a.id, right: b.id };
}

function rebuildCompareSharedRange() {
  const stateA = resolveSwimStateForView(compareLeft);
  const stateB = resolveSwimStateForView(compareRight);
  if (!stateA || !stateB) return;
  const minYear = Math.min(stateA.defaults.minYear, stateB.defaults.minYear);
  const maxYear = Math.max(stateA.defaults.maxYear, stateB.defaults.maxYear);
  const yearRange = Math.max(1, maxYear - minYear);
  if (!compareShared) {
    compareShared = {
      minYear,
      maxYear,
      yearRange,
      viewStart: minYear,
      viewEnd: maxYear,
      targetStart: minYear,
      targetEnd: maxYear,
    };
  } else {
    compareShared.minYear = minYear;
    compareShared.maxYear = maxYear;
    compareShared.yearRange = yearRange;
    // Clamp current window into the new union range
    const range = compareShared.viewEnd - compareShared.viewStart;
    let start = compareShared.viewStart;
    let end = compareShared.viewEnd;
    if (start < minYear) {
      start = minYear;
      end = start + range;
    }
    if (end > maxYear) {
      end = maxYear;
      start = end - range;
    }
    if (start < minYear) start = minYear;
    compareShared.viewStart = start;
    compareShared.viewEnd = Math.max(start + 20, end);
    compareShared.targetStart = compareShared.viewStart;
    compareShared.targetEnd = compareShared.viewEnd;
  }
}

function getCompareLayout(h) {
  const divider = Math.round(COMPARE_DIVIDER_H * uiScale);
  const usable = Math.max(80, h - divider);
  const panelH = Math.floor(usable / 2);
  return {
    divider,
    left: { y: 0, h: panelH },
    right: { y: panelH + divider, h: h - (panelH + divider) },
  };
}

function panelAtY(my, h) {
  const layout = getCompareLayout(h);
  if (my < layout.left.h) return 'left';
  if (my >= layout.right.y) return 'right';
  return null;
}

function enterCompareMode(leftId, rightId, { fromDeepLink = false } = {}) {
  const left = isComparableViewId(leftId) ? leftId : 'technology';
  const right = isComparableViewId(rightId) ? rightId : (left === 'wars' ? 'technology' : 'wars');
  if (!fromDeepLink) {
    compareBeforeView = currentView;
  }
  compareLeft = left === right
    ? (COMPARE_TOPIC_VIEWS.find(v => v.id !== left)?.id || 'civilisations')
    : left;
  compareRight = right === compareLeft
    ? (COMPARE_TOPIC_VIEWS.find(v => v.id !== compareLeft)?.id || 'wars')
    : right;

  resolveSwimStateForView(compareLeft);
  resolveSwimStateForView(compareRight);
  compareShared = null;
  rebuildCompareSharedRange();
  compareScroll = { left: 0, right: 0 };
  compareHover = { panel: null, item: null };
  compareSelected = { panel: null, item: null };
  compareHitAreas = { left: [], right: [] };
  compareMode = true;

  document.body.classList.add('compare-active');
  const bar = document.getElementById('compare-bar');
  if (bar) bar.classList.remove('hidden');
  const toggle = document.getElementById('compare-toggle');
  if (toggle) {
    toggle.classList.add('is-active');
    toggle.setAttribute('aria-pressed', 'true');
  }

  eraNav.style.display = 'none';
  closeCountryPicker();
  closeTimelineSearchResults();
  closeFiltersPanel();
  if (timelineSearch) timelineSearch.value = '';
  document.getElementById('event-detail').classList.add('hidden');
  tooltip.classList.remove('visible');

  syncCompareSelects();
  updateActiveViewChrome();
  updateFiltersUI();
  draw();
  syncDeepLinkUrl();
}

function exitCompareMode({ restoreView = true } = {}) {
  if (!compareMode) return;
  compareMode = false;
  document.body.classList.remove('compare-active');
  const bar = document.getElementById('compare-bar');
  if (bar) bar.classList.add('hidden');
  const toggle = document.getElementById('compare-toggle');
  if (toggle) {
    toggle.classList.remove('is-active');
    toggle.setAttribute('aria-pressed', 'false');
  }
  compareHover = { panel: null, item: null };
  compareSelected = { panel: null, item: null };
  tooltip.classList.remove('visible');
  document.getElementById('event-detail').classList.add('hidden');

  if (restoreView) {
    const restore = isComparableViewId(compareBeforeView) || compareBeforeView === 'cosmic' || compareBeforeView === 'cosmic-history' || compareBeforeView === 'globe'
      ? compareBeforeView
      : 'cosmic';
    // Use switchView path without re-entering compare
    currentView = restore;
    eraNav.style.display = restore === 'cosmic' ? 'flex' : 'none';
    setGlobeModeActive(restore === 'globe');
    updateActiveViewChrome();
  } else {
    setGlobeModeActive(currentView === 'globe');
  }
  updateFiltersUI();
  draw();
  syncDeepLinkUrl();
}

function syncCompareSelects() {
  const a = document.getElementById('compare-select-a');
  const b = document.getElementById('compare-select-b');
  if (a) a.value = compareLeft;
  if (b) b.value = compareRight;
}

function setCompareSide(side, viewId) {
  if (!isComparableViewId(viewId)) return;
  if (side === 'left') {
    if (viewId === compareRight) return; // keep distinct
    compareLeft = viewId;
  } else {
    if (viewId === compareLeft) return;
    compareRight = viewId;
  }
  resolveSwimStateForView(viewId);
  rebuildCompareSharedRange();
  compareScroll[side] = 0;
  if (compareSelected.panel === side) {
    compareSelected = { panel: null, item: null };
    document.getElementById('event-detail').classList.add('hidden');
  }
  syncCompareSelects();
  updateActiveViewChrome();
  draw();
  syncDeepLinkUrl();
}


// ============================================================
// Deep links (URL query params)
// Patterns (location.search only — Vite base path stays intact):
//   ?view=technology&id=internet-web
//   ?view=country:us&id=civil-war   (also accepts bare ?view=us)
//   ?view=civilisations&year=117
// Country views are written as view=country:<id>.
// ============================================================
const NAMED_VIEWS = new Set([
  'cosmic', 'cosmic-history', 'civilisations', 'technology', 'science',
  'religion', 'philosophy', 'art', 'economics', 'wars', 'globe',
]);

let _syncingFromUrl = false;

function isCountryViewId(id) {
  return COUNTRY_REGISTRY.some(c => c.id === id);
}

function resolveViewParam(raw) {
  if (raw == null || raw === '') return null;
  const v = String(raw).trim().toLowerCase();
  if (NAMED_VIEWS.has(v)) return { kind: 'named', id: v };
  if (v.startsWith('country:')) {
    const id = v.slice('country:'.length).trim();
    if (isCountryViewId(id)) return { kind: 'country', id };
    return null;
  }
  if (isCountryViewId(v)) return { kind: 'country', id: v };
  return null;
}


function getDeepLinkViewParam(viewId = currentView) {
  if (isCountryViewId(viewId)) return 'country:' + viewId;
  return viewId || 'cosmic';
}

function viewLabelForParam(viewParam) {
  const resolved = resolveViewParam(viewParam);
  if (!resolved) return 'Timeline';
  if (resolved.kind === 'country') {
    const country = COUNTRY_REGISTRY.find(c => c.id === resolved.id);
    return country ? ('Countries › ' + country.flag + ' ' + country.name) : resolved.id;
  }
  if (resolved.id === 'cosmic') return 'Timeline';
  const option = viewSelect ? viewSelect.querySelector(`option[value="${resolved.id}"]`) : null;
  return option ? option.textContent : resolved.id;
}

function getSelectedDeepLinkId() {
  if (currentView === 'cosmic') {
    return selectedEvent ? selectedEvent.title : null;
  }
  if (currentView === 'globe') return null;
  const state = currentSwimState();
  return state && state.selectedItem ? state.selectedItem.id : null;
}

function syncDeepLinkUrl() {
  if (_syncingFromUrl) return;

  const params = new URLSearchParams();
  if (compareMode) {
    params.set('compare', encodeCompareViewParam(compareLeft) + ',' + encodeCompareViewParam(compareRight));
    if (compareSelected.item) {
      params.set('id', compareSelected.item.id);
    }
  } else {
    if (isCountryViewId(currentView)) {
      params.set('view', 'country:' + currentView);
    } else if (currentView !== 'cosmic') {
      params.set('view', currentView);
    }

    if (currentView === 'globe') {
      params.set('year', String(globeYear));
      if (selectedGlobeEntityId) params.set('entity', selectedGlobeEntityId);
      // Day 48: full screen is the globe default, so only the windowed layout is written.
      if (!globeFullscreen) params.set('fullscreen', '0');
      if (globeHiddenLayers.size) params.set('hide', GLOBE_LAYER_KEYS.filter((k) => globeHiddenLayers.has(k)).join(','));
      if (!globeLabelsOn) params.set('labels', '0');
      if (!globeCertaintyOn) params.set('certainty', '0');
      if (!globeCitiesOn) params.set('cities', '0');
      if (!globeEventsOn) params.set('events', '0');
      if (!globeFlowsOn) params.set('flows', '0');
      if (!globeMigrationsOn) params.set('migrations', '0');
      if (globeConstellationsOn) params.set('constellations', '1');
      if (!globeLidarOn) params.set('lidar', '0');
    } else {
      const selectedId = getSelectedDeepLinkId();
      if (selectedId) {
        // Always include view when an item is selected so shares are unambiguous
        if (!params.has('view')) params.set('view', 'cosmic');
        params.set('id', selectedId);
      }

      if (isSwimLaneView()) {
        const state = currentSwimState();
        if (isFilterActive(state)) {
          params.set('filters', [...state.activeFilters].join(','));
        }
      }
    }
  }

  // Cradles of civilisation view: off unless chosen, so only `cradles=1` is ever written.
  if (cradlesOn && !compareMode) params.set('cradles', '1');

  const qs = params.toString();
  const next = qs
    ? location.pathname + '?' + qs + location.hash
    : location.pathname + location.hash;
  const current = location.pathname + location.search + location.hash;
  if (next !== current) {
    history.replaceState(null, '', next);
  }
}

function getActiveTimelineYear() {
  if (currentView === 'globe') return globeYear;
  if (currentView === 'cosmic') {
    if (selectedEvent && Number.isFinite(selectedEvent.year)) return Math.round(selectedEvent.year);
    return Math.round(logToYear((viewStart + viewEnd) / 2));
  }
  const state = currentSwimState();
  if (!state) return null;
  if (state.selectedItem && Number.isFinite(state.selectedItem.start)) {
    const s = state.selectedItem.start;
    const e = Number.isFinite(state.selectedItem.end) ? state.selectedItem.end : s;
    return Math.round((s + e) / 2);
  }
  if (currentView === 'cosmic-history') {
    return Math.round(logToYear((state.viewStart + state.viewEnd) / 2));
  }
  if (Number.isFinite(state.viewStart) && Number.isFinite(state.viewEnd)) {
    return Math.round((state.viewStart + state.viewEnd) / 2);
  }
  return null;
}

function centerTimelineOnYear(yearRaw) {
  const year = Number(yearRaw);
  if (!Number.isFinite(year)) return;

  if (currentView === 'globe') {
    setGlobeYear(year, { syncUrl: false });
    return;
  }

  if (currentView === 'cosmic') {
    const clamped = Math.max(MIN_YEAR, Math.min(MAX_YEAR, year));
    const center = yearToLog(clamped);
    // Focused window so a shared or synced year is actually visible, not full cosmic span
    const range = Math.max(LOG_RANGE * 0.08, 0.45);
    targetViewStart = center - range / 2;
    targetViewEnd = center + range / 2;
    viewStart = targetViewStart;
    viewEnd = targetViewEnd;
  } else {
    const state = currentSwimState();
    if (!state) return;
    if (currentView === 'cosmic-history') {
      const clamped = Math.max(MIN_YEAR, Math.min(MAX_YEAR, year));
      const center = yearToLog(clamped);
      const range = 0.85;
      state.targetStart = center - range / 2;
      state.targetEnd = center + range / 2;
    } else {
      const minY = state.defaults.minYear;
      const maxY = state.defaults.maxYear;
      const clamped = Math.max(minY, Math.min(maxY, year));
      // ~600y window (clamped) so year=117 lands in a readable historical slice
      const range = Math.min(
        Math.max(400, state.defaults.yearRange * 0.1),
        Math.max(600, state.defaults.yearRange * 0.2),
        state.defaults.yearRange
      );
      state.targetStart = clamped - range / 2;
      state.targetEnd = clamped + range / 2;
    }
    state.viewStart = state.targetStart;
    state.viewEnd = state.targetEnd;
  }
}

function focusItemById(id) {
  if (!id) return false;

  if (currentView === 'cosmic') {
    const needle = normalizeSearchText(id);
    const evt = events.find(e => e.title === id)
      || events.find(e => normalizeSearchText(e.title) === needle);
    if (!evt) return false;
    applyItemFocus({ type: 'cosmic', item: evt });
    return true;
  }

  const state = currentSwimState();
  if (!state) return false;
  const item = state.items.find(i => i.id === id);
  if (!item) return false;
  applyItemFocus({ type: 'swim', item });
  return true;
}

function applyItemFocus(result) {
  tooltip.classList.remove('visible');

  if (result.type === 'compare' && compareMode && compareShared) {
    const item = result.item;
    const panel = result.panel || 'left';
    compareSelected = { panel, item };
    compareHover = { panel: null, item: null };
    const duration = Math.max(1, Math.abs(item.end - item.start));
    const padding = Math.max(50, duration * 0.6);
    compareShared.targetStart = item.start - padding;
    compareShared.targetEnd = item.end + padding;
    compareShared.viewStart = compareShared.targetStart;
    compareShared.viewEnd = compareShared.targetEnd;
    const displayStart = item.startYear !== undefined ? item.startYear : item.start;
    const displayEnd = item.endYear !== undefined ? item.endYear : item.end;
    const displayDuration = Math.abs(displayEnd - displayStart);
    let durationStr;
    if (displayDuration >= 1_000_000_000) durationStr = (displayDuration / 1_000_000_000).toFixed(1) + ' billion years';
    else if (displayDuration >= 1_000_000) durationStr = Math.round(displayDuration / 1_000_000).toLocaleString() + ' million years';
    else durationStr = displayDuration.toLocaleString() + ' years';
    showDetail(item.icon + ' ' + item.name, `${formatYear(displayStart)} — ${formatYear(displayEnd)}  (${durationStr})`, item.description, item.sources);
  } else if (result.type === 'cosmic') {
    const evt = result.item;
    const center = yearToLog(evt.year);
    const range = Math.max(LOG_RANGE * 0.045, (viewEnd - viewStart) * 0.35);
    targetViewStart = center - range / 2;
    targetViewEnd = center + range / 2;
    hoveredEvent = null;
    selectedEvent = evt;
    showDetail(evt.icon + ' ' + evt.title, formatYear(evt.year), evt.description, evt.sources, {
      view: 'cosmic',
      id: evt.title,
      icon: evt.icon || '',
      name: evt.title,
      dateLabel: formatYear(evt.year),
    });
  } else {
    const state = currentSwimState();
    const item = result.item;
    const coordStart = item.start;
    const coordEnd = item.end;
    const duration = Math.max(1, Math.abs(coordEnd - coordStart));
    const padding = currentView === 'cosmic-history'
      ? Math.max(state.defaults.yearRange * 0.015, duration * 0.6)
      : Math.max(50, duration * 0.6);
    state.targetStart = coordStart - padding;
    state.targetEnd = coordEnd + padding;
    state.viewStart = state.targetStart;
    state.viewEnd = state.targetEnd;
    state.hoveredItem = null;
    state.selectedItem = item;

    const displayStart = item.startYear !== undefined ? item.startYear : item.start;
    const displayEnd = item.endYear !== undefined ? item.endYear : item.end;
    const displayDuration = Math.abs(displayEnd - displayStart);
    let durationStr;
    if (displayDuration >= 1_000_000_000) durationStr = (displayDuration / 1_000_000_000).toFixed(1) + ' billion years';
    else if (displayDuration >= 1_000_000) durationStr = Math.round(displayDuration / 1_000_000).toLocaleString() + ' million years';
    else durationStr = displayDuration.toLocaleString() + ' years';
    const dateLabel = `${formatYear(displayStart)} — ${formatYear(displayEnd)}  (${durationStr})`;
    showDetail(item.icon + ' ' + item.name, dateLabel, item.description, item.sources, {
      view: getDeepLinkViewParam(currentView),
      id: item.id,
      icon: item.icon || '',
      name: item.name,
      dateLabel,
    });
  }

  if (!animationId) animateZoom();
  draw();
}

function activateViewForDeepLink(viewId, { clearSelection = true } = {}) {
  if (compareMode) exitCompareMode({ restoreView: false });
  if (isCountryViewId(viewId)) {
    getOrCreateCountryState(viewId);
  }
  currentView = viewId;
  eraNav.style.display = viewId === 'cosmic' ? 'flex' : 'none';
  setGlobeModeActive(viewId === 'globe');
  updateActiveViewChrome();
  closeCountryPicker();
  closeTimelineSearchResults();
  closeFiltersPanel();
  closeBookmarksPanel();
  if (timelineSearch) timelineSearch.value = '';
  tooltip.classList.remove('visible');

  if (clearSelection) {
    document.getElementById('event-detail').classList.add('hidden');
    clearDetailSources();
    clearDetailRelated();
    detailContext = null;
    updateDetailBookmarkButton();
    hoveredEvent = null;
    selectedEvent = null;
    for (const key of Object.keys(swimStates)) {
      if (swimStates[key]) {
        swimStates[key].hoveredItem = null;
        swimStates[key].selectedItem = null;
      }
    }
    clearGlobeEntitySelection({ syncUrl: false, closeDetail: false });
  }
}

let arrivedViaGlobeDeepLink = false;

function applyDeepLinkFromUrl() {
  const params = new URLSearchParams(location.search);
  const comparePair = parseComparePair(params.get('compare'));
  const resolved = resolveViewParam(params.get('view'));
  const id = params.get('id');
  const year = params.get('year');
  const filtersRaw = params.get('filters');
  const layerRaw = params.get('layer');
  const entityRaw = params.get('entity');
  const fullscreenRaw = params.get('fullscreen');
  const hideRaw = params.get('hide');
  const labelsRaw = params.get('labels');
  const certaintyRaw = params.get('certainty');
  const citiesRaw = params.get('cities');
  const eventsRaw = params.get('events');
  const flowsRaw = params.get('flows');
  const migrationsRaw = params.get('migrations');
  const constellationsRaw = params.get('constellations');
  const lidarRaw = params.get('lidar');
  const cradlesRaw = params.get('cradles');
  const atRaw = params.get('at');
  if ((year != null && year !== '') || (atRaw != null && atRaw !== '') || (entityRaw != null && entityRaw !== '') || (id != null && id !== '') || (cradlesRaw != null && cradlesRaw !== '') || (fullscreenRaw != null && /^(0|off|false|no)$/i.test(fullscreenRaw.trim()))) {
    arrivedViaGlobeDeepLink = true;
  }
  if (cradlesRaw != null && cradlesRaw !== '') setCradlesOn(!/^(0|off|false|no|none)$/i.test(cradlesRaw.trim()), { syncUrl: false });

  if (!comparePair && !resolved && !id && (year == null || year === '') && (filtersRaw == null || filtersRaw === '') && (layerRaw == null || layerRaw === '') && (entityRaw == null || entityRaw === '') && (fullscreenRaw == null || fullscreenRaw === '') && (hideRaw == null || hideRaw === '') && (labelsRaw == null || labelsRaw === '') && (certaintyRaw == null || certaintyRaw === '') && (citiesRaw == null || citiesRaw === '') && (eventsRaw == null || eventsRaw === '') && (flowsRaw == null || flowsRaw === '') && (migrationsRaw == null || migrationsRaw === '') && (constellationsRaw == null || constellationsRaw === '') && (lidarRaw == null || lidarRaw === '')) {
    updateActiveViewChrome();
    updateFiltersUI();
    return;
  }

  _syncingFromUrl = true;
  try {
    if (comparePair) {
      // Day 51: a compared country loads first, then the link is applied again.
      const pendingSides = [comparePair.left, comparePair.right].filter((v) => isCountryViewId(v) && !swimStates[v]);
      if (pendingSides.length) {
        Promise.all(pendingSides.map((v) => new Promise((done) => getOrCreateCountryState(v, done)))).then(() => applyDeepLinkFromUrl());
      }
      enterCompareMode(comparePair.left, comparePair.right, { fromDeepLink: true });
      if (id) {
        focusCompareItemById(id);
      }
      if (year != null && year !== '' && compareShared) {
        centerCompareOnYear(year);
      }
      updateFiltersUI();
      draw();
      return;
    }

    if (compareMode) exitCompareMode({ restoreView: false });

    if (resolved) {
      activateViewForDeepLink(resolved.id, { clearSelection: true });
      if (isCountryViewId(resolved.id) && !swimStates[resolved.id]) {
        getOrCreateCountryState(resolved.id, () => applyDeepLinkFromUrl());
      }
    } else {
      updateActiveViewChrome();
    }

    if (filtersRaw != null && filtersRaw !== '' && isSwimLaneView()) {
      const ids = filtersRaw.split(',').map(s => s.trim()).filter(Boolean);
      setFilterSelection(ids);
    }

    // Day 35: layers are always shown together (Arthur's review) — legacy ?layer= links
    // (peoples / polities / presence) now open the combined view instead of a filtered one.
    if (layerRaw != null && layerRaw !== '') {
      globeSet('setOverlayLayerFilter', 'both');
      syncGlobeLayerToggleUI();
    }

    let focused = false;
    if (id) {
      focused = focusItemById(id);
    }
    if (!focused && year != null && year !== '') {
      centerTimelineOnYear(year);
    }

    // Day 40: ?hide=peoples,presence (also accepts "nations" for polities).
    if (hideRaw != null) setGlobeLayersHidden(parseHiddenLayersParam(hideRaw), { syncUrl: false });
    // Day 42: ?labels=0 switches the country / place labels off.
    if (labelsRaw != null) setGlobeLabelsShown(!/^(0|off|false|no|none)$/i.test(labelsRaw.trim()), { syncUrl: false });
    // Day 44: ?certainty=0 draws every shape crisp (no soft / dotted edges).
    if (certaintyRaw != null) setGlobeCertaintyShown(!/^(0|off|false|no|none)$/i.test(certaintyRaw.trim()), { syncUrl: false });
    // Day 43: ?cities=0 / ?events=0 switch the dated cities / event pins off.
    if (citiesRaw != null) setGlobeExtraShown('cities', !/^(0|off|false|no|none)$/i.test(citiesRaw.trim()), { syncUrl: false });
    if (eventsRaw != null) setGlobeExtraShown('events', !/^(0|off|false|no|none)$/i.test(eventsRaw.trim()), { syncUrl: false });
    // Day 53: ?flows=0 hides the trade routes.
    if (flowsRaw != null) setGlobeExtraShown('flows', !/^(0|off|false|no|none)$/i.test(flowsRaw.trim()), { syncUrl: false });
    // Day 55: ?migrations=0 hides the migrations.
    if (migrationsRaw != null) setGlobeExtraShown('migrations', !/^(0|off|false|no|none)$/i.test(migrationsRaw.trim()), { syncUrl: false });
    // Day 62/67: constellations are off by default; ?constellations=1 shows them (=0 still means off).
    if (constellationsRaw != null) setGlobeExtraShown('constellations', !/^(0|off|false|no|none)$/i.test(constellationsRaw.trim()), { syncUrl: false });
    // Day 63: ?lidar=0 hides the lidar "hidden cities" pins.
    if (lidarRaw != null) setGlobeExtraShown('lidar', !/^(0|off|false|no|none)$/i.test(lidarRaw.trim()), { syncUrl: false });

    // Globe entity deep link: restore after year + layer so activity check uses the right state
    if (entityRaw && isGlobeView()) {
      selectGlobeEntity(entityRaw, { syncUrl: false, openDetail: true, fromDeepLink: true });
      focused = true;
    }

    // Day 37/48: the globe opens full screen by default; ?fullscreen=0 forces the windowed
    // layout (so shared links can), ?fullscreen=1 (old links) still implies view=globe.
    if (fullscreenRaw === '1' || fullscreenRaw === 'true') {
      if (!isGlobeView() && !resolved && !id) activateViewForDeepLink('globe', { clearSelection: true });
    }
    if (isGlobeView()) {
      const windowed = fullscreenRaw != null && /^(0|off|false|no)$/i.test(fullscreenRaw.trim());
      setGlobeFullscreen(!windowed, { syncUrl: false });
    }

    updateFiltersUI();
    draw();
  } finally {
    _syncingFromUrl = false;
  }
}

function centerCompareOnYear(yearRaw) {
  const year = Number(yearRaw);
  if (!Number.isFinite(year) || !compareShared) return;
  const range = Math.min(
    compareShared.yearRange * 0.35,
    Math.max(80, (compareShared.viewEnd - compareShared.viewStart))
  );
  compareShared.targetStart = year - range / 2;
  compareShared.targetEnd = year + range / 2;
  compareShared.viewStart = compareShared.targetStart;
  compareShared.viewEnd = compareShared.targetEnd;
}

function focusCompareItemById(id) {
  if (!id || !compareShared) return false;
  for (const side of ['left', 'right']) {
    const viewId = side === 'left' ? compareLeft : compareRight;
    const state = resolveSwimStateForView(viewId);
    if (!state) continue;
    const item = state.items.find(i => i.id === id);
    if (!item) continue;
    compareSelected = { panel: side, item };
    const duration = Math.max(1, Math.abs(item.end - item.start));
    const padding = Math.max(40, duration * 0.35);
    compareShared.targetStart = item.start - padding;
    compareShared.targetEnd = item.end + padding;
    compareShared.viewStart = compareShared.targetStart;
    compareShared.viewEnd = compareShared.targetEnd;
    const displayStart = item.startYear !== undefined ? item.startYear : item.start;
    const displayEnd = item.endYear !== undefined ? item.endYear : item.end;
    const displayDuration = Math.abs(displayEnd - displayStart);
    let durationStr;
    if (displayDuration >= 1_000_000_000) durationStr = (displayDuration / 1_000_000_000).toFixed(1) + ' billion years';
    else if (displayDuration >= 1_000_000) durationStr = Math.round(displayDuration / 1_000_000).toLocaleString() + ' million years';
    else durationStr = displayDuration.toLocaleString() + ' years';
    showDetail(item.icon + ' ' + item.name, `${formatYear(displayStart)} — ${formatYear(displayEnd)}  (${durationStr})`, item.description, item.sources);
    return true;
  }
  return false;
}


// Responsive scale factor (1 on desktop, smaller on mobile)
let uiScale = 1;
// Day 54: on phones the swim-lane text was ~6 px (uiScale = width / 700, floor 0.55). Lanes keep
// a 0.9 floor below 700px, so bar labels are ~11 px and rows tall enough to tap; desktop is unchanged.
function swimScale() {
  return uiScale < 1 ? Math.max(uiScale, 0.9) : uiScale;
}

// Shared interaction state
let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;
let dragStartViewStart = 0;
let dragStartScrollY = 0;
let animationId = null;

// ============================================================
// DOM refs
// ============================================================
const canvas = document.getElementById('timeline-canvas');
const ctx = canvas.getContext('2d');
const container = document.getElementById('timeline-container');
const tooltip = document.getElementById('tooltip');
const minimapCanvas = document.getElementById('minimap-canvas');
const minimapCtx = minimapCanvas.getContext('2d');
const minimapViewport = document.getElementById('minimap-viewport');
const eraNav = document.getElementById('era-nav');
const timelineSearch = document.getElementById('timeline-search');
const timelineSearchResults = document.getElementById('timeline-search-results');
if (timelineSearchResults && timelineSearchResults.parentElement !== document.body) {
  document.body.appendChild(timelineSearchResults);
}
const gestureHint = document.getElementById('gesture-hint');
const gestureHintClose = document.getElementById('gesture-hint-close');

// Precompute log positions for events
const eventPositions = events.map(e => ({
  ...e,
  logPos: yearToLog(e.year),
}));

// ============================================================
// Canvas sizing
// ============================================================
function resize() {
  const dpr = window.devicePixelRatio || 1;
  const rect = container.getBoundingClientRect();
  uiScale = Math.max(0.55, Math.min(1, rect.width / 700));
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  canvas.style.width = rect.width + 'px';
  canvas.style.height = rect.height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const mmRect = document.getElementById('minimap').getBoundingClientRect();
  minimapCanvas.width = mmRect.width * dpr;
  minimapCanvas.height = mmRect.height * dpr;
  minimapCanvas.style.width = mmRect.width + 'px';
  minimapCanvas.style.height = mmRect.height + 'px';
  minimapCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  draw();
}

// ============================================================
// Draw dispatcher
// ============================================================
function draw() {
  if (compareMode) {
    drawCompareView();
  } else if (currentView === 'cosmic') {
    drawCosmicTimeline();
  } else if (currentView === 'globe') {
    // Globe.gl owns its WebGL canvas inside #globe-canvas-host.
    return;
  } else {
    drawSwimView();
  }
}

// ============================================================
// Cosmic timeline drawing
// ============================================================
function logToX(logVal) {
  const w = parseFloat(canvas.style.width);
  return ((logVal - viewStart) / (viewEnd - viewStart)) * w;
}

function xToLog(x) {
  const w = parseFloat(canvas.style.width);
  return viewStart + (x / w) * (viewEnd - viewStart);
}

function drawCosmicTimeline() {
  const w = parseFloat(canvas.style.width);
  const h = parseFloat(canvas.style.height);
  const theme = currentTheme();
  const s = uiScale;
  ctx.clearRect(0, 0, w, h);

  // Scaled constants
  const eventRadius = Math.round(18 * s);
  const baseOffset = Math.round(40 * s);
  const hoverGrow = Math.round(4 * s);
  const connectorDash = Math.round(3 * s);
  const eraFontSize = Math.round(12 * s);
  const iconFontSize = Math.max(10, Math.round(14 * s));

  // Era backgrounds
  for (const era of eras) {
    const eraLogStart = yearToLog(era.start);
    const eraLogEnd = yearToLog(era.end);
    const x1 = Math.max(0, logToX(eraLogStart));
    const x2 = Math.min(w, logToX(eraLogEnd));
    if (x2 < 0 || x1 > w) continue;

    ctx.fillStyle = era.color + theme.eraBgAlpha;
    ctx.fillRect(x1, 0, x2 - x1, h);

    const midX = (x1 + x2) / 2;
    if (x2 - x1 > 60 * s) {
      ctx.save();
      ctx.fillStyle = era.color + theme.eraLabelAlpha;
      ctx.font = `600 ${eraFontSize}px ${currentTheme().font}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(era.name, midX, Math.round(8 * s));
      ctx.restore();
    }
  }

  // Timeline axis — positioned in the lower quarter for breathing room
  const axisY = h * 0.75;
  ctx.strokeStyle = theme.axis;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, axisY);
  ctx.lineTo(w, axisY);
  ctx.stroke();

  drawTicks(w, h, axisY);

  // Events
  const visibleEvents = eventPositions.filter(e => {
    const x = logToX(e.logPos);
    return x > -50 && x < w + 50;
  });

  // Collision resolution
  const placed = [];
  for (const evt of visibleEvents) {
    const x = logToX(evt.logPos);
    let row = 0;
    let collides = true;
    while (collides) {
      collides = false;
      for (const p of placed) {
        if (Math.abs(p.x - x) < eventRadius * 2.2 && p.row === row) {
          collides = true;
          row++;
          break;
        }
      }
    }
    placed.push({ x, row, evt });
  }

  for (const { x, row, evt } of placed) {
    const yOffset = row * (eventRadius * 2.5);
    const y = axisY - baseOffset - yOffset;
    const isHovered = hoveredEvent === evt;
    const isSelected = selectedEvent === evt;

    // Connector
    ctx.strokeStyle = theme.axisLight;
    ctx.lineWidth = 1;
    ctx.setLineDash([connectorDash, connectorDash]);
    ctx.beginPath();
    ctx.moveTo(x, axisY);
    ctx.lineTo(x, y + eventRadius);
    ctx.stroke();
    ctx.setLineDash([]);

    // Circle
    const era = eras.find(er => er.name === evt.era);
    const baseColor = era ? era.color : '#6366F1';

    ctx.beginPath();
    ctx.arc(x, y, eventRadius + (isHovered || isSelected ? hoverGrow : 0), 0, Math.PI * 2);
    ctx.fillStyle = isHovered || isSelected ? baseColor : baseColor + 'CC';
    ctx.fill();
    ctx.strokeStyle = theme.eventStroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Icon
    ctx.font = `${iconFontSize}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(evt.icon, x, y);

    evt._hitX = x;
    evt._hitY = y;
    evt._hitR = eventRadius + hoverGrow;
  }

  drawCosmicMinimap();
}

function drawTicks(w, h, axisY) {
  const theme = currentTheme();
  const s = uiScale;
  const tickFontSize = Math.round(11.5 * s);
  const tickHalf = Math.round(6 * s);
  const tickLabelOffset = Math.round(12 * s);

  ctx.fillStyle = theme.textMuted;
  ctx.font = `400 ${tickFontSize}px ${currentTheme().font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  const numTicks = Math.floor(w / (120 * s));
  for (let i = 0; i <= numTicks; i++) {
    const logVal = viewStart + (i / numTicks) * (viewEnd - viewStart);
    const x = logToX(logVal);
    const year = logToYear(logVal);

    ctx.strokeStyle = theme.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, axisY - tickHalf);
    ctx.lineTo(x, axisY + tickHalf);
    ctx.stroke();

    ctx.fillStyle = theme.textMuted;
    ctx.fillText(formatYearShort(year), x, axisY + tickLabelOffset);
  }
}

function drawCosmicMinimap() {
  const mmW = parseFloat(minimapCanvas.style.width);
  const mmH = parseFloat(minimapCanvas.style.height);
  const theme = currentTheme();
  minimapCtx.clearRect(0, 0, mmW, mmH);

  for (const era of eras) {
    const eraLogStart = yearToLog(era.start);
    const eraLogEnd = yearToLog(era.end);
    const x1 = ((eraLogStart - LOG_MIN) / LOG_RANGE) * mmW;
    const x2 = ((eraLogEnd - LOG_MIN) / LOG_RANGE) * mmW;
    minimapCtx.fillStyle = era.color + theme.eraMinimapAlpha;
    minimapCtx.fillRect(x1, 0, x2 - x1, mmH);
  }

  for (const evt of eventPositions) {
    const x = ((evt.logPos - LOG_MIN) / LOG_RANGE) * mmW;
    minimapCtx.fillStyle = theme.textMuted;
    minimapCtx.beginPath();
    minimapCtx.arc(x, mmH / 2, Math.max(1.5, 2 * uiScale), 0, Math.PI * 2);
    minimapCtx.fill();
  }

  const vpLeft = ((viewStart - LOG_MIN) / LOG_RANGE) * mmW;
  const vpRight = ((viewEnd - LOG_MIN) / LOG_RANGE) * mmW;
  minimapViewport.style.left = vpLeft + 'px';
  minimapViewport.style.width = Math.max(4, vpRight - vpLeft) + 'px';
}

// ============================================================
// Swim-lane view drawing (generic for civs, tech, science)
// ============================================================
function drawSwimView() {
  const w = parseFloat(canvas.style.width);
  const h = parseFloat(canvas.style.height);
  const state = currentSwimState();
  if (!state) {
    // Day 51: country data still downloading — the loader covers the canvas.
    ctx.clearRect(0, 0, w, h);
    return;
  }

  // For cosmic-history the view coordinates are log-space values, not years.
  // Wrap formatYearShort so tick labels convert log → year first.
  const formatFn = currentView === 'cosmic-history'
    ? (logVal) => formatYearShort(logToYear(logVal))
    : formatYearShort;

  const visibleCategories = getVisibleCategories(state);
  const visibleItems = getVisibleItems(state);

  const result = drawSwimLaneView(
    ctx, w, h,
    state.viewStart, state.viewEnd,
    state.scrollY, state.hoveredItem,
    formatFn, swimScale(),
    visibleItems, visibleCategories,
    { highlightIds: cradlesOn ? CRADLE_TIMELINE_IDS : null }
  );

  state.hitAreas = result.hitAreas;
  state.maxScrollY = Math.max(0, result.totalHeight - h + 40);

  // Minimap
  const mmW = parseFloat(minimapCanvas.style.width);
  const mmH = parseFloat(minimapCanvas.style.height);
  const vp = drawSwimLaneMinimap(
    minimapCtx, mmW, mmH,
    state.viewStart, state.viewEnd, uiScale,
    visibleItems, visibleCategories,
    state.defaults.minYear, state.defaults.maxYear
  );
  minimapViewport.style.left = vp.vpLeft + 'px';
  minimapViewport.style.width = Math.max(4, vp.vpWidth) + 'px';
}

function drawCompareView() {
  const w = parseFloat(canvas.style.width);
  const h = parseFloat(canvas.style.height);
  const theme = currentTheme();
  if (!compareShared) rebuildCompareSharedRange();
  const shared = compareShared;
  if (!shared) return;

  const layout = getCompareLayout(h);
  const stateA = resolveSwimStateForView(compareLeft);
  const stateB = resolveSwimStateForView(compareRight);
  if (!stateA || !stateB) return;

  ctx.clearRect(0, 0, w, h);

  const panels = [
    { key: 'left', viewId: compareLeft, state: stateA, box: layout.left },
    { key: 'right', viewId: compareRight, state: stateB, box: layout.right },
  ];

  for (const panel of panels) {
    const items = getVisibleItems(panel.state);
    const categories = getVisibleCategories(panel.state);
    const hovered = (compareHover.panel === panel.key) ? compareHover.item : null;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, panel.box.y, w, panel.box.h);
    ctx.clip();
    ctx.translate(0, panel.box.y);

    const result = drawSwimLaneView(
      ctx, w, panel.box.h,
      shared.viewStart, shared.viewEnd,
      compareScroll[panel.key], hovered,
      formatYearShort, swimScale(),
      items, categories,
      { clear: false, highlightIds: cradlesOn ? CRADLE_TIMELINE_IDS : null }
    );

    // Offset hit areas into full-canvas coordinates
    compareHitAreas[panel.key] = result.hitAreas.map(area => ({
      ...area,
      y: area.y + panel.box.y,
      panel: panel.key,
    }));
    compareMaxScroll[panel.key] = Math.max(0, result.totalHeight - panel.box.h + 40);

    ctx.restore();
  }

  // Divider strip with labels
  const divY = layout.left.h;
  ctx.fillStyle = theme.clipBg;
  ctx.fillRect(0, divY, w, layout.divider);
  ctx.strokeStyle = theme.axisLight || theme.axis;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, divY + 0.5);
  ctx.lineTo(w, divY + 0.5);
  ctx.moveTo(0, divY + layout.divider - 0.5);
  ctx.lineTo(w, divY + layout.divider - 0.5);
  ctx.stroke();

  const labelA = 'A · ' + getCompareViewLabel(compareLeft);
  const labelB = 'B · ' + getCompareViewLabel(compareRight);
  const midLabel = 'vs';
  const fontSize = Math.round(11 * uiScale);
  ctx.font = `600 ${fontSize}px ${currentTheme().font}`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'left';
  ctx.fillText(labelA, Math.round(12 * uiScale), divY + layout.divider / 2, w * 0.4);
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.textMuted;
  ctx.fillText(midLabel, w / 2, divY + layout.divider / 2);
  ctx.textAlign = 'right';
  ctx.fillStyle = theme.text;
  ctx.fillText(labelB, w - Math.round(12 * uiScale), divY + layout.divider / 2, w * 0.4);

  // Combined minimap (union year range, both panels' items)
  const mmW = parseFloat(minimapCanvas.style.width);
  const mmH = parseFloat(minimapCanvas.style.height);
  const allItems = [...getVisibleItems(stateA), ...getVisibleItems(stateB)];
  // Use a synthetic category list so minimap still colour-codes
  const allCats = [...getVisibleCategories(stateA)];
  for (const cat of getVisibleCategories(stateB)) {
    if (!allCats.some(c => c.id === cat.id)) allCats.push(cat);
  }
  const vp = drawSwimLaneMinimap(
    minimapCtx, mmW, mmH,
    shared.viewStart, shared.viewEnd, uiScale,
    allItems, allCats,
    shared.minYear, shared.maxYear
  );
  minimapViewport.style.left = vp.vpLeft + 'px';
  minimapViewport.style.width = Math.max(4, vp.vpWidth) + 'px';
}

// ============================================================
// Interaction — cosmic
// ============================================================
function getEventAtPos(mx, my) {
  for (const evt of eventPositions) {
    if (evt._hitX === undefined) continue;
    const dx = mx - evt._hitX;
    const dy = my - evt._hitY;
    if (dx * dx + dy * dy < evt._hitR * evt._hitR) return evt;
  }
  return null;
}

// ============================================================
// Mouse handlers
// ============================================================
canvas.addEventListener('mousedown', (e) => {
  if (currentView === 'globe' && !compareMode) return;
  isDragging = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  canvas.style.cursor = 'grabbing';

  if (compareMode) {
    const rect = canvas.getBoundingClientRect();
    const my = e.clientY - rect.top;
    const h = parseFloat(canvas.style.height);
    compareDragPanel = panelAtY(my, h);
    dragStartViewStart = compareShared.viewStart;
    dragStartScrollY = compareDragPanel ? compareScroll[compareDragPanel] : 0;
  } else if (currentView === 'cosmic') {
    dragStartViewStart = viewStart;
  } else if (currentView === 'globe') {
    return;
  } else {
    const state = currentSwimState();
    if (!state) return;
    dragStartViewStart = state.viewStart;
    dragStartScrollY = state.scrollY;
  }
});

window.addEventListener('mousemove', (e) => {
  if (currentView === 'globe' && !compareMode) return;

  if (isDragging) {
    const dx = e.clientX - dragStartX;
    const w = parseFloat(canvas.style.width);

    if (compareMode && compareShared) {
      const range = compareShared.targetEnd - compareShared.targetStart;
      const yearDx = (dx / w) * range;
      compareShared.viewStart = dragStartViewStart - yearDx;
      compareShared.viewEnd = compareShared.viewStart + range;
      compareShared.targetStart = compareShared.viewStart;
      compareShared.targetEnd = compareShared.viewEnd;
      const dy = e.clientY - dragStartY;
      if (compareDragPanel) {
        compareScroll[compareDragPanel] = Math.max(
          0,
          Math.min(compareMaxScroll[compareDragPanel], dragStartScrollY - dy)
        );
      }
    } else if (currentView === 'cosmic') {
      const logDx = (dx / w) * (viewEnd - viewStart);
      const newStart = dragStartViewStart - logDx;
      const range = viewEnd - viewStart;
      viewStart = newStart;
      viewEnd = newStart + range;
      targetViewStart = viewStart;
      targetViewEnd = viewEnd;
    } else {
      const state = currentSwimState();
      if (!state) return;
      const range = state.targetEnd - state.targetStart;
      const yearDx = (dx / w) * range;
      state.viewStart = dragStartViewStart - yearDx;
      state.viewEnd = state.viewStart + range;
      state.targetStart = state.viewStart;
      state.targetEnd = state.viewEnd;

      // Vertical scroll with drag
      const dy = e.clientY - dragStartY;
      state.scrollY = Math.max(0, Math.min(state.maxScrollY, dragStartScrollY - dy));
    }

    draw();
    return;
  }

  // Hover detection
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  if (compareMode) {
    const areas = [...compareHitAreas.left, ...compareHitAreas.right];
    const hit = areas.find(a => mx >= a.x && mx <= a.x + a.w && my >= a.y && my <= a.y + a.h);
    const item = hit ? hit.item : null;
    const panel = hit ? hit.panel : null;
    if (item !== compareHover.item || panel !== compareHover.panel) {
      compareHover = { panel, item };
      canvas.style.cursor = item ? 'pointer' : 'grab';
      if (item) {
        const tooltipX = Math.min(mx + 20, parseFloat(canvas.style.width) - 260);
        const itemStart = item.startYear !== undefined ? item.startYear : item.start;
        const itemEnd = item.endYear !== undefined ? item.endYear : item.end;
        tooltip.innerHTML = `<strong>${item.icon} ${item.name}</strong><br>${formatYear(itemStart)} — ${formatYear(itemEnd)}`;
        tooltip.style.left = tooltipX + 'px';
        tooltip.style.top = (my - 10) + 'px';
        tooltip.classList.add('visible');
      } else {
        tooltip.classList.remove('visible');
      }
      draw();
    }
  } else if (currentView === 'cosmic') {
    const evt = getEventAtPos(mx, my);
    if (evt !== hoveredEvent) {
      hoveredEvent = evt;
      canvas.style.cursor = evt ? 'pointer' : 'grab';
      if (evt) {
        tooltip.innerHTML = `<strong>${evt.title}</strong><br>${formatYear(evt.year)}`;
        tooltip.style.left = (evt._hitX + Math.round(20 * uiScale)) + 'px';
        tooltip.style.top = (evt._hitY - Math.round(10 * uiScale)) + 'px';
        tooltip.classList.add('visible');
      } else {
        tooltip.classList.remove('visible');
  closeTimelineSearchResults();
      }
      draw();
    }
  } else {
    const state = currentSwimState();
    if (!state) return;
    const item = getItemAtPos(state.hitAreas, mx, my);
    if (item !== state.hoveredItem) {
      state.hoveredItem = item;
      canvas.style.cursor = item ? 'pointer' : 'grab';
      if (item) {
        const tooltipX = Math.min(mx + 20, parseFloat(canvas.style.width) - 260);
        const itemStart = item.startYear !== undefined ? item.startYear : item.start;
        const itemEnd = item.endYear !== undefined ? item.endYear : item.end;
        tooltip.innerHTML = `<strong>${item.icon} ${item.name}</strong><br>${formatYear(itemStart)} — ${formatYear(itemEnd)}`;
        tooltip.style.left = tooltipX + 'px';
        tooltip.style.top = (my - 10) + 'px';
        tooltip.classList.add('visible');
      } else {
        tooltip.classList.remove('visible');
      }
      draw();
    }
  }
});

window.addEventListener('mouseup', () => {
  isDragging = false;
  compareDragPanel = null;
  if (currentView === 'globe' && !compareMode) return;
  if (compareMode) {
    canvas.style.cursor = compareHover.item ? 'pointer' : 'grab';
  } else if (currentView === 'cosmic') {
    canvas.style.cursor = hoveredEvent ? 'pointer' : 'grab';
  } else {
    const state = currentSwimState();
    canvas.style.cursor = state?.hoveredItem ? 'pointer' : 'grab';
  }
});

canvas.addEventListener('click', (e) => {
  if (currentView === 'globe' && !compareMode) return;
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  if (compareMode) {
    const areas = [...compareHitAreas.left, ...compareHitAreas.right];
    const hit = areas.find(a => mx >= a.x && mx <= a.x + a.w && my >= a.y && my <= a.y + a.h);
    if (hit) {
      compareSelected = { panel: hit.panel, item: hit.item };
      const item = hit.item;
      const itemStart = item.startYear !== undefined ? item.startYear : item.start;
      const itemEnd = item.endYear !== undefined ? item.endYear : item.end;
      const duration = Math.abs(itemEnd - itemStart);
      let durationStr;
      if (duration >= 1_000_000_000) durationStr = (duration / 1_000_000_000).toFixed(1) + ' billion years';
      else if (duration >= 1_000_000) durationStr = Math.round(duration / 1_000_000).toLocaleString() + ' million years';
      else durationStr = duration.toLocaleString() + ' years';
      const dateStr = formatYear(itemStart) + ' — ' + formatYear(itemEnd) + '  (' + durationStr + ')';
      showDetail(item.icon + ' ' + item.name, dateStr, item.description, item.sources);
      draw();
      syncDeepLinkUrl();
    }
  } else if (currentView === 'cosmic') {
    const evt = getEventAtPos(mx, my);
    if (evt) {
      selectedEvent = evt;
      showDetail(evt.icon + ' ' + evt.title, formatYear(evt.year), evt.description, evt.sources, {
        view: 'cosmic',
        id: evt.title,
        icon: evt.icon || '',
        name: evt.title,
        dateLabel: formatYear(evt.year),
      });
      draw();
      syncDeepLinkUrl();
    }
  } else {
    const state = currentSwimState();
    const item = getItemAtPos(state.hitAreas, mx, my);
    if (item) {
      state.selectedItem = item;
      const itemStart = item.startYear !== undefined ? item.startYear : item.start;
      const itemEnd = item.endYear !== undefined ? item.endYear : item.end;
      const duration = Math.abs(itemEnd - itemStart);
      let durationStr;
      if (duration >= 1_000_000_000) durationStr = (duration / 1_000_000_000).toFixed(1) + ' billion years';
      else if (duration >= 1_000_000) durationStr = Math.round(duration / 1_000_000).toLocaleString() + ' million years';
      else durationStr = duration.toLocaleString() + ' years';
      const dateStr = formatYear(itemStart) + ' — ' + formatYear(itemEnd) + '  (' + durationStr + ')';
      showDetail(item.icon + ' ' + item.name, dateStr, item.description, item.sources, {
        view: getDeepLinkViewParam(currentView),
        id: item.id,
        icon: item.icon || '',
        name: item.name,
        dateLabel: dateStr,
      });
      draw();
      syncDeepLinkUrl();
    }
  }
});

// ============================================================
// Wheel / zoom
// ============================================================
canvas.addEventListener('wheel', (e) => {
  if (currentView === 'globe' && !compareMode) return;
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const w = rect.width;

  if (compareMode && compareShared) {
    const mouseYear = compareShared.viewStart + (mx / w) * (compareShared.viewEnd - compareShared.viewStart);
    const zoomFactor = e.deltaY > 0 ? 1.12 : 0.89;
    const range = (compareShared.viewEnd - compareShared.viewStart) * zoomFactor;
    const clampedRange = Math.min(compareShared.yearRange * 1.2, Math.max(20, range));
    const mouseRatio = mx / w;
    compareShared.targetStart = mouseYear - clampedRange * mouseRatio;
    compareShared.targetEnd = mouseYear + clampedRange * (1 - mouseRatio);
    if (!animationId) animateZoom();
  } else if (currentView === 'cosmic') {
    const mouseLog = xToLog(mx);
    const zoomFactor = e.deltaY > 0 ? 1.15 : 0.87;
    const newRange = (viewEnd - viewStart) * zoomFactor;
    const clampedRange = Math.min(LOG_RANGE * 1.1, Math.max(LOG_RANGE * 0.0001, newRange));
    const mouseRatio = mx / w;
    targetViewStart = mouseLog - clampedRange * mouseRatio;
    targetViewEnd = mouseLog + clampedRange * (1 - mouseRatio);
    if (!animationId) animateZoom();
  } else {
    const state = currentSwimState();
    const mouseYear = state.viewStart + (mx / w) * (state.viewEnd - state.viewStart);
    const zoomFactor = e.deltaY > 0 ? 1.12 : 0.89;
    const range = (state.viewEnd - state.viewStart) * zoomFactor;
    const minRange = currentView === 'cosmic-history' ? state.defaults.yearRange * 0.0001 : 20;
    const clampedRange = Math.min(state.defaults.yearRange * 1.2, Math.max(minRange, range));
    const mouseRatio = mx / w;
    state.targetStart = mouseYear - clampedRange * mouseRatio;
    state.targetEnd = mouseYear + clampedRange * (1 - mouseRatio);
    if (!animationId) animateZoom();
  }
}, { passive: false });

// ============================================================
// Smooth zoom animation
// ============================================================
function animateZoom() {
  const lerp = 0.25;

  if (compareMode && compareShared) {
    const shared = compareShared;
    shared.viewStart += (shared.targetStart - shared.viewStart) * lerp;
    shared.viewEnd += (shared.targetEnd - shared.viewEnd) * lerp;
    const done = Math.abs(shared.viewStart - shared.targetStart) < 0.5 && Math.abs(shared.viewEnd - shared.targetEnd) < 0.5;
    if (done) {
      shared.viewStart = shared.targetStart;
      shared.viewEnd = shared.targetEnd;
    }
    draw();
    if (!done) {
      animationId = requestAnimationFrame(animateZoom);
    } else {
      animationId = null;
    }
  } else if (currentView === 'cosmic') {
    viewStart += (targetViewStart - viewStart) * lerp;
    viewEnd += (targetViewEnd - viewEnd) * lerp;
    const done = Math.abs(viewStart - targetViewStart) < 0.0001 && Math.abs(viewEnd - targetViewEnd) < 0.0001;
    if (done) {
      viewStart = targetViewStart;
      viewEnd = targetViewEnd;
    }
    draw();
    if (!done) {
      animationId = requestAnimationFrame(animateZoom);
    } else {
      animationId = null;
    }
  } else {
    const state = currentSwimState();
    state.viewStart += (state.targetStart - state.viewStart) * lerp;
    state.viewEnd += (state.targetEnd - state.viewEnd) * lerp;
    // Use tighter threshold for log-space views (cosmic-history range is ~10, not ~5000)
    const epsilon = currentView === 'cosmic-history' ? 0.0001 : 0.5;
    const done = Math.abs(state.viewStart - state.targetStart) < epsilon && Math.abs(state.viewEnd - state.targetEnd) < epsilon;
    if (done) {
      state.viewStart = state.targetStart;
      state.viewEnd = state.targetEnd;
    }
    draw();
    if (!done) {
      animationId = requestAnimationFrame(animateZoom);
    } else {
      animationId = null;
    }
  }
}

// ============================================================
// Touch support
// ============================================================
let touchStartDist = 0;
let touchStartMid = 0;
let touchStartViewStart = 0;
let touchStartViewEnd = 0;
let touchGestureLock = null; // 'horizontal' | 'vertical' | null
const TOUCH_LOCK_THRESHOLD = 8;

canvas.addEventListener('touchstart', (e) => {
  if (currentView === 'globe' && !compareMode) return;
  touchGestureLock = null;
  hideGestureHint();
  if (e.touches.length === 1) {
    isDragging = true;
    dragStartX = e.touches[0].clientX;
    dragStartY = e.touches[0].clientY;
    if (compareMode && compareShared) {
      const rect = canvas.getBoundingClientRect();
      const my = e.touches[0].clientY - rect.top;
      const h = parseFloat(canvas.style.height);
      compareDragPanel = panelAtY(my, h);
      dragStartViewStart = compareShared.viewStart;
      dragStartScrollY = compareDragPanel ? compareScroll[compareDragPanel] : 0;
    } else if (currentView === 'cosmic') {
      dragStartViewStart = viewStart;
    } else if (currentView === 'globe') {
      return;
    } else {
      const state = currentSwimState();
      if (!state) return;
      dragStartViewStart = state.viewStart;
      dragStartScrollY = state.scrollY;
    }
  } else if (e.touches.length === 2) {
    isDragging = false;
    touchStartDist = Math.abs(e.touches[0].clientX - e.touches[1].clientX);
    touchStartMid = (e.touches[0].clientX + e.touches[1].clientX) / 2;
    if (compareMode && compareShared) {
      touchStartViewStart = compareShared.viewStart;
      touchStartViewEnd = compareShared.viewEnd;
    } else if (currentView === 'cosmic') {
      touchStartViewStart = viewStart;
      touchStartViewEnd = viewEnd;
    } else {
      const state = currentSwimState();
      touchStartViewStart = state.viewStart;
      touchStartViewEnd = state.viewEnd;
    }
  }
}, { passive: true });

canvas.addEventListener('touchmove', (e) => {
  if (currentView === 'globe' && !compareMode) return;
  e.preventDefault();

  if (e.touches.length === 1 && isDragging) {
    const dx = e.touches[0].clientX - dragStartX;
    const dy = e.touches[0].clientY - dragStartY;
    const w = parseFloat(canvas.style.width);

    if (!touchGestureLock && Math.hypot(dx, dy) > TOUCH_LOCK_THRESHOLD) {
      touchGestureLock = Math.abs(dx) >= Math.abs(dy) ? 'horizontal' : 'vertical';
    }

    if (compareMode && compareShared) {
      const range = compareShared.targetEnd - compareShared.targetStart;
      if (touchGestureLock !== 'vertical') {
        const yearDx = (dx / w) * range;
        compareShared.viewStart = dragStartViewStart - yearDx;
        compareShared.viewEnd = compareShared.viewStart + range;
        compareShared.targetStart = compareShared.viewStart;
        compareShared.targetEnd = compareShared.viewEnd;
      }
      if (touchGestureLock !== 'horizontal' && compareDragPanel) {
        compareScroll[compareDragPanel] = Math.max(
          0,
          Math.min(compareMaxScroll[compareDragPanel], dragStartScrollY - dy)
        );
      }
    } else if (currentView === 'cosmic') {
      const logDx = (dx / w) * (viewEnd - viewStart);
      const newStart = dragStartViewStart - logDx;
      const range = viewEnd - viewStart;
      viewStart = newStart;
      viewEnd = newStart + range;
      targetViewStart = viewStart;
      targetViewEnd = viewEnd;
    } else {
      const state = currentSwimState();
      if (!state) return;
      const range = state.targetEnd - state.targetStart;

      if (touchGestureLock !== 'vertical') {
        const yearDx = (dx / w) * range;
        state.viewStart = dragStartViewStart - yearDx;
        state.viewEnd = state.viewStart + range;
        state.targetStart = state.viewStart;
        state.targetEnd = state.viewEnd;
      }

      if (touchGestureLock !== 'horizontal') {
        state.scrollY = Math.max(0, Math.min(state.maxScrollY, dragStartScrollY - dy));
      }
    }
    draw();
  } else if (e.touches.length === 2) {
    const dist = Math.abs(e.touches[0].clientX - e.touches[1].clientX);
    const scale = touchStartDist / dist;
    const rect = canvas.getBoundingClientRect();
    const mid = touchStartMid - rect.left;
    const w = rect.width;

    if (compareMode && compareShared) {
      const mouseYear = touchStartViewStart + (mid / w) * (touchStartViewEnd - touchStartViewStart);
      const origRange = touchStartViewEnd - touchStartViewStart;
      const newRange = Math.min(compareShared.yearRange * 1.2, Math.max(20, origRange * scale));
      const mouseRatio = mid / w;
      compareShared.viewStart = mouseYear - newRange * mouseRatio;
      compareShared.viewEnd = mouseYear + newRange * (1 - mouseRatio);
      compareShared.targetStart = compareShared.viewStart;
      compareShared.targetEnd = compareShared.viewEnd;
    } else if (currentView === 'cosmic') {
      const mouseLog = touchStartViewStart + (mid / w) * (touchStartViewEnd - touchStartViewStart);
      const origRange = touchStartViewEnd - touchStartViewStart;
      const newRange = Math.min(LOG_RANGE * 1.1, Math.max(LOG_RANGE * 0.0001, origRange * scale));
      const mouseRatio = mid / w;
      viewStart = mouseLog - newRange * mouseRatio;
      viewEnd = mouseLog + newRange * (1 - mouseRatio);
      targetViewStart = viewStart;
      targetViewEnd = viewEnd;
    } else {
      const state = currentSwimState();
      const mouseYear = touchStartViewStart + (mid / w) * (touchStartViewEnd - touchStartViewStart);
      const origRange = touchStartViewEnd - touchStartViewStart;
      const touchMinRange = currentView === 'cosmic-history' ? state.defaults.yearRange * 0.0001 : 20;
      const newRange = Math.min(state.defaults.yearRange * 1.2, Math.max(touchMinRange, origRange * scale));
      const mouseRatio = mid / w;
      state.viewStart = mouseYear - newRange * mouseRatio;
      state.viewEnd = mouseYear + newRange * (1 - mouseRatio);
      state.targetStart = state.viewStart;
      state.targetEnd = state.viewEnd;
    }
    draw();
  }
}, { passive: false });

canvas.addEventListener('touchend', () => {
  isDragging = false;
  touchGestureLock = null;
  compareDragPanel = null;
});

// ============================================================
// Detail panel
// ============================================================
function clearDetailSources() {
  const wrap = document.getElementById('detail-sources');
  const list = document.getElementById('detail-sources-list');
  if (list) list.innerHTML = '';
  if (wrap) {
    wrap.classList.add('hidden');
    wrap.hidden = true;
  }
}

function renderDetailSources(sources) {
  const wrap = document.getElementById('detail-sources');
  const list = document.getElementById('detail-sources-list');
  if (!wrap || !list) return;

  list.innerHTML = '';
  const entries = Array.isArray(sources)
    ? sources.filter((s) => s && typeof s.title === 'string' && typeof s.url === 'string' && /^https?:\/\//i.test(s.url))
    : [];

  if (entries.length === 0) {
    wrap.classList.add('hidden');
    wrap.hidden = true;
    return;
  }

  for (const source of entries) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = source.url;
    a.textContent = source.title;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    li.appendChild(a);
    list.appendChild(li);
  }

  wrap.classList.remove('hidden');
  wrap.hidden = false;
}

// Context for the open detail panel (used by bookmarks)
let detailContext = null;

function clearDetailRelated() {
  for (const [w, l] of [['detail-related', 'detail-related-list'], ['detail-globe', 'detail-globe-list']]) {
    const wrap = document.getElementById(w);
    const list = document.getElementById(l);
    if (list) list.innerHTML = '';
    if (wrap) {
      wrap.classList.add('hidden');
      wrap.hidden = true;
    }
  }
}

// Day 65 — timeline → globe: a timeline item's detail lists the globe shapes and pinned events
// that belong to it ("On the globe"); a tap opens the globe at that year, there. The table is
// built by scripts/build-data.mjs and loaded the first time a timeline detail opens.
let globeLinksPromise = null;
function loadGlobeLinks() {
  if (!globeLinksPromise) {
    globeLinksPromise = import('./generated/globe-links.json').then((m) => m.default || m, (err) => {
      globeLinksPromise = null;
      throw err;
    });
  }
  return globeLinksPromise;
}

function renderDetailGlobeLinks(context) {
  const wrap = document.getElementById('detail-globe');
  const list = document.getElementById('detail-globe-list');
  if (!wrap || !list) return;
  list.innerHTML = '';
  wrap.classList.add('hidden');
  wrap.hidden = true;
  if (!context?.id || context.view === 'globe' || String(context.kind || '').startsWith('globe')) return;
  const key = context.view === 'cosmic' ? `event:${context.id}` : context.id;
  loadGlobeLinks().then((links) => {
    if (detailContext !== context) return;
    const entries = (links[key] || []).slice(0, 10);
    if (!entries.length) return;
    for (const link of entries) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'detail-related-link';
      btn.textContent = link.e ? `🌍 ${link.n}` : `📍 ${link.p}`;
      const hint = document.createElement('span');
      hint.className = 'detail-related-view';
      hint.textContent = `Globe · ${formatGlobeYear(link.y)}`;
      btn.append(' ', hint);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        goToGlobeLink(link);
      });
      li.appendChild(btn);
      list.appendChild(li);
    }
    wrap.classList.remove('hidden');
    wrap.hidden = false;
  }).catch(() => {});
}

// Cradles of civilisation view (src/cradles.js; state `cradlesOn` near the top): off unless chosen
// from the key, the toolbar or `?cradles=1`. On, it lights the cradles' existing shapes in gold on the globe (others dimmed),
// gives their timeline items a gold edge, and opens a panel with dates, sources and jumps.
function syncCradlesToggleUI() {
  document.querySelectorAll('.globe-legend-item[data-cradles], #cradles-toggle').forEach((btn) => {
    btn.setAttribute('aria-pressed', cradlesOn ? 'true' : 'false');
    btn.classList.toggle('is-active', cradlesOn && btn.id === 'cradles-toggle');
    if (btn.matches('.globe-legend-item')) btn.title = cradlesOn ? 'Hide the cradles of civilisation' : 'Show the cradles of civilisation';
  });
}
function setCradlesOn(on, { syncUrl = true } = {}) {
  const next = Boolean(on);
  if (!cradlesPanel) cradlesPanel = initCradlesPanel({
    onClose: () => setCradlesOn(false),
    onGlobe: (c) => goToGlobeLink({ y: c.go.year, lat: c.go.lat, lng: c.go.lng, a: c.go.alt }),
    onTimeline: (c) => jumpToRelatedTimelineItem(c.timeline.view, c.timeline.id),
  });
  if (next === cradlesOn) return;
  cradlesPanel.setOpen(next);
  cradlesOn = next;
  globeSet('setGlobeHighlight', cradlesOn ? cradleHighlightSpec() : null);
  syncCradlesToggleUI();
  draw();
  if (syncUrl) syncDeepLinkUrl();
}
document.querySelectorAll('.globe-legend-item[data-cradles], #cradles-toggle').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setCradlesOn(!cradlesOn);
  });
});

function goToGlobeLink(link) {
  if (currentView !== 'globe') switchView('globe');
  setGlobeYear(link.y, { syncUrl: false });
  globeSet('flyGlobeTo', link.lat, link.lng, link.a);
  if (link.e) selectGlobeEntity(link.e, { syncUrl: true, openDetail: true });
  syncDeepLinkUrl();
}

/**
 * Render clickable “Related on timeline” links for resolved catalogue items.
 * @param {{ id: string, name: string, icon?: string, view: string }[]} items
 */
function renderDetailRelated(items) {
  const wrap = document.getElementById('detail-related');
  const list = document.getElementById('detail-related-list');
  if (!wrap || !list) return;
  list.innerHTML = '';
  const entries = Array.isArray(items) ? items.filter((i) => i && i.id && i.view && i.name) : [];
  if (!entries.length) {
    wrap.classList.add('hidden');
    wrap.hidden = true;
    return;
  }
  for (const item of entries) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'detail-related-link';
    btn.textContent = (item.icon ? item.icon + ' ' : '') + item.name;
    const viewHint = document.createElement('span');
    viewHint.className = 'detail-related-view';
    viewHint.textContent = viewLabelForParam(item.view);
    btn.appendChild(document.createTextNode(' '));
    btn.appendChild(viewHint);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      jumpToRelatedTimelineItem(item.view, item.id);
    });
    li.appendChild(btn);
    list.appendChild(li);
  }
  wrap.classList.remove('hidden');
  wrap.hidden = false;
}

function showDetail(title, date, description, sources, context = null) {
  document.getElementById('detail-title').textContent = title;
  document.getElementById('detail-date').textContent = date;
  document.getElementById('detail-description').textContent = description;
  renderDetailConfidence(context?.confidence || null);
  renderDetailSources(sources);
  renderDetailRelated(context?.relatedItems || []);
  detailContext = context;
  renderDetailGlobeLinks(context);
  updateDetailBookmarkButton();
  document.getElementById('event-detail').classList.remove('hidden');
}

/** Day 44: "How sure" line in the detail panel for globe shapes (level, why, how it is drawn). */
function renderDetailConfidence(conf) {
  const el = document.getElementById('detail-confidence');
  if (!el) return;
  el.replaceChildren();
  if (!conf || !CONFIDENCE_LABEL[conf.level]) {
    el.classList.add('hidden');
    return;
  }
  const badge = document.createElement('span');
  badge.className = `detail-confidence-badge is-${conf.level}`;
  badge.textContent = CONFIDENCE_LABEL[conf.level];
  const lead = document.createElement('span');
  lead.className = 'detail-confidence-lead';
  lead.textContent = 'How sure: ';
  const reason = document.createElement('span');
  reason.className = 'detail-confidence-reason';
  reason.textContent = ` ${conf.reason}`;
  const drawn = document.createElement('span');
  drawn.className = 'detail-confidence-drawn';
  drawn.textContent = conf.drawnSentence ? ` ${conf.drawnSentence}` : ` Drawn with a ${CONFIDENCE_DRAWING[conf.level]}.`;
  el.append(lead, badge, reason, drawn);
  el.classList.remove('hidden');
}

function hideDetailPanel() {
  document.getElementById('event-detail').classList.add('hidden');
  clearDetailSources();
  clearDetailRelated();
  detailContext = null;
  updateDetailBookmarkButton();
  selectedEvent = null;
  for (const key of Object.keys(swimStates)) {
    if (swimStates[key]) swimStates[key].selectedItem = null;
  }
  if (selectedGlobeEntityId) {
    clearGlobeEntitySelection({ syncUrl: true, closeDetail: false });
  }
}

document.getElementById('detail-close').addEventListener('click', () => {
  hideDetailPanel();
  draw();
  syncDeepLinkUrl();
});

// ============================================================
// View toggle
// ============================================================
const viewSelect = document.getElementById('view-select');
const activeViewLabel = document.getElementById('active-view-label');
const countriesOption = viewSelect.querySelector('option[value="countries"]');
const COUNTRIES_SENTINEL_LABEL = 'Countries...';

// Keep header context + Countries... sentinel in sync with currentView.
function setActiveViewLabelContent(country) {
  if (!activeViewLabel) return;

  // Country views are nested under Countries — show parent › child hierarchy.
  if (country) {
    activeViewLabel.replaceChildren();
    const parent = document.createElement('span');
    parent.className = 'active-view-parent';
    parent.textContent = 'Countries';
    const sep = document.createElement('span');
    sep.className = 'active-view-sep';
    sep.setAttribute('aria-hidden', 'true');
    sep.textContent = '›';
    const child = document.createElement('span');
    child.className = 'active-view-child';
    child.textContent = country.flag + ' ' + country.name;
    activeViewLabel.append(parent, sep, child);
    activeViewLabel.setAttribute('aria-label', 'Viewing Countries, ' + country.name);
    return;
  }

  activeViewLabel.removeAttribute('aria-label');
  activeViewLabel.textContent = getCurrentViewLabel();
}

function updateActiveViewChrome() {
  if (compareMode) {
    if (activeViewLabel) {
      activeViewLabel.replaceChildren();
      const parent = document.createElement('span');
      parent.className = 'active-view-parent';
      parent.textContent = 'Compare';
      const sep = document.createElement('span');
      sep.className = 'active-view-sep';
      sep.setAttribute('aria-hidden', 'true');
      sep.textContent = '›';
      const child = document.createElement('span');
      child.className = 'active-view-child';
      child.textContent = getCompareViewLabel(compareLeft) + ' vs ' + getCompareViewLabel(compareRight);
      activeViewLabel.append(parent, sep, child);
      activeViewLabel.setAttribute(
        'aria-label',
        'Comparing ' + getCompareViewLabel(compareLeft) + ' and ' + getCompareViewLabel(compareRight)
      );
    }
    return;
  }

  const country = COUNTRY_REGISTRY.find(c => c.id === currentView);
  setActiveViewLabelContent(country);

  if (countriesOption) {
    countriesOption.textContent = country
      ? ('Countries › ' + country.flag + ' ' + country.name)
      : COUNTRIES_SENTINEL_LABEL;
  }

  // Country views have no dedicated <option>; map them onto the sentinel.
  const isCountry = Boolean(country);
  viewSelect.value = isCountry ? 'countries' : currentView;
  syncModeSwitch();
}

// Day 47 — Timeline / Globe mode switch (top left). "Timeline" returns to the last
// non-globe view (any topic or country timeline); the view select keeps every view.
// `var` (not let/const): syncModeSwitch can run from updateActiveViewChrome before this line.
var lastTimelineView = 'cosmic';

function syncModeSwitch() {
  if (currentView !== 'globe') lastTimelineView = currentView;
  const mode = currentView === 'globe' ? 'globe' : 'timeline';
  document.querySelectorAll('.mode-switch-btn').forEach((b) => {
    const on = b.dataset.mode === mode;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.classList.toggle('is-active', on);
  });
  document.documentElement.dataset.mode = mode;
}

document.querySelectorAll('.mode-switch-btn').forEach((b) =>
  b.addEventListener('click', () => {
    const want = b.dataset.mode;
    if (want === 'globe') {
      if (currentView !== 'globe') switchView('globe');
      return;
    }
    if (currentView !== 'globe' && !compareMode) return;
    const target = lastTimelineView && lastTimelineView !== 'globe' ? lastTimelineView : 'cosmic';
    if (COUNTRY_REGISTRY.some((c) => c.id === target)) selectCountry(target);
    else switchView(target);
  }),
);

// Set the select to the correct option after picker closes.
// When a country is active, currentView is e.g. 'us' which has no <option>,
// so we map it back to the 'countries' sentinel option.
function resetSelectAfterPickerClose() {
  updateActiveViewChrome();
}

function switchView(view) {
  // 'countries' is a sentinel — open the picker rather than switch view
  if (view === 'countries') {
    openCountryPicker();
    viewSelect.value = 'countries'; // keep select showing "Countries..." while picker is open
    return;
  }

  if (compareMode) {
    exitCompareMode({ restoreView: false });
  }

  const prevView = currentView;
  const syncedYear = !_syncingFromUrl
    ? (view === 'globe' && prevView !== 'globe'
      ? getActiveTimelineYear()
      : (view !== 'globe' && prevView === 'globe' ? globeYear : null))
    : null;

  if (view === 'globe' && prevView !== 'globe' && Number.isFinite(syncedYear)) {
    setGlobeYear(syncedYear, { syncUrl: false });
    ensureScrubWindowContains(globeYear);
  }

  currentView = view;
  eraNav.style.display = view === 'cosmic' ? 'flex' : 'none';
  setGlobeModeActive(view === 'globe');

  if (view !== 'globe' && prevView === 'globe' && Number.isFinite(syncedYear)) {
    centerTimelineOnYear(syncedYear);
  }
  updateActiveViewChrome();

  // Close detail panel on switch
  document.getElementById('event-detail').classList.add('hidden');
  clearDetailSources();
  clearDetailRelated();
  detailContext = null;
  updateDetailBookmarkButton();
  tooltip.classList.remove('visible');
  closeTimelineSearchResults();
  closeFiltersPanel();
  closeBookmarksPanel();
  if (timelineSearch) timelineSearch.value = '';
  hoveredEvent = null;
  selectedEvent = null;
  // Clear hovered/selected in all swim-lane states
  for (const key of Object.keys(swimStates)) {
    swimStates[key].hoveredItem = null;
    swimStates[key].selectedItem = null;
  }
  clearGlobeEntitySelection({ syncUrl: false, closeDetail: false });

  updateFiltersUI();
  draw();
  syncDeepLinkUrl();
  afterTimelineSwitch();
}

// ── View select ──────────────────────────────────────────────
// We need to handle two cases cleanly:
//   A) User picks "Countries..." when a different view is active → open picker
//   B) User re-opens the country sentinel when a country is already active
//      (select value stays 'countries', label shows e.g. 🇯🇵 Japan) → no
//      'change' fires, must detect re-click
//
// We also need the document-level click handler that closes the picker on
// outside clicks to NOT fire for the very same click that opens it.
// We use a flag `_suppressNextDocClick` set during mousedown, cleared after
// the event cycle, to swallow that one document click.

let _prevSelectValue = viewSelect.value; // track what was selected before
let _suppressNextDocClick = false;

viewSelect.addEventListener('mousedown', () => {
  _prevSelectValue = viewSelect.value;
  // If picker is about to be opened by this interaction, suppress the
  // document click that would immediately close it again.
  if (_prevSelectValue === 'countries' || true) {
    // Suppress unconditionally — we only open the picker from 'change' or
    // re-click logic below, so suppressing one doc-click is always safe.
    _suppressNextDocClick = true;
    setTimeout(() => { _suppressNextDocClick = false; }, 300);
  }
});

viewSelect.addEventListener('change', (e) => {
  const newVal = e.target.value;
  if (newVal === 'countries') {
    // Close any currently-open picker first, then re-open it fresh
    closeCountryPicker();
    openCountryPicker();
  } else {
    // Switching to a real view — close picker if open, then switch
    closeCountryPicker();
    switchView(newVal);
  }
  _prevSelectValue = newVal;
});

// Handle the re-click case: sentinel value is already 'countries' (whether
// labeled Countries... or a selected country), so no 'change' fires.
viewSelect.addEventListener('click', () => {
  if (_prevSelectValue === 'countries' && viewSelect.value === 'countries') {
    // Re-click on country sentinel — open picker if closed
    if (countryPicker.classList.contains('hidden')) {
      openCountryPicker();
    }
    // (if already open, leave it open — user just clicked the select again)
  }
});

// ============================================================
// Current-view search
// ============================================================
function getCurrentViewLabel() {
  if (compareMode) {
    return 'Compare › ' + getCompareViewLabel(compareLeft) + ' vs ' + getCompareViewLabel(compareRight);
  }
  const country = COUNTRY_REGISTRY.find(c => c.id === currentView);
  if (country) return 'Countries › ' + country.flag + ' ' + country.name;
  const option = viewSelect.querySelector(`option[value="${currentView}"]`);
  return option ? option.textContent : 'Timeline';
}

function normalizeSearchText(value) {
  return String(value || '').toLowerCase().trim();
}

function getSearchableItems() {
  if (compareMode) {
    const results = [];
    for (const side of ['left', 'right']) {
      const viewId = side === 'left' ? compareLeft : compareRight;
      const state = resolveSwimStateForView(viewId);
      if (!state) continue;
      const categoryName = new Map(state.categories.map(c => [c.id, c.name]));
      const viewLabel = getCompareViewLabel(viewId);
      for (const item of getVisibleItems(state)) {
        const start = item.startYear !== undefined ? item.startYear : item.start;
        const end = item.endYear !== undefined ? item.endYear : item.end;
        const category = categoryName.get(item.region) || item.region;
        results.push({
          type: 'compare',
          id: item.id,
          panel: side,
          title: item.icon + ' ' + item.name,
          subtitle: `${formatYear(start)} — ${formatYear(end)} · ${viewLabel} · ${category}`,
          haystack: [item.name, item.description, category, item.id, viewLabel, formatYear(start), formatYear(end)].join(' '),
          item,
        });
      }
    }
    return results;
  }

  if (currentView === 'globe') {
    return [];
  }

  if (currentView === 'cosmic') {
    return events.map(evt => ({
      type: 'cosmic',
      id: evt.title,
      title: evt.icon + ' ' + evt.title,
      subtitle: formatYear(evt.year) + ' · ' + evt.era,
      haystack: [evt.title, evt.description, evt.era, formatYear(evt.year)].join(' '),
      item: evt,
    }));
  }

  const state = currentSwimState();
  if (!state) return [];
  const categoryName = new Map(state.categories.map(c => [c.id, c.name]));
  return getVisibleItems(state).map(item => {
    const start = item.startYear !== undefined ? item.startYear : item.start;
    const end = item.endYear !== undefined ? item.endYear : item.end;
    const category = categoryName.get(item.region) || item.region;
    return {
      type: 'swim',
      id: item.id,
      title: item.icon + ' ' + item.name,
      subtitle: `${formatYear(start)} — ${formatYear(end)} · ${category}`,
      haystack: [item.name, item.description, category, item.id, formatYear(start), formatYear(end)].join(' '),
      item,
    };
  });
}

function positionTimelineSearchResults() {
  if (!timelineSearch || !timelineSearchResults || timelineSearchResults.classList.contains('hidden')) return;
  const isMobile = window.matchMedia('(max-width: 640px)').matches;
  if (isMobile) {
    // CSS bottom sheet; clear desktop inline offsets so media rules win.
    timelineSearchResults.style.left = '';
    timelineSearchResults.style.top = '';
    timelineSearchResults.style.bottom = '';
    timelineSearchResults.style.width = '';
    timelineSearchResults.style.maxHeight = '';
    return;
  }
  timelineSearchResults.style.bottom = '';
  const rect = timelineSearch.getBoundingClientRect();
  const margin = 10;
  const width = Math.min(Math.max(rect.width, 280), window.innerWidth - margin * 2);
  const left = Math.min(Math.max(margin, rect.left), window.innerWidth - width - margin);
  timelineSearchResults.style.left = left + 'px';
  timelineSearchResults.style.top = (rect.bottom + 6) + 'px';
  timelineSearchResults.style.width = width + 'px';
  timelineSearchResults.style.maxHeight = Math.max(160, window.innerHeight - rect.bottom - 22) + 'px';
}

function renderTimelineSearchResults() {
  if (!timelineSearch || !timelineSearchResults) return;
  const query = normalizeSearchText(timelineSearch.value);
  timelineSearchResults.innerHTML = '';
  if (query.length < 2) {
    closeTimelineSearchResults();
    return;
  }

  const terms = query.split(/\s+/).filter(Boolean);
  const results = getSearchableItems()
    .map(result => {
      const haystack = normalizeSearchText(result.haystack);
      const title = normalizeSearchText(result.title);
      let score = 0;
      for (const term of terms) {
        if (title.includes(term)) score += 3;
        if (haystack.includes(term)) score += 1;
      }
      return { ...result, score };
    })
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, 8);

  if (results.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'timeline-search-empty';
    empty.textContent = `No matches in ${getCurrentViewLabel()}`;
    timelineSearchResults.appendChild(empty);
  } else {
    for (const result of results) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'timeline-search-result';
      button.setAttribute('role', 'option');
      button.innerHTML = `<strong>${result.title}</strong><span>${result.subtitle}</span>`;
      button.addEventListener('click', () => selectSearchResult(result));
      timelineSearchResults.appendChild(button);
    }
  }

  timelineSearchResults.classList.remove('hidden');
  positionTimelineSearchResults();
}

function closeTimelineSearchResults() {
  if (timelineSearchResults) timelineSearchResults.classList.add('hidden');
}

function selectSearchResult(result) {
  if (!timelineSearch) return;
  timelineSearch.value = '';
  closeTimelineSearchResults();
  applyItemFocus(result);
  syncDeepLinkUrl();
}

if (timelineSearch) {
  timelineSearch.addEventListener('input', renderTimelineSearchResults);
  timelineSearch.addEventListener('focus', renderTimelineSearchResults);
  timelineSearch.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      timelineSearch.value = '';
      closeTimelineSearchResults();
      timelineSearch.blur();
    }
    if (e.key === 'Enter') {
      const first = timelineSearchResults && timelineSearchResults.querySelector('.timeline-search-result');
      if (first) first.click();
    }
  });
}

document.addEventListener('click', (e) => {
  if (!timelineSearchResults || !timelineSearch) return;
  const wrap = document.getElementById('timeline-search-wrap');
  if (wrap && !wrap.contains(e.target)) closeTimelineSearchResults();
});

// ============================================================
// Zoom controls
// ============================================================
document.getElementById('zoom-in').addEventListener('click', () => {
  if (compareMode && compareShared) {
    const mid = (compareShared.viewStart + compareShared.viewEnd) / 2;
    const range = (compareShared.viewEnd - compareShared.viewStart) * 0.5;
    compareShared.targetStart = mid - range / 2;
    compareShared.targetEnd = mid + range / 2;
  } else if (currentView === 'cosmic') {
    const mid = (viewStart + viewEnd) / 2;
    const range = (viewEnd - viewStart) * 0.5;
    targetViewStart = mid - range / 2;
    targetViewEnd = mid + range / 2;
  } else {
    const state = currentSwimState();
    const mid = (state.viewStart + state.viewEnd) / 2;
    const range = (state.viewEnd - state.viewStart) * 0.5;
    state.targetStart = mid - range / 2;
    state.targetEnd = mid + range / 2;
  }
  if (!animationId) animateZoom();
});

document.getElementById('zoom-out').addEventListener('click', () => {
  if (compareMode && compareShared) {
    const mid = (compareShared.viewStart + compareShared.viewEnd) / 2;
    const range = (compareShared.viewEnd - compareShared.viewStart) * 2;
    const clampedRange = Math.min(compareShared.yearRange * 1.2, range);
    compareShared.targetStart = mid - clampedRange / 2;
    compareShared.targetEnd = mid + clampedRange / 2;
  } else if (currentView === 'cosmic') {
    const mid = (viewStart + viewEnd) / 2;
    const range = (viewEnd - viewStart) * 2;
    const clampedRange = Math.min(LOG_RANGE * 1.1, range);
    targetViewStart = mid - clampedRange / 2;
    targetViewEnd = mid + clampedRange / 2;
  } else {
    const state = currentSwimState();
    const mid = (state.viewStart + state.viewEnd) / 2;
    const range = (state.viewEnd - state.viewStart) * 2;
    const clampedRange = Math.min(state.defaults.yearRange * 1.2, range);
    state.targetStart = mid - clampedRange / 2;
    state.targetEnd = mid + clampedRange / 2;
  }
  if (!animationId) animateZoom();
});

document.getElementById('zoom-fit').addEventListener('click', () => {
  if (compareMode && compareShared) {
    compareShared.targetStart = compareShared.minYear;
    compareShared.targetEnd = compareShared.maxYear;
    compareScroll.left = 0;
    compareScroll.right = 0;
  } else if (currentView === 'cosmic') {
    targetViewStart = LOG_MIN_PADDED;
    targetViewEnd = LOG_MAX_PADDED;
  } else {
    const state = currentSwimState();
    state.targetStart = state.defaults.startYear;
    state.targetEnd = state.defaults.endYear;
    state.scrollY = 0;
  }
  if (!animationId) animateZoom();
});

// ============================================================
// Era navigation (cosmic view only)
// ============================================================
for (const era of eras) {
  const btn = document.createElement('button');
  btn.className = 'era-btn';
  btn.textContent = era.name;
  btn.style.setProperty('--era-color', era.color);
  btn.addEventListener('click', () => {
    const eraLogStart = yearToLog(era.start);
    const eraLogEnd = yearToLog(era.end);
    const padding = (eraLogEnd - eraLogStart) * 0.1;
    targetViewStart = eraLogStart - padding;
    targetViewEnd = eraLogEnd + padding;
    if (!animationId) animateZoom();
  });
  eraNav.appendChild(btn);
}

// ============================================================
// Minimap click
// ============================================================
document.getElementById('minimap').addEventListener('click', (e) => {
  const rect = document.getElementById('minimap').getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const mmW = rect.width;

  if (compareMode && compareShared) {
    const clickYear = minimapClickToYear(mx, mmW, compareShared.minYear, compareShared.maxYear);
    const range = compareShared.viewEnd - compareShared.viewStart;
    compareShared.targetStart = clickYear - range / 2;
    compareShared.targetEnd = clickYear + range / 2;
  } else if (currentView === 'cosmic') {
    const clickLog = LOG_MIN + (mx / mmW) * LOG_RANGE;
    const range = viewEnd - viewStart;
    targetViewStart = clickLog - range / 2;
    targetViewEnd = clickLog + range / 2;
  } else {
    const state = currentSwimState();
    const clickYear = minimapClickToYear(mx, mmW, state.defaults.minYear, state.defaults.maxYear);
    const range = state.viewEnd - state.viewStart;
    state.targetStart = clickYear - range / 2;
    state.targetEnd = clickYear + range / 2;
  }
  if (!animationId) animateZoom();
});

// ============================================================
// Country picker
// ============================================================
const countryPicker = document.getElementById('country-picker');
const countrySearch = document.getElementById('country-search');
const countryList = document.getElementById('country-list');
const countryPickerClose = document.getElementById('country-picker-close');

function buildCountryList() {
  countryList.innerHTML = '';
  for (const country of COUNTRY_REGISTRY) {
    const li = document.createElement('li');
    li.dataset.id = country.id;
    li.setAttribute('role', 'option');
    li.textContent = country.flag + '\u00A0' + country.name;
    li.addEventListener('click', () => selectCountry(country.id));
    countryList.appendChild(li);
  }
}

function openCountryPicker() {
  // Position the picker just below the controls bar (fixed to viewport)
  const controlsEl = document.getElementById('controls');
  const rect = controlsEl.getBoundingClientRect();
  countryPicker.style.top = (rect.bottom + 4) + 'px';
  countryPicker.style.left = Math.max(8, rect.left + 20) + 'px';
  countryPicker.classList.remove('hidden');
  countrySearch.value = '';
  filterCountryList('');
  updateCountryActiveState();
  requestAnimationFrame(() => countrySearch.focus());
}

function closeCountryPicker() {
  countryPicker.classList.add('hidden');
  countrySearch.value = '';
}

function selectCountry(countryId) {
  closeCountryPicker();
  if (compareMode) exitCompareMode({ restoreView: false });
  const leavingGlobeYear = currentView === 'globe' && !_syncingFromUrl ? globeYear : null;
  const existingState = swimStates[countryId];
  getOrCreateCountryState(countryId, () => {
    if (leavingGlobeYear != null && currentView === countryId) {
      centerTimelineOnYear(leavingGlobeYear);
      draw();
    }
  });
  currentView = countryId;
  eraNav.style.display = 'none';
  setGlobeModeActive(false); // Day 47: leaving the globe for a country timeline (switch or picker)
  if (leavingGlobeYear != null && existingState) {
    centerTimelineOnYear(leavingGlobeYear);
  }
  updateActiveViewChrome();
  document.getElementById('event-detail').classList.add('hidden');
  tooltip.classList.remove('visible');
  closeTimelineSearchResults();
  closeFiltersPanel();
  if (timelineSearch) timelineSearch.value = '';
  hoveredEvent = null;
  selectedEvent = null;
  for (const key of Object.keys(swimStates)) {
    if (swimStates[key]) {
      swimStates[key].hoveredItem = null;
      swimStates[key].selectedItem = null;
    }
  }
  updateFiltersUI();
  draw();
  syncDeepLinkUrl();
  afterTimelineSwitch();
}

function filterCountryList(query) {
  const q = query.trim().toLowerCase();
  let visibleCount = 0;
  const existingEmpty = countryList.querySelector('.country-list-empty');
  if (existingEmpty) existingEmpty.remove();

  for (const li of countryList.querySelectorAll('li[data-id]')) {
    const matches = q.length === 0 || li.textContent.toLowerCase().includes(q);
    li.dataset.hidden = matches ? 'false' : 'true';
    if (matches) visibleCount++;
  }

  if (visibleCount === 0) {
    const empty = document.createElement('li');
    empty.className = 'country-list-empty';
    empty.textContent = 'No countries found';
    countryList.appendChild(empty);
  }
}

function updateCountryActiveState() {
  for (const li of countryList.querySelectorAll('li[data-id]')) {
    li.classList.toggle('country-active', li.dataset.id === currentView);
  }
}

countrySearch.addEventListener('input', (e) => filterCountryList(e.target.value));

countryPickerClose.addEventListener('click', () => {
  closeCountryPicker();
  resetSelectAfterPickerClose();
});

document.addEventListener('click', (e) => {
  // Ignore the click that just opened the picker (would close it immediately)
  if (_suppressNextDocClick) return;

  if (!countryPicker.classList.contains('hidden') &&
      !countryPicker.contains(e.target) &&
      e.target !== viewSelect) {
    closeCountryPicker();
    resetSelectAfterPickerClose();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !countryPicker.classList.contains('hidden')) {
    closeCountryPicker();
    resetSelectAfterPickerClose();
  }
});

buildCountryList();

// ============================================================
// Mobile gesture hint
// ============================================================
function hideGestureHint() {
  if (!gestureHint) return;
  gestureHint.classList.add('hidden');
  try {
    localStorage.setItem('timeline-gesture-hint-dismissed', 'true');
  } catch (_) {
    // Ignore storage failures; the hint is purely instructional.
  }
}

function maybeShowGestureHint() {
  if (!gestureHint) return;
  const hasTouch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  if (!hasTouch) return;
  try {
    if (localStorage.getItem('timeline-gesture-hint-dismissed') === 'true') return;
  } catch (_) {
    // If storage is unavailable, still show the hint for this session.
  }
  gestureHint.classList.remove('hidden');
}

if (gestureHintClose) {
  gestureHintClose.addEventListener('click', hideGestureHint);
}


// ============================================================
// Category filters UI (Phase 3 #8)
// ============================================================
const filtersToggle = document.getElementById('filters-toggle');
const filtersPanel = document.getElementById('filters-panel');
const filtersChips = document.getElementById('filters-chips');
const filtersBadge = document.getElementById('filters-badge');
const filtersClose = document.getElementById('filters-close');
const filtersShowAll = document.getElementById('filters-show-all');
const filtersHint = document.getElementById('filters-hint');
const filtersTitle = document.getElementById('filters-title');

function closeFiltersPanel() {
  if (!filtersPanel) return;
  filtersPanel.classList.add('hidden');
  if (filtersToggle) filtersToggle.setAttribute('aria-expanded', 'false');
}

function openFiltersPanel() {
  if (!filtersPanel || !filtersToggle || filtersToggle.disabled) return;
  closeBookmarksPanel();
  renderFiltersChips();
  positionFiltersPanel();
  filtersPanel.classList.remove('hidden');
  filtersToggle.setAttribute('aria-expanded', 'true');
}

function toggleFiltersPanel() {
  if (!filtersPanel) return;
  if (filtersPanel.classList.contains('hidden')) openFiltersPanel();
  else closeFiltersPanel();
}

function positionFiltersPanel() {
  if (!filtersPanel || !filtersToggle) return;
  const isMobile = window.matchMedia('(max-width: 640px)').matches;
  if (isMobile) {
    filtersPanel.style.left = '';
    filtersPanel.style.right = '';
    filtersPanel.style.top = '';
    return;
  }
  const rect = filtersToggle.getBoundingClientRect();
  const width = Math.min(360, window.innerWidth - 24);
  let left = rect.right - width;
  left = Math.max(12, Math.min(left, window.innerWidth - width - 12));
  filtersPanel.style.position = 'fixed';
  filtersPanel.style.top = (rect.bottom + 6) + 'px';
  filtersPanel.style.left = left + 'px';
  filtersPanel.style.right = 'auto';
}

function updateFiltersUI() {
  if (!filtersToggle) return;
  const canFilter = isSwimLaneView() && !compareMode;
  filtersToggle.disabled = !canFilter;

  if (!canFilter) {
    closeFiltersPanel();
    filtersToggle.classList.remove('is-active');
    if (filtersBadge) filtersBadge.classList.add('hidden');
    return;
  }

  const state = currentSwimState();
  const active = isFilterActive(state);
  filtersToggle.classList.toggle('is-active', active);
  if (filtersBadge) {
    if (active) {
      filtersBadge.textContent = String(state.activeFilters.size);
      filtersBadge.classList.remove('hidden');
    } else {
      filtersBadge.classList.add('hidden');
    }
  }

  if (filtersTitle) {
    filtersTitle.textContent = 'Filters · ' + getCurrentViewLabel();
  }
  if (filtersHint) {
    filtersHint.textContent = active
      ? 'Showing selected categories only. Empty selection shows all.'
      : 'Tap categories to filter this view. Empty selection shows all.';
  }

  // Keep chip list in sync when the panel is open
  if (filtersPanel && !filtersPanel.classList.contains('hidden')) {
    renderFiltersChips();
    positionFiltersPanel();
  }
}

function renderFiltersChips() {
  if (!filtersChips) return;
  filtersChips.innerHTML = '';
  const state = currentSwimState();
  if (!state || !state.categories.length) {
    const empty = document.createElement('div');
    empty.className = 'filters-empty';
    empty.textContent = 'No categories in this view.';
    filtersChips.appendChild(empty);
    return;
  }

  const showingAll = !isFilterActive(state);

  // "All" chip
  const allChip = document.createElement('button');
  allChip.type = 'button';
  allChip.className = 'filters-chip is-all' + (showingAll ? ' is-selected' : '');
  allChip.textContent = 'All';
  allChip.setAttribute('aria-pressed', showingAll ? 'true' : 'false');
  allChip.addEventListener('click', () => {
    clearFiltersForView();
    updateFiltersUI();
    draw();
    syncDeepLinkUrl();
  });
  filtersChips.appendChild(allChip);

  for (const cat of state.categories) {
    const selected = showingAll ? false : state.activeFilters.has(cat.id);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'filters-chip' + (selected ? ' is-selected' : '');
    chip.style.setProperty('--chip-color', cat.color);
    chip.setAttribute('aria-pressed', selected ? 'true' : 'false');
    chip.dataset.categoryId = cat.id;

    const swatch = document.createElement('span');
    swatch.className = 'filters-chip-swatch';
    swatch.setAttribute('aria-hidden', 'true');
    chip.appendChild(swatch);
    chip.appendChild(document.createTextNode(cat.name));

    chip.addEventListener('click', () => {
      const current = isFilterActive(state)
        ? new Set(state.activeFilters)
        : new Set(); // start from empty when leaving "All"
      if (showingAll) {
        // First pick from All → show only this category
        setFilterSelection([cat.id]);
      } else if (current.has(cat.id)) {
        current.delete(cat.id);
        setFilterSelection([...current]);
      } else {
        current.add(cat.id);
        setFilterSelection([...current]);
      }
      updateFiltersUI();
      draw();
      syncDeepLinkUrl();
    });
    filtersChips.appendChild(chip);
  }
}

if (filtersToggle) {
  filtersToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFiltersPanel();
  });
}
if (filtersClose) {
  filtersClose.addEventListener('click', closeFiltersPanel);
}
if (filtersShowAll) {
  filtersShowAll.addEventListener('click', () => {
    clearFiltersForView();
    updateFiltersUI();
    draw();
    syncDeepLinkUrl();
  });
}

document.addEventListener('click', (e) => {
  if (!filtersPanel || filtersPanel.classList.contains('hidden')) return;
  const wrap = document.getElementById('filters-wrap');
  if (filtersPanel.contains(e.target)) return;
  if (wrap && wrap.contains(e.target)) return;
  // a chip re-renders on tap, so its target is detached by now; that tap was still inside the panel
  if (!e.target.isConnected || e.composedPath().includes(filtersPanel)) return;
  closeFiltersPanel();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && filtersPanel && !filtersPanel.classList.contains('hidden')) {
    closeFiltersPanel();
  }
});


// ============================================================
// Bookmarks / reading list (Phase 3 #10)
// Persisted in localStorage on this device.
// ============================================================
const BOOKMARKS_STORAGE_KEY = 'timeline-bookmarks-v1';

const bookmarksToggle = document.getElementById('bookmarks-toggle');
const bookmarksPanel = document.getElementById('bookmarks-panel');
const bookmarksList = document.getElementById('bookmarks-list');
const bookmarksBadge = document.getElementById('bookmarks-badge');
const bookmarksClose = document.getElementById('bookmarks-close');
const bookmarksClear = document.getElementById('bookmarks-clear');
const bookmarksHint = document.getElementById('bookmarks-hint');
const detailBookmarkBtn = document.getElementById('detail-bookmark');

function bookmarkKey(view, id) {
  return String(view || 'cosmic') + '::' + String(id || '');
}

function loadBookmarks() {
  try {
    const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((b) => b && typeof b.id === 'string' && typeof b.view === 'string' && typeof b.name === 'string');
  } catch {
    return [];
  }
}

function saveBookmarks(list) {
  try {
    localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Quota / private mode — ignore; UI still works for the session via re-load failure
  }
}

let bookmarks = loadBookmarks();

function findBookmarkIndex(view, id) {
  const key = bookmarkKey(view, id);
  return bookmarks.findIndex((b) => bookmarkKey(b.view, b.id) === key);
}

function isBookmarked(view, id) {
  return findBookmarkIndex(view, id) !== -1;
}

function addBookmark(entry) {
  if (!entry || !entry.id || !entry.view) return;
  const idx = findBookmarkIndex(entry.view, entry.id);
  const record = {
    view: entry.view,
    id: entry.id,
    icon: entry.icon || '',
    name: entry.name,
    dateLabel: entry.dateLabel || '',
    savedAt: Date.now(),
  };
  if (idx === -1) bookmarks.unshift(record);
  else bookmarks[idx] = { ...bookmarks[idx], ...record, savedAt: bookmarks[idx].savedAt || record.savedAt };
  saveBookmarks(bookmarks);
  updateBookmarksUI();
  updateDetailBookmarkButton();
}

function removeBookmark(view, id) {
  const idx = findBookmarkIndex(view, id);
  if (idx === -1) return;
  bookmarks.splice(idx, 1);
  saveBookmarks(bookmarks);
  updateBookmarksUI();
  updateDetailBookmarkButton();
}

function toggleBookmarkForDetail() {
  if (!detailContext) return;
  if (isBookmarked(detailContext.view, detailContext.id)) {
    removeBookmark(detailContext.view, detailContext.id);
  } else {
    addBookmark(detailContext);
  }
}

function updateDetailBookmarkButton() {
  if (!detailBookmarkBtn) return;
  const canBookmark = Boolean(detailContext && detailContext.id);
  detailBookmarkBtn.disabled = !canBookmark;
  if (!canBookmark) {
    detailBookmarkBtn.classList.remove('is-bookmarked');
    detailBookmarkBtn.setAttribute('aria-pressed', 'false');
    const label = detailBookmarkBtn.querySelector('.detail-bookmark-label');
    const icon = detailBookmarkBtn.querySelector('.detail-bookmark-icon');
    if (label) label.textContent = 'Bookmark';
    if (icon) icon.textContent = '☆';
    return;
  }
  const saved = isBookmarked(detailContext.view, detailContext.id);
  detailBookmarkBtn.classList.toggle('is-bookmarked', saved);
  detailBookmarkBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
  const label = detailBookmarkBtn.querySelector('.detail-bookmark-label');
  const icon = detailBookmarkBtn.querySelector('.detail-bookmark-icon');
  if (label) label.textContent = saved ? 'Bookmarked' : 'Bookmark';
  if (icon) icon.textContent = saved ? '★' : '☆';
  detailBookmarkBtn.title = saved ? 'Remove from bookmarks' : 'Save to bookmarks';
}

function closeBookmarksPanel() {
  if (!bookmarksPanel) return;
  bookmarksPanel.classList.add('hidden');
  if (bookmarksToggle) bookmarksToggle.setAttribute('aria-expanded', 'false');
}

function openBookmarksPanel() {
  if (!bookmarksPanel || !bookmarksToggle) return;
  closeFiltersPanel();
  renderBookmarksList();
  positionBookmarksPanel();
  bookmarksPanel.classList.remove('hidden');
  bookmarksToggle.setAttribute('aria-expanded', 'true');
}

function toggleBookmarksPanel() {
  if (!bookmarksPanel) return;
  if (bookmarksPanel.classList.contains('hidden')) openBookmarksPanel();
  else closeBookmarksPanel();
}

function positionBookmarksPanel() {
  if (!bookmarksPanel || !bookmarksToggle) return;
  const isMobile = window.matchMedia('(max-width: 640px)').matches;
  if (isMobile) {
    bookmarksPanel.style.left = '';
    bookmarksPanel.style.right = '';
    bookmarksPanel.style.top = '';
    return;
  }
  const rect = bookmarksToggle.getBoundingClientRect();
  const width = Math.min(380, window.innerWidth - 24);
  let left = rect.right - width;
  left = Math.max(12, Math.min(left, window.innerWidth - width - 12));
  bookmarksPanel.style.position = 'fixed';
  bookmarksPanel.style.top = (rect.bottom + 6) + 'px';
  bookmarksPanel.style.left = left + 'px';
  bookmarksPanel.style.right = 'auto';
}

function updateBookmarksUI() {
  if (bookmarksToggle) {
    bookmarksToggle.classList.toggle('is-active', bookmarks.length > 0);
  }
  if (bookmarksBadge) {
    if (bookmarks.length > 0) {
      bookmarksBadge.textContent = String(bookmarks.length);
      bookmarksBadge.classList.remove('hidden');
    } else {
      bookmarksBadge.classList.add('hidden');
    }
  }
  if (bookmarksHint) {
    bookmarksHint.textContent = bookmarks.length
      ? `${bookmarks.length} saved · stored locally on this device`
      : 'Save items from the detail panel. Stored locally on this device.';
  }
  if (bookmarksClear) {
    bookmarksClear.disabled = bookmarks.length === 0;
  }
  if (bookmarksPanel && !bookmarksPanel.classList.contains('hidden')) {
    renderBookmarksList();
    positionBookmarksPanel();
  }
  updateDetailBookmarkButton();
}

function renderBookmarksList() {
  if (!bookmarksList) return;
  bookmarksList.innerHTML = '';
  if (!bookmarks.length) {
    const empty = document.createElement('li');
    empty.className = 'bookmarks-empty';
    empty.textContent = 'No bookmarks yet. Open any event and tap Bookmark.';
    bookmarksList.appendChild(empty);
    return;
  }

  for (const entry of bookmarks) {
    const li = document.createElement('li');
    li.className = 'bookmarks-item';

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'bookmarks-item-open';
    openBtn.setAttribute('aria-label', 'Open ' + entry.name);

    const title = document.createElement('span');
    title.className = 'bookmarks-item-title';
    title.textContent = (entry.icon ? entry.icon + ' ' : '') + entry.name;

    const meta = document.createElement('span');
    meta.className = 'bookmarks-item-meta';
    const viewLabel = viewLabelForParam(entry.view);
    meta.textContent = entry.dateLabel
      ? viewLabel + ' · ' + entry.dateLabel
      : viewLabel;

    openBtn.appendChild(title);
    openBtn.appendChild(meta);
    openBtn.addEventListener('click', () => openBookmark(entry));

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'bookmarks-item-remove';
    removeBtn.setAttribute('aria-label', 'Remove ' + entry.name);
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeBookmark(entry.view, entry.id);
    });

    li.appendChild(openBtn);
    li.appendChild(removeBtn);
    bookmarksList.appendChild(li);
  }
}

function openBookmark(entry) {
  if (!entry) return;
  const bmView = resolveViewParam(entry.view);
  if (bmView && isCountryViewId(bmView.id) && !swimStates[bmView.id]) {
    activateViewForDeepLink(bmView.id, { clearSelection: true });
    getOrCreateCountryState(bmView.id, () => openBookmark(entry));
    afterTimelineSwitch();
    return;
  }
  closeBookmarksPanel();
  closeFiltersPanel();
  closeCountryPicker();

  _syncingFromUrl = true;
  try {
    const resolved = resolveViewParam(entry.view);
    if (resolved) {
      activateViewForDeepLink(resolved.id, { clearSelection: true });
    } else {
      activateViewForDeepLink('cosmic', { clearSelection: true });
    }
    let focused = false;
    if (resolved && resolved.id === 'globe' && !G) {
      loadGlobeApp().then(() => openBookmark(entry)).catch(() => {});
      return;
    }
    if (resolved && resolved.id === 'globe' && G.isNationEntityId(entry.id)) {
      // Day 38: nation bookmarks reopen at the nearest year the nation exists.
      focused = selectGlobeEntity(entry.id, { syncUrl: false, openDetail: true });
    } else if (resolved && resolved.id === 'globe') {
      const entity = G.getSpatialEntityById(entry.id);
      if (entity) {
        const life = G.getEntityLifespan(entity);
        const keyYears = (entity.keyYears || []).filter((y) => Number.isFinite(y));
        let y;
        if (keyYears.length) {
          y = keyYears[Math.floor(keyYears.length / 2)];
        } else {
          const start = Number.isFinite(life.start) ? Math.max(life.start, GLOBE_YEAR_MIN) : GLOBE_YEAR_MIN;
          const end = Number.isFinite(life.end) ? Math.min(life.end, GLOBE_YEAR_MAX) : GLOBE_YEAR_MAX;
          y = Math.round((start + end) / 2);
        }
        setGlobeYear(y, { syncUrl: false });
        selectGlobeEntity(entity.id, { syncUrl: false, openDetail: true });
        focused = true;
      }
    } else {
      focused = focusItemById(entry.id);
    }
    if (!focused) {
      // Stale bookmark — still land on the view
      updateFiltersUI();
      draw();
    }
    updateFiltersUI();
  } finally {
    _syncingFromUrl = false;
  }
  syncDeepLinkUrl();
  updateBookmarksUI();
}

if (detailBookmarkBtn) {
  detailBookmarkBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleBookmarkForDetail();
  });
}
if (bookmarksToggle) {
  bookmarksToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleBookmarksPanel();
  });
}
if (bookmarksClose) {
  bookmarksClose.addEventListener('click', closeBookmarksPanel);
}
if (bookmarksClear) {
  bookmarksClear.addEventListener('click', () => {
    if (!bookmarks.length) return;
    if (!confirm('Clear all bookmarks on this device?')) return;
    bookmarks = [];
    saveBookmarks(bookmarks);
    updateBookmarksUI();
  });
}

document.addEventListener('click', (e) => {
  if (!bookmarksPanel || bookmarksPanel.classList.contains('hidden')) return;
  const wrap = document.getElementById('bookmarks-wrap');
  if (bookmarksPanel.contains(e.target) || !e.target.isConnected) return;
  if (wrap && wrap.contains(e.target)) return;
  if (detailBookmarkBtn && detailBookmarkBtn.contains(e.target)) return;
  closeBookmarksPanel();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && bookmarksPanel && !bookmarksPanel.classList.contains('hidden')) {
    closeBookmarksPanel();
  }
});

// ============================================================
// Compare mode UI (Phase 3 #9)
// ============================================================
const compareToggle = document.getElementById('compare-toggle');
const compareBar = document.getElementById('compare-bar');
const compareSelectA = document.getElementById('compare-select-a');
const compareSelectB = document.getElementById('compare-select-b');
const compareExitBtn = document.getElementById('compare-exit');

function populateCompareSelect(selectEl) {
  if (!selectEl) return;
  selectEl.innerHTML = '';
  const topics = document.createElement('optgroup');
  topics.label = 'Topics';
  for (const view of COMPARE_TOPIC_VIEWS) {
    const opt = document.createElement('option');
    opt.value = view.id;
    opt.textContent = view.label;
    topics.appendChild(opt);
  }
  selectEl.appendChild(topics);

  const countries = document.createElement('optgroup');
  countries.label = 'Countries';
  for (const country of COUNTRY_REGISTRY) {
    const opt = document.createElement('option');
    opt.value = country.id;
    opt.textContent = country.flag + ' ' + country.name;
    countries.appendChild(opt);
  }
  selectEl.appendChild(countries);
}

populateCompareSelect(compareSelectA);
populateCompareSelect(compareSelectB);

if (compareToggle) {
  compareToggle.addEventListener('click', () => {
    if (compareMode) {
      exitCompareMode({ restoreView: true });
    } else {
      // Prefer comparing current swim view against a sensible counterpart
      let left = 'technology';
      let right = 'wars';
      if (isComparableViewId(currentView)) {
        left = currentView;
        right = left === 'wars' ? 'technology' : 'wars';
        if (left === 'technology') right = 'civilisations';
      }
      enterCompareMode(left, right);
    }
  });
}

if (compareSelectA) {
  compareSelectA.addEventListener('change', (e) => {
    setCompareSide('left', e.target.value);
  });
}
if (compareSelectB) {
  compareSelectB.addEventListener('change', (e) => {
    setCompareSide('right', e.target.value);
  });
}
if (compareExitBtn) {
  compareExitBtn.addEventListener('click', () => exitCompareMode({ restoreView: true }));
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && compareMode) {
    // Prefer closing detail/search/filters first; exit compare if nothing else open
    const detail = document.getElementById('event-detail');
    if (detail && !detail.classList.contains('hidden')) return;
    if (timelineSearchResults && !timelineSearchResults.classList.contains('hidden')) return;
    if (filtersPanel && !filtersPanel.classList.contains('hidden')) return;
    exitCompareMode({ restoreView: true });
  }
});


// ============================================================
// Globe mode shell (Phase 4 / PR A)
// ============================================================
const GLOBE_YEAR_MIN = -3000;
const GLOBE_YEAR_MAX = 2025;
let globeYear = 117;

const GLOBE_YEAR_CAPTIONS = [
  { year: -3000, text: 'Around 3000 BCE — Presence (soft wash): early Nile / Fertile Crescent / Yellow River inhabited belts (approximate).' },
  { year: -2500, text: 'Around 2500 BCE — Early Bronze Age: Sumerian cities and Old Kingdom Egypt on the Nile (approximate).' },
  { year: -2000, text: 'Around 2000 BCE — Middle Kingdom Egypt and Mesopotamian city worlds (approximate).' },
  { year: -500, text: 'Around 500 BCE — Classical polities plus Celtic / Scythian / Amazigh people footprints (approximate).' },
  { year: 117, text: 'Around 117 CE — Rome, Han, Parthia, and Kushan spheres across Eurasia (approximate).' },
  { year: 800, text: 'Around 800 CE — Carolingian, Abbasid, Byzantine, Tang worlds; Slavic / Bantu / Turkic / Polynesian peoples (approximate).' },
  { year: 900, text: 'Around 900 CE — Peoples (hatched): Slavs, Ancestral Puebloans, Amazigh, Polynesian triangle footholds (approximate).' },
  { year: 1279, text: 'Around 1279 CE — Mongol peak with Song, Delhi, and Mali neighbours on the map (approximate).' },
  { year: 1492, text: '1492 CE — Iberia at contact; Aztec, Inca, Ming, and Ottoman worlds still dominate their regions (approximate).' },
  { year: 1700, text: 'Around 1700 CE — Ottoman, Mughal, Qing, Spanish, Russian, and early British reach (approximate).' },
  { year: 1790, text: 'Around 1790 CE — Ottoman, Qing, Spanish, Russian and growing British reach on the eve of the Napoleonic wars (approximate). Real borders start in 1815.' },
  { year: 1815, text: '1815 — Real borders from here on: Europe after the Congress of Vienna, Spain’s American empire in revolt, Company rule spreading across India (colonies and vassals paler, in their ruler’s colour).' },
  { year: 1848, text: 'Around 1848 — Latin America independent; the US has reached the Pacific; Germany and Italy are still patchworks of states.' },
  { year: 1871, text: '1871 — Germany unified as an empire; Italy completes unification with Rome; Russia pushes into Central Asia.' },
  { year: 1885, text: '1885 — The Berlin Conference: the Scramble for Africa begins in earnest; the Balkans largely free of Ottoman rule.' },
  { year: 1900, text: 'Around 1900 — Africa almost entirely partitioned; the US holds the Philippines and Hawaii; Japan holds Taiwan.' },
  { year: 1914, text: '1914 — European empires and their colonies on the eve of World War I; Korea is Japanese (colonies paler, in their ruler’s colour).' },
  { year: 1920, text: 'Around 1920 — Austria-Hungary, the Russian and Ottoman empires have broken up; Poland, the Baltic states and Yugoslavia appear.' },
  { year: 1945, text: '1945 — End of World War II: Germany and Korea divided, Poland moved west, the Soviet Union at its largest.' },
  { year: 1960, text: 'Around 1960 — Decolonisation: India, Pakistan, Indonesia and most of Africa independent or about to be.' },
  { year: 1975, text: 'Around 1975 — Portugal’s empire ends; Vietnam reunifies in 1976.' },
  { year: 1995, text: 'Mid-1990s — The Soviet Union and Yugoslavia have broken up; Germany is reunited.' },
  { year: 2025, text: '2025 — Today’s world of nations, with the world’s peoples (hatched) still spanning every continent.' },
];

const globeViewEl = document.getElementById('globe-view');
const globeYearSlider = document.getElementById('globe-year-slider');
const globeYearLabel = document.getElementById('globe-year-label');
const globeYearCaption = document.getElementById('globe-year-caption');
// Day 67: world population readout (see updateGlobePopulation)
const globePopBtn = document.getElementById('globe-pop');
const globePopValue = document.getElementById('globe-pop-value');
const globePopNote = document.getElementById('globe-pop-note');
const globePopSource = document.getElementById('globe-pop-source');
let populationModule = null;
let populationLoading = null;
const globeOverlayList = document.getElementById('globe-overlay-list');
const globeOverlayEmpty = document.getElementById('globe-overlay-empty');
const globeOverlayPanelHeading = document.querySelector('.globe-overlay-panel-heading');

function formatGlobeYear(year) {
  const y = Math.round(Number(year));
  if (!Number.isFinite(y)) return '';
  if (y < 0) return Math.abs(y).toLocaleString() + ' BCE';
  if (y === 0) return '1 BCE / 1 CE';
  // Day 38: CE years read as years ("1925 CE"), not quantities ("1,925 CE").
  return String(y) + ' CE';
}

function globeCaptionForYear(year) {
  let best = GLOBE_YEAR_CAPTIONS[0];
  let bestDist = Infinity;
  for (const entry of GLOBE_YEAR_CAPTIONS) {
    const d = Math.abs(entry.year - year);
    if (d < bestDist) {
      best = entry;
      bestDist = d;
    }
  }
  if (bestDist > 120) {
    return 'Scrub the year to preview how Globe mode will track approximate overlays across history. Full borders and playback come in later PRs.';
  }
  return best.text;
}

function setGlobeModeActive(active) {
  const wasActive = document.body.classList.contains('globe-active');
  document.body.classList.toggle('globe-active', Boolean(active));
  // Day 48: every entry into the globe (switch, view select, deep link) opens full screen;
  // "Exit full screen" / Esc / ?fullscreen=0 give the windowed layout.
  if (active && !wasActive) setGlobeFullscreen(true, { syncUrl: false });
  // Day 49: branded loading state + start the globe code / earth texture right away.
  if (active && !wasActive) {
    showGlobeLoading();
    loadGlobeApp().then((m) => m.prefetchGlobe()).catch(() => {});
  }
  if (!active) hideGlobeLoading({ immediate: true });
  if (globeViewEl) {
    globeViewEl.classList.toggle('hidden', !active);
  }
  if (active) {
    updateGlobeYearUI();
    const host = document.getElementById('globe-canvas-host');
    // Mount after layout so the host has non-zero size (and once the globe chunk is here)
    Promise.all([loadGlobeApp(), new Promise((r) => requestAnimationFrame(r))]).then(() => {
      if (!isGlobeView()) return;
      updateGlobeYearUI();
      G.setOnGlobeUserInteract(() => {
        if (globeTour) globeTour.handleUserCameraInteract();
      });
      G.mountGlobe(host, {
        year: globeYear,
        onPolygonClick: (entityId) => {
          selectGlobeEntity(entityId, { syncUrl: true, openDetail: true });
        },
      }).then(() => {
        syncGlobeLoading();
        if (globeTour) globeTour.showWelcomeIfEligible({ skipForDeepLink: arrivedViaGlobeDeepLink });
      }).catch((err) => {
        hideGlobeLoading({ immediate: true });
        console.error('Failed to mount Globe.gl:', err);
        if (host && !host.dataset.globeError) {
          host.dataset.globeError = '1';
          const fallback = document.createElement('p');
          fallback.className = 'globe-note';
          fallback.style.padding = '16px';
          fallback.textContent = 'WebGL globe could not load in this browser. Year scrubber still works; try Chrome/Firefox/Safari with hardware acceleration.';
          host.appendChild(fallback);
        }
      });
      // Re-apply selection highlight after mount
      if (selectedGlobeEntityId) globeSet('setGlobeSelectedEntity', selectedGlobeEntityId);
    }).catch((err) => {
      hideGlobeLoading({ immediate: true });
      console.error('Failed to load the globe:', err);
    });
  } else {
    if (globeTour) {
      globeTour.stopTour({ syncUrl: false });
      globeTour.hideWelcome(false);
    }
    setGlobeFullscreen(false, { syncUrl: false });
    // Full dispose so switching views never leaks a WebGL context
    clearGlobeEntitySelection({ syncUrl: false, closeDetail: false });
    G?.destroyGlobe();
  }
}

// ------------------------------------------------------------
// Day 37 — full-screen globe (Arthur's review): hides the header, controls and side
// panel so the globe fills the window; only the year scrubber, the map key and the
// clickable shapes remain. Tapping a shape opens a compact popover (the detail panel,
// restyled). Esc closes the popover first, then leaves full screen. Deep link
// ?fullscreen=1. CSS-only (no Fullscreen API) so it behaves the same on iOS Safari.
// ------------------------------------------------------------
// `var` + lookup: setGlobeFullscreen can run (via setGlobeModeActive) before this line.
var globeFullscreenBtn = document.getElementById('globe-fullscreen-toggle');

function setGlobeFullscreen(on, { syncUrl = true } = {}) {
  const next = Boolean(on) && isGlobeView();
  if (next === globeFullscreen) return;
  const globeFullscreenBtn = document.getElementById('globe-fullscreen-toggle');
  globeFullscreen = next;
  document.body.classList.toggle('globe-fullscreen', next);
  if (globeFullscreenBtn) {
    globeFullscreenBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
    const label = next ? 'Exit full screen' : 'Full screen';
    globeFullscreenBtn.setAttribute('aria-label', next ? 'Exit full screen (windowed globe)' : 'Full-screen globe');
    globeFullscreenBtn.title = next ? 'Exit full screen: windowed globe with the side panel (Esc)' : 'Full-screen globe (Esc to exit)';
    const labelEl = globeFullscreenBtn.querySelector('.globe-fullscreen-label');
    if (labelEl) labelEl.textContent = label;
  }
  if (syncUrl) syncDeepLinkUrl();
}

if (globeFullscreenBtn) {
  globeFullscreenBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setGlobeFullscreen(!globeFullscreen);
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !globeFullscreen) return;
  const detail = document.getElementById('event-detail');
  if (detail && !detail.classList.contains('hidden')) {
    hideDetailPanel();
    syncDeepLinkUrl();
  } else {
    setGlobeFullscreen(false);
  }
  e.preventDefault();
});

// ------------------------------------------------------------
// Day 40 — map-key layer toggles (Arthur: "toggle on/off Polities/Peoples/Presence in
// full-screen mode … keep them all on by default"). The key items are buttons in both the
// normal and full-screen globe; the state lives in `globeHiddenLayers`, survives entering /
// leaving full screen, and goes in the URL as ?hide=peoples,presence. "Polities" covers the
// hand-drawn empires and, from 1815, the nations (the key relabels itself at the handoff).
// ------------------------------------------------------------
function parseHiddenLayersParam(raw) {
  const out = new Set();
  for (const part of String(raw || '').split(',')) {
    const k = part.trim().toLowerCase();
    if (k === 'nations' || k === 'nation' || k === 'polity' || k === 'polities') out.add('polities');
    else if (k === 'people' || k === 'peoples') out.add('peoples');
    else if (k === 'presence') out.add('presence');
  }
  return out;
}

function syncGlobeLegendToggleUI() {
  const labels = { polities: 'polities', peoples: 'peoples', presence: 'presence' };
  document.querySelectorAll('.globe-legend-item[data-layer]').forEach((btn) => {
    const key = btn.dataset.layer;
    const hidden = globeHiddenLayers.has(key);
    const noun = btn.classList.contains('is-nation-key') ? 'nations' : labels[key] || key;
    btn.classList.toggle('is-off', hidden);
    btn.setAttribute('aria-pressed', hidden ? 'false' : 'true');
    btn.title = hidden ? `Show ${noun}` : `Hide ${noun}`;
  });
}

function setGlobeLayersHidden(keys, { syncUrl = true } = {}) {
  globeHiddenLayers = new Set([...keys].filter((k) => GLOBE_LAYER_KEYS.includes(k)));
  // A selected shape on a layer that just went away is deselected (its popover closes).
  if (selectedGlobeEntityId) {
    const sel = selectedGlobeEntityId;
    const type = !G ? null : G.isNationEntityId(sel) ? 'nation' : G.getSpatialEntityById(sel)?.type;
    const key = type === 'people' ? 'peoples' : type === 'presence' ? 'presence' : 'polities';
    if (globeHiddenLayers.has(key)) clearGlobeEntitySelection({ syncUrl: false, closeDetail: true });
  }
  globeSet('setGlobeHiddenLayers', globeHiddenLayers);
  syncGlobeLegendToggleUI();
  updateGlobeOverlayPanel();
  if (syncUrl && isGlobeView()) syncDeepLinkUrl();
}

function toggleGlobeLayer(key) {
  const next = new Set(globeHiddenLayers);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  setGlobeLayersHidden(next);
}

function revealGlobeLayerFor(key) {
  if (!globeHiddenLayers.has(key)) return;
  const next = new Set(globeHiddenLayers);
  next.delete(key);
  setGlobeLayersHidden(next, { syncUrl: false });
}

document.querySelectorAll('.globe-legend-item[data-layer]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleGlobeLayer(btn.dataset.layer);
  });
});
syncGlobeLegendToggleUI();

// Day 42 — "Labels" key toggle: country / place names on the globe (on by default).
function syncGlobeLabelsToggleUI() {
  document.querySelectorAll('.globe-legend-item[data-labels]').forEach((btn) => {
    btn.classList.toggle('is-off', !globeLabelsOn);
    btn.setAttribute('aria-pressed', globeLabelsOn ? 'true' : 'false');
    btn.title = globeLabelsOn ? 'Hide labels' : 'Show labels';
  });
}

function setGlobeLabelsShown(on, { syncUrl = true } = {}) {
  globeLabelsOn = Boolean(on);
  globeSet('setGlobeLabelsEnabled', globeLabelsOn);
  syncGlobeLabelsToggleUI();
  if (syncUrl && isGlobeView()) syncDeepLinkUrl();
}

document.querySelectorAll('.globe-legend-item[data-labels]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setGlobeLabelsShown(!globeLabelsOn);
  });
});
syncGlobeLabelsToggleUI();

// Day 44 — "Certainty" key toggle: soft / dotted edges where borders are uncertain (on by default).
function syncGlobeCertaintyToggleUI() {
  document.querySelectorAll('.globe-legend-item[data-certainty]').forEach((btn) => {
    btn.classList.toggle('is-off', !globeCertaintyOn);
    btn.setAttribute('aria-pressed', globeCertaintyOn ? 'true' : 'false');
    btn.title = globeCertaintyOn
      ? 'How sure the borders are: solid = documented, soft = approximate, dotted = conjectural. Tap to draw every edge crisp.'
      : 'Show how sure the borders are (solid / soft / dotted edges)';
  });
}

function setGlobeCertaintyShown(on, { syncUrl = true } = {}) {
  globeCertaintyOn = Boolean(on);
  globeSet('setGlobeCertaintyEnabled', globeCertaintyOn);
  syncGlobeCertaintyToggleUI();
  if (syncUrl && isGlobeView()) syncDeepLinkUrl();
}

document.querySelectorAll('.globe-legend-item[data-certainty]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setGlobeCertaintyShown(!globeCertaintyOn);
  });
});
syncGlobeCertaintyToggleUI();

// Day 43 — "Cities" and "Events" key toggles (on by default). Day 53: + "Flows" (trade routes).
// Day 55: + "Migrations". Day 62: + "Constellations". Day 63: + "Lidar finds".
const GLOBE_EXTRA_NOUN = { cities: 'cities', events: 'event pins', flows: 'trade routes', migrations: 'migrations', constellations: 'constellations', lidar: 'lidar finds' };
function isGlobeExtraOn(which) {
  if (which === 'lidar') return globeLidarOn;
  if (which === 'migrations') return globeMigrationsOn;
  if (which === 'constellations') return globeConstellationsOn;
  return which === 'cities' ? globeCitiesOn : which === 'flows' ? globeFlowsOn : globeEventsOn;
}
function syncGlobeExtrasToggleUI() {
  document.querySelectorAll('.globe-legend-item[data-overlay]').forEach((btn) => {
    const which = btn.dataset.overlay;
    const on = isGlobeExtraOn(which);
    const noun = GLOBE_EXTRA_NOUN[which] || which;
    btn.classList.toggle('is-off', !on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? `Hide ${noun}` : `Show ${noun}`;
  });
}

function setGlobeExtraShown(which, on, { syncUrl = true } = {}) {
  if (which === 'cities') {
    globeCitiesOn = Boolean(on);
    globeSet('setGlobeCitiesEnabled', globeCitiesOn);
  } else if (which === 'events') {
    globeEventsOn = Boolean(on);
    globeSet('setGlobeEventsEnabled', globeEventsOn);
  } else if (which === 'flows') {
    globeFlowsOn = Boolean(on);
    globeSet('setGlobeFlowsEnabled', globeFlowsOn);
  } else if (which === 'migrations') {
    globeMigrationsOn = Boolean(on);
    globeSet('setGlobeMigrationsEnabled', globeMigrationsOn);
  } else if (which === 'constellations') {
    globeConstellationsOn = Boolean(on);
    globeSet('setGlobeConstellationsEnabled', globeConstellationsOn);
  } else if (which === 'lidar') {
    globeLidarOn = Boolean(on);
    globeSet('setGlobeLidarEnabled', globeLidarOn);
  } else return;
  syncGlobeExtrasToggleUI();
  if (syncUrl && isGlobeView()) syncDeepLinkUrl();
}

document.querySelectorAll('.globe-legend-item[data-overlay]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const which = btn.dataset.overlay;
    setGlobeExtraShown(which, !isGlobeExtraOn(which));
  });
});
syncGlobeExtrasToggleUI();

// Day 43 — event pins: each pin points at a timeline entry ('event:<title>' or '<view>:<id>').
function resolveGlobePinRef(ref) {
  const i = String(ref || '').indexOf(':');
  if (i < 0) return null;
  const kind = ref.slice(0, i);
  const key = ref.slice(i + 1);
  if (kind === 'event') {
    const evt = events.find((e) => e.title === key);
    return evt ? { view: 'cosmic', id: evt.title, item: evt, icon: evt.icon || '', title: evt.title, description: evt.description || '', sources: evt.sources } : null;
  }
  if (kind === 'country') {
    // Day 65: country-pack pins, 'country:<cid>:<item id>'. Until the country file has loaded only
    // the light index entry is known (enough for hover); a click loads the full item first.
    const [cid, itemId] = key.split(':');
    const full = swimStates[cid]?.items.find((x) => x.id === itemId) || countryPinItems.get(key);
    const hit = full ? { item: full, country: cid } : COUNTRY_ITEM_INDEX.get(itemId);
    if (!hit || hit.country !== cid) return null;
    const it = hit.item;
    return { view: 'country:' + cid, id: it.id, item: it, icon: it.icon || '', title: it.name, description: it.description || '', sources: it.sources, country: cid, loaded: !!full };
  }
  const it = swimStates[kind]?.items.find((x) => x.id === key);
  if (!it) return null;
  return { view: kind, id: it.id, item: it, icon: it.icon || '', title: it.name, description: it.description || '', sources: it.sources };
}
/** Day 65: full country items fetched for pin details ('<cid>:<item id>' → item). */
const countryPinItems = new Map();

// Day 63 — a tap on a lidar pin opens the find's story (site period, when lidar found it, what it changed).
function showGlobeLidarDetail(f) {
  if (!f) return;
  clearGlobeEntitySelection({ syncUrl: false, closeDetail: false });
  const span = `${formatGlobeYear(f.start)} — ${formatGlobeYear(f.end)}`;
  const relatedItems = (f.related || [])
    .map((ref) => resolveGlobePinRef(ref))
    .filter(Boolean)
    .map((info) => ({ id: info.id, name: info.title, icon: info.icon, view: info.view }));
  const description = `${f.description} When: ${f.period}. Found by lidar in ${f.discovered}: ${f.survey}. What this changed: ${f.changed}`;
  showDetail(`🔍 ${f.name}`, `${f.place} · ${span} · lidar find, ${f.discovered}`, description, f.sources, {
    view: 'globe',
    id: null, // lidar finds aren't bookmarkable yet
    icon: '',
    name: f.name,
    dateLabel: span,
    kind: 'globe-lidar',
    relatedItems,
    confidence: f.confidence
      ? { ...f.confidence, drawnSentence: `Drawn as a pin, placed to about ${f.locationKm} km. It shows while the site was lived in and again from ${f.discovered}, when lidar revealed it.` }
      : null,
  });
  if (isGlobeView()) syncDeepLinkUrl();
}

function showGlobePinDetail(pin) {
  if (pin?.lidar) {
    showGlobeLidarDetail(pin.lidar);
    return;
  }
  const info = resolveGlobePinRef(pin.ref);
  if (!info) return;
  if (info.country && !info.loaded) {
    loadCountryData(info.country).then((data) => {
      const it = (data?.items || []).find((x) => x.id === info.id);
      if (!it) return;
      countryPinItems.set(`${info.country}:${info.id}`, it);
      showGlobePinDetail(pin);
    }).catch(() => {});
    return;
  }
  clearGlobeEntitySelection({ syncUrl: false, closeDetail: false });
  const when = formatGlobeYear(pin.year);
  const title = `${info.icon ? info.icon + ' ' : ''}${pin.label}`;
  const span = info.view === 'cosmic'
    ? ''
    : ` · ${info.title} (${formatGlobeYear(info.item.start)} — ${info.item.end >= 2025 ? 'today' : formatGlobeYear(info.item.end)})`;
  showDetail(title, `${pin.place} · ${when}${span}`, info.description, info.sources, {
    view: info.view,
    id: info.id,
    icon: info.icon,
    name: info.title,
    dateLabel: when,
    kind: 'globe-pin',
    relatedItems: [{ id: info.id, name: info.title, icon: info.icon, view: info.view }],
  });
  if (isGlobeView()) syncDeepLinkUrl();
}

globeSet('setGlobePinHandlers', {
  resolve: (ref) => {
    const info = resolveGlobePinRef(ref);
    return info ? { icon: info.icon, title: info.title } : null;
  },
  click: showGlobePinDetail,
});

// Day 53 — a tap on a trade route opens its story (years, goods, sources, how sure).
function formatRouteSpan(route) {
  return `${formatGlobeYear(route.start)} — ${route.end >= 2025 ? 'today' : formatGlobeYear(route.end)}`;
}

function showGlobeRouteDetail(route) {
  if (!route) return;
  clearGlobeEntitySelection({ syncUrl: false, closeDetail: false });
  const kind = route.kind === 'sea' ? 'Sea trade route' : 'Land trade route';
  const relatedItems = (route.related || [])
    .map((ref) => resolveGlobePinRef(ref))
    .filter(Boolean)
    .map((info) => ({ id: info.id, name: info.title, icon: info.icon, view: info.view }));
  const description = `${route.description} What moved: ${route.goods}.`;
  showDetail(`${route.kind === 'sea' ? '⛵' : '🐪'} ${route.name}`, `${formatRouteSpan(route)} · ${kind}`, description, route.sources, {
    view: 'globe',
    id: null, // routes aren't bookmarkable yet
    icon: '',
    name: route.name,
    dateLabel: formatRouteSpan(route),
    kind: 'globe-route',
    relatedItems,
    confidence: route.confidence
      ? { ...route.confidence, drawnSentence: 'Drawn as a typical track; the moving dashes show which way goods went.' }
      : null,
  });
  if (isGlobeView()) syncDeepLinkUrl();
}

globeSet('setOnGlobeRouteClick', (routeId, route) => {
  if (!isGlobeView()) return;
  showGlobeRouteDetail(route);
});

// Day 55 — a tap on a migration opens its story (who moved, when, sources, how sure).
function formatMigrationSpan(m) {
  return `${formatGlobeYear(m.start)} — ${m.end >= 2025 ? 'today' : formatGlobeYear(m.end)}`;
}

function showGlobeMigrationDetail(m, pathName) {
  if (!m) return;
  clearGlobeEntitySelection({ syncUrl: false, closeDetail: false });
  const kind = m.forced ? 'Forced migration' : 'Migration';
  const relatedItems = (m.related || [])
    .map((ref) => resolveGlobePinRef(ref))
    .filter(Boolean)
    .map((info) => ({ id: info.id, name: info.title, icon: info.icon, view: info.view }));
  const path = (m.paths || []).find((p) => p.name === pathName);
  const stage = path
    ? ` You tapped: ${path.name} (${formatGlobeYear(path.start ?? m.start)} — ${formatGlobeYear(path.end ?? m.end)}).`
    : '';
  const description = `${m.description} Who moved: ${m.people}${stage}`;
  showDetail(`${m.icon ? m.icon + ' ' : ''}${m.name}`, `${formatMigrationSpan(m)} · ${kind}`, description, m.sources, {
    view: 'globe',
    id: null, // migrations aren't bookmarkable yet
    icon: '',
    name: m.name,
    dateLabel: formatMigrationSpan(m),
    kind: 'globe-migration',
    relatedItems,
    confidence: m.confidence
      ? { ...m.confidence, drawnSentence: 'Drawn as broad arrows: dashes move the way people went, and a wider line means more people.' }
      : null,
  });
  if (isGlobeView()) syncDeepLinkUrl();
}

globeSet('setOnGlobeMigrationClick', (id, m, pathName) => {
  if (!isGlobeView()) return;
  showGlobeMigrationDetail(m, pathName);
});

// Keep polygon-click handler registered even across remounts
globeSet('setOnGlobePolygonClick', (entityId) => {
  if (!isGlobeView()) return;
  selectGlobeEntity(entityId, { syncUrl: true, openDetail: true });
});


/** @type {string|null} Currently selected spatial entity on the globe */
let selectedGlobeEntityId = null;

/**
 * Find a swim-lane / topic item by id across loaded catalogues.
 * @returns {{ item: object, view: string }|null}
 */
function findTimelineCatalogueItem(itemId) {
  if (!itemId) return null;
  const topicOrder = [
    'civilisations', 'wars', 'technology', 'science', 'religion',
    'philosophy', 'art', 'economics', 'cosmic-history',
  ];
  for (const viewId of topicOrder) {
    const state = swimStates[viewId];
    if (!state) continue;
    const item = state.items.find((i) => i.id === itemId);
    if (item) return { item, view: viewId };
  }
  // Countries (lazy) — only search already-created country states to avoid loading all
  for (const key of Object.keys(swimStates)) {
    if (topicOrder.includes(key)) continue;
    const state = swimStates[key];
    if (!state) continue;
    const item = state.items.find((i) => i.id === itemId);
    if (item) return { item, view: isCountryViewId(key) ? 'country:' + key : key };
  }
  // Countries not opened yet — country data is bundled, so peek at the registry
  // without creating view state (keeps globe → country links working cold).
  const hit = COUNTRY_ITEM_INDEX.get(itemId);
  if (hit && !swimStates[hit.country]) return { item: hit.item, view: 'country:' + hit.country };
  return null;
}

/**
 * Resolve entity.timelineItemIds to real catalogue entries only (no invented ids).
 * @param {import('./globe-overlays.js').SpatialEntity|object} entity
 */
function resolveRelatedTimelineItems(entity) {
  const ids = Array.isArray(entity?.timelineItemIds) ? entity.timelineItemIds : [];
  const out = [];
  const seen = new Set();
  for (const tid of ids) {
    if (!tid || seen.has(tid)) continue;
    const hit = findTimelineCatalogueItem(tid);
    if (!hit) continue;
    seen.add(tid);
    out.push({
      id: hit.item.id,
      name: hit.item.name,
      icon: hit.item.icon || '',
      view: hit.view.startsWith('country:') ? hit.view : hit.view,
    });
  }
  return out;
}

function jumpToRelatedTimelineItem(viewParam, itemId) {
  if (!viewParam || !itemId) return;
  const resolved = resolveViewParam(viewParam);
  const viewId = resolved ? resolved.id : viewParam;
  if (isCountryViewId(viewId) && !swimStates[viewId]) {
    activateViewForDeepLink(viewId, { clearSelection: true });
    getOrCreateCountryState(viewId, () => jumpToRelatedTimelineItem(viewParam, itemId));
    afterTimelineSwitch();
    return;
  }
  activateViewForDeepLink(viewId, { clearSelection: true });
  clearGlobeEntitySelection({ syncUrl: false, closeDetail: false });
  const focused = focusItemById(itemId);
  if (!focused) {
    updateFiltersUI();
    draw();
  }
  syncDeepLinkUrl();
}

function formatGlobeEntityDateLabel(entity) {
  if (!G) return '';
  const life = G.getEntityLifespan(entity);
  const start = Number.isFinite(life.start) ? life.start : null;
  const end = Number.isFinite(life.end) ? life.end : null;
  if (start != null && end != null && Number.isFinite(start) && Number.isFinite(end)) {
    // Strip grace padding for display when we can use keyYears / overlay span
    const overlayYears = (entity.overlays || []).map((o) => Number(o?.year)).filter(Number.isFinite);
    if (overlayYears.length) {
      const oStart = Math.min(...overlayYears);
      const oEnd = Math.max(...overlayYears);
      return `${formatGlobeYear(oStart)} — ${formatGlobeYear(oEnd)}`;
    }
    return `${formatGlobeYear(start)} — ${formatGlobeYear(end)}`;
  }
  if (entity.keyYears?.length) {
    return 'Active around ' + formatGlobeYear(entity.keyYears[Math.floor(entity.keyYears.length / 2)]);
  }
  return 'Approximate footprint';
}

function isEntityActiveAtGlobeYear(entityId, year = globeYear) {
  if (!G) return false;
  if (G.isNationEntityId(entityId)) return G.isNationActiveAtYear(entityId, year);
  // Day 38: schematic empires hand off to the nations layer (from 1815 since Day 41).
  const active = G.getActiveSchematicOverlaysAtYear(year);
  return active.some(({ entity }) => entity.id === entityId);
}

function clearGlobeEntitySelection({ syncUrl = true, closeDetail = false } = {}) {
  if (!selectedGlobeEntityId && !closeDetail) {
    globeSet('setGlobeSelectedEntity', null);
    return;
  }
  selectedGlobeEntityId = null;
  globeSet('setGlobeSelectedEntity', null);
  updateGlobeOverlayPanelSelectionOnly();
  if (closeDetail) {
    const panel = document.getElementById('event-detail');
    if (panel && !panel.classList.contains('hidden') && detailContext?.kind === 'globe-entity') {
      panel.classList.add('hidden');
      clearDetailSources();
      clearDetailRelated();
      detailContext = null;
      updateDetailBookmarkButton();
    }
  }
  if (syncUrl && isGlobeView()) syncDeepLinkUrl();
}

/**
 * Select a spatial entity: highlight polygon + sidebar row, open detail panel.
 * @param {string} entityId
 * @param {{ syncUrl?: boolean, openDetail?: boolean, fromDeepLink?: boolean }} [opts]
 */
function selectGlobeEntity(entityId, { syncUrl = true, openDetail = true, fromDeepLink = false } = {}) {
  if (!entityId) return false;
  if (!G) {
    // Day 51: globe chunk still loading — select once it's here.
    loadGlobeApp().then(() => selectGlobeEntity(entityId, { syncUrl, openDetail, fromDeepLink })).catch(() => {});
    return true;
  }
  if (G.isNationEntityId(entityId)) return selectGlobeNation(entityId, { syncUrl, openDetail, fromDeepLink });
  const entity = G.getSpatialEntityById(entityId);
  if (!entity) return false;

  // Deep links: only select if active at the restored year
  if (fromDeepLink && !isEntityActiveAtGlobeYear(entity.id)) {
    return false;
  }

  // Day 40: selecting something on a hidden layer (sidebar, deep link) switches that layer back on.
  revealGlobeLayerFor(entity.type === 'people' ? 'peoples' : entity.type === 'presence' ? 'presence' : 'polities');

  // Ensure layer shows this entity type when selecting from a filtered view
  const layer = G.getOverlayLayerFilter();
  if (layer === 'polities' && (entity.type === 'people' || entity.type === 'presence')) {
    globeSet('setOverlayLayerFilter', 'both');
    syncGlobeLayerToggleUI();
  } else if (layer === 'peoples' && entity.type !== 'people') {
    globeSet('setOverlayLayerFilter', 'both');
    syncGlobeLayerToggleUI();
  } else if (layer === 'presence' && entity.type !== 'presence') {
    globeSet('setOverlayLayerFilter', 'both');
    syncGlobeLayerToggleUI();
  }

  // If not active at current year (sidebar/manual), jump year to a sensible key year
  if (!isEntityActiveAtGlobeYear(entity.id)) {
    const keyYears = (entity.keyYears || []).filter((y) => Number.isFinite(y));
    const life = G.getEntityLifespan(entity);
    let y;
    if (keyYears.length) {
      y = keyYears.reduce((best, k) =>
        Math.abs(k - globeYear) < Math.abs(best - globeYear) ? k : best, keyYears[0]);
    } else {
      const start = Number.isFinite(life.start) ? Math.max(life.start, GLOBE_YEAR_MIN) : globeYear;
      const end = Number.isFinite(life.end) ? Math.min(life.end, GLOBE_YEAR_MAX) : globeYear;
      y = Math.round((start + end) / 2);
    }
    setGlobeYear(y, { syncUrl: false });
  }

  selectedGlobeEntityId = entity.id;
  globeSet('setGlobeSelectedEntity', entity.id);
  updateGlobeOverlayPanel();

  if (openDetail) {
    const dateLabel = formatGlobeEntityDateLabel(entity);
    const relatedItems = resolveRelatedTimelineItems(entity);
    const typeLabel =
      entity.type === 'people' ? 'People' : entity.type === 'presence' ? 'Presence' : 'Polity';
    const eraName = G.entityNameAt(entity, globeYear);
    showDetail(
      eraName,
      `${dateLabel} · ${typeLabel}`,
      entity.description || '',
      entity.sources,
      {
        view: 'globe',
        id: entity.id,
        icon: '',
        name: eraName,
        dateLabel,
        kind: 'globe-entity',
        relatedItems,
        confidence: confidenceForEntity(entity, globeYear, G.getActiveOverlaysAtYear(globeYear, [entity])[0]?.overlay || null),
      },
    );
  }

  if (syncUrl) syncDeepLinkUrl();
  return true;
}

/**
 * Day 38: select a nation (1815–2025 since Day 41). Title / dates follow the period active at the
 * current year (e.g. "Gold Coast (British)" in 1950, "Ghana" in 1960).
 */
function selectGlobeNation(entityId, { syncUrl = true, openDetail = true, fromDeepLink = false } = {}) {
  if (!G) return false;
  if (!G.getNationEntityById(entityId)) return false;
  if (!G.isNationActiveAtYear(entityId, globeYear)) {
    if (fromDeepLink) return false;
    const y = G.nearestNationYear(entityId, globeYear);
    if (y == null) return false;
    setGlobeYear(y, { syncUrl: false });
  }
  const entity = G.getNationEntityById(entityId, globeYear);
  revealGlobeLayerFor('polities');
  selectedGlobeEntityId = entity.id;
  globeSet('setGlobeSelectedEntity', entity.id);
  updateGlobeOverlayPanel();
  if (openDetail) showGlobeNationDetail(entity);
  if (syncUrl) syncDeepLinkUrl();
  return true;
}

function showGlobeNationDetail(entity) {
  const per = entity.period;
  // The nations layer starts in 1815, so periods "from 1815" usually began earlier.
  const start = per.from <= GLOBE_NATIONS_START ? `by ${GLOBE_NATIONS_START}` : formatGlobeYear(per.from);
  const dateLabel = `${start} — ${per.to == null ? 'today' : formatGlobeYear(per.to)}`;
  showDetail(entity.name, `${dateLabel} · ${entity.kindLabel}`, entity.description || '', entity.sources, {
    view: 'globe',
    id: entity.id,
    icon: '',
    name: entity.name,
    dateLabel,
    kind: 'globe-entity',
    relatedItems: resolveRelatedTimelineItems(entity),
    confidence: confidenceForNationPeriod(per, globeYear, entity.tableId),
  });
}

function updateGlobeOverlayPanelSelectionOnly() {
  if (!globeOverlayList) return;
  globeOverlayList.querySelectorAll('.globe-overlay-item').forEach((el) => {
    const id = el.dataset.entityId;
    el.classList.toggle('is-selected', Boolean(selectedGlobeEntityId && id === selectedGlobeEntityId));
    el.setAttribute('aria-pressed', selectedGlobeEntityId && id === selectedGlobeEntityId ? 'true' : 'false');
  });
}

function updateGlobeOverlayPanel() {
  if (!globeOverlayList || !G) return;
  const active = G.getActiveSchematicOverlaysAtYear(globeYear);
  const nations = G.getActiveNationsAtYear(globeYear);
  const yearLabel = formatGlobeYear(globeYear);

  if (globeOverlayPanelHeading) {
    globeOverlayPanelHeading.textContent = active.length || nations.length
      ? `Overlays at ${yearLabel}`
      : `Overlays near ${yearLabel}`;
  }

  globeOverlayList.innerHTML = '';
  if (!active.length && !nations.length) {
    globeOverlayList.classList.add('hidden');
    if (globeOverlayEmpty) globeOverlayEmpty.classList.remove('hidden');
    return;
  }

  globeOverlayList.classList.remove('hidden');
  if (globeOverlayEmpty) globeOverlayEmpty.classList.add('hidden');

  for (const { entity, overlay } of active) {
    const li = document.createElement('li');
    li.className = 'globe-overlay-list-entry';
    const isPeople = entity.type === 'people';
    const isPresence = entity.type === 'presence';
    const selected = selectedGlobeEntityId === entity.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'globe-overlay-item' +
      (isPresence ? ' is-presence' : isPeople ? ' is-people' : ' is-polity') +
      (selected ? ' is-selected' : '') +
      (globeHiddenLayers.has(isPresence ? 'presence' : isPeople ? 'peoples' : 'polities') ? ' is-layer-hidden' : '');
    btn.dataset.entityId = entity.id;
    btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    btn.setAttribute('aria-label', 'Show details for ' + entity.name);

    const swatch = document.createElement('span');
    swatch.className =
      'globe-overlay-swatch' +
      (isPresence ? ' is-presence' : isPeople ? ' is-people' : '');
    // Day 35: swatches mirror the globe styling (peoples hatched, presence soft wash).
    swatch.style.background = isPeople
      ? `repeating-linear-gradient(45deg, ${entity.color} 0 2px, transparent 2px 4px)`
      : entity.color;
    swatch.setAttribute('aria-hidden', 'true');

    const body = document.createElement('div');
    body.className = 'globe-overlay-item-body';

    const nameRow = document.createElement('div');
    nameRow.className = 'globe-overlay-item-name-row';

    const name = document.createElement('div');
    name.className = 'globe-overlay-item-name';
    name.textContent = G.entityNameAt(entity, globeYear);

    const badge = document.createElement('span');
    badge.className = 'globe-overlay-type-badge';
    badge.textContent = isPresence ? 'Presence' : isPeople ? 'People' : 'Polity';

    nameRow.appendChild(name);
    nameRow.appendChild(badge);

    const meta = document.createElement('div');
    meta.className = 'globe-overlay-item-meta';
    if (overlay) {
      // Day 44: the list says how sure the shape is (was the drawing detail level).
      const conf = confidenceForEntity(entity, globeYear, overlay);
      const label = overlay.label || G.formatOverlayYear(overlay.year);
      meta.textContent = `${label} · ${conf.level}`;
      meta.title = conf.reason;
    } else {
      meta.textContent = 'Key year nearby (no snapshot label)';
    }

    body.appendChild(nameRow);
    body.appendChild(meta);
    btn.appendChild(swatch);
    btn.appendChild(body);
    btn.addEventListener('click', () => {
      selectGlobeEntity(entity.id, { syncUrl: true, openDetail: true });
    });
    li.appendChild(btn);
    globeOverlayList.appendChild(li);
  }

  if (nations.length) appendGlobeNationsGroup(nations);
}

/** Day 38: nations (1815–2025 since Day 41) sit in one collapsible group so they don't bury empires / peoples. */
let globeNationsGroupOpen = false;
function appendGlobeNationsGroup(nations) {
  const li = document.createElement('li');
  li.className = 'globe-overlay-list-entry globe-nations-group-entry';
  const details = document.createElement('details');
  details.className = 'globe-nations-group' + (globeHiddenLayers.has('polities') ? ' is-layer-hidden' : '');
  const hasSelected = nations.some(({ entity }) => entity.id === selectedGlobeEntityId);
  details.open = globeNationsGroupOpen || hasSelected;
  details.addEventListener('toggle', () => {
    globeNationsGroupOpen = details.open;
  });
  const summary = document.createElement('summary');
  summary.className = 'globe-nations-summary';
  const colonies = nations.filter(({ period }) => ['colony', 'dominion', 'vassal'].includes(period.kind)).length;
  summary.textContent = `Nations and territories (${nations.length})` + (colonies ? ` · ${colonies} colonies, dominions or vassals` : '');
  details.appendChild(summary);
  const ul = document.createElement('ul');
  ul.className = 'globe-nations-list';
  for (const { entity } of nations) {
    const row = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    const selected = selectedGlobeEntityId === entity.id;
    btn.className = 'globe-overlay-item is-nation' + (selected ? ' is-selected' : '');
    btn.dataset.entityId = entity.id;
    btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    btn.setAttribute('aria-label', 'Show details for ' + entity.name);
    const swatch = document.createElement('span');
    swatch.className = 'globe-overlay-swatch is-nation' + (entity.nationKind === 'state' ? '' : ' is-colony');
    swatch.style.background = entity.color;
    swatch.setAttribute('aria-hidden', 'true');
    const body = document.createElement('div');
    body.className = 'globe-overlay-item-body';
    const name = document.createElement('div');
    name.className = 'globe-overlay-item-name';
    name.textContent = entity.name;
    const meta = document.createElement('div');
    meta.className = 'globe-overlay-item-meta';
    const per = entity.period;
    const from = per.from <= GLOBE_NATIONS_START ? `by ${GLOBE_NATIONS_START}` : per.from;
    meta.textContent = `${entity.kindLabel} · ${from}–${per.to == null ? 'today' : per.to}`;
    body.appendChild(name);
    body.appendChild(meta);
    btn.appendChild(swatch);
    btn.appendChild(body);
    btn.addEventListener('click', () => selectGlobeEntity(entity.id, { syncUrl: true, openDetail: true }));
    row.appendChild(btn);
    ul.appendChild(row);
  }
  details.appendChild(ul);
  li.appendChild(details);
  globeOverlayList.appendChild(li);
}

function updateGlobeYearUI() {
  const label = formatGlobeYear(globeYear);
  if (globeYearLabel) globeYearLabel.textContent = label;
  if (globeYearCaption) globeYearCaption.textContent = globeCaptionForYear(globeYear);
  ensureScrubWindowContains(globeYear);
  if (globeYearSlider) {
    globeYearSlider.value = String(globeYear);
    globeYearSlider.setAttribute('aria-valuenow', String(globeYear));
    globeYearSlider.setAttribute('aria-valuetext', label);
  }
  document.querySelectorAll('.globe-year-preset').forEach((btn) => {
    const y = Number(btn.dataset.year);
    btn.classList.toggle('is-active', y === globeYear);
  });
  updateGlobePopulation();
  updateGlobeOverlayPanel();
  globeSet('setGlobeOverlayYear', globeYear);
}

// Day 67: approximate world population next to the year readout. The data (≈2 KB) loads with
// the globe UI the first time it's needed, never with the timeline landing.

function updateGlobePopulation() {
  if (!globePopValue) return;
  if (!populationModule) {
    populationLoading ||= import('./population.js')
      .then((m) => {
        populationModule = m;
        updateGlobePopulation();
      })
      .catch(() => globePopBtn?.closest('.globe-pop-wrap')?.setAttribute('hidden', ''));
    return;
  }
  const { worldPopulation, formatPopulation, populationSourceFor } = populationModule;
  const pop = worldPopulation(globeYear);
  const long = formatPopulation(pop, globeYear);
  globePopValue.textContent = `≈ ${long}`;
  globePopValue.dataset.short = `≈ ${formatPopulation(pop, globeYear, { short: true })}`;
  if (globePopBtn) globePopBtn.setAttribute('aria-label', `World population in ${formatGlobeYear(globeYear)}: about ${long}. Show sources`);
  if (globePopSource) globePopSource.textContent = `${formatGlobeYear(globeYear)}: ${populationSourceFor(globeYear)}`;
}

function setGlobePopNoteOpen(open) {
  if (!globePopBtn || !globePopNote) return;
  globePopNote.hidden = !open;
  globePopBtn.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('globe-pop-open', open);
}

globePopBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  setGlobePopNoteOpen(globePopNote?.hidden);
});
document.addEventListener('click', (e) => {
  if (globePopNote && !globePopNote.hidden && !e.target.closest?.('.globe-pop-wrap')) setGlobePopNoteOpen(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && globePopNote && !globePopNote.hidden) setGlobePopNoteOpen(false);
});

function setGlobeYear(yearRaw, { syncUrl = true } = {}) {
  let year = Math.round(Number(yearRaw));
  if (!Number.isFinite(year)) return;
  year = Math.max(GLOBE_YEAR_MIN, Math.min(GLOBE_YEAR_MAX, year));
  const prevYear = globeYear;
  globeYear = year;
  // Drop selection if the entity is no longer active at the new year
  if (selectedGlobeEntityId && !isEntityActiveAtGlobeYear(selectedGlobeEntityId, year)) {
    clearGlobeEntitySelection({ syncUrl: false, closeDetail: true });
  } else if (G && selectedGlobeEntityId && G.isNationEntityId(selectedGlobeEntityId)) {
    // Day 38: a nation's name / status can change while scrubbing (colony → independent).
    const before = G.getNationPeriodAtYear(selectedGlobeEntityId, prevYear);
    const after = G.getNationPeriodAtYear(selectedGlobeEntityId, year);
    const panel = document.getElementById('event-detail');
    if (before !== after && panel && !panel.classList.contains('hidden') && detailContext?.kind === 'globe-entity') {
      showGlobeNationDetail(G.getNationEntityById(selectedGlobeEntityId, year));
    }
  }
  if (globeTour) globeTour.handleUserManualScrub();
  updateGlobeYearUI();
  if (syncUrl) syncDeepLinkUrl();
}

// ------------------------------------------------------------
// Day 40 — zoomable year scrubber (Arthur: "scrubbing should be able to zoom in a bit … the
// last 100 years a lot moves around but it's hard to get that fine-grained scrubbing").
// The slider shows a time window [lo, hi] inside 3000 BCE–2025: scroll the wheel or pinch on
// it to zoom around that point, +/− buttons zoom around the current year, "All" resets.
// It always moves in single years; dragging into an end of a zoomed window pages it along;
// ←/→ step one year anywhere in globe mode (Shift: ten). The window always contains the year.
// ------------------------------------------------------------
const SCRUB_MIN_SPAN = 12;
const scrubWindow = { lo: GLOBE_YEAR_MIN, hi: GLOBE_YEAR_MAX };
const scrubTrack = document.getElementById('globe-scrub-track');
const scrubRangeLabel = document.getElementById('globe-scrub-range');
const scrubZoomInBtn = document.getElementById('globe-scrub-zoom-in');
const scrubZoomOutBtn = document.getElementById('globe-scrub-zoom-out');
const scrubResetBtn = document.getElementById('globe-scrub-reset');
const scrubTickEls = ['globe-tick-start', 'globe-tick-mid', 'globe-tick-end'].map((id) => document.getElementById(id));

function isScrubZoomed() {
  return scrubWindow.lo > GLOBE_YEAR_MIN || scrubWindow.hi < GLOBE_YEAR_MAX;
}

function shortGlobeYear(y) {
  return y < 0 ? `${Math.abs(y).toLocaleString()} BCE` : y === 0 ? '1 BCE' : y < 1000 ? `${y} CE` : String(y);
}

function applyScrubWindow() {
  const { lo, hi } = scrubWindow;
  if (globeYearSlider) {
    globeYearSlider.min = String(lo);
    globeYearSlider.max = String(hi);
    globeYearSlider.setAttribute('aria-valuemin', String(lo));
    globeYearSlider.setAttribute('aria-valuemax', String(hi));
    globeYearSlider.value = String(globeYear);
  }
  const zoomed = isScrubZoomed();
  const span = hi - lo;
  if (scrubRangeLabel) {
    scrubRangeLabel.textContent = zoomed ? `${shortGlobeYear(lo)}–${shortGlobeYear(hi)} · ${span} yrs` : 'All years';
  }
  const mid = Math.round((lo + hi) / 2);
  const ticks = [lo, mid, hi];
  scrubTickEls.forEach((el, i) => {
    if (el) el.textContent = shortGlobeYear(ticks[i]);
  });
  document.body.classList.toggle('globe-scrub-zoomed', zoomed);
  if (scrubResetBtn) scrubResetBtn.disabled = !zoomed;
  if (scrubZoomOutBtn) scrubZoomOutBtn.disabled = !zoomed;
  if (scrubZoomInBtn) scrubZoomInBtn.disabled = span <= SCRUB_MIN_SPAN;
}

/** Clamp to the full range and keep the current year inside the window (shifting, not resizing). */
function setScrubWindow(lo, hi) {
  let span = Math.round(hi - lo);
  span = Math.max(SCRUB_MIN_SPAN, Math.min(GLOBE_YEAR_MAX - GLOBE_YEAR_MIN, span));
  let a = Math.round(lo);
  a = Math.max(GLOBE_YEAR_MIN, Math.min(GLOBE_YEAR_MAX - span, a));
  if (globeYear < a) a = Math.max(GLOBE_YEAR_MIN, globeYear);
  if (globeYear > a + span) a = Math.min(GLOBE_YEAR_MAX - span, globeYear);
  scrubWindow.lo = a;
  scrubWindow.hi = a + span;
  applyScrubWindow();
}

function ensureScrubWindowContains(year) {
  if (year >= scrubWindow.lo && year <= scrubWindow.hi) return;
  // Jumps (presets, deep links, sidebar) keep the zoom level and centre the window on the year.
  const span = scrubWindow.hi - scrubWindow.lo;
  setScrubWindow(year - span / 2, year + span / 2);
}

/** Zoom by `factor` (<1 zooms in) keeping `anchorYear` at the same spot on the slider. */
function zoomScrubWindow(factor, anchorYear = globeYear) {
  const { lo, hi } = scrubWindow;
  const span = hi - lo;
  const nextSpan = Math.max(SCRUB_MIN_SPAN, Math.min(GLOBE_YEAR_MAX - GLOBE_YEAR_MIN, span * factor));
  if (Math.round(nextSpan) === span) return;
  const t = span > 0 ? (anchorYear - lo) / span : 0.5;
  setScrubWindow(anchorYear - t * nextSpan, anchorYear - t * nextSpan + nextSpan);
}

function scrubYearAtClientX(clientX) {
  if (!globeYearSlider) return globeYear;
  const r = globeYearSlider.getBoundingClientRect();
  const t = r.width > 0 ? Math.max(0, Math.min(1, (clientX - r.left) / r.width)) : 0.5;
  return scrubWindow.lo + t * (scrubWindow.hi - scrubWindow.lo);
}

if (globeYearSlider) {
  globeYearSlider.addEventListener('input', (e) => {
    if (scrubPinch) {
      // Two fingers are zooming the scrubber — don't let the first finger drag the year too.
      e.target.value = String(globeYear);
      return;
    }
    const y = Math.round(Number(e.target.value));
    setGlobeYear(y);
    // Dragging into either end of a zoomed window pages it along (5% of the window per move).
    const step = Math.max(1, Math.round((scrubWindow.hi - scrubWindow.lo) * 0.05));
    if (isScrubZoomed() && y >= scrubWindow.hi && scrubWindow.hi < GLOBE_YEAR_MAX) {
      setScrubWindow(scrubWindow.lo + step, scrubWindow.hi + step);
    } else if (isScrubZoomed() && y <= scrubWindow.lo && scrubWindow.lo > GLOBE_YEAR_MIN) {
      setScrubWindow(scrubWindow.lo - step, scrubWindow.hi - step);
    }
  });
}

/** +/− buttons: zoom and centre the window on the current year (clamped at the ends). */
function zoomScrubWindowAroundYear(factor) {
  const span = scrubWindow.hi - scrubWindow.lo;
  const nextSpan = Math.max(SCRUB_MIN_SPAN, Math.min(GLOBE_YEAR_MAX - GLOBE_YEAR_MIN, span * factor));
  setScrubWindow(globeYear - nextSpan / 2, globeYear + nextSpan / 2);
}

if (scrubZoomInBtn) scrubZoomInBtn.addEventListener('click', () => zoomScrubWindowAroundYear(0.25));
if (scrubZoomOutBtn) scrubZoomOutBtn.addEventListener('click', () => zoomScrubWindowAroundYear(4));
if (scrubResetBtn) scrubResetBtn.addEventListener('click', () => setScrubWindow(GLOBE_YEAR_MIN, GLOBE_YEAR_MAX));

if (scrubTrack) {
  // Wheel / trackpad: vertical zooms around the pointer, horizontal pans the window.
  scrubTrack.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const span = scrubWindow.hi - scrubWindow.lo;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      const dx = e.deltaX * unit;
      const dy = e.deltaY * unit;
      if (Math.abs(dx) > Math.abs(dy)) {
        const w = globeYearSlider?.getBoundingClientRect().width || 600;
        const shift = (dx / w) * span;
        // Panning may leave the year behind: bring the year along at the window edge.
        const lo = Math.max(GLOBE_YEAR_MIN, Math.min(GLOBE_YEAR_MAX - span, scrubWindow.lo + shift));
        const y = Math.max(Math.round(lo), Math.min(Math.round(lo + span), globeYear));
        if (y !== globeYear) setGlobeYear(y);
        setScrubWindow(lo, lo + span);
        return;
      }
      zoomScrubWindow(Math.exp(dy * 0.002), scrubYearAtClientX(e.clientX));
    },
    { passive: false },
  );
}

// Pinch on the scrubber (phones / tablets): zoom around the midpoint between the fingers.
let scrubPinch = null;
let scrubTouchStartYear = null;
if (scrubTrack) {
  const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  scrubTrack.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) scrubTouchStartYear = globeYear;
      if (e.touches.length === 2) {
        if (scrubTouchStartYear != null && scrubTouchStartYear !== globeYear) setGlobeYear(scrubTouchStartYear);
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        scrubPinch = {
          d0: Math.max(10, dist(e.touches)),
          lo: scrubWindow.lo,
          hi: scrubWindow.hi,
          anchor: scrubYearAtClientX(midX),
        };
        e.preventDefault();
      }
    },
    { passive: false },
  );
  scrubTrack.addEventListener(
    'touchmove',
    (e) => {
      if (!scrubPinch || e.touches.length < 2) return;
      e.preventDefault();
      const span0 = scrubPinch.hi - scrubPinch.lo;
      const nextSpan = Math.max(SCRUB_MIN_SPAN, Math.min(GLOBE_YEAR_MAX - GLOBE_YEAR_MIN, (span0 * scrubPinch.d0) / Math.max(10, dist(e.touches))));
      const t = (scrubPinch.anchor - scrubPinch.lo) / span0;
      setScrubWindow(scrubPinch.anchor - t * nextSpan, scrubPinch.anchor - t * nextSpan + nextSpan);
    },
    { passive: false },
  );
  const endPinch = (e) => {
    if (e.touches.length < 2 && scrubPinch) {
      scrubPinch = null;
      if (globeYearSlider) globeYearSlider.value = String(globeYear);
    }
    if (e.touches.length === 0) scrubTouchStartYear = null;
  };
  scrubTrack.addEventListener('touchend', endPinch);
  scrubTrack.addEventListener('touchcancel', endPinch);
}

// ←/→ step one year (Shift: ten) anywhere in globe mode; the slider itself already does this natively.
document.addEventListener('keydown', (e) => {
  if (!isGlobeView() || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target;
  if (t === globeYearSlider) return;
  if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  e.preventDefault();
  setGlobeYear(globeYear + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 10 : 1));
});

applyScrubWindow();

document.querySelectorAll('.globe-year-preset').forEach((btn) => {
  btn.addEventListener('click', () => setGlobeYear(btn.dataset.year));
});

function syncGlobeLayerToggleUI() {
  const active = G ? G.getOverlayLayerFilter() : 'both';
  document.querySelectorAll('.globe-layer-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.layer === active);
  });
}

function setGlobeOverlayLayer(layer, { syncUrl = true } = {}) {
  globeSet('setOverlayLayerFilter', layer);
  syncGlobeLayerToggleUI();
  updateGlobeOverlayPanel();
  globeSet('setGlobeOverlayYear', globeYear);
  if (syncUrl && isGlobeView()) syncDeepLinkUrl();
}

document.querySelectorAll('.globe-layer-btn').forEach((btn) => {
  btn.addEventListener('click', () => setGlobeOverlayLayer(btn.dataset.layer));
});
syncGlobeLayerToggleUI();

document.addEventListener('visibilitychange', () => {
  if (!isGlobeView()) return;
  if (!G) return;
  if (document.hidden) G.pauseGlobe();
  else {
    const host = document.getElementById('globe-canvas-host');
    G.mountGlobe(host, { year: globeYear }).catch(() => {});
  }
});

// ============================================================
// Theme toggle
// ============================================================
initTheme();
// Day 47: redraw the canvas once the brand web fonts have loaded.
document.fonts?.ready?.then(() => draw());
const themeToggleBtn = document.getElementById('theme-toggle');
themeToggleBtn.textContent = currentTheme().name === 'dark' ? '🌙' : '☀️';
themeToggleBtn.addEventListener('click', () => {
  const name = toggleTheme();
  themeToggleBtn.textContent = name === 'dark' ? '🌙' : '☀️';
  draw();
});

// ============================================================
// Init
// ============================================================
window.addEventListener('resize', () => {
  resize();
  positionTimelineSearchResults();
  if (filtersPanel && !filtersPanel.classList.contains('hidden')) positionFiltersPanel();
  if (bookmarksPanel && !bookmarksPanel.classList.contains('hidden')) positionBookmarksPanel();
});
var globeTour = createGlobeTourController({
  getGlobeApp: loadGlobeApp,
  isGlobeView,
  setGlobeYear,
  getGlobeYear: () => globeYear,
  ensureYearInScrubWindow: ensureScrubWindowContains,
  onSyncUrl: syncDeepLinkUrl,
});

applyDeepLinkFromUrl();
updateFiltersUI();
updateBookmarksUI();
resize();
maybeShowGestureHint();
canvas.style.cursor = 'grab';

// Day 45 — Feedback button + panel (src/feedback.js; where it goes is set in src/feedback-config.js).
initSupport();
initMobileMenu();
initGlobeInfoToggle();
// Day 60 — 🔗 Share: this exact view (deep link + caption), copy, social links, globe PNG.
initShare({
  getShare: () => {
    syncDeepLinkUrl();
    const globe = isGlobeView();
    const url = new URL(window.location.href);
    for (const k of ['globeDebug', 'feedback', 'support', 'share']) url.searchParams.delete(k);
    if (globe && G) {
      const at = G.getGlobeCameraAt();
      if (at) url.searchParams.set('at', at);
    }
    const detail = document.getElementById('event-detail');
    const title = detail && !detail.classList.contains('hidden') ? document.getElementById('detail-title')?.textContent.trim() : '';
    const date = title ? document.getElementById('detail-date')?.textContent.trim() : '';
    const yearLabel = globe ? formatGlobeYear(globeYear) : '';
    let caption;
    if (title) caption = `${title}${date ? ` (${date})` : ''}, on The Everything Timeline`;
    else if (globe) caption = `The world in ${yearLabel}, on The Everything Timeline`;
    else if (currentView === 'cosmic') caption = 'From the Big Bang to today, on The Everything Timeline';
    else caption = `${viewLabelForParam(getDeepLinkViewParam()).replace(/^Countries › /, '')} through time, on The Everything Timeline`;
    return { url: url.toString().replace(/%2C/gi, ','), caption, globe, yearLabel, title };
  },
  snapshot: () => (isGlobeView() && G && G.snapshotGlobeCanvas ? G.snapshotGlobeCanvas() : null),
  openFeedback: (prefill) => openFeedback({ prefill }),
});
initFeedback({
  getContext: () => {
    const globe = isGlobeView();
    return {
      view: currentView,
      year: globe ? globeYear : null,
      at: globe && G ? G.getGlobeCameraAt() : null,
      entity: globe ? selectedGlobeEntityId : null,
      item: globe ? null : getSelectedDeepLinkId?.() || null,
      fullscreen: globe && globeFullscreen,
    };
  },
});

// ------------------------------------------------------------
// Day 49 — globe loading state (Arthur: "the globe takes a long time to load"). Gold ring +
// brand mark + "Loading the globe…" with Earth → Borders → Cities steps; shown the moment the
// globe opens, faded out once the earth and borders are on screen. It lives inside the globe
// host, so the timeline is never covered. Globe code + the first earth texture are also
// prefetched on hover / focus / touch of a Globe button.
// ------------------------------------------------------------
function globeLoadingEl() {
  return document.querySelector('.globe-loading');
}
var globeLoadingHideTimer = null;
// A function (not a const): a ?view=globe deep link shows the loader while this module is
// still evaluating, before anything declared down here has been assigned.
function globeLoadingText(step) {
  return { start: 'Loading the globe…', engine: 'Painting the earth…', earth: 'Drawing the borders…' }[step];
}

function showGlobeLoading() {
  const el = globeLoadingEl();
  if (!el) return;
  clearTimeout(globeLoadingHideTimer);
  el.querySelectorAll('[data-step]').forEach((li) => li.classList.remove('is-done'));
  el.querySelector('.globe-loading-title').textContent = globeLoadingText('start');
  el.classList.remove('is-leaving');
  el.classList.add('is-visible');
  syncGlobeLoading();
}

function hideGlobeLoading({ immediate = false } = {}) {
  const el = globeLoadingEl();
  if (!el || !el.classList.contains('is-visible')) return;
  clearTimeout(globeLoadingHideTimer);
  if (immediate) {
    el.classList.remove('is-visible', 'is-leaving');
    return;
  }
  el.classList.add('is-leaving');
  globeLoadingHideTimer = setTimeout(() => el.classList.remove('is-visible', 'is-leaving'), 450);
}

function syncGlobeLoading() {
  const el = globeLoadingEl();
  if (!el || !el.classList.contains('is-visible') || el.classList.contains('is-leaving')) return;
  const steps = new Set(G ? G.getGlobeLoadSteps() : []);
  el.querySelectorAll('[data-step]').forEach((li) => li.classList.toggle('is-done', steps.has(li.dataset.step)));
  const title = el.querySelector('.globe-loading-title');
  if (steps.has('earth')) title.textContent = globeLoadingText('earth');
  else if (steps.has('engine')) title.textContent = globeLoadingText('engine');
  if (steps.has('earth') && steps.has('borders')) {
    clearTimeout(globeLoadingHideTimer);
    // give the cities step a moment to tick if it is about to land, then fade
    globeLoadingHideTimer = setTimeout(() => hideGlobeLoading(), steps.has('places') ? 150 : 400);
  }
}

window.addEventListener('et-globe-load', () => syncGlobeLoading());

for (const btn of document.querySelectorAll('.mode-switch-btn[data-mode="globe"]')) {
  const warm = () => {
    if (!isGlobeView()) loadGlobeApp().then((m) => m.prefetchGlobe()).catch(() => {});
  };
  btn.addEventListener('pointerenter', warm, { passive: true });
  btn.addEventListener('focus', warm);
  btn.addEventListener('touchstart', warm, { passive: true });
}

// ------------------------------------------------------------
// Day 49b — timeline loader (Arthur: "you need a loader on the Timeline view too"). The splash in
// index.html shows before any CSS / JS; it fades once the canvas has drawn a full frame with the
// brand fonts ready (a ?view=globe load hands over to the globe loader instead). Switching to a
// timeline view that still waits on fonts shows the same ring inside the canvas area.
// ------------------------------------------------------------
function fontsSettled() {
  const f = document.fonts;
  if (!f || !f.ready) return Promise.resolve();
  return Promise.race([f.ready, new Promise((r) => setTimeout(r, 6000))]);
}

function fadeOutAndRemove(el) {
  if (!el || el.classList.contains('is-leaving')) return;
  el.classList.add('is-leaving');
  setTimeout(() => el.remove(), 500);
}

function finishAppLoader() {
  const el = document.getElementById('app-loader');
  if (!el) return;
  if (isGlobeView()) {
    // the globe has its own loader (inside the globe area)
    fadeOutAndRemove(el);
    return;
  }
  Promise.all([fontsSettled(), pendingViewData()]).then(() => {
    draw();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        try {
          performance.mark('et-timeline-ready');
        } catch (_) {
          // ignore
        }
        fadeOutAndRemove(el);
      }),
    );
  });
}

function timelineNeedsWait() {
  return Boolean(document.fonts && document.fonts.status !== 'loaded');
}

function showTimelineLoading() {
  const host = document.getElementById('timeline-container');
  if (!host || host.querySelector('.timeline-loading')) return;
  const el = document.createElement('div');
  el.className = 'globe-loading timeline-loading is-visible';
  el.setAttribute('role', 'status');
  el.innerHTML =
    '<div class="globe-loading-mark" aria-hidden="true"><span class="globe-loading-ring"></span>' +
    '<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor"><circle cx="16" cy="16" r="10.5" stroke-width="1.6"/>' +
    '<path d="M1.5 16h29" stroke-width="1.7" stroke-linecap="round"/><circle cx="16" cy="16" r="2.4" fill="currentColor" stroke="none"/></svg></div>' +
    '<p class="globe-loading-title">Loading the timeline…</p>';
  host.appendChild(el);
  Promise.all([fontsSettled(), pendingViewData()]).then(() => {
    draw();
    requestAnimationFrame(() => fadeOutAndRemove(el));
  });
}

function afterTimelineSwitch() {
  if (!isGlobeView() && (timelineNeedsWait() || pendingViewData())) showTimelineLoading();
}

finishAppLoader();
