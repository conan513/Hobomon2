import React, { useEffect, useRef } from 'react';
import { MapNpc } from '../types/game';
import { setSpritePoseKey } from '../utils/spriteCache';
import { computeNpcAnimState, draw16BitNpcFrame } from './cast16BitSprites';
import { computePigeonAnimState, drawPigeonNpc128 } from './PigeonSprite';

export const HdNpcSprite: React.FC<{
  variant: MapNpc['spriteVariant'];
  npcId?: string;
  facing?: 'left' | 'right';
  fullHeight?: boolean;
  size?: number;
  disableDropShadow?: boolean;
}> = ({
  variant,
  npcId,
  facing = 'left',
  fullHeight = false,
  size = 128,
  disableDropShadow = false
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      const { frame, propTick } = computeNpcAnimState(t);
      const key = `hd16|${variant}|${npcId ?? ''}|${facing}|${frame}|${propTick}`;
      if (!setSpritePoseKey(c, key)) return;
      draw16BitNpcFrame(ctx, variant, npcId, facing, t);
    };

    if (prefersReduced) {
      drawFrame(0.4);
      return;
    }

    let rafId = 0;
    drawFrame(performance.now() / 1000);
    const render = (now: number) => {
      drawFrame(now / 1000);
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => cancelAnimationFrame(rafId);
  }, [variant, npcId, facing]);

  return (
    <canvas
      ref={ref}
      width={128}
      height={128}
      style={fullHeight ? undefined : { width: size, height: size }}
      className={`pixelated ${disableDropShadow ? '' : 'drop-shadow-[0_6px_12px_rgba(0,0,0,0.48)]'} ${
        fullHeight ? 'h-full w-auto aspect-square' : ''
      }`}
      aria-hidden="true"
    />
  );
};
