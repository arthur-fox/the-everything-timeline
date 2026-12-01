/**
 * "Cradles of civilisation" panel (data: src/cradles.js). Off unless chosen; src/main.js owns the
 * on/off state (`cradlesOn`, `?cradles=1`) and the globe / timeline highlight, this file only draws
 * the panel and calls back for "Show on globe" / "Show on timeline". Phones get a bottom sheet that
 * folds down to its header after a jump, so the globe stays visible.
 */
import './cradles.css';
import { CRADLES, CRADLES_INTRO } from './cradles.js';

const PHONE = window.matchMedia('(max-width: 700px)');

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

/**
 * @param {{ onClose: () => void, onGlobe: (cradle: object) => void, onTimeline: (cradle: object) => void }} hooks
 */
export function initCradlesPanel(hooks) {
  const panel = document.getElementById('cradles-panel');
  const list = document.getElementById('cradles-list');
  const intro = document.getElementById('cradles-intro');
  const fold = document.getElementById('cradles-fold');
  const close = document.getElementById('cradles-close');
  if (!panel || !list) return { setOpen() {}, setFolded() {} };
  if (intro) intro.textContent = CRADLES_INTRO;

  for (const c of CRADLES) {
    const li = el('li', 'cradle-card');
    li.dataset.cradle = c.id;
    const head = el('div', 'cradle-head');
    head.append(el('span', 'cradle-dot'), el('span', 'cradle-name', c.name));
    if (c.secondary) head.append(el('span', 'cradle-tag', 'semi-independent?'));
    li.append(head, el('div', 'cradle-when', `${c.startLabel} · ${c.region}`));
    for (const line of c.lines) li.append(el('p', 'cradle-line', line));
    if (c.debate) {
      const d = el('p', 'cradle-debate');
      d.append(el('strong', null, 'Debated: '), document.createTextNode(c.debate));
      li.append(d);
    }
    const actions = el('div', 'cradle-actions');
    const g = el('button', 'cradle-go', 'Show on globe');
    g.type = 'button';
    g.setAttribute('aria-label', `Show ${c.name} on the globe`);
    g.addEventListener('click', (e) => {
      e.stopPropagation();
      hooks.onGlobe(c);
      setTimeout(position, 350);
      if (PHONE.matches) setFolded(true);
    });
    const t = el('button', 'cradle-go is-secondary', 'Timeline');
    t.type = 'button';
    t.setAttribute('aria-label', `Show ${c.name} on the timeline`);
    t.addEventListener('click', (e) => {
      e.stopPropagation();
      hooks.onTimeline(c);
      setTimeout(position, 350);
      if (PHONE.matches) setFolded(true);
    });
    actions.append(g, t);
    li.append(actions);
    const src = el('p', 'cradle-sources');
    src.append(document.createTextNode('Sources: '));
    c.sources.forEach((s, i) => {
      if (i) src.append(document.createTextNode(' · '));
      const a = el('a', null, s.title.replace(/^Wikipedia — /, ''));
      a.href = s.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.title = s.title;
      src.append(a);
    });
    li.append(src);
    list.append(li);
  }

  // Desktop: just below the globe key (full-screen globe) or the toolbar, above the year slider.
  function position() {
    if (panel.classList.contains('hidden') || PHONE.matches) {
      panel.style.top = '';
      panel.style.maxHeight = '';
      return;
    }
    const visible = (n) => n && n.getClientRects().length && n.getBoundingClientRect().height > 0;
    const legend = document.getElementById('globe-legend');
    const anchor = visible(legend) ? legend : document.getElementById('controls');
    const top = Math.round((visible(anchor) ? anchor.getBoundingClientRect().bottom : 96) + 10);
    const scrub = document.querySelector('.globe-scrubber');
    const bottom = visible(scrub) && visible(legend) ? scrub.getBoundingClientRect().top - 12 : window.innerHeight - 16;
    panel.style.top = `${top}px`;
    panel.style.maxHeight = `${Math.max(180, bottom - top)}px`;
  }
  window.addEventListener('resize', () => requestAnimationFrame(position));
  // Switching between the timeline and the globe (or in / out of full screen) resizes these.
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => requestAnimationFrame(position));
    for (const id of ['globe-legend', 'controls']) {
      const n = document.getElementById(id);
      if (n) ro.observe(n);
    }
  }
  new MutationObserver(() => requestAnimationFrame(position)).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  function setFolded(on) {
    panel.classList.toggle('is-folded', Boolean(on));
    if (fold) {
      fold.setAttribute('aria-expanded', on ? 'false' : 'true');
      fold.title = on ? 'Show the list' : 'Fold the list';
    }
  }
  function setOpen(on) {
    panel.classList.toggle('hidden', !on);
    if (on) setFolded(false);
    requestAnimationFrame(position);
  }
  fold?.addEventListener('click', (e) => {
    e.stopPropagation();
    setFolded(!panel.classList.contains('is-folded'));
  });
  close?.addEventListener('click', (e) => {
    e.stopPropagation();
    hooks.onClose();
  });
  panel.addEventListener('click', (e) => e.stopPropagation());
  return { setOpen, setFolded, position };
}
