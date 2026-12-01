// Sunpetal Acres — game state: the garden, the seasons, the day cycle.
// Pure state and rules; rendering lives in render.js, the HUD in ui.js.
import { CROPS, CROP_ORDER, salePriceOf } from './crops.js';

export const SEASON_LENGTH = 30;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const WEATHERS = ['sunny', 'cloudy', 'rain'];
export const WEATHER_LABEL = { sunny: '☀ Sunny', cloudy: '⛅ Cloudy', rain: '🌧 Rain' };
export const COLS = 4;
export const ROWS = 3;

export const OBJECTIVES = [
  { id: 'first-harvest', text: 'Harvest your first crop', reward: 10, test: (s) => s.stats.harvested >= 1 },
  { id: 'three-sunpetals', text: 'Harvest 3 Sunpetals', reward: 25, test: (s) => (s.stats.harvestByCrop.sunpetal ?? 0) >= 3 },
  { id: 'earn-150', text: 'Earn 150 coins from sales', reward: 30, test: (s) => s.stats.earned >= 150 },
  { id: 'pumpkin', text: 'Grow a Moon Pumpkin', reward: 40, test: (s) => (s.stats.harvestByCrop.pumpkin ?? 0) >= 1 },
  { id: 'full-garden', text: 'Fill all 12 beds at once', reward: 35, test: (s) => s.beds.every((b) => b.crop) },
];

/** A small deterministic RNG (mulberry32) so each day's weather is stable. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Weather for a given day of the season: rain roughly 1 day in 4. */
export function weatherForDay(seasonIndex, day) {
  const rng = makeRng(seasonIndex * 1000 + day * 37 + 11);
  const roll = rng();
  if (roll < 0.24) return 'rain';
  if (roll < 0.52) return 'cloudy';
  return 'sunny';
}

/** One garden bed: soil state plus the crop growing in it, if any. */
export function emptyBed() {
  return {
    tilled: false,
    watered: false,
    dryDays: 0,
    wilted: false,
    crop: null, // crop id
    wateredDays: 0,
    plantedDay: 0,
  };
}

/** A fresh game: a few tilled beds, starter seeds and coins. */
export function newGame() {
  const beds = [];
  for (let i = 0; i < COLS * ROWS; i++) beds.push(emptyBed());
  // The gardener has already tilled the front row before the game opens.
  beds[8].tilled = true;
  beds[9].tilled = true;
  beds[10].tilled = true;
  beds[11].tilled = true;
  const state = {
    day: 1,
    seasonIndex: 0,
    coins: 40,
    score: 0,
    seeds: { lettuce: 3, sunpetal: 2, carrot: 1, moonberry: 0, pumpkin: 0 },
    harvest: {},
    beds,
    selectedTool: 'can',
    selectedSeed: null,
    soundOn: true,
    objectivesDone: {},
    stats: { harvested: 0, earned: 0, planted: 0, watered: 0, harvestByCrop: {} },
    diary: ['Welcome to Sunpetal Acres! The front row is tilled and ready.'],
    weather: weatherForDay(0, 1),
    gameOver: false,
    events: [], // transient canvas effects: {kind, bed, until}
  };
  return state;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

/** Coins a harvest of `cropId` is worth right now. */
export function harvestValue(state, cropId) {
  return salePriceOf(cropId, seasonOf(state));
}

/** Total coins the whole harvest basket would sell for. */
export function basketValue(state) {
  return Object.entries(state.harvest).reduce(
    (sum, [cropId, count]) => sum + harvestValue(state, cropId) * count,
    0,
  );
}

/** Till a grass patch. Returns a message for the diary, or null when refused. */
export function tillBed(state, index) {
  const bed = state.beds[index];
  if (!bed) return null;
  if (bed.tilled) return 'That bed is already tilled.';
  if (bed.crop) return null;
  bed.tilled = true;
  bed.watered = false;
  return 'Tilled a fresh bed.';
}

/** Plant the selected seed in a tilled, empty bed. */
export function plantSeed(state, index) {
  const bed = state.beds[index];
  const cropId = state.selectedSeed;
  if (!bed || !cropId) return null;
  if (!bed.tilled) return 'Till the grass first with the Trowel.';
  if (bed.crop) return 'Something already grows here.';
  if ((state.seeds[cropId] ?? 0) <= 0) return `No ${CROPS[cropId].name} seeds left — buy more at the shop.`;
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.wateredDays = 0;
  bed.plantedDay = state.day;
  bed.wilted = false;
  bed.dryDays = 0;
  state.stats.planted += 1;
  return `Planted ${CROPS[cropId].name}. Water it every day!`;
}

/** Water a tilled bed. */
export function waterBed(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.tilled) return 'Water only works on a tilled bed.';
  if (bed.watered) return 'This bed is already wet today.';
  bed.watered = true;
  state.stats.watered += 1;
  if (bed.wilted) {
    bed.wilted = false;
    bed.dryDays = 0;
    return 'The wilted plant perks up after a good drink!';
  }
  return null;
}

/** Harvest a ripe crop into the basket. */
export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.crop) return 'Nothing grows here to pick.';
  const crop = CROPS[bed.crop];
  if (bed.wateredDays < crop.daysToRipe) return `${crop.name} is not ripe yet — ${crop.daysToRipe - bed.wateredDays} watered day(s) to go.`;
  state.harvest[bed.crop] = (state.harvest[bed.crop] ?? 0) + 1;
  state.stats.harvested += 1;
  state.stats.harvestByCrop[bed.crop] = (state.stats.harvestByCrop[bed.crop] ?? 0) + 1;
  state.score += 10;
  const name = crop.name;
  bed.crop = null;
  bed.wateredDays = 0;
  bed.wilted = false;
  bed.dryDays = 0;
  bed.watered = false;
  return `Harvested a ripe ${name} into the basket!`;
}

/** Buy one seed of a crop. */
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (!crop) return null;
  if (state.coins < crop.seedPrice) return `Not enough coins for ${crop.name} seeds (${crop.seedPrice} each).`;
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  return `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
}

/** Sell the whole harvest basket. */
export function sellHarvest(state) {
  const value = basketValue(state);
  if (value <= 0) return 'The basket is empty — harvest something first.';
  const count = Object.values(state.harvest).reduce((a, b) => a + b, 0);
  state.coins += value;
  state.stats.earned += value;
  state.score += Math.floor(value / 2);
  state.harvest = {};
  return `Sold ${count} harvest${count > 1 ? 's' : ''} for ${value} coins!`;
}

/** Advance one day: crops grow on watered beds, rain waters, seasons turn. */
export function endDay(state) {
  const weather = state.weather;
  const rained = weather === 'rain';
  const notes = [];
  for (const bed of state.beds) {
    if (!bed.crop) {
      bed.watered = false;
      continue;
    }
    const crop = CROPS[bed.crop];
    const gotWater = bed.watered || rained;
    if (gotWater) {
      bed.wateredDays += 1;
      bed.dryDays = 0;
      if (bed.wateredDays === crop.daysToRipe) notes.push(`${crop.name} is ripe!`);
    } else {
      bed.dryDays += 1;
      if (bed.dryDays >= 2) bed.wilted = true;
    }
    bed.watered = rained;
  }
  if (rained) notes.push('Rain watered every bed overnight.');
  state.day += 1;
  if (state.day > SEASON_LENGTH) {
    state.day = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    notes.push(`A new season begins: ${seasonOf(state)}!`);
    if (state.seasonIndex === 0) {
      state.gameOver = true;
      notes.push('A full year has passed. Your garden year is complete!');
    }
  }
  state.weather = weatherForDay(state.seasonIndex, state.day);
  // Objectives: pay out once each.
  for (const objective of OBJECTIVES) {
    if (!state.objectivesDone[objective.id] && objective.test(state)) {
      state.objectivesDone[objective.id] = true;
      state.coins += objective.reward;
      state.score += objective.reward;
      notes.push(`Season Goal done: ${objective.text} (+${objective.reward} coins)`);
    }
  }
  return notes;
}

/** All crops in seed-pouch order with their counts, for the shop UI. */
export function seedRows(state) {
  return CROP_ORDER.map((id) => ({
    ...CROPS[id],
    count: state.seeds[id] ?? 0,
    value: harvestValue(state, id),
  }));
}
