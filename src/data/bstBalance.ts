import { BstTierId, CreatureSpecies, StatBlock, StatKey } from '../types/game';
import { getSpeciesBaseStats, getTotalStats, STAT_KEYS } from './statsAndNatures';

export interface BstTierMeta {
  id: BstTierId;
  label: string;
  range: [number, number];
  note: string;
}

/**
 * Exact BST (Base Stat Total) balance tiers by evolution chain length & rarity.
 * Note: Max EV never depends on evolution stage — it is always 252 / stat and 510 total.
 */
export const BST_TIERS: Record<BstTierId, BstTierMeta> = {
  starter_1: {
    id: 'starter_1',
    label: '3 fázisú starter · 1. fázis',
    range: [280, 330],
    note: 'Alapforma (~310–320)'
  },
  starter_2: {
    id: 'starter_2',
    label: '3 fázisú starter · 2. fázis',
    range: [390, 430],
    note: 'Köztes starter forma'
  },
  starter_3: {
    id: 'starter_3',
    label: '3 fázisú starter · 3. fázis',
    range: [525, 535],
    note: 'Végforma (~525–535)'
  },
  evo3_1: {
    id: 'evo3_1',
    label: '3 fázisú normál · 1. fázis',
    range: [280, 330],
    note: 'Alapforma'
  },
  evo3_2: {
    id: 'evo3_2',
    label: '3 fázisú normál · 2. fázis',
    range: [390, 430],
    note: 'Köztes forma'
  },
  evo3_3: {
    id: 'evo3_3',
    label: '3 fázisú normál · 3. fázis',
    range: [500, 550],
    note: 'Végforma'
  },
  pseudo_1: {
    id: 'pseudo_1',
    label: 'Állegendás · 1. fázis',
    range: [295, 315],
    note: 'Ritka 3 fázisú alap (~300)'
  },
  pseudo_2: {
    id: 'pseudo_2',
    label: 'Állegendás · 2. fázis',
    range: [410, 420],
    note: 'Köztes állegendás'
  },
  pseudo_3: {
    id: 'pseudo_3',
    label: 'Állegendás · 3. fázis',
    range: [600, 600],
    note: 'Csúcs végforma (600)'
  },
  evo2_1: {
    id: 'evo2_1',
    label: '2 fázisú · 1. fázis',
    range: [260, 360],
    note: 'Alapforma'
  },
  evo2_2: {
    id: 'evo2_2',
    label: '2 fázisú · 2. fázis',
    range: [430, 540],
    note: 'Végforma'
  },
  standalone: {
    id: 'standalone',
    label: '1 fázisú (nem legendás)',
    range: [400, 540],
    note: 'Önálló faj'
  },
  legendary_minor: {
    id: 'legendary_minor',
    label: 'Legendás (kis / trió)',
    range: [570, 600],
    note: 'Kriptid / mellék legendás'
  },
  legendary_cover: {
    id: 'legendary_cover',
    label: 'Legendás (borítós / fő)',
    range: [660, 690],
    note: 'Fő legendás (csúcs ~670–680)'
  },
  mythical: {
    id: 'mythical',
    label: 'Mythical / speciális csúcs',
    range: [600, 720],
    note: 'Különleges mitikus faj'
  }
};

const STARTER_ROOTS = new Set(['flakonos_feri', 'szotyis_sanyi', 'aluljaro_arpi']);
const PSEUDO_ROOTS = new Set(['csikk_csaba', 'gyik_gyuri']);

const LEGENDARY_TARGET_BST: Record<string, { tier: BstTierId; target: number }> = {
  blaha_csaszar: { tier: 'legendary_cover', target: 680 },
  vasorru_baba: { tier: 'legendary_cover', target: 670 },
  ludverc: { tier: 'mythical', target: 600 }
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Proportionally rescales a 6-stat block to hit an exact integer `targetBst`
 * while preserving each creature's relative stat identity using largest remainder rounding.
 */
function scaleStatsToExactBst(raw: StatBlock, targetBst: number): StatBlock {
  const safeTarget = Math.max(120, Math.round(targetBst));
  const rawTotal = Math.max(1, getTotalStats(raw));
  const minStat = 20;

  const exacts: Record<StatKey, number> = {
    hp: (raw.hp / rawTotal) * safeTarget,
    atk: (raw.atk / rawTotal) * safeTarget,
    def: (raw.def / rawTotal) * safeTarget,
    spAtk: (raw.spAtk / rawTotal) * safeTarget,
    spDef: (raw.spDef / rawTotal) * safeTarget,
    spd: (raw.spd / rawTotal) * safeTarget
  };

  const result: StatBlock = {
    hp: Math.max(minStat, Math.floor(exacts.hp)),
    atk: Math.max(minStat, Math.floor(exacts.atk)),
    def: Math.max(minStat, Math.floor(exacts.def)),
    spAtk: Math.max(minStat, Math.floor(exacts.spAtk)),
    spDef: Math.max(minStat, Math.floor(exacts.spDef)),
    spd: Math.max(minStat, Math.floor(exacts.spd))
  };

  let diff = safeTarget - getTotalStats(result);
  if (diff > 0) {
    const order = [...STAT_KEYS].sort(
      (a, b) => exacts[b] - Math.floor(exacts[b]) - (exacts[a] - Math.floor(exacts[a]))
    );
    let i = 0;
    while (diff > 0) {
      const k = order[i % order.length];
      result[k] += 1;
      diff -= 1;
      i += 1;
    }
  } else if (diff < 0) {
    const order = [...STAT_KEYS].sort((a, b) => result[b] - result[a]);
    let i = 0;
    while (diff < 0 && i < 200) {
      const k = order[i % order.length];
      if (result[k] > minStat) {
        result[k] -= 1;
        diff += 1;
      }
      i += 1;
    }
  }

  return result;
}

/** Deterministic subtle variation within [min..max] so species keep unique BST feels */
function hashFraction(seedStr: string): number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (Math.abs(h) % 1000) / 1000;
}

/**
 * Classifies and normalizes every species in `catalog` in place so that:
 *  - Every creature's 6 base stats (including `baseSpAtk`/`baseSpDef`) sum to a BST
 *    strictly inside its evolution/rarity tier target range.
 *  - Relative stat archetypes (tank, sweeper, special attacker, etc.) are preserved.
 *  - Max EV rules are untouched (always 252 / stat, 510 total across all stages).
 */
export function normalizeCatalogBst(catalog: Record<string, CreatureSpecies>): void {
  const list = Object.values(catalog);
  const byId = new Map<string, CreatureSpecies>(list.map((c) => [c.id, c]));

  const prevMap = new Map<string, string>();
  for (const c of list) {
    if (c.evolvesTo && byId.has(c.evolvesTo)) {
      prevMap.set(c.evolvesTo, c.id);
    }
  }

  const getChain = (species: CreatureSpecies): CreatureSpecies[] => {
    let root = species;
    const guard = new Set<string>();
    while (prevMap.has(root.id) && !guard.has(root.id)) {
      guard.add(root.id);
      const prev = byId.get(prevMap.get(root.id)!);
      if (!prev) break;
      root = prev;
    }
    const chain: CreatureSpecies[] = [root];
    let curr = root;
    while (curr.evolvesTo && byId.has(curr.evolvesTo) && chain.length < 4) {
      const next = byId.get(curr.evolvesTo)!;
      if (chain.some((x) => x.id === next.id)) break;
      chain.push(next);
      curr = next;
    }
    return chain;
  };

  for (const species of list) {
    const raw = getSpeciesBaseStats(species);
    const rawBst = getTotalStats(raw);
    const frac = hashFraction(species.id);

    let tier: BstTierId;
    let targetBst: number;

    if (species.isLegendary) {
      const custom = LEGENDARY_TARGET_BST[species.id];
      if (custom) {
        tier = custom.tier;
        targetBst = custom.target;
      } else {
        tier = 'legendary_minor';
        targetBst = clamp(Math.round(rawBst), 570, 600);
        if (targetBst === 600 && rawBst < 590) {
          targetBst = 580 + Math.round(frac * 20);
        }
      }
    } else {
      const chain = getChain(species);
      const rootId = chain[0].id;
      const chainLen = chain.length;
      const pos = Math.max(1, chain.findIndex((x) => x.id === species.id) + 1) as 1 | 2 | 3;

      if (chainLen >= 3) {
        if (STARTER_ROOTS.has(rootId)) {
          if (pos === 1) {
            tier = 'starter_1';
            targetBst = clamp(Math.round(rawBst), 308, 320);
          } else if (pos === 2) {
            tier = 'starter_2';
            targetBst = clamp(Math.round(405 + (rawBst - 465) * 0.45), 405, 420);
          } else {
            tier = 'starter_3';
            targetBst = clamp(Math.round(525 + frac * 10), 525, 535);
          }
        } else if (PSEUDO_ROOTS.has(rootId)) {
          if (pos === 1) {
            tier = 'pseudo_1';
            targetBst = 300;
          } else if (pos === 2) {
            tier = 'pseudo_2';
            targetBst = 415;
          } else {
            tier = 'pseudo_3';
            targetBst = 600;
          }
        } else {
          if (pos === 1) {
            tier = 'evo3_1';
            targetBst = clamp(Math.round(rawBst), 280, 330);
          } else if (pos === 2) {
            tier = 'evo3_2';
            targetBst = clamp(Math.round(390 + frac * 40), 390, 430);
            if (rawBst >= 390 && rawBst <= 430) targetBst = rawBst;
          } else {
            tier = 'evo3_3';
            targetBst = clamp(Math.round(rawBst), 500, 550);
          }
        }
      } else if (chainLen === 2) {
        if (pos === 1) {
          tier = 'evo2_1';
          targetBst = clamp(Math.round(rawBst), 260, 360);
        } else {
          tier = 'evo2_2';
          targetBst = clamp(Math.round(rawBst), 430, 540);
        }
      } else {
        tier = 'standalone';
        if (rawBst >= 400 && rawBst <= 540) {
          targetBst = rawBst;
        } else {
          targetBst = Math.round(410 + frac * 90);
        }
      }
    }

    const scaled = scaleStatsToExactBst(raw, targetBst);
    species.baseHp = scaled.hp;
    species.baseAtk = scaled.atk;
    species.baseDef = scaled.def;
    species.baseSpAtk = scaled.spAtk;
    species.baseSpDef = scaled.spDef;
    species.baseSpd = scaled.spd;
    species.bstTier = tier;
    species.bstTargetRange = BST_TIERS[tier].range;
  }
}

export function getBstTierMeta(species: CreatureSpecies): BstTierMeta | null {
  if (!species.bstTier) return null;
  return BST_TIERS[species.bstTier] || null;
}
