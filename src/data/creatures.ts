import {
  CreatureInstance,
  CreatureSpecies,
  CreatureType,
  NatureId,
  RarityTier,
  TcgRarityId
} from '../types/game';
import { KANTO_TO_CSOVIMON } from './kantoMapping';
import { KANTO_ROSTER_META } from './kantoRosterMeta.generated';
import { KANTO_SPECIES_DATA } from './kantoSpeciesData.generated';
import { getStarterOrWildMovesAtLevel } from './learnsets';
import { MOVES } from './moves';
import { NATURE_LIST, computeAllStats, getEmptyEvs, getEmptyHyperTrained } from './statsAndNatures';
import { getTcgRarityMeta, rollTcgRarity } from './tcgRarity';

export const STARTER_IDS = [
  'szotyis_sanyi',
  'aluljaro_arpi',
  'flakonos_feri'
] as const;

const TYPE_PRIMARY_HEX: Record<CreatureType, string> = {
  Átlag: '#9ca3af',
  Paprika: '#dc2626',
  Fröccs: '#0284c7',
  Trafó: '#eab308',
  Szotyi: '#16a34a',
  Fagyos: '#06b6d4',
  Kocsmai: '#c2410c',
  Dohány: '#7e22ce',
  Aszfalt: '#a16207',
  Galamb: '#6366f1',
  Büro: '#c026d3',
  Rágcsáló: '#65a30d',
  Tégla: '#92400e',
  Fantom: '#6d28d9',
  Kriptid: '#1d4ed8',
  Aluljáró: '#334155',
  Bádog: '#71717a',
  Hungarikum: '#db2777'
};

function makePalettes(type: CreatureType) {
  const main = TYPE_PRIMARY_HEX[type] || '#64748b';
  return {
    normalPalette: {
      '.': 'transparent',
      k: '#111827',
      m: main,
      s: '#f1c27d',
      w: '#f8fafc',
      a: '#fbbf24'
    },
    shinyPalette: {
      '.': 'transparent',
      k: '#111827',
      m: '#facc15',
      s: '#fde68a',
      w: '#ecfeff',
      a: '#38bdf8'
    }
  };
}

const DEFAULT_PIXEL_GRID = [
  '....kkkk....',
  '...kmmmmk...',
  '...kssssk...',
  '...kskwsk...',
  '...kssssk...',
  '..kkmmmmkk..',
  '.kmmammmamk.',
  '.k..kmmk..k.',
  '....k..k....',
  '...kk..kk...'
];

function computeRarity(dexNumber: number, isLegendary: boolean, stage: number): RarityTier {
  if (isLegendary) return 'Legendás Kriptid';
  if (dexNumber <= 9) return 'Kezdő';
  if (stage === 3) return 'Ritka';
  if (stage === 2) return 'Gyakori';
  return 'Gyakori';
}

const BUILT_CREATURES: Record<string, CreatureSpecies> = {};

for (let n = 1; n <= 151; n++) {
  const id = KANTO_TO_CSOVIMON[n];
  const kd = KANTO_SPECIES_DATA[id];
  const meta = KANTO_ROSTER_META[id];
  if (!id || !kd || !meta) continue;
  const palettes = makePalettes(kd.type);

  BUILT_CREATURES[id] = {
    id,
    dexNumber: kd.dexNumber,
    pokemonId: kd.pokemonId,
    name: meta.name,
    title: meta.title,
    type: kd.type,
    secondaryType: kd.secondaryType,
    rarity: computeRarity(kd.dexNumber, kd.isLegendary, kd.evolutionStage),
    isLegendary: kd.isLegendary,
    baseHp: kd.baseHp,
    baseAtk: kd.baseAtk,
    baseDef: kd.baseDef,
    baseSpAtk: kd.baseSpAtk,
    baseSpDef: kd.baseSpDef,
    baseSpd: kd.baseSpd,
    baseExperience: kd.baseExperience,
    evYield: kd.evYield,
    abilities: kd.abilities,
    catchRate: kd.catchRate,
    evolutionStage: kd.evolutionStage,
    evolvesFrom: kd.evolvesFrom,
    evolvesTo: kd.evolvesTo,
    evolveLevel: kd.evolveLevel,
    branchEvolutions: kd.branchEvolutions,
    moves: kd.moves,
    lore: meta.lore,
    favoriteDrink: meta.favoriteDrink,
    normalPalette: palettes.normalPalette,
    shinyPalette: palettes.shinyPalette,
    pixelGrid: DEFAULT_PIXEL_GRID
  };
}

export const CREATURES: Record<string, CreatureSpecies> = BUILT_CREATURES;

export const CREATURE_LIST: CreatureSpecies[] = Object.values(CREATURES).sort(
  (a, b) => a.dexNumber - b.dexNumber
);

export interface CreateCreatureOptions {
  hasShinyCharm?: boolean;
  forceShiny?: boolean;
  tcgRarity?: TcgRarityId;
  isReverseHolo?: boolean;
  boostRarity?: boolean;
  caughtWithItemId?: string;
  caughtZone?: string;
  nature?: NatureId;
  ivs?: Partial<{ hp: number; atk: number; def: number; spAtk: number; spDef: number; spd: number }>;
}

let uidSeq = 1;

export function createCreatureInstance(
  speciesId: string,
  level: number,
  options: CreateCreatureOptions = {}
): CreatureInstance {
  const species = CREATURES[speciesId] || CREATURE_LIST[0];
  const lv = Math.max(1, Math.min(100, Math.floor(level || 5)));
  const randIv = () => Math.floor(Math.random() * 32);
  const ivs = {
    hp: options.ivs?.hp ?? randIv(),
    atk: options.ivs?.atk ?? randIv(),
    def: options.ivs?.def ?? randIv(),
    spAtk: options.ivs?.spAtk ?? randIv(),
    spDef: options.ivs?.spDef ?? randIv(),
    spd: options.ivs?.spd ?? randIv()
  };
  const evs = getEmptyEvs();
  const hyperTrained = getEmptyHyperTrained();
  const nature =
    options.nature || NATURE_LIST[Math.floor(Math.random() * NATURE_LIST.length)].id;
  const stats = computeAllStats(species, lv, ivs, evs, nature, hyperTrained);
  const shinyOdds = options.hasShinyCharm ? 1 / 1365 : 1 / 4096;
  const isShiny = Boolean(options.forceShiny || Math.random() < shinyOdds);
  const rolledRarity = options.tcgRarity
    ? {
        tcgRarity: options.tcgRarity,
        isReverseHolo: Boolean(
          options.isReverseHolo && getTcgRarityMeta(options.tcgRarity).canReverseHolo
        )
      }
    : rollTcgRarity({
        isLegendary: species.isLegendary,
        isStarter: species.dexNumber <= 9,
        boostRarity: Boolean(options.boostRarity || options.hasShinyCharm)
      });

  const abilities = species.abilities || [];
  const chosenSlot = abilities.find((a) => !a.isHidden) || abilities[0];
  const moveIds = getStarterOrWildMovesAtLevel(species, lv);
  const moves = moveIds.map((moveId) => ({
    moveId,
    currentPp: MOVES[moveId]?.maxPp ?? 20
  }));
  uidSeq += 1;

  return {
    uid: `mon_${species.id}_${Date.now().toString(36)}_${uidSeq.toString(36)}_${Math.floor(Math.random() * 999)}`,
    speciesId: species.id,
    level: lv,
    xp: 0,
    nextLevelXp: Math.max(40, lv * lv * 10),
    currentHp: stats.hp,
    maxHp: stats.hp,
    atk: stats.atk,
    def: stats.def,
    spAtk: stats.spAtk,
    spDef: stats.spDef,
    spd: stats.spd,
    ivs,
    evs,
    hyperTrained,
    nature,
    isShiny,
    tcgRarity: rolledRarity.tcgRarity,
    isReverseHolo: rolledRarity.isReverseHolo,
    abilityId: chosenSlot?.id,
    isHiddenAbility: Boolean(chosenSlot?.isHidden),
    caughtWithItemId: options.caughtWithItemId || 'apropenz',
    caughtZone: options.caughtZone || 'Blaha Lujza tér',
    moves,
    unlockedMoveIds: moves.map((m) => m.moveId)
  };
}
