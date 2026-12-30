import React, { useEffect, useRef } from 'react';
import { HeroHeldBagsProp, PlayerAppearance } from '../types/game';
import { HeroDir8, toDir4 } from './hero16BitSprite';
import {
  HeroArmPose,
  HeroGripTarget,
  HeroLightingTheme,
  preloadHeroDirectional,
  renderHeroDirectional,
  subscribeHeroBaseLoaded
} from './heroDirectionalRenderer';
import { DEFAULT_SEASON, START_GAME_MINUTES, SeasonId } from '../utils/timeOfDay';
import { setSpritePoseKey } from '../utils/spriteCache';

export const HeroCustomSprite: React.FC<{
  appearance: PlayerAppearance;
  size?: number;
  facing?: 'left' | 'right';
  dir8?: HeroDir8;
  isMoving?: boolean;
  fullHeight?: boolean;
  disableDropShadow?: boolean;
  hideGroundShadow?: boolean;
  silhouette?: boolean;
  applyWorldLighting?: boolean;
  rimTheme?: HeroLightingTheme;
  gameMinutes?: number;
  season?: SeasonId;
  gripTarget?: HeroGripTarget;
  armPose?: HeroArmPose;
  heldBags?: HeroHeldBagsProp;
}> = ({
  appearance,
  size = 148,
  facing = 'right',
  dir8,
  isMoving = false,
  fullHeight = false,
  hideGroundShadow = false,
  silhouette = false,
  applyWorldLighting = true,
  rimTheme = 'panel',
  gameMinutes = START_GAME_MINUTES,
  season = DEFAULT_SEASON,
  gripTarget,
  armPose,
  heldBags
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const poseRevRef = useRef<number>(0);
  const resolvedDir8: HeroDir8 = dir8 ?? (facing === 'left' ? 'west' : 'east');
  const resolvedDir4 = toDir4(resolvedDir8);
  const lightingBucket = Math.floor((((gameMinutes % 1440) + 1440) % 1440) / 15);
  const gameMinutesRef = useRef<number>(gameMinutes);
  gameMinutesRef.current = gameMinutes;

  useEffect(() => {
    preloadHeroDirectional(appearance.gender);
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const drawFrame = (t: number) => {
      const animT = prefersReduced ? 0 : t;
      const animMove = prefersReduced ? false : isMoving;
      renderHeroDirectional(
        ctx,
        appearance,
        resolvedDir8,
        animT,
        animMove,
        'full',
        hideGroundShadow,
        {
          applyWorldLighting: silhouette ? false : applyWorldLighting,
          rimTheme,
          gameMinutes: gameMinutesRef.current,
          season
        },
        gripTarget,
        armPose,
        heldBags
      );
      const poseBucket = Math.floor(animT * (animMove ? 12 : 4));
      setSpritePoseKey(
        c,
        `hero|${resolvedDir8}|${animMove ? 'm' : 'i'}|${armPose ?? ''}|${poseBucket}`
      );
    };

    const unsubscribe = subscribeHeroBaseLoaded(() => {
      drawFrame(performance.now() / 1000);
    });

    if (prefersReduced) {
      drawFrame(0);
      return () => unsubscribe();
    }

    const intervalMs = isMoving ? 22 : 50; // ~45fps moving, ~20fps idle
    let lastDraw = performance.now();
    drawFrame(lastDraw / 1000);
    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || now - lastDraw < intervalMs) return;
      lastDraw = now;
      drawFrame(now / 1000);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      unsubscribe();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    appearance,
    resolvedDir8,
    resolvedDir4,
    isMoving,
    hideGroundShadow,
    applyWorldLighting,
    rimTheme,
    lightingBucket,
    season,
    silhouette,
    gripTarget,
    armPose,
    heldBags
  ]);

  const silhouetteStyle: React.CSSProperties | undefined = silhouette
    ? {
        filter: 'brightness(0) saturate(0) drop-shadow(1px 0 0 rgba(245,176,79,0.58))'
      }
    : undefined;

  const canvasRes = fullHeight ? 384 : 256;

  return (
    <canvas
      ref={ref}
      width={canvasRes}
      height={canvasRes}
      style={fullHeight ? silhouetteStyle : { width: size, height: size, ...silhouetteStyle }}
      className={fullHeight ? 'h-full w-auto aspect-square' : ''}
      aria-label={silhouette ? 'Hős sziluett' : appearance.name}
    />
  );
};

export const HeroMirrorPortrait: React.FC<{
  appearance: PlayerAppearance;
  size?: number;
  silhouette?: boolean;
}> = ({ appearance, size = 112, silhouette = false }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    preloadHeroDirectional(appearance.gender);
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    let rafId = 0;
    const drawFrame = (t: number) => {
      renderHeroDirectional(ctx, appearance, 'south', t, false, 'bust', true, {
        applyWorldLighting: false
      });
    };

    const unsubscribe = subscribeHeroBaseLoaded(() => {
      drawFrame(performance.now() / 1000);
    });

    let lastDraw = performance.now();
    drawFrame(lastDraw / 1000);
    const render = (now: number) => {
      if (!document.hidden && now - lastDraw >= 50) {
        lastDraw = now;
        drawFrame(now / 1000);
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => {
      unsubscribe();
      cancelAnimationFrame(rafId);
    };
  }, [appearance, silhouette]);

  return (
    <canvas
      ref={ref}
      width={256}
      height={256}
      style={{
        width: size,
        height: size,
        ...(silhouette
          ? {
              filter: 'brightness(0) saturate(0) drop-shadow(0 0 2px rgba(245,176,79,0.45))',
              opacity: 0.88
            }
          : undefined)
      }}
      className="transition-[filter,opacity] duration-700"
      aria-label={silhouette ? 'Ismeretlen tükörkép' : 'Hős tükörképe'}
    />
  );
};
