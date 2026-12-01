// Sunpetal Acres — crop catalogue: every plant the garden can grow.
// Each crop has 5 visible stages (seed, sprout, growing, budding, mature),
// a number of watered days to ripen, a seed price, a sale price, and a
// favourite season that pays 50% more at the market stall.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Budding', 'Ripe'];

export const CROPS = {
  lettuce: {
    id: 'lettuce',
    name: 'Cloud Lettuce',
    emoji: '🥬',
    daysToRipe: 2,
    seedPrice: 3,
    sellPrice: 8,
    favouriteSeason: 'Spring',
    blurb: 'Quick and crunchy. Ripe in 2 watered days.',
    // Leaf colours per growth stage, then the head colour when ripe.
    stageColors: ['#7a5a34', '#8fd07a', '#5da84f', '#4d9440', '#b7e39a'],
    ripeColor: '#cdeea6',
  },
  sunpetal: {
    id: 'sunpetal',
    name: 'Sunpetal',
    emoji: '🌻',
    daysToRipe: 3,
    seedPrice: 6,
    sellPrice: 18,
    favouriteSeason: 'Spring',
    blurb: 'The vale’s golden flower. Ripe in 3 watered days.',
    stageColors: ['#7a5a34', '#8fd07a', '#5da84f', '#6fae4e', '#ffd94d'],
    ripeColor: '#ffb52e',
  },
  carrot: {
    id: 'carrot',
    name: 'Ember Carrot',
    emoji: '🥕',
    daysToRipe: 3,
    seedPrice: 8,
    sellPrice: 22,
    favouriteSeason: 'Summer',
    blurb: 'Sweet roots with a fiery top. Ripe in 3 watered days.',
    stageColors: ['#7a5a34', '#8fd07a', '#5da84f', '#3f8a3a', '#ff8c42'],
    ripeColor: '#ff7b24',
  },
  moonberry: {
    id: 'moonberry',
    name: 'Moonberry',
    emoji: '🫐',
    daysToRipe: 4,
    seedPrice: 12,
    sellPrice: 34,
    favouriteSeason: 'Autumn',
    blurb: 'Berries that glow at dusk. Ripe in 4 watered days.',
    stageColors: ['#7a5a34', '#8fd07a', '#5da84f', '#4d7ab8', '#7a5fd0'],
    ripeColor: '#9a7fe8',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Moon Pumpkin',
    emoji: '🎃',
    daysToRipe: 6,
    seedPrice: 20,
    sellPrice: 60,
    favouriteSeason: 'Autumn',
    blurb: 'Slow, heavy, worth the wait. Ripe in 6 watered days.',
    stageColors: ['#7a5a34', '#8fd07a', '#5da84f', '#4d9440', '#ff9e2e'],
    ripeColor: '#ff8c1a',
  },
};

export const CROP_ORDER = ['lettuce', 'sunpetal', 'carrot', 'moonberry', 'pumpkin'];

/** Sale price of one unit, with the favourite-season bonus applied. */
export function salePriceOf(cropId, season) {
  const crop = CROPS[cropId];
  if (!crop) return 0;
  return crop.favouriteSeason === season ? Math.round(crop.sellPrice * 1.5) : crop.sellPrice;
}

/** Growth stage (0..4) from watered days so far, given the crop's pace. */
export function stageFor(crop, wateredDays) {
  if (!crop) return 0;
  const ratio = wateredDays / crop.daysToRipe;
  if (ratio >= 1) return 4;
  if (ratio >= 0.75) return 3;
  if (ratio >= 0.45) return 2;
  if (ratio > 0) return 1;
  return 0;
}
