// Sunpetal Acres — canvas rendering: the garden beds, crops at every stage
// of growth, the gardener with the watering can, and little celebrations.
// All art is drawn in code; no image files are loaded.
import { CROPS, stageFor } from './crops.js';
import { COLS, ROWS } from './state.js';

export const CANVAS_W = 780;
export const CANVAS_H = 640;

const BED_W = 165;
const BED_H = 148;
const GAP_X = 14;
const GAP_Y = 16;
const GRID_X = (CANVAS_W - (COLS * BED_W + (COLS - 1) * GAP_X)) / 2;
const GRID_Y = 96;

/** Pixel rect of a bed, so input can hit-test it. */
export function bedRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: GRID_X + col * (BED_W + GAP_X),
    y: GRID_Y + row * (BED_H + GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function bedAtPoint(px, py) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = bedRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

// ---- transient effects (water drops, sparkles, floating hearts) ----
const effects = [];

export function spawnEffect(kind, cx, cy) {
  for (let i = 0; i < (kind === 'water' ? 14 : 10); i++) {
    effects.push({
      kind,
      x: cx + (Math.random() - 0.5) * 70,
      y: cy + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 30,
      vy: kind === 'water' ? 60 + Math.random() * 60 : -30 - Math.random() * 40,
      born: performance.now(),
      life: kind === 'water' ? 650 : 900,
      size: 2 + Math.random() * 3,
    });
  }
}

function drawEffects(ctx, now) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i];
    const age = now - e.born;
    if (age > e.life) { effects.splice(i, 1); continue; }
    const t = age / e.life;
    const x = e.x + e.vx * t;
    const y = e.y + e.vy * t;
    ctx.globalAlpha = 1 - t;
    if (e.kind === 'water') {
      ctx.fillStyle = '#5db9e8';
      ctx.beginPath();
      ctx.ellipse(x, y, e.size * 0.6, e.size, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'harvest') {
      ctx.fillStyle = '#ffd94d';
      ctx.font = `${10 + e.size * 2}px sans-serif`;
      ctx.fillText('✦', x, y);
    } else {
      ctx.fillStyle = '#ff8fb3';
      ctx.font = `${10 + e.size * 2}px sans-serif`;
      ctx.fillText('♥', x, y);
    }
  }
  ctx.globalAlpha = 1;
}

// ---- crop drawing: one plant, recognisable at every stage ----
function drawCrop(ctx, crop, stage, cx, baseY, size, wilted, ripe, bob) {
  const sway = Math.sin(bob * 0.001 + cx) * 1.5;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  if (wilted) {
    ctx.strokeStyle = '#8a7a52';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(6, -size * 0.3, 14, -size * 0.15);
    ctx.stroke();
    ctx.fillStyle = '#a08c5a';
    ctx.beginPath();
    ctx.ellipse(16, -size * 0.12, 7, 3.5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (stage === 0) {
    ctx.fillStyle = '#6b4a2f';
    for (const [dx, dy] of [[-10, -3], [0, -6], [10, -3]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  const stemH = size * (0.35 + stage * 0.22);
  const leafColor = crop.stageColors[Math.min(stage, 3)];
  ctx.strokeStyle = '#3f7a33';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(3, -stemH * 0.6, 0, -stemH);
  ctx.stroke();
  // Leaves grow with the plant.
  const leaves = stage >= 1 ? 2 : 0;
  ctx.fillStyle = leafColor;
  for (let i = 0; i < leaves + (stage >= 2 ? 2 : 0); i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const ly = -stemH * (0.35 + (i >> 1) * 0.3);
    ctx.beginPath();
    ctx.ellipse(side * 10, ly, 11, 5, side * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    // A closed bud.
    ctx.fillStyle = crop.stageColors[3];
    ctx.beginPath();
    ctx.arc(0, -stemH - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath();
    ctx.arc(-2, -stemH - 6, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 4) {
    // Ripe head: flower, fruit or leafy crown, in the crop's own colour.
    if (crop.id === 'lettuce') {
      ctx.fillStyle = crop.ripeColor;
      for (const [dx, dy, r] of [[-12, -8, 9], [12, -8, 9], [0, -14, 11], [-6, -4, 9], [6, -4, 9]]) {
        ctx.beginPath();
        ctx.arc(dx, dy - stemH * 0.3, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop.id === 'sunpetal') {
      ctx.fillStyle = '#ffb52e';
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 13, -stemH - 4 + Math.sin(a) * 13, 8, 4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7a4a12';
      ctx.beginPath();
      ctx.arc(0, -stemH - 4, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'carrot') {
      ctx.fillStyle = crop.ripeColor;
      ctx.beginPath();
      ctx.moveTo(-9, -stemH + 2);
      ctx.lineTo(9, -stemH + 2);
      ctx.lineTo(0, -stemH + 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3f8a3a';
      for (const a of [-0.5, 0, 0.5]) {
        ctx.beginPath();
        ctx.ellipse(Math.sin(a) * 8, -stemH - 4, 3, 9, a, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop.id === 'moonberry') {
      ctx.fillStyle = crop.ripeColor;
      for (const [dx, dy] of [[-11, -stemH - 2], [11, -stemH - 2], [0, -stemH - 12], [-6, -stemH + 4], [7, -stemH + 3]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)';
        ctx.beginPath();
        ctx.arc(dx - 2, dy - 2, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.ripeColor;
      }
    } else {
      // Moon Pumpkin: a big round squash on the soil.
      ctx.fillStyle = crop.ripeColor;
      ctx.beginPath();
      ctx.ellipse(0, -8, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d96f00';
      ctx.lineWidth = 2;
      for (const dx of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.ellipse(dx, -8, 5, 15, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = '#3f7a33';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.quadraticCurveTo(4, -30, 8, -30);
      ctx.stroke();
    }
  }
  if (ripe) {
    ctx.globalAlpha = 0.55 + Math.sin(bob * 0.004) * 0.2;
    ctx.fillStyle = '#fff3b0';
    ctx.font = '13px sans-serif';
    ctx.fillText('✦', -16, -stemH - 16);
    ctx.fillText('✦', 12, -stemH - 22);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ---- the gardener, watering can in hand ----
function drawGardener(ctx, x, y, tool, watering, now) {
  ctx.save();
  ctx.translate(x, y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: green apron over a cream shirt.
  ctx.fillStyle = '#f7ecd0';
  ctx.beginPath();
  ctx.roundRect(-11, -34, 22, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#4d8a3f';
  ctx.beginPath();
  ctx.roundRect(-9, -26, 18, 18, 6);
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -42, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(0, -49, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -50, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.arc(-4, -43, 1.4, 0, Math.PI * 2);
  ctx.arc(4, -43, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -39, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Legs.
  ctx.strokeStyle = '#5d4a2f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, -9); ctx.lineTo(-6, 0);
  ctx.moveTo(5, -9); ctx.lineTo(7, 0);
  ctx.stroke();
  // Arm + the tool in hand.
  ctx.strokeStyle = '#f2c89b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(9, -28);
  ctx.lineTo(20, -20);
  ctx.stroke();
  if (tool === 'can') {
    ctx.save();
    ctx.translate(24, -18);
    ctx.rotate(watering ? -0.5 : -0.15);
    ctx.fillStyle = '#5b8fd6';
    ctx.beginPath();
    ctx.roundRect(-12, -8, 24, 15, 5);
    ctx.fill();
    ctx.fillStyle = '#3f6fb0';
    ctx.fillRect(-2, -13, 10, 6);
    ctx.strokeStyle = '#3f6fb0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(11, -2);
    ctx.lineTo(22, -8);
    ctx.stroke();
    ctx.restore();
    if (watering) {
      ctx.fillStyle = '#5db9e8';
      for (let i = 0; i < 5; i++) {
        const dx = 46 + i * 4 + Math.sin(now * 0.02 + i) * 2;
        const dy = -8 + i * 9;
        ctx.beginPath();
        ctx.ellipse(dx, dy, 2.5, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (tool === 'trowel') {
    ctx.strokeStyle = '#8a8a8a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, -20);
    ctx.lineTo(30, -8);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.ellipse(32, -5, 4, 7, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.ellipse(26, -12, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5f3c';
    ctx.fillRect(15, -17, 22, 4);
  }
  ctx.restore();
}

// ---- one bed ----
function drawBed(ctx, bed, rect, hovered, now) {
  const { x, y, w, h } = rect;
  ctx.save();
  // Wooden frame.
  ctx.fillStyle = '#a9805a';
  ctx.beginPath();
  ctx.roundRect(x - 4, y - 4, w + 8, h + 8, 10);
  ctx.fill();
  ctx.fillStyle = '#8a6844';
  ctx.beginPath();
  ctx.roundRect(x - 4, y - 4, w + 8, 6, 4);
  ctx.fill();
  // Soil or grass.
  if (!bed.tilled) {
    ctx.fillStyle = '#7cc06a';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = '#5da84f';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const gx = x + 14 + (i % 3) * 55 + ((i * 7) % 13);
      const gy = y + 16 + Math.floor(i / 3) * 48;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 3, gy - 9);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 3, gy - 9);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.font = 'italic 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('wild grass — till me!', x + w / 2, y + h - 12);
  } else {
    ctx.fillStyle = bed.watered ? '#5d3d22' : '#7d5233';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = bed.watered ? '#4a2f1a' : '#6b4426';
    ctx.lineWidth = 3;
    for (let fy = y + 22; fy < y + h - 8; fy += 26) {
      ctx.beginPath();
      ctx.moveTo(x + 8, fy);
      ctx.lineTo(x + w - 8, fy);
      ctx.stroke();
    }
    if (bed.watered) {
      ctx.fillStyle = 'rgba(93,185,232,.5)';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.ellipse(x + 18 + i * 26, y + h - 14, 5, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (bed.crop) {
      const crop = CROPS[bed.crop];
      const stage = stageFor(crop, bed.wateredDays);
      const ripe = bed.wateredDays >= crop.daysToRipe;
      drawCrop(ctx, crop, stage, x + w / 2, y + h - 26, 46, bed.wilted, ripe, now);
      // Stage label on a light pill so it reads on any soil.
      ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      const label = bed.wilted ? '🥀 wilted — water me!' : ripe ? `✓ ripe ${crop.name}` : `${crop.name} · ${['seed', 'sprout', 'growing', 'budding'][stage] ?? 'ripe'}`;
      const labelW = ctx.measureText(label).width + 14;
      ctx.fillStyle = ripe ? '#ffe08a' : 'rgba(255,248,231,.92)';
      ctx.beginPath();
      ctx.roundRect(x + w / 2 - labelW / 2, y + 7, labelW, 19, 9);
      ctx.fill();
      ctx.fillStyle = ripe ? '#2f6b2a' : '#3a2c1c';
      ctx.fillText(label, x + w / 2, y + 21);
      if (ripe) {
        ctx.strokeStyle = 'rgba(255,217,77,.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 8);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = 'rgba(255,248,231,.75)';
      ctx.font = 'italic 13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('tilled — plant a seed', x + w / 2, y + h / 2);
    }
  }
  if (hovered) {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x - 6, y - 6, w + 12, h + 12, 12);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- the whole garden ----
export function drawGarden(ctx, state, hoverBed, now) {
  // Grass.
  ctx.fillStyle = '#79b264';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = 'rgba(255,255,255,.08)';
  for (let i = 0; i < 60; i++) {
    const gx = (i * 97) % CANVAS_W;
    const gy = (i * 53) % CANVAS_H;
    ctx.beginPath();
    ctx.arc(gx, gy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sky strip with sun, clouds and drifting petals.
  const sky = ctx.createLinearGradient(0, 0, 0, 88);
  sky.addColorStop(0, '#bfe3ee');
  sky.addColorStop(1, '#dff3f7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, 88);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(66, 44, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffb52e';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(66 + Math.cos(a) * 32, 44 + Math.sin(a) * 32);
    ctx.lineTo(66 + Math.cos(a) * 40, 44 + Math.sin(a) * 40);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,.95)';
  for (const [cx, cy, s] of [[210, 34, 1], [430, 52, 0.8], [620, 30, 1.1]]) {
    const drift = Math.sin(now * 0.0002 + cx) * 8;
    ctx.beginPath();
    ctx.ellipse(cx + drift, cy, 26 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + drift + 18, cy + 4, 20 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + drift - 18, cy + 4, 20 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3a2c1c';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌷 The Garden Beds', 300, 36);
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#5d4a2f';
  ctx.fillText('Click a bed with the tool in hand — water every day and watch things grow.', 300, 58);

  // Beds.
  for (let i = 0; i < COLS * ROWS; i++) {
    drawBed(ctx, state.beds[i], bedRect(i), i === hoverBed, now);
  }

  // Bottom path + gardener, standing by the hovered bed's column.
  ctx.fillStyle = '#d9c49a';
  ctx.beginPath();
  ctx.roundRect(20, CANVAS_H - 58, CANVAS_W - 40, 40, 12);
  ctx.fill();
  ctx.fillStyle = '#c4a878';
  for (let px = 40; px < CANVAS_W - 40; px += 46) {
    ctx.beginPath();
    ctx.ellipse(px, CANVAS_H - 38, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const hoverCol = hoverBed >= 0 ? hoverBed % COLS : 1;
  const gardenerX = GRID_X + hoverCol * (BED_W + GAP_X) + BED_W / 2;
  const watering = state.events.some((e) => e.kind === 'water' && performance.now() < e.until);
  drawGardener(ctx, gardenerX, CANVAS_H - 58, state.selectedTool, watering, now);

  // Season banner when the year is done.
  if (state.gameOver) {
    ctx.fillStyle = 'rgba(30,50,20,.72)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌻 A full year in the garden! 🌻', CANVAS_W / 2, CANVAS_H / 2 - 30);
    ctx.font = '18px "Trebuchet MS", sans-serif';
    ctx.fillText(`Final score ${state.score} · ${state.stats.harvested} crops harvested · ${state.stats.earned} coins earned`, CANVAS_W / 2, CANVAS_H / 2 + 8);
    ctx.fillText('Press R to start a new year.', CANVAS_W / 2, CANVAS_H / 2 + 40);
  }
  drawEffects(ctx, now);
}
