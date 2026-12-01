/**
 * "Cradles of civilisation" view (off unless chosen: the key's "Cradles" button, the toolbar's
 * "Cradles" button, or `?cradles=1`). Civilisation — cities, states, monuments, and in most of
 * them writing — arose in several places largely on its own rather than spreading from one centre.
 * This file is static data only: each cradle points at polity / presence shapes and timeline
 * items that already exist (no shapes here); src/main.js draws the panel, and the globe and
 * timeline highlight the ids in gold. Checked by scripts/check-cradles.js.
 *
 * - `start` / `startLabel`: when the cradle's first cities or states appear (sources differ; see `debate`).
 * - `polities`: spatial entity ids highlighted on the globe whenever they are drawn.
 * - `presence`: presence-layer ids highlighted from `start` until the first polity shape
 *   (`presenceUntil`), so the river valleys still light up before any state is drawn.
 * - `go`: where "Show on globe" flies to: a year when the polity shape is drawn, a point inside it.
 * - `timeline`: the timeline item "Show on timeline" opens ({ view, id }); `timelineIds` are
 *   highlighted in any timeline view.
 */
const W = (title, frag = '') => ({ title: `Wikipedia — ${title.replace(/_/g, ' ')}`, url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title).replace(/%2F/g, '/')}${frag ? '#' + frag : ''}` });

export const CRADLES = [
  {
    id: 'mesopotamia',
    name: 'Mesopotamia (Uruk)',
    region: 'Tigris & Euphrates',
    start: -3500,
    startLabel: 'c. 3500 BCE',
    lines: [
      'Uruk grew into one of the first true cities (perhaps 50,000 people or more by 2900 BCE), and its temple scribes had invented cuneiform writing by about 3200 BCE.',
    ],
    debate: 'The Uruk period begins c. 4000 BCE; the globe draws the Sumerian city-states from 2900 BCE, with the Fertile Crescent wash highlighted before that.',
    polities: ['sumerian-city-states'],
    presence: ['fertile-crescent-presence'],
    presenceUntil: -2901,
    go: { year: -2800, lat: 31.32, lng: 45.64, alt: 0.75 },
    timeline: { view: 'civilisations', id: 'mesopotamia' },
    timelineIds: ['mesopotamia', 'iraq-sumer-akkad'],
    sources: [W('Uruk_period'), W('Uruk'), W('Cuneiform'), W('Cradle_of_civilization')],
  },
  {
    id: 'egypt',
    name: 'Egypt',
    region: 'Nile',
    start: -3100,
    startLabel: 'c. 3100 BCE',
    lines: [
      'Upper and Lower Egypt were united into one kingdom about 3100 BCE, with hieroglyphic writing appearing at much the same time as cuneiform.',
    ],
    debate: 'Often treated as a secondary or semi-independent cradle: late-Predynastic Egypt shows Mesopotamian contacts (cylinder seals, niched brick façades, motifs), so how far its state and writing were home-grown is debated.',
    secondary: true,
    polities: ['ancient-egypt'],
    presence: ['nile-valley-presence'],
    presenceUntil: -3001,
    go: { year: -2900, lat: 27.5, lng: 31.3, alt: 0.8 },
    timeline: { view: 'civilisations', id: 'ancient-egypt' },
    timelineIds: ['ancient-egypt', 'early-dynastic'],
    sources: [W('Early_Dynastic_Period_(Egypt)'), W('Egypt–Mesopotamia_relations'), W('Gerzeh_culture'), W('Cradle_of_civilization')],
  },
  {
    id: 'indus',
    name: 'Indus Valley (Harappan)',
    region: 'Indus',
    start: -2600,
    startLabel: 'c. 2600 BCE',
    lines: [
      'Planned cities such as Mohenjo-daro and Harappa, with grid streets, drains and standard weights, flourished from about 2600 to 1900 BCE.',
      'Its roots go back to farming villages such as Mehrgarh (from c. 7000 BCE); the Indus script is still undeciphered.',
    ],
    polities: ['indus-valley-civilisation'],
    presence: [],
    go: { year: -2400, lat: 27.3, lng: 69.5, alt: 0.8 },
    timeline: { view: 'country:pakistan', id: 'indus-valley' },
    timelineIds: ['indus-valley', 'pk-mehrgarh'],
    sources: [W('Indus_Valley_Civilisation'), W('Mohenjo-daro'), { title: 'UNESCO — Archaeological Ruins at Moenjodaro', url: 'https://whc.unesco.org/en/list/138/' }],
  },
  {
    id: 'china',
    name: 'China (Erlitou & Shang)',
    region: 'Yellow & Yangtze rivers',
    start: -1900,
    startLabel: 'c. 1900 BCE',
    lines: [
      'On the Yellow River, Erlitou (c. 1900–1500 BCE) had palaces and bronze workshops, and the Shang (c. 1600–1046 BCE) left the oracle-bone writing that became Chinese.',
      'On the lower Yangtze, the walled city of Liangzhu (c. 3300–2300 BCE) shows that the Yangtze grew its own early complex society.',
    ],
    debate: 'Whether Erlitou is the traditional Xia dynasty is unproven. The globe draws the Shang from 1550 BCE, with the Yellow and Yangtze river washes highlighted before that.',
    polities: ['shang-china'],
    presence: ['yellow-river-presence', 'yangtze-presence'],
    presenceUntil: -1551,
    go: { year: -1300, lat: 34.5, lng: 113.5, alt: 0.85 },
    timeline: { view: 'civilisations', id: 'ancient-china-shang' },
    timelineIds: ['ancient-china-shang', 'xia-shang-zhou'],
    sources: [W('Erlitou_culture'), W('Shang_dynasty'), W('Liangzhu_culture'), { title: 'UNESCO — Archaeological Ruins of Liangzhu City', url: 'https://whc.unesco.org/en/list/1592/' }],
  },
  {
    id: 'mesoamerica',
    name: 'Mesoamerica (Olmec)',
    region: 'Gulf coast of Mexico',
    start: -1600,
    startLabel: 'c. 1600 BCE',
    lines: [
      'The Olmec built the first large ceremonial centre of Mesoamerica at San Lorenzo (flourishing c. 1200–900 BCE), then La Venta, and carved the colossal stone heads.',
    ],
    debate: 'Whether the Olmec were a “mother culture” for all later Mesoamerica, or one of several peers, is debated.',
    polities: ['olmec'],
    presence: ['mesoamerica-presence'],
    presenceUntil: -1501,
    go: { year: -1200, lat: 17.9, lng: -94.4, alt: 0.45 },
    timeline: { view: 'civilisations', id: 'olmec' },
    timelineIds: ['olmec', 'mx-olmec'],
    sources: [W('Olmecs'), W('San_Lorenzo_Tenochtitlán'), W('Cradle_of_civilization')],
  },
  {
    id: 'andes',
    name: 'Andes (Caral–Norte Chico)',
    region: 'Coast of Peru',
    start: -3000,
    startLabel: 'c. 3000 BCE',
    lines: [
      'In the Supe, Pativilca and Fortaleza valleys, some thirty centres raised platform mounds and sunken plazas; Caral itself flourished from about 2600 BCE — the oldest cities in the Americas.',
    ],
    debate: 'Sources put its start anywhere from about 3500 to 2600 BCE (the app uses 3000 BCE). It had cotton but no pottery, and the maritime foundations hypothesis (Moseley) holds that fish and shellfish, not a staple crop, fed its rise.',
    polities: ['norte-chico'],
    presence: [],
    go: { year: -2500, lat: -10.89, lng: -77.52, alt: 0.32 },
    timeline: { view: 'country:peru', id: 'peru-caral-norte-chico' },
    timelineIds: ['peru-caral-norte-chico'],
    sources: [W('Caral–Supe_civilization'), { title: 'Wikipedia — Caral–Supe: the maritime foundation theory', url: 'https://en.wikipedia.org/wiki/Caral%E2%80%93Supe_civilization#Theory_of_a_maritime_foundation_for_Andean_civilization' }, W('Caral'), { title: 'UNESCO — Sacred City of Caral-Supe', url: 'https://whc.unesco.org/en/list/1269/' }],
  },
];

export const CRADLES_INTRO = 'Civilisation did not spread from one place. Cities and states arose largely on their own in at least five or six regions — the “pristine” or primary cradles. Their shapes are outlined in gold and everything else is dimmed.';

/** Globe highlight spec: [{ id, from, to }] (years inclusive). */
export function cradleHighlightSpec() {
  const out = [];
  for (const c of CRADLES) {
    for (const id of c.polities) out.push({ id, from: -Infinity, to: Infinity });
    for (const id of c.presence) out.push({ id, from: c.start, to: c.presenceUntil });
  }
  return out;
}

/** Timeline item ids highlighted while the view is on. */
export const CRADLE_TIMELINE_IDS = new Set(CRADLES.flatMap((c) => c.timelineIds));
