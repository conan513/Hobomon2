import React, { useEffect, useMemo, useRef } from 'react';
import { MapNpc } from '../types/game';
import { getNpcAppearance } from '../utils/npcAppearances';
import { setSpritePoseKey } from '../utils/spriteCache';
import { computeNpcAnimState, draw16BitNpcFrame } from './cast16BitSprites';
import { isCartoonNpcId, loadCartoonNpc, renderCartoonNpc } from './cartoon/npcCartoonRenderer';
import { HeroDir8, computeHeroAnimFrame, draw16BitHeroFrame } from './hero16BitSprite';
import { computePigeonAnimState, drawPigeonNpc128 } from './PigeonSprite';
import {
  CharacterFXTheme,
  applyCharacterSurfaceFX
} from '../utils/characterSurfaceFX';
import { DEFAULT_SEASON, START_GAME_MINUTES, SeasonId } from '../utils/timeOfDay';

export const HdNpcSprite: React.FC<{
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
}> = ({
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
  applyWorldLighting = true
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const isCartoonNpc = isCartoonNpcId(npcId);
  const isHumanoid =
    !isCartoonNpc &&
    (variant === 'prof' ||
      variant === 'inspector' ||
      variant === 'shopkeeper' ||
      variant === 'villager');

  const appearance = useMemo(
    () => (isHumanoid ? getNpcAppearance(variant, npcId) : null),
    [isHumanoid, variant, npcId]
  );

  const resolvedDir: HeroDir8 = dir ?? (facing === 'right' ? 'east' : 'west');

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

      const lightingOpts = { applyWorldLighting, rimTheme, gameMinutes, season };
      const drawCartoon = (t: number) => {
        if (cancelled) return;
        const ok = renderCartoonNpc(ctx, npcId, facing, t, disableDropShadow, getLookDelta(), lightingOpts);
        if (!ok) {
          loadCartoonNpc(npcId).then(() => {
            if (!cancelled) {
              renderCartoonNpc(ctx, npcId, facing, performance.now() / 1000, disableDropShadow, getLookDelta(), lightingOpts);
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

      const intervalMs = isMoving ? 33 : 50;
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
        const key = `hd16|pigeon|${npcId ?? ''}|${facing}|${pa.pose}|${pa.blink ? 1 : 0}|${pa.dx}|${fxKey}`;
        if (!setSpritePoseKey(c, key)) return;
        drawPigeonNpc128(ctx, npcId, facing, t);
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
      if (isHumanoid && appearance) {
        const moveActive = prefersReduced ? false : isMoving;
        const frame = computeHeroAnimFrame(t, moveActive);
        const key = `npc16|${variant}|${npcId ?? ''}|${resolvedDir}|${moveActive ? 1 : 0}|${frame}|${fxKey}`;
        if (!setSpritePoseKey(c, key)) return;
        draw16BitHeroFrame(ctx, appearance, resolvedDir, t, moveActive, disableDropShadow);
        applyNpcFX();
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
    const intervalMs = isMoving ? 33 : 66;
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
  }, [variant, npcId, facing, resolvedDir, isMoving, isHumanoid, isCartoonNpc, appearance, disableDropShadow, npcTileX, npcTileY, playerPosRef, trackPlayer, rimTheme, gameMinutes, season, applyWorldLighting]);

  return (
    <canvas
      ref={ref}
      width={isCartoonNpc ? 256 : 128}
      height={isCartoonNpc ? 256 : 128}
      style={fullHeight ? undefined : { width: size, height: size }}
      className={`${isCartoonNpc ? '' : 'pixelated'} ${
        fullHeight ? 'h-full w-auto aspect-square' : ''
      }`}
      aria-hidden="true"
    />
  );
};
