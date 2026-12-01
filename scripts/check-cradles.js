/**
 * Cradles of civilisation view (src/cradles.js): every cradle reuses shapes and timeline items that
 * exist, has a start date, one or two lines and sources, "Show on globe" lands inside its shape in a
 * year it is drawn, the debates are stated, and the view stays off by default.
 */
import fs from 'node:fs';
import { geoContains } from 'd3-geo';
import { CRADLES, cradleHighlightSpec, CRADLE_TIMELINE_IDS } from '../src/cradles.js';
import { spatialEntities, getOverlayPolygonFeatures } from '../src/globe-overlays.js';
import { civilisations } from '../src/civilisations.js';

let problems = 0;
const fail = (msg) => { problems += 1; console.error('FAIL:', msg); };

const want = ['mesopotamia', 'egypt', 'indus', 'china', 'mesoamerica', 'andes'];
const ids = CRADLES.map((c) => c.id);
if (JSON.stringify(ids) !== JSON.stringify(want)) fail(`cradles are ${ids.join(', ')}, want ${want.join(', ')}`);

const byId = new Map(spatialEntities.map((e) => [e.id, e]));
const countriesDir = new URL('../data/countries/', import.meta.url);
const countryItems = new Map();
for (const f of fs.readdirSync(countriesDir).filter((x) => x.endsWith('.json'))) {
  for (const it of JSON.parse(fs.readFileSync(new URL(f, countriesDir), 'utf8')).items) countryItems.set(`${f.replace(/\.json$/, '')}:${it.id}`, it);
}
const civ = new Map(civilisations.map((c) => [c.id, c]));
const anyItem = (id) => civ.has(id) || [...countryItems.keys()].some((k) => k.endsWith(':' + id));

for (const c of CRADLES) {
  const tag = `cradle ${c.id}`;
  if (!c.name || !c.region || !Number.isFinite(c.start) || !c.startLabel) fail(`${tag}: name, region, start and startLabel are required`);
  if (!Array.isArray(c.lines) || c.lines.length < 1 || c.lines.length > 2 || c.lines.some((l) => typeof l !== 'string' || l.length < 40 || l.length > 260)) fail(`${tag}: one or two lines of 40–260 characters`);
  if (!Array.isArray(c.sources) || c.sources.length < 2 || c.sources.some((s) => !s.title || !/^https:\/\//.test(s.url))) fail(`${tag}: at least two https sources`);
  if (!c.polities.length) fail(`${tag}: no polity shape`);
  for (const id of [...c.polities, ...c.presence]) if (!byId.has(id)) fail(`${tag}: no spatial entity ${id} (reuse an existing shape)`);
  // "Show on globe": the year draws the first polity, and the point is inside it.
  const feats = getOverlayPolygonFeatures(c.go.year);
  const pt = [c.go.lng, c.go.lat];
  if (!feats.some((f) => f.entityId === c.polities[0] && geoContains(f, pt))) fail(`${tag}: ${c.polities[0]} not drawn over ${pt} in ${c.go.year}`);
  if (c.go.year < c.start) fail(`${tag}: go year ${c.go.year} is before the start ${c.start}`);
  // Presence highlight runs from the start to just before the first polity shape, and is drawn then.
  for (const id of c.presence) {
    if (!(c.presenceUntil >= c.start)) fail(`${tag}: presenceUntil before start`);
    const y = Math.max(c.start, Math.min(c.presenceUntil, c.start + 50));
    if (!getOverlayPolygonFeatures(y).some((f) => f.entityId === id)) fail(`${tag}: presence ${id} not drawn in ${y}`);
  }
  // Timeline: the "Show on timeline" item exists in its view, and every highlighted id exists somewhere.
  const { view, id } = c.timeline;
  const ok = view === 'civilisations' ? civ.has(id) : view.startsWith('country:') && countryItems.has(`${view.slice(8)}:${id}`);
  if (!ok) fail(`${tag}: no timeline item ${view} / ${id}`);
  if (!c.timelineIds.includes(id)) fail(`${tag}: timelineIds must include ${id}`);
  for (const tid of c.timelineIds) if (!anyItem(tid)) fail(`${tag}: no timeline item ${tid}`);
}

// The debates the view must be honest about.
const by = Object.fromEntries(CRADLES.map((c) => [c.id, c]));
if (!by.egypt?.secondary || !/secondary/i.test(by.egypt?.debate || '')) fail('Egypt must be flagged as often treated as a secondary / semi-independent cradle');
if (!/3500/.test(by.andes?.debate || '') || !/2600/.test(by.andes?.debate || '') || !/maritime/i.test(by.andes?.debate || '')) fail('Andes must give the c. 3500–2600 BCE range and the maritime foundations hypothesis');
const caral = countryItems.get('peru:peru-caral-norte-chico');
if (!caral || caral.start !== by.andes.start) fail(`Andes start ${by.andes?.start} should match the Caral timeline item (${caral?.start})`);
if (!/Yellow/.test(by.china?.region + by.china?.lines.join(' ')) || !/Yangtze/.test(by.china?.region + by.china?.lines.join(' '))) fail('China must mention the Yellow and Yangtze rivers');

// Light and off by default.
const spec = cradleHighlightSpec();
if (spec.length !== CRADLES.reduce((n, c) => n + c.polities.length + c.presence.length, 0)) fail('highlight spec size');
if (!CRADLE_TIMELINE_IDS.size) fail('no timeline ids');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
if (!/data-cradles[^>]*aria-pressed="false"/.test(html)) fail('the key\'s Cradles button must start off (aria-pressed="false")');
if (!/id="cradles-toggle"[^>]*aria-pressed="false"/.test(html)) fail('the toolbar Cradles button must start off');
if (!/let cradlesOn = false;/.test(main)) fail('cradlesOn must default to false');
if (fs.statSync(new URL('../src/cradles.js', import.meta.url)).size > 16000) fail('src/cradles.js should stay small (static data only)');

if (problems) {
  console.error(`check-cradles: ${problems} problem(s)`);
  process.exit(1);
}
console.log(`✓ cradles: ${CRADLES.length} cradles, ${spec.length} highlighted shapes, ${CRADLE_TIMELINE_IDS.size} timeline items, globe jumps inside their shapes, off by default`);
