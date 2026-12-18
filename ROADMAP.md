# The Everything Timeline Roadmap

This roadmap is a working plan for turning The Everything Timeline from an interactive historical timeline into a richer exploratory atlas of time, place, and change.

The guiding product idea:

> An interactive atlas of history where you can search, compare, and explore everything from cosmic time to individual countries.

## Product principles

- **Exploration first:** users should be able to wander, search, zoom, and follow curiosity.
- **Trust matters:** dates, descriptions, borders, and claims should become increasingly sourced and validated.
- **Approximate is acceptable when honest:** especially for ancient borders, spheres of influence, migrations, and empires.
- **Mobile should be excellent:** this is a natural phone/tablet exploration experience.
- **Data should not become spaghetti:** expansion should be paired with schemas, validation, and consistent IDs.

## Phase 1 — Navigation and usability

These features make the current timeline easier to use as content grows.

### 1. Search — done (in-view)

Add search as a core navigation tool.

- Search within the current view.
- Later, search across all views.
- Result click/tap should pan/zoom to the item and open its detail panel.
- Mobile search should feel like a command palette or bottom sheet.

### 2. Active view and context labels — done

Make it obvious what the user is looking at.

- Show labels such as `Technology`, `Civilisations`, or `🇯🇵 Japan`.
- Improve the current `Countries...` dropdown sentinel so selected countries are clearer.
- Consider a compact mobile header that prioritizes the current context.

### 3. Deep links — done (view / item / year)

Make timeline states shareable and restorable.

Potential URL patterns:

```text
/?view=technology&id=internet-web
/?view=country:us&id=civil-war
/?view=civilisations&year=117
```

Deep links should eventually support:

- selected view ✅
- selected item ✅
- approximate year/range ✅
- active filters ✅ (Day 7 — `filters` query param)
- compare pair ✅ (Day 8 — `compare` query param)

### 4. Better mobile controls — done (Day 3)

Continue improving the phone experience.

- Compact top bar. ✅ single-row header with shortened title + Viewing pill
- More ergonomic zoom/theme controls. ✅ thumb bar above minimap (44px targets)
- Better current-view display. ✅ readable pill in compact header (`Countries › 🇯🇵 Japan`)
- Refined bottom sheets for search and details. ✅ drag handle, safe-area, taller sheet; search as bottom sheet on mobile
- Filters sheet. ✅ mobile bottom sheet + desktop panel (Day 7 / Phase 3 #8)

## Phase 2 — Trust and data quality

The project should become more credible as it grows.

### 5. Data validation — done (Day 4)

Add validation scripts and CI checks for timeline datasets.

- `npm run validate` runs `scripts/validate-data.js` against all topic + country datasets and the overview events list.
- Wired into `npm run build` so existing **PR Preview** and **Deploy** GitHub Actions jobs fail the build on validation errors (no separate workflow file required).
- Errors (fail build/CI): duplicate/missing IDs, invalid date ranges, unknown regions/categories, country registry ↔ file mismatches.
- Warnings (printed; `npm run validate:strict` fails on them): missing icons/descriptions, periods outside parent item dates (a few historical spillover edges remain as warnings).

Checks covered:

- duplicate IDs ✅
- missing IDs ✅
- invalid date ranges ✅
- periods outside parent item dates ✅ (warn)
- missing icons/descriptions ✅ (warn)
- regions/categories that do not exist ✅
- country registry mismatches ✅

### 6. Sources and citations — done (Day 5)

Add optional source fields to timeline items.

Shape:

```js
sources: [
  { title: 'Wikipedia — Roman Empire', url: 'https://en.wikipedia.org/wiki/Roman_Empire' },
  { title: 'Britannica — Roman Empire', url: 'https://www.britannica.com/place/Roman-Empire' }
]
```

- Detail panel shows a **Sources** section with external links (`target=_blank`, `rel=noopener`) when present; hidden when absent.
- Seeded ~16 notable items (Technology, Civilisations, Science, Japan, + 2 overview events) with real Wikipedia/Britannica URLs — not mass-annotated.
- `scripts/validate-data.js`: if `sources` is present, require `[{ title: string, url: http(s)... }]`; missing sources remain fine.

### 7. Content schema — done (Day 6)

Formalize the data model (without a TypeScript migration).

- `schemas/timeline.schema.json` — draft-07 definitions for category, period, source, swim-lane item, overview event, and era.
- `schemas/README.md` — authoring guide for future content.
- `npm run validate` (and `validate:schema`) runs Ajv schema checks on every dataset object, then the existing semantic rules.
- TypeScript types still optional / later.

**Phase 2 complete.** Next up is Phase 3.

## Phase 3 — Exploration features

These features make the app more than a static timeline.

### 8. Filters — done (Day 7)

Allow users to filter within views.

Examples:

- Technology: Computing, Medicine, Energy, Transport
- Civilisations: Europe, Africa, East Asia, Americas
- Wars: Ancient, Medieval, Modern, Global
- Countries: political, cultural, scientific, economic

Shipped:

- Filters control in the header (disabled on the cosmic Timeline view).
- Multi-select category chips for every swim-lane view (topics + countries), reusing each view’s existing `regions` / `*Categories` lanes — hide non-selected lanes/items.
- Empty / “All” = show everything; active filter count badge on the button.
- Desktop: compact panel near the Filters button; mobile: bottom sheet (same pattern as search/details).
- Deep links: optional `filters` query param (comma-separated category ids), e.g. `?view=technology&filters=computing,medicine`.

### 9. Compare mode — done (Day 8)

Let users compare timelines or regions.

Possible examples:

- Rome vs Han China
- Technology vs Wars
- United States vs United Kingdom
- Religion vs Philosophy

Shipped:

- Compare toggle in the header; Exit restores the previous view.
- Two synchronized swim-lane panels (A / B) sharing zoom, pan, and minimap time window.
- Pick any two topic or country views (linear-year swim lanes; cosmic / cosmic-history excluded).
- Independent vertical scroll per panel; shared horizontal time navigation.
- Search spans both panels; detail panel and deep links work (`?compare=technology,wars`, `?compare=country:us,country:uk`).
- Filters disabled while comparing (per-panel filters can come later).

### 10. Bookmarks and saved trails — done (Day 9)

Let users save interesting events locally.

- Bookmark events/items. ✅ detail-panel Bookmark toggle
- Create a simple reading list. ✅ Bookmarks panel (localStorage)
- Later, support shareable trails.

Shipped:

- **Bookmark** control on the detail panel (☆ / ★) for cosmic events and swim-lane items.
- Header **Bookmarks** button with count badge; desktop panel + mobile bottom sheet (same pattern as Filters).
- Reading list shows icon, name, view, and date; tap to jump (switches view + focuses item); per-item remove + Clear all.
- Persisted in `localStorage` (`timeline-bookmarks-v1`) on this device — shareable trails deferred.

### Cradles of civilisation view (Arthur, 1 Dec 2026) — done-in-PR

Arthur shared an “Amazing Maps” post: civilisation arose independently in several places rather than spreading out of the Fertile Crescent. A **Cradles** view now shows the primary (“pristine”) cradles together: Mesopotamia (Uruk), Egypt, the Indus Valley (Harappan), China (Erlitou and the Shang, with the Yellow and Yangtze rivers), Mesoamerica (Olmec) and the Andes (Caral–Norte Chico).

- **Off unless chosen:** the globe key's **Cradles** button, the toolbar's **Cradles** button (in the ☰ menu on phones) or `?cradles=1`. Defaults are unchanged.
- **Globe:** the cradles' existing shapes (`sumerian-city-states`, `ancient-egypt`, `indus-valley-civilisation`, `shang-china`, `olmec`, `norte-chico`) are drawn solid with a gold edge and everything else is dimmed; before the first state shape, the Fertile Crescent, Nile, Yellow River, Yangtze and Mesoamerica presence washes are lit instead. No new geometry.
- **Timeline:** the cradles' items (Mesopotamia, Ancient Egypt, the Shang, the Olmec, and the Indus, Xia–Shang–Zhou, Caral and Sumer country items) get a gold edge in any view.
- **Panel:** a short intro, then one card per cradle: start date, one or two lines, the debate, “Show on globe” (flies to a year and place where its shape is drawn) and “Timeline”, and sources. On phones it is a bottom sheet that folds to a pill after a jump.
- **Honesty:** Egypt is tagged “semi-independent?” (often treated as secondary, given late-Predynastic Mesopotamian contacts); the Caral card gives the c. 3500–2600 BCE range (the app uses 3000 BCE) and the maritime foundations hypothesis; Erlitou-as-Xia is unproven; Olmec “mother culture” is debated; no single year shows all six.
- **Data / check:** `src/cradles.js` (static, ~8 KB) and `src/cradles-ui.js` / `src/cradles.css`; `scripts/check-cradles.js` (in `npm run validate`) checks that every id and timeline item exists, each card has a date, one or two lines and at least two sources, “Show on globe” lands inside its shape in a drawn year, the Egypt and Caral debates are stated, and the view starts off.

## Additional ideas to explore later

These ideas may become useful, but they are less essential than search, validation, sources, filters, compare mode, and Globe Mode.

### Civilisations — condensed overview within Timeline (future)

**Civilisations** (working title) is an overview option within **Timeline**, not a third top-level mode; **Timeline** and **Globe** remain the main navigation choices. Show time against regions with coloured duration bands, visually distinguishing cultures/peoples from polities/empires. Keep it overview-first, mobile-readable and consistent with the navy-and-gold style, with optional expansion/zoom and links into the detailed Timeline or Globe at the selected place and year.

- Reuse static, sourced data where reliable and make uncertain dates explicit. Political succession must not imply cultural disappearance; band widths must not suggest arbitrary importance or encode unsupported measures of territory or power.
- Stage the work: audit data coverage and semantics; prototype a real, sourced subset; verify historical accuracy and desktop/mobile readability before expanding.
- This is a future exploration track, not a reprioritisation or interruption of daily country packs and country coverage.
- General inspiration: [Visual Capitalist’s empire timeline](https://www.visualcapitalist.com/the-worlds-biggest-empires-of-history-on-one-epic-visual-timeline/), shared via [Instagram](https://www.instagram.com/p/Dfem1ymF4Cg/); develop our own visual treatment rather than copying its layout or artwork.

### Story mode

Curated guided paths through the data.

Possible stories:

- From Big Bang to Humans
- Rise of Civilisation
- History of Computing
- Empires of the Ancient World
- The Scientific Revolution
- From Writing to AI

This could be compelling eventually, especially for education, but it should not drive the near-term roadmap until the core exploration tools are stronger.

## Phase 4 — Globe mode

Globe mode is the major spatial companion to the timeline.

The core idea:

> Timeline shows what happened when. Globe mode shows where power, culture, borders, and influence shifted over time.

### Why this matters

A globe view could become the project’s flagship feature. It would let users push time forward and watch rough historical overlays shift across the Earth: empires expanding and contracting, civilizations rising, trade zones appearing, religions spreading, and countries changing shape.

### Recommended approach

Start with a stylized, approximate historical globe rather than a perfectly accurate historical GIS system.

The first version should be clear that overlays are approximate:

- rough spheres of control/influence
- simplified polygons or regions
- no claim of exact border precision for ancient periods
- source notes where possible

This keeps the feature achievable and honest.

### Globe MVP sequence

#### PR A — Globe view shell — done (Day 10)

- Add `Globe` to the view selector. ✅
- Create a dedicated globe view container. ✅ placeholder orb + copy
- Add a year slider and current-year label. ✅ scrubber + presets + captions
- Include placeholder explanatory copy. ✅ approximate-overlays disclaimer
- Deep link: `?view=globe&year=117`

#### PR B — Interactive globe prototype — done (Day 11)

- Render an interactive 3D globe. ✅ **Globe.gl** + Three.js (Blue Marble texture)
- Support mouse/touch rotation. ✅ orbit drag; subtle auto-rotate until first interaction
- Support zoom. ✅ scroll / pinch
- Keep mobile performance in mind. ✅ pause on hide/leave, dispose WebGL on view switch, lighter atmosphere on coarse pointers
- Year scrubber from PR A kept (label/caption only until overlay data)

#### PR C — Historical overlay data model — done (Day 12)

Introduce a data model for spatial entities. ✅

Example rough shape:

```js
{
  id: 'roman-empire',
  name: 'Roman Empire',
  color: '#DC2626',
  type: 'empire',
  description: 'A major Mediterranean empire centered on Rome.',
  keyYears: [-200, 117, 395, 476],
  overlays: [
    {
      year: 117,
      label: 'Height under Trajan',
      approximation: 'rough',
      regions: [/* simplified polygons or region references */]
    }
  ],
  timelineItemIds: ['roman-republic', 'roman-empire']
}
```

Shipped:

- Schema definitions (`spatialEntity`, `overlaySnapshot`, `regionRef`) in `schemas/timeline.schema.json` + authoring notes in `schemas/README.md`. ✅
- Seed module `src/globe-overlays.js` with 5 entities (Roman Empire, Han China, Mongol Empire, Abbasid Caliphate, Inca Empire) — named region refs + optional bbox placeholders, no invented precise polygons. ✅
- `npm run validate` schema-checks entities/overlays; errors on duplicate ids, unsorted overlay years, and unknown `timelineItemIds`. ✅
- Globe UI: year scrubber drives a small “Overlays at …” panel listing active seed entities (still no polygon drawing). ✅
- Deep link `?view=globe&year=117` still works. ✅

#### PR D — First historical overlays — done (Day 13)

Start with a small, visually meaningful set:

- Roman Empire ✅ schematic Med / Italy / Near East rings
- Han China ✅ china-proper (+ earlier north/central/tarim rings)
- Mongol Empire ✅ steppe / China / Persia rings
- Islamic Caliphates ✅ Abbasid Mesopotamia–Egypt–Persia rings
- Inca Empire ✅ Andes / Peru rings
- Ottoman / British / Spanish — deferred in Day 12 seed; added in Day 14 density pass ✅

Shipped:

- `REGION_RINGS` schematic GeoJSON rings + `getOverlayPolygonFeatures(year)` in `src/globe-overlays.js`. ✅
- Globe.gl `polygonsData` updates in place on year scrub (no full remount). ✅
- Overlay panel stays in sync; UI copy clarifies shapes are approximate. ✅
- Schema/validation accept optional `ring`; shared rings validated. ✅

#### Day 14 — Overlay polish (render fix + denser seed) — done

User feedback after PR D:

- **Z-fighting fix:** polygons hug the sphere — `polygonAltitude(0.005)`, translucent `MeshBasicMaterial` caps with `depthWrite: false` + polygonOffset, invisible side materials (no extruded walls), stroke kept for edge read. ✅
- **Denser empires:** ~24 schematic entities so key years (117, 800, 1279, 1492, 1700, 1900) light several continents — Parthia, Kushan, Maurya, Gupta, Byzantine, Frankish/Carolingian, Tang, Song, Mali, Khmer, Delhi Sultanate, Ottoman, Spanish, Aztec, Ming, Mughal, Qing, Russian, British (+ prior five). ✅
- Presets/captions expanded (1700, 1900). ✅
- Timeline tap integration still deferred to **PR E**.

#### Day 15 — Overlay UI polish (colors + layout) — done

User bugs after Day 14:

- **Unique colors:** curated 24-color palette — Qing (pink) vs British (sky blue) and no near-identical reds; list swatch matches polygon. ✅
- **Layout:** globe stage uses CSS grid split (canvas | overlays sidebar) so the rounded globe card no longer overlaps empire rows; sidebar scrolls independently. ✅
- Timeline tap integration still deferred to **PR E**.

#### Day 16 — Overlays sidebar cleanup — done

User bug: divider/border sliced through the era caption pill and cramped the OVERLAYS header.

- Sidebar restacked with flex `gap` only: disclaimer → gesture hint → opaque era caption card → overlays heading → scrollable list. ✅
- Removed conflicting `border-top` / nested panel chrome that crossed the caption. ✅
- Day 14/15 color + stage grid kept. **PR E** still next.

#### Day 17 — Denser globe overlays (ancient + colonial pass) — done

User feedback: globe feels good but is missing lots of information — timeline↔globe only works if the same civilisations appear in both.

- Fixed `song-china.timelineItemIds` → `['song-dynasty']`. ✅
- Added ~15 schematic entities with unique colours and valid `timelineItemIds`: Achaemenid Persia, Ancient Egypt, Classical Greece, Carthage, Sassanid, Umayyad, Holy Roman Empire, Portuguese, Dutch, French Colonial, Safavid, Maya, Songhai, Majapahit, Imperial Japan. ✅
- Extended `REGION_RINGS` (Greece, Anatolia, Yucatán, Japan, Java, Low Countries, etc.) — still approximate, not GIS. ✅
- −500 preset no longer empty; Africa / SE Asia / early-modern colonial coverage thickened. ✅
- Timeline tap integration still deferred to **PR E**.

#### Day 18 — Clamp globe overlay lifespans — done

User bug: Ottomans (and other late-snapshot empires) still showing in the 1980s while scrubbing.

- Root cause: `OVERLAY_ACTIVE_WINDOW = 80` kept an entity “on” if any overlay/keyYear was within ±80 years — so a 1900 Ottoman snapshot stayed active until ~1980. ✅ fixed
- Activation is now the **intersection** of (1) linked timeline item start/end (union of `timelineItemIds`) and (2) first→last overlay keyframe ± `OVERLAY_EDGE_GRACE` (15 years, not 80). ✅
- Ottoman ON at 1900, OFF by 1925 / 1980; same systematic clamp for British / Qing / Russian / etc. ✅
- `scripts/check-overlay-lifespan.js` wired into `npm run validate`. ✅
- Still nearest-keyframe geometry only — **no morphing yet**.

#### Day 19 — Early Bronze Age globe fill (3000–1200 BCE) — done

User scrubbed 3000–1200 BCE and found nothing — keep the −3000 scrubber range; fill it.

- Added **Mesopotamia** with schematic snapshots (−3000…−1200). ✅
- Extended **Ancient Egypt** with Old/Middle Kingdom overlays (−2500, −2000, −1500) so the Nile lights early. ✅
- Added Shang, Phoenicia, Olmec, Kush; early Maya Preclassic snapshot (−1500). ✅
- Presets **2500 BCE** / **2000 BCE** (+ captions). Scrubber min stays −3000. ✅
- Lifespan clamps respected — early years have real overlay keyframes, not orphan keyYears. ✅
- **Mobile globe polish:** phone layout prioritises canvas height (~42–50vh), collapses lede/note, scrollable overlays, horizontal preset chips, touch-action + resize settle so drag-rotate works. ✅
- Living/morphing borders (**PR F**) started Day 20; Day 21 densified hero keyframes; Day 22 colony fragment/split. **PR E** still secondary.

#### Day 20 — Living borders: morph between overlay keyframes (PR F slice 1) — done

Arthur’s vision: shapes that **grow, stretch, deform and reform** until they dissolve — not sit-then-vanish blobs.

- Keyframe interpolation: bracketing overlay snapshots → resample rings → lerp lng/lat (antimeridian-aware). ✅
- Match regions by `id`; unmatched regions fade in/out via scale-to-centroid. ✅
- Soft dissolve in the Day 18 lifespan grace band (opacity + shrink). ✅
- Per-snapshot `bbox` preferred over shared `REGION_RINGS` so growth is visible. ✅
- `src/globe-morph.js` + morph checks in validate. Ottoman visibly grows 1520→1683 and fades near end. ✅

**Follow-ups (later PR F slices):** denser mid-keyframes where morph looks stiff; better fragment/split for distant colonies; true multi-polygon topology / ocean gaps; optional easing curves.

#### Day 21 — Living borders polish: denser non-rect keyframes (PR F slice 2) — done

Addresses Day 20 follow-ups: morphs mostly *scaled* because footprints were axis-aligned boxes, and sparse keyframes (e.g. Ottoman 1520→1683→1900) made scrubbing feel stiff.

- **Hero empires densified** with mid-year overlay snapshots + inline multi-vertex `ring`s (not bbox quads):
  - **Ottoman:** 1453, 1520, **1600**, 1683, **1800**, 1900 — evolving `anatolia-balkans` crescent + Levant/Egypt/Maghreb.
  - **Roman:** −27, **50**, 117, **200**, 395 — Mediterranean basin silhouette stretches Britain↔Near East.
  - **Mongol:** 1227, **1241**, 1279, **1300** — steppe belt deforms westward then pinches.
  - **British:** 1700, **1780**, 1850, 1900, **1920** — Atlantic→India foothold→Victorian→interwar fragments.
- Morph path now uses dense ring lerp (vertex count > 4) so outlines **deform** while scrubbing, not only scale corners. ✅
- **Softer appear/disappear:** `OVERLAY_EDGE_GRACE` 15→20; `lifespanEdgeFactor` uses smoothstep; gentler edge shrink floor. ✅
- Validate extended for hero keyframe counts, non-rect rings, soft edge factor. ✅
- Fragment/split for distant colonies left for a later PR F slice (British already multi-region fade-in).

#### Day 22 — Living borders: colony fragment/split + opacity (PR F slice 3) — done

Distant possessions must stay **separate region ids** so scrubbing never stretches one polygon across oceans (same id → lerp; id only in next → fade in; only in prev → fade out).

- **Opacity bump:** overlay `baseOpacity` 0.28 → **0.43** (land still visible); `globe-view` rgba clamp aligned. No Day 20 planet-tint / custom DoubleSide materials. ✅
- **British:** Caribbean fragment + Australia mid-keyframe foothold (1780) so Victorian colonies do not hard-pop; 1850/1900/1920 stay multi-region (Isles / India / Australia / South Africa / Canada / Caribbean / Egypt). ✅
- **Spanish:** densified 1492 → 1550 → 1700 → **1800** with Iberia, New Spain, Andes, Southern Cone, Caribbean, Philippines as separate multi-vertex rings. ✅
- **Portuguese:** 1500 → **1600** → 1700 with Iberia, Brazil, West Africa, Angola, Goa fringe as separate ids. ✅
- **Dutch / French:** multi-vertex rings; Cape / Caribbean / Indochina stay distinct from metro cores (no ocean-spanning morph). ✅
- Softer smoothstep fade-in for newly appearing distant regions. ✅
- Validate extended for fragment counts, per-region span caps, opacity band. ✅
- True multi-polygon topology / ocean gaps (GIS holes) still deferred; **PR E** still secondary.


#### Day 23 — Denser overlay coverage (rise → peak → decline) — done

User feedback after Day 22: morphing looks good but **data is thin** — famous empires with a single late “peak” keyframe (Aztec 1519, Inca 1527) pop in right before conquest. This pass densifies overlay snapshots so scrubbing shows rise → peak → decline where historically sensible.

- **Aztec:** 1428 (Triple Alliance founding) → 1475 (expansion + tributary fringe) → 1519 (peak) → 1521 (brief fall). Multi-vertex Valley of Mexico + `aztec-tributary` rings. ✅
- **Inca:** 1438 (Pachacuti / early Tawantinsuyu) → 1475 → 1495 (Andean spine) → 1527 (late extent). Separate `peru` / `andes-north` / `andes-south` region ids so morph deforms along the corridor (not one ocean-tall bbox). ✅
- **Batch densify** all 16 former single-keyframe empires to ≥3 overlay years: kushan, maurya, gupta, frankish, tang-china, mali, khmer, delhi-sultanate, achaemenid, classical-greece, umayyad, safavid, songhai, majapahit (+ aztec/inca). ✅
- Schematic multi-vertex rings preferred; colors / ids / `timelineItemIds` unchanged. Lifespan clamp respected. ✅
- Validate extended: Aztec+Inca ≥3 keyframes + active at 1470; warn on entities with <3 overlays. ✅
- Remaining thin notables (2 keyframes): Ming, Qing, Mughal, Abbasid, Song, Sassanid, Parthian, HRE, Carthage, Dutch, French colonial, Meiji, Shang, Phoenicia, Olmec, Kush — backlog for a later densify pass. **PR E** still secondary. → **Done Day 24.**

#### Day 24 — Densify remaining 2-keyframe globe overlays (PR F densify backlog) — done

Finish the Day 23 remainder list so every notable polity/civilisation on the globe has ≥3 overlay snapshots (rise → mid/peak → late) and morph has something to deform.

- **All 16 former 2-keyframe entities** densified to ≥3 overlays: Ming, Qing, Mughal, Abbasid, Song, Sassanid, Parthian, HRE, Carthage, Dutch, French colonial, Meiji (Imperial Japan), Shang, Phoenicia, Olmec, Kush. ✅
- Schematic multi-vertex rings where helpful; distant fragments keep separate region ids (Dutch Cape/Java, French metro/colonies, Meiji home/Korea/Manchuria — no ocean-spanning morph). ✅
- Example scrub years: Ming 1380→1420→1550; Qing 1680→1750→1900; Mughal 1560→1605→1700; Abbasid 760→800→900; French 1700→1830→1914; Meiji 1875→1905→1914. ✅
- Validate: hard ≥3 for the Day 24 id list + spot-check years; soft note if any entity somehow still <3 (should be empty). Aztec/Inca Day 23 checks kept. ✅
- Colors / entity ids / `timelineItemIds` unchanged. Lifespan clamps respected. ✅


#### Day 25 — Globe overlays for remaining timeline civilisations — done

Close the timeline↔globe **polity** gap: every civilisation in `civilisations.js` now has ≥1 overlay entity with matching `timelineItemIds` (27→0 missing).

- Added **27 schematic overlay entities** (≥3 keyframes each, unique colours, multi-vertex rings): Zhou, Qin, Seleucid, Axum, Ghana, Chola, Srivijaya, Venice, Heian Japan, Viking Age, Mississippian, Kievan Rus', Toltec, Goryeo, Khwarezmia, Great Zimbabwe, Kamakura–Muromachi, Ethiopian Empire, Timurid, Kongo, Joseon, Colonial Americas, Tokugawa, Maratha, Sikh Empire, Zulu, Austro-Hungarian. ✅
- **Colonial Americas** and **Viking Age** use separate region ids for overseas footholds (no ocean-spanning single ring). ✅
- Validate: hard fail if any timeline civ lacks an overlay link; Day 25 entity list ≥3 overlays; easy-test years (Axum 400, Mississippian 1100, Zhou −850, Venice 1200, Zulu 1850). ✅
- Still schematic / honest, not GIS. **Do not invent timelineItemIds** — exact civ `id`s only.

**Human-atlas sequence (locked briefly):** (1) this polity fill ✅ (2) **people packs** — ✅ Day 27 + ✅ Day 28 pack 2 (3) **human presence** layer — ✅ Day 29 first slice. **PR E** (timeline↔globe deep sync) remains secondary.

#### Day 27 — People packs (human-atlas layer 2) — done

First cultural / ethnolinguistic **people pack** on the globe — not state polities.

- Schema: spatial entity `type` accepts **`people`**. ✅
- Seed module `src/globe-people.js` with **10** people entities (≥3 keyframes, unique colours, multi-vertex rings): Celts, Germanic peoples, Slavs, Bantu peoples, Turkic peoples, Polynesian peoples, Scythians, Aboriginal Australians, Amazigh, Ancestral Puebloans. ✅
- Appended into the shared `spatialEntities` catalogue; lifespan uses overlay keyframe span (± grace) — no invented `timelineItemIds`. ✅
- **Layer toggle** in the overlays sidebar: Both / Polities / Peoples (deep link `?view=globe&layer=peoples`). ✅
- Sidebar **People** / **Polity** badges; people fills slightly softer; Polynesian island groups stay separate region ids (no ocean blobs). ✅
- Validate: people-pack id list, colours, layer filter, easy-test years. ✅
- Still schematic / honest. Day 28 adds a second people pack for global coverage. Human presence ✅ Day 29; **PR E** still secondary.

#### Day 28 — People pack 2 (global coverage) — done

Second cultural / ethnolinguistic **people pack** filling geographic gaps left by Day 27.

- Extended `src/globe-people.js` with **10** more people entities (≥3 keyframes, unique colours vs polities + pack 1, multi-vertex rings): Indo-Aryan, Dravidian, Arab peoples, Sinitic, Finno-Ugric, Khoisan, Inuit, Maya peoples, Andean peoples, Nilotic. ✅
- Catalogue now **20** people + **71** polities → **≥91** `spatialEntities`. Lifespan from overlay keyframe span (± grace); no invented `timelineItemIds`. ✅
- Layer toggle Both / Polities / Peoples unchanged — filters `type === 'people'`. Distant footholds (Inuit Alaska/Canada/Greenland; Arab peninsula/Levant/Egypt/Maghreb; Finno-Ugric Baltic/Ural/Hungary) stay separate region ids. ✅
- Validate: Day 28 id list, easy-test years, fragment span checks, `spatialEntities.length >= 91`. ✅
- Branch stacks on Day 27 (`day-27-people-packs` / PR #32). PR #31 (z-fight) and PR #32 still awaiting merge if not yet on main.
- Still schematic / honest. Next was **human presence** → ✅ Day 29. **PR E** still secondary.

#### Day 29 — Human presence layer (human-atlas layer 3) — done

First **Presence** globe layer: schematic inhabited-footprint regions that expand/densify over deep time — honest approximate hearths/belts, not GIS, not ethnolinguistic (that's Peoples).

- New module `src/globe-presence.js` with **10** presence entities (`type: 'presence'`, ≥3 keyframes, unique colours vs polities + people, multi-vertex rings): Fertile Crescent, Nile Valley, Yellow River, Indus–Gangetic, Mesoamerica, Andean, West Africa/Sahel, Temperate Europe, Southeast Asia, Global modern. ✅
- Appended into `spatialEntities`; lifespan from overlay keyframe span (± grace); **no invented `timelineItemIds`**. ✅
- Layer toggle adds **Presence** (Both / Polities / Peoples / Presence); deep link `?view=globe&layer=presence`. Both = all layers. ✅
- Sidebar **Presence** badge; presence fills slightly more translucent than people. Distant fragments (esp. global-modern coastal belts, SE Asia islands) stay separate region ids. ✅
- Validate: PRESENCE_PACK_IDS, colours, layer filter, easy-test years (Nile −3000, Mesoamerica 500, global-modern 1900), `spatialEntities.length >= 101`. ✅
- Branch stacks on Day 28 (`day-28-people-pack-2` / PR #33). PRs #31–#33 still awaiting merge if not yet on main.
- Still schematic / honest. Next was **PR E** → ✅ Day 30. Optional: presence densify / more hearths.

#### Day 31 — Presence densify (presence pack 2) — done

Ten more schematic inhabited-footprint hearths/belts so Presence isn't only the classic river-valley cradles.

- New module `src/globe-presence-pack2.js` (**10** entities, spread into `PRESENCE_PACK_IDS` / `presenceEntities`): Yangtze rice belt, Ethiopian highlands, East & Southern Africa farming belt (Great Lakes / Swahili coast / Zimbabwe plateau), Eastern Woodlands (Hopewell → Mississippian), Amazonia (Marajó, central Amazon, upper Amazon, Llanos de Moxos), Japan archipelago (Jōmon → Yayoi → later), Aboriginal Australia (denser belts, with an explicit note that the whole continent was inhabited), New Guinea highlands (Kuk), Eurasian steppe (Pontic–Caspian, Kazakh, Transoxianan oases, Mongolia), Pacific islands (Bismarcks → Fiji → Tonga–Samoa → Hawaiʻi → Aotearoa). ✅
- Each has 4 keyframes, unique colour, ≥1 source, no invented `timelineItemIds`. Islands and distant hearths stay separate small regions (no ocean-filling rings). ✅
- Validate: ≥20 presence entities, easy-test years (Yangtze −1000, steppe −3000, Eastern Woodlands 1100, Amazonia 1200, Pacific 1300), ≥15 presence entities active at 500, region span < 15° for island/hearth packs, `spatialEntities.length >= 111`. ✅
- Branch stacks on Day 30 tip (`day-30-timeline-globe-sync` / PR #35). PRs #31–#35 still awaiting merge if not yet on main.

#### Day 32 — Living borders: ocean gaps + eased morph (PR F slice 4) — done

Rings that wrap an inland sea no longer paint the water as territory, and keyframe morphs ease instead of sliding at constant speed.

- **Polygon holes (inner rings):** regions may carry optional `holes` — ids from a new `src/globe-holes.js` catalogue of schematic sea/lake outlines (`SEA_HOLE_RINGS`: western + eastern Mediterranean, Aegean, Black Sea, Caspian, Aral, Persian Gulf, Lake Victoria) or inline `{ id, ring }`. Rendered as GeoJSON `Polygon` inner rings. Schema updated. ✅
- **Winding verified, not guessed:** exteriors stay planar-CW (existing Globe.gl convention); holes are planar-CCW. Checked against d3-geo (which `three-conic-polygon-geometry` uses for bounds/containment): a CCW hole gives `geoArea(outer) − geoArea(hole)` and `geoContains` excludes it; a CW hole would *add* area. turf / earcut paths ignore winding. ✅
- **Only where the outer ring truly wraps the sea:** a hole is kept only if it fits inside its outer ring; templates may shrink toward their centroid (validator requires ≥75% fit) — no hole hangs outside an empire. Placed on: Roman Empire (W. Med −27 / 50; W + E Med 117 / 200 / 395), Byzantine (Aegean + Black Sea 565 / 1025), Ottoman (Aegean 1520 / 1600 / 1800; Aegean + Black Sea 1683), Mongol (Aral 1227; Caspian + Aral 1241 / 1279 / 1300), Russian Central Asia (Aral 1850 / 1914), Classical Greece (Aegean −450 / −350), Turkic peoples (Aral 750 / 1000 / 1200), Bantu peoples east (Lake Victoria 200 / 800 / 1200), Temperate Europe presence (W. Med 0 / 1000), East & Southern Africa presence (Lake Victoria 500 / 1200 / 1700). Skipped where the ring only partly covers the sea (e.g. Roman Black Sea, Arab peoples / Persian Gulf). ✅
- **Holes morph:** matching hole ids lerp (antimeridian-aware) with the outer ring; one-sided holes grow from / shrink to their centroid (e.g. the eastern Mediterranean opens up across 50 → 117 CE). Lifespan fades scale holes about the *outer* centroid so they stay inside; any morphed hole that would poke out is re-fitted or dropped. ✅
- **Eased morph:** keyframe parameter `t` now goes through smoothstep (`easeMorphT`, constant-time) — borders accelerate out of a keyframe and settle into the next. Existing fade-in/out already used smoothstep, so they read the same. ✅
- Validate: templates closed / ≥4 vertices / non-self-intersecting; every authored hole resolves, is CCW, sits inside its outer bbox *and* ring; Roman@117 has both Mediterranean holes (+ d3-geo: Ionian/Balearic seas excluded, Gaul/Anatolia included); mid-morph Roman@158 / 80 / 300 still holed; east-Med hole grows 50→117; sweep −500…1950 every rendered hole valid; easing 0→0, 0.5→0.5, 1→1, monotonic. ✅
- Honesty: hand-drawn coarse coastlines, **not GIS**; islands inside a hole (Sardinia, Corsica, Crete, Cyprus, Balearics) show as unpainted. Branch stacks on Day 31 tip (`day-31-presence-densify` / PR #36). PRs #31–#36 still awaiting merge if not yet on main.

#### Day 26 — Overlap polygon z-fight fix — done

Denser overlays (71 entities) flickered where footprints overlapped — classic coplanar z-fighting between empire meshes (Day 14 only hugged polygons to the globe surface).

- **Stable altitude offsets:** `polygonAltitude(d => …)` from a deterministic hash of `entityId::regionId` — base ~0.0045 + (hash % 48) × 0.00011 so coplanar meshes separate in depth without floating off the globe. Offsets do not jump while scrubbing. ✅
- Softened white `polygonStrokeColor` (0.4 → 0.12) so edges do not shimmer on overlaps. ✅
- Kept Globe.gl colour accessors (no custom DoubleSide MeshBasicMaterial — Day 20 planet-tint bug). Bump map stays off; `polygonsTransitionDuration(0)`. ✅

#### Review feedback round (Arthur, 7 Oct 2026) — Days 34–37

PRs #31–#38 merged to main on 7 Oct 2026 (in order, merge commits). Arthur's review of that stack produced five follow-ups, shipped as stacked PRs (A → B → C → D) because they touch the same globe files:

- **A · Day 34 — real overlap-flicker fix.** ✅ (this PR) — see Day 34 below.
- **B · Day 35 — peoples vs polities visually distinct + "Both" always on + peoples persist to today.** ✅ — see Day 35 below.
- **C · Day 36 — Presence fills the modern globe** (near-complete land cover by ~1900–2025, leaving deserts, tundra, ice sheets and core rainforests sparse). ✅ — see Day 36 below.
- **D · Day 37 — fullscreen globe mode** (`?fullscreen=1`; only the year scrubber + clickable shapes remain; Esc / button to exit). ✅ — see Day 37 below.

#### Day 34 — Overlap flicker: root cause + fix — done

Arthur still saw flicker after Day 26, worst over Mughal India and around the Day 32 sea-gap shapes. Day 26 treated it as an altitude problem; the real causes were in how the meshes were drawn:

- **Altitude steps were below depth precision.** Day 26 steps were 0.00011 globe radii = 0.011 scene units; Globe.gl's camera (near = 0.05) only resolves ~0.05 units at the default view and ~0.2–0.3 zoomed out, so neighbouring slots still z-fought.
- **Translucent caps wrote depth.** Globe.gl's default cap material keeps `depthWrite: true` even when translucent, so whichever overlapping cap drew first punched the other out.
- **Invisible side walls.** `polygonSideColor(() => 'rgba(0,0,0,0)')` is a truthy colour, so every polygon also built transparent side walls that still wrote depth.
- **Draw order flipped with the camera.** Three.js re-sorts translucent meshes by bounding-sphere distance every frame; as the globe turned, overlapping shapes swapped order, so the visible "winner" kept changing.

Fix (globe-view): side colour `null` (no walls); caps use a shared translucent `MeshBasicMaterial` via `polygonCapMaterial` with `depthWrite: false` (same DoubleSide face handling as Globe.gl's default — not a new material type), so overlays depth-test only against the opaque globe; every polygon group gets a stable `renderOrder` (presence → peoples → polities → selected, then a hash slot), so blending order never depends on the camera; layer-aware altitude bands (0.005 / 0.0075 / 0.01) keep picking sensible (polities on top). Features also get a stable `__id` (`entity::region`) so Globe.gl reuses meshes while scrubbing instead of rebuilding them with random ids. `?globeDebug=1` exposes the Globe.gl instance for screenshot QA. ✅

Verified with headless-Chrome renders at several zooms (altitude 0.9–3.0) and tiny camera nudges: Mughal India 1650/1700, Rome 117, Ottomans 1683. Before: blotchy interior patches that change on every nudge (Rome's interior had ~31k changed pixels after erosion for a 0.3% zoom nudge); after: only 1-px edge shifts change (Ottomans 1683: 12k → 11 eroded pixels; Mughal 1650 zoomed out: 11 → 0). Tap-to-select still works (Mughal at 1650). Caveat: where one entity's own regions overlap (e.g. Mughal core + Deccan), the overlap reads slightly darker — stable, not flicker.

#### Day 35 — Peoples vs polities distinct, layers always together, peoples persist — done

Arthur: with "Both" on it wasn't clear which shapes were peoples and which were polities; peoples vanished once big empires took over ("there's more people than ever"); and the Polities / Peoples split felt wrong, so "Both" should just be on all the time.

- **Distinct styling** (globe-view): polities = solid translucent fill + thin solid edge; **peoples = diagonal hatch fill + dashed white edge** (hatch is computed in geographic space in a small `onBeforeCompile` tweak to the Day 34 cap material, anti-aliased, and fades to a flat tint when stripes would go sub-pixel at far zoom); presence = soft wash with no edge. Draw order stays presence → peoples → polities, so empires read on top. ✅
- **Map key** floats over the globe (Polities / Peoples / Presence swatches matching the globe styling); sidebar swatches for peoples are hatched with a dashed border too. ✅
- **Layers always together:** the Both / Polities / Peoples / Presence toggle is removed. Legacy `?layer=…` links open the combined view (and the URL no longer writes `layer=`). The internal filter API stays for validation. ✅
- **Peoples persist to 2025** (`src/globe-people-modern.js`): 19 of 20 peoples get 2–4 more keyframes (1500–1900–2025 range) with honest modern footprints. Most hold steady (Bantu, Polynesian, Inuit, Maya, Nilotic, Aboriginal Australians, Arab, Dravidian, Indo-Aryan incl. Sinhala Lanka). Some grow: Slavs add Siberian settler belts, Sinitic adds Taiwan, Manchuria and the northwest, Turkic adds Azerbaijan, Uyghur and Sakha, Uralic adds Sápmi. Some shrink: Celtic languages retreat to the Gaeltacht, Wales, the Hebrides and western Brittany; the Khoisan to the Kalahari and Namaqualand; the Amazigh to the Atlas, Kabylie and the Tuareg Sahara; Quechua/Aymara to the highlands. The Aral Sea hole is dropped by 2025. Ancestral Puebloans continue as today's Pueblo peoples. **Scythians are not extended** (they genuinely ceased). Descriptions gain a one-line honesty note; overseas diasporas are not drawn. No `timelineItemIds` invented. ✅
- Validate: every continuing people active at 1900 and 2025 with a 2025 keyframe, no century gaps after first appearance, Scythians off in 1900/2025, modern fragments < 55° span, Aral hole kept at 1900 and dropped at 2025, Lake Victoria hole kept at 2025. ✅

#### Day 36 — Presence fills the modern globe — done

Arthur: Presence had the same problem as Peoples. Today the globe should be almost completely full, except sparsely populated deserts, tundra, the poles and big rainforests.

- **Hearths hand off instead of vanishing** (`src/globe-presence-modern.js`): each of the 19 regional hearths holds its last footprint until the modern layer covers it. That's 1700 for Europe, China, the Yangtze, Indus–Ganges and West Africa, 1850 for the Eastern Woodlands, and 1880 for the rest. Presence no longer empties between antiquity and the modern era. ✅
- **Inhabited world (modern)** (the old `global-modern-presence`) grows 1700 → 1850 → **1900 (59 regions) → 2025 (62 regions)** to cover nearly all habitable land. Islands and continents stay separate regions (each < 70° span, no ocean-spanning rings), and Lake Victoria is a hole. Deliberately left sparse: the Sahara, Arabian / Australian interiors, the Gobi / Taklamakan / Tibetan core, Siberian and Canadian tundra and northern taiga, Greenland, Antarctica, core Amazon / Congo / Borneo rainforests, Kalahari / Namib and Atacama. 1900 has thinner frontiers (Prairies, US interior west, Australia, Siberia; no Russian Far East, Top End or Hokkaidō yet). ✅
- **Soft wash:** presence fills drop to ≤ 0.3 opacity (the inhabited-world layer uses a warm `#F2C57C` tint instead of slate, which read as haze at continent scale). Presence draws under peoples and polities and has no edge, so it never drowns them. ✅
- Validate: ≥45 regions at 2025, spans < 70°; d3-geo checks that 38 inhabited cities are covered at 2025 (London … Kinshasa … Auckland) and 14 sparse places are not (central Sahara, Rub' al Khali, Gobi, Taklamakan, Tibet, central Australia, core Amazon / Congo, Greenland, Antarctica, Siberian tundra, Canadian north, Kalahari, Atacama); no hearth gaps century by century; inhabited world active every 25 years 1700–2025. ✅
- Honesty: presence means people live here, not density; hand-drawn coarse rings, not GIS.

#### Day 37 — Full-screen globe — done

Arthur asked for a button that hides most of the UI and makes the globe huge, leaving only the timeline at the bottom to scrub and the shapes to click.

- **Full screen** button (top-right of the globe; icon-only on phones). `body.globe-fullscreen` hides the header, controls and side panel. The globe fills the window; the map key moves top-left; the year scrubber floats at the bottom (desktop keeps the notable-year chips as a single scrollable row, phones show only the slider). ✅
- Shapes stay clickable. In full screen the detail panel becomes a **compact popover**: top-right on desktop, a short sheet above the scrubber on phones. ✅
- **Exit:** the same button, or **Esc** (closes the popover first, then leaves full screen). Switching away from Globe always exits. ✅
- **Deep link** `?fullscreen=1` (implies `view=globe`) is kept in the URL while active and combines with `year` / `entity`. ✅
- CSS-only, no browser Fullscreen API, so it behaves the same on iOS Safari and Esc isn't swallowed by the browser. The globe's ResizeObserver re-fits the canvas. Headless check at 1280×800 and 390×844 (touch): deep link opens full screen, a click or tap on India selects the Mughal Empire, Esc twice closes the popover then exits, and the button toggles both ways. ✅

#### PR F — Living / morphing borders (continued)

Remaining: further mid-keyframes only where morph still looks stiff; optional finer coastline holes (e.g. Red Sea, Baltic, Great Lakes) only where a ring truly wraps them. Ocean gaps (polygon holes) ✅ + eased morph ✅ Day 32. Polity fill ✅; people packs ✅ (Day 27 + Day 28); presence ✅ Day 29 + densify Day 31; timeline↔globe ✅ Day 30 / PR E. Still schematic / honest, not GIS-perfect. PR F is essentially complete — next focus moves to Phase 5 content expansion.

#### Day 30 / PR E — Timeline ↔ globe integration — done

Wire the globe overlays back to the timeline detail panel and shareable URLs.

- Year scrub continues to drive overlays; selection clears when the entity leaves the active year. ✅
- Tapping a globe polygon **or** an overlay-list row opens the detail panel (name, lifespan-ish date line, description, sources). ✅
- **Related on timeline** links resolve real `timelineItemIds` against catalogue items only (empty ids for people/presence → no broken links). Click jumps to that swim-lane item. ✅
- Deep links: `?view=globe&year=117&entity=roman-empire` (+ optional `layer=`); URL updates on select; restore year → layer → entity if active. ✅
- Selected sidebar row + brighter/higher polygon highlight. Soft hint: “Tap a region for details”. ✅
- Branch stacks on Day 29 tip (`day-29-human-presence`). PRs #31–#34 still awaiting merge if not yet on main.

### Long-term globe layers

After the MVP, possible layers include:

- empires and states
- civilizations
- religions
- trade routes
- migrations
- wars and fronts
- language families
- climate and environment
- exploration routes

## Phase 4b — Deep zoom and real borders (Arthur, 8 Oct 2026)

Arthur, in full screen: "a lot closer to Google Maps in the level of definition … go a lot closer and see cities and borders evolve", and "the past 100 years or so should be filled up with nations". This phase does that one daily step at a time.

### Research summary (8 Oct 2026)

**Imagery tiles (Globe.gl `globeTileEngineUrl`, already in our globe.gl 2.46).** Globe.gl can swap the single Blue Marble texture for slippy-map tiles that load as you zoom.

| Source | Key? | Terms that matter | Fit |
| --- | --- | --- | --- |
| **NASA GIBS** Blue Marble Next Generation / shaded relief (EPSG:3857, `GoogleMapsCompatible_Level8`) | No | Free and open; credit "NASA Earth Observatory / NASA GIBS (ESDIS)". Stops at z8 (~600 m/px). | **Best first step.** No labels, no modern borders, nothing to contradict 1925. |
| EOX Sentinel-2 cloudless | No | 2016 mosaic CC BY 4.0; 2018–2025 mosaics CC BY-NC-SA 4.0 (commercial needs an EOX licence); attribution required | Sharper (~10 m). The 2016 CC BY mosaic is the only licence-clean option, so treat it as optional, behind a flag. |
| OpenStreetMap standard tiles | No | Tile usage policy: light use only, no bulk or prefetch, visible "© OpenStreetMap contributors" | No: modern labels and borders, plus policy risk at our traffic. |
| CARTO basemaps | Key required since 25 Sep 2026 | Free: 5M tiles/month non-commercial, 1M commercial; "© OpenStreetMap contributors, © CARTO" | Labelled modern map. Wrong era for history. |
| Esri World Imagery | Key / ArcGIS account | Attribution required; terms limit free use | Good imagery, but key and terms friction. |
| Stadia / MapTiler | Key + domain allowlist | Free tiers with caps; attribution | Fine for a later vector-tile phase, not needed now. |

Rule of thumb: **modern labelled basemaps show today's borders and city names**, which contradict any historical year. Use label-free imagery tiles and draw our own dated borders and cities on top.

**Cities.** Natural Earth populated places (public domain, ~7k places, with population rank) give modern cities and coordinates. They have no founding dates, so dates must be curated (founding year, optional "renamed" periods). A later option is the Reba–Reitsma–Seto historical urban population dataset (SEDAC, 3700 BC–AD 2000), but confirm its licence first. Render as Globe.gl `labelsData` / `pointsData`, filtered by camera altitude (capitals first, then by size), so labels appear as you zoom.

**MapLibre GL JS v5 globe projection.** It is a real vector-tile map on a globe: crisp at street level, with label collision. It would mean replacing Globe.gl (our flicker fix, morphing overlays and peoples hatch would all need rewriting), finding a vector-tile host, and still hiding its modern labels and borders. **Keep Globe.gl for now**; revisit only if we need street-level zoom.

**Polygon level of detail.** Overlays sit 30–64 km above the surface (altitude 0.005–0.01 radii). That is fine from orbit but floats visibly at city zoom, and Globe.gl's camera `near` (0.05) limits how close we can go. Plan: scale overlay altitude with camera distance (keeping the Day 34 band order), lower `controls.minDistance`, and swap polygon detail by zoom (coarse topojson far out, the 10m-derived set close in).

**Historical border datasets (1900–2025) against our ISC licence.**

- **Natural Earth (public domain).** Modern admin-0 / admin-1 only, but any regrouping is ours to ship. ✅ Used.
- **CShapes 2.0** (ETH Zürich / GROWup, 1886–2019, real dates). Licence **CC BY-NC-SA 4.0**: shipping it would make the app's data non-commercial and share-alike. ❌ Not bundled. Fine to read as a reference when checking our dates.
- **aourednik/historical-basemaps.** **GPL-3.0**, snapshot years only (1880, 1900, 1914, 1920, 1938, 1945, 1960, 1994, 2000, 2010 …), uneven accuracy. ❌ Not bundled (copyleft against ISC, and no in-between dates).

**Recommendation.** (1) Real borders from 1914 now, by regrouping Natural Earth's public-domain admin-1 provinces with a hand-written, dated table (Day 38). (2) Make zooming in feel good: altitude LOD and closer camera. (3) Label-free NASA GIBS tiles. (4) A dated cities layer. (5) Finer splits and an earlier start (1815/1880). MapLibre only if street-level zoom becomes a goal. Trade-off: with no licence-clean historical GIS dataset, pre-1945 border changes inside a province are approximate. That is honest and fixable province by province.

### Daily steps

#### Day 38 — Modern nations 1914–2025 (step 1) — done

- **Data:** `src/globe-nations-table.js` is a hand-written table of ~220 nations, colonies, dominions and disputed areas. Each has real start and end years, built from Natural Earth admin-0 / admin-1 units. It covers the post-WWI breakups (Austria-Hungary, the Ottoman and Russian empires → Poland, the Baltics, Czechoslovakia, Yugoslavia, the mandates), the USSR (1922) and its 1939–45 annexations, Manchukuo, Germany's 1938–45 annexations, East/West Germany, Indian partition, decolonisation in Asia and Africa (each colony switching at its real independence year), Vietnam, Yemen, the 1991 Soviet and Yugoslav breakups, Czechoslovakia (1993), Eritrea, South Sudan, Kosovo (partially recognised), and Crimea from 2014 (grey, occupied).
- **Build:** `npm run build:nations` (`scripts/build-nations.mjs`) downloads Natural Earth 10m admin-1 (cached in `.cache/`) and merges provinces with shared TopoJSON arcs, so borders never gap or overlap. It simplifies (Visvalingam, 40 km²) and drops islets under 2,000 km² (unless ≥5% of the state). It writes `src/data/nations.topo.json` (393 KB, ~130 KB gzipped, lazy-loaded after the globe mounts; ~45k vertices per year) and a graph-coloured palette (`src/data/nations-colors.js`). The build fails if two nations claim the same land in any year, or if land over 2,500 km² is left unclaimed.
- **Colours:** each nation keeps one colour across all its years. Neighbours (in any year) never share a colour, and look-alike pairs are avoided. The UK is pink, France blue, Russia/USSR red. **Colonies wear their ruler's colour, paler**, so empires still read as blocs and dissolve into independent colours at real dates.
- **Globe:** a new `nation` altitude/render band, keeping all of Day 34's flicker fix (depthWrite off, no side walls, stable renderOrder). From 1914 the peoples drop just below the nations and fade, so tapping a country picks the nation (peoples stay listed in the sidebar). Borders are crisper (white, 0.62 for states, 0.42 for colonies). **Handoff at 1914:** the hand-drawn empires stop and the nations take over, so nothing is double-painted. Presence also fades in the nations era. The key reads "Nations — colonies paler", and there is a credit line for Natural Earth and NASA Blue Marble.
- **UI:** tap a nation or a row in the new collapsible "Nations and territories" sidebar group to see its name for that year (e.g. "Gold Coast (British)" in 1950, "Ghana" in 1960), status and a dated history. Bookmarks and `?entity=nation-…` deep links work. CE years print as "1925 CE" (no thousands comma). There are new year chips (1925 / 1950 / 1975 / 1995) and captions.
- **Validate:** `scripts/check-nations.js` checks that the topology matches the table, plus 94 city-in-nation checks at real dates (Lviv: Austria-Hungary 1914 → Poland 1925 → USSR 1941 → Ukraine 1995; Shenyang: Manchukuo 1935; Windhoek: South African-run 1975; Simferopol: occupied 2025 …). It also checks that land coverage stays constant (no gaps or overlaps), a mobile vertex budget, no schematic empires from 1914, the breakup/decolonisation dates, neighbour colours, and that `timelineItemIds` only use existing catalogue ids.
- **Honest caveats:** borders are province-level, so some pre-1945 shifts are approximate (Karelia, Sudetenland, Schleswig, the Chaco, South Sakhalin and Danzig aren't split; Spanish Morocco and the 17th-parallel split in Vietnam are province-based). Wartime occupations aren't drawn (annexations and puppet states are). Borders switch by year, they don't morph. Tiny islands are omitted.

#### Day 39 — Zoom closer without floating shapes — done

- **Closer camera:** `controls.minDistance` 120 / 140 (phone) → 106, so you can get to ~380 km above the ground instead of ~1,300 km (altitude 0.06 globe radii, was 0.2). Globe.gl's camera `near` (0.05, ~3 km) is kept: overlays don't write depth and only test against the globe, which still resolves comfortably at this range.
- **Shapes come down to the ground as you zoom in:** Globe.gl applies polygon altitude as a radial scale, so each frame the meshes are rescaled (no geometry rebuild) from their Day 34 band altitude (32–64 km) toward a floor of ~5 km close up (~16.5 km while the finer mesh isn't in). The squeeze keeps the band order (presence < peoples < nations < polities < selected), so stacking and tap-picking never change. The default far view looks the same as before.
- **Root cause of "shapes dipping under the globe":** Globe.gl's cap triangulator left sliver triangles up to ~2,000 km long on the hand-drawn shapes and big countries. Flat triangles that long sag up to ~60 km below the sphere (measured). Some already dipped ~6 km under the globe at the old bands (Bantu, Aboriginal Australian, Arabian peoples), which showed as small bites near their edges. Now hand-drawn rings are densified to ≤ 1° segments, and every cap is refined after Globe.gl builds it. Triangles are split along their longest edge, and new points go back onto the sphere: ≤ 760 km edges far out (≤ 11.5 km sag) and ≤ 380 km close up (≤ 2.9 km sag; swapped in below camera altitude 0.45, out above 0.6). Refinement runs within a per-frame budget, and both meshes are cached.
- **Zoom-aware styling:** borders get up to 45% more opaque close up and fills ~20% lighter, so the land and the lines read through. The peoples hatch keeps roughly the same on-screen stripe spacing at every zoom instead of turning into wide bands. (WebGL draws 1 px lines, so stroke *width* can't change without a line-mesh rewrite; that is out of scope.)
- **`?at=lat,lng,alt`** opens the camera at a point of view (alt in globe radii, clamped 0.06–4), e.g. `?view=globe&year=1960&fullscreen=1&at=46,10,0.1`.
- **Verified (headless, 1280×800 and 390×844):**
  - At every camera altitude from 2.1 down to 0.06, in 117, 1700 and 1960, every visible cap triangle stays above the globe surface: at least 2 km clear close up and 20 km far out. Day 38 was −6 km at its default view.
  - Static frames are pixel-identical (no shimmer) at altitudes 0.06, 0.15 and 0.2.
  - Tapping a nation at close zoom selects it (Switzerland 1960, Croatia 1995 on phone).
  - Triangle count at 1960 is up ~9% at the default view (115k vs 106k).
- **Still to come:** the Blue Marble texture is blurry at the closest zoom (Day 40 tiles fix that), and nation borders are simplified to ~40 km² (Day 42 adds a finer set close up).

#### Day 40 (review A) — Layer toggles and a zoomable year scrubber — done (merged, #45)

Arthur, after #43/#44: "I should be able to toggle on/off Polities/Peoples/Presence in full-screen mode — definitely keep them all on by default" and "scrubbing should be able to zoom in a bit because like the last 100 years a lot moves around".

- **Layer toggles:** the map key on the globe is now three toggle buttons, Polities (it reads "Nations" from 1914), Peoples and Presence. All on by default; tap to hide or show (struck through when off). They work in full screen and the normal globe, on desktop and phone (≥ 32 px touch targets). The state survives leaving and re-entering full screen and goes in the URL as `?hide=peoples,presence` (`nations` is accepted for `polities`). Selecting something on a hidden layer (sidebar row, deep link) switches that layer back on; hiding the selected shape's layer deselects it. Sidebar rows on a hidden layer are dimmed.
- **Tapping peoples and presence after 1914:** with Nations off, peoples and presence come back to full strength and their own band, so they can be tapped on land again (they sit under the nations, dimmed, when Nations are on).
- **Zoomable scrubber:** the slider now shows a time window. Scroll the wheel (or pinch on a phone) on the scrubber to zoom around that point, horizontal trackpad scroll pans, `+` / `−` zoom ×4 around the current year, and `All` resets. A label shows the window ("1881–1960 · 79 yrs") and the tick labels follow it. Steps are always one year (down to a 12-year window). Dragging into either end of a zoomed window pages it along; presets and deep links recentre the window on their year. ←/→ step one year anywhere in globe mode (Shift: ten).
- **Verified (headless, 1280×800 and 390×844 touch):** layer counts per toggle (1960: 176 nations / 69 peoples / 62 presence → 0 nations), tapping central India with Nations off opens "Dravidian peoples", the URL round-trips (`hide=…` with and without full screen), pinch 314 → 55 years without moving the year, wheel zoom, edge paging, arrow keys.

#### Day 40 (review B) — Close-zoom fidelity: NASA GIBS tiles + finer borders (Days 40 and 42 together) — done (merged, #46)

Arthur, on the Day 39 close-up: "at that point the lack of fidelity really stands out".

- **Imagery tiles:** Globe.gl `globeTileEngineUrl` with NASA GIBS `BlueMarble_ShadedRelief` (Blue Marble Next Generation with shaded relief; EPSG:3857, z0–8, no key, no labels, free and open; GIBS sends a 3-day cache header for this layer, the plain BMNG layer sends no-store). At the closest zoom the ground is z8, ~600 m/px, against ~10 km/px for the old 4096×2048 texture (≈16× sharper linear): lakes, ridges and coastline detail now read. The old texture stays as the far view (z2–z4 tiles aren't sharper than it) and as the fallback: tiles switch on the first time the camera comes within altitude 1.0, only after a test tile loads (8 s timeout); they draw below altitude 0.75 (hysteresis to 0.85); the textured globe stays underneath ~13 km lower so a missing or failed tile shows the old texture, not a hole. `?tiles=0` turns tiles off. Credit: "close-up tiles via NASA GIBS" appears once tiles are on.
- **Tile planner guard:** three-slippy-map-globe's first plan after the URL is set sometimes asked for ~200 z7 tiles from the other side of the world (portrait phone viewports, about one load in two, same camera; a fresh engine with the same camera plans 8). The URL callback now refuses tiles well outside the visible cap (empty `data:` URL, no network) and the next frame clears the tile cache and re-plans. Checked: 9 requests instead of 180–270 on a 390×844 phone view. The engine is also re-planned twice a second while tiles show (a deep link opened close up got a strip of tiles off to one side), and its redundant 32k-triangle black backstop sphere is hidden.
- **Finer nation borders (Phase 4b Day 42):** `npm run build:nations` now also writes `src/data/nations-fine.topo.json` (same table and shape indices; Visvalingam 2 km² instead of 40 km², quantised 3× finer, islands down to 100 km², up to 40 parts per shape: 1.7 MB, 568 KB gzipped, ~5× the vertices). It is fetched the first time the camera comes below altitude 0.8 in the nations era. Below altitude 0.35 (out at 0.45), shapes with any part within the visible radius of the view centre swap to their fine geometry; shapes already fine stay fine until they're 1.6× that radius away, and the set is re-checked at most every 350 ms. Coarse geometry everywhere else and whenever zoomed out. `check-nations.js` fails if the fine set is out of sync with the coarse one.
- **Close-up styling:** fills go down to 60% of their opacity at the closest zoom (was 80%), so the sharper ground reads through; borders keep Day 39's crisper strokes.
- **Kept:** the Day 34 flicker fix (static frames pixel-identical at altitudes 0.06–0.15 in 117, 1700, 1960 and 1995), Day 39 surface-hugging (every cap triangle near the view centre ≥ 2.6 km above the globe at altitude 0.06–0.15), the peoples hatch, and tapping (Switzerland 1960 at altitude 0.1, Croatia 1995 on a phone at 0.08).
- **Cost (headless, software GL):** far default view unchanged (no tiles, no fine borders; 115k triangles at 1960). Close up, triangles are about +6k–+10k over Day 39 (Italy 1960 at 0.06: 70k vs 64k; Croatia 1995 on a phone at 0.08: 40k vs 34k), plus 9–30 tile textures (256², ~15 KB each). The first close zoom in the nations era downloads the 568 KB fine set and parses it; swapping in a big fine country (Canada, Russia: ~18–26k vertices) costs one triangulation, which may be a visible hitch on older phones.
- **Still blurry past z8:** GIBS Blue Marble stops at ~600 m/px. Sharper (Sentinel-2 cloudless 2016, CC BY 4.0, ~10 m) would need a flag and a licence check; Natural Earth 10m itself has ~1 km detail, so borders can't get much finer from this source.

#### Dated cities, step 1 — built on Day 43 together with Phase 4c item 3 (done, merged PR #49)

Built as part of Phase 4c item 3 (see Day 43 there): 523 dated cities with renames, by zoom and rank. Capital markers and the capital-inside-its-nation check are not done yet (follow-up in Phase 4c item 3). Original plan: ~300 cities (capitals and big historical cities) with founding year and dated names (Constantinople → Istanbul 1930, Leningrad 1924–1991, Bombay → Mumbai 1995 …), from Natural Earth places plus curated dates. Labels appear by zoom and rank, and capitals are marked for the year. Validate that dates are inside known ranges and that capitals sit inside their nation in that year.

#### Day 42 — Detail by zoom for nations — shipped early in Day 40 review B

Done together with the GIBS tiles (see Day 40 review B): a 2 km² nations set swapped in near the view centre below altitude 0.35. Still to check on a real mid-range phone: memory and frame time while panning close up.

#### Day 43 — Finer historical splits

Hand-drawn sub-province cut lines (public domain, our own) for the biggest approximations: Karelia 1940/44, Sudetenland 1938, South Sakhalin, Danzig, the Saar, Memel, Hatay, Chaco. Each is a small polygon with real dates, validated like Day 38.

#### Day 44 — Extend nations back to 1880 / 1815

Superseded by Phase 4c step group 1 (real nation borders 1815–1914), built on Day 41 (see Phase 4c).

#### Later — evaluate MapLibre GL globe

Only if street-level zoom becomes a goal. Spike first: rendering parity for overlays, the hatch shader and the flicker fix.

## Phase 4c — A richer, more honest world (Arthur, 8 Oct 2026)

Arthur's next asks, in his order. This phase starts after the Day 40 review PRs (layer toggles and scrubber zoom; close-zoom fidelity) and the remaining Phase 4b steps (Day 41 dated cities, Day 42 finer borders if not already shipped with Day 40, Day 43 finer splits). Each step is sized for one day and ships as its own PR with a preview link; day numbers continue from wherever Phase 4b ends.

### 1. Real nation borders, 1815–1914 (replaces Phase 4b Day 44)

Data rule as Day 38: Natural Earth (public domain) units regrouped by a hand-written, dated table, plus our own hand-drawn cut lines (public domain) where a historical border runs through a modern province. CShapes 2.0 (CC BY-NC-SA) and aourednik/historical-basemaps (GPL-3.0) are references for checking dates only, never bundled. Validation as `check-nations.js`: no overlaps or gaps, city-in-nation checks at real dates, colonies in their ruler's colour.

- **Step 1.1 — 1880–1914.** Scramble for Africa (Berlin Conference 1884–85; colonial lines dated as they were agreed, protectorates vs colonies), late Ottoman decline (Bulgaria 1878/1908, Bosnia 1878/1908, Crete, Libya 1912, the Balkan Wars 1912–13), Korea 1910, Siam's losses. Move the schematic-empire handoff to 1880.
- **Step 1.2 — 1848–1880.** German unification (1864–71, with Alsace-Lorraine), Italian unification (1859–70), US westward expansion (Mexican Cession 1848, Gadsden 1853, Alaska 1867; organised territories paler than states), Canadian Confederation 1867, the Paraguayan War, Meiji Japan.
- **Step 1.3 — 1815–1848.** Congress of Vienna Europe (German Confederation, Austrian Empire, the Two Sicilies), Latin American independence (1810s–1820s: Gran Colombia 1819–31, the Federal Republic of Central America, Brazil 1822, Mexico 1821), Greece 1830, Belgium 1830, Texas 1836. Move the handoff to 1815.
- **Honest limits:** province-level units fit poorly for US territories and inland African colonial lines; those get hand-drawn cuts, flagged as approximate (see group 4).
- **Status: steps 1.1–1.3 done on Day 41 (merged, PR #47).** Hand-drawn cut lines and paler organised US territories are not done yet (follow-up below).

#### Day 41 — Real nation borders 1815–1914 (steps 1.1–1.3 together) — done (merged, PR #47)

- **Data:** new `src/globe-nations-table-1815.js` (223 entities, 473 dated periods, 1815–1914), the same method as Day 38: Natural Earth admin-0 / admin-1 units (public domain) regrouped by a hand-written table of real dates. No CShapes (CC BY-NC-SA) or historical-basemaps (GPL) data is used. Entities that continue past 1914 have their 19th-century periods prepended to the Day 38 table by id, and a period that matches the 1914 one exactly is merged into it (e.g. one "United Kingdom of Great Britain and Ireland" period, 1815–1922). Shared unit groups moved to `src/globe-nations-units.js`. A `steps()` helper writes stepwise growth as deltas (Russia's Central Asian conquests, the British Raj, the Ottoman retreat). New kind **vassal** (autonomous states under a suzerain: Serbia and the Danubian Principalities before 1878, Bulgaria 1878–1908, Egypt before 1882, Tunis, Algiers), drawn paler in the suzerain's colour like colonies.
- **Covered:** Congress of Vienna Europe (Prussia, Bavaria, Württemberg/Baden, Saxony, Hanover, the Hessian and Thuringian states, Mecklenburg, the Hanseatic cities, Lombardy–Venetia, Sardinia, the Papal States, the Two Sicilies, Tuscany, Parma, Modena, Lucca, the Netherlands with Belgium to 1830, Sweden–Norway); German unification (Schleswig-Holstein 1864, Prussia's 1866 annexations, the North German Confederation 1867, the German Empire 1871 with Alsace–Lorraine); Italian unification (1859, 1860–61, Venetia 1866, Rome 1870); the Ottoman retreat (Greece 1830/1864/1881/1913, Serbia, Montenegro and Romania 1878, Bulgaria and Eastern Rumelia 1878/1885/1908, Bosnia 1878, Cyprus 1878, Crete 1898, Libya 1912, the Balkan Wars); Russia in the Caucasus (Erivan 1828, Shamil's Imamate 1834–59, Circassia 1864, Kars 1878) and Central Asia (the Kazakh jüz, Kokand, Tashkent 1865, Bukhara 1868 and Khiva 1873 as protectorates, Fergana 1876, Turkmen lands 1881–84, the Pamirs 1895) and the Amur/Primorye (1858/60) and Alaska sale (1867); Latin American independence (New Spain, New Granada, Peru, Upper Peru and Chile as Spanish colonies; Gran Colombia 1819–31, the Central American Federation 1821–40, Brazil 1822, Uruguay 1828, the War of the Pacific, Argentina's southern conquest, Acre 1903, Panama 1903); US expansion (Florida 1821, Texas 1836/45, Oregon 1846, the Mexican Cession 1848, Alaska 1867, Hawaii 1898); Canada (Rupert's Land, BC, Confederation 1867/1870/1871/1873); South Asia (Company rule growing step by step: the Marathas 1818, Assam/Arakan 1826, Sindh 1843, the Sikh Empire 1846/49, Burma 1852/1886, the Crown Raj 1858); East and Southeast Asia (Qing losses, Yettishar, Tokugawa → Meiji Japan, Ryukyu 1879, Joseon → Korean Empire 1897 → Japanese protectorate 1905 → annexation 1910, Taiwan 1895, Siam's losses 1893/1904/1907/1909, French Indochina 1862–1907, British Malaya and Borneo, the Dutch East Indies); and **the Scramble for Africa** (Sokoto, Bornu, Ashanti, Dahomey, Ségou, Massina, the Toucouleur, Zulu, Gaza, Merina, Buganda, Ethiopia's growth, the Mahdist state; then each colony from its claim year: Congo Free State 1885, German colonies 1884–85, British East Africa 1888, Rhodesia 1890–91, French West and Equatorial Africa, Italian Eritrea and Somalia, the Boer republics and the Union of South Africa 1910).
- **Handoff moved to 1815:** every hand-drawn empire stops at 1815 (each has a nation counterpart via `timelineItemIds`), so nothing is double-painted. Before 1914 land outside any state (inland Africa before the 1880s, Patagonia, the Australian interior before 1829, Hokkaido, Rajasthan 1815–18) is deliberately left empty for the peoples and presence layers, which fade less in that period (presence 60%, peoples 80% instead of 35% / 50%). Drawn coverage: 76% of land in 1815, 82% in 1848, 83% in 1871, 90% in 1885, 99% in 1900, 100% from 1914.
- **Colours:** the colouring now prefers each group's existing colour when it is still valid, so 135 of 194 modern colour groups keep their colour; the rest changed because of new neighbours (e.g. the US now borders Mexico's 1840s lands).
- **UI:** "Borders 1815–2025" credit, new 1815 and 1871 year chips, captions for 1790, 1815, 1848, 1871, 1885, 1900 and 1914, "by 1815" for periods that began earlier, and history lines in the detail panel merge consecutive periods with the same name (e.g. "Until 1914: Russian Empire — Erivan …; Tashkent …").
- **Validate:** the build fails on any overlap in any year 1815–2025; full coverage is still required from 1914. `check-nations.js` adds ~190 city checks at 1815, 1830, 1848, 1861, 1871, 1880, 1885, 1900 and 1913 (Milan: Austria 1815 → Italy 1861; Strasbourg: Germany 1871; Plovdiv: Eastern Rumelia 1880; Samarkand: Bukhara 1815 → Russia 1871; Kumasi: Ashanti 1900 → Gold Coast 1913; San Francisco: Mexico 1815 → USA 1848 …), status checks (Belgrade vassal 1815, Sofia vassal 1880, Seoul state 1900 → colony 1913), creation and end dates, names at real dates, the Scramble (≤ 10 African colonies in 1875, ≥ 30 by 1900), and coverage that only grows before 1914.
- **Kept (headless):** static frames pixel-identical at altitude 0.06–0.15 in 1815, 1871 and 1900; every cap triangle near the view centre ≥ 2 km above the globe close up; GIBS tiles and the fine border swap work in the new years; layer toggles and the 1814 → 1815 handoff checked. Cost: the 1815–1913 globe draws about as much as 1914–2025 (phone, 1885: 844 draw calls vs 895 at 1950). The coarse topology is 476 KB (was 381 KB), the fine set 1.93 MB (was 1.71 MB).
- **Honest caveats:** borders are today's provinces regrouped, so many 19th-century lines are approximate: Baden and Württemberg are one shape, Western Pomerania sits with Mecklenburg, Natal and Zululand are one shape, Colorado counts as Mexican until 1848 and the Gadsden Purchase isn't split, Kazakh and Central Asian conquests move oblast by oblast, Sakhalin 1905, Paraguay's 1870 losses and Bessarabia 1856–78 aren't split. Colonial claims are drawn at roughly their final extent from the claim year, although real control of the interior often came 10–30 years later (noted per colony). Short-lived states and occupations (1848 revolutions, the Taiping, the Peru–Bolivian Confederation, the French in Mexico, the Boer trek republics before 1852) are not drawn. Princely states are drawn inside British India.
- **Follow-up:** hand-drawn cut lines for the worst province misfits (Natal/Zululand, Baden/Württemberg, Gadsden, Sakhalin, inland colonial lines); organised US territories paler than states.

### 2. Country and place labels that get more detailed as you zoom

- **Step 2.1 — Country labels.** Each nation / polity shows its name for the year (e.g. "Gold Coast", then "Ghana") at a stable interior point, sized by area, with collision culling and back-of-globe hiding. Big states only from orbit; small ones appear as you zoom in. Phone budget: ≤ 60 labels on screen.
- **Step 2.2 — Place labels by zoom.** Seas, oceans, mountain ranges, deserts and big rivers from Natural Earth physical labels (public domain), then regions and provinces close up. These stay era-neutral (no modern admin names before they existed).
- **Status: steps 2.1 and 2.2 done on Day 42 (merged, PR #48).** Rivers and province names are left for later (see the follow-up below), not part of this item.

#### Day 42 — Country and place labels by zoom (steps 2.1 + 2.2) — done (merged, PR #48)

- **What shows:** every state, colony and hand-drawn polity on the globe gets its name for the slider year, and big peoples get an italic label when the nations layer isn't covering them. Biggest countries show from orbit, smaller ones as you zoom in: a label only appears once its country is big enough on screen to hold the text. Close up, era-neutral physical names join in: oceans from orbit, then seas, gulfs and straits, mountain ranges, deserts, plateaus, plains, basins, peninsulas and big islands by Natural Earth rank (1:50m physical labels, public domain; 460 places in `src/data/places.json`, a 10 KB gzipped chunk loaded after the globe).
- **Era-correct names:** the label is the nations table's name for that year, shortened by `src/globe-label-names.js`: "<Title> of" prefixes and notes in brackets are dropped ("Kingdom of Prussia" → Prussia, "Empire of Japan" → Japan), adjective names are kept whole (Ottoman Empire, Russian Empire, German Empire, Austria-Hungary), colonies keep a short ruler tag (Gold Coast (Br.), Algeria (Fr.), Surinam (Neth.)), and ~60 hand overrides cover the rest (United Kingdom, DR Congo, Congo-Léopoldville, FR Yugoslavia, East India Company …). So 1850 shows Prussia, 1871 the German Empire, 1900 Siam and Persia, 1950 Thailand and Iran, 1980 Zaire. `scripts/check-labels.js` (in `npm run validate`) checks these at 7 sample years, that all 759 period names give a short label, that all 532 anchors sit inside their shape, and that places are well-formed.
- **Placement:** each nations shape stores a label anchor at build time (`npm run build:nations`): the pole of inaccessibility of its largest part (the point deepest inside, so Chile, Norway or the Ottoman horseshoe don't get a label in the sea) plus its area. Hand-drawn polities and peoples get the same anchor at runtime (cached). Close up (altitude < 0.85), a country whose anchor is off-screen or under the key is labelled inside its visible part instead (a coarse screen-grid sample), and keeps that spot while you pan.
- **Rules:** greedy collision avoidance by size (labels already shown get a small bonus, so nothing flickers while rotating); labels never overlap each other or the key, credit, full-screen button or full-screen scrubber; hidden near the limb and on the far side of the globe (checked every frame, not just at placement); at most 50 labels on a phone and 110 on a desktop. White text with a dark halo reads over the Blue Marble, GIBS tiles and polygon fills; colonies are slightly lighter, disputed areas italic, seas italic light blue, ranges and deserts sand-coloured. The selected shape's label turns gold.
- **Toggles:** labels follow the polygons actually drawn, so hiding Polities/Nations, Peoples or Presence hides their labels too. A new "Labels" item in the key turns all labels off and on, and `&labels=0` in the URL starts with them off (kept in shared links).
- **Cost (headless, software GL):** one placement pass takes 0.3–4 ms on a desktop, up to ~10 ms close up on an emulated phone with 4× CPU throttling (it runs at most every 120 ms on a desktop, 180 ms on a phone, and only while the camera moves); between passes, labels only move (≤ 0.2 ms per frame). Frame times with labels on and off were within noise. No extra draw calls: labels are HTML over the canvas.
- **Kept (headless):** static frames pixel-identical at altitude 0.06–0.15 (flicker fix), every cap triangle near the view centre ≥ 2 km above the globe close up, GIBS tiles and fine borders at close zoom, layer toggles and the 1814 → 1815 handoff.
- **Honest caveats:** no rivers (Natural Earth's river labels are lines; drawing them needs the river geometry) and no cities yet (dated cities are the next step). Physical names use Natural Earth's English defaults, including contested ones (Persian Gulf, Sea of Japan, South China Sea). Labels sit at one interior point, so a long name can spill over small neighbours, and a long thin country (Chile, Vietnam, Norway) is labelled late or not at all at mid zoom. Off-screen anchors are only corrected close up; further out, a country whose anchor is hidden under the key or past the screen edge has no label until you rotate. Text widths are measured with the page font, so a font that loads late can make the first placement slightly too tight or loose. Hand-drawn polities before 1815 use their overlay names as they are (e.g. "Portuguese Empire" placed on its largest part, Brazil's coast).
- **Follow-up:** river names along the river; capitals and dated cities (item 3); province names close up; a smarter in-view anchor at mid zoom.
- **After merge (Day 43 check):** deployed and live. A deep link once seemed to open at the default 117 CE instead of its `year=` while the PR was in review; 0 of 10 fresh live loads (5 links × desktop/phone) reproduced it after the merge (the deep link is applied synchronously at start-up, so it was most likely a half-rebuilt local `dist/` during that test). Watch for it; no fix needed unless it comes back.

### 3. Dated cities and pinned events

Builds on Phase 4b's dated cities step 1 (the first ~300 dated cities).

- **Step 3.1 — More cities, renamed over time.** ~1,000 cities including ancient ones (Ur, Memphis, Babylon, Chang'an, Teotihuacan) with founding years, abandonment, and dated names (Byzantium → Constantinople 330 → Istanbul 1930, Edo → Tokyo 1868, Tenochtitlan → Mexico City). Capitals marked for the year.
- **Step 3.2 — Events pinned to places.** Battles, treaties and other timeline items get coordinates, so they appear on the globe as you scrub past them (fading in a few years before and out a few years after), and tapping one opens its timeline detail. Validate that every pinned event's place exists at that date.
- **Step 3.3 — Event density.** Clustering when zoomed out, filters by topic (wars, science, religion …) that match the timeline's filters.
- **Status: steps 3.1 (first 523 cities) and 3.2 done on Day 43 (merged, PR #49).** Still open inside this item, for later: capital markers, the ~1,000-city target, and step 3.3 (clustering and topic filters).

#### Day 43 — Dated cities and events pinned to places (steps 3.1 + 3.2) — done (merged, PR #49)

- **Cities:** new `src/globe-cities.js`, a hand-curated table (our own work, public domain) of 523 cities from Eridu and Uruk to Brasília and Canberra: position, founding year (approximate for ancient towns), abandonment year where they were deserted (Ur, Babylon, Teotihuacan, Angkor, Cahokia, Karakorum, Vijayanagara …), the English name at each date (219 renames: Byzantium → Constantinople 330 → Istanbul 1930, Eboracum → Eoforwic → Jórvík → York, Tenochtitlan → Mexico City 1521, Edo → Tokyo 1868, St Petersburg → Petrograd 1914 → Leningrad 1924 → St Petersburg 1991, Bombay → Mumbai 1995, New Amsterdam → New York 1664, Batavia → Jakarta 1942, Saigon → Ho Chi Minh City 1976, Ji → Zhongdu → Dadu → Beiping → Beijing, Königsberg, Breslau, Lemberg, Agram and Brünn before 1918/45 …) and an importance rank 1–4 that can change over time (Edo becomes a world city around 1700, New York in 1850, Shanghai in 1900, Baghdad drops after 1258).
- **On the globe:** a dot and the name the city had in the slider year, placed by the Day 42 label system (same collision rules, never over the key or off-screen). Rank-1 cities show from orbit, rank 2 from altitude 1.6, rank 3 from 0.9 and towns from 0.5; from orbit country names win, close up cities do. State names still win, except close up, where a world city (Edo, Paris) goes first and the country name moves one line or into its visible part instead of disappearing. A city whose name is already a state label (Singapore, Venice) shows only the state's. Cities and pins are a lazy ~25 KB (gzipped) chunk. On phones in full screen the credit moved above the scrubber, since the key now wraps to two rows.
- **Event pins:** new `src/globe-event-pins.js`, 396 pins for 246 existing timeline entries: the world events list (Great Pyramid at Giza, Magna Carta at Runnymede, Gutenberg in Mainz, the Bastille …), battles and turning points from the wars view (Marathon, Cannae, Hastings, Agincourt, Waterloo, Gettysburg, the Somme, Stalingrad, D-Day …), foundings, capitals and falls from the civilisations view, and science, technology, religion, philosophy, art and economics moments (Mendel in Brünn, Benz in Mannheim, Obninsk, Bretton Woods …). No new text: tapping a pin opens that entry's detail panel, titled with the pin ("Battle of Waterloo"), dated with the place and year, and linked to the entry on its timeline. Pins show near the slider year: ±300 years before 1000 BCE, ±100 to 0, ±50 to 1000, ±30 to 1500, ±20 to 1800, ±10 to 1900 and ±5 after; pins further from the year are dimmer. A pin floats above its place on a stem, or hangs below it when the space above is taken, so the city name underneath stays readable.
- **Toggles:** two new key items, "Cities" and "Events", and `&cities=0` / `&events=0` in the URL (kept in shared links). Labels, Cities and Events switch independently.
- **Validation:** `scripts/check-cities.js` (in `npm run validate`): ids unique, renames in date order inside each city's lifetime, ranks valid, 37 era samples (Istanbul 330/1453/1930, Tokyo 1850/1870, Mexico City 1500/1600, Leningrad 1925, Bombay 1990 …), every city and land pin on land (inside or within ~25 km of a Natural Earth shape; 2 tiny islands flagged by hand), every pin's timeline entry exists and its year sits inside that entry's dates (±30 years; world events ±15). When the Natural Earth populated places file is in `.cache/`, it also checks that 392 living cities lie within 40 km of Natural Earth's point (all do).
- **Kept:** labels, layer toggles, tiles, fine borders, the flicker fix and close zoom unchanged (checked headless). Phone with 4× CPU throttling: frame time within noise of the live site; the placement pass peaks around 21–35 ms close up (vs 20–28 ms live) and still runs at most every 180 ms, only while the camera moves.
- **Honest caveats:** founding years for ancient cities are approximate (the first date a named town is attested) and one point marks a city for its whole history (Delhi's seven cities, moving harbours); names are the usual English ones, not every local form (Kyiv only from 1991, Kolkata from 2001). No capitals marked yet. Pins are one place per moment: wars and movements spread over a region get their best-known site (the Black Death at Caffa, the Industrial Revolution at Cromford). The pin list leans towards Europe and the Mediterranean because the timeline entries do.

### 4. Showing uncertainty

- **Step 4.1 — Confidence data.** Each shape (and later each border segment) carries a confidence level: documented, approximate or conjectural, with a short reason. Default by era and source (Day 38 nations "documented", ancient spheres "approximate", most prehistoric peoples "conjectural"); validation makes sure every overlay has one.
- **Step 4.2 — Draw it.** Crisp solid edges where borders are well documented; softer, feathered or dotted edges and a fill that fades out towards the edge where they're guesswork. A key entry explains it, and the detail panel says how sure we are and why.
- **Status: steps 4.1 and 4.2 done on Day 44 (merged, PR #50).** The data-architecture PR (#57) is merged and item 5 is built: **step 5.1 (trade routes) is done (merged, PR #59, Day 53) and step 5.2 (migrations) is done (merged, PR #61, Day 55), the Greek world (Day 56) is in review (PR #62) and step 6.1 the early medieval world (Day 57) is in review (PR #63); steps 6.1–6.3 are merged (early medieval #63/#64, inland Africa #68, Southeast Asia #69); step 6.4 Native American nations after 1500 is done-in-PR (Day 60); step 7.1 stars/Milky Way is done (Day 61); step 7.2 constellations is done-in-PR (Day 62); steps 7.2 constellations and 8.1 lidar hidden-cities pins are merged (#76, #77, 17 Oct) and PR #72 coast spill is merged; step 8.2 honest shape updates is done-in-PR (Day 64); Phase 5 country packs covering both views have started: pack 1 globe backfill, Peru, is done-in-PR (Day 65), Ghana is done-in-PR (Day 66) Morocco (Day 68) is merged (#82), Kenya is done-in-PR (Day 69), Iraq is done-in-PR (Day 70) and the Philippines (Day 71) is merged (#83–#85), so the pack 1 globe backfill is complete; pack 2 Central Asia has started: Uzbekistan is done-in-PR (Day 72, Timeline + Globe) and Kazakhstan is done-in-PR (Day 73, Timeline + Globe), next Turkmenistan** — the aesthetics (#53), full-screen globe (#54), load-speed (#55) and tip-jar (#58) reviews are all merged. Per-border-segment confidence is left for later (see the follow-up below).

#### Day 44 — Showing uncertainty (steps 4.1 + 4.2) — done (merged, PR #50)

- **Data (`src/globe-confidence.js`):** every shape the globe draws, in every year, carries `confidence` (documented / approximate / conjectural) and a one-line reason. Defaults by layer, era and source: nations documented ("Natural Earth provinces regrouped by dated treaties"); hand-drawn polities approximate (ancient and medieval: frontier zones, not surveyed borders; 1500–1815: real borders better known than our rough outline), conjectural before 1200 BCE; peoples conjectural before 1500 (prehistoric: inferred from archaeology and language spread; later: outsiders' accounts), approximate after (ethnographic and language maps); presence conjectural before 1500, approximate after. Overrides for 11 polities where the default would overstate or understate what is known (Mesopotamia, Phoenicia, the Olmec, Shang, Great Zimbabwe, the Mississippians, the Toltecs and Ghana are conjectural; Egypt, the Vikings and colonial America approximate). An entity or keyframe can carry its own `confidence: { level, reason }`.
- **Honest nations:** a nations period is approximate where its table note admits it ("… not split out", "claimed …", "interior occupied only in the 1930s"), until the latest year the note mentions (Finland's Karelia caveat stops in 1944), and every African colony claimed 1880–1913 is approximate until 1914 ("claim drawn at roughly its final extent; real control came 10–30 years later"). So 13 of 157 nation shapes are approximate in 1850, 47 of 163 in 1900, 2 of 175 in 1930 and 0 of 186 in 2000. Disputed areas and declared-but-unrecognised states have known lines, so they stay documented.
- **Drawing:** documented keeps the crisp solid edge. Approximate gets a softer edge and a fill that fades towards it (to 30% at the edge); approximate nations get long dashes instead (no fill fade, so neighbours never show gaps). Conjectural gets a dotted edge and a fill that fades out well inside the shape (to 12%). Presence fades less (it is already a faint wash). The fade is a distance-to-edge value per vertex of the refined cap mesh (hand-drawn shapes only, refined to ≤ 4 globe units far out, ≤ 2 close up, looked up in a segment grid), read by the cap shader; its width shrinks as you zoom (like the peoples hatch) and is capped at 60% of a shape's half-width, so thin shapes like the Nile valley never vanish. Dashes and dots now keep their on-screen size as you zoom (peoples' dashes too).
- **Key and panel:** a new "Certainty" item in the key ("solid sure · soft rough · dotted guess") turns the styling off and on; `&certainty=0` in the URL starts with it off (kept in shared links). The detail panel has a "How sure" line (badge, reason, how it's drawn) for every polity, people, presence and nation, and the overlay list shows each shape's level instead of the old drawing-detail word.
- **Validate:** `scripts/check-confidence.js` (in `npm run validate`) checks every hand-drawn shape every 10 years plus each keyframe (47k shape-years), every nations period before and after 1914, every feature the globe builds at 10 sample years, the overrides, and expected levels at real dates (Rome 117 approximate, Mesopotamia −2300 conjectural, Celts −300 conjectural / 1900 approximate, Germany 1950 documented, Finland 1930 approximate / 1950 documented, North Vietnam 1960 approximate, ≥ 10 approximate African claims in 1900 and none in 1925, ≥ 90% of nations documented in 2000).
- **Cost (headless, software GL):** feathered caps have ~2× the triangles (117 CE desktop view: 50k vs 26k); scrubbing 40 steps costs ~15–20% more time per step (desktop 89 vs 75 ms, phone 4× throttled 151 vs 130 ms in 300 BCE–300 CE), and a few one-off shader compiles when a new style first appears (the worst single frame went from ~100 to ~200–280 ms once). With `&certainty=0` it is back to the old numbers.
- **Kept:** the phone full-screen credit moved above the scrubber (the key wraps to two rows now; same change as PR #49, so the two merge cleanly).
- **Honest caveats:** confidence is per shape, not per border segment, so a state with one well-known coast and one guessed frontier gets one level. The defaults are by era and layer; only 11 polities have hand-written reasons. The fade follows the shape's own edge, including coasts, so a conjectural coastal people fades at the sea too.
- **Follow-up:** per-segment confidence (coasts and rivers documented, steppe frontiers guessed); hand-written reasons for the biggest empires; a short "how sure" note in the timeline's own detail panel.

### Aesthetics refresh + Timeline/Globe switch (Arthur, 9 Oct 2026) — done (merged, PR #53)

> "Before continuing with the roadmap I want us to improve the aesthetics, and I want Globe mode to be a button that we switch between right at the start … I don't like the current font and Purple title … more of a colour and branding thing and font sizes."

- **Status: Day 47 — done (merged, PR #53, 9 Oct).** Review round: Cormorant Garamond → Manrope 800 headings, readability pass, palette alternatives removed (Day 47b); gradient-title descender clipping fixed (Day 47c).
- Built: Timeline / Globe segmented switch top-left (desktop + phone; hidden in full-screen globe; `view=` deep links unchanged; topic + country timelines still in the view select, "Timeline" returns to the last one). "Gilded Night" identity: ink-navy space background, warm gold brand, Manrope throughout (bold 800 title-case wordmark and headings; Cormorant Garamond dropped on review as hard to read); gold mark (globe + timeline line + star) and favicon; design tokens (type scale, spacing, radii, colours) at the top of `src/style.css`, canvas reads them via `src/theme.js`; parchment light theme; new og-image + theme-color.  Arthur picked the gold palette (alternatives removed); readability pass: larger detail/panel text (16px), chips, key, scrubber ticks and canvas axis labels, brighter secondary text.
### Globe opens full screen by default (Arthur, 9 Oct 2026) — done (merged, PR #54)

- **Status: Day 48 — done (merged, PR #54, 9 Oct).**
- Built: every entry into the globe (the Timeline/Globe switch, the view select, `?view=globe` deep links) opens the full-screen globe. "Exit full screen" (labelled on phones too) or Esc gives the windowed layout with the side panel; Esc closes an open popover first. URL: full screen is the default and is no longer written; `fullscreen=0` forces windowed (shared links keep it); old `fullscreen=1` links still work. In full screen a compact Timeline | Globe pill sits top-left (the header stays hidden), so you can always get back to the timeline; the key moves just below it. Feedback, layer/label toggles and the scrubber are unchanged.
### Data architecture: static data files (Arthur, 10 Oct 2026) — done (merged, PR #57)
- Arthur: "keep it purely static data … store it as efficiently as possible (without over-engineering) on GitHub. If we get users later, a DB for accounts." and "make sure this is actually a saving".
- Built (the simplest version that captures most of the saving): country timelines moved to `data/countries/<id>.json` (one file each, loaded when opened; data identical, checked by deep-equal on every file); all globe code + content moved into one lazy chunk (`src/globe-app.js`). One small script (`scripts/build-data.mjs`) writes the country list. No new dependencies.
- Measured: main bundle 295 → 114 KB gz; timeline landing 336 → 158 KB; phone timeline ready 2.4 → 1.4 s; globe 1565 → 1488 KB (desktop), interactive 5.1 → 3.8 s. Details + "how to add data": [docs/DATA.md](docs/DATA.md). **All future data follows that guide.**
- Possible follow-up (not started): topic views as lazy files (landing JS ~114 → ~50 KB gz).
- Merged 10 Oct; all new data (trade routes onwards) follows docs/DATA.md.

### 5. Movement: trade routes and migrations — built (step 5.1 merged, PR #59; step 5.2 in review, PR #61)

- **Step 5.1 — Trade routes.** Dated route lines with animated flow along them: the Silk Roads, Indian Ocean monsoon trade, trans-Saharan caravans, the Amber Road, the Hanseatic League, the Manila galleons and the Atlantic triangle. Each route has its own active years and a "Flows" toggle in the key.
  - **Planned next step (step 5.1 follow-up, Arthur, Day 101) — not built yet:**
    - **The other slave trades as their own dated routes,** split out of the general caravan and monsoon routes, each with clear eras and sourced volume estimates (e.g. Ralph Austen’s estimates for the Islamic-world trades, with the range and its uncertainty shown): the **trans-Saharan** slave trade (c. 650–1900, Sahel to the Maghreb and Egypt), the **Red Sea** trade (Ethiopian highlands and the Horn to Arabia), and the **East African / Indian Ocean** trade (the Swahili coast to Arabia, the Gulf and India, later to the Mascarenes), noting that **Zanzibar’s peak was the 19th century** (the clove plantations and the caravan trade inland, to the 1873 market closure). Same honesty rules as the Atlantic triangle: forced movement marked, numbers as ranges with sources.
    - **More routes:** the **Incense Route** (Dhofar and Hadramawt to Petra and Gaza, c. 7th c. BCE – 2nd c. CE), the **Tea Horse Road** (Yunnan and Sichuan to Tibet, Tang to the 20th c.), the **Varangian route** (the Volga trade route to the Caspian and the Dnieper "route from the Varangians to the Greeks", c. 750–1100) and the **Mississippian / Hopewell exchange** (Hopewell interaction sphere c. 200 BCE – 500 CE; Mississippian exchange around Cahokia c. 1000–1400: copper, shell, mica, obsidian).
- **Step 5.2 — Migrations.** Major migrations as flows over time: out of Africa (schematic), the Bantu expansion, the Austronesian voyages, Indo-European spread, the Migration Period, the Atlantic slave trade, 19th-century European emigration, the 1947 Partition. Width hints at scale; each has sources and an uncertainty level.

#### Day 53 — Trade routes (step 5.1) — done (merged, PR #59)

- **Data (`data/trade-routes.json`, a static file per docs/DATA.md; ≈5 KB gzipped, loaded once the globe is up, never by the timeline landing):** the seven routes the step names, each with active years, land / sea, goods, a description, sources, a confidence level with a reason, links to existing timeline entries, and one or more named paths of [lat, lng] waypoints in the direction goods moved — Silk Roads (130 BCE – 1450 CE; Hexi corridor, north and south of the Taklamakan, Kashgar → Antioch, branches to India and Constantinople), Indian Ocean monsoon trade (100 BCE – 1800; Red Sea → Malabar, Persian Gulf → Gujarat, Malabar → Malacca → Guangzhou, Gulf of Aden → Kilwa), trans-Saharan caravans (700–1650; Fez–Sijilmasa–Taghaza–Walata–Timbuktu, Gao, Ghadames, Bilma–Murzuq to Tripoli), the Amber Road (1–450; Aquileia → Carnuntum → Baltic), the Hanseatic League (1250–1669; London/Bruges, Hamburg–Lübeck, Bergen, Visby, Riga, Danzig, Reval and Novgorod), the Manila galleons (1565–1815; both crossings), and the Atlantic triangular trade (1526–1867; Europe → West Africa, the Middle Passage, Angola → Brazil, Caribbean → Europe). 29 paths.
- **Drawing (Globe.gl paths layer):** each path is a soft glow in the route's colour (also the tap target), a dark core so the track reads over any fill or terrain, and bright dashes that move from the first waypoint to the last at the same speed (3°/s) on every route. Lines sit above every polygon band and squeeze toward the surface with the polygons as you zoom; widths are in screen pixels.
- **Key, hover, tap:** a "Flows · trade routes" key item turns them off and on; `&flows=0` starts with them off (kept in shared links). Hover shows the route, its years and the path; a tap opens the detail panel with the description, what moved, sources, "How sure" and related timeline entries (e.g. Silk Roads → Silk Road & Classical Trade, Silk Road Trade Peaks).
- **Validate:** `scripts/check-routes.js` (in `npm run validate`): ids, years, colours, sources, confidence, paths; every related ref resolves; land waypoints on land; every sea lane, sampled every 0.25° the way the globe draws it, stays off the simplified coastline except the first / last 70 km (harbours up estuaries) and legs marked `via: river` (Neva–Ladoga–Volkhov to Novgorod).
- **Honest caveats:** routes are typical tracks, not logged courses, and each route is on for its whole span (no rise and fall in volume yet). Dashes show the main direction only; most of these routes carried goods both ways. Route dash lengths are fixed on the globe, so they get long close up. Tap targets are ~9–11 px wide.

#### Day 55 — Migrations (step 5.2) — in review (PR #61)

- **Data (`data/migrations.json`, a static file per docs/DATA.md; ≈6 KB gzipped, loaded once the globe is up, never by the timeline landing):** seven migrations, each with years, who moved (`people`), a scale 1–4 that sets the line width, forced or not, a description, sources, a confidence level with a reason, related timeline entries and named paths. Paths can carry their own years, so long expansions unroll stage by stage as you move the slider:
  - Bantu expansion (3000 BCE – 500 CE; western stream to the lower Congo and Angola, eastern stream to the Great Lakes, then south to KwaZulu-Natal).
  - Austronesian voyages (2500 BCE – 1300 CE; out of Taiwan, the Moluccas, along New Guinea, Lapita into the open Pacific, then Samoa → Society Islands → Hawaiʻi, Rapa Nui and Aotearoa, plus Borneo → Madagascar).
  - Indo-European spread (3000–1200 BCE; Yamnaya along the Danube, Corded Ware north of the Carpathians, Sintashta/Andronovo east, Indo-Iranian south into South Asia).
  - Migration Period (370–600; Huns, Visigoths, Vandals, Ostrogoths, Anglo-Saxons by sea, Lombards).
  - Atlantic slave trade (1526–1867; four forced crossings, ~12.5 million embarked).
  - European mass emigration (1815–1914; Liverpool, Hamburg/Bremen, Genoa/Naples and Britain → Australia lanes).
  - Partition of India (1947–1951; Punjab both ways, Sindh, Bengal both ways).
- **Drawing:** the same Globe.gl paths layer as the trade routes, drawn just under them: a wide colour glow, a strong dark core and pale, colour-tinted dashes that move slowly the way people went. Width follows scale (1 unknown or under a million, 2 one to five million, 3 five to twenty million, 4 over twenty million). Hover shows the migration, its years, forced or not, and the stage under the pointer. A tap opens the story: description, who moved, the stage you tapped, sources, "How sure" and related timeline entries.
- **Key:** a "Migrations · wider = more people" item turns them off and on; `&migrations=0` starts with them off (kept in shared links).
- **Validate:** `scripts/check-migrations.js` (in `npm run validate`): fields, years (each path's years inside its migration's), scale, related refs, land waypoints on land, sea paths off land. The land/sea geometry now lives in `scripts/flow-geo.js`, shared with `check-routes.js`.
- **Honest caveats:** out of Africa is not drawn because it happened long before the globe's earliest year (3000 BCE); it needs a deep-time globe first. The prehistoric expansions (Bantu, Austronesian, Indo-European) were slow spreads over generations, not marches, so their arrows are schematic, and their scale is "unknown" (thinnest line). Greek and Anatolian Indo-European arrivals are debated and not drawn. Tap targets are the glow width (about 9–23 px).

### The ancient Greek world, 1600–146 BCE (Arthur, 11 Oct 2026: "Can you do Greeks and that period next") — Day 56, done-in-PR (PR #62)

Done ahead of step 6.1, which stays next for the daily routine.

- **Audit first:** before this the globe had one blob for "Classical Greece" (480–350 BCE), rough Achaemenid, Seleucid and Carthage shapes, and nothing for the Bronze Age Aegean, Macedon, Alexander or the other successor kingdoms; the timeline had no Minoans, Mycenaeans, Hittites, Etruscans, Roman Republic, Macedon, Ptolemies, Pergamon or Bactrian Greeks.
- **Shapes (`src/globe-med-pieces.js`, `src/globe-greek-world.js`, lazy globe chunk):** the land from Spain to the Punjab is cut into ~95 small pieces (Attica, Laconia, Ionia, Cilicia, Media, Latium …) that share borders point for point, so allies, satrapies and provinces fit edge to edge and `mergeRings` fuses them into clean outlines. 24 polities with dated keyframes: Minoan Crete, Mycenaean Greece (palace by palace), the Hittite empire, Lydia, Achaemenid Persia, Carthage, the Etruscans, the Roman Republic (to 50 BCE), Archaic/Classical Greece, Athens and the Delian League, Sparta and the Peloponnesian League, Thebes, Syracuse, Epirus, Argead Macedon, Alexander's empire, the Ptolemaic, Seleucid, Antigonid, Attalid, Greco-Bactrian and Indo-Greek kingdoms, the Achaean and Aetolian leagues. Plus the Hellenes as a people (Greek speakers, Mycenaeans → 1923 → today) and extra keyframes for Assyria/Babylon and early Parthia. Each has sources and a confidence level with a reason (Bronze Age = conjectural).
- **Era names:** `nameAt` (e.g. Archaic Greece → Independent Greek states; Athens → Athens and the Delian League → Athenian Empire → Second Athenian League) on the map label, the key and the detail panel; short map labels for long names. `edgeGrace` gives these fast-changing states a 6-year fade instead of 20 so successors don't double up.
- **Timeline:** 13 new entries (Minoan Crete, Mycenaean Greece, Archaic Greece, Etruscans, Macedon, Roman Republic, Hittites, Lydia, Alexander's empire, Ptolemaic Kingdom, Pergamon, Greco-Bactria, Indo-Greeks), 9 wars (Greek–Punic Sicily, Corinthian, Boeotian, Philip II, Diadochi, Pyrrhic, Syrian, Macedonian, Achaean), 2 world events (Late Bronze Age collapse, first Olympics).
- **Cities and pins:** 74 dated cities with era names (Taras → Tarentum → Taranto, Zancle → Messana → Messina, Tomis → Constanța …), 46 new event pins (Knossos, Thera, Kadesh, colonies founded, Plataea, Leuctra, Chaeronea, Alexandria founded, Ipsus, Raphia, Pydna, Mummius at Corinth …).
- **Validate:** `scripts/check-greek-world.js` (in `npm run validate`): every merge gives one outline, no ring crosses itself, era names switch at the right years, the right states are on (and gone) at sample years.
- **Size:** globe chunk +26 KB gz (104 → 130 KB), timeline landing +6 KB gz (timeline text), pins/cities +3 KB gz.
- **Honest caveats:** borders are hand-drawn at ~10–30 km from atlases; small city-state territories are drawn by region; Egypt under Persia (525–404) still shows the old Egypt shape underneath; Greek communities outside the drawn coasts are not shown.

### The early medieval world, 500–1000 (Phase 4c step 6.1) — Day 57, done-in-PR (PR #63)

Stacked on the Greek world PR (#62). Do not merge until Arthur approves.

- **Audit first:** before this the globe had a thin Merovingian→Carolingian blob, schematic Tang / Byzantine / Umayyad / Abbasid / Srivijaya shapes, and nothing for Visigoths, Anglo-Saxon kingdoms, Avars, Khazars, Göktürks, Uyghurs, Tibetan Empire, Nanzhao or Silla.
- **Shapes (`src/globe-early-medieval.js`, lazy globe chunk):** 11 polities with dated keyframes — Frankish / Carolingian realm (Merovingian partitions → Charlemagne → Verdun), Visigothic Kingdom (Toulouse → Toledo, hands off before Umayyad Spain 711), Anglo-Saxon kingdoms (Heptarchy regions → Wessex → Æthelstan’s England), Avar Khaganate, Khazar Khaganate, Göktürk Khaganate (First / Second), Uyghur Khaganate, Tibetan Empire (beside Tang, not over China proper), Nanzhao, Silla / Unified Silla, and a redrawn Srivijaya (island / peninsula footholds, no ocean blob). Extra keyframes for Umayyad Al-Andalus (715) and mid-Tang (700) so neighbours sit beside existing empires. Each has sources and a confidence level with a reason (steppe = conjectural; Francia / Iberia / Britain / Tibet / East Asia / maritime = approximate).
- **Era names:** `nameAt` (Merovingian Francia → Carolingian Empire → after Verdun; Visigothic Toulouse → Toledo; Heptarchy → Kingdom of the English; First / Second Türk; Silla → Unified Silla). Short `edgeGrace` where successors hand off quickly (Visigoths → Al-Andalus, Göktürks → Uyghurs).
- **Timeline:** Merovingian period on the existing Frankish entry; new entries for Visigothic Kingdom, Anglo-Saxon Kingdoms, Avar Khaganate, Göktürk Khaganate, Uyghur Khaganate, Khazar Khaganate, Tibetan Empire, Nanzhao, Silla.
- **Cities and pins:** Atil, Ordu-Baliq, Dali (Yunnan), Regensburg; pins for Charlemagne’s crowning, Reccared / Guadalete, Whitby / Edington / Æthelstan, Avar–Sasanian siege, Khazar Atil, Ötüken, Ordu-Baliq, Tibetans in Chang’an / Lhasa, Nanzhao, Unified Silla.
- **Validate:** `scripts/check-early-medieval.js` (in `npm run validate`): closed non-crossing rings, era names, who-is-on / who-is-gone at 600 / 750 / 800 / 900.
- **Honest caveats:** early medieval frontiers were fluid (especially steppe khaganates); rings are schematic pastoral / tribute zones, not surveyed borders. Tang neighbours are drawn beside Tang’s existing schematic shape (which still reaches the Tarim and north fringe). Visigoths end by 711; Umayyad Spain appears from the existing caliphate overlays plus a 715 Al-Andalus keyframe. Anglo-Saxon coverage stops at Æthelstan (927) on the globe even though the timeline entry runs to 1066. Inland Africa and deeper SE Asia wait for steps 6.2–6.3.

### Southeast Asia, 100–1815 (Phase 4c step 6.3) — Day 59, done-in-PR

Do not merge until Arthur approves.

- **Audit first:** before this the globe had three Southeast Asian shapes (a schematic Khmer, Majapahit and the Day 57 Srivijaya) and nothing for Funan, Chenla, Champa, Đại Việt, the Burmese and Thai kingdoms, Lan Na, Lan Xang, Mataram, Malacca, Johor, Aceh, Brunei or the Philippine sultanates.
- **Shapes (`src/globe-southeast-asia.js`, lazy globe chunk):** 24 polities, 153 dated outlines. Mainland: Funan, Chenla (Land/Water), Khmer (802 → Jayavarman VII peak → 1431), Champa (Lâm Ấp → Vijaya → Panduranga), Đại Việt (Lý → Trần → Lê → Trịnh/Nguyễn with Gia Định → Gia Long 1802), Pagan, Ava, Toungoo (Bayinnaung's 1570 empire with vassals → Restored Toungoo), Konbaung (Tenasserim 1767, Arakan 1785), Sukhothai, Ayutthaya → Thonburi → Rattanakosin Siam, Lan Na, Lan Xang → three Lao kingdoms. Islands: Srivijaya refined (Palembang → strait and isthmus ports → Chola raid 1025 → Jambi/Malayu → Dharmasraya), Medang (Borobudur era, move to East Java 929), Majapahit (only Java, Madura and Bali — the Nagarakretagama tributary list is not drawn), Mataram Sultanate (Sultan Agung → Giyanti 1755), Malacca, Johor–Riau, Aceh, Brunei, Tondo/Maynila, Sulu (with north-east Borneo from 1704), Maguindanao. Each has sources and a confidence level with a reason (Funan, Chenla and the Philippine polities = conjectural; the rest approximate). Hands off to the nations layer at 1815.
- **Era names:** Chenla → Land and Water Chenla (707); Champa → Panduranga (1471); Đại Việt Lý / Trần / Lê / Trịnh–Nguyễn → Vietnam (1802); Toungoo → Restored Toungoo (1599); Ayutthaya → Siam (Thonburi, 1768) → Siam (Rattanakosin, 1782); Lan Na Burmese vassal (1558) → Siamese vassal (1775); Lan Xang → three Lao kingdoms (1707); Srivijaya → Malayu (Jambi) → Dharmasraya; Mataram → Surakarta and Yogyakarta (1755).
- **Timeline:** 22 new Southeast Asia entries (Funan, Chenla, Champa, Đại Việt, Pagan, Ava, Toungoo, Konbaung, Sukhothai, Ayutthaya, Thonburi/Rattanakosin Siam, Lan Na, Lan Xang, Medang, Mataram, Malacca, Johor, Aceh, Brunei, Tondo, Sulu, Maguindanao).
- **Cities and pins:** Óc Eo, Isanapura, Vijaya, Simhapura, Ava, Pegu, Mrauk U, Luang Prabang, Thonburi, Aceh (Kutaraja → Banda Aceh), Jambi, Kotagede, Jolo, Cotabato, Tondo; 37 pins (Jayavarman II, the Cham sack of Angkor, Bạch Đằng 1288, Lê Lợi, Anawrahta at Thaton, Bayinnaung at Ayutthaya, Ayutthaya destroyed 1767, Bangkok founded, Fa Ngum, the Chola raid, Borobudur, Prambanan, Gajah Mada's oath, Batavia 1628, Giyanti, Zheng He and the Portuguese at Malacca, Pigafetta at Brunei, the Laguna Copperplate, Legazpi at Maynila, Kudarat …).
- **Validate:** `scripts/check-southeast-asia.js` (in `npm run validate`): clean rings, sources + confidence + ≥3 keyframes + no keyframe after 1815, timeline links, 14 era-name samples, 27 capitals inside their polity at real dates, who is on / gone at sample years.
- **Honest caveats:** these were mandala states — rings are cores plus tribute zones, and overlapping rings where one court paid tribute to two (Lan Na, Cambodia, the Lao kingdoms) are deliberate. Bayinnaung's 1570 ring includes vassals. Not yet drawn: Hanthawaddy (Pegu) and Mrauk U as their own kingdoms, post-Angkor Cambodia 1431–1815, Singhasari and Kediri, Demak and Banten, Makassar (Gowa), Ternate and Tidore, the Rajahnate of Cebu.

### Inland Africa, 100–1815 (Phase 4c step 6.2) — Day 58, done-in-PR

Do not merge until Arthur approves.

- **Audit first:** before this the globe had seven thin schematic African blobs (Ghana, Mali, Songhai, Axum, Ethiopia, Great Zimbabwe, Kongo) and nothing for Kanem–Bornu, the Hausa states, Benin, Oyo, Asante, Sokoto, Mutapa, Luba, Lunda, Zagwe, the Swahili coast or Buganda.
- **Shapes (`src/globe-inland-africa.js`, lazy globe chunk):** 19 polities, 101 dated outlines. Redrawn: Ghana/Wagadu (700–1200), Mali (Sundiata → Mansa Musa → Mande remnant 1600), Songhai (Sunni Ali → Askia → Tondibi), Kongo (1400–1800, Mbwila), Great Zimbabwe (1150–1440), Aksum (with Himyar in the 520s), Ethiopia (Solomonic 1270 → Adal invasion 1535 → Gondar → Era of the Princes). New: Kanem–Bornu (Kanem → Fezzan peak → move to Bornu → Idris Alooma), Hausa city-states, Sokoto Caliphate (1804–15), Benin, Oyo (with Dahomey tributary 1750), Asante (1701–1815), Luba, Lunda (with Kazembe), Mutapa (1450–1760), Zagwe, the Swahili city-states (coastal strips and islands only: Lamu–Mombasa, Zanzibar, Kilwa, Sofala) and Buganda. Each has sources and a confidence level with a reason (Wagadu, Luba, Lunda, Zagwe, Buganda = conjectural; Swahili towns = documented; the rest approximate). Everything hands off to the nations layer at 1815 (Sokoto, Bornu, Ashanti, Kongo, Buganda, Ethiopia are already there).
- **Era names:** Kanem → Bornu (1380); Ethiopian Empire (Solomonic) → (Gondar, 1636) → Era of the Princes (1769).
- **Timeline:** 12 new Africa entries — Kanem–Bornu (with Kanem / Bornu periods), Hausa City-States, Sokoto Caliphate, Kingdom of Benin, Oyo Empire, Asante Empire, Luba Kingdom, Lunda Empire, Kingdom of Mutapa, Zagwe Kingdom, Swahili City-States, Kingdom of Buganda.
- **Cities and pins:** Katsina, Zazzau → Zaria, Ngazargamu, Oyo-Ile, Mapungubwe, Malindi, Lamu, Sofala, Adulis; 20 pins (Mansa Musa leaves Niani, Ngazargamu, Idris Alooma, Muhammad Rumfa of Kano, Sokoto founded, Portuguese at Benin / Benin City sacked, Dahomey tribute to Oyo, the Golden Stool, Mbwila, the Mutapa vassal treaty, Mapungubwe, Lalibela's churches, Wayna Daga, Gondar, Kaleb in Himyar, Ibn Battuta at Kilwa, da Gama at Malindi, Oman takes Fort Jesus, Speke in Buganda).
- **Validate:** `scripts/check-inland-africa.js` (in `npm run validate`): closed non-crossing rings, sources + confidence + ≥3 keyframes + no keyframe after 1815, timeline links exist, era names, 19 capitals inside their polity at real dates (Koumbi Saleh 1000, Niani and Timbuktu 1324, Gao 1500, Kilwa 1300 …), who is on / gone at sample years.
- **Honest caveats:** most of these states ruled people and tribute, not lines; rings are zones of known towns, campaigns and tributaries. Hausa is one ring for a group of rival cities. Pre-1700 dates for Luba, Lunda and Buganda rest on oral king-lists. Neighbouring rings can overlap slightly where tribute zones did. Not yet drawn: Dahomey before 1815, Bunyoro, Rwanda/Burundi before 1815, Adal, Mapungubwe as a polity, Torwa/Rozvi, Ndongo/Matamba, Madagascar's Merina before 1815.

### 6. Better coverage between empires

- **Step 6.1 — The early medieval world (500–1000).** ✅ Day 57, done-in-PR (PR #63). Merovingian and Carolingian Francia, Anglo-Saxon kingdoms, the Visigoths, the Avars, the Khazars, the Göktürks and Uyghurs, Tang neighbours (Tibetan Empire, Nanzhao, Silla), Srivijaya — see the Day 57 write-up below.
- **Step 6.2 — Inland Africa.** ✅ Day 58, done-in-PR. Ghana/Wagadu, Mali, Songhai, Kanem–Bornu, the Hausa states, the Sokoto Caliphate, Benin, Oyo, Asante, Kongo, Luba and Lunda, Great Zimbabwe and Mutapa, Aksum, Zagwe and Ethiopia over time, the Swahili city-states, Buganda — see the Day 58 write-up below.
- **Step 6.3 — Southeast Asia.** ✅ Day 59, done-in-PR. Funan, Chenla, Khmer, Champa, Đại Việt, Pagan, Ava, Toungoo, Konbaung, Sukhothai, Ayutthaya → Siam, Lan Na, Lan Xang, Srivijaya (refined), Medang, Majapahit, Mataram, Malacca, Johor, Aceh, Brunei, Tondo, Sulu, Maguindanao — see the Day 59 write-up below.
- **Step 6.4 — Native American nations after 1500.** ✅ Day 60, done-in-PR. Haudenosaunee, Cherokee, Muscogee, Powhatan, Choctaw, Chickasaw, Seminole, Lakota, Comanche, Diné (Navajo), Ndee (Apache), Mapuche — dated territories, 1830s removals and reservations; `type: indigenous` so they persist past the 1815 nations handoff — see the Day 60 write-up below.

### 7. Space background

Arthur: replace the plain background with a starfield and space scene.

- **Step 7.1 — Stars and the Milky Way.** ✅ Day 61, done-in-PR. A celestial sphere behind the globe: Yale BSC stars (mag ≤ 6.5, public-domain JSON → `public/sky/bsc-stars.bin`) sized/tinted by magnitude and spectral class, plus a Milky Way equirectangular from NASA SVS Deep Star Maps 2020 (`public/sky/milkyway-celestial.webp`). Earth's axis = celestial pole; one Points mesh + one texture; see Day 61 write-up and `docs/ATTRIBUTION-sky.md`.
- **Step 7.2 — Constellations.** ✅ Day 62, done-in-PR. Constellation lines and names in roughly correct positions from d3-celestial BSD-3 GeoJSON → `public/sky/constellations.bin` (same celestial frame as Day 61 stars); key toggle (on by default until Day 67, now off by default; `&constellations=1` turns it on); lightweight axial precession by year (ecliptic-pole quaternion; Thuban ≈ 3000 BCE, Polaris today). See Day 62 write-up and `docs/ATTRIBUTION-sky.md`.
- **Phone budget:** one point cloud and one texture; no per-frame CPU work. ✅ met in step 7.1; step 7.2 adds one static `LineSegments` + sprites (rebuilt only on toggle / year for precession quaternion).

#### Day 61 — Stars and the Milky Way (step 7.1) — done-in-PR
- `src/globe-sky.js` (lazy with the globe): inward-facing Milky Way sphere + Yale BSC `THREE.Points`, fixed in world space with the earth so camera orbit reveals different sky; CSS body starfield muted while `body.globe-active`.
- Assets under `public/sky/` (~50 KB WebP + ~168 KB star binary); rebuild via `scripts/build-sky.py`. HYG (CC BY-SA) not used. Step 7.2 done on Day 62.
- PR #72 (coast spill) stays separate / awaiting review — this branch is from `main` only.


#### Day 62 — Constellations (step 7.2) — done-in-PR
- `src/globe-sky.js`: d3-celestial stick figures as one `THREE.LineSegments` mesh + short IAU abbreviation sprites; same world-fixed celestial frame as Day 61; light theme still hides the whole sky group.
- Key **"Constellations"** toggle (off by default since Day 67; `&constellations=1` turns it on); axial precession is one quaternion on the sky group when the year changes (no per-frame CPU).
- Asset `public/sky/constellations.bin` (~20 KB, 88 IAU constellations); rebuild `python3 scripts/build-sky.py --constellations`. Attribution in `docs/ATTRIBUTION-sky.md` (BSD-3 © Olaf Frohn / d3-celestial).
- **Next:** Item 8 lidar finds (8.1 hidden-cities pins).

### Item 8 — Lidar finds (Arthur, 15 Oct 2026) — after step 7.2
Inspired by [lidar lost-cities write-up](https://bakerbench.substack.com/p/i-went-looking-for-lost-cities-with). Static data only, no new tech.
- **Step 8.1 — "Hidden cities" pins.** A new event-pin type for major lidar discoveries (e.g. Valeriana and the Maya lowlands, greater Angkor, Amazonian settlements such as Llanos de Mojos / Upano valley), each with date of discovery, the period of the site, sources, and a short "what this changed" note. Toggle in the key.
- **Step 8.2 — Honest shape updates.** Where those finds change what we draw (e.g. denser Maya lowland presence, Angkor's urban sprawl, pre-Columbian Amazon), update polity/presence shapes and certainty notes, citing the survey.

#### Day 63 — Hidden cities: lidar finds (step 8.1) — done-in-PR
- **Data:** `data/lidar-finds.json` (lazy, ~5 KB gz), 10 finds: Valeriana (2024), the PACUNAM Maya lowlands survey (2018), the Mirador–Calakmul causeways (2022), Aguada Fénix (2020), Angamuco (2018), Greater Angkor (2013), Mahendraparvata (2013), the Upano valley (2024), the Casarabe towns of the Llanos de Mojos (2022) and Tugunbulak / Tashbulak (2024). Each has the site's years and period, the discovery year and survey, a description, a "what this changed" note, how precisely the pin is placed, a certainty level with a reason, timeline links (Maya, Olmec, Khmer) and peer-reviewed or press sources.
- **Globe:** teal 🔍 pins in the same label pass as event pins. A find shows while the site was lived in and again from the year lidar revealed it ("found 2024"), so today's globe shows where lidar has rewritten the map. Tap for its story. Key **"Lidar finds"** toggle (on by default; `&lidar=0`).
- **Validate:** `scripts/check-lidar.js` (in `npm run validate`): fields, years, discovery after the site ended, pins on land, label length, sources, related entries resolve.
- **Next:** step 8.2 (denser Maya / Angkor / Amazon presence shapes citing these surveys), then Phase 5 country packs.

#### Day 64 — Honest shape updates from lidar (step 8.2) — done-in-PR
- **Data (`src/globe-lidar-shapes.js`, lazy globe chunk):** six lidar-mapped landscapes are drawn as teal presence shapes. Each matches its published area to within 1%, but the outline is hand-traced:
  - **Central Maya lowlands**, 650–900. 95,000 km², the area Canuto et al. 2018 extrapolate the PACUNAM survey to. Valeriana sits inside it (Auld-Thomas et al. 2024).
  - **Mirador–Calakmul Karst Basin**, 1000 BCE–150 CE. 4,533 km² (Ensley et al. 2021), with the causeway network in Hansen et al. 2022.
  - **Greater Angkor**, 1100–1431. The ~1,000 km² low-density urban complex in Evans et al. 2013.
  - **Mahendraparvata** on Phnom Kulen, 802–900. 40–50 km² (Chevance et al. 2019).
  - **Upano valley**, 500 BCE–450 CE. The 300 km² studied by Rostain et al. 2024.
  - **Casarabe towns of the Llanos de Mojos**, 500–1400. The 4,500 km² culture area in Prümers et al. 2022.
- **Certainty notes:** the existing shapes now say in "How sure" what the surveys showed, and list them as sources.
  - **Maya:** a new 1000 BCE keyframe (Aguada Fénix, Inomata et al. 2020). The Preclassic note cites Mirador (Hansen et al. 2022). The Classic note cites PACUNAM and Valeriana. The Classic Maya polity no longer spreads across West and Central Mexico, which other cultures held (Angamuco is one of them).
  - **Khmer Empire:** 802 (Mahendraparvata) and 1200 (Greater Angkor). Lidar changed our picture of the capital, not the frontier.
  - **Mesoamerican presence:** 500 BCE and 500 CE.
  - **Amazonian presence:** 500 and 1200, citing Rostain, Prümers and Peripato et al. 2023.
- **Schema:** keyframes can carry `confidence` (globe-confidence.js already read it). Lidar shapes carry `lidar: { finds, km2, areaNote, cite }`. `data/lidar-finds.json`: Valeriana's structure count corrected to 6,764.
- **Validate:** `scripts/check-lidar-shapes.js` (in `npm run validate`) checks that:
  - linked finds exist and the sources are the survey papers;
  - rings are closed, ≤ 24 vertices, don't cross themselves, and sit on land;
  - drawn areas are within 10% of the published figure, and find pins are inside their shapes;
  - keyframe years fall within the finds' site years, and shapes are on or off at sample years;
  - the notes reached their shapes, and the Maya polity stays east of 94° W;
  - the set stays within a small budget (6 shapes, 44 vertices).
- **Next:** Phase 5 country packs covering both views (Timeline + Globe), starting with the pack 1 globe backfill (Peru, Ghana, Kenya, Morocco, Iraq, Philippines).

### World population readout on the globe (Arthur, 20 Oct 2026: "show an approximate shift in population size as you move the slider") — Day 67, done-in-PR

- **What:** a "World population ≈ 230 million" chip beside the globe year (full screen and windowed; "≈ 230M" on phones). It updates as the slider moves and climbs to ≈ 8.23 billion in 2025. Tap it for an "Estimate · sources" note.
- **Data (`data/population.json`, its own ≈1.4 KB gz chunk, loaded with the globe UI):** 57 points from 10,000 BCE to 2026, from Our World in Data's long-run series, rounded to 4 significant figures:
  - HYDE 3.3 (2023) for 10,000 BCE–1799;
  - Gapminder v7 for 1800–1949;
  - UN World Population Prospects 2024 for 1950 on (2024–2026 are the UN medium variant).
- **Display:** log-linear interpolation between points (a steady growth rate within each gap). The figure is rounded to 2 significant figures before 1800 and 3 after, because estimates before 1800 are only good to tens of percent. For example, published 1 CE estimates run from about 170 million (McEvedy & Jones 1978) to 300–330 million (UN, Population Reference Bureau, Durand 1974), as compiled by the US Census Bureau and Wikipedia's comparison table.
- **Validate:** `scripts/check-population.js` (in `npm run validate`) checks that:
  - years increase strictly, values are positive, and every point names its source;
  - no step falls by more than 15% (HYDE's real dips at 300 and 1400 CE pass);
  - the series covers the slider (3000 BCE–2025) and ends near 8.2 billion.
- **Constellations off by default (Arthur's review of #81):** they made the space background hard to see. The key toggle still turns them on, and `&constellations=1` turns them on in a link (`&constellations=0` still means off). No saved preference forces them on; the state lives only in the URL.
- **Later (only if wanted):** the same figure on the Timeline view; per-region populations (HYDE has continents) in a shape's detail panel.

## Custom domain & sharing (Arthur, 9 Oct 2026)

- **Status: step 1 done on Day 46 (merged, PR #52; live at https://theeverythingtimeline.com/ since 9 Oct).**

#### Day 46 — theeverythingtimeline.com (step 1) — done (merged, PR #52)
- Site at the root (`base: '/'`, `public/CNAME`); PR previews at `/pr-preview/pr-N/` once the domain is live (base rewritten in `vite.config.js`, no workflow change); canonical + description + Open Graph / Twitter card with a 1200×630 globe image (`public/og-image.png`).

Next steps (not started):
2. **Per-year / per-view static preview pages** so a shared deep link (e.g. `/?view=globe&year=1453&at=41,29,0.5`) gets its own card: pre-render a few hundred `/share/globe-1453/index.html`-style pages at build time (title, description, og:image per era, then redirect into the app), or generate og:images per era with a headless step in CI. Today every link shares the same static card.
3. Update `canonical` / `og:url` per deep link client-side (helps bookmarks / some crawlers; social scrapers don't run JS, hence step 2).
4. Small extras: favicon + apple-touch icon, `robots.txt` + `sitemap.xml`, `404.html` that forwards old `/the-everything-timeline/…` paths.

## Feedback & paid features discovery (Arthur, 9 Oct 2026)

> "Can you add a feedback button so that people can give feedback … so we can eventually figure out how to have paid features for this." Also: the site will move to a proper domain soon.

- **Status: step 1 done on Day 45 (merged, PR #51).**

#### Day 45 — Feedback button (step 1) — done (merged, PR #51)
- Unobtrusive **Feedback** button in every view (header top-right on desktop, icon on phones; bottom-left in the full-screen globe). In-app panel: 1–5 emoji rating, "What would you love to see?", optional "Would you pay for…?" (ad-free + early access, saved custom timelines & sharing, classroom / teacher mode, high-res exports & posters, deeper data layers & map packs, offline / installable app, something else), optional email.
- Context attached and shown to the person: deep link (view, year, `at`, entity / item), screen size, app version + commit. No cookies or tracking; local "feedback sent" note only.
- Target configurable in `src/feedback-config.js`: `FORM_ENDPOINT` (POST, JSON or form-encoded); empty → prefilled public GitHub issue (label `feedback`, no email) + Copy text.
- Domain-agnostic; README documents what a custom domain needs (CNAME + Vite base + preview base).
- Fix: in the normal (card) globe the credit moves to top-left — after #49 + #50 the key wraps to two rows and the bottom-right credit overlapped it (visible on live main).

#### Day 50 — Real feedback endpoint (step 2) — done (Formspark, Arthur, 10 Oct)
- Send now POSTs JSON straight to Formspark (`https://submit-form.com/8iSgNi2yA`, set in `src/feedback-config.js`); notifications go privately to Arthur's inbox. No GitHub account needed, nothing public; the GitHub-issue path is gone.
- Email-friendly fields: `rating`, `wish`, `would_pay` (comma list), `email`, `page_url`, `view`, `year`, `map_position`, `selected`, `screen`, `app_version`, plus `_email.subject` ("Everything Timeline feedback (4/5)") and `_email.from` ("Everything Timeline").
- Spam / double-tap guards: hidden `_honeypot` field (Formspark drops filled ones; the client also skips sending), one send per 30 s per browser, 15 s request timeout. "Copy text" only appears if sending fails, with a friendly retry message.
- Bigger, easier-to-find button (Arthur): one gold "💬 Feedback" pill fixed bottom-right in every view (replaces the small header button and the full-screen twin), 46 px tall (44 px on phones); lifts above the minimap / zoom bar / scrubber / phone full-screen credit so it never covers them; globe labels avoid it.
- Privacy note rewritten: goes privately to the team, by email via Formspark; lists exactly what is attached.
- Formspark's submission quota is shared with another product: test against `https://submit-form.com/echo` (echoes, stores nothing) or a mock, not the real form.

#### Day 52 — Tip jar ("☕ Support") — done (merged, PR #58)
- Arthur: a tip jar near the Feedback pill so people can give money before any monetisation plan exists.
- "☕ Support" pill beside Feedback (secondary: dark + gold border) in every view, desktop + phone; both pills share one dock that lifts over the scrubber / minimap / credit.
- Panel: warm line, primary "Tip on Ko-fi" (new tab, noopener), then Crypto: BTC, ETH (Ethereum + EVM chains) and SOL, each with Copy ("Copied ✓") and a build-time inline-SVG QR code. Accessible: focus trapped, Esc closes (full screen stays), ≥44 px targets.
- Values in `src/support-config.js` only; `scripts/check-support.js` asserts the exact strings plus BTC bech32 / ETH EIP-55 / SOL 32-byte checks and that the QR codes match. Panel lazy-loaded (~5 KB gz); landing +0.4 KB gz.

Next steps (not started):
3. After ~2–4 weeks, tally the "Would you pay for…?" answers and wishes into a short ranking; prototype the top idea behind a flag (e.g. saved custom timelines, or poster export) before any payment plumbing.
4. Only then: pricing test (e.g. a "notify me / pre-order" button on the top idea) and a privacy note page.

## Phase 5 — Content expansion: more and better data (MAIN TRACK)

**Top priority, long-running (Arthur, 15 Oct 2026).** The project's structure is now set: the Timeline and the Globe exist and are linked. From here, most growth comes from adding data and refining it, again and again. Accounts and similar features wait until there are users. After Phase 4c step 7.2 (done Day 62) and item 8, this is the daily routine's default work.

**Explicit goal: every place, both views (Arthur, 15 Oct 2026).** Every ISO 3166-1 entry should be covered on **both** the Timeline and the Globe. That is about 195 sovereign states plus dependent territories, 249 entries in all. Progress is tracked row by row in [docs/COVERAGE.md](docs/COVERAGE.md), with Timeline and Globe status (none/partial/done) and the pack or region responsible. Small territories batch with their region pack. Every pack PR updates its rows.

**Places with nothing drawn yet: 53 entries (Arthur, 15 Oct 2026).** These are the Globe `none` rows in [docs/COVERAGE.md](docs/COVERAGE.md). Each one is scheduled with its region pack:

- **Tiny islands and microstates** (Caribbean, Pacific, Indian Ocean, Gibraltar, the Holy See and similar): use higher-resolution outlines from a permissively licensed source, e.g. Natural Earth 10m, lazy-loaded only at close zoom so the base globe stays light. Where a shape isn't practical, use a tappable dot or marker with a label as the fallback. Either way, the place gets its own timeline links.
- **Antarctica:** research stations as dated pins, plus dated territorial claims (UK 1908, NZ 1923, France 1924, Australia 1933, Norway 1939, Chile 1940, Argentina 1943), drawn faintly, with the Antarctic Treaty (1959, in force 1961) freezing them.
- **Remote territories** (Bouvet, Heard & McDonald, South Georgia, French Southern Lands, Svalbard and similar): handled in the same way as the islands, batched in the "Polar & remote" pass.

Rules for every Phase 5 PR: data stays static, split into small lazy-loaded files (docs/DATA.md), every item sourced, validation passes on build, and no over-engineering.

### 12. Country packs: Timeline and Globe together

Each pack takes one country (or a small group of neighbours) and refines **both views at once**. While we research a country's timeline, we also refine its whole history on the globe:

- **Timeline:** major political, cultural, scientific, economic and conflict events, with sources for contentious or modern claims.
- **Globe shapes over time:** kingdoms, dynasties and regions, with borders before 1815 drawn as keyframes, and certainty levels on every shape.
- **Dated cities:** founding, peak and decline, and renames.
- **Pinned events:** battles, treaties, foundings and discoveries placed on the map.
- **Links:** Timeline ↔ Globe links both ways (country items ↔ polities/cities/events).

**Country pack 1 — Day 33 ✅ (timeline-only).** Added Peru, Ghana, Kenya, Morocco, Iraq, and the Philippines (32 → 38 countries; 42 new items, every item sourced, 73 source links checked). Picks fill thin regions: Andean South America, West and East Africa, the Maghreb, Mesopotamia, and island Southeast Asia. Globe links kept in sync: Inca → Peru, Abbasid → Iraq, Mesopotamia → Iraq (Sumer/Akkad, Babylon/Assyria), Parthian → Iraq. Related-on-timeline links now resolve country items even before that country has been opened. It added **no new globe territory**.

Proposed order:

1. **Pack 1 globe backfill:** Peru, Ghana, Kenya, Morocco, Iraq, Philippines. Add shapes over time, cities and pinned events for the six existing timeline packs. **Peru ✅ (Day 65, merged #79); Ghana ✅ (Day 66, merged #80); Morocco ✅ (Day 68, merged #82); Kenya ✅ (Day 69, merged #83); Iraq ✅ (Day 70, merged #84); Philippines ✅ (Day 71, merged #85). Pack 1 globe backfill complete; next item 2, Central Asia.**
2. **Central Asia:** Kazakhstan, Uzbekistan, Turkmenistan, Kyrgyzstan, Tajikistan, Afghanistan (Sogdia, Bactria, Khwarazm, Timurids, khanates). **Uzbekistan ✅ (Day 72, merged #86); Kazakhstan ✅ (Day 73, merged #87); Turkmenistan ✅ (Day 74, merged #88); Kyrgyzstan ✅ (Day 75, merged #89); Tajikistan ✅ (Day 76, merged #90); Afghanistan ✅ (Day 77, merged #91). Pack 2 complete.**
3. **Caribbean and Central America:** Cuba, Haiti/Dominican Republic, Jamaica, Guatemala, Mexico refinement (Maya city-states, Taíno, colonial splits). **Cuba ✅ (Day 78, merged #92). Haiti/Dominican Republic ✅ (Day 79, merged #93). Jamaica ✅ (Day 80, merged #94). Guatemala ✅ (Day 81, done-in-PR #95: new timeline + globe). Mexico refinement ✅ (Day 82, done-in-PR #97: timeline 7 → 33 items + globe). Pack 3 complete once #95 and #97 merge; next item 4, Central Africa (DR Congo first).**
4. **Central Africa:** DR Congo, Angola, Cameroon, Chad (Kongo, Luba, Lunda, Kanem-Bornu). **DR Congo ✅ (Day 83, merged #98: new timeline + globe). Angola ✅ (Day 84, merged #99: new timeline + globe). Cameroon ✅ (Day 85, merged #100: new timeline + globe). Chad ✅ (Day 86, merged #101: new timeline + globe). Pack 4 complete; next item 5, Southeast Europe (Serbia first).**
5. **Southeast Europe:** Serbia, Bulgaria, Romania, Croatia, Albania, Greece refinement (Byzantine/Ottoman/medieval kingdoms). **Serbia ✅ (Day 87, merged #102: new timeline + globe). Bulgaria ✅ (Day 88, merged #104: new timeline + globe). Romania ✅ (Day 89, merged #105: new timeline + globe). Croatia ✅ (Day 90, merged #106: new timeline + globe). Albania ✅ (Day 91, merged #107: new timeline + globe). Greece refinement ✅ (Day 92, merged #108: timeline deepened + globe). Pack 5 complete. Next South Asia pack 6 (Pakistan first).**
6. **South Asia:** Pakistan, Bangladesh, Sri Lanka, Nepal, India refinement (Mauryan → Mughal regional kingdoms). **Pakistan ✅ (Day 93, merged #110: timeline deepened + globe). Bangladesh ✅ (Day 94, merged #111: new timeline + globe). Sri Lanka ✅ (Day 95, merged #112: new timeline + globe). Nepal ✅ (Day 96, merged #113: new timeline + globe). India refinement ✅ (Day 97, merged #114: timeline 9 → 29 items + globe). Pack 6 complete; next item 7, globe refinement of the existing 38 countries.**
7. **Globe refinement of the existing 38 countries**, one or a few per day, biggest gaps first. These packs are mostly globe work, as their timelines already exist. **China ✅ (Day 98, merged #115: timeline 12 → 26 items + globe). South Korea ✅ (Day 99, merged #116: timeline 7 → 24 items + globe). Japan ✅ (Day 100, merged #117: timeline 8 → 33 items + globe). Viet Nam ✅ (Day 101, merged #118: timeline 7 → 31 items + globe). Thailand ✅ (Day 102, merged #119: timeline 8 → 30 items + globe). Indonesia ✅ (Day 103, merged #121: timeline 9 → 39 items + globe). Iran ✅ (Day 104, done-in-PR: timeline 8 → 43 items + globe). Türkiye ✅ (Day 105, done-in-PR: timeline 6 → 24 items + globe). Egypt ✅ (Day 106, done-in-PR: timeline 7 → 27 items + globe). Canada ✅ (Day 107, done-in-PR: timeline 7 → 25 items + globe). United States of America ✅ (Day 108, done-in-PR: timeline 10 → 26 items + globe). Australia ✅ (Day 109, done-in-PR: timeline 6 → 16 items + globe). Ethiopia ✅ (Day 110, done-in-PR: timeline 8 → 20 items + globe). Nigeria ✅ (Day 111, done-in-PR: timeline 9 → 24 items + globe). Poland ✅ (Day 112, done-in-PR: timeline 7 → 31 items + globe). Russian Federation ✅ (Day 113, done-in-PR: timeline 7 → 33 items + globe). Sweden ✅ (Day 114, done-in-PR: timeline 7 → 30 items + globe). Next United Kingdom (one of the 11 still Globe `partial`).**

#### Day 65 — Pack 1 globe backfill: Peru — done (merged, PR #79)

Peru had a sourced timeline (Day 33), but on the globe it had only a schematic Inca Empire and broad Andean peoples / presence bands. The Spanish "Andes" shape also spilled into the Pacific, and it appeared from 1492, 40 years before Pizarro. Now Peru's whole history is drawn, from Caral to the Viceroyalty.

- **Shapes (`src/globe-pack-peru.js`, lazy globe chunk): 17 polities, 64 keyframes.** Each has a certainty level with a reason, sources, and links to Peru's timeline items:
  - **Andean origins:** Norte Chico (Caral–Supe, 2900–1850 BCE), Chavín (temple, then a wide *sphere of influence*, conjectural), Paracas.
  - **Regional states:** Nazca; Moche as two spheres, north and south (to Huarmey), with the south shrinking after the 6th-century floods; Wari's highland network from Viracochapampa to Pikillacta plus Cerro Baúl (conjectural: centres and roads, not a solid territory); Sicán at Batán Grande and Túcume; Chimor in five stages, from the Moche valley (950) to Tumbes–Chillón (1462; its southern limit is disputed).
  - **Kingdoms before the Inca:** Chachapoyas (Kuélap), Chincha, Ychsma (Pachacamac), the Chanka, the Kingdom of Cusco, and the Colla and Lupaca around Titicaca.
  - **Inca Empire (redrawn, same id):** 1438 Cusco → 1463 highlands and Titicaca → 1471 Chimor and Quito → 1493 to the Maule → 1527 to Pasto → 1532. Its three regions (Peru, northern and southern Andes) share borders. Dates follow Rowe 1945, and the "How sure" note says radiocarbon now puts the expansion earlier (Marsh et al. 2017). The edge fade is now 4 years, so the empire is full size until Pizarro instead of shrinking from 1513.
  - **Neo-Inca State** in Vilcabamba, 1537–1572.
- **Coasts:** a traced Pacific coast (`src/globe-andes-coast.js`, read off the globe's own land, including the Paracas peninsula) gives every coastal shape its west side, so nothing washes over the sea.
- **Existing shapes redrawn (`applyPeruShapeFixes`):**
  - Spanish Empire: a 1530 keyframe with no Andes, a 1535 keyframe for Pizarro's conquest, then the Viceroyalty to the coast (1550: Quito–Concepción; 1700/1800: Peru, Upper Peru, Quito). Chile and the Río de la Plata are redrawn on land, and 1800 now has them too.
  - Colonial Americas: the Andean coast region from 1545, not 1520.
  - Andean peoples and Andean presence: every keyframe hugs the coast. Since 1900 the peoples shape covers only the Quechua / Aymara highlands.
- **Morph:** rings longer than 24 vertices now morph with about 2 samples per vertex (up to 160), lined up first, so coast detail doesn't melt mid-scrub. Short rings morph exactly as before.
- **Cities: +19** — Cahuachi, Huacas de Moche, Pachacamac, Huari, Kuélap, Pikillacta, Batán Grande, La Centinela, Túcume, Hatunqolla, Chucuito, Cajamarca, Huánuco Pampa, Piura, Trujillo, Huamanga → Ayacucho (1825), Arequipa, Puno, Iquitos.
- **Pins: +17.** They use the new `country:peru:<item>` refs, so a tap opens Peru's own timeline item. They run from the Áspero mounds, the Paracas necropolis, the Lord of Sipán and the Nazca Lines, through the Inca conquest of Chimor, the siege of Cusco, the fall of Vilcabamba, Huancavelica's mercury mine, the 1746 earthquake and Túpac Amaru II, to independence, Junín, Arica, the occupation of Lima, the Treaty of Ancón, Bingham at Machu Picchu and Chuschi (1980).
- **Timeline (`data/countries/peru.json`): +3 sourced items** — Paracas, Sicán (Lambayeque), and "Kingdoms before the Inca" (10 items now).
- **Links both ways:** a timeline item's detail now lists **"On the globe"**. These are the shapes and pins that belong to it, for every view, not only Peru. A tap opens the globe at that year, flies there and selects the shape. The table is generated at build time (`src/generated/globe-links.json`, ~19 KB gz, loaded the first time a detail opens). Globe → timeline links ("Related on timeline") were already there.
- **Validate:** `scripts/check-country-packs.js` (in `npm run validate`) checks:
  - rings are closed and don't cross themselves;
  - every vertex is on land and ≥97% of each interior is land, for the new shapes and every redrawn region;
  - sources, confidence, ≥3 keyframes, nothing after 1815, and timeline links;
  - 35 capitals and type sites are inside their shapes;
  - who is on and off at 12 sample years;
  - no Spanish Andes before 1532.
- **Honest caveats:**
  - Before about 1450 these are archaeological cultures (pottery, sites, art styles), not states with borders. Chavín and Wari are conjectural.
  - Inca dates are the chroniclers' and are debated.
  - Tiwanaku and the Bolivian / Chilean Andes are left for their own packs (§13 "The Andes before the Inca").
  - Ghana and Morocco were not started, so Peru got the full pass.
- **Next:** pack 1 globe backfill continues with **Ghana** (Ghana Empire is already drawn; add Bono, Akan states, Asante keyframes, Elmina / Cape Coast forts, Gold Coast colony), then Morocco, Kenya, Iraq, the Philippines.

#### Day 66 — Pack 1 globe backfill: Ghana — done (merged, PR #80)

Ghana had a sourced timeline but on the globe only a four-keyframe Asante Empire (Day 58) whose southern side ran into the Gulf of Guinea, plus broad presence bands. Nothing showed the Akan states before Asante, the coast states, or the savanna kingdoms of the north. Now Ghana's history is drawn from Bono to 1815, where the nations layer (Ashanti, then the British Gold Coast) takes over.

- **Shapes (`src/globe-pack-ghana.js`, lazy globe chunk): 10 polities, 54 keyframes,** each with a certainty level and reason, sources and links to Ghana's timeline items:
  - **Forest Akan states:** Bono (Bono Manso and Begho, 1350–1723, conjectural), Denkyira (Abankeseso, 1620–1701), Akwamu (1600–1730: Accra in 1681, Winneba to Little Popo by 1710, then the move across the Volta to Akwamufie), Akyem (Kyebi; crushes Akwamu in 1730, conquered by Asante in 1742).
  - **Coast:** Great Accra, the Ga kingdom (Ayawaso, 1500–1677/81), and the Fante states (Mankessim and Anomabo, 1620–1815).
  - **North:** Dagbon (from the 1400s; Yendi after Gonja takes Daboya in 1713), Mamprugu (Gambaga, then Nalerigu), Gonja (Ngbanya horsemen about 1600, Jakpa's kingdom about 1675, Salaga), drawn as three touching regions so it grows without its outline sliding over Dagbon.
  - **Asante Empire (redrawn, same id):** 1701 Kumasi union → 1722 Denkyira's old lands → 1723 Bono → 1742/1750 Akyem and the Accra coast → 1807 armies on the Fante coast. Tributaries (Dagbon 1744, Gonja 1751) are drawn as their own kingdoms with "(Asante tributary)" names, not swallowed into Asante.
- **Coast:** a traced Gulf of Guinea shore (`GOLD_COAST`, read off the globe's own land every 0.1° and nudged 0.05° inland), so coastal shapes stop at the beach. The old Asante's southern vertices were in the sea.
- **Existing shapes fixed (`applyGhanaShapeFixes`):** the West African presence bands (`west-africa-sahel-presence` 1400/1700, `global-modern-presence` 1700–2025) ran straight across the Gulf of Guinea and shaded the sea off Ghana; their southern edge now follows Ghana's shore from 3°W to 1.8°E (checked at their keyframes).
- **No overlaps:** the pack's own shapes never overlap each other in any year 1300–1815 (checked every 5 years on a 0.1° grid; keyframes for conquests are paired, e.g. Akwamu 1729/1730 with Akyem 1730/1731, so morphs don't slide over a neighbour).
- **Cities: +18** — Begho, Bono Manso, Takyiman → Techiman, Abankeseso, Kyebi, Akwamufie, Mankessim, Cabo Corso → Cape Coast, Anomabo, Axim, Keta, Yendi, Nalerigu, Salaga, Bole, Tamale (1907), Sekondi-Takoradi (1928), Tema (1952).
- **Pins: +24**, using `country:ghana:<item>` refs: Begho's market, Denkyira's rise, the Portuguese at Shama (1471), São Jorge da Mina (1482), Cape Coast Castle, Christiansborg, Gross Friedrichsburg, Elmina handed to Britain (1872); Akwamu takes Great Accra, Akyem defeats Akwamu; the Golden Stool, Feyiase, Anomabo (1807), Kumasi burned (1874), Yaa Asantewaa's war (1900); the Fante Confederation (1868); Gonja takes Daboya, Dagbon's tribute to Asante; Tetteh Quarshie's cocoa (1879), Takoradi harbour, the 1948 Cross-Roads shooting, independence (1957), Akosombo (1965), the 1966 coup.
- **Timeline (`data/countries/ghana.json`): +3 sourced items** — "Great Accra, Akwamu & Akyem", "Fante States", "Dagbon, Mamprugu & Gonja" (new "Northern Kingdoms" category; 10 items now).
- **Validate:** Ghana is a second row in `scripts/check-country-packs.js` (land, rings, sources, 26 capitals and type sites inside their shapes, who is on / gone at sample years, and the new no-overlap test). `check-inland-africa.js` now accepts a country pack's redraw of one of its polities (Asante).
- **Honest caveats:**
  - None of these states had written borders. Outlines are the districts traditions and European traders' reports say they ruled or taxed, drawn roughly; Bono is conjectural.
  - Northern dates (Dagbon and Mamprugu's founding, Gonja's) come from drum histories and the Kitab Ghanja and are argued over.
  - Smaller states (Wassa, Twifo, Assin, Nzema, Ahanta, Krobo, the Ewe states) and the European forts as territory are not drawn; the forts are cities and pins.
  - Next door, the schematic French (1700–1830) and Portuguese (1500–1700) "west-africa-coast" shapes still cover inland Côte d'Ivoire and Guinea, and the presence bands still cross the sea off Côte d'Ivoire and Benin. Those belong to the West Africa fill-the-globe pass.
- **Next:** pack 1 globe backfill continues with **Morocco** (Mauretania, Idrisids, Almoravids, Almohads, Marinids, Saadians, Alaouites), then Kenya, Iraq, the Philippines.

#### Day 68 — Pack 1 globe backfill: Morocco — done-in-PR

Morocco had a sourced timeline but on the globe only a schematic Roman outline that covered Fez, the Rif and the Atlas, an Umayyad sliver, and a French "Maghreb" shape that grew over Fez from the 1770s. Nothing showed the Mauri kings, the Idrisids, the Berber empires or the sharifian sultans. Now Morocco's history is drawn from the 200s BCE to 1815, where the nations layer (the Sultanate, then the French and Spanish protectorates in 1912) takes over.

- **Shapes (`src/globe-pack-morocco.js`, lazy globe chunk): 20 polities, 317 keyframes** (every change is a one-year step), each with a certainty level and reason, sources and links to Morocco's timeline items:
  - **Antiquity:** the Kingdom of Mauretania (Baga 206 BCE; Bocchus I gains western Numidia 105 BCE; Juba II and Cleopatra Selene at Caesarea and Volubilis from 25 BCE; Ptolemy killed 40 CE, conjectural) and Roman Mauretania (Tingitana and Caesariensis from 44; Diocletian's pull-back to the Tangier peninsula c. 285; the Vandals 429).
  - **Berber states after the Berber Revolt:** the Barghawata of Tamesna (744–1058), the Idrisids (Walili 788, Fez 789, Tlemcen 790, the realm of 828, then the Rif and Hajar an-Nasr to 974), the Emirate of Nekor, the Midrarids of Sijilmasa (758–976), and the Zenata Maghrawa and Banu Ifran (Fez 987, Oujda 994, Fez changing hands 1033 and 1038, Aghmat to 1058).
  - **Empires:** the Almoravids (Sijilmasa 1055 → Aghmat 1058 → Fez 1069 → Tlemcen 1081 → Ceuta 1083; al-Andalus 1091–1145 piece by piece, Zaragoza 1110–1118; Majorca under the Banu Ghaniya to 1203) and the Almohads (Tinmel c. 1124 → Marrakesh 1147 → Béjaïa 1152 → Mahdia and Tripoli 1160 → Murcia and Valencia 1172 → Las Navas 1212 → leaving Spain 1228, the Hafsids 1229, the Zayyanids 1236, the Marinids 1245–1269).
  - **Sultanates:** the Marinids (Fez 1248, Marrakesh 1269, Tangier and Sijilmasa 1274; Tlemcen 1337, Tunis 1347 and the rout of 1348; Abu Inan's return 1352–1359), the Wattasids (Fez 1472–1549), the Saadians (the Sous 1510, Marrakesh 1525, the Treaty of Tadla 1527, Fez 1549, al-Mansur, the break-up after 1603), the 1600s crisis states (Tazerwalt at Iligh, the zawiya of Dila, the Republic of Salé) and the Alaouites (Tafilalt 1631, Taza 1664, Fez 1666, Dila and Marrakesh 1668, the Sous 1670, Moulay Ismail, Mohammed III).
  - **Coastal enclaves:** Portuguese Morocco (Ceuta 1415 … Mazagan to 1769), the Spanish presidios (Melilla 1497, Larache 1610–1689, La Mamora 1614–1681, Ceuta from 1640) and English Tangier (1662–1684), each a small shape notched out of whoever held that shore that year.
- **How it is drawn:** 28 shared-border pieces (16 for Morocco, 5 for Algeria / Tunisia / Tripoli, 7 for al-Andalus and Majorca) merged per keyframe; coasts read off the globe's own land along the Atlantic and Mediterranean and nudged 0.04° inland; 13 enclaves with matching notches. See docs/DATA.md.
- **Existing shapes fixed (`applyMoroccoShapeFixes`):** Rome's single 'mediterranean' ring no longer sweeps over Mauretania — its west is now two regions that are the same in every keyframe (Hispania, and Africa and Numidia from the Ampsaga to the Gulf of Gabès), so they never morph across Mauretania, and the ring's west edge runs through the sea; the western-basin sea hole is no longer needed. The French "Maghreb" shape gets an 1814 keyframe so it no longer grows over Fez before 1815.
- **No overlaps:** the pack's shapes never overlap each other, or Rome, Carthage, the Umayyads, Byzantium, the Ottomans, Spain, Portugal or France, at any year −210 to 1815 (checked every 5 years on a 0.1° grid), and each enclave is drawn by exactly one shape in every year it changes hands.
- **Cities: +20** — Iol → Caesarea → Cherchell, Septem → Sabta → Ceuta, Rusaddir → Melilla, Zilil → Asila → Arzila → Asilah, Pomaria → Agadir → Tlemcen, Taza, Oujda, Salé, Meknes, Taroudant, Safi, Larache, Tinmel, Chefchaouen, Tétouan, Santa Cruz do Cabo de Gué → Agadir, Mazagan → El Jadida, Mogador → Essaouira, Tiznit, Villa Bens → Tarfaya.
- **Pins: +54**, using `country:morocco:<item>` refs, from Juba II's Caesarea and the Arch of Caracalla through Sijilmasa, the Qarawiyyin, Marrakesh, Sagrajas, Tinmel, Las Navas, Fez el-Jdid, Ibn Battuta, Río Salado, the Three Kings, the Portuguese and Spanish forts, the Republic of Salé, Moulay Ismail's Meknes, Mogador, Isly, the Treaty of Fez, Annual, independence and the Green March.
- **Timeline (`data/countries/morocco.json`): +4 sourced items** — "Barghawata, Sijilmasa & the Zenata", "Portuguese & Spanish Enclaves" (new "European Enclaves" category), "Crisis of the 1600s: Salé, Dila & Tafilalt" and "Rif War & the Republic of the Rif" (11 items now).
- **Validate:** Morocco is a third row in `scripts/check-country-packs.js` (land, rings, sources, 44 capitals and type sites inside their shapes, who is on / gone at sample years, Rome / France no longer over Fez, Volubilis, Caesarea, Tlemcen or Oujda, no overlap with the pack or its neighbours, one shape per enclave, clean piece merges). `check-overlay-lifespan.js` now expects Rome's 'mediterranean' ring to carry only the eastern sea hole.
- **Honest caveats:**
  - Before the 1800s Morocco had no surveyed borders; outlines are the regions chronicles say each dynasty ruled or taxed. Mountains and desert are drawn as part of the state even where tribes were often independent. Mauretania is conjectural.
  - Changes are one-year steps, not campaigns; some short gaps are left empty where no one source says who ruled (e.g. Fez 1465–1471, the Atlantic plains 1147–1149, Tangier 1248–1274).
  - Not drawn yet: al-Ayyashi's jihad state, Tetouan's Naqsis, the Hintata of Marrakesh, the Azafids of Ceuta, Marinid holdings in Spain, Saadian rule on the Niger after 1591, and Algeria and Tunisia's own dynasties (Rustamids, Zirids, Hammadids, Hafsids, Zayyanids) — those belong to the Maghreb pass. The Umayyad Maghreb (680–750) stays schematic.
  - Enclaves are drawn a little larger than the forts so they show up. The Rif Republic (1921–1926) is after the 1815 handoff, so it is a timeline item with pins, not a shape.
- **Next:** pack 1 globe backfill continues with **Kenya**, then Iraq, the Philippines.

#### Day 69 — Pack 1 globe backfill: Kenya — done-in-PR

Kenya had a sourced timeline, but on the globe only one schematic Swahili-coast blob from Lamu to Mombasa, the peoples and presence layers, and modern borders from 1888. No town-state, Fort Jesus or the Mazrui showed. Now the coast and the Wanga Kingdom are drawn from the 760s to 1815, where the nations layer takes over (it draws Kenya from 1888, and leaves 1815–1888 empty).

- **Shapes (`src/globe-pack-kenya.js`, lazy globe chunk): 11 polities, 114 keyframes** (every change is a one-year step), each with a certainty level and reason, sources and links to Kenya's timeline items:
  - **Lamu archipelago:** Shanga (760–1425), Manda (850–1300), Pate (from c. 1300, ruling the archipelago in the 1700s), Siyu and Faza, and Lamu (from c. 1300; Omani governor after Shela, 1812–1813).
  - **Mainland coast:** Gedi (c. 1050–1640), Mombasa / Mvita (from al-Idrisi's 1151), Malindi (from c. 1250; Portugal's ally, its sultans moved to Mombasa in 1592).
  - **Portuguese Mombasa (Fort Jesus)** 1593–1698 (with Malindi to 1630; Dom Jerónimo's revolt 1631–32 shown as a label), then **Omani and Mazrui Mombasa** 1698–1815 (Portuguese return 1728–29 as a label; Mazrui from 1746).
  - **Wanga Kingdom** (c. 1650–1815) around Elureko (Mumias) — conjectural outline.
- **Existing shapes fixed (`applyKenyaShapeFixes`):** the Swahili city-states' schematic 'north' region over the Kenya coast is dropped; the towns are now drawn one by one. `check-inland-africa.js` checks Zanzibar instead of Mombasa for that shape.
- **Cities: +16** — Shanga, Manda, Pate, Siyu, Faza, Takwa, Gedi, Mnarani, Rabai, Takaungu, Elureko → Mumias, Machakos, Kisumu, Nyeri, Nakuru, Eldoret.
- **Pins: +50**, using `country:kenya:<item>` refs, from Lothagam North and the Periplus through Shanga's mosques, al-Idrisi, Ibn Battuta, Gedi, Zheng He at Malindi, da Gama turned away from Mombasa, Almeida, Fort Jesus and its sieges, Shela, Thimlich Ohinga, the kayas, Elureko, Krapf and Rebmann, the Uganda Railway, Nairobi, Mau Mau, independence and the 2010 constitution.
- **Timeline (`data/countries/kenya.json`): +4 sourced items** — "Pate, Lamu & the Lamu Archipelago", "Fort Jesus & Portuguese Mombasa", "Omani & Mazrui Mombasa" and "Wanga Kingdom & the Peoples of the Interior" (new "Interior Kingdoms & Peoples" category; 11 items now).
- **Validate:** Kenya is a fourth row in `scripts/check-country-packs.js` (land, rings, sources, 19 capitals and sites inside their shapes, who is on / gone at sample years, the old Swahili shape no longer over Mombasa, Malindi or Lamu and its 'north' region stays dropped, no overlap with the pack, the Swahili city-states, Ethiopia or Buganda 750–1815).
- **Honest caveats:**
  - Swahili towns ruled a town and its nearby farmland, not surveyed territory; each hinterland is a small, approximate strip. Shanga, Manda, Gedi and the Wanga Kingdom are conjectural outlines.
  - Left empty where no source says who ruled: Kilifi creek (Mnarani), the Tana delta (Ungwana), the south coast (Vumba Kuu), the Kiunga mainland and the interior apart from Wanga. Interior peoples stay in the peoples layer.
  - Short interludes (1631–32, 1728–29) are labels on a continuous shape, because one shape can't have a gap in time.
  - 1815–1888 has no shape over Kenya (Zanzibar's coastal strip and the Mazrui after 1837 aren't drawn yet).
- **Next:** pack 1 globe backfill continues with **Iraq**, then the Philippines.

#### Day 70 — Pack 1 globe backfill: Iraq — done-in-PR

Iraq had a sourced timeline, but on the globe only one schematic "Mesopotamia" sphere (3000–560 BCE), seven-point blobs for the Parthian, Sasanian, Umayyad and Abbasid provinces, and nothing between the Abbasid collapse and the 1815 nations layer except a stray Mongol wedge and Safavid / Ottoman outlines in the wrong years. Now Iraq's own states are drawn from the first city-states (c. 2900 BCE) to 1815, where the nations layer takes over (Ottoman Iraq, the Mandate, the Kingdom, the Republic).

- **Shapes (`src/globe-pack-iraq.js`, lazy globe chunk): 26 polities, 290 keyframes** (every change is a one-year step), each with a certainty level and reason, sources and links to Iraq's timeline items, built from 10 shared-border pieces (the western and eastern Jazira, Suhum, Assyria, the Kurdish uplands, Akkad, the Diyala, northern and southern Sumer, the Sealand) whose west edge is the Greek-world `MESOPOTAMIA | SYRIA` border:
  - **Bronze and Iron Age:** the Early Dynastic city-states, Akkad, Ur III, Isin, Larsa, Eshnunna, Mari, Assyria (Old, Upper Mesopotamia, Middle and Neo-Assyrian), Mitanni, Babylonia (First Dynasty, Kassite and later), the First Sealand dynasty, the Neo-Babylonian Empire.
  - **Islamic era:** the Hamdanids of Mosul, the Buyid emirs, the Uqaylids, the Seljuks, the Zengid and Lu'lu'id atabegs of Mosul, the restored Abbasid caliphate (1157–1258), the Ilkhanate, the Jalayirids, the Qara and Aq Qoyunlu, Safavid Iraq (1508–34) and Safavid Baghdad (1623–38), Ottoman Iraq (the eyalets of Baghdad, Mosul, Basra and Shahrizor; the Mamluk pashas from 1749) and the house of Afrasiyab at Basra (1596–1668).
- **Existing shapes fixed (`applyIraqShapeFixes`):** the Mesopotamia sphere is dropped; the Parthian, Sasanian, Umayyad and Abbasid Iraq regions are redrawn from the pieces (with the missing keyframes filled, and the Abbasid shape cut back to Iraq from 929 and ended in 944); the Hittite, Roman (117), Egyptian, Phoenician, Byzantine, Mongol, Safavid and Ottoman shapes that spilled over Iraq in other powers' years are trimmed to a fixed line outside it; the Safavid 'mesopotamia' region (wrongly 1550–1650) goes; the Achaemenid 'meso-syria' region arrives in 539 BCE as a one-year step.
- **Cities: +19** (Isin, Larsa, Nuzi, Erbil, Kirkuk, Harran, Shubat-Enlil, Dur-Kurigalzu, Kalhu / Nimrud, Dur-Sharrukin, Tikrit, Hatra, Karbala, Wasit, Najaf, Hilla, Sulaymaniyah, Amara, Ramadi); Mosul now dates from 637.
- **Pins: +73**, using `country:iraq:<item>` refs, from Uruk's tablets and the Royal Tombs of Ur through Hammurabi, Ashurbanipal's library, the fall of Nineveh, Gaugamela, Hatra, Karbala, Samarra, the Buyids, Tughril Beg, Timur, Suleiman, Murad IV, the Mamluk pashas, the 1920 revolt, Faisal I, Baba Gurgur, 1958, Halabja and the 2017 referendum.
- **Timeline (`data/countries/iraq.json`): +6 sourced items** — client kingdoms (Characene, Hatra, Adiabene, the Lakhmids), the Arab conquest and Umayyad Iraq, the emirs and sultans, the Ilkhanate / Jalayirids / Turkmen, the Mamluk pashas and the Kurdistan Region (13 items now).
- **Validate:** Iraq is a fifth row in `scripts/check-country-packs.js` (land, rings, sources, 59 capitals and sites inside their shapes, who is on / gone at 23 sample years, the Mesopotamia sphere stays dropped (`droppedEntities`), each trimmed shape has a `notOver` test (`trimmed`), 18 anachronisms stay fixed, no overlap with the pack or 16 neighbouring empires, 2900 BCE–1815 CE). `check-confidence.js` and `check-overlay-lifespan.js` now test the city-states / Akkad instead of the old sphere.
- **Honest caveats:**
  - Dates before 1000 BCE follow the middle chronology (± a few decades). Mesopotamian kingdoms ruled cities and canals; the outlines between them are hand-drawn approximations along rivers, the desert edge and the Zagros foothills. The city-states, Mitanni and the Sealand are conjectural.
  - Only the Iraqi part of wider realms is drawn by the pack (Elam, Akkad's and Assyria's Syrian, Anatolian and Egyptian conquests, the Iranian lands of the Buyids, Seljuks, Ilkhans and Turkmen are not). The Persian, Hellenistic, Parthian and Sasanian centuries still use the older empire shapes; the client kingdoms (Characene, Hatra, Adiabene, the Lakhmids) are timeline items and pins, not shapes.
  - Gaps are left where no one held the land: e.g. the Gutian years after Akkad, and southern Iraq when tribes and local emirs held it. Short interludes (Yasmah-Adad at Mari, the Zand occupation of Basra 1776–79) are labels.
- **Next:** pack 1 globe backfill continues with **the Philippines**.

#### Day 71 — Pack 1 globe backfill: the Philippines — done-in-PR

The Philippines had a sourced timeline, but on the globe only the Day 59 Tondo, Sulu and Maguindanao outlines and a schematic Spanish 'philippines' blob drawn from 1550 (fifteen years before Legazpi landed) over the whole archipelago, Moro south included, until 1815. Now the islands' own states are drawn from Tondo (900) to 1815, where the nations layer takes over (Spanish Philippines, the US, the Commonwealth, the Republic). This completes the pack 1 globe backfill.

- **Shapes (`src/globe-pack-philippines.js`, lazy globe chunk): 12 polities, 124 keyframes** (every change is a one-year step), each with a certainty level and reason, sources and links to the Philippines timeline items, built from 32 island pieces (see `docs/DATA.md`):
  - **Rajahnates and lowland polities:** Tondo (redrawn), Maynila, Namayan, Caboloan (Pangasinan), Butuan, Cebu.
  - **Sultanates:** Sulu (redrawn; Jolo lost to Spain 1638–46, Sabah from 1704, disputed), Maguindanao (redrawn; Kudarat's height with Sarangani and Davao), Buayan, the Lanao sultanates (from 1616).
  - **Spanish Philippines (1565–1815):** Cebu 1565, Panay 1569, Manila 1571, Luzon's lowlands 1572, Bicol and the Visayas 1575, Cagayan 1581, Caraga 1609, Taytay 1623, the north Mindanao coast 1626, Zamboanga 1635 (abandoned 1663, back 1718), Jolo 1638–46; the British in Manila 1762–64 as a label.
  - **Dagohoy's Bohol** (1744–1815 on the globe; the revolt ends in 1829).
- **Existing shapes fixed (`applyPhilippinesShapeFixes`):** the Spanish Empire's schematic 'philippines' region is dropped; Tondo, Sulu and Maguindanao are replaced by the pack's versions (Tondo gets a colour of its own instead of Qing China's).
- **Cities: +17** (Butuan, Vigan, Nueva Segovia → Lal-lo, Nueva Cáceres → Naga, Iloilo, Malolos, Sawangan → Legazpi, Tandag, Taytay, Cagayan → Cagayan de Oro, Zamboanga, Dansalan → Marawi, Tagbilaran, Basco, Nueva Vergara → Davao, Quezon City, Dadiangas → Buayan → General Santos); Cebu is now Sugbu from 1225.
- **Pins: +75**, using `country:philippines:<item>` refs, from Butuan's Song missions and Limasawa through Bangkusay, Fort Pilar, Corcuera at Jolo, La Naval, the British in Manila, Silang and Dagohoy, Gomburza, Pugad Lawin, Rizal, Kawit, Malolos, Palanan, Bud Dajo, Bataan, Leyte, independence, martial law, EDSA, Pinatubo, the Marawi siege and the BARMM.
- **Timeline (`data/countries/philippines.json`): +6 sourced items** and a new Moro category — the Luzon polities, Butuan and Cebu, the Moro sultanates, the Moro wars, the revolts against Spain and Bangsamoro (12 items now).
- **Validate:** the Philippines is a sixth row in `scripts/check-country-packs.js` (land, rings, sources, 35 capitals and sites inside their shapes, who is on / gone at 14 sample years, the Spanish 'philippines' region stays dropped, 8 anachronisms stay fixed, no overlap with the pack, Brunei or the Spanish Empire, 900–1815). The row sets `fineLand: true` because Jolo and Tawi-Tawi exist only in the fine land. `check-southeast-asia.js` checks the redrawn Tondo, Sulu and Maguindanao; `check-overlay-lifespan.js` checks the Spanish blob is gone.
- **Honest caveats:**
  - Precolonial extents are conjectural: the polities ruled people and river mouths, not lines. Namayan's and Cebu's early dates are presumed (Santa Ana graves, Zhao Rugua's 1225 list). The 1575 Visayas step is a single date for a conquest that took years.
  - Sulu's founding (1405 or 1457) and the Sabah cession (1658 or 1704) are disputed; the pack uses 1405 and 1704 and says so.
  - The Cordillera, Sierra Madre, most of Palawan, Basilan and inland Mindanao are left empty: no lowland power held them before 1815.
  - Post-1815 states (Biak-na-Bato, the Malolos Republic, the US era, the Japanese occupation, Bangsamoro) are timeline items and pins, not shapes; the nations layer draws Spanish, US and independent Philippines. Dagohoy's Bohol is drawn only to 1815.
- **Next:** pack 1 globe backfill is complete pending merges. Next is item 2, **Central Asia** (pack 2, Timeline + Globe).

#### Day 72 — Pack 2 Central Asia: Uzbekistan (Timeline + Globe) — done-in-PR

Uzbekistan had no country timeline, and on the globe before 1815 only the Achaemenid / Seleucid / Greco-Bactrian 'Bactria and Sogdia' regions, the Kushan core, a schematic Khwarezmian Empire (holding Transoxiana in 1200, a decade too early), a small Timurid Transoxiana that missed Bukhara and Khwarazm, and nothing for the Sogdian city-states, the Samanids, the Karakhanids or the Uzbek khanates; the Russian Empire's 'central-asia' ring also grew over Bukhara and Samarkand from the 1750s, a century before Russia got there. Now the oases' own states are drawn from the Afrighids (305) to 1815, where the nations layer takes over (Bukhara, Khiva, Kokand, Russian Turkestan, the Soviet republics, Uzbekistan). This is the first country of pack 2.

- **Timeline (`data/countries/uzbekistan.json`, new): 18 sourced items** in 7 categories, from the Bronze Age oases (Sapallitepa, Djarkutan) and Achaemenid / Greek Sogdiana through ancient Khwarazm, the Kushans, the Sogdian city-states, the Arab conquest, the Samanids, Karakhanids and Khwarazmshahs, the Mongols, Timur, the Shaybanids and the Emirate of Bukhara, Khiva, Kokand, Russian Turkestan, Soviet Uzbekistan and independence (Wikipedia, Encyclopaedia Iranica, UNESCO).
- **Shapes (`src/globe-pack-uzbekistan.js`, lazy globe chunk): 8 polities, 103 keyframes** (every change is a one-year step), each with a certainty level and reason, sources and links to the new timeline items: the Sogdian city-states (350–722), Afrighid and Ma'munid Khwarazm (305–1017), the Samanid Empire (819–999), the Karakhanids (999–1212, with Kashgar for the eastern khanate), the Khwarezmian Empire (redrawn: Khwarazm, Khurasan and Iran 1194, Bukhara 1207, Samarkand 1212), the Khanate of Bukhara (Shaybanids from 1500, Janids 1599, Nadir Shah's vassal 1740, Manghits 1747, the Emirate 1785), the Khanate of Khiva (1511–1815) and the Khanate of Kokand (1709–1815). They are built from 27 province pieces cut from Natural Earth admin-1 (see `docs/DATA.md`), the same provinces as the 1815 nations table, so the hand-over at 1815 is seamless.
- **Existing shapes fixed (`applyUzbekistanShapeFixes`):** the Timurid Transoxiana is redrawn from the pieces with Hisar, Chach, Fergana and Khwarazm as their own regions (1370–1505, lost to Shaybani step by step); the Russian Empire's schematic 'central-asia' region is dropped (the nations layer draws Russia's real conquests from 1815); the Mongol Empire gets Mongolia-only keyframes at 1219/1220 so its 1227 shape no longer covers Khwarazm and Transoxiana from 1207; the Sasanian 400 'parthia-east' and Göktürk 580 steppe rings are trimmed clear of Samarkand and Bukhara.
- **Cities: +9** (Gurganj → Urgench, Termez → Pattakesar → Termez, Kesh → Shahrisabz, Nakhshab → Nasaf → Qarshi, Sogdian Panjikent, Andijan, Kokand, Novy Margelan → Skobelev → Fergana, Nukus); Khiva is ranked up as the capital from 1600.
- **Pins: +57**, using `country:uzbekistan:<item>` refs, from Djarkutan and Alexander at Marakanda through Toprak-Kala, Kara Tepe, the Afrasiyab paintings, Qutayba, Talas, the Samanid Mausoleum, Qatwan, Otrar, the Mongol sieges, the Registan builders and Ulugh Beg's observatory, Shaybani, Nadir Shah, Stoddart and Conolly, the Russian conquest, the Andijan uprising, the Kokand Autonomy, the Uzbek SSR, independence, Andijan 2005 and Karakalpakstan 2022.
- **Validate:** Uzbekistan is a seventh row in `scripts/check-country-packs.js` (land, rings, sources, 21 capitals and sites inside their shapes, who is on / gone at 16 sample years, the Russian 'central-asia' region stays dropped, 9 anachronisms stay fixed, no overlap with the pack, the Timurids, Sasanians, Göktürks, Russia or the Mughals, 305–1815). A `noOverlap` row may list `remnants`: a region given up in a step year is drawn at 12% size and faint about its centre for that one year (the Timurid Transoxiana in 1500).
- **Honest caveats:**
  - Borders are today's provinces regrouped (Tajik Sughd, Kyrgyz Osh, Turkmen Lebap / Mary, Afghan Balkh / Herat …), so lines are approximate; the oases were what mattered, and the steppe and desert between them are drawn with whoever held the nearest towns. Sogdia is drawn as Samarkand, Bukhara and Kashkadarya only: Panjikent sits just outside it in Tajik Sughd, which also takes in Ustrushana and Khujand.
  - The Chagatai Khanate (1220s–1370) is not redrawn as its own shape: after the Mongol keyframes there is a gap over Transoxiana until Timur (1370). Babur's return to Samarkand (1511–12) and Abdullah Khan II's hold on Khwarazm (1593–98) are labels, not shapes. Kokand's Tian Shan and Kazakh-steppe reach is left to the Kyrgyz / Kazakh packs.
  - The Safavids' schematic 'persia' ring still takes in Herat while Abdullah Khan II held it (1588–98).
  - Some city dates are approximate (Gurganj first attested in the 10th century, Qarshi named for Kebek's palace c. 1320, Shahrisabz from Timur's time c. 1380, Panjikent abandoned c. 780).
- **Timeline crash fix:** the country swim-lane view crashed on any item without a `periods` list, which had left the live Morocco timeline blank since Day 68; `src/swim-lane-view.js` now treats a missing list as empty, and the Morocco and Uzbekistan items carry `"periods": []`.
- **Next:** Kazakhstan (pack 2, Timeline + Globe).

#### Day 73 — Pack 2 Central Asia: Kazakhstan (Timeline + Globe) — done-in-PR (#87, stacked on #86)

Kazakhstan had no country timeline, and on the globe before 1815 only peoples and presence washes, the Karakhanids' and Khwarazmshahs' Syr Darya towns, the schematic Mongol Empire and a Russian Siberia ring that reached 50°N (over Kostanay, Pavlodar and the Kazakh uplands) from 1721. No Wusun or Kangju, no Turgesh, Oghuz or Kipchaks, no Moghulistan, no Abu'l-Khayr, no Nogai Horde, no Dzungars and no Kazakh Khanate. Now the steppe's own states are drawn from the Wusun (c. 130 BCE) to 1815, where the nations layer takes over (the three jüz, Kokand, Russian Steppe and Turkestan, the Kazakh SSR, Kazakhstan). Built on top of the Uzbekistan PR (#86), which it shares pieces with.

- **Timeline (`data/countries/kazakhstan.json`, new): 15 sourced items** in 7 categories: Botai's horse herders, the Andronovo Bronze Age, the Saka and the Golden Man, the Wusun and Kangju, the Turkic khaganates (Göktürks, Turgesh, Karluks, Talas 751), the Oghuz, Kimeks and Kipchaks, the Silk Road towns (Otrar, Taraz, Sayram, al-Farabi), Ahmad Yasawi and Turkestan, the Mongols, Golden Horde and Moghulistan, the Kazakh Khanate (with its khans and the three jüz as periods), the Dzungar wars, Russian protection and conquest, the 1916 revolt and Alash Autonomy, Soviet Kazakhstan (the 1930–33 famine, Karlag, Virgin Lands, Baikonur, Semipalatinsk, Jeltoqsan) and independence (Wikipedia, UNESCO).
- **Shapes (`src/globe-pack-kazakhstan.js`, lazy globe chunk): 10 polities, 89 keyframes** (one-year steps), each with a certainty level and reason, sources and timeline links: the Wusun (−130–436), Kangju (−128–380), the Turgesh Khaganate (699–766), the Oghuz Yabgu State (750–1055), the Kimeks and Kipchaks (880–1220), Moghulistan (1347–1514), Abu'l-Khayr's Uzbek Khanate (1428–1468), the Nogai Horde (1440–1634), the Kazakh Khanate (1465–1815: Chu and Talas, the steppe 1470, Zhetysu and Turkestan 1511, Tashkent 1598, the three jüz from 1718, the Dzungar invasion 1723, back to Zhetysu and the Irtysh 1758, the Yaik 1771, Turkestan lost to Kokand 1814) and the Dzungar Khanate (1634–1757, with Zhetysu, Turkestan and Tashkent 1723–55).
- **Shared pieces:** the Central Asia pieces move to `src/globe-central-asia-pieces.js`, regenerated with Kazakhstan's 14 oblasts in one topology (see `docs/DATA.md`); the Uzbekistan pack uses them unchanged in meaning (its check still passes).
- **Existing shapes fixed (`applyKazakhstanShapeFixes`):** the Khanate of Kokand gains Turkestan and the Syr Darya towns in 1814, as the 1815 nations table has it; the Russian Empire's schematic 1700 Siberia and European Russia rings stop at the early fort lines (Omsk, the upper Irtysh, the Yaik), with a trimmed 1814 keyframe so they don't morph over the steppe before 1815.
- **Cities: +14** (Yasi → Turkestan, Otrar, Taraz → Aulie-Ata → Zhambyl → Taraz, Isfijab → Sayram, Sauran, Sighnaq, Yangikent, Saraychik, Guryev → Atyrau, Yaitsky Gorodok → Uralsk, Semipalatinsk → Semey, Ak-Mechet → Perovsk → Kyzylorda, Karaganda, Shymkent).
- **Pins: +45**, `country:kazakhstan:<item>` refs, from Botai, Tanbaly and the Golden Man through Zhizhi on the Talas, Suyab, Talas 751, Ibn Fadlan at Yangikent, al-Farabi, Yasawi's mausoleum, Saraychik, Sighnaq, Tauekel's Tashkent, the Dzungars at Turkestan and the Qing at Ghulja, Orenburg, Ak-Mechet, Verny, Alash, Karlag, Semipalatinsk, Virgin Lands, Baikonur, Jeltoqsan, Astana, Zhanaozen and Qantar 2022.
- **Validate:** Kazakhstan is an eighth row in `scripts/check-country-packs.js` (land, rings, sources, 20 capitals and sites inside their shapes, who is on / gone at 20 sample years, 6 regions present / absent, 5 Russian anachronisms stay fixed, no overlap with the pack, the Khazars, Karakhanids, Khwarazmshahs, Timurids, the Uzbek khanates, Göktürks, Mongols, Russia or the Qing, −130–1815). `PACK=kazakhstan` checks just this row.
- **Honest caveats:**
  - Oblasts stand in for pastures, which moved with the seasons: these shapes say who held the steppe and the towns, not where a border ran. The ancient and khaganate shapes are conjectural.
  - The Golden Horde and Chagatai years are still the schematic Mongol Empire (to c. 1300) and then empty until Moghulistan (1347) and Abu'l-Khayr (1428); the White / Blue Horde is a timeline item, not a shape. The Kalmyks on the Emba (1630s–1771) and the Bukey Horde (1801) are not drawn.
  - West Kazakhstan oblast (Uralsk) stays outside the Junior jüz before 1815, because European Russia's schematic ring still takes in the Yaik Cossack side; the 1815 nations table gives it to the jüz, so it appears at the handover. Kostanay and Pavlodar leave the Middle jüz at 1815 for the same reason (the nations table counts them as Russian).
  - Dzungaria is a hand ring that stops at 87°E, short of the Qing Empire's schematic 'mongolia' ring, so the Dzungars' Urumqi and Barkol side is not drawn. Qing 1750 still has the Tarim and part of Dzungaria before its real conquest (1755–59).
  - Some dates are approximate: the Wusun move to Zhetysu (160s–130s BCE), Kangju's end, the Kimek and Kipchak dates, Kerei and Janibek's secession (c. 1465), Kasym Khan's conquests (1510s) and Sayram's, Sauran's and Sighnaq's founding and abandonment.
- **Next:** Turkmenistan (pack 2, Timeline + Globe).

#### Day 74 — Pack 2 Central Asia: Turkmenistan (Timeline + Globe) — done-in-PR (#88, stacked on #87)

Turkmenistan had no country timeline, and on the globe before 1815 only empire-wide schematic rings (Achaemenid, Seleucid, Parthian, Sasanian, Abbasid, Mongol, Timurid, Safavid), the Uzbekistan pack's Khwarazm and Bukhara, and the peoples and presence washes. No Oxus civilisation, a Parthian heartland ring that missed Nisa, no Seljuks at all (nothing over Merv from 1000 to 1150), no Sufids, and Merv empty for most of its history. Now Turkmenistan's own states are drawn from the Bronze Age to 1815, where the nations layer takes over (Khiva and Bukhara over Daşoguz and Lebap; Ahal, Balkan and Mary unclaimed until Russia's conquest of 1881–84). Built on top of the Kazakhstan PR (#87), which it shares pieces with.

- **Timeline (`data/countries/turkmenistan.json`, new): 15 sourced items** in 7 categories: Jeitun's Neolithic farmers, Namazga and Altyn Depe, the Oxus civilisation at Gonur Depe, Margiana under the Persians and Greeks (Frada's revolt, Antiochia Margiana), Parthian Nisa, Sasanian Merv, Merv as capital of Khurasan (Abu Muslim, al-Ma'mun), the Oghuz and the first Turkmen (Dihistan), the Seljuks (Dandanaqan, Sanjar), Gurganj, the Mongols and the Sufids, Merv between Persia, Khiva and Bukhara (to Shah Murad's razing, 1788–89), the Turkmen tribes (Teke, Yomut, Salor; Magtymguly), the Russian conquest (Krasnovodsk, Geok Tepe, Merv, Panjdeh), Soviet Turkmenistan (the 1948 earthquake, the Karakum Canal, Darvaza) and independence (Niyazov, the Berdimuhamedows). Every item has `periods` (a list or `[]`). Sources: Wikipedia, UNESCO (Merv 886, Kunya-Urgench 1199, Nisa 1242).
- **Shapes (`src/globe-pack-turkmenistan.js`, lazy globe chunk): 4 polities, 43 keyframes** (one-year steps), each with a certainty level and reason, sources and timeline links: the Oxus civilisation (BMAC, −2400 to c. −1600: the Kopet Dag towns, Margiana from −2250, northern Bactria from −1950; conjectural), the Great Seljuk Empire on its Khurasan side (1035–1157: Nasa and Dihistan 1035, Merv 1037, Nishapur 1038, all Khurasan after Dandanaqan 1040, Khwarazm and the Jibal 1043–97, Sanjar's Merv 1118–57), the Sufids of Khwarazm (1361–1379) and Merv under the Safavids, Nader Shah and the Qajar khans (1600–1784).
- **Shared pieces:** `src/globe-central-asia-pieces.js` gains Turkmenistan's Balkan region (`BALKAN`), regenerated in the same topology; every other piece is unchanged.
- **Existing shapes fixed (`applyTurkmenistanShapeFixes`):** the Parthian Empire's 'parthia' (−238, −200) and 'parthia-aria' (−141, −100) rings now reach Nisa and the Kopet Dag foothills; the Safavid 1620 'persia' ring no longer runs over the Merv oasis; the Uzbekistan pack's Khanate of Bukhara holds Merv from Shah Murad's conquest (1785) to its destruction (1788–89).
- **Cities: +7** (Jeitun, Altyn Depe, Gonur Depe, Dihistan, Merv → Mary, Chardzhuy → Leninsk → Chardzhou → Chärjew → Türkmenabat, Krasnovodsk → Türkmenbaşy), and **Merv** now lasts until Shah Murad's razing (1789) instead of ending with the Mongols in 1221.
- **Pins: +43**, `country:turkmenistan:<item>` refs, from Jeitun, Altyn Depe's carts, Namazga and Gonur's wagon burial through Frada's revolt, Antiochia Margiana, Arsacid Nisa, Yazdegerd III's death, Abu Muslim, al-Ma'mun, Dihistan, the Seljuks at Nasa, Merv and Dandanaqan, Sanjar's tomb, Kutlug-Timur's minaret, Husain Sufi, Timur at Urgench, Shah Murad, the Teke, Krasnovodsk, Geok Tepe, Panjdeh, the 1948 earthquake, Darvaza and independence.
- **Validate:** Turkmenistan is a ninth row in `scripts/check-country-packs.js` (land, rings, sources, 18 capitals and sites inside their shapes, who is on / gone at 16 sample years, 9 regions present / absent, the Safavid trim proven by 2 `notOver` tests, no overlap with the pack, Parthia, the Greco-Bactrians, Seleucids, Samanids, Karakhanids, the Oghuz Yabgu, Afrighids, Khwarazmshahs, the Iraq Seljuks, Mongols, Timurids, Khiva, Bukhara or the Safavids, −2400–1815). `PACK=turkmenistan` checks just this row.
- **Honest caveats:**
  - Velayats stand in for oases and their desert margins, so the edges are rough; Ahal stands for the whole Kopet Dag foothill strip and Karakum. The Oxus civilisation is conjectural: whether its towns formed one state is unknown, its dates are debated (c. 2400–1950 or c. 2250–1700 BCE), and southern Bactria is not drawn.
  - The Seljuk shape is only the eastern, Khurasan side; the Seljuks of Iraq are in the Iraq pack, and Anatolia, Syria and western Iran (the Sultanate of Iraq from 1118) are not drawn. Khwarazm and the Jibal are given from 1043 (Khwarazm taken from Shah Malik and Rayy taken c. 1042–43).
  - The Sufids' Kath lies in the Karakalpakstan piece, so their 1372 loss of Kath and Khiva is drawn at the Khorezm border; the date they seized Kath and Khiva (the 1360s) is approximate.
  - Merv is still left empty in some periods: where the schematic Parthian and Sasanian rings miss it, under the caliphs and the Tahirids, in the Ghaznavid years (999–1037) and from Sanjar's death until the Khwarazmshahs' Khurasan region; the Turkmen tribes, who held most of the country between the empires, are left to the peoples layer (there was no Turkmen state before 1881).
  - Some dates are approximate: Jeitun (radiocarbon), Altyn Depe's abandonment (c. 2000 or c. 1600 BCE), Dihistan's founding and abandonment (10th–15th century), the Darvaza fire (1971 by most accounts).
- **Next:** Kyrgyzstan (pack 2, Timeline + Globe).

#### Day 75 — Pack 2 Central Asia: Kyrgyzstan (Timeline + Globe) — merged (#89)

Kyrgyzstan had no country timeline, and on the globe before 1815 only the Kazakhstan pack's Wusun, Türgesh and Moghulistan over the north, the Uzbekistan pack's Karakhanids (from 999) and Timurid / Shaybanid Fergana over the south, the schematic Göktürk and Mongol rings and the peoples wash. The Chu valley — Suyab, Navekat and Balasagun, capitals of three Turkic empires — was empty from 630 to 699, from 766 to 999 and from 1134 to 1218; Osh was left out of Kokand; and Han China's 'Tarim' rectangle ran over Issyk-Kul. Now the Chu valley's states are drawn, Osh is Kokand's from 1709, and from 1815 the nations layer takes over (Kokand, then Russia, the USSR and Kyrgyzstan).

- **Timeline (`data/countries/kyrgyzstan.json`, new): 15 sourced items** in 6 categories: Saymaluu-Tash's Bronze Age rock art, the Saka and Wusun of the Tian Shan, Osh and Sulaiman-Too with Dayuan and the 'heavenly horses', the Sogdian towns of the Chu valley (Suyab, Navekat), the Western Turkic Khaganate at Suyab (Xuanzang, the Tang garrison), the Türgesh, Talas and the Karluks, the Yenisei Kyrgyz and the name 'Kyrgyz', the Karakhanids (Balasagun, Burana, Uzgen, the Kutadgu Bilig), the Qara Khitai, Chagatai's ulus, Moghulistan and Tash Rabat, the Kyrgyz tribes, the Dzungars and the Epic of Manas, Kokand, Ormon Khan and Kurmanjan Datka, the Russian conquest and the Urkun of 1916, Soviet Kirghizia (1924 → 1926 → 1936) and independence (1991, 2005, 2010, 2020). Every item has `periods` (a list or `[]`). Sources: Wikipedia, UNESCO (Sulaiman-Too 1230, Silk Roads: Chang'an–Tianshan Corridor 1442).
- **Shapes (`src/globe-pack-kyrgyzstan.js`, lazy globe chunk): 3 polities, 21 keyframes** (one-year steps), each with a certainty level and reason, sources and timeline links: the Western Turkic Khaganate at Suyab (631–658, from when the schematic Göktürk ring withdraws east, to Su Dingfang's victory), the Karluk Yabghu (766–938: Suyab, then Balasagun; Taraz until the Samanids take it in 893) and the Qara Khitai at Balasagun (1134–1218, the directly ruled core, with Kuchlug's Kashgar from 1211).
- **Existing shapes fixed (`applyKyrgyzstanShapeFixes`):** the Uzbekistan pack's Karakhanid Khanate now starts c. 940 at Balasagun and the Chu valley with Kashgar (two keyframes, 940 and 998, before the 999 extent); the Khanate of Kokand's 'fergana' region takes in the Kyrgyz side of the valley (Osh, Uzgen, Jalal-Abad: the `KG_S` piece) in every keyframe 1709–1815, as the Timurid and Shaybanid Fergana before it and the 1815 nations table after it do; Han China's year-2 'Tarim / Silk Road fringe' rectangle now follows the Kyrgyz and Kazakh borders instead of running over Issyk-Kul, Naryn and Karakol.
- **Cities: +7** (Osh, Uzgen, Suyab, Navekat, Balasagun, Naryn, Karakol → Przhevalsk → Karakol → Przhevalsk → Karakol). Bishkek (Pishpek → Frunze → Bishkek) was already there.
- **Pins: +49**, `country:kyrgyzstan:<item>` refs, from Saymaluu-Tash, the Saka kurgans, the Wusun and Zhang Qian's Fergana through Suyab (Tong Yabghu, Xuanzang, the Tang stele and fortress, Li Bai), the Yagma at Balasagun, the Kyrgyz sack of Ordu-Baliq, Burana, Uzgen, the Kutadgu Bilig, Yelü Dashi, Kuchlug, the Talas meeting of 1269, Tash Rabat, Kokand's Pishpek fort, Ormon Khan, Kurmanjan Datka, Naryn and Karakol, the Urkun, Frunze, the Osh clashes and independence.
- **Validate:** Kyrgyzstan is a tenth row in `scripts/check-country-packs.js` (land, rings, sources, 14 capitals and sites inside their shapes, who is on / gone at 12 sample years, Kashgar present / absent, the Han trim and the Karluks' loss of Taraz proven by 4 `notOver` tests, no overlap with the pack, the Göktürks, Sogdia, Tang China, the Türgesh, the Oghuz, the Samanids, the Kimeks and Kipchaks, the Karakhanids, the Seljuks, the Khwarazmshahs or the Mongols, 600–1230). `PACK=kyrgyzstan` checks just this row.
- **Honest caveats:**
  - Kyrgyzstan has only two pieces: `KG_N` (Chuy, Talas, Issyk-Kul, Naryn) and `KG_S` (Osh, Jalal-Abad, Batken). So every northern shape takes in the inner Tian Shan with the Chu valley, and Kokand's Fergana takes in Batken and the Alai foothills; the edges are rough, and the Western Turks' and Karluks' Zhetysu is the whole Almaty oblast.
  - The Chagatai Khanate (1227–1347) is still the schematic Mongol Empire ring and then empty, the Kyrgyz tribes under the Dzungars (1685–1757) and between the khanates are left to the peoples layer, the Tang garrison at Suyab (679–719) is a timeline item and pin, not a shape, and Dayuan (Fergana, c. 130–100 BCE) is not drawn.
  - The 1815 nations table gives Kokand the whole of northern Kyrgyzstan from 1815, though Kokand's forts in the Chu valley date from the 1820s (Pishpek 1825); fixing that needs a nations-table and topology rebuild, left for the region pass. Ormon Khan's Kara-Kyrgyz Khanate (1842–67) is after 1815, so it is a timeline item, not a shape.
  - Some dates are approximate: the Karluks' fall and the Karakhanids' rise at Balasagun (c. 940), Suyab's founding (5th–6th century) and abandonment (11th century), Balasagun's founding (late 9th century) and decline (14th century), Navekat (6th–12th century), Tash Rabat (15th or 10th century), and the start of Dzungar rule (1685).
- **Next:** Tajikistan (pack 2, Timeline + Globe).

#### Day 76 — Pack 2 Central Asia: Tajikistan (Timeline + Globe) — merged (#90)

Tajikistan had no country timeline, and on the globe south Tajikistan (Hisar, Dushanbe, the Vakhsh valley and Khuttal) was empty from the Kushans (to 200) to the Samanids (900), so the Hephthalites and the Western Turks' yabghus of Tokharistan never showed; Ustrushana, the afshins' principality between Samarkand and Khujand, was empty until the Samanid grant of 819; and all of Transoxiana was empty from the end of the schematic Mongol ring (1300) to Timur (1370). The Sasanian Empire's schematic eastern ring also covered Balkh and Kunduz while the Hephthalites held them. From 1815 the nations layer takes over (Bukhara and Kokand, then Russia, the USSR and Tajikistan).

- **Timeline (`data/countries/tajikistan.json`, new): 15 sourced items** in 6 categories: Sarazm (c. 3900–2100 BCE), Achaemenid Bactria and Sogdiana with Cyropolis and Alexander's Alexandria Eschate, Spitamenes and the Sogdian Rock, Takht-i Sangin's Oxus temple and the Greco-Bactrians, the Yuezhi and Kushans, the Hephthalites, the Yabghus of Tokharistan and the Buddhist monasteries (Ajina Tepe), Ustrushana and the afshins, Panjikent, Devashtich and Mount Mugh, the Samanids and Rudaki, Khuttal and Nasir Khusraw, the Mongols, the Qara'unas amirs and Timur (Mir Sayyid Ali Hamadani at Kulob), Bukhara's beks, Hisar, Karategin and the Pamir statelets, Russian Turkestan, the Emirate of Bukhara and the Pamirs, Soviet Tajikistan (the Basmachi and Ibrahim Bek, the Tajik ASSR 1924, the Tajik SSR 1929, Stalinabad, Gorno-Badakhshan, the Nurek Dam) and independence and the civil war (1992–97). Every item has `periods` (a list or `[]`). Sources: Wikipedia, UNESCO (Sarazm 1141).
- **Shapes (`src/globe-pack-tajikistan.js`, lazy globe chunk): 4 polities, 37 keyframes** (one-year steps), each with a certainty level and reason, sources and timeline links: the Hephthalite Empire (466–559: Tokharistan with Kunduz, Balkh, Termez, Chaghaniyan and Khuttal, and Ustrushana from 479), the Yabghus of Tokharistan (625–750: all Tokharistan north of the Hindu Kush, then from Qutayba's conquests in 705 only Shuman, Hisar and Khuttal north of the Oxus), the Principality of Ustrushana (630–818, the afshins until the Samanid grant) and the Chagatai ulus under the Qara'unas amirs (1346–1369: Qazaghan, then Amir Husayn and Timur, over Transoxiana, Hisar, Khuttal and Balkh).
- **Shared pieces:** no new pieces. Kunduz is a hand ring (`KUNDUZ`) whose north side is the KHATLON piece's southern edge and whose west side is the BALKH piece's eastern edge, vertex for vertex.
- **Existing shapes fixed (`applyTajikistanShapeFixes`):** the Sasanian Empire's schematic 'parthia-east' ring (its 400 keyframe, held to 620) now stops south and west of Balkh and Kunduz instead of running over Tokharistan, keeping Merv and Herat. Dushanbe is now on the globe from its first record (1676, a market town under Balkh) instead of from 1920.
- **Cities: +7** (Sarazm, Takht-i Sangin, Istaravshan, Hisar, Khatlon → Kulob, Khorog, Kunduz). Khujand, Panjikent, Termez and Balkh were already there.
- **Pins: +64**, `country:tajikistan:<item>` refs, from Sarazm, Cyropolis and Alexandria Eschate, Spitamenes and the Sogdian Rock, the Oxus temple and Heliodotos' altar, the Yuezhi and Kushans, the Hephthalites at Kunduz, Samarkand, Herat and Qarshi, the yabghus (Tardush Shad, Xuanzang, Balkh, Ajina Tepe, Chaghaniyan, Damascus, Khuttal), Ustrushana's afshins, Panjikent and Mount Mugh, the Samanids and Rudaki, Nasir Khusraw, the Qara'unas amirs and Timur, Hamadani's shrine, Bukhara's beks, Dushanbe's first record, the Russian conquest and the Pamir posts, the Tajik ASSR and SSR, Ibrahim Bek, the Nurek Dam, independence, the civil war and the 1997 peace.
- **Validate:** Tajikistan is an eleventh row in `scripts/check-country-packs.js` (land, rings, sources, 15 capitals and sites inside their shapes, who is on / gone at 14 sample years, Ustrushana in the Hephthalite realm only from 479, the yabghus' loss of Balkh and Termez and the Sasanian trim proven by 4 `notOver` tests, no overlap with the pack, the Sasanians, Kushans, Göktürks, Western Turks, Sogdia, Tang China, Tibet, the Umayyads and Abbasids, the Afrighids, Samanids, Karakhanids, Seljuks, Khwarazmshahs, Mongols, Moghulistan or the Timurids, 400–1400). `PACK=tajikistan` checks just this row.
- **Honest caveats:**
  - Tajikistan has three pieces: `SUGHD` (Khujand, Istaravshan, Panjakent), `HISAR` (Dushanbe, Hisar and the Rasht valley) and `KHATLON`. Gorno-Badakhshan has no piece, so the Pamirs, Badakhshan, Shughnan and Wakhan are not drawn by any polity here; Ustrushana's shape is the whole Sughd piece, which also takes in Khujand and Panjakent, which had their own rulers (Panjakent's Devashtich, c. 706–722).
  - Ustrushana is drawn from 630, when the schematic Göktürk 'steppe' ring (which covers part of Sughd from 560) withdraws; it ends in 818 because the Samanid shape takes Sughd from the 819 grant, though the afshins ruled under Abbasid and Samanid overlords until 893. The Hephthalite principalities of 560–625 are not drawn, nor south Tajikistan between the caliphs and the Samanids (751–899) or under the Ghaznavids, Seljuks and Ghurids (1000–1211); Khuttal's own princes are timeline items.
  - The Hephthalites' Sogdia is left to the Sogdian city-states shape, and their Tarim, Merv, Herat and Gandhara are not drawn; the Kidarites (before c. 466) are not drawn. The Qara'unas shape ignores the Moghul invasions of 1360–61, Tashkent and Fergana. Hisar's independence from Bukhara (1711–1868) is a timeline item, not a fix: the Khanate of Bukhara shape still holds Hisar and Khuttal throughout.
  - Some dates are approximate: the Hephthalite conquest of Tokharistan (c. 466) and of Sogdia (479 or 509), the battle near Qarshi (c. 557), the end of the yabghus (Khuttal 750–751, Badakhshan after 758), Sarazm's dates (radiocarbon) and Istaravshan's founding (it celebrated its 2,500th year in 2002).
- **Next:** Afghanistan (Day 77, done-in-PR #91).

#### Day 77 — Pack 2 Central Asia: Afghanistan (Timeline + Globe) — merged (#91)

Afghanistan had no country timeline, and on the globe south of the Hindu Kush (Kabul, Ghazni, Kandahar, Sistan) nothing was drawn between the Sasanian ring (to 620) and Timur (1405): no Turk or Hindu Shahis, no Zunbils, no Saffarids, and neither the Ghaznavids nor the Ghurids, both ruled from here. Herat and Kandahar were empty from the end of the Timurid shape (1506) to 1815, so the Mughal–Safavid contest, the Hotaks who took Isfahan and Ahmad Shah Durrani's empire never showed; Isfahan itself was empty in 1722–1729. The Parthian and Sasanian schematic rings ran over Bactria, Kabul and Ghazni, and the Abbasid, Safavid and Sikh rings spilled over Sistan, Herat, Peshawar and Kashmir. From 1815 the nations layer takes over (Durrani Afghanistan, then Afghanistan). Afghanistan is the last country of pack 2.

- **Timeline (`data/countries/afghanistan.json`, new): 18 sourced items** in 7 categories: Mundigak, Shahr-i Sokhta and the Harappan outpost at Shortugai; Achaemenid Bactria, Aria and Arachosia; Alexander, the Mauryas (Ashoka's Kandahar edicts) and Greco-Bactria (Ai-Khanoum); the Kushans (Begram, Surkh Kotal, Rabatak, Tillya Tepe); Huns, Nezaks and the Bamiyan Buddhas; the Turk and Hindu Shahis, the Zunbils and the Arabs; the Saffarids; the Ghaznavids (Mahmud, Ferdowsi, al-Biruni); the Ghurids and the Minaret of Jam; Genghis Khan and the Kartids; Timurid Herat (Gawhar Shad, Jami, Bihzad); Babur's Kabul, the Mughals, the Safavids and the Uzbeks; the Hotaks and the fall of Isfahan; Ahmad Shah Durrani's empire; Dost Mohammad, the Anglo-Afghan wars, Abdur Rahman and independence (1919); Amanullah, Zahir Shah and the kingdom; the 1978 coup, the Soviet war, the civil war and the first Taliban emirate; and the Islamic Republic and the Taliban's return (2021). Every item has `periods`. Sources: Wikipedia, UNESCO (Bamiyan 208, Jam 211).
- **Shapes (`src/globe-pack-afghanistan.js`, lazy globe chunk): 12 polities, 200 keyframes** (one-year steps), each with a certainty level and reason, sources and timeline links: the Kabul Shahis (Turk Shahis c. 665, Hindu Shahis c. 822; Kabul, Gandhara and to 679 Zabulistan, then Gandhara from 870 and the Punjab 1001–1020), the Zunbils of Zabul (680–869), the Saffarids (861–1002: Sistan, Herat from 867, all Afghanistan 870–899, then Sistan), the Ghaznavid Empire (977–1185: Ghazni and Bost, Kabul, Khurasan 999–1037, Peshawar, Sistan, Ghor, the Punjab, Rayy 1029–34; Dandanaqan 1040, Balkh lost 1059, Lahore alone from 1163), the Ghurid Empire (1149–1214: Ghor, Bamiyan, Ghazni 1173, Herat 1175, Peshawar 1179, Lahore 1186, Balkh 1198; after 1206 Ghor, Ghazni, Kabul and Peshawar), the Kartids of Herat (1245–1380), Mughal Kabul (1507–1737, with Kandahar 1522–57, 1595–1621 and 1638–48 and Peshawar from 1526), Safavid Herat and Kandahar in two shapes (1510–1594 and 1598–1716, around the Uzbek decade and the Mughal Kandahar), the Hotaks (1709–1736: Kandahar, with Isfahan, Kerman and from 1724 Fars in 1722–1729), the Abdalis of Herat (1717–1731) and the Durrani Empire (1747–1815: Kandahar to Kabul and Peshawar, Herat 1750, the north 1751, the Punjab 1752–57 and 1761–64, Kashmir from 1752, Badakhshan from 1768).
- **Shared pieces: +14** in `globe-central-asia-pieces.js` (`BADAKHSHAN`, `KABUL`, `GHAZNI`, `KANDAHAR`, `SISTAN`, `GHOR`, `BAMYAN`, `PESHAWAR`, `PUNJAB`, `KASHMIR`, `ISFAHAN`, `YAZD`, `KERMAN`, `FARS`), generated from Natural Earth 1:10m provinces and fitted to the existing pieces and the `KUNDUZ` hand ring, so every older piece is unchanged. `KASHMIR_VALE` (the pack's own hand ring) is the KASHMIR piece clipped to the vale and Muzaffarabad.
- **Existing shapes fixed (`applyAfghanistanShapeFixes`):** the Parthian Empire's schematic 'parthia-east' ring (-50, 50) now stops west of Bactria and the Helmand, keeping Merv, Herat and Sistan; the Sasanian 400 'parthia-east' ring now stops short of Kabul, Ghazni and Kandahar; the Abbasid 'persia' ring (800, 900, 928) and the Safavid 1620 'persia' ring now end at the Iranian border instead of spilling over Sistan and the Herat oasis; and the Sikh Empire's 1805 'punjab' ring no longer covers Peshawar, Bannu, Dera Ismail Khan or the vale of Kashmir, and is held to a new 1815 keyframe so its growth to the 1835 extent begins after the Durrani shape ends. Old Kandahar is now on the globe from 500 BCE (Achaemenid Arachosia) instead of from Alexander (330 BCE).
- **Cities: +12** (Mundigak, Shahr-i Sokhta, Shortugai, Kapisa/Alexandria in the Caucasus (Begram), Purushapura → Peshawar, Bamiyan, Ghazna → Ghazni, Bost → Lashkar Gah, Zaranj, Firozkoh, Mazar-i Sharif, Jalalabad). Kabul, Kandahar, Herat, Balkh, Kunduz and Ai-Khanoum were already there.
- **Pins: +128**, `country:afghanistan:<item>` refs, from Mundigak, Shahr-i Sokhta, Shortugai and the Badakhshan lapis mines through Alexander's foundations, Ashoka's edict and Ai-Khanoum, the Kushan sites, the Bamiyan Buddhas, Hadda and Fondukistan, the Shahis and Zunbils, the Saffarids, the Ghaznavids (Somnath, Lashkari Bazar, Dandanaqan), the Ghurids (Tarain, Jam, Andkhud), the Mongol sacks and the Kartids, Timurid Herat, Babur's Kabul and the Kandahar contest, the Hotaks at Gulnabad and Isfahan, the Durranis at Panipat and Srinagar, the Anglo-Afghan wars (Gandamak, Maiwand), the Durand Line and the Wakhan, the kingdom, the Soviet war and the Taliban, Bonn, Doha and the fall of Kabul (2021).
- **Validate:** Afghanistan is a twelfth row in `scripts/check-country-packs.js` (land, rings, sources, 53 capitals and sites inside their shapes, who is on / gone at 22 sample years, 12 region present/absent tests, the five trims proven by 15 `notOver` tests, no overlap with the pack, the Sasanians, Kushans, Hephthalites, yabghus, Umayyads, Abbasids, Samanids, Buyids, Seljuks, Khwarazmshahs, Qara'unas amirs, Timurids, Delhi, Mughals, Safavids, Bukhara, Safavid/Qajar Merv, Marathas or Sikhs, 401–1815). `PACK=afghanistan` checks just this row.
- **Honest caveats:**
  - Provinces stand in for valleys, oases and tribal lands, so edges are rough; the Hazarajat (GHOR, BAMYAN), Kafiristan and the eastern hills were often beyond any ruler's reach but are drawn inside the empires that claimed them. Ghor is drawn inside the Saffarid (870–899) and Ghaznavid (from 1003) shapes because those empires surrounded it and a shape cannot have a hole, although Mahmud conquered it only in 1011 and the Saffarids never did.
  - Not drawn: the Kidarites, Alchon Huns and Nezaks at Kabul (c. 370–665); the Arab garrisons at Zaranj, Herat and Balkh; the Tahirids; the Saffarids' Iranian conquests (under the Abbasid ring); the Ghaznavid and Ghurid conquests in India beyond the Punjab; the Ghurids' Merv and Nishapur (1192, 1200–01); Khwarazmian Ghazni (1215–1221); Afsharid Afghanistan (1738–1746); Shah Jahan's Balkh campaign (1646–47); the Arghuns of Kandahar; and the Durranis' tributaries (Sindh, Kalat, Multan after 1765, Shah Rukh's Khurasan).
  - The Kartids were Mongol vassals and are drawn over the schematic Mongol rings (1245–1320), so the overlap check leaves `mongol-empire` out. The Hindu Shahis' Punjab (1001–1020) is drawn whole, though their hold on Lahore and the south is uncertain.
  - Some dates are approximate: the Turk Shahi takeover (c. 665), the Zunbil split (c. 680), Kallar's coup (c. 822), the Ghaznavid loss of Balkh (by the 1059 peace), Ghor passing to Seljuk overlordship (c. 1100), Bost and Zamindawar to the Ghurids (c. 1155), Mundigak's and Shahr-i Sokhta's phases (radiocarbon), Bamiyan's founding, Ghazni's (Xuanzang's Hexina, 7th century), Zaranj's and Kapisa's abandonment (c. 1000), and Firozkoh (probably at Jam, destroyed 1222).
- **Pack 2 (Central Asia) is complete** with the merge of #91 (Afghanistan). #89 (Kyrgyzstan) and #90 (Tajikistan) are already merged.
- **Next:** Phase 5 item 3, Caribbean and Central America: Cuba (Day 78), then Haiti/Dominican Republic, Jamaica, Guatemala, Mexico refinement (Timeline + Globe).

#### Day 78 — Pack 3 Caribbean: Cuba (Timeline + Globe) — merged (#92)

Cuba had no country timeline, and on the globe before 1815 only a schematic Spanish Empire 'caribbean' ring (Cuba + Hispaniola + Jamaica + Puerto Rico from 1550) and similar British / French / Dutch Caribbean footholds. Nothing showed the Guanahatabey, the Taíno cacicazgos (Habana, Cubanacán, Camagüey, Baracoa / Bayamo), Velázquez’s conquest from Baracoa, or Spanish Cuba as its own colony. From 1815 the nations layer takes over (Spanish Cuba to 1898, US occupation, the Republic, then Cuba). Cuba is the first country of pack 3 (Caribbean and Central America).

- **Timeline (`data/countries/cuba.json`, new): 17 sourced items** in 6 categories: early peoples and the Guanahatabey; Taíno cacicazgos; Columbus (1492); Spanish conquest and Hatuey; Havana and the treasure-fleet hub; sugar and enslaved Africans; British Havana (1762–63); the Ten Years’ War; the War of Independence and the Spanish–American War; US occupation and the Platt Amendment; the early republic and Machado; the 1940 Constitution and Batista; the 1959 Revolution; Bay of Pigs and the Missile Crisis; Cold War Cuba; the Special Period; and Raúl’s reforms through the 2020s. Every item has `periods`. Sources: Wikipedia, Library of Congress (de la Torre 1841 map).
- **Shapes (`src/globe-pack-cuba.js`, lazy globe chunk): 6 polities** (Guanahatabey, Habana, Cubanacán, Camagüey, Oriente, Spanish Cuba), each with a certainty level and reason, sources and timeline links; Spanish Cuba grows villa by villa from Baracoa (1511) to the whole island (1515) and runs to 1815 (British Havana 1762–63 as a name change).
- **Pieces: 5** cut from the globe’s own Cuba land (nations.topo.json) on longitude lines: `GUANAHATABEY`, `HABANA`, `CUBANACAN`, `CAMAGUEY`, `ORIENTE`.
- **Existing shapes fixed (`applyCubaShapeFixes`):** the Spanish Empire’s schematic 'caribbean' ring is dropped; Spanish Cuba is drawn above. Hispaniola, Jamaica and Puerto Rico wait for their own packs for a Spanish outline.
- **Cities: +13** (Baracoa, Santiago de Cuba, Bayamo, Trinidad, Sancti Spíritus, Camagüey, Matanzas, Cienfuegos, Santa Clara, Pinar del Río, Guantánamo, Holguín, Nueva Gerona). Havana was already there.
- **Pins: +60**, `country:cuba:<item>` refs, from Levisa and the Guanahatabey through Columbus, Hatuey and the villas, El Morro and Piet Heyn, British Havana, Yara and Zanjón, Martí and the Maine, Platt and Guantánamo, Moncada and the Granma, Girón and the missiles, Mariel, the Special Period, the Obama thaw and the 2021 protests.
- **Validate:** Cuba is a twelfth row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, Spanish growth present/absent, the caribbean drop proven by `notOver`, no overlap with the Spanish Empire, 1000–1815). `PACK=cuba` checks just this row.
- **Honest caveats:**
  - Longitude cuts stand in for de la Torre’s 1841 cacicazgo sequence; Habana, Cubanacán, Camagüey and Oriente are regional bundles, not surveyed chiefdom borders. Dozens of named cacicazgos on that map (Maisí, Magón, Jagua, Marién, …) are not drawn separately.
  - Not drawn: Isle of Youth / micro-cays as polities; pirate / buccaneer eras as separate shapes; British Havana as a western-only occupation shape (name change only); post-1815 shapes (independence wars, Platt, Revolution — timeline + pins). British / French / Dutch schematic Caribbean footholds may still wash over Cuban waters until those packs trim them.
  - Some dates are approximate: Archaic phases (radiocarbon), Taíno expansion across the island, and the exact year Spanish control reached the far west.
- **Next:** Jamaica (pack 3, Timeline + Globe) — shipped Day 80.

#### Day 79 — Pack 3 Caribbean: Haiti / Dominican Republic (Timeline + Globe) — done (merged #93)

Hispaniola had no country timelines, and on the globe before 1815 only the schematic Spanish Empire 'caribbean' ring (already dropped by Day 78) and British / French / Dutch Caribbean footholds meant for other islands. Nothing showed the five Taíno cacicazgos of Ayiti / Quisqueya (Marién, Magua, Maguana, Jaragua, Higüey), Spanish Santo Domingo, French Saint-Domingue, or revolutionary Haiti. From 1815 the nations layer takes over (Haiti; Spanish Santo Domingo / the Dominican Republic after 1844). Haiti / DR is the second country of pack 3 (Caribbean and Central America), stacked on Cuba (#92).

- **Timelines:** `data/countries/haiti.json` (new, 15 sourced items) and `data/countries/dominican-republic.json` (new, 15 sourced items). Haiti covers Casimiroid/Ostionoid and Taíno Ayiti, La Navidad, Spanish west / French Saint-Domingue, sugar and slavery, the Haitian Revolution, independence 1804, Dessalines, Christophe & Pétion, Boyer and the indemnity, the US occupation, the Duvaliers, Aristide, and the 2010 earthquake through today’s crisis. The Dominican Republic covers Quisqueya’s cacicazgos, La Isabela and Santo Domingo, the Spanish colony and Enriquillo, Toussaint / French rule, España Boba, Haitian unification, independence 1844, the Restoration War, Heureaux, the US occupation, Trujillo, and modern democracy. Every item has `periods`. Sources: Wikipedia.
- **Shapes (`src/globe-pack-haiti-dr.js`, lazy globe chunk): 9 polities** (Marién, Magua, Maguana, Jaragua, Higüey, Spanish Santo Domingo, French Saint-Domingue, Haiti, España Boba), each with a certainty level and reason, sources and timeline links; Spanish Santo Domingo grows from La Isabela (1493) across the island then keeps the east after Ryswick (1697) until Basel; French Saint-Domingue holds the west from 1697 and the whole island 1796–1803; Haiti from 1804 (Christophe north / Pétion south after 1807); España Boba restores the Spanish east 1809–1815.
- **Pieces: 5** cut from the globe’s own Hispaniola land (nations.topo.json shape 430) on a latitude cut (~19.05°N) and a longitude cut (~70.15°W) plus the modern Haiti/DR shore: `MARIEN`, `JARAGUA`, `MAGUA`, `MAGUANA`, `HIGUEY`.
- **Existing shapes:** the Spanish Empire’s schematic 'caribbean' ring stays dropped (Cuba pack); French / British / Dutch Caribbean footholds remain on the Lesser Antilles schematics and do not cover this island.
- **Cities: +14** on Hispaniola (La Isabela, La Vega, Santiago de los Caballeros, Puerto Plata, Azua, San Juan de la Maguana, Higüey, Monte Cristi, Les Cayes, Gonaïves, Jacmel, Jérémie, Saint-Marc, Fort-Liberté); Santo Domingo, Port-au-Prince and Cap-Haïtien were already present.
- **Pins: +55**, `country:haiti:<item>` and `country:dominican-republic:<item>` refs, from Casimiroid and the five cacicazgos through La Navidad / La Isabela / Santo Domingo, Ryswick and Basel, Vertières and Gonaïves, Christophe and Pétion, Boyer, 1844 and the Restoration, the two US occupations, the Duvaliers and Trujillo, the 2010 earthquake and Moïse.
- **Validate:** Haiti is a thirteenth row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, Spanish / French growth present/absent, no overlap with the Spanish Empire or Spanish Cuba, 1200–1815). `PACK=haiti` checks just this row. Dominican Republic timeline is validated with the other country files.
- **Preview:** (filled in when the PR opens).

- **Next:** Jamaica (pack 3, Timeline + Globe) — shipped Day 80.

#### Day 80 — Pack 3 Caribbean: Jamaica (Timeline + Globe) — merged (#94)

Jamaica had no country timeline, and on the globe before 1815 only the schematic Spanish Empire 'caribbean' ring (dropped by Day 78) and a British Empire / Colonial Americas 'caribbean' fringe. Nothing showed Taíno Yamaye, Spanish Jamaica (Sevilla la Nueva / Spanish Town), or British Jamaica as its own colony. From 1815 the nations layer takes over (British Jamaica to 1962, then independent Jamaica). Jamaica is the third country of pack 3 (Caribbean and Central America).

- **Timeline (`data/countries/jamaica.json`, new): 16 sourced items** in 6 categories: Archaic foragers & Ostionoid farmers; Taíno Yamaye; Columbus (1494); Spanish Jamaica; the English conquest (1655) and Treaty of Madrid; Port Royal & the buccaneers; sugar & slavery; Maroons (wars & treaties); emancipation (Baptist War to 1838); Morant Bay (1865); Crown Colony Jamaica; Federation & independence (1962); the Manley–Seaga era; reggae, Rastafari & cultural export; independent Jamaica to today; and Tacky, Garvey & the Black political tradition. Every item has `periods`. Sources: Wikipedia.
- **Shapes (`src/globe-pack-jamaica.js`, lazy globe chunk): 3 polities** (Taíno Yamaye, Spanish Jamaica, British Jamaica), each with a certainty level and reason, sources and timeline links; Spanish Jamaica grows from Sevilla la Nueva (1509) across the island by 1534 and runs to 1654; British Jamaica holds the whole island 1655–1815.
- **Pieces: 3** cut from the globe’s Jamaica land (nations-fine.topo.json shape 432) on longitude lines (−77.55°W, −76.85°W): `WEST`, `CENTRAL`, `EAST`.
- **Existing shapes fixed (`applyJamaicaShapeFixes`):** the British Empire’s and Colonial Americas’ schematic 'caribbean' fringes are dropped; British Jamaica is drawn above. Spanish 'caribbean' stays dropped (Cuba pack). Maroon towns are timeline + pins only (too small / poorly bordered to cut honestly).
- **Cities: +12** (Sevilla la Nueva, Spanish Town / Villa de la Vega, Montego Bay, Falmouth, Ocho Rios, Port Antonio, Savanna-la-Mar, Black River, Mandeville, May Pen, Annotto Bay, Lucea). Kingston and Port Royal were already present.
- **Pins: +42**, `country:jamaica:<item>` refs, from Archaic sites and Yamaye through Columbus, Sevilla la Nueva, Port Royal’s earthquake, the Maroon wars, Baptist War and emancipation, Morant Bay, Garvey’s UNIA, independence 1962, Manley–Seaga, reggae’s UNESCO listing and modern Kingston.
- **Validate:** Jamaica is a fourteenth row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, Spanish growth present/absent, british-empire and colonial-americas caribbean drops, no overlap with Spanish Cuba / Hispaniola packs, 1200–1815). `PACK=jamaica` checks just this row.
- **Honest caveats:**
  - Taíno Yamaye is the whole island; Spanish accounts name caciques but leave no surveyed cacicazgo map like Hispaniola’s five, so internal chiefdom borders are not drawn.
  - Not drawn: Maroon territories (Cockpit Country / Blue Mountains) as separate shapes; post-1815 shapes (emancipation politics, Crown Colony, independence — timeline + pins / nations layer); Puerto Rico and the Lesser Antilles still await their own packs after the British / Colonial Americas caribbean drop.
  - Some dates are approximate: Archaic and Ostionoid phases (radiocarbon), the exact pace of Spanish control across the island, and Maroon treaty town locations.
- **Preview:** (filled in when the PR opens).

- **Next:** Guatemala (pack 3, Timeline + Globe) — shipped Day 81.


#### Day 81 — Pack 3 Central America: Guatemala (Timeline + Globe) — done-in-PR (#95)

Guatemala had no country timeline, and on the globe before 1815 only the Maya civilisation's single 'yucatan' ring (to 900), lidar presence shapes in Petén, and from 1530 the Spanish Empire's schematic 'new-spain' ring, which covered the whole country, including Itza Petén that Spain did not take until 1697, and grew in across the Maya lands from 1492, before Cortés had landed. No Maya kingdom was drawn by name. From 1815 the nations layer takes over (the Captaincy General, the Federation, then Guatemala). Guatemala is the fourth country of pack 3 and the first on the mainland.

- **Timeline (`data/countries/guatemala.json`, new): 20 sourced items** in 6 categories: first peoples; Kaminaljuyu; El Mirador and the Preclassic Petén; Mutal (Tikal); Dos Pilas, Aguateca and the Petexbatún; Quiriguá; the Classic collapse; the K’iche’ of Q’umarkaj; the Kaqchikel of Iximche; Tz’utujil, Mam and the other highland nations; the Spanish conquest; Tezulutlán becoming Verapaz; the Itza of Nojpetén; the Kingdom / Captaincy General; Santiago (Antigua) and the move to Guatemala City; independence, the Federation and Carrera; the Liberal Reform, coffee and United Fruit; the October Revolution and the 1954 coup; the civil war and the Maya genocide; and Guatemala since the Peace Accords. Every item has `periods`. Sources: Wikipedia.
- **Shapes (`src/globe-pack-guatemala.js`, lazy globe chunk): 11 polities**: Kaminaljuyu (−500–800), Mutal / Tikal (250–869), Dos Pilas / Petexbatún (629–809), Quiriguá (426–810), the K’iche’ kingdom (1225–1523, with K’iq’ab’s western conquests from 1425 and the Kaqchikel valley 1450–69), the Kaqchikel kingdom (1470–1526), the Tz’utujil (1250–1523), the Mam of Zaculeu (1250–1525), Tezulutlán (1300–1544), the Itza of Nojpetén (1440–1696) and Spanish Guatemala (1524–1815), which grows with the conquest: Zaculeu 1526, the Kaqchikel valley 1527, Chiquimula 1530, Verapaz 1545, the Izabal coast 1600 and Petén 1697. Each has a certainty level and reason, sources and timeline links.
- **Pieces: 13** Natural Earth departments grouped into historical regions and clipped to the globe's Guatemala land (shape 421), simplified as one coverage; Petén is split three ways. `ALL` (their union) is used for the whole country.
- **Existing shapes fixed (`applyGuatemalaShapeFixes`):** the Spanish Empire's 'new-spain' ring is split at 22°N. The fixed southern part has Guatemala cut out, and the moving northern part (`new-spain-north`) keeps New Spain's northward growth, so no year between keyframes sweeps over Guatemala (measured at every year from 1495 to 1815). New Spain now starts at Veracruz in 1519 (it used to grow from 1492), the southern part is in place by 1521 (the fall of Tenochtitlan), and the 1800 extent is held to 1815.
- **Cities: +17** (Kaminaljuyu, Nakbe, Uaxactun, Yaxha, Naranjo, Dos Pilas, Aguateca, Ceibal, Quiriguá, Tak’alik Ab’aj, Zaculeu, Xelajú / Quetzaltenango, Santiago Atitlán, Santiago at Almolonga, Cobán, Escuintla, Puerto Barrios). Tikal, El Mirador, Q’umarkaj, Iximche, Nojpetén / Flores, Antigua and Guatemala City were already present.
- **Pins: +57**, `country:guatemala:<item>` refs, from Los Tapiales and the first coastal villages through Kaminaljuyu, El Mirador, Tikal’s wars, Dos Pilas, Quiriguá’s capture of Copán’s king, the K’iche’, Kaqchikel, Tz’utujil and Mam conquests, Verapaz, Nojpetén 1697, Antigua’s earthquakes, independence, United Fruit, 1944–54, the Ixil massacres, Menchú’s Nobel, the Peace Accords and Arévalo’s inauguration.
- **Validate:** Guatemala is a sixteenth row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, conquest order via `notOver`, the trimmed new-spain proven by `notOver`, no overlap with the Spanish Empire at any sampled year, −500 to 1815). `PACK=guatemala` checks just this row. `check-overlay-lifespan.js` asserts that New Spain doesn't exist before Cortés.
- **Honest caveats:**
  - Pieces are today's departments, not ancient or colonial borders. Classic kingdoms are drawn as their core domains (Tikal as north-east Petén, Quiriguá as Izabal, Dos Pilas as southern Petén), not their shifting hegemonies, and many lesser kingdoms (Naranjo, Yaxha, Waka’, Machaquilá, Cancuén) are cities and pins only.
  - Not drawn as shapes: the Preclassic Pacific coast (Tak’alik Ab’aj, Izapa), the Ch’orti’, Poqomam, Pipil and Xinca lands, the Manche Ch’ol and Lakandon, the Kowoj apart from the Itza, and Belize (British settlement from the 1600s; still the Maya civilisation ring and, from 1815, the nations layer). The rest of the Kingdom of Guatemala (Chiapas to Costa Rica) waits for its own packs and is no longer covered by the new-spain ring south-east of Guatemala.
  - Some dates are approximate: the Itza arrival in Petén (dated variously from the 13th to the 15th century), the K’iche’ founding years, the Kaqchikel revolt (shown to 1526, though it lasted to 1530), Verapaz (1545, between 1537 and 1547), and Spanish control of Izabal and southern Petén.
- **Preview:** PR #95, https://theeverythingtimeline.com/pr-preview/pr-95/?view=globe&year=1500&at=15.6,-90.4,0.38&fullscreen=1

- **Next:** Mexico refinement (pack 3: Maya city-states of Yucatán and Chiapas, the Aztec Triple Alliance and its neighbours, colonial New Spain splits; Timeline + Globe) — shipped Day 82.

#### Day 82 — Pack 3: Mexico refinement (Timeline + Globe) — done-in-PR (#97)

Mexico had a 7-item timeline (Day 1) and, on the globe before 1815, only schematic rings: an Olmec heartland with a 'mesoamerica' fringe, a Toltec 'central-mexico' block, a four-keyframe Aztec Empire whose 1519 ring swallowed the Tarascans, Tlaxcala and Tututepec, the Maya civilisation's 'yucatan' box, and from 1519 the Spanish Empire's 'new-spain' / 'new-spain-north' and Colonial Americas' 'new-spain-core' rings, which covered the whole country from the conquest (Yucatán before Montejo, Baja California a century before Loreto). No Classic Maya kingdom, Monte Albán, Teotihuacan, the Purépecha or any Postclassic Maya state was drawn. Mexico is the last country of pack 3; it is stacked on Guatemala (#95), whose New Spain split it builds on.

- **Timeline (`data/countries/mexico.json`): 7 → 33 items, +26 sourced** (the 7 Day-1 items are kept) in 7 categories (new: Maya Kingdoms, Postclassic States): first peoples and maize; the Olmec heartland; Monte Albán; Teotihuacan; the Classic Maya kingdoms (Calakmul, Palenque, Toniná, Yaxchilán); Cobá, Edzná and the Puuc; the Epiclassic (Xochicalco, Cacaxtla, Cholula); El Tajín; Tollan; Chichén Itzá; Mayapán and the Maya provinces; the Mixtec kingdoms and Tututepec; the Purépecha; the Triple Alliance by reign; Tlaxcala, Metztitlán and the unconquered; the conquest; the Montejo conquest of Yucatán; silver and the Chichimeca frontier; missions and the far north; the Bourbon reforms; the War of Independence; Texas, the US war and the lost north; the Caste War; La Reforma and the French intervention; the Revolution; and Tlatelolco, NAFTA and the Zapatistas. Every new item has `periods` and sources (Wikipedia; titles checked against the Wikipedia API). `minYear` is now −13000.
- **Shapes (`src/globe-pack-mexico.js`, lazy globe chunk): 22 polities, 114 keyframes (192 overlays)**, each with a certainty level and reason, sources and timeline links: the Olmec (redrawn, −1500 to −400), Monte Albán (−500–850), Teotihuacan (−100–550), the Kaan / Snake kingdom (Dzibanche 500, Calakmul 635–900), B’aakal / Palenque (431–799), Cobá (500–900), Xochicalco and Cacaxtla (650–900), El Tajín (600–1200), Uxmal (800–925), Chichén Itzá (850–1200), the Toltecs (redrawn, 920–1150), the Mixtec kingdoms of the Mixteca (940–1457), Tututepec (1083–1521), the League of Mayapán (1220–1440), the Maya provinces of Yucatán (1441–1546, shrinking as Campeche, Mérida, Valladolid and Bacalar are founded), the Zapotec kingdom of Zaachila / Tehuantepec (1350–1521), the Purépecha state (1350–1529), Tlaxcala (1350–1520), Metztitlán (1350–1521), the Aztec Triple Alliance (redrawn, 1428–1520: the core and the tributary provinces drawn apart so unconquered Tlaxcala, Metztitlán, Tututepec, Tehuantepec and the Purépecha stay outside; Soconusco from 1502; the Totonac coast breaks away in 1519) and New Spain (1519–1815, growing piece by piece: Veracruz 1519, Tepeaca 1520, the Basin 1521, Oaxaca and the Gulf 1522, Chiapas 1528, Michoacán 1530, Nueva Galicia 1531, Yucatán 1541–47 as its own region, Zacatecas 1548, Durango 1563, San Luis Potosí 1592, Monterrey 1596, Parral 1631, Sonora and Coahuila 1687, the Lacandon 1695, Loreto and southern Campeche 1697, Nuevo Santander 1748, the whole country from 1769).
- **Pieces: 39** Natural Earth 1:10m states, grouped or cut on lines (Hidalgo, Veracruz, Oaxaca, Chiapas, Campeche, Yucatán and Quintana Roo are split), clipped to the globe's Mexico land (shape 420), simplified as one coverage, cut back from Guatemala's pieces and re-noded so neighbours share every vertex. `ALL` (their union) is used for the whole country.
- **Existing shapes fixed (`applyMexicoShapeFixes`):** the `olmec`, `toltec` and `aztec-empire` schematic shapes are replaced by id; the Spanish Empire's `new-spain` and `new-spain-north` regions and Colonial Americas' `new-spain-core` are dropped, so New Spain is drawn once.
- **Cities: +40** (San Lorenzo, La Venta, Tres Zapotes, Dzibanche, Toniná, Yaxchilán, Bonampak, Edzná, Cobá, Uxmal, Kabah, El Tajín, Xochicalco, Cacaxtla, Tilantongo, Tututepec, Coixtlahuaca, Zaachila, Tehuantepec, Metztitlán, Maní, Campeche, Valladolid, Bacalar, Zacatecas, Guanajuato, Querétaro, San Luis Potosí, Durango, Saltillo, Parral, Chihuahua, Loreto, Culiacán, Acapulco, Ciudad Real / San Cristóbal, Valladolid / Morelia, Santa María de Aguayo / Ciudad Victoria, Dolores Hidalgo, Chan Santa Cruz / Felipe Carrillo Puerto).
- **Pins: +125**, `country:mexico:<item>` refs (Mexico had none), from Naia and the first maize through San Lorenzo, Monte Albán, Teotihuacan, Calakmul, Pakal and Toniná, the Puuc, El Tajín, Tula, Chichén Itzá, Mayapán, Eight Deer, Tzintzuntzan, the Templo Mayor, Tlaxcala, Cortés’s route and the fall of Tenochtitlan, Mérida, Zacatecas, Kino and Loreto, the Grito de Dolores, Chapultepec, the Caste War, Cinco de Mayo, Querétaro 1867 and 1917, Tlatelolco and the Zapatistas.
- **Validate:** Mexico is a seventeenth row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, the dropped New Spain regions, regions present / absent, Tlaxcala, Tututepec, Metztitlán, Tehuantepec and the Purépecha outside the Aztec Empire via `notOver`, conquest order, and no overlap with each other, the Spanish Empire, Colonial Americas or any Guatemala polity at any sampled year, −1500 to 1815). `PACK=mexico` checks just this row. `check-overlay-lifespan.js` now asserts the Spanish Empire has no New Spain regions and spot-checks the new polities.
- **Honest caveats:**
  - Pieces are today's states, not ancient or colonial borders. Classic and Postclassic kingdoms are drawn as their core domains (Calakmul as southern Campeche, Palenque as northern Chiapas, Tututepec as coastal Oaxaca), not their hegemonies, and many lesser kingdoms (Toniná, Yaxchilán, Bonampak, Edzná, Comalcalco, the Huastec and Totonac lordships, Cholula, Huexotzinco, Yopitzinco) are cities and pins only.
  - The Aztec tributary provinces are rounded to whole states (most of Puebla, all of northern Veracruz from 1486); the Purépecha are drawn as Michoacán only. New Spain's founding dates run ahead of real control in the north and the forests: Apache, Comanche, Seri, Yaqui, Chichimec and Maya peoples held much of that land (left to the peoples layer).
  - Not drawn: the Spanish borderlands north of today's border (Spanish Texas, New Mexico, the Californias north of Velicatá), which lost their schematic `new-spain-north` / `new-spain-core` cover and wait for a United States refinement; Belize (still the nations layer from 1815); post-1815 shapes (the First Empire, Texas, the US war, the Caste War's Chan Santa Cruz, the French intervention) — timeline + pins / nations layer.
  - Some dates are approximate: the Olmec and Teotihuacan phases (radiocarbon), Dzibanche → Calakmul (c. 635), Mayapán's fall (1441 or later), Zaachila's rise, the Aztec reign-by-reign conquests, and the year each northern state is counted as Spanish.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-97/ (globe: https://theeverythingtimeline.com/pr-preview/pr-97/?view=globe&year=1500&at=19.5,-98.5,0.7&fullscreen=1).

- **Next:** Phase 5 item 4, Central Africa: DR Congo (Kongo, Luba, Lunda; Timeline + Globe) — shipped Day 83.

#### Day 83 — Pack 4 Central Africa: DR Congo (Timeline + Globe) — done-in-PR (#98)

DR Congo had no country timeline, and on the globe before 1815 only three hand-drawn Day 58 rings (the Luba Kingdom from 1600, the Lunda Empire from 1680 with Kazembe, and the eastern edge of Kongo) plus the Bantu peoples bands. Nothing showed the Upemba Depression's villages, the Kuba Kingdom or the Yaka on the Kwango, and the Luba and Lunda rings were rough boxes. From 1815 the nations layer takes over (Kongo at its core, then the Congo Free State from 1885). DR Congo is the first country of pack 4 (Central Africa). It is stacked on #97 (Mexico) only so the docs and check rows don't conflict; it touches none of the Mexico or Guatemala shapes.

- **Timeline (`data/countries/dr-congo.json`): new, 18 sourced items** in 7 categories (Early Peoples, Kingdoms, Trade & Slavery, Colonial Congo, Politics & State, Crisis & War, Modern DR Congo): Ishango and the forest foragers; Bantu farmers and iron; the Upemba Depression and the Kisalian graves; Kongo and the lower Congo; the Tio kingdom and the Malebo Pool; the Luba Kingdom; the Lunda Empire; the Kuba Kingdom; the Yaka kingdom; the Atlantic slave trade; the Zande and Mangbetu; Tippu Tip, Msiri and the ivory frontier; the Congo Free State; the Belgian Congo; independence and the Congo Crisis; Mobutu's Zaire; the Congo Wars; and DR Congo since 2003 (to the 2025 Goma offensive and the June 2025 peace agreement).
- **Shapes (`src/globe-pack-dr-congo.js`, lazy globe chunk): 5 polities, 17 keyframes**, each with a certainty level and reason, sources and timeline links: the Upemba Depression cultures (Kisalian 700, Kabambian 1300, to 1584; `type: 'civilization'`), the Luba Kingdom (1585; east to Lake Tanganyika from 1780), the Lunda Empire (1665 musumba lands; 1740 the commonwealth with Angola's Lunda provinces, the route east and Kazembe), the Kuba Kingdom (1625) and the Yaka kingdom (1700). `luba-kingdom` and `lunda-empire` replace the Day 58 rings by id (same ids, colours and civilisation links); Kazembe keeps its Day 58 Luapula ring.
- **Pieces: 18 of 23** Natural Earth 1:10m provinces (the eleven before 2015, cut on straight lines into Kwango / Kwilu / Mai-Ndombe, the Kuba lands and north / middle / south Kasai, and Tanganyika / Haut-Katanga / Upemba / Haut-Lomami / west and east Lualaba), plus Angola's Lunda Norte and Lunda Sul, clipped to the globe's DR Congo (shape 238) and Angola (shape 275) land, simplified as one coverage and noded so neighbours share every vertex. Slivers between the two countries' land are closed into the Angolan pieces.
- **Existing shapes:** none trimmed or dropped. Kongo's Day 58 ring reaches the Kwango piece only before 1700, when the Yaka begin (checked by `noOverlap` with `kongo` and `portuguese-empire`).
- **Cities: +12** (Musumba, Kabongo, Nsheng, Kasongo-Lunda, Boma, Nyangwe, Bunkeya, Matadi, Stanleyville / Kisangani, Luluabourg / Kananga, Élisabethville / Lubumbashi, Kolwezi). **Pins: +46**, `country:dr-congo:<item>` refs, from the Ishango bone through the Kisalian cemeteries, Diogo Cão, Kimpa Vita, the Malebo Pool markets, Kabongo, Musumba and Kazembe, Nsheng, Kasongo-Lunda, the Loango and Boma slave ports, Msiri at Bunkeya, Nyangwe, Stanley at Boma, Élisabethville, independence, Katanga, Mobutu, the Congo Wars and Goma.
- **Validate:** DR Congo is an eighteenth row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, Kazembe present, Lake Tanganyika outside Luba before 1780, Kolwezi outside Lunda before 1740, Kasongo-Lunda outside Lunda and Kongo, and no overlap with each other, Kongo or the Portuguese Empire, 600–1815). `check-inland-africa.js` accepts the pack's Luba and Lunda; Day 83 assertions in `check-overlay-lifespan.js`.
- **Honest caveats:**
  - Pieces are today's provinces cut on straight lines, not historical borders. These states ruled through tribute, titles and daughter chiefdoms; the Luba and Lunda outlines in particular are guesses, and Luba's founding date is disputed by centuries (about 1585 is used).
  - Not drawn: Kongo's north-eastern provinces (Nsundi, Mpangu, Mbata) beyond the Day 58 ring, the Tio kingdom (its plateaux are mostly north of the river), Loango, Kakongo and Ngoyo, the Pende, Kete, Songye and Kasai Luba, the Zande and Mangbetu states, the Lega and the forest peoples of the north and east (left to the peoples layer), and post-1815 states (Msiri's Yeke kingdom, Tippu Tip's domain, the Free State's advance), which are timeline items and pins. DR Congo between 1815 and 1885 is still blank on the nations layer apart from Kongo.
  - The Yaka are drawn from 1700 although they were founded in the 17th century, so that they don't overlap Kongo's schematic Day 58 ring; Kazembe and the Angolan parts of Lunda wait for the Zambia and Angola packs.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-98/ (globe: https://theeverythingtimeline.com/pr-preview/pr-98/?view=globe&year=1750&at=-7.5,23,1.2&fullscreen=1).

- **Next:** Angola (pack 4: Kongo redrawn on pieces, Ndongo, Matamba, Kasanje, Portuguese Angola; Timeline + Globe) — shipped Day 84.

#### Day 84 — Pack 4 Central Africa: Angola (Timeline + Globe) — done-in-PR (#99)

Angola had no country timeline, and on the globe before 1815 only the Day 58 Kingdom of Kongo ring, the Portuguese Empire's schematic 'angola-coast' box (1600–1700, which ran into the Atlantic and over the central highlands) and the Bantu peoples bands. Nothing showed Ndongo, Matamba and Njinga, Kasanje, Soyo or the Ovimbundu kingdoms, and Luanda itself was not covered. From 1815 the nations layer takes over (Kongo at its core, Portuguese Angola's coast; Angola from 1975). Angola is the second country of pack 4. It is stacked on #98 (DR Congo) because it reuses that pack's pieces (Kongo Central, the Lunda provinces); it does not change any DR Congo shape.

- **Timeline (`data/countries/angola.json`): new, 18 sourced items** in 7 categories (Early Peoples, Kingdoms, Trade & Slavery, Colonial Angola, Politics & State, War & Liberation, Modern Angola): first peoples and the Khoisan foragers (Tchitundu-Hulu); Bantu farmers, iron and cattle; the Kingdom of Kongo and Mbanza Kongo (c. 1390–1914); Soyo; the Kingdom of Ndongo and the ngola (1518–1671); the Kingdom of Matamba; Portuguese Luanda and the conquest (1575–1700); Queen Njinga; Kasanje and the Imbangala; Dutch Luanda (1641–48); the Atlantic slave trade; the Ovimbundu kingdoms (Bailundo, Viye); conquest and colonial Angola; the Estado Novo overseas province; the war of independence (1961–74); independence and the civil war (1975–91); elections, renewed war and the 2002 peace; and Angola since 2002 (to the 50th anniversary of independence, 11 November 2025).
- **Shapes (`src/globe-pack-angola.js`, lazy globe chunk): 8 polities, 44 keyframes**, each with a certainty level and reason, sources and timeline links: the Kingdom of Kongo (1390 Mpemba; from 1450 its provinces on both banks with Soyo as a region; Soyo gone from 1641; civil wars 1666–1709), Soyo (1641, Kitombo 1670), the Kingdom of Ndongo (1518; loses Luanda 1576 and the lower Kwanza 1583; from 1626 only Pungo a Ndongo, to 1670), the Kingdom of Matamba (1530; Njinga's Ndongo and Matamba from 1631; Katole 1681; vassal 1744), Kasanje (1620, the Baixa de Cassanje), Portuguese Angola (Luanda 1576, the Kwanza forts 1583, Benguela 1617, Ndongo's highlands 1626, only Massangano while the Dutch hold Luanda 1641–48, Pungo Andongo 1671), Bailundo (1700; Mbailundu War 1773–76) and Viye (1720). `kongo` replaces the Day 58 ring by id (same id, colour and civilisation link) and now also draws Kongo Central from the DR Congo pieces.
- **Pieces: 14 of 21** Natural Earth 1:10m provinces (the eighteen before the 2024 split), cut on straight lines into Soyo / Mpemba (Zaire), north Uíge, Mbamba (north Bengo), Luanda, the Bengo lowlands, the Kwanza forts / the Kabasa highlands (Cuanza Norte at 14.6°E), Pungo a Ndongo / Matamba / the Baixa de Cassanje (Malanje), coastal Benguela, Bailundo (north Huambo) and Viye (west Bié), plus DR Congo's Kongo Central (`CD_PIECES.BAS_CONGO`). They are clipped to the globe's Angola land (shape 275), simplified as one coverage and fitted to the Day 83 pieces without changing them (vertices on a Day 83 edge snap to its nearest vertex), so Kasanje meets Lunda Norte and Kongo merges with Kongo Central exactly.
- **Existing shapes:** the Portuguese Empire's `angola-coast` region is dropped (Portuguese Angola is drawn once, by the pack); the Day 58 Kongo ring is replaced by id. Lunda (with its Angolan provinces from 1740) and the Yaka are unchanged and checked by `noOverlap`.
- **Cities: +10** (Soyo, Massangano, Muxima, Cambambe, Benguela, Pungo a Ndongo / Pungo Andongo, Bailundo, Moçâmedes / Namibe, Lubango / Sá da Bandeira, Huambo / Nova Lisboa). **Pins: +66**, `country:angola:<item>` refs, from Tchitundu-Hulu through Mbanza Kongo (1390, 1491, Afonso I, the Jaga, Pedro IV, Pedro V, 1914), Mbwila, Soyo and Kitombo, Kabasa, the Lukala, Pungo a Ndongo, Matamba and Katole, Luanda, Massangano, Muxima, Cambambe and Benguela, Njinga, Kasanje, the Dutch years, the slave ports, Bailundo and Viye, Moçâmedes, Lubango, the Benguela Railway, Huambo, Mandume, 1961, independence and Quifangondo, Cuito Cuanavale, Huambo's siege, Luena 2002 and the Lobito Corridor.
- **Validate:** Angola is a nineteenth row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, Soyo leaves Kongo in 1641, Benguela from 1617, Luanda outside Portuguese Angola in 1641–48, Kabasa, Massangano and Pungo a Ndongo on the right side of the Ndongo–Portugal line, Kasanje west of the Kwango, `angola-coast` dropped, and no overlap with each other, the Portuguese Empire, Lunda, the Yaka, Luba or Kuba, 1380–1815). `check-inland-africa.js` accepts the pack's Kongo; Day 84 assertions in `check-overlay-lifespan.js`.
- **Honest caveats:**
  - Pieces are today's provinces cut on straight lines, not historical borders. These states ruled through tribute, titles and vassal sobas; Ndongo's and Matamba's outlines in particular are guesses, and Bailundo's and Viye's founding dates (about 1700 and the early 18th century) are traditions.
  - Not drawn: Cabinda's kingdoms (Ngoyo, Kakongo; Loango waits for the Congo-Brazzaville pack), the Dembos lords and Mbwila between Kongo and Ndongo, Kisama and Libolo south of the Kwanza, Kongo's eastern marches toward the Kwango, Wambu, Ciyaka and the other Ovimbundu kingdoms, the Portuguese inland posts (Ambaca, Caconda), the Chokwe, and the south (the Kwanyama, Nyaneka and Herero peoples, left to the peoples layer). Post-1815 states and the colonial conquest are timeline items and pins.
  - Kongo is drawn whole through the civil wars of 1665–1709, when rival houses split it; Benguela is kept Portuguese during the Dutch years; Ndongo's coast before 1576 includes Luanda, whose island was Kongo's.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-99/ (globe: https://theeverythingtimeline.com/pr-preview/pr-99/?view=globe&year=1650&at=-9.5,15.5,1.2&fullscreen=1).

- **Next:** Cameroon (pack 4: Timeline + Globe) — shipped Day 85.

#### Day 85 — Pack 4 Central Africa: Cameroon (Timeline + Globe) — done (merged, PR #100)

Cameroon had no country timeline, and on the globe before 1815 only the Day 58 Kanem–Bornu rings (which spilled south over the Mandara Mountains), the Bantu peoples bands and a Cameroon / Congo fringe presence. Nothing showed Mandara, Bamum, Nso or the Duala of the Wouri. From 1815 the nations layer takes over (Cameroon itself only from German Kamerun in 1884). Cameroon is the third country of pack 4 (Central Africa).

- **Timeline:** 18 sourced items (Shum Laka and forest foragers, the Bantu homeland, the Sao, Bamum, Nso and the Grassfields fondoms, the Kotoko city-states, Mandara, the Portuguese name, the Duala, the slave trade, the Adamawa Emirate, German Kamerun, King Njoya and the Bamum script, the French and British mandates, the UPC, independence and reunification, Ahidjo, and Cameroon under Biya).
- **Globe (to 1815):** 4 polities on 4 Natural Earth province pieces (Mandara Mountains, Bamum’s Noun highlands, Nso’s Bui, the Wouri estuary), clipped to the globe’s Cameroon land (shape 244) and simplified as one coverage. Kanem–Bornu is not replaced (its centre is in Chad and Nigeria); its 1390, 1500, 1600 and 1800 rings are trimmed off the Mandara Mountains so Mandara can be drawn as a neighbour. The Logone floodplain stays in the Bornu fill; Kotoko is a timeline item with pins, not a second overlapping outline. The Adamawa Emirate is timeline-only: most of its Cameroon lamidates were founded after 1815.
- **Pieces: 4 of 10** Natural Earth 1:10m regions, cut on straight lines into historical regions. Generator: et-tools day85-pieces.py (outside the repo).
- **Cities / pins:** 11 cities (Foumban, Douala, Mora, Garoua, Kumbo, Ngaoundéré, Limbe/Victoria, Yaoundé, Buea, Bamenda, Maroua); pins on the new timeline.
- **Validate:** Cameroon is a twentieth row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, Maroua / Bafoussam / Bamenda / Fundong / Edéa outside the tight pieces, Mora and Doulo outside the trimmed Bornu rings at keyframe years, and no overlap with each other or Sokoto every 5 years from 1390 to 1815; Kanem–Bornu is checked with notOver at 1500 and 1600 rather than the 5-year grid, because the schematic morph between trimmed rings can briefly brush the mountains). Day 85 assertions in `check-overlay-lifespan.js`.
- **Honesty:** pieces are regions, not surveyed borders. The 1394 Bamum (and sometimes Nso) founding year is Sultan Njoya’s reconstructed chronology. The Duala were lineage towns, not a territorial kingdom. Shum Laka dates are radiocarbon ranges. Kanem–Bornu is trimmed off the Mandara Mountains at its 1390, 1500, 1600 and 1800 keyframes; the schematic morph between those rings can briefly brush the mountains.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-100/ (globe: https://theeverythingtimeline.com/pr-preview/pr-100/?view=globe&year=1800&at=7.2,12.3,0.5&fullscreen=1).
- **Next:** Chad (pack 4: Kanem–Bornu redrawn, Timeline + Globe) — shipped Day 86.



#### Day 86 — Pack 4 Central Africa: Chad (Timeline + Globe) — merged #101

Chad had no country timeline, and on the globe before 1815 only the Day 58 Kanem–Bornu rings (trimmed off the Mandara Mountains by Day 85, but still a schematic blob). Nothing showed Bagirmi or Wadai. From 1815 the nations layer takes over (French Chad only from 1900). Chad is the fourth country of pack 4 (Central Africa) and completes the pack once this PR merges.

- **Timeline:** 18 sourced items (first peoples of the Lake Chad basin, the Sao, the Kanem Empire, the move to Bornu, Ngazargamu and the retaking of Kanem, Idris Alooma, the Kotoko city-states, Bagirmi, Wadai, el-Kanemi and Kukawa, the Tubu of Tibesti, Borkou and Ennedi, Rabih az-Zubayr, French Chad, independence and Tombalbaye, the civil war after 1975, Habré, Idriss Déby, and the transitional years after 2021).
- **Globe (to 1815):** 3 polities, 34 keyframes, on 12 Natural Earth province pieces (Kanem, western Barh El Gazel, Lac, western Hadjer-Lamis, Bagirmi, Wadai, northern Borno, eastern Yobe, southern Diffa, the Logone floodplain, plus boxed Kawar and Fezzan at the 1250 peak), clipped to the globe’s Chad, Nigeria, Niger, Cameroon and Libya land (shapes 243, 250, 260, 244, 206) and simplified as one coverage. `kanem-bornu` replaces the Day 58 ring by id (same id, colour and civilisation link). Kanem and Bornu are separate regions, so the 1380 move does not morph one outline across the lake. Bornu itself is several regions (Nigerian Borno/Yobe, Diffa, and, from 1500, the Logone and the lower Chari), because pieces clipped to different country lands do not share vertices at the modern border. The Mandara Mountains stay out of Bornu (Day 85); the Logone floodplain stays in. Sao, Kotoko and the Tubu north are timeline items with pins, not overlapping outlines.
- **Pieces: 12** Natural Earth 1:10m provinces, cut on straight lines into historical regions. The Logone piece is fitted to the Day 85 Mandara ring without changing it. Generator: et-tools day86-pieces.py (outside the repo).
- **Cities / pins:** 9 cities (Njimi, Massenya, Ouara, Kukawa, Abéché, N’Djamena / Fort-Lamy, Sarh / Fort-Archambault, Moundou, Faya-Largeau; Ngazargamu already existed); pins on the new timeline.
- **Validate:** Chad is a twenty-first row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, Fezzan and Kawar only at 1250, Kanem absent at 1390 and 1800, Mora / Doulo / Maroua / Massenya / Ouara outside the right shapes, and no overlap with each other, Mandara, Sokoto or the Hausa states every 5 years from 1390 to 1815). `check-inland-africa.js` accepts the pack’s Kanem–Bornu; Day 86 assertions in `check-overlay-lifespan.js`. Day 85’s Cameroon hook still proves Mora and Doulo are outside Bornu, without writing back the old schematic trims.
- **Honesty:** pieces are regions, not surveyed borders. Njimi has not been securely identified (the pin is at the Tié cluster east of Mao, the usual tentative site). The 1522 Bagirmi and 1635 Wadai founding years are the usual traditional / chronicle dates. Kawar and the Fezzan in the 13th century were almost certainly a hold on oases and routes, not a solid province. 18th-century Wadai campaigns reached farther than the Ouaddaï core drawn here. The north (Tibesti, Borkou, Ennedi) is not drawn as a pre-1815 state.
- **Preview:** _this PR._
- **Next:** Serbia (pack 5, Southeast Europe: Timeline + Globe) — shipped Day 87.




#### Day 87 — Pack 5 Southeast Europe: Serbia (Timeline + Globe) — merged #102

Serbia had no country timeline, and on the globe before 1815 the interior Balkans were empty after the Byzantine schematic faded (last keyframe 1025). The Ottoman Balkans ring covers Serbia at its 16th–17th-century height and withdraws east of it by 1800. Nothing showed Raška, the Nemanjić state, Dušan’s empire, Moravian Serbia, the Despotate, the Habsburg Kingdom of Serbia (1718–1739) or Revolutionary Serbia (1804–1813). From 1815 the nations layer already draws the autonomous Principality of Serbia (id `serbia`), so this pack uses other ids and stops in 1813. Serbia is the first country of pack 5 (Southeast Europe).

- **Timeline:** 18 sourced items (Vinča culture, Roman Singidunum and Sirmium, Slavic settlement, the first Serbian principality, Raška, Stefan Nemanja and the Grand Principality, the Nemanjić kingdom, Dušan’s empire, Moravian Serbia and Kosovo, the Despotate, Ottoman Serbia, Habsburg interludes, the First Serbian Uprising, the Second Uprising and the autonomous principality, independence and the Kingdom, Yugoslavia, the 1990s wars and Kosovo, and the Republic of Serbia).
- **Globe (to 1815):** 3 polities, on 26 Natural Earth province pieces (18 districts of Serbia south of the Sava and Danube — not Vojvodina — plus Kosovo, Zeta without the Venetian Bay of Kotor, Skopje and the rest of North Macedonia, northern Albania, and at the 1348 peak Epirus, Greek western Macedonia and Thessaly), clipped to the globe’s land (shapes 101, 106, 105, 109, 119, 132) and simplified as one coverage. `medieval-serbia` (1166–1459) grows from Nemanja’s Raška through the kingdom, Dušan’s empire (Skopje 1282, Macedonia and northern Albania 1346, Epirus and Thessaly 1348) and then shrinks to Lazar’s Moravian Serbia and the Lazarević–Branković despotate (Belgrade only 1403–1427). `habsburg-serbia` is the 1718–1739 crown land. `revolutionary-serbia` is 1804–1813; the Second Uprising of 1815 is the origin of the nations layer’s principality, not a second outline.
- **Pieces: 26** Natural Earth 1:10m provinces, grouped as historical regions. Generator: et-tools day87-pieces.py (outside the repo).
- **Cities / pins:** 13 cities (Vinča, Sirmium / Sremska Mitrovica, Ras, Novi Pazar, Prizren, Peć, Kruševac, Smederevo, Niš, Kragujevac, Novi Sad; Belgrade and Skopje already existed); 47 pins on the new timeline.
- **Validate:** Serbia is a twenty-second row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, Epirus and Thessaly only at 1348, Skopje from 1282, Belgrade not in 1166 or 1430, Niš and Novi Pazar outside Habsburg and revolutionary shapes, Ottoman no longer over Belgrade in 1718–1739, and no overlap of the pack’s shapes every 5 years from 1166 to 1813). Day 87 assertions in `check-overlay-lifespan.js`. The Ottoman 1683 Balkans ring is holed for 1718–1739 and closed in 1740.
- **Honesty:** pieces are regions, not surveyed borders. The 1348 peak does not include Thessaloniki (never taken). After 1371 the empire split; the shape follows Lazar and the later despotate, not the Balšići or a still-imperial whole. The 1718 southern line is today’s districts, not a surveyed Passarowitz border. Vojvodina is not drawn as this kingdom (it was Habsburg, but separate). Revolutionary Serbia ends in 1813; 1815 belongs to the nations layer. There is no First Bulgarian Empire or Kingdom of Hungary overlay to trim yet; Byzantine is already off before 1166.
- **Preview:** _this PR._
- **Next:** Bulgaria (pack 5, Southeast Europe: Timeline + Globe) — shipped Day 88.




#### Day 88 — Pack 5 Southeast Europe: Bulgaria (Timeline + Globe) — merged #104

Bulgaria had no country timeline, and on the globe before 1815 the schematic Byzantine rectangle (keyframes 565, 800, 1025) painted over the whole country from the 6th century to the mid-11th, so the First Bulgarian Empire was invisible. Nothing showed the Second Bulgarian Empire or the Tsardom of Vidin; the Ottoman Balkans ring only reaches Bulgaria in the later 15th century. From 1878 the nations layer draws the Principality of Bulgaria (id `bulgaria`), so this pack uses other ids and stops in 1396. Bulgaria is the second country of pack 5 (Southeast Europe), stacked on Serbia (#102).

- **Timeline:** 19 sourced items (the Varna necropolis, Thracians and the Odrysian kingdom, Roman Moesia and Thrace, Slavs and Bulgars, the founding of the First Empire, Krum and Omurtag, Christianisation and the Slavic letters, Simeon the Great, Peter I and Samuel to 1018, Byzantine rule, the Second Empire, Ivan Asen II, the Mongols and the divided tsardom, the Ottoman conquest, Ottoman Bulgaria, the National Revival, Liberation and the Tsardom, the People’s Republic, and the Republic of Bulgaria).
- **Globe (to 1815):** 3 polities. `first-bulgarian-empire` (681–1018, 17 steps): Asparukh’s Moesia and northern Dobruja, Zagore (705), Krum’s Serdica, Vidin, Wallachia and the Timok (809) and the coast (812), Presian’s Plovdiv, Belgrade, the Morava and Macedonia (842), Simeon’s peak with the Rhodopes, Albania, western Macedonia and Epirus (917–927), Serbia and Kosovo (924–933), Samuel’s western realm after 971, his recovery of the north-east and Thessaly (986–1000), and the losses of 1001 and 1003. `second-bulgarian-empire` (1185–1393, 16 steps): the Tarnovo core, Kaloyan’s gains (1203: Varna, Sofia, Zagore, Belgrade–Braničevo–Timok, Skopje and Macedonia), Ivan Asen II’s peak after Klokotnitsa (1230: Plovdiv, the Rhodopes, Burgas, Aegean Thrace, western Macedonia, Albania), the 1246 losses, Velbazhd (1330), the Rhodope towns (1344), the split of 1356 and the Ottoman conquest (Plovdiv 1364, Sofia 1385, the north-east 1388, Tarnovo 1393). `tsardom-of-vidin` (1356–1396). 69 keyframes in all.
- **Pieces: 16 new** Natural Earth 1:10m provinces grouped as historical regions (Bulgaria’s 28 oblasts as 12 regions; Oltenia, Muntenia and northern Dobruja in Romania; Greek eastern Macedonia and Thrace), clipped to the globe’s land (shapes 128, 124, 132), simplified as one coverage and cut back from the Day 87 pieces; **25 Serbia-pack pieces reused unchanged** (Morava districts, Kosovo, North Macedonia, northern Albania, Epirus, western Macedonia, Thessaly). Generators: et-tools day88-pieces.py, day88-pack.py, day88-timeline.py (outside the repo).
- **Trim:** the Byzantine 800 keyframe is replaced by one-year steps (680–1019) whose `byzantine-core` ring is the same rectangle minus the First Empire (buffered 0.05°, simplified); 11 precomputed rings, identical rings shared so nothing morphs between steps. The full rectangle returns in 1019. `applyBulgariaShapeFixes` throws if the 800 ring it was computed from ever changes.
- **Cities / pins:** 11 cities (Pliska, Preslav, Tarnovo, Vidin, Silistra, Ruse, Nesebar, Kyustendil, Ohrid, Prespa, Shumen; Sofia, Plovdiv, Varna and Adrianople already existed); 61 pins on the new timeline.
- **Validate:** Bulgaria is a twenty-third row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, Wallachia from 809, Kosovo only 924–1018, Aegean Thrace and Albania only 1230–1245, Thessaly only 986–1000, Byzantine not over Pliska, Serdica, Plovdiv, Preslav, Sofia or Kyustendil in Bulgarian years, Thessaloniki, Constantinople and Adrianople outside the empires, and no overlap with Byzantium, medieval Serbia or the Avars every 5 years from 681 to 1396). Day 88 assertions in `check-overlay-lifespan.js`. The checker now land-checks identical rings once (a step’s y−1 and y keyframes), which keeps it at about a minute for this pack.
- **Honesty:** pieces are regions, not surveyed borders. Rule north of the Danube (Wallachia, 809–970) and in Albania, Epirus and western Macedonia is the most uncertain part; Thessaloniki, the Thracian coast and Adrianople stay out. Krum’s 811–813 sieges and Simeon’s raids to the Gulf of Corinth are pins, not shapes. Sofia (taken 1195) is folded into the 1203 step; the Despotate of Dobruja (c. 1346–1411) is not drawn, so Varna and Dobruja are blank from 1356; the Hungarian occupation of Vidin (1365–1369) is not drawn as a gap. Between 1396 and the Ottoman ring’s arrival (later 15th century) Bulgaria is empty on the globe. The schematic Mongol 1241 steppe ring touches northern Dobruja for a few years around 1241 (not trimmed).
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-104/ (merged).
- **Next:** Romania (pack 5, Southeast Europe: Timeline + Globe) — shipped Day 89.

#### Day 89 — Pack 5 Southeast Europe: Romania (Timeline + Globe) — merged #105

Romania had no country timeline. On the globe before 1815 nothing showed Dacia, Wallachia, Moldavia or the Principality of Transylvania; instead the schematic Roman `mediterranean` ring painted all of modern Romania (and Moldavia) from about 50 to 395, and the Ottoman `anatolia-balkans` ring swept over Wallachia, Moldavia and Transylvania as direct Ottoman land from the late 15th century. From 1815 the nations layer draws the Danubian Principalities as `romania`, so this pack uses other ids and stops in 1813. Romania is the third country of pack 5 (Southeast Europe), stacked on Bulgaria (#104).

- **Timeline:** 19 sourced items (Cucuteni–Trypillia, the Getae, Burebista, Decebalus and Trajan’s wars, Roman Dacia, the migration centuries, medieval Transylvania, the founding of Wallachia, the founding of Moldavia, the Despotate of Dobruja, Vlad III, Stephen the Great, the Principality of Transylvania, Michael the Brave, the Phanariot century, the union of the principalities, the Kingdom of Romania, the communist years and Romania since 1989), lazy-loaded from `data/countries/romania.json`; every Wikipedia source checked (HTTP 200).
- **Globe (to 1815):** 5 polities, 84 keyframes. `dacian-kingdom` (c. 82 BCE–105, conjectural): Burebista’s peak (c. 60 BCE, Banat to the Dniester and down the coast), the Sarmizegetusa core after 44 BCE, Decebalus’s kingdom (87–101) and its losses after 102. `despotate-of-dobruja` (1356–1388, conjectural): all of Dobruja from Varna to the Danube delta. `principality-of-wallachia` (1310–1813): Basarab’s Argeș core, Posada (1330), Mircea’s Dobruja (1390–1417), and the Ottoman-tributary principality. `principality-of-moldavia` (1359–1813): Bogdan’s north with Bukovina, the push to the sea and Bessarabia (1392), Bukovina lost to the Habsburgs (1775) and Bessarabia to Russia (1812). `principality-of-transylvania` (1570–1711): Transylvania and the Partium, Habsburg from 1691. Michael the Brave’s union (1599–1600) is shown by name on all three principalities.
- **Pieces: 14 new** Natural Earth 1:10m provinces grouped as historical regions (the Banat, Crișana, Maramureș, Sălaj–Cluj, Hunedoara–Alba, Sibiu, the Burzenland, the Székely land, Bistrița, Suceava, central and southern Moldavia, Bessarabia, northern Bukovina), clipped to the globe’s land (shapes 124, 72, 123), simplified as one coverage and cut back from the Day 87 and 88 pieces; **Oltenia, Muntenia, northern Dobruja and Varna reused unchanged** from the Bulgaria pack. Generators: et-tools day89-pieces.py, day89-pack.py, day89-morphs.mjs, day89-timeline.py (outside the repo).
- **Trim:** the Roman ring (70–395) and the Ottoman ring (1475–1799) are replaced by held one-year steps whose ring is the entity’s own morph at that year minus the lands north of the Danube (buffered 0.1°, simplified 0.06°); held rings and holes do not morph, so no edge sweeps over the pack. Rome stays off free Dacia until 105, draws Roman Dacia (the Banat, Oltenia and Transylvania; not the plain or Moldavia) from 106 to 271 and stops at the Danube after; the Roman Empire now links the Roman Dacia timeline item. The Ottoman ring keeps the Banat and Dobruja and stays off Wallachia, Moldavia, Transylvania and the Partium. `applyRomaniaShapeFixes` throws if a source ring changes (checksums). The old Ottoman mid-lerp test (1520–1600 at 1560) now checks 1800–1900 at 1850.
- **Cities / pins:** 16 cities (Sarmizegetusa Regia, Ulpia Traiana, Apulum/Alba Iulia, Napoca/Cluj, Drobeta, Curtea de Argeș, Câmpulung, Târgoviște, Baia, Suceava, Iași, Brașov, Sibiu, Timișoara, Craiova, Kaliakra; Bucharest, Chișinău, Histria and Constanța already existed); 71 pins on the new timeline.
- **Validate:** Romania is a twenty-fourth row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, Bessarabia and Bukovina by date, the Ottoman and Roman rings not over Bucharest, Iași, Suceava, Alba Iulia or Sarmizegetusa in the principalities’ years, and no overlap with Rome, the Ottomans, Byzantium, the Bulgarian empires, Vidin, the Avars, Kievan Rus’, the Mongols or medieval Serbia every 5 years from 82 BCE to 1813). Day 89 assertions in `check-overlay-lifespan.js`.
- **Honesty:** pieces are regions, not surveyed borders. Burebista’s middle-Danube wars and the coast south of Dionysopolis are not drawn, and 44 BCE–87 CE is a guess. The plain held from Moesia Inferior in 106–117 is not drawn, and the withdrawal is drawn at 271 (it may have run to c. 275). The despotate is drawn from 1356 (Balik ruled from c. 1346) and over all of Dobruja; Ivanko’s later rule (1393–1399) under Ottoman pressure is not drawn, and Dobruja is blank 1388–1390 and from 1417 until the Ottoman ring arrives. The Budjak coast (Kilia, Cetatea Albă) and Hotin are not drawn; Tighina, the Wallachian Danube rayas and Oradea’s Ottoman years (1660–1692) are not cut out; Russian occupations are not drawn. Inside the held windows Roman and Ottoman growth is stepwise rather than smooth.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-105/
- **Next:** Croatia (pack 5, Southeast Europe: Timeline + Globe) — shipped Day 90.

#### Day 90 — Pack 5 Southeast Europe: Croatia (Timeline + Globe) — merged #106

Croatia had no country timeline. On the globe before 1815 nothing showed the Croatian duchy and kingdom, the union with Hungary, Habsburg Croatia and Slavonia, the Military Frontier, the Republic of Ragusa or the Illyrian Provinces. Instead Venice’s schematic `dalmatia` region (a six-point blob, keyframes 1200 and 1500) painted the Dalmatian hinterland, Lika and western Bosnia as Venetian from the 10th century to the 1660s, and the Ottoman `anatolia-balkans` ring painted Split, Šibenik, Hvar and Dubrovnik as Ottoman land from 1580/1650 to the 1750s. The nations layer draws Croatia (id `croatia`) only from 1991, so this pack uses other ids and stops in 1813. Croatia is the fourth country of pack 5 (Southeast Europe), stacked on Romania (#105).

- **Timeline:** 20 sourced items (Krapina and Vučedol, the Illyrians and Greek islands, Roman Dalmatia and Pannonia, the coming of the Croats, the duchies, the kingdom, the union with Hungary, the Republic of Ragusa, Venetian Dalmatia, the Ottoman wars, the Military Frontier, Habsburg Croatia and Slavonia, the Illyrian Provinces, the national revival and 1848, Croatia-Slavonia in Austria-Hungary, the Kingdom of Yugoslavia, the Second World War, socialist Croatia, independence and the Homeland War, modern Croatia), lazy-loaded from `data/countries/croatia.json`; every Wikipedia source checked (HTTP 200).
- **Globe (to 1815):** 5 polities, 68 keyframes. `kingdom-of-croatia` (879–1101, conjectural): Branimir’s Dalmatian Croatia, Tomislav’s union with Pannonian Croatia (925), Slavonia lost to Ladislaus I (1091). `kingdom-of-croatia-and-slavonia` (1102–1813): the union with Hungary, Zadar sold to Venice (1409) and the coastal towns lost (1420), Knin (1522), Osijek and Syrmia (1526), Lika (1527) and Klis and Slavonia (1537) lost to the Ottomans, Habsburg from Cetin (1527), the Karlovac and Varaždin generalates of the Military Frontier (1579), Slavonia and Lika regained at Karlowitz (1699), and everything south of the Sava lost to France (1809). `republic-of-ragusa` (1358–1808): the Dubrovnik exclave with Pelješac and Konavle. `venetian-dalmatia` (1409–1797): Zadar, then the coastal strip of Šibenik, Trogir and Split (1420), then the acquisto nuovo inland with Makarska (1699). `illyrian-provinces` (1809–1813): Carniola, Istria, Croatia south of the Sava, Dalmatia and Ragusa.
- **Pieces: 20 new** Natural Earth 1:10m provinces grouped as historical regions (Zagreb, Varaždin, Križevci–Bjelovar, western Slavonia, Osijek, Syrmia, Sisak, Karlovac, Rijeka, Lika, Istria; Zadar, Šibenik-Knin and Split-Dalmatia each split into a coastal strip and a hinterland, Makarska; Ragusa; Slovenia’s Carniola and Littoral), clipped to the globe’s land (shapes 108, 107, 93) and simplified as one coverage.
- **Trim:** Venice’s schematic `dalmatia` region is dropped. The Day 89 Ottoman held steps (1475–1799) are rebuilt with 1683–1717 split at Karlowitz (1699) and cut back from the pack’s shapes in each step and from the open Adriatic (buffered 0.05°, simplified 0.03°): Ragusa, the Venetian towns and, after 1699, Slavonia, Lika and the Dalmatian hinterland are off the Ottoman ring; before 1699 it keeps Slavonia and Knin. The Byzantine 1019/1025 box is notched east round Osijek’s Danube bank.
- **Cities / pins:** 15 cities (Salona, Zadar, Pula, Nin, Knin, Biograd, Šibenik, Trogir, Osijek, Sisak, Varaždin, Karlovac, Senj, Rijeka, Vukovar; Zagreb, Split, Dubrovnik and Ljubljana already existed); 55 pins on the new timeline.
- **Validate:** Croatia is a twenty-fifth row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, Pannonia only 925–1090, Hungarian Dalmatia only to 1420, Klis only to 1537, the frontier generalates from 1579, Venice’s `dalmatia` region gone, the Ottoman ring off Ragusa, Sinj, Knin, Osijek and Požega in the Venetian and Habsburg years, Byzantium off eastern Slavonia, and no overlap with Rome, the Ottomans, Byzantium, Venice, the Avars, the Franks, the Mongols, the Serbian and Bulgarian states every 5 years from 879 to 1813; the 1809 fade-out remnants of the Rijeka and Karlovac regions are listed). Day 90 assertions in `check-overlay-lifespan.js`.
- **Honesty:** pieces are regions, not surveyed borders. The Byzantine Dalmatian towns are inside the kingdom’s coastal pieces from 879 (they came under the kings around 1069); Pagania, Istria and the Croatian lands in western Bosnia are not drawn, and Slavonia after 1091 is blank (no Hungary overlay). Zadar (Venetian 1202–1358) stays in the Hungarian Dalmatia piece until 1409; Senj and the Uskok coast are dropped with Lika in 1527; the Ottoman-held lands of 1522–1699 are blank where the Ottoman ring doesn’t reach, and its Slavonia edge holds to 1698 (reconquest 1687–1691). Venetian Dalmatia is a 0.13° coastal strip without the islands; Klis (1648) and Omiš (1444) are inside it from 1420, Imotski is folded into 1699, and Austrian (1797–1805) and Napoleonic Italian (1806–1809) Dalmatia are not drawn. Ragusa includes Konavle from 1358 (bought 1419–1427). The Illyrian Provinces leave out Trieste, western Carinthia and Kotor. Međimurje (Hungarian) is never drawn. The simplified modern Croatia shape leaves out the Dubrovnik exclave (the pack clips Ragusa to an older shape instead).
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-106/
- **Next:** Albania (pack 5, Southeast Europe: Timeline + Globe) — shipped Day 91.

#### Day 91 — Pack 5 Southeast Europe: Albania (Timeline + Globe) — merged #107

Albania had no country timeline. On the globe before 1815 the Albanian lands were drawn only by the big rings passing over them (Rome, Byzantium to 1025, the Bulgarian and Serbian packs’ northern Albania, the Ottoman Balkans ring from 1520 to the 1770s); nothing showed the Illyrian kingdom, Arbanon, the Angevin kingdom, Venetian Albania, Skanderbeg’s League of Lezhë or the Bushati and Ali Pasha pashaliks, and the Roman Republic’s Illyricum grew over Gentius’s kingdom from 191 BCE. The nations layer draws Albania (id `albania`) only from 1913, so this pack uses other ids and stops in 1813. Albania is the fifth country of pack 5 (Southeast Europe), stacked on Croatia (#106).

- **Timeline:** 20 sourced items (early farmers and Maliq, the Greek colonies, the Illyrian kingdom, Roman Illyricum and the Via Egnatia, Byzantine Dyrrachium, Arbanon, the Angevin kingdom, Dušan and the Albanian lords, Venetian Albania, the Ottoman conquest, Skanderbeg and the League of Lezhë, Ottoman Albania and the Arbëreshë, the Bushati pashalik, Ali Pasha, the national awakening, independence, Zog, the occupation, Hoxha’s republic, the modern republic), lazy-loaded from `data/countries/albania.json`; every Wikipedia source checked (HTTP 200).
- **Globe (to 1815):** 8 polities, 90 keyframes. `illyrian-kingdom` (250–169 BCE, conjectural): Scodra, Lissus and Zeta under Agron, Teuta and Gentius. `principality-of-arbanon` (1190–1256, conjectural): the Krujë hinterland and Tirana. `angevin-kingdom-of-albania` (1272–1294, conjectural): Durrës, Arbanon and the coast to Butrint (1272), cut to Durrës, Krujë and Vlorë (1274), Kanina alone (1288–1294). `duchy-of-durazzo` (1304–1368, approximate): the restored Angevin kingdom at Durrës under Philip of Taranto and the dukes of Durazzo, to Karl Thopia’s conquest; nothing Angevin is drawn 1295–1303. `venetian-albania` (1392–1501, approximate): Durazzo (1392), Alessio (1393), Scutari (1396), a Krujë garrison (1468–1478), Durazzo alone from 1479. `league-of-lezhe` (1444–1478, conjectural): Krujë, Mat and Dibër, Mirdita and Kukës, Tirana and Elbasan (to 1466), the highlands only after Skanderbeg’s death. `pashalik-of-scutari` (1757–1813, conjectural): Shkodër and Lezhë, with Kukës and Dibër from 1775 and Krujë, Durrës and Tirana in 1785–1795. `pashalik-of-yanina` (1787–1813, approximate): Thessaly (1787), Epirus (1788), Gjirokastër county (1789), Berat and Fier (1809), Vlorë (1810).
- **Pieces: 15 new** Natural Earth 1:10m counties (Shkodër, Lezhë and Durrës each split into coast and hinterland at a meridian) clipped to the globe’s land (shape 119) and fitted to the Serbia pack’s `N_ALBANIA`, `ZETA`, `KOSOVO`, `MACEDONIA`, `EPIRUS` and `W_MACEDONIA` (the six northern pieces add up to `N_ALBANIA` exactly); `ZETA`, `EPIRUS` and `THESSALY` reused.
- **Trim:** the Roman Republic’s -191 keyframe is held to -168, so Illyricum appears at Pydna. After the Croatia fixes, the Ottoman held steps 1740–1759 (split at 1757), 1760–1779 and 1780–1799 (split at 1787) are cut back from the pashaliks of Scutari and Yanina and the open sea off the coast (buffered 0.05°, simplified 0.03°), and 1800–1813 becomes a held step cut off Ali Pasha’s Thessaly, with the morphed ring restored at 1814.
- **Cities / pins:** 14 cities (Durrës, Apollonia, Butrint, Shkodër, Lezhë, Krujë, Berat, Vlorë, Elbasan, Gjirokastër, Korçë, Ioannina, Ulcinj, Tepelenë; Tirana and Ohrid already existed); 54 pins on the new timeline.
- **Validate:** Albania is a twenty-sixth row in `scripts/check-country-packs.js` (land, rings, sources, capitals inside, who is on / gone at sample years, the Angevin Durazzo and Vlorë regions by date, Venetian Scutari only 1396–1478 and the Krujë garrison 1468–1478, Yanina’s Epirus from 1788 and southern Albania from 1789, Illyricum off Lissus and Tirana before Pydna, the Ottoman ring off Shkodër, Tirana, Ioannina, Trikala and Larissa in the pashaliks’ years, and no overlap with Rome, Epirus, the Ottomans, Byzantium, Venice, the Serbian and Bulgarian states, Ragusa, Venetian Dalmatia, the Illyrian Provinces, the Avars or the Mongols every 5 years from 250 BCE to 1813). Day 91 assertions in `check-overlay-lifespan.js`; the Ottoman mid-morph sample now brackets 1814–1900.
- **Honesty:** pieces are regions, not surveyed borders. The Illyrian kingdom leaves out the Neretva homeland, Rhizon on the Bay of Kotor and Teuta’s conquests, and is held 250–169 BCE. Arbanon is held 1190–1256 though it lost its independence about 1216; Durrës and the Mat valley are not drawn. The Angevin kingdom’s short losses of Durrës before 1304, Corfu and the 1376–1383 return are not drawn. Venetian Albania leaves out Ulcinj, Bar, Budva and the Bay of Kotor. The League is drawn as its lords’ counties (Berat and the Muzaka lands and Ottoman-held towns inside it are not). The Ottoman conquest before 1520 (the Sanjak of Albania from 1417, Berat, Gjirokastër, Elbasan) is not drawn, because the Ottoman ring reaches Albania only from 1520; the Thopia, Balšić, Muzaka and Zenebishi lords and Dušan’s southern Albania are timeline items and pins. The pashaliks’ Kosovo, Montenegrin, Macedonian and Greek reaches beyond Epirus and Thessaly, the Pashalik of Berat (1774–1809) and Himara are not drawn; Gjirokastër county is Ali’s from 1789 although the town held out to 1811. Both pashaliks lasted past 1813 (1831, 1822).
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-107/
- **Next:** Greece refinement (pack 5, Southeast Europe: Timeline + Globe) — shipped Day 92.

#### Day 92 — Pack 5 Southeast Europe: Greece refinement (Timeline + Globe) — merged #108

Greece had a 7-item timeline (Day 1) and, since Day 56 (#62), the ancient Greek world on the globe (Minoan Crete to the Roman conquest). Between the Byzantine schematic’s last keyframe (1025) and the nations layer (`greece`, from 1832) almost nothing was drawn: no Latin states after the Fourth Crusade, no Despotate of Epirus or Byzantine Morea, no Venetian Crete or Ionian Islands, no Knights of Rhodes. Instead Venice’s schematic `crete-foothold` and `ionian-fringe` boxes stood in for its colonies, and the Ottoman `anatolia-balkans` ring painted Crete before 1669, Corfu, Rhodes before 1522 and the Venetian Morea as Ottoman land. This pack uses ids that don’t clash with `greece` and stops by 1813. Greece is the sixth and last country of pack 5 (Southeast Europe).

- **Timeline:** 7 → 36 items. The 7 Day 1 items are kept (now with sources; Ottoman Greece moved to its own category), and 29 new sourced items cover the Slavs and the themes, Athos and Basil II, the Normans and Komnenoi, the County Palatine of Cephalonia, the Fourth Crusade, Thessalonica, Achaea, Athens, Epirus, the Archipelago, Venetian Crete, Mystras and the Morea, the Knights of Rhodes, the civil wars and the Serbs, the Venetian Ionian Islands, the Ottoman conquest, the klephts and armatoloi, Preveza and Lepanto, the Cretan War, the Phanariots, the Venetian Morea, the Orlov revolt, Ali Pasha and Souli, Rigas Feraios, the Septinsular Republic, the Filiki Eteria, the rising of 1821, Missolonghi and Navarino, and Kapodistrias. New categories: Byzantine Greece, Frankish & Venetian Greece and Ottoman Greece. Every Wikipedia source checked (HTTP 200), lazy-loaded from `data/countries/greece.json`.
- **Globe (to 1815):** 13 polities, 179 keyframes. `latin-kingdom-of-thessalonica` (1204–1224, conjectural): Central Macedonia with Thessaly to 1211. `despotate-of-epirus` (1205–1337, conjectural): Epirus, Aetolia–Acarnania and Leucas, with Thessaly (1212–1229, 1241–1267), Corfu (1214–1258), western and Central Macedonia under Theodore (to 1229). `principality-of-achaea` (1205–1432, conjectural): Achaea, Elis and Messenia, the Morea to Monemvasia (1248), losing Laconia (1262), Arcadia (1320), Corinth (1358), then Elis and Patras to the Byzantine despots. `duchy-of-athens` (1205–1458, approximate): Attica and Boeotia, with Argos and Nauplia (1212–1310) and Catalan Neopatras (1319–1389). `venetian-negroponte` (1207–1540, approximate): Modon and Coron, Negroponte (1211–1469), Argos and Nauplia (1388–1540), Monemvasia (1464–1540). `despotate-of-the-morea` (1262–1460, conjectural): Mystras and Monemvasia, growing over Arcadia, Corinth, Elis, Achaea and Messenia (1433), cut back after 1458. `county-palatine-of-cephalonia` (1195–1479, conjectural): Cephalonia and Zakynthos, with Leucas (1362) and the Tocco Epirus (1411–1429). `knights-hospitaller-rhodes` (1310–1522, approximate): Rhodes, Kos and Kalymnos. `duchy-of-the-archipelago` (1207–1566, approximate): Naxos, Paros, Milos, Ios and Andros. `venetian-crete` (1211–1669, approximate): all Crete, the east only from Canea’s fall (1645). `venetian-ionian-islands` (1363–1797, approximate): Cerigo (1363), Corfu (1386), Zante (1485), Cephalonia (1500), Santa Maura (1684), Cerigo lost 1715–1717. `venetian-morea` (1685–1715, approximate): Coron (1685), Messenia and Nauplia (1686), the whole Morea (1687), Monemvasia (1690). `septinsular-republic` (1800–1807, approximate): the seven islands.
- **Pieces: 31 new** (the Peloponnese and Central Greece as historical regions, Modon–Coron and Monemvasia cut out, Central Macedonia, Euboea, the Ionian islands, Kythira, the Cyclades, Rhodes, Kos, Kalymnos, Crete split at 24.93°E) from the globe’s close-zoom Greece land and Natural Earth 1:10m; `EPIRUS`, `THESSALY` and `W_MACEDONIA` reused from the Serbia pack.
- **Trim:** Venice’s `crete-foothold` and `ionian-fringe` regions are dropped. After the Albania fixes, the Ottoman `anatolia-balkans` ring 1453–1813 is rebuilt as held steps (the 1453→1475 conquest morph in three-year steps; each held pair split where the pack changes) cut back from the pack’s shapes in each step and from the Ionian islands after 1797 (buffered 0.05°, simplified 0.03°). Cuts inside the ring are holes, so Rhodes (to 1522), the Cyclades (to 1566), Crete (to 1669 in the east), Corfu and the other Ionian islands, Nauplia and Monemvasia (to 1540) and the Venetian Morea (1685–1715) are off it. The 1814 keyframe and the 1814–1900 morph are unchanged.
- **Cities / pins:** 15 cities (Patras, Nauplia, Mystras, Monemvasia, Modon, Navarino, Tripolitsa, Candia, Canea, Zante, Naxos, Larissa, Lepanto, Missolonghi, Serres; Athens, Thessaloniki, Corinth, Arta, Chalcis, Corfu, Rhodes and Ioannina already existed); 54 pins on 32 of the timeline items (every new one).
- **Validate:** Greece is a twenty-seventh row in `scripts/check-country-packs.js` (fine land, rings, sources, capitals inside, who is on / gone at sample years, Thessalonica’s Thessaly only to 1211, Epirus’s Thessaly and Leucas by date, Achaea’s Laconia and Arcadia losses, Athens’s Argolis and Neopatras, Negroponte to 1469, Venetian west Crete to 1645, Cerigo 1715–1717, Venice’s two schematic regions gone, the Ottoman ring off Rhodes, Kos, Corfu, Monemvasia, Naxos, Candia, Canea, Cephalonia, Nauplia, Tripolitsa, Patras and Zante in their non-Ottoman years, and no overlap with Rome, Epirus, the Ottomans, Byzantium, Venice, the Serbian and Bulgarian states, the Albania pack, the ancient Greek states or the Mongols every 5 years from 1185 to 1813; the hand-over remnants of 1230 and 1320 and the Ottoman ring’s 1450 lead-in are listed). Holes now count in the planar overlap test. Day 92 assertions in `check-overlay-lifespan.js`.
- **Honesty:** pieces are regions, not surveyed borders. Byzantine Greece between 1025 and 1204, and the Byzantine (Nicaean, then Palaiologan) Macedonia and Thessaly after 1261, are not drawn; the Ottoman mainland before 1453 (Thessaly from 1393, Thessalonica 1387–1403 and from 1430) is not drawn either, because the Ottoman ring starts at 1453. Thessalonica is held whole to 1223 although Serres fell in 1221. Epirus is drawn without its Albanian coast (in the Albania pack) and ends at the Byzantine reconquest (1337); the Orsini restoration, the Serbian years (Serbia pack) and the Tocco despots are drawn only as the Cephalonia county’s Epirus (1411–1429), though Arta held out to 1449. Achaea’s baronies, Venetian Argos and Nauplia’s gaps, the Navarrese Company and the Catalan Duchy’s Thessalian fringe are simplified; Athens is drawn under Florence, Venice (1395–1402) and the Acciaioli alike. Venetian Tinos and Mykonos (to 1715), Genoese Chios and Lesbos, the Gattilusi, the smaller Archipelago lordships and Venice’s Cretan forts after 1669 (Souda, Spinalonga, Gramvousa) are not drawn; nor are the Russian, French and British Ionian occupations around 1797–1815 as separate shapes (the Ionian islands are left blank 1809–1813, and between Venice’s fall and the Republic they fade from one shape to the other). The Mani and Souli were never fully Ottoman, but they stay inside the ring.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-108/
- **Next:** South Asia pack 6 — Pakistan (Timeline + Globe) — shipped Day 93.

#### Day 93 — Pack 6 South Asia: Pakistan (Timeline + Globe) — merged #110

Pakistan had a 7-item Day 1 timeline without sources. On the globe before 1815 the Indus lands were drawn only where empires based elsewhere reached them: the Achaemenid, Macedonian, Indo-Greek and Kushan rings, the Kabul Shahis, Ghaznavids and Ghurids in the Punjab (the Afghanistan pack), the Mongol steppe ring, the Timurids, Mughal Kabul, the Durrani Empire and the edges of the schematic Maurya, Gupta, Delhi and Mughal `india-north` rings. Nothing showed the Indus Valley Civilisation, the kingdoms and emirates of Sindh and Multan, the Sindhi dynasties, the Mughal subahs of Lahore, Multan and Thatta, the Sikh misls or the Khanate of Kalat, and the Kabul Shahis’ 1001–1020 Punjab covered Ismaili Multan. The nations layer draws `pakistan`, Talpur `sindh` (1815–1843) and `kalat` (from 1815), so this pack uses other ids and stops by 1813. Pakistan is the first country of pack 6 (South Asia), stacked on Greece (#108).

- **Timeline:** 7 → 32 items. The 7 Day 1 items are kept (now with sources), and 25 new sourced items cover Mehrgarh, the Late Harappan cultures, Achaemenid Gandhara and Hindush, Alexander and the Mauryas, the Indo-Greeks, Scythians and Parthians, Kushan Gandhara, the Huns and Shahis, the Rai and Brahman kings of Sindh, Arab Sind, the emirates of Mansura and Multan, Ghaznavid Lahore, the Soomras, the Delhi Sultanate’s Multan and the Mongols, the Sammas, the Langahs, the Arghuns and Tarkhans, Babur and Sher Shah, Mughal Lahore, Multan and Thatta, the Khanate of Kalat, the Kalhoras, Nadir Shah, the Durranis and the misls, the Talpurs, Ranjit Singh’s Sikh Empire, the Muslim League and the 1971 war. New category: Sindh, Multan & Kalat. Every Wikipedia source checked (HTTP 200), lazy-loaded from `data/countries/pakistan.json`.
- **Globe (to 1815):** 18 polities, 126 keyframes. `indus-valley-civilisation` (2600–1700 BCE, conjectural): the Indus, Punjab and Ghaggar-Hakra plains and western Gujarat, only the north-east and Gujarat after 1900 BCE. `kingdom-of-sindh` (c. 489–712, conjectural): the Rai and Brahman kings’ Sindh and Multan. `caliphal-sind` (713–854, approximate). `habbari-emirate` (c. 854–1026, conjectural): Sindh from al-Mansura. `emirate-of-multan` (c. 855–1010, conjectural). `soomra-dynasty` (c. 1030–1351, conjectural): Sindh, lower Sindh only after 1205. `qabacha-multan` (1206–1228, approximate): Multan, Uch and upper Sindh. `delhi-sultanate-indus` (1228–1395, conjectural): Multan and upper Sindh, with the northern Punjab from 1270. `samma-sultanate` (c. 1351–1520, approximate): lower Sindh, upper Sindh 1461–1517. `langah-sultanate` (1445–1526, approximate). `arghun-tarkhan-sindh` (1518–1591, approximate): upper Sindh to 1574, lower Sindh from 1522. `mughal-punjab-babur` (1526–1540) and `mughal-indus-subahs` (1556–1752, approximate): Lahore with the Jalandhar doab and Multan, upper Sindh 1575–1700 and Thatta 1592–1736; between them `sur-empire-punjab` (1541–1554, approximate). `kalhora-sindh` (1701–1783, approximate), `talpur-sindh` (1783–1813, approximate), `sikh-misls` (1765–1799, conjectural): the northern Punjab and the Jalandhar doab. `khanate-of-kalat` (c. 1666–1813, conjectural): the Brahui highlands, with Makran from 1758.
- **Pieces: 10 new** Natural Earth 1:10m pieces: Sindh cut at 26.55°N, Balochistan cut into Makran and Kalat, the Day 77 `PUNJAB` split into the northern Punjab and Multan (the two add up to `PUNJAB`), and for the Harappan extent India’s Punjab, Haryana with Delhi, north-west Rajasthan and western Gujarat; noded with the Day 77 pieces.
- **Trims:** the Kabul Shahis’ `punjab` (1001–1020, Afghanistan pack) is redrawn as the northern Punjab, off Multan. The schematic `india-north` rings of the Delhi Sultanate (1300) and the Mughal Empire (1560, 1605, 1700), the Maratha `north-india-fringe` (1750) and the Mongol `eurasian-steppe` (1300) are cut back from the pack’s Punjab (a straight-sided notch round the overlap, buffered 0.3°, so the in-between morphs stay clear). The Maurya and Gupta rings needed no trim: nothing in the pack is drawn in their years where they reach the Punjab.
- **Cities / pins:** 18 cities (Mehrgarh, Dholavira, Kalibangan, Rakhigarhi, Aror, al-Mansura, Debal, Thatta, Hyderabad, Uch, Sehwan, Bhakkar, Shikarpur, Kalat, Quetta, Gwadar, Bahawalpur, Umarkot; Mohenjo-daro, Harappa, Lothal, Taxila, Lahore, Multan, Karachi, Peshawar and Islamabad already existed); 71 pins on all 32 timeline items.
- **Validate:** Pakistan is a twenty-eighth row in `scripts/check-country-packs.js` (rings, land, sources, 50 capitals and sites inside, who is on / gone at sample years, region changes by date, the Kabul Shahis off Multan and the four trimmed rings off Lahore, Amritsar, the doab and Attock, and no overlap with the 26 neighbouring empires and states every 5 years from 2605 BCE to 1813, with no exceptions). Day 93 assertions in `check-overlay-lifespan.js`.
- **Honesty:** pieces are modern provinces cut along straight lines, not historical borders. Not drawn: Indo-Scythian and Indo-Parthian kingdoms and the Alchon Huns as separate shapes; Lahore and the northern Punjab 1206–1269 (Qabacha, Yildiz and the Mongols contested it) and 1396–1525 (after Timur until the Mughals), and upper Sindh and Multan between the Delhi governors and the Sammas and Langahs; the Sur years in Sindh; Durrani Multan, Peshawar and the Derajat (1752–1818), Bahawalpur, Chitral, Gilgit and Baltistan; Quetta’s and Sibi’s changes of hands; and Harappan sites in Balochistan and Makran. The Talpur Mirs’ three branches are one shape; Karachi is drawn inside Sindh before 1795 although it was Kalat’s.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-110/
- **Next:** South Asia pack 6 — Bangladesh (Timeline + Globe) — shipped Day 94.

#### Day 94 — Pack 6 South Asia: Bangladesh (Timeline + Globe) — merged #111

Bangladesh had no country timeline. On the globe before 1815 Bengal was drawn only where empires based elsewhere reached it: the edges of the schematic Maurya, Gupta, Delhi and Mughal `india-north` and `india-central` rings, the Tibetan Empire’s ring over the Darjeeling hills and Bihar, Ava, Toungoo and Konbaung rings over Arakan, and British `india-north`, which grew over Bengal from 1700. Nothing showed Shashanka’s Gauda, Samatata, the Palas, Chandras, Varmans, Senas and Devas, Lakhnauti, the Bengal Sultanate, the Karranis, the Baro-Bhuiyans, Mughal Bengal, the Nawabs, Mrauk U Arakan, the Koch kingdom or Tripura. The nations layer draws `bangladesh` (from 1971), so this pack uses other ids and stops by 1813. Bangladesh is the second country of pack 6 (South Asia), stacked on Pakistan (#110). India’s Mauryan → Mughal refinement is left for its own pack.

- **Timeline:** new, 27 sourced items: Wari-Bateshwar and the Gangaridai, Pundranagara and the Mauryas, Gupta Bengal and Samatata, Shashanka, the Khadga kings, the Pala Empire, Somapura and the Buddhist universities, the Chandras, the Varmans and Senas, the Deva kings, Bakhtiyar Khalji and Lakhnauti, the Bengal Sultanate, Khan Jahan Ali’s Bagerhat, Arakan and Chittagong, Sher Shah and the Karranis, Isa Khan and the Baro-Bhuiyans, Mughal Dhaka, Cooch Behar and Tripura, the Nawabs, Plassey and the diwani, Company Bengal, British Bengal and the 1905 partition, East Pakistan, the Language Movement, the Liberation War, Mujib and military rule, and modern Bangladesh to the 2024 uprising. Six categories (Ancient Bengal; Pala, Chandra and Sena Bengal; Bengal Sultanate; Mughal and Nawabi Bengal; British Bengal; East Pakistan and Bangladesh). Every Wikipedia source checked (HTTP 200), lazy-loaded from `data/countries/bangladesh.json`.
- **Globe (to 1815):** 17 polities, 144 keyframes. `gauda-kingdom` (c. 600–626, conjectural): Gauda, Rarh, the delta and Varendra. `khadga-samatata` (c. 625–701, conjectural): Comilla and Noakhali. `pala-empire` (c. 750–1162, approximate): Varendra and Gauda, with Rarh, the delta and Magadha from c. 775 (Magadha lost c. 900, restored c. 988), Varendra lost to the Kaivartas (c. 1075–1085), Rarh to the Senas (c. 1125), Bihar only from c. 1152. `kaivarta-varendra` (c. 1077–1084, conjectural). `chandra-dynasty` (c. 905–1046, approximate): Vanga and Samatata, Srihatta from c. 930. `varman-dynasty` (c. 1082–1149, conjectural): Vanga. `sena-dynasty` (c. 1127–1246, approximate): Rarh and the delta, the southern delta and Vanga (c. 1150), Gauda and Varendra (c. 1154), Vanga only after Nadia (c. 1204). `deva-dynasty` (c. 1220–1286, conjectural): Samatata and Chittagong, Vanga from c. 1260. `lakhnauti` (c. 1206–1324, approximate): Varendra, Gauda and the delta, Rarh from 1227, Sonargaon and Sylhet from c. 1301. `bengal-sultanate` (1342–1538, approximate): the west, all Bengal from 1352, Chittagong to c. 1459. `sur-karrani-bengal` (1540–1576, approximate). `baro-bhuiyans` (1578–1611, conjectural): Bhati (Dhaka, Mymensingh). `mughal-bengal` (1578–1717, approximate): the west, the east from 1612, Chittagong from 1666, Rangpur from 1687. `nawabs-of-bengal` (1717–1764, approximate): Bengal with Bihar from 1733. `kingdom-of-mrauk-u` (1430–1784, approximate): Arakan, Chittagong 1461–1665. `koch-kingdom` (c. 1515–1774, approximate): Cooch Behar and Rangpur, Cooch Behar only from 1685, to the Company treaty (1773). `twipra-kingdom` (1490–1813, approximate): Tripura.
- **Pieces: 16 new** Natural Earth 1:10m pieces: Bangladesh’s divisions (Dhaka cut at 24.35°N, Chittagong at 91.45°E), West Bengal cut into Cooch Behar, Gauda, Rarh and the delta, and Bihar, Tripura and Rakhine.
- **Trims:** straight-sided notches (docs/DATA.md) cut the Delhi Sultanate `india-north` and `india-central` (1300) and Mughal `india-north` and `india-central` (1605, 1700, with notched in-between keyframes 1565–1600 so the Pakistan pack’s Punjab stays clear) off Bengal, the Tibetan Empire’s `tibet` (630–840) off Bengal and Bihar, and Ava (1365–1527), Toungoo (1540–1740, with notched in-between keyframes 1545–1595 and a hold at 1739, before the Mon revolt) and Konbaung `burma` (1755, 1767) off Arakan. Hold keyframes: British Empire 1765 (a copy of 1700: British India is drawn from the diwani, and the 1780 Canada and Australia footholds now fade in from 1765, not 1700) and Konbaung 1784 (Arakan from the conquest). The Maurya, Gupta, Maratha and Mongol rings needed no trim.
- **Cities / pins:** 24 cities (Wari-Bateshwar, Pundranagara, Tamralipti, Nalanda, Karnasuvarna, Mainamati, Somapura, Vikramashila, Vikrampur, Sylhet, Satgaon, Nadia, Lakhnauti/Gaur, Devkot, Sonargaon, Pandua, Chittagong, Udaipur, Bagerhat, Cooch Behar, Rangpur, Rajmahal, Murshidabad, Agartala; Dhaka, Kolkata, Patna and Mrauk U already existed); 72 pins on all 27 timeline items.
- **Validate:** Bangladesh is a twenty-ninth row in `scripts/check-country-packs.js` (rings, land, sources, 36 capitals and sites inside, who is on / gone at sample years, region changes by date, the seven trimmed or held entities off Gaur, Dhaka, the Darjeeling hills, Arakan and Murshidabad, and no overlap with 13 neighbouring empires and states every 5 years from 595 to 1813, with no exceptions). Day 94 assertions in `check-overlay-lifespan.js`; the British Australia fade-in check is sampled at 1772.
- **Honesty:** pieces are modern divisions and states cut along straight lines, not historical borders. Not drawn: Wari-Bateshwar, Pundranagara and Gupta Samatata beyond the existing rings; the kings of Vanga and the matsyanyaya; Harikela; the Tughluq provinces and Fakhruddin’s Sonargaon (1324–1352); Kamata before the Koch, Koch Hajo, the Ahoms and Kamarupa; Portuguese Chittagong and Hooghly; the Maratha raids; Odisha under the sultans, Karranis and Nawabs; and Cooch Behar and Tripura after 1773 and 1813. Chittagong is drawn as Arakan’s throughout 1461–1665 although Tripura and Bengal held it at times. A year-by-year scan (finer than the 5-year check) still finds morph slivers of ≤0.01 square degrees (Delhi and Mughal `india-central` near Purulia, 1271–1273 and 1708–1709) and 0.26 square degrees of Konbaung’s shrunken fade-in over southern Arakan (1753–1754), off the 5-year grid.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-111/
- **Next:** South Asia pack 6 — Sri Lanka (Timeline + Globe) — shipped Day 95.

#### Day 95 — Pack 6 South Asia: Sri Lanka (Timeline + Globe) — merged #112

Sri Lanka had no country timeline. On the globe before 1815 the island was drawn only by the Chola Empire: its schematic `tamil-core` ring covered the north of the island from 350 and a `sri-lanka-north` box (355–1195) covered Rajarata. Nothing showed Anuradhapura, Polonnaruwa, the south-western kingdoms, Jaffna, Kandy, or Portuguese, Dutch and British Ceylon (the Portuguese, Dutch and British empire rings never reached the island). The nations layer draws `sri-lanka` (from 1914), so this pack uses other ids and stops by 1813. Sri Lanka is the third country of pack 6 (South Asia), stacked on Bangladesh (#111).

- **Timeline:** new, 24 sourced items: prehistory (Fa Hien and Batadombalena caves, Balangoda Man), Vijaya and Tambapanni, the Anuradhapura kingdom, Mahinda and Buddhism, Dutugamunu, the tanks and irrigation, Sigiriya, the Chola conquest, Polonnaruwa, Kalinga Magha, Dambadeniya and Gampola, the Jaffna kingdom, Kotte, Sitawaka, Portuguese Ceylon, the Kingdom of Kandy, Dutch Ceylon, the British takeover and the Kandyan Convention, British Ceylon, Donoughmore to independence, Sinhala Only, the JVP insurrections, the civil war, and modern Sri Lanka to the Aragalaya. Seven categories. Every Wikipedia source checked (HTTP 200), lazy-loaded from `data/countries/sri-lanka.json`.
- **Globe (to 1815):** 14 polities, 136 keyframes. `anuradhapura-kingdom` (377 BCE–1017, conjectural): Rajarata, the north and west from c. 250 BCE, the whole island from Dutugamunu (161 BCE), Ruhuna only after the Chola conquest (993). `chola-lanka` (c. 993–1070, approximate): the north and Rajarata. `polonnaruwa-kingdom` (1055–1212, approximate): Ruhuna, the whole island from 1070. `kalinga-magha` (1215–1255, conjectural): Rajarata and the north. `dambadeniya-kingdom` (1220–1341, conjectural): the south-west, with Rajarata c. 1262–1284. `gampola-kingdom` (1341–1412, conjectural). `kotte-kingdom` (1412–1597, approximate): the south-west, Jaffna 1450–1467, shrinking to Kotte after the partition of 1521 and Sitawaka’s advance. `jaffna-kingdom` (c. 1279–1450) and `jaffna-kingdom-late` (1467–1619, conjectural): Jaffna and the Vanni. `sitawaka-kingdom` (1521–1594, approximate): Sabaragamuwa, Ruhuna from 1538, Wayamba from 1567. `kingdom-of-kandy` (1469–1815, approximate): the hills and Uva, with Rajarata and the east from 1594, Sabaragamuwa from 1659, the east coast lost by 1665. `portuguese-ceylon` (1597–1658, approximate): the west, the north from 1619. `dutch-ceylon` (1640–1796, approximate): Galle, Colombo and the west from 1656, Jaffna 1658, the east coast from 1665. `british-ceylon` (1796–1815, approximate): the maritime provinces.
- **Pieces: 11 new** Natural Earth 1:10m pieces: Sri Lanka’s districts grouped into Jaffna, the Vanni, Rajarata, Wayamba, Trincomalee, Batticaloa, Kandy, Uva, Sabaragamuwa, Kotte and Ruhuna.
- **Trims:** the Chola Empire’s schematic `sri-lanka-north` box is dropped (the pack’s Chola Lanka replaces it) and its `tamil-core` ring (350, 1000, 1200) is notched off the island (docs/DATA.md). Coromandel, the Mughal `india-south` ring and the Portuguese, Dutch and British empire rings needed no trim; the British Empire’s 1765 hold (#111) is unchanged.
- **Cities / pins:** 16 cities (Mihintale, Mahagama/Tissamaharama, Mantai, Gokanna/Trincomalee, Sigiriya, Polonnaruwa, Dambadeniya, Yapahuwa, Nallur/Jaffna, Kurunegala, Galle, Gampola, Matara, Kotte, Sitawaka, Batticaloa; Anuradhapura, Kandy and Colombo already existed); 71 pins on all 24 timeline items.
- **Validate:** Sri Lanka is a thirtieth row in `scripts/check-country-packs.js` (rings, land, sources, 26 capitals and sites inside, who is on / gone at sample years, region changes by date, the Chola rings off Anuradhapura, Jaffna and Polonnaruwa, and no overlap with 9 neighbouring empires every 5 years from 380 BCE to 1813, with no exceptions; a year-by-year scan is also clean). Day 95 assertions in `check-overlay-lifespan.js`.
- **Honesty:** pieces are modern districts grouped, not historical borders. Not drawn: Elara and the other South Indian rulers of Anuradhapura; Ruhuna as a separate kingdom; the Vanni chiefs; the Pandyan and Vijayanagara overlordships; Kotte’s and Kandy’s shifting borders inside the hills; Dutch and British forts beyond the coastal provinces. Dutch and British Ceylon share 1796 (the hand-over year, off the 5-year grid). The nations layer draws Ceylon only from 1914, so the island is blank 1815–1913 as before.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-112/
- **Next:** South Asia pack 6 — Nepal (Timeline + Globe) — shipped Day 96.

#### Day 96 — Pack 6 South Asia: Nepal (Timeline + Globe) — merged #113

Nepal had no country timeline. On the globe before 1815 Nepal was drawn only by empires based elsewhere: the schematic `india-north` rings of the Maurya, Kushan, Gupta, Delhi, Mughal and British empires and the Maratha fringe reached over the hills to the Tibetan border, and the Tibetan Empire’s ring reached down over the hills to the Terai (630–840); British India covered all of Nepal from 1775. Nothing showed the Licchavis, the Thakuris, the Malla valley, Simraungadh, the Khasa kingdom, the Baise and Chaubisi, the Sens or Gorkha. The nations layer draws `nepal` (from 1914), so this pack uses other ids and stops by 1813. Nepal is the fourth country of pack 6 (South Asia), stacked on Sri Lanka (#112).

- **Timeline:** new, 23 sourced items: prehistory and the Kirata kings, Lumbini and Kapilavastu, Ashoka at Lumbini, the Licchavis, Amshuverma and Tibet, Nepal Sambat and the Thakuris, Simraungadh, the Khasa Malla kingdom, the Malla kings, Kathmandu, Patan and Bhaktapur, the Baise and Chaubisi, the Sens, Gorkha, Prithvi Narayan Shah’s unification, the expansion to Kumaon and Garhwal, the wars with Tibet and China, the Anglo-Nepalese War and Sugauli, the kingdom after Sugauli, the Ranas, democracy and the Panchayat, Everest, the Maoist insurgency and the royal massacre, and the federal republic to the 2025 Gen Z protests. Seven categories. Every Wikipedia source checked (HTTP 200), lazy-loaded from `data/countries/nepal.json`.
- **Globe (to 1815):** 9 polities, 83 keyframes. `licchavi-nepal` (c. 400–879, approximate): the valley. `thakuri-nepal` (879–1200, conjectural): the valley. `malla-nepal` (c. 1200–1768, approximate): the valley, the three kingdoms from 1482 as one shape. `karnata-mithila` (1097–1324, conjectural): the Terai of Mithila (Simraungadh). `khasa-malla` (c. 1140–1380, conjectural): the Karnali basin. `baise-rajya` (c. 1390–1789, conjectural): the Karnali basin. `chaubisi-rajya` (c. 1400–1806, conjectural): the Gandaki basin, Palpa and Butwal, without Gorkha from 1559, Palpa only from 1786. `sen-makwanpur` (c. 1553–1774, conjectural): Makwanpur, the eastern Terai and Kirat, the east only from 1762. `gorkha-kingdom` (1559–1815, approximate): Gorkha, Makwanpur (1762), the valley (1768–1769), the east (1774), the Chaubisi (1786), the Baise (1790), Kumaon (1791), Garhwal (1804) and Palpa (1806).
- **Pieces: 18 new** Natural Earth 1:10m pieces: Nepal’s zones grouped into eleven hill regions and five Terai strips, and the Kumaon and Garhwal hills.
- **Trims:** notches (docs/DATA.md) cut the Maurya `india-north` (−300, −250, −200) and Kushan `north-india` (100, 200) off the Nepal hills, the Gupta `india-north` (350–520) off the hills, Kumaon and Garhwal, and the Tibetan `tibet` (630–840), Delhi `india-north` (1230–1400), Mughal `india-north` (1560–1700), Maratha `north-india-fringe` (1750) and British `india-north` (1780–1920; Nepal only from 1850) off Nepal, Kumaon and Garhwal; the Mughal and British keep the western Terai. British India’s drawn rings 1785–1814 are notched and stored as extra keyframes. Pakistan’s, Bangladesh’s and Sri Lanka’s checks still pass.
- **Cities / pins:** 18 cities (Kapilavastu, Lumbini, Patan, Bhaktapur, Simraungadh, Sinja, Dullu, Jumla, Doti, Kaskikot, Janakpur, Tansen, Nuwakot, Makwanpur, Gorkha, Vijayapur, Almora, Srinagar (Garhwal); Kathmandu already existed); 72 pins on all 23 timeline items.
- **Validate:** Nepal is a thirty-first row in `scripts/check-country-packs.js` (rings, land, sources, 23 capitals and sites inside, who is on / gone at sample years, region changes by date, the eight trimmed entities off the valley, Jumla, Sinja, Simraungadh, Doti, Janakpur and Almora, and no overlap with 15 neighbouring empires and states every 5 years from 400 to 1813, with no exceptions; a year-by-year scan finds only a 0.005 square-degree sliver of British India growing in over Morang in 1776). Day 96 assertions in `check-overlay-lifespan.js`.
- **Honesty:** pieces are modern zones grouped and cut along straight lines, not historical borders. Not drawn: the Kirata and Shakya periods (the Maurya ring keeps the Terai); Kirtipur, Patan and Bhaktapur as separate kingdoms; Khasa rule in western Tibet and Kumaon; the Chand kingdom of Kumaon and the Garhwal kingdom before the Gorkha conquest; the Oiniwar kings of Mithila; the eastern hills before 1774; Gorkha’s hill states west of Garhwal (1804–1814) and western Sikkim (1789–1817); the western Terai (Awadh, then the Company). The rings’ Tibetan parts north of Nepal are cut with Nepal. The nations layer draws Nepal only from 1914, so Nepal is blank 1815–1913 as before.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-113/
- **Next:** South Asia pack 6 — India refinement (Mauryan → Mughal regional kingdoms) — shipped Day 97.

#### Day 97 — Pack 6 South Asia: India refinement (Timeline + Globe) — merged #114

India had a 9-item Day 1 timeline without sources. On the globe before 1815 it was drawn only by the schematic rings of the great empires — the Maurya, Kushan, Gupta, Delhi, Mughal, Maratha and British `india-*` rings, the Chola `tamil-core` and `coromandel` rings and the Portuguese `goa-fringe` — so the Deccan, the south, Odisha, Kashmir and Assam were empty for centuries, or wrongly covered: the Gupta and Delhi rings reached over the whole Deccan, the Mughal ring over the far south from 1565 and the Chola ring over the Pallava and Pandya countries from 350. The nations layer draws `india` (from 1815/1914), so this pack uses other ids and stops by 1813. India is the fifth and last country of pack 6 (South Asia), stacked on Nepal (#113).

- **Timeline:** 9 → 29 sourced items. The 9 Day 1 items get sources, and 20 new items add the Mahajanapadas and Magadha, the Sangam age, the Satavahanas, the Pallavas and Badami Chalukyas, Harsha, the struggle for Kannauj, Kashmir from the Karkotas to the Shah Mirs, the imperial Cholas, the Kalyani Chalukyas, Hoysalas, Kakatiyas and Yadavas, the Rajput kingdoms and the Ghurid conquest, the Eastern Gangas and Gajapatis, the Ahoms, Vijayanagara, the Bahmani and Deccan sultanates, the Jaunpur, Malwa and Gujarat sultanates, Mewar, the Portuguese, the Sikh Gurus, the Company conquest and the national movement. Two new categories (Deccan and the South; Regional Kingdoms). Every Wikipedia source checked (HTTP 200), lazy-loaded from `data/countries/india.json`.
- **Globe (to 1815):** 26 polities, 188 keyframes. `satavahana-dynasty` (c. 100 BCE–220, conjectural), `pallava-dynasty` (c. 275–897), `pandya-dynasty` (c. 590–910, conjectural), `chalukya-badami` (543–753), `pushyabhuti-harsha` (606–647), `gurjara-pratihara` (c. 730–1036), `rashtrakuta-dynasty` (753–973), `chalukya-kalyani` (973–1189), `hoysala-empire` (c. 1026–1343; Gangavadi only from 1202, after the Chola ring), `kakatiya-dynasty` (c. 1163–1323), `yadava-devagiri` (c. 1187–1317), `gahadavala-dynasty` (c. 1089–1194), `chahamana-sakambhari` (c. 1150–1192), `eastern-ganga-dynasty` (1078–1434), `gajapati-kingdom` (1434–1568), `vijayanagara-empire` (1336–1646, growing to the Kaveri by 1378 and shrinking to Chandragiri after Talikota), `bahmani-sultanate` (1347–1490), `ahmadnagar-sultanate` (1490–1636), `bijapur-sultanate` (1490–1686), `golconda-sultanate` (1518–1687), `gujarat-sultanate` (1407–1573), `malwa-sultanate` (1401–1561), `jaunpur-sultanate` (1394–1479), `kashmir-hindu-kingdom` (c. 625–1339), `kashmir-sultanate` (1339–1586) and `ahom-kingdom` (1228–1813, with lower Assam from 1682). All approximate unless marked.
- **Pieces: 28 new** Natural Earth 1:10m pieces (23 drawn): Indian states split along straight lines (docs/DATA.md), clipped to the land and to the Pakistan, Bangladesh and Nepal pieces.
- **Trims:** the Chola `tamil-core` 350 (held to 905) off the Pallava and Pandya countries, Kerala, Gangavadi and Rayalaseema, and 1000/1200 off Karnataka, `coromandel` 1200 off Andhra; the Delhi rings off the Deccan and Odisha, `india-central` 1300 redrawn as Madhya Pradesh and Delhi after Timur (1392, 1400) the Doab only; the Mughal rings 1560–1605 (held to 1685) off the Deccan sultanates and the south, 1560 redrawn as the Doab, Gwalior and Awadh and also off Gujarat and Odisha to 1570; Mughal 1690 and 1695 baked; the Maratha `deccan-west` 1680 off Bijapur and Golconda; the Portuguese `goa-fringe` to Goa; the Mongol `eurasian-steppe` off Kashmir. Pakistan’s, Bangladesh’s, Sri Lanka’s and Nepal’s checks still pass.
- **Cities / pins:** 27 cities (Paithan, Amaravati, Kanchipuram, Mamallapuram, Badami, Gwalior, Thanesar, Manyakheta, Srinagar, Kalyani, Puri, Cuttack, Halebidu, Warangal, Ajmer, Devagiri, Charaideo, Gulbarga, Jaunpur, Mandu, Bidar, Bijapur, Ahmadnagar, Penukonda, Chandragiri, Guwahati, Sivasagar; Delhi, Agra, Kannauj, Varanasi, Ujjain, Hampi, Madurai, Thanjavur, Ahmedabad and Hyderabad already existed); 108 pins on all 29 timeline items.
- **Validate:** India is a thirty-second row in `scripts/check-country-packs.js` (rings, land, sources, 52 capitals and sites inside, who is on / gone at sample years, region changes by date, the six trimmed entities off Kanchipuram, Madurai, Talakad, Vengi, Warangal, Devagiri, Puri, Jaunpur, Mandu, Gulbarga, Cuttack, Ahmedabad, Golconda, Bijapur, Penukonda, Ahmadnagar, Belgaum and Srinagar, and no overlap with 34 neighbouring empires and states every 5 years from 100 BCE to 1813, with no exceptions; a year-by-year scan finds only three slivers of 0.011 square degrees or less, in 1563, 1597 and 1681). Day 97 assertions in `check-overlay-lifespan.js`.
- **Honesty:** pieces are modern states grouped and cut along straight lines, not historical borders. Not drawn: the Mahajanapadas and Sangam kingdoms; the Western Kshatrapas, Vakatakas, Eastern Chalukyas, Cheras, Chandelas, Paramaras and Kalachuris; the Tughluq Deccan (1318–1347) and the Madurai Sultanate; the Lodi and Sur states; Berar and Bidar; the Rajput kingdoms, the Nayaks of Madurai, Thanjavur and Mysore, the Wodeyars, Haidar Ali and Tipu Sultan, the Nawabs of Arcot, Awadh and Bengal and the Nizam of Hyderabad (left to the Mughal, Maratha and British rings); Kamarupa and the Koch kingdom in lower Assam; Mughal Kashmir (1586–1752) and Mughal Ahmadnagar (1636–1685). Hoysala Gangavadi (from 1116) is drawn only from 1202, and Bijapur and Golconda end in 1684–1685, a year or two before their conquest, so the empires’ morphs never draw a place twice.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-114/
- **Next:** Phase 5 item 7 — globe refinement of the existing 38 countries, biggest gaps first — China shipped Day 98.

#### Day 98 — Phase 5 item 7: China globe refinement (Timeline + Globe) — merged #115

China had a 12-item timeline. On the globe before 1815 it was drawn by the schematic rings of the unified dynasties — `zhou-china`, `qin-china`, `han-china`, `tang-china`, `song-china`, `mongol-empire`, `ming-china` and `qing-china` — so the divided eras were either empty (220–580, 907–960 outside the Tang hold, the Sixteen Kingdoms) or wrongly covered: the Zhou ring drew one realm over all the Warring States, the Song ring covered the Liao’s Yanjing, Dali and, after 1127, the Jin’s Kaifeng, and the Mongol ring took all of north China from 1206. The nations layer draws `china` (from 1815/1914), so this pack uses other ids and stops by 1813. China is the first country of item 7, stacked on India (#114).

- **Timeline:** 12 → 26 sourced items. 14 new items fill the real gaps: the Warring States, the Sixteen Kingdoms, the Northern and Southern dynasties, Nanzhao and Dali, the Five Dynasties and Ten Kingdoms, the Liao, Western Xia and Jin, the Red Turbans and the fall of the Yuan, the Ming–Qing transition, the Opium Wars and unequal treaties, the Taiping Rebellion, the Sino-Japanese War to the 1911 Revolution, the War of Resistance against Japan, the Great Leap Forward and Cultural Revolution, and reform and opening up. Every Wikipedia source checked (HTTP 200), lazy-loaded from `data/countries/china.json`.
- **Globe (to 1815):** 51 polities, 437 keyframes. Warring States (475–221 BCE): `jin-state-zhou`, `zhao-state`, `wei-state`, `han-state`, `qi-state`, `yan-state`, `chu-state`, `yue-state`, `shu-ba`, `qin-state`; Three Kingdoms and Jin: `cao-wei`, `shu-han`, `eastern-wu`, `western-jin`, `eastern-jin`; Sixteen Kingdoms: `cheng-han`, `han-zhao`, `later-zhao`, `former-yan`, `former-qin`, `later-qin`, `later-yan`, `northern-yan`; Northern and Southern dynasties: `northern-wei`, `southern-dynasties` (Song, Qi, Liang, Chen as one entity), `eastern-wei-northern-qi`, `western-wei-northern-zhou`, `western-liang`; `sui-dynasty`; Five Dynasties and Ten Kingdoms: `five-dynasties` (one entity, 907–960), `wu-southern-tang`, `wuyue`, `min-kingdom`, `ma-chu`, `southern-han`, `former-shu`, `later-shu`, `jingnan`, `northern-han`; `liao-dynasty`, `western-xia`, `jin-dynasty-jurchen`, `dali-kingdom`; the end of the Yuan: `yuan-dynasty` (1322–1368), `zhu-yuanzhang-wu`, `chen-han`, `zhang-shicheng-zhou`; the Ming–Qing transition: `later-jin-manchu`, `southern-ming`, `wu-sangui-zhou`, `kingdom-of-tungning`. All approximate; the Warring States and Sixteen Kingdoms borders are conjectural.
- **Pieces: 46 new** Natural Earth 1:10m pieces: Chinese provinces split along straight lines (docs/DATA.md), with the slivers between pieces filled into a neighbour.
- **Redraws / holds / trims:** `zhou-china` keeps only the royal domain round Luoyang from 476 BCE (north and central China dropped); `han-china` held to 198 and `tang-china` to 638 and 885 so they end and begin with the pack; `song-china` redrawn year by year from the pieces as it conquers the Ten Kingdoms (961–979), drawn without the Liao’s Sixteen Prefectures, then as the Southern Song from 1127 and the loyalists in Fujian and Lingnan in 1276–1278; `mongol-empire` `china-proper` redrawn from the pieces as the Jin, Xia, Dali and Song fall (1220–1279), with Yunnan as its own region 1254–1276, and its `mongolia` ring cut off the Western Xia (to 1227) and northern Jin (to 1219); `qing-china` redrawn from 1645 to 1682 as it conquers the Southern Ming, Wu Sangui and Tungning, with Manchuria separate; the Göktürk rings cut off north China to 630, Goryeo and Joseon off Liaodong and Jilin, Dai Viet off Guangxi and Yunnan (1300–1700), Lan Xang and Toungoo off Yunnan. Song, Qing, Mongol and Göktürk rings get a one-year lifespan fade. Earlier packs’ checks still pass.
- **Cities / pins:** 24 cities (Houma, Linzi, Handan, Xinzheng, Taiyuan, Ye, Jiangling, Shouchun, Shaoxing, Datong, Chaoyang, Dingzhou, Xiangyang, Wuchang, Changsha, Fuzhou, Shangjing, Yinchuan, Acheng, Hetu Ala, Liaoyang, Guilin, Hengyang, Tainan); 52 pins on the new timeline items.
- **Validate:** China is a thirty-third row in `scripts/check-country-packs.js` (rings, land, sources, 77 capitals and sites inside, who is on / gone at sample years, region changes by date, the trimmed entities off Linzi, Luoyang, Kaifeng, Guangzhou, Yanjing, Dali, Lin’an, Kunming, Tainan, the Yellow River bend and the Yalu, and no overlap with 31 neighbouring empires and states every 5 years from 480 BCE to 1690, with no exceptions). Day 98 assertions in `check-overlay-lifespan.js`.
- **Honesty:** pieces are modern provinces grouped and cut along straight lines, not historical borders. Not drawn: the Spring and Autumn states and small Warring States (Song, Lu, Wey, Zhongshan); the Former and Later Liang, Western Qin, Southern Liang, Northern Liang, Xia (Helian), Southern Yan, Western Liang and Dai of the Sixteen Kingdoms; the Southern dynasties are one entity and the Five Dynasties one entity; the Tuyuhun, Rouran, Khitan before 916, Kara-Khitai, Tibetan Guge and Ming Yuzhen’s Xia in Sichuan (1362–1371); Nanzhao (still drawn by the older `nanzhao` ring); the Red Turban Song; the Northern Yuan after 1368 (the older Ming ring is kept as it was). Tibet, Xinjiang and Mongolia stay with the older rings.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-115/
- **Next:** Phase 5 item 7 — South Korea (Gojoseon, the Three Kingdoms, Gaya, Balhae and the Later Three Kingdoms are not drawn at all; only Silla, Goryeo and Joseon rings exist).

#### Day 99 — Phase 5 item 7: South Korea globe refinement (Timeline + Globe) — merged #116

South Korea had a 7-item timeline. Before 1815 the peninsula had only three rings: `silla` (from the Day 25 early-medieval set, drawn from 57 CE because the civilisation entry said 57, not 57 BCE), `goryeo` and `joseon` (Day 25/40 rings, trimmed off Liaodong and Jilin by the China pack). Gojoseon, the Han commanderies, Goguryeo, Baekje, Gaya, Balhae and the Later Three Kingdoms weren't drawn at all, and the Tang, Mongol and Qing rings ran over Balhae, Goryeo and Joseon’s northern frontier. The nations layer draws `korea` from 1815 (linked to Joseon), so this pack stops by 1813.

- **Timeline:** 7 → 24 sourced items. The 7 old items get sources, and 17 new items add Gojoseon and Wiman Joseon, the Han commanderies, Goguryeo, Baekje, Silla, the Gaya confederacy, the wars of unification, Balhae, the Later Three Kingdoms, Goryeo’s Khitan and Jurchen wars, the military regime and Mongol domination, Sejong the Great, the Imjin War, the Manchu invasions, late Joseon’s revival, the Park Chung-hee era and democratisation. One new category (Goguryeo, Balhae & the North). Every Wikipedia source checked (HTTP 200), lazy-loaded from `data/countries/south-korea.json`.
- **Globe (to 1815):** 11 polities, 148 keyframes. New: `gojoseon` (c. 400–108 BCE, Wiman Joseon from 194 BCE, conjectural), `lelang-commandery` (108 BCE–313, with Daifang), `goguryeo` (37 BCE–668, Liaodong from 405), `baekje` (18 BCE–660), `gaya-confederacy` (42–562, conjectural), `balhae` (698–926), `later-baekje` (892–936) and `taebong` (901–918, as Later Goguryeo and Majin). Replaced with the same ids so links and older checks hold: `silla` (57 BCE–935, Unified Silla from 668, to the Taedong by 735, shrinking to Gyeongju by 933), `goryeo` (918–1392: the lands east of the lower Yalu from 994, the north-west lost to the Mongols 1270–1290 and the north-east to Ssangseong until 1356) and `joseon` (1392–1813: the Four Commanderies and Six Garrisons from 1434–1443, held to the 1815 hand-off). All approximate unless marked.
- **Pieces: 25 new** Natural Earth 1:10m pieces: Korean provinces (Gyeongsang cut at 36.6°N and 128.45–128.5°E), Primorsky Krai south of 46.3°N, and copies of the China pack’s Manchurian pieces (eastern Liaoning, Jilin cut at 42.3°N, Heilongjiang), polygonized together so shared edges match. Jeju isn’t on the globe’s land, so Tamna isn’t drawn.
- **Holds / trims:** `tang-china` `tang-north` 750 off Balhae; the Mongol `eurasian-steppe` ring 1272–1319 off the peninsula; the Qing Manchuria ring held at its 1682 shape to 1814 so it never covers the Tumen and upper Yalu garrisons. The China pack’s Goryeo/Joseon trims are gone (those shapes are now this pack’s) and its Later Yan, Northern Yan and Eastern Wei/Northern Wei no longer take eastern Liaoning from Goguryeo. China’s checks still pass.
- **Cities / pins:** 14 new cities (Gungnae, Wiryeseong, Ungjin, Sabi, Gimhae, Goryeong, Dongmo, Sanggyeong, Jeonju/Wansanju, Gwangju/Mujinju, Cheorwon, Hamhung, Uiju, Suwon); Pyongyang now runs from c. 400 BCE (Wanggeom, Lelang, Seogyeong) and Kaesong from 896 (Songak, Kaegyeong); 70 pins on all 24 timeline items.
- **Validate:** South Korea is a thirty-fourth row in `scripts/check-country-packs.js` (rings, land, sources, 18 capitals inside, who is on / gone at sample years, the trimmed Tang, Mongol and Qing rings off Sanggyeong, Dongmo, Kaegyeong, the Hamhung plain, the Tumen and Kanggye, and no overlap with 30 neighbouring empires and states every 5 years from 400 BCE to 1813, with no exceptions; a year-by-year scan finds none). Day 99 assertions in `check-overlay-lifespan.js`. The `silla` civilisation now starts in 57 BCE.
- **Honesty:** pieces are modern provinces grouped and cut along straight lines, not historical borders. Not drawn: Dangun’s Gojoseon before c. 400 BCE; Buyeo, Okjeo and Dongye; the Samhan (Mahan, Jinhan, Byeonhan) outside Baekje, Silla and Gaya; Usan and Tamna; the Tang protectorates (668–676) and the Jurchen tribes north of Goryeo before Joseon’s frontier; Ssangseong as its own shape (Goryeo’s north-east is simply left out 1270–1356); the Japanese occupation in the Imjin War.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-116/
- **Next:** Phase 5 item 7 — Japan (only the Heian, Kamakura–Muromachi and Tokugawa rings exist).

#### Day 100 — Phase 5 item 7: Japan globe refinement (Timeline + Globe) — done-in-PR

Japan had an 8-item timeline. Before 1815 the islands had three schematic rings: `heian-japan` (720–1185, the Kinai and central Honshu only), `kamakura-muromachi` (1190–1573, Honshu without the north) and `tokugawa` (1603 on, with a Hokkaido fringe from 1755). So the Yayoi and Kofun ages, Asuka, Kyushu and Shikoku before 1603, the Tōhoku, Ezo and the Ryukyus were empty, and the Sengoku century showed a single realm. The nations layer draws `japan` and `ryukyu` from 1815, so this pack stops by 1813.

- **Timeline:** 8 → 33 sourced items. The 5 old items without sources get them, and 25 new items add the Jōmon, Wa and Himiko’s Yamatai, Kofun Yamato, Asuka and the Taika Reform, the Emishi and Hayato frontiers, Nara, the Fujiwara regents, the Northern Fujiwara of Hiraizumi, cloistered rule and the Genpei War, the Mongol invasions, the Kemmu Restoration and the two courts, the Ōnin War and the Sengoku daimyo, Azuchi–Momoyama, the invasions of Korea, Sekigahara and Osaka, sakoku and Dejima, Genroku and Kyōhō, the late-Edo famines and the northern question, the Ryukyu Kingdom, Ezo and Matsumae, Bakumatsu, the Sino- and Russo-Japanese wars, the occupation, the economic miracle and the lost decades. One new category (Emishi, Ainu & Ryukyu). Every Wikipedia source checked (HTTP 200), lazy-loaded from `data/countries/japan.json`.
- **Globe (to 1815):** 24 polities, 259 keyframes. New: `wa-yamatai` (57–266, conjectural: northern Kyushu, with the Kinai from c. 180), `yamato` (266–710: the Kinai, then Kyushu to the Kanto, Echigo from 648), `emishi` and `hayato` (conjectural frontiers), `oshu-fujiwara` (1087–1189); the Sengoku blocs `imagawa-clan`, `go-hojo-clan`, `takeda-clan`, `uesugi-clan`, `kaga-ikko-ikki`, `mori-clan`, `otomo-clan`, `shimazu-clan`, `chosokabe-clan` and `tokugawa-ieyasu-domain` (conjectural); `oda-toyotomi` (1559–1603, Nobunaga’s conquests to Hideyoshi’s whole Japan from 1591); `ainu-ezo` (from c. 1200, conjectural) and `matsumae-domain` (1514–1807); `hokuzan`, `nanzan` and `ryukyu-kingdom` (Chūzan from c. 1314, united 1429, with Miyako and Yaeyama from 1500 and Amami 1571–1609). Replaced with the same ids so links and older checks hold: `heian-japan` (710–1185: to Taga and Dewa, Satsuma from 721, Akita from 735, Isawa and Shiwa from 803), `kamakura-muromachi` (1185–1573: all three islands from 1190, only the capital provinces after the Ōnin War) and `tokugawa` (1603–1813, with Amami from 1611 and the Matsumae lands under direct rule from 1808).
- **Pieces: 57 new** Natural Earth 1:10m pieces: prefectures (Shizuoka, Aichi, Akita and Iwate cut along straight lines, Hokkaido’s Oshima tip and Okinawa Island’s three kingdoms cut out), plus Amami Ōshima, Miyako and Ishigaki (close-zoom land only, so the row sets `fineLand`).
- **Trims:** none needed. No older ring reaches the islands (a year-by-year scan from 50 to 1815 finds no overlap), and the notOver tests keep the Mongol, Yuan and Qing rings off Hakata, Hizen, Ezo and Shuri.
- **Cities / pins:** 29 new cities (Yoshinogari, Na/Hakata, Makimuku, Asuka, Fujiwara-kyō, Dazaifu, Taga, Akita, Nagaoka-kyō, Isawa, Hiraizumi, Sakai, Urasoe, Nakijin, Nanzan, Funai, Yoshida-Kōriyama, Sunpu, Okō, Kiyosu, Hakodate, Odawara, Matsumae, Kōfu, Kanazawa, Kasugayama, Hirado, Azuchi, Sendai); Kamakura now dates from 1180, Kagoshima from 1550 and Shuri from 1406; 119 pins on all 33 timeline items.
- **Validate:** Japan is a thirty-fifth row in `scripts/check-country-packs.js` (rings on the close-zoom land, sources, 40 capitals inside, who is on / gone at 13 and 17 sample years, the notOver tests, and no overlap with 12 neighbouring empires and states every 5 years from 50 to 1813). Day 100 assertions in `check-overlay-lifespan.js`.
- **Honesty:** pieces are modern prefectures grouped and cut along straight lines, not historical borders. Not drawn: the Jōmon; the Wa states outside northern Kyushu and the Kinai, and the Kumaso; Kibi, Izumo and Tsukushi inside Yamato; the Southern Court; the Sengoku lands outside the drawn blocs (the Tōhoku daimyo — Date, Mogami, Nanbu — the Satake, Asakura, Saitō, Rokkaku, Miyoshi, Amago, Ryūzōji, Ukita, and the Ōuchi before 1557) are left empty; the Shimazu hold on Hizen; the domains (han) inside the Tokugawa realm; Sado, Tsushima, Iki, the Oki, Gotō, Tanegashima and the Izu islands; southern Sakhalin and the Kurils; the Gusuku age before the Sanzan.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-117/
- **Next:** Phase 5 item 7 — Viet Nam (Văn Lang and Âu Lạc, the Chinese provinces, the Mạc, the Trịnh–Nguyễn split and the Tây Sơn are not drawn).

#### Day 101 — Phase 5 item 7: Viet Nam globe refinement (Timeline + Globe) — done-in-PR

Viet Nam had a 7-item timeline. Before 1815 it was drawn by three schematic rings from the Day 59 Southeast Asia set — `funan`, `champa` and `dai-viet` (1010–1802) — so the north before 1010 (Văn Lang, Âu Lạc, Nanyue, a thousand years of Chinese provinces, the Trưng sisters, Vạn Xuân, Ngô, Đinh and Early Lê) was empty, the Ming occupation, the Mạc, the Trịnh–Nguyễn split and the Tây Sơn were one realm, and the march south moved in three jumps. The nations layer draws `vietnam` from 1815, so this pack stops by 1813. Stacked on Japan (#117): merge #117 first.

- **Timeline:** 7 → 31 sourced items. The 7 old items get sources, and 24 new items add Văn Lang and the Hùng kings, Âu Lạc and Cổ Loa, Nanyue, Han Jiaozhi, the Trưng sisters, Jiaozhou, Early Lý and Vạn Xuân, Sui–Tang Annan, the Khúc and Ngô Quyền, Đinh and Early Lê, the Lý, the Trần and the Mongol invasions, the Hồ and the Ming occupation, the Later Lê, the Mạc and the Southern Court, the Trịnh–Nguyễn split, the march south (Nam tiến), Champa, Funan and Óc Eo, the Mekong delta, the Tây Sơn, Gia Long and the Nguyễn, the August Revolution and Điện Biên Phủ, and Tết and the fall of Saigon. One new category (Champa, Funan & the South). Every Wikipedia source checked (HTTP 200), lazy-loaded from `data/countries/vietnam.json`.
- **Globe (to 1815):** 20 polities, 256 keyframes. New: `van-lang` (c. 700–258 BCE) and `au-lac` (257–179 BCE), both conjectural; `nanyue` (204–111 BCE: Lingnan, with the delta from 179 BCE); `han-jiaozhi` (111 BCE–39 CE), `trung-sisters` (40–43), `jiaozhou` (43–543, losing the Huế–Quảng Nam coast to Lâm Ấp), `van-xuan` (544–602), `annan-protectorate` (603–938), `ngo-dynasty` (939–965), `dinh-early-le` (968–1009), `ming-jiaozhi` (1407–1427), `later-le` (Lê Lợi’s Lam Sơn army from 1424; Đại Việt 1428–1526, Vijaya from 1471, the north-west from 1479), `mac-dynasty` (1527–1676, Cao Bằng only after 1593), `le-trinh` (the Southern Court from 1543, Đàng Ngoài 1600–1785), `nguyen-lords` (Đàng Trong 1600–1775, Kauthara 1653, Panduranga’s coast, Gia Định 1698 and the delta to 1757), `ha-tien` (Mạc Cửu’s Hà Tiên, 1708–1775), `tay-son` (1771–1801) and `nguyen-dynasty` (Nguyễn Ánh’s Gia Định from 1788, all Vietnam from 1802). Replaced with the same ids so links and older checks hold: `dai-viet` (1010–1406: Lý, Trần and the Hồ’s Đại Ngu, with the Cham districts of 1069, Ô and Lý 1306 and the 1402 cession) and `champa` (192–1813: Lâm Ấp, Champa, Panduranga from 1471 and Thuận Thành from 1697).
- **Pieces: 33** — 31 Natural Earth 1:10m pieces (provinces grouped into historical regions; Quảng Bình cut at 17.72°N, about the Gianh river) plus copies of the China pack’s Guangdong and Guangxi pieces for Nanyue.
- **Trims and holds:** the Han, Tang, Nanzhao, Mongol, Ming, Qing and Lan Xang rings are trimmed off the pack’s pieces (30 checksummed region-keyframes); the China pack’s old Đại Việt trim is dropped. Some keyframes are held so a fade or morph can’t sweep across the pack (Han 141 → 111 BCE, Mongol 1279 → 1299, Ming 1380 → 1419 and 1420 → 1549, Lan Xang 1690 → 1712), and the Qing 1750/1814 China-proper ring is the China pack’s 1682 one. A scan every 5 years from 700 BCE to 1813 finds no overlap.
- **Cities / pins:** 19 new cities (Phong Châu, Cổ Loa, Luy Lâu, Hoa Lư, Thiên Trường, Tây Đô, Lam Sơn, Vạn Lại, Cao Bằng, Ái Tử, Đồng Hới, Hội An, Indrapura, Kauthara/Nha Trang, Panduranga, Quy Nhơn, Hà Tiên, Mỹ Tho, Biên Hòa); Hanoi is now Tống Bình (454) → Đại La → Thăng Long → Đông Đô → Đông Quan → Đông Kinh → Thăng Long → Hanoi, Huế is Phú Xuân until 1802, and Saigon is Prey Nokor (1623) → Gia Định → Saigon → Ho Chi Minh City; 49 pins on all 24 new timeline items.
- **Validate:** Viet Nam is a thirty-sixth row in `scripts/check-country-packs.js` (rings on land, sources, 37 capitals inside, who is on / gone at 23 and 18 sample years, present / notOver tests on the Chinese, Lao, Cham and Khmer neighbours, and no overlap with 22 neighbouring empires and states every 5 years from 700 BCE to 1813). `check-southeast-asia.js` accepts the replaced Đại Việt and Champa and checks the Later Lê and Nguyễn names and Huế; Day 101 assertions in `check-overlay-lifespan.js`.
- **Honesty:** pieces are modern provinces grouped, not historical borders, and Văn Lang, Âu Lạc and the early Cham frontier are conjectural. Not drawn: the Hồng Bàng kings before the Đông Sơn culture; Lady Triệu (248), Mai Thúc Loan (722), Phùng Hưng (766–791) and the Nanzhao hold on the delta (863–866); the twelve warlords; Nùng Trí Cao; the Khmer occupations of Vijaya (1145–49, 1203–20); the Later Trần resistance (1407–13); the Tày, Thái and Mường chiefdoms of the northern hills before the Lê conquests; the Central Highlands peoples and Bình Phước; the Khmer Mekong delta between Funan and the Vietnamese settlement (the Khmer ring draws it to 1431, then it is empty until 1698); the islands (Côn Sơn, Phú Quốc, the Paracels).
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-118/
- **Next:** Phase 5 item 7 — Thailand (Dvaravati, Haripunchai, Lavo, Thonburi and the southern sultanates are not drawn; Sukhothai, Lan Na and Ayutthaya are schematic rings).

#### Day 102 — Phase 5 item 7: Thailand globe refinement (Timeline + Globe) — merged #119

Thailand had an 8-item timeline. Before 1815 it was drawn by three schematic rings from the Day 59 Southeast Asia set — `sukhothai`, `lan-na` and `ayutthaya` (1351–1800, carrying on as "Siam (Thonburi)" and "Siam (Rattanakosin)") — so the Mon and Khmer centuries (Dvaravati, Lavo, Haripunchai, Angkor's Chao Phraya), the peninsula (Langkasuka, Tambralinga, Patani) and the break of 1767 were empty or folded into one realm. The nations layer draws `thailand` from 1815, so this pack stops by 1813. Stacked on Viet Nam (#118), itself on Japan (#117): merge #117, then #118, then this.

- **Timeline:** 8 → 30 sourced items. The 8 old items get sources, and 22 new items add Ban Chiang, Langkasuka, Dvaravati, Lavo, Haripunchai, Tambralinga, the Khmer in Siam, Suphannabhumi, Mangrai's Lan Na, Ram Khamhaeng, Sukhothai's union with Ayutthaya, Trailokanat, the Burmese wars, Lan Na under Burma, Patani, Narai, the fall of Ayutthaya, Taksin, Rama I and Bangkok, Kawila, the Bowring Treaty and the Paknam crisis. Two new categories (Lan Na & the North; The South: Tambralinga & Patani). Every Wikipedia source checked (HTTP 200), lazy-loaded from `data/countries/thailand.json`.
- **Globe (to 1815):** 16 polities, 149 keyframes (was 3 rings, 16 keyframes). New: `langkasuka` (c. 200–1398, low certainty), `dvaravati` (c. 550–1000), `lavo` (650–1000), `haripunchai` (750–1291), `tambralinga` (1026–1467, Nakhon Si Thammarat from 1290), `khmer-siam` (Angkor's western provinces, 900–1431: the plateau, then Lavo and the lower plain 1181–1239), `lavo-luo-hu` and `suphannabhumi` (1240–1350), `pattani` (1400–1785), `chao-phra-fang` and `chao-nakhon` (the regimes of 1767–1770), `thonburi` (1767–1781) and `rattanakosin` (1782–1813, Patani from 1786). Replaced with the same ids so links and older checks hold: `sukhothai` (1238–1437, Ayutthaya's vassal from 1378), `lan-na` (1292–1813: Phayao 1338, Phrae 1443, Nan 1449, Burmese vassal 1558, Chiang Saen lost 1701, Siamese vassal 1775, Chiang Saen back 1804) and `ayutthaya` (1351–1766, growing from the lower plain to the peninsula; Toungoo vassal 1569–1583).
- **Pieces: 40** Natural Earth 1:10m pieces (provinces grouped into historical regions).
- **Trims and holds:** the Khmer, Chenla, Funan, Srivijaya, Lan Xang, Pagan, Ava, Toungoo and Konbaung rings are trimmed off the pack's pieces (48 checksummed region-keyframes; Lan Xang keeps the Isan plateau, the Burmese rings Mae Hong Son, Srivijaya the isthmus to 1025). The Khmer ring is held between its keyframes (802 → 999, 1000 → 1149, 1150 → 1199, 1200 → 1299) and Konbaung's 1755 and 1767 shapes are held to 1766 and 1783 so morphs can't sweep across the notch; Lan Xang's 1360 shape is drawn from 1353, and Konbaung's and Lan Xang's fades are one year (`edgeGrace: 1`), so a shrinking notched ring can't swing into Lan Na or the Yuan's Sipsongpanna. A scan every 5 years from 190 to 1813 finds no overlap.
- **Cities / pins:** 28 new cities (Ban Chiang, Yarang, Nakhon Pathom, U Thong, Khu Bua, Si Thep, Lopburi, Lamphun, Lampang, Chaiya, Nakhon Si Thammarat, Phimai, Phetchaburi, Phayao, Phrae, Suphanburi, Si Satchanalai, Chiang Rai, Wiang Kum Kam, Phitsanulok, Sawangkhaburi, Chiang Saen, Kamphaeng Phet, Chanthaburi, Nan, Patani, Songkhla, Nakhon Ratchasima); Lopburi is Lavo until 1351, Lamphun Haripunchai until 1292, Nakhon Si Thammarat Tambralinga until 1290 and Phitsanulok Song Khwae until 1463; 44 pins on all 22 new timeline items.
- **Validate:** Thailand is a thirty-seventh row in `scripts/check-country-packs.js` (rings on land, sources, 28 capitals inside, who is on / gone at 16 and 15 sample years, present / notOver tests on the Khmer, Chenla, Funan, Srivijaya, Lao and Burmese neighbours, and no overlap with 19 neighbouring empires and states every 5 years from 200 to 1813). `check-southeast-asia.js` accepts the replaced Sukhothai, Ayutthaya and Lan Na and checks the Thonburi and Rattanakosin names and Bangkok; Day 102 assertions in `check-overlay-lifespan.js`.
- **Honesty:** pieces are modern provinces grouped, not historical borders, and Langkasuka, Dvaravati and the early Lavo and Tambralinga frontiers are conjectural. Not drawn: Ban Chiang and the Bronze and Iron Age villages; Funan's reach into the lower Chao Phraya; Ngoenyang and Chiang Saen before Mangrai, Phayao before 1338, Phrae before 1443 and the Nan kingdom before 1449; the regimes of Phitsanulok and Phimai (1767–1768); Chiang Saen under direct Burmese rule (1701–1804) and Mae Hong Son's Shan states (left to the Burmese rings or empty); Ayutthaya's Tenasserim coast and Cambodian vassalage, and Rattanakosin's Battambang, Siem Reap, Kedah and Lao vassals; the Songkhla sultanate (1603–1680); the Lao and Kui muang of the plateau; the islands (Phuket, Samui, Chang).
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-119/
- **Next:** Phase 5 item 7 — Indonesia (Tarumanagara, Kalingga, Kediri, Singhasari, Sunda, Demak, Banten, Ternate and Tidore, Gowa and the VOC are not drawn; Srivijaya, Medang, Majapahit, Mataram and Aceh are schematic rings).

#### Day 103 — Phase 5 item 7: Indonesia globe refinement (Timeline + Globe) — merged #121

Indonesia had a 9-item timeline with no sources. Before 1815 it was drawn by five schematic rings from the Day 59 Southeast Asia set — `srivijaya`, `medang-kingdom`, `majapahit-empire`, `mataram-sultanate` and `aceh-sultanate` — plus the Dutch Republic's `java-bali` box, so Kutai, Tarumanagara, Kalingga, Sunda, Bali, Kediri, Singhasari, Pasai, Demak, Banten, Cirebon, the eastern sultanates and the VOC's real holdings were not drawn. The nations layer draws `indonesia` from 1815, so this pack stops by 1813.

- **Timeline:** 9 → 39 sourced items. The 9 old items get sources, and 30 new items add Kutai, Tarumanagara, Kalingga, Sunda and Galuh, Medang and the Sailendras, Bali under the Warmadewas, Airlangga and Kediri, Singhasari, the Mongol invasion, Samudera Pasai, Malayu–Dharmasraya and Pagaruyung, Gajah Mada and Hayam Wuruk, Demak, Cirebon, Banten, Aceh, Blambangan, Gelgel and the Bali kingdoms, Ternate and Tidore, Gowa–Tallo, Bone, Banjar, Kutai Kartanegara, Pajang and Surabaya, the Mataram sultanate, Surakarta and Yogyakarta, Batavia, the spice islands, Daendels and Raffles, and the Padri and Java wars. All 141 Wikipedia sources checked (HTTP 200, no disambiguation pages), lazy-loaded from `data/countries/indonesia.json`.
- **Globe (to 1815):** 30 polities, 192 keyframes (was 5 rings, 27 keyframes). New: `kutai-martadipura` (c. 400–550, low certainty), `tarumanagara` (400–666), `kalingga` (640–750), `sunda-kingdom` (670–1577, Galuh 1333–1477), `bali-warmadewa` (914–1341), `pagaruyung` (1347–1813), `kediri-kingdom` (Kahuripan 1019, Kediri 1044–1220), `janggala` (1046–1130), `singhasari` (1222–1290), `samudera-pasai` (1267–1520), `demak` (1476–1549), `cirebon` (1479–1812), `banten-sultanate` (1528–1812, Lampung from 1552), `pajang` (1568–1585), `surabaya` (1551–1622), `surakarta-yogyakarta` (1757–1813), `blambangan` (1480–1765), `gelgel` (1480–1813, Lombok 1540–1640 and from 1680), `banjar-sultanate` (1526–1813), `kutai-kartanegara` (1300–1813), `gowa-tallo` (1510–1813), `bone-sultanate` (1500–1813), `ternate-sultanate` (1551–1813) and `tidore-sultanate` (1521–1813) on Halmahera, and `voc` (1619–1813: Batavia, Hoamoal 1656, the Priangan 1678, Buru 1685, the north coast, Surabaya and Madura 1745, Blambangan 1768; Dutch East Indies 1800, British Java 1811). Replaced with the same ids: `medang-kingdom` (732–1015, East Java from 929), `majapahit-empire` (1293–1525: Bali 1343, Central Java 1350, Palembang 1377–1403, Daha from 1478), `mataram-sultanate` (1587–1755) and `aceh-sultanate` (1500–1812, Pasai 1524, Aru and Deli 1575–1674). `srivijaya` (683–1340, Dharmasraya from 1275) keeps its object and peninsula regions.
- **Pieces: 55** Natural Earth 1:10m pieces, one per island (provinces cut into historical regions).
- **Trims:** the Dutch Republic's `java-bali` box is dropped (the VOC shape replaces it), and the Brunei 1520/1600 and Sulu Sabah rings are notched off the pack's pieces (10 checksummed region-keyframes). Malacca and Johor keep Riau. No Malay-peninsula or southern-Thai ring reached the pieces, and no hold or edge-grace change was needed. A scan every year from 395 to 1815 finds no overlap.
- **Cities / pins:** 31 new cities (Muara Kaman, Bogor, Bedulu, Tuban, Kediri, Singhasari, Samudera Pasai, Dharmasraya, Kawali, Pagaruyung, Gelgel, Gresik, Ternate, Demak, Cirebon, Banda Neira, Banjarmasin, Banten, Semarang, Pajang, Ambon, Watampone, Kupang, Padang, Kartasura, Klungkung, Bengkulu, Surakarta, Pontianak, Banyuwangi, Tenggarong). Bogor is Pakuan Pajajaran from 1482 and Buitenzorg from 1746, Kediri is Daha until 1527 and Bengkulu is Bencoolen until 1824. 53 pins on the new timeline items.
- **Validate:** Indonesia is a thirty-eighth row in `scripts/check-country-packs.js`. It checks rings on land, sources, 45 capitals inside, who is on and gone at 11 and 19 sample years, the redrawn Srivijaya regions, the dropped `java-bali` region, present and notOver tests on the Dutch, Brunei and Sulu neighbours, and no overlap with 12 neighbouring shapes every 5 years from 400 to 1813. `check-southeast-asia.js` accepts the replaced Medang, Majapahit, Mataram and Aceh. Day 103 assertions are in `check-overlay-lifespan.js` and era samples in `check-cities.js`.
- **Honesty:** the pieces are modern provinces cut on straight lines, not historical borders. Kutai, Tarumanagara, Kalingga, Sunda's early centuries, Pajang, Surabaya, Banjar, Kutai Kartanegara, Bone, Ternate and Tidore are conjectural. Not drawn: Ternate, Tidore, Ambon and Banda themselves (too small for the globe's land); Majapahit's and Srivijaya's tributaries beyond their core; Jayakatwang's Kediri (1292–1293), Trunajaya (1674–1680) and Surapati (1686–1706); Luwu, Wajo, Bima, Sumbawa, Buton, Jailolo, Bacan, Sambas, Pontianak, Palembang and Jambi as sultanates; the VOC's posts in Makassar, Kupang, Padang and Palembang; the Portuguese in Solor and Timor; New Guinea.
- **Preview:** https://theeverythingtimeline.com/pr-preview/pr-121/
- **Next:** Phase 5 item 7 — Iran (Elam, the Medes, the Tahirids, the Buyids and Ziyarids of Iran, the Afsharids, the Zands and the early Qajars are not drawn; Achaemenid, Parthian, Sasanian and Safavid are schematic rings).

#### Day 104 — Phase 5 item 7: Iran globe refinement (Timeline + Globe) — done-in-PR

Iran had an 8-item timeline with no sources. Before 1815 it was drawn by schematic rings (Achaemenid, Seleucid, Parthian, Sasanian, Umayyad, Abbasid, Timurid, Safavid and the Mongol Empire's `persia`) and other countries' packs (Samanids, Ghaznavids, Seljuks, Khwarezmia, the Hotaki), so Elam, the Medes, the Iranian dynasties of the caliphal age, the Ilkhanate and its successors, the Afsharids, Zands and Qajars were not drawn. The nations layer draws `iran` from 1815, so this pack stops by 1813.

- **Timeline:** 8 → 43 sourced items. The 8 old items get sources, and 35 new items add Proto-Elam, Jiroft, Awan, the Sukkalmah, Middle and Neo-Elam, Mannaea, the Medes, Anshan, the Arab conquest, Tabaristan, the Abbasid revolution, the Tahirids, Saffarids, Alids, Sajids, Ziyarids, Buyids, the Azerbaijan dynasties, the Kakuyids, Seljuks, Kerman Seljuks, Nizaris, Eldiguzids, Salghurids, the Khwarazmian and Mongol invasions, the Ilkhanate, the successors of the Ilkhans, Timur, the Turkmen confederations, the Ottoman–Safavid wars, Abbas and Isfahan, Nader Shah, the Zands and the rise of the Qajars. All 178 sources checked (HTTP 200, no disambiguation pages), lazy-loaded from `data/countries/iran.json`.
- **Globe (to 1813):** 25 new polities with 214 keyframes: `elam` (−2700 to −551), `mannaea`, `median-kingdom`, `anshan-persis`, `dabuyids`, `tahirids`, `alavids-tabaristan`, `sajids`, `ziyarids`, `buyids-iran`, `sallarids`, `rawwadids`, `kakuyids`, `kerman-seljuks`, `eldiguzids`, `salghurids`, `qutlugh-khanids`, `ilkhanate`, `chobanids`, `injuids`, `muzaffarids`, `sarbadars`, `afsharid-dynasty`, `zand-dynasty` and `qajar-dynasty`. Redrawn in place with the same ids (129 keyframes): the Sasanian, Umayyad, Abbasid, Timurid and Safavid Iran rings (the late Safavids to 1735 inside `safavid-empire`), and Iranian regions added to the Saffarids, Seljuks, Seljuks of Iraq, Jalayirids and the Qara and Aq Qoyunlu.
- **Pieces: 29** (Natural Earth provinces and the Central Asia pack's Iranian pieces, sharing borders point for point).
- **Trims and holds:** the Mongol Empire's `persia` is dropped; its Central Asia and steppe rings and the Ottoman Anatolia ring are notched off the pack's pieces (71 checksummed region-keyframes; the Mongol ring is cut on land only so it still wraps the Caspian). The Mongol Empire holds its 1254 shape to 1255, 1256 and 1271; the Safavids and Umayyads use a one-year fade (`edgeGrace: 1`). The Achaemenid, Seleucid and Parthian rings are kept as the schematic rings they are.
- **Cities / pins:** 34 new cities (Anshan, Konar Sandal, Hasanlu, Dur-Untash, Rayy, Tus, Hecatompylos, Istakhr, Firuzabad, Ahvaz, Nishapur, Qazvin, Shushtar, Gundishapur, Bishapur, Kerman, Bam, Siraf, Ardabil, Yazd, Kermanshah, Jurjan, Amol, Maragheh, Qom, Kashan, Sari, Astarabad, Urmia, Sabzevar, Hormuz, Soltaniyeh, Bandar Abbas, Bushehr); Rayy is Rhagae until 650, Ahvaz Hormizd-Ardashir until 640, Kerman Veh-Ardashir until 900 and Firuzabad Ardashir-Khwarrah until 1000; 54 pins on the new timeline items.
- **Validate:** Iran is a thirty-ninth row in `scripts/check-country-packs.js` (rings on land, sources, 45 capitals inside, who is on and gone at 22 sample years each, the redrawn regions, the dropped `persia`, present and notOver tests on the Mongol and Ottoman neighbours, and no overlap with 56 neighbouring shapes every 5 years from 2700 BCE to 1813). Day 104 assertions are in `check-overlay-lifespan.js` and era samples in `check-cities.js`.
- **Honesty:** the pieces are modern provinces grouped, not historical borders. Elam's early phases, Mannaea, Media, Anshan, the Dabuyids, Alids, Sajids and Sallarids are approximate or conjectural. Not drawn: Elam's highland neighbours (Marhashi, Shimashki), the Nizari castle network, the Khwarazmian Iran of Jalal al-Din (1225–1231), Mazandaran's Bavandids, Luristan's atabegs, the Kurdish dynasties of Kurdistan, the Qara Khitai of Kerman beyond the Qutlugh-Khanids, the Georgian and Ottoman Azerbaijan after 1724 and the Russian Caspian after 1722, and the Persian Gulf islands.
- **Preview:** _this PR._
- **Next:** Phase 5 item 7 — Türkiye (Phrygia, Urartu, the Seljuks of Rum, the Danishmends, Trebizond, the Anatolian beyliks and the early Ottoman beylik are not drawn).

#### Day 105 — Phase 5 item 7: Türkiye globe refinement (Timeline + Globe) — done-in-PR

Türkiye had a 6-item timeline. Before 1815 it was drawn only by the Hittite, Lydian, Byzantine, Seljuk and Ottoman shapes, so Phrygia, Urartu, the Seljuks of Rum, the Danishmends, Trebizond, the Anatolian beyliks and the early Ottoman beylik were not drawn. The nations layer draws `turkey` from 1815, so this pack stops by 1813.

- **Timeline:** 6 → 24 sourced items (74 sources). 18 new items add the Hittites, Urartu, Phrygia, Lydia, Persian, Hellenistic, Roman and Byzantine Anatolia, Manzikert, the Danishmendids, the Sultanate of Rum, Trebizond, Armenian Cilicia, the Anatolian beyliks, the Karamanids, the early Ottoman beylik, the fall of Constantinople and Selim and Suleiman.
- **Globe (to 1813):** 10 new polities with 86 keyframes (with holds): `urartu` (−860 to −600), `phrygia` (−800 to −681), `danishmends` (1071–1175), `sultanate-of-rum` (1077–1299), `empire-of-trebizond` (1204–1460), `cilician-armenia` (1080–1370), `karamanids` (1250–1486), `west-anatolian-beyliks` (1300–1388), `candar-beylik` (1292–1460) and `ottoman-beylik` (1299–1452). Redrawn in place with the same ids: Hittite Anatolia and Lydian Anatolia.
- **Pieces: 22** (81 Natural Earth Turkish provinces grouped into historical regions, sharing borders point for point).
- **Trims and holds:** 83 checksummed region-keyframes notch the Mongol Central Asia and steppe rings, the Greek coastal rings, Assyria and the Ottoman Anatolia–Balkans ring off the pack's pieces; the Ottoman notch is pushed into the sea so the Rhodes hole stays inside. The Ottoman ring holds its notched keyframes to 1498, has a 1452 copy of 1453 and a 1909 copy of 1900, and uses `edgeGrace: 2`, so its lead-in no longer fades in over the Ottoman beylik and Karaman while it still soft-fades at 1910. The Hittite, Rum, Ottoman beylik and Urartu shapes leave out the Diyarbakır piece's southern strip, where the older Mitanni, Assyria, Mosul and Qara Qoyunlu rings reach in. The overlap scan every 5 years finds no pairs.
- **Cities / pins:** 15 new cities (Amasya, Sivas, Kayseri, Van, Diyarbakır, Antalya, Gaziantep, Erzurum, Mardin, İznik, İzmit, Karaman, Söğüt, Manzikert, Sis); 22 pins on the Türkiye timeline items.
- **Validate:** Türkiye is a fortieth row in `scripts/check-country-packs.js` (capitals inside, who is on and gone at sample years, the redrawn Hittite and Lydia regions, notOver tests on trimmed neighbours, and no overlap with neighbouring shapes every 5 years from 1650 BCE to 1500). Day 105 assertions are in `check-overlay-lifespan.js` and era samples in `check-cities.js`.
- **Honesty:** the pieces are modern provinces grouped, not historical borders. Phrygia and the early beylik edges are approximate or conjectural. Not drawn: the Kaska coast, the brief restoration of the west beyliks after Ankara (1402), and the Diyarbakır beyliks (Aq Qoyunlu) beyond the older rings.
- **Preview:** _this PR._
- **Next:** Phase 5 item 7 — Egypt (one of the 20 countries still Globe `partial`).

#### Day 106 — Phase 5 item 7: Egypt globe refinement (Timeline + Globe) — done-in-PR

Egypt had a 7-item timeline. Before 1815 it was drawn by the older Ancient Egypt, Kush, Persian, Ptolemaic, Roman, Byzantine, Sasanian, caliphal and Ottoman shapes, some of them crude boxes, so the Hyksos, Saite Egypt, the last native dynasties, Roman and Byzantine Egypt and the Islamic dynasties of Egypt were not drawn as their own shapes. The nations layer draws `egypt` from 1815, so this pack stops by 1813.

- **Timeline:** 7 → 27 sourced items (76 sources).
- **Globe (to 1813):** 11 polities with 38 keyframes: `hyksos` (east Delta), `late-period-egypt` (Saite Egypt, −663 to −526), `native-dynasties-egypt` (−403 to −346), `roman-egypt` (−30 to 393), `byzantine-egypt` (395–639, empty 618–629), `tulunids`, `ikhshidids`, `fatimid-caliphate-egypt`, `ayyubid-sultanate`, `mamluk-sultanate` and `muhammad-ali-egypt` (1805–1813). Redrawn in place: Ancient Egypt's `egypt` region.
- **Pieces: 18** (27 Natural Earth Egyptian governorates grouped into historical regions, sharing borders point for point).
- **Trims, drops and holds:** 54 checksummed region-keyframes notch the Roman, Ottoman, Byzantine, Abbasid and Sasanian rings off the pack's pieces. Older `egypt` regions of Kush, Byzantium and the Ottomans (1400–1518) are dropped; region drops also remove Ancient Egypt's Levant and Sudanese `nile-upper`, Sasanian and Abbasid `egypt` where the pack polities replace them. For the Roman mediterranean ring the cut adds a 0.6° offshore sea margin, a 0.25° westward offset of the north-west land border, and inside a 1.5° buffer of Sinai everything south of the boundary common to the Roman keyframes 90–395, so morphs between keyframes no longer sweep across Sinai or the north-west corner. Extra collinear vertices on the 395 ring's northern edges move the edge-fade centroid north-west so the Roman fade-out after 395 stays out of western Egypt. No dense Roman holds or Roman `edgeGrace` (they would freeze or distort Roman borders elsewhere). Holds: Ottoman, Sasanian and Achaemenid only. The overlap scan every 5 years from 3000 BCE to 1813 finds no pairs.
- **Cities / pins:** 12 new cities (Heliopolis, Sais, Tanis, Avaris, Pi-Ramesses, Heracleopolis, Akhmim, Elephantine, Siwa, Pelusium, Damietta, Rosetta); 30 pins on the Egypt timeline items.
- **Validate:** Egypt is a forty-first row in `scripts/check-country-packs.js` (capitals inside, who is on at sample years, notOver tests on trimmed neighbours, and no overlap with neighbouring shapes every 5 years from 3000 BCE to 1813). Day 106 assertions are in `check-overlay-lifespan.js`.
- **Honesty:** the pieces are modern governorates grouped, not historical borders. Desert and oasis edges and the Sinai frontier are approximate. The Roman ring is cut back to a common boundary near Sinai and given an offshore margin, so the older Roman shape loses some Red Sea / Gulf of Aqaba and offshore sea shading near Sinai and a narrow strip west of Egypt's north-west corner.
- **Preview:** _this PR._
- **Next:** Phase 5 item 7 — Canada (one of the 19 countries still Globe `partial`).

#### Day 107 — Phase 5 item 7: Canada globe refinement (Timeline + Globe) — done-in-PR

Canada had a 7-item timeline without sources. Before 1815 it was drawn only by rough British, French and colonial-Americas rings (one of them a French `canada-east` still drawn in 1814), the Thirteen Colonies ring reaching over Nova Scotia and southern Québec, and the Haudenosaunee ring, so the Wendat, New France, British North America, Rupert's Land and the North West Company were not drawn as their own shapes. The nations layer draws British North America and Rupert's Land from 1815, so this pack stops by 1813.

- **Timeline:** 7 → 25 sourced items (75 sources).
- **Globe (to 1813):** 5 polities with 51 keyframes: `wendat-confederacy` (Wendake, 1450–1649), `new-france` (Acadia 1604, Canada 1608, royal province 1663, Île Royale and Île Saint-Jean after Utrecht 1713, to the fall of Quebec 1759), `british-north-america` (Nova Scotia and Newfoundland 1713, New Brunswick 1756, Cape Breton and St John's Island 1759, Quebec 1760, the Quebec Act 1774, New Brunswick 1784, Upper and Lower Canada 1791, Labrador to Newfoundland 1809, to 1813), `hudsons-bay-company` (Rupert's Land: bayside 1670, inland 1774 and 1795) and `north-west-company` (Athabasca 1779, Mackenzie 1789, New Caledonia 1805, Columbia 1807). Every step carries a confidence level and reason; charter and treaty claims are marked conjectural.
- **Pieces: 22** (11 Natural Earth provinces cut along straight lines; the St Lawrence filled between Lake St Francis and the estuary; re-partitioned so neighbours share borders point for point).
- **Trims, drops and holds:** 11 checksummed region-keyframes notch the Thirteen Colonies (`east-north-america`), British Atlantic and Haudenosaunee rings off the pack's pieces, with a land and sea margin on the Canadian side only. The British `canada-east` (1780–1814), French `canada-east` and colonial `new-france` rings are dropped. One hold: Haudenosaunee 1649←1500, so its ring does not grow over Wendake before 1650. No holds or grace changes on the global British or French empires. The overlap scan every year from 1450 to 1813 finds no pairs.
- **Cities / pins:** 19 new cities (L'Anse aux Meadows, Sainte-Marie among the Hurons, Tadoussac, Port-Royal / Annapolis Royal, Trois-Rivières, St. John's, Louisbourg, Moose Factory, York Factory, Fort Prince of Wales / Churchill, Fort Frontenac / Kingston, Charlottetown, Cumberland House, Fredericton, Fort Chipewyan, Edmonton House, Fort William, Fort St. James, Yuquot); 30 pins on the Canada timeline items.
- **Validate:** Canada is a forty-second row in `scripts/check-country-packs.js` (capitals inside, who is on and gone at sample years, dropped regions, notOver tests on trimmed neighbours, and no overlap with neighbouring shapes every 5 years from 1450 to 1813 in the south-east box). Day 107 assertions are in `check-overlay-lifespan.js`; the French 1700 assertion now expects New France from the pack instead of the French `canada-east` ring.
- **Honesty:** the pieces are modern provinces cut along straight lines, not historical borders. Rupert's Land and the North West Company country are trading claims over Cree, Anishinaabe, Dene, Blackfoot, Dakelh and other nations' lands, not governed territory. Not drawn as own shapes: Inuit and most First Nations (the Inuit stay in the peoples layer), the Norse camp (a city and pin only), Spanish Nootka, and the French hold on the Hudson Bay posts 1686–1713.
- **Preview:** _this PR._
- **Next:** Phase 5 item 7 — United States of America (one of the 18 countries still Globe `partial`).

#### Day 108 — Phase 5 item 7: United States globe refinement (Timeline + Globe) — done-in-PR

The United States had a 10-item timeline with no sources. On the globe before 1815 it was drawn by the schematic British `east-north-america` / Colonial Americas `british-atlantic` rings (and Indigenous overlays), while Spanish Florida, colonial Louisiana and the Spanish Borderlands north of Mexico were missing after Mexico Day 82 dropped `new-spain-north`. This pack draws six pre-1815 polities on 55 Natural Earth pieces and stops by 1813.

- **Timeline:** 10 → 26 sourced items (78 sources).
- **Polities (6, 58 keyframes):** New Netherland, Thirteen Colonies, United States (to 1813), colonial Louisiana, Florida, Spanish Borderlands (New Mexico / Texas / Alta California).
- **Dropped:** British `east-north-america` (1700–1814), Colonial Americas `british-atlantic` (1700, 1800).
- **Neighbour notches:** Cherokee, Muscogee, Comanche, Powhatan; pre-1850 Haudenosaunee keyframes dropped inside pack pieces.
- **Cities / pins:** +18 cities, +29 event pins.
- **Validate:** `PACK=us` / `PACK=canada` / `PACK=china`, `check-overlay-lifespan.js`, local schema validation.
- **Next:** Phase 5 item 7 — Australia (one of the 17 countries still Globe `partial`).

#### Day 109 — Phase 5 item 7: Australia globe refinement (Timeline + Globe) — done-in-PR

Australia had a 6-item timeline with no sources. On the globe before 1815 it was drawn only by the British Empire's schematic `australia-east` foothold (from 1780). Aboriginal Australia stayed on the peoples and presence layers. This pack draws New South Wales and Van Diemen's Land on Natural Earth pieces and stops by 1813.

- **Timeline:** 6 → 16 sourced items (48 sources).
- **Polities (2, 14 keyframes):** New South Wales (1788–1813), Van Diemen's Land (1803–1813).
- **Dropped:** British `australia-east` (1780–1920).
- **Cities / pins:** +9 cities, +15 event pins.
- **Validate:** `PACK=australia` / `PACK=china`, `check-overlay-lifespan.js`, local schema validation, cities.
- **Next:** Phase 5 item 7 — Ethiopia (one of the 16 countries still Globe `partial`).

#### Day 110 — Phase 5 item 7: Ethiopia globe refinement (Timeline + Globe) — done-in-PR
- **Shipped:** Ethiopia country pack on 14 Natural Earth pieces (ETH kilils + ERI + Himyar). Timeline 8 → 20 sourced items (60 sources). Polities (4, 38 keyframes): Aksum, Zagwe, Adal Sultanate, Ethiopian Empire (Day 58 rings replaced by id). Pack stops by 1813.
- **Globe:** `src/globe-pack-ethiopia.js` wired into overlays; cities (Yeha, Harar, Adwa, Debre Berhan, Massawa) and 14 country pins.
- **Checks:** PACK=ethiopia country-packs, lifespan, schema, cities, lidar-shapes.
- **Next:** Phase 5 item 7 — Nigeria (one of the 15 countries still Globe `partial`).

#### Day 111 — Phase 5 item 7: Nigeria globe refinement (Timeline + Globe) — done-in-PR

Nigeria had a 9-item timeline with no sources. On the globe before 1815 it had only the Day 58 schematic Hausa, Sokoto, Benin and Oyo rings, plus the Chad pack's Kanem–Bornu in the north-east. This pack redraws those four on Natural Earth pieces and adds seven more states; it stops by 1813.

- **Timeline:** 9 → 24 sourced items (72 sources).
- **Polities (11, 85 keyframes):** Hausa city-states (1100–1808), Kebbi (1516–1806), Sokoto Caliphate (1804–1813), Benin (1200–1813), Oyo (1400–1813), Ife (1000–1813), Nri (950–1813), Nupe (1531–1813), Igala (1500–1813), Kwararafa (1500–1813), Aro Confederacy (1690–1813).
- **Pieces:** 30 state pieces cut clear of the Chad and Cameroon pieces; no neighbour trims needed.
- **Cities / pins:** +9 cities, +16 event pins.
- **Validate:** `PACK=nigeria` / `PACK=chad` / `PACK=cameroon` / `PACK=china`, `check-overlay-lifespan.js`, `check-inland-africa.js`, local schema validation, cities.
- **Next:** Phase 5 item 7 — Poland (one of the 14 countries still Globe `partial`).

#### Day 112 — Phase 5 item 7: Poland globe refinement (Timeline + Globe) — done-in-PR

Poland had a 7-item timeline with no sources. On the globe before 1815 it had no polity of its own — only the schematic Holy Roman Empire ring (c. 980–1260) over its western half and the Viking-age ring touching the Pomeranian coast. This pack adds sixteen polities on Natural Earth pieces and stops by 1813.

- **Timeline:** 7 → 31 sourced items (93 sources).
- **Polities (16, 171 keyframes):** Kingdom of Poland (960–1794), Old Prussians and Yotvingians (960–1282), Duchy of Pomerania (1005–1636), Duchy of Pomerelia (1227–1294), Silesian duchies (1138–1813), Duchy of Masovia (1138–1525), Red Ruthenia (981–1339), Grand Duchy of Lithuania (1320–1794), Teutonic Order (1230–1524), Margraviate of Brandenburg (1250–1700), Swedish Pomerania (1637–1719), Duchy of Prussia (1525–1700), Kingdom of Prussia (1701–1813), Galicia (1772–1813), Duchy of Warsaw (1807–1813), Białystok Oblast (1807–1813).
- **Pieces:** 34 voivodeship pieces with straight-line cuts along historical boundaries.
- **Fixes:** Holy Roman Empire (980/1050/1250) and Viking-age (900) rings notched with checksums; HRE holds to 1049/1249 and edgeGrace 1 so it doesn't sweep over Silesia.
- **Cities / pins:** +20 cities, +24 event pins.
- **Validate:** `PACK=poland` / `PACK=china` country packs, `check-overlay-lifespan.js`, `check-inland-africa.js`, local schema validation, cities; 5-year overlap scan 960–1813 clean apart from four listed 12% fade-out remnants.
- **Next:** Phase 5 item 7 — Russian Federation (one of the 13 countries still Globe `partial`).



### 13. Fill the globe, region by region (after the packs above)

Once packs reach a region, do a pass over the whole region to fill gaps between countries:

- Central Asia and the steppe
- The Caucasus
- The Andes before the Inca (Chavín, Moche, Nazca, Wari, Tiwanaku, Chimú)
- Central Africa
- Pacific islands (Lapita, Polynesian voyaging, Tonga, Hawaiʻi)
- Siberia and Arctic peoples
- Also: the Horn of Africa, Tibet and the Himalaya, Mongolia and Manchuria, the Amazon basin, Australia beyond the Aboriginal band, and Madagascar

**City and pinned-event density.** Each pass also adds cities and pinned events, so zooming in anywhere usually turns up something.

**Density check (cheap).** Add a small script, `scripts/density-report`, to run by hand, not in the build. It prints a grid of regions × centuries with shape, city and event counts and flags empty cells. That empty-cell list is what the regional passes work from. It only reads the existing static data and does not change the data format.

### 14. Topic packs (later)

Potential topic packs:

- Climate history
- Medicine and disease
- Law and political systems
- Language and writing systems
- Food and agriculture
- Exploration and migration
- Space exploration
- Computing and AI
- Energy transitions

### 15. Richer modern history (later)

The 1900–present period could become much deeper:

- World Wars
- Cold War
- decolonization
- globalization
- internet
- climate change
- pandemics
- AI
- modern geopolitics

## Phase 6 — Product polish and accessibility

### 16. Visual polish

Make the project feel like a polished interactive atlas.

- clearer visual hierarchy
- refined event cards
- better empty/loading states
- improved typography and spacing
- more intentional color system

### 17. Performance

As datasets grow, optimize rendering and interaction.

- memoized swim-lane layouts
- indexed hit-testing
- lazy-loaded view data
- reduced label density on small screens
- profiling for mobile devices

### 18. Accessibility

Canvas-heavy interfaces need a semantic layer.

- keyboard navigation
- screen-reader-accessible event lists
- detail panels with proper focus management
- reduced-motion options
- high-contrast improvements

### 19. PWA/offline support

Make the app installable and usable offline.

- service worker
- app manifest
- offline dataset caching
- home-screen icon

## Suggested next PRs

A sensible near-term sequence:

1. Search current view.
2. Active view label and country context improvements.
3. Data validation script and CI check.
4. Sources/citations field and detail-panel display.
5. Filters for swim-lane categories. ✅ Day 7
6. Compare mode. ✅ Day 8
7. Bookmarks and saved trails. ✅ Day 9
8. Globe view shell. ✅ Day 10
9. Interactive globe prototype. ✅ Day 11
10. Historical overlay data model (PR C). ✅ Day 12
11. First historical overlays on the globe (PR D). ✅ Day 13
12. Overlay polish — z-fight fix + denser empires (Day 14). ✅
13. Overlay UI polish — unique colors + layout split (Day 15). ✅
14. Overlays sidebar cleanup — caption/borders stack (Day 16). ✅
15. Denser globe overlays — ancient + colonial pass (Day 17). ✅
16. Clamp globe overlay lifespans (Day 18). ✅
17. Early Bronze Age globe fill — 3000–1200 BCE (Day 19). ✅
18. Living borders — morph between overlay keyframes (Day 20 / PR F slice 1). ✅
19. Living borders polish — denser non-rect keyframes + softer edges (Day 21 / PR F slice 2). ✅
20. Living borders — fragment/split distant colonies (Day 22 / PR F slice 3). ✅
21. Denser overlay coverage — Aztec/Inca rise + thin empires (Day 23). ✅
22. Densify remaining 2-keyframe globe overlays (Day 24 / PR F densify backlog). ✅
23. Globe overlays for remaining timeline civilisations (Day 25 — polity gap closed). ✅
24. Overlap polygon z-fight fix — stable altitude offsets (Day 26). ✅
25. People packs (human-atlas layer 2) — first pack + layer toggle (Day 27). ✅
26. People pack 2 — global ethnolinguistic coverage (Day 28). ✅
27. Human presence layer (human-atlas layer 3) — first inhabited-footprint slice (Day 29). ✅
28. Presence densify / more hearths — presence pack 2 (Day 31). ✅
29. Timeline ↔ globe integration (PR E) — Day 30. ✅
30. Further living-border / topology polish — ocean gaps (polygon holes) + eased morph (Day 32 / PR F slice 4). ✅
31. Phase 5 content expansion — country pack 1 (Peru, Ghana, Kenya, Morocco, Iraq, Philippines; 32 → 38 countries; globe links synced) — Day 33. ✅
32. Review feedback round (Arthur, 7 Oct): A flicker root-cause fix (Day 34) ✅; B peoples vs polities distinct + Both always + peoples persist (Day 35) ✅; C presence fills modern globe (Day 36) ✅; D fullscreen globe mode (Day 37) ✅. All four in review as stacked PRs.
33. Phase 4b (Arthur, 8 Oct: deep zoom + real borders) — Day 38 modern nations 1914–2025 ✅ (merged) → Day 39 zoom closer without floating shapes ✅ (merged) → Day 40 review A: layer toggles + zoomable scrubber ✅ (merged) → Day 40 review B: NASA GIBS tiles + Day 42 finer borders ✅ (merged) → dated cities (built with Phase 4c item 3, Day 43) ✅ (merged, #49) → Day 43 finer splits.
34. Phase 4c (Arthur, 8 Oct) — real nations 1815–1914 (Day 41) ✅ (merged, #47) → labels by zoom (Day 42) ✅ (merged, #48) → dated cities + pinned events (Day 43) ✅ (merged, #49) → showing uncertainty (Day 44) ✅ (merged, #50) → trade routes and migrations → coverage between empires → space background (stars, Milky Way, constellations).
35. Phase 5 continued — topic pack 1 (item 13, e.g. Medicine & disease or Climate history) or country pack 2, alternating; keep globe-entity links in sync; only revisit topology if a review spots stiff morphs.
36. Feedback & paid features discovery (Arthur, 9 Oct) — Day 45 feedback button ✅ (merged, #51) → Day 50 Formspark endpoint ✅ → tally "would you pay for…?" answers.
37. Custom domain theeverythingtimeline.com (Day 46) ✅ (merged, #52) → per-year share pages + og images.
38. Aesthetics refresh + Timeline/Globe switch (Arthur, 9 Oct) — Day 47 ✅ (merged, #53).
39. Globe opens full screen by default (Arthur, 9 Oct) — Day 48 ✅ (merged, #54).
40. Globe load speed + globe/timeline loaders (Arthur, 9 Oct) — Day 49 ✅ (merged, #55).
41. Data architecture — static data files (Day 51) ✅ (merged, #57).
42. Tip jar (Day 52) ✅ (merged, #58; addresses guarded by scripts/check-support.js).
43. Phase 4c item 5 — trade routes (Day 53) ✅ (merged, #59) → migrations (Day 55, step 5.2) ✅ (in review, #61).
44. Ancient Greek world 1600–146 BCE (Arthur, 11 Oct; Day 56) ✅ (done-in-PR, #62).
45. Early medieval world 500–1000 (Phase 4c step 6.1; Day 57) ✅ (done-in-PR, #63; stacks on #62).
46. Inland Africa (Phase 4c step 6.2; Day 58) ✅ (done-in-PR).
47. Southeast Asia (Phase 4c step 6.3; Day 59) ✅ (done-in-PR).
48. Native American nations after 1500 (Phase 4c step 6.4; Day 60) ✅ (done-in-PR).
49. Phase 4c step 7.1 — stars / Milky Way (Day 61) ✅ (done-in-PR).
50. Phase 4c step 7.2 — constellations (Day 62) ✅ (done-in-PR).
51. Item 8 — lidar finds: 8.1 hidden-cities pins (Day 63) ✅ (merged, #77) → 8.2 honest shape updates (Day 64) ✅ (done-in-PR).
52. Phase 5 country packs covering both views (Timeline + Globe): pack 1 globe backfill — Peru (Day 65) ✅ (merged, #79).
53. Pack 1 globe backfill — Ghana (Day 66) ✅ (merged, #80).
54. World population readout on the globe (Day 67) ✅ (done-in-PR).
55. Pack 1 globe backfill — Morocco (Day 68) ✅ (merged, #82).
56. Pack 1 globe backfill — Kenya (Day 69) ✅ (done-in-PR).
57. Pack 1 globe backfill — Iraq (Day 70) ✅ (done-in-PR).

#### Day 113 — Phase 5 item 7: Russian Federation globe refinement (Timeline + Globe) — done-in-PR

Russia had a 7-item timeline with no sources. On the globe before 1815 it had no polity of its own — only older schematic rings (Kievan Rus, the Mongol steppe, the schematic Russian Empire from 1721) crossing it. This pack adds nineteen polities on Natural Earth pieces and stops by 1813.

- **Timeline:** 7 → 33 sourced items (85 sources).
- **Polities (19, 222 keyframes):** Rus’ principalities (862–1237), Novgorod (988–1477), Pskov (1348–1509), Vladimir-Suzdal (1125–1362), Tver (1247–1484), Ryazan (1238–1520), Lithuanian Smolensk and Bryansk (1360–1502), Polish-Lithuanian Smolensk (1611–1653), Volga Bulgaria (900–1235), Cumans (1060–1238), Golden Horde (1240–1501), Kazan (1438–1551), Astrakhan (1466–1555), Nogai Kuban (1560–1782), Kalmyk Khanate (1633–1770), Sibir (1490–1585), Moscow (1283–1813), Swedish Ingria (1617–1720), Teutonic/Prussian Königsberg (1255–1813).
- **Pieces:** 79 federal-subject pieces, with straight-line splits of Leningrad/St Petersburg, Amur, Kalmykia and Chukotka.
- **Fixes:** Kievan Rus, Kimek–Kipchak, Mongol, Ottoman, Kazakh, Nogai, Qing Mongolia and schematic Russian Empire rings notched with checksums; Kievan Rus north and Volga fringe rings dropped; holds for Kievan Rus, the Mongol steppe and Qing; schematic Russian Empire edgeGrace 1.
- **Cities / pins:** +24 cities, +26 event pins.
- **Validate:** `PACK=russia` / `PACK=poland` / `PACK=china` country packs, `check-overlay-lifespan.js`, schema validation, cities; yearly neighbour overlap scan 860–1815 and 5-year 0.1° grid scan.
- **Next:** Phase 5 item 7 — Sweden (one of the 12 countries still Globe `partial`).

#### Day 114 — Phase 5 item 7: Sweden globe refinement (Timeline + Globe) — done-in-PR

Sweden had a 7-item timeline with no sources and no pre-1815 polity of its own on the globe (only the schematic `viking-age` Scandinavia ring crossing it). This pack adds nine pre-1815 polities on 24 Natural Earth county pieces and stops by 1813.

- **Timeline:** 7 → 30 sourced items (90 sources).
- **Polities (9, 72 keyframes):** Svear Realm (600–994, 5 kf), Götar Lands (600–994, 5 kf), Gutnish Commonwealth (600–1360, 5 kf), Jämtland Commonwealth (800–1177, 5 kf), Sápmi Northern Siidas (600–1606, 7 kf), Danish Skåneland (800–1331, 5 kf), Denmark Skåneland & Gotland (1360–1657, 8 kf), Norway Bohuslän & Jämtland (872–1657, 9 kf), Kingdom of Sweden (995–1813, 23 kf; Kalmar Union / Vasa / Swedish Empire / Age of Liberty).
- **Pieces:** 24 Swedish county pieces (21 counties with straight-line splits for Bohuslän, Västerbotten coast/Lapland, and Norrbotten coast/Lapland).
- **Fixes:** `viking-age` Scandinavia ring notched off Sweden at 800, 900 (post-Poland), 1000, and 1060 with checksums, `edgeGrace: 1`, and holds (899, 999, 1059).
- **Cities / pins:** +21 cities, +24 event pins.
- **Validate:** `PACK=sweden` / `PACK=poland` / `PACK=russia` / `PACK=china` country packs, `check-overlay-lifespan.js`, `validate-data.js`, `check-cities.js`, and 5-year overlap scan 600–1813.
- **Next:** Phase 5 item 7 — United Kingdom (one of the 11 countries still Globe `partial`).

58. Pack 1 globe backfill — Philippines (Day 71) ✅ (merged #85). Pack 1 globe backfill complete.
59. Phase 5 pack 2 — Central Asia: Uzbekistan (Day 72) ✅ (merged #86), Kazakhstan (Day 73) ✅ (merged #87), Turkmenistan (Day 74) ✅ (merged #88), Kyrgyzstan (Day 75) ✅ (merged #89), Tajikistan (Day 76) ✅ (merged #90), Afghanistan (Day 77) ✅ (merged #91), Timeline + Globe. Pack 2 complete.
60. Phase 5 item 3 — Caribbean and Central America: Cuba (Day 78) ✅ (merged #92), Haiti/Dominican Republic (Day 79) ✅ (merged #93), Jamaica (Day 80) ✅ (merged #94), Guatemala (Day 81) ✅ (done-in-PR #95), Mexico refinement (Day 82) ✅ (done-in-PR #97), Timeline + Globe. Pack 3 complete. Phase 5 item 4 — Central Africa: DR Congo (Day 83) ✅ (merged #98), Angola (Day 84) ✅ (merged #99), Cameroon (Day 85) ✅ (merged #100), Chad (Day 86) ✅ (merged #101). Pack 4 complete.
61. Phase 5 item 5 — Southeast Europe: Serbia (Day 87) ✅ (merged #102), Bulgaria (Day 88) ✅ (merged #104), Romania (Day 89) ✅ (merged #105), Croatia (Day 90) ✅ (merged #106), Albania (Day 91) ✅ (merged #107), Greece refinement (Day 92) ✅ (merged #108, Timeline + Globe. Pack 5 complete.
62. Phase 5 item 6 — South Asia: Pakistan (Day 93) ✅ (merged #110, Bangladesh (Day 94) ✅ (merged #111, Sri Lanka (Day 95) ✅ (merged #112, Nepal (Day 96) ✅ (merged #113, India refinement (Day 97) ✅ (merged #114, Timeline + Globe. Pack 6 complete.
63. Phase 5 item 7 — globe refinement of the existing countries: China (Day 98) ✅ (merged #115), South Korea (Day 99) ✅ (merged #116), Japan (Day 100) ✅ (merged #117), Viet Nam (Day 101) ✅ (merged #118), Thailand (Day 102) ✅ (merged #119), Indonesia (Day 103) ✅ (merged #121), Iran (Day 104) ✅ (done-in-PR), Timeline + Globe.
64. **Now: Phase 5 item 7 — globe refinement of the existing 38 countries (11 still Globe `partial` in docs/COVERAGE.md after Sweden, Day 114, done-in-PR), biggest gaps first: next United Kingdom. Country packs stay the ongoing default for the daily routine, followed by region-by-region fill-the-globe passes (item 13).**

The globe is the exciting flagship, but search, deep links, validation, and sources make it much easier to build without turning the project into a beautiful historical junk drawer.

## Globe load speed + loading state (Arthur, 9 Oct 2026: "the globe takes a long time to load") — Day 49, done (merged, PR #55)

Merged together with #54 (fullscreen by default): the loader shows over the full-screen globe too.

- **Done in this PR:**
  - Stubbed the unused WebGPU build of three, which three-globe imports. The globe.gl chunk drops from 1.35 MB to 0.65 MB raw.
  - Self-hosted the NASA Blue Marble earth as WebP. A 43 KB 1024px texture paints first, and the 4096px one (~580 KB; 2048px ~185 KB on phones; was a 1.4 MB JPEG from unpkg) swaps in once the globe is idle.
  - The globe code and first texture start together on entry and are prefetched on Globe hover, focus or touch.
  - The nations TopoJSON (~155 KB gzipped) loads only when the year needs it (1815+); otherwise it loads shortly after the earth is up.
  - Branded loading state: gold ring + mark, "Loading the globe…", and Earth → Borders → Cities steps. It fades once the earth and borders are on screen.
  - Day 49b (Arthur: "you need a loader on the Timeline view too"):
    - The same gold ring + mark with "Loading the timeline…" is inlined in `index.html`, so it shows before the CSS / JS bundle. It fades once the canvas has drawn a full frame with fonts ready; a `?view=globe` load hands over to the globe loader.
    - Switching to a timeline view that still waits on fonts shows the ring inside the canvas area.
    - Manrope is self-hosted (`public/fonts`, OFL) with a preload, replacing the render-blocking Google Fonts CSS.
    - The saved theme is applied before first paint.
- **Further ideas (not done):**
  - Split the 900 KB main bundle so the landing page and globe load less JS. The biggest part is globe code (`globe-overlays`, `globe-people`, `globe-presence`, the nations tables, ~580 KB of source) that `main.js` imports statically for the detail panel and links; the 38 country timelines are another ~285 KB. Splitting them needs async detail and search paths, so it is not a quick change. This is the main lever for timeline load time on phones.
  - Precompute polygon triangulation at build time, or in a worker, for the hand-drawn layers.
  - Delay shader warm-up and label placement to idle frames on phones.
  - Self-host Manrope (one less origin).
  - Serve a 2048px texture to small screens.
  - Lazy-load cities and pins only when zoomed in enough to show them.
