import crypto from 'node:crypto';
import { Battle, Dex, Teams, toID } from '@pkmn/sim';
import type { PokemonSet } from '@pkmn/sim';
import { CREATURES } from '../src/data/creatures';
import { MOVES } from '../src/data/moves';
import {
  clampLevel,
  ensureCreatureStats,
  getEffectiveNatureId,
  NATURES
} from '../src/data/statsAndNatures';
import {
  getCsovimonSpeciesNameForShowdown,
  mapMoveIdToShowdown
} from '../src/game/showdownEngine';
import { getTcgRarityMeta, isValidTcgRarity } from '../src/data/tcgRarity';
import type { CreatureInstance, CreatureType } from '../src/types/game';
import type {
  PvpBattleView,
  PvpMoveView,
  PvpTeamMemberView
} from '../src/types/multiplayer';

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

const WEATHER_LABELS: Record<string, string> = {
  RainDance: 'Zápor',
  PrimordialSea: 'Óriás zivatar',
  SunnyDay: 'Hőség',
  DesolateLand: 'Kánikula',
  Sandstorm: 'Porvihar',
  Hail: 'Jégeső',
  Snow: 'Havazás',
  Snowscape: 'Havazás'
};

interface ActiveSideRequest {
  forceSwitch?: boolean[];
  wait?: boolean;
  active?: Array<{
    trapped?: boolean;
    moves: Array<{
      move: string;
      id: string;
      pp?: number;
      maxpp?: number;
      disabled?: boolean;
    }>;
  }>;
  side?: {
    pokemon: Array<{
      ident: string;
      active: boolean;
      condition: string;
    }>;
  };
}

export interface PvpParticipantState {
  userId: string;
  username: string;
  rating: number;
  team: CreatureInstance[];
  choiceSubmitted: boolean;
  disconnected: boolean;
  disconnectTimer: NodeJS.Timeout | null;
}

export interface ServerPvpBattle {
  id: string;
  battle: Battle;
  p1: PvpParticipantState;
  p2: PvpParticipantState;
  logs: string[];
  ended: boolean;
  winnerSide: 'p1' | 'p2' | 'draw' | null;
  winnerUserId: string | null;
  createdAt: number;
  endReason: 'ko' | 'forfeit' | 'disconnect' | null;
}

function sanitizeCreatureForPvp(raw: unknown): CreatureInstance | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<CreatureInstance>;
  if (!candidate.speciesId || !CREATURES[candidate.speciesId]) return null;
  const species = CREATURES[candidate.speciesId];
  const normalized = ensureCreatureStats(candidate as CreatureInstance, species);
  const level = Math.max(1, Math.min(100, clampLevel(normalized.level)));
  const maxHp = Math.max(1, Math.round(normalized.maxHp || 30));
  const moves =
    Array.isArray(normalized.moves) && normalized.moves.length > 0
      ? normalized.moves.slice(0, 4).map((m) => ({
          moveId: MOVES[m.moveId] ? m.moveId : 'koldus_csapas',
          currentPp: Math.max(1, MOVES[m.moveId]?.maxPp || 20)
        }))
      : [{ moveId: 'koldus_csapas', currentPp: MOVES.koldus_csapas?.maxPp || 20 }];

  const safeRarity = isValidTcgRarity(candidate.tcgRarity) ? candidate.tcgRarity : undefined;
  const safeReverse = Boolean(
    candidate.isReverseHolo && safeRarity && getTcgRarityMeta(safeRarity).canReverseHolo
  );

  return {
    ...normalized,
    level,
    currentHp: maxHp,
    maxHp,
    tcgRarity: safeRarity,
    isReverseHolo: safeReverse,
    moves
  };
}

export function extractValidTeamFromSave(saveObj: Record<string, unknown> | null): CreatureInstance[] {
  if (!saveObj || !Array.isArray(saveObj.party)) return [];
  const team: CreatureInstance[] = [];
  for (const raw of saveObj.party.slice(0, 6)) {
    const clean = sanitizeCreatureForPvp(raw);
    if (clean) team.push(clean);
  }
  return team;
}

function creatureToShowdownSet(mon: CreatureInstance, slotIndex: number): PokemonSet {
  const species = CREATURES[mon.speciesId];
  const sdSpeciesName = getCsovimonSpeciesNameForShowdown(mon.speciesId);
  const sdSpec = Dex.species.get(sdSpeciesName);
  const nature = NATURES[getEffectiveNatureId(mon)]?.enName || 'Hardy';

  const mappedMoves: string[] = [];
  const seen = new Set<string>();
  for (const m of mon.moves || []) {
    const sdMove = mapMoveIdToShowdown(m.moveId);
    if (sdMove && !seen.has(sdMove)) {
      seen.add(sdMove);
      mappedMoves.push(Dex.moves.get(sdMove).name || 'Tackle');
    }
  }
  if (mappedMoves.length === 0) mappedMoves.push('Tackle');

  const ab = mon.abilityId ? Dex.abilities.get(toID(mon.abilityId)) : null;
  const abilityName = ab && ab.exists ? ab.name : sdSpec.abilities['0'] || 'No Ability';

  return {
    name: `${slotIndex}`,
    species: sdSpeciesName,
    item: '',
    ability: abilityName,
    moves: mappedMoves.slice(0, 4),
    nature,
    gender: 'M',
    evs: {
      hp: Math.max(0, Math.min(252, mon.evs?.hp ?? 0)),
      atk: Math.max(0, Math.min(252, mon.evs?.atk ?? 0)),
      def: Math.max(0, Math.min(252, mon.evs?.def ?? 0)),
      spa: Math.max(0, Math.min(252, mon.evs?.spAtk ?? 0)),
      spd: Math.max(0, Math.min(252, mon.evs?.spDef ?? 0)),
      spe: Math.max(0, Math.min(252, mon.evs?.spd ?? 0))
    },
    ivs: {
      hp: Math.max(0, Math.min(31, mon.ivs?.hp ?? 15)),
      atk: Math.max(0, Math.min(31, mon.ivs?.atk ?? 15)),
      def: Math.max(0, Math.min(31, mon.ivs?.def ?? 15)),
      spa: Math.max(0, Math.min(31, mon.ivs?.spAtk ?? 15)),
      spd: Math.max(0, Math.min(31, mon.ivs?.spDef ?? 15)),
      spe: Math.max(0, Math.min(31, mon.ivs?.spd ?? 15))
    },
    level: clampLevel(mon.level),
    shiny: Boolean(mon.isShiny),
    happiness: 255,
    pokeball: 'pokeball',
    hpType: '',
    dynamaxLevel: 0,
    gigantamax: false,
    teraType: species?.type ? undefined : undefined
  };
}

function getSlotFromIdent(ident: string, fallback: number): number {
  const match = ident.match(/:\s*(\d+)/);
  if (!match) return fallback;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function formatLineForLog(line: string, p1: PvpParticipantState, p2: PvpParticipantState): string | null {
  if (!line.startsWith('|')) return null;
  const parts = line.split('|');
  const tag = parts[1];

  const resolveName = (ident: string | undefined): string => {
    if (!ident) return '';
    const isP1 = ident.startsWith('p1');
    const participant = isP1 ? p1 : p2;
    const slot = getSlotFromIdent(ident, 0);
    const mon = participant.team[slot];
    const spName = mon ? CREATURES[mon.speciesId]?.name || mon.speciesId : 'Csövimon';
    return `${spName} (${participant.username})`;
  };

  const resolveMove = (moveName: string | undefined, ident: string | undefined): string => {
    if (!moveName) return 'támadás';
    const participant = ident?.startsWith('p1') ? p1 : p2;
    const slot = getSlotFromIdent(ident || '', 0);
    const mon = participant.team[slot];
    const sdTarget = toID(moveName);
    if (mon) {
      for (const m of mon.moves) {
        if (mapMoveIdToShowdown(m.moveId) === sdTarget) {
          return MOVES[m.moveId]?.name || moveName;
        }
      }
    }
    return moveName;
  };

  switch (tag) {
    case 'turn':
      return `— ${parts[2]}. kör —`;
    case 'switch':
    case 'drag':
      return `${resolveName(parts[2])} pályára lépett!`;
    case 'move':
      return `${resolveName(parts[2])} bevetette: ${resolveMove(parts[3], parts[2])}!`;
    case '-supereffective':
      return 'Nagyon hatékony volt!';
    case '-resisted':
      return 'Nem túl hatékony…';
    case '-immune':
      return 'Hatástalan!';
    case '-crit':
      return 'Kritikus találat!';
    case '-miss':
      return 'Mellément!';
    case 'faint':
      return `${resolveName(parts[2])} kidőlt!`;
    case '-status':
      return `${resolveName(parts[2])} státuszt kapott (${parts[3]})!`;
    case '-curestatus':
      return `${resolveName(parts[2])} kigyógyult!`;
    case '-heal':
      return `${resolveName(parts[2])} gyógyult.`;
    case '-boost':
      return `${resolveName(parts[2])} értéke nőtt (${parts[3]} +${parts[4]}).`;
    case '-unboost':
      return `${resolveName(parts[2])} értéke csökkent (${parts[3]} -${parts[4]}).`;
    case '-weather':
      if (parts[2] === 'none') return 'Az időjárás kitisztult.';
      return `Időjárás: ${WEATHER_LABELS[parts[2]] || parts[2]}`;
    case 'cant':
      return `${resolveName(parts[2])} nem tudott lépni!`;
    default:
      return null;
  }
}

export function createServerPvpBattle(
  p1User: { id: string; username: string; rating: number },
  p1Team: CreatureInstance[],
  p2User: { id: string; username: string; rating: number },
  p2Team: CreatureInstance[]
): ServerPvpBattle {
  const id = crypto.randomUUID();
  const battle = new Battle({ formatid: toID('gen9customgame') });

  const p1Sets = p1Team.map((m, i) => creatureToShowdownSet(m, i));
  const p2Sets = p2Team.map((m, i) => creatureToShowdownSet(m, i));

  const p1: PvpParticipantState = {
    userId: p1User.id,
    username: p1User.username,
    rating: p1User.rating,
    team: p1Team,
    choiceSubmitted: false,
    disconnected: false,
    disconnectTimer: null
  };
  const p2: PvpParticipantState = {
    userId: p2User.id,
    username: p2User.username,
    rating: p2User.rating,
    team: p2Team,
    choiceSubmitted: false,
    disconnected: false,
    disconnectTimer: null
  };

  battle.setPlayer('p1', { name: p1.username, team: Teams.pack(p1Sets) });
  battle.setPlayer('p2', { name: p2.username, team: Teams.pack(p2Sets) });

  // Skip team preview immediately so both players enter Turn 1 ready to choose moves
  const p1Order = p1Sets.map((_, i) => i + 1).join('');
  const p2Order = p2Sets.map((_, i) => i + 1).join('');
  battle.choose('p1', `team ${p1Order}`);
  battle.choose('p2', `team ${p2Order}`);

  const logs: string[] = [];
  for (const line of battle.log) {
    const formatted = formatLineForLog(line, p1, p2);
    if (formatted) logs.push(formatted);
  }
  if (logs.length === 0) {
    logs.push(`Elindult a párbaj: ${p1.username} vs ${p2.username}!`);
  }

  return {
    id,
    battle,
    p1,
    p2,
    logs: logs.slice(-40),
    ended: Boolean(battle.ended),
    winnerSide: null,
    winnerUserId: null,
    createdAt: Date.now(),
    endReason: null
  };
}

function flushBattleLogs(state: ServerPvpBattle, startIndex: number): void {
  const newLines = state.battle.log.slice(startIndex);
  for (const line of newLines) {
    const formatted = formatLineForLog(line, state.p1, state.p2);
    if (formatted) {
      state.logs.push(formatted);
    }
  }
  if (state.logs.length > 40) {
    state.logs = state.logs.slice(-40);
  }
}

export function submitPvpAction(
  state: ServerPvpBattle,
  userId: string,
  actionType: 'move' | 'switch',
  index: number
): { ok: true; advanced: boolean; ended: boolean } | { ok: false; error: string } {
  if (state.ended) {
    return { ok: false, error: 'A csata már véget ért.' };
  }
  const sideKey: 'p1' | 'p2' | null =
    state.p1.userId === userId ? 'p1' : state.p2.userId === userId ? 'p2' : null;
  if (!sideKey) {
    return { ok: false, error: 'Nem veszel részt ebben a csatában.' };
  }

  const sideObj = sideKey === 'p1' ? state.battle.p1 : state.battle.p2;
  const req = sideObj.activeRequest as ActiveSideRequest | null | undefined;
  if (!req || req.wait) {
    return { ok: false, error: 'Most nem te következel.' };
  }

  const safeIndex = Math.floor(index);
  if (actionType === 'move') {
    if (safeIndex < 1 || safeIndex > 4) {
      return { ok: false, error: 'Érvénytelen mozdulat index.' };
    }
  } else if (actionType === 'switch') {
    if (safeIndex < 1 || safeIndex > 6) {
      return { ok: false, error: 'Érvénytelen csere index.' };
    }
  } else {
    return { ok: false, error: 'Érvénytelen akció.' };
  }

  const prevLogLen = state.battle.log.length;
  const prevTurn = state.battle.turn;
  const choiceStr = actionType === 'move' ? `move ${safeIndex}` : `switch ${safeIndex}`;
  const ok = state.battle.choose(sideKey, choiceStr);
  if (!ok) {
    return { ok: false, error: 'Ez a lépés jelenleg nem engedélyezett.' };
  }

  const participant = sideKey === 'p1' ? state.p1 : state.p2;
  const other = sideKey === 'p1' ? state.p2 : state.p1;
  participant.choiceSubmitted = true;

  const advanced = state.battle.turn !== prevTurn || state.battle.log.length > prevLogLen;
  if (advanced) {
    flushBattleLogs(state, prevLogLen);
    if (!state.battle.p1.activeRequest?.wait && !state.battle.p2.activeRequest?.wait) {
      participant.choiceSubmitted = false;
      other.choiceSubmitted = false;
    } else if (state.battle.p1.activeRequest && !state.battle.p1.activeRequest.wait) {
      state.p1.choiceSubmitted = false;
    } else if (state.battle.p2.activeRequest && !state.battle.p2.activeRequest.wait) {
      state.p2.choiceSubmitted = false;
    }
  }

  if (state.battle.ended) {
    state.ended = true;
    state.endReason = 'ko';
    const winnerName = state.battle.winner;
    if (!winnerName) {
      state.winnerSide = 'draw';
      state.winnerUserId = null;
    } else if (winnerName === state.p1.username) {
      state.winnerSide = 'p1';
      state.winnerUserId = state.p1.userId;
    } else {
      state.winnerSide = 'p2';
      state.winnerUserId = state.p2.userId;
    }
  }

  return { ok: true, advanced, ended: state.ended };
}

export function buildPvpViewForUser(state: ServerPvpBattle, viewerUserId: string): PvpBattleView {
  const isP1 = state.p1.userId === viewerUserId;
  const mySide = isP1 ? state.battle.p1 : state.battle.p2;
  const oppSide = isP1 ? state.battle.p2 : state.battle.p1;
  const me = isP1 ? state.p1 : state.p2;
  const opp = isP1 ? state.p2 : state.p1;

  const req = mySide.activeRequest as ActiveSideRequest | null | undefined;
  const myActiveMon = mySide.active[0];
  const oppActiveMon = oppSide.active[0];

  const myTeam: PvpTeamMemberView[] = mySide.pokemon.map((pm, idx) => {
    const slot = Number.parseInt(pm.name, 10);
    const mon = me.team[Number.isFinite(slot) ? slot : idx] || me.team[idx];
    const sp = mon ? CREATURES[mon.speciesId] : undefined;
    return {
      partyIndex: idx + 1,
      speciesId: mon?.speciesId || 'koldus_geza',
      name: sp?.name || mon?.speciesId || 'Csövimon',
      level: pm.level,
      hp: Math.max(0, pm.hp),
      maxHp: Math.max(1, pm.maxhp),
      fainted: pm.fainted,
      status: pm.status || '',
      shiny: Boolean(mon?.isShiny),
      rarity: mon?.tcgRarity,
      isReverseHolo: Boolean(mon?.isReverseHolo),
      active: Boolean(myActiveMon && pm === myActiveMon)
    };
  });

  const activeEntry = myTeam.find((t) => t.active) || myTeam[0];
  const activeSlot = myActiveMon ? Number.parseInt(myActiveMon.name, 10) : 0;
  const activeOrigMon = me.team[Number.isFinite(activeSlot) ? activeSlot : 0] || me.team[0];
  const activeSp = activeOrigMon ? CREATURES[activeOrigMon.speciesId] : undefined;

  const oppSlot = oppActiveMon ? Number.parseInt(oppActiveMon.name, 10) : 0;
  const oppOrigMon = opp.team[Number.isFinite(oppSlot) ? oppSlot : 0] || opp.team[0];
  const oppSp = oppOrigMon ? CREATURES[oppOrigMon.speciesId] : undefined;
  const oppRemainingCount = oppSide.pokemon.filter((pm) => !pm.fainted).length;

  const mustSwitch = Boolean(req?.forceSwitch && req.forceSwitch[0]);
  const waitingForOpponent = Boolean(req?.wait) || (!state.ended && me.choiceSubmitted);
  const trapped = Boolean(req?.active?.[0]?.trapped);

  const moves: PvpMoveView[] = [];
  if (req?.active?.[0]?.moves && !mustSwitch) {
    req.active[0].moves.forEach((rm, i) => {
      const sdMove = Dex.moves.get(rm.id);
      const localMatch = activeOrigMon?.moves?.find(
        (m) => mapMoveIdToShowdown(m.moveId) === rm.id
      );
      const localMeta = localMatch ? MOVES[localMatch.moveId] : undefined;
      const moveType: CreatureType =
        localMeta?.type || SD_TYPE_TO_CSOVIMON_TYPE[sdMove.type] || 'Átlag';
      const category =
        sdMove.category === 'Physical'
          ? 'physical'
          : sdMove.category === 'Special'
          ? 'special'
          : 'status';
      moves.push({
        choiceIndex: i + 1,
        moveId: localMatch?.moveId || rm.id,
        name: localMeta?.name || rm.move,
        type: moveType,
        category,
        power: sdMove.basePower || 0,
        accuracy: sdMove.accuracy,
        pp: rm.pp ?? 1,
        maxPp: rm.maxpp ?? 1,
        disabled: Boolean(rm.disabled)
      });
    });
  }

  const weatherId = state.battle.field?.weather || '';
  return {
    battleId: state.id,
    turn: state.battle.turn,
    weatherLabel: weatherId ? WEATHER_LABELS[weatherId] || weatherId : null,
    opponentUserId: opp.userId,
    opponentUsername: opp.username,
    opponentRating: opp.rating,
    myActive: {
      ...activeEntry,
      types: activeSp
        ? activeSp.secondaryType
          ? [activeSp.type, activeSp.secondaryType]
          : [activeSp.type]
        : ['Átlag'],
      boosts: { ...(myActiveMon?.boosts || {}) }
    },
    opponentActive: {
      speciesId: oppOrigMon?.speciesId || 'koldus_geza',
      name: oppSp?.name || 'Csövimon',
      level: oppActiveMon?.level || oppOrigMon?.level || 1,
      hpPct: oppActiveMon
        ? Math.max(0, Math.min(100, Math.round((oppActiveMon.hp / Math.max(1, oppActiveMon.maxhp)) * 100)))
        : 0,
      fainted: Boolean(oppActiveMon?.fainted),
      status: oppActiveMon?.status || '',
      shiny: Boolean(oppOrigMon?.isShiny),
      rarity: oppOrigMon?.tcgRarity,
      isReverseHolo: Boolean(oppOrigMon?.isReverseHolo),
      types: oppSp
        ? oppSp.secondaryType
          ? [oppSp.type, oppSp.secondaryType]
          : [oppSp.type]
        : ['Átlag'],
      boosts: { ...(oppActiveMon?.boosts || {}) }
    },
    myTeam,
    opponentRemainingCount: oppRemainingCount,
    opponentTotalCount: oppSide.pokemon.length,
    moves,
    mustSwitch,
    trapped,
    waitingForOpponent,
    myChoiceSubmitted: me.choiceSubmitted,
    opponentDisconnected: opp.disconnected,
    logs: state.logs,
    ended: state.ended,
    winnerUserId: state.winnerUserId
  };
}
