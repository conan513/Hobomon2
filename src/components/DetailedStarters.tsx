import React, { useEffect, useRef } from 'react';
import { CartoonStarterMesh } from './CartoonStarterMesh';
import { hasCartoonStarterRig } from './cartoon/starterRigs';
import { drawDetailed1to10 } from './detailed/detailedDex1to10';
import { drawDetailed11to20 } from './detailed/detailedDex11to20';
import { SeasonId } from '../utils/timeOfDay';
import { applyCharacterSurfaceFX } from '../utils/characterSurfaceFX';
import {
  DETAILED_SPECIES_IDS,
  DetailedAnimState,
  DetailedDrawContext,
  DetailedLightingTheme,
  drawShinySparkles
} from './detailed/detailedUtils';

export function hasDetailedSprite(speciesId: string): boolean {
  return DETAILED_SPECIES_IDS.has(speciesId);
}

/**
 * Draws a 64x64 HD animated pixel-art sprite for any of the first 20 Csövimons
 * (starters, early roster, 4 legendary cryptids, and Demizson Dénes).
 */
export function drawDetailedCreature(
  ctx: CanvasRenderingContext2D,
  speciesId: string,
  t: number,
  options?: {
    isShiny?: boolean;
    rimTheme?: DetailedLightingTheme;
    highlighted?: boolean;
    animState?: DetailedAnimState;
  }
): boolean {
  ctx.clearRect(0, 0, 64, 64);

  const d: DetailedDrawContext = {
    ctx,
    t,
    isShiny: Boolean(options?.isShiny),
    rimTheme: options?.rimTheme || 'panel',
    highlighted: Boolean(options?.highlighted),
    animState: options?.animState || 'idle',
    seedOffset: speciesId.length * 0.7 + speciesId.charCodeAt(0) * 0.13
  };

  const rendered = drawDetailed1to10(speciesId, d) || drawDetailed11to20(speciesId, d);
  if (rendered && d.isShiny) {
    drawShinySparkles(ctx, t);
  }
  return rendered;
}

export const DetailedStarterSprite: React.FC<{
  speciesId: string;
  size?: number;
  highlighted?: boolean;
  isShiny?: boolean;
  rimTheme?: DetailedLightingTheme;
  animState?: DetailedAnimState;
  gameMinutes?: number;
  season?: SeasonId;
  applyWorldLighting?: boolean;
  silhouette?: boolean;
  className?: string;
}> = ({
  speciesId,
  size = 148,
  highlighted = false,
  isShiny = false,
  rimTheme = 'panel',
  animState = 'idle',
  gameMinutes,
  season,
  applyWorldLighting = false,
  silhouette = false,
  className = ''
}) => {
  const isCartoon = hasCartoonStarterRig(speciesId);
  const ref = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<DetailedAnimState>(animState);
  animRef.current = animState;

  useEffect(() => {
    if (isCartoon) return;
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    let rafId = 0;
    let lastDraw = -9999;
    const render = (now: number) => {
      if (!document.hidden && now - lastDraw >= 50) {
        lastDraw = now;
        drawDetailedCreature(ctx, speciesId, now / 1000, {
          highlighted,
          isShiny,
          rimTheme,
          animState: animRef.current
        });
        applyCharacterSurfaceFX(ctx, 64, 64, {
          theme: rimTheme,
          gameMinutes,
          season,
          strength: applyWorldLighting ? 0.9 : 0.42,
          isPixelArt: true,
          floorAO: applyWorldLighting
        });
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [speciesId, highlighted, isShiny, rimTheme, isCartoon, applyWorldLighting, gameMinutes, season]);

  if (isCartoon) {
    return (
      <CartoonStarterMesh
        speciesId={speciesId}
        size={size}
        highlighted={highlighted}
        isShiny={isShiny}
        animState={animState}
        rimTheme={rimTheme}
        gameMinutes={gameMinutes}
        season={season}
        applyWorldLighting={applyWorldLighting}
        silhouette={silhouette}
        className={className}
      />
    );
  }

  return (
    <canvas
      ref={ref}
      width={64}
      height={64}
      style={{ width: size, height: size }}
      className={`pixelated ${className}`}
      aria-label={speciesId}
    />
  );
};
