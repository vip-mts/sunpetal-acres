// Sunpetal Acres — the HUD: top bar, seed pouch, season calendar,
// inventory, season goals and the garden diary. All DOM, no canvas.
import { CROPS, CROP_ORDER } from './crops.js';
import { SEASON_LENGTH, SEASONS, WEATHER_LABEL, OBJECTIVES, seasonOf, basketValue, seedRows, weatherForDay } from './state.js';

const $ = (id) => document.getElementById(id);

const TOOL_LABELS = {
  can: '🚰 Watering Can',
  trowel: '🪏 Trowel',
  basket: '🧺 Harvest Basket',
};

let toastTimer = null;

/** Short floating message over the garden. */
export function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/** One diary line, newest first, capped at 8. */
export function diary(state, message) {
  state.diary.unshift(message);
  if (state.diary.length > 8) state.diary.length = 8;
  $('diary').innerHTML = state.diary.map((line) => `<li>${escapeHtml(line)}</li>`).join('');
}

function escapeHtml(text) {
  return text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

/** Refresh every HUD element from the state. */
export function renderHud(state, onBuySeed, onSelectSeed) {
  const season = seasonOf(state);
  $('stat-day').textContent = `Day ${state.day} · ${season}`;
  $('stat-weather').textContent = WEATHER_LABEL[state.weather];
  $('stat-coins').textContent = `🪙 ${state.coins}`;
  $('stat-score').textContent = `★ Score ${state.score}`;
  $('cal-day').textContent = String(state.day);
  $('calendar-season').firstChild.textContent = `${season} · Day `;

  // Tools: which one is selected.
  for (const tool of ['can', 'trowel', 'basket']) {
    $(`tool-${tool}`).classList.toggle('selected', state.selectedTool === tool && !state.selectedSeed);
  }
  const hand = state.selectedSeed
    ? `${CROPS[state.selectedSeed].emoji} ${CROPS[state.selectedSeed].name} seed`
    : TOOL_LABELS[state.selectedTool];
  $('hand-now').textContent = hand;

  // Seed pouch: one row per crop, with price, days and stock.
  const list = $('seed-list');
  list.innerHTML = '';
  for (const row of seedRows(state)) {
    const button = document.createElement('button');
    button.className = 'seed-row';
    button.disabled = row.count <= 0 && state.coins < row.seedPrice;
    button.classList.toggle('selected', state.selectedSeed === row.id);
    const fav = row.favouriteSeason === season ? ' ★' : '';
    button.innerHTML =
      `<span class="seed-emoji">${row.emoji}</span>` +
      `<span><span class="seed-name">${row.name}${fav}</span><br>` +
      `<span class="seed-meta">${row.daysToRipe} days · buy ${row.seedPrice}🪙 · sell ${row.value}🪙</span></span>` +
      `<span class="seed-count">×${row.count}</span>`;
    button.title = `${row.blurb} Click to plant, right-click (or the + below) to buy a seed.`;
    button.addEventListener('click', () => onSelectSeed(row.id));
    button.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      onBuySeed(row.id);
    });
    list.appendChild(button);
  }
  const buyHint = document.createElement('div');
  buyHint.className = 'seed-meta';
  buyHint.style.cssText = 'font-size:11px;color:#8a6d3b;margin-top:2px';
  buyHint.textContent = 'Right-click a seed to buy one.';
  list.appendChild(buyHint);

  // Season calendar: 30 days, weather icons, today highlighted.
  const grid = $('calendar-grid');
  grid.innerHTML = '';
  const weatherIcon = { sunny: '☀', cloudy: '⛅', rain: '🌧' };
  for (let d = 1; d <= SEASON_LENGTH; d++) {
    const cell = document.createElement('div');
    cell.className = 'cal-day';
    if (d < state.day) cell.classList.add('past');
    if (d === state.day) cell.classList.add('today');
    if (d === 15) cell.classList.add('festival');
    cell.innerHTML = `<span>${d}</span><span class="w">${weatherIcon[weatherForDay(state.seasonIndex, d)]}</span>`;
    cell.title = d === 15 ? `Day ${d} — Flower Festival!` : `Day ${d} — ${WEATHER_LABEL[weatherForDay(state.seasonIndex, d)]}`;
    grid.appendChild(cell);
  }

  // Inventory: seeds and the harvest basket.
  const seedLines = CROP_ORDER.filter((id) => (state.seeds[id] ?? 0) > 0)
    .map((id) => `<li><span>${CROPS[id].emoji} ${CROPS[id].name} seeds</span><b>×${state.seeds[id]}</b></li>`)
    .join('');
  $('inv-seeds').innerHTML = seedLines || '<li class="inv-empty">No seeds — buy some!</li>';
  const harvestLines = Object.entries(state.harvest)
    .map(([id, count]) => `<li><span>${CROPS[id].emoji} ${CROPS[id].name}</span><b>×${count}</b></li>`)
    .join('');
  $('inv-harvest').innerHTML = harvestLines || '<li class="inv-empty">Basket empty — harvest a ripe crop.</li>';
  const value = basketValue(state);
  $('sell-value').textContent = String(value);
  $('btn-sell').disabled = value <= 0;

  // Season goals.
  $('objective-list').innerHTML = OBJECTIVES.map((objective) => {
    const done = !!state.objectivesDone[objective.id];
    return `<li class="${done ? 'done' : ''}">${done ? '✓ ' : '○ '}${objective.text}<span class="obj-reward">+${objective.reward}🪙</span></li>`;
  }).join('');

  // Diary.
  $('diary').innerHTML = state.diary.map((line) => `<li>${escapeHtml(line)}</li>`).join('');
  $('stat-day').title = `Season ${SEASONS.indexOf(season) + 1} of 4 — ${season} ends on Day ${SEASON_LENGTH}`;
}

/** Status line at the bottom of the screen. */
export function setStatus(text) {
  $('status-text').textContent = text;
}
