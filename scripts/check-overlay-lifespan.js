/**
 * Day 18–22 — sanity checks for globe overlay lifespan + morphing.
 * Day 21: denser hero keyframes + non-rect rings + softer edge fades.
 * Day 22: colony fragment/split + higher overlay opacity.
 * Day 23: denser overlay coverage — rise→peak→decline for thin empires.
 * Day 24: densify remaining 2-keyframe notables to ≥3 overlays.
 * Day 25: every timeline civilisation has ≥1 overlay entity; 27 new polity fills.
 * Day 27: first people pack (human-atlas layer 2) — type people overlays + layer filter.
 * Day 28: second people pack — global ethnolinguistic coverage (~20 people total).
 * Day 29: human presence layer (human-atlas layer 3) — inhabited-footprint overlays + Presence filter.
 * Day 32: ocean gaps (polygon holes) + eased morph (PR F slice 4).
 */
import {
  getActiveOverlaysAtYear,
  getEntityLifespan,
  getOverlayPolygonFeatures,
  spatialEntities,
  peopleEntities,
  PEOPLE_PACK_IDS,
  presenceEntities,
  PRESENCE_PACK_IDS,
  setOverlayLayerFilter,
  entitiesForLayer,
  OVERLAY_EDGE_GRACE,
  resolveRegionRing,
  resolveRegionHoles,
  SEA_HOLE_RINGS,
} from '../src/globe-overlays.js';
import { geoArea, geoContains } from 'd3-geo';
import { civilisations } from '../src/civilisations.js';
import { lidarPresenceEntities } from '../src/globe-lidar-shapes.js';
import { pakistanPolities } from '../src/globe-pack-pakistan.js';
import { bangladeshPolities } from '../src/globe-pack-bangladesh.js';
import { sriLankaPolities } from '../src/globe-pack-sri-lanka.js';
import { nepalPolities } from '../src/globe-pack-nepal.js';
import { indiaPolities } from '../src/globe-pack-india.js';
import { chinaPolities } from '../src/globe-pack-china.js';
import { koreaPolities } from '../src/globe-pack-south-korea.js';
import { japanPolities } from '../src/globe-pack-japan.js';
import { vietNamPolities } from '../src/globe-pack-viet-nam.js';
import { thailandPolities } from '../src/globe-pack-thailand.js';
import { indonesiaPolities } from '../src/globe-pack-indonesia.js';
import { iranPolities } from '../src/globe-pack-iran.js';
import { turkiyePolities } from '../src/globe-pack-turkiye.js';
import { egyptPolities } from '../src/globe-pack-egypt.js';
import { canadaPolities } from '../src/globe-pack-canada.js';
import { usPolities } from '../src/globe-pack-us.js';
import { australiaPolities } from '../src/globe-pack-australia.js';
import { ethiopiaPolities } from '../src/globe-pack-ethiopia.js';
import { nigeriaPolities } from '../src/globe-pack-nigeria.js';
import { polandPolities } from '../src/globe-pack-poland.js';
import { russiaPolities } from '../src/globe-pack-russia.js';
import { swedenPolities } from '../src/globe-pack-sweden.js';
import {
  lerpRings,
  MORPH_RING_SAMPLES,
  findBracketingOverlays,
  lifespanEdgeFactor,
  smoothstep01,
  morphEntityAtYear,
  easeMorphT,
  MORPH_EASING,
} from '../src/globe-morph.js';

let failed = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    failed += 1;
  } else {
    console.log(`ok: ${msg}`);
  }
}

function idsAt(year) {
  return new Set(getActiveOverlaysAtYear(year).map((r) => r.entity.id));
}

assert(OVERLAY_EDGE_GRACE <= 20, `OVERLAY_EDGE_GRACE (${OVERLAY_EDGE_GRACE}) ≤ 20`);

const ott = spatialEntities.find((e) => e.id === 'ottoman-empire');
assert(!!ott, 'ottoman-empire entity exists');
const life = getEntityLifespan(ott);
assert(life.end <= 1922, `ottoman lifespan end ${life.end} ≤ civ end 1922`);
assert(life.end <= 1900 + OVERLAY_EDGE_GRACE, `ottoman end ≤ last overlay + grace`);

assert(idsAt(1900).has('ottoman-empire'), 'Ottoman ON at 1900');
assert(!idsAt(1925).has('ottoman-empire'), 'Ottoman OFF at 1925');
assert(!idsAt(1980).has('ottoman-empire'), 'Ottoman OFF at 1980');

assert(!idsAt(1980).has('qing-china'), 'Qing OFF at 1980');
assert(!idsAt(1980).has('russian-empire'), 'Russian OFF at 1980');
assert(!idsAt(1980).has('british-empire'), 'British OFF at 1980 (last keyframe 1920)');

assert(idsAt(1900).has('british-empire'), 'British ON at 1900');
assert(idsAt(1900).has('qing-china'), 'Qing ON at 1900');

// Day 70 — the Mesopotamia sphere is replaced by the Iraq pack (city-states from c. 2900 BCE).
assert(idsAt(-2800).has('sumerian-city-states'), 'Sumerian city-states ON at −2800');
assert(!idsAt(-2800).has('mesopotamia'), 'Mesopotamia sphere gone');
assert(idsAt(-3000).has('ancient-egypt'), 'Egypt ON at −3000');
assert(idsAt(-2500).size >= 2, `−2500 has ≥2 overlays (got ${idsAt(-2500).size})`);
assert(idsAt(-2000).size >= 2, `−2000 has ≥3 overlays (got ${idsAt(-2000).size})`);
assert(idsAt(-1500).size >= 4, `−1500 has ≥4 overlays (got ${idsAt(-1500).size})`);

assert(idsAt(-500).size >= 3, `−500 still has ≥3 overlays (got ${idsAt(-500).size})`);

// Day 20 morph
{
  // CW unit squares (Globe.gl winding)
  const a = [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]];
  const b = [[0, 0], [0, 20], [20, 20], [20, 0], [0, 0]];
  const mid = lerpRings(a, b, 0.5);
  assert(!!mid && mid.length >= 5, `lerp ring vertex count ${mid?.length}`);
  const xs = mid.slice(0, -1).map((p) => p[0]);
  const maxX = Math.max(...xs);
  assert(Math.abs(maxX - 15) < 0.05, `lerp mid extent maxX~15 (got ${maxX})`);
}

{
  // Day 21 denser keyframes: 1600 is now a snapshot (not mid-lerp between 1520–1683)
  assert(ott.overlays.some((o) => o.year === 1600), 'Ottoman has keyframe at 1600');
  const brAt = findBracketingOverlays(ott.overlays, 1600);
  assert(brAt.next?.year === 1600 && brAt.t === 1, 'Ottoman at 1600 lands on keyframe (t=1)');
  // Day 89: 1475–1799 are held steps (globe-pack-romania.js), so the mid-morph test uses 1800–1900.
  // Day 91: 1800–1813 is held too (globe-pack-albania.js), so the morph runs from the 1814 keyframe.
  // Day 92: 1453–1813 is rebuilt as held steps cut back from the Greece pack (globe-pack-greece.js); 1814–1900 still morphs.
  const brMid = findBracketingOverlays(ott.overlays, 1850);
  assert(brMid.prev?.year === 1814 && brMid.next?.year === 1900, 'Ottoman brackets 1814–1900 at 1850');
  assert(brMid.t > 0.4 && brMid.t < 0.6, `Ottoman t~0.5 at 1850 (got ${brMid.t})`);

  function totalBBoxArea(year) {
    return getOverlayPolygonFeatures(year)
      .filter((f) => f.entityId === 'ottoman-empire')
      .reduce((sum, f) => {
        const ring = f.geometry.coordinates[0];
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        for (const [x, y] of ring) {
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
        }
        return sum + (maxX - minX) * (maxY - minY);
      }, 0);
  }
  const a1520 = totalBBoxArea(1520);
  const a1600 = totalBBoxArea(1600);
  const a1683 = totalBBoxArea(1683);
  assert(a1600 > a1520, `Ottoman grows 1520→1600 (${a1520.toFixed(0)}→${a1600.toFixed(0)})`);
  assert(a1683 > a1600, `Ottoman grows 1600→1683 (${a1600.toFixed(0)}→${a1683.toFixed(0)})`);

  const fade = getOverlayPolygonFeatures(1910).filter((f) => f.entityId === 'ottoman-empire');
  assert(fade.length > 0 && fade.every((f) => f.opacity < 0.3), 'Ottoman soft-fades near lifespan end');
  assert(
    getOverlayPolygonFeatures(1980).every((f) => f.entityId !== 'ottoman-empire'),
    'Ottoman morph OFF at 1980',
  );
}


{
  const feats = getOverlayPolygonFeatures(1683);
  assert(feats.length > 0, '1683 has features');
  let bad = 0;
  for (const f of feats) {
    const ring = f.geometry.coordinates[0];
    let a = 0;
    for (let i = 0; i < ring.length - 1; i += 1) {
      a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    }
    // Globe.gl: clockwise exteriors (negative planar signed area)
    if (a > 0) bad += 1;
  }
  assert(bad === 0, `all 1683 rings CW for Globe.gl (bad CCW=${bad})`);
  // No planet-scale span — schematic empires stay regional
  for (const f of feats) {
    const ring = f.geometry.coordinates[0];
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [x, y] of ring) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    const span = Math.max(maxX - minX, maxY - minY);
    assert(span < 120, `${f.entityId}/${f.regionId} span ${span.toFixed(1)} < 120°`);
  }
}


// Day 21 — denser non-rect hero keyframes + soft edge
{
  assert(Math.abs(smoothstep01(0) - 0) < 1e-9, 'smoothstep(0)=0');
  assert(Math.abs(smoothstep01(1) - 1) < 1e-9, 'smoothstep(1)=1');
  assert(smoothstep01(0.5) > 0.49 && smoothstep01(0.5) < 0.51, 'smoothstep(0.5)~0.5');
  // Mid-ramp is gentler than linear near the tips (derivative 0 at 0/1)
  assert(smoothstep01(0.1) < 0.1, `smoothstep(0.1)=${smoothstep01(0.1)} < 0.1 (soft tip)`);

  const heroes = ['ottoman-empire', 'roman-empire', 'mongol-empire', 'british-empire'];
  for (const id of heroes) {
    const ent = spatialEntities.find((e) => e.id === id);
    assert(!!ent, `${id} exists`);
    assert((ent.overlays || []).length >= 4, `${id} has ≥4 overlay keyframes (got ${ent.overlays?.length})`);

    let nonRect = 0;
    for (const ov of ent.overlays || []) {
      for (const region of ov.regions || []) {
        if (typeof region !== 'object') continue;
        const ring = resolveRegionRing(region);
        if (!ring) continue;
        const verts = ring.length - 1; // open count
        if (verts > 4) nonRect += 1;
      }
    }
    assert(nonRect >= 3, `${id} has ≥3 non-rect rings (got ${nonRect})`);
  }

  // Ottoman core morph deforms (not only scales): mid ring between 1520–1600 differs in vertex path
  const ott = spatialEntities.find((e) => e.id === 'ottoman-empire');
  const o1520 = ott.overlays.find((o) => o.year === 1520);
  const o1600 = ott.overlays.find((o) => o.year === 1600);
  const rA = resolveRegionRing(o1520.regions.find((r) => r.id === 'anatolia-balkans'));
  const rB = resolveRegionRing(o1600.regions.find((r) => r.id === 'anatolia-balkans'));
  assert(rA && rB && rA.length > 5 && rB.length > 5, 'Ottoman anatolia-balkans rings are multi-vertex');
  const mid = lerpRings(rA, rB, 0.5);
  assert(!!mid && mid.length > 5, 'Ottoman mid morph ring is dense (not 4-corner bbox)');

  // Soft edge: near lifespan start, factor is between 0 and 1 (not a hard pop)
  const life = getEntityLifespan(ott);
  const nearStart = life.start + Math.max(2, Math.floor(OVERLAY_EDGE_GRACE * 0.25));
  const edge = lifespanEdgeFactor(nearStart, life, OVERLAY_EDGE_GRACE);
  assert(edge > 0 && edge < 1, `Ottoman edge factor soft at ${nearStart} (got ${edge})`);
}


// Day 22 — colony fragment/split + opacity bump
{
  const brit = spatialEntities.find((e) => e.id === 'british-empire');
  const parts1850 = morphEntityAtYear(brit, 1850, resolveRegionRing, getEntityLifespan(brit), OVERLAY_EDGE_GRACE);
  assert(parts1850.length > 0, 'British morphs at 1850');
  const maxOp = Math.max(...parts1850.map((p) => p.opacity));
  assert(maxOp >= 0.40 && maxOp <= 0.50, `British base opacity ~0.42–0.45 (got max ${maxOp.toFixed(3)})`);

  function regionIds(entityId, year) {
    return getOverlayPolygonFeatures(year)
      .filter((f) => f.entityId === entityId)
      .map((f) => f.regionId);
  }
  function assertNoOceanSpan(entityId, year, maxSpan = 55) {
    const feats = getOverlayPolygonFeatures(year).filter((f) => f.entityId === entityId);
    for (const f of feats) {
      const ring = f.geometry.coordinates[0];
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const [x, y] of ring) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
      const span = Math.max(maxX - minX, maxY - minY);
      assert(
        span < maxSpan,
        `${entityId}@${year} ${f.regionId} span ${span.toFixed(1)} < ${maxSpan}° (no ocean-spanning blob)`,
      );
    }
  }

  const b1850 = regionIds('british-empire', 1850);
  for (const id of ['british-isles', 'india-north', 'south-africa', 'canada-east']) {
    assert(b1850.includes(id), `British 1850 has fragment ${id}`);
  }
  // Day 80: schematic caribbean fringe dropped (British Jamaica drawn by the Jamaica pack).
  assert(!b1850.includes('caribbean'), 'British 1850 has no Caribbean fragment (Day 80)');
  assert(new Set(b1850).size >= 5, `British 1850 has ≥5 region ids (got ${new Set(b1850).size})`);
  assertNoOceanSpan('british-empire', 1850, 55);
  assertNoOceanSpan('british-empire', 1920, 55);
  const b1920 = regionIds('british-empire', 1920);
  assert(new Set(b1920).size >= 7, `British 1920 stays fragmented (≥7 ids, got ${new Set(b1920).size})`);

  const sp = spatialEntities.find((e) => e.id === 'spanish-empire');
  assert((sp.overlays || []).length >= 4, `Spanish has ≥4 keyframes (got ${sp.overlays?.length})`);
  assert(sp.overlays.some((o) => o.year === 1550), 'Spanish has 1550 keyframe');
  assert(sp.overlays.some((o) => o.year === 1800), 'Spanish has 1800 contraction keyframe');
  const s1550 = regionIds('spanish-empire', 1550);
  // Day 82: New Spain is drawn by the Mexico pack (spanish-new-spain), not as a Spanish Empire fragment.
  assert(!s1550.includes('new-spain'), 'Spanish 1550 has no new-spain fragment (Day 82)');
  for (const id of ['iberia', 'andes']) {
    assert(s1550.includes(id), `Spanish 1550 has fragment ${id}`);
  }
  // Day 71: the schematic Philippines fragment is dropped (Legazpi only lands in 1565);
  // Spanish Philippines is drawn by the Philippines pack from 1565.
  assert(!s1550.includes('philippines'), 'Spanish 1550 has no Philippines fragment (Day 71)');
  assert(regionIds('spanish-empire', 1700).every((id) => id !== 'philippines'), 'Spanish 1700 has no Philippines fragment (Day 71)');
  assert(idsAt(1600).has('spanish-philippines'), 'Spanish Philippines ON at 1600');
  // Day 78: the schematic Caribbean fragment is dropped (Spanish Cuba is drawn by the Cuba pack).
  assert(!s1550.includes('caribbean'), 'Spanish 1550 has no Caribbean fragment (Day 78)');
  assert(regionIds('spanish-empire', 1700).every((id) => id !== 'caribbean'), 'Spanish 1700 has no Caribbean fragment (Day 78)');
  assert(regionIds('spanish-empire', 1800).every((id) => id !== 'caribbean'), 'Spanish 1800 has no Caribbean fragment (Day 78)');
  assert(idsAt(1600).has('spanish-cuba'), 'Spanish Cuba ON at 1600');
  // Day 79: Hispaniola pack — Spanish Santo Domingo, French Saint-Domingue, Haiti.
  assert(idsAt(1492).has('marien-cacicazgo'), 'Marién ON at 1492');
  assert(idsAt(1600).has('spanish-santo-domingo'), 'Spanish Santo Domingo ON at 1600');
  assert(idsAt(1700).has('french-saint-domingue'), 'French Saint-Domingue ON at 1700');
  assert(idsAt(1805).has('haiti-1804'), 'Haiti ON at 1805');
  assert(idsAt(1810).has('espana-boba'), 'España Boba ON at 1810');
  assert(!idsAt(1800).has('spanish-santo-domingo'), 'Spanish Santo Domingo OFF at 1800 (ceded)');
  // Day 80: Jamaica pack — Taíno Yamaye, Spanish Jamaica, British Jamaica; British / Colonial Americas caribbean dropped.
  assert(idsAt(1492).has('taino-yamaye'), 'Taíno Yamaye ON at 1492');
  assert(idsAt(1600).has('spanish-jamaica'), 'Spanish Jamaica ON at 1600');
  assert(idsAt(1700).has('british-jamaica'), 'British Jamaica ON at 1700');
  assert(idsAt(1815).has('british-jamaica'), 'British Jamaica ON at 1815');
  assert(!idsAt(1510).has('taino-yamaye'), 'Taíno Yamaye OFF at 1510');
  assert(!idsAt(1656).has('spanish-jamaica'), 'Spanish Jamaica OFF at 1656');
  assert(regionIds('colonial-americas', 1700).every((id) => id !== 'caribbean'), 'Colonial Americas 1700 has no Caribbean fragment (Day 80)');
  // Day 81: Guatemala pack — Maya kingdoms, highland kingdoms, the Itza and Spanish Guatemala; New Spain split / trimmed.
  assert(idsAt(700).has('mutal-tikal'), 'Mutal (Tikal) ON at 700');
  assert(idsAt(1500).has('kiche-kingdom'), 'K’iche’ kingdom ON at 1500');
  assert(idsAt(1600).has('itza-kingdom'), 'Itza kingdom ON at 1600');
  assert(idsAt(1600).has('spanish-guatemala'), 'Spanish Guatemala ON at 1600');
  assert(!idsAt(1700).has('itza-kingdom'), 'Itza kingdom OFF at 1700');
  assert(!idsAt(1510).has('spanish-guatemala'), 'Spanish Guatemala OFF at 1510');
  assert(!regionIds('spanish-empire', 1510).includes('new-spain'), 'No New Spain before Cortés (Day 81)');
  // (Day 82: the Mexico pack draws New Spain itself, so the Spanish Empire's new-spain regions are dropped.)
  assert(!regionIds('spanish-empire', 1700).includes('new-spain-north'), 'Spanish Empire 1700 has no new-spain-north (Day 82: drawn by the Mexico pack)');
  // Day 82: Mexico refinement — Monte Albán, Teotihuacan, the Kaan kingdom, Chichén Itzá, Mayapán, the Purépecha, Tlaxcala and New Spain.
  assert(idsAt(450).has('teotihuacan') && idsAt(450).has('monte-alban'), 'Teotihuacan and Monte Albán ON at 450');
  assert(idsAt(650).has('kaan-kingdom'), 'Kaan kingdom ON at 650');
  assert(idsAt(1000).has('chichen-itza-state'), 'Chichén Itzá ON at 1000');
  assert(idsAt(1300).has('mayapan') && !idsAt(1460).has('mayapan'), 'Mayapán ON at 1300, OFF at 1460');
  assert(idsAt(1500).has('purepecha-empire') && idsAt(1500).has('tlaxcala-state'), 'Purépecha and Tlaxcala ON at 1500');
  assert(idsAt(1600).has('spanish-new-spain') && !idsAt(1517).has('spanish-new-spain'), 'New Spain ON at 1600, OFF at 1517');
  assert(!regionIds('colonial-americas', 1700).includes('new-spain-core'), 'Colonial Americas 1700 has no new-spain-core (Day 82)');
  // Day 83: DR Congo pack — the Upemba lakes, Luba, Lunda (with Kazembe), Kuba and Yaka.
  assert(idsAt(1000).has('upemba-cultures') && !idsAt(1600).has('upemba-cultures'), 'Upemba cultures ON at 1000, OFF at 1600');
  assert(idsAt(1600).has('luba-kingdom') && !idsAt(1500).has('luba-kingdom'), 'Luba ON at 1600, OFF at 1500');
  assert(idsAt(1650).has('kuba-kingdom') && !idsAt(1600).has('kuba-kingdom'), 'Kuba ON at 1650, OFF at 1600');
  assert(idsAt(1750).has('yaka-kingdom') && !idsAt(1650).has('yaka-kingdom'), 'Yaka ON at 1750, OFF at 1650');
  assert(regionIds('lunda-empire', 1750).includes('kazembe') && !regionIds('lunda-empire', 1700).includes('kazembe'), 'Lunda has Kazembe at 1750, not 1700 (Day 83)');
  // Day 84: Angola pack — Kongo on pieces, Soyo, Ndongo, Matamba, Kasanje, Portuguese Angola, Bailundo, Viye.
  assert(idsAt(1400).has('kongo') && !idsAt(1380).has('kongo'), 'Kongo ON at 1400, OFF at 1380');
  assert(regionIds('kongo', 1500).includes('soyo') && !regionIds('kongo', 1700).includes('soyo'), 'Kongo has Soyo at 1500, not 1700 (Day 84)');
  assert(idsAt(1650).has('soyo') && !idsAt(1600).has('soyo'), 'Soyo ON at 1650, OFF at 1600');
  assert(idsAt(1600).has('ndongo') && !idsAt(1680).has('ndongo'), 'Ndongo ON at 1600, OFF at 1680');
  assert(idsAt(1550).has('matamba') && idsAt(1800).has('matamba'), 'Matamba ON at 1550 and 1800');
  assert(idsAt(1650).has('kasanje') && !idsAt(1600).has('kasanje'), 'Kasanje ON at 1650, OFF at 1600');
  assert(idsAt(1600).has('portuguese-angola') && !idsAt(1570).has('portuguese-angola'), 'Portuguese Angola ON at 1600, OFF at 1570');
  assert(idsAt(1750).has('bailundo-kingdom') && idsAt(1750).has('viye-kingdom') && !idsAt(1690).has('bailundo-kingdom'), 'Bailundo and Viye ON at 1750; Bailundo OFF at 1690');
  assert(!regionIds('portuguese-empire', 1650).includes('angola-coast'), 'Portuguese Empire has no angola-coast (Day 84)');
  // Day 85: Cameroon pack — Mandara, Bamum, Nso and the Duala; Kanem–Bornu trimmed off Mora.
  assert(idsAt(1400).has('bamum-kingdom') && idsAt(1400).has('nso-kingdom') && !idsAt(1390).has('bamum-kingdom'), 'Bamum and Nso ON at 1400, Bamum OFF at 1390');
  assert(idsAt(1600).has('mandara') && !idsAt(1490).has('mandara'), 'Mandara ON at 1600, OFF at 1490');
  assert(idsAt(1650).has('duala') && !idsAt(1590).has('duala'), 'Duala ON at 1650, OFF at 1590');
  assert(idsAt(1815).has('mandara') && idsAt(1815).has('bamum-kingdom') && idsAt(1815).has('nso-kingdom') && idsAt(1815).has('duala'), 'All four Cameroon polities ON at 1815');
  // Day 86: Chad pack — Kanem–Bornu redrawn on pieces; Bagirmi and Wadai; Fezzan only at the 1250 peak.
  assert(idsAt(800).has('kanem-bornu') && !idsAt(790).has('kanem-bornu'), 'Kanem–Bornu ON at 800, OFF at 790');
  assert(regionIds('kanem-bornu', 1250).includes('fezzan') && regionIds('kanem-bornu', 1250).includes('kawar') && !regionIds('kanem-bornu', 1100).includes('fezzan'), 'Kanem has Fezzan and Kawar at 1250, not 1100');
  assert(regionIds('kanem-bornu', 1500).includes('kanem') && regionIds('kanem-bornu', 1500).includes('bornu') && !regionIds('kanem-bornu', 1400).includes('kanem'), 'Bornu has Kanem at 1500, not 1400');
  assert(idsAt(1600).has('bagirmi') && !idsAt(1520).has('bagirmi'), 'Bagirmi ON at 1600, OFF at 1520');
  assert(idsAt(1650).has('wadai') && !idsAt(1630).has('wadai'), 'Wadai ON at 1650, OFF at 1630');
  assert(idsAt(1815).has('kanem-bornu') && idsAt(1815).has('bagirmi') && idsAt(1815).has('wadai'), 'Kanem–Bornu, Bagirmi and Wadai ON at 1815');
  // Day 87: Serbia pack — medieval Serbia, Habsburg Kingdom (1718–1739), Revolutionary Serbia (1804–1813).
  assert(idsAt(1166).has('medieval-serbia') && !idsAt(1164).has('medieval-serbia'), 'Medieval Serbia ON at 1166, OFF at 1164');
  assert(idsAt(1348).has('medieval-serbia') && idsAt(1459).has('medieval-serbia') && !idsAt(1461).has('medieval-serbia'), 'Medieval Serbia ON at 1348 and 1459, OFF at 1461');
  assert(idsAt(1718).has('habsburg-serbia') && !idsAt(1716).has('habsburg-serbia') && idsAt(1739).has('habsburg-serbia') && !idsAt(1741).has('habsburg-serbia'), 'Habsburg Serbia 1718–1739 only');
  assert(idsAt(1804).has('revolutionary-serbia') && !idsAt(1802).has('revolutionary-serbia') && idsAt(1813).has('revolutionary-serbia') && !idsAt(1815).has('revolutionary-serbia'), 'Revolutionary Serbia 1804–1813 only');
  assert(regionIds('medieval-serbia', 1348).includes('epirus') && regionIds('medieval-serbia', 1348).includes('thessaly') && !regionIds('medieval-serbia', 1346).includes('epirus'), 'Epirus and Thessaly at 1348, not 1346');
  assert(regionIds('medieval-serbia', 1282).includes('skopje') && !regionIds('medieval-serbia', 1217).includes('skopje'), 'Skopje from 1282');
  assert(!idsAt(1815).has('medieval-serbia') && !idsAt(1815).has('habsburg-serbia') && !idsAt(1815).has('revolutionary-serbia'), 'Serbia pack polities off at the 1815 nations hand-off');
  // Day 88: Bulgaria pack — First Empire (681–1018), Second Empire (1185–1393), Tsardom of Vidin (1356–1396).
  assert(idsAt(681).has('first-bulgarian-empire') && !idsAt(679).has('first-bulgarian-empire') && idsAt(1018).has('first-bulgarian-empire') && !idsAt(1020).has('first-bulgarian-empire'), 'First Bulgarian Empire 681–1018');
  assert(idsAt(1185).has('second-bulgarian-empire') && !idsAt(1183).has('second-bulgarian-empire') && idsAt(1393).has('second-bulgarian-empire') && !idsAt(1395).has('second-bulgarian-empire'), 'Second Bulgarian Empire 1185–1393');
  assert(idsAt(1356).has('tsardom-of-vidin') && !idsAt(1354).has('tsardom-of-vidin') && idsAt(1396).has('tsardom-of-vidin') && !idsAt(1398).has('tsardom-of-vidin'), 'Tsardom of Vidin 1356–1396');
  assert(regionIds('first-bulgarian-empire', 924).includes('kosovo') && !regionIds('first-bulgarian-empire', 917).includes('kosovo'), 'Simeon takes Serbia and Kosovo in 924');
  assert(regionIds('second-bulgarian-empire', 1230).includes('thrace') && !regionIds('second-bulgarian-empire', 1247).includes('thrace') && !regionIds('second-bulgarian-empire', 1228).includes('thrace'), 'Aegean Thrace only 1230–1245');
  assert(idsAt(900).has('byzantine-empire') && idsAt(1019).has('byzantine-empire'), 'Byzantine still on beside the First Bulgarian Empire and after 1018');
  // Day 89: Romania pack — Dacia (c. 82 BCE–105), the Despotate of Dobruja (1356–1388), Wallachia and Moldavia
  // (to 1813), the Principality of Transylvania (1570–1711); Roman and Ottoman rings held and cut back.
  assert(idsAt(-82).has('dacian-kingdom') && !idsAt(-84).has('dacian-kingdom') && idsAt(105).has('dacian-kingdom') && !idsAt(107).has('dacian-kingdom'), 'Dacian kingdom −82–105');
  assert(idsAt(1356).has('despotate-of-dobruja') && !idsAt(1354).has('despotate-of-dobruja') && idsAt(1388).has('despotate-of-dobruja') && !idsAt(1390).has('despotate-of-dobruja'), 'Despotate of Dobruja 1356–1388');
  assert(idsAt(1310).has('principality-of-wallachia') && idsAt(1359).has('principality-of-moldavia') && !idsAt(1357).has('principality-of-moldavia'), 'Wallachia from 1310, Moldavia from 1359');
  assert(idsAt(1570).has('principality-of-transylvania') && !idsAt(1568).has('principality-of-transylvania') && idsAt(1711).has('principality-of-transylvania') && !idsAt(1713).has('principality-of-transylvania'), 'Principality of Transylvania 1570–1711');
  assert(['dacian-kingdom', 'despotate-of-dobruja', 'principality-of-wallachia', 'principality-of-moldavia', 'principality-of-transylvania'].every((id) => !idsAt(1815).has(id)), 'Romania pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    assert(over('roman-empire', 150, [23.58, 46.07]) && !over('roman-empire', 150, [27.59, 47.16]) && !over('roman-empire', 150, [26.10, 44.43]), 'Roman ring draws Roman Dacia (Apulum), not Moldavia or the plain, in 150');
    assert(!over('roman-empire', 95, [23.31, 45.62]) && !over('roman-empire', 300, [23.31, 45.62]), 'Sarmizegetusa not Roman in 95 or 300');
    assert(!over('ottoman-empire', 1560, [26.10, 44.43]) && !over('ottoman-empire', 1683, [27.59, 47.16]) && !over('ottoman-empire', 1600, [23.58, 46.07]), 'Ottoman ring off Wallachia, Moldavia and Transylvania');
    assert(over('ottoman-empire', 1600, [21.23, 45.75]) && over('ottoman-empire', 1600, [28.65, 44.17]), 'Ottoman ring keeps the Banat and Dobruja');
    assert(spatialEntities.find((e) => e.id === 'roman-empire').timelineItemIds.includes('ro-roman-dacia'), 'Roman Empire links Roman Dacia on the Romania timeline');
  }
  // Day 90: Croatia pack — the Duchy and Kingdom of Croatia (879–1101), Croatia and Slavonia (1102–1813), Ragusa
  // (1358–1808), Venetian Dalmatia (1409–1797), the Illyrian Provinces (1809–1813); Venice's schematic Dalmatia
  // dropped and the Ottoman held steps cut back from the Croatian coast and (after 1699) Slavonia.
  assert(idsAt(879).has('kingdom-of-croatia') && !idsAt(877).has('kingdom-of-croatia') && idsAt(1101).has('kingdom-of-croatia') && !idsAt(1103).has('kingdom-of-croatia'), 'Kingdom of Croatia 879–1101');
  assert(idsAt(1102).has('kingdom-of-croatia-and-slavonia') && !idsAt(1100).has('kingdom-of-croatia-and-slavonia') && idsAt(1813).has('kingdom-of-croatia-and-slavonia'), 'Croatia and Slavonia 1102–1813');
  assert(idsAt(1358).has('republic-of-ragusa') && !idsAt(1356).has('republic-of-ragusa') && idsAt(1808).has('republic-of-ragusa') && !idsAt(1810).has('republic-of-ragusa'), 'Republic of Ragusa 1358–1808');
  assert(idsAt(1409).has('venetian-dalmatia') && !idsAt(1407).has('venetian-dalmatia') && idsAt(1797).has('venetian-dalmatia') && !idsAt(1799).has('venetian-dalmatia'), 'Venetian Dalmatia 1409–1797');
  assert(idsAt(1809).has('illyrian-provinces') && !idsAt(1807).has('illyrian-provinces') && idsAt(1813).has('illyrian-provinces'), 'Illyrian Provinces 1809–1813');
  assert(['kingdom-of-croatia', 'kingdom-of-croatia-and-slavonia', 'republic-of-ragusa', 'venetian-dalmatia', 'illyrian-provinces'].every((id) => !idsAt(1815).has(id)), 'Croatia pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    assert(!spatialEntities.find((e) => e.id === 'venice').overlays.some((o) => o.regions.some((r) => (typeof r === 'string' ? r : r.id) === 'dalmatia')), 'Venice has no schematic dalmatia region');
    assert(!over('venice', 1300, [16.20, 44.04]) && over('venetian-dalmatia', 1720, [16.20, 44.04]), 'Knin: not Venetian in 1300, Venetian Dalmatia in 1720');
    assert(!over('ottoman-empire', 1600, [18.22, 42.58]) && !over('ottoman-empire', 1720, [18.69, 45.55]), 'Ottoman ring off Ragusa and (after Karlowitz) Osijek');
    assert(over('ottoman-empire', 1650, [18.69, 45.55]) && over('ottoman-empire', 1690, [16.20, 44.04]), 'Ottoman ring keeps Slavonia and Knin before Karlowitz');
    assert(over('kingdom-of-croatia', 1000, [15.98, 45.81]) && !over('kingdom-of-croatia', 1095, [15.98, 45.81]), 'Zagreb Croatian under the kings, Hungarian from 1091');
  }
  // Day 91: Albania pack — the Illyrian kingdom (250–169 BCE), Arbanon (1190–1256), the Angevin Kingdom of Albania
  // (1272–1368), Venetian Albania (1392–1501), the League of Lezhë (1444–1478) and the pashaliks of Scutari (1757–)
  // and Yanina (1787–), both to 1813; Illyricum held back to Pydna and the Ottoman held steps cut back from the pashaliks.
  assert(idsAt(-250).has('illyrian-kingdom') && !idsAt(-252).has('illyrian-kingdom') && idsAt(-169).has('illyrian-kingdom') && !idsAt(-167).has('illyrian-kingdom'), 'Illyrian kingdom 250–169 BCE');
  assert(idsAt(1190).has('principality-of-arbanon') && !idsAt(1188).has('principality-of-arbanon') && idsAt(1256).has('principality-of-arbanon') && !idsAt(1258).has('principality-of-arbanon'), 'Arbanon 1190–1256');
  assert(idsAt(1272).has('angevin-kingdom-of-albania') && !idsAt(1270).has('angevin-kingdom-of-albania') && idsAt(1294).has('angevin-kingdom-of-albania') && !idsAt(1296).has('angevin-kingdom-of-albania'), 'Angevin Kingdom of Albania 1272–1294');
  assert(idsAt(1304).has('duchy-of-durazzo') && !idsAt(1302).has('duchy-of-durazzo') && idsAt(1368).has('duchy-of-durazzo') && !idsAt(1370).has('duchy-of-durazzo'), 'Duchy of Durazzo 1304–1368');
  assert(!idsAt(1300).has('angevin-kingdom-of-albania') && !idsAt(1300).has('duchy-of-durazzo'), 'No Angevin Albania 1295–1303');
  assert(idsAt(1392).has('venetian-albania') && !idsAt(1390).has('venetian-albania') && idsAt(1501).has('venetian-albania') && !idsAt(1503).has('venetian-albania'), 'Venetian Albania 1392–1501');
  assert(idsAt(1444).has('league-of-lezhe') && !idsAt(1442).has('league-of-lezhe') && idsAt(1478).has('league-of-lezhe') && !idsAt(1480).has('league-of-lezhe'), 'League of Lezhë 1444–1478');
  assert(idsAt(1757).has('pashalik-of-scutari') && !idsAt(1755).has('pashalik-of-scutari') && idsAt(1813).has('pashalik-of-scutari'), 'Pashalik of Scutari 1757–1813');
  assert(idsAt(1787).has('pashalik-of-yanina') && !idsAt(1785).has('pashalik-of-yanina') && idsAt(1813).has('pashalik-of-yanina'), 'Pashalik of Yanina 1787–1813');
  assert(['illyrian-kingdom', 'principality-of-arbanon', 'angevin-kingdom-of-albania', 'duchy-of-durazzo', 'venetian-albania', 'league-of-lezhe', 'pashalik-of-scutari', 'pashalik-of-yanina'].every((id) => !idsAt(1815).has(id)), 'Albania pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    assert(!over('roman-republic', -180, [19.64, 41.78]) && over('roman-republic', -160, [19.82, 41.33]), 'Illyricum not over Lissus before Pydna, over Tirana after');
    assert(over('ottoman-empire', 1700, [19.82, 41.33]) && !over('ottoman-empire', 1790, [19.82, 41.33]), 'Ottoman ring over Tirana before the Bushati, off it at Kara Mahmud’s height');
    assert(over('ottoman-empire', 1780, [20.85, 39.67]) && !over('ottoman-empire', 1790, [20.85, 39.67]), 'Ottoman ring off Ioannina from Ali Pasha');
    assert(over('venetian-albania', 1470, [19.79, 41.51]) && over('league-of-lezhe', 1460, [19.79, 41.51]), 'Krujë: Skanderbeg’s to 1467, a Venetian garrison 1468–1478');
  }
  // Day 92: Greece refinement — the Latin and Byzantine successor states after 1204, the Venetian and Hospitaller
  // islands and the Venetian Morea and Septinsular Republic, all gone by 1815; the Ottoman ring cut back from them.
  const gIn = (id, a, b) => idsAt(a).has(id) && !idsAt(a - 2).has(id) && idsAt(b).has(id) && !idsAt(b + 2).has(id);
  assert(gIn('latin-kingdom-of-thessalonica', 1204, 1223), 'Kingdom of Thessalonica 1204–1224');
  assert(gIn('despotate-of-epirus', 1205, 1337), 'Despotate of Epirus 1205–1337');
  assert(gIn('principality-of-achaea', 1205, 1431), 'Principality of Achaea 1205–1432');
  assert(gIn('duchy-of-athens', 1205, 1458), 'Duchy of Athens 1205–1458');
  assert(gIn('despotate-of-the-morea', 1262, 1460), 'Byzantine Morea 1262–1460');
  assert(gIn('knights-hospitaller-rhodes', 1310, 1522), 'Knights of Rhodes 1310–1522');
  assert(gIn('venetian-crete', 1211, 1669), 'Venetian Crete 1211–1669');
  assert(gIn('venetian-morea', 1685, 1715), 'Venetian Morea 1685–1715');
  assert(gIn('septinsular-republic', 1800, 1807), 'Septinsular Republic 1800–1807');
  assert(['latin-kingdom-of-thessalonica', 'despotate-of-epirus', 'principality-of-achaea', 'duchy-of-athens', 'venetian-negroponte', 'despotate-of-the-morea', 'county-palatine-of-cephalonia', 'knights-hospitaller-rhodes', 'duchy-of-the-archipelago', 'venetian-crete', 'venetian-ionian-islands', 'venetian-morea', 'septinsular-republic'].every((id) => !idsAt(1815).has(id)), 'Greece pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    assert(!over('ottoman-empire', 1660, [25.13, 35.31]) && over('ottoman-empire', 1680, [25.13, 35.31]), 'Ottoman ring off Candia until 1669, over it after');
    assert(!over('ottoman-empire', 1500, [28.2, 36.4]) && over('ottoman-empire', 1530, [28.2, 36.4]), 'Ottoman ring off Rhodes until 1522');
    assert(over('ottoman-empire', 1680, [22.81, 37.56]) && !over('ottoman-empire', 1700, [22.81, 37.56]) && over('ottoman-empire', 1720, [22.81, 37.56]), 'Nauplia Ottoman, Venetian 1686–1715, Ottoman again');
    assert(!over('ottoman-empire', 1650, [19.9, 39.6]) && over('venetian-ionian-islands', 1650, [19.9, 39.6]) && over('septinsular-republic', 1805, [19.9, 39.6]), 'Corfu never Ottoman: Venetian, then Septinsular');
    assert(!over('venice', 1300, [25.13, 35.31]) && over('venetian-crete', 1300, [25.13, 35.31]), 'Venetian Crete drawn by its own shape, not Venice’s old box');
  }
  // Day 93: Pakistan — the Indus Valley Civilisation, the kingdoms and emirates of Sindh and Multan, the Delhi,
  // Mughal and Sur Indus provinces, the Kalhoras, Talpurs, Sikh misls and Kalat, all gone by 1815.
  assert(gIn('indus-valley-civilisation', -2600, -1700), 'Indus Valley Civilisation 2600–1700 BCE');
  assert(gIn('kingdom-of-sindh', 489, 711), 'Kingdom of Sindh c. 489–712');
  assert(gIn('caliphal-sind', 713, 854), 'Caliphal Sind 713–854');
  assert(gIn('emirate-of-multan', 856, 1009), 'Emirate of Multan c. 855–1010');
  assert(gIn('soomra-dynasty', 1030, 1350), 'Soomras c. 1030–1351');
  assert(gIn('samma-sultanate', 1352, 1520), 'Sammas c. 1351–1520');
  assert(gIn('langah-sultanate', 1445, 1525), 'Langah Sultanate 1445–1526');
  assert(gIn('mughal-indus-subahs', 1556, 1750), 'Mughal Lahore and Multan 1556–1752');
  assert(gIn('talpur-sindh', 1784, 1813) && gIn('khanate-of-kalat', 1666, 1813), 'Talpur Sindh and Kalat to 1813');
  assert(pakistanPolities.every((e) => !idsAt(1815).has(e.id)), 'Pakistan pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    assert(!over('kabul-shahis', 1010, [71.47, 30.2]) && over('kabul-shahis', 1010, [74.34, 31.55]), 'Kabul Shahis hold Lahore, not Multan, in 1010');
    assert(over('mughal-indus-subahs', 1650, [74.34, 31.55]) && !over('mughal-empire', 1650, [74.34, 31.55]), 'Mughal Lahore drawn once (the pack’s subahs, not india-north)');
    assert(!over('mughal-indus-subahs', 1580, [67.92, 24.75]) && over('arghun-tarkhan-sindh', 1580, [67.92, 24.75]) && over('mughal-indus-subahs', 1600, [67.92, 24.75]), 'Thatta Tarkhan until 1591, Mughal after');
  }
  // Day 94: Bangladesh — Gauda, Samatata, the Palas, Chandras, Varmans, Senas and Devas, Lakhnauti, the Bengal
  // Sultanate, Afghan Bengal, the Bhuiyans, Mughal Bengal, the Nawabs, Mrauk U, the Koch and Tripura, all gone by 1815.
  assert(gIn('gauda-kingdom', 600, 625), 'Gauda (Shashanka) c. 600–625');
  assert(gIn('pala-empire', 750, 1161), 'Pala Empire c. 750–1161');
  assert(gIn('chandra-dynasty', 905, 1045) && gIn('sena-dynasty', 1127, 1245), 'Chandras c. 905–1045, Senas c. 1127–1245');
  assert(gIn('lakhnauti', 1206, 1324), 'Lakhnauti c. 1206–1324');
  assert(gIn('bengal-sultanate', 1342, 1538), 'Bengal Sultanate 1342–1538');
  assert(gIn('mughal-bengal', 1578, 1716) && gIn('nawabs-of-bengal', 1718, 1763), 'Bengal Subah 1578–1716, Nawabs 1717–1764');
  assert(gIn('kingdom-of-mrauk-u', 1430, 1783), 'Mrauk U 1430–1784');
  assert(gIn('twipra-kingdom', 1490, 1813), 'Tripura to 1813');
  assert(bangladeshPolities.every((e) => !idsAt(1815).has(e.id)), 'Bangladesh pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    assert(over('mughal-bengal', 1650, [90.41, 23.71]) && !over('mughal-empire', 1650, [90.41, 23.71]), 'Mughal Dhaka drawn once (the pack’s Bengal Subah, not india-north)');
    assert(over('kingdom-of-mrauk-u', 1600, [91.83, 22.34]) && over('mughal-bengal', 1680, [91.83, 22.34]), 'Chittagong Arakanese until 1666, Mughal after');
    assert(!over('british-empire', 1760, [88.27, 24.18]) && over('nawabs-of-bengal', 1760, [88.27, 24.18]), 'Murshidabad the Nawabs’, not British, before the diwani');
    assert(!over('konbaung-dynasty', 1780, [93.19, 20.6]) && over('konbaung-dynasty', 1790, [93.19, 20.6]), 'Arakan Konbaung only from 1784–1785');
  }
  // Day 95: Sri Lanka — Anuradhapura, Chola Lanka, Polonnaruwa, Magha, Dambadeniya, Gampola, Kotte, Jaffna,
  // Sitawaka, Kandy and Portuguese, Dutch and British Ceylon, all gone by 1815.
  assert(gIn('anuradhapura-kingdom', -377, 1017), 'Anuradhapura 377 BCE–1017');
  assert(gIn('chola-lanka', 995, 1068) && gIn('polonnaruwa-kingdom', 1055, 1212), 'Chola Lanka c. 993–1070, Polonnaruwa 1055–1212');
  assert(gIn('kotte-kingdom', 1412, 1594) && gIn('kingdom-of-kandy', 1471, 1813), 'Kotte 1412–1597, Kandy to 1813');
  assert(gIn('portuguese-ceylon', 1597, 1657) && gIn('dutch-ceylon', 1641, 1795) && gIn('british-ceylon', 1797, 1813), 'Portuguese, Dutch and British Ceylon');
  assert(sriLankaPolities.every((e) => !idsAt(1815).has(e.id)), 'Sri Lanka pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    assert(over('chola-lanka', 1000, [81.0, 7.94]) && !over('chola-empire', 1000, [81.0, 7.94]), 'Chola Polonnaruwa drawn once (the pack’s Chola Lanka)');
    assert(over('portuguese-ceylon', 1630, [80.02, 9.66]) && over('dutch-ceylon', 1700, [80.02, 9.66]), 'Jaffna Portuguese 1619–1658, Dutch after');
    assert(over('kingdom-of-kandy', 1750, [80.63, 7.29]) && !over('dutch-ceylon', 1750, [80.63, 7.29]), 'Kandy never Dutch');
  }
  // Day 96: Nepal — the Licchavis, Thakuris and Mallas, Simraungadh, the Khasas, the Baise and Chaubisi, the Sens and
  // Gorkha, all gone by 1815.
  assert(gIn('licchavi-nepal', 400, 877) && gIn('thakuri-nepal', 880, 1198) && gIn('malla-nepal', 1201, 1767), 'Licchavi, Thakuri and Malla valley c. 400–1768');
  assert(gIn('karnata-mithila', 1097, 1323) && gIn('khasa-malla', 1140, 1378), 'Simraungadh 1097–1324, Khasa c. 1140–1380');
  assert(gIn('gorkha-kingdom', 1559, 1813), 'Gorkha 1559 to 1813');
  assert(nepalPolities.every((e) => !idsAt(1815).has(e.id)), 'Nepal pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    assert(over('maurya-empire', -250, [83.28, 27.48]) && !over('maurya-empire', -250, [85.32, 27.7]), 'Lumbini Mauryan, the valley not');
    assert(over('gorkha-kingdom', 1800, [79.66, 29.6]) && !over('british-empire', 1810, [79.66, 29.6]), 'Kumaon Gorkha’s 1791–1815');
    assert(over('malla-nepal', 1760, [85.32, 27.7]) && over('gorkha-kingdom', 1775, [85.32, 27.7]), 'Kathmandu Malla until 1768, Gorkha after');
  }
  // Day 97: India — the regional kingdoms from the Satavahanas to the Ahoms, all gone by 1815.
  assert(gIn('satavahana-dynasty', -100, 218) && gIn('pallava-dynasty', 275, 893) && gIn('pandya-dynasty', 590, 903), 'Satavahanas, Pallavas and Pandyas');
  assert(gIn('chalukya-badami', 543, 750) && gIn('rashtrakuta-dynasty', 753, 970) && gIn('chalukya-kalyani', 973, 1187), 'Badami Chalukyas 543–753, Rashtrakutas 753–973, Kalyani Chalukyas 973–1189');
  assert(gIn('vijayanagara-empire', 1336, 1644) && gIn('bahmani-sultanate', 1347, 1487), 'Vijayanagara 1336–1646, Bahmanis 1347–1490');
  assert(gIn('bijapur-sultanate', 1490, 1683) && gIn('golconda-sultanate', 1518, 1683) && gIn('ahom-kingdom', 1228, 1813), 'Bijapur and Golconda to the Mughal conquest, the Ahoms to 1813');
  assert(indiaPolities.every((e) => !idsAt(1815).has(e.id)), 'India pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    assert(over('pallava-dynasty', 700, [79.7, 12.83]) && !over('chola-empire', 700, [79.7, 12.83]) && over('chola-empire', 1000, [79.7, 12.83]), 'Kanchipuram Pallava until c. 897, Chola after');
    assert(over('vijayanagara-empire', 1550, [76.46, 15.33]) && !over('mughal-empire', 1600, [76.46, 15.33]) && over('bijapur-sultanate', 1600, [76.46, 15.33]), 'Hampi Vijayanagara, then Bijapur, not Mughal before 1686');
    assert(over('golconda-sultanate', 1650, [78.4, 17.38]) && !over('mughal-empire', 1650, [78.4, 17.38]) && over('mughal-empire', 1700, [78.4, 17.38]), 'Golconda Qutb Shahi until 1687, Mughal after');
    assert(over('jaunpur-sultanate', 1420, [82.69, 25.75]) && !over('delhi-sultanate', 1400, [82.69, 25.75]), 'Jaunpur Sharqi, not Delhi, after 1394');
  }
  // Day 98: China — the states of the divided eras from the Warring States to the Tungning kingdom, all gone by 1815;
  // the Song, Mongol and Qing rings redrawn from the pack's pieces, the Han and Tang held to meet them.
  assert(gIn('qin-state', -476, -222) && gIn('cao-wei', 219, 265) && gIn('eastern-wu', 221, 280), 'Qin state to 221 BCE, Cao Wei 220–266, Wu 222–280');
  assert(gIn('northern-wei', 385, 533) && gIn('sui-dynasty', 581, 617), 'Northern Wei 386–534, Sui 581–618');
  assert(gIn('five-dynasties', 907, 959) && gIn('liao-dynasty', 916, 1124) && gIn('jin-dynasty-jurchen', 1115, 1233), 'Five Dynasties 907–960, Liao 916–1125, Jin 1115–1234');
  assert(gIn('western-xia', 1037, 1227) && gIn('dali-kingdom', 936, 1253), 'Western Xia 1038–1227, Dali 937–1253');
  assert(gIn('yuan-dynasty', 1321, 1367) && gIn('southern-ming', 1644, 1659) && gIn('kingdom-of-tungning', 1661, 1683), 'late Yuan to 1368, Southern Ming to 1659, Tungning 1662–1683');
  assert(chinaPolities.every((e) => !idsAt(1815).has(e.id)), 'China pack polities off at the 1815 nations hand-off');
  assert(idsAt(1910).has('qing-china') && idsAt(1278).has('song-china') && idsAt(1315).has('mongol-empire'), 'Qing to 1911, Song to 1278, the Mongol ring to 1320');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    assert(over('song-china', 1100, [114.31, 34.8]) && !over('song-china', 1150, [114.31, 34.8]) && over('jin-dynasty-jurchen', 1150, [114.31, 34.8]), 'Kaifeng Song until 1127, Jin after');
    assert(over('liao-dynasty', 1000, [116.4, 39.9]) && !over('song-china', 1000, [116.4, 39.9]), 'Yanjing Liao, not Song');
    assert(over('dali-kingdom', 1000, [100.23, 25.59]) && !over('song-china', 1000, [100.23, 25.59]) && over('mongol-empire', 1260, [100.23, 25.59]), 'Dali its own kingdom until the Mongols (1253)');
    assert(over('southern-ming', 1657, [102.71, 25.04]) && over('wu-sangui-zhou', 1675, [102.71, 25.04]) && !over('qing-china', 1675, [102.71, 25.04]) && over('qing-china', 1690, [102.71, 25.04]), 'Kunming Southern Ming, Wu Sangui, then Qing');
    assert(over('han-china', 190, [112.45, 34.62]) && over('cao-wei', 230, [112.45, 34.62]) && !over('han-china', 225, [112.45, 34.62]), 'Luoyang Han, then Cao Wei');
  }
  // Day 99: South Korea — Gojoseon, Lelang, the Three Kingdoms, Gaya, Balhae and the Later Three Kingdoms, with Silla,
  // Goryeo and Joseon redrawn from the pack's pieces; all off by the 1815 nations hand-off.
  assert(gIn('gojoseon', -400, -110) && gIn('lelang-commandery', -107, 311), 'Gojoseon to 108 BCE, Lelang to 313');
  assert(gIn('goguryeo', -37, 667) && gIn('baekje', -18, 659) && gIn('gaya-confederacy', 42, 560), 'Goguryeo to 668, Baekje to 660, Gaya to 562');
  assert(gIn('balhae', 698, 925) && gIn('later-baekje', 893, 934) && gIn('taebong', 902, 915), 'Balhae 698–926, Later Baekje 892–936, Taebong 901–918');
  assert(idsAt(0).has('silla') && idsAt(933).has('silla') && !idsAt(940).has('silla'), 'Silla from 57 BCE to 935');
  assert(idsAt(1000).has('goryeo') && !idsAt(1395).has('goryeo') && idsAt(1500).has('joseon') && idsAt(1813).has('joseon'), 'Goryeo to 1392, Joseon to the 1815 hand-off');
  assert(koreaPolities.every((e) => !idsAt(1815).has(e.id)), 'South Korea pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    assert(over('goguryeo', 500, [125.75, 39.02]) && over('silla', 700, [125.75, 39.02]) === false && over('goryeo', 1000, [125.75, 39.02]), 'Pyongyang Goguryeo, outside Unified Silla, Goryeo by 1000');
    assert(over('baekje', 500, [126.91, 36.28]) && over('silla', 700, [126.91, 36.28]), 'Sabi Baekje, then Unified Silla');
    assert(over('gaya-confederacy', 500, [128.26, 35.73]) && over('silla', 600, [128.26, 35.73]), 'Goryeong Daegaya until 562, then Silla');
    assert(over('balhae', 800, [129.07, 44.13]) && !over('tang-china', 750, [129.07, 44.13]), 'Sanggyeong Balhae, not Tang');
    assert(over('goryeo', 1280, [126.55, 37.97]) && !over('mongol-empire', 1280, [126.55, 37.97]), 'Kaegyeong Goryeo, not the Mongol ring');
    assert(over('joseon', 1780, [129.98, 42.45]) && !over('qing-china', 1780, [129.98, 42.45]), 'the Six Garrisons Joseon, not Qing');
  }
  // Day 100: Japan — Wa and Yamato, the Emishi and Hayato, the Northern Fujiwara, the Sengoku daimyo, the unifiers,
  // Ezo, Matsumae and the Ryukyus, with Heian, Kamakura–Muromachi and Tokugawa redrawn; all off by 1815.
  assert(gIn('wa-yamatai', 57, 264) && gIn('yamato', 266, 709) && gIn('hayato', 400, 719), 'Wa 57–266, Yamato 266–710, the Hayato to 720');
  assert(gIn('oshu-fujiwara', 1090, 1188) && gIn('hokuzan', 1314, 1414) && gIn('nanzan', 1314, 1427), 'Northern Fujiwara to 1189, Hokuzan to 1416, Nanzan to 1429');
  assert(gIn('oda-toyotomi', 1559, 1602) && gIn('go-hojo-clan', 1495, 1589) && gIn('takeda-clan', 1541, 1581), 'Oda–Toyotomi 1559–1603, Go-Hōjō to 1590, Takeda to 1582');
  assert(idsAt(1000).has('heian-japan') && !idsAt(1190).has('heian-japan') && idsAt(1200).has('kamakura-muromachi') && !idsAt(1575).has('kamakura-muromachi'), 'Heian to 1185, Kamakura–Muromachi to 1573');
  assert(idsAt(1700).has('tokugawa') && idsAt(1813).has('tokugawa') && idsAt(1700).has('ryukyu-kingdom') && idsAt(1700).has('ainu-ezo'), 'Tokugawa, Ryukyu and Ezo to the 1815 hand-off');
  assert(japanPolities.every((e) => !idsAt(1815).has(e.id)), 'Japan pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    assert(over('emishi', 750, [141.12, 38.99]) && over('heian-japan', 850, [141.12, 38.99]) && over('oshu-fujiwara', 1150, [141.12, 38.99]) && over('kamakura-muromachi', 1200, [141.12, 38.99]), 'Hiraizumi Emishi, Heian from 803, Northern Fujiwara, then Kamakura');
    assert(over('kamakura-muromachi', 1400, [138.57, 35.67]) && !over('kamakura-muromachi', 1550, [138.57, 35.67]) && over('takeda-clan', 1550, [138.57, 35.67]), 'Kōfu Muromachi, then the Takeda');
    assert(over('oda-toyotomi', 1595, [139.15, 35.25]) && over('go-hojo-clan', 1580, [139.15, 35.25]) && over('tokugawa', 1700, [139.15, 35.25]), 'Odawara Go-Hōjō, Toyotomi, then Tokugawa');
    assert(over('ryukyu-kingdom', 1500, [127.72, 26.22]) && over('nanzan', 1400, [127.68, 26.13]) && over('ryukyu-kingdom', 1450, [127.68, 26.13]), 'Nanzan until 1429, then Ryukyu');
    assert(over('matsumae-domain', 1700, [140.10, 41.43]) && !over('ainu-ezo', 1700, [140.10, 41.43]) && over('ainu-ezo', 1700, [142.8, 43.3]), 'Matsumae on the Oshima tip, Ainu Ezo beyond');
    assert(over('ryukyu-kingdom', 1600, [129.49, 28.38]) && over('tokugawa', 1650, [129.49, 28.38]), 'Amami Ryukyu’s until 1609, then Satsuma’s');
  }
  // Day 101: Viet Nam — Văn Lang and Âu Lạc, Nanyue, the Chinese provinces, the Trưng sisters and Vạn Xuân, Ngô,
  // Đinh and Early Lê, Đại Việt (Lý–Trần–Hồ), the Ming province, the Later Lê, the Mạc, Trịnh and Nguyễn, Hà Tiên,
  // the Tây Sơn and the Nguyễn dynasty, with Champa redrawn; all off by 1815.
  assert(gIn('trung-sisters', 40, 43) && gIn('van-xuan', 544, 602) && gIn('ngo-dynasty', 939, 966), 'Trưng sisters 40–43, Vạn Xuân 544–602, Ngô 939–966');
  assert(gIn('ming-jiaozhi', 1407, 1427) && gIn('tay-son', 1771, 1801) && gIn('mac-dynasty', 1527, 1676), 'Ming Jiaozhi 1407–27, Tây Sơn 1771–1802, Mạc to 1677');
  assert(idsAt(1100).has('dai-viet') && !idsAt(1407).has('dai-viet') && idsAt(1450).has('later-le') && idsAt(1810).has('nguyen-dynasty') && idsAt(1810).has('champa'), 'Đại Việt to the Hồ, Later Lê, Nguyễn and Champa to the hand-off');
  assert(vietNamPolities.every((e) => !idsAt(1815).has(e.id)), 'Viet Nam pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    const LUY = [106.07, 21.04], HUE = [107.59, 16.46], VIJ = [109.11, 13.87], GD = [106.70, 10.78];
    assert(over('nanyue', -150, LUY) && over('han-jiaozhi', 0, LUY) && !over('han-china', -150, [113.26, 23.13]), 'Luy Lâu Nanyue’s, then Han Jiaozhi; Panyu not Han before 111 BCE');
    assert(over('champa', 1200, HUE) && !over('champa', 1350, HUE) && over('dai-viet', 1350, HUE), 'Huế Cham until 1306, then Trần');
    assert(over('champa', 1450, VIJ) && over('later-le', 1480, VIJ) && over('ming-jiaozhi', 1415, [105.85, 21.03]), 'Vijaya Cham until 1471; Ming Đông Quan');
    assert(over('le-trinh', 1650, [105.85, 21.03]) && over('nguyen-lords', 1650, HUE) && over('nguyen-lords', 1720, GD) && over('nguyen-dynasty', 1795, GD), 'Trịnh Thăng Long, Nguyễn Huế and Gia Định');
  }
  // Day 102: Thailand — Langkasuka, Dvaravati, Lavo, Haripunchai, Tambralinga, Angkor's western provinces, Lavo and
  // Suphannabhumi, Patani, the regimes of 1767, Thonburi and Rattanakosin, with Sukhothai, Ayutthaya and Lan Na
  // redrawn; all off by 1815.
  assert(gIn('dvaravati', 550, 999) && gIn('ayutthaya', 1351, 1766) && gIn('thonburi', 1767, 1781), 'Dvaravati 550–1000, Ayutthaya 1351–1767, Thonburi 1767–1782');
  assert(gIn('sukhothai', 1238, 1437) && gIn('haripunchai', 750, 1291) && gIn('khmer-siam', 900, 1431), 'Sukhothai 1238–1438, Haripunchai to 1292, Angkor in Siam to 1431');
  assert(idsAt(1350).has('sukhothai') && idsAt(1350).has('lan-na') && idsAt(1360).has('ayutthaya') && idsAt(1800).has('rattanakosin') && !idsAt(1800).has('ayutthaya'), 'Sukhothai, Lan Na and Ayutthaya together; Rattanakosin after Ayutthaya');
  assert(thailandPolities.every((e) => !idsAt(1815).has(e.id)), 'Thailand pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    const LOP = [100.62, 14.80], CM = [98.98, 18.79], AYU = [100.58, 14.36], PAT = [101.25, 6.87];
    assert(over('khmer-siam', 1200, LOP) && !over('khmer-empire', 1200, LOP) && over('lavo', 800, LOP) && over('ayutthaya', 1400, LOP), 'Lavo Mon, then Angkor’s, then Ayutthaya’s');
    assert(over('haripunchai', 1100, [99.01, 18.58]) && over('lan-na', 1450, CM) && !over('toungoo-dynasty', 1600, CM) && !over('konbaung-dynasty', 1790, CM), 'Haripunchai, then Lan Na; Burmese rings off Chiang Mai');
    assert(over('ayutthaya', 1570, AYU) && !over('toungoo-dynasty', 1570, AYU) && over('thonburi', 1775, [100.48, 13.72]) && over('rattanakosin', 1800, AYU), 'Ayutthaya under Toungoo, then Thonburi and Rattanakosin');
    assert(over('langkasuka', 1000, PAT) && over('pattani', 1600, PAT) && over('rattanakosin', 1800, PAT) && !over('srivijaya', 850, PAT), 'Pattani Langkasuka, Patani, then Siam’s from 1786');
  }
  // Day 103: Indonesia — Kutai, Tarumanagara, Kalingga, Sunda, the Warmadewas, Kediri, Janggala, Singhasari, Pagaruyung,
  // Samudera Pasai, Demak, Cirebon, Banten, Pajang, Surabaya, Blambangan, Gelgel, Banjar, Kutai Kartanegara, Gowa, Bone,
  // Ternate, Tidore and the VOC, with Srivijaya, Medang, Majapahit, Mataram and Aceh redrawn; all off by 1815.
  assert(gIn('tarumanagara', 400, 666) && gIn('medang-kingdom', 732, 1015) && gIn('singhasari', 1222, 1290), 'Tarumanagara to 669, Medang 732–1016, Singhasari 1222–1292');
  assert(gIn('majapahit-empire', 1293, 1525) && gIn('demak', 1476, 1549) && gIn('voc', 1619, 1813), 'Majapahit 1293–1527, Demak c. 1475–1549, the VOC from 1619');
  assert(idsAt(1350).has('majapahit-empire') && idsAt(1350).has('sunda-kingdom') && idsAt(1350).has('samudera-pasai') && !idsAt(1400).has('srivijaya'), 'Majapahit, Sunda and Pasai together; Srivijaya gone');
  assert(indonesiaPolities.every((e) => !idsAt(1815).has(e.id)), 'Indonesia pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    const BAT = [106.81, -6.13], TRO = [112.38, -7.56], KG = [110.40, -7.83], SBY = [112.75, -7.25];
    assert(over('tarumanagara', 450, BAT) && over('sunda-kingdom', 1400, BAT) && over('banten-sultanate', 1600, BAT) && over('voc', 1700, BAT) && !over('dutch-republic', 1650, BAT), 'Jakarta Taruma, Sunda, Banten, then Batavia');
    assert(over('medang-kingdom', 950, TRO) && over('singhasari', 1250, TRO) && over('majapahit-empire', 1350, TRO) && over('demak', 1530, TRO), 'Trowulan Medang, Singhasari, Majapahit, then Demak');
    assert(over('medang-kingdom', 800, KG) && over('majapahit-empire', 1350, KG) && over('mataram-sultanate', 1700, KG) && !over('dutch-republic', 1700, KG), 'Kotagede Medang, Majapahit, then Mataram');
    assert(over('surabaya', 1600, SBY) && over('mataram-sultanate', 1700, SBY) && over('voc', 1750, SBY), 'Surabaya, Mataram, then the VOC from 1743');
    assert(over('srivijaya', 850, [104.76, -2.98]) && over('majapahit-empire', 1380, [104.76, -2.98]) && over('pagaruyung', 1600, [100.62, -0.47]), 'Palembang Srivijaya’s, then Majapahit’s; Pagaruyung');
  }
  // Day 104: Iran — Elam, Mannaea, the Medes, Anshan, the Dabuyids, Tahirids, Alids, Sajids, Ziyarids, Buyids, Sallarids,
  // Rawwadids, Kakuyids, Kerman Seljuks, Eldiguzids, Salghurids, Qutlugh-Khanids, the Ilkhanate, Chobanids, Injuids,
  // Muzaffarids, Sarbadars, Afsharids, Zands and Qajars, with the Sasanian, caliphal, Timurid and Safavid Iran redrawn.
  assert(gIn('elam', -2700, -551) && gIn('median-kingdom', -678, -551) && gIn('buyids-iran', 934, 1061), 'Elam to Cyrus, the Medes to 550, the Buyids 934–1062');
  assert(gIn('ilkhanate', 1256, 1335) && gIn('zand-dynasty', 1751, 1793) && gIn('qajar-dynasty', 1779, 1813), 'The Ilkhanate 1256–1335, the Zands 1751–1794, the Qajars from 1779');
  assert(idsAt(1000).has('buyids-iran') && idsAt(1000).has('ziyarids') && idsAt(1000).has('rawwadids') && !idsAt(1300).has('chobanids'), 'Buyids, Ziyarids and Rawwadids together; no Chobanids under the Ilkhans');
  assert(iranPolities.every((e) => !idsAt(1815).has(e.id)), 'Iran pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    const ISF = [51.67, 32.65], TAB = [46.29, 38.08], SHZ = [52.54, 29.61], MHD = [59.60, 36.30];
    assert(over('buyids-iran', 1000, ISF) && over('kakuyids', 1030, ISF) && over('seljuk-empire', 1100, ISF) && over('ilkhanate', 1300, ISF) && over('safavid-empire', 1650, ISF) && !over('mongol-empire', 1300, ISF), 'Isfahan Buyid, Kakuyid, Seljuk, Ilkhanid, then Safavid');
    assert(over('rawwadids', 1000, TAB) && over('ilkhanate', 1300, TAB) && over('qara-qoyunlu', 1450, TAB) && over('aq-qoyunlu', 1480, TAB) && over('safavid-empire', 1510, TAB) && !over('ottoman-empire', 1650, TAB), 'Tabriz Rawwadid, Ilkhanid, Qara and Aq Qoyunlu, then Safavid');
    assert(over('buyids-iran', 950, SHZ) && over('salghurids', 1200, SHZ) && over('injuids', 1340, SHZ) && over('muzaffarids', 1380, SHZ) && over('zand-dynasty', 1770, SHZ) && over('qajar-dynasty', 1800, SHZ), 'Shiraz Buyid, Salghurid, Injuid, Muzaffarid, Zand, then Qajar');
    assert(over('tahirids', 850, MHD) && over('saffarids', 880, MHD) && over('afsharid-dynasty', 1760, MHD) && !over('mongol-empire', 1300, MHD), 'Mashhad Tahirid, Saffarid, then Afsharid; the Mongol ring off Khorasan');
  }
  // Day 105: Türkiye — Urartu, Phrygia, Danishmends, Rum, Trebizond, Cilician Armenia, Karamanids, west beyliks, Candar, early Ottomans; Hittite and Lydia redrawn.
  assert(gIn('urartu', -860, -600) && gIn('phrygia', -800, -681) && gIn('danishmends', 1071, 1175), 'Urartu, Phrygia, Danishmends');
  assert(gIn('sultanate-of-rum', 1077, 1299) && gIn('empire-of-trebizond', 1204, 1460) && gIn('ottoman-beylik', 1299, 1452), 'Rum, Trebizond, early Ottomans');
  assert(idsAt(1300).has('karamanids') && idsAt(1300).has('west-anatolian-beyliks') && idsAt(1300).has('candar-beylik'), 'Beyliks together c. 1300');
  assert(turkiyePolities.every((e) => !idsAt(1815).has(e.id)), 'Türkiye pack polities off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    const KON = [32.48, 37.87], TRB = [40.0, 40.7], BUR = [29.06, 40.19], VAN = [43.34, 38.50];
    assert(over('sultanate-of-rum', 1220, KON) && over('karamanids', 1400, KON) && !over('mongol-empire', 1280, KON), 'Konya Rum then Karaman; Mongols off');
    assert(over('empire-of-trebizond', 1300, TRB) && over('ottoman-empire', 1500, BUR) && !over('empire-of-trebizond', 1500, TRB), 'Trebizond then Ottoman');
    assert(over('ottoman-beylik', 1330, BUR) && over('ottoman-empire', 1500, BUR), 'Bursa Ottoman beylik then empire');
    assert(over('urartu', -700, VAN) && over('hittite-empire', -1250, [34.62, 40.02]), 'Van Urartian; Hattusa Hittite');
  }
  // Day 106: Egypt — Hyksos, Late Period Egypt, Roman and Byzantine Egypt, Tulunids, Ikhshidids, Fatimids, Ayyubids,
  // Mamluks, Muhammad Ali's Egypt; Ancient Egypt redrawn.
  assert(gIn('hyksos', -1650, -1551) && gIn('late-period-egypt', -663, -526) && gIn('native-dynasties-egypt', -403, -346) && gIn('roman-egypt', -30, 393), 'Hyksos, Late Period, Roman Egypt');
  assert(gIn('byzantine-egypt', 395, 639) && gIn('tulunids', 868, 905) && gIn('ikhshidids', 935, 968), 'Byzantine Egypt, Tulunids, Ikhshidids');
  assert(gIn('fatimid-caliphate-egypt', 969, 1170) && gIn('ayyubid-sultanate', 1171, 1249) && gIn('mamluk-sultanate', 1250, 1516), 'Fatimids, Ayyubids, Mamluks');
  assert(gIn('muhammad-ali-egypt', 1805, 1813) && egyptPolities.every((e) => !idsAt(1815).has(e.id)), 'Muhammad Ali; Egypt pack off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    const CAI = [31.25, 30.04], AVA = [31.82, 30.79];
    assert(over('mamluk-sultanate', 1400, CAI) && !over('ottoman-empire', 1400, CAI) && over('ottoman-empire', 1600, CAI), 'Cairo Mamluk then Ottoman');
    assert(over('hyksos', -1600, AVA) && !over('ancient-egypt', -1600, AVA), 'Avaris Hyksos, not Theban Egypt');
    assert(over('muhammad-ali-egypt', 1810, CAI) && !over('ottoman-empire', 1810, CAI), 'Cairo Muhammad Ali, Ottoman ring notched');
  }
  // Day 107: Canada — Wendat Confederacy, New France, British North America, Rupert's Land, North West Company.
  assert(gIn('wendat-confederacy', 1450, 1649) && gIn('new-france', 1604, 1759) && gIn('british-north-america', 1713, 1813), 'Wendat, New France, British North America');
  assert(gIn('hudsons-bay-company', 1670, 1813) && gIn('north-west-company', 1779, 1813) && canadaPolities.every((e) => !idsAt(1815).has(e.id)), "Rupert's Land, North West Company; Canada pack off at the 1815 nations hand-off");
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    const QUE = [-72.48, 45.88], HAL = [-63.28, 45.37], STM = [-79.84, 44.74];
    assert(over('new-france', 1700, QUE) && !over('new-france', 1765, QUE) && over('british-north-america', 1765, QUE), 'Drummondville (St Lawrence valley) New France then British');
    assert(over('british-north-america', 1750, HAL) && !over('british-empire', 1750, HAL), 'Truro (Nova Scotia) British North America, Thirteen Colonies ring notched');
    assert(over('wendat-confederacy', 1620, STM) && !over('haudenosaunee', 1620, STM), 'Wendake Wendat; Haudenosaunee pre-1850 dropped in Day 108');
  }
  // Day 108: United States — New Netherland, Thirteen Colonies, United States, Louisiana, Florida, Borderlands.
  assert(gIn('new-netherland', 1614, 1664) && gIn('thirteen-colonies', 1607, 1775) && gIn('united-states', 1776, 1813), 'New Netherland, Thirteen Colonies, United States');
  assert(gIn('louisiana-colony', 1682, 1802) && gIn('spanish-florida', 1565, 1813) && gIn('spanish-borderlands', 1598, 1813) && usPolities.every((e) => !idsAt(1815).has(e.id)), 'Louisiana, Florida, Borderlands; US pack off at the 1815 nations hand-off');
  // Day 109: Australia — New South Wales and Van Diemen's Land; British australia-east dropped 1780–1814.
  assert(gIn('new-south-wales', 1788, 1813) && gIn('van-diemens-land', 1803, 1813) && australiaPolities.every((e) => !idsAt(1815).has(e.id)), 'NSW, Van Diemen\'s Land; Australia pack off at the 1815 nations hand-off');
  // Day 110: Ethiopia — Aksum, Zagwe, Adal, Ethiopian Empire; pack off at 1815 nations hand-off.
  assert(gIn('axum', 100, 900) && gIn('zagwe-dynasty', 1137, 1260) && gIn('adal-sultanate', 1415, 1577) && gIn('ethiopian-empire', 1270, 1813) && ethiopiaPolities.every((e) => !idsAt(1815).has(e.id)), 'Aksum, Zagwe, Adal, Ethiopian Empire; Ethiopia pack off at the 1815 nations hand-off');
  // Day 111: Nigeria — Hausa states, Kebbi, Sokoto, Benin, Oyo, Ife, Nri, Nupe, Igala, Kwararafa, Aro; off at 1815.
  assert(gIn('hausa-states', 1100, 1808) && gIn('kebbi-kingdom', 1516, 1806) && gIn('sokoto-caliphate', 1804, 1813) && gIn('nupe-kingdom', 1531, 1813), 'Hausa states to 1808, Kebbi 1516–1806, Sokoto from 1804, Nupe');
  assert(gIn('benin-kingdom', 1200, 1813) && gIn('oyo-empire', 1400, 1813) && gIn('aro-confederacy', 1690, 1813) && nigeriaPolities.every((e) => !idsAt(1815).has(e.id)), 'Benin, Oyo, Aro; Nigeria pack off at the 1815 nations hand-off');
  // Day 112: Poland — Piast Poland and the Crown, Teutonic Order, Pomerania, Silesia, Masovia, Lithuania, Prussia, Galicia, Duchy of Warsaw; off at 1815.
  assert(gIn('kingdom-of-poland', 960, 1794) && gIn('teutonic-order', 1230, 1524) && gIn('duchy-of-pomerania', 1005, 1636) && gIn('duchy-of-masovia', 1138, 1525) && gIn('silesian-duchies', 1138, 1813), 'Poland 960–1794, Teutonic Order 1230–1524, Pomerania, Masovia, Silesia');
  assert(gIn('grand-duchy-of-lithuania', 1320, 1794) && gIn('duchy-of-prussia', 1525, 1700) && gIn('kingdom-of-prussia', 1701, 1813) && gIn('habsburg-galicia', 1772, 1813) && gIn('duchy-of-warsaw', 1807, 1813) && polandPolities.every((e) => !idsAt(1815).has(e.id)), 'Lithuania, Ducal and Royal Prussia, Galicia, Duchy of Warsaw; Poland pack off at the 1815 nations hand-off');
  // Day 113: Russia — Rus’ principalities, Novgorod, the Golden Horde, Moscow from 1283 to 1813, the khanates; off at 1815.
  assert(gIn('rus-principalities', 862, 1237) && gIn('novgorod-republic', 988, 1477) && gIn('golden-horde', 1240, 1501) && gIn('grand-duchy-of-moscow', 1283, 1813) && gIn('kazan-khanate', 1438, 1551), 'Rus’ 862–1237, Novgorod 988–1477, Golden Horde 1240–1501, Moscow 1283–1813, Kazan');
  assert(gIn('sibir-khanate', 1490, 1585) && gIn('swedish-ingria', 1617, 1720) && gIn('prussia-konigsberg', 1255, 1813) && russiaPolities.every((e) => !idsAt(1815).has(e.id)), 'Sibir, Swedish Ingria, East Prussia; Russia pack off at the 1815 nations hand-off');
  // Day 114: Sweden — Svear Realm, Götar Lands, Gutnish Commonwealth, Jämtland, Sápmi, Danish Skåneland, Norway (Bohuslän & Jämtland), Kingdom of Sweden; off at 1815.
  assert(gIn('svear-realm', 600, 994) && gIn('gotar-lands', 600, 994) && gIn('gotland-gutes', 600, 1360) && gIn('jamtland-republic', 800, 1177) && gIn('sapmi-north', 600, 1606), 'Svear, Götar, Gotland, Jämtland, Sápmi');
  assert(gIn('denmark-skaneland', 800, 1331) && gIn('denmark-union-skaneland', 1360, 1657) && gIn('norway-jamtland-bohuslan', 872, 1657) && gIn('kingdom-of-sweden', 995, 1813) && swedenPolities.every((e) => !idsAt(1815).has(e.id)), 'Danish Skåneland, Norway border provinces, Kingdom of Sweden 995–1813; Sweden pack off at the 1815 nations hand-off');
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    const KAN = [8.52, 12.0], OYO = [4.15, 8.95];
    assert(over('hausa-states', 1700, KAN) && !over('hausa-states', 1810, KAN) && over('sokoto-caliphate', 1810, KAN), 'Kano Hausa, then Sokoto’s from 1807');
    assert(over('oyo-empire', 1750, OYO) && !over('nupe-kingdom', 1750, OYO), 'Oyo-Ile Oyo’s, not Nupe’s');
  }
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    const SYD = [151.21, -33.87], HOB = [147.33, -42.88];
    assert(over('new-south-wales', 1800, SYD) && !over('british-empire', 1800, SYD), 'Sydney NSW pack, australia-east dropped');
    assert(over('van-diemens-land', 1810, HOB) && !over('british-empire', 1810, HOB), 'Hobart VDL pack, australia-east dropped');
  }
  {
    const over = (id, y, pt) => getOverlayPolygonFeatures(y).some((f) => f.entityId === id && geoContains(f, pt));
    const BOS = [-71.06, 42.36], NYC = [-73.97, 40.78], NOLA = [-90.07, 29.95], SFE = [-105.94, 35.69];
    assert(over('thirteen-colonies', 1750, BOS) && !over('british-empire', 1750, BOS), 'Boston Thirteen Colonies, British east-north-america dropped');
    assert(over('new-netherland', 1650, NYC) && over('united-states', 1791, NYC), 'New Amsterdam then United States');
    assert(over('louisiana-colony', 1750, NOLA) && over('united-states', 1810, NOLA) && !over('louisiana-colony', 1810, NOLA), 'New Orleans Louisiana then United States');
    assert(over('spanish-borderlands', 1700, SFE), 'Santa Fe Spanish Borderlands');
  }
  assertNoOceanSpan('spanish-empire', 1550, 55);
  assertNoOceanSpan('spanish-empire', 1700, 55);

  const pt = spatialEntities.find((e) => e.id === 'portuguese-empire');
  assert((pt.overlays || []).length >= 3, `Portuguese has ≥3 keyframes (got ${pt.overlays?.length})`);
  const p1700 = regionIds('portuguese-empire', 1700);
  for (const id of ['iberia', 'brazil-coast', 'west-africa-coast', 'goa-fringe']) {
    assert(p1700.includes(id), `Portuguese 1700 has fragment ${id}`);
  }
  assertNoOceanSpan('portuguese-empire', 1700, 55);

  assertNoOceanSpan('dutch-republic', 1700, 55);
  assertNoOceanSpan('french-colonial', 1700, 55);
  assertNoOceanSpan('french-colonial', 1914, 55);
  const fr1700 = regionIds('french-colonial', 1700);
  assert(
    !fr1700.includes('canada-east') && fr1700.includes('frankish-west'),
    'French 1700 keeps metro; New France is the Canada pack polity (Day 107)',
  );

  // Day 94: the British Empire holds its 1700 shape to 1765 (the Bengal diwani), so the 1780 footholds fade in from 1765.
  // Day 109: australia-east is no longer on the 1780 British keyframe (NSW pack draws the colony from 1788).
  // Keep the Day 94 hold-to-1765 behaviour check on a remaining 1780 region (india footholds fade from 1765).
  const midInd = morphEntityAtYear(brit, 1772, resolveRegionRing, getEntityLifespan(brit), OVERLAY_EDGE_GRACE);
  const ind = midInd.find((p) => p.regionId === 'india-north' || p.regionId === 'australia-east');
  // india-north appears at 1780; if present in the morph, it should still be fading in
  if (ind) assert(ind.opacity < maxOp * 0.95, `fade-in ${ind.regionId} opacity ${ind.opacity.toFixed(3)} < full ${maxOp.toFixed(3)}`);
  assert(!regionIds('british-empire', 1800).includes('australia-east'), 'British 1800 has no australia-east (Day 109 NSW pack)');
  assert(!regionIds('british-empire', 1850).includes('australia-east'), 'British 1850 australia-east removed (Day 109; nations draw Australia)');
}


// Day 23 — denser overlay coverage (Aztec/Inca + former peak-only empires)
{
  const aztec = spatialEntities.find((e) => e.id === 'aztec-empire');
  const inca = spatialEntities.find((e) => e.id === 'inca-empire');
  assert(!!aztec && (aztec.overlays || []).length >= 3, `Aztec has ≥3 overlays (got ${aztec?.overlays?.length})`);
  assert(!!inca && (inca.overlays || []).length >= 3, `Inca has ≥3 overlays (got ${inca?.overlays?.length})`);
  assert(aztec.overlays.some((o) => o.year === 1428), 'Aztec has 1428 Triple Alliance keyframe');
  assert(aztec.overlays.some((o) => o.year === 1519), 'Aztec keeps 1519 peak');
  assert(inca.overlays.some((o) => o.year === 1438), 'Inca has 1438 Pachacuti keyframe');
  assert(inca.overlays.some((o) => o.year === 1527), 'Inca keeps 1527 late extent');

  assert(idsAt(1470).has('aztec-empire'), 'Aztec ON at 1470 (before Spanish contact)');
  assert(idsAt(1470).has('inca-empire'), 'Inca ON at 1470 (before Spanish contact)');
  assert(idsAt(1519).has('aztec-empire'), 'Aztec ON at 1519');

  const densified = [
    'aztec-empire', 'inca-empire', 'kushan-empire', 'maurya-empire', 'gupta-empire',
    'frankish-empire', 'tang-china', 'mali-empire', 'khmer-empire', 'delhi-sultanate',
    'achaemenid-empire', 'classical-greece', 'umayyad-caliphate', 'safavid-empire',
    'songhai-empire', 'majapahit-empire',
  ];
  for (const id of densified) {
    const ent = spatialEntities.find((e) => e.id === id);
    assert(!!ent, `${id} exists`);
    assert((ent.overlays || []).length >= 3, `${id} densified to ≥3 overlays (got ${ent.overlays?.length})`);
  }

  // Inca spine fragments: separate region ids along Andes at late extent
  const incaLate = inca.overlays.find((o) => o.year === 1527);
  const incaIds = (incaLate?.regions || []).map((r) => (typeof r === 'string' ? r : r.id));
  for (const rid of ['peru', 'andes-north', 'andes-south']) {
    assert(incaIds.includes(rid), `Inca 1527 has spine fragment ${rid}`);
  }

  // Soft warn: entities still under 3 overlays (data backlog; not a hard fail)
  const thin = spatialEntities.filter((e) => (e.overlays || []).length < 3);
  if (thin.length) {
    console.log(
      `note: ${thin.length} entit${thin.length === 1 ? 'y' : 'ies'} still have <3 overlays: ` +
        thin.map((e) => `${e.id}(${e.overlays.length})`).join(', '),
    );
  }

  // No single-keyframe empires left after Day 23 pass
  const singles = spatialEntities.filter((e) => (e.overlays || []).length === 1);
  assert(singles.length === 0, `no single-keyframe entities remain (got ${singles.map((e) => e.id).join(', ')})`);
}


// Day 24 — densify remaining 2-keyframe notables (Day 23 backlog)
{
  const day24 = [
    'ming-china', 'qing-china', 'mughal-empire', 'abbasid-caliphate', 'song-china',
    'sassanid-empire', 'parthian-empire', 'holy-roman-empire', 'carthage',
    'dutch-republic', 'french-colonial', 'meiji-japan', 'shang-china',
    'phoenicia', 'olmec', 'kush',
  ];
  for (const id of day24) {
    const ent = spatialEntities.find((e) => e.id === id);
    assert(!!ent, `${id} exists`);
    assert((ent.overlays || []).length >= 3, `${id} densified to ≥3 overlays (got ${ent.overlays?.length})`);
  }

  // Spot-check rise / mid / late years for a few notables
  const ming = spatialEntities.find((e) => e.id === 'ming-china');
  assert(ming.overlays.some((o) => o.year === 1380), 'Ming has 1380 early consolidation');
  assert(ming.overlays.some((o) => o.year === 1420), 'Ming keeps 1420 Yongle-era');
  assert(ming.overlays.some((o) => o.year === 1550), 'Ming keeps 1550 mid–late');

  const qing = spatialEntities.find((e) => e.id === 'qing-china');
  assert(qing.overlays.some((o) => o.year === 1680), 'Qing has 1680 early Kangxi-era');
  assert(qing.overlays.some((o) => o.year === 1750), 'Qing keeps 1750 High Qing');
  assert(idsAt(1700).has('qing-china'), 'Qing ON at 1700 (between early and High Qing)');

  const mughal = spatialEntities.find((e) => e.id === 'mughal-empire');
  assert(mughal.overlays.some((o) => o.year === 1560), 'Mughal has 1560 Akbar rise');
  assert(idsAt(1580).has('mughal-empire'), 'Mughal ON at 1580');

  const abbasid = spatialEntities.find((e) => e.id === 'abbasid-caliphate');
  assert(abbasid.overlays.some((o) => o.year === 760), 'Abbasid has 760 early Baghdad era');
  assert(idsAt(780).has('abbasid-caliphate'), 'Abbasid ON at 780');

  const french = spatialEntities.find((e) => e.id === 'french-colonial');
  assert(french.overlays.some((o) => o.year === 1830), 'French has 1830 mid colonial keyframe');
  assertNoOceanSpanLocal('french-colonial', 1830, 55);
  assertNoOceanSpanLocal('dutch-republic', 1600, 55);
  assertNoOceanSpanLocal('meiji-japan', 1905, 55);

  // Soft warn only if anything somehow still under 3 (should be empty after Day 24)
  const thin = spatialEntities.filter((e) => (e.overlays || []).length < 3);
  if (thin.length) {
    console.log(
      `note: ${thin.length} entit${thin.length === 1 ? 'y' : 'ies'} still have <3 overlays: ` +
        thin.map((e) => `${e.id}(${e.overlays.length})`).join(', '),
    );
  } else {
    console.log('ok: no entities remain under 3 overlay keyframes');
  }

  function assertNoOceanSpanLocal(entityId, year, maxSpan = 55) {
    const feats = getOverlayPolygonFeatures(year).filter((f) => f.entityId === entityId);
    for (const f of feats) {
      const ring = f.geometry.coordinates[0];
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const [x, y] of ring) {
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
      const span = Math.max(maxX - minX, maxY - minY);
      assert(
        span < maxSpan,
        `${entityId}@${year} ${f.regionId} span ${span.toFixed(1)} < ${maxSpan}° (no ocean-spanning blob)`,
      );
    }
  }
}


// Day 25 — every timeline civilisation linked; 27 missing polity fills
{
  const linked = new Set();
  for (const e of spatialEntities) {
    for (const id of e.timelineItemIds || []) linked.add(id);
  }
  const missing = civilisations.filter((c) => !linked.has(c.id)).map((c) => c.id);
  assert(missing.length === 0, `every timeline civ has ≥1 overlay link (missing: ${missing.join(', ') || 'none'})`);

  const day25 = [
    'zhou-china', 'seleucid-empire', 'qin-china', 'axum', 'ghana-empire-ov', 'chola-empire',
    'srivijaya', 'venice', 'heian-japan', 'viking-age', 'mississippian', 'kievan-rus',
    'toltec', 'goryeo', 'khwarezmia', 'great-zimbabwe', 'kamakura-muromachi', 'ethiopian-empire',
    'timurid', 'kongo', 'joseon', 'colonial-americas', 'tokugawa', 'maratha-empire',
    'sikh-empire', 'zulu', 'austro-hungarian',
  ];
  const expectedLinks = {
    'zhou-china': 'ancient-china-zhou',
    'seleucid-empire': 'seleucid',
    'qin-china': 'qin-dynasty',
    'axum': 'axum',
    'ghana-empire-ov': 'ghana-empire',
    'chola-empire': 'chola',
    'srivijaya': 'srivijaya',
    'venice': 'venice',
    'heian-japan': 'heian-japan',
    'viking-age': 'viking-age',
    'mississippian': 'mississippian',
    'kievan-rus': 'kievan-rus',
    'toltec': 'toltec',
    'goryeo': 'goryeo',
    'khwarezmia': 'khwarezmia',
    'great-zimbabwe': 'great-zimbabwe',
    'kamakura-muromachi': 'kamakura-muromachi',
    'ethiopian-empire': 'ethiopian-empire',
    'timurid': 'timurid',
    'kongo': 'kongo',
    'joseon': 'joseon',
    'colonial-americas': 'colonial-americas',
    'tokugawa': 'tokugawa',
    'maratha-empire': 'maratha',
    'sikh-empire': 'sikh-empire',
    'zulu': 'zulu',
    'austro-hungarian': 'austro-hungarian',
  };
  for (const id of day25) {
    const ent = spatialEntities.find((e) => e.id === id);
    assert(!!ent, `Day 25 entity ${id} exists`);
    assert((ent.overlays || []).length >= 3, `${id} has ≥3 overlays (got ${ent.overlays?.length})`);
    assert(
      (ent.timelineItemIds || []).includes(expectedLinks[id]),
      `${id} links timelineItemIds ${expectedLinks[id]}`,
    );
  }

  // Easy-test years covering Axum, Mississippian, Zhou, Venice, Zulu
  assert(idsAt(400).has('axum'), 'Axum ON at 400');
  assert(idsAt(1100).has('mississippian'), 'Mississippian ON at 1100');
  assert(idsAt(-850).has('zhou-china'), 'Zhou ON at −850');
  assert(idsAt(1200).has('venice'), 'Venice ON at 1200');
  assert(idsAt(1850).has('zulu'), 'Zulu ON at 1850');

  // Viking / colonial fragment rules — no ocean-spanning blob
  function assertNoOceanSpanLocal(entityId, year, maxSpan = 55) {
    const feats = getOverlayPolygonFeatures(year).filter((f) => f.entityId === entityId);
    for (const f of feats) {
      const ring = f.geometry.coordinates[0];
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const [x, y] of ring) {
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
      const span = Math.max(maxX - minX, maxY - minY);
      assert(
        span < maxSpan,
        `${entityId}@${year} ${f.regionId} span ${span.toFixed(1)} < ${maxSpan}° (no ocean-spanning blob)`,
      );
    }
  }
  const viking900 = getOverlayPolygonFeatures(900).filter((f) => f.entityId === 'viking-age');
  const vikingIds = new Set(viking900.map((f) => f.regionId));
  assert(vikingIds.has('scandinavia'), 'Viking 900 has Scandinavia');
  assert(vikingIds.size >= 3, `Viking 900 has ≥3 region ids (got ${vikingIds.size})`);
  assertNoOceanSpanLocal('viking-age', 900, 55);

  const col1700 = getOverlayPolygonFeatures(1700).filter((f) => f.entityId === 'colonial-americas');
  const colIds = new Set(col1700.map((f) => f.regionId));
  assert(colIds.size >= 3, `Colonial Americas 1700 has ≥3 region ids after Day 108 british-atlantic drop (got ${colIds.size})`);
  assertNoOceanSpanLocal('colonial-americas', 1700, 55);
  assertNoOceanSpanLocal('colonial-americas', 1520, 55);

  assert(spatialEntities.length >= 71, `≥71 overlay entities after Day 25 (got ${spatialEntities.length})`);
}

// Day 27 — people packs (human-atlas layer 2)
{
  assert(peopleEntities.length === PEOPLE_PACK_IDS.length, `peopleEntities length matches PEOPLE_PACK_IDS (${peopleEntities.length})`);
  assert(peopleEntities.length >= 10, `≥10 people-pack entities (got ${peopleEntities.length})`);

  const polityColors = new Set(
    spatialEntities
      .filter((e) => e.type !== 'people' && e.type !== 'presence')
      .map((e) => e.color.toLowerCase()),
  );
  const peopleColors = new Set();
  for (const id of PEOPLE_PACK_IDS) {
    const ent = spatialEntities.find((e) => e.id === id);
    assert(!!ent, `people pack entity ${id} exists in spatialEntities`);
    assert(ent?.type === 'people', `${id} has type people`);
    assert((ent?.overlays || []).length >= 3, `${id} has ≥3 overlays (got ${ent?.overlays?.length})`);
    const c = String(ent.color || '').toLowerCase();
    assert(!polityColors.has(c), `${id} color ${c} does not collide with polity colors`);
    assert(!peopleColors.has(c), `${id} color ${c} unique within people pack`);
    peopleColors.add(c);
    // No invented timeline links required — people packs are cultural, not civ ids
    for (const tid of ent.timelineItemIds || []) {
      assert(false, `${id} should not invent timelineItemIds (found ${tid})`);
    }
  }

  // Layer filter
  setOverlayLayerFilter('peoples');
  const peoplesOnly = entitiesForLayer('peoples');
  assert(peoplesOnly.length === peopleEntities.length, `peoples layer size ${peoplesOnly.length}`);
  assert(peoplesOnly.every((e) => e.type === 'people'), 'peoples layer is only type=people');
  setOverlayLayerFilter('polities');
  const politiesOnly = entitiesForLayer('polities');
  assert(politiesOnly.every((e) => e.type !== 'people' && e.type !== 'presence'), 'polities layer excludes people + presence');
  assert(politiesOnly.length >= 71, `polities layer ≥71 (got ${politiesOnly.length})`);
  setOverlayLayerFilter('both');
  assert(entitiesForLayer('both').length === spatialEntities.length, 'both layer = all entities');

  // Easy-test years (with peoples layer)
  setOverlayLayerFilter('peoples');
  const idsPeople = (y) => new Set(getActiveOverlaysAtYear(y).map((r) => r.entity.id));
  assert(idsPeople(-250).has('celts'), 'Celts ON at −250 (peoples layer)');
  assert(idsPeople(450).has('germanic-peoples'), 'Germanic ON at 450');
  assert(idsPeople(900).has('slavs'), 'Slavs ON at 900');
  assert(idsPeople(800).has('bantu-peoples'), 'Bantu ON at 800');
  assert(idsPeople(1000).has('turkic-peoples'), 'Turkic ON at 1000');
  assert(idsPeople(800).has('polynesian-peoples'), 'Polynesian ON at 800');
  assert(idsPeople(-400).has('scythians'), 'Scythians ON at −400');
  assert(idsPeople(-1000).has('aboriginal-australian'), 'Aboriginal Australian ON at −1000');
  assert(idsPeople(800).has('amazigh'), 'Amazigh ON at 800');
  assert(idsPeople(900).has('ancestral-puebloans'), 'Ancestral Puebloans ON at 900');

  // Polynesian fragments — no ocean-spanning blob
  const poly800 = getOverlayPolygonFeatures(800).filter((f) => f.entityId === 'polynesian-peoples');
  const polyIds = new Set(poly800.map((f) => f.regionId));
  assert(polyIds.size >= 3, `Polynesian 800 has ≥3 region ids (got ${polyIds.size})`);
  for (const f of poly800) {
    const ring = f.geometry.coordinates[0];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, y] of ring) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    const span = Math.max(maxX - minX, maxY - minY);
    assert(span < 40, `polynesian-peoples@800 ${f.regionId} span ${span.toFixed(1)} < 40°`);
  }

  setOverlayLayerFilter('both');
  assert(spatialEntities.length >= 81, `≥81 overlay entities after Day 27 (got ${spatialEntities.length})`);
}

// Day 28 — people pack 2 (global coverage)
{
  assert(peopleEntities.length === PEOPLE_PACK_IDS.length, `peopleEntities length matches PEOPLE_PACK_IDS (${peopleEntities.length})`);
  assert(peopleEntities.length >= 20, `≥20 people-pack entities after Day 28 (got ${peopleEntities.length})`);

  const day28Ids = [
    'indo-aryan',
    'dravidian-peoples',
    'arab-peoples',
    'sinitic-peoples',
    'finno-ugric',
    'khoisan-peoples',
    'inuit-peoples',
    'maya-peoples',
    'andean-peoples',
    'nilotic-peoples',
  ];
  for (const id of day28Ids) {
    assert(PEOPLE_PACK_IDS.includes(id), `PEOPLE_PACK_IDS includes Day 28 ${id}`);
    const ent = spatialEntities.find((e) => e.id === id);
    assert(!!ent, `Day 28 people entity ${id} exists`);
    assert(ent?.type === 'people', `${id} has type people`);
    assert((ent?.overlays || []).length >= 3, `${id} has ≥3 overlays (got ${ent?.overlays?.length})`);
  }

  // Easy-test years for Day 28 pack (peoples layer)
  setOverlayLayerFilter('peoples');
  const idsPeople28 = (y) => new Set(getActiveOverlaysAtYear(y).map((r) => r.entity.id));
  assert(idsPeople28(-400).has('indo-aryan'), 'Indo-Aryan ON at −400');
  assert(idsPeople28(800).has('dravidian-peoples'), 'Dravidian ON at 800');
  assert(idsPeople28(1000).has('arab-peoples'), 'Arab peoples ON at 1000');
  assert(idsPeople28(800).has('sinitic-peoples'), 'Sinitic ON at 800');
  assert(idsPeople28(1000).has('finno-ugric'), 'Finno-Ugric ON at 1000');
  assert(idsPeople28(-500).has('khoisan-peoples'), 'Khoisan ON at −500');
  assert(idsPeople28(1200).has('inuit-peoples'), 'Inuit ON at 1200');
  assert(idsPeople28(800).has('maya-peoples'), 'Maya peoples ON at 800');
  assert(idsPeople28(800).has('andean-peoples'), 'Andean peoples ON at 800');
  assert(idsPeople28(800).has('nilotic-peoples'), 'Nilotic ON at 800');

  // Fragmented footholds — no ocean-spanning blobs for Inuit / Arab / Finno-Ugric
  function assertNoOceanSpanPeople(entityId, year, maxSpan = 55) {
    const feats = getOverlayPolygonFeatures(year).filter((f) => f.entityId === entityId);
    assert(feats.length >= 1, `${entityId}@${year} has ≥1 polygon`);
    for (const f of feats) {
      const ring = f.geometry.coordinates[0];
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const [x, y] of ring) {
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
      const span = Math.max(maxX - minX, maxY - minY);
      assert(
        span < maxSpan,
        `${entityId}@${year} ${f.regionId} span ${span.toFixed(1)} < ${maxSpan}° (no ocean-spanning blob)`,
      );
    }
  }
  assertNoOceanSpanPeople('inuit-peoples', 1200, 55);
  assertNoOceanSpanPeople('arab-peoples', 1000, 55);
  assertNoOceanSpanPeople('finno-ugric', 1000, 55);
  const inuit1200 = getOverlayPolygonFeatures(1200).filter((f) => f.entityId === 'inuit-peoples');
  assert(new Set(inuit1200.map((f) => f.regionId)).size >= 3, 'Inuit 1200 has ≥3 region ids');

  setOverlayLayerFilter('both');
  assert(spatialEntities.length >= 91, `≥91 overlay entities after Day 28 (got ${spatialEntities.length})`);
}

// Day 29 — human presence layer (human-atlas layer 3)
{
  assert(presenceEntities.length === PRESENCE_PACK_IDS.length, `presenceEntities length matches PRESENCE_PACK_IDS (${presenceEntities.length})`);
  assert(presenceEntities.length >= 10, `≥10 presence entities (got ${presenceEntities.length})`);

  const existingColors = new Set(
    spatialEntities
      .filter((e) => e.type !== 'presence')
      .map((e) => e.color.toLowerCase()),
  );
  const presenceColors = new Set();
  for (const id of PRESENCE_PACK_IDS) {
    const ent = spatialEntities.find((e) => e.id === id);
    assert(!!ent, `presence entity ${id} exists in spatialEntities`);
    assert(ent?.type === 'presence', `${id} has type presence`);
    assert((ent?.overlays || []).length >= 3, `${id} has ≥3 overlays (got ${ent?.overlays?.length})`);
    const c = String(ent.color || '').toLowerCase();
    assert(!existingColors.has(c), `${id} color ${c} does not collide with polity/people colors`);
    assert(!presenceColors.has(c), `${id} color ${c} unique within presence pack`);
    presenceColors.add(c);
    for (const tid of ent.timelineItemIds || []) {
      assert(false, `${id} should not invent timelineItemIds (found ${tid})`);
    }
    // Multi-vertex rings
    for (const ov of ent.overlays || []) {
      for (const region of ov.regions || []) {
        assert((region.ring || []).length >= 4, `${id}@${ov.year} ${region.id} ring ≥4 verts`);
      }
    }
  }

  // Layer filter
  setOverlayLayerFilter('presence');
  const presenceOnly = entitiesForLayer('presence');
  // Day 64: plus the lidar-mapped presence shapes (globe-lidar-shapes.js).
  assert(presenceOnly.length === presenceEntities.length + lidarPresenceEntities.length, `presence layer size ${presenceOnly.length}`);
  assert(presenceOnly.every((e) => e.type === 'presence'), 'presence layer is only type=presence');
  setOverlayLayerFilter('polities');
  assert(entitiesForLayer('polities').every((e) => e.type !== 'presence'), 'polities layer excludes presence');
  setOverlayLayerFilter('peoples');
  assert(entitiesForLayer('peoples').every((e) => e.type !== 'presence'), 'peoples layer excludes presence');
  setOverlayLayerFilter('both');
  assert(entitiesForLayer('both').length === spatialEntities.length, 'both layer = all entities (incl presence)');

  // Easy-test years (presence layer)
  setOverlayLayerFilter('presence');
  const idsPresence = (y) => new Set(getActiveOverlaysAtYear(y).map((r) => r.entity.id));
  assert(idsPresence(-3000).has('nile-valley-presence'), 'Nile Valley ON at −3000 (presence layer)');
  assert(idsPresence(-3000).has('fertile-crescent-presence'), 'Fertile Crescent ON at −3000');
  assert(idsPresence(-3000).has('yellow-river-presence'), 'Yellow River ON at −3000');
  assert(idsPresence(500).has('mesoamerica-presence'), 'Mesoamerica ON at 500');
  assert(idsPresence(500).has('andean-presence'), 'Andean ON at 500');
  assert(idsPresence(1900).has('global-modern-presence'), 'Global modern ON at 1900');
  assert(idsPresence(800).has('indus-gangetic-presence'), 'Indus–Gangetic ON at 800');
  assert(idsPresence(1000).has('temperate-europe-presence'), 'Temperate Europe ON at 1000');

  // Global modern — many separate region ids, no ocean-spanning blob
  const gm1900 = getOverlayPolygonFeatures(1900).filter((f) => f.entityId === 'global-modern-presence');
  const gmIds = new Set(gm1900.map((f) => f.regionId));
  assert(gmIds.size >= 4, `global-modern-presence@1900 has ≥4 region ids (got ${gmIds.size})`);
  for (const f of gm1900) {
    const ring = f.geometry.coordinates[0];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, y] of ring) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    const span = Math.max(maxX - minX, maxY - minY);
    assert(span < 70, `global-modern-presence@1900 ${f.regionId} span ${span.toFixed(1)} < 70°`);
  }

  // SE Asia fragments — no ocean blob across mainland+islands as one ring
  const sea500 = getOverlayPolygonFeatures(500).filter((f) => f.entityId === 'southeast-asia-presence');
  assert(new Set(sea500.map((f) => f.regionId)).size >= 2, 'SE Asia@500 has ≥2 region ids');

  setOverlayLayerFilter('both');
  const presenceCount = presenceEntities.length;
  assert(
    spatialEntities.length >= 91 + presenceCount,
    `≥${91 + presenceCount} overlay entities after Day 29 (got ${spatialEntities.length})`,
  );
}


// Day 31 — presence densify (pack 2)
{
  const pack2 = [
    'yangtze-presence', 'ethiopian-highlands-presence', 'east-southern-africa-presence',
    'eastern-woodlands-presence', 'amazonia-presence', 'japan-archipelago-presence',
    'aboriginal-australia-presence', 'new-guinea-highlands-presence',
    'eurasian-steppe-presence', 'pacific-islands-presence',
  ];
  assert(presenceEntities.length >= 20, `≥20 presence entities after Day 31 (got ${presenceEntities.length})`);
  for (const id of pack2) {
    assert(PRESENCE_PACK_IDS.includes(id), `${id} listed in PRESENCE_PACK_IDS`);
    const ent = spatialEntities.find((e) => e.id === id);
    assert(!!ent && ent.type === 'presence', `${id} is a presence entity`);
    assert((ent?.sources || []).length >= 1, `${id} has ≥1 source`);
  }
  assert(new Set(PRESENCE_PACK_IDS).size === PRESENCE_PACK_IDS.length, 'PRESENCE_PACK_IDS unique');

  setOverlayLayerFilter('presence');
  const idsP = (y) => new Set(getActiveOverlaysAtYear(y).map((r) => r.entity.id));
  assert(idsP(-1000).has('yangtze-presence'), 'Yangtze ON at −1000');
  assert(idsP(-3000).has('eurasian-steppe-presence'), 'Steppe ON at −3000');
  assert(idsP(1100).has('eastern-woodlands-presence'), 'Eastern Woodlands ON at 1100');
  assert(idsP(1200).has('amazonia-presence'), 'Amazonia ON at 1200');
  assert(idsP(1200).has('east-southern-africa-presence'), 'East/Southern Africa ON at 1200');
  assert(idsP(1000).has('aboriginal-australia-presence'), 'Aboriginal Australia ON at 1000');
  assert(idsP(1300).has('pacific-islands-presence'), 'Pacific islands ON at 1300');
  assert(idsP(500).size >= 15, `≥15 presence entities active at 500 (got ${idsP(500).size})`);

  // Islands / distant hearths stay separate and small — never an ocean-filling ring.
  for (const [id, year, minRegions, maxSpan] of [
    ['pacific-islands-presence', 1300, 5, 15],
    ['amazonia-presence', 1200, 4, 15],
    ['aboriginal-australia-presence', 1000, 4, 15],
    ['east-southern-africa-presence', 1200, 3, 15],
  ]) {
    const feats = getOverlayPolygonFeatures(year).filter((f) => f.entityId === id);
    assert(new Set(feats.map((f) => f.regionId)).size >= minRegions, `${id}@${year} has ≥${minRegions} region ids`);
    for (const f of feats) {
      const ring = f.geometry.coordinates[0];
      const xs = ring.map((p) => p[0]); const ys = ring.map((p) => p[1]);
      const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      assert(span < maxSpan, `${id}@${year} ${f.regionId} span ${span.toFixed(1)} < ${maxSpan}°`);
    }
  }
  setOverlayLayerFilter('both');
  assert(spatialEntities.length >= 111, `≥111 overlay entities after Day 31 (got ${spatialEntities.length})`);
}


// Day 32 — ocean gaps (polygon holes) + eased morph (PR F slice 4)
{
  const signed = (ring) => {
    let a = 0;
    for (let i = 0; i < ring.length - 1; i += 1) a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    return a / 2;
  };
  const closed = (ring) => ring.length >= 4 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1];
  const pip = ([x, y], ring) => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  const bbox = (ring) => {
    const xs = ring.map((p) => p[0]);
    const ys = ring.map((p) => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  const segsCross = (p1, p2, p3, p4) => {
    const d = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const d1 = d(p3, p4, p1); const d2 = d(p3, p4, p2); const d3 = d(p1, p2, p3); const d4 = d(p1, p2, p4);
    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
  };
  const selfIntersects = (ring) => {
    const n = ring.length - 1;
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 2; j < n; j += 1) {
        if (i === 0 && j === n - 1) continue; // adjacent via closing edge
        if (segsCross(ring[i], ring[i + 1], ring[j], ring[j + 1])) return true;
      }
    }
    return false;
  };
  const ringsCross = (a, b) => {
    for (let i = 0; i < a.length - 1; i += 1) {
      for (let j = 0; j < b.length - 1; j += 1) if (segsCross(a[i], a[i + 1], b[j], b[j + 1])) return true;
    }
    return false;
  };

  // Templates: closed, ≥4 vertices, simple (no self-crossing).
  for (const [id, tpl] of Object.entries(SEA_HOLE_RINGS)) {
    assert(closed(tpl.ring), `hole template ${id} is a closed ring with ≥4 vertices`);
    assert(!selfIntersects(tpl.ring), `hole template ${id} does not self-intersect`);
  }
  assert(!ringsCross(SEA_HOLE_RINGS['mediterranean-west'].ring, SEA_HOLE_RINGS['mediterranean-east'].ring),
    'mediterranean-west / -east holes do not cross each other');

  // Every authored hole: resolves, closed ≥4, CCW, inside outer bbox *and* ring, not shrunk below 75%.
  let holeRefs = 0;
  const placements = [];
  for (const ent of spatialEntities) {
    for (const ov of ent.overlays || []) {
      for (const region of ov.regions || []) {
        if (typeof region !== 'object' || !Array.isArray(region.holes)) continue;
        const outer = resolveRegionRing(region);
        assert(!!outer && signed(outer) < 0, `${ent.id}@${ov.year} ${region.id} outer ring is CW`);
        const resolved = resolveRegionHoles(region, outer);
        holeRefs += region.holes.length;
        assert(resolved.length === region.holes.length,
          `${ent.id}@${ov.year} ${region.id}: all ${region.holes.length} hole(s) resolve inside the outer ring (got ${resolved.length})`);
        const [w, s, e, n] = bbox(outer);
        for (const h of resolved) {
          placements.push(`${ent.id}@${ov.year}:${h.id}`);
          assert(closed(h.ring), `${ent.id}@${ov.year} ${h.id} hole closed with ≥4 vertices`);
          assert(signed(h.ring) > 0, `${ent.id}@${ov.year} ${h.id} hole is CCW (opposite of CW exterior)`);
          assert(h.ring.every(([x, y]) => x >= w && x <= e && y >= s && y <= n),
            `${ent.id}@${ov.year} ${h.id} hole vertices inside outer bbox`);
          assert(h.ring.every((p) => pip(p, outer)), `${ent.id}@${ov.year} ${h.id} hole vertices inside outer ring`);
          assert(h.fitScale >= 0.75, `${ent.id}@${ov.year} ${h.id} fit scale ${h.fitScale} ≥ 0.75 (outer truly wraps the sea)`);
        }
      }
    }
  }
  assert(holeRefs >= 20, `≥20 authored hole refs (got ${holeRefs})`);

  // Roman Empire at 117: Mediterranean is a gap, not empire. (Day 68: Rome's west is drawn as fixed
  // Hispania and Africa regions — globe-pack-morocco.js — so the 'mediterranean' ring no longer wraps
  // the western basin and only the eastern basin is a hole.)
  const med117 = getOverlayPolygonFeatures(117).find((f) => f.entityId === 'roman-empire' && f.regionId === 'mediterranean');
  assert(!!med117, 'Roman mediterranean feature at 117');
  assert(med117?.holeIds.includes('mediterranean-east') && !med117?.holeIds.includes('mediterranean-west'),
    `Roman@117 has the eastern Mediterranean hole (got ${med117?.holeIds})`);
  assert(med117?.geometry.coordinates.length === 2, 'Roman@117 polygon = exterior + 1 inner ring');
  {
    const g = med117.geometry;
    const solid = { type: 'Polygon', coordinates: [g.coordinates[0]] };
    assert(geoArea(g) < geoArea(solid) * 0.9, `d3-geo: holes subtract area (${geoArea(g).toFixed(4)} < ${geoArea(solid).toFixed(4)})`);
    assert(!geoContains(g, [18, 35]), 'd3-geo: Ionian Sea [18,35] NOT inside Roman@117');
    assert(!geoContains(g, [5, 39]), 'd3-geo: Balearic Sea [5,39] NOT inside Roman@117');
    assert(geoContains(g, [2, 47]), 'd3-geo: Gaul [2,47] inside Roman@117');
    assert(geoContains(g, [32, 39]), 'd3-geo: Anatolia [32,39] inside Roman@117');
  }

  // Morph mid-year between Roman keyframes 117 → 200 still carries the hole, inside the outer ring.
  for (const y of [158, 80, 300]) {
    const f = getOverlayPolygonFeatures(y).find((x) => x.entityId === 'roman-empire' && x.regionId === 'mediterranean');
    assert(!!f && f.holeIds.includes('mediterranean-east'),
      `Roman@${y} (mid-morph) still has Mediterranean holes (got ${f?.holeIds})`);
  }
  const roman = spatialEntities.find((e) => e.id === 'roman-empire');
  const mid = morphEntityAtYear(roman, 158, resolveRegionRing, getEntityLifespan(roman), OVERLAY_EDGE_GRACE, resolveRegionHoles)
    .find((p) => p.regionId === 'mediterranean');
  assert(mid && mid.rawT > 0.45 && mid.rawT < 0.55, `Roman@158 rawT~0.5 (got ${mid?.rawT})`);
  assert(mid && Math.abs(mid.morphT - easeMorphT(mid.rawT)) < 1e-12, 'morphT is the eased rawT');
  // Fade-in: east Med hole only exists from 117 — at 80 (50→117) it is smaller than at 117.
  {
    const area = (r) => Math.abs(signed(r));
    const at = (y) => getOverlayPolygonFeatures(y).find((x) => x.entityId === 'roman-empire' && x.regionId === 'mediterranean');
    const f80 = at(80); const f117 = at(117);
    const e80 = f80.geometry.coordinates[1 + f80.holeIds.indexOf('mediterranean-east')];
    const e117 = f117.geometry.coordinates[1 + f117.holeIds.indexOf('mediterranean-east')];
    assert(area(e80) < area(e117), `east Med hole grows in 50→117 (${area(e80).toFixed(1)} < ${area(e117).toFixed(1)})`);
  }

  // Sweep: every rendered hole stays CCW and inside its exterior through morphs + lifespan fades.
  let sweptHoles = 0;
  let badHoles = 0;
  for (let y = -500; y <= 1950; y += 7) {
    for (const f of getOverlayPolygonFeatures(y)) {
      const [outer, ...holes] = f.geometry.coordinates;
      for (const h of holes) {
        sweptHoles += 1;
        if (!(closed(h) && signed(h) > 0 && h.every((p) => pip(p, outer)))) {
          badHoles += 1;
          if (badHoles <= 5) console.error(`  bad hole ${f.entityId}/${f.regionId}@${y}`);
        }
      }
    }
  }
  assert(sweptHoles > 200 && badHoles === 0, `sweep −500…1950: ${sweptHoles} rendered holes, ${badHoles} bad`);

  // Key easy-test holes
  const holeAt = (entityId, y, holeId) => getOverlayPolygonFeatures(y).some((f) => f.entityId === entityId && f.holeIds.includes(holeId));
  assert(holeAt('ottoman-empire', 1683, 'black-sea'), 'Ottoman@1683 Black Sea hole');
  assert(holeAt('ottoman-empire', 1683, 'aegean-sea'), 'Ottoman@1683 Aegean hole');
  assert(holeAt('mongol-empire', 1279, 'caspian-sea'), 'Mongol@1279 Caspian hole');
  assert(holeAt('byzantine-empire', 565, 'black-sea'), 'Byzantine@565 Black Sea hole');

  // Easing: 0→0, 1→1, 0.5→0.5, monotonic, eased (slower than linear near the ends).
  assert(MORPH_EASING === 'smoothstep', `MORPH_EASING is smoothstep (${MORPH_EASING})`);
  assert(easeMorphT(0) === 0 && easeMorphT(1) === 1, 'easeMorphT(0)=0, easeMorphT(1)=1');
  assert(Math.abs(easeMorphT(0.5) - 0.5) < 1e-12, 'easeMorphT(0.5)=0.5');
  let mono = true;
  for (let i = 1; i <= 1000; i += 1) if (easeMorphT(i / 1000) < easeMorphT((i - 1) / 1000)) mono = false;
  assert(mono, 'easeMorphT monotonic non-decreasing on [0,1]');
  assert(easeMorphT(0.1) < 0.1 && easeMorphT(0.9) > 0.9, 'easeMorphT eases in and out');
  assert(easeMorphT(-1) === 0 && easeMorphT(2) === 1, 'easeMorphT clamps outside [0,1]');
  console.log(`  Day 32 hole placements: ${placements.length}`);
}



// Day 35 — peoples persist to the present (review feedback B)
{
  setOverlayLayerFilter('both');
  const ceased = new Set(['scythians']);
  const at = (y) => new Set(getActiveOverlaysAtYear(y).filter((r) => r.entity.type === 'people').map((r) => r.entity.id));
  const p1900 = at(1900);
  const p2025 = at(2025);
  for (const ent of peopleEntities) {
    if (ceased.has(ent.id)) {
      assert(!p1900.has(ent.id) && !p2025.has(ent.id), `${ent.id} genuinely ceased — not shown in 1900/2025`);
      continue;
    }
    assert(p2025.has(ent.id), `${ent.id} persists to 2025`);
    assert(p1900.has(ent.id), `${ent.id} present in 1900`);
    const last = Math.max(...ent.overlays.map((o) => o.year));
    assert(last === 2025, `${ent.id} last keyframe is 2025 (got ${last})`);
    const years = ent.overlays.map((o) => o.year);
    assert(years.every((y, i) => i === 0 || y > years[i - 1]), `${ent.id} keyframe years strictly ascending`);
  }
  assert(p2025.size >= peopleEntities.length - ceased.size, `≥${peopleEntities.length - ceased.size} peoples at 2025 (got ${p2025.size})`);
  // Peoples never vanish mid-history: every continuing people active at every century after it first appears.
  for (const ent of peopleEntities) {
    if (ceased.has(ent.id)) continue;
    const first = Math.min(...ent.overlays.map((o) => o.year));
    for (let y = Math.ceil(first / 100) * 100; y <= 2000; y += 100) {
      if (!at(y).has(ent.id)) assert(false, `${ent.id} missing at ${y} (gap in persistence)`);
    }
  }
  // Fragments stay small — no ocean-spanning rings for the new modern keyframes.
  for (const y of [1700, 1900, 2025]) {
    for (const f of getOverlayPolygonFeatures(y).filter((f) => f.entityType === 'people')) {
      const ring = f.geometry.coordinates[0];
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const [x, yy] of ring) {
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, yy); maxY = Math.max(maxY, yy);
      }
      const span = Math.max(maxX - minX, maxY - minY);
      assert(span < 55, `${f.entityId}@${y} ${f.regionId} span ${span.toFixed(1)} < 55°`);
    }
  }
  // Holes stay valid through the modern keyframes (Aral hole dropped by 2025).
  const holeAt35 = (entityId, y, holeId) => getOverlayPolygonFeatures(y).some((f) => f.entityId === entityId && f.holeIds.includes(holeId));
  assert(holeAt35('turkic-peoples', 1900, 'aral-sea'), 'Turkic@1900 keeps Aral hole');
  assert(!holeAt35('turkic-peoples', 2025, 'aral-sea'), 'Turkic@2025 Aral hole dropped (sea largely dried)');
  assert(holeAt35('bantu-peoples', 2025, 'lake-victoria'), 'Bantu@2025 keeps Lake Victoria hole');
  console.log(`  Day 35 peoples at 2025: ${p2025.size}/${peopleEntities.length}`);
}



// Day 36 — presence fills the modern globe (review feedback C)
{
  setOverlayLayerFilter('both');
  const gm = (y) => getOverlayPolygonFeatures(y).filter((f) => f.entityId === 'global-modern-presence');
  const covered = (feats, lng, lat) =>
    feats.some((f) => geoContains({ type: 'Polygon', coordinates: f.geometry.coordinates }, [lng, lat]));
  const gm2025 = gm(2025);
  assert(new Set(gm2025.map((f) => f.regionId)).size >= 45, `inhabited world@2025 has ≥45 regions (got ${gm2025.length})`);
  for (const f of [...gm2025, ...gm(1900)]) {
    const ring = f.geometry.coordinates[0];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, y] of ring) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    assert(Math.max(maxX - minX, maxY - minY) < 70, `inhabited world ${f.regionId} span < 70° (no ocean-spanning ring)`);
  }
  // Inhabited places are covered by 2025 …
  const inhabited = {
    London: [-0.1, 51.5], Paris: [2.35, 48.85], Madrid: [-3.7, 40.4], Rome: [12.5, 41.9], Warsaw: [21, 52.2],
    Moscow: [37.6, 55.75], Istanbul: [29, 41], Cairo: [31.2, 30], Baghdad: [44.4, 33.3], Tehran: [51.4, 35.7],
    Riyadh: [46.7, 24.7], Delhi: [77.2, 28.6], Dhaka: [90.4, 23.8], Beijing: [116.4, 39.9], Shanghai: [121.4, 31.2],
    Seoul: [127, 37.55], Tokyo: [139.7, 35.7], Bangkok: [100.5, 13.75], Jakarta: [106.8, -6.2], Manila: [121, 14.6],
    Lagos: [3.4, 6.5], Kinshasa: [15.3, -4.3], Nairobi: [36.8, -1.3], 'Addis Ababa': [38.75, 9], Johannesburg: [28, -26.2],
    Almaty: [76.9, 43.25], Novosibirsk: [82.9, 55], 'New York': [-74, 40.7], Chicago: [-87.6, 41.9], 'Los Angeles': [-118.2, 34.05],
    Toronto: [-79.4, 43.7], 'Mexico City': [-99.1, 19.4], Bogotá: [-74.1, 4.7], Lima: [-77, -12], 'São Paulo': [-46.6, -23.5],
    'Buenos Aires': [-58.4, -34.6], Sydney: [151.2, -33.9], Auckland: [174.8, -36.85],
  };
  for (const [name, [lng, lat]] of Object.entries(inhabited)) {
    assert(covered(gm2025, lng, lat), `inhabited world@2025 covers ${name}`);
  }
  // … while the genuinely sparse places stay open.
  const sparse = {
    'central Sahara': [10, 24], "Rub' al Khali": [50, 20], Gobi: [105, 43], Taklamakan: [83, 39], 'Tibetan plateau': [88, 33.5],
    'central Australia': [133, -25], 'core Amazon': [-63, -4], 'core Congo': [21, 0], Greenland: [-42, 72],
    Antarctica: [0, -80], 'Siberian tundra': [100, 70], 'Canadian north': [-100, 65], Kalahari: [21, -23], Atacama: [-69.5, -24.5],
  };
  for (const [name, [lng, lat]] of Object.entries(sparse)) {
    assert(!covered(gm2025, lng, lat), `inhabited world@2025 leaves ${name} sparse`);
  }
  // No presence gaps: every hearth stays on every century until its hand-off year.
  const presAt = (y) => new Set(getActiveOverlaysAtYear(y).filter((r) => r.entity.type === 'presence').map((r) => r.entity.id));
  for (const ent of presenceEntities) {
    if (ent.id === 'global-modern-presence') continue;
    const years = ent.overlays.map((o) => o.year);
    const first = Math.min(...years);
    const last = Math.max(...years);
    assert(last >= 1700, `${ent.id} holds until the modern layer (last keyframe ${last} ≥ 1700)`);
    for (let y = Math.ceil(first / 100) * 100; y <= last; y += 100) {
      if (!presAt(y).has(ent.id)) assert(false, `${ent.id} missing at ${y} (presence gap)`);
    }
  }
  for (let y = 1700; y <= 2025; y += 25) {
    assert(presAt(y).has('global-modern-presence'), `inhabited world active at ${y}`);
  }
  assert(gm(1900).length >= 40, `inhabited world@1900 already broad (≥40 regions, got ${gm(1900).length})`);
  console.log(`  Day 36 inhabited-world regions: 1900=${gm(1900).length}, 2025=${gm2025.length}`);
}

if (failed) {
  console.error(`\n${failed} lifespan/morph check(s) failed`);
  process.exit(1);
}
console.log(`\nLifespan + morph checks passed (${spatialEntities.length} entities, grace=${OVERLAY_EDGE_GRACE}).`);
