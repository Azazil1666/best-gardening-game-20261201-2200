// The deterministic frames behind ?shot=cover|play|harvest|dusk|market, and the shots.json list
// beside the repository. Each scene is a real garden state on day 9 of the wet season, arranged
// from the game's own rules; the harvest frame even runs the real harvest action before it is
// painted. The same seed always gives the same frame.
import { resetState, endDay, harvestPlot, ripeCount } from './state.js';
import { marketLayout, PLOT_BY_ID } from './layout.js';
import { burst, clearFx, floatText, updateFx } from './fx.js';

/** A fixed, readable forecast: dry early, rain in the wet season, rain tomorrow for the night scene. */
const WEATHER = ['dry', 'dry', 'rain', 'dry', 'dry', 'dry', 'rain', 'dry', 'rain', 'rain', 'dry', 'rain'];

function setPlot(state, id, crop, growth, moisture, fertility, pest = false) {
  const plot = state.plots.find((entry) => entry.id === id);
  if (plot === undefined) return;
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.fertility = fertility;
  plot.pest = pest;
  plot.plantedDay = Math.max(1, state.day - Math.ceil(growth * 3));
}

/** The shared day-nine garden: four busy beds at every stage, a snail, a basket and a full can. */
function baseGarden(state, seed, fx) {
  clearFx(fx);
  resetState(state, seed);

  state.day = 9;
  state.phase = 'play';
  state.weather = [...WEATHER];
  state.lastWeather = state.weather[8];
  state.coins = 164;
  state.revenue = 412;
  state.goal = 800;
  state.water = 12;
  state.waterCapacity = 18;
  state.compost = 2;
  state.waste = 1;
  state.scarecrow = true;
  state.seeds = { kangkung: 3, selada: 2, cabai: 1, tomat: 1, terong: 2, melon: 1, telang: 2 };
  state.basket = {
    kangkung: { n: 1, bonus: 1 },
    selada: { n: 2, bonus: 2 },
    cabai: { n: 2, bonus: 0 },
    tomat: { n: 3, bonus: 0 },
  };
  state.stats = { planted: 29, harvested: 18, sold: 11, snails: 4, composted: 3, watered: 42 };
  state.tool = 'hand';
  state.seedId = 'selada';
  state.pointer = { x: 310, y: 238 };
  state.hoverPlot = null;

  for (const plot of state.plots) {
    plot.crop = null;
    plot.growth = 0;
    plot.moisture = 54;
    plot.fertility = 66;
    plot.pest = false;
  }

  setPlot(state, 'p0-0-0', 'melon', 1, 78, 64);
  setPlot(state, 'p0-0-1', 'selada', 0.52, 66, 72);
  setPlot(state, 'p0-0-2', 'kangkung', 0.2, 58, 76);
  setPlot(state, 'p0-1-0', 'cabai', 0.8, 72, 66);
  setPlot(state, 'p0-1-2', 'tomat', 0.9, 74, 60);

  setPlot(state, 'p1-0-0', 'terong', 1, 70, 58);
  setPlot(state, 'p1-0-1', 'telang', 0.62, 64, 70);
  setPlot(state, 'p1-0-2', 'selada', 1, 68, 62);
  setPlot(state, 'p1-1-0', 'melon', 0.42, 60, 72);
  setPlot(state, 'p1-1-1', 'cabai', 0.1, 54, 80);
  setPlot(state, 'p1-1-2', 'kangkung', 0.78, 62, 68);

  setPlot(state, 'p2-0-0', 'tomat', 0.34, 52, 74);
  setPlot(state, 'p2-0-1', 'kangkung', 1, 66, 60);
  setPlot(state, 'p2-1-0', 'terong', 0.5, 44, 46, true);
  setPlot(state, 'p2-1-1', 'selada', 0.72, 58, 66);
  setPlot(state, 'p2-1-2', 'melon', 0.2, 54, 70);

  setPlot(state, 'p3-0-0', 'cabai', 1, 70, 55);
  setPlot(state, 'p3-0-1', 'telang', 0.86, 62, 68);
  setPlot(state, 'p3-0-2', 'tomat', 0.6, 56, 72);
  setPlot(state, 'p3-1-1', 'kangkung', 0.36, 60, 74);
  setPlot(state, 'p3-1-2', 'terong', 0.18, 50, 78);

  return state;
}

function centreOf(id) {
  const rect = PLOT_BY_ID[id];
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
}

export function stageShot(name, state, fx, seed = 4) {
  baseGarden(state, seed, fx);

  const query = String(name ?? 'cover').toLowerCase();

  if (query === 'harvest') {
    state.tool = 'hand';
    state.seedId = 'kangkung';
    const at = centreOf('p2-0-1');
    state.pointer = { x: at.x, y: at.y };
    state.hoverPlot = null;
    harvestPlot(state, 'p2-0-1');
    burst(fx, at.x, at.y, 'leaf', 16, { speed: 110, gravity: 320, spread: 48 });
    burst(fx, at.x, at.y - 6, 'gold', 18, { speed: 85, gravity: 100, rise: 36 });
    floatText(fx, at.x, at.y - 34, '+1 Kangkung', '#ffd68f', 20);
    floatText(fx, at.x, at.y - 58, 'BONUS MUSIM +50%', '#ffd68f', 12);
    updateFx(fx, 0.38);
    return { time: 11.2 };
  }

  if (query === 'dusk') {
    const summary = endDay(state);
    state.phase = 'summary';
    state.hoverPlot = null;
    state.pointer = { x: 720, y: 660 };
    if (summary !== null) {
      summary.lines = [
        { icon: 'basket', text: `${Math.max(3, ripeCount(state))} tanaman siap dipanen besok.` },
        { icon: 'sprout', text: '3 tanaman baru matang malam ini.' },
        { icon: 'leaf', text: '4 tanaman tumbuh ke tahap berikutnya.' },
        { icon: 'snail', text: '1 siput datang ke bedeng.' },
        { icon: 'rain', text: 'Besok hujan: bedeng basah tanpa disiram.' },
      ];
      summary.weather = 'rain';
    }
    return { time: 12.6 };
  }

  if (query === 'market') {
    state.phase = 'market';
    state.hoverPlot = null;
    const market = marketLayout(state);
    const row = market.rows.find((entry) => entry.crop.id === 'melon');
    if (row !== undefined) {
      state.pointer = { x: row.buy.x + row.buy.w / 2, y: row.buy.y + row.buy.h / 2 };
    }
    state.toast = { text: 'Pasar Senja buka · bibit, panen, dan kabar musim.', tone: 'info' };
    return { time: 10.2 };
  }

  if (query === 'play') {
    state.tool = 'hand';
    state.seedId = 'cabai';
    state.pointer = centreOf('p1-1-2');
    state.hoverPlot = 'p1-1-2';
    state.toast = { text: 'Kangkung berbunga · satu malam lagi sampai panen.', tone: 'info' };
    return { time: 9.4 };
  }

  // The cover: the full garden, a watering can in hand and the panel showing seeds and harvest.
  state.tool = 'water';
  state.seedId = 'selada';
  state.pointer = centreOf('p0-0-1');
  state.hoverPlot = null;
  state.toast = { text: 'Penyiram di tangan · klik bedeng untuk menyiram · air 12/18', tone: 'info' };
  return { time: 10.8 };
}

export { WEATHER };
