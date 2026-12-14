// Dawncatch Lake — every tuning table in one place: the three fishing spots,
// the five times of day, the six species, and the rods and baits the shop sells.
// Spots and times genuinely change which fish bite, and gear changes how far
// a cast can reach and which species favour the bait.

export const VIEW = { width: 1280, height: 720 };
export const SURFACE_Y = 262;          // the waterline across the whole lake
export const DOCK_X = 150;             // the angler stands on the dock here
export const ROD_TIP = { x: 336, y: 168 };
export const DAY_SECONDS = 210;        // one full fishing day, dawn to night

export const SPOTS = [
  { id: 'reeds', name: 'Reed Bed', short: 'REED BED', x: 440, depth: 120, note: 'small fish, quick bites' },
  { id: 'deep', name: 'Deep Pool', short: 'DEEP POOL', x: 660, depth: 300, note: 'big fish live deep' },
  { id: 'bridge', name: 'Bridge Shadow', short: 'BRIDGE', x: 888, depth: 200, note: 'rare fish hide here' },
];

export const TIMES = [
  { id: 'dawn', name: 'Dawn', sky: ['#ffd9a0', '#ffb37c'], sun: 0.12, water: '#3f8ea6' },
  { id: 'morning', name: 'Morning', sky: ['#bfe7ff', '#8fd0f2'], sun: 0.38, water: '#2f7f9e' },
  { id: 'noon', name: 'Noon', sky: ['#aee3ff', '#7cc7ee'], sun: 0.62, water: '#2b7a99' },
  { id: 'dusk', name: 'Dusk', sky: ['#ff9e7a', '#c96f9e'], sun: 0.85, water: '#35617f' },
  { id: 'night', name: 'Night', sky: ['#1d2b52', '#31497e'], sun: 1.0, water: '#1f3a55' },
];

export const SPECIES = [
  { id: 'dace', name: 'Silver Dace', color: '#cfd8dc', belly: '#f4f7f8', fin: '#90a4ae', len: 46, tall: 15, pattern: 'plain', minKg: 0.2, maxKg: 0.6, pricePerKg: 8, fight: 0.5, spots: ['reeds', 'deep'], times: ['morning', 'noon'], bait: 'worm' },
  { id: 'perch', name: 'Sunperch', color: '#ff9f2e', belly: '#ffd54f', fin: '#e65100', len: 58, tall: 26, pattern: 'stripes', minKg: 0.4, maxKg: 1.1, pricePerKg: 14, fight: 0.8, spots: ['reeds'], times: ['dawn', 'morning', 'noon'], bait: 'worm' },
  { id: 'pike', name: 'Reed Pike', color: '#5d8a4a', belly: '#c5d6a4', fin: '#33512a', len: 110, tall: 20, pattern: 'spots', minKg: 1.2, maxKg: 3.4, pricePerKg: 18, fight: 1.5, spots: ['reeds', 'bridge'], times: ['dawn', 'dusk'], bait: 'lure' },
  { id: 'carp', name: 'Mirror Carp', color: '#d9a441', belly: '#f2d38a', fin: '#8d6e2f', len: 92, tall: 38, pattern: 'scales', minKg: 1.8, maxKg: 5.2, pricePerKg: 16, fight: 1.3, spots: ['deep'], times: ['noon', 'dusk'], bait: 'corn' },
  { id: 'catfish', name: 'Dusk Catfish', color: '#4a4a68', belly: '#8a8aa8', fin: '#2c2c40', len: 104, tall: 30, pattern: 'whiskers', minKg: 2.2, maxKg: 6.8, pricePerKg: 20, fight: 1.8, spots: ['deep', 'bridge'], times: ['dusk', 'night'], bait: 'corn' },
  { id: 'koi', name: 'Golden Koi', color: '#ffb300', belly: '#fff3c4', fin: '#ff7043', len: 84, tall: 34, pattern: 'patches', minKg: 1.5, maxKg: 4.0, pricePerKg: 45, fight: 1.6, spots: ['bridge'], times: ['dawn'], bait: 'corn' },
];

export const RODS = [
  { id: 'bamboo', name: 'Bamboo Rod', reach: 0.78, control: 0.8, price: 0 },
  { id: 'carbon', name: 'Carbon Rod', reach: 0.95, control: 1.0, price: 40 },
  { id: 'pro', name: 'Pro Long Rod', reach: 1.12, control: 1.25, price: 110 },
];

export const BAITS = [
  { id: 'worm', name: 'Worms', price: 0 },
  { id: 'corn', name: 'Sweet Corn', price: 15 },
  { id: 'lure', name: 'Shiny Lure', price: 35 },
];

export const COLORS = {
  ink: '#0d2233',
  panel: 'rgba(8, 28, 44, 0.82)',
  panelEdge: 'rgba(160, 220, 245, 0.55)',
  text: '#eaf7ff',
  dim: '#a8c8d8',
  gold: '#ffd54f',
  good: '#69e58a',
  warn: '#ffb74d',
  bad: '#ff6b5e',
};
