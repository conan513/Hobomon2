import React, { useEffect, useMemo, useRef } from 'react';
import { MapNpc } from '../types/game';
import { getNpcAppearance } from '../utils/npcAppearances';
import { setSpritePoseKey } from '../utils/spriteCache';
import { computeNpcAnimState, draw16BitNpcFrame } from './cast16BitSprites';
import { isCartoonNpcId, loadCartoonNpc, renderCartoonNpc } from './cartoon/npcCartoonRenderer';
import { HeroDir8, computeHeroAnimFrame, draw16BitHeroFrame } from './hero16BitSprite';
import { computePigeonAnimState, drawPigeonNpc128 } from './PigeonSprite';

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
  trackPlayer = true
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

      const drawCartoon = (t: number) => {
        if (cancelled) return;
        const ok = renderCartoonNpc(ctx, npcId, facing, t, disableDropShadow, getLookDelta());
        if (!ok) {
          loadCartoonNpc(npcId).then(() => {
            if (!cancelled) {
              renderCartoonNpc(ctx, npcId, facing, performance.now() / 1000, disableDropShadow, getLookDelta());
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

    const drawFrame = (t: number) => {
      if (variant === 'pigeon') {
        const pa = computePigeonAnimState(t, npcId);
        const key = `hd16|pigeon|${npcId ?? ''}|${facing}|${pa.pose}|${pa.blink ? 1 : 0}|${pa.dx}`;
        if (!setSpritePoseKey(c, key)) return;
        drawPigeonNpc128(ctx, npcId, facing, t);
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
        const key = `npc16|${variant}|${npcId ?? ''}|${resolvedDir}|${moveActive ? 1 : 0}|${frame}`;
        if (!setSpritePoseKey(c, key)) return;
        draw16BitHeroFrame(ctx, appearance, resolvedDir, t, moveActive, disableDropShadow);
        return;
      }
      const anim = computeNpcAnimState(t);
      const key = `hd16|${variant}|${npcId ?? ''}|${facing}|${anim.frame}|${anim.propTick}`;
      if (!setSpritePoseKey(c, key)) return;
      draw16BitNpcFrame(ctx, variant, npcId, facing, t);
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
  }, [variant, npcId, facing, resolvedDir, isMoving, isHumanoid, isCartoonNpc, appearance, disableDropShadow, npcTileX, npcTileY, playerPosRef, trackPlayer]);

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
