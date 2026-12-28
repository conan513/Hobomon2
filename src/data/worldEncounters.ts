import { ZoneId } from '../types/game';
import { SeasonId } from '../utils/timeOfDay';
import { LootContainerEntryInput } from '../utils/inventoryTetris';
import { getRouteSummaryEntries } from './kantoRoutes';

export type TimeBucket = 'reggel' | 'nappal' | 'este' | 'ejjel';

/** Outdoor zones where random ground loot is dynamically dropped by roaming NPCs and cleaned up by scavengers. */
export const NPC_LOOT_ZONES: ReadonlySet<ZoneId> = new Set<ZoneId>([
  'panel_courtyard',
  'panel_storage',
  'panel_parking',
  'panel_playground'
]);

export type DistrictEventId =
  | 'csendes_nap'
  | 'lomtalanitas'
  | 'galambinvazio'
  | 'nyugdij_akcio'
  | 'kodos_ejjel';

export interface DailyDistrictEvent {
  id: DistrictEventId;
  title: string;
  shortLabel: string;
  description: string;
  accentHex: string;
}

export const DISTRICT_EVENTS: Record<DistrictEventId, DailyDistrictEvent> = {
  csendes_nap: {
    id: 'csendes_nap',
    title: 'Nyugodt lakótelepi nap',
    shortLabel: 'Csendes nap',
    description: 'Szokásos forgalom, néhány zörgő zacskó és beszélgető szomszédok.',
    accentHex: '#94a3b8'
  },
  lomtalanitas: {
    id: 'lomtalanitas',
    title: 'Lomtalanítás',
    shortLabel: 'Lomtalanítás',
    description: 'Több kuka- és tároló-találkozás, jobb tárgyak és extra palackok!',
    accentHex: '#f59e0b'
  },
  galambinvazio: {
    id: 'galambinvazio',
    title: 'Galambinvázió',
    shortLabel: 'Galambinvázió',
    description: 'A galambbandák elárasztották a teret — könnyű harcok és jobb ritka esély!',
    accentHex: '#38bdf8'
  },
  nyugdij_akcio: {
    id: 'nyugdij_akcio',
    title: 'Nyugdíjnap · Trafik-akció',
    shortLabel: 'Nyugdíjnap',
    description: 'Több pénzes zsákmány és aktívabb arcok a parkoló és a trafik környékén.',
    accentHex: '#34d399'
  },
  kodos_ejjel: {
    id: 'kodos_ejjel',
    title: 'Ködös éjszaka',
    shortLabel: 'Ködös éj',
    description: 'Sötétedés után furcsa, ritka lények bukkannak fel a játszótér és a sarkok körül.',
    accentHex: '#a78bfa'
  }
};

export function getTimeBucket(gameMinutes: number): TimeBucket {
  const m = ((Math.floor(gameMinutes) % 1440) + 1440) % 1440;
  if (m >= 300 && m < 600) return 'reggel';
  if (m >= 600 && m < 1020) return 'nappal';
  if (m >= 1020 && m < 1320) return 'este';
  return 'ejjel';
}

export type TrafikOpenStatus = 'open' | 'lunch' | 'closed';

/** Nemzeti Dohánybolt schedule: open 06:00–12:00 and 13:00–19:00 (12h shift), lunch break 12:00–13:00. */
export function getTrafikOpenStatus(gameMinutes: number): TrafikOpenStatus {
  const m = ((Math.floor(gameMinutes) % 1440) + 1440) % 1440;
  if (m >= 720 && m < 780) return 'lunch';
  if (m >= 360 && m < 1140) return 'open';
  return 'closed';
}

export type ZugkocsmaOpenStatus = 'open' | 'midday_closed' | 'night_closed';

/** Unmarked basement zugkocsma schedule: open 05:00–10:00 and 14:00–24:00, closed 10:00–14:00 and 00:00–05:00. */
export function getZugkocsmaOpenStatus(gameMinutes: number): ZugkocsmaOpenStatus {
  const m = ((Math.floor(gameMinutes) % 1440) + 1440) % 1440;
  if (m >= 300 && m < 600) return 'open';
  if (m >= 600 && m < 840) return 'midday_closed';
  if (m >= 840 && m < 1440) return 'open';
  return 'night_closed';
}

export const TIME_BUCKET_LABELS: Record<TimeBucket, string> = {
  reggel: 'Reggel',
  nappal: 'Nappal',
  este: 'Este',
  ejjel: 'Éjjel'
};

/** Small deterministic seeded PRNG (mulberry32). */
function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyDistrictEvent(gameDay: number): DailyDistrictEvent {
  if (gameDay <= 1) return DISTRICT_EVENTS.galambinvazio;
  const rng = makeRng(hashSeed(`district_event_${gameDay}`));
  const roll = rng();
  if (roll < 0.22) return DISTRICT_EVENTS.lomtalanitas;
  if (roll < 0.44) return DISTRICT_EVENTS.galambinvazio;
  if (roll < 0.64) return DISTRICT_EVENTS.nyugdij_akcio;
  if (roll < 0.82) return DISTRICT_EVENTS.kodos_ejjel;
  return DISTRICT_EVENTS.csendes_nap;
}

export type EncounterOutcomeKind = 'battle' | 'bottles' | 'mystery_bag' | 'beggar_tip';

export interface ActiveWorldEncounter {
  /** Unique per (zone, day, timeBucket, slotId) for cooldown tracking. */
  key: string;
  slotId: string;
  zoneId: ZoneId;
  x: number;
  y: number;
  kind: EncounterOutcomeKind;
  cueLabel: string;
  propTitle: string;
  propHint: string;
  accent: 'amber' | 'sky' | 'emerald' | 'violet';
  /** If kind === 'battle' */
  speciesId?: string;
  level?: number;
  isRare?: boolean;
  /** If kind === 'bottles' | 'mystery_bag' */
  forintReward?: number;
  itemId?: string;
  itemCount?: number;
  flavorText?: string;
  /** If kind === 'beggar_tip' */
  passerbyQuote?: string;
  costForint?: number;
  giftItemId?: string;
  giftItemCount?: number;
  giftTip?: string;
}

interface CandidateSlot {
  id: string;
  x: number;
  y: number;
  propTitle: string;
  cueLabel: string;
  propHint: string;
  times?: TimeBucket[];
  seasons?: SeasonId[];
  weight?: number;
  bias?: EncounterOutcomeKind;
}

const ZONE_SLOTS: Partial<Record<ZoneId, CandidateSlot[]>> = {
  panel_courtyard: [
    {
      id: 'cy_left_alley',
      x: 2,
      y: 8,
      propTitle: 'Sarki sötét átjáró',
      cueLabel: 'Zörög',
      propHint: 'Valami mozog a bal saroknál a tároló felé vezető árnyékban.',
      times: ['este', 'ejjel', 'reggel'],
      weight: 1.3
    },
    {
      id: 'cy_cart',
      x: 6,
      y: 8,
      propTitle: 'Bevásárlókocsi & bringa',
      cueLabel: 'Csörög',
      propHint: 'Üres flakonok csattognak a kocsiban.',
      bias: 'bottles',
      weight: 1.2
    },
    {
      id: 'cy_blue_bin',
      x: 8,
      y: 8,
      propTitle: 'Kék szelektív kuka',
      cueLabel: 'Matat',
      propHint: 'Mintha egy fej bukkant volna ki a kartonok alól.',
      weight: 1.15
    },
    {
      id: 'cy_bench',
      x: 10,
      y: 8,
      propTitle: 'Virágpárnás pad',
      cueLabel: 'Szotyizik',
      propHint: 'Valaki ott üldögél a pad alatt a morzsák között.',
      times: ['reggel', 'nappal', 'este'],
      weight: 1.1
    },
    {
      id: 'cy_door_lamp',
      x: 13,
      y: 8,
      propTitle: 'Kapualji lámpafény',
      cueLabel: 'Kering',
      propHint: 'A kapu előtti lámpánál valami repked és zümmög.',
      times: ['este', 'ejjel'],
      weight: 1.35
    },
    {
      id: 'cy_planter',
      x: 17,
      y: 8,
      propTitle: 'Bokros virágláda',
      cueLabel: 'Susog',
      propHint: 'A bokor levelei ritmusra remegnek.',
      weight: 1.15
    },
    {
      id: 'cy_dumpster',
      x: 19,
      y: 8,
      propTitle: 'Zöld konténer & tévé',
      cueLabel: 'Puffan',
      propHint: 'A konténer teteje nagyot koppant belülről!',
      bias: 'battle',
      weight: 1.4
    },
    {
      id: 'cy_fence_corner',
      x: 23,
      y: 8,
      propTitle: 'Rácsos kerítés töve',
      cueLabel: 'Csillog',
      propHint: 'A rács mellé ejtettek egy gyanús zacskót.',
      bias: 'mystery_bag',
      weight: 1.1
    },
    {
      id: 'cy_cone',
      x: 15,
      y: 9,
      propTitle: 'Kátyús bója',
      cueLabel: 'Kopog',
      propHint: 'Valami nekikoppant a sárga bójának.',
      seasons: ['winter', 'autumn', 'spring'],
      weight: 1.0
    },
    {
      id: 'cy_snow_left',
      x: 4,
      y: 9,
      propTitle: 'Hókupac / hideg zug',
      cueLabel: 'Rezeg',
      propHint: 'A fal tövében megbújt valami a hideg elől.',
      seasons: ['winter'],
      weight: 1.45
    },
    {
      id: 'cy_warm_plaza',
      x: 21,
      y: 9,
      propTitle: 'Napos betonlap',
      cueLabel: 'Zsizseg',
      propHint: 'A felmelegedett betonlapon napozik egy helyi jószág.',
      seasons: ['summer', 'spring'],
      weight: 1.3
    }
  ],
  panel_storage: [
    {
      id: 'st_bike_pile',
      x: 6,
      y: 8,
      propTitle: 'Raklap & gumikupac',
      cueLabel: 'Zörög',
      propHint: 'Az öreg abroncsok közül kikandikál valami.',
      weight: 1.3
    },
    {
      id: 'st_gate',
      x: 12,
      y: 8,
      propTitle: 'Lakatolt tárolókapu',
      cueLabel: 'Csörög',
      propHint: 'A drótháló mögött csörög egy lánc — vagy egy eldobott flakon.',
      times: ['reggel', 'nappal', 'este', 'ejjel'],
      weight: 1.15
    },
    {
      id: 'st_recycling',
      x: 16,
      y: 8,
      propTitle: 'PET-palackos zsákok',
      cueLabel: 'Csillog',
      propHint: 'Ezek közt több hibátlan 50 forintos palack is lehet.',
      bias: 'bottles',
      weight: 1.35
    },
    {
      id: 'st_ashtray',
      x: 19,
      y: 8,
      propTitle: 'Fém hamutartó',
      cueLabel: 'Füstöl',
      propHint: 'Valaki pont itt hagyott egy félig elszívott cigit… meg még valamit.',
      times: ['este', 'ejjel', 'nappal'],
      weight: 1.1
    },
    {
      id: 'st_cabinet',
      x: 22,
      y: 8,
      propTitle: 'Rozsdás szekrény',
      cueLabel: 'Kopog',
      propHint: 'Belülről valami dühösen kopog.',
      times: ['este', 'ejjel'],
      weight: 1.25
    },
    {
      id: 'st_corner_shadow',
      x: 4,
      y: 9,
      propTitle: 'Sarki zsákok',
      cueLabel: 'Matat',
      propHint: 'Egy félreeső fekete zsák magától gurult arrébb.',
      weight: 1.2
    }
  ],
  panel_parking: [
    {
      id: 'pk_courtyard_fence',
      x: 3,
      y: 9,
      propTitle: 'Udvari vaskerítés',
      cueLabel: 'Csörög',
      propHint: 'A rács tövében egy elhagyott szatyor zörög.',
      bias: 'mystery_bag',
      weight: 1.15
    },
    {
      id: 'pk_garage_road',
      x: 6,
      y: 7,
      propTitle: 'Garázsokhoz vezető út',
      cueLabel: 'Zörög',
      propHint: 'A felfele vezető út széléről fura hang jön.',
      bias: 'battle',
      weight: 1.35
    },
    {
      id: 'pk_lada',
      x: 11,
      y: 8,
      propTitle: 'Rozsdás Lada mellett',
      cueLabel: 'Pattog',
      propHint: 'A Lada motorházteteje alól fura nesz hallatszik.',
      bias: 'battle',
      weight: 1.4
    },
    {
      id: 'pk_van',
      x: 18,
      y: 9,
      propTitle: 'Fehér furgon mellett',
      cueLabel: 'Suttog',
      propHint: 'A furgon árnyékában egy gyanús alak / lény lapul.',
      times: ['este', 'ejjel'],
      weight: 1.45
    },
    {
      id: 'pk_trafik_neon',
      x: 24,
      y: 9,
      propTitle: 'Trafik neonfénye',
      cueLabel: 'Apró?',
      propHint: 'A trafik előtt mindig történik valami este és nyugdíjnapon.',
      times: ['reggel', 'nappal', 'este', 'ejjel'],
      bias: 'beggar_tip',
      weight: 1.25
    }
  ],
  panel_garages: [
    {
      id: 'gr_door_1',
      x: 3,
      y: 9,
      propTitle: '1-es garázs raklapjai',
      cueLabel: 'Csörög',
      propHint: 'A falemezek mögött valaki rejtett valamit.',
      bias: 'mystery_bag',
      weight: 1.3
    },
    {
      id: 'gr_oil_drum',
      x: 5,
      y: 7,
      propTitle: 'Olajoshordó mellett',
      cueLabel: 'Zörög',
      propHint: 'A rozsdás hordó mögül kaparászás hallatszik.',
      bias: 'battle',
      weight: 1.35
    },
    {
      id: 'gr_open_4',
      x: 11,
      y: 8,
      propTitle: 'Nyitott 4-es garázs',
      cueLabel: 'Suttog',
      propHint: 'Éjjel a résnyire nyitott ajtó mögül fura zörej jön.',
      times: ['ejjel'],
      bias: 'battle',
      weight: 1.5
    },
    {
      id: 'gr_crate_5',
      x: 12,
      y: 9,
      propTitle: '5-ös garázs ládája',
      cueLabel: 'Pattog',
      propHint: 'A kék műanyag láda alatt mozog valami.',
      times: ['reggel', 'nappal', 'este', 'ejjel'],
      weight: 1.2
    }
  ],
  panel_playground: [
    {
      id: 'pg_seesaw',
      x: 6,
      y: 8,
      propTitle: 'Rozsdás libikóka',
      cueLabel: 'Nyikorog',
      propHint: 'A libikóka magától megbillent.',
      times: ['reggel', 'nappal', 'este', 'ejjel'],
      weight: 1.25
    },
    {
      id: 'pg_sandbox',
      x: 10,
      y: 8,
      propTitle: 'Homokozó széle',
      cueLabel: 'Ás',
      propHint: 'Friss kis kupac mozog a homokban.',
      seasons: ['spring', 'summer', 'autumn'],
      weight: 1.35
    },
    {
      id: 'pg_swings',
      x: 15,
      y: 8,
      propTitle: 'Hintaállvány',
      cueLabel: 'Leng',
      propHint: 'Szél sincs, mégis leng az egyik hinta...',
      times: ['este', 'ejjel'],
      weight: 1.45
    },
    {
      id: 'pg_bench',
      x: 17,
      y: 8,
      propTitle: 'Játszótéri pad',
      cueLabel: 'Csillog',
      propHint: 'A padon ott maradt egy zacskó üveg/flakon.',
      bias: 'bottles',
      weight: 1.2
    },
    {
      id: 'pg_bin',
      x: 20,
      y: 8,
      propTitle: 'Zöld játszótéri kuka',
      cueLabel: 'Zörög',
      propHint: 'Valami kiborította a papírzacskót.',
      weight: 1.2
    },
    {
      id: 'pg_bush_left',
      x: 3,
      y: 9,
      propTitle: 'Bozót / avarkupac',
      cueLabel: 'Susog',
      propHint: 'Mozog valami a bokor szélén.',
      seasons: ['autumn', 'spring', 'summer'],
      weight: 1.15
    },
    {
      id: 'pg_snow_park',
      x: 11,
      y: 9,
      propTitle: 'Hóember-maradvány',
      cueLabel: 'Didereg',
      propHint: 'Valami fázós és mérges bújt a hókupac alá.',
      seasons: ['winter'],
      weight: 1.5
    }
  ]
};

interface SpeciesEntry {
  speciesId: string;
  weight: number;
  minLv: number;
  maxLv: number;
  rare?: boolean;
}

const BASE_ZONE_POOL: Record<string, SpeciesEntry[]> = {
  panel_courtyard: [
    { speciesId: 'repontos_robi', weight: 32, minLv: 2, maxLv: 4 },
    { speciesId: 'toltottcigis_toni', weight: 26, minLv: 2, maxLv: 4 },
    { speciesId: 'szotyis_sanyi', weight: 24, minLv: 2, maxLv: 4 },
    { speciesId: 'galamb_geza', weight: 28, minLv: 2, maxLv: 3 },
    { speciesId: 'kuka_karcsi', weight: 16, minLv: 2, maxLv: 4 },
    { speciesId: 'pad_pali', weight: 15, minLv: 2, maxLv: 4 },
    { speciesId: 'harmonikas_huba', weight: 10, minLv: 3, maxLv: 5, rare: true }
  ],
  panel_storage: [
    { speciesId: 'kuka_karcsi', weight: 30, minLv: 2, maxLv: 4 },
    { speciesId: 'patkany_peti', weight: 26, minLv: 2, maxLv: 4 },
    { speciesId: 'doboz_dani', weight: 26, minLv: 2, maxLv: 4 },
    { speciesId: 'palack_palko', weight: 22, minLv: 2, maxLv: 4 },
    { speciesId: 'csotany_csongor', weight: 20, minLv: 2, maxLv: 4 },
    { speciesId: 'repont_kiraly', weight: 6, minLv: 4, maxLv: 6, rare: true }
  ],
  panel_parking: [
    { speciesId: 'parkolo_pista', weight: 28, minLv: 2, maxLv: 4 },
    { speciesId: 'toltottcigis_toni', weight: 24, minLv: 2, maxLv: 4 },
    { speciesId: 'csikk_csaba', weight: 22, minLv: 2, maxLv: 4 },
    { speciesId: 'kerek_krisz', weight: 20, minLv: 3, maxLv: 5 },
    { speciesId: 'aram_anti', weight: 18, minLv: 2, maxLv: 4 },
    { speciesId: 'potlo_peti', weight: 12, minLv: 3, maxLv: 5, rare: true }
  ],
  panel_garages: [
    { speciesId: 'kerek_krisz', weight: 28, minLv: 2, maxLv: 4 },
    { speciesId: 'patkany_peti', weight: 24, minLv: 2, maxLv: 4 },
    { speciesId: 'doboz_dani', weight: 22, minLv: 2, maxLv: 4 },
    { speciesId: 'parkolo_pista', weight: 20, minLv: 2, maxLv: 4 },
    { speciesId: 'aram_anti', weight: 18, minLv: 3, maxLv: 5 },
    { speciesId: 'repont_kiraly', weight: 8, minLv: 4, maxLv: 6, rare: true }
  ],
  panel_playground: [
    { speciesId: 'vereb_viki', weight: 28, minLv: 2, maxLv: 4 },
    { speciesId: 'galamb_geza', weight: 24, minLv: 2, maxLv: 4 },
    { speciesId: 'szotyis_sanyi', weight: 22, minLv: 2, maxLv: 4 },
    { speciesId: 'kavics_karol', weight: 20, minLv: 2, maxLv: 4 },
    { speciesId: 'buksi_bogyo', weight: 16, minLv: 2, maxLv: 4 },
    { speciesId: 'postagalamb_pali', weight: 10, minLv: 3, maxLv: 5, rare: true }
  ]
};

const TIME_BONUS_POOL: Record<TimeBucket, SpeciesEntry[]> = {
  reggel: [
    { speciesId: 'vereb_viki', weight: 22, minLv: 2, maxLv: 3 },
    { speciesId: 'postas_palko', weight: 14, minLv: 2, maxLv: 4 },
    { speciesId: 'galamb_geza', weight: 18, minLv: 2, maxLv: 3 }
  ],
  nappal: [
    { speciesId: 'szotyis_sanyi', weight: 18, minLv: 2, maxLv: 4 },
    { speciesId: 'pad_pali', weight: 16, minLv: 2, maxLv: 4 },
    { speciesId: 'hazmester_hektor', weight: 10, minLv: 3, maxLv: 5, rare: true }
  ],
  este: [
    { speciesId: 'sikator_sanyi', weight: 18, minLv: 3, maxLv: 5 },
    { speciesId: 'gyufas_gyuri', weight: 16, minLv: 3, maxLv: 5 },
    { speciesId: 'hollo_hubert', weight: 14, minLv: 3, maxLv: 5, rare: true }
  ],
  ejjel: [
    { speciesId: 'ejszakai_erwin', weight: 22, minLv: 3, maxLv: 5 },
    { speciesId: 'patkany_peti', weight: 18, minLv: 3, maxLv: 5 },
    { speciesId: 'zarlatos_zoli', weight: 16, minLv: 3, maxLv: 5 },
    { speciesId: 'ludverc', weight: 6, minLv: 5, maxLv: 7, rare: true }
  ]
};

const SEASON_BONUS_POOL: Record<SeasonId, SpeciesEntry[]> = {
  spring: [
    { speciesId: 'husves_huba', weight: 16, minLv: 2, maxLv: 4 },
    { speciesId: 'vereb_viki', weight: 14, minLv: 2, maxLv: 4 },
    { speciesId: 'golya_gabi', weight: 8, minLv: 3, maxLv: 5, rare: true }
  ],
  summer: [
    { speciesId: 'langos_lali', weight: 16, minLv: 2, maxLv: 4 },
    { speciesId: 'siraly_sanyi', weight: 14, minLv: 2, maxLv: 4 },
    { speciesId: 'parazs_pisti', weight: 10, minLv: 3, maxLv: 5, rare: true }
  ],
  autumn: [
    { speciesId: 'szarka_szilvi', weight: 16, minLv: 2, maxLv: 4 },
    { speciesId: 'pipafust_pali', weight: 14, minLv: 3, maxLv: 5 },
    { speciesId: 'hollo_hubert', weight: 12, minLv: 3, maxLv: 5, rare: true }
  ],
  winter: [
    { speciesId: 'zuzmara_zsuzsi', weight: 18, minLv: 2, maxLv: 4 },
    { speciesId: 'jegcsap_jeno', weight: 16, minLv: 2, maxLv: 4 },
    { speciesId: 'teli_tamas', weight: 12, minLv: 3, maxLv: 5 },
    { speciesId: 'ho_bagoly', weight: 8, minLv: 4, maxLv: 6, rare: true }
  ]
};

const BAG_ITEMS = [
  { itemId: 'langos', label: 'langost', count: 1 },
  { itemId: 'apropenz', label: 'aprópénzt', count: 2 },
  { itemId: 'toltott_cigi', label: 'töltött cigit', count: 1 },
  { itemId: 'piros_arany', label: 'Piros Aranyat', count: 1 },
  { itemId: 'kaparos_sorsjegy', label: 'kaparós sorsjegyet', count: 1 }
] as const;

const PASSERBY_TIPS = [
  {
    quote: '„Szomszéd, nincs egy százasod kávéra? Mondok érte egy jó tippet a környékről!”',
    tip: '„Éjjel a játszótéren furcsa árnyak lengedeznek — ha ritkább lényt keresel, sötétedés után nézz ki!”'
  },
  {
    quote: '„Haver, dobj meg egy százassal a buszjegyre, cserébe adok valamit a szatyorból!”',
    tip: '„Télen a hókupacok és a fűtésrács mellett bújkálnak fagyos jószágok, nyáron inkább a padot kedvelik.”'
  },
  {
    quote: '„Ne haragudj, egy kis apró? A trafiknál hallottam egy kis infót…”',
    tip: '„Ha egymás után sok találkozást megnyersz, egyre jobb zsákmány és ritkább színű lény bukkanhat fel!”'
  },
  {
    quote: '„Testvér, egy százast megspórolnál nekem? Mindig meghálálom!”',
    tip: '„A lomtalanítós napokon a kukáknál és a tároló zsákjainál sokkal több értékes cuccot hagynak ott.”'
  }
];

function weightedPick<T extends { weight: number }>(items: T[], rng: () => number): T {
  const total = items.reduce((s, it) => s + it.weight, 0);
  let r = rng() * total;
  for (const it of items) {
    r -= it.weight;
    if (r <= 0) return it;
  }
  return items[0];
}

export function getActiveWorldEncounters(
  zoneId: ZoneId,
  gameDay: number,
  timeBucket: TimeBucket,
  season: SeasonId,
  clearedEncounters: Record<string, boolean>,
  streak = 0
): ActiveWorldEncounter[] {
  const allSlots = ZONE_SLOTS[zoneId];
  if (!allSlots || allSlots.length === 0) return [];

  const dailyEvent = getDailyDistrictEvent(gameDay);
  const rng = makeRng(hashSeed(`enc_${zoneId}_${gameDay}_${timeBucket}_${season}`));

  // Filter candidate slots by time & season
  const eligible = allSlots.filter((sl) => {
    if (sl.times && !sl.times.includes(timeBucket)) return false;
    if (sl.seasons && !sl.seasons.includes(season)) return false;
    return true;
  });

  if (eligible.length === 0) return [];

  // Weighted shuffle to pick 3–4 active spots per time bucket (bonus +1 on active event days)
  const targetCount = Math.min(
    eligible.length,
    dailyEvent.id === 'lomtalanitas' || dailyEvent.id === 'galambinvazio' ? 4 : 3
  );

  const pool = [...eligible];
  const chosen: CandidateSlot[] = [];
  while (chosen.length < targetCount && pool.length > 0) {
    const pick = weightedPick(
      pool.map((c) => ({ ...c, weight: c.weight ?? 1 })),
      rng
    );
    chosen.push(pick);
    const idx = pool.findIndex((x) => x.id === pick.id);
    if (idx >= 0) pool.splice(idx, 1);
  }

  // Strictly use the zone's authentic FireRed 12-slot Route spawn table
  const routeSummary = getRouteSummaryEntries(zoneId);
  const speciesPool: SpeciesEntry[] =
    routeSummary.length > 0
      ? routeSummary.map((entry) => {
          let weight = entry.totalRate;
          // Daily district events slightly nudge existing in-route species without leaking foreign spawns
          if (dailyEvent.id === 'kodos_ejjel' && (timeBucket === 'este' || timeBucket === 'ejjel') && entry.isRare) {
            weight = Math.round(weight * 2.2);
          } else if (dailyEvent.id === 'galambinvazio' && (entry.speciesId === 'galamb_geza' || entry.speciesId === 'vereb_viki')) {
            weight = Math.round(weight * 1.45);
          } else if (dailyEvent.id === 'lomtalanitas' && (entry.speciesId === 'kuka_karcsi' || entry.speciesId === 'csikk_csaba' || entry.speciesId === 'kavics_karol')) {
            weight = Math.round(weight * 1.4);
          }
          return {
            speciesId: entry.speciesId,
            weight,
            minLv: entry.minLv,
            maxLv: entry.maxLv,
            rare: entry.isRare
          };
        })
      : BASE_ZONE_POOL[zoneId] || BASE_ZONE_POOL.panel_courtyard;

  const out: ActiveWorldEncounter[] = [];

  for (const sl of chosen) {
    const key = `${zoneId}:${gameDay}:${timeBucket}:${sl.id}`;
    if (clearedEncounters[key]) continue;

    // Decide outcome kind with gentle variety (in NPC_LOOT_ZONES, free ground loot comes from roaming NPC drops!)
    const usesNpcLoot = NPC_LOOT_ZONES.has(zoneId);
    let kind: EncounterOutcomeKind;
    const roll = rng();
    if (usesNpcLoot) {
      if (sl.bias === 'beggar_tip' && roll < 0.55) {
        kind = 'beggar_tip';
      } else if (roll < 0.86) {
        kind = 'battle';
      } else {
        kind = 'beggar_tip';
      }
    } else if (sl.bias === 'bottles' && roll < 0.72) {
      kind = 'bottles';
    } else if (sl.bias === 'mystery_bag' && roll < 0.65) {
      kind = 'mystery_bag';
    } else if (sl.bias === 'beggar_tip' && roll < 0.62) {
      kind = 'beggar_tip';
    } else if (sl.bias === 'battle' && roll < 0.85) {
      kind = 'battle';
    } else {
      if (roll < 0.62) kind = 'battle';
      else if (roll < 0.78) kind = 'bottles';
      else if (roll < 0.9) kind = 'mystery_bag';
      else kind = 'beggar_tip';
    }

    if (kind === 'battle') {
      const picked = weightedPick(speciesPool, rng);
      const streakLvBoost = Math.min(2, Math.floor(streak / 3));
      const lv =
        picked.minLv +
        streakLvBoost +
        Math.floor(rng() * (picked.maxLv - picked.minLv + 1));
      out.push({
        key,
        slotId: sl.id,
        zoneId,
        x: sl.x,
        y: sl.y,
        kind: 'battle',
        cueLabel: picked.rare ? 'Ritka!' : sl.cueLabel,
        propTitle: sl.propTitle,
        propHint: sl.propHint,
        accent: picked.rare ? 'violet' : 'amber',
        speciesId: picked.speciesId,
        level: lv,
        isRare: Boolean(picked.rare)
      });
    } else if (kind === 'bottles') {
      const bottles =
        (dailyEvent.id === 'lomtalanitas' ? 4 : 2) + Math.floor(rng() * 4);
      const payout = bottles * 50 + (dailyEvent.id === 'nyugdij_akcio' ? 100 : 0);
      out.push({
        key,
        slotId: sl.id,
        zoneId,
        x: sl.x,
        y: sl.y,
        kind: 'bottles',
        cueLabel: 'Palackok',
        propTitle: sl.propTitle,
        propHint: sl.propHint,
        accent: 'sky',
        forintReward: payout,
        flavorText: `Vizsgáld át a kupacot (${bottles} db visszaváltható gyanús palack)!`
      });
    } else if (kind === 'mystery_bag') {
      const bonus = BAG_ITEMS[Math.floor(rng() * BAG_ITEMS.length)];
      const ft =
        (dailyEvent.id === 'nyugdij_akcio' ? 150 : 80) + Math.floor(rng() * 140);
      out.push({
        key,
        slotId: sl.id,
        zoneId,
        x: sl.x,
        y: sl.y,
        kind: 'mystery_bag',
        cueLabel: 'Szatyor',
        propTitle: sl.propTitle,
        propHint: sl.propHint,
        accent: 'emerald',
        forintReward: ft,
        itemId: bonus.itemId,
        itemCount: bonus.count,
        flavorText: 'Egy elhagyott szatyor — kattints a ? tárgyakra az átvizsgáláshoz!'
      });
    } else {
      const tip = PASSERBY_TIPS[Math.floor(rng() * PASSERBY_TIPS.length)];
      const gift = BAG_ITEMS[Math.floor(rng() * BAG_ITEMS.length)];
      out.push({
        key,
        slotId: sl.id,
        zoneId,
        x: sl.x,
        y: sl.y,
        kind: 'beggar_tip',
        cueLabel: 'Apró?',
        propTitle: 'Járókelő',
        propHint: sl.propHint,
        accent: 'emerald',
        costForint: 100,
        passerbyQuote: tip.quote,
        giftItemId: gift.itemId,
        giftItemCount: 1,
        giftTip: tip.tip
      });
    }
  }

  return out;
}

/**
 * Generates random ground loot dropped by a passing NPC (starts unexamined `?` in Tarkov loot view).
 */
export function rollNpcDroppedLoot(
  timeBucket: TimeBucket,
  eventId: DistrictEventId
): LootContainerEntryInput[] {
  const entries: LootContainerEntryInput[] = [];
  const countRoll = Math.random();
  const baseCount =
    eventId === 'lomtalanitas'
      ? 2 + (countRoll < 0.45 ? 2 : countRoll < 0.82 ? 1 : 0)
      : 1 + (countRoll < 0.25 ? 2 : countRoll < 0.68 ? 1 : 0);

  for (let i = 0; i < baseCount; i++) {
    const r = Math.random();
    if (r < 0.29) {
      entries.push({ itemId: 'bottle_pet', qty: 1 });
    } else if (r < 0.48) {
      entries.push({ itemId: 'bottle_alu', qty: 1 });
    } else if (r < 0.61) {
      entries.push({ itemId: 'bottle_glass', qty: 1 });
    } else if (r < 0.72) {
      const bonus = eventId === 'nyugdij_akcio' ? 120 : 0;
      const amt = (3 + Math.floor(Math.random() * 8)) * 20 + bonus;
      entries.push({ itemId: 'cash_forint', qty: 1, cashAmount: amt });
    } else if (r < 0.82) {
      entries.push({ itemId: 'toltott_cigi', qty: 1 + (Math.random() < 0.35 ? 1 : 0) });
    } else if (r < 0.90) {
      entries.push({ itemId: 'apropenz', qty: 1 + (Math.random() < 0.4 ? 1 : 0) });
    } else if (r < 0.95) {
      entries.push({ itemId: Math.random() < 0.55 ? 'langos' : 'piros_arany', qty: 1 });
    } else if (r < 0.985) {
      entries.push({
        itemId: eventId === 'lomtalanitas' && Math.random() < 0.5 ? 'szatyor_eros' : 'szatyor_nejlon',
        qty: 1
      });
    } else {
      entries.push({
        itemId: timeBucket === 'ejjel' ? 'futyulos' : 'csabai_kolbasz',
        qty: 1
      });
    }
  }

  return entries;
}

