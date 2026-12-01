// Sunpetal Acres — screenshot scenes: deterministic garden states chosen
// with ?shot=start|sprouts|bloom|harvest, so the screenshots the maker takes
// show the same garden every time. A plain visit starts a fresh game.
import { newGame, weatherForDay } from './state.js';

/** Fill a bed directly (used only by the staged scenes). */
function setBed(state, index, patch) {
  Object.assign(state.beds[index], patch);
}

/** Day 1: a new gardener, front row tilled, first seeds in the soil. */
function sceneStart() {
  const state = newGame();
  state.selectedTool = 'can';
  setBed(state, 8, { crop: 'lettuce', wateredDays: 0, watered: true });
  setBed(state, 9, { crop: 'sunpetal', wateredDays: 0, watered: true });
  setBed(state, 10, { crop: 'carrot', wateredDays: 0 });
  state.seeds = { lettuce: 2, sunpetal: 1, carrot: 1, moonberry: 0, pumpkin: 0 };
  state.diary = ['Welcome to Sunpetal Acres! The front row is tilled and ready.', 'Planted Cloud Lettuce, a Sunpetal and an Ember Carrot.'];
  return state;
}

/** Day 4: crops at several stages — sprout, growing, budding, nearly ripe. */
function sceneSprouts() {
  const state = newGame();
  state.day = 4;
  state.coins = 63;
  state.score = 40;
  state.weather = weatherForDay(0, 4);
  setBed(state, 0, { tilled: true, crop: 'lettuce', wateredDays: 2, watered: true });
  setBed(state, 1, { tilled: true, crop: 'sunpetal', wateredDays: 2, watered: true });
  setBed(state, 2, { tilled: true, crop: 'carrot', wateredDays: 1, watered: true });
  setBed(state, 3, { tilled: true, crop: 'moonberry', wateredDays: 3, watered: true });
  setBed(state, 4, { tilled: true, crop: 'pumpkin', wateredDays: 2 });
  setBed(state, 5, { tilled: true, crop: 'sunpetal', wateredDays: 1, wilted: true, dryDays: 2 });
  setBed(state, 8, { crop: 'lettuce', wateredDays: 1, watered: true });
  setBed(state, 9, { crop: 'carrot', wateredDays: 2, watered: true });
  state.seeds = { lettuce: 4, sunpetal: 3, carrot: 2, moonberry: 1, pumpkin: 1 };
  state.harvest = { lettuce: 1 };
  state.stats = { harvested: 1, earned: 8, planted: 9, watered: 14, harvestByCrop: { lettuce: 1 } };
  state.diary = ['Day 4: the Moonberry is budding — one more watered day!', 'A Sunpetal wilted after two dry days. Water revives it.'];
  return state;
}

/** Day 8: ripe crops glow, the basket fills, the season is in full swing. */
function sceneBloom() {
  const state = newGame();
  state.day = 8;
  state.coins = 118;
  state.score = 130;
  state.weather = weatherForDay(0, 8);
  setBed(state, 0, { tilled: true, crop: 'lettuce', wateredDays: 2, watered: true });
  setBed(state, 1, { tilled: true, crop: 'sunpetal', wateredDays: 3, watered: true });
  setBed(state, 2, { tilled: true, crop: 'carrot', wateredDays: 3, watered: true });
  setBed(state, 3, { tilled: true, crop: 'moonberry', wateredDays: 4, watered: true });
  setBed(state, 4, { tilled: true, crop: 'pumpkin', wateredDays: 5, watered: true });
  setBed(state, 5, { tilled: true, crop: 'sunpetal', wateredDays: 2, watered: true });
  setBed(state, 6, { tilled: true, crop: 'carrot', wateredDays: 1 });
  setBed(state, 7, { tilled: true, crop: 'lettuce', wateredDays: 0 });
  setBed(state, 8, { crop: 'sunpetal', wateredDays: 3, watered: true });
  setBed(state, 9, { crop: 'moonberry', wateredDays: 2, watered: true });
  setBed(state, 10, { crop: 'pumpkin', wateredDays: 3 });
  state.seeds = { lettuce: 5, sunpetal: 4, carrot: 3, moonberry: 2, pumpkin: 1 };
  state.harvest = { lettuce: 2, sunpetal: 1, carrot: 1 };
  state.stats = { harvested: 4, earned: 56, planted: 14, watered: 30, harvestByCrop: { lettuce: 2, sunpetal: 1, carrot: 1 } };
  state.objectivesDone = { 'first-harvest': true };
  state.diary = ['Day 8: Sunpetals and Moonberries are ripe — harvest with the basket!', 'Sold the morning harvest for 56 coins.'];
  return state;
}

/** Day 12: a rich harvest basket, full seed pouch, mid-season calendar. */
function sceneHarvest() {
  const state = newGame();
  state.day = 12;
  state.coins = 214;
  state.score = 260;
  state.weather = weatherForDay(0, 12);
  setBed(state, 0, { tilled: true, crop: 'lettuce', wateredDays: 2, watered: true });
  setBed(state, 1, { tilled: true, crop: 'sunpetal', wateredDays: 3, watered: true });
  setBed(state, 2, { tilled: true, crop: 'carrot', wateredDays: 2, watered: true });
  setBed(state, 3, { tilled: true, crop: 'moonberry', wateredDays: 4, watered: true });
  setBed(state, 4, { tilled: true, crop: 'pumpkin', wateredDays: 6, watered: true });
  setBed(state, 5, { tilled: true, crop: 'sunpetal', wateredDays: 1, watered: true });
  setBed(state, 8, { crop: 'lettuce', wateredDays: 2, watered: true });
  setBed(state, 9, { crop: 'carrot', wateredDays: 3, watered: true });
  setBed(state, 10, { crop: 'moonberry', wateredDays: 3, watered: true });
  setBed(state, 11, { crop: 'pumpkin', wateredDays: 4, watered: true });
  state.seeds = { lettuce: 6, sunpetal: 5, carrot: 4, moonberry: 3, pumpkin: 2 };
  state.harvest = { lettuce: 3, sunpetal: 2, carrot: 2, moonberry: 1, pumpkin: 1 };
  state.stats = { harvested: 9, earned: 142, planted: 22, watered: 52, harvestByCrop: { lettuce: 3, sunpetal: 2, carrot: 2, moonberry: 1, pumpkin: 1 } };
  state.objectivesDone = { 'first-harvest': true, 'three-sunpetals': true, 'earn-150': false };
  state.diary = ['Day 12: the first Moon Pumpkin is ripe — worth 60 coins!', 'Season Goal done: Harvest 3 Sunpetals (+25 coins).', 'Flower Festival in 3 days — plant Sunpetals for the show.'];
  return state;
}

export const SCENES = { start: sceneStart, sprouts: sceneSprouts, bloom: sceneBloom, harvest: sceneHarvest };

/** Pick a scene from the URL (?shot=name) or return null for a fresh game. */
export function sceneFromUrl() {
  const name = new URLSearchParams(window.location.search).get('shot');
  if (name && SCENES[name]) return SCENES[name]();
  return null;
}
