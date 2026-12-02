// Painting the garden itself, back to front: the dusk ground and pebble paths, the four timber
// beds with their soil and crops, the lantern, rain barrel and scarecrow, then the fireflies
// that come out at dusk. Interface is hud.js; this file leaves the beds as the hero.
import { BED, BEDS, FONT, LAYOUT, PALETTE } from './config.js';
import { CROP_BY_ID, stageOf } from './crops.js';
import { drawBarrel, drawCrop, drawIcon, drawLantern, drawScarecrow, drawSnail, leafShape, roundRect } from './art.js';
import { BED_RECTS, PLOT_RECTS } from './layout.js';

const GARDEN = LAYOUT.garden;

/** A cheap, stable pseudo-random for placing textures and fireflies. */
function hash(index, salt = 0) {
  const value = Math.sin(index * 127.1 + salt * 311.7 + 17.3) * 43758.5453;
  return value - Math.floor(value);
}

function soilColour(moisture) {
  if (moisture >= 65) return '#3a2a21';
  if (moisture >= 35) return '#473229';
  return '#573d2d';
}

let fireflySprite = null;
function getFireflySprite() {
  if (fireflySprite !== null) return fireflySprite;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, 'rgba(255, 236, 158, 0.95)');
  glow.addColorStop(0.22, 'rgba(255, 214, 120, 0.55)');
  glow.addColorStop(0.55, 'rgba(255, 190, 90, 0.14)');
  glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  fireflySprite = canvas;
  return fireflySprite;
}

const FIREFLIES = Array.from({ length: 20 }, (_, index) => ({
  x: GARDEN.x + 40 + hash(index, 1) * (GARDEN.w - 80),
  y: GARDEN.y + 24 + hash(index, 2) * (GARDEN.h - 60),
  radius: 5 + hash(index, 3) * 15,
  speed: 0.22 + hash(index, 4) * 0.5,
  phase: hash(index, 5) * Math.PI * 2,
  size: 8 + hash(index, 6) * 10,
  green: hash(index, 7) > 0.78,
}));

function drawGround(ctx) {
  const base = ctx.createLinearGradient(0, GARDEN.y, 0, GARDEN.y + GARDEN.h);
  base.addColorStop(0, '#343040');
  base.addColorStop(0.35, '#28352f');
  base.addColorStop(1, '#1e2b25');
  ctx.save();
  roundRect(ctx, GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h, 18);
  ctx.fillStyle = base;
  ctx.fill();
  ctx.clip();

  // Warm dusk light falling from the top left, and cool shade at the bottom.
  const warm = ctx.createRadialGradient(GARDEN.x + 120, GARDEN.y + 40, 20, GARDEN.x + 120, GARDEN.y + 40, 700);
  warm.addColorStop(0, 'rgba(243, 164, 96, 0.16)');
  warm.addColorStop(0.5, 'rgba(190, 120, 120, 0.05)');
  warm.addColorStop(1, 'rgba(160, 120, 160, 0)');
  ctx.fillStyle = warm;
  ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);

  const cool = ctx.createRadialGradient(GARDEN.x + 860, GARDEN.y + 600, 30, GARDEN.x + 860, GARDEN.y + 600, 460);
  cool.addColorStop(0, 'rgba(88, 130, 150, 0.12)');
  cool.addColorStop(1, 'rgba(80, 120, 140, 0)');
  ctx.fillStyle = cool;
  ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);

  // Mottled moss and soil flecks across the garden floor.
  for (let index = 0; index < 90; index += 1) {
    const x = GARDEN.x + hash(index, 8) * GARDEN.w;
    const y = GARDEN.y + hash(index, 9) * GARDEN.h;
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + hash(index, 10) * 7, 1 + hash(index, 11) * 3, hash(index, 12) * 3, 0, Math.PI * 2);
    ctx.fillStyle = index % 3 === 0 ? 'rgba(126, 154, 104, 0.08)' : 'rgba(16, 12, 20, 0.1)';
    ctx.fill();
  }

  // The pebble path between and around the beds.
  const pathColour = 'rgba(120, 106, 94, 0.16)';
  const paths = [
    { x: 110, y: 396, w: 848, h: 32 },
    { x: 510, y: 176, w: 48, h: 472 },
    { x: 102, y: 168, w: 864, h: 8 },
    { x: 102, y: 648, w: 864, h: 10 },
  ];
  for (const path of paths) {
    roundRect(ctx, path.x, path.y, path.w, path.h, 8);
    ctx.fillStyle = pathColour;
    ctx.fill();
  }
  for (let index = 0; index < 46; index += 1) {
    const onVertical = index % 3 === 0;
    const x = onVertical ? 512 + hash(index, 13) * 44 : GARDEN.x + 60 + hash(index, 14) * 920;
    const y = onVertical ? 184 + hash(index, 15) * 452 : index % 2 === 0 ? 398 + hash(index, 16) * 28 : 650 + hash(index, 17) * 6;
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + hash(index, 18) * 3.5, 1.2 + hash(index, 19) * 2, hash(index, 20), 0, Math.PI * 2);
    ctx.fillStyle = index % 4 === 0 ? 'rgba(196, 178, 148, 0.2)' : 'rgba(110, 96, 88, 0.24)';
    ctx.fill();
  }

  // Grass tufts in the margins and along the top strip.
  for (let index = 0; index < 26; index += 1) {
    const side = index % 2 === 0;
    const x = side ? GARDEN.x + 16 + hash(index, 21) * 74 : GARDEN.x + GARDEN.w - 90 + hash(index, 22) * 72;
    const y = GARDEN.y + 34 + hash(index, 23) * (GARDEN.h - 80);
    if (x > BEDS[0].x && x < BEDS[1].x + BED.width) continue;
    ctx.save();
    ctx.globalAlpha = 0.4;
    for (let blade = 0; blade < 3; blade += 1) {
      ctx.beginPath();
      ctx.moveTo(x + blade * 2, y);
      ctx.quadraticCurveTo(x + blade * 2 - 4 + hash(index, 24) * 8, y - 8, x + blade * 2 + (blade - 1) * 3, y - 14 - hash(index, 25 + blade) * 6);
      ctx.strokeStyle = blade % 2 === 0 ? '#5f8654' : '#7ba162';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    ctx.restore();
  }

  // A small wooden garden marker in the top strip.
  const mx = GARDEN.x + GARDEN.w / 2;
  const my = GARDEN.y + 20;
  ctx.strokeStyle = '#6b4a30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mx - 42, my);
  ctx.lineTo(mx - 42, my + 26);
  ctx.moveTo(mx + 42, my);
  ctx.lineTo(mx + 42, my + 26);
  ctx.stroke();
  roundRect(ctx, mx - 78, my - 8, 156, 34, 5);
  ctx.fillStyle = '#7b5636';
  ctx.fill();
  ctx.strokeStyle = '#4f351f';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(mx - 66, my + 9);
  ctx.lineTo(mx + 66, my + 9);
  ctx.strokeStyle = 'rgba(30, 20, 14, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // A tiny sun-over-hill motif burned into the marker.
  ctx.beginPath();
  ctx.arc(mx, my + 5, 7, Math.PI, 0);
  ctx.fillStyle = 'rgba(240, 180, 90, 0.5)';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(mx - 14, my + 9);
  ctx.quadraticCurveTo(mx, my + 1, mx + 14, my + 9);
  ctx.strokeStyle = 'rgba(210, 220, 170, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.font = `italic 9px ${FONT.serif}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(255, 232, 194, 0.62)';
  ctx.fillText('kebun senja', mx, my + 22);

  // A soft vignette keeps the eye on the beds.
  const vignette = ctx.createRadialGradient(
    GARDEN.x + GARDEN.w / 2,
    GARDEN.y + GARDEN.h / 2,
    240,
    GARDEN.x + GARDEN.w / 2,
    GARDEN.y + GARDEN.h / 2,
    640,
  );
  vignette.addColorStop(0, 'rgba(12, 8, 18, 0)');
  vignette.addColorStop(0.78, 'rgba(12, 8, 18, 0.12)');
  vignette.addColorStop(1, 'rgba(12, 8, 18, 0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);
  ctx.restore();

  roundRect(ctx, GARDEN.x + 0.5, GARDEN.y + 0.5, GARDEN.w - 1, GARDEN.h - 1, 18);
  ctx.strokeStyle = 'rgba(255, 216, 154, 0.1)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawBed(ctx, bedIndex, time) {
  const bed = BED_RECTS[bedIndex];
  // Shadow and timber frame.
  roundRect(ctx, bed.x + 4, bed.y + 7, bed.w, bed.h, 12);
  ctx.fillStyle = 'rgba(10, 7, 14, 0.35)';
  ctx.fill();
  roundRect(ctx, bed.x, bed.y, bed.w, bed.h, 11);
  const frame = ctx.createLinearGradient(0, bed.y, 0, bed.y + bed.h);
  frame.addColorStop(0, '#7a5537');
  frame.addColorStop(0.12, '#63422b');
  frame.addColorStop(1, '#4a3021');
  ctx.fillStyle = frame;
  ctx.fill();
  ctx.strokeStyle = '#3a2519';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Grain on the timber.
  ctx.save();
  roundRect(ctx, bed.x + 2, bed.y + 2, bed.w - 4, bed.h - 4, 10);
  ctx.clip();
  ctx.strokeStyle = 'rgba(34, 22, 15, 0.25)';
  ctx.lineWidth = 1;
  for (let index = 0; index < 7; index += 1) {
    const y = bed.y + 9 + index * 31;
    ctx.beginPath();
    ctx.moveTo(bed.x + 4, y);
    ctx.quadraticCurveTo(bed.x + bed.w / 2, y + 2, bed.x + bed.w - 4, y);
    ctx.stroke();
  }
  ctx.restore();

  // The soil inside the frame.
  const inset = BED.pad - 5;
  roundRect(ctx, bed.x + inset, bed.y + inset, bed.w - inset * 2, bed.h - inset * 2, 8);
  ctx.fillStyle = '#4a3327';
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 19, 14, 0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();

  for (const rect of PLOT_RECTS) {
    if (rect.bed !== bedIndex) continue;
    drawPlot(ctx, rect, time);
  }
}

function drawPlot(ctx, rect, time) {
  const plot = currentPlots.get(rect.id);
  if (plot === undefined) return;
  const hovered = currentHover === rect.id;
  const wet = plot.moisture >= 55;

  // Each plot is a patch of turned soil, darker when wet and pale when worn out.
  roundRect(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, 7);
  ctx.fillStyle = soilColour(plot.moisture);
  ctx.fill();
  ctx.strokeStyle = 'rgba(28, 18, 13, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.save();
  roundRect(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 6);
  ctx.clip();

  // Furrows follow the bed, and low soil shows as a sandy wash.
  for (let row = 0; row < 3; row += 1) {
    const y = rect.y + 20 + row * 22;
    ctx.beginPath();
    ctx.moveTo(rect.x + 9, y);
    ctx.quadraticCurveTo(rect.x + rect.w / 2, y + 4, rect.x + rect.w - 9, y);
    ctx.strokeStyle = wet ? 'rgba(20, 13, 11, 0.4)' : 'rgba(32, 21, 15, 0.32)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  if (plot.fertility < 40) {
    ctx.fillStyle = 'rgba(182, 150, 102, 0.13)';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.strokeStyle = 'rgba(212, 186, 140, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rect.x + 22, rect.y + 12);
    ctx.lineTo(rect.x + 32, rect.y + 26);
    ctx.lineTo(rect.x + 27, rect.y + 38);
    ctx.moveTo(rect.x + 80, rect.y + 54);
    ctx.lineTo(rect.x + 90, rect.y + 66);
    ctx.stroke();
  }
  if (wet) {
    ctx.strokeStyle = 'rgba(127, 201, 216, 0.2)';
    ctx.lineWidth = 1.4;
    for (let index = 0; index < 2; index += 1) {
      const x = rect.x + 24 + index * 42 + Math.sin(time * 0.8 + rect.x) * 3;
      const y = rect.y + 44 + index * 15;
      ctx.beginPath();
      ctx.ellipse(x, y, 13, 2.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Little stones, seeded by the plot's position.
  const base = rect.x * 3 + rect.y;
  for (let index = 0; index < 4; index += 1) {
    const x = rect.x + 10 + hash(base + index, 30) * (rect.w - 20);
    const y = rect.y + 10 + hash(base + index, 31) * (rect.h - 20);
    ctx.beginPath();
    ctx.ellipse(x, y, 1.2 + hash(base + index, 32) * 1.8, 0.8 + hash(base + index, 33), 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(210, 190, 160, 0.18)';
    ctx.fill();
  }
  ctx.restore();

  if (plot.crop !== null && plot.growth >= 1) {
    const pulse = 0.6 + 0.3 * Math.sin(time * 2.4 + rect.x);
    ctx.beginPath();
    ctx.ellipse(rect.x + rect.w / 2, rect.y + rect.h - 8, 26, 7, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 214, 143, ${0.08 + pulse * 0.08})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  if (plot.crop !== null) {
    const crop = CROP_BY_ID[plot.crop];
    drawCrop(ctx, crop, stageOf(plot.growth), rect.x + rect.w / 2, rect.y + rect.h - 10, time, 1.24);
  }

  if (plot.pest) {
    drawSnail(ctx, rect.x + rect.w * 0.66, rect.y + rect.h - 14, time);
  }

  if (hovered) {
    roundRect(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, 7);
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 214, 143, 0.06)';
    ctx.fill();
    const icon = currentTool === 'water' ? 'drop' : currentTool === 'compost' ? 'sprout' : 'leaf';
    const chipX = rect.x + rect.w - 15;
    const chipY = rect.y + 14;
    ctx.beginPath();
    ctx.arc(chipX, chipY, 10, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(23, 15, 30, 0.8)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.edgeStrong;
    ctx.lineWidth = 1;
    ctx.stroke();
    drawIcon(ctx, icon, chipX, chipY, 13, PALETTE.cream);
  }
}

// A small hand-off so the plot painter does not take the whole state as an argument every call.
let currentPlots = new Map();
let currentHover = null;
let currentTool = 'hand';

function drawScarecrowSpot(ctx, state) {
  const x = GARDEN.x + GARDEN.w - 56;
  const y = 612;
  if (state.scarecrow) {
    drawScarecrow(ctx, x, y);
    return;
  }
  // An empty stand with a straw hat waiting on it.
  ctx.save();
  ctx.strokeStyle = '#5f4329';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 44);
  ctx.moveTo(x - 18, y - 30);
  ctx.lineTo(x + 18, y - 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y - 50, 16, 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#a97c3c';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 50);
  ctx.quadraticCurveTo(x, y - 58, x + 8, y - 50);
  ctx.fillStyle = '#c99a54';
  ctx.fill();
  ctx.restore();
}

function drawFireflies(ctx, time) {
  const sprite = getFireflySprite();
  for (const fly of FIREFLIES) {
    const x = fly.x + Math.cos(time * fly.speed + fly.phase) * fly.radius;
    const y = fly.y + Math.sin(time * fly.speed * 0.7 + fly.phase * 1.7) * fly.radius * 0.6;
    const pulse = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(time * 1.6 + fly.phase)), 2);
    const size = fly.size * (0.7 + pulse * 0.5);
    ctx.save();
    ctx.globalAlpha = pulse * (fly.green ? 0.7 : 0.9);
    ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
    ctx.restore();
  }
}

/** Motes of dust and petals drifting through the dusk light. */
function drawMotes(ctx, time) {
  for (let index = 0; index < 7; index += 1) {
    const speed = 7 + hash(index, 41) * 8;
    const span = GARDEN.h - 80;
    const y = GARDEN.y + 40 + ((hash(index, 42) * span + time * speed) % span);
    const x = GARDEN.x + 60 + hash(index, 43) * (GARDEN.w - 120) + Math.sin(time * 0.5 + index) * 18;
    ctx.save();
    ctx.globalAlpha = 0.18 + 0.12 * Math.sin(time + index);
    ctx.fillStyle = index % 2 === 0 ? '#f0c48a' : '#d9a5b5';
    ctx.beginPath();
    ctx.ellipse(x, y, 2.4, 1.2, time * 0.3 + index, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawScene(ctx, state, time) {
  currentPlots = new Map(state.plots.map((plot) => [plot.id, plot]));
  currentHover = state.hoverPlot;
  currentTool = state.tool;

  drawGround(ctx);
  for (let bedIndex = 0; bedIndex < BEDS.length; bedIndex += 1) drawBed(ctx, bedIndex, time);

  // A lantern on the left path and the rain barrel below it.
  drawLantern(ctx, 46, 286, time);
  drawBarrel(ctx, 60, 620);

  drawScarecrowSpot(ctx, state);
  drawMotes(ctx, time);
  drawFireflies(ctx, time);

  // A few loose leaves at the garden's edge, fallen from unseen trees.
  for (let index = 0; index < 8; index += 1) {
    const x = GARDEN.x + 30 + hash(index, 51) * (GARDEN.w - 60);
    const y = GARDEN.y + GARDEN.h - 22 - hash(index, 52) * 10;
    if (x > BEDS[0].x && x < BEDS[1].x + BED.width && y > BEDS[3].y) continue;
    leafShape(ctx, x, y, 6 + hash(index, 53) * 4, 2.2, hash(index, 54) * 3, 'rgba(150, 128, 74, 0.5)');
  }
}
