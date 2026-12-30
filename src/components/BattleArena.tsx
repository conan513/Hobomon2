import React, { useEffect, useRef, useState } from 'react';
import { CloudRain, Layers, Snowflake, Sparkles, Sun, Wind } from 'lucide-react';
import { getAbility } from '../data/abilities';
import { CREATURES } from '../data/creatures';
import { ITEMS } from '../data/items';
import { getNewlyLearnedMoves } from '../data/learnsets';
import { MOVES, getMoveEffectTags, getTypeEffectiveness } from '../data/moves';
import {
  addEvs,
  computeAllStats,
  ensureCreatureStats,
  getEffectiveNatureId,
  getEvYield
} from '../data/statsAndNatures';
import { formatMultiplier } from '../data/types';
import {
  BattleStepEvent,
  CsovimonShowdownBattle,
  ShowdownSnapshot,
  STATUS_LABELS,
  TurnExecutionResult
} from '../game/showdownEngine';
import {
  BattleContext,
  BattleStatStages,
  CreatureInstance,
  CsovidexRecord,
  ZoneId
} from '../types/game';
import { BATTLE_OUTDOOR_LIGHTS, getBattleBackdrop } from '../utils/hdAssets';
import { soundFx } from '../utils/sound';
import {
  formatRarityAnnouncement,
  getEffectiveTcgRarity,
  getTcgRarityMeta
} from '../data/tcgRarity';
import { AtmosphericLightingCanvas } from './AtmosphericLightingCanvas';
import { OutdoorTimeOfDayOverlay } from './OutdoorTimeOfDayOverlay';
import { BaitItemSprite, CreatureSprite } from './PixelSprites';
import { RarityBadge, RaritySymbol } from './RarityBadge';
import { DualTypeBadges, TypeBadge } from './TypeBadge';
import {
  DEFAULT_SEASON,
  SeasonId,
  START_GAME_MINUTES,
  getOutdoorBackdropFilter,
  getTimeOfDayLighting
} from '../utils/timeOfDay';
import { getMoveWeatherImpact, getWeatherMeta, isOutdoorZone } from '../utils/weather';
import {
  getMoveFieldEffectImpact,
  getPseudoWeatherMeta,
  getSideConditionMeta,
  getTerrainMeta
} from '../utils/fieldEffects';
import { TypeChartView } from './TypeChartView';
import { WeatherOverlay } from './WeatherOverlay';
import { RainGroundOverlay } from './RainGroundOverlay';

interface BattleArenaProps {
  battle: BattleContext;
  ambientTheme: 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';
  zoneId?: ZoneId;
  gameMinutes?: number;
  season?: SeasonId;
  initialWeather?: string | null;
  party: CreatureInstance[];
  inventory: Record<string, number>;
  csovidex: Record<string, CsovidexRecord>;
  onUpdateParty: (nextParty: CreatureInstance[]) => void;
  onConsumeItem: (itemId: string) => void;
  onCatchCreature: (caught: CreatureInstance) => void;
  onMarkSeen: (speciesId: string, isShiny: boolean) => void;
  onBattleEnd: (result: 'win' | 'lose' | 'run' | 'caught', forintEarned: number) => void;
}

type MenuMode = 'root' | 'fight' | 'bag_capture' | 'bag_heal' | 'party' | 'busy';

export const BattleArena: React.FC<BattleArenaProps> = ({
  battle,
  ambientTheme,
  zoneId,
  gameMinutes = START_GAME_MINUTES,
  season = DEFAULT_SEASON,
  initialWeather = null,
  party,
  inventory,
  csovidex,
  onUpdateParty,
  onConsumeItem,
  onCatchCreature,
  onMarkSeen,
  onBattleEnd
}) => {
  const firstAliveIdx = Math.max(
    0,
    party.findIndex((c) => c.currentHp > 0)
  );
  const [activeIdx, setActiveIdx] = useState<number>(firstAliveIdx);
  const [enemyTeam, setEnemyTeam] = useState<CreatureInstance[]>(battle.enemyTeam);
  const [enemyIdx, setEnemyIdx] = useState<number>(battle.enemyIndex);

  const simRef = useRef<CsovimonShowdownBattle | null>(null);
  if (!simRef.current) {
    simRef.current = new CsovimonShowdownBattle(
      party,
      battle.enemyTeam,
      firstAliveIdx,
      battle.enemyIndex,
      initialWeather
    );
  }
  const [simSnap, setSimSnap] = useState<ShowdownSnapshot>(() => simRef.current!.getSnapshot());
  const partyRef = useRef<CreatureInstance[]>(party);
  partyRef.current = party;
  const enemyTeamRef = useRef<CreatureInstance[]>(enemyTeam);
  enemyTeamRef.current = enemyTeam;

  const [menuMode, setMenuMode] = useState<MenuMode>('root');
  const [forcedSwitch, setForcedSwitch] = useState<boolean>(false);
  const [forceSwitchReason, setForceSwitchReason] = useState<'faint' | 'pivot' | null>(null);
  const [logText, setLogText] = useState<string>('');
  const [bgFailed, setBgFailed] = useState<boolean>(false);
  const [showTypeChart, setShowTypeChart] = useState<boolean>(false);
  const [showEngineLog, setShowEngineLog] = useState<boolean>(false);
  const [engineLogTab, setEngineLogTab] = useState<'events' | 'protocol'>('events');
  const [speedMode, setSpeedMode] = useState<'1x' | '2x' | 'instant'>('1x');
  const [copiedProtocol, setCopiedProtocol] = useState<boolean>(false);
  const [battleHistory, setBattleHistory] = useState<
    Array<{ turn: number; text: string; kind: 'event' | 'meta' | 'choice' }>
  >([]);
  const [rawProtocolLog, setRawProtocolLog] = useState<string[]>(() =>
    simRef.current ? simRef.current.getInitialRawLog() : []
  );

  // Sprite animation & real-time VFX burst states
  const [playerAnim, setPlayerAnim] = useState<'idle' | 'lunge' | 'hit'>('idle');
  const [enemyAnim, setEnemyAnim] = useState<'idle' | 'lunge' | 'hit' | 'hidden'>('idle');
  const [burstTrigger, setBurstTrigger] = useState<{
    id: number;
    xPct: number;
    yPct: number;
    color: string;
  } | null>(null);
  const burstIdRef = useRef<number>(1);
  const [captureVisual, setCaptureVisual] = useState<{
    itemId: string;
    phase: 'wobble' | 'locked';
    shakes: number;
  } | null>(null);

  const timersRef = useRef<number[]>([]);
  const playerBattleRef = useRef<HTMLDivElement | null>(null);
  const enemyBattleTargetsRef = useRef<Record<string, HTMLElement | null>>({});

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const triggerBurst = (xPct: number, yPct: number, color: string) => {
    burstIdRef.current += 1;
    setBurstTrigger({ id: burstIdRef.current, xPct, yPct, color });
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const playerMon = party[activeIdx] || party[0];
  const enemyMon = enemyTeam[enemyIdx] || enemyTeam[0];
  const playerSpecies = CREATURES[playerMon.speciesId];
  const enemySpecies = CREATURES[enemyMon.speciesId];

  useEffect(() => {
    onMarkSeen(enemyMon.speciesId, enemyMon.isShiny);
    const enemyRarity = getEffectiveTcgRarity(enemyMon, enemySpecies);
    const enemyRarityMeta = getTcgRarityMeta(enemyRarity);
    const shinyPrefix = enemyMon.isShiny ? '★ RITKA CSILLOGÓ (SHINY) ' : '';
    const rarityTag =
      enemyRarityMeta.rank >= 2 || enemyMon.isReverseHolo
        ? ` [${formatRarityAnnouncement(enemyRarity, enemyMon.isReverseHolo)}]`
        : '';
    if (battle.kind === 'trainer') {
      setLogText(
        `${battle.trainerName} kihívott párbajra! Pályára lépett: ${shinyPrefix}${enemySpecies.name}${rarityTag} (Lv. ${enemyMon.level})!`
      );
    } else if (battle.kind === 'cryptid') {
      setLogText(
        `LEGENDÁS MAGYAR KRIPTID! Felbukkant ${shinyPrefix}${enemySpecies.name}${rarityTag} (Lv. ${enemyMon.level})!`
      );
      triggerBurst(0.75, 0.44, '#c084fc');
    } else {
      setLogText(
        `Az árnyékból előugrott egy vad ${shinyPrefix}${enemySpecies.name}${rarityTag} (Lv. ${enemyMon.level})!`
      );
    }
    if (enemyMon.isShiny || enemyRarityMeta.rank >= 4) {
      soundFx.playShinySparkle();
      triggerBurst(0.75, 0.44, enemyRarityMeta.cardAccentHex || '#fde047');
    }
    const initEvents = simRef.current ? simRef.current.getInitialEvents() : [];
    const startMsg =
      battle.kind === 'trainer'
        ? `${battle.trainerName} kihívott párbajra! (${enemySpecies.name}, Lv.${enemyMon.level})`
        : battle.kind === 'cryptid'
        ? `Legendás kriptid: ${enemySpecies.name} (Lv.${enemyMon.level})`
        : `Vad ellenfél: ${enemySpecies.name} (Lv.${enemyMon.level})`;
    setBattleHistory([
      { turn: 0, text: `@pkmn/sim elindítva (${simSnap.formatId}) — ${startMsg}`, kind: 'meta' },
      ...initEvents.map((ev) => ({ turn: 0, text: ev.text, kind: 'event' as const }))
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderActiveStages = (
    boosts: BattleStatStages & { accuracy?: number; evasion?: number }
  ) => {
    const entries: Array<{ key: keyof typeof boosts; label: string }> = [
      { key: 'atk', label: 'Atk' },
      { key: 'def', label: 'Def' },
      { key: 'spa', label: 'SpA' },
      { key: 'spd', label: 'SpD' },
      { key: 'spe', label: 'Spe' },
      { key: 'accuracy', label: 'Pont' },
      { key: 'evasion', label: 'Kit' }
    ];
    const nonZero = entries.filter((e) => (boosts[e.key] || 0) !== 0);
    if (nonZero.length === 0) return null;
    return nonZero.map(({ key, label }) => {
      const val = boosts[key] || 0;
      return (
        <span
          key={key}
          className={`font-semibold font-mono-num ${val > 0 ? 'text-emerald-300' : 'text-rose-300'}`}
        >
          · {val > 0 ? `+${val}` : val} {label}
        </span>
      );
    });
  };

  const grantXpAndEvolve = (
    currentParty: CreatureInstance[],
    winnerIdx: number,
    defeatedEnemy: CreatureInstance
  ): { updatedParty: CreatureInstance[]; levelUpNote: string } => {
    const defeatedSpecies = CREATURES[defeatedEnemy.speciesId];
    const hydratedBase = ensureCreatureStats(currentParty[winnerIdx], CREATURES[currentParty[winnerIdx].speciesId]);
    const mon = { ...hydratedBase };
    const baseExp = defeatedSpecies.baseExperience || (defeatedSpecies.isLegendary ? 270 : 75);
    const gainedXp = Math.max(18, Math.round((baseExp * defeatedEnemy.level) / 5));

    // Award exact PokeAPI EV yield (0–252 per stat, max 510 total)
    const evYield = getEvYield(defeatedSpecies);
    const { nextEvs, appliedSummary } = addEvs(mon.evs, evYield);
    mon.evs = nextEvs;

    mon.xp += gainedXp;
    let note = `${CREATURES[mon.speciesId].name} +${gainedXp} TP${appliedSummary ? ` (${appliedSummary})` : ''}!`;

    const prevLevel = mon.level;
    let leveled = false;
    let didEvolve = false;
    while (mon.xp >= mon.nextLevelXp && mon.level < 100) {
      mon.xp -= mon.nextLevelXp;
      mon.level += 1;
      mon.nextLevelXp = mon.level * 30;
      leveled = true;
    }

    let activeSpecies = CREATURES[mon.speciesId];
    if (leveled) {
      soundFx.playLevelUp();
      triggerBurst(0.24, 0.65, '#38bdf8');
      note += ` Szintlépés: Lv. ${mon.level}!`;

      let evoSafety = 0;
      while (
        evoSafety < 3 &&
        activeSpecies.evolvesTo &&
        activeSpecies.evolveLevel &&
        mon.level >= activeSpecies.evolveLevel
      ) {
        const evolvedSpecies = CREATURES[activeSpecies.evolvesTo];
        if (!evolvedSpecies) break;
        const oldName = activeSpecies.name;
        const prevSlot = activeSpecies.abilities?.find((a) => a.id === mon.abilityId);
        const prevIsHidden = Boolean(prevSlot?.isHidden ?? mon.isHiddenAbility);
        const prevIndex = prevSlot
          ? (activeSpecies.abilities || []).filter((a) => !a.isHidden).findIndex((a) => a.id === prevSlot.id)
          : 0;
        mon.speciesId = evolvedSpecies.id;
        if (evolvedSpecies.abilities && evolvedSpecies.abilities.length > 0) {
          const evoHidden = evolvedSpecies.abilities.find((a) => a.isHidden);
          const evoRegular = evolvedSpecies.abilities.filter((a) => !a.isHidden);
          const nextAb = prevIsHidden && evoHidden
            ? evoHidden
            : evoRegular[Math.min(Math.max(0, prevIndex), evoRegular.length - 1)] || evolvedSpecies.abilities[0];
          mon.abilityId = nextAb.id;
          mon.isHiddenAbility = nextAb.isHidden;
        }
        activeSpecies = evolvedSpecies;
        didEvolve = true;
        onMarkSeen(evolvedSpecies.id, mon.isShiny);
        note += ` ÁTALAKULÁS! ${oldName} átfejlődött: ${evolvedSpecies.name}!`;
        evoSafety += 1;
      }

      // Apply paced learnset & evolution moves without losing previous choices (Move Reminder!)
      const newlyLearned = getNewlyLearnedMoves(activeSpecies, prevLevel, mon.level, didEvolve);
      const unlocked = new Set(mon.unlockedMoveIds || mon.moves.map((m) => m.moveId));
      const nextMoves = [...mon.moves];
      for (const entry of newlyLearned) {
        const mv = MOVES[entry.moveId];
        if (!mv) continue;
        unlocked.add(entry.moveId);
        if (!nextMoves.some((m) => m.moveId === entry.moveId)) {
          if (nextMoves.length < 4) {
            nextMoves.push({ moveId: entry.moveId, currentPp: mv.maxPp });
            note += ` Új skill: ${mv.name}!`;
          } else {
            note += ` Új skill elérhető (Move Reminder): ${mv.name}!`;
          }
        }
      }
      mon.moves = nextMoves;
      mon.unlockedMoveIds = [...unlocked];
    }

    // Recalculate all 6 stats whenever EVs or level change
    const prevMax = mon.maxHp;
    const recomputed = computeAllStats(
      activeSpecies,
      mon.level,
      mon.ivs,
      mon.evs,
      getEffectiveNatureId(mon),
      mon.hyperTrained
    );
    mon.maxHp = recomputed.hp;
    mon.atk = recomputed.atk;
    mon.def = recomputed.def;
    mon.spAtk = recomputed.spAtk;
    mon.spDef = recomputed.spDef;
    mon.spd = recomputed.spd;
    if (leveled) {
      mon.currentHp = Math.min(mon.maxHp, mon.currentHp + Math.max(4, mon.maxHp - prevMax));
    } else {
      mon.currentHp = Math.min(mon.maxHp, mon.currentHp);
    }

    const updatedParty = currentParty.map((c, idx) => (idx === winnerIdx ? mon : c));
    return { updatedParty, levelUpNote: note };
  };

  const syncSnapshotToReact = (snap: ShowdownSnapshot) => {
    setSimSnap(snap);
    setActiveIdx(snap.player.activePartyIndex);
    setEnemyIdx(snap.enemy.activePartyIndex);

    const nextParty = partyRef.current.map((c, idx) => {
      const hpRow = snap.player.teamHp.find((r) => r.origIndex === idx);
      const ppRows = snap.player.teamPps[idx];
      if (!hpRow && !ppRows) return c;
      return {
        ...c,
        currentHp: hpRow ? Math.max(0, Math.min(c.maxHp, hpRow.hp)) : c.currentHp,
        moves: ppRows
          ? c.moves.map((m, mIdx) =>
              ppRows[mIdx] ? { ...m, currentPp: Math.max(0, ppRows[mIdx].currentPp) } : m
            )
          : c.moves
      };
    });
    partyRef.current = nextParty;
    onUpdateParty(nextParty);

    const nextEnemies = enemyTeamRef.current.map((e, idx) => {
      const hpRow = snap.enemy.teamHp.find((r) => r.origIndex === idx);
      return hpRow
        ? { ...e, currentHp: Math.max(0, Math.min(e.maxHp, hpRow.hp)) }
        : e;
    });
    enemyTeamRef.current = nextEnemies;
    setEnemyTeam(nextEnemies);

    return { nextParty, nextEnemies };
  };

  const playEventsSequentially = (events: BattleStepEvent[], onComplete: () => void) => {
    if (events.length === 0) {
      onComplete();
      return;
    }

    const speedFactor = speedMode === 'instant' ? 0 : speedMode === '2x' ? 0.48 : 1;

    if (speedFactor === 0) {
      const last = events[events.length - 1];
      setLogText(last.text);
      if (events.some((ev) => ev.anim === 'faint_enemy')) {
        setEnemyAnim('hidden');
      } else if (events.some((ev) => ev.anim === 'switch_enemy')) {
        setEnemyAnim('idle');
      }
      if (last.burst) {
        triggerBurst(
          last.burst.side === 'player' ? 0.24 : 0.75,
          last.burst.side === 'player' ? 0.65 : 0.44,
          last.burst.color
        );
      }
      if (last.sound === 'hit_super') soundFx.playHit(2);
      else if (last.sound === 'hit_normal') soundFx.playHit(1);
      else if (last.sound === 'hit_weak') soundFx.playHit(0.5);
      else if (last.sound === 'heal') soundFx.playHeal();
      else if (last.sound === 'escape') soundFx.playEscape();
      else if (last.sound === 'select') soundFx.playSelect();
      else if (last.sound === 'faint') soundFx.playEscape();
      schedule(onComplete, 80);
      return;
    }

    let elapsed = 0;
    events.forEach((ev) => {
      schedule(() => {
        setLogText(ev.text);

        if (ev.anim === 'lunge_player') {
          setPlayerAnim('lunge');
          schedule(() => setPlayerAnim('idle'), Math.round(280 * speedFactor));
        } else if (ev.anim === 'lunge_enemy') {
          setEnemyAnim('lunge');
          schedule(() => setEnemyAnim('idle'), Math.round(280 * speedFactor));
        } else if (ev.anim === 'hit_player') {
          setPlayerAnim('hit');
          schedule(() => setPlayerAnim('idle'), Math.round(300 * speedFactor));
        } else if (ev.anim === 'hit_enemy') {
          setEnemyAnim('hit');
          schedule(() => setEnemyAnim('idle'), Math.round(300 * speedFactor));
        } else if (ev.anim === 'faint_enemy') {
          setEnemyAnim('hidden');
        } else if (ev.anim === 'switch_enemy') {
          setEnemyAnim('idle');
        }

        if (ev.hpUpdate) {
          const { side, origIndex, hp } = ev.hpUpdate;
          if (side === 'enemy') {
            setEnemyTeam((prev) =>
              prev.map((e, idx) =>
                idx === origIndex ? { ...e, currentHp: Math.max(0, Math.min(e.maxHp, hp)) } : e
              )
            );
          } else {
            const nextPartyStep = partyRef.current.map((c, idx) =>
              idx === origIndex ? { ...c, currentHp: Math.max(0, Math.min(c.maxHp, hp)) } : c
            );
            partyRef.current = nextPartyStep;
            onUpdateParty(nextPartyStep);
          }
        }

        if (ev.burst) {
          triggerBurst(
            ev.burst.side === 'player' ? 0.24 : 0.75,
            ev.burst.side === 'player' ? 0.65 : 0.44,
            ev.burst.color
          );
        }

        if (ev.sound === 'hit_super') soundFx.playHit(2);
        else if (ev.sound === 'hit_normal') soundFx.playHit(1);
        else if (ev.sound === 'hit_weak') soundFx.playHit(0.5);
        else if (ev.sound === 'heal') soundFx.playHeal();
        else if (ev.sound === 'escape') soundFx.playEscape();
        else if (ev.sound === 'select') soundFx.playSelect();
        else if (ev.sound === 'faint') soundFx.playEscape();
      }, elapsed);
      elapsed += Math.round(ev.delayMs * speedFactor);
    });

    schedule(onComplete, elapsed + Math.round(120 * speedFactor));
  };

  const finishTurnResult = (result: TurnExecutionResult) => {
    const prevEnemyIdx = enemyIdx;
    const prevTurnNum = simSnap.turn;
    const prevEnemyWasShiny = enemyTeamRef.current[result.snapshot.enemy.activePartyIndex]?.isShiny;

    setRawProtocolLog((prev) => [...prev, ...result.rawLog]);
    setBattleHistory((prev) => [
      ...prev,
      {
        turn: prevTurnNum,
        text: `P1: ${result.p1Choice || '—'} · P2: ${result.p2Choice || '—'}`,
        kind: 'choice'
      },
      ...result.events.map((ev) => ({
        turn: prevTurnNum,
        text: ev.text,
        kind: 'event' as const
      }))
    ]);

    playEventsSequentially(result.events, () => {
      const { nextParty, nextEnemies } = syncSnapshotToReact(result.snapshot);
      let workingParty = nextParty;
      const notes: string[] = [];

      // Award XP / EVs / level-up / evolution for each defeated enemy
      for (const defIdx of result.defeatedEnemies) {
        const defeatedMon = nextEnemies[defIdx];
        if (!defeatedMon) continue;
        const winnerIdx = result.snapshot.player.activePartyIndex;
        const winnerMon = workingParty[winnerIdx];
        if (!winnerMon) continue;
        const { updatedParty, levelUpNote } = grantXpAndEvolve(
          workingParty,
          winnerIdx,
          defeatedMon
        );
        workingParty = updatedParty;
        notes.push(levelUpNote);
        simRef.current?.syncPlayerAfterLevelUp(winnerIdx, updatedParty[winnerIdx]);
      }

      if (notes.length > 0) {
        partyRef.current = workingParty;
        onUpdateParty(workingParty);
      }

      // Mark newly switched-in trainer enemy as seen
      if (result.snapshot.enemy.activePartyIndex !== prevEnemyIdx) {
        const incoming = nextEnemies[result.snapshot.enemy.activePartyIndex];
        if (incoming) {
          onMarkSeen(incoming.speciesId, incoming.isShiny);
          if (prevEnemyWasShiny) {
            soundFx.playShinySparkle();
            triggerBurst(0.75, 0.44, '#fde047');
          }
        }
      }

      if (result.snapshot.ended) {
        if (result.snapshot.winner === 'player') {
          const lastDefeated =
            nextEnemies[result.defeatedEnemies[result.defeatedEnemies.length - 1]] || enemyMon;
          const lastSp = CREATURES[lastDefeated.speciesId];
          const baseForint =
            battle.rewardForint ||
            (lastSp.isLegendary ? 1500 : 120 + lastDefeated.level * 45);
          soundFx.playCoin();
          setLogText(
            `${lastSp.name} legyőzve! ${notes.join(' ')} Zsákmány: +${baseForint} Ft!`
          );
          schedule(() => onBattleEnd('win', baseForint), 1400);
        } else {
          setLogText(
            'Az összes csapattársad kidőlt! Visszatámolyogtál a Blaha Lángos-Gyógyközpontba...'
          );
          schedule(() => onBattleEnd('lose', 0), 1400);
        }
        return;
      }

      if (result.snapshot.forceSwitch) {
        const reason = result.snapshot.forceSwitchReason || 'faint';
        setForcedSwitch(true);
        setForceSwitchReason(reason);
        setLogText(
          reason === 'faint'
            ? `${CREATURES[workingParty[result.snapshot.player.activePartyIndex].speciesId].name} kidőlt! Válassz másik harcost a csapatból!`
            : `Válassz új csereharcost a csapatból!${notes.length > 0 ? ` ${notes.join(' ')}` : ''}`
        );
        setMenuMode('party');
        return;
      }

      if (notes.length > 0) {
        setLogText(notes.join(' '));
        schedule(() => setMenuMode('root'), 900);
      } else {
        setMenuMode('root');
      }
    });
  };

  const handleUseMove = (choiceIndex: number) => {
    if (menuMode === 'busy' || !simRef.current) return;
    soundFx.playSelect();
    setMenuMode('busy');
    const result = simRef.current.submitPlayerMove(choiceIndex);
    finishTurnResult(result);
  };

  const calculateCatchProbability = (itemId: string): number => {
    const item = ITEMS[itemId];
    if (!item) return 0;
    if (item.guaranteedCatch) return 1;

    const hpFactor = (3 * enemyMon.maxHp - 2 * enemyMon.currentHp) / (3 * enemyMon.maxHp);
    const mult = item.catchMultiplier || 1;
    const rawScore = (enemySpecies.catchRate * mult * (0.45 + hpFactor * 0.95)) / 255;
    return Math.max(0.08, Math.min(0.96, rawScore));
  };

  const handleThrowCaptureItem = (itemId: string) => {
    if (!battle.canCatch || menuMode === 'busy') return;
    if ((inventory[itemId] || 0) <= 0) return;

    const item = ITEMS[itemId];
    onConsumeItem(itemId);
    soundFx.playThrow();
    setMenuMode('busy');
    triggerBurst(0.75, 0.44, '#f59e0b');
    setLogText(item.throwFlavor || `Odadobtad: ${item.name}!`);

    const prob = calculateCatchProbability(itemId);
    const isCaught = item.guaranteedCatch ? true : Math.random() < prob;
    const shakesBeforeBreak = isCaught ? 3 : Math.floor(Math.random() * 3) + 1;

    schedule(() => {
      setEnemyAnim('hidden');
      setCaptureVisual({ itemId, phase: 'wobble', shakes: 1 });
      soundFx.playWobble();
      setLogText(`${enemySpecies.name} szimatolja a csalit... (1. mozdulás)`);

      if (shakesBeforeBreak >= 2) {
        schedule(() => {
          setCaptureVisual({ itemId, phase: 'wobble', shakes: 2 });
          soundFx.playWobble();
          setLogText(`Már majdnem elfogadja az ajánlatot... (2. mozdulás)`);
        }, 700);
      }

      if (shakesBeforeBreak >= 3) {
        schedule(() => {
          setCaptureVisual({ itemId, phase: 'wobble', shakes: 3 });
          soundFx.playWobble();
          setLogText(`Kezet nyújt érte... (3. mozdulás)`);
        }, 1400);
      }

      const resolveDelay = shakesBeforeBreak * 700 + 350;
      schedule(() => {
        if (isCaught) {
          setCaptureVisual({ itemId, phase: 'locked', shakes: 3 });
          soundFx.playCaptureSuccess();
          triggerBurst(0.75, 0.44, '#fde047');
          const caughtInstance: CreatureInstance = {
            ...enemyMon,
            caughtWithItemId: itemId
          };
          const { updatedParty } = grantXpAndEvolve(party, activeIdx, enemyMon);
          onUpdateParty(updatedParty);
          onCatchCreature(caughtInstance);

          const enemyRarity = getEffectiveTcgRarity(enemyMon, enemySpecies);
          const enemyRarityMeta = getTcgRarityMeta(enemyRarity);
          const reverseBonus = enemyMon.isReverseHolo && enemyRarityMeta.canReverseHolo ? 45 : 0;
          const bonusFt =
            (enemySpecies.isLegendary ? 900 : 90 + enemyMon.level * 20) +
            enemyRarityMeta.catchBonusForint +
            reverseBonus;
          setLogText(
            `SIKER! ${enemyMon.isShiny ? '★ CSILLOGÓ ' : ''}${
              enemySpecies.name
            } (${formatRarityAnnouncement(
              enemyRarity,
              enemyMon.isReverseHolo
            )}) csatlakozott hozzád (${item.shortName} meggyőzte)! +${bonusFt} Ft REpont bónusz!`
          );
          schedule(() => onBattleEnd('caught', bonusFt), 1750);
        } else {
          setCaptureVisual(null);
          setEnemyAnim('idle');
          soundFx.playEscape();
          const rejectLines = [
            `"Ennyiért meg se mozdulok, főnök!" — ${enemySpecies.name} kiszabadult!`,
            `${enemySpecies.name} kevesellte a minőséget! Gyengítsd még vagy dobj komolyabb italt!`,
            `Majdnem megvolt, de ${enemySpecies.name} még egy felest követel!`
          ];
          setLogText(rejectLines[Math.floor(Math.random() * rejectLines.length)]);
          schedule(() => {
            if (simRef.current) {
              finishTurnResult(simRef.current.executeEnemyFreeTurn());
            } else {
              setMenuMode('root');
            }
          }, 950);
        }
      }, resolveDelay);
    }, 450);
  };

  const handleUseHealItem = (itemId: string, targetPartyIdx: number) => {
    if (menuMode === 'busy') return;
    const item = ITEMS[itemId];
    const target = party[targetPartyIdx];
    if (!item || !target || (inventory[itemId] || 0) <= 0) return;

    if (item.revive && target.currentHp > 0) {
      setLogText(`${CREATURES[target.speciesId].name} nincs kidőlve!`);
      return;
    }
    if (!item.revive && target.currentHp <= 0) {
      setLogText('Kidőlt harcosra Újházi Húslevest használj!');
      return;
    }
    if (target.currentHp >= target.maxHp && !item.restorePp) {
      setLogText(`${CREATURES[target.speciesId].name} már teljes életerőn van!`);
      return;
    }

    onConsumeItem(itemId);
    soundFx.playHeal();
    triggerBurst(0.24, 0.65, '#34d399');
    setMenuMode('busy');

    const nextParty = party.map((c, idx) => {
      if (idx !== targetPartyIdx) return c;
      const healedHp = item.revive
        ? c.maxHp
        : Math.min(c.maxHp, c.currentHp + (item.healAmount || 40));
      const nextMoves = item.restorePp
        ? c.moves.map((m) => ({ ...m, currentPp: MOVES[m.moveId]?.maxPp ?? 15 }))
        : c.moves;
      return { ...c, currentHp: healedHp, moves: nextMoves };
    });

    partyRef.current = nextParty;
    onUpdateParty(nextParty);
    simRef.current?.syncPlayerFromItem(targetPartyIdx, nextParty[targetPartyIdx]);
    if (simRef.current) setSimSnap(simRef.current.getSnapshot());
    setLogText(
      `${CREATURES[target.speciesId].name} elfogyasztotta: ${item.name}! Életerő feltöltve!`
    );

    schedule(() => {
      if (simRef.current) {
        finishTurnResult(simRef.current.executeEnemyFreeTurn());
      } else {
        setMenuMode('root');
      }
    }, 850);
  };

  const handleSwitchPartyMember = (newIdx: number) => {
    const candidate = party[newIdx];
    if (!candidate || candidate.currentHp <= 0 || newIdx === activeIdx || !simRef.current) return;

    const wasForced = forcedSwitch;
    if (!wasForced && simSnap.player.trapped) {
      soundFx.playEscape();
      setLogText('Csapdában vagy — nem tudsz most cserélni!');
      return;
    }

    soundFx.playSelect();
    setForcedSwitch(false);
    setForceSwitchReason(null);
    setMenuMode('busy');
    const result = simRef.current.submitPlayerSwitch(newIdx, wasForced);
    finishTurnResult(result);
  };

  const handleRun = () => {
    if (menuMode === 'busy') return;
    if (!battle.canRun) {
      soundFx.playEscape();
      setLogText('Hivatalos ellenőri intézkedés elől nem lehet elfutni!');
      return;
    }
    soundFx.playSelect();
    setMenuMode('busy');
    setLogText('Felszálltál a 4-6-os pótlóbuszra és sikeresen kereket oldottál!');
    schedule(() => onBattleEnd('run', 0), 800);
  };

  const getHpStatus = (curr: number, max: number) => {
    const pct = max > 0 ? (curr / max) * 100 : 0;
    if (pct > 52) return { pct, barClass: 'bg-emerald-500', label: 'ÉP' };
    if (pct > 22) return { pct, barClass: 'bg-amber-400', label: 'SÉRÜLT' };
    return { pct, barClass: 'bg-red-500', label: 'KRITIKUS' };
  };

  const enemyHpInfo = getHpStatus(enemyMon.currentHp, enemyMon.maxHp);
  const playerHpInfo = getHpStatus(playerMon.currentHp, playerMon.maxHp);
  const xpPct = Math.min(100, Math.round((playerMon.xp / Math.max(1, playerMon.nextLevelXp)) * 100));

  const captureItems = Object.values(ITEMS).filter((i) => i.category === 'capture');
  const healItems = Object.values(ITEMS).filter((i) => i.category === 'heal');

  const isOutdoorBattle = zoneId ? isOutdoorZone(zoneId) : ambientTheme !== 'panel';
  const battleTod = getTimeOfDayLighting(gameMinutes, season);
  const outdoorBackdropFilter = isOutdoorBattle
    ? getOutdoorBackdropFilter(battleTod)
    : undefined;
  const effectiveLightingTheme =
    isOutdoorBattle && ambientTheme === 'panel' ? 'urban' : ambientTheme;
  const battleDynamicLights =
    isOutdoorBattle && zoneId && BATTLE_OUTDOOR_LIGHTS[zoneId] && battleTod.outdoorLampFactor > 0.02
      ? BATTLE_OUTDOOR_LIGHTS[zoneId]!.map((l) => ({
          ...l,
          intensity: l.intensity * battleTod.outdoorLampFactor
        }))
      : [];
  const hasCustomBattleLamps = Boolean(isOutdoorBattle && zoneId && BATTLE_OUTDOOR_LIGHTS[zoneId]);

  return (
    <div className="w-full flex flex-col border border-slate-700/85 bg-[#0d131d] shadow-2xl overflow-hidden">
      {/* Full-Viewport HD-2D Illuminated Battle Stage */}
      <div className="relative w-full h-[calc(100vh-248px)] min-h-[380px] max-h-[700px] overflow-hidden select-none bg-[#121826]">
        {/* High-Resolution Generated HD-2D Seasonal Battle Backdrop */}
        {!bgFailed && (
          <img
            src={getBattleBackdrop(zoneId, ambientTheme, season)}
            alt="HD-2D harci helyszín"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            style={outdoorBackdropFilter ? { filter: outdoorBackdropFilter } : undefined}
            className={`absolute inset-0 w-full h-full object-cover object-bottom pixelated ${
              !isOutdoorBattle ? 'brightness-[0.94] contrast-[1.05]' : ''
            }`}
          />
        )}

        {/* Open-world twilight/night tint wash & GPU-composited daylight grading for outdoor arenas */}
        {isOutdoorBattle && (
          <>
            <AtmosphericLightingCanvas
              theme={effectiveLightingTheme}
              gameMinutes={gameMinutes}
              season={season}
              weatherId={simSnap.weather}
              layer="backdrop"
              zIndexOverride={2}
              className="absolute inset-0 w-full h-full"
            />
            <OutdoorTimeOfDayOverlay
              gameMinutes={gameMinutes}
              season={season}
              weatherId={simSnap.weather}
              mode="grade"
              className="z-[3]"
            />
          </>
        )}

        {/* Depth-of-field subtle atmospheric horizon scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/15 via-transparent to-slate-950/50 pointer-events-none z-[4]" />

        {/* Wet ground, puddles & raindrop ripple impacts strictly behind battlers */}
        {isOutdoorBattle && (
          <RainGroundOverlay
            zoneId={zoneId}
            weatherId={simSnap.weather}
            gameMinutes={gameMinutes}
            season={season}
            className="absolute inset-0 w-full h-full z-[4]"
          />
        )}

        {/* Real-Time Volumetric Lighting, Particles & Attack Shockwave VFX */}
        <AtmosphericLightingCanvas
          theme={effectiveLightingTheme}
          gameMinutes={gameMinutes}
          season={season}
          weatherId={simSnap.weather}
          playerTargetRef={playerBattleRef}
          npcTargetsRef={enemyBattleTargetsRef}
          dynamicLights={battleDynamicLights}
          disableDefaultLamps={hasCustomBattleLamps}
          burstTrigger={burstTrigger}
          className="absolute inset-0 w-full h-full z-20"
        />

        {/* Open-world GI color/bounce & viewport-anchored off-screen circular sun above sprites, below HUD */}
        {isOutdoorBattle && (
          <>
            <AtmosphericLightingCanvas
              theme={effectiveLightingTheme}
              gameMinutes={gameMinutes}
              season={season}
              weatherId={simSnap.weather}
              layer="gi_color"
              zIndexOverride={17}
              className="absolute inset-0 w-full h-full"
            />
            <AtmosphericLightingCanvas
              theme={effectiveLightingTheme}
              gameMinutes={gameMinutes}
              season={season}
              weatherId={simSnap.weather}
              layer="gi_bounce"
              zIndexOverride={18}
              className="absolute inset-0 w-full h-full"
            />
            <OutdoorTimeOfDayOverlay
              gameMinutes={gameMinutes}
              season={season}
              weatherId={simSnap.weather}
              mode="sun"
              className="z-[19]"
            />
          </>
        )}

        {/* Live Gen 9 Weather Visual Layer */}
        <WeatherOverlay
          weather={simSnap.weather}
          className="absolute inset-0 w-full h-full z-[24]"
        />

        {/* Subtle Live Gen 9 Terrain / Room Arena Tint */}
        {simSnap.terrain && (() => {
          const tMeta = getTerrainMeta(simSnap.terrain);
          if (!tMeta?.arenaTint) return null;
          return (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none z-[18]"
              style={{ background: tMeta.arenaTint }}
            />
          );
        })()}
        {simSnap.pseudoWeathers.some((pw) => pw.id === 'trickroom' || pw.id === 'magicroom' || pw.id === 'wonderroom') && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-[19]"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, transparent 46%, rgba(126, 34, 206, 0.24) 100%)'
            }}
          />
        )}

        {/* Active Field Effects (Weather, Terrain, Rooms/Gravity/Sports, Side Conditions) */}
        {(simSnap.weatherLabel ||
          simSnap.terrainLabel ||
          simSnap.pseudoWeathers.length > 0 ||
          simSnap.enemy.sideConditionItems.length > 0 ||
          simSnap.player.sideConditionItems.length > 0) && (
          <div className="absolute right-3 sm:right-5 top-3 sm:top-5 z-30 flex flex-col items-end gap-1 max-w-[300px]">
            {simSnap.weatherLabel && (() => {
              const wMeta = getWeatherMeta(simSnap.weather);
              const WeatherIcon =
                wMeta.icon === 'sun'
                  ? Sun
                  : wMeta.icon === 'rain'
                  ? CloudRain
                  : wMeta.icon === 'sand'
                  ? Wind
                  : Snowflake;
              return (
                <div
                  title={wMeta.description}
                  className={`border px-2.5 py-1.5 shadow-lg backdrop-blur-sm text-right ${wMeta.badgeClass}`}
                >
                  <div className="flex items-center justify-end gap-1.5 text-[12px] font-bold leading-tight">
                    <WeatherIcon className="w-4 h-4 shrink-0" />
                    <span>{simSnap.weatherLabel}</span>
                    <span className="font-mono-num text-[11px] font-normal opacity-85">
                      {simSnap.weatherTurns > 0 ? `(${simSnap.weatherTurns} kör)` : '(Állandó)'}
                    </span>
                  </div>
                  <div className="text-[10px] leading-tight opacity-85 mt-0.5">
                    {wMeta.shortEffects}
                  </div>
                </div>
              );
            })()}
            {simSnap.terrainLabel && (() => {
              const tMeta = getTerrainMeta(simSnap.terrain);
              return (
                <div
                  title={tMeta?.description}
                  className={`border px-2.5 py-1 shadow-lg backdrop-blur-sm text-right ${
                    tMeta?.badgeClass || 'bg-slate-950/85 border-emerald-400/70 text-emerald-200'
                  }`}
                >
                  <div className="flex items-center justify-end gap-1.5 text-[11px] font-bold leading-tight">
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <span>{tMeta?.label || simSnap.terrainLabel}</span>
                    {simSnap.terrainTurns > 0 && (
                      <span className="font-mono-num text-[10px] font-normal opacity-85">
                        ({simSnap.terrainTurns} kör)
                      </span>
                    )}
                  </div>
                  {tMeta?.shortEffects && (
                    <div className="text-[9.5px] leading-tight opacity-85 mt-0.5">
                      {tMeta.shortEffects}
                    </div>
                  )}
                </div>
              );
            })()}
            {simSnap.pseudoWeathers.map((pw) => {
              const pwMeta = getPseudoWeatherMeta(pw.id);
              return (
                <div
                  key={pw.id}
                  title={pwMeta?.description}
                  className={`border px-2.5 py-1 shadow-lg backdrop-blur-sm text-right ${
                    pwMeta?.badgeClass || 'bg-slate-950/85 border-purple-400/70 text-purple-200'
                  }`}
                >
                  <div className="flex items-center justify-end gap-1.5 text-[11px] font-bold leading-tight">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>{pwMeta?.label || pw.label}</span>
                    {pw.turns > 0 && (
                      <span className="font-mono-num text-[10px] font-normal opacity-85">
                        ({pw.turns} kör)
                      </span>
                    )}
                  </div>
                  {pwMeta?.shortEffects && (
                    <div className="text-[9.5px] leading-tight opacity-85 mt-0.5">
                      {pwMeta.shortEffects}
                    </div>
                  )}
                </div>
              );
            })}
            {simSnap.enemy.sideConditionItems.length > 0 && (
              <div className="bg-slate-950/88 border border-rose-400/65 px-2 py-1 text-[10px] font-medium text-rose-200 shadow text-right flex flex-wrap justify-end gap-x-1.5 gap-y-0.5">
                <span className="text-rose-300/80 font-semibold">Ellenfél:</span>
                {simSnap.enemy.sideConditionItems.map((sc) => {
                  const scMeta = getSideConditionMeta(sc.id);
                  return (
                    <span key={sc.id} title={scMeta?.description}>
                      {sc.label}
                      {sc.layers > 1 ? ` ×${sc.layers}` : ''}
                      {sc.turns > 0 ? ` (${sc.turns}k)` : ''}
                    </span>
                  );
                })}
              </div>
            )}
            {simSnap.player.sideConditionItems.length > 0 && (
              <div className="bg-slate-950/88 border border-sky-400/65 px-2 py-1 text-[10px] font-medium text-sky-200 shadow text-right flex flex-wrap justify-end gap-x-1.5 gap-y-0.5">
                <span className="text-sky-300/80 font-semibold">Csapat:</span>
                {simSnap.player.sideConditionItems.map((sc) => {
                  const scMeta = getSideConditionMeta(sc.id);
                  return (
                    <span key={sc.id} title={scMeta?.description}>
                      {sc.label}
                      {sc.layers > 1 ? ` ×${sc.layers}` : ''}
                      {sc.turns > 0 ? ` (${sc.turns}k)` : ''}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ENEMY HUD (Top-Left, HD-2D Frosted Dark-Gold Card) */}
        <div className="relative z-30 m-3 sm:m-5 w-[258px] sm:w-[308px] bg-slate-950/92 text-slate-100 border border-amber-300/45 p-3 shadow-xl">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-pixel text-sm sm:text-base font-bold text-amber-200 truncate">
                {enemySpecies.name}
              </span>
              {simSnap.enemy.status && STATUS_LABELS[simSnap.enemy.status] && (
                <span
                  className={`px-1.5 py-0.5 text-[9px] font-bold border shrink-0 ${STATUS_LABELS[simSnap.enemy.status].colorClass}`}
                >
                  {STATUS_LABELS[simSnap.enemy.status].short}
                </span>
              )}
            </div>
            <span className="font-mono-num text-xs font-bold text-slate-300 shrink-0">
              Lv.{enemyMon.level}
            </span>
          </div>
          <div className="flex items-center flex-wrap gap-1.5 text-[11px] text-slate-300 mt-1">
            <DualTypeBadges
              primary={enemySpecies.type}
              secondary={enemySpecies.secondaryType}
              size="xs"
            />
            <RarityBadge
              rarity={getEffectiveTcgRarity(enemyMon, enemySpecies)}
              isReverseHolo={enemyMon.isReverseHolo}
              compact
            />
            {enemySpecies.isLegendary && (
              <span className="font-semibold text-purple-300">· Kriptid</span>
            )}
            {enemyMon.isShiny && (
              <span className="font-bold text-amber-300">· ★ Shiny</span>
            )}
            {csovidex[enemyMon.speciesId]?.caught && (
              <span className="font-semibold text-emerald-300">· [Befogva]</span>
            )}
            {renderActiveStages(simSnap.enemy.boosts)}
          </div>
          {simSnap.enemy.volatiles.length > 0 && (
            <div className="text-[10px] text-fuchsia-300/90 mt-0.5 truncate">
              {simSnap.enemy.volatiles.join(' · ')}
            </div>
          )}
          {getAbility(enemyMon.abilityId) && (
            <div className="text-[10px] text-amber-200/80 mt-0.5 truncate" title={getAbility(enemyMon.abilityId)?.description}>
              Képesség: <span className="font-semibold">{getAbility(enemyMon.abilityId)?.name}</span>
              {enemyMon.isHiddenAbility ? ' (Rejtett)' : ''}
            </div>
          )}
          <div className="mt-2">
            <div className="h-2.5 w-full bg-slate-800 border border-slate-600 overflow-hidden">
              <div
                className={`h-full transition-transform duration-200 origin-left ${enemyHpInfo.barClass}`}
                style={{ transform: `scaleX(${Math.max(0, enemyHpInfo.pct) / 100})` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono-num text-slate-200 mt-1">
              <span>{enemyHpInfo.label}</span>
              <span>
                HP {enemyMon.currentHp}/{enemyMon.maxHp}
              </span>
            </div>
          </div>
        </div>

        {/* ENEMY SPRITE & GROUNDED LIGHTING PAD (Mid-Right) */}
        <div className="absolute right-[14%] sm:right-[20%] lg:right-[24%] bottom-[27%] sm:bottom-[29%] flex flex-col items-center z-10">
          <div className="relative flex items-end justify-center z-10">
            {enemyAnim !== 'hidden' && (
              <div
                ref={(el) => {
                  if (el) enemyBattleTargetsRef.current.enemy = el;
                  else delete enemyBattleTargetsRef.current.enemy;
                }}
                className={
                  enemyAnim === 'lunge'
                    ? 'animate-lunge-left'
                    : enemyAnim === 'hit'
                    ? 'animate-hit brightness-150'
                    : ''
                }
              >
                <CreatureSprite
                  speciesId={enemyMon.speciesId}
                  isShiny={enemyMon.isShiny}
                  rarity={getEffectiveTcgRarity(enemyMon, enemySpecies)}
                  isReverseHolo={enemyMon.isReverseHolo}
                  size={256}
                  flipX={true}
                  animState={enemyAnim}
                  className="!w-[196px] !h-[196px] sm:!w-[236px] sm:!h-[236px] lg:!w-[264px] lg:!h-[264px]"
                  rimTheme={ambientTheme}
                  gameMinutes={gameMinutes}
                  season={season}
                  applyWorldLighting
                />
              </div>
            )}

            {captureVisual && (
              <div
                className={`mb-4 flex flex-col items-center ${
                  captureVisual.phase === 'wobble' ? 'animate-wobble' : ''
                }`}
              >
                <BaitItemSprite itemId={captureVisual.itemId} size={68} />
                {captureVisual.phase === 'locked' && (
                  <span className="font-pixel text-xs text-amber-200 bg-slate-950/90 px-2.5 py-0.5 border border-amber-300 mt-2 shadow-lg">
                    ★ BEFOGVA! ★
                  </span>
                )}
              </div>
            )}
          </div>
          {/* Soft ambient ground contact light shadow */}
          <div
            className="w-44 h-7 rounded-full -mt-6 pointer-events-none"
            style={{
              background: enemyMon.isShiny
                ? 'radial-gradient(ellipse at center, rgba(250,204,21,0.45) 0%, rgba(10,14,24,0.65) 55%, transparent 78%)'
                : `radial-gradient(ellipse at center, ${getTcgRarityMeta(getEffectiveTcgRarity(enemyMon, enemySpecies)).groundGlow} 0%, rgba(6,10,18,0.68) 55%, transparent 78%)`
            }}
          />
        </div>

        {/* PLAYER SPRITE & GROUNDED LIGHTING PAD (Bottom-Left) */}
        <div className="absolute left-[10%] sm:left-[15%] lg:left-[19%] bottom-[6%] sm:bottom-[8%] flex flex-col items-center z-10">
          <div className="relative flex items-end justify-center z-10">
            <div
              ref={playerBattleRef}
              className={
                playerAnim === 'lunge'
                  ? 'animate-lunge-right'
                  : playerAnim === 'hit'
                  ? 'animate-hit brightness-150'
                  : ''
              }
            >
              <CreatureSprite
                speciesId={playerMon.speciesId}
                isShiny={playerMon.isShiny}
                rarity={getEffectiveTcgRarity(playerMon, playerSpecies)}
                isReverseHolo={playerMon.isReverseHolo}
                size={256}
                animState={playerAnim}
                className="!w-[208px] !h-[208px] sm:!w-[248px] sm:!h-[248px] lg:!w-[278px] lg:!h-[278px]"
                rimTheme={ambientTheme}
                gameMinutes={gameMinutes}
                season={season}
                applyWorldLighting
              />
            </div>
          </div>
          <div
            className="w-48 sm:w-56 h-7 rounded-full -mt-5 pointer-events-none"
            style={{
              background: playerMon.isShiny
                ? 'radial-gradient(ellipse at center, rgba(250,204,21,0.45) 0%, rgba(10,14,24,0.7) 58%, transparent 80%)'
                : `radial-gradient(ellipse at center, ${getTcgRarityMeta(getEffectiveTcgRarity(playerMon, playerSpecies)).groundGlow} 0%, rgba(6,10,18,0.74) 58%, transparent 80%)`
            }}
          />
        </div>

        {/* PLAYER HUD (Bottom-Right, HD-2D Frosted Dark-Gold Card) */}
        <div className="absolute right-3 sm:right-5 bottom-3 sm:bottom-4 z-30 w-[252px] sm:w-[292px] bg-slate-950/92 text-slate-100 border border-amber-300/45 p-2.5 sm:p-3 shadow-xl">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-pixel text-sm sm:text-base font-bold text-amber-200 truncate">
                {playerSpecies.name}
              </span>
              {simSnap.player.status && STATUS_LABELS[simSnap.player.status] && (
                <span
                  className={`px-1.5 py-0.5 text-[9px] font-bold border shrink-0 ${STATUS_LABELS[simSnap.player.status].colorClass}`}
                >
                  {STATUS_LABELS[simSnap.player.status].short}
                </span>
              )}
            </div>
            <span className="font-mono-num text-xs font-bold text-slate-300 shrink-0">
              Lv.{playerMon.level}
            </span>
          </div>
          <div className="flex items-center flex-wrap gap-1.5 text-[11px] text-slate-300 mt-1">
            <DualTypeBadges
              primary={playerSpecies.type}
              secondary={playerSpecies.secondaryType}
              size="xs"
            />
            <RarityBadge
              rarity={getEffectiveTcgRarity(playerMon, playerSpecies)}
              isReverseHolo={playerMon.isReverseHolo}
              compact
            />
            {playerMon.isShiny && (
              <span className="font-bold text-amber-300">· ★ Shiny</span>
            )}
            {renderActiveStages(simSnap.player.boosts)}
          </div>
          {simSnap.player.volatiles.length > 0 && (
            <div className="text-[10px] text-fuchsia-300/90 mt-0.5 truncate">
              {simSnap.player.volatiles.join(' · ')}
            </div>
          )}
          {getAbility(playerMon.abilityId) && (
            <div className="text-[10px] text-amber-200/80 mt-0.5 truncate" title={getAbility(playerMon.abilityId)?.description}>
              Képesség: <span className="font-semibold">{getAbility(playerMon.abilityId)?.name}</span>
              {playerMon.isHiddenAbility ? ' (Rejtett)' : ''}
            </div>
          )}

          <div className="mt-2">
            <div className="h-2.5 w-full bg-slate-800 border border-slate-600 overflow-hidden">
              <div
                className={`h-full transition-transform duration-200 origin-left ${playerHpInfo.barClass}`}
                style={{ transform: `scaleX(${Math.max(0, playerHpInfo.pct) / 100})` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono-num text-slate-200 mt-1">
              <span>{playerHpInfo.label}</span>
              <span>
                HP {playerMon.currentHp}/{playerMon.maxHp}
              </span>
            </div>
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <span className="font-pixel text-[10px] text-sky-300">TP</span>
            <div className="h-1.5 flex-1 bg-slate-800 border border-slate-700 overflow-hidden">
              <div
                className="h-full bg-sky-400 transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${xpPct / 100})` }}
              />
            </div>
          </div>
        </div>
        {/* Optional In-Battle 18×18 Type Chart Modal */}
        {showTypeChart && (
          <div className="absolute inset-3 sm:inset-5 z-50 bg-[#0d131d]/97 border-2 border-amber-400/90 p-3.5 sm:p-4 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between gap-2 pb-2 mb-3 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <span className="font-pixel text-sm sm:text-base text-amber-300">
                  18 Típus Hatékonysági Táblázat
                </span>
                <span className="hidden sm:inline text-xs text-slate-400">
                  (Ellenfél: {enemySpecies.name})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowTypeChart(false)}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 text-xs font-semibold"
              >
                Bezár
              </button>
            </div>
            <TypeChartView compact initialType={enemySpecies.type} />
          </div>
        )}

        {/* Optional In-Battle Showdown Engine (@pkmn/sim) Log & Protocol Inspector */}
        {showEngineLog && (
          <div className="absolute inset-3 sm:inset-5 z-50 bg-[#0b1019]/97 border-2 border-emerald-400/80 p-3.5 sm:p-4 flex flex-col overflow-hidden shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2.5 border-b border-slate-700">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-pixel text-sm sm:text-base text-emerald-300">
                  Showdown Engine (@pkmn/sim)
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono-num bg-emerald-950/90 border border-emerald-500/60 text-emerald-200">
                  {simSnap.formatId} · Kör {simSnap.turn} · {simSnap.ended ? 'Vége' : 'Aktív'}
                </span>
                <span className="hidden md:inline text-[10px] font-mono-num text-slate-400">
                  P1: {simSnap.lastP1Choice || '—'} | P2: {simSnap.lastP2Choice || '—'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEngineLogTab('events')}
                  className={`px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                    engineLogTab === 'events'
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-slate-800 text-slate-300 border-slate-600 hover:bg-slate-700'
                  }`}
                >
                  Harcnapló ({battleHistory.length})
                </button>
                <button
                  type="button"
                  onClick={() => setEngineLogTab('protocol')}
                  className={`px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                    engineLogTab === 'protocol'
                      ? 'bg-emerald-500 text-slate-950 border-emerald-200'
                      : 'bg-slate-800 text-slate-300 border-slate-600 hover:bg-slate-700'
                  }`}
                >
                  Protokoll ({rawProtocolLog.length})
                </button>
                {engineLogTab === 'protocol' && (
                  <button
                    type="button"
                    onClick={() => {
                      const text = rawProtocolLog.join('\n');
                      navigator.clipboard?.writeText(text).then(() => {
                        setCopiedProtocol(true);
                        schedule(() => setCopiedProtocol(false), 1400);
                      }).catch(() => {});
                    }}
                    className="px-2 py-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-600"
                  >
                    {copiedProtocol ? 'Másolva!' : 'Másolás'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowEngineLog(false)}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 text-xs font-semibold"
                >
                  Bezár
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-300 pb-2 mb-2 border-b border-slate-800 font-mono-num">
              <span>
                Időjárás: <strong className="text-amber-200">{simSnap.weatherLabel || 'Tiszta'}</strong>
              </span>
              <span>
                Terep: <strong className="text-emerald-200">{simSnap.terrainLabel || 'Alap'}</strong>
              </span>
              <span>
                Csavaros Tér: <strong className="text-purple-200">{simSnap.trickRoom ? 'AKTÍV' : 'Ki'}</strong>
              </span>
              <span>
                P1 HP: <strong className="text-sky-300">{simSnap.player.hp}/{simSnap.player.maxHp}</strong>
              </span>
              <span>
                P2 HP: <strong className="text-rose-300">{simSnap.enemy.hp}/{simSnap.enemy.maxHp}</strong>
              </span>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-1 font-mono-num text-[11px]">
              {engineLogTab === 'events' ? (
                battleHistory.length === 0 ? (
                  <p className="text-slate-400 py-4">Még nincs rögzített esemény ebben a csatában.</p>
                ) : (
                  battleHistory.map((entry, idx) => (
                    <div
                      key={idx}
                      className={`px-2 py-1 border-l-2 ${
                        entry.kind === 'meta'
                          ? 'bg-emerald-950/35 border-emerald-400 text-emerald-200'
                          : entry.kind === 'choice'
                          ? 'bg-slate-800/65 border-amber-400 text-amber-200 mt-2'
                          : 'bg-slate-900/65 border-slate-600 text-slate-100'
                      }`}
                    >
                      <span className="text-slate-400 mr-2">[K{entry.turn}]</span>
                      <span className="font-sans">{entry.text}</span>
                    </div>
                  ))
                )
              ) : (
                rawProtocolLog.map((line, idx) => {
                  const colorClass = line.startsWith('|turn|')
                    ? 'text-amber-300 font-bold bg-amber-950/30'
                    : line.startsWith('|move|')
                    ? 'text-sky-300'
                    : line.startsWith('|-damage|') || line.startsWith('|faint|')
                    ? 'text-rose-300'
                    : line.startsWith('|-heal|')
                    ? 'text-emerald-300'
                    : line.startsWith('|-supereffective|')
                    ? 'text-lime-300 font-semibold'
                    : line.startsWith('|-boost|') || line.startsWith('|-unboost|') || line.startsWith('|-status|')
                    ? 'text-fuchsia-300'
                    : line.startsWith('|switch|') || line.startsWith('|drag|')
                    ? 'text-cyan-200'
                    : 'text-slate-400';
                  return (
                    <div key={idx} className={`px-1.5 py-0.5 whitespace-pre-wrap break-all ${colorClass}`}>
                      {line}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Command & Dialogue Console */}
      <div className="border-t border-slate-700/85 bg-[#111722] p-3 sm:p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 min-h-[164px]">
        {/* Left Dialogue Box */}
        <div className="md:col-span-6 bg-[#f6f1e4] text-slate-900 border-2 border-amber-400/90 p-3.5 flex flex-col justify-between shadow-inner">
          <p className="font-pixel text-sm sm:text-base leading-relaxed">{logText}</p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-2 border-t border-slate-300 mt-2">
            <span className="flex flex-wrap items-center gap-1.5">
              <span>
                {battle.kind === 'trainer'
                  ? `Edző párbaj (${enemyTeam.filter((e) => e.currentHp > 0).length} maradt)`
                  : battle.kind === 'cryptid'
                  ? 'Legendás Kriptid csata'
                  : 'Vad összecsapás'}
              </span>
              <span className="px-1.5 py-0.5 bg-slate-900/90 text-emerald-300 font-mono-num text-[10px] font-bold">
                Kör {simSnap.turn} · @pkmn/sim
              </span>
              {battle.canCatch && (
                <span className="font-semibold text-amber-800">· Befogható!</span>
              )}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                title="Harc animáció sebessége"
                onClick={() =>
                  setSpeedMode((prev) =>
                    prev === '1x' ? '2x' : prev === '2x' ? 'instant' : '1x'
                  )
                }
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-sky-200 font-mono-num text-[11px] font-bold transition-colors whitespace-nowrap"
              >
                {speedMode === '1x' ? '1×' : speedMode === '2x' ? '2×' : 'Azonnal'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowTypeChart(false);
                  setShowEngineLog((v) => !v);
                }}
                className="px-2.5 py-1 bg-emerald-900 hover:bg-emerald-800 text-emerald-100 font-pixel text-[11px] font-bold transition-colors whitespace-nowrap"
              >
                {showEngineLog ? 'Napló bezár' : 'Showdown Napló'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowEngineLog(false);
                  setShowTypeChart((v) => !v);
                }}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-[11px] font-bold transition-colors whitespace-nowrap"
              >
                {showTypeChart ? 'Tábla bezár' : 'Típustábla'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Action Menu */}
        <div className="md:col-span-6 bg-[#161e2b] border border-slate-700 p-2.5 flex flex-col justify-center">
          {menuMode === 'root' && (
            <div className="grid grid-cols-2 gap-2.5 h-full">
              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  setMenuMode('fight');
                }}
                className="min-h-[56px] px-4 py-2.5 bg-red-700 hover:bg-red-600 text-white font-pixel text-base border border-red-400 transition-colors text-left flex flex-col justify-center whitespace-nowrap"
              >
                <span>HARC</span>
                <span className="font-sans text-[11px] text-red-100 font-normal">
                  4 támadás
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  setMenuMode(battle.canCatch ? 'bag_capture' : 'bag_heal');
                }}
                className="min-h-[56px] px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-base border border-amber-200 transition-colors text-left flex flex-col justify-center whitespace-nowrap"
              >
                <span>SZATYOR</span>
                <span className="font-sans text-[11px] text-slate-900 font-semibold">
                  Befogás &amp; Étel
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  setMenuMode('party');
                }}
                className="min-h-[56px] px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white font-pixel text-base border border-emerald-400 transition-colors text-left flex flex-col justify-center whitespace-nowrap"
              >
                <span>CSAPAT</span>
                <span className="font-sans text-[11px] text-emerald-100 font-normal">
                  Csere ({party.filter((c) => c.currentHp > 0).length}/{party.length})
                </span>
              </button>

              <button
                type="button"
                onClick={handleRun}
                className="min-h-[56px] px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-100 font-pixel text-base border border-slate-500 transition-colors text-left flex flex-col justify-center whitespace-nowrap"
              >
                <span>FUTÁS</span>
                <span className="font-sans text-[11px] text-slate-300 font-normal">
                  {battle.canRun ? 'Pótlóbuszra fel' : 'Nem lehetséges'}
                </span>
              </button>
            </div>
          )}

          {menuMode === 'fight' && (
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {simSnap.moveOptions.map((opt) => {
                  const move = MOVES[opt.moveId];
                  const weatherImpact =
                    opt.isRecharge || opt.isStruggle
                      ? null
                      : getMoveWeatherImpact(
                          opt.sdMoveId,
                          simSnap.weather,
                          opt.type,
                          opt.category,
                          opt.power
                        );
                  const fieldImpact =
                    opt.isRecharge || opt.isStruggle
                      ? null
                      : getMoveFieldEffectImpact(
                          opt.sdMoveId,
                          simSnap.terrain,
                          simSnap.pseudoWeathers.map((pw) => pw.id),
                          opt.type,
                          opt.category,
                          opt.power
                        );
                  const effectiveType =
                    weatherImpact?.dynamicType ?? fieldImpact?.dynamicType ?? opt.type;
                  const effectivePower =
                    weatherImpact?.dynamicPower ?? fieldImpact?.dynamicPower ?? opt.power;
                  const effectiveAcc =
                    weatherImpact?.dynamicAccuracy !== undefined
                      ? weatherImpact.dynamicAccuracy
                      : opt.accuracy;
                  const eff =
                    effectivePower > 0
                      ? getTypeEffectiveness(
                          effectiveType,
                          enemySpecies.type,
                          enemySpecies.secondaryType
                        )
                      : 1;
                  const effectTags = move ? getMoveEffectTags(move) : [];
                  return (
                    <button
                      key={`${opt.sdMoveId}-${opt.choiceIndex}`}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => handleUseMove(opt.choiceIndex)}
                      className="px-3 py-2 bg-slate-800/90 hover:bg-slate-700 disabled:opacity-40 border border-slate-600 text-left transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-pixel text-xs sm:text-sm text-amber-300 truncate">
                          {opt.name}
                        </span>
                        <span className="font-mono-num text-[11px] text-slate-300 shrink-0">
                          {opt.isRecharge || opt.isStruggle ? '—' : `${opt.pp}/${opt.maxPp}`}
                        </span>
                      </div>
                      <div className="flex items-center flex-wrap gap-1.5 text-[11px] text-slate-400 mt-1">
                        <TypeBadge type={effectiveType} size="xs" />
                        {opt.isRecharge ? (
                          <span className="text-amber-300">1 kör újratöltés</span>
                        ) : opt.isStruggle ? (
                          <span className="text-rose-300">Nincs PP — kényszercsapás</span>
                        ) : (
                          <>
                            <span
                              className={
                                weatherImpact?.dynamicPower || fieldImpact?.dynamicPower
                                  ? 'text-emerald-300 font-semibold'
                                  : 'text-slate-300'
                              }
                            >
                              {opt.category === 'status'
                                ? 'Státusz'
                                : opt.category === 'special'
                                ? `Spec ${effectivePower}`
                                : effectivePower > 0
                                ? `Fiz ${effectivePower}`
                                : 'Gyógyít'}
                            </span>
                            <span
                              className={`font-mono-num text-[10px] ${
                                weatherImpact?.dynamicAccuracy === true
                                  ? 'text-emerald-300 font-bold'
                                  : weatherImpact?.dynamicAccuracy === 50
                                  ? 'text-rose-300 font-bold'
                                  : 'text-slate-400'
                              }`}
                            >
                              {effectiveAcc === true ? '100%' : `${effectiveAcc}%`}
                            </span>
                            {effectivePower > 0 && eff !== 1 && (
                              <span
                                className={`font-mono-num font-bold ${
                                  eff === 0
                                    ? 'text-rose-400'
                                    : eff > 1
                                    ? 'text-emerald-400'
                                    : 'text-amber-300'
                                }`}
                              >
                                {eff === 0 ? '0× (Hatástalan)' : `${formatMultiplier(eff)}`}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                      {(weatherImpact || fieldImpact) && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {weatherImpact && (
                            <span
                              title={weatherImpact.tooltip}
                              className={`text-[10px] font-semibold px-1.5 py-0.5 border ${
                                weatherImpact.tone === 'buff'
                                  ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200'
                                  : weatherImpact.tone === 'nerf'
                                  ? 'bg-rose-950/80 border-rose-400/60 text-rose-200'
                                  : weatherImpact.tone === 'setter'
                                  ? 'bg-amber-950/80 border-amber-400/60 text-amber-200'
                                  : 'bg-sky-950/80 border-sky-400/60 text-sky-200'
                              }`}
                            >
                              {weatherImpact.shortTag}
                            </span>
                          )}
                          {fieldImpact && (
                            <span
                              title={fieldImpact.tooltip}
                              className={`text-[10px] font-semibold px-1.5 py-0.5 border ${
                                fieldImpact.tone === 'buff'
                                  ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200'
                                  : fieldImpact.tone === 'nerf'
                                  ? 'bg-rose-950/80 border-rose-400/60 text-rose-200'
                                  : fieldImpact.tone === 'setter'
                                  ? 'bg-purple-950/80 border-purple-400/60 text-purple-200'
                                  : 'bg-sky-950/80 border-sky-400/60 text-sky-200'
                              }`}
                            >
                              {fieldImpact.shortTag}
                            </span>
                          )}
                        </div>
                      )}
                      {move && (
                        <p className="mt-1 text-[11px] leading-snug text-slate-300/90 line-clamp-2">
                          {move.description}
                        </p>
                      )}
                      {effectTags.length > 0 && (
                        <div className="mt-1 text-[10px] font-medium text-sky-300/90">
                          {effectTags.join(' · ')}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setMenuMode('root')}
                className="self-end px-3 py-1 text-xs font-medium text-slate-300 hover:text-white underline whitespace-nowrap"
              >
                Vissza a menübe
              </button>
            </div>
          )}

          {(menuMode === 'bag_capture' || menuMode === 'bag_heal') && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMenuMode('bag_capture')}
                    className={`px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      menuMode === 'bag_capture'
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Befogó Csalik
                  </button>
                  <button
                    type="button"
                    onClick={() => setMenuMode('bag_heal')}
                    className={`px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      menuMode === 'bag_heal'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Étel &amp; Gyógyítás
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuMode('root')}
                  className="text-xs text-slate-300 hover:text-white underline whitespace-nowrap"
                >
                  Vissza
                </button>
              </div>

              {menuMode === 'bag_capture' ? (
                !battle.canCatch ? (
                  <p className="text-xs text-slate-300 py-4">
                    Edző csapattársát nem lehet befogni — csak vad lényeket és Kriptideket!
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[126px] overflow-y-auto pr-1">
                    {captureItems.map((item) => {
                      const qty = inventory[item.id] || 0;
                      const estPct = Math.round(calculateCatchProbability(item.id) * 100);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={qty <= 0}
                          onClick={() => handleThrowCaptureItem(item.id)}
                          className="flex items-center gap-2 p-2 bg-slate-800/90 hover:bg-slate-700 disabled:opacity-35 border border-slate-600 text-left transition-colors"
                        >
                          <BaitItemSprite itemId={item.id} size={28} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-semibold text-amber-200 truncate">
                                {item.shortName}
                              </span>
                              <span className="font-mono-num text-xs text-white shrink-0">
                                x{qty}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Esély most:{' '}
                              <span className="text-emerald-400 font-mono-num">{estPct}%</span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[126px] overflow-y-auto pr-1">
                  {healItems.map((item) => {
                    const qty = inventory[item.id] || 0;
                    const targetIdx = item.revive
                      ? party.findIndex((c) => c.currentHp <= 0)
                      : activeIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={qty <= 0 || targetIdx === -1}
                        onClick={() => handleUseHealItem(item.id, targetIdx)}
                        className="flex items-center gap-2 p-2 bg-slate-800/90 hover:bg-slate-700 disabled:opacity-35 border border-slate-600 text-left transition-colors"
                      >
                        <BaitItemSprite itemId={item.id} size={28} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-emerald-200 truncate">
                              {item.shortName}
                            </span>
                            <span className="font-mono-num text-xs text-white shrink-0">
                              x{qty}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {item.revive ? 'Első kidőlt társra' : `Aktív: ${playerSpecies.name}`}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {menuMode === 'party' && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between border-b border-slate-700 pb-1">
                <span className="text-xs font-semibold text-slate-200">
                  {forcedSwitch
                    ? forceSwitchReason === 'pivot'
                      ? 'Válassz új csereharcost!'
                      : 'Válassz új harcost!'
                    : simSnap.player.trapped
                    ? 'Csapdában — csere letiltva'
                    : 'Csapattag becserélése'}
                </span>
                {!forcedSwitch && (
                  <button
                    type="button"
                    onClick={() => setMenuMode('root')}
                    className="text-xs text-slate-300 hover:text-white underline whitespace-nowrap"
                  >
                    Vissza
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[126px] overflow-y-auto pr-1">
                {party.map((member, idx) => {
                  const sp = CREATURES[member.speciesId];
                  const isCurrent = idx === activeIdx;
                  const fainted = member.currentHp <= 0;
                  const rowStatus = simSnap.player.teamHp.find((r) => r.origIndex === idx)?.status;
                  return (
                    <button
                      key={member.uid}
                      type="button"
                      disabled={isCurrent || fainted || (!forcedSwitch && simSnap.player.trapped)}
                      onClick={() => handleSwitchPartyMember(idx)}
                      className="flex items-center gap-2 p-1.5 bg-slate-800/90 hover:bg-slate-700 disabled:opacity-40 border border-slate-600 text-left transition-colors"
                    >
                      <CreatureSprite
                        speciesId={member.speciesId}
                        isShiny={member.isShiny}
                        rarity={getEffectiveTcgRarity(member, sp)}
                        isReverseHolo={member.isReverseHolo}
                        size={36}
                        showSparkles={false}
                        rimTheme={ambientTheme}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between text-xs gap-1">
                          <span className="font-semibold text-white truncate inline-flex items-center gap-1">
                            {member.isShiny ? '★ ' : ''}
                            <span>{sp.name}</span>
                            <RaritySymbol
                              rarity={getEffectiveTcgRarity(member, sp)}
                              isReverseHolo={member.isReverseHolo}
                              size="xs"
                            />
                          </span>
                          <span className="font-mono-num text-[11px] text-slate-300 shrink-0">
                            Lv.{member.level}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono-num text-slate-400">
                          HP {member.currentHp}/{member.maxHp}{' '}
                          {isCurrent ? '· Pályán' : fainted ? '· Kidőlt' : ''}
                          {!fainted && rowStatus && STATUS_LABELS[rowStatus]
                            ? ` · ${STATUS_LABELS[rowStatus].short}`
                            : ''}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {menuMode === 'busy' && (
            <div className="flex items-center justify-center h-full text-xs font-pixel text-amber-300 tracking-wide">
              Kör folyamatban...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
