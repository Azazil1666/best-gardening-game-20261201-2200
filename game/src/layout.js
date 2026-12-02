// One description of where everything on the stage sits, used by both the renderer (to paint it)
// and control.js (to hit-test it): the plots of the four beds, the seed cards, the basket, the
// toolbar, and the three overlays. No painting and no rules live here.
import { BED, BEDS, LAYOUT, PLOT, TOOLS } from './config.js';
import { CROPS } from './crops.js';

const inside = (rect, x, y) => x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;

// ---------------------------------------------------------------- beds

/** One rectangle per plot, in plot id order, built once from the bed geometry. */
export const PLOT_RECTS = [];
for (const bed of BEDS) {
  const bedIndex = BEDS.indexOf(bed);
  for (let row = 0; row < BED.rows; row += 1) {
    for (let col = 0; col < BED.cols; col += 1) {
      PLOT_RECTS.push({
        id: `p${bedIndex}-${row}-${col}`,
        bed: bedIndex,
        row,
        col,
        x: bed.x + BED.pad + col * (PLOT.width + PLOT.gap),
        y: bed.y + BED.pad + row * (PLOT.height + PLOT.gap),
        w: PLOT.width,
        h: PLOT.height,
      });
    }
  }
}
export const PLOT_BY_ID = Object.fromEntries(PLOT_RECTS.map((rect) => [rect.id, rect]));
export const BED_RECTS = BEDS.map((bed) => ({ x: bed.x, y: bed.y, w: BED.width, h: BED.height }));

/** The plot under a point, or null. */
export function plotRectAt(x, y) {
  for (const rect of PLOT_RECTS) if (inside(rect, x, y)) return rect;
  return null;
}

// ---------------------------------------------------------------- the side panel

const PANEL = LAYOUT.panel;
const PAD = 18;
const CARD = { w: 158, h: 56, gapX: 8, gapY: 6, top: 154 };
const BASKET = { top: 438, h: 30, gap: 3 };

/** The eight seed slots: the seven crops, then a season tip. */
export function seedCards() {
  const cards = CROPS.map((crop, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = PANEL.x + PAD + col * (CARD.w + CARD.gapX);
    const y = CARD.top + row * (CARD.h + CARD.gapY);
    return {
      crop,
      card: { x, y, w: CARD.w, h: CARD.h },
      select: { x, y, w: CARD.w - 40, h: CARD.h },
      buy: { x: x + CARD.w - 40, y, w: 40, h: CARD.h },
    };
  });
  const x = PANEL.x + PAD + CARD.w + CARD.gapX;
  const y = CARD.top + 3 * (CARD.h + CARD.gapY);
  cards.push({ tip: true, card: { x, y, w: CARD.w, h: CARD.h } });
  return cards;
}

/** The basket's rows: only crops with something in the basket, in crop order. */
export function basketRows(state) {
  const rows = [];
  CROPS.forEach((crop) => {
    const entry = state.basket[crop.id];
    if (entry === undefined || entry.n === 0) return;
    const y = BASKET.top + rows.length * (BASKET.h + BASKET.gap);
    rows.push({
      crop,
      entry,
      rect: { x: PANEL.x + PAD, y, w: PANEL.w - PAD * 2, h: BASKET.h },
    });
  });
  return rows;
}

export const PANEL_RECTS = {
  seedHeader: { x: PANEL.x + PAD, y: 124, w: 324, h: 24 },
  basketHeader: { x: PANEL.x + PAD, y: 410, w: 324, h: 24 },
  sellAll: { x: PANEL.x + PAD, y: 672, w: 324, h: 34 },
  market: { x: PANEL.x + PAD, y: 712, w: 324, h: 38 },
  hint: { x: PANEL.x + PAD, y: 758, w: 324, h: 22 },
};

// ---------------------------------------------------------------- the toolbar

const TOOLBAR = LAYOUT.toolbar;
const TOOL_BUTTON = { w: 150, h: 66, gap: 10 };

export const TOOL_BUTTONS = TOOLS.map((tool, index) => ({
  tool,
  rect: {
    x: TOOLBAR.x + 12 + index * (TOOL_BUTTON.w + TOOL_BUTTON.gap),
    y: TOOLBAR.y + 12,
    w: TOOL_BUTTON.w,
    h: TOOL_BUTTON.h,
  },
}));

export const SCARECROW_BUTTON = { x: TOOLBAR.x + 502, y: TOOLBAR.y + 12, w: 180, h: 66 };
export const SLEEP_BUTTON = { x: TOOLBAR.x + 798, y: TOOLBAR.y + 12, w: 210, h: 66 };

// ---------------------------------------------------------------- market overlay

const MARKET = { x: 252, y: 96, w: 936, h: 618, awning: 88, pad: 24 };
const MARKET_BLOCK = { w: 440, h: 100, gapX: 20, gapY: 8, top: 216 };

/** The market's crop blocks, its buttons and its close button. */
export function marketLayout(state) {
  const rows = CROPS.map((crop, index) => {
    const col = index < 4 ? 0 : 1;
    const row = index < 4 ? index : index - 4;
    const x = MARKET.x + MARKET.pad + col * (MARKET_BLOCK.w + MARKET_BLOCK.gapX);
    const y = MARKET_BLOCK.top + row * (MARKET_BLOCK.h + MARKET_BLOCK.gapY);
    const entry = state.basket[crop.id] ?? { n: 0, bonus: 0 };
    return {
      crop,
      entry,
      rect: { x, y, w: MARKET_BLOCK.w, h: MARKET_BLOCK.h },
      buy: { x: x + 62, y: y + 62, w: 160, h: 28 },
      sell: { x: x + 232, y: y + 62, w: 188, h: 28 },
    };
  });
  return {
    panel: { x: MARKET.x, y: MARKET.y, w: MARKET.w, h: MARKET.h },
    awning: { x: MARKET.x, y: MARKET.y, w: MARKET.w, h: MARKET.awning },
    close: { x: MARKET.x + MARKET.w - 44, y: MARKET.y + 14, w: 30, h: 30 },
    footerClose: { x: MARKET.x + MARKET.w - 200, y: MARKET.y + MARKET.h - 56, w: 176, h: 38 },
    rows,
  };
}

// ---------------------------------------------------------------- night summary and season end

export const SUMMARY = {
  card: { x: 390, y: 190, w: 660, h: 460 },
  button: { x: 568, y: 578, w: 304, h: 46 },
  nextButtonLabel: 'Lanjut ke pagi',
};

export const ENDED = {
  card: { x: 390, y: 200, w: 660, h: 420 },
  button: { x: 596, y: 534, w: 248, h: 46 },
};

// ---------------------------------------------------------------- hit testing

/** What the pointer is over, in the screen's current phase. */
export function regionAt(state, x, y) {
  if (state.phase === 'market') {
    const market = marketLayout(state);
    if (inside(market.close, x, y) || inside(market.footerClose, x, y)) return { kind: 'closeMarket' };
    for (const row of market.rows) {
      if (inside(row.buy, x, y)) return { kind: 'marketBuy', cropId: row.crop.id };
      if (inside(row.sell, x, y)) return { kind: 'marketSell', cropId: row.crop.id, entry: row.entry };
      if (inside(row.rect, x, y)) return { kind: 'marketRow', cropId: row.crop.id };
    }
    if (!inside(market.panel, x, y)) return { kind: 'closeMarket' };
    return { kind: 'marketPanel' };
  }

  if (state.phase === 'summary') {
    if (inside(SUMMARY.button, x, y)) return { kind: 'nextDay' };
    return { kind: 'summary' };
  }

  if (state.phase === 'ended') {
    if (inside(ENDED.button, x, y)) return { kind: 'restart' };
    return { kind: 'ended' };
  }

  // The toolbar.
  for (const button of TOOL_BUTTONS) {
    if (inside(button.rect, x, y)) return { kind: 'tool', tool: button.tool.id };
  }
  if (inside(SCARECROW_BUTTON, x, y)) return { kind: 'scarecrow' };
  if (inside(SLEEP_BUTTON, x, y)) return { kind: 'sleep' };

  // The side panel.
  for (const card of seedCards()) {
    if (card.tip === true) continue;
    if (inside(card.buy, x, y)) return { kind: 'buySeed', cropId: card.crop.id };
    if (inside(card.select, x, y)) return { kind: 'selectSeed', cropId: card.crop.id };
  }
  for (const row of basketRows(state)) {
    if (inside(row.rect, x, y)) return { kind: 'sellCrop', cropId: row.crop.id, entry: row.entry };
  }
  if (inside(PANEL_RECTS.sellAll, x, y)) return { kind: 'sellAll' };
  if (inside(PANEL_RECTS.market, x, y)) return { kind: 'openMarket' };

  // The beds.
  const plot = plotRectAt(x, y);
  if (plot !== null) return { kind: 'plot', plotId: plot.id };

  return { kind: 'ground' };
}

