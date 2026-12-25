import {
  BattleStatStages,
  CreatureInstance,
  CreatureSpecies,
  CreatureType,
  Gen6BattleStageKey,
  Gen6CreatureStatSpec,
  Gen6StatBlock,
  HyperTrainedBlock,
  NatureDef,
  NatureId,
  StatBlock,
  StatKey
} from '../types/game';

export const STAT_KEYS: StatKey[] = ['hp', 'atk', 'def', 'spAtk', 'spDef', 'spd'];

export const STAT_META: Record<
  StatKey,
  { label: string; short: string; enShort: string; gen6Key: keyof Gen6StatBlock }
> = {
  hp: { label: 'HP', short: 'HP', enShort: 'HP', gen6Key: 'hp' },
  atk: { label: 'Attack', short: 'Tám', enShort: 'Atk', gen6Key: 'atk' },
  def: { label: 'Defense', short: 'Véd', enShort: 'Def', gen6Key: 'def' },
  spAtk: { label: 'Sp. Atk', short: 'Sp.Tám', enShort: 'SpA', gen6Key: 'spa' },
  spDef: { label: 'Sp. Def', short: 'Sp.Véd', enShort: 'SpD', gen6Key: 'spd' },
  spd: { label: 'Speed', short: 'Seb', enShort: 'Spe', gen6Key: 'spe' }
};

export const EV_MAX_PER_STAT = 252;
export const EV_MAX_TOTAL = 510;
export const EV_EFFECTIVE_TOTAL_CAP = 508; // 127 total bonus points at Lv. 100
export const IV_MAX_PER_STAT = 31;
export const BATTLE_STAGE_MIN = -6;
export const BATTLE_STAGE_MAX = 6;
export const MIN_LEVEL = 1;
export const MAX_LEVEL = 100;

/**
 * All 25 classic Gen 6+ Pokémon Natures (exact 5x5 matrix):
 *  - 5 neutral (hardy, docile, bashful, quirky, serious) -> 1.0x all stats
 *  - 20 modifying (+10% / -10%, never affects HP)
 */
export const NATURES: Record<NatureId, NatureDef> = {
  // +Atk row
  hardy: { id: 'hardy', huName: 'Edzett', enName: 'Hardy', increased: null, decreased: null, flavor: 'Semleges — minden stat 1,0×.' },
  lonely: { id: 'lonely', huName: 'Magányos', enName: 'Lonely', increased: 'atk', decreased: 'def', flavor: '+10% Attack, -10% Defense.' },
  adamant: { id: 'adamant', huName: 'Makacs', enName: 'Adamant', increased: 'atk', decreased: 'spAtk', flavor: '+10% Attack, -10% Sp. Atk.' },
  naughty: { id: 'naughty', huName: 'Csintalan', enName: 'Naughty', increased: 'atk', decreased: 'spDef', flavor: '+10% Attack, -10% Sp. Def.' },
  brave: { id: 'brave', huName: 'Bátor', enName: 'Brave', increased: 'atk', decreased: 'spd', flavor: '+10% Attack, -10% Speed.' },

  // +Def row
  bold: { id: 'bold', huName: 'Merész', enName: 'Bold', increased: 'def', decreased: 'atk', flavor: '+10% Defense, -10% Attack.' },
  docile: { id: 'docile', huName: 'Jámbor', enName: 'Docile', increased: null, decreased: null, flavor: 'Semleges — minden stat 1,0×.' },
  impish: { id: 'impish', huName: 'Pajkos', enName: 'Impish', increased: 'def', decreased: 'spAtk', flavor: '+10% Defense, -10% Sp. Atk.' },
  lax: { id: 'lax', huName: 'Hanyag', enName: 'Lax', increased: 'def', decreased: 'spDef', flavor: '+10% Defense, -10% Sp. Def.' },
  relaxed: { id: 'relaxed', huName: 'Laza', enName: 'Relaxed', increased: 'def', decreased: 'spd', flavor: '+10% Defense, -10% Speed.' },

  // +Sp. Atk (spa) row
  modest: { id: 'modest', huName: 'Szerény', enName: 'Modest', increased: 'spAtk', decreased: 'atk', flavor: '+10% Sp. Atk, -10% Attack.' },
  mild: { id: 'mild', huName: 'Szelíd', enName: 'Mild', increased: 'spAtk', decreased: 'def', flavor: '+10% Sp. Atk, -10% Defense.' },
  bashful: { id: 'bashful', huName: 'Félénk', enName: 'Bashful', increased: null, decreased: null, flavor: 'Semleges — minden stat 1,0×.' },
  rash: { id: 'rash', huName: 'Heves', enName: 'Rash', increased: 'spAtk', decreased: 'spDef', flavor: '+10% Sp. Atk, -10% Sp. Def.' },
  quiet: { id: 'quiet', huName: 'Csendes', enName: 'Quiet', increased: 'spAtk', decreased: 'spd', flavor: '+10% Sp. Atk, -10% Speed.' },

  // +Sp. Def (spd) row
  calm: { id: 'calm', huName: 'Nyugodt', enName: 'Calm', increased: 'spDef', decreased: 'atk', flavor: '+10% Sp. Def, -10% Attack.' },
  gentle: { id: 'gentle', huName: 'Gyengéd', enName: 'Gentle', increased: 'spDef', decreased: 'def', flavor: '+10% Sp. Def, -10% Defense.' },
  careful: { id: 'careful', huName: 'Óvatos', enName: 'Careful', increased: 'spDef', decreased: 'spAtk', flavor: '+10% Sp. Def, -10% Sp. Atk.' },
  quirky: { id: 'quirky', huName: 'Bogaras', enName: 'Quirky', increased: null, decreased: null, flavor: 'Semleges — minden stat 1,0×.' },
  sassy: { id: 'sassy', huName: 'Pimasz', enName: 'Sassy', increased: 'spDef', decreased: 'spd', flavor: '+10% Sp. Def, -10% Speed.' },

  // +Speed (spe) row
  timid: { id: 'timid', huName: 'Félős', enName: 'Timid', increased: 'spd', decreased: 'atk', flavor: '+10% Speed, -10% Attack.' },
  hasty: { id: 'hasty', huName: 'Kapodó', enName: 'Hasty', increased: 'spd', decreased: 'def', flavor: '+10% Speed, -10% Defense.' },
  jolly: { id: 'jolly', huName: 'Vidám', enName: 'Jolly', increased: 'spd', decreased: 'spAtk', flavor: '+10% Speed, -10% Sp. Atk.' },
  naive: { id: 'naive', huName: 'Naiv', enName: 'Naive', increased: 'spd', decreased: 'spDef', flavor: '+10% Speed, -10% Sp. Def.' },
  serious: { id: 'serious', huName: 'Komoly', enName: 'Serious', increased: null, decreased: null, flavor: 'Semleges — minden stat 1,0×.' }
};

export const NATURE_LIST: NatureDef[] = Object.values(NATURES);
export const NATURE_IDS: NatureId[] = NATURE_LIST.map((n) => n.id);

export const SPECIAL_TYPES: ReadonlySet<CreatureType> = new Set<CreatureType>([
  'Fröccs',
  'Paprika',
  'Trafó',
  'Fagyos',
  'Dohány',
  'Büro',
  'Fantom',
  'Kriptid',
  'Aluljáró',
  'Hungarikum'
]);

export function isSpecialMoveType(type: CreatureType): boolean {
  return SPECIAL_TYPES.has(type);
}

export function getNature(natureId?: NatureId): NatureDef {
  return (natureId && NATURES[natureId]) || NATURES.hardy;
}

/**
 * Returns the effective Nature multiplier source (`nature_effect`),
 * allowing Mint overrides without changing the creature's innate `nature`.
 */
export function getEffectiveNatureId(mon: Pick<CreatureInstance, 'nature' | 'mintNature'>): NatureId {
  return mon.mintNature || mon.nature || 'hardy';
}

/**
 * Returns exact NatureMult (1.1, 0.9, or 1.0).
 * Guaranteed invariant: HP is NEVER modified (always 1.0).
 */
export function getNatureStatMult(natureId: NatureId | undefined, stat: StatKey): number {
  if (stat === 'hp') return 1.0;
  const n = getNature(natureId);
  if (n.increased === stat) return 1.1;
  if (n.decreased === stat) return 0.9;
  return 1.0;
}

export function getRandomNatureId(): NatureId {
  return NATURE_IDS[Math.floor(Math.random() * NATURE_IDS.length)];
}

/** Strict integer clamp helpers for spec compliance */
export function clampLevel(level: number): number {
  return Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, Math.floor(level)));
}

export function clampIv(iv: number): number {
  if (!Number.isFinite(iv)) return 0;
  return Math.max(0, Math.min(IV_MAX_PER_STAT, Math.floor(iv)));
}

export function clampEv(ev: number): number {
  if (!Number.isFinite(ev)) return 0;
  return Math.max(0, Math.min(EV_MAX_PER_STAT, Math.floor(ev)));
}

export function clampBattleStage(stage: number): number {
  if (!Number.isFinite(stage)) return 0;
  return Math.max(BATTLE_STAGE_MIN, Math.min(BATTLE_STAGE_MAX, Math.floor(stage)));
}

export function getEmptyBattleStages(): BattleStatStages {
  return { atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
}

export function getEmptyEvs(): StatBlock {
  return { hp: 0, atk: 0, def: 0, spAtk: 0, spDef: 0, spd: 0 };
}

export function getEmptyHyperTrained(): HyperTrainedBlock {
  return { hp: false, atk: false, def: false, spAtk: false, spDef: false, spd: false };
}

export function validateIvs(ivs: Partial<StatBlock>): StatBlock {
  return {
    hp: clampIv(ivs.hp ?? 0),
    atk: clampIv(ivs.atk ?? 0),
    def: clampIv(ivs.def ?? 0),
    spAtk: clampIv(ivs.spAtk ?? 0),
    spDef: clampIv(ivs.spDef ?? 0),
    spd: clampIv(ivs.spd ?? 0)
  };
}

/** Validates every EV integer in [0..252] and enforces sum(evs) <= 510 */
export function validateEvs(evs: Partial<StatBlock>): StatBlock {
  const result = getEmptyEvs();
  let remaining = EV_MAX_TOTAL;
  for (const k of STAT_KEYS) {
    const clamped = clampEv(evs[k] ?? 0);
    const applied = Math.min(clamped, remaining);
    result[k] = applied;
    remaining -= applied;
  }
  return result;
}

/**
 * Strict Gen 6+ battle stat stage multiplier (-6..+6):
 *  - stage >= 0: (2 + stage) / 2
 *  - stage <  0: 2 / (2 - stage)
 */
export function getBattleStageMultiplier(stage: number): number {
  const s = clampBattleStage(stage);
  return s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
}

/**
 * Separated battle-layer stat calculation:
 * Takes already-computed Base+IV+EV+Nature stat and applies strictly separate
 * Battle Stat Stages (-6..+6), Held Item multiplier, and Ability multiplier.
 */
export function computeEffectiveBattleStat(
  baseCalculatedStat: number,
  stage: number,
  heldItemMult: number = 1.0,
  abilityMult: number = 1.0
): number {
  const afterStage = Math.floor(baseCalculatedStat * getBattleStageMultiplier(stage));
  const afterItem = Math.floor(afterStage * heldItemMult);
  return Math.max(1, Math.floor(afterItem * abilityMult));
}

export function shiftBattleStage(
  stages: BattleStatStages,
  key: Gen6BattleStageKey,
  delta: number
): { nextStages: BattleStatStages; appliedDelta: number } {
  const prev = clampBattleStage(stages[key]);
  const next = clampBattleStage(prev + Math.floor(delta));
  return {
    nextStages: { ...stages, [key]: next },
    appliedDelta: next - prev
  };
}

/** Deterministic string hash for hydrating legacy saves without flickering */
function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getSpeciesBaseStats(species: CreatureSpecies): StatBlock {
  const spBias =
    (SPECIAL_TYPES.has(species.type) ? 8 : -3) +
    (species.secondaryType && SPECIAL_TYPES.has(species.secondaryType) ? 5 : 0);
  const offset = (species.dexNumber % 5) * 2 - 4;
  const computedSpAtk = Math.max(
    25,
    Math.min(160, Math.round(species.baseAtk + spBias + offset))
  );
  const computedSpDef = Math.max(
    25,
    Math.min(160, Math.round(species.baseDef + Math.round(spBias * 0.85) - Math.round(offset * 0.5)))
  );

  return {
    hp: species.baseHp,
    atk: species.baseAtk,
    def: species.baseDef,
    spAtk: species.baseSpAtk ?? computedSpAtk,
    spDef: species.baseSpDef ?? computedSpDef,
    spd: species.baseSpd
  };
}

export function rollIvs(options?: { boost?: boolean }): StatBlock {
  const roll = () => Math.floor(Math.random() * (IV_MAX_PER_STAT + 1));
  const ivs: StatBlock = {
    hp: roll(),
    atk: roll(),
    def: roll(),
    spAtk: roll(),
    spDef: roll(),
    spd: roll()
  };
  // Shinies and Legendary Cryptids guarantee 2 strong IVs (25..31)
  if (options?.boost) {
    const shuffled = [...STAT_KEYS].sort(() => Math.random() - 0.5);
    shuffled.slice(0, 2).forEach((k) => {
      ivs[k] = 25 + Math.floor(Math.random() * 7);
    });
  }
  return ivs;
}

/**
 * Gen 6+ Breeding IV inheritance helper:
 *  - Inherits 3 random stats from parents by default, or 5 with Destiny Knot.
 *  - ALWAYS reads raw innate `ivs` (never `hyperTrained`).
 *  - Remaining stats roll uniformly in [0..31].
 */
export function breedIvs(
  parentAIvs: StatBlock,
  parentBIvs: StatBlock,
  hasDestinyKnot: boolean = false
): StatBlock {
  const inheritCount = hasDestinyKnot ? 5 : 3;
  const cleanA = validateIvs(parentAIvs);
  const cleanB = validateIvs(parentBIvs);
  const child = rollIvs();
  const shuffled = [...STAT_KEYS].sort(() => Math.random() - 0.5);
  for (let i = 0; i < inheritCount; i++) {
    const k = shuffled[i];
    child[k] = Math.random() < 0.5 ? cleanA[k] : cleanB[k];
  }
  return child;
}

export function getTotalStats(block: StatBlock): number {
  return block.hp + block.atk + block.def + block.spAtk + block.spDef + block.spd;
}

/**
 * Exact Gen 6+ Pokémon stat formula with strict floor ordering at every step:
 *  - HP:    fixedOneHp ? 1 : floor(((2 * Base + EffIV + floor(EV / 4)) * Level) / 100) + Level + 10
 *  - Other: floor((floor(((2 * Base + EffIV + floor(EV / 4)) * Level) / 100) + 5) * NatureMult)
 *  - Hyper Trained flag treats EffIV as 31 without mutating raw IV.
 */
export function calculatePokemonStat(
  base: number,
  level: number,
  isHp: boolean,
  iv: number = 15,
  ev: number = 0,
  natureMult: number = 1.0,
  options?: { hyperTrained?: boolean; fixedOneHp?: boolean }
): number {
  if (isHp && options?.fixedOneHp) {
    return 1;
  }
  const safeLevel = clampLevel(level);
  const safeBase = Math.max(1, Math.floor(base));
  const effIv = options?.hyperTrained ? IV_MAX_PER_STAT : clampIv(iv);
  const safeEv = clampEv(ev);
  const evBonus = Math.floor(safeEv / 4);
  const inner = Math.floor(((2 * safeBase + effIv + evBonus) * safeLevel) / 100);

  if (isHp) {
    return inner + safeLevel + 10;
  }
  // Never allow natureMult to apply to HP (already handled above)
  return Math.max(1, Math.floor((inner + 5) * natureMult));
}

/**
 * Exact Lv. 100 Min / Max range matching the Gen 6+ Base Stats table:
 *  - HP Min: IV=0, EV=0; Max: IV=31, EV=252 (or 1/1 for fixedOneHp species)
 *  - Others Min: IV=0, EV=0, 0.9x; Max: IV=31, EV=252, 1.1x
 */
export function getStatMinMaxAt100(
  base: number,
  isHp: boolean,
  fixedOneHp: boolean = false
): { min: number; max: number } {
  if (isHp) {
    if (fixedOneHp) return { min: 1, max: 1 };
    return {
      min: calculatePokemonStat(base, 100, true, 0, 0, 1.0),
      max: calculatePokemonStat(base, 100, true, 31, 252, 1.0)
    };
  }
  return {
    min: calculatePokemonStat(base, 100, false, 0, 0, 0.9),
    max: calculatePokemonStat(base, 100, false, 31, 252, 1.1)
  };
}

export function computeAllStats(
  species: CreatureSpecies,
  level: number,
  ivs: StatBlock,
  evs: StatBlock,
  natureId: NatureId,
  hyperTrained?: HyperTrainedBlock
): StatBlock {
  const base = getSpeciesBaseStats(species);
  const ht = hyperTrained || getEmptyHyperTrained();
  const safeIvs = validateIvs(ivs);
  const safeEvs = validateEvs(evs);
  return {
    hp: calculatePokemonStat(base.hp, level, true, safeIvs.hp, safeEvs.hp, 1.0, {
      hyperTrained: ht.hp,
      fixedOneHp: species.fixedOneHp
    }),
    atk: calculatePokemonStat(
      base.atk,
      level,
      false,
      safeIvs.atk,
      safeEvs.atk,
      getNatureStatMult(natureId, 'atk'),
      { hyperTrained: ht.atk }
    ),
    def: calculatePokemonStat(
      base.def,
      level,
      false,
      safeIvs.def,
      safeEvs.def,
      getNatureStatMult(natureId, 'def'),
      { hyperTrained: ht.def }
    ),
    spAtk: calculatePokemonStat(
      base.spAtk,
      level,
      false,
      safeIvs.spAtk,
      safeEvs.spAtk,
      getNatureStatMult(natureId, 'spAtk'),
      { hyperTrained: ht.spAtk }
    ),
    spDef: calculatePokemonStat(
      base.spDef,
      level,
      false,
      safeIvs.spDef,
      safeEvs.spDef,
      getNatureStatMult(natureId, 'spDef'),
      { hyperTrained: ht.spDef }
    ),
    spd: calculatePokemonStat(
      base.spd,
      level,
      false,
      safeIvs.spd,
      safeEvs.spd,
      getNatureStatMult(natureId, 'spd'),
      { hyperTrained: ht.spd }
    )
  };
}

/**
 * Ensures any legacy CreatureInstance saved prior to the Gen 6+ stat update
 * receives validated IVs (0..31), hyperTrained flags, validated EVs (0..252, sum <= 510),
 * innate Nature, and recomputed 6-stat totals.
 */
export function ensureCreatureStats(
  mon: CreatureInstance,
  species: CreatureSpecies
): CreatureInstance & {
  spAtk: number;
  spDef: number;
  ivs: StatBlock;
  hyperTrained: HyperTrainedBlock;
  evs: StatBlock;
  nature: NatureId;
} {
  const seed = hashSeed(mon.uid);
  const ivs: StatBlock = validateIvs(
    mon.ivs || {
      hp: seed % 32,
      atk: (seed >> 5) % 32,
      def: (seed >> 10) % 32,
      spAtk: (seed >> 15) % 32,
      spDef: (seed >> 20) % 32,
      spd: (seed >> 25) % 32
    }
  );
  const hyperTrained: HyperTrainedBlock = mon.hyperTrained
    ? {
        hp: Boolean(mon.hyperTrained.hp),
        atk: Boolean(mon.hyperTrained.atk),
        def: Boolean(mon.hyperTrained.def),
        spAtk: Boolean(mon.hyperTrained.spAtk),
        spDef: Boolean(mon.hyperTrained.spDef),
        spd: Boolean(mon.hyperTrained.spd)
      }
    : getEmptyHyperTrained();
  const evs: StatBlock = validateEvs(mon.evs || getEmptyEvs());
  const nature: NatureId =
    mon.nature && NATURES[mon.nature] ? mon.nature : NATURE_IDS[seed % NATURE_IDS.length];
  const effectiveNature = mon.mintNature && NATURES[mon.mintNature] ? mon.mintNature : nature;
  const computed = computeAllStats(species, mon.level, ivs, evs, effectiveNature, hyperTrained);
  const hpRatio = mon.maxHp > 0 ? mon.currentHp / mon.maxHp : 1;
  const nextCurrentHp =
    mon.ivs && mon.nature
      ? Math.min(computed.hp, mon.currentHp)
      : mon.currentHp <= 0
      ? 0
      : Math.max(1, Math.min(computed.hp, Math.round(computed.hp * hpRatio)));

  // Hydrate authentic PokeAPI ability deterministically if missing or invalid for this species
  let abilityId = mon.abilityId;
  let isHiddenAbility = mon.isHiddenAbility;
  if (species.abilities && species.abilities.length > 0) {
    const matching = abilityId ? species.abilities.find((a) => a.id === abilityId) : undefined;
    if (matching) {
      isHiddenAbility = matching.isHidden;
    } else {
      const regular = species.abilities.filter((a) => !a.isHidden);
      const pool = regular.length > 0 ? regular : species.abilities;
      const picked = pool[seed % pool.length];
      abilityId = picked.id;
      isHiddenAbility = picked.isHidden;
    }
  }

  return {
    ...mon,
    maxHp: computed.hp,
    currentHp: nextCurrentHp,
    atk: computed.atk,
    def: computed.def,
    spAtk: computed.spAtk,
    spDef: computed.spDef,
    spd: computed.spd,
    ivs,
    hyperTrained,
    evs,
    nature,
    abilityId,
    isHiddenAbility
  };
}

/**
 * Determines EV yield granted by defeating a species, scaled by evolution stage & BST:
 *  - Stage 1 (base form): 1 EV (standalone BST >= 460 yields 2 EV)
 *  - Stage 2 (mid / 2-stage final): 2 EV if BST >= 430, otherwise 1 EV
 *  - Stage 3 / Pseudo / Legendary: 3 EV for legendary / pseudo-3 / BST >= 530, else 2 EV
 * Note: Max EV cap NEVER depends on evolution stage (always 252/stat, 510 total).
 */
export function getEvYield(species: CreatureSpecies): Partial<StatBlock> {
  if (species.evYield && Object.keys(species.evYield).length > 0) {
    return species.evYield;
  }
  const base = getSpeciesBaseStats(species);
  const bst = getTotalStats(base);

  let yieldAmt = 1;
  if (
    species.isLegendary ||
    species.bstTier === 'legendary_cover' ||
    species.bstTier === 'legendary_minor' ||
    species.bstTier === 'mythical' ||
    species.bstTier === 'pseudo_3'
  ) {
    yieldAmt = 3;
  } else if (species.bstTier === 'evo3_3' || species.bstTier === 'starter_3' || species.evolutionStage === 3) {
    yieldAmt = bst >= 530 ? 3 : 2;
  } else if (
    species.bstTier === 'evo2_2' ||
    species.bstTier === 'evo3_2' ||
    species.bstTier === 'starter_2' ||
    species.bstTier === 'pseudo_2' ||
    species.evolutionStage === 2
  ) {
    yieldAmt = bst >= 430 ? 2 : 1;
  } else if (species.bstTier === 'standalone') {
    yieldAmt = bst >= 460 ? 2 : 1;
  } else {
    yieldAmt = 1;
  }

  let bestKey: StatKey = 'hp';
  let bestVal = -1;
  for (const k of STAT_KEYS) {
    if (base[k] > bestVal) {
      bestVal = base[k];
      bestKey = k;
    }
  }
  return { [bestKey]: yieldAmt };
}

/**
 * Adds or removes EVs strictly enforcing [0..252] per stat and sum <= 510.
 * Supports Power item (+8 flat), Pokérus (2x), Vitamins (+10), Feathers (+1),
 * and EV-reducing Berries (negative delta, e.g. -10, clamped at 0).
 */
export function applyEvDelta(
  current: StatBlock,
  delta: Partial<StatBlock>,
  options?: { powerItemBonus?: StatKey; hasPokerus?: boolean }
): { nextEvs: StatBlock; appliedSummary: string } {
  const next = validateEvs(current);
  let total = getTotalStats(next);
  const parts: string[] = [];

  for (const k of STAT_KEYS) {
    let raw = Math.floor(delta[k] ?? 0);
    if (options?.powerItemBonus === k) {
      raw += 8;
    }
    if (raw > 0 && options?.hasPokerus) {
      raw *= 2;
    }
    if (raw === 0) continue;

    if (raw > 0) {
      if (total >= EV_MAX_TOTAL) continue;
      const roomStat = EV_MAX_PER_STAT - next[k];
      const roomTotal = EV_MAX_TOTAL - total;
      const applied = Math.min(raw, roomStat, roomTotal);
      if (applied > 0) {
        next[k] += applied;
        total += applied;
        parts.push(`+${applied} ${STAT_META[k].short} EV`);
      }
    } else {
      const removed = Math.min(next[k], Math.abs(raw));
      if (removed > 0) {
        next[k] -= removed;
        total -= removed;
        parts.push(`-${removed} ${STAT_META[k].short} EV`);
      }
    }
  }

  return {
    nextEvs: next,
    appliedSummary: parts.join(', ')
  };
}

export function addEvs(
  current: StatBlock,
  gain: Partial<StatBlock>,
  options?: { powerItemBonus?: StatKey; hasPokerus?: boolean }
): { nextEvs: StatBlock; appliedSummary: string } {
  return applyEvDelta(current, gain, options);
}

/**
 * Produces the canonical Gen 6+ JSON reference structure:
 * `{ level, nature, nature_effect, base_stats, ivs, hyper_trained, evs, battle_stages }`
 * with `hp, atk, def, spa, spd, spe` keys.
 */
export function toGen6ReferenceSpec(
  mon: CreatureInstance,
  species: CreatureSpecies,
  battleStages?: BattleStatStages
): Gen6CreatureStatSpec {
  const hydrated = ensureCreatureStats(mon, species);
  const base = getSpeciesBaseStats(species);
  const stages = battleStages || getEmptyBattleStages();
  return {
    level: clampLevel(hydrated.level),
    nature: hydrated.nature,
    nature_effect: getEffectiveNatureId(hydrated),
    base_stats: {
      hp: base.hp,
      atk: base.atk,
      def: base.def,
      spa: base.spAtk,
      spd: base.spDef,
      spe: base.spd
    },
    ivs: {
      hp: hydrated.ivs.hp,
      atk: hydrated.ivs.atk,
      def: hydrated.ivs.def,
      spa: hydrated.ivs.spAtk,
      spd: hydrated.ivs.spDef,
      spe: hydrated.ivs.spd
    },
    hyper_trained: {
      hp: hydrated.hyperTrained.hp,
      atk: hydrated.hyperTrained.atk,
      def: hydrated.hyperTrained.def,
      spa: hydrated.hyperTrained.spAtk,
      spd: hydrated.hyperTrained.spDef,
      spe: hydrated.hyperTrained.spd
    },
    evs: {
      hp: hydrated.evs.hp,
      atk: hydrated.evs.atk,
      def: hydrated.evs.def,
      spa: hydrated.evs.spAtk,
      spd: hydrated.evs.spDef,
      spe: hydrated.evs.spd
    },
    battle_stages: {
      atk: clampBattleStage(stages.atk),
      def: clampBattleStage(stages.def),
      spa: clampBattleStage(stages.spa),
      spd: clampBattleStage(stages.spd),
      spe: clampBattleStage(stages.spe)
    }
  };
}

/** Exact PokémonDB horizontal bar fill color ramp */
export function getStatBarColor(value: number, maxRef: number = 180): string {
  const ratio = value / maxRef;
  if (ratio < 0.25) return '#ef4444'; // red
  if (ratio < 0.34) return '#f97316'; // orange
  if (ratio < 0.5) return '#eab308'; // yellow
  if (ratio < 0.67) return '#84cc16'; // lime
  if (ratio < 0.84) return '#22c55e'; // green
  return '#14b8a6'; // teal
}

export function getIvRating(ivTotal: number): string {
  if (ivTotal >= 165) return 'Legendás genetika';
  if (ivTotal >= 140) return 'Kiemelkedő';
  if (ivTotal >= 110) return 'Erős átlag';
  if (ivTotal >= 80) return 'Átlagos';
  return 'Utcai túlélő';
}
