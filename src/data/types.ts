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

export interface TypeMeta {
  id: CreatureType;
  label: string;
  short: string;
  flavor: string;
  bg: string;
  border: string;
  text: string;
  accentHex: string;
}

export const TYPE_META: Record<CreatureType, TypeMeta> = {
  Átlag: {
    id: 'Átlag',
    label: 'Átlagos',
    short: 'Át',
    flavor: 'Hétköznapi buszmegállós rutin és meggyőző tarha.',
    bg: 'bg-zinc-600/90',
    border: 'border-zinc-400/70',
    text: 'text-zinc-50',
    accentHex: '#a1a1aa'
  },
  Paprika: {
    id: 'Paprika',
    label: 'Csípős',
    short: 'Cs',
    flavor: 'Csípős Piros Arany, parázs és forró bogrács-láng.',
    bg: 'bg-orange-600/90',
    border: 'border-orange-300/70',
    text: 'text-orange-50',
    accentHex: '#f97316'
  },
  Fröccs: {
    id: 'Fröccs',
    label: 'Fröccsös',
    short: 'Fr',
    flavor: 'Koccintós PET-palack, tablettás bor és Balaton-hullám.',
    bg: 'bg-blue-600/90',
    border: 'border-blue-300/70',
    text: 'text-blue-50',
    accentHex: '#3b82f6'
  },
  Trafó: {
    id: 'Trafó',
    label: 'Villanyos',
    short: 'Vi',
    flavor: 'Szikrázó villamosvezeték és sipoló REpont vonalkód-szkenner.',
    bg: 'bg-amber-500/90',
    border: 'border-yellow-200/80',
    text: 'text-slate-950',
    accentHex: '#eab308'
  },
  Szotyi: {
    id: 'Szotyi',
    label: 'Szotyis',
    short: 'Sz',
    flavor: 'Napraforgóhéj-zápor, alföldi gaz és gyomnövény-kitartás.',
    bg: 'bg-emerald-600/90',
    border: 'border-emerald-300/70',
    text: 'text-emerald-50',
    accentHex: '#22c55e'
  },
  Fagyos: {
    id: 'Fagyos',
    label: 'Fagyos',
    short: 'Fa',
    flavor: 'Jeges hajnali megállók és fagyos hivatalnoki tekintet.',
    bg: 'bg-cyan-500/90',
    border: 'border-cyan-200/80',
    text: 'text-slate-950',
    accentHex: '#22d3ee'
  },
  Kocsmai: {
    id: 'Kocsmai',
    label: 'Kocsmai',
    short: 'Ko',
    flavor: 'Talponálló rutin, tüske-lendület és nagy pofonok.',
    bg: 'bg-red-700/90',
    border: 'border-red-400/70',
    text: 'text-red-50',
    accentHex: '#dc2626'
  },
  Dohány: {
    id: 'Dohány',
    label: 'Dohányos',
    short: 'Do',
    flavor: 'Sűrű házi töltött füstköd és 72 fokos pálinkagőz.',
    bg: 'bg-purple-600/90',
    border: 'border-purple-300/70',
    text: 'text-purple-50',
    accentHex: '#a855f7'
  },
  Aszfalt: {
    id: 'Aszfalt',
    label: 'Utcai',
    short: 'Ut',
    flavor: 'Repedezett pesti macskakő, sár és építkezési por.',
    bg: 'bg-amber-700/90',
    border: 'border-amber-400/70',
    text: 'text-amber-50',
    accentHex: '#b45309'
  },
  Galamb: {
    id: 'Galamb',
    label: 'Szárnyas',
    short: 'Szá',
    flavor: 'A Blaha összes galambja, szárnyaló harmonika és szélhuzat.',
    bg: 'bg-indigo-500/90',
    border: 'border-indigo-300/70',
    text: 'text-indigo-50',
    accentHex: '#818cf8'
  },
  Büro: {
    id: 'Büro',
    label: 'Bürokrata',
    short: 'Bü',
    flavor: 'Hárompéldányos sárga csekkek, pecsét és elmezavaró paragrafusok.',
    bg: 'bg-pink-600/90',
    border: 'border-pink-300/70',
    text: 'text-pink-50',
    accentHex: '#ec4899'
  },
  Rágcsáló: {
    id: 'Rágcsáló',
    label: 'Rágcsáló',
    short: 'Rá',
    flavor: 'Kukákból előbújó fürge aluljárói apróságok és rajzás.',
    bg: 'bg-lime-600/90',
    border: 'border-lime-300/70',
    text: 'text-slate-950',
    accentHex: '#84cc16'
  },
  Tégla: {
    id: 'Tégla',
    label: 'Beton',
    short: 'Be',
    flavor: 'Három talált tégla, járdaszegély és törhetetlen beton.',
    bg: 'bg-stone-600/90',
    border: 'border-stone-400/70',
    text: 'text-stone-50',
    accentHex: '#a8a29e'
  },
  Fantom: {
    id: 'Fantom',
    label: 'Fantom',
    short: 'Fn',
    flavor: 'Éjszakai városi legendák és hangtalan biciklis kísértetek.',
    bg: 'bg-violet-800/90',
    border: 'border-violet-400/70',
    text: 'text-violet-50',
    accentHex: '#7c3aed'
  },
  Kriptid: {
    id: 'Kriptid',
    label: 'Kriptid',
    short: 'Kr',
    flavor: 'Ősi magyar folklór és legendás rémségek ereje.',
    bg: 'bg-indigo-700/90',
    border: 'border-indigo-400/70',
    text: 'text-indigo-50',
    accentHex: '#4f46e5'
  },
  Aluljáró: {
    id: 'Aluljáró',
    label: 'Aluljárós',
    short: 'Al',
    flavor: 'A sötét metróaluljáró árnyai, neonfény és dörzsölt trükkök.',
    bg: 'bg-slate-800/95',
    border: 'border-slate-500/80',
    text: 'text-slate-100',
    accentHex: '#475569'
  },
  Bádog: {
    id: 'Bádog',
    label: 'Fémes',
    short: 'Fé',
    flavor: 'Horpadt sörösdoboz, rozsdás bevásárlókocsi és vörösréz páncél.',
    bg: 'bg-slate-500/90',
    border: 'border-slate-300/80',
    text: 'text-slate-950',
    accentHex: '#94a3b8'
  },
  Hungarikum: {
    id: 'Hungarikum',
    label: 'Hungarikum',
    short: 'Hu',
    flavor: 'Fokhagymás lángos-aurás csoda, kürtőskalács és magyar bűbáj.',
    bg: 'bg-rose-400/90',
    border: 'border-rose-200/80',
    text: 'text-slate-950',
    accentHex: '#f472b6'
  }
};

// Complete 18×18 Type Chart using the authentic Pokémon matchup balance
// mapped to our 18 Hungarian satirical world types (attacker -> defender; omitted = 1)
export const TYPE_CHART: Record<CreatureType, Partial<Record<CreatureType, number>>> = {
  Átlag: {
    Tégla: 0.5,
    Fantom: 0,
    Bádog: 0.5
  },
  Paprika: {
    Paprika: 0.5,
    Fröccs: 0.5,
    Szotyi: 2,
    Fagyos: 2,
    Rágcsáló: 2,
    Tégla: 0.5,
    Kriptid: 0.5,
    Bádog: 2
  },
  Fröccs: {
    Paprika: 2,
    Fröccs: 0.5,
    Szotyi: 0.5,
    Aszfalt: 2,
    Tégla: 2,
    Kriptid: 0.5
  },
  Trafó: {
    Fröccs: 2,
    Trafó: 0.5,
    Szotyi: 0.5,
    Aszfalt: 0,
    Galamb: 2,
    Kriptid: 0.5
  },
  Szotyi: {
    Paprika: 0.5,
    Fröccs: 2,
    Szotyi: 0.5,
    Dohány: 0.5,
    Aszfalt: 2,
    Galamb: 0.5,
    Rágcsáló: 0.5,
    Tégla: 2,
    Kriptid: 0.5,
    Bádog: 0.5
  },
  Fagyos: {
    Paprika: 0.5,
    Fröccs: 0.5,
    Szotyi: 2,
    Fagyos: 0.5,
    Aszfalt: 2,
    Galamb: 2,
    Kriptid: 2,
    Bádog: 0.5
  },
  Kocsmai: {
    Átlag: 2,
    Fagyos: 2,
    Dohány: 0.5,
    Galamb: 0.5,
    Büro: 0.5,
    Rágcsáló: 0.5,
    Tégla: 2,
    Fantom: 0,
    Aluljáró: 2,
    Bádog: 2,
    Hungarikum: 0.5
  },
  Dohány: {
    Szotyi: 2,
    Dohány: 0.5,
    Aszfalt: 0.5,
    Tégla: 0.5,
    Fantom: 0.5,
    Bádog: 0,
    Hungarikum: 2
  },
  Aszfalt: {
    Paprika: 2,
    Trafó: 2,
    Szotyi: 0.5,
    Dohány: 2,
    Galamb: 0,
    Rágcsáló: 0.5,
    Tégla: 2,
    Bádog: 2
  },
  Galamb: {
    Trafó: 0.5,
    Szotyi: 2,
    Kocsmai: 2,
    Rágcsáló: 2,
    Tégla: 0.5,
    Bádog: 0.5
  },
  Büro: {
    Kocsmai: 2,
    Dohány: 2,
    Büro: 0.5,
    Aluljáró: 0,
    Bádog: 0.5
  },
  Rágcsáló: {
    Paprika: 0.5,
    Szotyi: 2,
    Kocsmai: 0.5,
    Dohány: 0.5,
    Galamb: 0.5,
    Büro: 2,
    Fantom: 0.5,
    Aluljáró: 2,
    Bádog: 0.5,
    Hungarikum: 0.5
  },
  Tégla: {
    Paprika: 2,
    Fagyos: 2,
    Kocsmai: 0.5,
    Aszfalt: 0.5,
    Galamb: 2,
    Rágcsáló: 2,
    Bádog: 0.5
  },
  Fantom: {
    Átlag: 0,
    Büro: 2,
    Fantom: 2,
    Aluljáró: 0.5
  },
  Kriptid: {
    Kriptid: 2,
    Bádog: 0.5,
    Hungarikum: 0
  },
  Aluljáró: {
    Kocsmai: 0.5,
    Büro: 2,
    Fantom: 2,
    Aluljáró: 0.5,
    Hungarikum: 0.5
  },
  Bádog: {
    Paprika: 0.5,
    Fröccs: 0.5,
    Trafó: 0.5,
    Fagyos: 2,
    Tégla: 2,
    Bádog: 0.5,
    Hungarikum: 2
  },
  Hungarikum: {
    Paprika: 0.5,
    Kocsmai: 2,
    Dohány: 0.5,
    Kriptid: 2,
    Aluljáró: 2,
    Bádog: 0.5
  }
};

export function getTypeEffectiveness(
  moveType: CreatureType,
  defenderPrimary: CreatureType,
  defenderSecondary?: CreatureType
): number {
  const m1 = TYPE_CHART[moveType]?.[defenderPrimary] ?? 1;
  const m2 =
    defenderSecondary && defenderSecondary !== defenderPrimary
      ? (TYPE_CHART[moveType]?.[defenderSecondary] ?? 1)
      : 1;
  return m1 * m2;
}

export interface MatchupSummary {
  quad: CreatureType[];
  strong: CreatureType[];
  weak: CreatureType[];
  quarter: CreatureType[];
  immune: CreatureType[];
}

export function getOffensiveMatchups(attackerType: CreatureType): MatchupSummary {
  const summary: MatchupSummary = { quad: [], strong: [], weak: [], quarter: [], immune: [] };
  for (const def of ALL_TYPES) {
    const mult = getTypeEffectiveness(attackerType, def);
    if (mult === 2) summary.strong.push(def);
    else if (mult === 0.5) summary.weak.push(def);
    else if (mult === 0) summary.immune.push(def);
  }
  return summary;
}

export function getDefensiveMatchups(
  primary: CreatureType,
  secondary?: CreatureType
): MatchupSummary {
  const summary: MatchupSummary = { quad: [], strong: [], weak: [], quarter: [], immune: [] };
  for (const atk of ALL_TYPES) {
    const mult = getTypeEffectiveness(atk, primary, secondary);
    if (mult === 4) summary.quad.push(atk);
    else if (mult === 2) summary.strong.push(atk);
    else if (mult === 0.5) summary.weak.push(atk);
    else if (mult === 0.25) summary.quarter.push(atk);
    else if (mult === 0) summary.immune.push(atk);
  }
  return summary;
}

export function formatMultiplier(mult: number): string {
  if (mult === 0) return '0×';
  if (mult === 0.25) return '¼×';
  if (mult === 0.5) return '½×';
  if (mult === 2) return '2×';
  if (mult === 4) return '4×';
  return '1×';
}
