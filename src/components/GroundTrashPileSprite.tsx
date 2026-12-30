import React, { useEffect, useRef } from 'react';
import { LootContainerItem } from '../types/game';
import { getItemDims } from '../utils/inventoryTetris';
import { applyCharacterSurfaceFX, CharacterFXTheme } from '../utils/characterSurfaceFX';
import { DEFAULT_SEASON, START_GAME_MINUTES, SeasonId } from '../utils/timeOfDay';
import tier1Url from '../assets/images/ground_trash_tier1_1798432185113.jpg';
import tier1AltUrl from '../assets/images/ground_trash_t1_alt_1798433272910.jpg';
import tier2Url from '../assets/images/ground_trash_tier2_1798432186521.jpg';
import tier2AltUrl from '../assets/images/ground_trash_t2_alt_1798433273271.jpg';
import tier3Url from '../assets/images/ground_trash_tier3_1798432187712.jpg';
import tier3AltUrl from '../assets/images/ground_trash_t3_alt_1798433274385.jpg';
import tier3SackUrl from '../assets/images/ground_trash_t3_sack_1798433275155.jpg';
import tier4Url from '../assets/images/ground_trash_tier4_1798432188891.jpg';
import tier4AltUrl from '../assets/images/ground_trash_t4_alt_1798433274870.jpg';
import tier5Url from '../assets/images/ground_trash_tier5_1798432188573.jpg';
import tier5AltUrl from '../assets/images/ground_trash_t5_alt_1798433276418.jpg';

export type TrashPileTier = 1 | 2 | 3 | 4 | 5;

interface PileVariantDef {
  key: string;
  url: string;
  fallbackAspect: number;
}

const TIER_VARIANTS: Record<TrashPileTier, readonly PileVariantDef[]> = {
  1: [
    { key: 't1_a', url: tier1Url, fallbackAspect: 2.35 },
    { key: 't1_b', url: tier1AltUrl, fallbackAspect: 2.4 }
  ],
  2: [
    { key: 't2_a', url: tier2Url, fallbackAspect: 2.05 },
    { key: 't2_b', url: tier2AltUrl, fallbackAspect: 2.15 }
  ],
  3: [
    { key: 't3_a', url: tier3Url, fallbackAspect: 1.98 },
    { key: 't3_b', url: tier3AltUrl, fallbackAspect: 1.95 },
    { key: 't3_c', url: tier3SackUrl, fallbackAspect: 2.05 }
  ],
  4: [
    { key: 't4_a', url: tier4Url, fallbackAspect: 2.15 },
    { key: 't4_b', url: tier4AltUrl, fallbackAspect: 2.28 }
  ],
  5: [
    { key: 't5_a', url: tier5Url, fallbackAspect: 2.28 },
    { key: 't5_b', url: tier5AltUrl, fallbackAspect: 2.2 }
  ]
};

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getTrashPileVariant(tier: TrashPileTier, seed: string): PileVariantDef {
  const list = TIER_VARIANTS[tier];
  const idx = hashString(`${tier}_${seed}`) % list.length;
  return list[idx];
}

/**
 * Total Tetris grid cells occupied by all items inside a dropped ground pile.
 */
export function getLootGridCells(items: Pick<LootContainerItem, 'itemId' | 'rotated'>[]): number {
  let total = 0;
  for (const it of items) {
    const dims = getItemDims(it.itemId, Boolean(it.rotated));
    total += dims.w * dims.h;
  }
  return total;
}

/**
 * Maps occupied grid cell count into 5 visual trash pile size tiers.
 */
export function getTrashPileTier(gridCells: number): TrashPileTier {
  if (gridCells <= 2) return 1;
  if (gridCells <= 4) return 2;
  if (gridCells <= 8) return 3;
  if (gridCells <= 14) return 4;
  return 5;
}

/**
 * Visual height as a fraction of the hero's container height.
 * Hero's visible height is ~0.91 of its container, and knees sit around ~0.29 of body height,
 * so tier 5 (0.262) stays strictly at or below knee height everywhere.
 */
export function getTrashPileHeightRatio(tier: TrashPileTier): number {
  switch (tier) {
    case 1:
      return 0.088;
    case 2:
      return 0.132;
    case 3:
      return 0.178;
    case 4:
      return 0.222;
    case 5:
      return 0.262;
  }
}

interface CachedPileAsset {
  canvas: HTMLCanvasElement;
  aspect: number;
}

const pileCache = new Map<string, CachedPileAsset>();
const pilePromises = new Map<string, Promise<CachedPileAsset | null>>();

function isBorderGreenKey(r: number, g: number, b: number): boolean {
  const maxRB = r > b ? r : b;
  const greenExcess = g - maxRB;
  if (g >= 145 && greenExcess >= 62 && g >= maxRB * 1.42) return true;
  if (g >= 115 && greenExcess >= 58 && r < 95 && b < 95) return true;
  return false;
}

function isEnclosedNeonGreen(r: number, g: number, b: number): boolean {
  const maxRB = r > b ? r : b;
  const greenExcess = g - maxRB;
  return g >= 165 && greenExcess >= 90 && r <= 120 && b <= 120;
}

function processPileImage(img: HTMLImageElement): CachedPileAsset {
  const maxW = 720;
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const scale = Math.min(1, maxW / srcW);
  const W = Math.max(1, Math.round(srcW * scale));
  const H = Math.max(1, Math.round(srcH * scale));

  const work = document.createElement('canvas');
  work.width = W;
  work.height = H;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { canvas: work, aspect: W / H };

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, W, H);

  const imgData = ctx.getImageData(0, 0, W, H);
  const d = imgData.data;
  const total = W * H;
  const bg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  const trySeed = (x: number, y: number) => {
    const idx = y * W + x;
    if (bg[idx]) return;
    const p = idx * 4;
    if (isBorderGreenKey(d[p], d[p + 1], d[p + 2])) {
      bg[idx] = 1;
      queue[qTail++] = idx;
    }
  };

  for (let x = 0; x < W; x++) {
    trySeed(x, 0);
    trySeed(x, H - 1);
  }
  for (let y = 0; y < H; y++) {
    trySeed(0, y);
    trySeed(W - 1, y);
  }

  while (qHead < qTail) {
    const idx = queue[qHead++];
    const x = idx % W;
    const y = (idx - x) / W;

    if (x > 0) trySeed(x - 1, y);
    if (x < W - 1) trySeed(x + 1, y);
    if (y > 0) trySeed(x, y - 1);
    if (y < H - 1) trySeed(x, y + 1);
  }

  for (let i = 0; i < total; i++) {
    if (bg[i]) continue;
    const p = i * 4;
    if (isEnclosedNeonGreen(d[p], d[p + 1], d[p + 2])) {
      bg[i] = 1;
    }
  }

  for (let i = 0; i < total; i++) {
    if (bg[i]) d[i * 4 + 3] = 0;
  }

  let minX = W;
  let minY = H;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      if (bg[idx]) continue;

      const p = idx * 4;
      const r = d[p];
      let g = d[p + 1];
      const b = d[p + 2];

      let nearBg = 0;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= H) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= W) continue;
          if (bg[ny * W + nx]) nearBg++;
        }
      }

      if (nearBg > 0) {
        const maxRB = r > b ? r : b;
        const greenExcess = g - maxRB;
        if (greenExcess > 10) {
          g = Math.min(g, maxRB + (greenExcess > 48 ? 2 : 10));
          d[p + 1] = g;
        }
        if (greenExcess > 52 && r + b < 240) {
          d[p + 3] = Math.round(d[p + 3] * Math.max(0.18, 1 - (greenExcess - 45) / 75));
        } else if (greenExcess > 28 && nearBg >= 3) {
          d[p + 3] = Math.round(d[p + 3] * 0.85);
        }
      }

      if (d[p + 3] > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  if (maxX <= minX || maxY <= minY) {
    return { canvas: work, aspect: W / H };
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const cropped = document.createElement('canvas');
  cropped.width = cropW;
  cropped.height = cropH;
  const cctx = cropped.getContext('2d');
  if (cctx) {
    cctx.drawImage(work, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
  }
  return { canvas: cropped, aspect: cropW / cropH };
}

function loadPileAsset(variant: PileVariantDef): Promise<CachedPileAsset | null> {
  const cached = pileCache.get(variant.key);
  if (cached) return Promise.resolve(cached);

  const pending = pilePromises.get(variant.key);
  if (pending) return pending;

  const p = new Promise<CachedPileAsset | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const asset = processPileImage(img);
        pileCache.set(variant.key, asset);
        resolve(asset);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = variant.url;
  });

  pilePromises.set(variant.key, p);
  return p;
}

export const GroundTrashPileSprite: React.FC<{
  tier: TrashPileTier;
  variantSeed?: string;
  flipX?: boolean;
  highlighted?: boolean;
  surfaceTheme?: CharacterFXTheme;
  gameMinutes?: number;
  season?: SeasonId;
}> = ({
  tier,
  variantSeed = 'default',
  flipX = false,
  highlighted = false,
  surfaceTheme = 'panel',
  gameMinutes = START_GAME_MINUTES,
  season = DEFAULT_SEASON
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const variant = getTrashPileVariant(tier, variantSeed);
  const lightingBucket = Math.floor((((gameMinutes % 1440) + 1440) % 1440) / 15);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    let disposed = false;
    let currentAsset: CachedPileAsset | null = pileCache.get(variant.key) ?? null;

    const BASE_H = 180;
    const PAD_BOT = 0.14;
    const PAD_SIDE = 0.04;

    const draw = () => {
      if (disposed) return;
      const asset = currentAsset;
      const aspect = asset?.aspect ?? variant.fallbackAspect;
      const targetW = Math.round(BASE_H * aspect * ((1 + PAD_SIDE * 2) / (1 + PAD_BOT)));
      if (c.width !== targetW || c.height !== BASE_H) {
        c.width = targetW;
        c.height = BASE_H;
      }

      const W = c.width;
      const H = c.height;
      ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (!asset) return;

      const drawH = H / (1 + PAD_BOT);
      const drawW = drawH * asset.aspect;
      const drawX = (W - drawW) * 0.5;
      const drawY = 0;
      const floorY = drawY + drawH - drawH * 0.03;

      // Ground contact shadow
      const grad = ctx.createRadialGradient(
        W * 0.5,
        floorY + 2,
        drawW * 0.06,
        W * 0.5,
        floorY + 2,
        drawW * 0.5
      );
      grad.addColorStop(0, highlighted ? 'rgba(245, 190, 65, 0.32)' : 'rgba(6, 8, 12, 0.6)');
      grad.addColorStop(0.66, 'rgba(6, 8, 12, 0.28)');
      grad.addColorStop(1, 'rgba(6, 8, 12, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, floorY + 2, drawW * 0.49, Math.max(7, H * 0.1), 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      if (flipX) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(asset.canvas, drawX, drawY, drawW, drawH);
      ctx.restore();

      applyCharacterSurfaceFX(ctx, W, H, {
        theme: surfaceTheme,
        gameMinutes: lightingBucket * 15,
        season,
        strength: 0.72,
        floorAO: true
      });
    };

    if (currentAsset) {
      draw();
    } else {
      loadPileAsset(variant).then((loaded) => {
        if (disposed || !loaded) return;
        currentAsset = loaded;
        draw();
      });
    }

    return () => {
      disposed = true;
    };
  }, [variant.key, flipX, highlighted, surfaceTheme, lightingBucket, season]);

  return (
    <canvas
      ref={ref}
      width={Math.round(180 * variant.fallbackAspect)}
      height={180}
      className={`h-full w-auto select-none pointer-events-none block transition-transform duration-150 ${
        highlighted ? 'brightness-115 scale-[1.03]' : ''
      }`}
      aria-hidden="true"
    />
  );
};
