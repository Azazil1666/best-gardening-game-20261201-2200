// The hand on the garden: it turns a pointer position or a key into a game action, answers with
// sound and particles, and keeps the spoken status line in step. State changes stay in state.js;
// where things are stays in layout.js; this is the wiring between them.
import { CROP_BY_ID } from './crops.js';
import {
  PANEL_RECTS,
  PLOT_BY_ID,
  SCARECROW_BUTTON,
  basketRows,
  regionAt,
  seedCards,
} from './layout.js';
import {
  beginNextDay,
  buySeed,
  clearSnail,
  closeOverlay,
  compostPlot,
  endDay,
  harvestPlot,
  installScarecrow,
  openMarket,
  plantPlot,
  resetState,
  selectSeed,
  selectTool,
  sellAll,
  sellCrop,
  waterPlot,
} from './state.js';
import { burst, clearFx, floatText, ripple } from './fx.js';

const PLOT_CENTER = (id) => {
  const rect = PLOT_BY_ID[id];
  return rect === undefined ? { x: 534, y: 420 } : { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
};

export function createControl({ state, fx, audio, announce }) {
  function say(message) {
    announce(message);
  }

  function updatePointer(x, y) {
    state.pointer = { x, y };
    const region = regionAt(state, x, y);
    state.hoverPlot = region.kind === 'plot' ? region.plotId : null;
    return region;
  }

  function plotAction(plotId) {
    const plot = state.plots.find((p) => p.id === plotId);
    if (plot === undefined) return;
    const centre = PLOT_CENTER(plotId);
    if (plot.pest) {
      const outcome = clearSnail(state, plotId);
      if (outcome !== null) {
        burst(fx, centre.x + 18, centre.y + 22, 'snail', 12, { speed: 115, gravity: 420 });
        ripple(fx, centre.x + 6, centre.y + 30, 'rgba(201, 168, 107, 0.7)', 8);
        floatText(fx, centre.x, centre.y - 6, 'Siput dibuang', '#d8c294', 13);
        audio.play('snail');
        say(state.toast.text);
      }
      return;
    }
    if (state.tool === 'water') {
      const before = state.water;
      const outcome = waterPlot(state, plotId);
      if (outcome !== null && state.water < before) {
        burst(fx, centre.x, centre.y + 20, 'water', 13, { speed: 70, gravity: 430, spread: 36 });
        ripple(fx, centre.x, centre.y + 28, 'rgba(127, 201, 216, 0.8)', 10);
        audio.play('water');
        say(state.toast.text);
      } else {
        audio.play('error');
      }
      return;
    }
    if (state.tool === 'compost') {
      const before = state.compost;
      const outcome = compostPlot(state, plotId);
      if (outcome !== null && state.compost < before) {
        burst(fx, centre.x, centre.y + 22, 'compost', 12, { speed: 65, gravity: 380 });
        ripple(fx, centre.x, centre.y + 28, 'rgba(111, 154, 90, 0.8)', 10);
        floatText(fx, centre.x, centre.y - 2, '+34 tanah', '#a8cf74', 14);
        audio.play('compost');
        say(state.toast.text);
      } else {
        audio.play('error');
      }
      return;
    }

    // The hand: harvest what is ripe, otherwise plant the chosen seed.
    if (plot.crop !== null) {
      const crop = CROP_BY_ID[plot.crop];
      const before = state.stats.harvested;
      const outcome = harvestPlot(state, plotId);
      if (outcome !== null && state.stats.harvested > before && outcome.type === 'harvest') {
        burst(fx, centre.x, centre.y, 'leaf', 14, { speed: 105, gravity: 330, spread: 46 });
        burst(fx, centre.x, centre.y - 6, 'gold', outcome.bonus ? 16 : 7, { speed: 80, gravity: 120, rise: 30 });
        floatText(fx, centre.x, centre.y - 34, `+1 ${crop.name}`, outcome.bonus ? '#ffd68f' : '#ffe8c2', outcome.bonus ? 20 : 17);
        if (outcome.bonus) floatText(fx, centre.x, centre.y - 58, 'BONUS MUSIM +50%', '#ffd68f', 12);
        if (outcome.composted) floatText(fx, centre.x, centre.y - 44, '+1 kompos', '#a8cf74', 11);
        audio.play(outcome.bonus ? 'bonus' : 'harvest');
        say(state.toast.text);
      } else {
        audio.play('error');
      }
      return;
    }

    const seed = CROP_BY_ID[state.seedId];
    const before = state.stats.planted;
    const outcome = plantPlot(state, plotId);
    if (outcome !== null && state.stats.planted > before) {
      burst(fx, centre.x, centre.y + 24, 'soil', 10, { speed: 55, gravity: 360 });
      burst(fx, centre.x, centre.y + 16, 'seed', 4, { speed: 40, gravity: 300 });
      floatText(fx, centre.x, centre.y - 8, seed.name, '#ffe8c2', 13);
      audio.play('plant');
      say(state.toast.text);
    } else {
      audio.play('error');
    }
  }

  function cardCentre(cropId) {
    const card = seedCards().find((entry) => entry.tip !== true && entry.crop.id === cropId);
    return card === undefined ? { x: 1200, y: 300 } : { x: card.card.x + 40, y: card.card.y + 28 };
  }

  function click(x, y) {
    const region = updatePointer(x, y);
    switch (region.kind) {
      case 'plot':
        plotAction(region.plotId);
        break;
      case 'selectSeed': {
        const outcome = selectSeed(state, region.cropId);
        if (outcome !== null) audio.play('select');
        break;
      }
      case 'buySeed': {
        const outcome = buySeed(state, region.cropId);
        if (outcome !== null && outcome.type === 'buy') {
          audio.play('coin');
          const at = cardCentre(region.cropId);
          burst(fx, at.x + 78, at.y - 16, 'gold', 8, { speed: 55, gravity: 90, rise: 20 });
          floatText(fx, at.x + 78, at.y - 26, `+1 ${CROP_BY_ID[region.cropId].name}`, '#ffd68f', 11);
          say(state.toast.text);
        } else if (outcome !== null) {
          audio.play('error');
        }
        break;
      }
      case 'sellCrop': {
        const before = state.coins;
        sellCrop(state, region.cropId, false);
        if (state.coins > before) {
          audio.play('coin');
          const row = basketRows(state).find((entry) => entry.crop.id === region.cropId);
          const at = row === undefined ? { x: 1200, y: 560 } : { x: row.rect.x + row.rect.w - 30, y: row.rect.y + 15 };
          floatText(fx, at.x, at.y, `+${state.coins - before} koin`, '#ffd68f', 13);
          burst(fx, at.x, at.y, 'gold', 6, { speed: 50, gravity: 80, rise: 20 });
          say(state.toast.text);
        } else {
          audio.play('error');
        }
        break;
      }
      case 'sellAll': {
        const before = state.coins;
        const gain = sellAll(state);
        if (gain > 0) {
          audio.play('coin');
          const at = PANEL_RECTS.sellAll;
          floatText(fx, at.x + at.w - 40, at.y - 4, `+${state.coins - before} koin`, '#ffd68f', 15);
          burst(fx, at.x + at.w / 2, at.y + 8, 'gold', 14, { speed: 80, gravity: 100, rise: 30 });
          say(state.toast.text);
        } else {
          audio.play('error');
        }
        break;
      }
      case 'openMarket':
        if (openMarket(state) !== null) {
          audio.play('market');
          state.hoverPlot = null;
          say('Pasar Senja buka.');
        }
        break;
      case 'closeMarket':
        if (closeOverlay(state) !== null) audio.play('close');
        break;
      case 'marketBuy': {
        const outcome = buySeed(state, region.cropId);
        if (outcome !== null && outcome.type === 'buy') {
          audio.play('coin');
          floatText(fx, x, y - 18, `+1 bibit ${CROP_BY_ID[region.cropId].name}`, '#ffd68f', 12);
          burst(fx, x, y, 'gold', 7, { speed: 50, gravity: 80, rise: 20 });
          say(state.toast.text);
        } else if (outcome !== null) {
          audio.play('error');
        }
        break;
      }
      case 'marketSell': {
        const before = state.coins;
        sellCrop(state, region.cropId, true);
        if (state.coins > before) {
          audio.play('coin');
          floatText(fx, x, y - 20, `+${state.coins - before} koin`, '#ffd68f', 15);
          burst(fx, x, y, 'gold', 12, { speed: 70, gravity: 90, rise: 25 });
          say(state.toast.text);
        } else {
          audio.play('error');
        }
        break;
      }
      case 'marketRow':
        say(`Pilih Beli bibit atau Jual ${CROP_BY_ID[region.cropId].name}.`);
        break;
      case 'scarecrow': {
        const before = state.coins;
        const outcome = installScarecrow(state);
        if (outcome !== null && state.coins < before) {
          audio.play('scarecrow');
          floatText(fx, SCARECROW_BUTTON.x + 100, SCARECROW_BUTTON.y, 'Orang-orangan berdiri!', '#a8cf74', 13);
          burst(fx, SCARECROW_BUTTON.x + 90, SCARECROW_BUTTON.y + 10, 'gold', 12, { speed: 80, gravity: 120, rise: 20 });
          say(state.toast.text);
        } else if (outcome !== null) {
          audio.play('error');
        }
        break;
      }
      case 'tool':
        if (selectTool(state, region.tool) !== null) audio.play('select');
        break;
      case 'sleep':
        if (state.phase === 'play') {
          const summary = endDay(state);
          if (summary !== null) {
            audio.play('sleep');
            state.hoverPlot = null;
            say(`Hari ${summary.day} selesai. ${summary.lines.map((line) => line.text).join(' ')}`);
          }
        }
        break;
      case 'nextDay': {
        const outcome = beginNextDay(state);
        if (outcome !== null) {
          audio.play(outcome.type === 'ended' ? 'day' : 'morning');
          say(outcome.type === 'ended' ? 'Musim berakhir.' : state.toast.text);
        }
        break;
      }
      case 'restart':
        resetState(state, (state.seed + 17) >>> 0);
        clearFx(fx);
        audio.play('morning');
        say('Kebun baru dimulai. Hari pertama.');
        break;
      default:
        break;
    }
    updatePointer(x, y);
  }

  function key(key) {
    const lower = key.toLowerCase();
    if (state.phase === 'play') {
      if (lower === '1' || lower === '2' || lower === '3') {
        selectTool(state, ['hand', 'water', 'compost'][Number(lower) - 1]);
        audio.play('select');
        return true;
      }
      if (lower === 'm') {
        if (openMarket(state) !== null) audio.play('market');
        return true;
      }
      if (lower === 't') {
        const summary = endDay(state);
        if (summary !== null) audio.play('sleep');
        return true;
      }
      if (lower === 'p') {
        selectSeed(state, state.seedId);
        return true;
      }
    }
    if (state.phase === 'market') {
      if (lower === 'm' || lower === 'escape') {
        if (closeOverlay(state) !== null) audio.play('close');
        return true;
      }
    }
    if (state.phase === 'summary') {
      if (lower === ' ' || lower === 'enter') {
        const outcome = beginNextDay(state);
        audio.play(outcome !== null && outcome.type === 'ended' ? 'day' : 'morning');
        return true;
      }
    }
    if (state.phase === 'ended' && (lower === 'r' || lower === ' ' || lower === 'enter')) {
      resetState(state, (state.seed + 17) >>> 0);
      clearFx(fx);
      audio.play('morning');
      return true;
    }
    if (lower === 'escape' && state.phase === 'market') {
      closeOverlay(state);
      return true;
    }
    return false;
  }

  return {
    click,
    key,
    updatePointer,
  };
}
