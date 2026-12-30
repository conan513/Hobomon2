import type { CSSProperties } from 'react';
import type { CreatureInstance, CreatureSpecies, TcgRarityId } from '../types/game';

export const TCG_RARITY_ORDER: readonly TcgRarityId[] = [
  'common',
  'uncommon',
  'rare',
  'double_rare',
  'ultra_rare',
  'illustration_rare',
  'special_illustration_rare',
  'hyper_rare'
] as const;

export interface TcgRarityMeta {
  id: TcgRarityId;
  rank: number;
  enName: string;
  huName: string;
  shortLabel: string;
  symbol: string;
  symbolColor: 'black' | 'silver' | 'gold';
  /** Badge surface colors (dark UI safe) */
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  /** Roll weight out of 1000 */
  weight: number;
  /** Whether Reverse Holo variant can exist for this tier */
  canReverseHolo: boolean;
  /** Base chance of Reverse Holo when rolling this tier */
  reverseHoloChance: number;
  /** Subtle stat bonus percentage? Keep visual-only or cosmetic? Zero gameplay imbalance -> pure prestige + small bonus Ft on catch */
  catchBonusForint: number;
  /** Procedural sprite CSS filter so zero redraws are needed */
  spriteFilter: string;
  /** Ground shadow glow color in battle */
  groundGlow: string;
  /** Card frame CSS background gradient */
  cardFrameOuter: string;
  cardFrameBorder: string;
  cardAccentHex: string;
  /** Whether card artwork window gets holo foil */
  artFoil: boolean;
  /** Whether the whole card face gets holo/etched foil */
  fullCardFoil: boolean;
  /** Whether fine diagonal etched texture renders */
  etchedTexture: boolean;
  /** Whether this tier gets a secret number (>151/151) */
  isSecretNumber: boolean;
  /** Secret number offset above 151 */
  secretOffset: number;
  /** Modern S&V Pokémon ex card (displays "ex" badge) */
  isExCard: boolean;
  /** Full Art / edge-to-edge card layout */
  isFullArt: boolean;
  /** Full-bleed scenic illustration (no rectangular art box) */
  isFullBleed: boolean;
  /** Solid 24K gold card (Hyper Rare) */
  isGoldCard: boolean;
  /** Effect intensity 0..5 for floating aura/sparkles */
  fxLevel: 0 | 1 | 2 | 3 | 4 | 5;
  description: string;
}

export const TCG_RARITY_META: Record<TcgRarityId, TcgRarityMeta> = {
  common: {
    id: 'common',
    rank: 0,
    enName: 'Common',
    huName: 'Gyakori',
    shortLabel: 'C',
    symbol: '●',
    symbolColor: 'black',
    badgeBg: 'rgba(148, 163, 184, 0.2)',
    badgeBorder: 'rgba(148, 163, 184, 0.45)',
    badgeText: '#e2e8f0',
    weight: 480,
    canReverseHolo: true,
    reverseHoloChance: 0.22,
    catchBonusForint: 0,
    spriteFilter: 'none',
    groundGlow: 'rgba(6,10,18,0.78)',
    cardFrameOuter: 'linear-gradient(145deg, #c9ced4 0%, #9ea6b0 50%, #7d8590 100%)',
    cardFrameBorder: '#1f242c',
    cardAccentHex: '#94a3b8',
    artFoil: false,
    fullCardFoil: false,
    etchedTexture: false,
    isSecretNumber: false,
    secretOffset: 0,
    isExCard: false,
    isFullArt: false,
    isFullBleed: false,
    isGoldCard: false,
    fxLevel: 0,
    description: 'A leggyakoribb, matt lapok, főleg alap (Basic) Csövimonok.'
  },
  uncommon: {
    id: 'uncommon',
    rank: 1,
    enName: 'Uncommon',
    huName: 'Kevésbé gyakori',
    shortLabel: 'U',
    symbol: '◆',
    symbolColor: 'black',
    badgeBg: 'rgba(100, 116, 139, 0.3)',
    badgeBorder: 'rgba(203, 213, 225, 0.55)',
    badgeText: '#f1f5f9',
    weight: 260,
    canReverseHolo: true,
    reverseHoloChance: 0.22,
    catchBonusForint: 35,
    spriteFilter: 'saturate(1.06) contrast(1.03)',
    groundGlow: 'rgba(148,163,184,0.22)',
    cardFrameOuter: 'linear-gradient(145deg, #d7dde3 0%, #aab4be 50%, #6f7a87 100%)',
    cardFrameBorder: '#171c24',
    cardAccentHex: '#cbd5e1',
    artFoil: false,
    fullCardFoil: false,
    etchedTexture: false,
    isSecretNumber: false,
    secretOffset: 0,
    isExCard: false,
    isFullArt: false,
    isFullBleed: false,
    isGoldCard: false,
    fxLevel: 1,
    description: 'Matt lapok fejlettebb (Stage 1–2) Csövimonokhoz és támogatókhoz.'
  },
  rare: {
    id: 'rare',
    rank: 2,
    enName: 'Rare',
    huName: 'Ritka',
    shortLabel: 'R',
    symbol: '★',
    symbolColor: 'black',
    badgeBg: 'rgba(56, 189, 248, 0.2)',
    badgeBorder: 'rgba(125, 211, 252, 0.65)',
    badgeText: '#bae6fd',
    weight: 130,
    canReverseHolo: true,
    reverseHoloChance: 0.18,
    catchBonusForint: 90,
    spriteFilter: 'saturate(1.12) contrast(1.06) brightness(1.02)',
    groundGlow: 'rgba(56,189,248,0.34)',
    cardFrameOuter: 'linear-gradient(135deg, #e2e8f0 0%, #93c5fd 35%, #cbd5e1 65%, #64748b 100%)',
    cardFrameBorder: '#0f172a',
    cardAccentHex: '#38bdf8',
    artFoil: true,
    fullCardFoil: false,
    etchedTexture: false,
    isSecretNumber: false,
    secretOffset: 0,
    isExCard: false,
    isFullArt: false,
    isFullBleed: false,
    isGoldCard: false,
    fxLevel: 2,
    description: 'Holografikus (csillogó képű) ritka lapok — a keret matt marad.'
  },
  double_rare: {
    id: 'double_rare',
    rank: 3,
    enName: 'Double Rare',
    huName: 'Dupla Ritka',
    shortLabel: 'RR',
    symbol: '★★',
    symbolColor: 'black',
    badgeBg: 'rgba(139, 92, 246, 0.24)',
    badgeBorder: 'rgba(196, 181, 253, 0.72)',
    badgeText: '#ddd6fe',
    weight: 65,
    canReverseHolo: false,
    reverseHoloChance: 0,
    catchBonusForint: 180,
    spriteFilter:
      'hue-rotate(14deg) saturate(1.26) contrast(1.12) brightness(1.07) drop-shadow(0 0 7px rgba(167,139,250,0.72)) drop-shadow(0 0 3px rgba(56,189,248,0.5))',
    groundGlow: 'rgba(139,92,246,0.42)',
    cardFrameOuter: 'linear-gradient(135deg, #e2e8f0 0%, #94a3b8 22%, #38bdf8 46%, #c4b5fd 72%, #64748b 100%)',
    cardFrameBorder: '#16112b',
    cardAccentHex: '#a78bfa',
    artFoil: true,
    fullCardFoil: true,
    etchedTexture: false,
    isSecretNumber: false,
    secretOffset: 0,
    isExCard: true,
    isFullArt: false,
    isFullBleed: false,
    isGoldCard: false,
    fxLevel: 3,
    description: 'Sima modern Csövimon ex kártya csillag-foil kerettel és kiugró karakterrel.'
  },
  ultra_rare: {
    id: 'ultra_rare',
    rank: 4,
    enName: 'Ultra Rare',
    huName: 'Ultra Ritka',
    shortLabel: 'UR',
    symbol: '★★',
    symbolColor: 'silver',
    badgeBg: 'linear-gradient(135deg, rgba(226,232,240,0.28), rgba(148,163,184,0.34))',
    badgeBorder: '#e2e8f0',
    badgeText: '#f8fafc',
    weight: 32,
    canReverseHolo: false,
    reverseHoloChance: 0,
    catchBonusForint: 320,
    spriteFilter:
      'hue-rotate(-20deg) saturate(1.32) contrast(1.14) brightness(1.1) drop-shadow(0 0 8px rgba(226,232,240,0.85)) drop-shadow(0 0 4px rgba(56,189,248,0.65))',
    groundGlow: 'rgba(226,232,240,0.46)',
    cardFrameOuter: 'linear-gradient(135deg, #f8fafc 0%, #94a3b8 24%, #ffffff 48%, #64748b 74%, #e2e8f0 100%)',
    cardFrameBorder: '#1e293b',
    cardAccentHex: '#e2e8f0',
    artFoil: true,
    fullCardFoil: true,
    etchedTexture: true,
    isSecretNumber: true,
    secretOffset: 0,
    isExCard: true,
    isFullArt: true,
    isFullBleed: false,
    isGoldCard: false,
    fxLevel: 3,
    description: 'Teljes képes (Full Art), textúrázott Csövimon ex ezüst kerettel.'
  },
  illustration_rare: {
    id: 'illustration_rare',
    rank: 5,
    enName: 'Illustration Rare',
    huName: 'Illusztráció Ritka',
    shortLabel: 'IR',
    symbol: '★',
    symbolColor: 'gold',
    badgeBg: 'rgba(245, 158, 11, 0.24)',
    badgeBorder: '#fbbf24',
    badgeText: '#fde68a',
    weight: 18,
    canReverseHolo: false,
    reverseHoloChance: 0,
    catchBonusForint: 520,
    spriteFilter:
      'hue-rotate(34deg) saturate(1.38) contrast(1.1) brightness(1.08) drop-shadow(0 0 9px rgba(251,191,36,0.75)) drop-shadow(0 0 4px rgba(244,114,182,0.48))',
    groundGlow: 'rgba(251,191,36,0.46)',
    cardFrameOuter: 'linear-gradient(135deg, #f8fafc 0%, #fde68a 30%, #e2e8f0 60%, #fbbf24 100%)',
    cardFrameBorder: '#1e293b',
    cardAccentHex: '#fbbf24',
    artFoil: true,
    fullCardFoil: true,
    etchedTexture: false,
    isSecretNumber: true,
    secretOffset: 12,
    isExCard: false,
    isFullArt: true,
    isFullBleed: true,
    isGoldCard: false,
    fxLevel: 4,
    description: 'Teljes lapos, sima fényes művészi illusztráció titkos sorszámmal (>151/151).'
  },
  special_illustration_rare: {
    id: 'special_illustration_rare',
    rank: 6,
    enName: 'Special Illustration Rare',
    huName: 'Különleges Illusztráció',
    shortLabel: 'SIR',
    symbol: '★★',
    symbolColor: 'gold',
    badgeBg: 'linear-gradient(135deg, rgba(251,191,36,0.28), rgba(236,72,153,0.26), rgba(56,189,248,0.26))',
    badgeBorder: '#fcd34d',
    badgeText: '#fef08a',
    weight: 10,
    canReverseHolo: false,
    reverseHoloChance: 0,
    catchBonusForint: 850,
    spriteFilter:
      'hue-rotate(-44deg) saturate(1.52) contrast(1.16) brightness(1.1) drop-shadow(0 0 11px rgba(250,204,21,0.88)) drop-shadow(0 0 6px rgba(236,72,153,0.68))',
    groundGlow: 'rgba(244,114,182,0.5)',
    cardFrameOuter: 'linear-gradient(135deg, #fef08a 0%, #f472b6 22%, #a78bfa 45%, #38bdf8 68%, #34d399 84%, #f59e0b 100%)',
    cardFrameBorder: '#1f1024',
    cardAccentHex: '#facc15',
    artFoil: true,
    fullCardFoil: true,
    etchedTexture: true,
    isSecretNumber: true,
    secretOffset: 24,
    isExCard: true,
    isFullArt: true,
    isFullBleed: true,
    isGoldCard: false,
    fxLevel: 4,
    description: 'Textúrázott, prizmatikus alternatív művészi Csövimon ex lap.'
  },
  hyper_rare: {
    id: 'hyper_rare',
    rank: 7,
    enName: 'Hyper Rare',
    huName: 'Hiper Ritka (Gold)',
    shortLabel: 'HR',
    symbol: '★★★',
    symbolColor: 'gold',
    badgeBg: 'linear-gradient(135deg, rgba(254,240,138,0.34), rgba(217,119,6,0.42))',
    badgeBorder: '#fef08a',
    badgeText: '#fef9c3',
    weight: 5,
    canReverseHolo: false,
    reverseHoloChance: 0,
    catchBonusForint: 1600,
    spriteFilter: 'sepia(0.55) hue-rotate(4deg) saturate(1.38) contrast(1.12) brightness(1.02)',
    groundGlow: 'rgba(250,204,21,0.66)',
    cardFrameOuter: 'linear-gradient(135deg, #fff8d1 0%, #f5d365 22%, #c9971a 46%, #fff1a8 68%, #d4a017 86%, #fff9db 100%)',
    cardFrameBorder: '#4a3006',
    cardAccentHex: '#fde68a',
    artFoil: true,
    fullCardFoil: true,
    etchedTexture: true,
    isSecretNumber: true,
    secretOffset: 36,
    isExCard: true,
    isFullArt: true,
    isFullBleed: true,
    isGoldCard: true,
    fxLevel: 5,
    description: 'A legmagasabb „alap” ritkaság: színarany (Gold) dombornyomott kártya!'
  }
};

export function isValidTcgRarity(value: unknown): value is TcgRarityId {
  return typeof value === 'string' && value in TCG_RARITY_META;
}

export function getEffectiveTcgRarity(
  mon: Pick<CreatureInstance, 'tcgRarity' | 'speciesId'> | null | undefined,
  species?: CreatureSpecies
): TcgRarityId {
  if (mon && isValidTcgRarity(mon.tcgRarity)) return mon.tcgRarity;
  if (species?.isLegendary) return 'rare';
  return 'common';
}

export function getTcgRarityMeta(rarity?: TcgRarityId | null): TcgRarityMeta {
  return TCG_RARITY_META[rarity && isValidTcgRarity(rarity) ? rarity : 'common'];
}

export function compareTcgRarity(a: TcgRarityId | undefined, b: TcgRarityId | undefined): number {
  return getTcgRarityMeta(a).rank - getTcgRarityMeta(b).rank;
}

export function pickHigherRarity(
  a: TcgRarityId | undefined,
  b: TcgRarityId | undefined
): TcgRarityId {
  const ra = a && isValidTcgRarity(a) ? a : 'common';
  const rb = b && isValidTcgRarity(b) ? b : 'common';
  return TCG_RARITY_META[rb].rank > TCG_RARITY_META[ra].rank ? rb : ra;
}

export interface RolledTcgRarity {
  tcgRarity: TcgRarityId;
  isReverseHolo: boolean;
}

export function rollTcgRarity(options: {
  isLegendary?: boolean;
  isStarter?: boolean;
  boostRarity?: boolean;
} = {}): RolledTcgRarity {
  const minRank = options.isLegendary ? 2 : 0;
  const pool = TCG_RARITY_ORDER.filter((id) => TCG_RARITY_META[id].rank >= minRank);

  const weights = pool.map((id) => {
    const base = TCG_RARITY_META[id].weight;
    if (options.isLegendary && TCG_RARITY_META[id].rank >= 4) return base * 2.4;
    if (options.boostRarity && TCG_RARITY_META[id].rank >= 3) return base * 1.6;
    if (options.isStarter && TCG_RARITY_META[id].rank >= 2) return base * 1.4;
    return base;
  });

  const total = weights.reduce((acc, w) => acc + w, 0);
  let r = Math.random() * total;
  let chosen: TcgRarityId = pool[0] || 'common';
  for (let i = 0; i < pool.length; i += 1) {
    r -= weights[i];
    if (r <= 0) {
      chosen = pool[i];
      break;
    }
  }

  const meta = TCG_RARITY_META[chosen];
  const isReverseHolo = meta.canReverseHolo && Math.random() < meta.reverseHoloChance;
  return { tcgRarity: chosen, isReverseHolo };
}

/** Deterministic collector card number (secret rares exceed 151/151). */
export function formatTcgCardNumber(species: CreatureSpecies, rarity: TcgRarityId): string {
  const meta = getTcgRarityMeta(rarity);
  if (!meta.isSecretNumber) {
    return `${species.dexNumber}/151`;
  }
  const secretNum = 152 + meta.secretOffset + (species.dexNumber % 12);
  return `${secretNum}/151`;
}

export function getRaritySpriteFilter(
  rarity?: TcgRarityId,
  isReverseHolo?: boolean
): CSSProperties['filter'] | undefined {
  const meta = getTcgRarityMeta(rarity);
  // Reverse Holo keeps the picture/sprite itself matte — only the frame/background shimmers!
  if (isReverseHolo && meta.canReverseHolo) {
    return undefined;
  }
  if (meta.spriteFilter && meta.spriteFilter !== 'none') {
    return meta.spriteFilter;
  }
  return undefined;
}

export function formatRarityAnnouncement(rarity?: TcgRarityId, isReverseHolo?: boolean): string {
  const meta = getTcgRarityMeta(rarity);
  const rh = isReverseHolo && meta.canReverseHolo ? ' · Reverse Holo' : '';
  return `${meta.symbol} ${meta.enName}${rh}`;
}

export function getHighestRarityLabel(rarity?: TcgRarityId): string {
  const meta = getTcgRarityMeta(rarity);
  return `${meta.symbol} ${meta.enName}`;
}
