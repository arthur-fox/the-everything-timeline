/**
 * Curated "Play through history" tour stops for Globe mode.
 * Each stop references an existing entry in src/globe-event-pins.js (reusing coordinates
 * and place names so there is no duplicated location data) with a concise 1-line note
 * and an ideal camera altitude for viewing that moment on the 3D globe.
 */

/**
 * [ref, title, note, alt, yearOverride?]
 * Ordered chronologically from 3000 BCE (GLOBE_YEAR_MIN) to 2021 CE.
 */
const RAW_STOPS = [
  ['event:Writing Invented — Cuneiform', 'First writing in Sumer', 'Clay tablets at Uruk record the earliest cuneiform script.', 1.05, -3000],
  ['event:Great Pyramid of Giza Built', 'Great Pyramid of Giza', 'Old Kingdom Egypt raises Khufu’s pyramid on the Nile.', 0.95],
  ['event:Indus Valley Civilisation Flourishes', 'Indus Valley cities', 'Planned brick cities and trade thrive at Mohenjo-daro.', 1.15],
  ['event:Code of Hammurabi', 'Code of Hammurabi', 'Babylon inscribes one of history’s earliest written law codes.', 1.05],
  ['event:Birth of the Buddha', 'Birth of the Buddha', 'Siddhartha Gautama is born at Lumbini in the Himalayan foothills.', 1.15],
  ['event:Athenian Democracy Founded', 'Athenian democracy', 'Cleisthenes’ reforms establish citizen self-rule in Athens.', 0.95],
  ["event:Alexander the Great's Conquests", 'Alexander crosses to Asia', 'Macedonian armies sweep across Persia to the Indus.', 1.2],
  ['event:Ashoka Embraces Non-Violence', 'Ashoka’s edicts', 'After Kalinga, Mauryan India turns toward dharma and non-violence.', 1.2],
  ['event:Qin Unifies China', 'Qin unifies China', 'Qin Shi Huang standardises script, weights, and imperial rule.', 1.2],
  ['event:Roman Empire Begins', 'Augustus & the Roman Empire', 'Rome transitions from republic to Mediterranean-wide empire.', 1.1],
  ['event:Paper Invented in China', 'Papermaking in Han China', 'Cai Lun refines paper at Luoyang, transforming record-keeping.', 1.2],
  ['event:Constantinople Founded', 'Constantinople founded', 'Constantine dedicates a new imperial capital on the Bosporus.', 1.05],
  ['event:Fall of the Western Roman Empire', 'Fall of Western Rome', 'The last Western Roman emperor is deposed at Ravenna.', 1.1],
  ['event:Rise of Islam', 'The Hijra to Medina', 'Muhammad’s migration marks year one of the Islamic calendar.', 1.15],
  ['event:Islamic Golden Age Begins', 'Baghdad & the House of Wisdom', 'The Abbasid capital becomes a global centre of science and scholarship.', 1.15],
  ['event:Charlemagne Crowned Emperor', 'Charlemagne crowned', 'A Carolingian empire unites much of Western Europe.', 1.1],
  ['event:Norman Conquest of England', 'Battle of Hastings', 'William of Normandy reshapes England’s monarchy and language.', 0.95],
  ['event:Delhi Sultanate Founded', 'Delhi Sultanate founded', 'A new Indo-Islamic power anchors northern India from Delhi.', 1.2],
  ['event:Mongol Empire at Its Peak', 'Mongol Empire at Karakorum', 'The largest contiguous land empire links Eurasia along the Silk Road.', 1.45],
  ["event:Mansa Musa's Pilgrimage to Mecca", 'Mansa Musa’s pilgrimage', 'Mali’s golden caravan puts West Africa on world maps.', 1.25],
  ['event:The Black Death', 'The Black Death reaches Europe', 'Plague spreads from Caffa along trade routes, reshaping societies.', 1.2],
  ["event:Zheng He's Treasure Voyages", 'Zheng He’s treasure fleets', 'Ming China dispatches vast armadas across the Indian Ocean.', 1.3],
  ["event:Gutenberg's Printing Press", 'Gutenberg’s printing press', 'Movable type in Mainz sparks Europe’s information revolution.', 1.0],
  ['event:Fall of Constantinople — Ottoman Empire Rises', 'Fall of Constantinople', 'Ottoman cannons breach the walls, ending the Byzantine Empire.', 1.05],
  ['event:Columbus Reaches the Americas', 'Columbus reaches the Americas', 'Transatlantic voyages permanently connect the Old and New Worlds.', 1.4],
  ['event:Vasco da Gama Reaches India', 'Vasco da Gama at Calicut', 'A direct sea route links Europe around Africa to India.', 1.25],
  ['event:Protestant Reformation', 'The 95 Theses at Wittenberg', 'Martin Luther’s protest fractures Western Christendom.', 1.0],
  ['event:Peace of Westphalia', 'Peace of Westphalia', 'Treaties end the Thirty Years’ War and frame sovereign statehood.', 1.05],
  ["event:Newton's Principia Published", 'Newton’s Principia', 'Universal gravitation and laws of motion anchor modern physics.', 1.0],
  ['event:Industrial Revolution Begins', 'Industrial Revolution begins', 'Water-powered mills in Britain launch mechanised manufacturing.', 1.05],
  ['event:United States Declares Independence', 'US Declaration of Independence', 'Thirteen colonies proclaim a constitutional republic in Philadelphia.', 1.2],
  ['event:French Revolution', 'Storming of the Bastille', 'Revolution in Paris overturns absolute monarchy across Europe.', 1.0],
  ['event:Meiji Restoration in Japan', 'Meiji Restoration', 'Japan rapidly modernises from shogunate to industrial power.', 1.15],
  ['event:World War I Begins', 'Outbreak of World War I', 'Assassination in Sarajevo triggers a global industrial conflict.', 1.1],
  ['event:Atomic Bombs & End of WWII', 'End of World War II', 'The nuclear age opens and the post-war international order forms.', 1.25],
  ['event:Year of Africa — Decolonisation Wave', 'Year of Africa', 'Seventeen African nations gain independence in a single year.', 1.45],
  ['event:Moon Landing', 'Apollo 11 Moon landing', 'Humanity walks on another world from Cape Kennedy.', 1.3],
  ['event:Fall of the Berlin Wall', 'Fall of the Berlin Wall', 'The Cold War divide collapses across Europe.', 1.1],
  ['event:James Webb Space Telescope Launched', 'James Webb Space Telescope', 'Launched from Kourou to peer back toward the first galaxies.', 1.4],
];

let cachedStops = null;

export async function getTourStops() {
  if (cachedStops) return cachedStops;
  const { EVENT_PINS } = await import('./globe-event-pins.js');
  const pinByRef = new Map();
  for (const p of EVENT_PINS) {
    if (!pinByRef.has(p.ref)) pinByRef.set(p.ref, p);
  }
  cachedStops = RAW_STOPS.map(([ref, title, note, alt, yearOverride]) => {
    const pin = pinByRef.get(ref);
    if (!pin) throw new Error(`globe-tour: missing EVENT_PINS ref "${ref}"`);
    return {
      ref,
      title,
      note,
      year: yearOverride != null ? yearOverride : pin.year,
      lat: pin.lat,
      lng: pin.lng,
      place: pin.place,
      alt,
    };
  }).sort((a, b) => a.year - b.year);
  return cachedStops;
}
