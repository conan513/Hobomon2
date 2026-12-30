import { Battle, Dex, Teams, toID } from '@pkmn/sim';
import type { PokemonSet } from '@pkmn/sim';
import { getAbility } from '../data/abilities';
import { CREATURES } from '../data/creatures';
import { CSOVIMON_TO_KANTO } from '../data/kantoMapping';
import { MOVES, TYPE_META } from '../data/moves';
import {
  clampLevel,
  ensureCreatureStats,
  getEffectiveNatureId,
  getEmptyEvs,
  getEmptyHyperTrained,
  NATURES,
  validateEvs,
  validateIvs
} from '../data/statsAndNatures';
import { BattleStatStages, CreatureInstance, CreatureType } from '../types/game';
import {
  PSEUDO_WEATHER_META_MAP,
  SIDE_CONDITION_META_MAP,
  TERRAIN_META_MAP
} from '../utils/fieldEffects';

export type ShowdownStatusId = 'brn' | 'psn' | 'tox' | 'par' | 'slp' | 'frz' | '';

export interface ShowdownMoveOption {
  /** 1-based Showdown choice index for `move <n>` */
  choiceIndex: number;
  /** Original Csövimon moveId if mapped, or raw Showdown move id (e.g. 'struggle', 'recharge') */
  moveId: string;
  /** Showdown move id */
  sdMoveId: string;
  /** Localized display name */
  name: string;
  /** Csövimon type derived from Showdown move for styling & effectiveness hint */
  type: CreatureType;
  category: 'physical' | 'special' | 'status';
  power: number;
  accuracy: number | true;
  pp: number;
  maxPp: number;
  disabled: boolean;
  isRecharge?: boolean;
  isStruggle?: boolean;
}

export interface ShowdownSideSnapshot {
  activePartyIndex: number;
  hp: number;
  maxHp: number;
  fainted: boolean;
  status: ShowdownStatusId;
  boosts: BattleStatStages & { accuracy: number; evasion: number };
  volatiles: string[];
  sideConditions: string[];
  sideConditionItems: Array<{ id: string; label: string; turns: number; layers: number }>;
  trapped: boolean;
  substituteHp: number;
  teamHp: Array<{ origIndex: number; hp: number; maxHp: number; fainted: boolean; status: ShowdownStatusId }>;
  teamPps: Record<number, Array<{ moveId: string; currentPp: number }>>;
}

export interface ShowdownSnapshot {
  turn: number;
  weather: string | null;
  weatherLabel: string | null;
  weatherTurns: number;
  terrain: string | null;
  terrainLabel: string | null;
  terrainTurns: number;
  pseudoWeathers: Array<{ id: string; label: string; turns: number }>;
  trickRoom: boolean;
  player: ShowdownSideSnapshot;
  enemy: ShowdownSideSnapshot;
  moveOptions: ShowdownMoveOption[];
  forceSwitch: boolean;
  forceSwitchReason: 'faint' | 'pivot' | null;
  winner: 'player' | 'enemy' | 'draw' | null;
  ended: boolean;
  formatId: string;
  lastP1Choice: string | null;
  lastP2Choice: string | null;
}

export interface BattleStepEvent {
  text: string;
  actor: 'player' | 'enemy' | 'field' | 'none';
  anim:
    | 'lunge_player'
    | 'lunge_enemy'
    | 'hit_player'
    | 'hit_enemy'
    | 'heal_player'
    | 'heal_enemy'
    | 'faint_player'
    | 'faint_enemy'
    | 'status_player'
    | 'status_enemy'
    | 'switch_player'
    | 'switch_enemy'
    | 'field'
    | 'none';
  sound?: 'hit_super' | 'hit_normal' | 'hit_weak' | 'heal' | 'escape' | 'status' | 'faint' | 'select';
  burst?: { side: 'player' | 'enemy'; color: string };
  hpUpdate?: { side: 'player' | 'enemy'; origIndex: number; hp: number; maxHp: number };
  delayMs: number;
}

export interface TurnExecutionResult {
  events: BattleStepEvent[];
  snapshot: ShowdownSnapshot;
  defeatedEnemies: number[];
  playerFainted: boolean;
  rawLog: string[];
  p1Choice: string | null;
  p2Choice: string | null;
}

// === Precomputed Lookup Tables ===

const KANTO_NUM_TO_SPECIES_NAME: Record<number, string> = {};
for (const sp of Dex.species.all()) {
  if (sp.num >= 1 && sp.num <= 151 && !sp.forme && !KANTO_NUM_TO_SPECIES_NAME[sp.num]) {
    KANTO_NUM_TO_SPECIES_NAME[sp.num] = sp.name;
  }
}

const LEGACY_MOVE_MAP: Record<string, string> = {
  buszjegy_tarha: 'tackle',
  szotyi_sorozat: 'bulletseed',
  flakon_csapas: 'watergun',
  gyors_bokas: 'quickattack',
  koccintos_csepp: 'acid',
  pimasz_vigyor: 'tailwhip',
  szanalmas_pillantas: 'faketears',
  fust_pajzs: 'smokescreen',
  vedekezes_allas: 'irondefense',
  korty_nyugalom: 'lifedew',
  vonalkod_szkenner: 'thunderbolt',
  fustfelho: 'sludgebomb',
  fokhagyma_pajzs: 'drainingkiss',
  piros_arany_csepp: 'ember',
  hajnali_dera: 'powdersnow',
  pult_koppantas: 'karatechop',
  macskako_dobas: 'mudslap',
  szarny_csattanas: 'wingattack',
  sorszam_huzas: 'confusion',
  kuka_harapas: 'bugbite',
  kavics_zapor: 'rockthrow',
  suttogo_arny: 'lick',
  osi_morgas: 'dragonbreath',
  neon_villanas: 'pursuit',
  doboz_csatt: 'metalclaw',
  potdij_csekk: 'zenheadbutt',
  bevasarlokocsi_roham: 'ironhead',
  harmonika_szolo: 'airslash',
  pacal_rotyogas: 'flamethrower',
  kobanyai_tuske: 'poweruppunch',
  borlovag_roham: 'aquajet',
  paprika_szoritas: 'firepunch',
  vedono_korty: 'aquaring',
  megallo_konyokles: 'bodyslam',
  aramszunet_zarlat: 'discharge',
  napraforgo_zapor: 'trailblaze',
  jegcsap_zaraz: 'icywind',
  nikotin_hullam: 'sludgewave',
  katyu_csapda: 'bulldoze',
  rajzas_roham: 'xscissor',
  panel_omlas: 'rockslide',
  ejszakai_dermes: 'shadowball',
  nepmese_villanas: 'dragonpulse',
  mozgolepcso_szoritas: 'snarl',
  kurtos_spiral: 'dazzlinggleam',
  kerites_szaggato: 'gunkshot',
  aluljaro_kiraly: 'fierywrath',
  ptk_paragrafus: 'blizzard',
  demizson_ozon: 'hydropump',
  erospista_robbanas: 'flareblitz',
  nagykorut_vihar: 'darkpulse',
  havi_berlet_vihar: 'doubleedge',
  magasfesz_kisules: 'thunder',
  hejtenger_lavina: 'woodhammer',
  kocsmai_nagymafon: 'superpower',
  utbontas_renges: 'earthquake',
  turbekolo_tornados: 'hurricane',
  nav_revizio: 'psystrike',
  csatorna_invazio: 'megahorn',
  haromtegla_csapas: 'headsmash',
  tokaji_csoda: 'moonblast',
  matrai_uvoltes: 'knockoff',
  rez_huhogas: 'flashcannon',
  tihanyi_orveny: 'dragonenergy',
  kobanyai_arnyek: 'shadowsneak'
};

// Reverse lookup from Showdown move id -> best Csövimon move id
const SD_MOVE_TO_CSOVIMON_MOVE: Record<string, string> = {};
for (const [csId] of Object.entries(MOVES)) {
  if (!csId.startsWith('pk_') || csId === 'pk_undefined') continue;
  const cleaned = csId.slice(3).replace(/__(physical|special)$/, '');
  const sd = toID(cleaned);
  if (sd && !SD_MOVE_TO_CSOVIMON_MOVE[sd]) {
    SD_MOVE_TO_CSOVIMON_MOVE[sd] = csId;
  }
}

export function mapMoveIdToShowdown(moveId: string): string {
  if (!moveId || moveId === 'pk_undefined') return 'tackle';
  if (LEGACY_MOVE_MAP[moveId]) {
    const leg = LEGACY_MOVE_MAP[moveId];
    if (Dex.moves.get(leg).exists) return leg;
  }
  const slug = moveId.startsWith('pk_') ? moveId.slice(3) : moveId;
  const cleaned = slug.replace(/__(physical|special)$/, '');
  const sdId = toID(cleaned);
  const mv = Dex.moves.get(sdId);
  if (mv && mv.exists) return mv.id;
  return 'tackle';
}

export function getCsovimonSpeciesNameForShowdown(speciesId: string): string {
  const kantoNum = CSOVIMON_TO_KANTO[speciesId];
  if (kantoNum && KANTO_NUM_TO_SPECIES_NAME[kantoNum]) {
    return KANTO_NUM_TO_SPECIES_NAME[kantoNum];
  }
  return 'Rattata';
}

function mapAbilityToShowdown(abilityId: string | undefined, speciesName: string): string {
  if (abilityId) {
    const ab = Dex.abilities.get(toID(abilityId));
    if (ab && ab.exists) return ab.name;
  }
  const sp = Dex.species.get(speciesName);
  return sp.abilities['0'] || 'No Ability';
}

function mapNatureToShowdown(mon: CreatureInstance): string {
  const nId = getEffectiveNatureId(mon);
  return NATURES[nId]?.enName || 'Hardy';
}

const SD_TYPE_TO_CSOVIMON_TYPE: Record<string, CreatureType> = {
  Normal: 'Átlag',
  Fire: 'Paprika',
  Water: 'Fröccs',
  Electric: 'Trafó',
  Grass: 'Szotyi',
  Ice: 'Fagyos',
  Fighting: 'Kocsmai',
  Poison: 'Dohány',
  Ground: 'Aszfalt',
  Flying: 'Galamb',
  Psychic: 'Büro',
  Bug: 'Rágcsáló',
  Rock: 'Tégla',
  Ghost: 'Fantom',
  Dragon: 'Kriptid',
  Dark: 'Aluljáró',
  Steel: 'Bádog',
  Fairy: 'Hungarikum'
};

export const STATUS_LABELS: Record<string, { short: string; full: string; colorClass: string }> = {
  brn: { short: 'ÉGÉS', full: 'égés', colorClass: 'bg-orange-600/90 text-orange-50 border-orange-300/70' },
  psn: { short: 'MÉREG', full: 'mérgezés', colorClass: 'bg-purple-700/90 text-purple-50 border-purple-300/70' },
  tox: { short: 'S.MÉREG', full: 'súlyos mérgezés', colorClass: 'bg-fuchsia-800/90 text-fuchsia-50 border-fuchsia-300/70' },
  par: { short: 'BÉNULT', full: 'bénulás', colorClass: 'bg-amber-600/90 text-amber-50 border-amber-300/70' },
  slp: { short: 'ALSZIK', full: 'alvás', colorClass: 'bg-slate-600/90 text-slate-100 border-slate-300/70' },
  frz: { short: 'FAGY', full: 'fagyás', colorClass: 'bg-sky-600/90 text-sky-50 border-sky-200/70' }
};

const WEATHER_LABELS: Record<string, string> = {
  sunnyday: 'Napsütés',
  desolateland: 'Hőségriadó',
  raindance: 'Eső',
  primordialsea: 'Özönvíz',
  sandstorm: 'Homokvihar',
  snowscape: 'Hóesés',
  hail: 'Jégeső'
};

const TERRAIN_LABELS: Record<string, string> = {
  electricterrain: 'Elektromos terep',
  grassyterrain: 'Füves terep',
  mistyterrain: 'Ködös terep',
  psychicterrain: 'Pszichikus terep'
};

const SIDE_COND_LABELS: Record<string, string> = Object.fromEntries(
  Object.entries(SIDE_CONDITION_META_MAP).map(([k, v]) => [k, v.label])
);

const VOLATILE_LABELS: Record<string, string> = {
  confusion: 'Zavarodott',
  substitute: 'Báb',
  leechseed: 'Elszívó mag',
  taunt: 'Cukkolva',
  encore: 'Ráadás',
  disable: 'Letiltva',
  partiallytrapped: 'Csapdában',
  trapped: 'Mozgásképtelen',
  perishsong: 'Végítélet',
  curse: 'Átok',
  protect: 'Védelem',
  detect: 'Kitérés',
  aquaring: 'Vízgyűrű',
  ingrain: 'Gyökerezés',
  focusenergy: 'Fókusz',
  yawn: 'Ásítás',
  torment: 'Gyötrés',
  healblock: 'Gyógyulás-tiltás',
  magnetrise: 'Mágnes-lebegés'
};

const STAT_SHORT_LABELS: Record<string, string> = {
  atk: 'Támadás',
  def: 'Védelem',
  spa: 'Sp. Támadás',
  spd: 'Sp. Védelem',
  spe: 'Sebesség',
  accuracy: 'Pontosság',
  evasion: 'Kitérés'
};

function formatReasonHu(rawFrom?: string): string {
  if (!rawFrom) return '';
  const clean = rawFrom.replace(/^\[from\]\s*/, '');
  const low = clean.toLowerCase();
  if (low === 'brn') return 'az égéstől';
  if (low === 'psn' || low === 'tox') return 'a méregtől';
  if (low === 'recoil') return 'a visszarúgástól';
  if (low === 'leech seed') return 'az Elszívó magtól';
  if (low === 'sandstorm') return 'a homokvihartól';
  if (low === 'hail') return 'a jégesőtől';
  if (low === 'snow' || low === 'snowscape') return '';
  if (low === 'stealth rock') return 'a szikla-csapdától';
  if (low === 'spikes') return 'a tüskéktől';
  if (low === 'curse') return 'az átoktól';
  if (low === 'confusion') return 'zavarodottságában';
  if (low === 'drain') return 'életerő-elszívással';
  if (low.startsWith('move:')) {
    const mvName = clean.slice(5).trim();
    const csId = SD_MOVE_TO_CSOVIMON_MOVE[toID(mvName)];
    return csId && MOVES[csId] ? `a(z) ${MOVES[csId].name} hatásától` : '';
  }
  if (low.startsWith('ability:')) {
    const abId = toID(clean.slice(8).trim());
    // match hyphenated id in ABILITIES
    const found = Object.values(Dex.abilities.all()).find((a) => a.id === abId);
    const hu = found ? getAbility(found.name.toLowerCase().replace(/\s+/g, '-')) : undefined;
    return hu ? `(${hu.name})` : '';
  }
  return '';
}

function getLocalizedAbilityName(rawAbility: string): string {
  const id = toID(rawAbility);
  // Try direct slug match (e.g. 'flash-fire' -> 'flashfire')
  const match = Dex.abilities.get(id);
  if (match && match.exists) {
    const slug = match.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const hu = getAbility(slug);
    if (hu) return hu.name;
  }
  const direct = getAbility(rawAbility.toLowerCase().replace(/\s+/g, '-'));
  if (direct) return direct.name;
  return 'Képesség';
}

interface TrackedMonMeta {
  origIndex: number;
  side: 'player' | 'enemy';
  speciesId: string;
  huName: string;
  moveIdBySdId: Record<string, string>;
  moveIdsBySlot: string[];
}

function parseIdent(ident: string): { side: 'player' | 'enemy'; origIndex: number; token: string } | null {
  if (!ident) return null;
  const m = ident.match(/^(p1|p2)[a-z]?:\s*(p[12]_(\d+))$/);
  if (!m) return null;
  return {
    side: m[1] === 'p1' ? 'player' : 'enemy',
    origIndex: parseInt(m[3], 10),
    token: m[2]
  };
}

function parseHpCondition(cond: string): { hp: number; maxHp: number; fainted: boolean } | null {
  if (!cond) return null;
  if (cond === '0 fnt' || cond.startsWith('0 ')) {
    return { hp: 0, maxHp: 1, fainted: true };
  }
  const m = cond.match(/^(\d+)\/(\d+)/);
  if (!m) return null;
  return { hp: parseInt(m[1], 10), maxHp: parseInt(m[2], 10), fainted: false };
}

export class CsovimonShowdownBattle {
  private battle: Battle;
  private metaByToken = new Map<string, TrackedMonMeta>();
  private lastKnownHpByToken = new Map<string, number>();
  private lastMoveActor: 'player' | 'enemy' | null = null;
  private lastMoveTypeHex = '#fb923c';
  private pendingDefeatedEnemies = new Set<number>();
  private playerFaintedThisStep = false;
  private lastForceSwitchReason: 'faint' | 'pivot' | null = null;
  private activePlayerStartIdx: number;
  private activeEnemyStartIdx: number;
  private readonly formatId = 'gen9customgame';
  private lastP1Choice: string | null = null;
  private lastP2Choice: string | null = null;
  private initialLogLength = 0;

  constructor(
    playerParty: CreatureInstance[],
    enemyTeam: CreatureInstance[],
    startPlayerIdx: number,
    startEnemyIdx: number,
    initialWeather?: string | null
  ) {
    this.activePlayerStartIdx = startPlayerIdx;
    this.activeEnemyStartIdx = startEnemyIdx;

    const p1Sets = playerParty.map((mon, idx) => this.buildSet(mon, 'player', idx));
    const p2Sets = enemyTeam.map((mon, idx) => this.buildSet(mon, 'enemy', idx));

    this.battle = new Battle({ formatid: toID('gen9customgame') });
    this.battle.setPlayer('p1', { name: 'Player', team: Teams.pack(p1Sets) });
    this.battle.setPlayer('p2', { name: 'Enemy', team: Teams.pack(p2Sets) });

    // Skip team preview immediately with chosen lead indices first
    const p1Order = [
      startPlayerIdx + 1,
      ...p1Sets.map((_, i) => i + 1).filter((n) => n !== startPlayerIdx + 1)
    ].join('');
    const p2Order = [
      startEnemyIdx + 1,
      ...p2Sets.map((_, i) => i + 1).filter((n) => n !== startEnemyIdx + 1)
    ].join('');
    this.battle.choose('p1', `team ${p1Order}`);
    this.battle.choose('p2', `team ${p2Order}`);

    // Sync exact pre-battle HP, fainted flags, and PP from player party & enemy team
    this.syncTeamInitialState(0, playerParty);
    this.syncTeamInitialState(1, enemyTeam);

    // Seed outdoor overworld weather if no stronger ability weather is already active
    const normInitWeather = toID(initialWeather || '');
    if (
      normInitWeather &&
      normInitWeather !== 'clear' &&
      normInitWeather !== 'none' &&
      !this.battle.field.weather &&
      WEATHER_LABELS[normInitWeather]
    ) {
      const weatherSource = this.battle.sides[0].active[0] || this.battle.sides[1].active[0];
      if (weatherSource) {
        this.battle.field.setWeather(normInitWeather, weatherSource);
        if (this.battle.field.weatherState && 'duration' in this.battle.field.weatherState) {
          // Natural outdoor weather stays active until overridden by a move/ability
          this.battle.field.weatherState.duration = 0;
        }
      }
    }

    // Record baseline HP map for exact damage/heal delta reporting
    for (const sideIdx of [0, 1] as const) {
      for (const p of this.battle.sides[sideIdx].pokemon) {
        this.lastKnownHpByToken.set(p.name, p.hp);
      }
    }
    this.initialLogLength = this.battle.log.length;
  }

  /** Return all raw Showdown protocol lines emitted so far by @pkmn/sim */
  public getRawLog(): string[] {
    return this.battle.log.slice();
  }

  /** Return the initial turn-0 protocol lines emitted on battle start (switches, abilities, weather) */
  public getInitialRawLog(): string[] {
    return this.battle.log.slice(0, this.initialLogLength);
  }

  /** Parse turn-0 events (such as switch-in abilities or weather) for display in the battle log */
  public getInitialEvents(): BattleStepEvent[] {
    return this.parseProtocolLines(this.getInitialRawLog()).filter(
      (ev) => ev.anim === 'field' || ev.text.includes('képessége') || ev.text.includes('Időjárás')
    );
  }

  private buildSet(mon: CreatureInstance, side: 'player' | 'enemy', origIndex: number): PokemonSet {
    const species = CREATURES[mon.speciesId];
    const hydrated = ensureCreatureStats(mon, species);
    const sdSpecies = getCsovimonSpeciesNameForShowdown(mon.speciesId);
    const ivs = validateIvs(hydrated.ivs);
    const ht = hydrated.hyperTrained || getEmptyHyperTrained();
    const evs = validateEvs(hydrated.evs || getEmptyEvs());

    const moveIdBySdId: Record<string, string> = {};
    const moveIdsBySlot: string[] = [];
    const sdMoves: string[] = [];
    const usedSd = new Set<string>();

    for (const mInst of mon.moves.slice(0, 4)) {
      let sdId = mapMoveIdToShowdown(mInst.moveId);
      if (usedSd.has(sdId)) {
        // Deduplicate fallback collisions (e.g. two legacy moves mapping to same SD id)
        sdId = usedSd.has('tackle') ? 'pound' : 'tackle';
      }
      usedSd.add(sdId);
      sdMoves.push(sdId);
      moveIdsBySlot.push(mInst.moveId);
      moveIdBySdId[sdId] = mInst.moveId;
    }
    if (sdMoves.length === 0) {
      sdMoves.push('tackle');
      moveIdsBySlot.push('pk_tackle');
      moveIdBySdId['tackle'] = 'pk_tackle';
    }

    const token = `${side === 'player' ? 'p1' : 'p2'}_${origIndex}`;
    this.metaByToken.set(token, {
      origIndex,
      side,
      speciesId: mon.speciesId,
      huName: mon.nickname || species.name,
      moveIdBySdId,
      moveIdsBySlot
    });

    return {
      name: token,
      species: sdSpecies,
      item: '',
      gender: '',
      ability: mapAbilityToShowdown(hydrated.abilityId, sdSpecies),
      moves: sdMoves,
      nature: mapNatureToShowdown(hydrated),
      evs: {
        hp: evs.hp,
        atk: evs.atk,
        def: evs.def,
        spa: evs.spAtk,
        spd: evs.spDef,
        spe: evs.spd
      },
      ivs: {
        hp: ht.hp ? 31 : ivs.hp,
        atk: ht.atk ? 31 : ivs.atk,
        def: ht.def ? 31 : ivs.def,
        spa: ht.spAtk ? 31 : ivs.spAtk,
        spd: ht.spDef ? 31 : ivs.spDef,
        spe: ht.spd ? 31 : ivs.spd
      },
      level: clampLevel(hydrated.level),
      shiny: Boolean(mon.isShiny)
    };
  }

  private syncTeamInitialState(sideIdx: 0 | 1, team: CreatureInstance[]): void {
    const side = this.battle.sides[sideIdx];
    for (const p of side.pokemon) {
      const meta = this.metaByToken.get(p.name);
      if (!meta) continue;
      const mon = team[meta.origIndex];
      if (!mon) continue;

      const clampedHp = Math.max(0, Math.min(p.maxhp, Math.round(mon.currentHp)));
      p.hp = clampedHp;
      if (clampedHp <= 0) {
        p.fainted = true;
        p.status = toID('fnt');
      }

      // Sync move PP accurately with Csövimon move maxPp
      for (let i = 0; i < p.moveSlots.length; i++) {
        const slot = p.moveSlots[i];
        const csMoveId = meta.moveIdsBySlot[i];
        const csMove = csMoveId ? MOVES[csMoveId] : undefined;
        const savedPp = mon.moves[i]?.currentPp;
        if (csMove && csMove.maxPp > 0) {
          slot.maxpp = csMove.maxPp;
          slot.pp = Math.max(0, Math.min(slot.maxpp, savedPp ?? slot.maxpp));
        } else if (typeof savedPp === 'number') {
          slot.pp = Math.max(0, Math.min(slot.maxpp, savedPp));
        }
        if (p.baseMoveSlots[i]) {
          p.baseMoveSlots[i].maxpp = slot.maxpp;
          p.baseMoveSlots[i].pp = slot.pp;
        }
      }
    }
    side.pokemonLeft = side.pokemon.filter((x) => !x.fainted).length;
  }

  /** Keep internal Showdown Pokemon synced when player uses heal/revive/PP items outside move queue */
  public syncPlayerFromItem(partyIdx: number, updatedMon: CreatureInstance): void {
    const token = `p1_${partyIdx}`;
    const p = this.battle.sides[0].pokemon.find((mon) => mon.name === token);
    if (!p) return;

    const prevFainted = p.fainted;
    const nextHp = Math.max(0, Math.min(p.maxhp, Math.round(updatedMon.currentHp)));
    p.hp = nextHp;
    this.lastKnownHpByToken.set(token, nextHp);

    if (prevFainted && nextHp > 0) {
      p.fainted = false;
      p.status = '';
      p.statusState = this.battle.initEffectState({ id: '' });
      // Ensure side pokemonLeft stays accurate for win/lose checks
      this.battle.sides[0].pokemonLeft = this.battle.sides[0].pokemon.filter((x) => !x.fainted).length;
    }

    // Sync PP restoration
    const meta = this.metaByToken.get(token);
    if (meta) {
      for (let i = 0; i < p.moveSlots.length; i++) {
        const savedPp = updatedMon.moves[i]?.currentPp;
        if (typeof savedPp === 'number') {
          p.moveSlots[i].pp = Math.max(0, Math.min(p.moveSlots[i].maxpp, savedPp));
          if (p.baseMoveSlots[i]) {
            p.baseMoveSlots[i].pp = p.moveSlots[i].pp;
          }
        }
      }
    }
  }

  /** Update a player mon's stats/moves after mid-battle level-up or evolution (trainer fights) */
  public syncPlayerAfterLevelUp(partyIdx: number, updatedMon: CreatureInstance): void {
    const token = `p1_${partyIdx}`;
    const p = this.battle.sides[0].pokemon.find((mon) => mon.name === token);
    const meta = this.metaByToken.get(token);
    if (!p || !meta) return;

    const species = CREATURES[updatedMon.speciesId];
    const hydrated = ensureCreatureStats(updatedMon, species);
    meta.speciesId = updatedMon.speciesId;
    meta.huName = updatedMon.nickname || species.name;

    const hpDiff = Math.max(0, hydrated.maxHp - p.maxhp);
    p.maxhp = hydrated.maxHp;
    p.baseMaxhp = hydrated.maxHp;
    p.hp = Math.min(p.maxhp, Math.max(p.hp, hydrated.currentHp > p.hp ? p.hp + hpDiff : p.hp));
    p.storedStats = {
      atk: hydrated.atk,
      def: hydrated.def,
      spa: hydrated.spAtk,
      spd: hydrated.spDef,
      spe: hydrated.spd
    };
    this.lastKnownHpByToken.set(token, p.hp);
  }

  /** Submit a player move (1-based choiceIndex from snapshot.moveOptions) */
  public submitPlayerMove(choiceIndex: number): TurnExecutionResult {
    this.pendingDefeatedEnemies.clear();
    this.playerFaintedThisStep = false;
    this.lastForceSwitchReason = null;

    if (this.battle.ended) {
      return this.buildResult([]);
    }

    const beforeLog = this.battle.log.length;
    const p2Choice = this.pickEnemyChoice();
    const p1Choice = `move ${choiceIndex}`;
    this.lastP1Choice = p1Choice;
    this.lastP2Choice = p2Choice;

    // Choose player move first, then enemy choice
    this.battle.choose('p1', p1Choice);
    if (this.battle.sides[1].requestState === 'move' && p2Choice) {
      this.battle.choose('p2', p2Choice);
    }

    this.autoResolveEnemySwitches();
    return this.buildResult(this.battle.log.slice(beforeLog), p1Choice, p2Choice);
  }

  /** Submit a player switch to original `partyIdx` */
  public submitPlayerSwitch(partyIdx: number, isForced: boolean): TurnExecutionResult {
    this.pendingDefeatedEnemies.clear();
    this.playerFaintedThisStep = false;
    this.lastForceSwitchReason = null;

    if (this.battle.ended) {
      return this.buildResult([]);
    }

    const targetToken = `p1_${partyIdx}`;
    const sdSlotIdx = this.battle.sides[0].pokemon.findIndex((p) => p.name === targetToken);
    if (sdSlotIdx === -1) {
      return this.buildResult([]);
    }

    const beforeLog = this.battle.log.length;
    const p2NeedsChoice = !isForced && this.battle.sides[1].requestState === 'move';
    const p2Choice = p2NeedsChoice ? this.pickEnemyChoice() : null;
    const p1Choice = `switch ${sdSlotIdx + 1}`;
    this.lastP1Choice = p1Choice;
    this.lastP2Choice = p2Choice;

    this.battle.choose('p1', p1Choice);
    if (p2NeedsChoice && p2Choice) {
      this.battle.choose('p2', p2Choice);
    }

    this.autoResolveEnemySwitches();
    return this.buildResult(this.battle.log.slice(beforeLog), p1Choice, p2Choice);
  }

  /** Execute a free turn for the enemy (used when player throws a capture bait that fails or uses a heal item) */
  public executeEnemyFreeTurn(): TurnExecutionResult {
    this.pendingDefeatedEnemies.clear();
    this.playerFaintedThisStep = false;
    this.lastForceSwitchReason = null;

    if (this.battle.ended) {
      return this.buildResult([]);
    }

    const p2mon = this.battle.sides[1].active[0];
    const p1mon = this.battle.sides[0].active[0];
    if (!p2mon || p2mon.fainted || !p1mon || p1mon.fainted) {
      return this.buildResult([]);
    }

    const beforeLog = this.battle.log.length;
    const p2Choice = this.pickEnemyChoice();
    const moveChoiceMatch = p2Choice?.match(/^move\s+(\d+)$/);
    const moveSlotIdx = moveChoiceMatch ? Math.max(0, parseInt(moveChoiceMatch[1], 10) - 1) : 0;
    const req = this.battle.sides[1].activeRequest as { active?: Array<{ moves?: Array<{ id: string; disabled?: boolean }> }> } | null;
    const reqMove = req?.active?.[0]?.moves?.[moveSlotIdx];
    const chosenMoveId = reqMove?.id || p2mon.moveSlots[0]?.id || 'struggle';
    this.lastP1Choice = 'item/pass';
    this.lastP2Choice = p2Choice || `move ${moveSlotIdx + 1}`;

    this.battle.sides[0].clearChoice();
    this.battle.sides[1].clearChoice();
    this.battle.queue.clear();
    this.battle.queue.addChoice({
      choice: 'move',
      pokemon: p2mon,
      moveid: chosenMoveId,
      targetLoc: 1,
      priority: 0
    });
    this.battle.turnLoop();

    this.autoResolveEnemySwitches();
    return this.buildResult(this.battle.log.slice(beforeLog), this.lastP1Choice, this.lastP2Choice);
  }

  /** If the enemy side needs a switch (faint or pivot), automatically send in its next alive Pokémon */
  private autoResolveEnemySwitches(): void {
    let guard = 0;
    while (!this.battle.ended && this.battle.sides[1].requestState === 'switch' && guard < 6) {
      guard += 1;
      const aliveIdx = this.battle.sides[1].pokemon.findIndex((p, i) => i > 0 && !p.fainted && !p.isActive);
      if (aliveIdx === -1) break;
      const ok = this.battle.choose('p2', `switch ${aliveIdx + 1}`);
      if (!ok) break;
    }
  }

  /** Mildly smart AI enemy choice */
  private pickEnemyChoice(): string | null {
    const req = this.battle.sides[1].activeRequest as {
      forceSwitch?: boolean[];
      active?: Array<{ moves?: Array<{ id: string; pp: number; disabled?: boolean }> }>;
    } | null;
    if (!req) return null;

    if (req.forceSwitch) {
      const idx = this.battle.sides[1].pokemon.findIndex((p) => !p.fainted && !p.isActive);
      return idx !== -1 ? `switch ${idx + 1}` : null;
    }

    const moves = req.active?.[0]?.moves;
    if (!moves || moves.length === 0) return 'move 1';

    const validIndices: number[] = [];
    for (let i = 0; i < moves.length; i++) {
      if (!moves[i].disabled) validIndices.push(i + 1);
    }
    if (validIndices.length === 0) return 'move 1';

    // Mildly avoid repeating status moves on already-statused player
    const p1Active = this.battle.sides[0].active[0];
    const p1HasStatus = Boolean(p1Active && p1Active.status);
    const weighted: Array<{ idx: number; weight: number }> = validIndices.map((idx) => {
      const mv = Dex.moves.get(moves[idx - 1].id);
      let weight = mv.category === 'Status' ? 0.8 : 1.4;
      if (p1HasStatus && mv.category === 'Status' && mv.status) weight = 0.15;
      if (mv.basePower >= 80) weight += 0.4;
      return { idx, weight };
    });

    const total = weighted.reduce((sum, w) => sum + w.weight, 0);
    let roll = Math.random() * total;
    for (const item of weighted) {
      roll -= item.weight;
      if (roll <= 0) return `move ${item.idx}`;
    }
    return `move ${validIndices[0]}`;
  }

  private buildResult(
    rawLines: string[],
    p1Choice: string | null = this.lastP1Choice,
    p2Choice: string | null = this.lastP2Choice
  ): TurnExecutionResult {
    const events = this.parseProtocolLines(rawLines);
    const snapshot = this.getSnapshot();
    if (snapshot.forceSwitch) {
      snapshot.forceSwitchReason = this.lastForceSwitchReason || (snapshot.player.fainted ? 'faint' : 'pivot');
    }
    return {
      events,
      snapshot,
      defeatedEnemies: Array.from(this.pendingDefeatedEnemies),
      playerFainted: this.playerFaintedThisStep,
      rawLog: rawLines,
      p1Choice,
      p2Choice
    };
  }

  private getNameForIdent(ident: string): { name: string; side: 'player' | 'enemy'; origIndex: number; token: string } | null {
    const parsed = parseIdent(ident);
    if (!parsed) return null;
    const meta = this.metaByToken.get(parsed.token);
    if (!meta) return null;
    return { name: meta.huName, side: parsed.side, origIndex: parsed.origIndex, token: parsed.token };
  }

  private getLocalizedMoveInfo(ident: string, rawMoveName: string): { name: string; flavor: string; typeHex: string; type?: CreatureType } {
    const sdId = toID(rawMoveName);
    if (sdId === 'struggle') {
      return { name: 'Küszködés', flavor: 'végső elkeseredésében küszködött!', typeHex: '#94a3b8' };
    }
    const parsed = parseIdent(ident);
    const meta = parsed ? this.metaByToken.get(parsed.token) : undefined;
    const csMoveId = meta?.moveIdBySdId[sdId] || SD_MOVE_TO_CSOVIMON_MOVE[sdId];
    const mv = csMoveId ? MOVES[csMoveId] : undefined;
    if (mv) {
      return {
        name: mv.name,
        flavor: mv.battleFlavor,
        typeHex: TYPE_META[mv.type]?.accentHex || '#fb923c',
        type: mv.type
      };
    }
    const sdMove = Dex.moves.get(sdId);
    const csType = SD_TYPE_TO_CSOVIMON_TYPE[sdMove.type];
    return {
      name: sdMove.exists ? rawMoveName : 'Támadás',
      flavor: `bevetette a(z) ${rawMoveName} mozdulatot!`,
      typeHex: csType ? TYPE_META[csType]?.accentHex || '#fb923c' : '#fb923c',
      type: csType
    };
  }

  private parseProtocolLines(rawLines: string[]): BattleStepEvent[] {
    const events: BattleStepEvent[] = [];
    let pendingMoveModifiers: string[] = [];
    let skipSplitDuplicate = false;

    const flushMoveModifiers = (side: 'player' | 'enemy') => {
      if (pendingMoveModifiers.length === 0) return;
      const joined = pendingMoveModifiers.join(' ');
      pendingMoveModifiers = [];
      // Attach to last hit event if it exists
      const last = events[events.length - 1];
      if (last && (last.anim === `hit_${side}` || last.anim === 'hit_player' || last.anim === 'hit_enemy')) {
        last.text = `${last.text} ${joined}`;
      }
    };

    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i];
      if (!line || line === '|' || line.startsWith('|t:|') || line === '|upkeep' || line.startsWith('|turn|')) {
        continue;
      }

      if (line.startsWith('|split|')) {
        // Showdown emits secret line then public line; keep the first (secret = exact HP) and skip the next
        skipSplitDuplicate = true;
        continue;
      }
      if (skipSplitDuplicate) {
        skipSplitDuplicate = false;
        // Keep this exact-HP line, then skip the duplicate following line
        if (i + 1 < rawLines.length) {
          i += 1;
        }
      }

      const parts = line.split('|').slice(1);
      const cmd = parts[0];

      switch (cmd) {
        case 'move': {
          const info = this.getNameForIdent(parts[1]);
          if (!info) break;
          const mvInfo = this.getLocalizedMoveInfo(parts[1], parts[2] || '');
          this.lastMoveActor = info.side;
          this.lastMoveTypeHex = mvInfo.typeHex;
          pendingMoveModifiers = [];
          events.push({
            text: `${info.name} ${mvInfo.flavor}`,
            actor: info.side,
            anim: info.side === 'player' ? 'lunge_player' : 'lunge_enemy',
            sound: 'select',
            delayMs: 360
          });
          break;
        }

        case '-supereffective': {
          pendingMoveModifiers.push('Szuperhatásos!');
          break;
        }

        case '-resisted': {
          pendingMoveModifiers.push('Nem túl hatásos...');
          break;
        }

        case '-crit': {
          pendingMoveModifiers.push('Kritikus találat!');
          break;
        }

        case '-hitcount': {
          const count = parseInt(parts[2] || '1', 10);
          if (count > 1) {
            events.push({
              text: `${count}× találat!`,
              actor: this.lastMoveActor || 'none',
              anim: 'none',
              delayMs: 260
            });
          }
          break;
        }

        case '-damage': {
          const info = this.getNameForIdent(parts[1]);
          const hpParsed = parseHpCondition(parts[2] || '');
          if (!info || !hpParsed) break;
          const prevHp = this.lastKnownHpByToken.get(info.token) ?? hpParsed.maxHp;
          const delta = Math.max(0, prevHp - hpParsed.hp);
          this.lastKnownHpByToken.set(info.token, hpParsed.hp);
          const fromTag = parts.slice(3).find((p) => p.startsWith('[from]'));
          const reason = formatReasonHu(fromTag);
          const modText = pendingMoveModifiers.length > 0 ? ` ${pendingMoveModifiers.join(' ')}` : '';
          const isSuper = pendingMoveModifiers.some((m) => m.includes('Szuperhatásos'));
          const isWeak = pendingMoveModifiers.some((m) => m.includes('Nem túl hatásos'));
          pendingMoveModifiers = [];

          if (delta === 0 && !hpParsed.fainted) break;
          events.push({
            text: reason
              ? `${info.name} -${delta} HP ${reason}!`
              : `${info.name} -${delta} HP!${modText}`,
            actor: info.side,
            anim: info.side === 'player' ? 'hit_player' : 'hit_enemy',
            sound: isSuper ? 'hit_super' : isWeak ? 'hit_weak' : 'hit_normal',
            burst: {
              side: info.side,
              color: reason ? '#c084fc' : this.lastMoveTypeHex
            },
            hpUpdate: {
              side: info.side,
              origIndex: info.origIndex,
              hp: Math.max(0, Math.round(hpParsed.hp)),
              maxHp: Math.max(1, Math.round(hpParsed.maxHp))
            },
            delayMs: 460
          });
          break;
        }

        case '-heal': {
          const info = this.getNameForIdent(parts[1]);
          const hpParsed = parseHpCondition(parts[2] || '');
          if (!info || !hpParsed) break;
          const prevHp = this.lastKnownHpByToken.get(info.token) ?? hpParsed.hp;
          const delta = Math.max(0, hpParsed.hp - prevHp);
          this.lastKnownHpByToken.set(info.token, hpParsed.hp);
          const fromTag = parts.slice(3).find((p) => p.startsWith('[from]'));
          const reason = formatReasonHu(fromTag);
          if (delta === 0) break;
          events.push({
            text: `${info.name} +${delta} HP-t gyógyult${reason ? ` (${reason})` : ''}!`,
            actor: info.side,
            anim: info.side === 'player' ? 'heal_player' : 'heal_enemy',
            sound: 'heal',
            burst: { side: info.side, color: '#34d399' },
            hpUpdate: {
              side: info.side,
              origIndex: info.origIndex,
              hp: Math.max(0, Math.round(hpParsed.hp)),
              maxHp: Math.max(1, Math.round(hpParsed.maxHp))
            },
            delayMs: 420
          });
          break;
        }

        case '-immune': {
          const info = this.getNameForIdent(parts[1]);
          if (!info) break;
          const fromTag = parts.slice(2).find((p) => p.startsWith('[from]'));
          const reason = formatReasonHu(fromTag);
          pendingMoveModifiers = [];
          events.push({
            text: `Nem hatott (${info.name} immunis)!${reason ? ` ${reason}` : ''}`,
            actor: info.side,
            anim: 'none',
            sound: 'escape',
            delayMs: 420
          });
          break;
        }

        case '-miss': {
          const info = this.getNameForIdent(parts[1]);
          events.push({
            text: `${info ? info.name : 'A támadó'} elvétette a mozdulatot!`,
            actor: info?.side || 'none',
            anim: 'none',
            sound: 'escape',
            delayMs: 400
          });
          break;
        }

        case '-fail': {
          events.push({
            text: 'De a mozdulat nem sikerült!',
            actor: this.lastMoveActor || 'none',
            anim: 'none',
            delayMs: 360
          });
          break;
        }

        case '-cant': {
          const info = this.getNameForIdent(parts[1]);
          if (!info) break;
          const reasonKey = (parts[2] || '').toLowerCase();
          let msg = `${info.name} nem tudott lépni!`;
          if (reasonKey === 'par') msg = `${info.name} megbénult — nem bír megmozdulni!`;
          else if (reasonKey === 'slp') msg = `${info.name} mélyen alszik...`;
          else if (reasonKey === 'frz') msg = `${info.name} jéggé fagyott!`;
          else if (reasonKey === 'flinch') msg = `${info.name} meghátrált (flinch)!`;
          else if (reasonKey === 'recharge') msg = `${info.name} pihen és erőt gyűjt!`;
          else if (reasonKey.includes('taunt')) msg = `${info.name} cukkolás miatt nem használhat státusz skillt!`;
          else if (reasonKey === 'disable') msg = `${info.name} támadása le van tiltva!`;
          events.push({
            text: msg,
            actor: info.side,
            anim: 'none',
            sound: 'status',
            delayMs: 460
          });
          break;
        }

        case '-status': {
          const info = this.getNameForIdent(parts[1]);
          if (!info) break;
          const st = parts[2] || '';
          const meta = STATUS_LABELS[st];
          events.push({
            text: `${info.name} állapotromlást szenvedett: ${meta ? meta.full : st}!`,
            actor: info.side,
            anim: info.side === 'player' ? 'status_player' : 'status_enemy',
            sound: 'status',
            delayMs: 440
          });
          break;
        }

        case '-curestatus': {
          const info = this.getNameForIdent(parts[1]);
          if (!info) break;
          events.push({
            text: `${info.name} meggyógyult a státuszhibából!`,
            actor: info.side,
            anim: info.side === 'player' ? 'heal_player' : 'heal_enemy',
            sound: 'heal',
            delayMs: 380
          });
          break;
        }

        case '-boost':
        case '-unboost': {
          const info = this.getNameForIdent(parts[1]);
          if (!info) break;
          const stat = STAT_SHORT_LABELS[parts[2] || ''] || parts[2];
          const amt = parseInt(parts[3] || '1', 10);
          const isUp = cmd === '-boost';
          const adverb = amt >= 3 ? 'drasztikusan ' : amt === 2 ? 'jelentősen ' : '';
          events.push({
            text: `${info.name} ${stat} értéke ${adverb}${isUp ? 'megnőtt' : 'csökkent'} (${isUp ? '+' : '-'}${amt})!`,
            actor: info.side,
            anim: 'none',
            sound: isUp ? 'select' : 'status',
            delayMs: 340
          });
          break;
        }

        case '-weather': {
          const w = toID(parts[1] || '');
          const isUpkeep = parts.some((p) => p === '[upkeep]');
          if (isUpkeep) break;
          if (!w || w === 'none') {
            events.push({ text: 'Az időjárás kitisztult!', actor: 'field', anim: 'field', delayMs: 340 });
          } else {
            const label = WEATHER_LABELS[w] || w;
            events.push({ text: `Időjárás változás: ${label}!`, actor: 'field', anim: 'field', delayMs: 400 });
          }
          break;
        }

        case '-fieldstart': {
          const raw = (parts[1] || '').replace(/^move:\s*/i, '');
          const id = toID(raw);
          const pwMeta = PSEUDO_WEATHER_META_MAP[id];
          const tMeta = TERRAIN_META_MAP[id];
          const label = pwMeta
            ? `${pwMeta.label} (${pwMeta.shortEffects})`
            : tMeta
            ? `${tMeta.label} (${tMeta.shortEffects})`
            : TERRAIN_LABELS[id] || raw;
          events.push({ text: `Pálya hatás aktív: ${label}!`, actor: 'field', anim: 'field', delayMs: 400 });
          break;
        }

        case '-fieldend': {
          const raw = (parts[1] || '').replace(/^move:\s*/i, '');
          const id = toID(raw);
          const label =
            PSEUDO_WEATHER_META_MAP[id]?.label ||
            TERRAIN_META_MAP[id]?.label ||
            TERRAIN_LABELS[id] ||
            raw;
          events.push({ text: `A(z) ${label} elmúlt.`, actor: 'field', anim: 'field', delayMs: 320 });
          break;
        }

        case '-sidestart': {
          const isP1 = (parts[1] || '').startsWith('p1');
          const raw = (parts[2] || '').replace(/^move:\s*/i, '');
          const label = SIDE_COND_LABELS[toID(raw)] || raw;
          events.push({
            text: `${isP1 ? 'A csapatod' : 'Az ellenfél'} oldalán aktív: ${label}!`,
            actor: 'field',
            anim: 'field',
            delayMs: 360
          });
          break;
        }

        case '-sideend': {
          const isP1 = (parts[1] || '').startsWith('p1');
          const raw = (parts[2] || '').replace(/^move:\s*/i, '');
          const label = SIDE_COND_LABELS[toID(raw)] || raw;
          events.push({
            text: `${isP1 ? 'A csapatod' : 'Az ellenfél'} oldaláról eltűnt: ${label}.`,
            actor: 'field',
            anim: 'field',
            delayMs: 300
          });
          break;
        }

        case '-start': {
          const info = this.getNameForIdent(parts[1]);
          if (!info) break;
          const raw = (parts[2] || '').replace(/^move:\s*/i, '');
          const key = toID(raw);
          const label = VOLATILE_LABELS[key];
          if (label) {
            events.push({
              text: `${info.name}: ${label}!`,
              actor: info.side,
              anim: 'none',
              sound: 'status',
              delayMs: 320
            });
          }
          break;
        }

        case '-end': {
          const info = this.getNameForIdent(parts[1]);
          if (!info) break;
          const raw = (parts[2] || '').replace(/^move:\s*/i, '');
          const key = toID(raw);
          if (key === 'substitute') {
            events.push({
              text: `${info.name} bábuja szétfoszlott!`,
              actor: info.side,
              anim: 'none',
              delayMs: 300
            });
          }
          break;
        }

        case '-activate': {
          const info = this.getNameForIdent(parts[1]);
          if (!info) break;
          const raw = (parts[2] || '').replace(/^move:\s*/i, '').replace(/^ability:\s*/i, '');
          const key = toID(raw);
          if (key === 'protect' || key === 'detect') {
            events.push({
              text: `${info.name} kivédte a támadást!`,
              actor: info.side,
              anim: 'none',
              sound: 'escape',
              delayMs: 380
            });
          } else if (key === 'substitute') {
            events.push({
              text: `${info.name} bábuja felfogta a csapást!`,
              actor: info.side,
              anim: 'none',
              delayMs: 340
            });
          } else if (key === 'confusion') {
            events.push({
              text: `${info.name} teljesen össze van zavarodva!`,
              actor: info.side,
              anim: 'none',
              delayMs: 320
            });
          }
          break;
        }

        case '-ability': {
          const info = this.getNameForIdent(parts[1]);
          if (!info) break;
          const huAb = getLocalizedAbilityName(parts[2] || '');
          events.push({
            text: `${info.name} képessége aktiválódott: ${huAb}!`,
            actor: info.side,
            anim: 'none',
            sound: 'select',
            delayMs: 340
          });
          break;
        }

        case 'faint': {
          const info = this.getNameForIdent(parts[1]);
          if (!info) break;
          this.lastKnownHpByToken.set(info.token, 0);
          if (info.side === 'enemy') {
            this.pendingDefeatedEnemies.add(info.origIndex);
          } else {
            this.playerFaintedThisStep = true;
            this.lastForceSwitchReason = 'faint';
          }
          events.push({
            text: `${info.name} kidőlt!`,
            actor: info.side,
            anim: info.side === 'player' ? 'faint_player' : 'faint_enemy',
            sound: 'faint',
            hpUpdate: {
              side: info.side,
              origIndex: info.origIndex,
              hp: 0,
              maxHp: 1
            },
            delayMs: 560
          });
          break;
        }

        case 'switch':
        case 'drag': {
          const info = this.getNameForIdent(parts[1]);
          const hpParsed = parseHpCondition(parts[3] || '');
          if (!info) break;
          if (hpParsed) this.lastKnownHpByToken.set(info.token, hpParsed.hp);
          const text =
            cmd === 'drag'
              ? `${info.name} erővel a pályára került!`
              : info.side === 'player'
              ? `Hajrá, ${info.name}! Te jössz!`
              : `Ellenfél beküldte: ${info.name}!`;
          events.push({
            text,
            actor: info.side,
            anim: info.side === 'player' ? 'switch_player' : 'switch_enemy',
            sound: 'select',
            delayMs: 420
          });
          break;
        }

        default:
          break;
      }

      if (pendingMoveModifiers.length > 0 && cmd === '-anim') {
        flushMoveModifiers(this.lastMoveActor === 'player' ? 'enemy' : 'player');
      }
    }

    return events;
  }

  private buildSideSnapshot(sideIdx: 0 | 1): ShowdownSideSnapshot {
    const side = this.battle.sides[sideIdx];
    const active = side.active[0];
    const activeMeta = active ? this.metaByToken.get(active.name) : undefined;
    const req = side.activeRequest as { active?: Array<{ trapped?: boolean }> } | null;

    const teamHp = side.pokemon
      .map((p) => {
        const meta = this.metaByToken.get(p.name);
        if (!meta) return null;
        return {
          origIndex: meta.origIndex,
          hp: p.fainted ? 0 : Math.max(0, Math.round(p.hp)),
          maxHp: Math.max(1, Math.round(p.maxhp)),
          fainted: p.fainted || p.hp <= 0,
          status: (p.fainted ? '' : p.status || '') as ShowdownStatusId
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => a.origIndex - b.origIndex);

    const teamPps: Record<number, Array<{ moveId: string; currentPp: number }>> = {};
    for (const p of side.pokemon) {
      const meta = this.metaByToken.get(p.name);
      if (!meta) continue;
      teamPps[meta.origIndex] = p.moveSlots.map((slot, i) => ({
        moveId: meta.moveIdsBySlot[i] || SD_MOVE_TO_CSOVIMON_MOVE[slot.id] || 'pk_tackle',
        currentPp: Math.max(0, Math.min(slot.maxpp, slot.pp))
      }));
    }

    const volatiles: string[] = [];
    let substituteHp = 0;
    if (active && !active.fainted) {
      for (const [k, v] of Object.entries(active.volatiles)) {
        if (k === 'substitute' && v && typeof v === 'object' && 'hp' in v) {
          substituteHp = Number((v as { hp?: number }).hp || 0);
        }
        const label = VOLATILE_LABELS[k];
        if (label) volatiles.push(label);
      }
    }

    const sideConditionItems: Array<{ id: string; label: string; turns: number; layers: number }> = [];
    const sideConditions: string[] = [];
    for (const [k, state] of Object.entries(side.sideConditions)) {
      const label = SIDE_COND_LABELS[k];
      if (!label) continue;
      const st = state as { duration?: number; layers?: number } | undefined;
      const turns = st && typeof st.duration === 'number' ? Math.max(0, st.duration) : 0;
      const layers = st && typeof st.layers === 'number' ? Math.max(1, st.layers) : 1;
      sideConditionItems.push({ id: k, label, turns, layers });
      const suffix = layers > 1 ? ` ×${layers}` : turns > 0 ? ` (${turns}k)` : '';
      sideConditions.push(`${label}${suffix}`);
    }

    const fallbackIdx = sideIdx === 0 ? this.activePlayerStartIdx : this.activeEnemyStartIdx;

    return {
      activePartyIndex: activeMeta ? activeMeta.origIndex : fallbackIdx,
      hp: active && !active.fainted ? Math.max(0, Math.round(active.hp)) : 0,
      maxHp: active ? Math.max(1, Math.round(active.maxhp)) : 1,
      fainted: !active || active.fainted || active.hp <= 0,
      status: (active && !active.fainted ? active.status || '' : '') as ShowdownStatusId,
      boosts: {
        atk: active?.boosts.atk || 0,
        def: active?.boosts.def || 0,
        spa: active?.boosts.spa || 0,
        spd: active?.boosts.spd || 0,
        spe: active?.boosts.spe || 0,
        accuracy: active?.boosts.accuracy || 0,
        evasion: active?.boosts.evasion || 0
      },
      volatiles,
      sideConditions,
      sideConditionItems,
      trapped: Boolean(req?.active?.[0]?.trapped),
      substituteHp,
      teamHp,
      teamPps
    };
  }

  public getSnapshot(): ShowdownSnapshot {
    const player = this.buildSideSnapshot(0);
    const enemy = this.buildSideSnapshot(1);

    const p1Req = this.battle.sides[0].activeRequest as {
      forceSwitch?: boolean[];
      active?: Array<{
        moves?: Array<{ move: string; id: string; pp: number; maxpp: number; disabled?: boolean }>;
      }>;
    } | null;

    const activeP1 = this.battle.sides[0].active[0];
    const activeMeta = activeP1 ? this.metaByToken.get(activeP1.name) : undefined;
    const moveOptions: ShowdownMoveOption[] = [];

    const reqMoves = p1Req?.active?.[0]?.moves;
    if (reqMoves && reqMoves.length > 0) {
      reqMoves.forEach((rm, idx) => {
        const isRecharge = rm.id === 'recharge';
        const isStruggle = rm.id === 'struggle';
        if (isRecharge) {
          moveOptions.push({
            choiceIndex: idx + 1,
            moveId: 'recharge',
            sdMoveId: 'recharge',
            name: 'Pihenés / Újratöltés',
            type: 'Átlag',
            category: 'status',
            power: 0,
            accuracy: true,
            pp: 1,
            maxPp: 1,
            disabled: false,
            isRecharge: true
          });
          return;
        }
        if (isStruggle) {
          moveOptions.push({
            choiceIndex: idx + 1,
            moveId: 'struggle',
            sdMoveId: 'struggle',
            name: 'Küszködés',
            type: 'Átlag',
            category: 'physical',
            power: 50,
            accuracy: true,
            pp: 1,
            maxPp: 1,
            disabled: false,
            isStruggle: true
          });
          return;
        }
        const csMoveId = activeMeta?.moveIdBySdId[rm.id] || SD_MOVE_TO_CSOVIMON_MOVE[rm.id] || 'pk_tackle';
        const csMove = MOVES[csMoveId];
        const sdMove = Dex.moves.get(rm.id);
        const type: CreatureType =
          (sdMove.exists ? SD_TYPE_TO_CSOVIMON_TYPE[sdMove.type] : undefined) ||
          csMove?.type ||
          'Átlag';
        const category: 'physical' | 'special' | 'status' = sdMove.exists
          ? sdMove.category === 'Special'
            ? 'special'
            : sdMove.category === 'Physical'
            ? 'physical'
            : 'status'
          : csMove?.category || 'physical';
        const power = sdMove.exists ? sdMove.basePower : csMove?.power || 0;
        const accuracy: number | true = sdMove.exists ? sdMove.accuracy : csMove?.accuracy ?? 100;
        const matchingSlot = activeP1?.moveSlots.find((s) => s.id === rm.id);
        const slotMax = matchingSlot?.maxpp ?? rm.maxpp;
        const slotPp = matchingSlot?.pp ?? rm.pp;
        moveOptions.push({
          choiceIndex: idx + 1,
          moveId: csMoveId,
          sdMoveId: rm.id,
          name: csMove?.name || rm.move,
          type,
          category,
          power,
          accuracy,
          pp: Math.max(0, slotPp),
          maxPp: Math.max(1, slotMax),
          disabled: Boolean(rm.disabled)
        });
      });
    }

    const weatherId = this.battle.field.weather || '';
    const weatherTurns =
      weatherId && this.battle.field.weatherState && 'duration' in this.battle.field.weatherState
        ? Number(this.battle.field.weatherState.duration || 0)
        : 0;
    const terrainId = this.battle.field.terrain || '';
    const terrainTurns =
      terrainId && this.battle.field.terrainState && 'duration' in this.battle.field.terrainState
        ? Number(this.battle.field.terrainState.duration || 0)
        : 0;
    const pseudoWeathers = Object.entries(this.battle.field.pseudoWeather)
      .map(([id, state]) => {
        const st = state as { duration?: number } | undefined;
        const turns = st && typeof st.duration === 'number' ? Math.max(0, st.duration) : 0;
        const meta = PSEUDO_WEATHER_META_MAP[id];
        return {
          id,
          label: meta?.label || id,
          turns
        };
      });
    const trickRoom = Boolean(this.battle.field.pseudoWeather['trickroom']);

    let winner: 'player' | 'enemy' | 'draw' | null = null;
    if (this.battle.ended) {
      if (this.battle.winner === 'Player') winner = 'player';
      else if (this.battle.winner === 'Enemy') winner = 'enemy';
      else winner = 'draw';
    }

    const forceSwitch = Boolean(p1Req?.forceSwitch?.some(Boolean)) && !this.battle.ended;

    return {
      turn: this.battle.turn,
      weather: weatherId || null,
      weatherLabel: weatherId ? WEATHER_LABELS[weatherId] || weatherId : null,
      weatherTurns,
      terrain: terrainId || null,
      terrainLabel: terrainId ? TERRAIN_LABELS[terrainId] || terrainId : null,
      terrainTurns,
      pseudoWeathers,
      trickRoom,
      player,
      enemy,
      moveOptions,
      forceSwitch,
      forceSwitchReason: forceSwitch ? (player.fainted ? 'faint' : 'pivot') : null,
      winner,
      ended: this.battle.ended,
      formatId: this.formatId,
      lastP1Choice: this.lastP1Choice,
      lastP2Choice: this.lastP2Choice
    };
  }
}
