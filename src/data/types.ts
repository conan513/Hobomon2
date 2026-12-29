import { CreatureType } from '../types/game';

export const ALL_TYPES: CreatureType[] = [
  'Átlag',
  'Paprika',
  'Fröccs',
  'Trafó',
  'Szotyi',
  'Fagyos',
  'Kocsmai',
  'Dohány',
  'Aszfalt',
  'Galamb',
  'Büro',
  'Rágcsáló',
  'Tégla',
  'Fantom',
  'Kriptid',
  'Aluljáró',
  'Bádog',
  'Hungarikum'
];

export interface TypeMetaEntry {
  label: string;
  short: string;
  bg: string;
  border: string;
  text: string;
  color: string;
  accentHex: string;
  flavor: string;
}

export const TYPE_META: Record<CreatureType, TypeMetaEntry> = {
  Átlag: {
    label: 'Átlag',
    short: 'ÁTL',
    bg: 'bg-stone-600/80',
    border: 'border-stone-400',
    text: 'text-stone-100',
    color: '#a8a29e',
    accentHex: '#a8a29e',
    flavor: 'Hétköznapi pesti túlélő'
  },
  Paprika: {
    label: 'Paprika',
    short: 'PAP',
    bg: 'bg-red-700/85',
    border: 'border-red-400',
    text: 'text-red-50',
    color: '#ef4444',
    accentHex: '#ef4444',
    flavor: 'Csípős Erős Pista-energia'
  },
  Fröccs: {
    label: 'Fröccs',
    short: 'FRÖ',
    bg: 'bg-sky-700/85',
    border: 'border-sky-400',
    text: 'text-sky-50',
    color: '#38bdf8',
    accentHex: '#38bdf8',
    flavor: 'Szódás bor és zápor'
  },
  Trafó: {
    label: 'Trafó',
    short: 'TRA',
    bg: 'bg-amber-600/85',
    border: 'border-amber-300',
    text: 'text-slate-950',
    color: '#facc15',
    accentHex: '#facc15',
    flavor: 'Villamos-feszültség és zárlat'
  },
  Szotyi: {
    label: 'Szotyi',
    short: 'SZO',
    bg: 'bg-emerald-700/85',
    border: 'border-emerald-400',
    text: 'text-emerald-50',
    color: '#34d399',
    accentHex: '#34d399',
    flavor: 'Puszta, napraforgó és gaz'
  },
  Fagyos: {
    label: 'Fagyos',
    short: 'FAG',
    bg: 'bg-cyan-700/85',
    border: 'border-cyan-300',
    text: 'text-cyan-50',
    color: '#67e8f9',
    accentHex: '#67e8f9',
    flavor: 'Hajnali dér és fagyott pad'
  },
  Kocsmai: {
    label: 'Kocsmai',
    short: 'KOC',
    bg: 'bg-orange-800/90',
    border: 'border-orange-400',
    text: 'text-orange-50',
    color: '#fb923c',
    accentHex: '#fb923c',
    flavor: 'Pult melletti izomerő'
  },
  Dohány: {
    label: 'Dohány',
    short: 'DOH',
    bg: 'bg-purple-800/85',
    border: 'border-purple-400',
    text: 'text-purple-100',
    color: '#c084fc',
    accentHex: '#c084fc',
    flavor: 'Nikotin-köd és csikkfüst'
  },
  Aszfalt: {
    label: 'Aszfalt',
    short: 'ASZ',
    bg: 'bg-yellow-900/90',
    border: 'border-yellow-500',
    text: 'text-yellow-100',
    color: '#eab308',
    accentHex: '#eab308',
    flavor: 'Kátyús út és sóderpor'
  },
  Galamb: {
    label: 'Galamb',
    short: 'GAL',
    bg: 'bg-indigo-700/80',
    border: 'border-indigo-300',
    text: 'text-indigo-50',
    color: '#818cf8',
    accentHex: '#818cf8',
    flavor: 'Turbékoló légierő'
  },
  Büro: {
    label: 'Büro',
    short: 'BÜR',
    bg: 'bg-fuchsia-700/85',
    border: 'border-fuchsia-300',
    text: 'text-fuchsia-50',
    color: '#e879f9',
    accentHex: '#e879f9',
    flavor: 'Kormányablak és sorszám'
  },
  Rágcsáló: {
    label: 'Rágcsáló',
    short: 'RÁG',
    bg: 'bg-lime-800/85',
    border: 'border-lime-400',
    text: 'text-lime-50',
    color: '#a3e635',
    accentHex: '#a3e635',
    flavor: 'Metrósín és kukazaj'
  },
  Tégla: {
    label: 'Tégla',
    short: 'TÉG',
    bg: 'bg-amber-900/90',
    border: 'border-amber-500',
    text: 'text-amber-100',
    color: '#d97706',
    accentHex: '#d97706',
    flavor: 'Masszív panel és macskakő'
  },
  Fantom: {
    label: 'Fantom',
    short: 'FAN',
    bg: 'bg-violet-900/90',
    border: 'border-violet-400',
    text: 'text-violet-100',
    color: '#a78bfa',
    accentHex: '#a78bfa',
    flavor: 'Alagúti suttogás'
  },
  Kriptid: {
    label: 'Kriptid',
    short: 'KRI',
    bg: 'bg-blue-900/90',
    border: 'border-blue-400',
    text: 'text-blue-100',
    color: '#60a5fa',
    accentHex: '#60a5fa',
    flavor: 'Mítikus magyar legendák'
  },
  Aluljáró: {
    label: 'Aluljáró',
    short: 'ALU',
    bg: 'bg-slate-800/95',
    border: 'border-slate-500',
    text: 'text-slate-100',
    color: '#94a3b8',
    accentHex: '#94a3b8',
    flavor: 'Éjjeli árnyak és neonfény'
  },
  Bádog: {
    label: 'Bádog',
    short: 'BÁD',
    bg: 'bg-zinc-600/90',
    border: 'border-zinc-300',
    text: 'text-zinc-50',
    color: '#d4d4d8',
    accentHex: '#d4d4d8',
    flavor: 'Hullámlemez és bevásárlókocsi'
  },
  Hungarikum: {
    label: 'Hungarikum',
    short: 'HUN',
    bg: 'bg-pink-700/85',
    border: 'border-pink-300',
    text: 'text-pink-50',
    color: '#f472b6',
    accentHex: '#f472b6',
    flavor: 'Ősi lángos- és tokaji-varázs'
  }
};

// Standard Gen 6+ 18×18 type chart mapped 1:1 to Csövimon types
const CHART: Partial<Record<CreatureType, Partial<Record<CreatureType, number>>>> = {
  Átlag: { Tégla: 0.5, Bádog: 0.5, Fantom: 0 },
  Paprika: { Szotyi: 2, Fagyos: 2, Rágcsáló: 2, Bádog: 2, Paprika: 0.5, Fröccs: 0.5, Tégla: 0.5, Kriptid: 0.5 },
  Fröccs: { Paprika: 2, Aszfalt: 2, Tégla: 2, Fröccs: 0.5, Szotyi: 0.5, Kriptid: 0.5 },
  Trafó: { Fröccs: 2, Galamb: 2, Trafó: 0.5, Szotyi: 0.5, Kriptid: 0.5, Aszfalt: 0 },
  Szotyi: { Fröccs: 2, Aszfalt: 2, Tégla: 2, Paprika: 0.5, Szotyi: 0.5, Dohány: 0.5, Galamb: 0.5, Rágcsáló: 0.5, Kriptid: 0.5, Bádog: 0.5 },
  Fagyos: { Szotyi: 2, Aszfalt: 2, Galamb: 2, Kriptid: 2, Paprika: 0.5, Fröccs: 0.5, Fagyos: 0.5, Bádog: 0.5 },
  Kocsmai: { Átlag: 2, Fagyos: 2, Tégla: 2, Aluljáró: 2, Bádog: 2, Dohány: 0.5, Galamb: 0.5, Büro: 0.5, Rágcsáló: 0.5, Hungarikum: 0.5, Fantom: 0 },
  Dohány: { Szotyi: 2, Hungarikum: 2, Dohány: 0.5, Aszfalt: 0.5, Tégla: 0.5, Fantom: 0.5, Bádog: 0 },
  Aszfalt: { Paprika: 2, Trafó: 2, Dohány: 2, Tégla: 2, Bádog: 2, Szotyi: 0.5, Rágcsáló: 0.5, Galamb: 0 },
  Galamb: { Szotyi: 2, Kocsmai: 2, Rágcsáló: 2, Trafó: 0.5, Tégla: 0.5, Bádog: 0.5 },
  Büro: { Kocsmai: 2, Dohány: 2, Büro: 0.5, Bádog: 0.5, Aluljáró: 0 },
  Rágcsáló: { Szotyi: 2, Büro: 2, Aluljáró: 2, Paprika: 0.5, Kocsmai: 0.5, Dohány: 0.5, Galamb: 0.5, Fantom: 0.5, Bádog: 0.5, Hungarikum: 0.5 },
  Tégla: { Paprika: 2, Fagyos: 2, Galamb: 2, Rágcsáló: 2, Kocsmai: 0.5, Aszfalt: 0.5, Bádog: 0.5 },
  Fantom: { Büro: 2, Fantom: 2, Aluljáró: 0.5, Átlag: 0 },
  Kriptid: { Kriptid: 2, Bádog: 0.5, Hungarikum: 0 },
  Aluljáró: { Büro: 2, Fantom: 2, Kocsmai: 0.5, Aluljáró: 0.5, Hungarikum: 0.5 },
  Bádog: { Fagyos: 2, Tégla: 2, Hungarikum: 2, Paprika: 0.5, Fröccs: 0.5, Trafó: 0.5, Bádog: 0.5 },
  Hungarikum: { Kocsmai: 2, Kriptid: 2, Aluljáró: 2, Paprika: 0.5, Dohány: 0.5, Bádog: 0.5 }
};

export function getTypeEffectiveness(
  atk: CreatureType,
  def: CreatureType,
  secondaryDef?: CreatureType
): number {
  const m1 = CHART[atk]?.[def] ?? 1;
  if (!secondaryDef || secondaryDef === def) return m1;
  const m2 = CHART[atk]?.[secondaryDef] ?? 1;
  return m1 * m2;
}

export function formatMultiplier(mult: number): string {
  if (mult === 0) return '0×';
  if (mult === 0.25) return '¼×';
  if (mult === 0.5) return '½×';
  if (mult === 1) return '1×';
  return `${mult}×`;
}

export function getOffensiveMatchups(type: CreatureType): {
  strong: CreatureType[];
  weak: CreatureType[];
  immune: CreatureType[];
} {
  const strong: CreatureType[] = [];
  const weak: CreatureType[] = [];
  const immune: CreatureType[] = [];
  for (const def of ALL_TYPES) {
    const m = getTypeEffectiveness(type, def);
    if (m === 2) strong.push(def);
    else if (m === 0.5) weak.push(def);
    else if (m === 0) immune.push(def);
  }
  return { strong, weak, immune };
}

export function getDefensiveMatchups(
  type: CreatureType,
  secondaryType?: CreatureType
): {
  quad: CreatureType[];
  strong: CreatureType[];
  weak: CreatureType[];
  quarter: CreatureType[];
  immune: CreatureType[];
} {
  const quad: CreatureType[] = [];
  const strong: CreatureType[] = [];
  const weak: CreatureType[] = [];
  const quarter: CreatureType[] = [];
  const immune: CreatureType[] = [];
  for (const atk of ALL_TYPES) {
    const m = getTypeEffectiveness(atk, type, secondaryType);
    if (m >= 4) quad.push(atk);
    else if (m > 1) strong.push(atk);
    else if (m === 0) immune.push(atk);
    else if (m <= 0.25) quarter.push(atk);
    else if (m < 1) weak.push(atk);
  }
  return { quad, strong, weak, quarter, immune };
}
