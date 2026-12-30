import React, { useEffect, useRef } from 'react';
import { PanelSpotPropType } from '../utils/panelBeggars';
import { applyCharacterSurfaceFX, CharacterFXTheme } from '../utils/characterSurfaceFX';
import { SeasonId, DEFAULT_SEASON, START_GAME_MINUTES } from '../utils/timeOfDay';
import fgLomtalanitasUrl from '../assets/images/panel_spot_fg_lomtalanitas_1798357017579.jpg';
import fgBoxesUrl from '../assets/images/panel_spot_fg_boxes_1798357018008.jpg';
import fgBottlesUrl from '../assets/images/panel_spot_fg_bottles_1798357018440.jpg';

type FgKind = 'lomtalanitas' | 'boxes' | 'bottles';

const FG_URLS: Record<FgKind, string> = {
  lomtalanitas: fgLomtalanitasUrl,
  boxes: fgBoxesUrl,
  bottles: fgBottlesUrl
};

const FG_FALLBACK_ASPECT: Record<FgKind, number> = {
  lomtalanitas: 3.35,
  boxes: 3.40,
  bottles: 3.00
};

function fgKindForProp(propType: PanelSpotPropType): FgKind {
  if (propType === 'bottle_bag') return 'bottles';
  if (propType === 'cardboard_box' || propType === 'box_stack') return 'boxes';
  return 'lomtalanitas';
}

interface CachedFgAsset {
  canvas: HTMLCanvasElement;
  aspect: number;
}

const fgCache = new Map<FgKind, CachedFgAsset>();
const fgPromises = new Map<FgKind, Promise<CachedFgAsset | null>>();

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

function processFgImage(img: HTMLImageElement): CachedFgAsset {
  const maxW = 920;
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

function loadFgAsset(kind: FgKind): Promise<CachedFgAsset | null> {
  const cached = fgCache.get(kind);
  if (cached) return Promise.resolve(cached);

  const pending = fgPromises.get(kind);
  if (pending) return pending;

  const p = new Promise<CachedFgAsset | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const asset = processFgImage(img);
        fgCache.set(kind, asset);
        resolve(asset);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = FG_URLS[kind];
  });

  fgPromises.set(kind, p);
  return p;
}

/**
 * Spatial foreground extension layer placed in front of each pile's main mass so a player
 * wading inside row 8 walks BETWEEN the tall back pile and this low spilled junk strip —
 * covering their legs up to knee/waist height for true 3D depth!
 */
export const PanelSpotForeground: React.FC<{
  propType: PanelSpotPropType;
  seed: number;
  rummaging?: boolean;
  cleared?: boolean;
  surfaceTheme?: CharacterFXTheme;
  gameMinutes?: number;
  season?: SeasonId;
}> = ({
  propType,
  seed,
  rummaging = false,
  cleared = false,
  surfaceTheme = 'panel',
  gameMinutes = START_GAME_MINUTES,
  season = DEFAULT_SEASON
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const kind = fgKindForProp(propType);
  const lightingBucket = Math.floor((((gameMinutes % 1440) + 1440) % 1440) / 15);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;
    let currentAsset: CachedFgAsset | null = fgCache.get(kind) ?? null;

    const BASE_H = 220;
    const PAD_BOT = 0.14; // space for soft grounded floor shadow right underneath
    const PAD_SIDE = 0.03;

    const draw = (t: number) => {
      const asset = currentAsset;
      const aspect = asset?.aspect ?? FG_FALLBACK_ASPECT[kind];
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
      const floorY = drawY + drawH - drawH * 0.02;

      // Ground contact shadow wrapping the front base of the foreground junk sprawl
      const grad = ctx.createRadialGradient(W * 0.5, floorY + 2, drawW * 0.08, W * 0.5, floorY + 2, drawW * 0.49);
      grad.addColorStop(0, 'rgba(6, 8, 12, 0.58)');
      grad.addColorStop(0.68, 'rgba(6, 8, 12, 0.28)');
      grad.addColorStop(1, 'rgba(6, 8, 12, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, floorY + 2, drawW * 0.49, Math.max(8, H * 0.10), 0, 0, Math.PI * 2);
      ctx.fill();

      // Rock-solid normally; crisp tiny horizontal push/rustle ONLY when player actively wades through it!
      const rustleActive = !cleared && rummaging;
      const shiftX = rustleActive ? Math.sin(t * 32 + seed) * drawW * 0.006 : 0;
      const shiftY = rustleActive ? Math.abs(Math.sin(t * 24 + seed)) * -drawH * 0.015 : 0;

      ctx.save();
      ctx.translate(shiftX, shiftY);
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

    const start = () => {
      if (disposed) return;
      if (!rummaging || cleared) {
        draw(0);
        return;
      }
      let lastDraw = performance.now();
      draw(lastDraw / 1000);
      const loop = (now: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(loop);
        if (document.hidden || now - lastDraw < 40) return;
        lastDraw = now;
        draw(now / 1000);
      };
      rafId = requestAnimationFrame(loop);
    };

    if (currentAsset) {
      start();
    } else {
      loadFgAsset(kind).then((loaded) => {
        if (disposed || !loaded) return;
        currentAsset = loaded;
        start();
      });
    }

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [kind, seed, rummaging, cleared, surfaceTheme, lightingBucket, season]);

  return (
    <canvas
      ref={ref}
      width={Math.round(220 * FG_FALLBACK_ASPECT[kind])}
      height={220}
      className="h-full w-auto select-none pointer-events-none block"
      aria-hidden="true"
    />
  );
};
