// The garden's whole state and every rule that changes it: planting, watering, compost, snails,
// harvest, the market, and the night that carries water and soil into the next day. Pure data:
// nothing here touches the DOM, so the rules can be played forward in Node for the shots and tests.
import { BEDS, BED, GAME } from './config.js';
import {
  CROP_BY_ID,
  CROPS,
  DAYS_IN_SEASON,
  SEASONS,
  growthFactor,
  seasonBonus,
  seasonLabel,
  seasonOfDay,
  stageOf,
  STAGE_NAMES,
} from './crops.js';

/** Mulberry32: the same seed gives the same season, the same weather and the same snails. */
function random(state) {
  state.rng = (state.rng + 0x6d2b79f5) | 0;
  let t = state.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Every plot of the four beds, each with its own water, soil and crop. */
function makePlots() {
  const plots = [];
  BEDS.forEach((bed, bedIndex) => {
    for (let row = 0; row < BED.rows; row += 1) {
      for (let col = 0; col < BED.cols; col += 1) {
        plots.push({
          id: `p${bedIndex}-${row}-${col}`,
          bed: bedIndex,
          row,
          col,
          crop: null,
          growth: 0,
          moisture: GAME.startMoisture,
          fertility: GAME.startFertility,
          pest: false,
          plantedDay: 0,
          tended: false,
        });
      }
    }
  });
  return plots;
}

/** Twelve days of weather, forecast from the seed before the first seed is sown. */
function makeWeather(state) {
  const weather = [];
  for (let day = 1; day <= DAYS_IN_SEASON; day += 1) {
    const chance = seasonOfDay(day) === 'wet' ? 0.5 : 0.2;
    weather.push(random(state) < chance ? 'rain' : 'dry');
  }
  weather[0] = 'dry';
  return weather;
}

/** The middle of the stage, for a pointer that starts out over the garden. */
const VIEW_CENTER_X = 534;
const VIEW_CENTER_Y = 520;

export function createState(seed = 1) {
  const state = {
    seed,
    rng: seed >>> 0,
    day: 1,
    phase: 'play',
    coins: GAME.startCoins,
    revenue: 0,
    goal: GAME.goal,
    water: GAME.startWater,
    waterCapacity: GAME.waterCapacity,
    compost: 1,
    waste: 0,
    scarecrow: false,
    seeds: { ...GAME.startSeeds },
    basket: {},
    plots: makePlots(),
    weather: [],
    tool: 'hand',
    seedId: 'kangkung',
    pointer: { x: VIEW_CENTER_X, y: VIEW_CENTER_Y },
    hoverPlot: null,
    toast: { text: 'Kebun menunggu. Pilih bibit di kanan, lalu klik petak kosong.', tone: 'info' },
    summary: null,
    stats: { planted: 0, harvested: 0, sold: 0, snails: 0, composted: 0, watered: 0 },
    lastWeather: 'dry',
  };
  state.weather = makeWeather(state);
  return state;
}

/** Start a fresh garden in the same object, so the loop's reference never goes stale. */
export function resetState(state, seed = state.seed) {
  const fresh = createState(seed);
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, fresh);
  return state;
}

export const cropOf = (plot) => (plot.crop === null ? null : CROP_BY_ID[plot.crop]);
export const plotAt = (state, id) => state.plots.find((plot) => plot.id === id) ?? null;
export const ripeCount = (state) => state.plots.filter((plot) => plot.crop !== null && plot.growth >= 1).length;
export const plantedCount = (state) => state.plots.filter((plot) => plot.crop !== null).length;
export const seedCount = (state, id) => state.seeds[id] ?? 0;
export const basketCount = (state) => Object.values(state.basket).reduce((total, entry) => total + entry.n, 0);

/** What the basket holds for a crop: units, and how many of them carry the season's bonus. */
export function basketOf(state, id) {
  return state.basket[id] ?? { n: 0, bonus: 0 };
}

/** Coins the basket's crop is worth right now, bonus units at half again their price. */
export function basketValue(state, id) {
  const crop = CROP_BY_ID[id];
  const entry = basketOf(state, id);
  if (crop === undefined || entry.n === 0) return 0;
  return (entry.n - entry.bonus) * crop.price + entry.bonus * Math.round(crop.price * 1.5);
}

function toast(state, text, tone = 'info') {
  state.toast = { text, tone };
}

/** A harvest's waste feeds the compost heap: every third scrap becomes a sack of compost. */
function addWaste(state) {
  state.waste += 1;
  if (state.waste >= GAME.compostCost) {
    state.waste -= GAME.compostCost;
    state.compost += 1;
    return true;
  }
  return false;
}

// ---------------------------------------------------------------- choosing what is in hand

export function selectSeed(state, id) {
  const crop = CROP_BY_ID[id];
  if (crop === undefined) return null;
  state.seedId = id;
  state.tool = 'hand';
  const owned = seedCount(state, id);
  toast(
    state,
    owned > 0
      ? `${crop.name} dipilih · ${owned} bibit · klik petak kosong untuk menanam`
      : `Belum punya bibit ${crop.name} · klik tanda + di kartunya untuk membeli`,
    owned > 0 ? 'info' : 'warn',
  );
  return { type: 'select', id };
}

export function selectTool(state, tool) {
  if (!['hand', 'water', 'compost'].includes(tool)) return null;
  state.tool = tool;
  const hint = {
    hand: 'Tangan: klik petak siap panen, atau petak kosong dengan bibit terpilih.',
    water: `Penyiram: klik petak untuk memberi air · sisa ${state.water}/${state.waterCapacity}`,
    compost: `Kompos: klik petak untuk menyuburkan tanah · sisa ${state.compost} karung`,
  }[tool];
  toast(state, hint, 'info');
  return { type: 'tool', tool };
}

// ---------------------------------------------------------------- the market

export function buySeed(state, id) {
  const crop = CROP_BY_ID[id];
  if (crop === undefined) return null;
  if (state.coins < crop.cost) {
    toast(state, `Koin tidak cukup: bibit ${crop.name} ${crop.cost} koin, dompet ${state.coins}.`, 'warn');
    return { type: 'refuse', reason: 'coins' };
  }
  state.coins -= crop.cost;
  state.seeds[id] = seedCount(state, id) + 1;
  toast(state, `Membeli bibit ${crop.name} · ${crop.cost} koin · sisa ${state.coins} koin`, 'good');
  return { type: 'buy', cropId: id, cost: crop.cost };
}

export function installScarecrow(state) {
  if (state.scarecrow) {
    toast(state, 'Orang-orangan sudah berdiri di kebun.', 'info');
    return null;
  }
  if (state.coins < GAME.scarecrowCost) {
    toast(state, `Koin tidak cukup: orang-orangan ${GAME.scarecrowCost} koin.`, 'warn');
    return { type: 'refuse', reason: 'coins' };
  }
  state.coins -= GAME.scarecrowCost;
  state.scarecrow = true;
  toast(state, 'Orang-orangan terpasang · siput jauh berkurang.', 'good');
  return { type: 'scarecrow', cost: GAME.scarecrowCost };
}

/** Sell one unit of a crop, or its whole basket. Returns the coins it paid. */
export function sellCrop(state, id, all = false) {
  const crop = CROP_BY_ID[id];
  const entry = basketOf(state, id);
  if (crop === undefined || entry.n === 0) {
    toast(state, 'Keranjang panen kosong.', 'warn');
    return 0;
  }
  const bonusPrice = Math.round(crop.price * 1.5);
  const qty = all ? entry.n : 1;
  let normal = entry.n - entry.bonus;
  let bonus = entry.bonus;
  let gain = 0;
  for (let index = 0; index < qty; index += 1) {
    if (normal > 0) {
      normal -= 1;
      gain += crop.price;
    } else if (bonus > 0) {
      bonus -= 1;
      gain += bonusPrice;
    }
  }
  const left = normal + bonus;
  if (left === 0) delete state.basket[id];
  else state.basket[id] = { n: left, bonus };
  state.coins += gain;
  state.revenue += gain;
  state.stats.sold += qty;
  toast(
    state,
    `Terjual ${qty} ${crop.name} · +${gain} koin · pendapatan ${state.revenue}/${state.goal}`,
    'good',
  );
  return gain;
}

export function sellAll(state) {
  let gain = 0;
  let qty = 0;
  for (const crop of CROPS) {
    const entry = basketOf(state, crop.id);
    if (entry.n === 0) continue;
    qty += entry.n;
    gain += basketValue(state, crop.id);
    delete state.basket[crop.id];
  }
  if (qty === 0) {
    toast(state, 'Keranjang panen kosong — panen dulu sebelum ke pasar.', 'warn');
    return 0;
  }
  state.coins += gain;
  state.revenue += gain;
  state.stats.sold += qty;
  toast(state, `Semua panen terjual · ${qty} hasil · +${gain} koin`, 'good');
  return gain;
}

// ---------------------------------------------------------------- working the beds

export function plantPlot(state, id) {
  const plot = plotAt(state, id);
  if (plot === null) return null;
  if (plot.crop !== null) {
    toast(state, 'Petak itu sudah ditanami.', 'warn');
    return { type: 'refuse', reason: 'occupied' };
  }
  const crop = CROP_BY_ID[state.seedId];
  if (crop === undefined) return null;
  if (seedCount(state, crop.id) <= 0) {
    toast(state, `Bibit ${crop.name} habis · beli di Pasar atau klik + di kartu bibit.`, 'warn');
    return { type: 'refuse', reason: 'seeds' };
  }
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.pest = false;
  plot.plantedDay = state.day;
  state.stats.planted += 1;
  toast(state, `Menanam ${crop.name} · ${crop.days} hari · ${seasonLabel(crop)} · jaga airnya`, 'good');
  return { type: 'plant', plotId: id, cropId: crop.id };
}

export function waterPlot(state, id) {
  const plot = plotAt(state, id);
  if (plot === null) return null;
  if (state.water <= 0) {
    toast(state, 'Air penyiram habis · tidur untuk mengisi ulang besok pagi.', 'warn');
    return { type: 'refuse', reason: 'water' };
  }
  if (plot.moisture >= 99) {
    toast(state, 'Tanah di petak itu sudah basah · simpan airmu.', 'warn');
    return { type: 'refuse', reason: 'wet' };
  }
  state.water -= 1;
  const before = plot.moisture;
  plot.moisture = Math.min(100, plot.moisture + GAME.waterAmount);
  state.stats.watered += 1;
  const crop = cropOf(plot);
  toast(
    state,
    crop === null
      ? `Tanah disiram · air ${Math.round(plot.moisture)}% · sisa ${state.water}/${state.waterCapacity}`
      : `Menyiram ${crop.name} · air ${Math.round(plot.moisture)}% · sisa ${state.water}/${state.waterCapacity}`,
    'info',
  );
  return { type: 'water', plotId: id, amount: plot.moisture - before };
}

export function compostPlot(state, id) {
  const plot = plotAt(state, id);
  if (plot === null) return null;
  if (state.compost <= 0) {
    toast(state, 'Kompos habis · tiga sisa panen atau siput menjadi satu karung.', 'warn');
    return { type: 'refuse', reason: 'compost' };
  }
  if (plot.fertility >= 99) {
    toast(state, 'Tanah di petak itu sudah gembur · simpan komposmu.', 'warn');
    return { type: 'refuse', reason: 'fertile' };
  }
  state.compost -= 1;
  const before = plot.fertility;
  plot.fertility = Math.min(100, plot.fertility + GAME.compostFertility);
  state.stats.composted += 1;
  toast(state, `Kompos dibagi · kesuburan ${Math.round(before)}% → ${Math.round(plot.fertility)}%`, 'good');
  return { type: 'compost', plotId: id, amount: plot.fertility - before };
}

export function harvestPlot(state, id) {
  const plot = plotAt(state, id);
  if (plot === null) return null;
  const crop = cropOf(plot);
  if (crop === null) {
    toast(state, 'Petak kosong · pilih bibit lalu tanam.', 'info');
    return { type: 'refuse', reason: 'empty' };
  }
  if (plot.growth < 1) {
    toast(state, `${crop.name} masih ${STAGE_NAMES[stageOf(plot.growth)].toLowerCase()} · belum bisa dipanen.`, 'warn');
    return { type: 'refuse', reason: 'unripe' };
  }
  const bonus = seasonBonus(crop, seasonOfDay(state.day)) > 0;
  const entry = state.basket[crop.id] ?? { n: 0, bonus: 0 };
  entry.n += 1;
  if (bonus) entry.bonus += 1;
  state.basket[crop.id] = entry;
  const composted = addWaste(state);
  plot.crop = null;
  plot.growth = 0;
  plot.pest = false;
  plot.fertility = Math.max(0, plot.fertility - GAME.harvestDepletion);
  state.stats.harvested += 1;
  toast(
    state,
    bonus
      ? `Panen ${crop.name} · BONUS MUSIM +50% saat dijual!${composted ? ' · +1 kompos' : ''}`
      : `Panen ${crop.name} · masuk keranjang${composted ? ' · +1 kompos' : ''}`,
    bonus ? 'bonus' : 'good',
  );
  return { type: 'harvest', plotId: id, cropId: crop.id, bonus, composted };
}

export function clearSnail(state, id) {
  const plot = plotAt(state, id);
  if (plot === null || !plot.pest) return null;
  plot.pest = false;
  state.stats.snails += 1;
  const composted = addWaste(state);
  toast(state, `Siput dibuang ke kompos${composted ? ' · +1 karung kompos' : ''}`, 'good');
  return { type: 'snail', plotId: id, composted };
}

export function openMarket(state) {
  if (state.phase !== 'play') return null;
  state.phase = 'market';
  toast(state, 'Pasar Senja buka · beli bibit, jual panen, lalu tutup.', 'info');
  return { type: 'market' };
}

export function closeOverlay(state) {
  if (state.phase === 'market') {
    state.phase = 'play';
    toast(state, 'Kembali ke kebun.', 'info');
    return { type: 'close' };
  }
  return null;
}

// ---------------------------------------------------------------- night and morning

/** What happens overnight: growth, snail damage, new snails, and the report the night shows. */
export function endDay(state) {
  if (state.phase !== 'play') return null;
  const day = state.day;
  const season = seasonOfDay(day);
  let grown = 0;
  let ripened = 0;
  let damaged = 0;

  for (const plot of state.plots) {
    if (plot.crop === null) continue;
    const crop = CROP_BY_ID[plot.crop];
    const before = stageOf(plot.growth);
    if (plot.pest) {
      plot.growth = Math.max(0, plot.growth - GAME.pestDamage);
      plot.fertility = Math.max(0, plot.fertility - GAME.pestSoil);
      damaged += 1;
    }
    const factor = growthFactor(crop, plot.moisture, plot.fertility, season);
    plot.growth = Math.min(1, plot.growth + factor / crop.days);
    const after = stageOf(plot.growth);
    if (plot.growth >= 1 && before < 4) ripened += 1;
    else if (after > before) grown += 1;
  }

  let pests = 0;
  for (const plot of state.plots) {
    if (plot.crop === null || plot.growth >= 1 || plot.pest) continue;
    const base = season === 'wet' ? GAME.pestChanceWet : GAME.pestChanceDry;
    const chance = base * (state.scarecrow ? 1 - GAME.scarecrowProtection : 1);
    if (random(state) < chance) {
      plot.pest = true;
      pests += 1;
    }
  }

  const nextDay = day + 1;
  const over = nextDay > DAYS_IN_SEASON;
  const nextWeather = over ? null : state.weather[nextDay - 1];
  const ready = ripeCount(state);
  const lines = [];
  if (ready > 0) lines.push({ icon: 'basket', text: `${ready} tanaman siap dipanen besok.` });
  if (ripened > 0) lines.push({ icon: 'sprout', text: `${ripened} tanaman baru matang malam ini.` });
  if (grown > 0) lines.push({ icon: 'leaf', text: `${grown} tanaman tumbuh ke tahap berikutnya.` });
  if (pests > 0) lines.push({ icon: 'snail', text: `${pests} siput datang ke bedeng.` });
  if (damaged > 0) lines.push({ icon: 'snail', text: `${damaged} tanaman digerogoti semalam.` });
  if (!over && nextWeather === 'rain') lines.push({ icon: 'rain', text: 'Besok hujan: bedeng basah tanpa disiram.' });
  if (!over && nextWeather === 'dry') lines.push({ icon: 'sun', text: 'Besok cerah: tanah mengering 20%.' });
  if (!over && nextDay === 7) lines.push({ icon: 'season', text: 'Musim Hujan tiba: selada, kangkung & melon +50%.' });
  if (over) lines.push({ icon: 'moon', text: 'Hari terakhir musim ini. Panen terakhir sebelum pasar tutup.' });
  if (state.revenue >= state.goal) lines.push({ icon: 'gold', text: 'Target panen sudah tercapai — bermain untuk hasil terbaik.' });

  state.phase = 'summary';
  state.summary = {
    day,
    nextDay,
    over,
    season: SEASONS[season],
    nextSeason: over ? null : SEASONS[seasonOfDay(nextDay)],
    weather: nextWeather,
    lines,
    grown,
    ripened,
    pests,
    damaged,
    ready,
    revenue: state.revenue,
    goal: state.goal,
    goalMet: state.revenue >= state.goal,
  };
  return state.summary;
}

/** Let the summary go: rain or dry morning, a full watering can, a new day. */
export function beginNextDay(state) {
  if (state.phase !== 'summary' || state.summary === null) return null;
  const summary = state.summary;
  if (summary.over) {
    state.day = DAYS_IN_SEASON;
    state.phase = 'ended';
    state.summary = null;
    return { type: 'ended' };
  }
  state.day = summary.nextDay;
  const weather = state.weather[state.day - 1];
  state.lastWeather = weather;
  for (const plot of state.plots) {
    plot.moisture =
      weather === 'rain'
        ? Math.min(100, plot.moisture + GAME.rainMoisture)
        : Math.max(0, plot.moisture - GAME.dryMoisture);
    plot.tended = false;
  }
  state.water = state.waterCapacity;
  state.phase = 'play';
  state.summary = null;
  const season = SEASONS[seasonOfDay(state.day)];
  toast(
    state,
    weather === 'rain'
      ? `Hari ${state.day} · ${season.name} · hujan membasahi bedeng`
      : `Hari ${state.day} · ${season.name} · langit cerah, tanah mengering`,
    weather === 'rain' ? 'good' : 'info',
  );
  return { type: 'newday', weather, day: state.day, season: season.id };
}

/** Reaching the goal before the last day is a win in progress, not the end of the season. */
export function goalMet(state) {
  return state.revenue >= state.goal;
}

/** The three numbers the header shows for the deadline. */
export function daysLeft(state) {
  return Math.max(0, DAYS_IN_SEASON - state.day + 1);
}
