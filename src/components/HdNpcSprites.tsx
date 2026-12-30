import React, { useEffect, useMemo, useRef } from 'react';
import { MapNpc, PlayerAppearance } from '../types/game';
import { getNpcAppearance } from '../utils/npcAppearances';
import { setSpritePoseKey } from '../utils/spriteCache';
import { computeNpcAnimState, draw16BitNpcFrame } from './cast16BitSprites';
import { isCartoonNpcId, loadCartoonNpc, renderCartoonNpc } from './cartoon/npcCartoonRenderer';
import { HeroDir8 } from './hero16BitSprite';
import {
  preloadHeroDirectional,
  renderHeroDirectional,
  subscribeHeroBaseLoaded
} from './heroDirectionalRenderer';
import { computePigeonAnimState, drawPigeonNpc128 } from './PigeonSprite';
import {
  CharacterFXTheme,
  applyCharacterSurfaceFX
} from '../utils/characterSurfaceFX';
import { DEFAULT_SEASON, START_GAME_MINUTES, SeasonId } from '../utils/timeOfDay';

export const HdNpcSprite = React.memo(function HdNpcSprite({
  variant,
  npcId,
  facing = 'left',
  dir,
  isMoving = false,
  fullHeight = false,
  size = 128,
  disableDropShadow = false,
  npcTileX,
  npcTileY,
  playerPosRef,
  trackPlayer = true,
  rimTheme = 'panel',
  gameMinutes = START_GAME_MINUTES,
  season = DEFAULT_SEASON,
  applyWorldLighting = true,
  posture,
  appearanceOverride
}: {
  variant: MapNpc['spriteVariant'];
  npcId?: string;
  facing?: 'left' | 'right';
  dir?: HeroDir8;
  isMoving?: boolean;
  fullHeight?: boolean;
  size?: number;
  disableDropShadow?: boolean;
  npcTileX?: number;
  npcTileY?: number;
  playerPosRef?: React.RefObject<{ x: number; y: number }>;
  trackPlayer?: boolean;
  rimTheme?: CharacterFXTheme;
  gameMinutes?: number;
  season?: SeasonId;
  applyWorldLighting?: boolean;
  posture?: 'standing' | 'seated';
  appearanceOverride?: PlayerAppearance;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const poseRevRef = useRef<number>(0);
  const isCartoonNpc = !appearanceOverride && isCartoonNpcId(npcId);
  const isHumanoid =
    Boolean(appearanceOverride) ||
    (!isCartoonNpc &&
      (variant === 'prof' ||
        variant === 'inspector' ||
        variant === 'shopkeeper' ||
        variant === 'villager'));
  const isHighRes = isCartoonNpc || isHumanoid;

  const appearance = useMemo(
    () => (appearanceOverride ? appearanceOverride : isHumanoid ? getNpcAppearance(variant, npcId) : null),
    [appearanceOverride, isHumanoid, variant, npcId]
  );

  const resolvedDir: HeroDir8 = dir ?? (facing === 'right' ? 'east' : 'west');
  const lightingBucket = Math.floor((((gameMinutes % 1440) + 1440) % 1440) / 15);
  const gameMinutesRef = useRef<number>(gameMinutes);
  gameMinutesRef.current = gameMinutes;

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isCartoonNpc && npcId && isCartoonNpcId(npcId)) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      let cancelled = false;
      let rafId = 0;

      const getLookDelta = () => {
        if (!trackPlayer || !playerPosRef?.current || npcTileX === undefined || npcTileY === undefined) {
          return null;
        }
        return {
          dx: playerPosRef.current.x - npcTileX,
          dy: playerPosRef.current.y - npcTileY
        };
      };

      const drawCartoon = (t: number) => {
        if (cancelled) return;
        const lightingOpts = { applyWorldLighting, rimTheme, gameMinutes: gameMinutesRef.current, season };
        const ok = renderCartoonNpc(ctx, npcId, facing, t, disableDropShadow, getLookDelta(), lightingOpts, isMoving, posture);
        if (ok) {
          const look = getLookDelta();
          const lookKey = look ? `${Math.round(look.dx * 2)}_${Math.round(look.dy * 2)}` : 'n';
          const bucket = Math.floor(t * (isMoving ? 10 : 3));
          setSpritePoseKey(c, `cartoon|${npcId}|${facing}|${posture ?? ''}|${isMoving ? 'm' : 'i'}|${lookKey}|${bucket}`);
        } else {
          loadCartoonNpc(npcId).then(() => {
            if (!cancelled) {
              const drawn = renderCartoonNpc(
                ctx,
                npcId,
                facing,
                performance.now() / 1000,
                disableDropShadow,
                getLookDelta(),
                { applyWorldLighting, rimTheme, gameMinutes: gameMinutesRef.current, season },
                isMoving,
                posture
              );
              if (drawn) {
                setSpritePoseKey(c, `cartoon|${npcId}|${facing}|${posture ?? ''}|init`);
              }
            }
          });
        }
      };

      let lastDraw = performance.now();
      drawCartoon(lastDraw / 1000);
      if (prefersReduced) {
        return () => {
          cancelled = true;
        };
      }

      const intervalMs = isMoving ? 33 : 90; // ~30fps moving, ~11fps idle
      const renderLoop = (now: number) => {
        if (!document.hidden && now - lastDraw >= intervalMs) {
          lastDraw = now;
          drawCartoon(now / 1000);
        }
        rafId = requestAnimationFrame(renderLoop);
      };
      rafId = requestAnimationFrame(renderLoop);
      return () => {
        cancelled = true;
        cancelAnimationFrame(rafId);
      };
    }

    // High-resolution Bob's Burgers-style directional renderer for all other humanoid NPCs
    if (isHumanoid && appearance) {
      preloadHeroDirectional(appearance.gender);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      let rafId = 0;
      const idleSeed = (npcId ?? variant).split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) * 0.37;
      const drawHumanoid = (t: number) => {
        const animT = prefersReduced ? 0 : t;
        const moveActive = prefersReduced ? false : isMoving;
        const W = c.width;
        const H = c.height;
        const doIdle = !prefersReduced && !moveActive;
        let drawn = false;
        if (doIdle) {
          const dur = 4.6;
          const pos = ((animT + idleSeed * 1.9) % (dur * 3) + dur * 3) % (dur * 3);
          const beat = Math.floor(pos / dur);
          const p = (pos % dur) / dur;
          const env = Math.sin(p * Math.PI) ** 2;
          const tx = beat === 0 ? Math.sin(p * Math.PI * 2) * W * 0.012 * env : 0;
          const ty = beat === 2 ? -Math.abs(Math.sin(p * Math.PI * 4)) * H * 0.012 * env : 0;
          const rot = beat === 0 ? Math.sin(p * Math.PI * 2) * 0.028 * env : beat === 2 ? Math.sin(p * Math.PI * 2) * 0.016 * env : 0;
          const sx = beat === 1 ? 1 + 0.028 * env : 1;
          const sy = beat === 1 ? 1 + 0.024 * env : 1;
          ctx.save();
          ctx.clearRect(0, 0, W, H);
          ctx.translate(W * 0.5 + tx, H * 0.96 + ty);
          if (rot) ctx.rotate(rot);
          ctx.scale(sx, sy);
          ctx.translate(-W * 0.5, -H * 0.96);
          drawn = renderHeroDirectional(
            ctx,
            appearance,
            resolvedDir,
            animT,
            false,
            'full',
            disableDropShadow,
            {
              applyWorldLighting,
              rimTheme,
              gameMinutes,
              season
            }
          );
          ctx.restore();
        } else {
          drawn = renderHeroDirectional(
            ctx,
            appearance,
            resolvedDir,
            animT,
            moveActive,
            'full',
            disableDropShadow,
            {
              applyWorldLighting,
              rimTheme,
              gameMinutes: gameMinutesRef.current,
              season
            }
          );
        }
        if (drawn) {
          const bucket = Math.floor(animT * (moveActive ? 10 : 3));
          setSpritePoseKey(c, `hdnpc|${npcId ?? variant}|${resolvedDir}|${moveActive ? 'm' : 'i'}|${bucket}`);
        }
      };

      const unsubscribe = subscribeHeroBaseLoaded(() => {
        drawHumanoid(performance.now() / 1000);
      });

      if (prefersReduced) {
        drawHumanoid(0);
        return () => unsubscribe();
      }

      const intervalMs = isMoving ? 33 : 90;
      let lastDraw = performance.now();
      drawHumanoid(lastDraw / 1000);
      const renderLoop = (now: number) => {
        rafId = requestAnimationFrame(renderLoop);
        if (document.hidden || now - lastDraw < intervalMs) return;
        lastDraw = now;
        drawHumanoid(now / 1000);
      };
      rafId = requestAnimationFrame(renderLoop);
      return () => {
        unsubscribe();
        if (rafId) cancelAnimationFrame(rafId);
      };
    }

    // Non-humanoid pixel sprites (pigeon, clue_note, cryptid_shrine)
    ctx.imageSmoothingEnabled = false;

    const hrBucket = Math.floor((((gameMinutes % 1440) + 1440) % 1440) / 120);
    const fxKey = `${applyWorldLighting ? 1 : 0}|${rimTheme}|${season}|${hrBucket}`;
    const applyNpcFX = () => {
      if (!applyWorldLighting) return;
      applyCharacterSurfaceFX(ctx, 128, 128, {
        theme: rimTheme,
        gameMinutes,
        season,
        strength: 0.85,
        isPixelArt: true,
        floorAO: true
      });
    };

    const drawFrame = (t: number) => {
      if (variant === 'pigeon') {
        const pa = computePigeonAnimState(t, npcId);
        const hopPx = isMoving ? Math.round(Math.abs(Math.sin(t * 15)) * 7) : 0;
        const key = `hd16|pigeon|${npcId ?? ''}|${facing}|${pa.pose}|${pa.blink ? 1 : 0}|${pa.dx}|${hopPx}|${fxKey}`;
        if (!setSpritePoseKey(c, key)) return;
        ctx.clearRect(0, 0, 128, 128);
        if (hopPx > 0) {
          ctx.save();
          ctx.translate(0, -hopPx);
          drawPigeonNpc128(ctx, npcId, facing, t);
          ctx.restore();
        } else {
          drawPigeonNpc128(ctx, npcId, facing, t);
        }
        applyNpcFX();
        return;
      }
      if (variant === 'clue_note') {
        const fl = Math.sin(t * 3.1) > 0.2 ? -1 : 0;
        const sp = Math.sin(t * 5) > 0.25 ? 1 : 0;
        if (!setSpritePoseKey(c, `hd16|clue|${fl}|${sp}`)) return;
        draw16BitNpcFrame(ctx, variant, npcId, facing, t);
        return;
      }
      const anim = computeNpcAnimState(t);
      const key = `hd16|${variant}|${npcId ?? ''}|${facing}|${anim.frame}|${anim.propTick}|${fxKey}`;
      if (!setSpritePoseKey(c, key)) return;
      draw16BitNpcFrame(ctx, variant, npcId, facing, t);
      applyNpcFX();
    };

    if (prefersReduced) {
      drawFrame(0.4);
      return;
    }

    let rafId = 0;
    let lastDraw = performance.now();
    const intervalMs = isMoving ? 33 : 90;
    drawFrame(lastDraw / 1000);
    const render = (now: number) => {
      if (!document.hidden && now - lastDraw >= intervalMs) {
        lastDraw = now;
        drawFrame(now / 1000);
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [variant, npcId, facing, resolvedDir, isMoving, isHumanoid, isCartoonNpc, appearance, disableDropShadow, npcTileX, npcTileY, playerPosRef, trackPlayer, rimTheme, lightingBucket, season, applyWorldLighting]);

  const canvasRes = isHighRes ? (fullHeight ? 384 : 256) : 128;

  return (
    <canvas
      ref={ref}
      width={canvasRes}
      height={canvasRes}
      style={fullHeight ? undefined : { width: size, height: size }}
      className={`${isHighRes ? '' : 'pixelated'} ${
        fullHeight ? 'h-full w-auto aspect-square' : ''
      }`}
      aria-hidden="true"
    />
  );
});
