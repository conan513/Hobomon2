import React, { useEffect, useRef, useState } from 'react';
import { CREATURES } from '../data/creatures';
import { ITEMS } from '../data/items';
import { getNewlyLearnedMoves } from '../data/learnsets';
import { MOVES, TYPE_META, getMoveEffectTags, getTypeEffectiveness } from '../data/moves';
import {
  addEvs,
  computeAllStats,
  computeEffectiveBattleStat,
  ensureCreatureStats,
  getEffectiveNatureId,
  getEmptyBattleStages,
  getEvYield,
  isSpecialMoveType,
  shiftBattleStage
} from '../data/statsAndNatures';
import { formatMultiplier } from '../data/types';
import {
  BattleContext,
  BattleStatStages,
  CreatureInstance,
  CsovidexRecord,
  Gen6BattleStageKey
} from '../types/game';
import { BATTLE_BACKDROPS } from '../utils/hdAssets';
import { soundFx } from '../utils/sound';
import { AtmosphericLightingCanvas } from './AtmosphericLightingCanvas';
import { BaitItemSprite, CreatureSprite } from './PixelSprites';
import { DualTypeBadges, TypeBadge } from './TypeBadge';
import { DEFAULT_SEASON, SEASONS, SeasonId, START_GAME_MINUTES } from '../utils/timeOfDay';
import { TypeChartView } from './TypeChartView';

interface BattleArenaProps {
  battle: BattleContext;
  ambientTheme: 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';
  gameMinutes?: number;
  season?: SeasonId;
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
  gameMinutes = START_GAME_MINUTES,
  season = DEFAULT_SEASON,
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

  const [playerStages, setPlayerStages] = useState<BattleStatStages>(getEmptyBattleStages());
  const [enemyStages, setEnemyStages] = useState<BattleStatStages>(getEmptyBattleStages());
  const [activeFieldEffect, setActiveFieldEffect] = useState<string | null>(null);

  const [menuMode, setMenuMode] = useState<MenuMode>('root');
  const [forcedSwitch, setForcedSwitch] = useState<boolean>(false);
  const [logText, setLogText] = useState<string>('');
  const [bgFailed, setBgFailed] = useState<boolean>(false);
  const [showTypeChart, setShowTypeChart] = useState<boolean>(false);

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
    const shinyPrefix = enemyMon.isShiny ? '★ RITKA CSILLOGÓ (SHINY) ' : '';
    if (battle.kind === 'trainer') {
      setLogText(
        `${battle.trainerName} kihívott párbajra! Pályára lépett: ${shinyPrefix}${enemySpecies.name} (Lv. ${enemyMon.level})!`
      );
    } else if (battle.kind === 'cryptid') {
      setLogText(
        `LEGENDÁS MAGYAR KRIPTID! Felbukkant ${shinyPrefix}${enemySpecies.name} (Lv. ${enemyMon.level})!`
      );
      triggerBurst(0.75, 0.44, '#c084fc');
    } else {
      setLogText(
        `Az árnyékból előugrott egy vad ${shinyPrefix}${enemySpecies.name} (Lv. ${enemyMon.level})!`
      );
    }
    if (enemyMon.isShiny) {
      soundFx.playShinySparkle();
      triggerBurst(0.75, 0.44, '#fde047');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const computeDamage = (
    attacker: CreatureInstance,
    attackerStages: BattleStatStages,
    defender: CreatureInstance,
    defenderStages: BattleStatStages,
    moveId: string
  ) => {
    const move = MOVES[moveId];
    if (!move || move.power <= 0) {
      return { damage: 0, effectiveness: 1, isCrit: false };
    }
    const atkSpecies = CREATURES[attacker.speciesId];
    const defSpecies = CREATURES[defender.speciesId];
    const effectiveness = getTypeEffectiveness(
      move.type,
      defSpecies.type,
      defSpecies.secondaryType
    );
    if (effectiveness === 0) {
      return { damage: 0, effectiveness: 0, isCrit: false };
    }
    const stab =
      atkSpecies.type === move.type || atkSpecies.secondaryType === move.type ? 1.5 : 1.0;
    const isSpecial = move.category ? move.category === 'special' : isSpecialMoveType(move.type);
    const atkHydrated = ensureCreatureStats(attacker, atkSpecies);
    const defHydrated = ensureCreatureStats(defender, defSpecies);

    // Strictly separated battle modifier layer: Base+IV+EV+Nature -> Battle Stages (-6..+6)
    const offensiveBase = isSpecial ? atkHydrated.spAtk : atkHydrated.atk;
    const defensiveBase = isSpecial ? defHydrated.spDef : defHydrated.def;
    const rawDefStage = isSpecial ? defenderStages.spd : defenderStages.def;
    const effDefStage = move.armorBreak ? Math.min(0, rawDefStage) : rawDefStage;
    const effectiveAtk = computeEffectiveBattleStat(
      offensiveBase,
      isSpecial ? attackerStages.spa : attackerStages.atk
    );
    let effectiveDef = computeEffectiveBattleStat(defensiveBase, effDefStage);
    if (move.armorBreak) {
      effectiveDef = Math.max(1, Math.floor(effectiveDef * 0.75));
    }

    const isCrit = Math.random() < 0.08;
    const critMult = isCrit ? 1.5 : 1.0;
    const variance = 0.85 + Math.random() * 0.15;

    const raw =
      (((2 * attacker.level) / 5 + 2) *
        move.power *
        (effectiveAtk / Math.max(1, effectiveDef))) /
        50 +
      2;

    const damage = Math.max(1, Math.round(raw * stab * effectiveness * critMult * variance));
    return { damage, effectiveness, isCrit };
  };

  const applyStageShifts = (
    setter: React.Dispatch<React.SetStateAction<BattleStatStages>>,
    shifts: Partial<Record<Gen6BattleStageKey, number>> | undefined
  ) => {
    if (!shifts) return;
    setter((prev) => {
      let next = prev;
      (Object.entries(shifts) as Array<[Gen6BattleStageKey, number]>).forEach(([k, delta]) => {
        if (delta) next = shiftBattleStage(next, k, delta).nextStages;
      });
      return next;
    });
  };

  const renderActiveStages = (stages: BattleStatStages) => {
    const entries: Array<{ key: Gen6BattleStageKey; label: string }> = [
      { key: 'atk', label: 'Atk' },
      { key: 'def', label: 'Def' },
      { key: 'spa', label: 'SpA' },
      { key: 'spd', label: 'SpD' },
      { key: 'spe', label: 'Spe' }
    ];
    const nonZero = entries.filter((e) => stages[e.key] !== 0);
    if (nonZero.length === 0) return null;
    return nonZero.map(({ key, label }) => {
      const val = stages[key];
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

  const getEffectivenessText = (eff: number): string => {
    if (eff === 0) return ' Hatástalan (0×)!';
    if (eff >= 4) return ' Brutálisan szuperhatásos (4×)!';
    if (eff >= 2) return ' Szuperhatásos (2×)!';
    if (eff <= 0.25) return ' Alig hatásos (¼×)...';
    if (eff < 1) return ' Nem túl hatásos (½×)...';
    return '';
  };

  const grantXpAndEvolve = (
    currentParty: CreatureInstance[],
    winnerIdx: number,
    defeatedEnemy: CreatureInstance
  ): { updatedParty: CreatureInstance[]; levelUpNote: string } => {
    const defeatedSpecies = CREATURES[defeatedEnemy.speciesId];
    const hydratedBase = ensureCreatureStats(currentParty[winnerIdx], CREATURES[currentParty[winnerIdx].speciesId]);
    const mon = { ...hydratedBase };
    const baseGain = defeatedSpecies.isLegendary ? 95 : 28;
    const gainedXp = Math.round(baseGain + defeatedEnemy.level * 12);

    // Award Pokémon-style EVs (0–252 per stat, max 510 total)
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
        mon.speciesId = evolvedSpecies.id;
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

  const executeEnemyTurn = (
    latestParty: CreatureInstance[],
    currentActiveIdx: number,
    latestEnemy: CreatureInstance,
    currentEnemyIdx: number
  ) => {
    if (latestEnemy.currentHp <= 0) return;

    const availableMoves = latestEnemy.moves.filter((m) => m.currentPp > 0);
    const chosenMoveInst =
      availableMoves.length > 0
        ? availableMoves[Math.floor(Math.random() * availableMoves.length)]
        : { moveId: 'buszjegy_tarha', currentPp: 1 };
    const move = MOVES[chosenMoveInst.moveId] || MOVES.buszjegy_tarha;
    const targetPlayer = latestParty[currentActiveIdx];

    setEnemyAnim('lunge');
    setLogText(`Az ellenfél ${CREATURES[latestEnemy.speciesId].name} ${move.battleFlavor}`);

    schedule(() => {
      setEnemyAnim('idle');

      const hitRoll = Math.random() * 100 <= move.accuracy;
      if (!hitRoll) {
        setLogText(`${CREATURES[latestEnemy.speciesId].name} támadása mellément a ködben!`);
        setMenuMode('root');
        return;
      }

      const { damage, effectiveness, isCrit } = computeDamage(
        latestEnemy,
        enemyStages,
        targetPlayer,
        playerStages,
        move.id
      );

      let nextEnemyHp = latestEnemy.currentHp;
      if (move.healPercent) {
        const healVal = Math.max(5, Math.round(latestEnemy.maxHp * move.healPercent));
        nextEnemyHp = Math.min(latestEnemy.maxHp, nextEnemyHp + healVal);
        triggerBurst(0.75, 0.44, '#34d399');
      }
      if (move.recoilPercent && damage > 0) {
        nextEnemyHp = Math.max(0, nextEnemyHp - Math.max(1, Math.round(damage * move.recoilPercent)));
      }
      if (move.atkBoost) {
        const boost = move.atkBoost || 0;
        applyStageShifts(setEnemyStages, { atk: boost, spa: boost });
      }
      applyStageShifts(setEnemyStages, move.statStages);
      applyStageShifts(setPlayerStages, move.enemyStatStages);
      if (move.fieldEffect) setActiveFieldEffect(move.fieldEffect);

      const updatedEnemies = enemyTeam.map((e, idx) =>
        idx === currentEnemyIdx ? { ...latestEnemy, currentHp: nextEnemyHp } : e
      );
      setEnemyTeam(updatedEnemies);

      let nextPlayerHp = targetPlayer.currentHp;
      let extraMsg = '';

      if (effectiveness === 0) {
        soundFx.playEscape();
        extraMsg += getEffectivenessText(0);
      } else if (damage > 0) {
        soundFx.playHit(effectiveness);
        setPlayerAnim('hit');
        triggerBurst(0.24, 0.65, TYPE_META[move.type]?.accentHex || '#f87171');
        schedule(() => setPlayerAnim('idle'), 360);
        nextPlayerHp = Math.max(0, targetPlayer.currentHp - damage);
        if (isCrit) extraMsg += ' Kritikus találat!';
        extraMsg += getEffectivenessText(effectiveness);
      } else {
        soundFx.playHeal();
        extraMsg += ' Erőt gyűjtött!';
      }

      const nextParty = latestParty.map((p, idx) =>
        idx === currentActiveIdx ? { ...p, currentHp: nextPlayerHp } : p
      );
      onUpdateParty(nextParty);

      setLogText(
        effectiveness === 0
          ? `${move.name} nem hatott ${CREATURES[targetPlayer.speciesId].name}-re!${extraMsg}`
          : damage > 0
          ? `${move.name} ${damage} sebzést okozott!${extraMsg}`
          : `${CREATURES[latestEnemy.speciesId].name}: ${move.name}!${extraMsg}`
      );

      schedule(() => {
        if (nextPlayerHp <= 0) {
          const aliveTeammate = nextParty.findIndex((c) => c.currentHp > 0);
          if (aliveTeammate === -1) {
            setLogText(
              'Az összes csapattársad kidőlt! Visszatámolyogtál a Blaha Lángos-Gyógyközpontba...'
            );
            schedule(() => onBattleEnd('lose', 0), 1400);
          } else {
            setLogText(
              `${CREATURES[targetPlayer.speciesId].name} kidőlt! Válassz másik harcost a csapatból!`
            );
            setForcedSwitch(true);
            setMenuMode('party');
          }
        } else {
          setMenuMode('root');
        }
      }, 900);
    }, 520);
  };

  const handleUseMove = (moveSlotIndex: number) => {
    if (menuMode === 'busy') return;
    const moveInst = playerMon.moves[moveSlotIndex];
    if (!moveInst || moveInst.currentPp <= 0) return;

    const move = MOVES[moveInst.moveId];
    soundFx.playSelect();
    setMenuMode('busy');

    const partyAfterPp = party.map((c, idx) => {
      if (idx !== activeIdx) return c;
      return {
        ...c,
        moves: c.moves.map((m, mIdx) =>
          mIdx === moveSlotIndex ? { ...m, currentPp: Math.max(0, m.currentPp - 1) } : m
        )
      };
    });

    setPlayerAnim('lunge');
    setLogText(`${playerSpecies.name} ${move.battleFlavor}`);

    schedule(() => {
      setPlayerAnim('idle');

      const hitRoll = Math.random() * 100 <= move.accuracy;
      if (!hitRoll) {
        onUpdateParty(partyAfterPp);
        setLogText(`${playerSpecies.name} elvétette a mozdulatot!`);
        schedule(() => executeEnemyTurn(partyAfterPp, activeIdx, enemyMon, enemyIdx), 800);
        return;
      }

      const { damage, effectiveness, isCrit } = computeDamage(
        playerMon,
        playerStages,
        enemyMon,
        enemyStages,
        move.id
      );

      let healedParty = partyAfterPp;
      if (move.healPercent) {
        const healAmt = Math.max(6, Math.round(playerMon.maxHp * move.healPercent));
        healedParty = healedParty.map((c, idx) =>
          idx === activeIdx
            ? { ...c, currentHp: Math.min(c.maxHp, c.currentHp + healAmt) }
            : c
        );
        triggerBurst(0.24, 0.65, '#34d399');
      }
      if (move.recoilPercent && damage > 0) {
        const recoil = Math.max(1, Math.round(damage * move.recoilPercent));
        healedParty = healedParty.map((c, idx) =>
          idx === activeIdx ? { ...c, currentHp: Math.max(1, c.currentHp - recoil) } : c
        );
      }
      if (move.atkBoost) {
        const boost = move.atkBoost || 0;
        applyStageShifts(setPlayerStages, { atk: boost, spa: boost });
      }
      applyStageShifts(setPlayerStages, move.statStages);
      applyStageShifts(setEnemyStages, move.enemyStatStages);
      if (move.fieldEffect) setActiveFieldEffect(move.fieldEffect);
      onUpdateParty(healedParty);

      const nextEnemyHp = Math.max(0, enemyMon.currentHp - damage);
      const updatedEnemy = { ...enemyMon, currentHp: nextEnemyHp };
      const updatedEnemyTeam = enemyTeam.map((e, idx) =>
        idx === enemyIdx ? updatedEnemy : e
      );
      setEnemyTeam(updatedEnemyTeam);

      let effText = '';
      if (effectiveness === 0) {
        soundFx.playEscape();
        effText += getEffectivenessText(0);
      } else if (damage > 0) {
        soundFx.playHit(effectiveness);
        setEnemyAnim('hit');
        triggerBurst(
          0.75,
          0.44,
          TYPE_META[move.type]?.accentHex || (effectiveness > 1.1 ? '#fde047' : '#fb923c')
        );
        schedule(() => setEnemyAnim('idle'), 360);
        if (isCrit) effText += ' Kritikus találat!';
        effText += getEffectivenessText(effectiveness);
      } else {
        soundFx.playHeal();
        effText += ' Frissítő korty!';
      }

      setLogText(
        effectiveness === 0
          ? `${move.name} nem hatott ${enemySpecies.name}-re!${effText}`
          : damage > 0
          ? `${move.name} eltalálta! (-${damage} HP)${effText}`
          : `${playerSpecies.name}: ${move.name}!${effText}`
      );

      schedule(() => {
        if (nextEnemyHp <= 0) {
          const { updatedParty, levelUpNote } = grantXpAndEvolve(
            healedParty,
            activeIdx,
            updatedEnemy
          );
          onUpdateParty(updatedParty);

          const nextTrainerEnemyIdx = updatedEnemyTeam.findIndex((e) => e.currentHp > 0);
          if (nextTrainerEnemyIdx !== -1) {
            const incoming = updatedEnemyTeam[nextTrainerEnemyIdx];
            onMarkSeen(incoming.speciesId, incoming.isShiny);
            setEnemyIdx(nextTrainerEnemyIdx);
            setEnemyStages(getEmptyBattleStages());
            setLogText(
              `${enemySpecies.name} kidőlt! ${levelUpNote} ${battle.trainerName} beküldi: ${
                CREATURES[incoming.speciesId].name
              }!`
            );
            if (incoming.isShiny) {
              soundFx.playShinySparkle();
              triggerBurst(0.75, 0.44, '#fde047');
            }
            schedule(() => setMenuMode('root'), 1200);
          } else {
            const baseForint =
              battle.rewardForint ||
              (enemySpecies.isLegendary ? 1500 : 120 + enemyMon.level * 45);
            soundFx.playCoin();
            setLogText(
              `${enemySpecies.name} legyőzve! ${levelUpNote} Zsákmány: +${baseForint} Ft!`
            );
            schedule(() => onBattleEnd('win', baseForint), 1500);
          }
        } else {
          executeEnemyTurn(healedParty, activeIdx, updatedEnemy, enemyIdx);
        }
      }, 950);
    }, 500);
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

          const bonusFt = enemySpecies.isLegendary ? 900 : 90 + enemyMon.level * 20;
          setLogText(
            `SIKER! ${enemyMon.isShiny ? '★ CSILLOGÓ ' : ''}${
              enemySpecies.name
            } csatlakozott hozzád (${item.shortName} meggyőzte)! +${bonusFt} Ft REpont bónusz!`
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
          schedule(() => executeEnemyTurn(party, activeIdx, enemyMon, enemyIdx), 950);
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

    onUpdateParty(nextParty);
    setLogText(
      `${CREATURES[target.speciesId].name} elfogyasztotta: ${item.name}! Életerő feltöltve!`
    );

    schedule(() => {
      executeEnemyTurn(nextParty, activeIdx, enemyMon, enemyIdx);
    }, 850);
  };

  const handleSwitchPartyMember = (newIdx: number) => {
    const candidate = party[newIdx];
    if (!candidate || candidate.currentHp <= 0 || newIdx === activeIdx) return;

    soundFx.playSelect();
    const wasForced = forcedSwitch;
    setForcedSwitch(false);
    setActiveIdx(newIdx);
    setPlayerStages(getEmptyBattleStages());
    setMenuMode('busy');
    setLogText(`Hajrá, ${CREATURES[candidate.speciesId].name}! Te jössz!`);

    schedule(() => {
      if (wasForced) {
        setMenuMode('root');
      } else {
        executeEnemyTurn(party, newIdx, enemyMon, enemyIdx);
      }
    }, 700);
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

  return (
    <div className="w-full flex flex-col border border-slate-700/85 bg-[#0d131d] shadow-2xl overflow-hidden">
      {/* Full-Viewport HD-2D Illuminated Battle Stage */}
      <div className="relative w-full h-[calc(100vh-248px)] min-h-[380px] max-h-[700px] overflow-hidden select-none bg-[#121826]">
        {/* High-Resolution Generated HD-2D Pixel-Art Arena Backdrop */}
        {!bgFailed && (
          <img
            src={BATTLE_BACKDROPS[ambientTheme]}
            alt="HD-2D harci helyszín"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            style={
              ambientTheme !== 'panel'
                ? { filter: SEASONS[season].outdoorCssFilter }
                : undefined
            }
            className="absolute inset-0 w-full h-full object-cover object-bottom pixelated brightness-[0.94] contrast-[1.05]"
          />
        )}

        {/* Depth-of-field subtle atmospheric horizon scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/20 via-transparent to-slate-950/55 pointer-events-none" />

        {/* Real-Time Volumetric Lighting, Particles & Attack Shockwave VFX */}
        <AtmosphericLightingCanvas
          theme={ambientTheme}
          gameMinutes={gameMinutes}
          season={season}
          burstTrigger={burstTrigger}
          className="absolute inset-0 w-full h-full z-20"
        />

        {/* Active Field Effect (Rule-Breaker Moves) */}
        {activeFieldEffect && (
          <div className="absolute right-3 sm:right-5 top-3 sm:top-5 z-30 bg-slate-950/85 border border-purple-400/70 px-2.5 py-1 text-[11px] font-semibold text-purple-200 shadow-lg">
            Pálya hatás: {activeFieldEffect}
          </div>
        )}

        {/* ENEMY HUD (Top-Left, HD-2D Frosted Dark-Gold Card) */}
        <div className="relative z-30 m-3 sm:m-5 w-[258px] sm:w-[308px] bg-slate-950/82 backdrop-blur-md text-slate-100 border border-amber-300/45 p-3 shadow-xl">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-pixel text-sm sm:text-base font-bold text-amber-200 truncate">
              {enemySpecies.name}
            </span>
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
            {enemySpecies.isLegendary && (
              <span className="font-semibold text-purple-300">· Kriptid</span>
            )}
            {enemyMon.isShiny && (
              <span className="font-bold text-amber-300">· ★ Shiny</span>
            )}
            {csovidex[enemyMon.speciesId]?.caught && (
              <span className="font-semibold text-emerald-300">· [Befogva]</span>
            )}
            {renderActiveStages(enemyStages)}
          </div>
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
                  size={212}
                  flipX={true}
                  animState={enemyAnim}
                  className="!w-[164px] !h-[164px] sm:!w-[208px] sm:!h-[208px] lg:!w-[236px] lg:!h-[236px]"
                  rimTheme={ambientTheme}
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
                : 'radial-gradient(ellipse at center, rgba(6,10,18,0.78) 0%, transparent 75%)'
            }}
          />
        </div>

        {/* PLAYER SPRITE & GROUNDED LIGHTING PAD (Bottom-Left) */}
        <div className="absolute left-[10%] sm:left-[15%] lg:left-[19%] bottom-[6%] sm:bottom-[8%] flex flex-col items-center z-10">
          <div className="relative flex items-end justify-center z-10">
            <div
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
                size={232}
                animState={playerAnim}
                className="!w-[178px] !h-[178px] sm:!w-[224px] sm:!h-[224px] lg:!w-[254px] lg:!h-[254px]"
                rimTheme={ambientTheme}
              />
            </div>
          </div>
          <div
            className="w-48 sm:w-56 h-7 rounded-full -mt-5 pointer-events-none"
            style={{
              background: playerMon.isShiny
                ? 'radial-gradient(ellipse at center, rgba(250,204,21,0.45) 0%, rgba(10,14,24,0.7) 58%, transparent 80%)'
                : 'radial-gradient(ellipse at center, rgba(6,10,18,0.82) 0%, transparent 78%)'
            }}
          />
        </div>

        {/* PLAYER HUD (Bottom-Right, HD-2D Frosted Dark-Gold Card) */}
        <div className="absolute right-3 sm:right-5 bottom-3 sm:bottom-4 z-30 w-[252px] sm:w-[292px] bg-slate-950/84 backdrop-blur-md text-slate-100 border border-amber-300/45 p-2.5 sm:p-3 shadow-xl">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-pixel text-sm sm:text-base font-bold text-amber-200 truncate">
              {playerSpecies.name}
            </span>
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
            {playerMon.isShiny && (
              <span className="font-bold text-amber-300">· ★ Shiny</span>
            )}
            {renderActiveStages(playerStages)}
          </div>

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
          <div className="absolute inset-3 sm:inset-5 z-50 bg-[#0d131d]/96 backdrop-blur-md border-2 border-amber-400/90 p-3.5 sm:p-4 overflow-y-auto shadow-2xl">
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
      </div>

      {/* Bottom Command & Dialogue Console */}
      <div className="border-t border-slate-700/85 bg-[#111722] p-3 sm:p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 min-h-[164px]">
        {/* Left Dialogue Box */}
        <div className="md:col-span-6 bg-[#f6f1e4] text-slate-900 border-2 border-amber-400/90 p-3.5 flex flex-col justify-between shadow-inner">
          <p className="font-pixel text-sm sm:text-base leading-relaxed">{logText}</p>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 pt-2 border-t border-slate-300 mt-2">
            <span>
              {battle.kind === 'trainer'
                ? `Edző párbaj (${enemyTeam.filter((e) => e.currentHp > 0).length} ellenfél maradt)`
                : battle.kind === 'cryptid'
                ? 'Legendás Magyar Kriptid csata'
                : 'Vad összecsapás'}
              {battle.canCatch && (
                <span className="ml-2 font-semibold text-amber-800">· Befogható!</span>
              )}
            </span>
            <button
              type="button"
              onClick={() => setShowTypeChart((v) => !v)}
              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-[11px] font-bold transition-colors whitespace-nowrap"
            >
              {showTypeChart ? 'Tábla bezár' : 'Típustábla'}
            </button>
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
                {playerMon.moves.map((mInst, idx) => {
                  const move = MOVES[mInst.moveId];
                  if (!move) return null;
                  const eff = getTypeEffectiveness(
                    move.type,
                    enemySpecies.type,
                    enemySpecies.secondaryType
                  );
                  const effectTags = getMoveEffectTags(move);
                  return (
                    <button
                      key={`${mInst.moveId}-${idx}`}
                      type="button"
                      disabled={mInst.currentPp <= 0}
                      onClick={() => handleUseMove(idx)}
                      className="px-3 py-2 bg-slate-800/90 hover:bg-slate-700 disabled:opacity-40 border border-slate-600 text-left transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-pixel text-xs sm:text-sm text-amber-300 truncate">
                          {move.name}
                        </span>
                        <span className="font-mono-num text-[11px] text-slate-300 shrink-0">
                          {mInst.currentPp}/{move.maxPp}
                        </span>
                      </div>
                      <div className="flex items-center flex-wrap gap-1.5 text-[11px] text-slate-400 mt-1">
                        <TypeBadge type={move.type} size="xs" />
                        <span className="text-slate-300">
                          {move.category === 'status'
                            ? 'Státusz'
                            : move.category === 'special'
                            ? `Spec ${move.power}`
                            : move.power > 0
                            ? `Fiz ${move.power}`
                            : 'Gyógyít'}
                        </span>
                        <span className="font-mono-num text-[10px] text-slate-400">
                          {move.accuracy}%
                        </span>
                        {move.power > 0 && eff !== 1 && (
                          <span
                            className={`font-mono-num font-bold ${
                              eff === 0
                                ? 'text-rose-400'
                                : eff > 1
                                ? 'text-emerald-400'
                                : 'text-amber-300'
                            }`}
                          >
                            {eff === 0
                              ? '0× (Hatástalan)'
                              : `${formatMultiplier(eff)}`}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-slate-300/90 line-clamp-2">
                        {move.description}
                      </p>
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
                  {forcedSwitch ? 'Válassz új harcost!' : 'Csapattag becserélése'}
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
                  return (
                    <button
                      key={member.uid}
                      type="button"
                      disabled={isCurrent || fainted}
                      onClick={() => handleSwitchPartyMember(idx)}
                      className="flex items-center gap-2 p-1.5 bg-slate-800/90 hover:bg-slate-700 disabled:opacity-40 border border-slate-600 text-left transition-colors"
                    >
                      <CreatureSprite
                        speciesId={member.speciesId}
                        isShiny={member.isShiny}
                        size={36}
                        showSparkles={false}
                        rimTheme={ambientTheme}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-white truncate">
                            {member.isShiny ? '★ ' : ''}
                            {sp.name}
                          </span>
                          <span className="font-mono-num text-[11px] text-slate-300">
                            Lv.{member.level}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono-num text-slate-400">
                          HP {member.currentHp}/{member.maxHp}{' '}
                          {isCurrent ? '· Pályán' : fainted ? '· Kidőlt' : ''}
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
