import React, { useEffect, useRef, useState } from 'react';
import {
  BuiltArmature,
  CartoonAnimState,
  CartoonLightingTheme,
  loadCartoonArmature,
  renderArmatureFrame
} from '../utils/dragonBonesMesh';
import { DEFAULT_SEASON, START_GAME_MINUTES, SeasonId } from '../utils/timeOfDay';
import { CARTOON_STARTER_RIGS } from './cartoon/starterRigs';

export interface CartoonStarterMeshProps {
  speciesId: string;
  size?: number;
  isShiny?: boolean;
  highlighted?: boolean;
  animState?: CartoonAnimState;
  flipX?: boolean;
  staticFrame?: boolean;
  rimTheme?: CartoonLightingTheme;
  gameMinutes?: number;
  season?: SeasonId;
  applyWorldLighting?: boolean;
  silhouette?: boolean;
  className?: string;
}

export const CartoonStarterMesh: React.FC<CartoonStarterMeshProps> = ({
  speciesId,
  size = 148,
  isShiny = false,
  highlighted = false,
  animState = 'idle',
  flipX = false,
  staticFrame = false,
  rimTheme = 'panel',
  gameMinutes = START_GAME_MINUTES,
  season = DEFAULT_SEASON,
  applyWorldLighting = false,
  silhouette = false,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [armature, setArmature] = useState<BuiltArmature | null>(null);

  const animRef = useRef<CartoonAnimState>(animState);
  animRef.current = animState;
  const shinyRef = useRef<boolean>(isShiny);
  shinyRef.current = isShiny;
  const highlightRef = useRef<boolean>(highlighted);
  highlightRef.current = highlighted;
  const flipRef = useRef<boolean>(flipX);
  flipRef.current = flipX;
  const themeRef = useRef<CartoonLightingTheme>(rimTheme);
  themeRef.current = rimTheme;
  const minutesRef = useRef<number>(gameMinutes);
  minutesRef.current = gameMinutes;
  const seasonRef = useRef<SeasonId>(season);
  seasonRef.current = season;
  const worldLightRef = useRef<boolean>(applyWorldLighting);
  worldLightRef.current = applyWorldLighting;

  const spec = CARTOON_STARTER_RIGS[speciesId];

  useEffect(() => {
    if (!spec) {
      setArmature(null);
      return;
    }
    let cancelled = false;
    loadCartoonArmature(spec)
      .then((built) => {
        if (!cancelled) setArmature(built);
      })
      .catch(() => {
        if (!cancelled) setArmature(null);
      });
    return () => {
      cancelled = true;
    };
  }, [spec]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !armature) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr =
      typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
    // Cap backing resolution to reduce per-frame GPU fillrate while keeping sprites sharp
    const logicalSize = Math.max(96, Math.min(320, size));
    const backingSize = Math.min(320, Math.round(logicalSize * dpr));
    canvas.width = backingSize;
    canvas.height = backingSize;

    const phase = speciesId.length * 0.61 + speciesId.charCodeAt(0) * 0.17;

    const draw = (t: number) => {
      renderArmatureFrame(ctx, armature, backingSize, t, {
        animState: animRef.current,
        isShiny: shinyRef.current,
        highlighted: highlightRef.current,
        phase,
        flipX: flipRef.current,
        rimTheme: themeRef.current,
        gameMinutes: minutesRef.current,
        season: seasonRef.current,
        applyWorldLighting: worldLightRef.current
      });
    };

    const prefersReduced =
      staticFrame ||
      (typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced) {
      draw(0.45);
      return;
    }

    let rafId = 0;
    let lastDraw = performance.now();
    draw(lastDraw / 1000);
    const tick = (now: number) => {
      if (!document.hidden && now - lastDraw >= 42) {
        lastDraw = now;
        draw(now / 1000);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [armature, size, speciesId, staticFrame]);

  if (!spec) return null;

  // Match HeroCustomSprite silhouette & atmospheric saturation rules with minimal GPU filter cost
  const filterStyle: React.CSSProperties | undefined = silhouette
    ? {
        filter: 'brightness(0) saturate(0) drop-shadow(1px 0 0 rgba(245,176,79,0.58))'
      }
    : applyWorldLighting
    ? {
        // Matches atmosphericGrade.ts dusty Eastern-European palette toning so starters sit inside the world like the player
        filter: 'saturate(0.76) contrast(0.96) brightness(0.95)'
      }
    : undefined;

  return (
    <canvas
      ref={canvasRef}
      width={Math.round(Math.max(96, Math.min(320, size)))}
      height={Math.round(Math.max(96, Math.min(320, size)))}
      style={{ width: size, height: size, ...filterStyle }}
      className={`block select-none transition-[filter] duration-700 ${className}`}
      aria-label={`${speciesId}${isShiny ? ' (Csillogó Shiny)' : ''}`}
    />
  );
};
