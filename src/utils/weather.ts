import { CreatureType, ZoneId } from '../types/game';
import { SeasonId, normalizeMinutes } from './timeOfDay';

/** Canonical Gen 9 active weather IDs matching @pkmn/sim. */
export type BattleWeatherId = 'clear' | 'sunnyday' | 'raindance' | 'sandstorm' | 'snowscape';

export type WeatherIconKey = 'clear' | 'sun' | 'rain' | 'sand' | 'snow';

export interface WeatherMeta {
  id: string;
  label: string;
  shortLabel: string;
  icon: WeatherIconKey;
  /** Concise single-line Gen 9 battle effect summary. */
  shortEffects: string;
  /** Fuller Hungarian Gen 9 description for phone weather readout. */
  description: string;
  badgeClass: string;
  textClass: string;
  accentHex: string;
}

export interface WorldWeatherState {
  /** Active battle weather ID (`'clear'` indoors!). */
  id: BattleWeatherId;
  /** Current outdoor weather even when the player is indoors (for the phone forecast). */
  outsideId: BattleWeatherId;
  /** True when the player's current zone is outdoors and affected by weather. */
  isOutdoor: boolean;
  /** Active weather metadata (`clear` indoors, outdoor weather otherwise). */
  meta: WeatherMeta;
  /** Outside weather metadata (always reflects the outside forecast). */
  outsideMeta: WeatherMeta;
  /** Remaining in-game hours until the next weather shift. */
  nextShiftHours: number;
  /** Short Hungarian forecast preview for the next 4-hour block. */
  nextLabel: string;
}

export interface ForecastWindow {
  fromHour: number;
  toHour: number;
  timeRange: string;
  weatherId: BattleWeatherId;
  meta: WeatherMeta;
}

export interface DayWeatherForecast {
  gameDay: number;
  label: string;
  /** True if any active weather phenomenon is expected on this day. */
  hasWeather: boolean;
  /** Dominant weather of the day (or `'clear'` if none expected). */
  dominantId: BattleWeatherId;
  dominantMeta: WeatherMeta;
  /** Concise non-clear weather time windows during the day. */
  windows: ForecastWindow[];
  /** Human-readable summary (e.g. "08–12 Eső · 16–20 Napsütés" or "Egész nap tiszta"). */
  windowSummary: string;
}

export interface MoveWeatherImpact {
  shortTag: string;
  tooltip: string;
  tone: 'buff' | 'nerf' | 'info' | 'setter';
  /** Dynamic effective move type (used for Weather Ball). */
  dynamicType?: CreatureType;
  /** Dynamic effective move power (used for Weather Ball). */
  dynamicPower?: number;
  /** Dynamic accuracy override (100 = never misses, 50 = reduced). */
  dynamicAccuracy?: number | true;
  /** Effective power multiplier for display (e.g. 1.5, 0.5). */
  powerMultiplier?: number;
}

const WEATHER_SEED_STORAGE_KEY = 'csovimon_weather_seed_v1';
let cachedWeatherSeed: number | null = null;

function generateRandomSeed(): number {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      return buf[0] || Math.floor(Math.random() * 0xffffffff);
    }
  } catch {
    // Fallback to Math.random
  }
  return Math.floor(Math.random() * 0xffffffff) >>> 0;
}

/**
 * Loads (or generates once) a random weather seed so each playthrough/browser gets
 * a unique random multi-day weather sequence while keeping the active 3-day forecast stable.
 */
export function getOrCreateWeatherSeed(): number {
  if (cachedWeatherSeed !== null) return cachedWeatherSeed;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(WEATHER_SEED_STORAGE_KEY);
      if (raw) {
        const parsed = Number.parseInt(raw, 10);
        if (Number.isFinite(parsed) && parsed > 0) {
          cachedWeatherSeed = parsed >>> 0;
          return cachedWeatherSeed;
        }
      }
      const fresh = generateRandomSeed() || 1;
      window.localStorage.setItem(WEATHER_SEED_STORAGE_KEY, String(fresh));
      cachedWeatherSeed = fresh;
      return fresh;
    }
  } catch {
    // Ignore storage quota/privacy errors
  }
  cachedWeatherSeed = generateRandomSeed() || 1;
  return cachedWeatherSeed;
}

const INDOOR_ZONES: ReadonlySet<ZoneId> = new Set<ZoneId>([
  'room',
  'bathroom',
  'panel',
  'panel_f3',
  'panel_lift',
  'panel_lobby',
  'panel_trafik',
  'panel_garage4',
  'panel_zugkocsma'
]);

export function isOutdoorZone(zoneId: ZoneId): boolean {
  return !INDOOR_ZONES.has(zoneId);
}

export function normalizeWeatherId(
  raw?: string | null
): BattleWeatherId | 'hail' | 'desolateland' | 'primordialsea' {
  const low = (raw || '').toLowerCase().replace(/[^a-z]/g, '');
  if (low === 'sunnyday' || low === 'sun') return 'sunnyday';
  if (low === 'desolateland') return 'desolateland';
  if (low === 'raindance' || low === 'rain') return 'raindance';
  if (low === 'primordialsea') return 'primordialsea';
  if (low === 'sandstorm' || low === 'sand') return 'sandstorm';
  if (low === 'snowscape' || low === 'snow') return 'snowscape';
  if (low === 'hail') return 'hail';
  return 'clear';
}

/**
 * Multiplier for direct outdoor sunlight and moonlight intensity based on weather.
 * Heavy cloud cover during rain suppresses both sun glare and bright moonlight bloom
 * while leaving artificial lamps and windows glowing normally.
 */
export function getWeatherCelestialLightScale(raw?: string | null): number {
  const norm = normalizeWeatherId(raw);
  if (norm === 'primordialsea') return 0.04;
  if (norm === 'raindance') return 0.08;
  if (norm === 'snowscape' || norm === 'hail') return 0.28;
  if (norm === 'sandstorm') return 0.32;
  return 1;
}

export const WEATHER_META_MAP: Record<string, WeatherMeta> = {
  clear: {
    id: 'clear',
    label: 'Tiszta idő',
    shortLabel: 'Tiszta',
    icon: 'clear',
    shortEffects: 'Nincs aktív időjárási módosító',
    description: 'Nyugodt, csapadékmentes égbolt. A támadások alap erővel és pontossággal működnek.',
    badgeClass: 'border-slate-500/70 bg-slate-950/85 text-slate-200',
    textClass: 'text-slate-200',
    accentHex: '#94a3b8'
  },
  sunnyday: {
    id: 'sunnyday',
    label: 'Napsütés',
    shortLabel: 'Napos',
    icon: 'sun',
    shortEffects: 'Paprika ×1.5 · Fröccs ×0.5 · Napsugár azonnali · Villám/Hurrikán 50%',
    description:
      'Gen 9: Paprika támadások ×1.5, Fröccs ×0.5 (Gőz-hullám ×1.5), Napsugár azonnali, Növekedés +2/+2, Reggeli Nap/Holdfény/Szintézis 2/3 HP, Villám és Hurrikán 50% találat, nem fagyhatsz meg.',
    badgeClass: 'border-amber-400/80 bg-amber-950/85 text-amber-100',
    textClass: 'text-amber-200',
    accentHex: '#fbbf24'
  },
  desolateland: {
    id: 'desolateland',
    label: 'Hőségriadó',
    shortLabel: 'Hőség',
    icon: 'sun',
    shortEffects: 'Paprika ×1.5 · Fröccs elpárolog! · Napsugár azonnali',
    description:
      'Extrém hőség (Gen 9): a Paprika ×1.5 erővel sebez, a Fröccs támadások elpárolognak, a Napsugár azonnali, a fagyás tiltott.',
    badgeClass: 'border-orange-400/90 bg-orange-950/90 text-orange-100',
    textClass: 'text-orange-200',
    accentHex: '#f97316'
  },
  raindance: {
    id: 'raindance',
    label: 'Eső',
    shortLabel: 'Eső',
    icon: 'rain',
    shortEffects: 'Fröccs ×1.5 · Paprika ×0.5 · Villám/Hurrikán 100% · Napsugár ×0.5',
    description:
      'Gen 9: Fröccs támadások ×1.5, Paprika ×0.5, Villám és Hurrikán biztosan betalál, Napsugár ×0.5 erő, gyógyító fénymozdulatok 1/4 HP-t töltenek.',
    badgeClass: 'border-sky-400/80 bg-sky-950/85 text-sky-100',
    textClass: 'text-sky-200',
    accentHex: '#38bdf8'
  },
  primordialsea: {
    id: 'primordialsea',
    label: 'Özönvíz',
    shortLabel: 'Özönvíz',
    icon: 'rain',
    shortEffects: 'Fröccs ×1.5 · Paprika kialszik! · Villám/Hurrikán 100%',
    description:
      'Extrém vihar (Gen 9): a Fröccs ×1.5 erővel sebez, a Paprika támadások kialszanak, Villám és Hurrikán biztosan betalál.',
    badgeClass: 'border-blue-400/90 bg-blue-950/90 text-blue-100',
    textClass: 'text-blue-200',
    accentHex: '#3b82f6'
  },
  sandstorm: {
    id: 'sandstorm',
    label: 'Homokvihar',
    shortLabel: 'Homok',
    icon: 'sand',
    shortEffects: 'Tégla SpV ×1.5 · 1/16 HP sebzés (kiv. Tégla/Aszfalt/Bádog)',
    description:
      'Gen 9: Tégla lények Sp. Védelme ×1.5. Minden más (nem Tégla/Aszfalt/Bádog) lény 1/16 max HP-t veszít körönként. Napsugár ×0.5, Szintézis/Holdfény/Reggeli Nap 1/4 HP.',
    badgeClass: 'border-yellow-500/80 bg-stone-900/90 text-amber-100',
    textClass: 'text-amber-300',
    accentHex: '#eab308'
  },
  snowscape: {
    id: 'snowscape',
    label: 'Hóesés',
    shortLabel: 'Hóesés',
    icon: 'snow',
    shortEffects: 'Fagyos Véd ×1.5 · Nincs sebzés · Hóvihar 100% · Sarki Fátyol OK',
    description:
      'Gen 9 Hóesés: a régi jégesővel ellentétben NEM sebez! A Fagyos lények Védelme ×1.5, a Hóvihar biztosan betalál, és aktiválható a Sarki Fátyol.',
    badgeClass: 'border-cyan-300/80 bg-slate-900/90 text-cyan-100',
    textClass: 'text-cyan-200',
    accentHex: '#67e8f9'
  },
  hail: {
    id: 'hail',
    label: 'Jégeső',
    shortLabel: 'Jégeső',
    icon: 'snow',
    shortEffects: '1/16 HP sebzés (kiv. Fagyos) · Hóvihar 100% · Sarki Fátyol OK',
    description:
      'Klasszikus jégeső: körönként 1/16 max HP sebzés a nem Fagyos lényeknek, Hóvihar biztosan betalál, aktiválható a Sarki Fátyol.',
    badgeClass: 'border-sky-300/80 bg-slate-900/90 text-sky-100',
    textClass: 'text-sky-200',
    accentHex: '#7dd3fc'
  }
};

export function getWeatherMeta(raw?: string | null): WeatherMeta {
  const norm = normalizeWeatherId(raw);
  return WEATHER_META_MAP[norm] || WEATHER_META_MAP.clear;
}

const SEASON_ACTIVE_WEATHER_POOL: Record<SeasonId, BattleWeatherId[]> = {
  spring: ['raindance', 'raindance', 'sunnyday', 'sunnyday'],
  summer: ['sunnyday', 'sunnyday', 'sunnyday', 'raindance', 'sandstorm'],
  autumn: ['raindance', 'raindance', 'sunnyday', 'sandstorm'],
  winter: ['snowscape', 'snowscape', 'snowscape', 'raindance']
};

const SEASON_DAY_EVENT_CHANCE: Record<SeasonId, number> = {
  spring: 0.62,
  summer: 0.66,
  autumn: 0.58,
  winter: 0.7
};

const BLOCK_HOURS = 4;
const BLOCKS_PER_DAY = 24 / BLOCK_HOURS; // 6 blocks: 00-04, 04-08, 08-12, 12-16, 16-20, 20-24

function hash32(seed: number, a: number, b: number, c: number, season: SeasonId): number {
  let h = seed >>> 0;
  h = Math.imul(h ^ (a + 0x9e3779b9), 0x85ebca6b);
  h = Math.imul(h ^ (b + 0xc2b2ae35), 0x27d4eb2f);
  h = Math.imul(h ^ (c + 0x165667b1), 0x85ebca6b);
  for (let i = 0; i < season.length; i++) {
    h = Math.imul(h ^ season.charCodeAt(i), 0x27d4eb2f);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  return (h >>> 0) / 0x100000000;
}

function getZoneBias(zoneId: ZoneId): number {
  if (zoneId === 'hortobagy') return 1;
  if (zoneId === 'kobanya') return 2;
  return 0;
}

/**
 * Generates the random 6-block weather schedule for a given day using the persisted
 * random seed. Some days are completely clear ("nem várható időjárás"), while active
 * days roll 1–4 blocks of season-weighted Gen 9 weather.
 */
function getDailySchedule(
  gameDay: number,
  season: SeasonId,
  zoneId: ZoneId,
  weatherSeed?: number
): BattleWeatherId[] {
  const seed = weatherSeed ?? getOrCreateWeatherSeed();
  const zoneBias = getZoneBias(zoneId);
  const schedule: BattleWeatherId[] = new Array(BLOCKS_PER_DAY).fill('clear');

  const dayRoll = hash32(seed, gameDay, 99, zoneBias, season);
  const chance = SEASON_DAY_EVENT_CHANCE[season] ?? 0.62;
  if (dayRoll > chance) {
    return schedule; // Entire day stays clear!
  }

  const pool = SEASON_ACTIVE_WEATHER_POOL[season] || SEASON_ACTIVE_WEATHER_POOL.spring;
  const pickType = (slotSeed: number): BattleWeatherId => {
    const r = hash32(seed, gameDay, slotSeed + 200, zoneBias, season);
    if (zoneId === 'hortobagy' && season !== 'winter' && r > 0.72) {
      return 'sandstorm';
    }
    return pool[Math.floor(r * pool.length) % pool.length];
  };

  // Pick a single random weather front strictly lasting 4..24 hours (1..6 four-hour blocks)
  // clamped cleanly inside the day so forecast windows always read clearly (e.g. 08–12 or 00–24).
  const durationBlocks = 1 + Math.floor(hash32(seed, gameDay, 31, zoneBias, season) * BLOCKS_PER_DAY); // 1..6 blocks (4..24h)
  const maxStart = BLOCKS_PER_DAY - durationBlocks;
  const startBlock =
    maxStart > 0 ? Math.floor(hash32(seed, gameDay, 17, zoneBias, season) * (maxStart + 1)) : 0;
  const primaryWeather = pickType(1);
  for (let i = 0; i < durationBlocks; i++) {
    schedule[startBlock + i] = primaryWeather;
  }

  return schedule;
}

/**
 * Returns the active Gen 9 weather state for the given day/time/zone.
 * Indoors always reports `id: 'clear'` for battle while still providing `outsideId`.
 */
export function getWorldWeather(
  gameDay: number,
  gameMinutes: number,
  season: SeasonId,
  zoneId: ZoneId,
  weatherSeed?: number
): WorldWeatherState {
  const seed = weatherSeed ?? getOrCreateWeatherSeed();
  const normMin = normalizeMinutes(gameMinutes);
  const currentHour = Math.floor(normMin / 60);
  const blockIdx = Math.floor(currentHour / BLOCK_HOURS);
  const nextHourInBlock = (blockIdx + 1) * BLOCK_HOURS;
  const nextShiftHours = Math.max(1, nextHourInBlock - currentHour);

  const todaySchedule = getDailySchedule(gameDay, season, zoneId, seed);
  const outsideId = todaySchedule[blockIdx] || 'clear';

  const nextBlockDay = nextHourInBlock >= 24 ? gameDay + 1 : gameDay;
  const nextBlockIdx = nextHourInBlock >= 24 ? 0 : blockIdx + 1;
  const nextSchedule =
    nextBlockDay === gameDay
      ? todaySchedule
      : getDailySchedule(nextBlockDay, season, zoneId, seed);
  const nextOutsideId = nextSchedule[nextBlockIdx] || 'clear';

  const outdoor = isOutdoorZone(zoneId);
  const activeId: BattleWeatherId = outdoor ? outsideId : 'clear';

  return {
    id: activeId,
    outsideId,
    isOutdoor: outdoor,
    meta: getWeatherMeta(activeId),
    outsideMeta: getWeatherMeta(outsideId),
    nextShiftHours,
    nextLabel: getWeatherMeta(nextOutsideId).shortLabel
  };
}

function fmtHour(h: number): string {
  return String(h).padStart(2, '0');
}

export interface WeatherHourBlock {
  blockIndex: number;
  fromHour: number;
  toHour: number;
  label: string;
  weatherId: BattleWeatherId;
  meta: WeatherMeta;
  isCurrent: boolean;
}

/**
 * Returns today's six 4-hour blocks (`00–04` .. `20–24`) for the phone Weather app timeline.
 */
export function getTodayWeatherBlocks(
  gameDay: number,
  gameMinutes: number,
  season: SeasonId,
  zoneId: ZoneId,
  weatherSeed?: number
): WeatherHourBlock[] {
  const seed = weatherSeed ?? getOrCreateWeatherSeed();
  const schedule = getDailySchedule(gameDay, season, zoneId, seed);
  const currentBlock = Math.floor(Math.floor(normalizeMinutes(gameMinutes) / 60) / BLOCK_HOURS);
  return schedule.map((wId, idx) => {
    const fromHour = idx * BLOCK_HOURS;
    const toHour = (idx + 1) * BLOCK_HOURS;
    return {
      blockIndex: idx,
      fromHour,
      toHour,
      label: `${fmtHour(fromHour)}–${fmtHour(toHour)}`,
      weatherId: wId,
      meta: getWeatherMeta(wId),
      isCurrent: idx === currentBlock
    };
  });
}

/**
 * Builds a 3-day upcoming forecast (tomorrow + next 2 days) showing whether any active
 * Gen 9 weather phenomenon is expected on each day and during which hours.
 */
export function getThreeDayForecast(
  gameDay: number,
  season: SeasonId,
  zoneId: ZoneId,
  weatherSeed?: number
): DayWeatherForecast[] {
  const seed = weatherSeed ?? getOrCreateWeatherSeed();
  const forecasts: DayWeatherForecast[] = [];

  for (let offset = 1; offset <= 3; offset++) {
    const targetDay = gameDay + offset;
    const schedule = getDailySchedule(targetDay, season, zoneId, seed);

    // Group consecutive non-clear identical blocks into clean time windows
    const windows: ForecastWindow[] = [];
    const counts: Partial<Record<BattleWeatherId, number>> = {};

    let i = 0;
    while (i < BLOCKS_PER_DAY) {
      const wId = schedule[i];
      if (wId === 'clear') {
        i += 1;
        continue;
      }
      let j = i + 1;
      while (j < BLOCKS_PER_DAY && schedule[j] === wId) {
        j += 1;
      }
      const fromHour = i * BLOCK_HOURS;
      const toHour = j * BLOCK_HOURS;
      const meta = getWeatherMeta(wId);
      windows.push({
        fromHour,
        toHour,
        timeRange: `${fmtHour(fromHour)}–${fmtHour(toHour)}`,
        weatherId: wId,
        meta
      });
      counts[wId] = (counts[wId] || 0) + (j - i);
      i = j;
    }

    let dominantId: BattleWeatherId = 'clear';
    let maxBlocks = 0;
    (Object.keys(counts) as BattleWeatherId[]).forEach((k) => {
      const c = counts[k] || 0;
      if (c > maxBlocks) {
        maxBlocks = c;
        dominantId = k;
      }
    });

    const hasWeather = windows.length > 0;
    const label = offset === 1 ? `Holnap · ${targetDay}. nap` : `${targetDay}. nap`;
    const windowSummary = hasWeather
      ? windows.map((w) => `${w.timeRange} ${w.meta.shortLabel}`).join(' · ')
      : 'Egész nap tiszta';

    forecasts.push({
      gameDay: targetDay,
      label,
      hasWeather,
      dominantId,
      dominantMeta: getWeatherMeta(dominantId),
      windows,
      windowSummary
    });
  }

  return forecasts;
}

/**
 * Returns live Gen 9 move interaction info for the active battle weather.
 */
export function getMoveWeatherImpact(
  sdMoveId: string,
  activeWeatherRaw: string | null | undefined,
  moveType: CreatureType,
  moveCategory: 'physical' | 'special' | 'status',
  movePower: number
): MoveWeatherImpact | null {
  const id = (sdMoveId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const w = normalizeWeatherId(activeWeatherRaw);
  const isSun = w === 'sunnyday' || w === 'desolateland';
  const isRain = w === 'raindance' || w === 'primordialsea';
  const isSand = w === 'sandstorm';
  const isSnow = w === 'snowscape' || w === 'hail';

  // Weather-setting moves always show a helpful setter badge
  if (id === 'sunnyday') {
    return {
      shortTag: 'Napsütést idéz (5 kör)',
      tooltip: 'Paprika ×1.5, Fröccs ×0.5, Napsugár azonnali, Villám/Hurrikán 50%',
      tone: 'setter'
    };
  }
  if (id === 'raindance') {
    return {
      shortTag: 'Esőt idéz (5 kör)',
      tooltip: 'Fröccs ×1.5, Paprika ×0.5, Villám/Hurrikán 100%',
      tone: 'setter'
    };
  }
  if (id === 'sandstorm') {
    return {
      shortTag: 'Homokvihart idéz (5 kör)',
      tooltip: 'Tégla SpV ×1.5, 1/16 HP körönkénti sebzés más típusoknak',
      tone: 'setter'
    };
  }
  if (id === 'snowscape' || id === 'chillyreception') {
    return {
      shortTag: 'Hóesést idéz (5 kör)',
      tooltip: 'Gen 9: nincs sebzés, Fagyos Véd ×1.5, Hóvihar 100%, Sarki Fátyol OK',
      tone: 'setter'
    };
  }
  if (id === 'hail') {
    return {
      shortTag: 'Jégesőt idéz (5 kör)',
      tooltip: '1/16 HP sebzés (kiv. Fagyos), Hóvihar 100%, Sarki Fátyol OK',
      tone: 'setter'
    };
  }

  // Weather Ball changes type and doubles to 100 BP in any active weather
  if (id === 'weatherball') {
    if (isSun) {
      return {
        shortTag: 'Paprika · 100 erő!',
        tooltip: 'Napsütésben Paprika típusú és duplázott (100) erősségű!',
        tone: 'buff',
        dynamicType: 'Paprika',
        dynamicPower: 100
      };
    }
    if (isRain) {
      return {
        shortTag: 'Fröccs · 100 erő!',
        tooltip: 'Esőben Fröccs típusú és duplázott (100) erősségű!',
        tone: 'buff',
        dynamicType: 'Fröccs',
        dynamicPower: 100
      };
    }
    if (isSand) {
      return {
        shortTag: 'Tégla · 100 erő!',
        tooltip: 'Homokviharban Tégla típusú és duplázott (100) erősségű!',
        tone: 'buff',
        dynamicType: 'Tégla',
        dynamicPower: 100
      };
    }
    if (isSnow) {
      return {
        shortTag: 'Fagyos · 100 erő!',
        tooltip: 'Hóesésben/Jégesőben Fagyos típusú és duplázott (100) erősségű!',
        tone: 'buff',
        dynamicType: 'Fagyos',
        dynamicPower: 100
      };
    }
    return {
      shortTag: 'Időjárás-függő típus',
      tooltip: 'Aktív időjárásban megduplázódik (100 erő) és típust vált!',
      tone: 'info'
    };
  }

  // Aurora Veil strictly requires Snow or Hail
  if (id === 'auroraveil') {
    return isSnow
      ? {
          shortTag: 'Hó/Jég: Aktiválható!',
          tooltip: 'Aktív Hóesés/Jégeső alatt működik a Sarki Fátyol.',
          tone: 'buff'
        }
      : {
          shortTag: 'Csak Hóesésben!',
          tooltip: 'Jelenlegi időjárásban sikertelen lesz.',
          tone: 'nerf'
        };
  }

  // Accuracy modifiers
  if (id === 'thunder' || id === 'hurricane') {
    if (isRain) {
      return {
        shortTag: 'Eső: 100% találat!',
        tooltip: 'Esőben soha nem hibázik!',
        tone: 'buff',
        dynamicAccuracy: true
      };
    }
    if (isSun) {
      return {
        shortTag: 'Napsütés: 50% találat',
        tooltip: 'Erős napsütésben csökken a pontossága 50%-ra.',
        tone: 'nerf',
        dynamicAccuracy: 50
      };
    }
  }

  if (id === 'blizzard') {
    if (isSnow) {
      return {
        shortTag: 'Hó/Jég: 100% találat!',
        tooltip: 'Hóesésben/Jégesőben soha nem hibázik!',
        tone: 'buff',
        dynamicAccuracy: true
      };
    }
  }

  // Solar Beam & Solar Blade
  if (id === 'solarbeam' || id === 'solarblade') {
    if (isSun) {
      return {
        shortTag: 'Napsütés: azonnali!',
        tooltip: 'Töltőkör nélkül azonnal elsül!',
        tone: 'buff'
      };
    }
    if (isRain || isSand || isSnow) {
      return {
        shortTag: 'Időjárás: ×0.5 erő',
        tooltip: 'Rossz időben megfeleződik a sebzése.',
        tone: 'nerf',
        powerMultiplier: 0.5
      };
    }
  }

  // Electro Shot (Gen 9)
  if (id === 'electroshot' && isRain) {
    return {
      shortTag: 'Eső: azonnali (+SpT)',
      tooltip: 'Esőben töltőkör nélkül sül el!',
      tone: 'buff'
    };
  }

  // Growth
  if (id === 'growth' && isSun) {
    return {
      shortTag: 'Napsütés: +2/+2 Tám/SpT',
      tooltip: 'Napsütésben duplán növeli a Támadást és Sp. Támadást!',
      tone: 'buff'
    };
  }

  // Weather healing moves
  if (id === 'synthesis' || id === 'morningsun' || id === 'moonlight') {
    if (isSun) {
      return {
        shortTag: 'Napsütés: 2/3 HP gyógyít',
        tooltip: 'Napsütésben a max HP 66%-át gyógyítja.',
        tone: 'buff'
      };
    }
    if (isRain || isSand || isSnow) {
      return {
        shortTag: 'Időjárás: csak 1/4 HP',
        tooltip: 'Napsütésen kívül csak a max HP 25%-át gyógyítja.',
        tone: 'nerf'
      };
    }
  }

  if (id === 'shoreup' && isSand) {
    return {
      shortTag: 'Homok: 2/3 HP gyógyít',
      tooltip: 'Homokviharban a max HP 66%-át gyógyítja!',
      tone: 'buff'
    };
  }

  // Hydro Steam (Gen 9 signature boosted in sun)
  if (id === 'hydrosteam' && isSun) {
    return {
      shortTag: 'Napsütés: ×1.5 erő!',
      tooltip: 'Gen 9: napsütésben nem gyengül, hanem ×1.5-szeresre nő!',
      tone: 'buff',
      powerMultiplier: 1.5
    };
  }

  // Standard type-based Gen 9 power multipliers for damaging moves
  if (moveCategory !== 'status' && movePower > 0) {
    if (moveType === 'Paprika') {
      if (isSun) {
        return {
          shortTag: 'Napsütés: ×1.5 erő',
          tooltip: 'A napsütés felerősíti a Paprika mozdulatokat.',
          tone: 'buff',
          powerMultiplier: 1.5
        };
      }
      if (w === 'primordialsea') {
        return {
          shortTag: 'Özönvíz: hatástalan!',
          tooltip: 'Özönvízben a Paprika támadások kialszanak.',
          tone: 'nerf',
          powerMultiplier: 0
        };
      }
      if (isRain) {
        return {
          shortTag: 'Eső: ×0.5 erő',
          tooltip: 'Az eső megfelezi a Paprika támadások erejét.',
          tone: 'nerf',
          powerMultiplier: 0.5
        };
      }
    }

    if (moveType === 'Fröccs') {
      if (isRain) {
        return {
          shortTag: 'Eső: ×1.5 erő',
          tooltip: 'Az eső felerősíti a Fröccs mozdulatokat.',
          tone: 'buff',
          powerMultiplier: 1.5
        };
      }
      if (w === 'desolateland') {
        return {
          shortTag: 'Hőség: hatástalan!',
          tooltip: 'Hőségriadóban a Fröccs támadások elpárolognak.',
          tone: 'nerf',
          powerMultiplier: 0
        };
      }
      if (isSun) {
        return {
          shortTag: 'Napsütés: ×0.5 erő',
          tooltip: 'A napsütés megfelezi a Fröccs támadások erejét.',
          tone: 'nerf',
          powerMultiplier: 0.5
        };
      }
    }
  }

  return null;
}
