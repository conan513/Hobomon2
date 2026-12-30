import React, { useEffect, useRef, useState } from 'react';
import { Phone, Recycle } from 'lucide-react';
import {
  LITTER_DROP_LINES,
  SCAVENGER_ACTORS,
  SCAVENGER_EMPTY_LINES,
  SCAVENGER_FOUND_LINES,
  VignetteActorDef,
  VignetteLine,
  pickAmbientVignette
} from '../data/ambientVignettes';
import {
  DistrictEventId,
  NPC_LOOT_ZONES,
  TimeBucket,
  rollNpcDroppedLoot
} from '../data/worldEncounters';
import { DroppedGroundPile, PlayerAppearance, ZoneId } from '../types/game';
import { ZONE_CHARACTER_SCALE, getDepthScale } from '../utils/depthPerspective';
import { LootContainerEntryInput } from '../utils/inventoryTetris';
import { getUniqueNpcAppearance } from '../utils/npcAppearances';
import { SeasonId } from '../utils/timeOfDay';
import { HdNpcSprite } from './HdNpcSprites';
import { TypewriterText } from './ThoughtBubble';

interface AmbientVignetteLayerProps {
  zoneId: ZoneId;
  gridW: number;
  timeBucket: TimeBucket;
  season: SeasonId;
  eventId: DistrictEventId;
  droppedPiles: DroppedGroundPile[];
  isWalkablePoint: (x: number, y: number) => boolean;
  onNpcDropLoot: (x: number, y: number, entries: LootContainerEntryInput[]) => void;
  onNpcScavengePile: (pileId: string, maxItems: number) => number;
  /** Pause spawning/advancing while player is in battle or modal dialogue. */
  paused?: boolean;
  /** Appearances of static NPCs present in the zone so walkers never look like their twins. */
  staticNpcAppearances?: PlayerAppearance[];
}

type NpcRole = 'litterer' | 'scavenger';
type RunPhase = 'walking_to_target' | 'acting' | 'walking_exit';

interface Point2D {
  x: number;
  y: number;
}

interface ActiveActorState {
  id: string;
  def: VignetteActorDef;
  appearance: PlayerAppearance;
  x: number;
  y: number;
  facing: 'left' | 'right';
}

interface ActiveRun {
  runKey: number;
  role: NpcRole;
  phase: RunPhase;
  fromSide: 'left' | 'right';
  exitSide: 'left' | 'right';
  actors: ActiveActorState[];
  lines: VignetteLine[];
  lineIdx: number;
  bubbleOverride: { actorIdx: number; text: string } | null;
  waypoints: Point2D[];
  targetPileId: string | null;
  pilesCleaned: number;
  maxPilesToClean: number;
  didDropLoot: boolean;
  shouldDropLoot: boolean;
  speed: number;
  spawnedAt: number;
  lastProgressAt: number;
  lastPosX: number;
  lastPosY: number;
  lastFacingFlipAt: number;
}

const MAX_CONCURRENT_RUNS = 2;
const MAX_CONCURRENT_ACTORS = 3;
const MAX_RUN_LIFETIME_MS = 45000;
const STUCK_PROGRESS_TIMEOUT_MS = 6500;
const STUCK_EXIT_TIMEOUT_MS = 16000;
const MAX_PILES_FOR_NEW_DROP = 7;

const ROLE_CONFIG: Record<TimeBucket, { scavengerChance: number; dropChance: number }> = {
  reggel: { scavengerChance: 0.25, dropChance: 0.72 },
  nappal: { scavengerChance: 0.15, dropChance: 0.82 },
  este: { scavengerChance: 0.50, dropChance: 0.58 },
  ejjel: { scavengerChance: 0.80, dropChance: 0.42 }
};

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getAllowedSides(zoneId: ZoneId): ('left' | 'right')[] {
  if (zoneId === 'panel_storage') return ['right'];
  if (zoneId === 'panel_parking') return ['left'];
  if (zoneId === 'panel_garages') return ['left', 'right'];
  return ['left', 'right'];
}

function getEntryPoint(zoneId: ZoneId, gridW: number, side: 'left' | 'right'): Point2D {
  if (zoneId === 'panel_playground') {
    return { x: side === 'left' ? -1.4 : gridW + 1.0, y: 8.95 };
  }
  const y = 8.45 + Math.random() * 0.42;
  return { x: side === 'left' ? -1.4 : gridW + 1.0, y };
}

function isSegmentClear(
  from: Point2D,
  to: Point2D,
  isWalkablePoint: (x: number, y: number) => boolean
): boolean {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const steps = Math.max(2, Math.ceil(dist / 0.28));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = from.x + (to.x - from.x) * t;
    const py = from.y + (to.y - from.y) * t;
    if (!isWalkablePoint(px, py)) return false;
  }
  return true;
}

function clampIntoZone(zoneId: ZoneId, gridW: number, p: Point2D): Point2D {
  const minX = zoneId === 'panel_storage' ? 2.4 : zoneId === 'panel_playground' ? 1.8 : 1.2;
  const maxX = zoneId === 'panel_parking' ? gridW - 2.0 : zoneId === 'panel_playground' ? gridW - 2.0 : gridW - 1.5;
  return {
    x: Math.max(minX, Math.min(maxX, p.x)),
    y: Math.max(6.05, Math.min(9.35, p.y))
  };
}

/**
 * Builds an obstacle-aware 2D waypoint path inside the zone so roaming NPCs can walk
 * to ANY reachable point (including behind parked cars, beside benches, across courtyards).
 */
function buildPathTo(
  zoneId: ZoneId,
  from: Point2D,
  rawTo: Point2D,
  isWalkablePoint: (x: number, y: number) => boolean
): Point2D[] {
  const to = rawTo;
  const inBoundsFrom = from.x >= 0.6 && from.x <= 26.2;

  if (inBoundsFrom && isSegmentClear(from, to, isWalkablePoint)) {
    return [to];
  }

  const spineY = zoneId === 'panel_playground' ? 8.92 : 8.58;
  const pts: Point2D[] = [];

  // panel_parking (27x11) and panel_garages (16x11) have open walkable sidewalks along spineY (and garages has a central north-south alley).

  const entryX = Math.max(1.2, Math.min(25.2, from.x));
  if (Math.abs(from.y - spineY) > 0.35 && inBoundsFrom) {
    pts.push({ x: entryX, y: spineY });
  }
  if (Math.abs(to.y - spineY) > 0.32 || !isSegmentClear({ x: entryX, y: spineY }, to, isWalkablePoint)) {
    const midX = Math.max(1.2, Math.min(25.2, to.x));
    pts.push({ x: midX, y: spineY });
  }
  pts.push(to);
  return pts;
}

/**
 * Picks any reachable walkable point across the entire zone (not limited to one sidewalk line).
 */
function pickReachablePoint(
  zoneId: ZoneId,
  gridW: number,
  isWalkablePoint: (x: number, y: number) => boolean
): Point2D {
  for (let attempt = 0; attempt < 36; attempt++) {
    let x = 2.0 + Math.random() * Math.max(4, gridW - 4.0);
    let y = 8.0 + Math.random() * 1.1;

    if (zoneId === 'panel_parking') {
      x = 1.6 + Math.random() * (gridW - 3.6);
      y = 8.5 + Math.random() * 1.05;
    } else if (zoneId === 'panel_garages') {
      x = 4.2 + Math.random() * 7.6;
      y = 6.6 + Math.random() * 2.9;
    } else if (zoneId === 'panel_playground') {
      x = 2.1 + Math.random() * (gridW - 4.2);
      y = 6.2 + Math.random() * 3.1;
    } else if (zoneId === 'panel_storage') {
      x = 2.6 + Math.random() * (gridW - 4.4);
      y = 7.75 + Math.random() * 1.3;
    } else {
      x = 1.8 + Math.random() * (gridW - 3.6);
      y = 7.72 + Math.random() * 1.4;
    }

    const p = clampIntoZone(zoneId, gridW, { x, y });
    if (isWalkablePoint(p.x, p.y)) {
      return p;
    }
  }
  return { x: Math.max(3, Math.min(gridW - 3, gridW * 0.5)), y: 8.6 };
}

export const AmbientVignetteLayer: React.FC<AmbientVignetteLayerProps> = ({
  zoneId,
  gridW,
  timeBucket,
  season,
  eventId,
  droppedPiles,
  isWalkablePoint,
  onNpcDropLoot,
  onNpcScavengePile,
  paused = false,
  staticNpcAppearances = []
}) => {
  const [runs, setRuns] = useState<ActiveRun[]>([]);
  const runsRef = useRef<ActiveRun[]>([]);
  const recentIdsRef = useRef<string[]>([]);
  const recentAppearancesRef = useRef<PlayerAppearance[]>([]);
  const staticAppearancesRef = useRef<PlayerAppearance[]>(staticNpcAppearances);
  const runCounterRef = useRef<number>(1);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const spawnTimerRef = useRef<number | null>(null);
  const actorTimersRef = useRef<Map<number, number>>(new Map());
  const pausedRef = useRef<boolean>(paused);
  const pilesRef = useRef<DroppedGroundPile[]>(droppedPiles);
  const timeBucketRef = useRef<TimeBucket>(timeBucket);
  const seasonRef = useRef<SeasonId>(season);
  const eventIdRef = useRef<DistrictEventId>(eventId);
  const walkableRef = useRef(isWalkablePoint);
  const dropCbRef = useRef(onNpcDropLoot);
  const scavengeCbRef = useRef(onNpcScavengePile);
  const domRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  runsRef.current = runs;
  pausedRef.current = paused;
  pilesRef.current = droppedPiles;
  staticAppearancesRef.current = staticNpcAppearances;
  timeBucketRef.current = timeBucket;
  seasonRef.current = season;
  eventIdRef.current = eventId;
  walkableRef.current = isWalkablePoint;
  dropCbRef.current = onNpcDropLoot;
  scavengeCbRef.current = onNpcScavengePile;

  const isSupported = NPC_LOOT_ZONES.has(zoneId);

  const clearSpawnAndActionTimers = () => {
    if (spawnTimerRef.current !== null) {
      window.clearTimeout(spawnTimerRef.current);
      spawnTimerRef.current = null;
    }
    actorTimersRef.current.forEach((id) => window.clearTimeout(id));
    actorTimersRef.current.clear();
  };

  const clearActorTimer = (runKey: number) => {
    const prev = actorTimersRef.current.get(runKey);
    if (prev !== undefined) {
      window.clearTimeout(prev);
      actorTimersRef.current.delete(runKey);
    }
  };

  const applyActorDomTransform = (actorKey: string, x: number, y: number) => {
    const el = domRefs.current.get(actorKey);
    if (!el) return;
    const footPctY = ((y + 0.85) / 11) * 100;
    const depthScale = getDepthScale(zoneId, y + 0.85);
    const zIndex = Math.round(footPctY * 7.68) + 2;
    el.style.left = `${(x / gridW) * 100}%`;
    el.style.top = `${footPctY}%`;
    el.style.transform = `translate(-50%, -100%) scale(${depthScale})`;
    el.style.zIndex = String(zIndex);
  };

  const scheduleActionTimer = (runKey: number, fn: () => void, ms: number) => {
    clearActorTimer(runKey);
    const id = window.setTimeout(() => {
      actorTimersRef.current.delete(runKey);
      if (pausedRef.current || document.hidden) {
        // Defer cleanly while paused instead of advancing or stranding the NPC
        scheduleActionTimer(runKey, fn, 450);
        return;
      }
      fn();
    }, ms);
    actorTimersRef.current.set(runKey, id);
  };

  const countActiveActors = (list: ActiveRun[]) =>
    list.reduce((sum, r) => sum + r.actors.length, 0);

  const startNextRun = () => {
    if (!isSupported) return;
    if (pausedRef.current || document.hidden) return;

    const currentRuns = runsRef.current;
    const activeActors = countActiveActors(currentRuns);

    // If over budget, gracefully send ONLY the single oldest active NPC to exit instead of wiping all
    if (currentRuns.length > MAX_CONCURRENT_RUNS || activeActors > MAX_CONCURRENT_ACTORS) {
      const oldestActive = currentRuns
        .filter((r) => r.phase !== 'walking_exit')
        .sort((a, b) => a.spawnedAt - b.spawnedAt)[0];
      if (oldestActive) {
        clearActorTimer(oldestActive.runKey);
        beginExiting(oldestActive.runKey);
      }
      return;
    }

    if (currentRuns.length >= MAX_CONCURRENT_RUNS || activeActors >= MAX_CONCURRENT_ACTORS) {
      return;
    }

    const curBucket = timeBucketRef.current;
    const curSeason = seasonRef.current;
    const curEventId = eventIdRef.current;
    const nowMs = performance.now();

    const zonePiles = pilesRef.current.filter((p) => p.zoneId === zoneId && p.items.length > 0);
    const cfg = ROLE_CONFIG[curBucket];
    const claimedPileIds = new Set(
      currentRuns.map((r) => r.targetPileId).filter((v): v is string => Boolean(v))
    );
    const freePiles = zonePiles.filter((p) => !claimedPileIds.has(p.id));

    // At night scavengers dominate (80%); during day litterers dominate (85%).
    // Also slightly boost scavengers when piles accumulate so the street cleans up reliably.
    const pilePressure = freePiles.length >= 4 ? 0.16 : freePiles.length >= 2 ? 0.08 : 0;
    const scavengerOdds = Math.min(0.92, cfg.scavengerChance + pilePressure);
    const role: NpcRole = Math.random() < scavengerOdds ? 'scavenger' : 'litterer';

    const allowedSides = getAllowedSides(zoneId);
    const fromSide = pickRandom(allowedSides);
    const exitSide = allowedSides.length === 1 ? allowedSides[0] : Math.random() < 0.55 ? (fromSide === 'left' ? 'right' : 'left') : fromSide;
    const entry = getEntryPoint(zoneId, gridW, fromSide);
    const runKey = runCounterRef.current++;

    if (role === 'scavenger') {
      const scavDef = pickRandom(SCAVENGER_ACTORS);
      let targetPile: DroppedGroundPile | null = null;
      if (freePiles.length > 0) {
        // Pick nearest or slightly randomized pile for natural patrol feel
        targetPile =
          Math.random() < 0.65
            ? [...freePiles].sort((a, b) => Math.hypot(a.x - entry.x, a.y - entry.y) - Math.hypot(b.x - entry.x, b.y - entry.y))[0]
            : pickRandom(freePiles);
      }

      const rawTarget = targetPile
        ? clampIntoZone(zoneId, gridW, { x: targetPile.x, y: targetPile.y })
        : pickReachablePoint(zoneId, gridW, walkableRef.current);
      const waypoints = buildPathTo(zoneId, entry, rawTarget, walkableRef.current);

      const avoidList: PlayerAppearance[] = [
        ...staticAppearancesRef.current,
        ...currentRuns.flatMap((r) => r.actors.map((a) => a.appearance)),
        ...recentAppearancesRef.current
      ];
      const uniqueSeed = `${zoneId}_${runKey}_${Math.floor(Math.random() * 100000)}`;
      const uniqueAppearance = getUniqueNpcAppearance(scavDef.variant, uniqueSeed, avoidList);
      recentAppearancesRef.current = [uniqueAppearance, ...recentAppearancesRef.current].slice(0, 6);

      const newRun: ActiveRun = {
        runKey,
        role: 'scavenger',
        phase: 'walking_to_target',
        fromSide,
        exitSide,
        actors: [
          {
            id: `${scavDef.id}_${runKey}`,
            def: scavDef,
            appearance: uniqueAppearance,
            x: entry.x,
            y: entry.y,
            facing: fromSide === 'left' ? 'right' : 'left'
          }
        ],
        lines: [],
        lineIdx: -1,
        bubbleOverride: null,
        waypoints,
        targetPileId: targetPile ? targetPile.id : null,
        pilesCleaned: 0,
        maxPilesToClean: curBucket === 'ejjel' ? 3 : 2,
        didDropLoot: false,
        shouldDropLoot: false,
        speed: curBucket === 'ejjel' ? 2.25 : 2.05,
        spawnedAt: nowMs,
        lastProgressAt: nowMs,
        lastPosX: entry.x,
        lastPosY: entry.y,
        lastFacingFlipAt: 0
      };

      setRuns((prev) => [...prev, newRun]);
      return;
    }

    // Litterer / everyday wandering NPC vignette
    const script = pickAmbientVignette(zoneId, curBucket, curSeason, curEventId, recentIdsRef.current);
    const rawActorDefs: VignetteActorDef[] = script
      ? script.actors
      : [{ id: `walker_${runKey}`, label: 'Járókelő', variant: 'villager' }];
    // Avoid exceeding MAX_CONCURRENT_ACTORS: trim a duo script to its lead when someone is already walking
    const actorDefs =
      activeActors + rawActorDefs.length > MAX_CONCURRENT_ACTORS ? rawActorDefs.slice(0, 1) : rawActorDefs;
    if (script) {
      recentIdsRef.current = [script.id, ...recentIdsRef.current.slice(0, 6)];
    }

    const isDuo = actorDefs.length === 2;
    const canDropMore = zonePiles.length < MAX_PILES_FOR_NEW_DROP;
    const shouldDropLoot = canDropMore && Math.random() < cfg.dropChance;
    const stopPoint = pickReachablePoint(zoneId, gridW, walkableRef.current);
    const waypoints = buildPathTo(zoneId, entry, stopPoint, walkableRef.current);

    const avoidList: PlayerAppearance[] = [
      ...staticAppearancesRef.current,
      ...currentRuns.flatMap((r) => r.actors.map((a) => a.appearance)),
      ...recentAppearancesRef.current
    ];
    const generatedAppearances: PlayerAppearance[] = [];
    const actors: ActiveActorState[] = actorDefs.map((def, idx) => {
      const uniqueSeed = `${zoneId}_${runKey}_${idx}_${Math.floor(Math.random() * 100000)}`;
      const app = getUniqueNpcAppearance(def.variant, uniqueSeed, [...avoidList, ...generatedAppearances]);
      generatedAppearances.push(app);
      return {
        id: `${def.id}_${runKey}_${idx}`,
        def,
        appearance: app,
        x: isDuo && idx === 1 ? entry.x + (fromSide === 'left' ? -1.25 : 1.25) : entry.x,
        y: entry.y,
        facing: fromSide === 'left' ? 'right' : 'left'
      };
    });
    recentAppearancesRef.current = [...generatedAppearances, ...recentAppearancesRef.current].slice(0, 6);

    const newRun: ActiveRun = {
      runKey,
      role: 'litterer',
      phase: 'walking_to_target',
      fromSide,
      exitSide,
      actors,
      lines: script ? script.lines.filter((l) => l.actorIdx < actorDefs.length) : [],
      lineIdx: -1,
      bubbleOverride: null,
      waypoints,
      targetPileId: null,
      pilesCleaned: 0,
      maxPilesToClean: 0,
      didDropLoot: false,
      shouldDropLoot,
      speed: 1.95 + Math.random() * 0.35,
      spawnedAt: nowMs,
      lastProgressAt: nowMs,
      lastPosX: entry.x,
      lastPosY: entry.y,
      lastFacingFlipAt: 0
    };

    setRuns((prev) => [...prev, newRun]);
  };

  const beginExiting = (runKey: number) => {
    clearActorTimer(runKey);
    const nowMs = performance.now();
    setRuns((prev) =>
      prev.map((r) => {
        if (r.runKey !== runKey || r.phase === 'walking_exit') return r;
        const lead = r.actors[0];
        const exitPt = getEntryPoint(zoneId, gridW, r.exitSide);
        return {
          ...r,
          phase: 'walking_exit',
          lineIdx: -1,
          bubbleOverride: null,
          targetPileId: null,
          lastProgressAt: nowMs,
          lastPosX: lead.x,
          lastPosY: lead.y,
          waypoints: buildPathTo(zoneId, { x: lead.x, y: lead.y }, exitPt, walkableRef.current)
        };
      })
    );
  };

  const advanceLittererStop = (runKey: number) => {
    const cur = runsRef.current.find((r) => r.runKey === runKey);
    if (!cur || cur.phase !== 'acting') return;

    const nextIdx = cur.lineIdx + 1;
    if (nextIdx < cur.lines.length) {
      const line = cur.lines[nextIdx];
      setRuns((prev) =>
        prev.map((r) => (r.runKey === runKey ? { ...r, lineIdx: nextIdx, bubbleOverride: null } : r))
      );
      const duration = line.durationMs ?? Math.max(2100, Math.min(3400, 1200 + line.text.length * 36));
      scheduleActionTimer(runKey, () => advanceLittererStop(runKey), duration);
      return;
    }

    // Drop random loot right where the walker stopped; adjacent piles merge automatically
    if (cur.shouldDropLoot && !cur.didDropLoot) {
      const zonePiles = pilesRef.current.filter((p) => p.zoneId === zoneId && p.items.length > 0);
      if (zonePiles.length < MAX_PILES_FOR_NEW_DROP) {
        const lead = cur.actors[0];
        const entries = rollNpcDroppedLoot(timeBucketRef.current, eventIdRef.current);
        if (entries.length > 0) {
          dropCbRef.current(lead.x, lead.y, entries);
          const line = pickRandom(LITTER_DROP_LINES);
          setRuns((prev) =>
            prev.map((r) =>
              r.runKey === runKey
                ? { ...r, didDropLoot: true, lineIdx: -1, bubbleOverride: { actorIdx: 0, text: line } }
                : r
            )
          );
          scheduleActionTimer(runKey, () => beginExiting(runKey), 1900);
          return;
        }
      }
    }

    beginExiting(runKey);
  };

  const handleArrivalAtTarget = (runKey: number) => {
    const cur = runsRef.current.find((r) => r.runKey === runKey);
    if (!cur) return;

    if (cur.role === 'scavenger') {
      const pileId = cur.targetPileId;
      const pile = pileId ? pilesRef.current.find((p) => p.id === pileId && p.zoneId === zoneId && p.items.length > 0) : null;

      if (pile) {
        const text = pickRandom(SCAVENGER_FOUND_LINES);
        setRuns((prev) =>
          prev.map((r) =>
            r.runKey === runKey
              ? { ...r, phase: 'acting', lineIdx: -1, bubbleOverride: { actorIdx: 0, text } }
              : r
          )
        );
        scheduleActionTimer(
          runKey,
          () => {
            const latest = runsRef.current.find((r) => r.runKey === runKey);
            if (!latest) return;
            const takeCount = timeBucketRef.current === 'ejjel' ? 3 : 2;
            const took = scavengeCbRef.current(pile.id, takeCount);
            const cleanedNow = latest.pilesCleaned + (took > 0 ? 1 : 0);

            // Check if there is another pile in the zone to clean up!
            if (cleanedNow < latest.maxPilesToClean) {
              const claimed = new Set(
                runsRef.current
                  .filter((r) => r.runKey !== runKey)
                  .map((r) => r.targetPileId)
                  .filter((v): v is string => Boolean(v))
              );
              const nextPile = pilesRef.current.find(
                (p) =>
                  p.zoneId === zoneId &&
                  p.items.length > 0 &&
                  p.id !== pile.id &&
                  !claimed.has(p.id)
              );
              if (nextPile) {
                const lead = latest.actors[0];
                const rawTarget = clampIntoZone(zoneId, gridW, { x: nextPile.x, y: nextPile.y });
                setRuns((prev) =>
                  prev.map((r) =>
                    r.runKey === runKey
                      ? {
                          ...r,
                          phase: 'walking_to_target',
                          pilesCleaned: cleanedNow,
                          targetPileId: nextPile.id,
                          bubbleOverride: null,
                          waypoints: buildPathTo(zoneId, { x: lead.x, y: lead.y }, rawTarget, walkableRef.current)
                        }
                      : r
                  )
                );
                return;
              }
            }

            beginExiting(runKey);
          },
          1850
        );
        return;
      }

      // No pile left here — show brief patrol comment then leave
      const text = pickRandom(SCAVENGER_EMPTY_LINES);
      setRuns((prev) =>
        prev.map((r) =>
          r.runKey === runKey
            ? { ...r, phase: 'acting', lineIdx: -1, bubbleOverride: { actorIdx: 0, text } }
            : r
        )
      );
      scheduleActionTimer(runKey, () => beginExiting(runKey), 1900);
      return;
    }

    // Litterer arrived at stop point
    const isDuo = cur.actors.length === 2;
    setRuns((prev) =>
      prev.map((r) =>
        r.runKey === runKey
          ? {
              ...r,
              phase: 'acting',
              lineIdx: -1,
              actors: r.actors.map((a, idx) => ({
                ...a,
                facing: isDuo ? (idx === 0 ? 'right' : 'left') : a.facing
              }))
            }
          : r
      )
    );
    scheduleActionTimer(runKey, () => advanceLittererStop(runKey), 120);
  };

  // Reset ONLY on real zone change — never wipe all walking NPCs on timeBucket/season/eventId changes!
  useEffect(() => {
    clearSpawnAndActionTimers();
    setRuns([]);
    if (!isSupported) return;

    const scheduleSpawn = (delayMs: number) => {
      spawnTimerRef.current = window.setTimeout(() => {
        spawnTimerRef.current = null;
        startNextRun();
        const curBucket = timeBucketRef.current;
        const zonePiles = pilesRef.current.filter((p) => p.zoneId === zoneId && p.items.length > 0).length;
        const baseDelay =
          curBucket === 'ejjel'
            ? zonePiles > 0
              ? 6500 + Math.floor(Math.random() * 3500)
              : 9500 + Math.floor(Math.random() * 4500)
            : curBucket === 'nappal'
            ? 8000 + Math.floor(Math.random() * 4200)
            : 8800 + Math.floor(Math.random() * 4400);
        scheduleSpawn(baseDelay);
      }, delayMs);
    };

    scheduleSpawn(2200 + Math.floor(Math.random() * 1800));

    return () => {
      clearSpawnAndActionTimers();
    };
  }, [zoneId, gridW, isSupported]);

  // Smooth 60fps 2D waypoint movement driving DOM refs directly (isolated rafRef, per-run watchdogs)
  useEffect(() => {
    if (!isSupported) return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;

      if (!document.hidden && !pausedRef.current && runsRef.current.length > 0) {
        const finishedExitKeys: number[] = [];
        const arrivedKeys: number[] = [];
        const forceExitKeys: number[] = [];
        const flippedRunKeys = new Set<number>();

        for (const run of runsRef.current) {
          const lead = run.actors[0];
          if (!lead) {
            finishedExitKeys.push(run.runKey);
            continue;
          }

          // Continuous per-NPC lifetime & stuck watchdogs (retire ONE NPC at a time, never wipe all)
          if (run.phase !== 'walking_exit' && now - run.spawnedAt > MAX_RUN_LIFETIME_MS) {
            forceExitKeys.push(run.runKey);
            continue;
          }

          if (run.phase !== 'walking_to_target' && run.phase !== 'walking_exit') continue;

          if (Math.hypot(lead.x - run.lastPosX, lead.y - run.lastPosY) > 0.05) {
            run.lastPosX = lead.x;
            run.lastPosY = lead.y;
            run.lastProgressAt = now;
          } else if (now - run.lastProgressAt > (run.phase === 'walking_exit' ? STUCK_EXIT_TIMEOUT_MS : STUCK_PROGRESS_TIMEOUT_MS)) {
            if (run.phase === 'walking_exit') finishedExitKeys.push(run.runKey);
            else forceExitKeys.push(run.runKey);
            continue;
          }

          const target = run.waypoints[0];
          if (!target) {
            if (run.phase === 'walking_exit') finishedExitKeys.push(run.runKey);
            else arrivedKeys.push(run.runKey);
            continue;
          }

          const dx = target.x - lead.x;
          const dy = target.y - lead.y;
          const dist = Math.hypot(dx, dy);
          const step = run.speed * dt;

          let nextX = lead.x;
          let nextY = lead.y;
          let reachedWaypoint = false;
          if (dist <= step) {
            nextX = target.x;
            nextY = target.y;
            reachedWaypoint = true;
          } else {
            nextX = lead.x + (dx / dist) * step;
            nextY = lead.y + (dy / dist) * step;
          }

          let newFacing: 'left' | 'right' = lead.facing;
          if (Math.abs(dx) > 0.12 && now - run.lastFacingFlipAt > 260) {
            const desired: 'left' | 'right' = dx >= 0 ? 'right' : 'left';
            if (desired !== lead.facing) {
              newFacing = desired;
              run.lastFacingFlipAt = now;
              flippedRunKeys.add(run.runKey);
            }
          }

          lead.x = nextX;
          lead.y = nextY;
          lead.facing = newFacing;
          applyActorDomTransform(`${run.runKey}_0`, nextX, nextY);

          if (run.actors.length === 2) {
            const partner = run.actors[1];
            const offset = newFacing === 'right' ? -0.95 : 0.95;
            const px = lead.x + offset;
            const py = lead.y + 0.06;
            partner.x += (px - partner.x) * Math.min(1, dt * 6);
            partner.y += (py - partner.y) * Math.min(1, dt * 6);
            partner.facing = newFacing;
            applyActorDomTransform(`${run.runKey}_1`, partner.x, partner.y);
          }

          if (reachedWaypoint) {
            run.waypoints.shift();
            if (run.waypoints.length === 0) {
              if (run.phase === 'walking_exit') finishedExitKeys.push(run.runKey);
              else arrivedKeys.push(run.runKey);
            }
          }
        }

        if (finishedExitKeys.length > 0) {
          for (const fk of finishedExitKeys) clearActorTimer(fk);
          setRuns((prev) => prev.filter((r) => !finishedExitKeys.includes(r.runKey)));
        } else if (flippedRunKeys.size > 0) {
          // Only clone the specific run(s) whose facing changed so other NPCs don't re-render
          setRuns((prev) =>
            prev.map((r) =>
              flippedRunKeys.has(r.runKey)
                ? { ...r, actors: r.actors.map((a) => ({ ...a })) }
                : r
            )
          );
        }
        for (const rk of forceExitKeys) {
          beginExiting(rk);
        }
        for (const rk of arrivedKeys) {
          handleArrivalAtTarget(rk);
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [zoneId, gridW, isSupported]);

  if (!isSupported || runs.length === 0) return null;

  return (
    <div
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {runs.flatMap((run) => {
        const isWalking = run.phase === 'walking_to_target' || run.phase === 'walking_exit';
        const activeLine = run.phase === 'acting' && run.lineIdx >= 0 ? run.lines[run.lineIdx] : null;

        return run.actors.map((actor, idx) => {
          const actorKey = `${run.runKey}_${idx}`;
          const footPctY = ((actor.y + 0.85) / 11) * 100;
          const depthScale = getDepthScale(zoneId, actor.y + 0.85);
          const zIndex = Math.round(footPctY * 7.68) + 2;
          const leftPct = (actor.x / gridW) * 100;

          const overrideBubble =
            run.bubbleOverride && run.bubbleOverride.actorIdx === idx ? run.bubbleOverride.text : null;
          const speechText = overrideBubble ?? (activeLine?.actorIdx === idx ? activeLine.text : null);
          const isScavenger = run.role === 'scavenger';

          return (
            <div
              key={actor.id}
              ref={(el) => {
                if (el) domRefs.current.set(actorKey, el);
                else domRefs.current.delete(actorKey);
              }}
              className="absolute pointer-events-none flex items-end justify-center"
              style={{
                left: `${leftPct}%`,
                top: `${footPctY}%`,
                height: `${(ZONE_CHARACTER_SCALE[zoneId].npcHeightPct / 11).toFixed(2)}%`,
                aspectRatio: '1 / 1',
                transform: `translate(-50%, -100%) scale(${depthScale})`,
                transformOrigin: '50% 100%',
                zIndex,
                opacity: 0.98
              }}
            >
              {/* Speech Bubble */}
              {speechText && (
                <div
                  key={`${run.runKey}_${idx}_${speechText}`}
                  className="absolute bottom-[94%] left-1/2 -translate-x-1/2 w-[180px] sm:w-[225px] z-30 animate-thought-pop"
                >
                  <div
                    className={`border-2 shadow-[0_6px_18px_rgba(0,0,0,0.45)] px-2.5 py-1.5 rounded-lg text-[10px] sm:text-[11px] leading-snug font-medium text-center ${
                      isScavenger
                        ? 'bg-[#ecfdf5]/96 text-slate-900 border-emerald-700'
                        : 'bg-[#f8f5ec]/96 text-slate-900 border-slate-900'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-center gap-1 text-[8px] font-pixel mb-0.5 uppercase tracking-wide ${
                        isScavenger ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {isScavenger ? (
                        <Recycle className="w-2.5 h-2.5 text-emerald-700" />
                      ) : actor.def.isPhoneCaller ? (
                        <Phone className="w-2.5 h-2.5 text-emerald-700" />
                      ) : null}
                      <span>{actor.def.label}</span>
                    </div>
                    <TypewriterText
                      text={speechText}
                      speedMs={20}
                      startDelayMs={80}
                      cursorClassName={isScavenger ? 'bg-emerald-700' : 'bg-slate-700'}
                    />
                  </div>
                  <div
                    className={`w-2.5 h-2.5 border-r-2 border-b-2 rotate-45 mx-auto -mt-[5px] ${
                      isScavenger
                        ? 'bg-[#ecfdf5] border-emerald-700'
                        : 'bg-[#f8f5ec] border-slate-900'
                    }`}
                  />
                </div>
              )}

              {/* Subtle Role Icon when walking */}
              {!speechText && isScavenger && (
                <div className="absolute top-[6%] left-1/2 -translate-x-1/2 bg-[#0d1f18]/90 border border-emerald-400/80 rounded-full p-1 shadow">
                  <Recycle className="w-2.5 h-2.5 text-emerald-300" />
                </div>
              )}
              {!speechText && !isScavenger && actor.def.isPhoneCaller && (
                <div className="absolute top-[8%] left-1/2 -translate-x-1/2 bg-slate-950/85 border border-emerald-400/75 rounded-full p-1 shadow">
                  <Phone className="w-2.5 h-2.5 text-emerald-300" />
                </div>
              )}

              <HdNpcSprite
                variant={actor.def.variant}
                npcId={actor.id}
                appearanceOverride={actor.appearance}
                facing={actor.facing}
                dir={actor.facing === 'right' ? 'east' : 'west'}
                isMoving={isWalking}
                fullHeight
              />
            </div>
          );
        });
      })}
    </div>
  );
};
