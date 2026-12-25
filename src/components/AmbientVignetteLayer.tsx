import React, { useEffect, useRef, useState } from 'react';
import { Phone } from 'lucide-react';
import { AmbientVignetteScript, pickAmbientVignette } from '../data/ambientVignettes';
import { DistrictEventId, TimeBucket } from '../data/worldEncounters';
import { ZoneId } from '../types/game';
import { getDepthScale } from '../utils/depthPerspective';
import { SeasonId } from '../utils/timeOfDay';
import { HdNpcSprite } from './HdNpcSprites';

interface AmbientVignetteLayerProps {
  zoneId: ZoneId;
  gridW: number;
  timeBucket: TimeBucket;
  season: SeasonId;
  eventId: DistrictEventId;
  /** Pause spawning/advancing while player is in battle or modal dialogue. */
  paused?: boolean;
}

type VignettePhase = 'entering' | 'talking' | 'exiting';

interface ActiveRun {
  script: AmbientVignetteScript;
  phase: VignettePhase;
  fromSide: 'left' | 'right';
  exitSide: 'left' | 'right';
  /** Normalized tile Y positions (around rows 8.4–9.0 on sidewalks). */
  walkY: number;
  targetX0: number;
  targetX1: number;
  x0: number;
  x1: number;
  facing0: 'left' | 'right';
  facing1: 'left' | 'right';
  lineIdx: number;
  runKey: number;
}

const SUPPORTED_ZONES = new Set<ZoneId>([
  'panel_courtyard',
  'panel_storage',
  'panel_parking',
  'panel_playground'
]);

const WALK_SPEED_TILES_PER_SEC = 2.15;

export const AmbientVignetteLayer: React.FC<AmbientVignetteLayerProps> = ({
  zoneId,
  gridW,
  timeBucket,
  season,
  eventId,
  paused = false
}) => {
  const [run, setRun] = useState<ActiveRun | null>(null);
  const recentIdsRef = useRef<string[]>([]);
  const runCounterRef = useRef<number>(1);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const runRef = useRef<ActiveRun | null>(null);
  const pausedRef = useRef<boolean>(paused);
  const actorDomRefs = useRef<[HTMLDivElement | null, HTMLDivElement | null]>([null, null]);

  runRef.current = run;
  pausedRef.current = paused;

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const spawnNextRun = () => {
    if (!SUPPORTED_ZONES.has(zoneId)) return;
    if (pausedRef.current) {
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        spawnNextRun();
      }, 2000);
      return;
    }
    const script = pickAmbientVignette(
      zoneId,
      timeBucket,
      season,
      eventId,
      recentIdsRef.current
    );
    if (!script) return;
    recentIdsRef.current = [script.id, ...recentIdsRef.current.slice(0, 6)];

    const fromSide: 'left' | 'right' = Math.random() < 0.5 ? 'left' : 'right';
    const exitSide: 'left' | 'right' =
      Math.random() < 0.55 ? (fromSide === 'left' ? 'right' : 'left') : fromSide;

    const walkY = 8.45 + Math.random() * 0.5;
    const margin = 4.6;
    const stopCenter = margin + Math.random() * Math.max(4, gridW - margin * 2);
    const isDuo = script.actors.length === 2;

    // Comfortable conversational spacing matching the tall HD-2D sprite scale
    const targetX0 = isDuo ? stopCenter - 1.1 : stopCenter;
    const targetX1 = isDuo ? stopCenter + 1.1 : stopCenter;

    const startX0 = fromSide === 'left' ? -1.6 : gridW + 1.1;
    const startX1 = isDuo
      ? fromSide === 'left'
        ? -3.3
        : gridW + 2.8
      : startX0;

    setRun({
      script,
      phase: 'entering',
      fromSide,
      exitSide,
      walkY,
      targetX0,
      targetX1,
      x0: startX0,
      x1: startX1,
      facing0: fromSide === 'left' ? 'right' : 'left',
      facing1: fromSide === 'left' ? 'right' : 'left',
      lineIdx: -1,
      runKey: runCounterRef.current++
    });
  };

  // Reset cleanly on zone/time/season change
  useEffect(() => {
    clearTimers();
    setRun(null);
    if (!SUPPORTED_ZONES.has(zoneId)) return;

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      spawnNextRun();
    }, 2400 + Math.floor(Math.random() * 2200));

    return () => {
      clearTimers();
    };
  }, [zoneId, gridW, timeBucket, season, eventId]);

  // Animate articulated walking during 'entering' and 'exiting'
  useEffect(() => {
    if (!run || (run.phase !== 'entering' && run.phase !== 'exiting')) return;

    lastTimeRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;

      const cur = runRef.current;
      if (!cur || (cur.phase !== 'entering' && cur.phase !== 'exiting')) return;

      if (pausedRef.current) {
        rafRef.current = window.requestAnimationFrame(tick);
        return;
      }

      const isDuo = cur.script.actors.length === 2;
      const destX0 =
        cur.phase === 'entering'
          ? cur.targetX0
          : cur.exitSide === 'left'
          ? -2.2
          : gridW + 2.0;
      const destX1 =
        cur.phase === 'entering'
          ? cur.targetX1
          : cur.exitSide === 'left'
          ? -3.9
          : gridW + 3.7;

      const moveToward = (x: number, dest: number) => {
        const diff = dest - x;
        const step = WALK_SPEED_TILES_PER_SEC * dt;
        if (Math.abs(diff) <= step) return dest;
        return x + Math.sign(diff) * step;
      };

      const nextX0 = moveToward(cur.x0, destX0);
      const nextX1 = isDuo ? moveToward(cur.x1, destX1) : nextX0;
      const done0 = Math.abs(nextX0 - destX0) < 0.02;
      const done1 = !isDuo || Math.abs(nextX1 - destX1) < 0.02;

      if (done0 && done1) {
        if (cur.phase === 'entering') {
          setRun({
            ...cur,
            x0: destX0,
            x1: destX1,
            facing0: isDuo ? 'right' : cur.fromSide === 'left' ? 'right' : 'left',
            facing1: 'left',
            phase: 'talking',
            lineIdx: 0
          });
        } else {
          setRun(null);
          timerRef.current = window.setTimeout(() => {
            timerRef.current = null;
            spawnNextRun();
          }, 7000 + Math.floor(Math.random() * 6500));
        }
        return;
      }

      cur.x0 = nextX0;
      cur.x1 = nextX1;
      cur.facing0 = destX0 >= cur.x0 ? 'right' : 'left';
      cur.facing1 = destX1 >= cur.x1 ? 'right' : 'left';

      // Move walking NPC DOM nodes directly (zero React re-renders per frame!)
      const el0 = actorDomRefs.current[0];
      if (el0) el0.style.left = `${(nextX0 / gridW) * 100}%`;
      if (isDuo) {
        const el1 = actorDomRefs.current[1];
        if (el1) el1.style.left = `${(nextX1 / gridW) * 100}%`;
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
  }, [run?.runKey, run?.phase, gridW, zoneId, timeBucket, season, eventId]);

  // Step through speech bubbles while 'talking'
  useEffect(() => {
    if (!run || run.phase !== 'talking') return;
    const line = run.script.lines[run.lineIdx];
    if (!line) {
      setRun({
        ...run,
        phase: 'exiting',
        lineIdx: -1,
        facing0: run.exitSide,
        facing1: run.exitSide
      });
      return;
    }

    const duration =
      line.durationMs ?? Math.max(2600, Math.min(4400, 1400 + line.text.length * 42));
    const t = window.setTimeout(() => {
      const cur = runRef.current;
      if (!cur || cur.runKey !== run.runKey || cur.phase !== 'talking') return;
      const nextIdx = cur.lineIdx + 1;
      if (nextIdx >= cur.script.lines.length) {
        setRun({
          ...cur,
          phase: 'exiting',
          lineIdx: -1,
          facing0: cur.exitSide,
          facing1: cur.exitSide
        });
      } else {
        setRun({ ...cur, lineIdx: nextIdx });
      }
    }, duration);

    return () => window.clearTimeout(t);
  }, [run?.runKey, run?.phase, run?.lineIdx]);

  if (!run || !SUPPORTED_ZONES.has(zoneId)) return null;

  const isWalking = run.phase === 'entering' || run.phase === 'exiting';
  const activeLine = run.phase === 'talking' ? run.script.lines[run.lineIdx] : null;
  const footPctY = ((run.walkY + 0.85) / 11) * 100;
  const depthScale = getDepthScale(zoneId, run.walkY + 0.85);
  const zIndex = Math.round(footPctY * 7.68) + 2;

  return (
    <div
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {run.script.actors.map((actor, idx) => {
        const ax = idx === 0 ? run.x0 : run.x1;
        const facing = idx === 0 ? run.facing0 : run.facing1;
        const isSpeaking = activeLine?.actorIdx === idx;
        const leftPct = (ax / gridW) * 100;

        return (
          <div
            key={`${run.runKey}_${actor.id}`}
            ref={(el) => {
              if (idx === 0 || idx === 1) actorDomRefs.current[idx] = el;
            }}
            className="absolute pointer-events-none flex items-end justify-center"
            style={{
              left: `${leftPct}%`,
              top: `${footPctY}%`,
              // Match OverworldMap's exact exterior character height (355% of 1/11th row ≈ 32.27%)
              height: '32.27%',
              aspectRatio: '1 / 1',
              transform: `translate(-50%, -100%) scale(${depthScale})`,
              transformOrigin: '50% 100%',
              zIndex,
              opacity: 0.98
            }}
          >
            {/* Floating Everyday Speech Bubble positioned cleanly right above tall head */}
            {isSpeaking && activeLine && (
              <div
                key={`${run.runKey}_${run.lineIdx}`}
                className="absolute bottom-[94%] left-1/2 -translate-x-1/2 w-[185px] sm:w-[235px] z-30 animate-thought-pop"
              >
                <div className="bg-[#f8f5ec]/96 text-slate-900 border-2 border-slate-900 shadow-[0_6px_18px_rgba(0,0,0,0.42)] px-2.5 py-1.5 rounded-lg text-[10px] sm:text-[11px] leading-snug font-medium text-center">
                  <div className="flex items-center justify-center gap-1 text-[8px] font-pixel text-slate-500 mb-0.5 uppercase tracking-wide">
                    {actor.isPhoneCaller && (
                      <Phone className="w-2.5 h-2.5 text-emerald-700" />
                    )}
                    <span>{actor.label}</span>
                  </div>
                  <span>{activeLine.text}</span>
                </div>
                <div className="w-2.5 h-2.5 bg-[#f8f5ec] border-r-2 border-b-2 border-slate-900 rotate-45 mx-auto -mt-[5px]" />
              </div>
            )}

            {/* Subtle Phone Icon when caller is walking */}
            {actor.isPhoneCaller && !isSpeaking && (
              <div className="absolute top-[8%] left-1/2 -translate-x-1/2 bg-slate-950/85 border border-emerald-400/75 rounded-full p-1 shadow">
                <Phone className="w-2.5 h-2.5 text-emerald-300" />
              </div>
            )}

            {/* Ground Contact Shadow matching hero */}
            <div className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[44%] h-[9%] bg-black/42 rounded-full blur-[2px]" />

            {/* Tall Crisp 16-bit Articulated Character with Real Walk Cycle */}
            <HdNpcSprite
              variant={actor.variant}
              npcId={actor.id}
              facing={facing}
              dir={facing === 'right' ? 'east' : 'west'}
              isMoving={isWalking}
              fullHeight
              disableDropShadow
            />
          </div>
        );
      })}
    </div>
  );
};
