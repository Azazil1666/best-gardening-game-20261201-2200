// Every number and colour that shapes Kebun Senja, in one place: the 1440x810 stage, the
// dusk palette, where the beds, panels and buttons sit, and the tuning the garden is balanced
// on. Rules live in crops.js and state.js; this file is only the frame they are drawn inside.

/** The logical stage. The renderer scales it to the window, so no layout below depends on screen size. */
export const VIEW = { width: 1440, height: 810 };

/** The dusk garden's palette: plum shadows, warm lantern light, wet greens and clay soil. */
export const PALETTE = {
  night: '#160f1f',
  sky: '#22162e',
  plum: '#2b1a38',
  plumLight: '#3c284e',
  panel: 'rgba(27, 18, 36, 0.94)',
  panelSoft: 'rgba(40, 27, 52, 0.9)',
  edge: 'rgba(255, 216, 154, 0.16)',
  edgeStrong: 'rgba(255, 216, 154, 0.42)',
  cream: '#ffe8c2',
  creamSoft: '#e9d3b8',
  muted: '#b5a0b8',
  dim: '#8a7695',
  gold: '#f0b45a',
  goldBright: '#ffd68f',
  goldDark: '#a86f2e',
  green: '#5f9e5a',
  greenDeep: '#2f5a3c',
  greenLight: '#a8cf74',
  leaf: '#6fae5f',
  leafDeep: '#3d7444',
  soil: '#4b3326',
  soilDark: '#332219',
  soilWet: '#3a2921',
  soilLight: '#6b4a35',
  water: '#7fc9d8',
  waterDeep: '#3f7f96',
  rain: '#8fb7d4',
  chili: '#e0533f',
  tomato: '#e2644a',
  eggplant: '#9161a6',
  melon: '#d9c05a',
  telang: '#7f8fe4',
  snail: '#c9a86b',
  snailShell: '#8a6a3f',
  wood: '#6a4630',
  woodLight: '#9a6a44',
  white: '#fff7e8',
  shadow: 'rgba(11, 7, 16, 0.55)',
  warn: '#e8896a',
};

export const FONT = {
  body: 'system-ui, "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
};

/** The four raised beds: two columns, each holding 2 rows of 3 plots. */
export const BEDS = [
  { x: 110, y: 176 },
  { x: 558, y: 176 },
  { x: 110, y: 428 },
  { x: 558, y: 428 },
];
export const BED = { width: 400, height: 220, pad: 18, rows: 2, cols: 3 };
export const PLOT = { width: 116, height: 88, gap: 8 };

/** Where each part of the screen sits. */
export const LAYOUT = {
  hud: { x: 0, y: 0, w: VIEW.width, h: 104 },
  garden: { x: 24, y: 116, w: 1020, h: 674 },
  beds: { x: 110, y: 176, w: 848, h: 472 },
  message: { x: 24, y: 650, w: 1020, h: 38 },
  toolbar: { x: 24, y: 700, w: 1020, h: 90 },
  panel: { x: 1056, y: 116, w: 360, h: 674 },
  calendar: { x: 320, y: 30, cell: 42, gap: 4, h: 50 },
  goal: { x: 900, y: 24, w: 258 },
  coins: { x: 1176, y: 24, w: 116 },
  dayBox: { x: 1304, y: 24, w: 110 },
};

/** Garden tuning: the economy, the water, the soil and the pests. */
export const GAME = {
  days: 12,
  goal: 800,
  startCoins: 32,
  startWater: 18,
  waterCapacity: 18,
  waterAmount: 42,
  rainMoisture: 44,
  dryMoisture: 20,
  startMoisture: 72,
  startFertility: 82,
  harvestDepletion: 17,
  compostFertility: 34,
  compostCost: 3,
  scarecrowCost: 65,
  scarecrowProtection: 0.72,
  pestChanceDry: 0.15,
  pestChanceWet: 0.24,
  pestDamage: 0.08,
  pestSoil: 2,
  stages: 5,
  startSeeds: { kangkung: 3, selada: 2, cabai: 1 },
};

/** The toolbar's three plot tools, in button order. */
export const TOOLS = [
  { id: 'hand', name: 'Tangan', key: '1', blurb: 'Tanam & panen' },
  { id: 'water', name: 'Penyiram', key: '2', blurb: 'Siram bedeng' },
  { id: 'compost', name: 'Kompos', key: '3', blurb: 'Suburkan tanah' },
];

/** Every screenshot query game/src/shots.js knows, and the file each scene is saved as. */
export const SHOT_QUERIES = ['cover', 'play', 'harvest', 'dusk', 'market'];
