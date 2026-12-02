// Painting the interface over the garden: the header with its season calendar, goal and coins;
// the seed and harvest panel; the tool bar; the message bar and the hovered plot's card; the
// tool carried at the pointer; and the market, night-summary and season-end overlays.
import { FONT, GAME, LAYOUT, PALETTE } from './config.js';
import { CROPS, CROP_BY_ID, DAYS_IN_SEASON, SEASONS, seasonLabel, seasonOfDay, stageOf, STAGE_NAMES } from './crops.js';
import {
  basketValue,
  basketCount,
  daysLeft,
  goalMet,
  ripeCount,
  seedCount,
} from './state.js';
import {
  PANEL_RECTS,
  PLOT_BY_ID,
  SCARECROW_BUTTON,
  SLEEP_BUTTON,
  SUMMARY,
  ENDED,
  TOOL_BUTTONS,
  basketRows,
  marketLayout,
  regionAt,
  seedCards,
} from './layout.js';
import {
  drawCompostScoop,
  drawCrate,
  drawIcon,
  drawProduce,
  drawScarecrow,
  drawSeedPacket,
  drawTrowel,
  drawWateringCan,
  roundRect,
  sparkle,
} from './art.js';

const HUD = LAYOUT.hud;
const PANEL = LAYOUT.panel;
const TOOLBAR = LAYOUT.toolbar;

function font(ctx, size, weight = '400', family = FONT.body, style = '') {
  const parts = [];
  if (style !== '') parts.push(style);
  parts.push(weight, `${size}px`, family);
  ctx.font = parts.join(' ');
}

function text(ctx, value, x, y, size, colour = PALETTE.cream, options = {}) {
  font(ctx, size, options.weight ?? '400', options.family ?? FONT.body, options.style ?? '');
  ctx.fillStyle = colour;
  ctx.textAlign = options.align ?? 'left';
  ctx.textBaseline = options.baseline ?? 'alphabetic';
  if (options.alpha !== undefined) ctx.globalAlpha = options.alpha;
  const spaced = options.spacing;
  if (spaced === undefined) {
    ctx.fillText(value, x, y);
  } else {
    const chars = [...value];
    const widths = chars.map((char) => ctx.measureText(char).width);
    const total = widths.reduce((sum, w) => sum + w, 0) + spaced * (chars.length - 1);
    let cursor = options.align === 'center' ? x - total / 2 : options.align === 'right' ? x - total : x;
    for (let index = 0; index < chars.length; index += 1) {
      ctx.fillText(chars[index], cursor, y);
      cursor += widths[index] + spaced;
    }
  }
  ctx.globalAlpha = 1;
}

function panelBox(ctx, rect, options = {}) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, options.radius ?? 10);
  if (options.fill !== undefined) {
    ctx.fillStyle = options.fill;
    ctx.fill();
  }
  if (options.stroke !== undefined) {
    ctx.strokeStyle = options.stroke;
    ctx.lineWidth = options.lineWidth ?? 1;
    ctx.stroke();
  }
}

function bar(ctx, x, y, w, h, value, colour, background = 'rgba(255, 232, 194, 0.1)') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = background;
  ctx.fill();
  const filled = Math.max(0, Math.min(1, value)) * w;
  if (filled > 0.5) {
    roundRect(ctx, x, y, Math.max(h, filled), h, h / 2);
    ctx.fillStyle = colour;
    ctx.fill();
  }
}

function hoverOf(state) {
  if (state.pointer === undefined) return { kind: 'none' };
  return regionAt(state, state.pointer.x, state.pointer.y);
}

// ---------------------------------------------------------------- header

function drawCalendar(ctx, state) {
  const cell = LAYOUT.calendar;
  const day = state.day;
  const season = seasonOfDay(day);
  const dryWidth = 6 * cell.cell + 5 * cell.gap;
  const wetX = cell.x + 6 * (cell.cell + cell.gap);

  text(ctx, 'MUSIM KEMARAU', cell.x + dryWidth / 2, 20, 8, season === 'dry' ? PALETTE.gold : PALETTE.dim, {
    align: 'center',
    weight: '700',
    spacing: 1.4,
  });
  text(ctx, 'MUSIM HUJAN', wetX + dryWidth / 2, 20, 8, season === 'wet' ? PALETTE.rain : PALETTE.dim, {
    align: 'center',
    weight: '700',
    spacing: 1.4,
  });
  ctx.fillStyle = 'rgba(240, 180, 90, 0.22)';
  ctx.fillRect(cell.x, 24, dryWidth, 1);
  ctx.fillStyle = 'rgba(143, 183, 212, 0.22)';
  ctx.fillRect(wetX, 24, dryWidth, 1);

  for (let index = 0; index < DAYS_IN_SEASON; index += 1) {
    const number = index + 1;
    const x = cell.x + index * (cell.cell + cell.gap);
    const y = cell.y;
    const past = number < day;
    const now = number === day;
    const rain = state.weather[index] === 'rain';
    const wetSeason = number > 6;

    roundRect(ctx, x, y, cell.cell, cell.h, 7);
    if (now) {
      const glow = ctx.createLinearGradient(x, y, x, y + cell.h);
      glow.addColorStop(0, '#f7c976');
      glow.addColorStop(1, '#dc9a45');
      ctx.fillStyle = glow;
      ctx.fill();
      ctx.strokeStyle = '#ffe6a8';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      ctx.fillStyle = past ? 'rgba(255, 232, 194, 0.045)' : wetSeason ? 'rgba(120, 154, 180, 0.12)' : 'rgba(240, 180, 90, 0.085)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 232, 194, 0.07)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    text(ctx, String(number), x + cell.cell / 2, y + 16, 10, now ? '#2c1d14' : past ? PALETTE.dim : PALETTE.creamSoft, {
      align: 'center',
      weight: '700',
    });
    drawIcon(ctx, rain ? 'rain' : 'sun', x + cell.cell / 2, y + 33, 12, now ? '#3a2618' : rain ? PALETTE.rain : PALETTE.gold);

    if (now) {
      ctx.beginPath();
      ctx.moveTo(x + cell.cell / 2 - 4, y + cell.h + 4);
      ctx.lineTo(x + cell.cell / 2 + 4, y + cell.h + 4);
      ctx.lineTo(x + cell.cell / 2, y + cell.h + 9);
      ctx.closePath();
      ctx.fillStyle = PALETTE.goldBright;
      ctx.fill();
    }
  }
  const nowX = cell.x + (day - 1) * (cell.cell + cell.gap) + cell.cell / 2;
  text(ctx, 'hari ini', nowX, cell.y + cell.h + 20, 8, PALETTE.goldBright, { align: 'center', style: 'italic' });
}

function drawGoal(ctx, state) {
  const goal = LAYOUT.goal;
  const met = goalMet(state);
  text(ctx, 'TARGET PANEN', goal.x, 25, 8, PALETTE.gold, { weight: '700', spacing: 1.6 });
  text(ctx, `${Math.min(state.revenue, state.goal)}`, goal.x, 50, 20, PALETTE.cream, { weight: '700' });
  text(ctx, `/ ${state.goal} koin`, goal.x + 54, 50, 13, PALETTE.muted, { weight: '600' });
  bar(ctx, goal.x, 59, goal.w, 9, state.revenue / state.goal, met ? PALETTE.goldBright : PALETTE.gold);

  const left = daysLeft(state);
  if (met) {
    text(ctx, 'TARGET TERCAPAI', goal.x, 86, 9, PALETTE.goldBright, { weight: '700', spacing: 0.8 });
    text(ctx, 'terus menanam untuk hasil terbaik', goal.x + 112, 86, 8, PALETTE.muted);
  } else {
    text(ctx, `${left} hari lagi`, goal.x, 86, 9, PALETTE.muted, { weight: '600' });
    text(ctx, left === 1 ? 'hari terakhir musim' : 'sebelum musim berganti', goal.x + 54, 86, 8, PALETTE.dim);
  }
}

function drawCoins(ctx, state) {
  const box = LAYOUT.coins;
  drawIcon(ctx, 'coin', box.x + 6, 43, 22, PALETTE.gold);
  text(ctx, String(state.coins), box.x + 26, 49, 23, PALETTE.cream, { weight: '700' });
  text(ctx, 'koin', box.x + 26, 67, 8, PALETTE.muted, { spacing: 1.2 });
}

function drawDayBox(ctx, state) {
  const box = LAYOUT.dayBox;
  const season = SEASONS[seasonOfDay(state.day)];
  text(ctx, 'HARI', box.x, 25, 8, PALETTE.gold, { weight: '700', spacing: 1.6 });
  text(ctx, `${state.day}`, box.x, 51, 22, PALETTE.cream, { weight: '700' });
  text(ctx, `/ ${DAYS_IN_SEASON}`, box.x + 24, 51, 11, PALETTE.muted, { weight: '600' });
  drawIcon(ctx, season.id === 'wet' ? 'rain' : 'sun', box.x + 4, 68, 11, season.colour);
  text(ctx, season.short, box.x + 12, 71, 7, PALETTE.muted, { spacing: 0.4 });
}

function drawHeader(ctx, state) {
  const gradient = ctx.createLinearGradient(0, 0, 0, HUD.h);
  gradient.addColorStop(0, 'rgba(25, 16, 34, 0.98)');
  gradient.addColorStop(1, 'rgba(20, 13, 28, 0.96)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, HUD.w, HUD.h);
  ctx.fillStyle = 'rgba(255, 216, 154, 0.14)';
  ctx.fillRect(0, HUD.h - 1, HUD.w, 1);
  const warm = ctx.createRadialGradient(130, 40, 10, 130, 40, 240);
  warm.addColorStop(0, 'rgba(240, 180, 90, 0.12)');
  warm.addColorStop(1, 'rgba(240, 180, 90, 0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, 320, HUD.h);

  drawIcon(ctx, 'moon', 42, 44, 24, PALETTE.goldBright);
  text(ctx, 'KEBUN SENJA', 62, 50, 25, PALETTE.cream, { family: FONT.serif, weight: '700', spacing: 1.6 });
  text(ctx, 'kebun kecil di senja hari', 64, 68, 9, PALETTE.muted, { style: 'italic', spacing: 0.4 });
  const season = SEASONS[seasonOfDay(state.day)];
  drawIcon(ctx, season.id === 'wet' ? 'rain' : 'sun', 66, 86, 10, season.colour);
  text(ctx, `${season.name} · hari ${season.id === 'dry' ? '1–6' : '7–12'}`, 74, 89, 8, season.colour, {
    weight: '600',
    spacing: 0.5,
  });

  drawCalendar(ctx, state);
  drawGoal(ctx, state);
  drawCoins(ctx, state);
  drawDayBox(ctx, state);
}

// ---------------------------------------------------------------- side panel

function drawSeedCard(ctx, state, card, hover) {
  if (card.tip === true) {
    drawSeasonTip(ctx, state, card.card);
    return;
  }
  const crop = card.crop;
  const selected = state.seedId === crop.id;
  const hovered = hover.kind === 'selectSeed' && hover.cropId === crop.id;
  const buyHover = hover.kind === 'buySeed' && hover.cropId === crop.id;
  const r = card.card;
  panelBox(ctx, r, {
    radius: 8,
    fill: selected ? 'rgba(240, 180, 90, 0.14)' : hovered ? 'rgba(255, 232, 194, 0.075)' : 'rgba(255, 232, 194, 0.045)',
    stroke: selected ? 'rgba(255, 214, 143, 0.7)' : 'rgba(255, 232, 194, 0.07)',
    lineWidth: selected ? 1.4 : 1,
  });
  if (selected) {
    roundRect(ctx, r.x + 1, r.y + 4, 2.5, r.h - 8, 2);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.fill();
  }

  drawSeedPacket(ctx, crop, r.x + 20, r.y + 29);
  text(ctx, crop.name, r.x + 36, r.y + 23, 11.5, PALETTE.cream, { weight: '600' });
  text(ctx, `${crop.days} hari · ${seasonLabel(crop)}`, r.x + 36, r.y + 37, 8, PALETTE.muted);
  const owned = seedCount(state, crop.id);
  text(ctx, owned > 0 ? `×${owned}` : 'habis', r.x + 36, r.y + 49, 8.5, owned > 0 ? PALETTE.goldBright : PALETTE.warn, {
    weight: '700',
  });
  if (crop.season === seasonOfDay(state.day) && crop.season !== 'any') {
    drawIcon(ctx, 'gold', r.x + 62, r.y + 46, 8);
  }

  ctx.fillStyle = 'rgba(255, 232, 194, 0.08)';
  ctx.fillRect(r.x + 118, r.y + 8, 1, r.h - 16);
  ctx.beginPath();
  ctx.arc(r.x + 138, r.y + 21, 11, 0, Math.PI * 2);
  ctx.fillStyle = buyHover ? 'rgba(255, 214, 143, 0.24)' : 'rgba(255, 232, 194, 0.08)';
  ctx.fill();
  ctx.strokeStyle = buyHover ? PALETTE.goldBright : 'rgba(255, 232, 194, 0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, '+', r.x + 138, r.y + 26, 15, PALETTE.cream, { align: 'center', weight: '700' });
  text(ctx, `${crop.cost}`, r.x + 138, r.y + 41, 9, PALETTE.gold, { align: 'center', weight: '700' });
  text(ctx, 'koin', r.x + 138, r.y + 50, 6.5, PALETTE.muted, { align: 'center' });
}

function drawSeasonTip(ctx, state, r) {
  const season = seasonOfDay(state.day);
  panelBox(ctx, r, {
    radius: 8,
    fill: season === 'wet' ? 'rgba(120, 154, 180, 0.14)' : 'rgba(240, 180, 90, 0.12)',
    stroke: season === 'wet' ? 'rgba(143, 183, 212, 0.3)' : 'rgba(240, 180, 90, 0.28)',
  });
  drawIcon(ctx, season === 'wet' ? 'rain' : 'sun', r.x + 17, r.y + 20, 16, season === 'wet' ? PALETTE.rain : PALETTE.gold);
  text(ctx, season === 'wet' ? 'MUSIM HUJAN' : 'MUSIM KEMARAU', r.x + 32, r.y + 18, 7.5, season === 'wet' ? PALETTE.rain : PALETTE.gold, {
    weight: '700',
    spacing: 0.6,
  });
  const loves = CROPS.filter((crop) => crop.season === season)
    .slice(0, 3)
    .map((crop) => crop.name)
    .join(' · ');
  text(ctx, loves, r.x + 10, r.y + 34, 8, PALETTE.creamSoft, { weight: '600' });
  text(ctx, 'panen +50% musim ini', r.x + 10, r.y + 47, 8, PALETTE.goldBright, { style: 'italic' });
}

function drawPanel(ctx, state, hover) {
  const gradient = ctx.createLinearGradient(0, PANEL.y, 0, PANEL.y + PANEL.h);
  gradient.addColorStop(0, 'rgba(31, 21, 41, 0.94)');
  gradient.addColorStop(1, 'rgba(23, 15, 32, 0.96)');
  panelBox(ctx, PANEL, { radius: 14, fill: gradient, stroke: 'rgba(255, 232, 194, 0.1)', lineWidth: 1 });

  text(ctx, 'BIBIT', PANEL_RECTS.seedHeader.x, 140, 9, PALETTE.gold, { weight: '700', spacing: 1.8 });
  text(ctx, 'klik pilih · + beli', PANEL_RECTS.seedHeader.x + 324, 140, 7.5, PALETTE.dim, { align: 'right' });
  for (const card of seedCards()) drawSeedCard(ctx, state, card, hover);

  text(ctx, 'KERANJANG PANEN', PANEL_RECTS.basketHeader.x, 426, 9, PALETTE.gold, { weight: '700', spacing: 1.8 });
  const total = basketCount(state);
  text(ctx, total > 0 ? `${total} hasil` : 'kosong', PANEL_RECTS.basketHeader.x + 324, 426, 7.5, total > 0 ? PALETTE.creamSoft : PALETTE.dim, {
    align: 'right',
  });

  const rows = basketRows(state);
  if (rows.length === 0) {
    drawIcon(ctx, 'basket', PANEL.x + PANEL.w / 2, 474, 24, PALETTE.dim);
    text(ctx, 'Belum ada panen.', PANEL.x + PANEL.w / 2, 506, 10, PALETTE.muted, { align: 'center' });
    text(ctx, 'Tanaman siap panen menunggu tanganmu.', PANEL.x + PANEL.w / 2, 522, 7.5, PALETTE.dim, { align: 'center' });
  }
  for (const row of rows) {
    const hovered = hover.kind === 'sellCrop' && hover.cropId === row.crop.id;
    panelBox(ctx, row.rect, {
      radius: 6,
      fill: hovered ? 'rgba(255, 232, 194, 0.09)' : 'rgba(255, 232, 194, 0.04)',
      stroke: 'rgba(255, 232, 194, 0.06)',
    });
    drawProduce(ctx, row.crop, row.rect.x + 15, row.rect.y + 15, 9);
    text(ctx, row.crop.name, row.rect.x + 28, row.rect.y + 19, 9.5, PALETTE.cream, { weight: '600' });
    text(ctx, `×${row.entry.n}`, row.rect.x + 104, row.rect.y + 19, 8.5, PALETTE.goldBright, { weight: '700' });
    if (row.entry.bonus > 0) {
      drawIcon(ctx, 'gold', row.rect.x + 128, row.rect.y + 14, 8);
      text(ctx, 'bonus', row.rect.x + 136, row.rect.y + 18, 7, PALETTE.goldBright);
    }
    text(ctx, `+${basketValue(state, row.crop.id)} k`, row.rect.x + row.rect.w - 8, row.rect.y + 19, 9, PALETTE.gold, {
      align: 'right',
      weight: '700',
    });
  }

  const value = CROPS.reduce((sum, crop) => sum + basketValue(state, crop.id), 0);
  const sellAll = PANEL_RECTS.sellAll;
  const sellHover = hover.kind === 'sellAll';
  panelBox(ctx, sellAll, {
    radius: 8,
    fill: total > 0 ? (sellHover ? 'rgba(240, 180, 90, 0.28)' : 'rgba(240, 180, 90, 0.16)') : 'rgba(255, 232, 194, 0.04)',
    stroke: total > 0 ? 'rgba(255, 214, 143, 0.4)' : 'rgba(255, 232, 194, 0.08)',
  });
  text(ctx, total > 0 ? `Jual semua  ·  +${value} koin` : 'Jual semua', PANEL.x + PANEL.w / 2, sellAll.y + 22, 10, total > 0 ? PALETTE.goldBright : PALETTE.dim, {
    align: 'center',
    weight: '700',
  });

  const market = PANEL_RECTS.market;
  const marketHover = hover.kind === 'openMarket';
  const marketGradient = ctx.createLinearGradient(market.x, market.y, market.x + market.w, market.y + market.h);
  marketGradient.addColorStop(0, marketHover ? '#8a5a3a' : '#6f452c');
  marketGradient.addColorStop(1, '#4e2f20');
  panelBox(ctx, market, { radius: 9, fill: marketGradient, stroke: 'rgba(255, 214, 143, 0.35)' });
  text(ctx, 'PASAR SENJA', market.x + 16, market.y + 24, 11, PALETTE.cream, { family: FONT.serif, weight: '700', spacing: 1 });
  text(ctx, 'beli bibit · jual panen', market.x + 16, market.y + 34, 7, 'rgba(255, 232, 194, 0.6)');
  roundRect(ctx, market.x + market.w - 34, market.y + 9, 20, 20, 5);
  ctx.fillStyle = 'rgba(255, 232, 194, 0.1)';
  ctx.fill();
  text(ctx, 'M', market.x + market.w - 24, market.y + 24, 9, PALETTE.creamSoft, { align: 'center', weight: '700' });

  text(ctx, '1 2 3 alat · M pasar · T tidur', PANEL.x + PANEL.w / 2, 772, 7.5, PALETTE.dim, { align: 'center', spacing: 0.3 });
}

// ---------------------------------------------------------------- toolbar

function drawToolIcon(ctx, tool, x, y) {
  if (tool === 'hand') drawTrowel(ctx, x, y, 0.72);
  else if (tool === 'water') drawWateringCan(ctx, x, y, 0.62);
  else drawCompostScoop(ctx, x, y, 0.72);
}

function drawToolbar(ctx, state, hover) {
  panelBox(ctx, TOOLBAR, { radius: 14, fill: 'rgba(27, 18, 36, 0.95)', stroke: 'rgba(255, 232, 194, 0.1)' });
  for (const button of TOOL_BUTTONS) {
    const tool = button.tool;
    const selected = state.tool === tool.id;
    const hovered = hover.kind === 'tool' && hover.tool === tool.id;
    const r = button.rect;
    panelBox(ctx, r, {
      radius: 9,
      fill: selected ? 'rgba(240, 180, 90, 0.18)' : hovered ? 'rgba(255, 232, 194, 0.08)' : 'rgba(255, 232, 194, 0.035)',
      stroke: selected ? 'rgba(255, 214, 143, 0.65)' : 'rgba(255, 232, 194, 0.07)',
      lineWidth: selected ? 1.4 : 1,
    });
    drawToolIcon(ctx, tool.id, r.x + 29, r.y + 36);
    text(ctx, tool.name, r.x + 56, r.y + 26, 11.5, selected ? PALETTE.cream : PALETTE.creamSoft, { weight: '600' });
    text(ctx, tool.blurb, r.x + 56, r.y + 40, 7.5, PALETTE.muted);
    const badge = { hand: 'TANGAN', water: `${state.water}/${state.waterCapacity}`, compost: `${state.compost} karung` }[tool.id];
    text(ctx, badge, r.x + 56, r.y + 55, 8, tool.id === 'water' && state.water === 0 ? PALETTE.warn : PALETTE.gold, {
      weight: '700',
    });
    roundRect(ctx, r.x + r.w - 27, r.y + 7, 20, 17, 5);
    ctx.fillStyle = 'rgba(255, 232, 194, 0.08)';
    ctx.fill();
    text(ctx, tool.key, r.x + r.w - 17, r.y + 20, 8.5, PALETTE.muted, { align: 'center', weight: '700' });
  }

  const scare = SCARECROW_BUTTON;
  const scareHover = hover.kind === 'scarecrow';
  panelBox(ctx, scare, {
    radius: 9,
    fill: state.scarecrow ? 'rgba(111, 158, 90, 0.15)' : scareHover ? 'rgba(255, 232, 194, 0.08)' : 'rgba(255, 232, 194, 0.035)',
    stroke: state.scarecrow ? 'rgba(143, 200, 106, 0.4)' : 'rgba(255, 232, 194, 0.07)',
  });
  ctx.save();
  ctx.translate(scare.x + 30, scare.y + 59);
  ctx.scale(0.36, 0.36);
  drawScarecrow(ctx, 0, 0);
  ctx.restore();
  text(ctx, 'Orang-orangan', scare.x + 54, scare.y + 25, 10.5, PALETTE.creamSoft, { weight: '600' });
  text(ctx, state.scarecrow ? 'berdiri menjaga bedeng' : 'usir siput · -70%', scare.x + 54, scare.y + 40, 7.5, PALETTE.muted);
  text(ctx, state.scarecrow ? 'TERPASANG' : `${GAME.scarecrowCost} koin`, scare.x + 54, scare.y + 55, 8, state.scarecrow ? PALETTE.greenLight : PALETTE.gold, {
    weight: '700',
  });

  // Two small facts between the scarecrow and the sleep button.
  const sx = scare.x + scare.w + 18;
  text(ctx, 'SIAP', sx, TOOLBAR.y + 29, 7, PALETTE.dim, { weight: '700', spacing: 1 });
  text(ctx, String(ripeCount(state)), sx, TOOLBAR.y + 48, 16, PALETTE.goldBright, { weight: '700' });
  text(ctx, 'panen', sx, TOOLBAR.y + 59, 6.5, PALETTE.dim);
  text(ctx, 'KERANJANG', sx + 48, TOOLBAR.y + 29, 7, PALETTE.dim, { weight: '700', spacing: 0.8 });
  text(ctx, String(basketCount(state)), sx + 48, TOOLBAR.y + 48, 16, PALETTE.cream, { weight: '700' });
  text(ctx, 'hasil', sx + 48, TOOLBAR.y + 59, 6.5, PALETTE.dim);

  const sleep = SLEEP_BUTTON;
  const sleepHover = hover.kind === 'sleep';
  const sleepGradient = ctx.createLinearGradient(sleep.x, sleep.y, sleep.x, sleep.y + sleep.h);
  sleepGradient.addColorStop(0, sleepHover ? '#ffd68f' : '#f3c377');
  sleepGradient.addColorStop(1, sleepHover ? '#e9a84c' : '#d79a45');
  panelBox(ctx, sleep, { radius: 9, fill: sleepGradient, stroke: 'rgba(255, 240, 200, 0.6)' });
  drawIcon(ctx, 'moon', sleep.x + 28, sleep.y + 33, 24, '#3c2718');
  text(ctx, 'Tidur', sleep.x + 50, sleep.y + 30, 15, '#2e1c12', { family: FONT.serif, weight: '700' });
  text(ctx, `Akhiri hari ${state.day}`, sleep.x + 50, sleep.y + 45, 8, '#5b3b22', { weight: '600' });
  text(ctx, 'isi air · besok pagi', sleep.x + 50, sleep.y + 56, 6.5, 'rgba(70, 44, 24, 0.75)');
  roundRect(ctx, sleep.x + sleep.w - 44, sleep.y + 8, 22, 18, 5);
  ctx.fillStyle = 'rgba(46, 28, 18, 0.16)';
  ctx.fill();
  text(ctx, 'T', sleep.x + sleep.w - 33, sleep.y + 21, 8.5, '#3b2416', { align: 'center', weight: '700' });
}

function drawMessageBar(ctx, state) {
  const barRect = LAYOUT.message;
  panelBox(ctx, barRect, { radius: 8, fill: 'rgba(23, 15, 30, 0.92)', stroke: 'rgba(255, 232, 194, 0.08)' });
  ctx.fillStyle = state.toast.tone === 'warn' ? PALETTE.warn : state.toast.tone === 'bonus' ? PALETTE.goldBright : state.toast.tone === 'good' ? PALETTE.greenLight : PALETTE.gold;
  ctx.fillRect(barRect.x + 1, barRect.y + 8, 3, barRect.h - 16);
  drawIcon(ctx, state.toast.tone === 'warn' ? 'snail' : 'leaf', barRect.x + 20, barRect.y + 19, 13);
  text(ctx, state.toast.text, barRect.x + 34, barRect.y + 24, 10, state.toast.tone === 'warn' ? '#f1c2ab' : PALETTE.creamSoft);
  text(ctx, 'klik petak untuk bekerja', barRect.x + barRect.w - 12, barRect.y + 24, 7.5, PALETTE.dim, { align: 'right' });
}

function drawTooltip(ctx, state) {
  if (state.hoverPlot === null || state.phase !== 'play') return;
  const rect = PLOT_BY_ID[state.hoverPlot];
  if (rect === undefined) return;
  const plot = state.plots.find((p) => p.id === state.hoverPlot);
  if (plot === undefined) return;
  const crop = plot.crop === null ? null : CROP_BY_ID[plot.crop];
  const w = 214;
  const h = crop === null ? 92 : plot.pest ? 118 : 112;
  let x = rect.x + rect.w / 2 - w / 2;
  x = Math.max(32, Math.min(LAYOUT.garden.x + LAYOUT.garden.w - w - 12, x));
  let y = rect.y - h - 12;
  if (y < 118) y = rect.y + rect.h + 10;
  const accent = crop === null ? PALETTE.dim : plot.growth >= 1 ? PALETTE.goldBright : crop.leaf;

  panelBox(ctx, { x, y, w, h }, { radius: 9, fill: 'rgba(22, 14, 31, 0.97)', stroke: 'rgba(255, 232, 194, 0.16)' });
  ctx.beginPath();
  const anchor = Math.max(x + 16, Math.min(x + w - 16, rect.x + rect.w / 2));
  if (y > rect.y) {
    ctx.moveTo(anchor - 6, y);
    ctx.lineTo(anchor + 6, y);
    ctx.lineTo(anchor, y - 6);
  } else {
    ctx.moveTo(anchor - 6, y + h);
    ctx.lineTo(anchor + 6, y + h);
    ctx.lineTo(anchor, y + h + 6);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(22, 14, 31, 0.97)';
  ctx.fill();

  if (crop === null) {
    text(ctx, 'Petak kosong', x + 12, y + 22, 11.5, PALETTE.cream, { weight: '700' });
    const seed = CROP_BY_ID[state.seedId];
    text(ctx, `Bibit: ${seed.name} ×${seedCount(state, seed.id)}`, x + 12, y + 38, 8.5, PALETTE.gold);
    text(ctx, 'Klik dengan tangan untuk menanam.', x + 12, y + 54, 8, PALETTE.muted);
    bar(ctx, x + 12, y + 65, 188, 5, plot.moisture / 100, PALETTE.water);
    text(ctx, `air ${Math.round(plot.moisture)}% · tanah ${Math.round(plot.fertility)}%`, x + 12, y + 84, 7.5, PALETTE.dim);
    return;
  }

  text(ctx, crop.name, x + 12, y + 21, 11.5, PALETTE.cream, { weight: '700' });
  const stageName = plot.growth >= 1 ? 'Siap panen' : STAGE_NAMES[stageOf(plot.growth)];
  text(ctx, stageName, x + w - 12, y + 21, 8, accent, { align: 'right', weight: '700' });
  const season = seasonOfDay(state.day);
  const bonus = crop.season === season && crop.season !== 'any';
  text(ctx, `${crop.days} hari · ${seasonLabel(crop)} · ${crop.price} koin${bonus ? ' +50%' : ''}`, x + 12, y + 35, 7.5, bonus ? PALETTE.gold : PALETTE.muted);
  bar(ctx, x + 12, y + 45, 96, 5, plot.moisture / 100, PALETTE.water);
  text(ctx, `air ${Math.round(plot.moisture)}%`, x + 112, y + 50, 7.5, PALETTE.muted);
  bar(ctx, x + 12, y + 57, 96, 5, plot.fertility / 100, PALETTE.greenLight);
  text(ctx, `tanah ${Math.round(plot.fertility)}%`, x + 112, y + 62, 7.5, PALETTE.muted);
  const progress = Math.min(1, plot.growth);
  bar(ctx, x + 12, y + 69, 188, 4, progress, accent, 'rgba(255,232,194,0.08)');
  if (plot.pest) {
    text(ctx, 'Siput! Klik untuk membuangnya.', x + 12, y + 91, 8.5, PALETTE.warn, { weight: '600' });
    text(ctx, 'Siput memperlambat pertumbuhan.', x + 12, y + 104, 7.5, PALETTE.dim);
  } else if (plot.growth >= 1) {
    text(ctx, `Klik untuk panen · jual ${crop.price} koin`, x + 12, y + 91, 8.5, PALETTE.goldBright, { weight: '600' });
    if (bonus) text(ctx, 'Bonus musim +50% saat dijual!', x + 12, y + 104, 7.5, PALETTE.gold);
    else text(ctx, 'Panen masuk keranjang, jual di pasar.', x + 12, y + 104, 7.5, PALETTE.dim);
  } else {
    text(ctx, plot.moisture < 30 ? 'Tanah kering — siram dengan penyiram.' : plot.fertility < 40 ? 'Tanah lelah — beri kompos.' : 'Tumbuh tenang menuju panen.', x + 12, y + 91, 8, plot.moisture < 30 ? PALETTE.warn : PALETTE.muted);
    if (plot.plantedDay > 0) text(ctx, `Ditanam hari ${plot.plantedDay}`, x + w - 12, y + 104, 7, PALETTE.dim, { align: 'right' });
  }
}

// ---------------------------------------------------------------- tool at the pointer

export function drawCursor(ctx, state, time) {
  if (state.phase !== 'play') return;
  const x = state.pointer.x;
  const y = state.pointer.y;
  const hover = hoverOf(state);
  if (state.tool === 'water') {
    // The spout sits on the pointer, so the can tips toward whatever is being watered.
    drawWateringCan(ctx, x + 38, y + 11, 0.92);
    if (hover.kind === 'plot') {
      // A short arc of water from the rose to the soil, with droplets sliding down it.
      const endX = x + 7;
      const endY = y + 48;
      ctx.beginPath();
      ctx.moveTo(x - 1, y + 2);
      ctx.quadraticCurveTo(x - 8, y + 26, endX, endY);
      ctx.strokeStyle = 'rgba(143, 212, 226, 0.32)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      for (let index = 0; index < 6; index += 1) {
        const t = (time * 0.9 + index / 6) % 1;
        const cx = (1 - t) * (1 - t) * (x - 1) + 2 * (1 - t) * t * (x - 8) + t * t * endX;
        const cy = (1 - t) * (1 - t) * (y + 2) + 2 * (1 - t) * t * (y + 26) + t * t * endY;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 2.4, 3.6, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(158, 224, 238, ${0.9 - t * 0.55})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx - 0.6, cy - 0.8, 0.7, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245, 255, 255, 0.8)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(endX, endY + 3, 12, 3, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(143, 212, 226, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  } else if (state.tool === 'compost') {
    drawCompostScoop(ctx, x + 7, y + 6, 0.85);
  } else {
    drawTrowel(ctx, x + 5, y + 6, 0.82);
  }
}

// ---------------------------------------------------------------- market

function drawMarket(ctx, state) {
  const market = marketLayout(state);
  const panel = market.panel;
  ctx.fillStyle = 'rgba(10, 6, 15, 0.74)';
  ctx.fillRect(0, 0, 1440, 810);

  const backdrop = ctx.createLinearGradient(0, panel.y, 0, panel.y + panel.h);
  backdrop.addColorStop(0, '#2b1b33');
  backdrop.addColorStop(1, '#1c1424');
  panelBox(ctx, panel, { radius: 18, fill: backdrop, stroke: 'rgba(255, 214, 143, 0.35)', lineWidth: 1.5 });

  // Striped awning with a scalloped hem.
  ctx.save();
  roundRect(ctx, panel.x, panel.y, panel.w, 88, 18);
  ctx.clip();
  const stripe = 52;
  for (let index = 0; index * stripe < panel.w; index += 1) {
    ctx.fillStyle = index % 2 === 0 ? '#a94b39' : '#f1d7ae';
    ctx.fillRect(panel.x + index * stripe, panel.y, stripe, 76);
  }
  ctx.fillStyle = 'rgba(30, 18, 22, 0.2)';
  ctx.fillRect(panel.x, panel.y + 60, panel.w, 16);
  ctx.restore();
  for (let index = 0; index * 52 < panel.w; index += 1) {
    ctx.beginPath();
    ctx.arc(panel.x + index * 52 + 26, panel.y + 76, 26, 0, Math.PI);
    ctx.fillStyle = index % 2 === 0 ? '#a94b39' : '#f1d7ae';
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(panel.x, panel.y + 76, panel.w, 4);

  // Hanging lanterns at the corners of the stall.
  for (const lx of [panel.x + 70, panel.x + panel.w - 70]) {
    ctx.strokeStyle = '#4a3320';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(lx, panel.y + 8);
    ctx.lineTo(lx, panel.y + 24);
    ctx.stroke();
    roundRect(ctx, lx - 8, panel.y + 24, 16, 22, 5);
    ctx.fillStyle = 'rgba(255, 186, 100, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 90, 40, 0.8)';
    ctx.stroke();
  }

  // A dark hanging sign over the awning keeps the stall's name legible against the stripes.
  const sign = { x: 470, y: panel.y + 32, w: 500, h: 62 };
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  panelBox(ctx, sign, { radius: 8, fill: 'rgba(25, 15, 28, 0.9)', stroke: 'rgba(255, 214, 143, 0.4)', lineWidth: 1.2 });
  ctx.restore();
  for (const rx of [sign.x + 26, sign.x + sign.w - 26]) {
    ctx.strokeStyle = '#f1d7ae';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(rx, panel.y + 8);
    ctx.lineTo(rx, sign.y + 2);
    ctx.stroke();
  }
  text(ctx, 'PASAR SENJA', 720, sign.y + 34, 26, PALETTE.cream, { align: 'center', family: FONT.serif, weight: '700', spacing: 2.4 });
  text(ctx, 'bibit, panen, dan kabar musim', 720, sign.y + 51, 9, 'rgba(255, 236, 204, 0.9)', { align: 'center', style: 'italic', spacing: 0.8 });

  const season = SEASONS[seasonOfDay(state.day)];
  text(
    ctx,
    `${season.name.toUpperCase()} · ${CROPS.filter((crop) => crop.season === season.id).map((crop) => crop.name).join(', ')} PANEN +50%`,
    276,
    208,
    8.5,
    season.colour,
    { weight: '700', spacing: 0.7 },
  );
  text(ctx, 'harga panen terkunci saat dipetik', 1176, 208, 7.5, PALETTE.dim, { align: 'right' });

  const hover = hoverOf(state);
  for (const row of market.rows) {
    const crop = row.crop;
    const r = row.rect;
    const affordable = state.coins >= crop.cost;
    const buyHover = hover.kind === 'marketBuy' && hover.cropId === crop.id;
    const sellHover = hover.kind === 'marketSell' && hover.cropId === crop.id;
    panelBox(ctx, r, { radius: 9, fill: 'rgba(255, 232, 194, 0.045)', stroke: 'rgba(255, 232, 194, 0.09)' });
    drawProduce(ctx, crop, r.x + 30, r.y + 38, 17);
    text(ctx, crop.name, r.x + 58, r.y + 27, 13, PALETTE.cream, { weight: '600' });
    text(ctx, `${crop.days} hari · ${seasonLabel(crop)} · ${crop.price} koin/panen`, r.x + 58, r.y + 43, 8, PALETTE.muted);
    if (crop.season === season.id && crop.season !== 'any') {
      text(ctx, '+50% SEKARANG', r.x + r.w - 12, r.y + 22, 7, PALETTE.goldBright, { align: 'right', weight: '700', spacing: 0.5 });
    }
    text(ctx, `punya bibit ×${seedCount(state, crop.id)}`, r.x + 58, r.y + 54, 7.5, PALETTE.dim);

    // Buy button.
    panelBox(ctx, row.buy, {
      radius: 6,
      fill: affordable ? (buyHover ? 'rgba(240, 180, 90, 0.32)' : 'rgba(240, 180, 90, 0.16)') : 'rgba(255, 232, 194, 0.04)',
      stroke: affordable ? 'rgba(255, 214, 143, 0.38)' : 'rgba(255, 232, 194, 0.08)',
    });
    text(ctx, `Beli bibit · ${crop.cost} k`, row.buy.x + row.buy.w / 2, row.buy.y + 18, 8.5, affordable ? PALETTE.goldBright : PALETTE.dim, {
      align: 'center',
      weight: '700',
    });

    // Sell button.
    const has = row.entry.n > 0;
    const value = basketValue(state, crop.id);
    panelBox(ctx, row.sell, {
      radius: 6,
      fill: has ? (sellHover ? 'rgba(143, 200, 106, 0.28)' : 'rgba(143, 200, 106, 0.14)') : 'rgba(255, 232, 194, 0.04)',
      stroke: has ? 'rgba(143, 200, 106, 0.36)' : 'rgba(255, 232, 194, 0.08)',
    });
    text(ctx, has ? `Jual ×${row.entry.n} · +${value} k` : 'Belum ada panen', row.sell.x + row.sell.w / 2, row.sell.y + 18, 8.5, has ? PALETTE.greenLight : PALETTE.dim, {
      align: 'center',
      weight: '700',
    });
    if (row.entry.bonus > 0) {
      drawIcon(ctx, 'gold', row.sell.x + 10, row.sell.y + 14, 8);
    }
  }

  // A small crate of produce beside the footer; the right side is left to the close button.
  drawCrate(ctx, panel.x + 24, panel.y + panel.h - 66, 54, 34);
  drawProduce(ctx, CROPS[0], panel.x + 42, panel.y + panel.h - 58, 9);
  drawProduce(ctx, CROPS[3], panel.x + 60, panel.y + panel.h - 58, 9);

  drawIcon(ctx, 'coin', panel.x + 116, panel.y + panel.h - 38, 18, PALETTE.gold);
  text(ctx, String(state.coins), panel.x + 130, panel.y + panel.h - 32, 16, PALETTE.cream, { weight: '700' });
  text(ctx, 'koin di dompet', panel.x + 130, panel.y + panel.h - 20, 7, PALETTE.dim);
  text(ctx, `Pendapatan ${state.revenue} / ${state.goal} koin`, 720, panel.y + panel.h - 32, 9, PALETTE.muted, { align: 'center' });
  text(ctx, 'Tekan M atau Esc untuk kembali ke kebun', 720, panel.y + panel.h - 18, 7, PALETTE.dim, { align: 'center' });

  const close = market.footerClose;
  panelBox(ctx, close, {
    radius: 8,
    fill: hover.kind === 'closeMarket' ? 'rgba(240, 180, 90, 0.24)' : 'rgba(240, 180, 90, 0.13)',
    stroke: 'rgba(255, 214, 143, 0.34)',
  });
  text(ctx, 'Tutup pasar', close.x + close.w / 2, close.y + 24, 10, PALETTE.goldBright, { align: 'center', weight: '700' });

  const xButton = market.close;
  ctx.beginPath();
  ctx.arc(xButton.x + 15, xButton.y + 15, 15, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(18, 11, 22, 0.55)';
  ctx.fill();
  drawIcon(ctx, 'close', xButton.x + 15, xButton.y + 15, 14, PALETTE.cream);
}

// ---------------------------------------------------------------- night summary

function drawDim(ctx, fromY, alpha = 0.74) {
  ctx.fillStyle = `rgba(9, 6, 14, ${alpha})`;
  ctx.fillRect(0, fromY, 1440, 810 - fromY);
}

/** Amber and green fireflies drifting over the night garden, painted above the dimmer. */
function drawNightFlies(ctx, time) {
  // They keep to the garden's edges, clear of the card and the side panel.
  const spots = [
    [70, 156], [178, 300], [292, 226], [86, 470], [224, 566], [330, 686],
    [120, 742], [430, 690], [590, 726], [760, 700], [948, 676], [356, 146],
    [520, 150], [882, 142],
  ];
  for (let index = 0; index < spots.length; index += 1) {
    const base = spots[index];
    const x = base[0] + Math.sin(time * 0.4 + index * 1.3) * 14;
    const y = base[1] + Math.cos(time * 0.33 + index) * 18;
    const pulse = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.1 + index * 1.7));
    const size = 8 + (index % 4) * 3.2;
    const green = index % 5 === 0;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, size);
    glow.addColorStop(0, green ? `rgba(196, 244, 158, ${0.85 * pulse})` : `rgba(255, 236, 158, ${0.85 * pulse})`);
    glow.addColorStop(0.3, green ? 'rgba(150, 210, 120, 0.24)' : 'rgba(255, 208, 110, 0.24)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = green ? '#ecffda' : '#fff6cd';
    ctx.fill();
  }
}

function drawSummary(ctx, state, time) {
  drawDim(ctx, HUD.h, 0.62);
  drawNightFlies(ctx, time);
  // Stars over the night garden.
  for (let index = 0; index < 34; index += 1) {
    const x = 30 + ((index * 97.3) % 1380);
    const y = 120 + ((index * 61.7) % 640);
    const twinkle = 0.25 + 0.5 * Math.abs(Math.sin(index * 1.7 + state.summary.day));
    sparkle(ctx, x, y, 1.5 + (index % 3), twinkle * 0.5, '#ffe8c2');
  }

  const summary = state.summary;
  const card = SUMMARY.card;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  panelBox(ctx, card, { radius: 16, fill: '#23172f', stroke: 'rgba(255, 214, 143, 0.28)', lineWidth: 1.2 });
  ctx.restore();
  const top = ctx.createLinearGradient(0, card.y, 0, card.y + 90);
  top.addColorStop(0, 'rgba(240, 180, 90, 0.16)');
  top.addColorStop(1, 'rgba(240, 180, 90, 0)');
  ctx.fillStyle = top;
  ctx.fillRect(card.x + 1, card.y + 1, card.w - 2, 100);

  drawIcon(ctx, 'moon', card.x + card.w / 2, card.y + 40, 30, PALETTE.goldBright);
  text(ctx, `Hari ${summary.day} selesai`, card.x + card.w / 2, card.y + 78, 26, PALETTE.cream, {
    align: 'center',
    family: FONT.serif,
    weight: '700',
    spacing: 0.8,
  });
  text(
    ctx,
    summary.over ? 'Malam terakhir musim ini' : `${summary.season.name} · malam menuju hari ${summary.nextDay}`,
    card.x + card.w / 2,
    card.y + 96,
    8,
    PALETTE.muted,
    { align: 'center', spacing: 0.8 },
  );

  const lines = summary.lines.slice(0, 7);
  let ly = card.y + 138;
  for (const line of lines) {
    drawIcon(ctx, line.icon, card.x + 46, ly - 4, 15, line.icon === 'snail' ? PALETTE.snail : line.icon === 'rain' ? PALETTE.rain : line.icon === 'gold' ? PALETTE.goldBright : PALETTE.greenLight);
    text(ctx, line.text, card.x + 66, ly, 10.5, PALETTE.creamSoft);
    ly += 29;
  }
  if (lines.length === 0) {
    text(ctx, 'Kebun tenang sepanjang malam.', card.x + card.w / 2, card.y + 150, 11, PALETTE.muted, { align: 'center', style: 'italic' });
  }

  // Goal progress at the bottom of the card.
  const barY = card.y + 330;
  text(ctx, 'PENDAPATAN MUSIM', card.x + 40, barY, 8, PALETTE.gold, { weight: '700', spacing: 1.4 });
  text(ctx, `${summary.revenue} / ${summary.goal} koin`, card.x + card.w - 40, barY, 9, summary.goalMet ? PALETTE.goldBright : PALETTE.creamSoft, {
    align: 'right',
    weight: '700',
  });
  bar(ctx, card.x + 40, barY + 10, card.w - 80, 9, summary.revenue / summary.goal, summary.goalMet ? PALETTE.goldBright : PALETTE.gold);
  if (summary.goalMet) {
    text(ctx, 'Target tercapai — panen tetap berharga sampai hari terakhir.', card.x + 40, barY + 32, 7.5, PALETTE.goldBright);
  } else {
    text(
      ctx,
      summary.over ? 'Musim berakhir sebelum target tercapai.' : 'Masih ada waktu: tanam yang cepat, jaga air dan tanah.',
      card.x + 40,
      barY + 32,
      7.5,
      PALETTE.muted,
    );
  }

  const button = SUMMARY.button;
  const hover = hoverOf(state);
  const buttonHover = hover.kind === 'nextDay';
  const gradient = ctx.createLinearGradient(button.x, button.y, button.x, button.y + button.h);
  gradient.addColorStop(0, buttonHover ? '#ffd68f' : '#f3c377');
  gradient.addColorStop(1, '#d79a45');
  panelBox(ctx, button, { radius: 9, fill: gradient, stroke: 'rgba(255, 240, 200, 0.55)' });
  const label = summary.over ? 'Lihat hasil musim' : `Lanjut ke hari ${summary.nextDay}`;
  text(ctx, label, button.x + button.w / 2, button.y + 28, 12, '#2e1c12', { align: 'center', weight: '700', spacing: 0.4 });
  drawIcon(ctx, 'sun', button.x + 24, button.y + 23, 14, '#3b2416');
  text(ctx, 'klik / Space', button.x + button.w - 20, button.y + 27, 7, '#6b4526', { align: 'right' });
}

// ---------------------------------------------------------------- season end

function drawEnded(ctx, state) {
  drawDim(ctx, 0, 0.84);
  const card = ENDED.card;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  panelBox(ctx, card, { radius: 18, fill: '#22162e', stroke: 'rgba(255, 214, 143, 0.3)', lineWidth: 1.2 });
  ctx.restore();

  const win = state.revenue >= state.goal;
  drawIcon(ctx, win ? 'gold' : 'moon', card.x + card.w / 2, card.y + 46, 38, win ? PALETTE.goldBright : PALETTE.creamSoft);
  text(ctx, 'MUSIM BERAKHIR', card.x + card.w / 2, card.y + 88, 10, PALETTE.gold, { align: 'center', weight: '700', spacing: 2.4 });
  text(ctx, win ? 'Kebunmu berbuah!' : 'Musim ini belum cukup', card.x + card.w / 2, card.y + 120, 27, PALETTE.cream, {
    align: 'center',
    family: FONT.serif,
    weight: '700',
  });
  text(
    ctx,
    win ? 'Target panen tercapai sebelum senja terakhir.' : 'Tanah sudah istirahat, bibit bisa dicoba lagi.',
    card.x + card.w / 2,
    card.y + 140,
    9,
    PALETTE.muted,
    { align: 'center' },
  );

  text(ctx, `${state.revenue}`, card.x + card.w / 2, card.y + 196, 40, win ? PALETTE.goldBright : PALETTE.creamSoft, {
    align: 'center',
    family: FONT.serif,
    weight: '700',
  });
  text(ctx, `dari ${state.goal} koin target panen`, card.x + card.w / 2, card.y + 216, 9, PALETTE.muted, { align: 'center' });
  bar(ctx, card.x + 130, card.y + 228, card.w - 260, 10, state.revenue / state.goal, win ? PALETTE.goldBright : PALETTE.gold);

  const stats = [
    ['Panen', `${state.stats.harvested} hasil`],
    ['Terjual', `${state.stats.sold} hasil`],
    ['Ditanam', `${state.stats.planted} bibit`],
    ['Siput diusir', `${state.stats.snails}`],
    ['Kompos dipakai', `${state.stats.composted}`],
    ['Sisa koin', `${state.coins}`],
  ];
  const startX = card.x + 70;
  stats.forEach(([label, value], index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const x = startX + col * 178;
    const y = card.y + 258 + row * 38;
    text(ctx, label.toUpperCase(), x, y, 7, PALETTE.dim, { weight: '700', spacing: 1.1 });
    text(ctx, value, x, y + 17, 12, PALETTE.cream, { weight: '600' });
  });

  const button = ENDED.button;
  const hover = hoverOf(state);
  const gradient = ctx.createLinearGradient(button.x, button.y, button.x, button.y + button.h);
  gradient.addColorStop(0, hover.kind === 'restart' ? '#ffd68f' : '#f3c377');
  gradient.addColorStop(1, '#d79a45');
  panelBox(ctx, button, { radius: 9, fill: gradient, stroke: 'rgba(255, 240, 200, 0.55)' });
  text(ctx, 'Tanam lagi', button.x + button.w / 2, button.y + 28, 13, '#2e1c12', { align: 'center', weight: '700', spacing: 0.5 });
  text(ctx, 'R', button.x + button.w - 22, button.y + 27, 8, '#6b4526', { align: 'right', weight: '700' });
  drawIcon(ctx, 'sprout', button.x + 24, button.y + 23, 15, '#3b2416');
}

// ---------------------------------------------------------------- composition

export function drawHud(ctx, state, time) {
  drawHeader(ctx, state);
  drawMessageBar(ctx, state);
  const hover = hoverOf(state);
  drawPanel(ctx, state, hover);
  drawToolbar(ctx, state, hover);
  drawTooltip(ctx, state);
  if (state.phase === 'market') drawMarket(ctx, state);
  if (state.phase === 'summary') drawSummary(ctx, state, time);
  if (state.phase === 'ended') drawEnded(ctx, state);
}

export { drawMarket, drawSummary, drawEnded };
