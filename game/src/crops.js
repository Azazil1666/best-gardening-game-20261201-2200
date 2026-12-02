// The seven crops of Kebun Senja and the rules that decide how fast they grow, what they are
// worth and which half of the season they love. Each crop is drawn only by its id and stage in
// art.js; the data here carries the colours that drawing uses.

/** The season is two halves: six dry days, then six wet ones. */
export const DAYS_IN_SEASON = 12;
export const DRY_DAYS = 6;

export const SEASONS = {
  dry: { id: 'dry', name: 'Musim Kemarau', short: 'Kemarau', colour: '#e9a45b', sky: '#3a2340' },
  wet: { id: 'wet', name: 'Musim Hujan', short: 'Hujan', colour: '#8fb7d4', sky: '#2a2742' },
};

/**
 * days: perfect-care days to ripeness. cost: seed price. price: what one harvest fetches at
 * market. season: the half it loves; harvesting there pays half again. 'any' loves both halves.
 */
export const CROPS = [
  {
    id: 'kangkung',
    name: 'Kangkung',
    days: 1,
    cost: 4,
    price: 8,
    season: 'wet',
    leaf: '#6fae5f',
    leafDeep: '#3f7d46',
    fruit: '#e8f0d0',
    accent: '#a8d67a',
    blurb: 'Panen cepat, haus air',
  },
  {
    id: 'selada',
    name: 'Selada',
    days: 2,
    cost: 7,
    price: 18,
    season: 'wet',
    leaf: '#8fc86a',
    leafDeep: '#4f8c4e',
    fruit: '#d7e9a8',
    accent: '#b6dd87',
    blurb: 'Daun renyah, suka hujan',
  },
  {
    id: 'cabai',
    name: 'Cabai',
    days: 3,
    cost: 10,
    price: 30,
    season: 'dry',
    leaf: '#5e9a50',
    leafDeep: '#356b3c',
    fruit: '#e0533f',
    accent: '#f08a63',
    blurb: 'Pedas, suka kemarau',
  },
  {
    id: 'tomat',
    name: 'Tomat',
    days: 3,
    cost: 12,
    price: 34,
    season: 'any',
    leaf: '#5f9a57',
    leafDeep: '#376b40',
    fruit: '#e2644a',
    accent: '#f2916f',
    blurb: 'Tumbuh di musim apa saja',
  },
  {
    id: 'terong',
    name: 'Terong',
    days: 4,
    cost: 15,
    price: 48,
    season: 'dry',
    leaf: '#5d8f4c',
    leafDeep: '#356039',
    fruit: '#9161a6',
    accent: '#c395d1',
    blurb: 'Buah ungu, sabar menunggu',
  },
  {
    id: 'melon',
    name: 'Melon',
    days: 5,
    cost: 20,
    price: 76,
    season: 'wet',
    leaf: '#6ba85a',
    leafDeep: '#3b7240',
    fruit: '#d9c05a',
    accent: '#a9c96a',
    blurb: 'Lama, mahal, manis',
  },
  {
    id: 'telang',
    name: 'Bunga Telang',
    days: 4,
    cost: 16,
    price: 44,
    season: 'dry',
    leaf: '#5c9a60',
    leafDeep: '#346b42',
    fruit: '#7f8fe4',
    accent: '#a9b3f0',
    blurb: 'Bunga biru untuk teh',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((crop) => [crop.id, crop]));

/** The five stages every crop shows, seed to ripe. */
export const STAGES = ['biji', 'tunas', 'tumbuh', 'berbunga', 'siap'];
export const STAGE_NAMES = ['Biji', 'Tunas', 'Tumbuh', 'Berbunga', 'Siap panen'];
/** The growth value each stage begins at. */
export const STAGE_AT = [0, 0.16, 0.42, 0.7, 1];

/** The season a day belongs to: 1-6 dry, 7-12 wet, and the wet season after. */
export function seasonOfDay(day) {
  return day <= DRY_DAYS ? 'dry' : 'wet';
}

export function seasonName(day) {
  return SEASONS[seasonOfDay(day)].name;
}

/** The stage index (0-4) a growth value (0-1) is drawn at. */
export function stageOf(growth) {
  if (growth >= 1) return 4;
  if (growth >= STAGE_AT[3]) return 3;
  if (growth >= STAGE_AT[2]) return 2;
  if (growth >= STAGE_AT[1]) return 1;
  return 0;
}

/** Whether a crop is in the half of the season it loves. */
export function isPreferred(crop, season) {
  return crop.season === season;
}

/** What one unit sells for: the base price, half again in the crop's own season. */
export function sellPrice(crop, season) {
  return isPreferred(crop, season) && crop.season !== 'any' ? Math.round(crop.price * 1.5) : crop.price;
}

/** The market price bonus a harvest gets in this season: 0 or 0.5. */
export function seasonBonus(crop, season) {
  return isPreferred(crop, season) && crop.season !== 'any' ? 0.5 : 0;
}

/** How well one night feeds a plant: water, soil and season, as a multiplier on 1 / days. */
export function growthFactor(crop, moisture, fertility, season) {
  const water = moisture >= 55 ? 1 : moisture >= 25 ? 0.72 : 0.34;
  const soil = 0.62 + 0.38 * (fertility / 100);
  const weather = crop.season === 'any' ? 1 : isPreferred(crop, season) ? 1.14 : 0.86;
  return water * soil * weather;
}

/** Where a crop likes to be planted, for the interface's little labels. */
export function seasonLabel(crop) {
  if (crop.season === 'any') return '2 musim';
  return SEASONS[crop.season].short;
}
