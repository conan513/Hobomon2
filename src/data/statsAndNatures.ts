import {
  CreatureInstance,
  CreatureSpecies,
  Gen6CreatureStatSpec,
  HyperTrainedBlock,
  NatureDef,
  NatureId,
  StatBlock,
  StatKey
} from '../types/game';

export const EV_MAX_PER_STAT = 252;
export const EV_MAX_TOTAL = 510;
export const IV_MAX_PER_STAT = 31;

export const STAT_KEYS: StatKey[] = ['hp', 'atk', 'def', 'spAtk', 'spDef', 'spd'];

export const STAT_META: Record<StatKey, { label: string; short: string }> = {
  hp: { label: 'HP', short: 'HP' },
  atk: { label: 'Támadás', short: 'TÁM' },
  def: { label: 'Védelem', short: 'VÉD' },
  spAtk: { label: 'Sp. Tám', short: 'SPT' },
  spDef: { label: 'Sp. Véd', short: 'SPV' },
  spd: { label: 'Sebesség', short: 'SEB' }
};

export const NATURES: Record<NatureId, NatureDef> = {
  hardy: { id: 'hardy', huName: 'Kemény', enName: 'Hardy', increased: null, decreased: null, flavor: 'Kiegyensúlyozott' },
  docile: { id: 'docile', huName: 'Szelíd', enName: 'Docile', increased: null, decreased: null, flavor: 'Kiegyensúlyozott' },
  serious: { id: 'serious', huName: 'Komoly', enName: 'Serious', increased: null, decreased: null, flavor: 'Kiegyensúlyozott' },
  bashful: { id: 'bashful', huName: 'Szégyenlős', enName: 'Bashful', increased: null, decreased: null, flavor: 'Kiegyensúlyozott' },
  quirky: { id: 'quirky', huName: 'Furcsa', enName: 'Quirky', increased: null, decreased: null, flavor: 'Kiegyensúlyozott' },
  lonely: { id: 'lonely', huName: 'Magányos', enName: 'Lonely', increased: 'atk', decreased: 'def', flavor: '+TÁM / -VÉD' },
  brave: { id: 'brave', huName: 'Bátor', enName: 'Brave', increased: 'atk', decreased: 'spd', flavor: '+TÁM / -SEB' },
  adamant: { id: 'adamant', huName: 'Makacs', enName: 'Adamant', increased: 'atk', decreased: 'spAtk', flavor: '+TÁM / -SPT' },
  naughty: { id: 'naughty', huName: 'Huncut', enName: 'Naughty', increased: 'atk', decreased: 'spDef', flavor: '+TÁM / -SPV' },
  bold: { id: 'bold', huName: 'Merész', enName: 'Bold', increased: 'def', decreased: 'atk', flavor: '+VÉD / -TÁM' },
  relaxed: { id: 'relaxed', huName: 'Laza', enName: 'Relaxed', increased: 'def', decreased: 'spd', flavor: '+VÉD / -SEB' },
  impish: { id: 'impish', huName: 'Pimasz', enName: 'Impish', increased: 'def', decreased: 'spAtk', flavor: '+VÉD / -SPT' },
  lax: { id: 'lax', huName: 'Hanyag', enName: 'Lax', increased: 'def', decreased: 'spDef', flavor: '+VÉD / -SPV' },
  timid: { id: 'timid', huName: 'Félénk', enName: 'Timid', increased: 'spd', decreased: 'atk', flavor: '+SEB / -TÁM' },
  hasty: { id: 'hasty', huName: 'Sietős', enName: 'Hasty', increased: 'spd', decreased: 'def', flavor: '+SEB / -VÉD' },
  jolly: { id: 'jolly', huName: 'Vidám', enName: 'Jolly', increased: 'spd', decreased: 'spAtk', flavor: '+SEB / -SPT' },
  naive: { id: 'naive', huName: 'Naiv', enName: 'Naive', increased: 'spd', decreased: 'spDef', flavor: '+SEB / -SPV' },
  modest: { id: 'modest', huName: 'Szerény', enName: 'Modest', increased: 'spAtk', decreased: 'atk', flavor: '+SPT / -TÁM' },
  mild: { id: 'mild', huName: 'Enyhe', enName: 'Mild', increased: 'spAtk', decreased: 'def', flavor: '+SPT / -VÉD' },
  quiet: { id: 'quiet', huName: 'Csendes', enName: 'Quiet', increased: 'spAtk', decreased: 'spd', flavor: '+SPT / -SEB' },
  rash: { id: 'rash', huName: 'Hirtelen', enName: 'Rash', increased: 'spAtk', decreased: 'spDef', flavor: '+SPT / -SPV' },
  calm: { id: 'calm', huName: 'Nyugodt', enName: 'Calm', increased: 'spDef', decreased: 'atk', flavor: '+SPV / -TÁM' },
  gentle: { id: 'gentle', huName: 'Gyengéd', enName: 'Gentle', increased: 'spDef', decreased: 'def', flavor: '+SPV / -VÉD' },
  sassy: { id: 'sassy', huName: 'Szemtelen', enName: 'Sassy', increased: 'spDef', decreased: 'spd', flavor: '+SPV / -SEB' },
  careful: { id: 'careful', huName: 'Óvatos', enName: 'Careful', increased: 'spDef', decreased: 'spAtk', flavor: '+SPV / -SPT' }
};

export const NATURE_LIST: NatureDef[] = Object.values(NATURES);

export function clampLevel(level: number): number {
  return Math.max(1, Math.min(100, Math.floor(Number.isFinite(level) ? level : 1)));
}

export function getEmptyEvs(): StatBlock {
  return { hp: 0, atk: 0, def: 0, spAtk: 0, spDef: 0, spd: 0 };
}

export function getEmptyHyperTrained(): HyperTrainedBlock {
  return { hp: false, atk: false, def: false, spAtk: false, spDef: false, spd: false };
}

export function validateIvs(ivs?: Partial<StatBlock>): StatBlock {
  const clampIv = (v?: number) =>
    Math.max(0, Math.min(IV_MAX_PER_STAT, Math.floor(Number.isFinite(v) ? (v as number) : 15)));
  return {
    hp: clampIv(ivs?.hp),
    atk: clampIv(ivs?.atk),
    def: clampIv(ivs?.def),
    spAtk: clampIv(ivs?.spAtk),
    spDef: clampIv(ivs?.spDef),
    spd: clampIv(ivs?.spd)
  };
}

export function validateEvs(evs?: Partial<StatBlock>): StatBlock {
  const out = getEmptyEvs();
  let total = 0;
  for (const key of STAT_KEYS) {
    const raw = Math.max(0, Math.min(EV_MAX_PER_STAT, Math.floor(evs?.[key] ?? 0)));
    const allowed = Math.min(raw, Math.max(0, EV_MAX_TOTAL - total));
    out[key] = allowed;
    total += allowed;
  }
  return out;
}

export function addEvs(
  current: StatBlock | undefined,
  yieldStats: Partial<StatBlock>
): { nextEvs: StatBlock; appliedSummary: string } {
  const next = validateEvs(current);
  let total = STAT_KEYS.reduce((s, k) => s + next[k], 0);
  const parts: string[] = [];
  for (const key of STAT_KEYS) {
    const add = Math.max(0, Math.floor(yieldStats[key] ?? 0));
    if (!add) continue;
    const room = Math.min(EV_MAX_PER_STAT - next[key], EV_MAX_TOTAL - total);
    if (room <= 0) break;
    const applied = Math.min(add, room);
    next[key] += applied;
    total += applied;
    parts.push(`+${applied} ${STAT_META[key].short}`);
  }
  return { nextEvs: next, appliedSummary: parts.join(', ') };
}

export function getNature(id?: NatureId): NatureDef {
  return (id && NATURES[id]) || NATURES.hardy;
}

export function getEffectiveNatureId(mon: Pick<CreatureInstance, 'nature' | 'mintNature'>): NatureId {
  if (mon.mintNature && NATURES[mon.mintNature]) return mon.mintNature;
  if (mon.nature && NATURES[mon.nature]) return mon.nature;
  return 'hardy';
}

export function getSpeciesBaseStats(species: CreatureSpecies): StatBlock {
  return {
    hp: species.baseHp,
    atk: species.baseAtk,
    def: species.baseDef,
    spAtk: species.baseSpAtk ?? Math.round((species.baseAtk + species.baseDef) / 2),
    spDef: species.baseSpDef ?? Math.round((species.baseDef + species.baseHp) / 2),
    spd: species.baseSpd
  };
}

export function getTotalStats(stats: StatBlock): number {
  return stats.hp + stats.atk + stats.def + stats.spAtk + stats.spDef + stats.spd;
}

export function getEvYield(species: CreatureSpecies): Partial<StatBlock> {
  if (species.evYield && Object.keys(species.evYield).length > 0) return species.evYield;
  const base = getSpeciesBaseStats(species);
  let bestKey: StatKey = 'atk';
  for (const k of STAT_KEYS) {
    if (base[k] > base[bestKey]) bestKey = k;
  }
  return { [bestKey]: species.evolutionStage ?? 1 };
}

export function getNatureMultiplier(natureId: NatureId, key: StatKey): number {
  if (key === 'hp') return 1;
  const n = getNature(natureId);
  if (n.increased === key) return 1.1;
  if (n.decreased === key) return 0.9;
  return 1;
}

export function computeSingleStat(
  base: number,
  iv: number,
  ev: number,
  level: number,
  isHp: boolean,
  natureMult: number,
  fixedOneHp?: boolean
): number {
  const lv = clampLevel(level);
  if (isHp) {
    if (fixedOneHp) return 1;
    return Math.floor(((2 * base + iv + Math.floor(ev / 4)) * lv) / 100) + lv + 10;
  }
  const raw = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * lv) / 100) + 5;
  return Math.floor(raw * natureMult);
}

export function computeAllStats(
  species: CreatureSpecies,
  level: number,
  ivs?: Partial<StatBlock>,
  evs?: Partial<StatBlock>,
  natureId: NatureId = 'hardy',
  hyperTrained?: Partial<HyperTrainedBlock>
): StatBlock {
  const base = getSpeciesBaseStats(species);
  const vIvs = validateIvs(ivs);
  const vEvs = validateEvs(evs);
  const effIv = (k: StatKey) => (hyperTrained?.[k] ? IV_MAX_PER_STAT : vIvs[k]);
  return {
    hp: computeSingleStat(base.hp, effIv('hp'), vEvs.hp, level, true, 1, species.fixedOneHp),
    atk: computeSingleStat(base.atk, effIv('atk'), vEvs.atk, level, false, getNatureMultiplier(natureId, 'atk')),
    def: computeSingleStat(base.def, effIv('def'), vEvs.def, level, false, getNatureMultiplier(natureId, 'def')),
    spAtk: computeSingleStat(base.spAtk, effIv('spAtk'), vEvs.spAtk, level, false, getNatureMultiplier(natureId, 'spAtk')),
    spDef: computeSingleStat(base.spDef, effIv('spDef'), vEvs.spDef, level, false, getNatureMultiplier(natureId, 'spDef')),
    spd: computeSingleStat(base.spd, effIv('spd'), vEvs.spd, level, false, getNatureMultiplier(natureId, 'spd'))
  };
}

export function ensureCreatureStats(
  mon: CreatureInstance,
  species: CreatureSpecies
): CreatureInstance & { spAtk: number; spDef: number } {
  const ivs = validateIvs(mon.ivs);
  const evs = validateEvs(mon.evs);
  const hyperTrained = { ...getEmptyHyperTrained(), ...(mon.hyperTrained || {}) };
  const nature: NatureId = mon.nature && NATURES[mon.nature] ? mon.nature : 'hardy';
  const effNature = mon.mintNature && NATURES[mon.mintNature] ? mon.mintNature : nature;
  const computed = computeAllStats(species, mon.level, ivs, evs, effNature, hyperTrained);
  const ratio = mon.maxHp > 0 ? Math.min(1, Math.max(0, mon.currentHp / mon.maxHp)) : 1;
  const nextHp = mon.currentHp <= 0 ? 0 : Math.max(1, Math.min(computed.hp, Math.round(ratio * computed.hp)));
  return {
    ...mon,
    ivs,
    evs,
    hyperTrained,
    nature,
    maxHp: computed.hp,
    currentHp: nextHp,
    atk: computed.atk,
    def: computed.def,
    spAtk: computed.spAtk,
    spDef: computed.spDef,
    spd: computed.spd
  };
}

export function getStatMinMaxAt100(
  base: number,
  isHp: boolean,
  fixedOneHp?: boolean
): { min: number; max: number } {
  return {
    min: computeSingleStat(base, 0, 0, 100, isHp, isHp ? 1 : 0.9, fixedOneHp),
    max: computeSingleStat(base, 31, 252, 100, isHp, isHp ? 1 : 1.1, fixedOneHp)
  };
}

export function getStatBarColor(value: number, maxRef = 160): string {
  const ratio = value / Math.max(1, maxRef);
  if (ratio < 0.3) return '#ef4444';
  if (ratio < 0.48) return '#f97316';
  if (ratio < 0.65) return '#eab308';
  if (ratio < 0.8) return '#84cc16';
  return '#22c55e';
}

export function getIvRating(ivTotal: number): string {
  if (ivTotal >= 186) return 'Tökéletes IV';
  if (ivTotal >= 151) return 'Kimagasló IV';
  if (ivTotal >= 121) return 'Nagyon jó IV';
  if (ivTotal >= 91) return 'Átlagos IV';
  return 'Alacsony IV';
}

export function toGen6ReferenceSpec(
  mon: CreatureInstance,
  species: CreatureSpecies
): Gen6CreatureStatSpec {
  const base = getSpeciesBaseStats(species);
  const ivs = validateIvs(mon.ivs);
  const evs = validateEvs(mon.evs);
  const ht = { ...getEmptyHyperTrained(), ...(mon.hyperTrained || {}) };
  const nature = mon.nature && NATURES[mon.nature] ? mon.nature : 'hardy';
  const natureEffect = getEffectiveNatureId(mon);
  return {
    level: clampLevel(mon.level),
    nature,
    nature_effect: natureEffect,
    base_stats: { hp: base.hp, atk: base.atk, def: base.def, spa: base.spAtk, spd: base.spDef, spe: base.spd },
    ivs: { hp: ivs.hp, atk: ivs.atk, def: ivs.def, spa: ivs.spAtk, spd: ivs.spDef, spe: ivs.spd },
    hyper_trained: { hp: ht.hp, atk: ht.atk, def: ht.def, spa: ht.spAtk, spd: ht.spDef, spe: ht.spd },
    evs: { hp: evs.hp, atk: evs.atk, def: evs.def, spa: evs.spAtk, spd: evs.spDef, spe: evs.spd },
    battle_stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }
  };
}
