// Sunpetal Acres — entry point: boots the game, wires tools, seeds, shop,
// the day cycle and the canvas loop together.
import { CROPS } from './crops.js';
import {
  newGame, tillBed, plantSeed, waterBed, harvestBed, buySeed, sellHarvest,
  endDay, seasonOf,
} from './state.js';
import { drawGarden, spawnEffect, bedRect, CANVAS_W, CANVAS_H } from './render.js';
import { renderHud, toast, diary, setStatus } from './ui.js';
import { bindInput } from './input.js';
import { sfx, setMuted } from './audio.js';
import { sceneFromUrl } from './scenes.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');

let state = sceneFromUrl() ?? newGame();

function refreshHud() {
  renderHud(state, onBuySeed, onSelectSeed);
}

function say(message, sound) {
  toast(message);
  diary(state, message);
  if (sound) sfx[sound]();
}

/** The tool in hand acts on a bed. */
function useTool(bedIndex) {
  if (state.gameOver) return;
  const bed = state.beds[bedIndex];
  const rect = bedRect(bedIndex);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  if (state.selectedSeed) {
    const note = plantSeed(state, bedIndex);
    if (note && note.startsWith('Planted')) {
      spawnEffect('plant', cx, cy);
      say(note, 'plant');
      state.events.push({ kind: 'plant', until: performance.now() + 400 });
    } else if (note) {
      say(note, 'error');
    }
    state.selectedSeed = null;
  } else if (state.selectedTool === 'can') {
    const note = waterBed(state, bedIndex);
    if (note === null) {
      spawnEffect('water', cx, cy);
      state.events.push({ kind: 'water', until: performance.now() + 500 });
      sfx.water();
      setStatus('Watered! This crop will grow a stage overnight.');
    } else {
      say(note, 'error');
    }
  } else if (state.selectedTool === 'trowel') {
    const note = tillBed(state, bedIndex);
    if (note && note.startsWith('Tilled')) {
      say(note, 'till');
    } else if (note) {
      say(note, 'error');
    }
  } else if (state.selectedTool === 'basket') {
    const note = harvestBed(state, bedIndex);
    if (note && note.startsWith('Harvested')) {
      spawnEffect('harvest', cx, cy);
      say(note, 'harvest');
    } else if (note) {
      say(note, 'error');
    }
  }
  refreshHud();
}

function onSelectSeed(cropId) {
  if (state.gameOver) return;
  if ((state.seeds[cropId] ?? 0) <= 0) {
    const note = buySeed(state, cropId);
    say(note ?? '', note && note.startsWith('Bought') ? 'buy' : 'error');
    refreshHud();
    return;
  }
  state.selectedSeed = state.selectedSeed === cropId ? null : cropId;
  if (state.selectedSeed) {
    setStatus(`${CROPS[cropId].name} seed in hand — click a tilled bed to plant it.`);
  } else {
    setStatus('Seed put away.');
  }
  refreshHud();
}

function onBuySeed(cropId) {
  const note = buySeed(state, cropId);
  say(note ?? '', note && note.startsWith('Bought') ? 'buy' : 'error');
  refreshHud();
}

function onSelectTool(tool) {
  state.selectedTool = tool;
  state.selectedSeed = null;
  const names = { can: 'Watering Can', trowel: 'Trowel', basket: 'Harvest Basket' };
  setStatus(`${names[tool]} in hand.`);
  refreshHud();
}

function onEndDay() {
  if (state.gameOver) return;
  const notes = endDay(state);
  sfx.day();
  for (const note of notes) diary(state, note);
  const season = seasonOf(state);
  toast(notes.length > 0 ? notes[notes.length - 1] : `Day ${state.day} of ${season} begins.`);
  setStatus(`Day ${state.day} of ${season} — ${state.weather === 'rain' ? 'rain waters every bed today!' : 'water the beds that need it.'}`);
  if (state.gameOver) sfx.goal();
  refreshHud();
}

function onToggleSound() {
  state.soundOn = !state.soundOn;
  setMuted(!state.soundOn);
  document.getElementById('btn-sound').textContent = state.soundOn ? '🔊 Sound' : '🔇 Muted';
  setStatus(state.soundOn ? 'Sound on.' : 'Sound off.');
}

function onToggleHelp() {
  document.getElementById('help-overlay').classList.toggle('hidden');
}

function onCloseHelp() {
  document.getElementById('help-overlay').classList.add('hidden');
}

function onRestart() {
  state = newGame();
  refreshHud();
  setStatus('A new year begins — fresh soil, fresh seeds, fresh chances.');
  toast('🌱 A new gardening year begins!');
}

// ---- wire the buttons ----
for (const tool of ['can', 'trowel', 'basket']) {
  document.getElementById(`tool-${tool}`).addEventListener('click', () => onSelectTool(tool));
}
document.getElementById('btn-endday').addEventListener('click', onEndDay);
document.getElementById('btn-sound').addEventListener('click', onToggleSound);
document.getElementById('btn-help').addEventListener('click', onToggleHelp);
document.getElementById('btn-close-help').addEventListener('click', onCloseHelp);
document.getElementById('btn-sell').addEventListener('click', () => {
  const note = sellHarvest(state);
  say(note, note.startsWith('Sold') ? 'coin' : 'error');
  refreshHud();
});

const input = bindInput(canvas, state, {
  useTool,
  selectTool: onSelectTool,
  selectSeed: onSelectSeed,
  endDay: onEndDay,
  toggleSound: onToggleSound,
  toggleHelp: onToggleHelp,
  closeHelp: onCloseHelp,
  restart: onRestart,
});

// ---- canvas loop ----
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(canvas.width / CANVAS_W, 0, 0, canvas.height / CANVAS_H, 0, 0);
}

function frame(now) {
  state.events = state.events.filter((e) => now < e.until);
  drawGarden(ctx, state, input.getHoverBed(), now);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
refreshHud();
setMuted(false);
// Debug handle for automated play-testing: read-only view of the live state.
window.__sunpetal = { get state() { return state; }, newGame, endDay };
requestAnimationFrame(frame);
