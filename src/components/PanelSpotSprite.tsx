import React, { useEffect, useRef } from 'react';
import { PanelSpotPropType } from '../utils/panelBeggars';
import { applyCharacterSurfaceFX } from '../utils/characterSurfaceFX';
import { SeasonId, DEFAULT_SEASON, START_GAME_MINUTES } from '../utils/timeOfDay';
import trashPileUrl from '../assets/images/panel_spot_trash_pile_1798355975749.jpg';
import cardboardFortUrl from '../assets/images/panel_spot_cardboard_fort_1798355976903.jpg';
import bottleStashUrl from '../assets/images/panel_spot_bottle_stash_1798355975242.jpg';
import lomtalanitasUrl from '../assets/images/panel_spot_lomtalanitas_1798356161844.jpg';
import boxMountainUrl from '../assets/images/panel_spot_box_mountain_1798356161913.jpg';
import { CharacterFXTheme } from '../utils/characterSurfaceFX';

const INK = '#1c1819';

interface Point {
  x: number; // normalized 0..1 inside the auto-cropped prop canvas
  y: number;
}

interface AnimatedPartSpec {
  id: string;
  /** Polygon enclosing the loose upper element to detach & animate independently. */
  poly: Point[];
  /** Natural anchor/hinge pivot (normalized 0..1 inside cropped prop canvas). */
  pivot: Point;
  /** Peak rotation in radians during a rustle/twitch burst. */
  rotAmp: number;
  /** Peak upward lift in fraction of cropped height during a burst. */
  liftAmp: number;
  /** Optional horizontal jitter in fraction of cropped width. */
  shiftAmp?: number;
  /** Base burst frequency multiplier & phase offset so parts don't move in lockstep. */
  phase: number;
  /** Side to show subtle cartoon rustle arcs ('left' | 'right' | 'top'). */
  arcSide: 'left' | 'right' | 'top';
  /** Draw a tiny dark seam shadow beneath the base of this part when lifted. */
  darkSeam?: boolean;
}

interface PropSpec {
  url: string;
  /** Default canvas aspect ratio (w/h) before image finishes decoding. */
  fallbackAspect: number;
  /** Optional peering eyes coordinate normalized within the auto-cropped prop image. */
  eyeSpot?: { x: number; y: number; scale: number; warm: boolean; tilt?: number };
  /** Optional sparkle glints normalized within the auto-cropped prop image. */
  sparkles?: Array<{ x: number; y: number; r: number; phase: number }>;
  /** Shadow width relative to cropped prop width. */
  shadowRx: number;
  /** Loose upper elements sliced out and animated individually (base stays 100% still!). */
  parts: AnimatedPartSpec[];
}

const PROP_SPECS: Record<PanelSpotPropType, PropSpec> = {
  trash_bags: {
    url: trashPileUrl,
    fallbackAspect: 1.32,
    eyeSpot: { x: 0.455, y: 0.565, scale: 0.92, warm: true },
    shadowRx: 0.46,
    parts: [
      // Upper-left tied bag knot
      {
        id: 'knot_ul',
        poly: [
          { x: 0.22, y: 0.0 },
          { x: 0.41, y: 0.0 },
          { x: 0.40, y: 0.14 },
          { x: 0.24, y: 0.15 }
        ],
        pivot: { x: 0.33, y: 0.135 },
        rotAmp: 0.14,
        liftAmp: 0.012,
        phase: 0.0,
        arcSide: 'top'
      },
      // Upper-right tied bag knot
      {
        id: 'knot_ur',
        poly: [
          { x: 0.67, y: 0.08 },
          { x: 0.84, y: 0.08 },
          { x: 0.82, y: 0.24 },
          { x: 0.67, y: 0.24 }
        ],
        pivot: { x: 0.74, y: 0.22 },
        rotAmp: 0.13,
        liftAmp: 0.011,
        phase: 1.9,
        arcSide: 'right'
      },
      // Front-left tied bag knot
      {
        id: 'knot_fl',
        poly: [
          { x: 0.14, y: 0.29 },
          { x: 0.30, y: 0.29 },
          { x: 0.29, y: 0.44 },
          { x: 0.15, y: 0.44 }
        ],
        pivot: { x: 0.24, y: 0.42 },
        rotAmp: 0.11,
        liftAmp: 0.010,
        phase: 3.4,
        arcSide: 'left'
      },
      // Bottles peeking out of the right wooden crate (clink!)
      {
        id: 'crate_bottles',
        poly: [
          { x: 0.82, y: 0.45 },
          { x: 1.0, y: 0.45 },
          { x: 1.0, y: 0.67 },
          { x: 0.81, y: 0.67 }
        ],
        pivot: { x: 0.89, y: 0.65 },
        rotAmp: 0.08,
        liftAmp: 0.012,
        phase: 5.1,
        arcSide: 'right'
      }
    ]
  },
  cardboard_box: {
    url: cardboardFortUrl,
    fallbackAspect: 0.98,
    eyeSpot: { x: 0.545, y: 0.142, scale: 0.96, warm: true, tilt: -0.04 },
    shadowRx: 0.44,
    parts: [
      // Top ajar cardboard flap lid (hinged at the back ridge, knocks up/down!)
      {
        id: 'top_flap',
        poly: [
          { x: 0.34, y: 0.0 },
          { x: 0.94, y: 0.04 },
          { x: 0.93, y: 0.155 },
          { x: 0.34, y: 0.105 }
        ],
        pivot: { x: 0.36, y: 0.035 },
        rotAmp: 0.075,
        liftAmp: 0.016,
        phase: 0.4,
        arcSide: 'top',
        darkSeam: true
      }
    ]
  },
  bottle_bag: {
    url: bottleStashUrl,
    fallbackAspect: 1.28,
    sparkles: [
      { x: 0.50, y: 0.44, r: 0.036, phase: 0.0 },
      { x: 0.63, y: 0.20, r: 0.032, phase: 1.9 },
      { x: 0.17, y: 0.72, r: 0.028, phase: 3.4 },
      { x: 0.85, y: 0.78, r: 0.028, phase: 4.8 }
    ],
    shadowRx: 0.47,
    parts: [
      // Top-left plastic bag handle ears
      {
        id: 'bag_ul',
        poly: [
          { x: 0.23, y: 0.0 },
          { x: 0.48, y: 0.0 },
          { x: 0.46, y: 0.22 },
          { x: 0.22, y: 0.23 }
        ],
        pivot: { x: 0.38, y: 0.22 },
        rotAmp: 0.10,
        liftAmp: 0.010,
        phase: 0.7,
        arcSide: 'top'
      },
      // Top-right poking bottle & bag peak
      {
        id: 'bag_ur',
        poly: [
          { x: 0.49, y: 0.0 },
          { x: 0.79, y: 0.0 },
          { x: 0.77, y: 0.23 },
          { x: 0.48, y: 0.23 }
        ],
        pivot: { x: 0.62, y: 0.22 },
        rotAmp: 0.09,
        liftAmp: 0.011,
        phase: 2.5,
        arcSide: 'right'
      },
      // Upright green bottle on the far right next to milk crate
      {
        id: 'bottle_r',
        poly: [
          { x: 0.84, y: 0.69 },
          { x: 0.93, y: 0.69 },
          { x: 0.93, y: 0.90 },
          { x: 0.84, y: 0.90 }
        ],
        pivot: { x: 0.885, y: 0.89 },
        rotAmp: 0.09,
        liftAmp: 0.008,
        phase: 4.3,
        arcSide: 'right'
      }
    ]
  },
  lomtalanitas_pile: {
    url: lomtalanitasUrl,
    fallbackAspect: 1.54,
    // Deep shadowed cavern between the torn armchair, CRT TV, and rolled-up retro rug
    eyeSpot: { x: 0.453, y: 0.546, scale: 0.90, warm: true },
    shadowRx: 0.48,
    parts: [
      // Top cardboard box stacked above the middle box
      {
        id: 'top_box',
        poly: [
          { x: 0.555, y: 0.13 },
          { x: 0.805, y: 0.13 },
          { x: 0.79, y: 0.415 },
          { x: 0.55, y: 0.415 }
        ],
        pivot: { x: 0.67, y: 0.405 },
        rotAmp: 0.048,
        liftAmp: 0.012,
        shiftAmp: 0.005,
        phase: 0.2,
        arcSide: 'top',
        darkSeam: true
      },
      // Upper-right garbage bag knot
      {
        id: 'bag_knot_ur',
        poly: [
          { x: 0.79, y: 0.21 },
          { x: 0.89, y: 0.21 },
          { x: 0.89, y: 0.33 },
          { x: 0.79, y: 0.33 }
        ],
        pivot: { x: 0.84, y: 0.315 },
        rotAmp: 0.13,
        liftAmp: 0.010,
        phase: 2.1,
        arcSide: 'top'
      },
      // Far-right bulging garbage bag knot
      {
        id: 'bag_knot_r',
        poly: [
          { x: 0.87, y: 0.33 },
          { x: 0.985, y: 0.33 },
          { x: 0.98, y: 0.45 },
          { x: 0.86, y: 0.45 }
        ],
        pivot: { x: 0.915, y: 0.435 },
        rotAmp: 0.14,
        liftAmp: 0.010,
        phase: 3.9,
        arcSide: 'right'
      }
    ]
  },
  box_stack: {
    url: boxMountainUrl,
    fallbackAspect: 1.40,
    // Pitch-black blanket-fort hiding cave beside the giant ripped fridge box
    eyeSpot: { x: 0.652, y: 0.427, scale: 0.94, warm: true },
    shadowRx: 0.47,
    parts: [
      // Top-right cardboard box resting above the blanket cave
      {
        id: 'top_box_r',
        poly: [
          { x: 0.625, y: 0.17 },
          { x: 0.845, y: 0.17 },
          { x: 0.835, y: 0.32 },
          { x: 0.62, y: 0.315 }
        ],
        pivot: { x: 0.73, y: 0.31 },
        rotAmp: 0.052,
        liftAmp: 0.013,
        shiftAmp: 0.005,
        phase: 0.5,
        arcSide: 'top',
        darkSeam: true
      },
      // Left TV box loose corner flap
      {
        id: 'tv_flap_l',
        poly: [
          { x: 0.065, y: 0.24 },
          { x: 0.165, y: 0.24 },
          { x: 0.165, y: 0.34 },
          { x: 0.075, y: 0.34 }
        ],
        pivot: { x: 0.15, y: 0.325 },
        rotAmp: 0.12,
        liftAmp: 0.010,
        phase: 2.3,
        arcSide: 'left'
      },
      // Right newspaper bundle sticking out behind the garbage bag
      {
        id: 'papers_r',
        poly: [
          { x: 0.845, y: 0.41 },
          { x: 0.98, y: 0.41 },
          { x: 0.96, y: 0.60 },
          { x: 0.84, y: 0.59 }
        ],
        pivot: { x: 0.875, y: 0.585 },
        rotAmp: 0.09,
        liftAmp: 0.010,
        phase: 3.7,
        arcSide: 'right'
      },
      // Far-left crumpled newspaper bundle
      {
        id: 'papers_l',
        poly: [
          { x: 0.015, y: 0.58 },
          { x: 0.17, y: 0.58 },
          { x: 0.17, y: 0.755 },
          { x: 0.025, y: 0.755 }
        ],
        pivot: { x: 0.14, y: 0.74 },
        rotAmp: 0.08,
        liftAmp: 0.008,
        phase: 5.2,
        arcSide: 'left'
      }
    ]
  }
};

interface CachedPart {
  spec: AnimatedPartSpec;
  canvas: HTMLCanvasElement;
  center: Point;
}

interface CachedPropAsset {
  /** Exact unmodified cropped image (drawn whenever idle at rest for zero seams!). */
  fullCanvas: HTMLCanvasElement;
  /** Static base with the movable upper parts masked out (drawn only during a twitch burst). */
  baseCanvas: HTMLCanvasElement;
  parts: CachedPart[];
  aspect: number; // cropped w / h
}

const assetCache = new Map<PanelSpotPropType, CachedPropAsset>();
const assetPromises = new Map<PanelSpotPropType, Promise<CachedPropAsset | null>>();

/**
 * Loose neon-green background check used for border-seeded BFS flood-fill.
 * Rejects muted olive/sage green PET bottles and retro armchair fabric.
 */
function isBorderGreenKey(r: number, g: number, b: number): boolean {
  const maxRB = r > b ? r : b;
  const greenExcess = g - maxRB;
  if (g >= 145 && greenExcess >= 62 && g >= maxRB * 1.42) return true;
  if (g >= 115 && greenExcess >= 58 && r < 95 && b < 95) return true;
  return false;
}

/**
 * Strict pure-neon-green check used inside enclosed holes (milk crate lattice,
 * supermarket bag handles, stool legs, sliver under bags).
 */
function isEnclosedNeonGreen(r: number, g: number, b: number): boolean {
  const maxRB = r > b ? r : b;
  const greenExcess = g - maxRB;
  return g >= 165 && greenExcess >= 90 && r <= 120 && b <= 120;
}

function tracePoly(ctx: CanvasRenderingContext2D, poly: Point[], w: number, h: number) {
  ctx.beginPath();
  poly.forEach((pt, idx) => {
    const px = pt.x * w;
    const py = pt.y * h;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
}

function sliceAnimatedParts(
  fullCanvas: HTMLCanvasElement,
  specs: AnimatedPartSpec[]
): { baseCanvas: HTMLCanvasElement; parts: CachedPart[] } {
  const w = fullCanvas.width;
  const h = fullCanvas.height;

  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = w;
  baseCanvas.height = h;
  const bctx = baseCanvas.getContext('2d');
  if (bctx) {
    bctx.drawImage(fullCanvas, 0, 0);
    // Punch out each movable upper polygon cleanly from the static base
    bctx.save();
    bctx.globalCompositeOperation = 'destination-out';
    for (const part of specs) {
      tracePoly(bctx, part.poly, w, h);
      bctx.fill();
    }
    bctx.restore();
  }

  const parts: CachedPart[] = specs.map((spec) => {
    const pc = document.createElement('canvas');
    pc.width = w;
    pc.height = h;
    const pctx = pc.getContext('2d');
    if (pctx) {
      pctx.save();
      tracePoly(pctx, spec.poly, w, h);
      pctx.clip();
      pctx.drawImage(fullCanvas, 0, 0);
      pctx.restore();
    }
    let sx = 0;
    let sy = 0;
    for (const pt of spec.poly) {
      sx += pt.x;
      sy += pt.y;
    }
    const center = { x: sx / spec.poly.length, y: sy / spec.poly.length };
    return { spec, canvas: pc, center };
  });

  return { baseCanvas, parts };
}

function processPropImage(img: HTMLImageElement, partSpecs: AnimatedPartSpec[]): CachedPropAsset {
  const maxSide = 640;
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
  const W = Math.max(1, Math.round(srcW * scale));
  const H = Math.max(1, Math.round(srcH * scale));

  const work = document.createElement('canvas');
  work.width = W;
  work.height = H;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    const { baseCanvas, parts } = sliceAnimatedParts(work, partSpecs);
    return { fullCanvas: work, baseCanvas, parts, aspect: W / H };
  }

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
    if (bg[i]) {
      d[i * 4 + 3] = 0;
    }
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
    const { baseCanvas, parts } = sliceAnimatedParts(work, partSpecs);
    return { fullCanvas: work, baseCanvas, parts, aspect: W / H };
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = cropW;
  fullCanvas.height = cropH;
  const cctx = fullCanvas.getContext('2d');
  if (cctx) {
    cctx.drawImage(work, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
  }

  const { baseCanvas, parts } = sliceAnimatedParts(fullCanvas, partSpecs);
  return { fullCanvas, baseCanvas, parts, aspect: cropW / cropH };
}

function loadPropAsset(propType: PanelSpotPropType): Promise<CachedPropAsset | null> {
  const cached = assetCache.get(propType);
  if (cached) return Promise.resolve(cached);

  const pending = assetPromises.get(propType);
  if (pending) return pending;

  const p = new Promise<CachedPropAsset | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const asset = processPropImage(img, PROP_SPECS[propType].parts);
        assetCache.set(propType, asset);
        resolve(asset);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = PROP_SPECS[propType].url;
  });

  assetPromises.set(propType, p);
  return p;
}

/**
 * Returns a discrete twitch envelope in [-1..1] with long calm stillness between short rustle bursts.
 * Never oscillates continuously like jelly!
 */
function sampleTwitchBurst(
  t: number,
  seed: number,
  phase: number,
  alert: boolean,
  rummaging: boolean
): { value: number; intensity: number } {
  if (rummaging) {
    const osc = Math.sin(t * 28 + phase * 1.7 + seed);
    return { value: osc * 1.35, intensity: 0.92 };
  }
  const period = alert ? 1.45 : 3.9;
  const burstLen = alert ? 0.48 : 0.34;
  const shifted = t + (seed * 0.73 + phase * 1.17);
  const local = ((shifted % period) + period) % period;
  if (local >= burstLen) return { value: 0, intensity: 0 };

  const u = local / burstLen;
  const env = Math.sin(u * Math.PI);
  const osc = Math.sin(u * Math.PI * (alert ? 4.5 : 3.0));
  return { value: osc * env, intensity: env };
}

function drawContactShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  cleared: boolean
) {
  const grad = ctx.createRadialGradient(cx, cy, rx * 0.08, cx, cy, rx);
  grad.addColorStop(0, cleared ? 'rgba(8, 10, 14, 0.44)' : 'rgba(8, 10, 14, 0.64)');
  grad.addColorStop(0.58, cleared ? 'rgba(8, 10, 14, 0.22)' : 'rgba(8, 10, 14, 0.34)');
  grad.addColorStop(1, 'rgba(8, 10, 14, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawRustleArcs(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  unit: number,
  side: 'left' | 'right' | 'top',
  alpha: number
) {
  if (alpha <= 0.12) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha * 0.85;
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = Math.max(1.8, unit * 0.0085);
  ctx.lineCap = 'round';

  const baseAngle = side === 'left' ? Math.PI : side === 'right' ? 0 : -Math.PI / 2;
  ctx.rotate(baseAngle);
  for (const rMul of [0.045, 0.070]) {
    ctx.beginPath();
    ctx.arc(0, 0, unit * rMul, -0.58, 0.58);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPeekingEyes(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  unit: number,
  t: number,
  seed: number,
  alert: boolean,
  warm: boolean,
  tilt = 0
) {
  const cycle = (t + seed * 0.71) % (alert ? 2.2 : 4.6);
  const open = alert ? cycle > 0.16 : cycle > 2.25 && cycle < 3.95;
  if (!open) return;

  const blink = (t + seed * 1.13) % 3.2 > 3.04;
  const rx = unit * 0.022;
  const ry = blink ? unit * 0.005 : unit * (alert ? 0.020 : 0.0155);
  const eyeGap = unit * 0.030;
  const pupilShift = Math.sin(t * (alert ? 4.4 : 1.6) + seed) * unit * 0.0065;

  ctx.save();
  ctx.translate(cx, cy);
  if (tilt) ctx.rotate(tilt);

  ctx.fillStyle = 'rgba(10, 9, 12, 0.88)';
  ctx.beginPath();
  ctx.ellipse(0, 0, unit * 0.072, unit * 0.030, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const dx of [-eyeGap, eyeGap]) {
    ctx.fillStyle = warm ? '#fef3b8' : '#e2e8f0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.5, unit * 0.0065);
    ctx.beginPath();
    ctx.ellipse(dx, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!blink) {
      ctx.fillStyle = '#141216';
      ctx.beginPath();
      ctx.arc(dx + pupilShift, unit * 0.001, unit * (alert ? 0.0098 : 0.0080), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(dx + pupilShift - unit * 0.0028, -unit * 0.0026, unit * 0.0024, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, alpha: number) {
  if (alpha <= 0.08) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const PanelSpotSprite: React.FC<{
  propType: PanelSpotPropType;
  seed: number;
  alert?: boolean;
  rummaging?: boolean;
  cleared?: boolean;
  showEyes?: boolean;
  surfaceTheme?: CharacterFXTheme;
  gameMinutes?: number;
  season?: SeasonId;
}> = ({
  propType,
  seed,
  alert = false,
  rummaging = false,
  cleared = false,
  showEyes = true,
  surfaceTheme = 'panel',
  gameMinutes = START_GAME_MINUTES,
  season = DEFAULT_SEASON
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const spec = PROP_SPECS[propType];
  const lightingBucket = Math.floor((((gameMinutes % 1440) + 1440) % 1440) / 15);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;
    let currentAsset: CachedPropAsset | null = assetCache.get(propType) ?? null;

    const PAD_X = 0.08;
    const PAD_TOP = 0.095;
    const PAD_BOT = 0.085;
    const BASE_H = 384;

    const resizeForAspect = (aspect: number) => {
      const targetW = Math.round(BASE_H * aspect * ((1 + PAD_X * 2) / (1 + PAD_TOP + PAD_BOT)));
      if (c.width !== targetW || c.height !== BASE_H) {
        c.width = targetW;
        c.height = BASE_H;
      }
    };

    let lastDrawWasStatic = false;
    const hasEyes = !cleared && showEyes && Boolean(spec.eyeSpot);
    const hasSparkles = !cleared && Boolean(spec.sparkles && spec.sparkles.length > 0);

    const draw = (t: number) => {
      const asset = currentAsset;
      const aspect = asset?.aspect ?? spec.fallbackAspect;
      resizeForAspect(aspect);

      if (!asset) return;

      // Sample discrete twitch bursts strictly for the loose upper elements
      const partStates = cleared
        ? []
        : asset.parts.map((part) => ({
            part,
            twitch: sampleTwitchBurst(t, seed, part.spec.phase, alert, rummaging)
          }));
      const anyActive = partStates.some((ps) => ps.twitch.intensity > 0.01);

      // Skip full canvas clear, high-quality drawImage & applyCharacterSurfaceFX when pile is motionless
      if (!anyActive && !hasEyes && !hasSparkles && lastDrawWasStatic) {
        return;
      }
      lastDrawWasStatic = !anyActive && !hasEyes && !hasSparkles;

      const W = c.width;
      const H = c.height;
      ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const drawH = H / (1 + PAD_TOP + PAD_BOT);
      const drawW = drawH * asset.aspect;
      const drawX = (W - drawW) * 0.5;
      const drawY = H * (PAD_TOP / (1 + PAD_TOP + PAD_BOT));
      const floorY = drawY + drawH - drawH * 0.015;
      const unit = Math.min(drawW, drawH);

      // Ground contact shadow stays rock-solid underneath the heavy pile
      drawContactShadow(
        ctx,
        W * 0.5,
        floorY,
        drawW * spec.shadowRx,
        Math.max(9, H * 0.068),
        cleared
      );

      if (cleared || !anyActive) {
        // Full opacity, full natural color, rock-solid motionless (both while resting AND while exhausted for 1 min!)
        ctx.drawImage(asset.fullCanvas, drawX, drawY, drawW, drawH);
      } else {
        // Active twitch burst: keep the entire base 100% motionless, animate ONLY the detached upper parts!
        ctx.drawImage(asset.baseCanvas, drawX, drawY, drawW, drawH);

        for (const { part, twitch } of partStates) {
          const { spec: ps } = part;
          const pivX = drawX + drawW * ps.pivot.x;
          const pivY = drawY + drawH * ps.pivot.y;
          const liftPx = Math.abs(twitch.value) * drawH * ps.liftAmp;
          const shiftPx = ps.shiftAmp ? twitch.value * drawW * ps.shiftAmp : 0;
          const rot = twitch.value * ps.rotAmp;

          // Subtle dark interior shadow beneath lifted boxes/flaps so separation looks natural
          if (ps.darkSeam && twitch.intensity > 0.12) {
            ctx.save();
            ctx.fillStyle = `rgba(12, 10, 14, ${0.55 * twitch.intensity})`;
            const seamW = drawW * 0.18;
            ctx.fillRect(pivX - seamW * 0.5, pivY - 2, seamW, Math.max(4, liftPx + 3));
            ctx.restore();
          }

          ctx.save();
          ctx.translate(pivX + shiftPx, pivY - liftPx);
          ctx.rotate(rot);
          ctx.translate(-pivX, -pivY);
          ctx.drawImage(part.canvas, drawX, drawY, drawW, drawH);
          ctx.restore();

          // Quick comic-book rustle arcs right next to the twitching upper piece
          if (twitch.intensity > 0.25) {
            const arcOffsetX =
              ps.arcSide === 'left'
                ? -drawW * 0.06
                : ps.arcSide === 'right'
                ? drawW * 0.06
                : 0;
            const arcOffsetY = ps.arcSide === 'top' ? -drawH * 0.055 : -drawH * 0.02;
            drawRustleArcs(
              ctx,
              drawX + drawW * part.center.x + arcOffsetX,
              drawY + drawH * part.center.y + arcOffsetY - liftPx,
              unit,
              ps.arcSide,
              twitch.intensity
            );
          }
        }
      }

      // Subtle peering eyes tucked inside the real painted dark crevice
      if (!cleared && showEyes && spec.eyeSpot) {
        drawPeekingEyes(
          ctx,
          drawX + drawW * spec.eyeSpot.x,
          drawY + drawH * spec.eyeSpot.y,
          unit * spec.eyeSpot.scale,
          t,
          seed,
          alert,
          spec.eyeSpot.warm,
          spec.eyeSpot.tilt ?? 0
        );
      }

      // Subtle bottle glints on the overflowing PET bottle heap
      if (!cleared && spec.sparkles) {
        for (const sp of spec.sparkles) {
          const pulse = Math.max(0, Math.sin(t * 3.8 + seed + sp.phase));
          const sharp = Math.pow(pulse, 3.2);
          drawSparkle(
            ctx,
            drawX + drawW * sp.x,
            drawY + drawH * sp.y,
            unit * sp.r * (0.75 + sharp * 0.5),
            sharp * 0.92
          );
        }
      }

      applyCharacterSurfaceFX(ctx, W, H, {
        theme: surfaceTheme,
        gameMinutes: lightingBucket * 15,
        season,
        strength: 0.74,
        floorAO: true
      });
    };

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const startLoop = () => {
      if (disposed) return;
      if (prefersReduced || cleared) {
        draw(0.8);
        return;
      }
      let lastDraw = performance.now();
      draw(lastDraw / 1000);
      const intervalMs = rummaging || alert ? 40 : 80;
      const loop = (now: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(loop);
        if (document.hidden || now - lastDraw < intervalMs) return;
        lastDraw = now;
        draw(now / 1000);
      };
      rafId = requestAnimationFrame(loop);
    };

    if (currentAsset) {
      startLoop();
    } else {
      loadPropAsset(propType).then((loaded) => {
        if (disposed || !loaded) return;
        currentAsset = loaded;
        startLoop();
      });
    }

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [propType, seed, alert, rummaging, cleared, showEyes, surfaceTheme, lightingBucket, season, spec]);

  return (
    <canvas
      ref={ref}
      width={Math.round(384 * spec.fallbackAspect)}
      height={384}
      className="h-full w-auto select-none pointer-events-none block"
      aria-hidden="true"
    />
  );
};
