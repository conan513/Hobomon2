import {
  BagStyleId,
  BodyBuildId,
  BodyShapeId,
  BottomStyleId,
  HairStyleId,
  HatStyleId,
  HeadShapeId,
  HeroHeldBagsProp,
  HeroHeldBagVisual,
  PlayerAppearance
} from '../types/game';
import { HeroDir8 } from './hero16BitSprite';
import { SeasonId } from '../utils/timeOfDay';
import {
  applyCharacterSurfaceFX,
  getCharacterTextureSet
} from '../utils/characterSurfaceFX';

export type HeroLightingTheme = 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';

export interface HeroGripTarget {
  /** Target X in normalized rendered canvas space (0..1, after facing mirror). */
  x: number;
  /** Target Y in normalized rendered canvas space (0..1). */
  y: number;
  /** Which arm should reach for the target ('far' = back arm behind torso, 'near' = camera-side arm). */
  arm?: 'far' | 'near';
}

export type HeroArmPose =
  | { kind: 'cover_ears'; shake?: number }
  | { kind: 'push_up'; torsoDeg: number };

import boyFrontUrl from '../assets/images/hero_boy_front_1798285082548.jpg';
import boySideUrl from '../assets/images/hero_boy_side_1798285081709.jpg';
import boyBackUrl from '../assets/images/hero_boy_back_1798285083129.jpg';
import girlFrontUrl from '../assets/images/hero_girl_front_1798285084450.jpg';
import girlSideUrl from '../assets/images/hero_girl_side_1798285123458.jpg';
import girlBackUrl from '../assets/images/hero_girl_back_flat_1798285198135.jpg';

type HeroGenderKey = 'boy' | 'girl';
type HeroViewDir = 'south' | 'east' | 'north';

interface LightingOpts {
  applyWorldLighting?: boolean;
  rimTheme?: HeroLightingTheme;
  gameMinutes?: number;
  season?: SeasonId;
}

interface LandmarkSpec {
  // Exact ImageMagick pixel-measured normalized [0..1] coords inside trimmed foreground bbox
  headCx: number;
  crownY: number;
  hairL: number;
  hairR: number;
  hairBotY: number;
  faceL: number;
  faceR: number;
  chinY: number;
  neckCutY: number;
  eyeY: number;
  eyeLX: number;
  eyeRX: number;
  eyeW: number;
  eyeH: number;
  browY: number;
  noseX: number;
  noseY: number;
  mouthX: number;
  mouthY: number;
  mouthW: number;
  earLX: number;
  earRX: number;
  earY: number;
  shoulderY: number;
  shoulderL: number;
  shoulderR: number;
  torsoCx: number;
  hemY: number;
  hipY: number;
  skirtBotY: number;
  sockTopY: number;
  shoeTopY: number;
  backHairMaxY: number;
  skullCx: number;
  skullCy: number;
  skullRx: number;
  skullRy: number;
}

const LANDMARKS: Record<HeroGenderKey, Record<HeroViewDir, LandmarkSpec>> = {
  boy: {
    south: {
      headCx: 0.502,
      crownY: 0.004,
      hairL: 0.183,
      hairR: 0.843,
      hairBotY: 0.235,
      faceL: 0.291,
      faceR: 0.712,
      chinY: 0.244,
      neckCutY: 0.268,
      eyeY: 0.163,
      eyeLX: 0.381,
      eyeRX: 0.623,
      eyeW: 0.108,
      eyeH: 0.039,
      browY: 0.125,
      noseX: 0.502,
      noseY: 0.194,
      mouthX: 0.502,
      mouthY: 0.216,
      mouthW: 0.25,
      earLX: 0.218,
      earRX: 0.786,
      earY: 0.192,
      shoulderY: 0.312,
      shoulderL: 0.195,
      shoulderR: 0.805,
      torsoCx: 0.5,
      hemY: 0.62,
      hipY: 0.622,
      skirtBotY: 0.78,
      sockTopY: 0.905,
      shoeTopY: 0.92,
      backHairMaxY: 0.28,
      skullCx: 0.502,
      skullCy: 0.145,
      skullRx: 0.236,
      skullRy: 0.112
    },
    east: {
      headCx: 0.52,
      crownY: 0.004,
      hairL: 0.062,
      hairR: 0.956,
      hairBotY: 0.255,
      faceL: 0.35,
      faceR: 0.94,
      chinY: 0.252,
      neckCutY: 0.278,
      eyeY: 0.16,
      eyeLX: 0.825,
      eyeRX: 0.825,
      eyeW: 0.102,
      eyeH: 0.041,
      browY: 0.124,
      noseX: 0.975,
      noseY: 0.186,
      mouthX: 0.772,
      mouthY: 0.22,
      mouthW: 0.164,
      earLX: 0.415,
      earRX: 0.415,
      earY: 0.192,
      shoulderY: 0.325,
      shoulderL: 0.16,
      shoulderR: 0.78,
      torsoCx: 0.46,
      hemY: 0.618,
      hipY: 0.62,
      skirtBotY: 0.78,
      sockTopY: 0.905,
      shoeTopY: 0.918,
      backHairMaxY: 0.28,
      skullCx: 0.56,
      skullCy: 0.142,
      skullRx: 0.34,
      skullRy: 0.114
    },
    north: {
      headCx: 0.5,
      crownY: 0.004,
      hairL: 0.149,
      hairR: 0.824,
      hairBotY: 0.252,
      faceL: 0.28,
      faceR: 0.72,
      chinY: 0.255,
      neckCutY: 0.278,
      eyeY: 0.16,
      eyeLX: 0.42,
      eyeRX: 0.58,
      eyeW: 0.1,
      eyeH: 0.038,
      browY: 0.125,
      noseX: 0.5,
      noseY: 0.19,
      mouthX: 0.5,
      mouthY: 0.215,
      mouthW: 0.24,
      earLX: 0.222,
      earRX: 0.778,
      earY: 0.194,
      shoulderY: 0.315,
      shoulderL: 0.185,
      shoulderR: 0.815,
      torsoCx: 0.5,
      hemY: 0.625,
      hipY: 0.625,
      skirtBotY: 0.78,
      sockTopY: 0.905,
      shoeTopY: 0.918,
      backHairMaxY: 0.28,
      skullCx: 0.5,
      skullCy: 0.142,
      skullRx: 0.285,
      skullRy: 0.112
    }
  },
  girl: {
    south: {
      headCx: 0.502,
      crownY: 0.002,
      hairL: 0.034,
      hairR: 0.95,
      hairBotY: 0.318,
      faceL: 0.235,
      faceR: 0.765,
      chinY: 0.248,
      neckCutY: 0.275,
      eyeY: 0.152,
      eyeLX: 0.372,
      eyeRX: 0.643,
      eyeW: 0.124,
      eyeH: 0.037,
      browY: 0.116,
      noseX: 0.506,
      noseY: 0.183,
      mouthX: 0.506,
      mouthY: 0.205,
      mouthW: 0.265,
      earLX: 0.258,
      earRX: 0.742,
      earY: 0.182,
      shoulderY: 0.325,
      shoulderL: 0.185,
      shoulderR: 0.815,
      torsoCx: 0.5,
      hemY: 0.585,
      hipY: 0.582,
      skirtBotY: 0.79,
      sockTopY: 0.885,
      shoeTopY: 0.935,
      backHairMaxY: 0.355,
      skullCx: 0.502,
      skullCy: 0.14,
      skullRx: 0.285,
      skullRy: 0.115
    },
    east: {
      headCx: 0.54,
      crownY: 0.002,
      hairL: 0.116,
      hairR: 0.925,
      hairBotY: 0.435,
      faceL: 0.452,
      faceR: 0.96,
      chinY: 0.252,
      neckCutY: 0.282,
      eyeY: 0.151,
      eyeLX: 0.873,
      eyeRX: 0.873,
      eyeW: 0.096,
      eyeH: 0.042,
      browY: 0.116,
      noseX: 0.985,
      noseY: 0.184,
      mouthX: 0.824,
      mouthY: 0.206,
      mouthW: 0.195,
      earLX: 0.505,
      earRX: 0.505,
      earY: 0.182,
      shoulderY: 0.33,
      shoulderL: 0.32,
      shoulderR: 0.78,
      torsoCx: 0.55,
      hemY: 0.585,
      hipY: 0.578,
      skirtBotY: 0.79,
      sockTopY: 0.885,
      shoeTopY: 0.935,
      backHairMaxY: 0.46,
      skullCx: 0.54,
      skullCy: 0.14,
      skullRx: 0.36,
      skullRy: 0.115
    },
    north: {
      headCx: 0.501,
      crownY: 0.002,
      hairL: 0.168,
      hairR: 0.839,
      hairBotY: 0.382,
      faceL: 0.26,
      faceR: 0.74,
      chinY: 0.255,
      neckCutY: 0.315,
      eyeY: 0.152,
      eyeLX: 0.4,
      eyeRX: 0.6,
      eyeW: 0.1,
      eyeH: 0.036,
      browY: 0.116,
      noseX: 0.5,
      noseY: 0.185,
      mouthX: 0.5,
      mouthY: 0.206,
      mouthW: 0.25,
      earLX: 0.21,
      earRX: 0.79,
      earY: 0.195,
      shoulderY: 0.34,
      shoulderL: 0.185,
      shoulderR: 0.815,
      torsoCx: 0.501,
      hemY: 0.608,
      hipY: 0.606,
      skirtBotY: 0.745,
      sockTopY: 0.875,
      shoeTopY: 0.935,
      backHairMaxY: 0.415,
      skullCx: 0.5,
      skullCy: 0.145,
      skullRx: 0.28,
      skullRy: 0.115
    }
  }
};

const IMAGE_URLS: Record<HeroGenderKey, Record<HeroViewDir, string>> = {
  boy: { south: boyFrontUrl, east: boySideUrl, north: boyBackUrl },
  girl: { south: girlFrontUrl, east: girlSideUrl, north: girlBackUrl }
};

const INK = '#14100f';
const WARP_PAD_FACTOR = 0.36;

interface BaseSpriteData {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
  aspect: number;
}

const baseCache = new Map<string, BaseSpriteData | 'loading' | 'error'>();
const bodyCache = new Map<string, HTMLCanvasElement>();
const bodyClassMap = new WeakMap<HTMLCanvasElement, Uint8Array>();
const rigCache = new Map<string, RiggedParts>();
const MAX_BODY_CACHE = 64;

type Pt = [number, number];

interface RiggedParts {
  w: number;
  h: number;
  head: HTMLCanvasElement;
  torso: HTMLCanvasElement;
  skirt: HTMLCanvasElement | null;
  upperArmL: HTMLCanvasElement;
  forearmL: HTMLCanvasElement;
  upperArmR: HTMLCanvasElement;
  forearmR: HTMLCanvasElement;
  thighL: HTMLCanvasElement;
  calfL: HTMLCanvasElement;
  thighR: HTMLCanvasElement;
  calfR: HTMLCanvasElement;
  legsIdle: HTMLCanvasElement; // untouched lower body below hemY (east idle)
  armLPivot: Pt;
  elbowLPivot: Pt;
  armRPivot: Pt;
  elbowRPivot: Pt;
  legLPivot: Pt;
  kneeLPivot: Pt;
  legRPivot: Pt;
  kneeRPivot: Pt;
  legTopY: number;
  skirtPivotY: number;
  bodyWarped: HTMLCanvasElement;
  headAvgSx: number;
  headHScale: number;
  buildHScale: number;
  torsoAvgSx: number;
}

function parseHex(hex: string): [number, number, number] {
  const clean = (hex || '#888888').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '8').slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [136, 136, 136];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function shadeHex(hex: string, factor: number): string {
  const [r, g, b] = parseHex(hex);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${c(r * factor)},${c(g * factor)},${c(b * factor)})`;
}

function resolveView(dir8: HeroDir8): { view: HeroViewDir; flipX: boolean } {
  if (dir8 === 'south') return { view: 'south', flipX: false };
  if (dir8 === 'north') return { view: 'north', flipX: false };
  if (dir8 === 'west' || dir8 === 'south-west' || dir8 === 'north-west') {
    return { view: 'east', flipX: true };
  }
  return { view: 'east', flipX: false };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function inkFill(ctx: CanvasRenderingContext2D, fill: string | CanvasGradient, lw: number) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

// ---------- One-Time Chroma Key Removal & Bounding Box Crop ----------

function processChromaBase(img: HTMLImageElement): BaseSpriteData {
  const scale = Math.min(1, 512 / Math.max(img.naturalHeight, 1));
  const sw = Math.max(1, Math.round(img.naturalWidth * scale));
  const sh = Math.max(1, Math.round(img.naturalHeight * scale));
  const [work, wctx] = makeCanvas(sw, sh);
  wctx.drawImage(img, 0, 0, sw, sh);

  const imgData = wctx.getImageData(0, 0, sw, sh);
  const d = imgData.data;

  const sample = (x: number, y: number): [number, number, number] => {
    const i = (y * sw + x) * 4;
    return [d[i], d[i + 1], d[i + 2]];
  };
  const c0 = sample(6, 6);
  const c1 = sample(sw - 7, 6);
  const c2 = sample(6, sh - 7);
  const c3 = sample(sw - 7, sh - 7);
  const bgR = (c0[0] + c1[0] + c2[0] + c3[0]) * 0.25;
  const bgG = (c0[1] + c1[1] + c2[1] + c3[1]) * 0.25;
  const bgB = (c0[2] + c1[2] + c2[2] + c3[2]) * 0.25;

  const isBgLike = (r: number, g: number, b: number) => {
    const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
    return dist < 125 && g > 120 && g > b * 1.28 && g > r * 1.03;
  };

  const visited = new Uint8Array(sw * sh);
  const queue = new Int32Array(sw * sh);
  let head = 0;
  let tail = 0;
  const push = (x: number, y: number) => {
    const idx = y * sw + x;
    if (visited[idx]) return;
    const i = idx * 4;
    if (!isBgLike(d[i], d[i + 1], d[i + 2])) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };
  for (let x = 0; x < sw; x++) {
    push(x, 0);
    push(x, sh - 1);
  }
  for (let y = 0; y < sh; y++) {
    push(0, y);
    push(sw - 1, y);
  }
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % sw;
    const y = (idx - x) / sw;
    if (x > 0) push(x - 1, y);
    if (x + 1 < sw) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y + 1 < sh) push(x, y + 1);
  }

  for (let idx = 0; idx < sw * sh; idx++) {
    const i = idx * 4;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    if (visited[idx] || (g > 155 && g > r * 1.15 && g > b * 1.5)) {
      d[i + 3] = 0;
    } else if (g > r * 1.04 && g > b * 1.18 && g > 38) {
      const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
      if (dist < 156) {
        const alphaT = Math.min(1, Math.max(0, (dist - 90) / 56));
        if (alphaT < 0.22) {
          d[i + 3] = 0;
        } else {
          d[i + 3] = Math.round(alphaT * 255);
          // Pull green-screen edge fringe smoothly into crisp true-black ink (#14100f)
          const inkMix = Math.min(1, (1 - alphaT) * 0.95 + 0.45);
          d[i] = Math.round(r * (1 - inkMix) + 20 * inkMix);
          d[i + 1] = Math.round(g * (1 - inkMix) + 16 * inkMix);
          d[i + 2] = Math.round(b * (1 - inkMix) + 15 * inkMix);
        }
      } else {
        const capG = Math.round(Math.max(r, b) * 0.88);
        if (d[i + 1] > capG) d[i + 1] = capG;
      }
    }
  }
  wctx.putImageData(imgData, 0, 0);

  let minX = sw;
  let minY = sh;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (d[(y * sw + x) * 4 + 3] > 60) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return { canvas: work, w: sw, h: sh, aspect: sw / sh };
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const [cropped, cctx] = makeCanvas(cw, ch);
  cctx.drawImage(work, minX, minY, cw, ch, 0, 0, cw, ch);
  work.width = 0;
  work.height = 0;
  return { canvas: cropped, w: cw, h: ch, aspect: cw / ch };
}

const baseLoadListeners = new Set<() => void>();

export function subscribeHeroBaseLoaded(listener: () => void): () => void {
  baseLoadListeners.add(listener);
  return () => {
    baseLoadListeners.delete(listener);
  };
}

function notifyBaseLoaded() {
  baseLoadListeners.forEach((fn) => fn());
}

function ensureBaseLoaded(genderKey: HeroGenderKey, view: HeroViewDir): BaseSpriteData | null {
  const key = `${genderKey}|${view}`;
  const existing = baseCache.get(key);
  if (existing && existing !== 'loading' && existing !== 'error') return existing;
  if (existing === 'loading' || existing === 'error') return null;
  baseCache.set(key, 'loading');
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      baseCache.set(key, processChromaBase(img));
    } catch {
      baseCache.set(key, 'error');
    }
    notifyBaseLoaded();
  };
  img.onerror = () => {
    baseCache.set(key, 'error');
    notifyBaseLoaded();
  };
  img.src = IMAGE_URLS[genderKey][view];
  return null;
}

export function preloadHeroDirectional(gender?: 'fiú' | 'lány') {
  const keys: HeroGenderKey[] = gender ? [gender === 'lány' ? 'girl' : 'boy'] : ['boy', 'girl'];
  for (const g of keys) {
    ensureBaseLoaded(g, 'south');
    ensureBaseLoaded(g, 'east');
    ensureBaseLoaded(g, 'north');
  }
}

// ---------- Cached Recolored Body (authentic Bob's Burgers art, zero duplicate limbs!) ----------

function drawBottomAdaptation(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  lm: LandmarkSpec,
  genderKey: HeroGenderKey,
  view: HeroViewDir,
  app: PlayerAppearance,
  lw: number
) {
  const bottomStyle: BottomStyleId =
    app.bottomStyle || (genderKey === 'girl' ? 'pleated_skirt' : 'pants');
  const native: BottomStyleId = genderKey === 'girl' ? 'pleated_skirt' : 'pants';
  if (bottomStyle === native) return;

  const col = app.pantsColor;
  const colSh = shadeHex(col, 0.8);
  const skin = app.skinTone;

  if (genderKey === 'girl' && bottomStyle === 'pants') {
    const topY = h * (lm.hipY - 0.01);
    const botY = h * (lm.sockTopY + 0.01);
    if (view === 'east') {
      roundRectPath(ctx, w * 0.34, topY, w * 0.42, botY - topY, w * 0.05);
      inkFill(ctx, col, lw);
    } else {
      ctx.beginPath();
      ctx.moveTo(w * 0.25, topY);
      ctx.lineTo(w * 0.75, topY);
      ctx.lineTo(w * 0.78, botY);
      ctx.lineTo(w * 0.55, botY);
      ctx.lineTo(w * 0.5, topY + (botY - topY) * 0.28);
      ctx.lineTo(w * 0.45, botY);
      ctx.lineTo(w * 0.22, botY);
      ctx.closePath();
      inkFill(ctx, col, lw);
    }
    return;
  }

  if (genderKey === 'girl' && bottomStyle === 'skirt') {
    const topY = h * lm.hipY;
    const botY = h * lm.skirtBotY;
    ctx.beginPath();
    ctx.moveTo(w * (view === 'east' ? 0.3 : 0.21), topY);
    ctx.lineTo(w * (view === 'east' ? 0.78 : 0.79), topY);
    ctx.lineTo(w * (view === 'east' ? 0.94 : 0.89), botY - h * 0.015);
    ctx.quadraticCurveTo(w * 0.54, botY + h * 0.015, w * (view === 'east' ? 0.14 : 0.11), botY - h * 0.015);
    ctx.closePath();
    inkFill(ctx, col, lw);
    ctx.strokeStyle = colSh;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(w * (view === 'east' ? 0.52 : 0.36), topY + h * 0.02);
    ctx.lineTo(w * (view === 'east' ? 0.5 : 0.31), botY - h * 0.012);
    ctx.stroke();
    return;
  }

  if (bottomStyle === 'shorts') {
    const topY = h * lm.hipY;
    const botY = h * (lm.hipY + 0.115);
    const legsBot = h * lm.sockTopY;
    if (view === 'east') {
      roundRectPath(ctx, w * 0.34, botY - h * 0.01, w * 0.34, legsBot - botY + h * 0.01, w * 0.04);
      inkFill(ctx, skin, lw);
      roundRectPath(ctx, w * 0.28, topY, w * 0.48, botY - topY, w * 0.04);
      inkFill(ctx, col, lw);
    } else {
      roundRectPath(ctx, w * 0.26, botY - h * 0.01, w * 0.19, legsBot - botY + h * 0.01, w * 0.03);
      inkFill(ctx, skin, lw);
      roundRectPath(ctx, w * 0.55, botY - h * 0.01, w * 0.19, legsBot - botY + h * 0.01, w * 0.03);
      inkFill(ctx, skin, lw);
      ctx.beginPath();
      ctx.moveTo(w * 0.22, topY);
      ctx.lineTo(w * 0.78, topY);
      ctx.lineTo(w * 0.8, botY);
      ctx.lineTo(w * 0.54, botY);
      ctx.lineTo(w * 0.5, topY + (botY - topY) * 0.58);
      ctx.lineTo(w * 0.46, botY);
      ctx.lineTo(w * 0.2, botY);
      ctx.closePath();
      inkFill(ctx, col, lw);
    }
    return;
  }

  // Male wearing skirt/pleated_skirt
  const topY = h * lm.hipY;
  const botY = h * 0.79;
  if (view === 'east') {
    roundRectPath(ctx, w * 0.36, botY - h * 0.01, w * 0.28, h * lm.shoeTopY - botY + h * 0.01, w * 0.03);
    inkFill(ctx, skin, lw);
    ctx.beginPath();
    ctx.moveTo(w * 0.28, topY);
    ctx.lineTo(w * 0.74, topY);
    ctx.lineTo(w * 0.86, botY);
    ctx.lineTo(w * 0.14, botY);
    ctx.closePath();
    inkFill(ctx, col, lw);
  } else {
    roundRectPath(ctx, w * 0.28, botY - h * 0.01, w * 0.17, h * lm.shoeTopY - botY + h * 0.01, w * 0.03);
    inkFill(ctx, skin, lw);
    roundRectPath(ctx, w * 0.55, botY - h * 0.01, w * 0.17, h * lm.shoeTopY - botY + h * 0.01, w * 0.03);
    inkFill(ctx, skin, lw);
    ctx.beginPath();
    ctx.moveTo(w * 0.2, topY);
    ctx.lineTo(w * 0.8, topY);
    ctx.lineTo(w * 0.88, botY);
    ctx.lineTo(w * 0.12, botY);
    ctx.closePath();
    inkFill(ctx, col, lw);
  }
  if (bottomStyle === 'pleated_skirt') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.85;
    for (const lx of view === 'east' ? [0.34, 0.5, 0.66] : [0.28, 0.42, 0.58, 0.72]) {
      ctx.beginPath();
      ctx.moveTo(w * lx, topY + h * 0.01);
      ctx.lineTo(w * (0.5 + (lx - 0.5) * 1.15), botY);
      ctx.stroke();
    }
  }
}

function getRecoloredBody(
  base: BaseSpriteData,
  genderKey: HeroGenderKey,
  view: HeroViewDir,
  app: PlayerAppearance
): HTMLCanvasElement {
  const bottomStyle: BottomStyleId =
    app.bottomStyle || (genderKey === 'girl' ? 'pleated_skirt' : 'pants');
  const key = [
    genderKey,
    view,
    app.skinTone,
    app.hairColor,
    app.jacketColor,
    app.pantsColor,
    app.hairStyle,
    bottomStyle
  ].join('|');
  const hit = bodyCache.get(key);
  if (hit) return hit;

  const lm = LANDMARKS[genderKey][view];
  const skinRGB = parseHex(app.skinTone);
  const hairRGB = parseHex(app.hairColor);
  const jacketRGB = parseHex(app.jacketColor);
  const pantsRGB = parseHex(app.pantsColor);

  const [c, ctx] = makeCanvas(base.w, base.h);
  ctx.drawImage(base.canvas, 0, 0);
  const imgData = ctx.getImageData(0, 0, base.w, base.h);
  const d = imgData.data;

  const REF_SKIN: [number, number, number] = [242, 178, 134];
  const REF_HAIR: [number, number, number] = [80, 52, 31];
  const REF_JACKET: [number, number, number] = [188, 52, 48];
  const REF_PANTS: [number, number, number] = [51, 103, 210];

  const w = base.w;
  const h = base.h;
  const pxCount = w * h;

  const tintRGB = (
    i: number,
    target: [number, number, number],
    ref: [number, number, number],
    inkLo: number,
    inkHi: number
  ) => {
    const r0 = d[i];
    const g0 = d[i + 1];
    const b0 = d[i + 2];
    const refLum = ref[0] * 0.299 + ref[1] * 0.587 + ref[2] * 0.114;
    const pixLum = r0 * 0.299 + g0 * 0.587 + b0 * 0.114;
    const guard = Math.max(0, Math.min(1, (pixLum - inkLo) / Math.max(1, inkHi - inkLo)));
    const ratio = Math.max(0.72, Math.min(1.16, pixLum / Math.max(1, refLum)));
    const nr = Math.min(255, Math.max(0, Math.round(target[0] * ratio)));
    const ng = Math.min(255, Math.max(0, Math.round(target[1] * ratio)));
    const nb = Math.min(255, Math.max(0, Math.round(target[2] * ratio)));
    // Blend darker border pixels cleanly to crisp Bob's Burgers black ink (#14100f)
    d[i] = Math.round(20 * (1 - guard) + nr * guard);
    d[i + 1] = Math.round(16 * (1 - guard) + ng * guard);
    d[i + 2] = Math.round(15 * (1 - guard) + nb * guard);
  };

  // Helper: 5x5 solid-core erosion + constrained BFS expansion into contiguous region
  const buildSolidRegion = (
    cand: Uint8Array,
    block: Uint8Array,
    minCoreCount: number,
    maxExpand: number,
    yLimit: number,
    allowFn?: (nx: number, ny: number) => boolean
  ): Uint8Array => {
    const out = new Uint8Array(pxCount);
    const q = new Int32Array(w * yLimit);
    let qH = 0;
    let qT = 0;
    const dist = new Uint8Array(w * yLimit);
    for (let y = 2; y < yLimit - 2; y++) {
      const ny = y / h;
      const row = y * w;
      for (let x = 2; x < w - 2; x++) {
        const p = row + x;
        if (!cand[p]) continue;
        if (allowFn && !allowFn(x / w, ny)) continue;
        let cnt = 0;
        let blocked = false;
        for (let dy = -2; dy <= 2 && !blocked; dy++) {
          const rr = (y + dy) * w;
          for (let dx = -2; dx <= 2; dx++) {
            const n = rr + x + dx;
            if (block[n]) {
              blocked = true;
              break;
            }
            if (cand[n]) cnt++;
          }
        }
        if (!blocked && cnt >= minCoreCount) {
          out[p] = 1;
          q[qT++] = p;
        }
      }
    }
    while (qH < qT) {
      const cur = q[qH++];
      const dc = dist[cur];
      if (dc >= maxExpand) continue;
      const cx = cur % w;
      const neigh = [cur - 1, cur + 1, cur - w, cur + w];
      for (const nxt of neigh) {
        if (nxt < 0 || nxt >= w * yLimit || out[nxt] || !cand[nxt] || block[nxt]) continue;
        const nxPx = nxt % w;
        const nyPx = (nxt - nxPx) / w;
        if (Math.abs(nxPx - cx) > 1) continue;
        if (allowFn && !allowFn(nxPx / w, nyPx / h)) continue;
        out[nxt] = 1;
        dist[nxt] = dc + 1;
        q[qT++] = nxt;
      }
    }
    return out;
  };

  // Pass 0: Classify UNTOUCHED source-image pixels into crisp disjoint base masks
  const inkMask = new Uint8Array(pxCount);
  const whiteMask = new Uint8Array(pxCount);
  const skinMask = new Uint8Array(pxCount);
  const hairCand = new Uint8Array(pxCount);
  const jacketCand = new Uint8Array(pxCount);
  const pantsCand = new Uint8Array(pxCount);
  const maxHairY = Math.min(h, Math.ceil(lm.backHairMaxY * h));

  // Strict jacket top boundary prevents ANY chin crease, neck side, or shirt collar AA from EVER entering jacketCand!
  const jacketMinY = view === 'east' ? lm.chinY + 0.035 : lm.chinY + 0.03;

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const p = row + x;
      const i = p * 4;
      if (d[i + 3] < 25) continue;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      const sat = maxC > 0 ? (maxC - minC) / maxC : 0;

      // True neutral black ink ONLY (never swallow warm brown girl hair #50321E / #50361F / #502F20!)
      if (lum < 42 || (lum < 74 && sat < 0.3)) {
        inkMask[p] = 1;
        continue;
      }
      if (lum > 208 && sat < 0.2) {
        whiteMask[p] = 1;
        continue;
      }
      if (
        r > 186 &&
        g > 116 &&
        g < 226 &&
        b > 64 &&
        b < 190 &&
        r - b > 40 &&
        r - g > 15 &&
        !(genderKey === 'boy' && ny > lm.shoeTopY)
      ) {
        skinMask[p] = 1;
        continue;
      }
      // Strict crimson jacket ONLY (excludes warm brown skin-over-black AA completely!)
      if (
        ((ny < lm.shoeTopY && ny > jacketMinY) || (genderKey === 'boy' && ny >= lm.shoeTopY)) &&
        ((r > 112 && r - g > 56 && r - b > 46 && g < 112 && b < 108) ||
          (ny > jacketMinY && r > g + 34 && r > b + 34))
      ) {
        jacketCand[p] = 1;
        continue;
      }
      // Strict royal blue pants/skirt ONLY
      if (ny > lm.hemY - 0.05 && b > 110 && b - r > 44 && b > g + 22) {
        pantsCand[p] = 1;
        continue;
      }
      // Warm brown hair interior candidate (covers all 6 measured base sprites accurately)
      if (
        y < maxHairY &&
        r > 48 &&
        r < 158 &&
        g > 28 &&
        g < 116 &&
        b > 12 &&
        b < 88 &&
        r > g + 8 &&
        g >= b - 4 &&
        lum >= 42 &&
        lum < 120
      ) {
        hairCand[p] = 1;
      }
    }
  }

  // Build non-bleeding solid masks for hair, jacket, and pants.
  // The artist's crisp black ink borders + skin/white/jacket blocks already separate hair cleanly from face/ears/neck,
  // and 5x5 core erosion rejects thin interior face lines (brows, lashes, nose, mouth, chin crease) without cutting
  // giant rectangular staircases across temples, sideburns, or behind the ears!
  const hairBlock = new Uint8Array(pxCount);
  const clothBlock = new Uint8Array(pxCount);
  for (let p = 0; p < pxCount; p++) {
    if (skinMask[p] || inkMask[p] || whiteMask[p] || jacketCand[p] || pantsCand[p]) hairBlock[p] = 1;
    if (skinMask[p] || whiteMask[p] || d[p * 4 + 3] < 200) clothBlock[p] = 1;
  }

  const hairFinal = buildSolidRegion(hairCand, hairBlock, 16, 14, maxHairY);
  // Build jacketFinal and pantsFinal with strict erosion (min 15/25) + 4px constrained expansion
  const jacketBlock = new Uint8Array(pxCount);
  const pantsBlock = new Uint8Array(pxCount);
  for (let p = 0; p < pxCount; p++) {
    if (clothBlock[p] || inkMask[p] || pantsCand[p]) jacketBlock[p] = 1;
    if (clothBlock[p] || inkMask[p] || jacketCand[p]) pantsBlock[p] = 1;
  }
  const jacketFinal = buildSolidRegion(jacketCand, jacketBlock, 12, 6, h);
  const pantsFinal = buildSolidRegion(pantsCand, pantsBlock, 12, 6, h);

  // Also build hairTotalMask (original hair + its outer black ink border) for clean hairstyle trimming
  const hairTotalMask = new Uint8Array(w * maxHairY);
  const htQueue = new Int32Array(w * maxHairY);
  const htDist = new Uint8Array(w * maxHairY);
  let htH = 0;
  let htT = 0;
  for (let p = 0; p < w * maxHairY; p++) {
    if (hairFinal[p]) {
      hairTotalMask[p] = 1;
      htQueue[htT++] = p;
    }
  }
  while (htH < htT) {
    const cur = htQueue[htH++];
    const dc = htDist[cur];
    if (dc >= 5) continue;
    const cx = cur % w;
    for (const nxt of [cur - 1, cur + 1, cur - w, cur + w]) {
      if (nxt < 0 || nxt >= w * maxHairY || hairTotalMask[nxt]) continue;
      const nxPx = nxt % w;
      if (Math.abs(nxPx - cx) > 1) continue;
      if (d[nxt * 4 + 3] < 20) continue;
      // Never swallow skin, white shirt, jacket, or pants into the hair erase mask!
      if (skinMask[nxt] || whiteMask[nxt] || jacketFinal[nxt] || pantsFinal[nxt] || jacketCand[nxt] || pantsCand[nxt]) {
        continue;
      }
      const pi = nxt * 4;
      const lum = d[pi] * 0.299 + d[pi + 1] * 0.587 + d[pi + 2] * 0.114;
      // Only absorb brown hair edges and dark ink outline pixels
      if (hairCand[nxt] || inkMask[nxt] || lum < 118) {
        hairTotalMask[nxt] = 1;
        htDist[nxt] = dc + 1;
        htQueue[htT++] = nxt;
      }
    }
  }

  // Pass 1: Crisp Bob's Burgers recoloring + true-black outline enforcement (#14100f)
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const p = row + x;
      const i = p * 4;
      if (d[i + 3] < 25) continue;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const lum = r * 0.299 + g * 0.587 + b * 0.114;

      if (inkMask[p]) {
        // Pure crisp Bob's Burgers warm-black ink (#14100f)
        d[i] = Math.round(r * 0.2 + 20 * 0.8);
        d[i + 1] = Math.round(g * 0.2 + 16 * 0.8);
        d[i + 2] = Math.round(b * 0.2 + 15 * 0.8);
        continue;
      }
      if (y < maxHairY && hairFinal[p]) {
        tintRGB(i, hairRGB, REF_HAIR, 30, 46);
        continue;
      }
      if (skinMask[p]) {
        tintRGB(i, skinRGB, REF_SKIN, 118, 152);
        continue;
      }
      if (jacketFinal[p]) {
        tintRGB(i, jacketRGB, REF_JACKET, 62, 92);
        continue;
      }
      if (pantsFinal[p]) {
        tintRGB(i, pantsRGB, REF_PANTS, 62, 92);
        continue;
      }

      // Remaining AA border pixels (between black ink and skin/shirt/jacket/hair/background):
      // Keep dark outlines SOLID CRISP BLACK instead of orange/brown/gray halos!
      if (lum < 126) {
        const pull = Math.max(0.35, Math.min(0.95, (126 - lum) / 62));
        d[i] = Math.round(r * (1 - pull) + 20 * pull);
        d[i + 1] = Math.round(g * (1 - pull) + 16 * pull);
        d[i + 2] = Math.round(b * (1 - pull) + 15 * pull);
      } else if (lum < 178) {
        // Light AA pixel between skin and black ink: tint gently toward skin tone so dark skin has zero peach ring
        let adjSkin = false;
        if (x > 0 && x < w - 1 && y > 0 && y < h - 1) {
          adjSkin = !!(skinMask[p - 1] || skinMask[p + 1] || skinMask[p - w] || skinMask[p + w]);
        }
        if (adjSkin && r > g + 8 && r > b + 16) {
          tintRGB(i, skinRGB, REF_SKIN, 108, 158);
        }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Clean ALL exterior hair tufts, nape hair & sideburns for male 'bald' (matched 1:1 to drawn skull!)
  if (app.hairStyle === 'bald' && genderKey === 'boy') {
    const er = ctx.getImageData(0, 0, base.w, base.h);
    const ed = er.data;
    const hMax = Math.round((lm.neckCutY - 0.004) * base.h);
    const [hr, hg, hb] = hairRGB;
    const [sr, sg, sb] = skinRGB;
    const [jr, jg, jb] = jacketRGB;

    const isHairCol = (i: number) =>
      Math.abs(ed[i] - hr) + Math.abs(ed[i + 1] - hg) + Math.abs(ed[i + 2] - hb) < 135;
    const isJacketCol = (i: number) =>
      Math.abs(ed[i] - jr) + Math.abs(ed[i + 1] - jg) + Math.abs(ed[i + 2] - jb) < 105;
    const isSkinCol = (i: number) =>
      Math.abs(ed[i] - sr) + Math.abs(ed[i + 1] - sg) + Math.abs(ed[i + 2] - sb) < 85;
    const isDarkOrGray = (i: number) =>
      ed[i] * 0.299 + ed[i + 1] * 0.587 + ed[i + 2] * 0.114 < 128 &&
      Math.abs(ed[i] - sr) + Math.abs(ed[i + 1] - sg) + Math.abs(ed[i + 2] - sb) > 48;

    for (let y = 0; y < hMax; y++) {
      const ny = y / base.h;
      for (let x = 0; x < base.w; x++) {
        const nx = x / base.w;
        const i = (y * base.w + x) * 4;
        if (ed[i + 3] < 20) continue;
        // Never touch jacket/collar near neck cut
        if (ny > lm.chinY - 0.01 && isJacketCol(i)) continue;

        if (view === 'east') {
          // Natural rounded cranium with proper occiput behind ear curving smoothly to nape (0.368)
          const inFaceFront = nx > 0.65 && ny >= lm.browY - 0.008;
          if (inFaceFront) continue;

          const inEar =
            ny >= 0.16 && ny <= 0.222 && nx >= 0.342 && nx <= 0.515 && (isSkinCol(i) || ed[i] < 55);
          const dx = (nx - 0.56) / 0.318;
          const dy = (ny - 0.128) / 0.088;
          const insideSkull = dx * dx + dy * dy <= 1.0;

          // Occiput curves gently backward behind ear (to x≈0.245) then tapers smoothly into neck nape (0.368)
          const backX =
            ny < 0.145
              ? 0.242
              : ny < 0.225
              ? 0.242 + ((ny - 0.145) / 0.08) * 0.126
              : 0.368;
          const behindBackWall = ny >= 0.14 && nx < backX;

          if (behindBackWall || (!insideSkull && !inEar && ny < 0.185)) {
            ed[i + 3] = 0;
          } else if (ny < 0.118 && nx < 0.87) {
            ed[i + 3] = 0;
          } else if (
            !inEar &&
            (isHairCol(i) || (isDarkOrGray(i) && nx >= 0.505 && nx <= 0.65 && ny <= 0.205))
          ) {
            ed[i] = sr;
            ed[i + 1] = sg;
            ed[i + 2] = sb;
          }
        } else if (view === 'south') {
          // Preserve center face (brows, eyes, nose, mouth, chin)
          if (ny > lm.browY - 0.005 && nx > lm.faceL + 0.025 && nx < lm.faceR - 0.025) continue;

          // Wipe ALL upper crown hair above forehead
          if (ny < 0.118) {
            ed[i + 3] = 0;
            continue;
          }

          // Ears stay 100% attached to cheeks (NO notch cut underneath ears!)
          const inEarRegion =
            ny >= 0.166 &&
            ny <= 0.218 &&
            ((nx >= 0.19 && nx <= 0.3) || (nx >= 0.7 && nx <= 0.81));

          // Below ears: erase stray wisps strictly outside cheeks/neck curve
          const jawMinX = ny > 0.228 ? 0.326 : 0.305;
          const jawMaxX = ny > 0.228 ? 0.674 : 0.695;
          const belowEarOutside = ny > 0.218 && (nx < jawMinX || nx > jawMaxX);
          if (belowEarOutside) {
            if (isHairCol(i) || isDarkOrGray(i) || !isSkinCol(i)) ed[i + 3] = 0;
            continue;
          }

          const dx = (nx - 0.502) / 0.218;
          const dy = (ny - 0.138) / 0.072;
          const insideSkull = dx * dx + dy * dy <= 1.0;

          if (inEarRegion && (nx < 0.278 || nx > 0.722) && !isSkinCol(i)) {
            // Erase triangular hair horns/outlines right on top edge of ears while keeping pink ear skin!
            if (ny < 0.175 || isHairCol(i)) ed[i + 3] = 0;
          } else if (!insideSkull && !inEarRegion && ny <= 0.218) {
            ed[i + 3] = 0;
          } else if (ny >= 0.118 && ny <= 0.205 && isHairCol(i) && (nx < 0.32 || nx > 0.68)) {
            ed[i] = sr;
            ed[i + 1] = sg;
            ed[i + 2] = sb;
          } else if (ny >= 0.118 && ny <= 0.168 && isDarkOrGray(i) && (nx < 0.305 || nx > 0.695)) {
            ed[i] = sr;
            ed[i + 1] = sg;
            ed[i + 2] = sb;
          }
        } else {
          // north (back view) — keep BOTH ears cleanly attached to head, erase spiky back hairline!
          const inEarRegion =
            ny >= 0.168 &&
            ny <= 0.218 &&
            ((nx >= 0.2 && nx <= 0.295) || (nx >= 0.705 && nx <= 0.8));
          if (ny < 0.118) {
            ed[i + 3] = 0;
            continue;
          }
          const dx = (nx - 0.5) / 0.242;
          const dy = (ny - 0.144) / 0.078;
          const insideSkull = dx * dx + dy * dy <= 1.0;
          const neckHalfW = ny < 0.22 ? 0.26 : 0.168 + Math.max(0, 0.255 - ny) * 0.4;
          const outsideNeck = ny > 0.218 && Math.abs(nx - 0.5) > neckHalfW;

          if (outsideNeck || (!insideSkull && !inEarRegion && ny <= 0.218)) {
            ed[i + 3] = 0;
          } else if (isHairCol(i) || (isDarkOrGray(i) && ny < lm.neckCutY - 0.01 && !inEarRegion)) {
            ed[i] = sr;
            ed[i + 1] = sg;
            ed[i + 2] = sb;
          }
        }
      }
    }
    ctx.putImageData(er, 0, 0);
  }

  // Cleanly trim exterior hair curls/waves for female bob & tied styles using the SOURCE hairTotalMask,
  // re-stroke the cut edge with crisp black ink (#14100f), and wipe any floating disconnected scraps!
  if (
    genderKey === 'girl' &&
    (app.hairStyle === 'ponytail' ||
      app.hairStyle === 'bun' ||
      app.hairStyle === 'twin_tails' ||
      app.hairStyle === 'bob')
  ) {
    const tr = ctx.getImageData(0, 0, w, h);
    const td = tr.data;
    const isBob = app.hairStyle === 'bob';
    const erased = new Uint8Array(w * maxHairY);

    for (let y = 0; y < maxHairY; y++) {
      const ny = y / h;
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const p = row + x;
        if (!hairTotalMask[p] && !hairCand[p]) continue;
        const nx = x / w;
        let shouldErase = false;

        if (view === 'south') {
          const dx = Math.abs(nx - lm.headCx);
          // Protect center face, mouth & chin dimple AA pixels from ever being clipped
          if (dx < 0.165 && ny > 0.14 && ny < 0.265) continue;
          if (isBob) {
            // Smooth rounded chin-length bob tangent to widest outer hair contour (zero horizontal shelf!)
            const ex = dx / 0.455;
            const ey = (ny - 0.158) / 0.108;
            if (ny > 0.158 && ex * ex + ey * ey > 1.0) {
              shouldErase = true;
            } else if (ny > 0.264) {
              shouldErase = true;
            }
          } else {
            // Tied styles: smooth rounded skull-to-jaw ellipse tangent to outer hair silhouette
            const ex = dx / 0.405;
            const ey = (ny - 0.128) / 0.104;
            if (ny > 0.128 && ex * ex + ey * ey > 1.0) {
              shouldErase = true;
            } else if (ny > 0.232) {
              shouldErase = true;
            }
          }
        } else if (view === 'east') {
          if (isBob) {
            // Smooth rounded chin-length bob tangent to back of skull (x=0.10 at y=0.16)
            const ex = (nx - 0.48) / 0.38;
            const ey = (ny - 0.16) / 0.102;
            if (ny > 0.155 && nx < 0.57 && ex * ex + ey * ey > 1.0) {
              shouldErase = true;
            } else if (ny > 0.262 && nx < 0.58) {
              shouldErase = true;
            }
          } else {
            // Tied styles: continuous rounded skull-to-nape ellipse tangent to outer hair edge (x=0.085 at y=0.142)
            // Zero horizontal steps, zero leftover hair lump behind neck or on cardigan!
            const ex = (nx - 0.5) / 0.415;
            const ey = (ny - 0.142) / 0.106;
            if (ny > 0.135 && nx < 0.595 && ex * ex + ey * ey > 1.0) {
              shouldErase = true;
            } else if (ny > 0.248 && nx < 0.6) {
              shouldErase = true;
            }
          }
        } else {
          // north (back view) — smooth rounded tangent nape curve
          const dx = Math.abs(nx - lm.headCx);
          if (isBob) {
            const ex = dx / 0.39;
            const ey = (ny - 0.16) / 0.118;
            if (ny > 0.155 && ex * ex + ey * ey > 1.0) {
              shouldErase = true;
            } else if (ny > 0.278) {
              shouldErase = true;
            }
          } else {
            const ex = dx / 0.34;
            const ey = (ny - 0.138) / 0.108;
            if (ny > 0.13 && ex * ex + ey * ey > 1.0) {
              shouldErase = true;
            } else if (ny > 0.245) {
              shouldErase = true;
            }
          }
        }

        if (shouldErase) {
          // Never clip skin, white shirt, cardigan, or skirt pixels!
          if (!skinMask[p] && !whiteMask[p] && !jacketFinal[p] && !pantsFinal[p]) {
            td[p * 4 + 3] = 0;
            erased[p] = 1;
          }
        }
      }
    }

    // Remove ANY disconnected floating hair islands / ghost curl outlines completely!
    const visitedIsland = new Uint8Array(pxCount);
    const compQueue = new Int32Array(pxCount);
    const compPixels = new Int32Array(pxCount);
    for (let y = 0; y < maxHairY; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const start = row + x;
        if (visitedIsland[start] || td[start * 4 + 3] < 20) continue;
        let qh = 0;
        let qt = 0;
        let touchesBody = false;
        visitedIsland[start] = 1;
        compQueue[qt++] = start;
        while (qh < qt) {
          const cur = compQueue[qh++];
          compPixels[qh - 1] = cur;
          const cy = Math.floor(cur / w);
          const cx = cur - cy * w;
          if (cy >= maxHairY - 2) touchesBody = true;
          for (const nxt of [
            cx > 0 ? cur - 1 : -1,
            cx < w - 1 ? cur + 1 : -1,
            cy > 0 ? cur - w : -1,
            cy < maxHairY - 1 ? cur + w : -1
          ]) {
            if (nxt < 0 || visitedIsland[nxt] || td[nxt * 4 + 3] < 20) continue;
            visitedIsland[nxt] = 1;
            compQueue[qt++] = nxt;
          }
        }
        // Any floating scrap or curl detached from the head/body gets wiped cleanly!
        if (!touchesBody && qt < 800) {
          for (let k = 0; k < qt; k++) {
            const ep = compPixels[k];
            td[ep * 4 + 3] = 0;
            if (ep < w * maxHairY) erased[ep] = 1;
          }
        }
      }
    }

    // Stroke a crisp uniform black Bob's Burgers outline (#14100f) along freshly trimmed hair edges
    const strokePx = 2;
    for (let y = strokePx; y < maxHairY - strokePx; y++) {
      const row = y * w;
      for (let x = strokePx; x < w - strokePx; x++) {
        const p = row + x;
        if ((!hairFinal[p] && !inkMask[p]) || td[p * 4 + 3] < 180) continue;
        if (skinMask[p] || whiteMask[p] || jacketFinal[p] || pantsFinal[p]) continue;
        let nearErased = false;
        for (let dy = -strokePx; dy <= strokePx && !nearErased; dy++) {
          for (let dx = -strokePx; dx <= strokePx; dx++) {
            if (dx * dx + dy * dy > strokePx * strokePx + 1) continue;
            if (erased[(y + dy) * w + (x + dx)]) {
              nearErased = true;
              break;
            }
          }
        }
        if (nearErased) {
          const i = p * 4;
          td[i] = 20;
          td[i + 1] = 16;
          td[i + 2] = 15;
          td[i + 3] = 255;
        }
      }
    }

    ctx.putImageData(tr, 0, 0);

    // Fill hidden neck & upper cardigan back behind trimmed girl north-view hair (no hollow gap!)
    if (view === 'north') {
      const nl = Math.max(1.8, w * 0.014);
      ctx.save();
      ctx.globalCompositeOperation = 'destination-over';
      // Skin neck cylinder
      roundRectPath(ctx, w * 0.375, h * 0.215, w * 0.25, h * 0.135, w * 0.04);
      inkFill(ctx, app.skinTone, nl);
      // Rounded cardigan shoulders & upper back collar seamlessly matching torso
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.36);
      ctx.quadraticCurveTo(w * 0.18, h * 0.295, w * 0.365, h * 0.295);
      ctx.quadraticCurveTo(w * 0.5, h * 0.305, w * 0.635, h * 0.295);
      ctx.quadraticCurveTo(w * 0.82, h * 0.295, w * 0.84, h * 0.36);
      ctx.lineTo(w * 0.82, h * 0.42);
      ctx.lineTo(w * 0.18, h * 0.42);
      ctx.closePath();
      inkFill(ctx, app.jacketColor, nl);
      ctx.restore();
    }
  }

  // Bake non-native bottomStyle cleanly onto the cached body (zero per-frame overhead!)
  drawBottomAdaptation(ctx, base.w, base.h, lm, genderKey, view, app, Math.max(1.8, base.w * 0.02));

  // Bake subtle bone-locked painterly fabric/paper grain directly into the cached body so texture moves with limbs
  const bodyTex = getCharacterTextureSet(ctx, false);
  if (bodyTex) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = bodyTex.weave;
    ctx.fillRect(0, 0, base.w, base.h);
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = bodyTex.mottle;
    ctx.fillRect(0, 0, base.w, base.h);
    ctx.restore();
  }

  // Store untouched source-image region classes (1=skin, 2=jacket, 3=pants, 4=ink, 5=white)
  // so limb/hand extraction cleanly separates hands & cuffs from skirts/pants for ANY chosen color combo!
  const srcClasses = new Uint8Array(pxCount);
  for (let p = 0; p < pxCount; p++) {
    if (skinMask[p]) srcClasses[p] = 1;
    else if (jacketFinal[p] || jacketCand[p]) srcClasses[p] = 2;
    else if (pantsFinal[p] || pantsCand[p]) srcClasses[p] = 3;
    else if (inkMask[p]) srcClasses[p] = 4;
    else if (whiteMask[p]) srcClasses[p] = 5;
  }
  bodyClassMap.set(c, srcClasses);

  if (bodyCache.size >= MAX_BODY_CACHE) {
    const oldest = bodyCache.keys().next().value;
    if (oldest) {
      bodyCache.delete(oldest);
      rigCache.delete(oldest);
    }
  }
  bodyCache.set(key, c);
  return c;
}

// ---------- One-Time Non-Overlapping Paper-Doll Limb Extraction ----------

function tracePoly(ctx: CanvasRenderingContext2D, pts: Pt[], w: number, h: number) {
  ctx.beginPath();
  pts.forEach(([nx, ny], i) => {
    if (i === 0) ctx.moveTo(nx * w, ny * h);
    else ctx.lineTo(nx * w, ny * h);
  });
  ctx.closePath();
}

function mirrorPoly(pts: Pt[]): Pt[] {
  return pts.map(([x, y]) => [1 - x, y]);
}

function cropClipped(
  src: HTMLCanvasElement,
  pts: Pt[],
  shadeAlpha = 0
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(src.width, src.height);
  ctx.save();
  tracePoly(ctx, pts, src.width, src.height);
  ctx.clip();
  ctx.drawImage(src, 0, 0);
  ctx.restore();
  if (shadeAlpha > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(14,10,20,${shadeAlpha})`;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.restore();
  }
  return c;
}

function erasePoly(ctx: CanvasRenderingContext2D, pts: Pt[], w: number, h: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  tracePoly(ctx, pts, w, h);
  ctx.fill();
  ctx.restore();
}

function sampleLimbColor(src: HTMLCanvasElement, jx: number, jy: number, fallback: string): string {
  const ctx = src.getContext('2d');
  if (!ctx) return fallback;
  const x0 = Math.max(0, Math.floor(jx - 6));
  const x1 = Math.min(src.width - 1, Math.ceil(jx + 6));
  const y0 = Math.max(0, Math.floor(jy - 6));
  const y1 = Math.min(src.height - 1, Math.ceil(jy + 6));
  const data = ctx.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1).data;
  let rs = 0;
  let gs = 0;
  let bs = 0;
  let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = r * 0.299 + g * 0.587 + b * 0.114;
    // Skip dark ink outline pixels so we capture the true interior fabric/skin shade
    if (lum < 48) continue;
    rs += r;
    gs += g;
    bs += b;
    n++;
  }
  if (n < 4) return fallback;
  return `rgb(${Math.round(rs / n)},${Math.round(gs / n)},${Math.round(bs / n)})`;
}

function buildSideGirlLeg(
  w: number,
  h: number,
  lm: LandmarkSpec,
  app: PlayerAppearance,
  hasSkirt: boolean,
  lw: number,
  isFar: boolean
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const cx = w * (hasSkirt ? 0.555 : 0.562);
  const topY = h * (hasSkirt ? lm.skirtBotY - 0.045 : lm.hemY - 0.025);
  const kneeY = h * (hasSkirt ? 0.84 : 0.775);
  const sockTopY = h * lm.sockTopY;
  const shoeTopY = h * lm.shoeTopY;
  const soleY = h * 0.992;
  const topHalfW = w * (hasSkirt ? 0.072 : 0.195);
  const kneeHalfW = w * (hasSkirt ? 0.06 : 0.122);
  const ankleHalfW = w * (hasSkirt ? 0.05 : 0.088);
  const legInk = Math.max(1.8, lw * 0.85);

  const legFill = hasSkirt ? app.skinTone : app.pantsColor;

  // 1) Clean single thigh + knee + calf silhouette with rounded hip cap so swinging never shows a flat chopped top
  ctx.beginPath();
  ctx.arc(cx, topY, topHalfW, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(cx + topHalfW * 0.92, (topY + kneeY) * 0.52, cx + kneeHalfW, kneeY);
  ctx.lineTo(cx + ankleHalfW, shoeTopY);
  ctx.lineTo(cx - ankleHalfW, shoeTopY);
  ctx.lineTo(cx - kneeHalfW, kneeY);
  ctx.quadraticCurveTo(cx - topHalfW * 0.92, (topY + kneeY) * 0.52, cx - topHalfW, topY);
  ctx.closePath();
  ctx.fillStyle = legFill;
  ctx.fill();

  // Crisp side outlines only (leave rounded hip cap unstroked so it blends invisibly beneath the pelvis/skirt)
  ctx.strokeStyle = INK;
  ctx.lineWidth = legInk;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - topHalfW, topY);
  ctx.quadraticCurveTo(cx - topHalfW * 0.92, (topY + kneeY) * 0.52, cx - kneeHalfW, kneeY);
  ctx.lineTo(cx - ankleHalfW, shoeTopY);
  ctx.moveTo(cx + topHalfW, topY);
  ctx.quadraticCurveTo(cx + topHalfW * 0.92, (topY + kneeY) * 0.52, cx + kneeHalfW, kneeY);
  ctx.lineTo(cx + ankleHalfW, shoeTopY);
  ctx.stroke();

  // 2) Crisp white crew sock band
  const sockTopHalfW =
    kneeHalfW + (ankleHalfW - kneeHalfW) * ((sockTopY - kneeY) / Math.max(1, shoeTopY - kneeY));
  ctx.beginPath();
  ctx.moveTo(cx - sockTopHalfW, sockTopY);
  ctx.lineTo(cx + sockTopHalfW, sockTopY);
  ctx.lineTo(cx + ankleHalfW, shoeTopY + h * 0.008);
  ctx.lineTo(cx - ankleHalfW, shoeTopY + h * 0.008);
  ctx.closePath();
  inkFill(ctx, '#f4f6f8', legInk);

  // 3) Single Bob's Burgers charcoal sneaker with white rubber sole, toe cap & laces
  const heelX = cx - ankleHalfW * 1.32;
  const toeX = cx + w * 0.21;
  ctx.beginPath();
  ctx.moveTo(heelX, shoeTopY + h * 0.005);
  ctx.quadraticCurveTo(heelX - w * 0.015, soleY - h * 0.01, heelX + w * 0.01, soleY);
  ctx.lineTo(toeX - w * 0.012, soleY);
  ctx.quadraticCurveTo(toeX + w * 0.012, soleY - h * 0.014, toeX - w * 0.024, shoeTopY + h * 0.026);
  ctx.quadraticCurveTo(cx + ankleHalfW * 1.55, shoeTopY + h * 0.002, cx + ankleHalfW * 0.9, shoeTopY);
  ctx.lineTo(cx - ankleHalfW * 0.95, shoeTopY);
  ctx.closePath();
  inkFill(ctx, '#2f343c', legInk);

  // White toe cap
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.ellipse(toeX - w * 0.02, soleY - h * 0.008, w * 0.068, h * 0.036, 0, Math.PI, Math.PI * 2);
  ctx.closePath();
  inkFill(ctx, '#f4f6f8', legInk * 0.72);
  // Crisp white sole strip
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(heelX - w * 0.03, soleY - h * 0.014, toeX - heelX + w * 0.06, h * 0.02);
  ctx.strokeStyle = INK;
  ctx.lineWidth = legInk * 0.75;
  ctx.beginPath();
  ctx.moveTo(heelX - w * 0.02, soleY - h * 0.014);
  ctx.lineTo(toeX + w * 0.02, soleY - h * 0.014);
  ctx.stroke();
  ctx.restore();

  // Re-stroke clean outer sneaker silhouette
  ctx.beginPath();
  ctx.moveTo(heelX, shoeTopY + h * 0.005);
  ctx.quadraticCurveTo(heelX - w * 0.015, soleY - h * 0.01, heelX + w * 0.01, soleY);
  ctx.lineTo(toeX - w * 0.012, soleY);
  ctx.quadraticCurveTo(toeX + w * 0.012, soleY - h * 0.014, toeX - w * 0.024, shoeTopY + h * 0.026);
  ctx.quadraticCurveTo(cx + ankleHalfW * 1.55, shoeTopY + h * 0.002, cx + ankleHalfW * 0.9, shoeTopY);
  ctx.lineTo(cx - ankleHalfW * 0.95, shoeTopY);
  ctx.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = legInk;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // 3 tiny diagonal shoelace dashes
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = Math.max(1.2, legInk * 0.65);
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const lx = cx + ankleHalfW * 0.52 + i * w * 0.026;
    const ly = shoeTopY + h * 0.01 + i * h * 0.0065;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + w * 0.022, ly - h * 0.005);
    ctx.stroke();
  }

  // Soft depth darkening for the far (back) leg so both legs separate cleanly!
  if (isFar) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(14,10,20,0.24)';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  applyLimbPainterlyGrain(ctx, w, h);
  return c;
}

function applyLimbPainterlyGrain(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const tex = getCharacterTextureSet(ctx, false);
  if (!tex) return;
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = tex.weave;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = tex.mottle;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// ---------- Independent Procedural 2-Bone Bob's Burgers Female Limbs & Skirt ----------

function buildGirlArmParts(
  w: number,
  h: number,
  view: HeroViewDir,
  shoulderPiv: Pt,
  elbowPiv: Pt,
  wristPiv: Pt,
  handBotYN: number,
  hwShN: number,
  hwElN: number,
  hwWrN: number,
  app: PlayerAppearance,
  lw: number,
  side: -1 | 1,
  isFar = false
): { upper: HTMLCanvasElement; lower: HTMLCanvasElement } {
  const inkW = Math.max(1.8, lw * 0.92);
  const sx = w * shoulderPiv[0];
  const sy = h * shoulderPiv[1];
  const ex = w * elbowPiv[0];
  const ey = h * elbowPiv[1];
  const wx = w * wristPiv[0];
  const wy = h * wristPiv[1];
  const hwSh = w * hwShN;
  const hwEl = w * hwElN;
  const hwWr = w * hwWrN;
  const cuffH = h * 0.022;
  const handTopY = wy - cuffH * 0.08;
  const handBotY = h * handBotYN;
  const handH = Math.max(h * 0.068, handBotY - handTopY);
  const jacket = app.jacketColor;
  const jacketSh = shadeHex(jacket, 0.8);
  const jacketHi = shadeHex(jacket, 1.08);
  const cuffCol = shadeHex(jacket, 0.9);
  const skin = app.skinTone;
  const skinSh = shadeHex(skin, 0.88);

  // --- UPPER ARM (shoulder cap -> elbow cap) ---
  const [upper, uctx] = makeCanvas(w, h);
  {
    const g = uctx.createLinearGradient(sx - hwSh, sy, sx + hwSh, sy);
    g.addColorStop(0, jacketSh);
    g.addColorStop(0.45, jacketHi);
    g.addColorStop(1, jacket);
    uctx.beginPath();
    uctx.arc(sx, sy, hwSh, Math.PI, Math.PI * 2);
    uctx.lineTo(ex + hwEl, ey);
    uctx.arc(ex, ey, hwEl, 0, Math.PI);
    uctx.closePath();
    uctx.fillStyle = g;
    uctx.fill();
    uctx.strokeStyle = INK;
    uctx.lineWidth = inkW;
    uctx.lineJoin = 'round';
    uctx.lineCap = 'round';
    uctx.beginPath();
    uctx.moveTo(sx - hwSh, sy);
    uctx.lineTo(ex - hwEl, ey);
    uctx.moveTo(sx + hwSh, sy);
    uctx.lineTo(ex + hwEl, ey);
    uctx.stroke();
    // Rounded shoulder top arc only (leaves elbow transition seamless)
    uctx.beginPath();
    uctx.arc(sx, sy, hwSh, Math.PI * 1.08, Math.PI * 1.92);
    uctx.stroke();
    if (isFar) {
      uctx.save();
      uctx.globalCompositeOperation = 'source-atop';
      uctx.fillStyle = 'rgba(14,10,20,0.28)';
      uctx.fillRect(0, 0, w, h);
      uctx.restore();
    }
    applyLimbPainterlyGrain(uctx, w, h);
  }

  // --- LOWER ARM (elbow cap -> ribbed cuff -> COMPLETE Bob's Burgers hand with thumb + 4 fingers) ---
  const [lower, lctx] = makeCanvas(w, h);
  {
    // 1) Hand drawn behind cuff so wrist tucks cleanly inside sleeve opening!
    const palmW = hwWr * (view === 'east' ? 1.88 : 1.92);
    const palmHalf = palmW * 0.5;
    const palmTop = handTopY - h * 0.004;
    const palmMid = handTopY + handH * 0.42;
    const thumbDir = view === 'east' ? 1 : -side; // inward on south/north, forward on east

    lctx.save();
    // Thumb emerging cleanly from palm side
    const thumbBaseX = wx + thumbDir * palmHalf * 0.72;
    const thumbBaseY = handTopY + handH * 0.28;
    const thumbTipX = wx + thumbDir * palmHalf * 1.38;
    const thumbTipY = handTopY + handH * 0.62;
    lctx.beginPath();
    lctx.moveTo(thumbBaseX, thumbBaseY - handH * 0.06);
    lctx.quadraticCurveTo(
      thumbTipX + thumbDir * palmHalf * 0.16,
      thumbBaseY + handH * 0.12,
      thumbTipX,
      thumbTipY
    );
    lctx.quadraticCurveTo(
      thumbTipX - thumbDir * palmHalf * 0.26,
      thumbTipY + handH * 0.05,
      wx + thumbDir * palmHalf * 0.56,
      handTopY + handH * 0.56
    );
    lctx.closePath();
    inkFill(lctx, skinSh, inkW * 0.86);

    // Palm + 4 distinct rounded fingers (outer pinky -> inner index)
    const fingerSpecs = [
      { ox: -0.76, fw: 0.24, len: 0.82 },
      { ox: -0.26, fw: 0.26, len: 0.96 },
      { ox: 0.25, fw: 0.26, len: 1.0 },
      { ox: 0.74, fw: 0.24, len: 0.86 }
    ];
    // Flip order slightly for right side so pinky stays on outer edge
    const ordered =
      thumbDir > 0
        ? [
            { ox: -0.76, fw: 0.23, len: 0.82 },
            { ox: -0.26, fw: 0.26, len: 0.96 },
            { ox: 0.24, fw: 0.26, len: 1.0 },
            { ox: 0.74, fw: 0.24, len: 0.88 }
          ]
        : fingerSpecs
            .slice()
            .reverse()
            .map((f) => ({ ...f, ox: -f.ox }));

    // Continuous palm silhouette
    lctx.beginPath();
    lctx.moveTo(wx - palmHalf * 0.92, palmTop);
    lctx.lineTo(wx + palmHalf * 0.92, palmTop);
    lctx.quadraticCurveTo(wx + palmHalf * 1.04, palmMid, wx + palmHalf * 0.94, handTopY + handH * 0.56);
    lctx.lineTo(wx - palmHalf * 0.94, handTopY + handH * 0.56);
    lctx.quadraticCurveTo(wx - palmHalf * 1.04, palmMid, wx - palmHalf * 0.92, palmTop);
    lctx.closePath();
    lctx.fillStyle = skin;
    lctx.fill();
    lctx.strokeStyle = INK;
    lctx.lineWidth = inkW * 0.88;
    lctx.lineJoin = 'round';
    lctx.stroke();

    // 4 full individual rounded fingers (never clipped, crisp ink separation!)
    for (const f of ordered) {
      const fx = wx + f.ox * palmHalf;
      const fr = Math.max(2.0, palmHalf * f.fw * 1.02);
      const fTop = handTopY + handH * 0.36;
      const fBot = handTopY + handH * f.len;
      lctx.beginPath();
      lctx.moveTo(fx - fr, fTop);
      lctx.lineTo(fx - fr, fBot - fr);
      lctx.arc(fx, fBot - fr, fr, Math.PI, 0, true);
      lctx.lineTo(fx + fr, fTop);
      lctx.closePath();
      lctx.fillStyle = skin;
      lctx.fill();
      // Outer + tip stroke only so fingers fuse seamlessly into the palm
      lctx.strokeStyle = INK;
      lctx.lineWidth = inkW * 0.8;
      lctx.lineCap = 'round';
      lctx.beginPath();
      lctx.moveTo(fx - fr, fTop + handH * 0.04);
      lctx.lineTo(fx - fr, fBot - fr);
      lctx.arc(fx, fBot - fr, fr, Math.PI, 0, true);
      lctx.lineTo(fx + fr, fTop + handH * 0.04);
      lctx.stroke();
    }
    lctx.restore();

    // 2) Forearm sleeve down to ribbed cuff
    const g = lctx.createLinearGradient(ex - hwEl, ey, ex + hwEl, ey);
    g.addColorStop(0, jacketSh);
    g.addColorStop(0.45, jacketHi);
    g.addColorStop(1, jacket);
    const cuffTopY = wy - cuffH;
    lctx.beginPath();
    lctx.arc(ex, ey, hwEl, Math.PI, Math.PI * 2);
    lctx.lineTo(wx + hwWr, cuffTopY);
    lctx.lineTo(wx - hwWr, cuffTopY);
    lctx.closePath();
    lctx.fillStyle = g;
    lctx.fill();
    lctx.strokeStyle = INK;
    lctx.lineWidth = inkW;
    lctx.lineJoin = 'round';
    lctx.beginPath();
    lctx.moveTo(ex - hwEl, ey);
    lctx.lineTo(wx - hwWr, cuffTopY);
    lctx.moveTo(ex + hwEl, ey);
    lctx.lineTo(wx + hwWr, cuffTopY);
    lctx.stroke();

    // 3) Crisp ribbed cardigan cuff band
    const cw = hwWr * 2.08;
    roundRectPath(lctx, wx - cw * 0.5, cuffTopY, cw, cuffH, Math.max(2, w * 0.016));
    inkFill(lctx, cuffCol, inkW * 0.9);
    // Tiny ribbed stitch crease line across cuff
    lctx.strokeStyle = 'rgba(20,16,15,0.28)';
    lctx.lineWidth = Math.max(1.0, inkW * 0.5);
    lctx.beginPath();
    lctx.moveTo(wx - cw * 0.36, cuffTopY + cuffH * 0.52);
    lctx.lineTo(wx + cw * 0.36, cuffTopY + cuffH * 0.52);
    lctx.stroke();

    if (isFar) {
      lctx.save();
      lctx.globalCompositeOperation = 'source-atop';
      lctx.fillStyle = 'rgba(14,10,20,0.28)';
      lctx.fillRect(0, 0, w, h);
      lctx.restore();
    }
    applyLimbPainterlyGrain(lctx, w, h);
  }

  return { upper, lower };
}

function buildGirlFrontBackLeg(
  w: number,
  h: number,
  lm: LandmarkSpec,
  view: 'south' | 'north',
  app: PlayerAppearance,
  hasSkirt: boolean,
  lw: number,
  side: -1 | 1
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const cx = w * (view === 'south' ? (side < 0 ? 0.34 : 0.66) : side < 0 ? 0.345 : 0.655);
  const topY = h * (hasSkirt ? lm.skirtBotY - 0.045 : lm.hemY - 0.025);
  const kneeY = h * (hasSkirt ? 0.84 : 0.775);
  const sockTopY = h * lm.sockTopY;
  const shoeTopY = h * lm.shoeTopY;
  const soleY = h * 0.99;
  const topHalfW = w * (hasSkirt ? 0.072 : 0.122);
  const kneeHalfW = w * (hasSkirt ? 0.06 : 0.09);
  const ankleHalfW = w * (hasSkirt ? 0.05 : 0.07);
  const legInk = Math.max(1.8, lw * 0.88);
  const legFill = hasSkirt ? app.skinTone : app.pantsColor;

  // 1) Tapered leg silhouette with rounded top cap tucked smoothly under skirt/pelvis
  ctx.beginPath();
  ctx.arc(cx, topY, topHalfW, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(cx + topHalfW * 0.92, (topY + kneeY) * 0.52, cx + kneeHalfW, kneeY);
  ctx.lineTo(cx + ankleHalfW, shoeTopY);
  ctx.lineTo(cx - ankleHalfW, shoeTopY);
  ctx.lineTo(cx - kneeHalfW, kneeY);
  ctx.quadraticCurveTo(cx - topHalfW * 0.92, (topY + kneeY) * 0.52, cx - topHalfW, topY);
  ctx.closePath();
  ctx.fillStyle = legFill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = legInk;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - topHalfW, topY);
  ctx.quadraticCurveTo(cx - topHalfW * 0.92, (topY + kneeY) * 0.52, cx - kneeHalfW, kneeY);
  ctx.lineTo(cx - ankleHalfW, shoeTopY);
  ctx.moveTo(cx + topHalfW, topY);
  ctx.quadraticCurveTo(cx + topHalfW * 0.92, (topY + kneeY) * 0.52, cx + kneeHalfW, kneeY);
  ctx.lineTo(cx + ankleHalfW, shoeTopY);
  ctx.stroke();

  // 2) Crisp white crew sock band
  const sockTopHalfW =
    kneeHalfW + (ankleHalfW - kneeHalfW) * ((sockTopY - kneeY) / Math.max(1, shoeTopY - kneeY));
  ctx.beginPath();
  ctx.moveTo(cx - sockTopHalfW, sockTopY);
  ctx.lineTo(cx + sockTopHalfW, sockTopY);
  ctx.lineTo(cx + ankleHalfW, shoeTopY + h * 0.008);
  ctx.lineTo(cx - ankleHalfW, shoeTopY + h * 0.008);
  ctx.closePath();
  inkFill(ctx, '#f4f6f8', legInk);

  // 3) Matching Bob's Burgers sneaker (front white sneaker w/ laces, back charcoal heel w/ white sole)
  const dir = side < 0 ? -1 : 1;
  if (view === 'south') {
    const innerX = cx - dir * ankleHalfW * 1.15;
    const toeX = cx + dir * w * 0.145;
    const minX = Math.min(innerX, toeX);
    const maxX = Math.max(innerX, toeX);
    roundRectPath(ctx, minX, shoeTopY + h * 0.004, maxX - minX, soleY - shoeTopY - h * 0.004, w * 0.052);
    inkFill(ctx, '#f8fafc', legInk);
    // Crisp sole strip
    ctx.strokeStyle = INK;
    ctx.lineWidth = legInk * 0.72;
    ctx.beginPath();
    ctx.moveTo(minX + w * 0.015, soleY - h * 0.012);
    ctx.lineTo(maxX - w * 0.015, soleY - h * 0.012);
    ctx.stroke();
    // 3 diagonal lace dashes
    ctx.lineWidth = Math.max(1.1, legInk * 0.62);
    for (let i = 0; i < 3; i++) {
      const lx = cx + dir * (w * 0.018 + i * w * 0.022);
      const ly = shoeTopY + h * 0.015 + i * h * 0.006;
      ctx.beginPath();
      ctx.moveTo(lx - dir * w * 0.016, ly - h * 0.003);
      lLine(ctx, lx + dir * w * 0.016, ly + h * 0.003);
      ctx.stroke();
    }
  } else {
    const heelHalfW = ankleHalfW * 1.48;
    const ox = cx + dir * w * 0.014;
    roundRectPath(
      ctx,
      ox - heelHalfW,
      shoeTopY + h * 0.004,
      heelHalfW * 2,
      soleY - shoeTopY - h * 0.004,
      w * 0.055
    );
    inkFill(ctx, '#475569', legInk);
    // White rubber sole band
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(ox - heelHalfW + legInk * 0.5, soleY - h * 0.014, heelHalfW * 2 - legInk, h * 0.012);
    ctx.strokeStyle = INK;
    ctx.lineWidth = legInk * 0.7;
    ctx.beginPath();
    ctx.moveTo(ox - heelHalfW + legInk * 0.4, soleY - h * 0.014);
    ctx.lineTo(ox + heelHalfW - legInk * 0.4, soleY - h * 0.014);
    ctx.stroke();
  }

  applyLimbPainterlyGrain(ctx, w, h);
  return c;
}

function lLine(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.lineTo(x, y);
}

function buildCleanGirlSkirtLayer(
  w: number,
  h: number,
  lm: LandmarkSpec,
  view: HeroViewDir,
  app: PlayerAppearance,
  bottomStyle: BottomStyleId,
  lw: number
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const topY = h * (lm.hemY - 0.005);
  const botY = h * lm.skirtBotY;
  const col = app.pantsColor;
  const colSh = shadeHex(col, 0.8);
  const colHi = shadeHex(col, 1.07);
  const inkW = Math.max(1.8, lw * 0.9);
  const isPleated = bottomStyle !== 'skirt';

  const topL = w * (view === 'east' ? 0.248 : view === 'south' ? 0.2 : 0.19);
  const topR = w * (view === 'east' ? 0.888 : view === 'south' ? 0.8 : 0.81);
  const botL = w * (view === 'east' ? 0.168 : view === 'south' ? 0.065 : 0.11);
  const botR = w * (view === 'east' ? 0.985 : view === 'south' ? 0.935 : 0.89);

  const g = ctx.createLinearGradient(botL, topY, botR, topY);
  g.addColorStop(0, colSh);
  g.addColorStop(0.45, colHi);
  g.addColorStop(1, colSh);

  const pleats = view === 'east' ? 5 : 6;
  ctx.beginPath();
  ctx.moveTo(topL, topY);
  ctx.lineTo(topR, topY);
  ctx.lineTo(botR, botY - h * 0.012);
  if (isPleated) {
    for (let i = pleats; i > 0; i--) {
      const x1 = botL + ((botR - botL) * i) / pleats;
      const x0 = botL + ((botR - botL) * (i - 1)) / pleats;
      const xm = (x0 + x1) * 0.5;
      ctx.quadraticCurveTo(xm, botY + h * 0.014, x0, botY - h * 0.012);
    }
  } else {
    ctx.quadraticCurveTo((botL + botR) * 0.5, botY + h * 0.015, botL, botY - h * 0.012);
  }
  ctx.closePath();
  inkFill(ctx, g, inkW);

  // Crisp vertical pleat creases (matches Bob's Burgers art cleanly!)
  if (isPleated) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.2, inkW * 0.68);
    ctx.lineCap = 'round';
    for (let i = 1; i < pleats; i++) {
      const tx = topL + ((topR - topL) * i) / pleats;
      const bx = botL + ((botR - botL) * i) / pleats;
      ctx.beginPath();
      ctx.moveTo(tx, topY + h * 0.008);
      ctx.lineTo(bx, botY - h * 0.01);
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = colSh;
    ctx.lineWidth = inkW * 0.85;
    ctx.beginPath();
    ctx.moveTo((topL + topR) * 0.5, topY + h * 0.018);
    ctx.lineTo((botL + botR) * 0.5, botY - h * 0.01);
    ctx.stroke();
  }

  applyLimbPainterlyGrain(ctx, w, h);
  return c;
}

function buildCleanGirlPelvisLayer(
  w: number,
  h: number,
  lm: LandmarkSpec,
  view: HeroViewDir,
  app: PlayerAppearance,
  lw: number
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const col = app.pantsColor;
  const colSh = shadeHex(col, 0.8);
  const colHi = shadeHex(col, 1.06);
  const inkW = Math.max(1.8, lw * 0.86);
  const topY = h * (lm.hemY - 0.025);

  if (view === 'east') {
    // Match exact pixel-measured girl_side cardigan/shirt hem bounds (L=0.243 .. R=0.895)
    // and taper smoothly over the seat/hips straight onto the trouser thighs (zero shelf cut!)
    const topL = w * 0.248;
    const topR = w * 0.888;
    const botL = w * 0.382;
    const botR = w * 0.748;
    const botY = h * (lm.hemY + 0.105);
    const gluteCtrlX = w * 0.232;
    const gluteCtrlY = h * (lm.hemY + 0.045);
    const frontCtrlX = w * 0.855;
    const frontCtrlY = h * (lm.hemY + 0.042);

    const g = ctx.createLinearGradient(topL, topY, topR, topY);
    g.addColorStop(0, colSh);
    g.addColorStop(0.5, colHi);
    g.addColorStop(1, colSh);

    ctx.beginPath();
    ctx.moveTo(topL, topY);
    ctx.lineTo(topR, topY);
    ctx.bezierCurveTo(frontCtrlX, frontCtrlY, botR + w * 0.035, botY - h * 0.025, botR, botY - h * 0.006);
    ctx.quadraticCurveTo((botL + botR) * 0.5, botY + h * 0.014, botL, botY - h * 0.006);
    ctx.bezierCurveTo(botL - w * 0.055, botY - h * 0.025, gluteCtrlX, gluteCtrlY, topL, topY);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();

    // Outer hip/seat contour strokes only (open top merges beneath cardigan hem, open bottom blends into trousers)
    ctx.strokeStyle = INK;
    ctx.lineWidth = inkW;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(topL, topY);
    ctx.bezierCurveTo(gluteCtrlX, gluteCtrlY, botL - w * 0.055, botY - h * 0.025, botL, botY - h * 0.006);
    ctx.moveTo(topR, topY);
    ctx.bezierCurveTo(frontCtrlX, frontCtrlY, botR + w * 0.035, botY - h * 0.025, botR, botY - h * 0.006);
    ctx.stroke();

    // Subtle front hip pocket curve detail
    ctx.strokeStyle = 'rgba(20,16,15,0.28)';
    ctx.lineWidth = Math.max(1.0, inkW * 0.62);
    ctx.beginPath();
    ctx.moveTo(w * 0.67, lm.hemY * h + h * 0.004);
    ctx.quadraticCurveTo(w * 0.72, lm.hemY * h + h * 0.028, w * 0.795, lm.hemY * h + h * 0.034);
    ctx.stroke();
  } else {
    const leftX = w * 0.215;
    const rightX = w * 0.785;
    const botY = h * (lm.hemY + 0.095);
    const g = ctx.createLinearGradient(leftX, topY, rightX, topY);
    g.addColorStop(0, colSh);
    g.addColorStop(0.5, colHi);
    g.addColorStop(1, colSh);

    ctx.beginPath();
    ctx.moveTo(leftX, topY);
    ctx.lineTo(rightX, topY);
    ctx.quadraticCurveTo(rightX + w * 0.012, (topY + botY) * 0.58, rightX - w * 0.01, botY - h * 0.01);
    ctx.quadraticCurveTo(w * 0.5, botY + h * 0.012, leftX + w * 0.01, botY - h * 0.01);
    ctx.quadraticCurveTo(leftX - w * 0.012, (topY + botY) * 0.58, leftX, topY);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = inkW;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftX, topY);
    ctx.quadraticCurveTo(leftX - w * 0.012, (topY + botY) * 0.58, leftX + w * 0.01, botY - h * 0.01);
    ctx.moveTo(rightX, topY);
    ctx.quadraticCurveTo(rightX + w * 0.012, (topY + botY) * 0.58, rightX - w * 0.01, botY - h * 0.01);
    ctx.stroke();

    // Subtle trouser rise/inseam notch at center
    ctx.strokeStyle = 'rgba(20,16,15,0.34)';
    ctx.lineWidth = Math.max(1.1, inkW * 0.68);
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * (lm.hemY + 0.008));
    ctx.lineTo(w * 0.5, botY - h * 0.006);
    ctx.stroke();
  }

  applyLimbPainterlyGrain(ctx, w, h);
  return c;
}

function splitLimbAtJoint(
  src: HTMLCanvasElement,
  jointPiv: Pt,
  capRxN: number,
  capRyN: number,
  capColor: string
): { upper: HTMLCanvasElement; lower: HTMLCanvasElement } {
  const w = src.width;
  const h = src.height;
  const jy = Math.round(h * jointPiv[1]);
  const jx = w * jointPiv[0];
  const rx = w * capRxN;
  const ry = h * capRyN;
  const matchedCap = sampleLimbColor(src, jx, jy, capColor);

  const [upper, uctx] = makeCanvas(w, h);
  uctx.drawImage(src, 0, 0, w, jy + 1, 0, 0, w, jy + 1);
  // Tuck rounded joint cap BEHIND upper segment so no neon oval ever paints over the sleeve/leg!
  uctx.save();
  uctx.globalCompositeOperation = 'destination-over';
  uctx.fillStyle = matchedCap;
  uctx.beginPath();
  uctx.ellipse(jx, jy, rx * 0.92, ry * 0.92, 0, 0, Math.PI * 2);
  uctx.fill();
  uctx.restore();

  const [lower, lctx] = makeCanvas(w, h);
  lctx.drawImage(src, 0, jy, w, h - jy, 0, jy, w, h - jy);
  // Tuck rounded joint cap BEHIND lower segment so knee/elbow bending stays seamless
  lctx.save();
  lctx.globalCompositeOperation = 'destination-over';
  lctx.fillStyle = matchedCap;
  lctx.beginPath();
  lctx.ellipse(jx, jy, rx * 0.9, ry * 0.9, 0, 0, Math.PI * 2);
  lctx.fill();
  lctx.restore();

  return { upper, lower };
}

interface ShapeWarpParams {
  headShape: HeadShapeId;
  bodyBuild: BodyBuildId;
  bodyShape: BodyShapeId;
  headW: number;
  headTopW: number;
  headJawW: number;
  headHScale: number;
  buildW: number;
  buildHScale: number;
  shoulderW: number;
  waistW: number;
  hipW: number;
  legW: number;
  torsoAvgSx: number;
  isDefault: boolean;
}

function resolveShapeWarp(app: PlayerAppearance): ShapeWarpParams {
  const headShape: HeadShapeId = app.headShape || (app.faceArchetype as HeadShapeId) || 'classic';
  const bodyBuild: BodyBuildId = app.bodyBuild || 'normal';
  const bodyShape: BodyShapeId = app.bodyShape || (app.gender === 'lány' ? 'hourglass' : 'balanced');

  const headMap: Record<HeadShapeId, { w: number; top: number; jaw: number; h: number }> = {
    classic: { w: 1.0, top: 1.0, jaw: 1.0, h: 1.0 },
    slim: { w: 0.85, top: 0.94, jaw: 0.9, h: 1.05 },
    round: { w: 1.13, top: 0.96, jaw: 1.08, h: 0.94 },
    square: { w: 1.08, top: 1.06, jaw: 1.09, h: 0.97 },
    pear: { w: 1.02, top: 0.84, jaw: 1.18, h: 1.0 },
    heart: { w: 1.02, top: 1.12, jaw: 0.84, h: 1.01 },
    wide: { w: 1.2, top: 1.02, jaw: 1.08, h: 0.95 }
  };

  const buildMap: Record<BodyBuildId, { w: number; h: number; leg: number }> = {
    skinny: { w: 0.83, h: 1.03, leg: 0.82 },
    normal: { w: 1.0, h: 1.0, leg: 1.0 },
    athletic: { w: 1.08, h: 1.03, leg: 1.06 },
    chubby: { w: 1.19, h: 0.98, leg: 1.15 },
    stocky: { w: 1.24, h: 0.91, leg: 1.19 },
    heavy: { w: 1.34, h: 0.99, leg: 1.26 }
  };

  const shapeMap: Record<BodyShapeId, { sh: number; waist: number; hip: number }> = {
    balanced: { sh: 1.0, waist: 1.0, hip: 1.0 },
    inverted_triangle: { sh: 1.18, waist: 0.9, hip: 0.87 },
    pear: { sh: 0.88, waist: 1.0, hip: 1.2 },
    rectangle: { sh: 1.06, waist: 1.08, hip: 1.05 },
    apple: { sh: 1.01, waist: 1.25, hip: 1.07 },
    hourglass: { sh: 1.12, waist: 0.84, hip: 1.17 }
  };

  const hm = headMap[headShape] || headMap.classic;
  const bm = buildMap[bodyBuild] || buildMap.normal;
  const sm = shapeMap[bodyShape] || shapeMap.balanced;

  const isDefault =
    headShape === 'classic' && bodyBuild === 'normal' && bodyShape === 'balanced';

  return {
    headShape,
    bodyBuild,
    bodyShape,
    headW: hm.w,
    headTopW: hm.w * hm.top,
    headJawW: hm.w * hm.jaw,
    headHScale: hm.h,
    buildW: bm.w,
    buildHScale: bm.h,
    shoulderW: bm.w * sm.sh,
    waistW: bm.w * sm.waist,
    hipW: bm.w * sm.hip,
    legW: bm.leg * (0.65 + sm.hip * 0.35),
    torsoAvgSx: bm.w * ((sm.sh + sm.waist + sm.hip) / 3),
    isDefault
  };
}

function lerpSmooth(a: number, b: number, t: number): number {
  const u = Math.max(0, Math.min(1, t));
  const s = u * u * (3 - 2 * u);
  return a + (b - a) * s;
}

function sampleWarpRow(
  ny: number,
  lm: LandmarkSpec,
  view: HeroViewDir,
  sp: ShapeWarpParams
): { sx: number; anchorN: number } {
  const sideDamp = view === 'east' ? 0.72 : 1.0;
  const damp = (v: number) => 1 + (v - 1) * sideDamp;

  const crownY = lm.crownY;
  const eyeY = lm.eyeY;
  const chinY = lm.chinY;
  const neckY = lm.neckCutY;
  const shY = lm.shoulderY;
  const waistY = (lm.shoulderY + lm.hemY) * 0.54;
  const hemY = lm.hemY;
  const kneeY = lm.shoeTopY - 0.14;
  const pelvisY = Math.min(kneeY - 0.03, hemY + 0.065);

  const headTop = damp(sp.headTopW);
  const headMid = damp(sp.headW);
  const headJaw = damp(sp.headJawW);
  const shSx = damp(sp.shoulderW);
  const waistSx = damp(sp.waistW);
  const rawHipSx = damp(sp.hipW);
  const legSx = damp(sp.legW);
  // Prevent a sharp pinch right below a wider belly by keeping the hip transition smooth into the thighs
  const hipSx = waistSx > rawHipSx ? Math.max(rawHipSx, lerpSmooth(legSx, waistSx, 0.42)) : rawHipSx;
  const neckSx = lerpSmooth(headJaw, shSx, 0.32);

  let sx = 1;
  if (ny <= eyeY) {
    sx = lerpSmooth(headTop, headMid, (ny - crownY) / Math.max(0.01, eyeY - crownY));
  } else if (ny <= chinY) {
    sx = lerpSmooth(headMid, headJaw, (ny - eyeY) / Math.max(0.01, chinY - eyeY));
  } else if (ny <= neckY) {
    sx = lerpSmooth(headJaw, neckSx, (ny - chinY) / Math.max(0.01, neckY - chinY));
  } else if (ny <= shY) {
    sx = lerpSmooth(neckSx, shSx, (ny - neckY) / Math.max(0.01, shY - neckY));
  } else if (ny <= waistY) {
    sx = lerpSmooth(shSx, waistSx, (ny - shY) / Math.max(0.01, waistY - shY));
  } else if (ny <= pelvisY) {
    sx = lerpSmooth(waistSx, hipSx, (ny - waistY) / Math.max(0.01, pelvisY - waistY));
  } else if (ny <= kneeY) {
    sx = lerpSmooth(hipSx, legSx, (ny - pelvisY) / Math.max(0.01, kneeY - pelvisY));
  } else {
    sx = legSx;
  }

  const anchorN =
    ny <= chinY
      ? lm.headCx
      : ny >= shY
      ? lm.torsoCx
      : lerpSmooth(lm.headCx, lm.torsoCx, (ny - chinY) / Math.max(0.01, shY - chinY));

  return { sx: Math.max(0.68, Math.min(1.56, sx)), anchorN };
}

function warpPartCanvas(
  src: HTMLCanvasElement,
  lm: LandmarkSpec,
  view: HeroViewDir,
  sp: ShapeWarpParams
): HTMLCanvasElement {
  const w = src.width;
  const h = src.height;
  const padPx = Math.round(w * WARP_PAD_FACTOR);
  const outW = w + padPx * 2;
  const [out, octx] = makeCanvas(outW, h);

  if (sp.isDefault) {
    octx.drawImage(src, padPx, 0);
    return out;
  }

  const srcCtx = src.getContext('2d')!;
  const sData = srcCtx.getImageData(0, 0, w, h).data;
  const oImg = octx.createImageData(outW, h);
  const oData = oImg.data;

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    const { sx, anchorN } = sampleWarpRow(ny, lm, view, sp);
    const anchorX = w * anchorN;
    const srcRow = y * w;
    const outRow = y * outW;

    // On side view (east), keep the back/spine sleek and carry the SAME smooth front/back ratio
    // continuously past hemY down through the hips and legs so heavy/chubby/apple bellies NEVER create
    // a horizontal break or kink where the legs begin!
    let backWeight = 0;
    if (view === 'east' && ny > lm.shoulderY - 0.02) {
      backWeight = lerpSmooth(0, 1, (ny - (lm.shoulderY - 0.02)) / 0.07);
    }
    const backSafeSx = Math.max(0.9, Math.min(1.08, 1 + (sx - 1) * 0.18));
    const frontSafeSx = Math.max(0.84, Math.min(1.26, 1 + (sx - 1) * 0.68));
    const invSxBack = 1 / lerpSmooth(sx, backSafeSx, backWeight);
    const invSxFront = 1 / lerpSmooth(sx, frontSafeSx, backWeight);

    for (let ox = 0; ox < outW; ox++) {
      const relX = ox - padPx - anchorX;
      const srcXf = anchorX + relX * (relX < 0 ? invSxBack : invSxFront);
      if (srcXf < 0 || srcXf > w - 1) continue;
      const x0 = Math.floor(srcXf);
      const x1 = Math.min(w - 1, x0 + 1);
      const fx = srcXf - x0;
      const i0 = (srcRow + x0) * 4;
      const i1 = (srcRow + x1) * 4;
      const a0 = sData[i0 + 3];
      const a1 = sData[i1 + 3];
      const af = a0 + (a1 - a0) * fx;
      if (af < 42) continue;

      const oi = (outRow + ox) * 4;
      const w0 = (1 - fx) * a0;
      const w1 = fx * a1;
      const wSum = w0 + w1 || 1;
      let r = (sData[i0] * w0 + sData[i1] * w1) / wSum;
      let g = (sData[i0 + 1] * w0 + sData[i1 + 1] * w1) / wSum;
      let b = (sData[i0 + 2] * w0 + sData[i1 + 2] * w1) / wSum;

      // Clean Bob's Burgers post-warp black ink preservation (smooth, zero jagged spikes!)
      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      if (lum < 78) {
        const pull = Math.max(0, Math.min(0.82, (78 - lum) / 48));
        r = r * (1 - pull) + 20 * pull;
        g = g * (1 - pull) + 16 * pull;
        b = b * (1 - pull) + 15 * pull;
      }

      oData[oi] = Math.round(r);
      oData[oi + 1] = Math.round(g);
      oData[oi + 2] = Math.round(b);
      oData[oi + 3] = Math.round(af);
    }
  }

  octx.putImageData(oImg, 0, 0);
  return out;
}

function getRiggedParts(
  base: BaseSpriteData,
  genderKey: HeroGenderKey,
  view: HeroViewDir,
  app: PlayerAppearance
): RiggedParts {
  const bottomStyle: BottomStyleId =
    app.bottomStyle || (genderKey === 'girl' ? 'pleated_skirt' : 'pants');
  const sp = resolveShapeWarp(app);
  const key = [
    genderKey,
    view,
    app.skinTone,
    app.hairColor,
    app.jacketColor,
    app.pantsColor,
    app.hairStyle,
    bottomStyle,
    sp.headShape,
    sp.bodyBuild,
    sp.bodyShape
  ].join('|');
  const hit = rigCache.get(key);
  if (hit) return hit;

  const body = getRecoloredBody(base, genderKey, view, app);
  const w = body.width;
  const h = body.height;
  const lw = Math.max(2.0, w * 0.012);
  const lm = LANDMARKS[genderKey][view];
  const isGirl = genderKey === 'girl';
  const hasSkirt = isGirl && bottomStyle !== 'pants';
  const legTopY = hasSkirt ? lm.skirtBotY : lm.hemY;

  // HEAD (0 .. neckCutY)
  const [head, hctx] = makeCanvas(w, h);
  hctx.drawImage(body, 0, 0, w, Math.ceil(h * lm.neckCutY) + 2, 0, 0, w, Math.ceil(h * lm.neckCutY) + 2);

  let armL: HTMLCanvasElement;
  let armR: HTMLCanvasElement;
  let torso: HTMLCanvasElement;
  let skirt: HTMLCanvasElement | null = null;
  let legL: HTMLCanvasElement;
  let legR: HTMLCanvasElement;
  let legsIdle: HTMLCanvasElement;
  let armLPivot: Pt;
  let elbowLPivot: Pt;
  let armRPivot: Pt;
  let elbowRPivot: Pt;
  let legLPivot: Pt;
  let kneeLPivot: Pt;
  let legRPivot: Pt;
  let kneeRPivot: Pt;
  let armCapRx: number;
  let legCapRx: number;
  const armCapRy = 0.016;
  const legCapRy = 0.018;

  const srcClasses = bodyClassMap.get(body);
  // Helper: strip any trouser/skirt pixels caught below the sleeve cuff using the untouched source class mask
  // (preserves 100% of skin fingers, cuff strip, and crisp dark outlines for ANY skin/skirt color combination!)
  const cleanLowerHandMask = (armCanvas: HTMLCanvasElement, cuffYN: number, cuffBandH: number) => {
    const actx = armCanvas.getContext('2d')!;
    const aw = armCanvas.width;
    const ah = armCanvas.height;
    const imgD = actx.getImageData(0, 0, aw, ah);
    const dd = imgD.data;
    const cuffY = Math.round(ah * cuffYN);
    const cuffBandEnd = Math.round(cuffY + ah * cuffBandH);
    const [sr, sg, sb] = parseHex(app.skinTone);
    const [pr, pg, pb] = parseHex(app.pantsColor);
    const [jr, jg, jb] = parseHex(app.jacketColor);
    const keep = new Uint8Array(aw * ah);

    for (let y = cuffY; y < ah; y++) {
      const row = y * aw;
      for (let x = 0; x < aw; x++) {
        const idx = row + x;
        const i = idx * 4;
        if (dd[i + 3] === 0) continue;
        if (srcClasses && srcClasses.length === aw * ah) {
          const sc = srcClasses[idx];
          if (sc === 1) {
            keep[idx] = 1;
            continue;
          }
          if (y < cuffBandEnd && sc === 2) {
            keep[idx] = 1;
            continue;
          }
          if (sc === 3 || sc === 5) continue;
        }
        // Color fallback for edge/AA pixels
        const r = dd[i];
        const g = dd[i + 1];
        const b = dd[i + 2];
        const dSkin = Math.hypot(r - sr, g - sg, b - sb);
        const dPants = Math.hypot(r - pr, g - pg, b - pb);
        const dJacket = Math.hypot(r - jr, g - jg, b - jb);
        const lum = r * 0.299 + g * 0.587 + b * 0.114;
        if (!srcClasses && dSkin < 86 && (dSkin < dPants * 0.96 || (dSkin < 46 && lum > 34))) {
          keep[idx] = 1;
        } else if (!srcClasses && y < cuffBandEnd && dJacket < 78 && dJacket < dPants * 0.88 && lum > 32) {
          keep[idx] = 1;
        }
      }
    }

    // Preserve crisp dark ink outlines within 3px of kept skin/cuff pixels
    const finalKeep = new Uint8Array(keep);
    for (let y = cuffY; y < ah; y++) {
      const row = y * aw;
      for (let x = 0; x < aw; x++) {
        const idx = row + x;
        if (keep[idx]) continue;
        const i = idx * 4;
        if (dd[i + 3] === 0) continue;
        const lum = dd[i] * 0.299 + dd[i + 1] * 0.587 + dd[i + 2] * 0.114;
        const isInk = (srcClasses && srcClasses[idx] === 4) || lum < 64;
        if (!isInk) continue;
        let touchesKept = false;
        for (let dy = -3; dy <= 3 && !touchesKept; dy++) {
          const ny = y + dy;
          if (ny < cuffY || ny >= ah) continue;
          for (let dx = -3; dx <= 3; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= aw) continue;
            if (keep[ny * aw + nx]) {
              touchesKept = true;
              break;
            }
          }
        }
        if (touchesKept) finalKeep[idx] = 1;
      }
    }

    for (let y = cuffY; y < ah; y++) {
      const row = y * aw;
      for (let x = 0; x < aw; x++) {
        const idx = row + x;
        if (!finalKeep[idx]) dd[idx * 4 + 3] = 0;
      }
    }
    actx.putImageData(imgD, 0, 0);
  };

  let preSplitAL: { upper: HTMLCanvasElement; lower: HTMLCanvasElement } | null = null;
  let preSplitAR: { upper: HTMLCanvasElement; lower: HTMLCanvasElement } | null = null;

  if (view === 'east') {
    if (isGirl) {
      // Independent procedural 2-bone side-profile arms (zero jagged raster slicing, full hands + cuffs!)
      armLPivot = [0.48, 0.365];
      elbowLPivot = [0.5, 0.485];
      armRPivot = [0.545, 0.365];
      elbowRPivot = [0.555, 0.485];
      armCapRx = 0.09;
      legCapRx = hasSkirt ? 0.056 : 0.118;
      preSplitAL = buildGirlArmParts(
        w,
        h,
        'east',
        armLPivot,
        elbowLPivot,
        [0.535, 0.602],
        0.695,
        0.086,
        0.084,
        0.08,
        app,
        lw,
        1,
        false
      );
      preSplitAR = buildGirlArmParts(
        w,
        h,
        'east',
        armRPivot,
        elbowRPivot,
        [0.575, 0.602],
        0.695,
        0.082,
        0.08,
        0.076,
        app,
        lw,
        1,
        true
      );
      armL = preSplitAL.upper;
      armR = preSplitAR.upper;

      // Clean patch-free cardigan torso (smooth continuous side body, zero torn sleeve slot!)
      const [tc, tctx] = makeCanvas(w, h);
      const ty0 = Math.floor(h * lm.neckCutY);
      const ty1 = Math.ceil(h * lm.hemY) + 2;
      tctx.drawImage(body, 0, ty0, w, ty1 - ty0, 0, ty0, w, ty1 - ty0);
      const cardSample = sampleLimbColor(body, w * 0.48, h * 0.45, app.jacketColor);
      tctx.save();
      tctx.globalCompositeOperation = 'source-atop';
      tctx.fillStyle = cardSample;
      tctx.fillRect(w * 0.33, h * 0.325, w * 0.31, h * (lm.hemY - 0.315));
      tctx.strokeStyle = 'rgba(20,16,15,0.22)';
      tctx.lineWidth = Math.max(1.0, lw * 0.68);
      tctx.beginPath();
      tctx.moveTo(w * 0.52, h * 0.355);
      tctx.lineTo(w * 0.5, h * (lm.hemY - 0.01));
      tctx.stroke();
      // Finish the sliced cardigan/shirt bottom edge with a clean uniform ink hem line
      tctx.strokeStyle = INK;
      tctx.lineWidth = Math.max(1.8, lw * 0.9);
      tctx.lineCap = 'round';
      tctx.beginPath();
      tctx.moveTo(w * 0.24, h * (lm.hemY - 0.002));
      tctx.quadraticCurveTo(w * 0.565, h * (lm.hemY + 0.005), w * 0.9, h * (lm.hemY - 0.002));
      tctx.stroke();
      tctx.restore();
      torso = tc;

      // Independent procedural side-profile legs aligned to exact sprite leg axis (x=0.562)
      const sideHipPivotY = hasSkirt ? legTopY : lm.hemY + 0.032;
      legLPivot = [0.562, sideHipPivotY];
      kneeLPivot = [0.562, hasSkirt ? 0.855 : 0.775];
      legRPivot = [0.58, sideHipPivotY];
      kneeRPivot = [0.58, hasSkirt ? 0.855 : 0.775];
      legL = buildSideGirlLeg(w, h, lm, app, hasSkirt, lw, false);
      legR = buildSideGirlLeg(w, h, lm, app, hasSkirt, lw, true);

      let eastPelvis: HTMLCanvasElement | null = null;
      if (hasSkirt) {
        skirt = buildCleanGirlSkirtLayer(w, h, lm, 'east', app, bottomStyle, lw);
      } else {
        eastPelvis = buildCleanGirlPelvisLayer(w, h, lm, 'east', app, lw);
        // Attach pelvis seamlessly behind cardigan torso so it bridges both legs during WALKING too!
        const ptctx = torso.getContext('2d')!;
        ptctx.save();
        ptctx.globalCompositeOperation = 'destination-over';
        ptctx.drawImage(eastPelvis, 0, 0);
        ptctx.restore();
      }
      // Clean idle lower body composed from the exact procedural legs + clean skirt/pelvis
      const [li, lictx] = makeCanvas(w, h);
      lictx.save();
      lictx.translate(w * 0.035, 0);
      lictx.drawImage(legR, 0, 0);
      lictx.restore();
      lictx.save();
      lictx.translate(-w * 0.015, 0);
      lictx.drawImage(legL, 0, 0);
      lictx.restore();
      if (skirt) {
        lictx.drawImage(skirt, 0, 0);
      } else if (eastPelvis) {
        lictx.drawImage(eastPelvis, 0, 0);
      }
      legsIdle = li;
    } else {
      // Boy side profile: extract the REAL front arm & sleeve cleanly out of the torso
      const armPoly: Pt[] = [
        [0.215, 0.32],
        [0.535, 0.325],
        [0.56, 0.615],
        [0.555, 0.725],
        [0.215, 0.725],
        [0.2, 0.615]
      ];
      armLPivot = [0.38, 0.365];
      elbowLPivot = [0.385, 0.492];
      armRPivot = [0.46, 0.365];
      elbowRPivot = [0.455, 0.492];
      armCapRx = 0.145;
      legCapRx = 0.165;

      armL = cropClipped(body, armPoly, 0);
      cleanLowerHandMask(armL, lm.hemY + 0.008, 0.024);
      const [armRCanvas, armRctx] = makeCanvas(armL.width, armL.height);
      armRctx.drawImage(armL, 0, 0);
      armRctx.save();
      armRctx.globalCompositeOperation = 'source-atop';
      armRctx.fillStyle = 'rgba(14,10,20,0.28)';
      armRctx.fillRect(0, 0, armRCanvas.width, armRCanvas.height);
      armRctx.restore();
      armR = armRCanvas;

      const [tc, tctx] = makeCanvas(w, h);
      const ty0 = Math.floor(h * lm.neckCutY);
      const ty1 = Math.ceil(h * lm.hemY) + 2;
      tctx.drawImage(body, 0, ty0, w, ty1 - ty0, 0, ty0, w, ty1 - ty0);
      tctx.save();
      tctx.beginPath();
      tctx.rect(w * 0.205, h * 0.335, w * 0.34, h * (lm.hemY - 0.335));
      const slotSample = sampleLimbColor(body, w * 0.37, h * 0.45, app.jacketColor);
      tctx.clip();
      tctx.globalCompositeOperation = 'source-atop';
      tctx.fillStyle = slotSample;
      tctx.fillRect(0, ty0, w, ty1 - ty0);
      tctx.strokeStyle = 'rgba(18,12,18,0.28)';
      tctx.lineWidth = lw * 0.9;
      tctx.beginPath();
      tctx.moveTo(w * 0.44, h * 0.35);
      tctx.lineTo(w * 0.41, h * (lm.hemY - 0.01));
      tctx.stroke();
      tctx.restore();
      torso = tc;

      const [li, lictx] = makeCanvas(w, h);
      const ly0 = Math.floor(h * lm.hemY);
      lictx.drawImage(body, 0, ly0, w, h - ly0, 0, ly0, w, h - ly0);
      // Sample pants well below the hanging hand (never pick up hand skin tone!)
      const rawPantsSample = sampleLimbColor(body, w * 0.46, h * 0.78, app.pantsColor);
      const pantsMatch = rawPantsSample.match(/\d+/g);
      const [skR, skG, skB] = parseHex(app.skinTone);
      const [paR, paG, paB] = parseHex(app.pantsColor);
      let pantsPatchSample = rawPantsSample;
      if (pantsMatch && pantsMatch.length >= 3) {
        const sr = Number(pantsMatch[0]);
        const sg = Number(pantsMatch[1]);
        const sb = Number(pantsMatch[2]);
        const dSkin = Math.hypot(sr - skR, sg - skG, sb - skB);
        const dPants = Math.hypot(sr - paR, sg - paG, sb - paB);
        if (dSkin < dPants) pantsPatchSample = app.pantsColor;
      }
      lictx.save();
      lictx.globalCompositeOperation = 'source-atop';
      lictx.fillStyle = pantsPatchSample;
      lictx.fillRect(w * 0.21, h * lm.hemY, w * 0.36, h * (0.735 - lm.hemY));
      lictx.restore();
      legsIdle = li;

      // Tuck a clean rounded upper-pelvis bridge behind the boy side torso so swinging legs never leave a flat waist gap
      const btctx = torso.getContext('2d')!;
      btctx.save();
      btctx.globalCompositeOperation = 'destination-over';
      btctx.fillStyle = pantsPatchSample;
      btctx.beginPath();
      btctx.ellipse(w * 0.45, h * (lm.hemY + 0.008), w * 0.23, h * 0.042, 0, 0, Math.PI * 2);
      btctx.fill();
      btctx.strokeStyle = INK;
      btctx.lineWidth = lw * 0.9;
      btctx.beginPath();
      btctx.arc(w * 0.45, h * (lm.hemY + 0.008), w * 0.23, 0.12 * Math.PI, 0.88 * Math.PI);
      btctx.stroke();
      btctx.restore();

      const frontLegPoly: Pt[] = [
        [0.19, legTopY - 0.015],
        [0.66, legTopY - 0.015],
        [0.6, 0.91],
        [0.68, 0.93],
        [0.78, 0.956],
        [0.79, 1.0],
        [0.19, 1.0]
      ];
      legLPivot = [0.43, legTopY + 0.008];
      kneeLPivot = [0.42, 0.785];
      legRPivot = [0.45, legTopY + 0.008];
      kneeRPivot = [0.44, 0.785];
      legL = cropClipped(legsIdle, frontLegPoly, 0);
      legR = cropClipped(legsIdle, frontLegPoly, 0.25);

      const capCol = pantsPatchSample;
      for (const lg of [legL, legR]) {
        const lctx = lg.getContext('2d')!;
        lctx.save();
        lctx.globalCompositeOperation = 'destination-over';
        lctx.beginPath();
        lctx.ellipse(w * legLPivot[0], h * legTopY, w * 0.21, h * 0.028, 0, 0, Math.PI * 2);
        if (lg === legR) {
          lctx.fillStyle = shadeHex(app.pantsColor, 0.75);
        } else {
          lctx.fillStyle = capCol;
        }
        lctx.fill();
        lctx.restore();
      }
    }
  } else {
    if (isGirl) {
      // Independent procedural 2-bone front/back arms, legs & clean skirt (zero sliced fingers or torn seams!)
      armLPivot = view === 'south' ? [0.23, 0.36] : [0.195, 0.37];
      elbowLPivot = view === 'south' ? [0.145, 0.475] : [0.125, 0.49];
      armRPivot = [1 - armLPivot[0], armLPivot[1]];
      elbowRPivot = [1 - elbowLPivot[0], elbowLPivot[1]];
      const wristLN: Pt = view === 'south' ? [0.105, 0.596] : [0.095, 0.62];
      const wristRN: Pt = [1 - wristLN[0], wristLN[1]];
      const handBot = view === 'south' ? 0.69 : 0.715;
      armCapRx = 0.068;
      legCapRx = hasSkirt ? 0.065 : 0.088;

      preSplitAL = buildGirlArmParts(
        w,
        h,
        view,
        armLPivot,
        elbowLPivot,
        wristLN,
        handBot,
        0.072,
        0.066,
        0.06,
        app,
        lw,
        -1
      );
      preSplitAR = buildGirlArmParts(
        w,
        h,
        view,
        armRPivot,
        elbowRPivot,
        wristRN,
        handBot,
        0.072,
        0.066,
        0.06,
        app,
        lw,
        1
      );
      armL = preSplitAL.upper;
      armR = preSplitAR.upper;

      // Clean sleeveless cardigan torso with baked-in raster arms removed & crisp outer seams
      const eraseL: Pt[] =
        view === 'south'
          ? [
              [0.0, 0.32],
              [0.215, 0.32],
              [0.235, 0.42],
              [0.198, 0.62],
              [0.0, 0.62]
            ]
          : [
              [0.0, 0.32],
              [0.195, 0.32],
              [0.215, 0.43],
              [0.188, 0.63],
              [0.0, 0.63]
            ];
      const [tc, tctx] = makeCanvas(w, h);
      const ty0 = Math.floor(h * lm.neckCutY);
      const ty1 = Math.ceil(h * lm.hemY) + 2;
      tctx.drawImage(body, 0, ty0, w, ty1 - ty0, 0, ty0, w, ty1 - ty0);
      erasePoly(tctx, eraseL, w, h);
      erasePoly(tctx, mirrorPoly(eraseL), w, h);
      // Close outer cardigan seams cleanly so torso stays finished when arms swing out
      tctx.save();
      tctx.strokeStyle = INK;
      tctx.lineWidth = Math.max(1.8, lw * 0.88);
      tctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        const xTop = w * (s < 0 ? (view === 'south' ? 0.215 : 0.195) : view === 'south' ? 0.785 : 0.805);
        const xBot = w * (s < 0 ? (view === 'south' ? 0.2 : 0.19) : view === 'south' ? 0.8 : 0.81);
        tctx.beginPath();
        tctx.moveTo(xTop, h * (lm.shoulderY + 0.02));
        tctx.lineTo(xBot, h * lm.hemY);
        tctx.stroke();
      }
      tctx.restore();
      torso = tc;

      legL = buildGirlFrontBackLeg(w, h, lm, view, app, hasSkirt, lw, -1);
      legR = buildGirlFrontBackLeg(w, h, lm, view, app, hasSkirt, lw, 1);
      const frontHipPivotY = hasSkirt ? legTopY : lm.hemY + 0.02;
      legLPivot = [0.34, frontHipPivotY];
      kneeLPivot = [0.34, hasSkirt ? 0.845 : 0.775];
      legRPivot = [0.66, frontHipPivotY];
      kneeRPivot = [0.66, hasSkirt ? 0.845 : 0.775];

      let frontPelvis: HTMLCanvasElement | null = null;
      if (hasSkirt) {
        skirt = buildCleanGirlSkirtLayer(w, h, lm, view, app, bottomStyle, lw);
      } else {
        frontPelvis = buildCleanGirlPelvisLayer(w, h, lm, view, app, lw);
        // Attach pelvis seamlessly behind cardigan torso so it bridges both legs in BOTH idle & walking!
        const ptctx = torso.getContext('2d')!;
        ptctx.save();
        ptctx.globalCompositeOperation = 'destination-over';
        ptctx.drawImage(frontPelvis, 0, 0);
        ptctx.restore();
      }
      const [li, lictx] = makeCanvas(w, h);
      lictx.drawImage(legL, 0, 0);
      lictx.drawImage(legR, 0, 0);
      if (skirt) {
        lictx.drawImage(skirt, 0, 0);
      } else if (frontPelvis) {
        lictx.drawImage(frontPelvis, 0, 0);
      }
      legsIdle = li;
    } else {
      // Boy front/back: BOTH real arms & BOTH real legs sit cleanly separated!
      const armPolyL: Pt[] =
        view === 'south'
          ? [
              [0.0, 0.33],
              [0.215, 0.31],
              [0.242, 0.41],
              [0.188, 0.56],
              [0.175, 0.72],
              [0.0, 0.72]
            ]
          : [
              [0.0, 0.33],
              [0.21, 0.31],
              [0.235, 0.42],
              [0.185, 0.57],
              [0.175, 0.72],
              [0.0, 0.72]
            ];
      const armPolyR = mirrorPoly(armPolyL);
      armLPivot = view === 'south' ? [0.225, 0.345] : [0.21, 0.345];
      elbowLPivot = view === 'south' ? [0.13, 0.465] : [0.125, 0.468];
      armRPivot = [1 - armLPivot[0], armLPivot[1]];
      elbowRPivot = [1 - elbowLPivot[0], elbowLPivot[1]];
      armCapRx = 0.068;
      legCapRx = 0.095;

      armL = cropClipped(body, armPolyL, 0);
      armR = cropClipped(body, armPolyR, 0);

      const [tc, tctx] = makeCanvas(w, h);
      const ty0 = Math.floor(h * lm.neckCutY);
      const ty1 = Math.ceil(h * lm.hemY) + 2;
      tctx.drawImage(body, 0, ty0, w, ty1 - ty0, 0, ty0, w, ty1 - ty0);
      erasePoly(tctx, armPolyL, w, h);
      erasePoly(tctx, armPolyR, w, h);
      tctx.save();
      tctx.globalCompositeOperation = 'destination-over';
      for (const piv of [armLPivot, armRPivot]) {
        const shCol = sampleLimbColor(body, w * piv[0], h * (piv[1] + 0.03), app.jacketColor);
        tctx.fillStyle = shCol;
        tctx.beginPath();
        tctx.arc(w * piv[0], h * piv[1], w * 0.072, 0, Math.PI * 2);
        tctx.fill();
      }
      tctx.restore();
      torso = tc;

      const [li, lictx] = makeCanvas(w, h);
      const ly0 = Math.floor(h * lm.hemY);
      lictx.drawImage(body, 0, ly0, w, h - ly0, 0, ly0, w, h - ly0);
      erasePoly(lictx, armPolyL, w, h);
      erasePoly(lictx, armPolyR, w, h);
      legsIdle = li;

      const lyStart = Math.floor(h * legTopY);
      const midX = Math.round(w * 0.5);
      const [lL, lLctx] = makeCanvas(w, h);
      lLctx.drawImage(legsIdle, 0, lyStart, midX, h - lyStart, 0, lyStart, midX, h - lyStart);
      const [lR, lRctx] = makeCanvas(w, h);
      lRctx.drawImage(legsIdle, midX, lyStart, w - midX, h - lyStart, midX, lyStart, w - midX, h - lyStart);
      legL = lL;
      legR = lR;
      legLPivot = [0.32, legTopY];
      kneeLPivot = [0.33, 0.785];
      legRPivot = [0.68, legTopY];
      kneeRPivot = [0.67, 0.785];
    }
  }

  // Split every extracted limb into true 2-bone upper + lower segments (procedural female arms are already split!)
  const armCap = app.jacketColor;
  const armCapDark = shadeHex(armCap, view === 'east' ? 0.72 : 1.0);
  const legCap = isGirl && hasSkirt ? app.skinTone : app.pantsColor;
  const legCapDark = shadeHex(legCap, view === 'east' ? 0.75 : 1.0);

  const aL = preSplitAL || splitLimbAtJoint(armL, elbowLPivot, armCapRx, armCapRy, armCap);
  const aR = preSplitAR || splitLimbAtJoint(armR, elbowRPivot, armCapRx, armCapRy, armCapDark);
  const lL = splitLimbAtJoint(legL, kneeLPivot, legCapRx, legCapRy, legCap);
  const lR = splitLimbAtJoint(legR, kneeRPivot, legCapRx, legCapRy, legCapDark);

  const wp = (c: HTMLCanvasElement) => warpPartCanvas(c, lm, view, sp);
  const parts: RiggedParts = {
    w,
    h,
    head: wp(head),
    torso: wp(torso),
    skirt: skirt ? wp(skirt) : null,
    upperArmL: wp(aL.upper),
    forearmL: wp(aL.lower),
    upperArmR: wp(aR.upper),
    forearmR: wp(aR.lower),
    thighL: wp(lL.upper),
    calfL: wp(lL.lower),
    thighR: wp(lR.upper),
    calfR: wp(lR.lower),
    legsIdle: wp(legsIdle),
    armLPivot,
    elbowLPivot,
    armRPivot,
    elbowRPivot,
    legLPivot,
    kneeLPivot,
    legRPivot,
    kneeRPivot,
    legTopY,
    skirtPivotY: lm.hemY,
    bodyWarped: wp(body),
    headAvgSx: view === 'east' ? 1 + (sp.headW - 1) * 0.72 : sp.headW,
    headHScale: sp.headHScale,
    buildHScale: sp.buildHScale,
    torsoAvgSx: view === 'east' ? 1 + (sp.torsoAvgSx - 1) * 0.72 : sp.torsoAvgSx
  };

  if (rigCache.size >= MAX_BODY_CACHE) {
    const oldest = rigCache.keys().next().value;
    if (oldest) rigCache.delete(oldest);
  }
  rigCache.set(key, parts);
  return parts;
}

// ---------- Pixel-Verified Accessory Drawers ----------

function drawBehindHair(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  lm: LandmarkSpec,
  genderKey: HeroGenderKey,
  view: HeroViewDir,
  app: PlayerAppearance,
  lw: number
) {
  const hair = app.hairColor;
  const hairSh = shadeHex(hair, 0.78);
  const hat: HatStyleId = app.hatStyle;
  const isHooded = hat === 'hood';
  const hasCrownHat =
    hat === 'hood' ||
    hat === 'beanie' ||
    hat === 'cap_red' ||
    hat === 'cap_black' ||
    hat === 'beret' ||
    hat === 'sunhat';

  if (app.hairStyle === 'long' && view === 'south') {
    const lx = w * (genderKey === 'girl' ? 0.04 : 0.14);
    const rx = w * (genderKey === 'girl' ? 0.96 : 0.86);
    const topY = isHooded ? h * 0.25 : h * 0.16;
    ctx.beginPath();
    ctx.moveTo(lx + w * 0.08, topY);
    ctx.quadraticCurveTo(lx - w * 0.06, h * 0.36, lx + w * 0.06, h * 0.49);
    ctx.quadraticCurveTo(w * 0.5, h * 0.53, rx - w * 0.06, h * 0.49);
    ctx.quadraticCurveTo(rx + w * 0.06, h * 0.36, rx - w * 0.08, topY);
    ctx.closePath();
    inkFill(ctx, hairSh, lw);
  } else if (app.hairStyle === 'long' && view === 'east') {
    const bx = w * 0.14;
    const topY = isHooded ? h * 0.255 : h * 0.08;
    ctx.beginPath();
    ctx.moveTo(w * lm.earLX - w * 0.06, topY);
    ctx.quadraticCurveTo(bx - w * 0.24, h * 0.34, bx - w * 0.16, h * 0.53);
    ctx.quadraticCurveTo(bx + w * 0.08, h * 0.58, w * lm.earLX + w * 0.04, h * 0.42);
    ctx.closePath();
    inkFill(ctx, hair, lw);
  }
  if (!isHooded && app.hairStyle === 'twin_tails' && view === 'south') {
    for (const side of [-1, 1]) {
      const tx = w * (lm.headCx + side * 0.32);
      const ty = h * 0.13;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + side * w * 0.28, ty + h * 0.04, tx + side * w * 0.23, ty + h * 0.22);
      ctx.quadraticCurveTo(tx + side * w * 0.08, ty + h * 0.2, tx + side * w * 0.01, ty + h * 0.08);
      ctx.closePath();
      inkFill(ctx, hair, lw);
      ctx.beginPath();
      ctx.arc(tx + side * w * 0.02, ty + h * 0.02, w * 0.055, 0, Math.PI * 2);
      inkFill(ctx, app.jacketColor, lw * 0.85);
    }
  } else if (!isHooded && app.hairStyle === 'twin_tails' && view === 'east') {
    // Draw staggered double pigtails anchored cleanly to the smooth curved occiput edge (x≈0.11..0.17, y≈0.175)
    const baseY = h * (hasCrownHat ? 0.182 : 0.165);
    // Far-side pigtail peeking slightly behind & shaded darker for depth
    const fx = w * 0.145;
    const fy = baseY - h * 0.01;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(fx - w * 0.28, fy + h * 0.015, fx - w * 0.21, fy + h * 0.205);
    ctx.quadraticCurveTo(fx - w * 0.05, fy + h * 0.175, fx + w * 0.06, fy + h * 0.04);
    ctx.closePath();
    inkFill(ctx, hairSh, lw);
    // Near-side main pigtail with crisp matching hair tie tucked cleanly against skull arc
    const px = w * 0.21;
    const py = baseY + h * 0.012;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px - w * 0.3, py + h * 0.02, px - w * 0.22, py + h * 0.22);
    ctx.quadraticCurveTo(px - w * 0.04, py + h * 0.185, fx + w * 0.09, py + h * 0.045);
    ctx.closePath();
    inkFill(ctx, hair, lw);
    ctx.beginPath();
    ctx.arc(px - w * 0.03, py + h * 0.008, w * 0.05, 0, Math.PI * 2);
    inkFill(ctx, app.jacketColor, lw * 0.85);
  }
  if (!isHooded && app.hairStyle === 'ponytail' && view === 'east') {
    const px = w * 0.145;
    const py = h * (hasCrownHat ? 0.168 : 0.135);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px - w * 0.34, py - h * 0.005, px - w * 0.25, py + h * 0.23);
    ctx.quadraticCurveTo(px - w * 0.08, py + h * 0.19, px + w * 0.06, py + h * 0.05);
    ctx.closePath();
    inkFill(ctx, hair, lw);
    ctx.beginPath();
    ctx.ellipse(px - w * 0.01, py + h * 0.015, w * 0.055, h * 0.025, 0.35, 0, Math.PI * 2);
    inkFill(ctx, app.jacketColor, lw * 0.85);
  }
  if (!hasCrownHat && app.hairStyle === 'bun') {
    if (view === 'south') {
      ctx.beginPath();
      ctx.arc(w * lm.headCx, h * 0.018, w * 0.15, 0, Math.PI * 2);
      inkFill(ctx, hair, lw);
      ctx.beginPath();
      ctx.ellipse(w * lm.headCx, h * 0.05, w * 0.11, h * 0.014, 0, 0, Math.PI * 2);
      inkFill(ctx, app.jacketColor, lw * 0.8);
    } else if (view === 'east') {
      const bx = w * (lm.earLX - 0.22);
      const by = h * 0.095;
      ctx.beginPath();
      ctx.arc(bx, by, w * 0.145, 0, Math.PI * 2);
      inkFill(ctx, hair, lw);
      ctx.beginPath();
      ctx.ellipse(bx + w * 0.075, by, w * 0.04, h * 0.036, 0.15, 0, Math.PI * 2);
      inkFill(ctx, app.jacketColor, lw * 0.8);
    }
  }
}

function drawBehindBag(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  lm: LandmarkSpec,
  genderKey: HeroGenderKey,
  view: HeroViewDir,
  app: PlayerAppearance,
  lw: number
) {
  const bagStyle: BagStyleId = app.bagStyle || 'none';
  if (view !== 'east' || bagStyle === 'none') return;
  const isCross = bagStyle === 'satchel' || bagStyle === 'purse' || bagStyle === 'tote';
  if (isCross) return;
  const bagCol = app.bagColor || (genderKey === 'girl' ? '#e879a8' : '#8b6d4e');
  const isMini = bagStyle === 'mini_backpack';
  const isSport = bagStyle === 'sport';
  const bw = w * (isMini ? 0.25 : 0.32);
  const bh = h * (isMini ? 0.185 : isSport ? 0.26 : 0.235);
  const bx = w * (lm.shoulderL - (isMini ? 0.14 : 0.2));
  const by = h * (lm.shoulderY + (isMini ? 0.04 : 0.02));
  if (isSport) {
    ctx.beginPath();
    ctx.moveTo(bx + bw, by);
    ctx.quadraticCurveTo(bx - bw * 0.18, by + bh * 0.55, bx + bw * 0.15, by + bh);
    ctx.lineTo(bx + bw, by + bh - h * 0.02);
    ctx.closePath();
    inkFill(ctx, bagCol, lw);
  } else {
    roundRectPath(ctx, bx, by, bw, bh, w * 0.08);
    inkFill(ctx, bagCol, lw);
    roundRectPath(ctx, bx + bw * 0.08, by + bh * 0.45, bw * 0.48, bh * 0.42, w * 0.04);
    inkFill(ctx, shadeHex(bagCol, 0.78), lw * 0.85);
    roundRectPath(ctx, bx + bw * 0.02, by, bw * 0.96, bh * 0.26, w * 0.06);
    inkFill(ctx, shadeHex(bagCol, 1.15), lw * 0.85);
  }
}

function drawHeadFrontAccessories(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  lm: LandmarkSpec,
  genderKey: HeroGenderKey,
  view: HeroViewDir,
  app: PlayerAppearance,
  t: number,
  lw: number
) {
  const hairStyle: HairStyleId = app.hairStyle;
  const hair = app.hairColor;
  const hairSh = shadeHex(hair, 0.72);
  const skin = app.skinTone;

  // Male bald dome — natural lower rounded Bob's Burgers proportions (top y≈0.066, ZERO egghead!)
  if (hairStyle === 'bald' && genderKey === 'boy') {
    if (view === 'north') {
      const cx = w * 0.5;
      const cy = h * 0.144;
      const rx = w * 0.242;
      const ry = h * 0.078;
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.27);
      ctx.quadraticCurveTo(w * 0.268, h * 0.212, w * 0.258, h * 0.144);
      ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(w * 0.732, h * 0.212, w * 0.66, h * 0.27);
      ctx.closePath();
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.32, cy - ry * 0.48, rx * 0.22, ry * 0.16, -0.35, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.fill();
    } else if (view === 'east') {
      // Anatomically natural Bob's Burgers bald skull: full rounded occiput behind ear tapering into nape!
      const cx = w * 0.56;
      const cy = h * 0.128;
      const rx = w * 0.318;
      const ry = h * 0.088;
      const browSafeY = h * (lm.browY - 0.001);
      ctx.save();
      // Back-of-head occiput fill STRICTLY behind the ear down smoothly to nape (0.368, 0.226)
      ctx.beginPath();
      ctx.moveTo(w * 0.244, h * 0.132);
      ctx.quadraticCurveTo(w * 0.252, h * 0.195, w * 0.368, h * 0.226);
      ctx.lineTo(w * 0.36, h * 0.195);
      ctx.quadraticCurveTo(w * 0.345, h * 0.165, w * 0.375, h * 0.13);
      ctx.closePath();
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.244, h * 0.132);
      ctx.quadraticCurveTo(w * 0.252, h * 0.195, w * 0.368, h * 0.226);
      ctx.stroke();

      // Upper rounded cranium from forehead above brow -> crown -> occiput
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 0.96, Math.PI * 1.94);
      ctx.lineTo(w * 0.855, browSafeY);
      ctx.lineTo(w * 0.26, h * 0.145);
      ctx.closePath();
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 0.96, Math.PI * 1.94);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.28, cy - ry * 0.46, rx * 0.2, ry * 0.14, -0.35, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.36)';
      ctx.fill();
    } else {
      // south: natural rounder Bob's Burgers head (top y=0.066!), smooth temples down into cheeks
      const cx = w * 0.502;
      const cy = h * 0.138;
      const rx = w * 0.218;
      const ry = h * 0.072;
      const browSafeY = h * (lm.browY - 0.003);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 0.96, Math.PI * 2.04);
      ctx.lineTo(w * 0.71, browSafeY);
      ctx.lineTo(w * 0.294, browSafeY);
      ctx.closePath();
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 0.96, Math.PI * 2.04);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.28, cy - ry * 0.48, rx * 0.22, ry * 0.16, -0.35, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.36)';
      ctx.fill();
    }
  }

  // North back hairstyles (respect hoods & hats so hair never pokes through crowns!)
  if (view === 'north') {
    const hat: HatStyleId = app.hatStyle;
    const isHooded = hat === 'hood';
    const hasCrownHat =
      hat === 'hood' ||
      hat === 'beanie' ||
      hat === 'cap_red' ||
      hat === 'cap_black' ||
      hat === 'beret' ||
      hat === 'sunhat';
    if (hairStyle === 'long' && genderKey === 'boy') {
      const topY = isHooded ? h * 0.255 : h * 0.16;
      ctx.beginPath();
      ctx.moveTo(w * 0.18, topY);
      ctx.quadraticCurveTo(w * 0.1, h * 0.36, w * 0.16, h * 0.46);
      ctx.quadraticCurveTo(w * 0.5, h * 0.5, w * 0.84, h * 0.46);
      ctx.quadraticCurveTo(w * 0.9, h * 0.36, w * 0.82, topY);
      ctx.closePath();
      inkFill(ctx, hair, lw);
    } else if (hairStyle === 'long' && genderKey === 'girl') {
      const topY = isHooded ? h * 0.255 : h * 0.18;
      ctx.beginPath();
      ctx.moveTo(w * 0.12, topY);
      ctx.quadraticCurveTo(w * 0.04, h * 0.4, w * 0.12, h * 0.56);
      ctx.quadraticCurveTo(w * 0.5, h * 0.61, w * 0.88, h * 0.56);
      ctx.quadraticCurveTo(w * 0.96, h * 0.4, w * 0.88, topY);
      ctx.closePath();
      inkFill(ctx, hair, lw);
    } else if (!hasCrownHat && hairStyle === 'bun') {
      ctx.beginPath();
      ctx.arc(w * lm.headCx, h * 0.085, w * 0.175, 0, Math.PI * 2);
      inkFill(ctx, hair, lw);
      ctx.beginPath();
      ctx.ellipse(w * lm.headCx, h * 0.135, w * 0.12, h * 0.014, 0, 0, Math.PI * 2);
      inkFill(ctx, app.jacketColor, lw * 0.85);
    } else if (!isHooded && hairStyle === 'ponytail') {
      const cx = w * lm.headCx;
      const topY = hasCrownHat ? h * 0.145 : h * 0.11;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.09, topY);
      ctx.quadraticCurveTo(cx - w * 0.24, h * 0.24, cx - w * 0.14, h * 0.37);
      ctx.quadraticCurveTo(cx, h * 0.4, cx + w * 0.14, h * 0.37);
      ctx.quadraticCurveTo(cx + w * 0.24, h * 0.24, cx + w * 0.09, topY);
      ctx.closePath();
      inkFill(ctx, hair, lw);
      ctx.beginPath();
      ctx.ellipse(cx, topY, w * 0.105, h * 0.016, 0, 0, Math.PI * 2);
      inkFill(ctx, app.jacketColor, lw * 0.85);
    } else if (!isHooded && hairStyle === 'twin_tails') {
      for (const side of [-1, 1]) {
        const tx = w * (lm.headCx + side * 0.28);
        const ty = h * 0.13;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + side * w * 0.3, ty + h * 0.03, tx + side * w * 0.24, ty + h * 0.22);
        ctx.quadraticCurveTo(tx + side * w * 0.08, ty + h * 0.2, tx + side * w * 0.02, ty + h * 0.07);
        ctx.closePath();
        inkFill(ctx, hair, lw);
        ctx.beginPath();
        ctx.arc(tx + side * w * 0.01, ty + h * 0.02, w * 0.06, 0, Math.PI * 2);
        inkFill(ctx, app.jacketColor, lw * 0.85);
      }
    }
  }

  // Earrings (pixel-verified earlobe coordinates!)
  if (app.hasEarrings) {
    const drawHoop = (ex: number, ey: number) => {
      ctx.beginPath();
      ctx.arc(ex, ey + h * 0.014, w * 0.03, 0, Math.PI * 2);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = Math.max(1.2, lw * 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, ey + h * 0.004, w * 0.016, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
    };
    if (view === 'south' || view === 'north') {
      drawHoop(w * lm.earLX, h * lm.earY);
      drawHoop(w * lm.earRX, h * lm.earY);
    } else {
      drawHoop(w * lm.earLX, h * lm.earY);
    }
  }

  if (view === 'north') {
    if (app.hasGlasses) {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = Math.max(1.3, lw * 0.9);
      ctx.beginPath();
      ctx.moveTo(w * (lm.earLX + 0.01), h * (lm.eyeY + 0.006));
      ctx.lineTo(w * (lm.earLX - 0.045), h * (lm.earY - 0.012));
      ctx.moveTo(w * (lm.earRX - 0.01), h * (lm.eyeY + 0.006));
      ctx.lineTo(w * (lm.earRX + 0.045), h * (lm.earY - 0.012));
      ctx.stroke();
    }
  } else {
    const eyes =
      view === 'south'
        ? [
            { x: w * lm.eyeLX, y: h * lm.eyeY },
            { x: w * lm.eyeRX, y: h * lm.eyeY }
          ]
        : [{ x: w * lm.eyeLX, y: h * lm.eyeY }];
    const ew = w * lm.eyeW;
    const eh = h * lm.eyeH;

    const expr = app.expression || 'gentle';
    const isBlinking = t % 3.9 > 3.74;
    const isGirl = genderKey === 'girl';
    const browCol = app.hairStyle === 'bald' ? shadeHex(app.hairColor, 0.55) : shadeHex(app.hairColor, 0.62);
    const drawLashes = (ex: number, ey: number, side: number) => {
      if (!isGirl) return;
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1.0, lw * 0.72);
      ctx.lineCap = 'round';
      for (const a of [-0.45, -0.1, 0.25]) {
        ctx.beginPath();
        ctx.moveTo(ex + side * ew * 0.46, ey - eh * 0.26 + a * eh * 0.28);
        ctx.lineTo(ex + side * ew * 0.64, ey - eh * 0.48 + a * eh * 0.22);
        ctx.stroke();
      }
    };
    const drawBlinkLid = (ec: { x: number; y: number }, frac: number, slant = 0) => {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ec.x, ec.y, ew * 0.56, eh * 0.58, 0, 0, Math.PI * 2);
      ctx.clip();
      const lidBase = ec.y - eh * 0.58 + eh * 1.16 * frac;
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.moveTo(ec.x - ew * 0.7, ec.y - eh * 0.75);
      ctx.lineTo(ec.x + ew * 0.7, ec.y - eh * 0.75);
      ctx.lineTo(ec.x + ew * 0.7, lidBase + slant * eh);
      ctx.lineTo(ec.x - ew * 0.7, lidBase - slant * eh);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1.3, lw * 0.92);
      ctx.beginPath();
      ctx.moveTo(ec.x - ew * 0.62, lidBase - slant * eh);
      ctx.lineTo(ec.x + ew * 0.62, lidBase + slant * eh);
      ctx.stroke();
      ctx.restore();
    };
    const eraseBaseBrows = () => {
      ctx.save();
      ctx.fillStyle = skin;
      const rxFactor = view === 'east' ? 0.56 : 0.72;
      for (const ec of eyes) {
        const bx = view === 'east' ? Math.min(w * (lm.faceR - 0.06), ec.x - ew * 0.06) : ec.x;
        ctx.beginPath();
        ctx.ellipse(bx, h * lm.browY, ew * rxFactor, eh * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    const eraseBaseMouth = () => {
      ctx.save();
      ctx.fillStyle = skin;
      if (view === 'south') {
        // Center mouth bar (strictly BELOW nose tip and ABOVE chin crease)
        const bx0 = w * (lm.mouthX - 0.155);
        const bw = w * 0.31;
        const by0 = h * (lm.mouthY - 0.007);
        const bh = h * 0.0155;
        roundRectPath(ctx, bx0, by0, bw, bh, h * 0.006);
        ctx.fill();
        // Left & right curled smile-dimple ovals (reach slightly higher than center bar so horns disappear!)
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(
            w * (lm.mouthX + side * 0.156),
            h * (lm.mouthY - 0.003),
            w * 0.036,
            h * 0.0098,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      } else {
        // Side-profile capsule: reaches left corner tick while stopping strictly inside the outer chin contour
        const x0 = w * (lm.mouthX - (isGirl ? 0.122 : 0.132));
        const x1 = w * (lm.mouthX + (isGirl ? 0.044 : 0.072));
        const y0 = h * (lm.mouthY - 0.009);
        const y1 = h * (lm.mouthY + 0.0085);
        roundRectPath(ctx, x0, y0, x1 - x0, y1 - y0, (y1 - y0) * 0.45);
        ctx.fill();
      }
      ctx.restore();
    };
    const redrawCleanEye = (
      ec: { x: number; y: number },
      scaleX: number,
      scaleY: number,
      pupilDx: number,
      pupilDy: number,
      pupilR: number
    ) => {
      ctx.save();
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(ec.x, ec.y, ew * 0.58, eh * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(ec.x, ec.y, ew * 0.5 * scaleX, eh * 0.52 * scaleY, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1.2, lw * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ec.x + pupilDx, ec.y + pupilDy, Math.max(1.1, ew * pupilR), 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.restore();
    };

    const drawBrowBar = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      curveY: number
    ) => {
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(2.0, lw * 1.9);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) * 0.5, (y0 + y1) * 0.5 + curveY, x1, y1);
      ctx.stroke();
      ctx.strokeStyle = browCol;
      ctx.lineWidth = Math.max(1.2, lw * 1.15);
      ctx.stroke();
      ctx.restore();
    };

    const mx = w * lm.mouthX;
    const my = h * lm.mouthY;

    if (expr === 'gentle') {
      if (isBlinking) {
        for (const ec of eyes) drawBlinkLid(ec, 1.05);
      }
    } else if (expr === 'determined') {
      eraseBaseBrows();
      eraseBaseMouth();
      if (isBlinking) {
        for (const ec of eyes) drawBlinkLid(ec, 1.05);
      } else {
        eyes.forEach((ec, i) => {
          const innerSign = view === 'south' ? (i === 0 ? 1 : -1) : 1;
          redrawCleanEye(ec, 1.0, 0.96, view === 'east' ? ew * 0.14 : 0, 0, 0.105);
          drawBlinkLid(ec, 0.34, innerSign * 0.24);
          drawLashes(ec.x, ec.y, view === 'south' ? (i === 0 ? -1 : 1) : -1);
        });
      }
      // Steeply furrowed angry/determined brows + center crease!
      if (view === 'south') {
        drawBrowBar(eyes[0].x - ew * 0.56, h * (lm.browY - 0.01), eyes[0].x + ew * 0.48, h * (lm.browY + 0.011), -eh * 0.06);
        drawBrowBar(eyes[1].x - ew * 0.48, h * (lm.browY + 0.011), eyes[1].x + ew * 0.56, h * (lm.browY - 0.01), -eh * 0.06);
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.0, lw * 0.72);
        ctx.beginPath();
        ctx.moveTo(w * (lm.headCx - 0.018), h * (lm.browY - 0.002));
        ctx.lineTo(w * (lm.headCx - 0.012), h * (lm.browY + 0.016));
        ctx.moveTo(w * (lm.headCx + 0.018), h * (lm.browY - 0.002));
        ctx.lineTo(w * (lm.headCx + 0.012), h * (lm.browY + 0.016));
        ctx.stroke();
      } else {
        drawBrowBar(eyes[0].x - ew * 0.62, h * (lm.browY - 0.01), eyes[0].x + ew * 0.48, h * (lm.browY + 0.012), -eh * 0.06);
      }
      // Tense clenched serious mouth (NO smiling!)
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1.4, lw * 1.05);
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (view === 'south') {
        ctx.moveTo(mx - w * 0.11, my + h * 0.009);
        ctx.quadraticCurveTo(mx, my - h * 0.003, mx + w * 0.11, my + h * 0.009);
      } else {
        const gR = Math.min(w * (lm.faceR - 0.04), mx + w * 0.1);
        ctx.moveTo(mx - w * 0.08, my + h * 0.006);
        ctx.quadraticCurveTo((mx - w * 0.08 + gR) * 0.5, my - h * 0.002, gR, my + h * 0.009);
      }
      ctx.stroke();
    } else if (expr === 'sleepy') {
      eraseBaseBrows();
      eraseBaseMouth();
      if (isBlinking) {
        for (const ec of eyes) drawBlinkLid(ec, 1.05);
      } else {
        eyes.forEach((ec, i) => {
          redrawCleanEye(ec, 1.0, 0.94, view === 'east' ? ew * 0.12 : 0, eh * 0.14, 0.095);
          drawBlinkLid(ec, 0.56, 0);
          drawLashes(ec.x, ec.y, view === 'south' ? (i === 0 ? -1 : 1) : -1);
          // Tired dark-circle eye bags under lower lid!
          ctx.strokeStyle = shadeHex(skin, 0.72);
          ctx.lineWidth = Math.max(1.0, lw * 0.72);
          ctx.beginPath();
          ctx.arc(ec.x, ec.y + eh * 0.24, ew * 0.42, 0.18 * Math.PI, 0.82 * Math.PI);
          ctx.stroke();
        });
      }
      // Heavy drooping brows sloping downward outward
      if (view === 'south') {
        drawBrowBar(eyes[0].x - ew * 0.54, h * (lm.browY + 0.011), eyes[0].x + ew * 0.48, h * (lm.browY + 0.002), -eh * 0.05);
        drawBrowBar(eyes[1].x - ew * 0.48, h * (lm.browY + 0.002), eyes[1].x + ew * 0.54, h * (lm.browY + 0.011), -eh * 0.05);
      } else {
        drawBrowBar(eyes[0].x - ew * 0.6, h * (lm.browY + 0.012), eyes[0].x + ew * 0.45, h * (lm.browY + 0.004), -eh * 0.04);
      }
      // Loose tired neutral mouth / small sighing oval
      ctx.beginPath();
      if (view === 'south') {
        ctx.ellipse(mx, my + h * 0.005, w * 0.068, h * 0.006, 0, 0, Math.PI * 2);
      } else {
        ctx.ellipse(mx + w * 0.02, my + h * 0.005, w * 0.05, h * 0.006, 0, 0, Math.PI * 2);
      }
      inkFill(ctx, '#7f3a3a', lw * 0.78);
    } else if (expr === 'happy') {
      eraseBaseBrows();
      eraseBaseMouth();
      // Classic Bob's Burgers cheerful raised brows!
      if (view === 'south') {
        drawBrowBar(eyes[0].x - ew * 0.5, h * (lm.browY - 0.006), eyes[0].x + ew * 0.48, h * (lm.browY - 0.006), -eh * 0.34);
        drawBrowBar(eyes[1].x - ew * 0.48, h * (lm.browY - 0.006), eyes[1].x + ew * 0.5, h * (lm.browY - 0.006), -eh * 0.34);
      } else {
        drawBrowBar(eyes[0].x - ew * 0.55, h * (lm.browY - 0.005), eyes[0].x + ew * 0.44, h * (lm.browY - 0.006), -eh * 0.34);
      }
      // Joyful closed squint-crescent eyes (∩ ∩) replacing blank circles completely!
      eyes.forEach((ec, i) => {
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.ellipse(ec.x, ec.y, ew * 0.62, eh * 0.66, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.8, lw * 1.25);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ec.x, ec.y + eh * 0.16, ew * 0.46, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
        drawLashes(ec.x, ec.y + eh * 0.04, view === 'south' ? (i === 0 ? -1 : 1) : -1);
      });
      // Warm rosy cheeks
      ctx.fillStyle = 'rgba(244, 114, 148, 0.38)';
      if (view === 'south') {
        ctx.beginPath();
        ctx.ellipse(w * (lm.eyeLX - 0.06), h * (lm.eyeY + lm.eyeH * 0.88), w * 0.062, h * 0.011, 0, 0, Math.PI * 2);
        ctx.ellipse(w * (lm.eyeRX + 0.06), h * (lm.eyeY + lm.eyeH * 0.88), w * 0.062, h * 0.011, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.ellipse(w * (lm.eyeLX - 0.1), h * (lm.eyeY + lm.eyeH * 0.9), w * 0.065, h * 0.011, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Big open joyful D-shaped cartoon grin with teeth & pink tongue!
      ctx.save();
      ctx.beginPath();
      if (view === 'south') {
        ctx.moveTo(mx - w * 0.13, my - h * 0.004);
        ctx.lineTo(mx + w * 0.13, my - h * 0.004);
        ctx.quadraticCurveTo(mx, my + h * 0.036, mx - w * 0.13, my - h * 0.004);
      } else {
        const gL = mx - w * 0.095;
        const gR = Math.min(w * (lm.faceR - 0.02), mx + w * 0.13);
        ctx.moveTo(gL, my - h * 0.004);
        ctx.lineTo(gR, my - h * 0.004);
        ctx.quadraticCurveTo((gL + gR) * 0.5 + w * 0.02, my + h * 0.034, gL, my - h * 0.004);
      }
      ctx.closePath();
      ctx.fillStyle = '#7f1d1d';
      ctx.fill();
      ctx.save();
      ctx.clip();
      // White upper teeth strip
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(mx - w * 0.15, my - h * 0.006, w * 0.3, h * 0.009);
      // Pink tongue oval
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.ellipse(mx, my + h * 0.019, w * 0.068, h * 0.011, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1.3, lw * 0.9);
      ctx.stroke();
      ctx.restore();
    } else if (expr === 'smug') {
      eraseBaseBrows();
      eraseBaseMouth();
      if (isBlinking) {
        for (const ec of eyes) drawBlinkLid(ec, 1.05);
      } else {
        eyes.forEach((ec, i) => {
          // Cool side-eye glance + heavy half-lidded smirk!
          redrawCleanEye(ec, 1.0, 0.94, ew * 0.18, 0, 0.095);
          drawBlinkLid(ec, 0.42, view === 'south' ? (i === 1 ? -0.14 : 0.08) : -0.1);
          drawLashes(ec.x, ec.y, view === 'south' ? (i === 0 ? -1 : 1) : -1);
        });
      }
      // Asymmetric cocky brows: one flat low, one raised high!
      if (view === 'south') {
        drawBrowBar(eyes[0].x - ew * 0.52, h * (lm.browY + 0.005), eyes[0].x + ew * 0.48, h * (lm.browY + 0.008), 0);
        drawBrowBar(eyes[1].x - ew * 0.48, h * (lm.browY - 0.003), eyes[1].x + ew * 0.56, h * (lm.browY - 0.013), -eh * 0.36);
      } else {
        drawBrowBar(eyes[0].x - ew * 0.58, h * (lm.browY - 0.002), eyes[0].x + ew * 0.48, h * (lm.browY - 0.013), -eh * 0.34);
      }
      // Sharp lopsided smirk + tiny cheek crease tick
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1.4, lw * 1.05);
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (view === 'south') {
        ctx.moveTo(mx - w * 0.09, my + h * 0.006);
        ctx.quadraticCurveTo(mx + w * 0.04, my + h * 0.009, mx + w * 0.13, my - h * 0.007);
        ctx.moveTo(mx + w * 0.115, my - h * 0.012);
        ctx.lineTo(mx + w * 0.142, my - h * 0.002);
      } else {
        ctx.moveTo(mx - w * 0.09, my + h * 0.005);
        ctx.quadraticCurveTo(mx + w * 0.03, my + h * 0.008, mx + w * 0.11, my - h * 0.006);
      }
      ctx.stroke();
    } else if (expr === 'surprised') {
      eraseBaseBrows();
      eraseBaseMouth();
      // Startled way-up-high arched brows
      if (view === 'south') {
        drawBrowBar(eyes[0].x - ew * 0.5, h * (lm.browY - 0.014), eyes[0].x + ew * 0.48, h * (lm.browY - 0.016), -eh * 0.42);
        drawBrowBar(eyes[1].x - ew * 0.48, h * (lm.browY - 0.016), eyes[1].x + ew * 0.5, h * (lm.browY - 0.014), -eh * 0.42);
      } else {
        drawBrowBar(eyes[0].x - ew * 0.55, h * (lm.browY - 0.014), eyes[0].x + ew * 0.45, h * (lm.browY - 0.016), -eh * 0.42);
      }
      // Expanded wide eyes with TINY shock pinhole pupils!
      eyes.forEach((ec, i) => {
        redrawCleanEye(ec, 1.14, 1.24, view === 'east' ? ew * 0.14 : 0, 0, 0.068);
        drawLashes(ec.x, ec.y - eh * 0.04, view === 'south' ? (i === 0 ? -1 : 1) : -1);
      });
      // Open rounded shock "O" gasp mouth
      ctx.beginPath();
      ctx.ellipse(
        view === 'east' ? mx + w * 0.025 : mx,
        my + h * 0.005,
        w * (view === 'east' ? 0.048 : 0.056),
        h * 0.019,
        0,
        0,
        Math.PI * 2
      );
      inkFill(ctx, '#7f1d1d', lw * 0.9);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(
        view === 'east' ? mx + w * 0.025 : mx,
        my - h * 0.008,
        w * 0.032,
        h * 0.004,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    if (app.hasMakeup) {
      ctx.fillStyle = 'rgba(244, 114, 148, 0.42)';
      if (view === 'south') {
        ctx.beginPath();
        ctx.ellipse(w * (lm.eyeLX - 0.055), h * (lm.eyeY + lm.eyeH * 0.9), w * 0.058, h * 0.011, 0, 0, Math.PI * 2);
        ctx.ellipse(w * (lm.eyeRX + 0.055), h * (lm.eyeY + lm.eyeH * 0.9), w * 0.058, h * 0.011, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.ellipse(w * (lm.eyeLX - 0.1), h * (lm.eyeY + lm.eyeH * 0.92), w * 0.062, h * 0.011, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (expr === 'gentle') {
        ctx.strokeStyle = 'rgba(225, 29, 72, 0.6)';
        ctx.lineWidth = Math.max(1.2, lw * 1.05);
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (view === 'south') {
          ctx.moveTo(w * (lm.mouthX - 0.075), h * (lm.mouthY + 0.004));
          ctx.quadraticCurveTo(w * lm.mouthX, h * (lm.mouthY + 0.011), w * (lm.mouthX + 0.075), h * (lm.mouthY + 0.004));
        } else {
          ctx.moveTo(w * (lm.mouthX - 0.05), h * (lm.mouthY + 0.002));
          ctx.lineTo(w * (lm.mouthX + 0.065), h * (lm.mouthY + 0.001));
        }
        ctx.stroke();
      }
    }

    if (app.hasBeard) {
      const isOpenMouth = expr === 'surprised' || expr === 'happy';
      const beardTopOff = isOpenMouth ? 0.022 : -0.008;
      const beardInnerOff = isOpenMouth ? 0.032 : 0.018;
      const stacheYOff = expr === 'surprised' ? -0.019 : -0.011;
      if (view === 'south') {
        // Lower chin/jaw beard (leaves mouth & teeth completely unobstructed)
        ctx.beginPath();
        ctx.moveTo(w * (lm.faceL + 0.018), h * (lm.mouthY + 0.002));
        ctx.quadraticCurveTo(w * lm.headCx, h * (lm.chinY + 0.024), w * (lm.faceR - 0.018), h * (lm.mouthY + 0.002));
        ctx.quadraticCurveTo(w * (lm.faceR - 0.055), h * (lm.mouthY + beardTopOff), w * lm.headCx, h * (lm.mouthY + beardInnerOff));
        ctx.quadraticCurveTo(w * (lm.faceL + 0.055), h * (lm.mouthY + beardTopOff), w * (lm.faceL + 0.018), h * (lm.mouthY + 0.002));
        ctx.closePath();
        ctx.fillStyle = hairSh;
        ctx.globalAlpha = 0.88;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = INK;
        ctx.lineWidth = lw * 0.78;
        ctx.stroke();
        // Mustache arch neatly above upper lip
        ctx.beginPath();
        ctx.moveTo(w * (lm.mouthX - 0.135), h * (lm.mouthY + stacheYOff + 0.012));
        ctx.quadraticCurveTo(w * lm.mouthX, h * (lm.mouthY + stacheYOff - 0.018), w * (lm.mouthX + 0.135), h * (lm.mouthY + stacheYOff + 0.012));
        ctx.quadraticCurveTo(w * lm.mouthX, h * (lm.mouthY + stacheYOff + 0.002), w * (lm.mouthX - 0.135), h * (lm.mouthY + stacheYOff + 0.012));
        ctx.closePath();
        inkFill(ctx, hair, lw * 0.75);
      } else {
        ctx.beginPath();
        ctx.moveTo(w * (lm.earLX + 0.08), h * (lm.mouthY + 0.002));
        ctx.quadraticCurveTo(w * (lm.mouthX + 0.045), h * (lm.chinY + 0.02), w * (lm.mouthX + 0.085), h * (lm.mouthY + beardTopOff));
        ctx.quadraticCurveTo(w * (lm.mouthX + 0.02), h * (lm.mouthY + beardInnerOff), w * (lm.earLX + 0.14), h * (lm.mouthY + 0.016));
        ctx.closePath();
        ctx.fillStyle = hairSh;
        ctx.globalAlpha = 0.88;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = INK;
        ctx.lineWidth = lw * 0.78;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(w * (lm.mouthX - 0.03), h * (lm.mouthY + stacheYOff + 0.009));
        ctx.quadraticCurveTo(w * (lm.mouthX + 0.055), h * (lm.mouthY + stacheYOff - 0.015), w * (lm.mouthX + 0.125), h * (lm.mouthY + stacheYOff + 0.007));
        ctx.quadraticCurveTo(w * (lm.mouthX + 0.05), h * (lm.mouthY + stacheYOff + 0.001), w * (lm.mouthX - 0.03), h * (lm.mouthY + stacheYOff + 0.009));
        ctx.closePath();
        inkFill(ctx, hair, lw * 0.75);
      }
    }

    // Glasses (pixel-verified!)
    if (app.hasGlasses) {
      ctx.lineWidth = Math.max(1.4, lw * 0.95);
      const gw = ew * 1.44;
      const gh = eh * 1.38;
      if (view === 'south') {
        const ly = h * lm.eyeY - gh * 0.5;
        const lx1 = w * lm.eyeLX - gw * 0.5;
        const lx2 = w * lm.eyeRX - gw * 0.5;
        for (const gx of [lx1, lx2]) {
          roundRectPath(ctx, gx, ly, gw, gh, gw * 0.24);
          ctx.fillStyle = 'rgba(186,230,253,0.22)';
          ctx.fill();
          ctx.strokeStyle = '#1e293b';
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(gx + gw * 0.18, ly + gh * 0.76);
          ctx.lineTo(gx + gw * 0.42, ly + gh * 0.2);
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.lineWidth = lw * 0.6;
          ctx.stroke();
          ctx.lineWidth = Math.max(1.4, lw * 0.95);
        }
        ctx.strokeStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(lx1 + gw, ly + gh * 0.42);
        ctx.lineTo(lx2, ly + gh * 0.42);
        ctx.moveTo(lx1, ly + gh * 0.38);
        ctx.lineTo(w * lm.earLX + w * 0.015, h * (lm.earY - 0.018));
        ctx.moveTo(lx2 + gw, ly + gh * 0.38);
        ctx.lineTo(w * lm.earRX - w * 0.015, h * (lm.earY - 0.018));
        ctx.stroke();
      } else {
        const gx = w * lm.eyeLX - gw * 0.48;
        const gy = h * lm.eyeY - gh * 0.5;
        roundRectPath(ctx, gx, gy, gw, gh, gw * 0.24);
        ctx.fillStyle = 'rgba(186,230,253,0.24)';
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(gx, gy + gh * 0.42);
        ctx.lineTo(w * lm.earLX + w * 0.01, h * (lm.earY - 0.016));
        ctx.stroke();
      }
    }
  }

  // Headwear (pixel-verified browY & crown!)
  const hat: HatStyleId = app.hatStyle;
  if (hat === 'none') return;
  const cx = w * lm.headCx;
  const bandY = h * (lm.browY - 0.014);
  const headW = w * (view === 'east' ? 0.78 : Math.min(0.76, (lm.hairR - lm.hairL) * 0.96));
  const crownY = h * lm.crownY;

  if (hat === 'cap_red' || hat === 'cap_black') {
    const col = hat === 'cap_red' ? '#dc2626' : '#1e293b';
    const colSh = shadeHex(col, 0.72);
    const isBaldBoy = app.hairStyle === 'bald' && genderKey === 'boy';
    const capBandY = isBaldBoy ? h * (lm.browY - 0.006) : bandY;
    if (view === 'south') {
      const capRx = isBaldBoy ? w * 0.258 : headW * 0.56;
      const capRy = isBaldBoy ? h * 0.095 : h * 0.112;
      ctx.beginPath();
      ctx.ellipse(cx, capBandY, capRx, capRy, 0, Math.PI, Math.PI * 2);
      ctx.closePath();
      inkFill(ctx, col, lw);
      ctx.beginPath();
      ctx.arc(cx, capBandY - capRy + h * 0.002, w * 0.032, 0, Math.PI * 2);
      inkFill(ctx, colSh, lw * 0.7);
      roundRectPath(ctx, cx - w * 0.095, capBandY - capRy * 0.5, w * 0.19, h * 0.036, w * 0.02);
      inkFill(ctx, '#f8fafc', lw * 0.65);
      ctx.beginPath();
      ctx.ellipse(cx, capBandY + h * 0.008, capRx * 0.94, h * 0.022, 0, 0, Math.PI);
      inkFill(ctx, colSh, lw);
    } else if (view === 'east') {
      const dx = isBaldBoy ? w * 0.565 : w * (lm.earLX + 0.12);
      const capRx = isBaldBoy ? w * 0.345 : headW * 0.58;
      const capRy = isBaldBoy ? h * 0.095 : h * 0.11;
      ctx.beginPath();
      ctx.ellipse(dx, capBandY, capRx, capRy, isBaldBoy ? -0.04 : -0.05, Math.PI, Math.PI * 2);
      ctx.closePath();
      inkFill(ctx, col, lw);
      ctx.beginPath();
      ctx.moveTo(dx + capRx * 0.52, capBandY - h * 0.006);
      ctx.quadraticCurveTo(w * 1.12, capBandY - h * 0.01, w * 1.15, capBandY + h * 0.016);
      ctx.quadraticCurveTo(w * 0.96, capBandY + h * 0.024, dx + capRx * 0.25, capBandY + h * 0.012);
      ctx.closePath();
      inkFill(ctx, colSh, lw);
      ctx.beginPath();
      ctx.arc(dx - w * 0.02, capBandY - capRy + h * 0.002, w * 0.032, 0, Math.PI * 2);
      inkFill(ctx, colSh, lw * 0.7);
    } else {
      const capRx = isBaldBoy ? w * 0.268 : headW * 0.56;
      const capRy = isBaldBoy ? h * 0.098 : h * 0.115;
      ctx.beginPath();
      ctx.ellipse(cx, capBandY + h * 0.012, capRx, capRy, 0, Math.PI, Math.PI * 2);
      ctx.closePath();
      inkFill(ctx, col, lw);
      if (!isBaldBoy) {
        ctx.beginPath();
        ctx.arc(cx, capBandY + h * 0.012, w * 0.12, Math.PI, Math.PI * 2);
        inkFill(ctx, app.hairColor, lw * 0.8);
      }
      roundRectPath(ctx, cx - w * 0.14, capBandY - h * 0.004, w * 0.28, h * 0.018, w * 0.01);
      inkFill(ctx, colSh, lw * 0.75);
    }
    return;
  }
  if (hat === 'beanie') {
    const col = genderKey === 'girl' ? '#db2777' : '#0f766e';
    const colSh = shadeHex(col, 0.75);
    const isBaldBoy = app.hairStyle === 'bald' && genderKey === 'boy';
    const rx = isBaldBoy ? w * (view === 'east' ? 0.34 : 0.26) : headW * 0.57;
    const ry = isBaldBoy ? h * 0.1 : h * 0.122;
    const dx = view === 'east' ? (isBaldBoy ? w * 0.56 : w * (lm.earLX + 0.1)) : cx;
    const bBandY = isBaldBoy ? h * (lm.browY - 0.004) : bandY;
    ctx.beginPath();
    ctx.ellipse(dx, bBandY - h * 0.004, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    inkFill(ctx, col, lw);
    roundRectPath(ctx, dx - rx - w * 0.02, bBandY - h * 0.032, (rx + w * 0.02) * 2, h * 0.042, w * 0.03);
    inkFill(ctx, colSh, lw);
    ctx.beginPath();
    ctx.arc(dx - (view === 'east' ? w * 0.05 : 0), bBandY - ry, w * 0.088, 0, Math.PI * 2);
    inkFill(ctx, shadeHex(col, 1.25), lw * 0.9);
    return;
  }
  if (hat === 'hood') {
    const j = shadeHex(app.jacketColor, 0.88);
    const jSh = shadeHex(app.jacketColor, 0.62);
    const jHi = shadeHex(app.jacketColor, 1.04);
    if (view === 'north') {
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.135, w * 0.45, h * 0.155, 0, 0, Math.PI * 2);
      const hg = ctx.createLinearGradient(cx - w * 0.42, 0, cx + w * 0.42, h * 0.28);
      hg.addColorStop(0, jHi);
      hg.addColorStop(0.55, j);
      hg.addColorStop(1, jSh);
      inkFill(ctx, hg, lw);
      ctx.strokeStyle = 'rgba(20,16,15,0.45)';
      ctx.lineWidth = lw * 0.9;
      ctx.beginPath();
      ctx.moveTo(cx, -h * 0.015);
      ctx.lineTo(cx, h * 0.285);
      ctx.stroke();
    } else if (view === 'east') {
      // Wide rounded side-profile hood enclosing all back/top hair while leaving face 100% open
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.285);
      ctx.bezierCurveTo(-w * 0.06, h * 0.17, w * 0.04, -h * 0.02, w * 0.56, -h * 0.014);
      ctx.bezierCurveTo(w * 0.78, -h * 0.012, w * 0.93, h * 0.035, w * 0.92, h * 0.098);
      ctx.quadraticCurveTo(w * 0.62, h * 0.058, w * 0.5, h * 0.17);
      ctx.quadraticCurveTo(w * 0.52, h * 0.26, w * 0.42, h * 0.295);
      ctx.closePath();
      const hg = ctx.createLinearGradient(0, -h * 0.01, w * 0.9, h * 0.28);
      hg.addColorStop(0, jSh);
      hg.addColorStop(0.45, j);
      hg.addColorStop(1, jHi);
      inkFill(ctx, hg, lw);
      // Soft cloth fold creases
      ctx.strokeStyle = 'rgba(20,14,16,0.34)';
      ctx.lineWidth = Math.max(1.0, lw * 0.68);
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.12);
      ctx.quadraticCurveTo(w * 0.26, h * 0.16, w * 0.31, h * 0.25);
      ctx.moveTo(w * 0.28, h * 0.02);
      ctx.quadraticCurveTo(w * 0.34, h * 0.07, w * 0.44, h * 0.11);
      ctx.stroke();
      // Inner hood lip rim
      ctx.strokeStyle = jSh;
      ctx.lineWidth = lw * 1.1;
      ctx.beginPath();
      ctx.moveTo(w * 0.9, h * 0.096);
      ctx.quadraticCurveTo(w * 0.6, h * 0.056, w * 0.48, h * 0.17);
      ctx.quadraticCurveTo(w * 0.5, h * 0.255, w * 0.42, h * 0.292);
      ctx.stroke();
    } else {
      // Wide rounded hood with clean evenodd face cutout: 100% covers top/side hair, ZERO overlap on face/clothes!
      const openRx = w * (genderKey === 'girl' ? 0.275 : 0.25);
      const openRy = h * 0.106;
      const openCy = h * 0.168;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h * 0.295);
      ctx.bezierCurveTo(-w * 0.02, h * 0.16, w * 0.08, -h * 0.018, cx, -h * 0.018);
      ctx.bezierCurveTo(w * 0.92, -h * 0.018, w * 1.02, h * 0.16, w * 0.88, h * 0.295);
      ctx.quadraticCurveTo(w * 0.78, h * 0.31, w * 0.72, h * 0.272);
      ctx.quadraticCurveTo(w * 0.5, h * 0.285, w * 0.28, h * 0.272);
      ctx.quadraticCurveTo(w * 0.22, h * 0.31, w * 0.12, h * 0.295);
      ctx.closePath();
      // Punch clean oval opening around face so face, eyes, brows, nose & mouth stay 100% unobstructed
      ctx.moveTo(cx + openRx, openCy);
      ctx.ellipse(cx, openCy, openRx, openRy, 0, 0, Math.PI * 2, true);
      const hg = ctx.createLinearGradient(w * 0.14, 0, w * 0.88, h * 0.28);
      hg.addColorStop(0, jHi);
      hg.addColorStop(0.5, j);
      hg.addColorStop(1, jSh);
      ctx.fillStyle = hg;
      ctx.fill('evenodd');
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.stroke();
      // Soft fabric side fold lines & seam stitch so the hood matches painterly jacket texture
      ctx.strokeStyle = 'rgba(20,14,16,0.32)';
      ctx.lineWidth = Math.max(1.0, lw * 0.65);
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.22);
      ctx.quadraticCurveTo(w * 0.22, h * 0.16, w * 0.2, h * 0.09);
      ctx.moveTo(w * 0.84, h * 0.22);
      ctx.quadraticCurveTo(w * 0.78, h * 0.16, w * 0.8, h * 0.09);
      ctx.stroke();
      // Subtle inner hood rim shadow
      ctx.strokeStyle = jSh;
      ctx.lineWidth = Math.max(1.2, lw * 0.9);
      ctx.beginPath();
      ctx.ellipse(cx, openCy, openRx - lw * 0.35, openRy - lw * 0.35, 0, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }
  if (hat === 'bow') {
    const bx = view === 'east' ? w * (lm.earLX + 0.16) : w * (lm.headCx + 0.19);
    const by = h * (view === 'north' ? 0.075 : 0.032);
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(view === 'east' ? -0.25 : 0.22);
    ctx.beginPath();
    ctx.ellipse(-w * 0.11, 0, w * 0.115, h * 0.028, -0.22, 0, Math.PI * 2);
    ctx.ellipse(w * 0.11, 0, w * 0.115, h * 0.028, 0.22, 0, Math.PI * 2);
    inkFill(ctx, '#ec4899', lw * 0.9);
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.048, 0, Math.PI * 2);
    inkFill(ctx, '#be185d', lw * 0.85);
    ctx.restore();
    return;
  }
  if (hat === 'headband') {
    const dx = view === 'east' ? w * (lm.earLX + 0.14) : cx;
    ctx.beginPath();
    ctx.ellipse(dx, h * 0.076, headW * 0.48, h * 0.024, view === 'east' ? 0.18 : 0, Math.PI, Math.PI * 2);
    ctx.lineWidth = lw * 3.0;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = lw * 1.8;
    ctx.strokeStyle = '#f43f5e';
    ctx.stroke();
    return;
  }
  if (hat === 'beret') {
    const dx = view === 'east' ? w * (lm.earLX + 0.08) : w * (lm.headCx - 0.06);
    ctx.save();
    ctx.translate(dx, crownY + h * 0.032);
    ctx.rotate(-0.16);
    ctx.beginPath();
    ctx.ellipse(0, 0, headW * 0.56, h * 0.055, 0, 0, Math.PI * 2);
    inkFill(ctx, '#881337', lw);
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.052);
    ctx.lineTo(w * 0.03, -h * 0.076);
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 1.1;
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (hat === 'sunhat') {
    const straw = '#f6d38b';
    const band = '#dc2626';
    const dx = view === 'east' ? w * (lm.earLX + 0.14) : cx;
    const by = h * 0.076;
    ctx.beginPath();
    ctx.ellipse(dx, by + h * 0.012, w * 0.56, h * 0.025, 0, 0, Math.PI * 2);
    inkFill(ctx, straw, lw);
    ctx.beginPath();
    ctx.ellipse(dx, by + h * 0.005, w * 0.3, h * 0.076, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    inkFill(ctx, straw, lw);
    roundRectPath(ctx, dx - w * 0.3, by - h * 0.016, w * 0.6, h * 0.024, w * 0.012);
    inkFill(ctx, band, lw * 0.85);
    if (view === 'north') {
      ctx.beginPath();
      ctx.arc(dx, by - h * 0.004, w * 0.045, 0, Math.PI * 2);
      inkFill(ctx, band, lw * 0.75);
    }
  }
}

function drawTorsoBag(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  lm: LandmarkSpec,
  genderKey: HeroGenderKey,
  view: HeroViewDir,
  app: PlayerAppearance,
  lw: number
) {
  const bagStyle: BagStyleId = app.bagStyle || 'none';
  if (bagStyle === 'none') return;
  const col = app.bagColor || (genderKey === 'girl' ? '#e879a8' : '#8b6d4e');
  const colSh = shadeHex(col, 0.78);
  const colHi = shadeHex(col, 1.15);
  const isCross = bagStyle === 'satchel' || bagStyle === 'purse' || bagStyle === 'tote';

  if (view === 'south') {
    if (isCross) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.25, h * (lm.shoulderY + 0.01));
      ctx.lineTo(w * 0.74, h * (lm.hemY + 0.01));
      ctx.stroke();
      ctx.strokeStyle = colSh;
      ctx.lineWidth = lw * 1.65;
      ctx.stroke();
      const bx = w * 0.72;
      const by = h * (lm.hemY - 0.01);
      const bw = w * 0.21;
      const bh = h * (bagStyle === 'tote' ? 0.14 : 0.105);
      roundRectPath(ctx, bx, by, bw, bh, w * 0.04);
      inkFill(ctx, col, lw);
      // Flap crease + shaded bottom seam so bag looks worn/tactile, not a flat sticker
      ctx.fillStyle = colSh;
      ctx.globalAlpha = 0.42;
      ctx.fillRect(bx + lw * 0.5, by + bh * 0.58, bw - lw, bh * 0.36);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(20,16,15,0.45)';
      ctx.lineWidth = Math.max(1, lw * 0.65);
      ctx.beginPath();
      ctx.moveTo(bx + bw * 0.14, by + bh * 0.42);
      ctx.quadraticCurveTo(bx + bw * 0.5, by + bh * 0.52, bx + bw * 0.86, by + bh * 0.42);
      ctx.stroke();
      return;
    }
    const strapW = w * 0.068;
    for (const side of [-1, 1]) {
      const cx = w * lm.torsoCx + side * w * 0.21;
      ctx.beginPath();
      ctx.moveTo(cx - strapW * 0.4, h * (lm.shoulderY + 0.01));
      ctx.quadraticCurveTo(cx + side * w * 0.02, h * 0.44, cx, h * (lm.hemY - 0.04));
      ctx.strokeStyle = INK;
      ctx.lineWidth = strapW + lw;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = colSh;
      ctx.lineWidth = strapW;
      ctx.stroke();
      roundRectPath(ctx, cx - strapW * 0.55, h * 0.45, strapW * 1.1, h * 0.018, 2);
      inkFill(ctx, '#cbd5e1', lw * 0.65);
    }
    return;
  }

  if (view === 'east') {
    if (isCross) {
      const pw = w * (bagStyle === 'tote' ? 0.3 : 0.25);
      const ph = h * (bagStyle === 'tote' ? 0.15 : 0.11);
      const px = w * (lm.torsoCx - 0.14);
      const py = h * (lm.hemY - 0.01);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 2.3;
      ctx.beginPath();
      ctx.moveTo(w * lm.torsoCx, h * (lm.shoulderY + 0.01));
      ctx.lineTo(px + pw * 0.5, py);
      ctx.stroke();
      ctx.strokeStyle = colSh;
      ctx.lineWidth = lw * 1.4;
      ctx.stroke();
      roundRectPath(ctx, px, py, pw, ph, w * 0.04);
      inkFill(ctx, col, lw);
      // Flap seam & bottom fold shadow for tactile depth
      ctx.fillStyle = colSh;
      ctx.globalAlpha = 0.42;
      ctx.fillRect(px + lw * 0.5, py + ph * 0.55, pw - lw, ph * 0.38);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(20,16,15,0.48)';
      ctx.lineWidth = Math.max(1, lw * 0.65);
      ctx.beginPath();
      ctx.moveTo(px + pw * 0.12, py + ph * 0.4);
      ctx.quadraticCurveTo(px + pw * 0.5, py + ph * 0.52, px + pw * 0.88, py + ph * 0.4);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(w * (lm.shoulderL + 0.13), h * lm.shoulderY);
      ctx.quadraticCurveTo(
        w * (lm.torsoCx + 0.12),
        h * (lm.shoulderY + 0.065),
        w * (lm.torsoCx + 0.01),
        h * (lm.hemY - 0.13)
      );
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 2.8;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = colSh;
      ctx.lineWidth = lw * 1.6;
      ctx.stroke();
    }
    return;
  }

  // North back view
  const cx = w * lm.torsoCx;
  if (isCross) {
    ctx.strokeStyle = colSh;
    ctx.lineWidth = lw * 2.1;
    ctx.beginPath();
    ctx.moveTo(w * 0.72, h * (lm.shoulderY + 0.02));
    ctx.lineTo(w * 0.26, h * (lm.hemY + 0.02));
    ctx.stroke();
    roundRectPath(ctx, w * 0.18, h * (lm.hemY - 0.02), w * 0.26, h * 0.115, w * 0.04);
    inkFill(ctx, col, lw);
    return;
  }
  const isMini = bagStyle === 'mini_backpack';
  const isSport = bagStyle === 'sport';
  const isTac = bagStyle === 'tactical';
  const bw = w * (isMini ? 0.44 : 0.56);
  const bh = h * (isMini ? 0.19 : isSport ? 0.255 : 0.245);
  const bx = cx - bw * 0.5;
  const by = h * (lm.shoulderY + (isMini ? 0.05 : 0.03));

  ctx.beginPath();
  ctx.arc(cx, by - h * 0.004, w * 0.065, Math.PI, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 2.1;
  ctx.stroke();
  ctx.strokeStyle = colSh;
  ctx.lineWidth = lw * 1.05;
  ctx.stroke();

  if (isSport) {
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.08, by);
    ctx.lineTo(bx + bw * 0.92, by);
    ctx.lineTo(bx + bw, by + bh);
    ctx.quadraticCurveTo(cx, by + bh + h * 0.02, bx, by + bh);
    ctx.closePath();
    inkFill(ctx, col, lw);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = lw * 0.9;
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.22, by);
    ctx.lineTo(bx + bw * 0.06, by + bh * 0.88);
    ctx.moveTo(bx + bw * 0.78, by);
    ctx.lineTo(bx + bw * 0.94, by + bh * 0.88);
    ctx.stroke();
    return;
  }

  roundRectPath(ctx, bx, by, bw, bh, w * 0.09);
  inkFill(ctx, col, lw);
  roundRectPath(ctx, bx + bw * 0.14, by + bh * 0.48, bw * 0.72, bh * 0.38, w * 0.05);
  inkFill(ctx, colSh, lw * 0.9);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = lw * 0.7;
  ctx.beginPath();
  ctx.moveTo(bx + bw * 0.2, by + bh * 0.56);
  ctx.lineTo(bx + bw * 0.8, by + bh * 0.56);
  ctx.stroke();
  if (isTac) {
    for (const s of [0.28, 0.72]) {
      roundRectPath(ctx, bx + bw * s - w * 0.03, by + bh * 0.08, w * 0.06, bh * 0.42, 2);
      inkFill(ctx, '#334155', lw * 0.75);
      roundRectPath(ctx, bx + bw * s - w * 0.038, by + bh * 0.31, w * 0.076, h * 0.018, 2);
      inkFill(ctx, '#94a3b8', lw * 0.65);
    }
  } else {
    roundRectPath(ctx, bx + bw * 0.02, by, bw * 0.96, bh * 0.32, w * 0.08);
    inkFill(ctx, colHi, lw * 0.9);
  }
}

// ---------- Unified Global Painterly Surface & Atmospheric World Shading ----------

function applyDirectionalWorldShading(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lighting: LightingOpts,
  mode: 'full' | 'bust',
  lm: LandmarkSpec,
  drawX: number,
  drawY: number,
  drawW: number,
  drawH: number
) {
  if (lighting.applyWorldLighting === false) return;
  applyCharacterSurfaceFX(ctx, W, H, {
    theme: lighting.rimTheme || 'panel',
    gameMinutes: lighting.gameMinutes,
    season: lighting.season,
    strength: mode === 'bust' ? 0.58 : 1.0,
    bounds: { x: drawX, y: drawY, w: drawW, h: drawH },
    chinAO:
      mode === 'full'
        ? {
            x: drawX + drawW * lm.headCx,
            y: drawY + drawH * (lm.chinY + 0.018),
            r: drawW * 0.34
          }
        : undefined,
    hemAOY: mode === 'full' ? drawY + drawH * lm.hemY : undefined,
    floorAO: mode === 'full'
  });
}

// ---------- Held World-Space Carrier Bag (Szatyor) Renderer ----------

function drawHeldWorldBag(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  bag: HeroHeldBagVisual,
  drawW: number,
  drawH: number,
  swingAngle: number,
  lw: number,
  isBehind: boolean
) {
  const f = Math.max(0, Math.min(1.25, bag.fillRatio));
  const wRatio = Math.max(0, Math.min(1.15, bag.weightRatio));

  // Size scales dramatically with fullness so stuffed bags look visibly bigger and chunkier in world space!
  const halfW = drawW * (0.088 + f * 0.105);
  const topHalfW = halfW * (0.64 + Math.max(0, 0.25 - f * 0.08));
  const bodyH = drawH * (0.138 + f * 0.082);
  const handleDrop = drawH * (0.036 + wRatio * 0.042 + f * 0.012);
  const bulge = halfW * (0.14 + f * 0.44);
  const sag = drawH * (0.01 + f * 0.022 + wRatio * 0.016);
  const strokeW = Math.max(1.5, lw * 0.85);

  const isNejlon = bag.bagItemId === 'szatyor_nejlon';
  const isEros = bag.bagItemId === 'szatyor_eros';
  const isVaszon = bag.bagItemId === 'szatyor_vaszon';

  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(swingAngle);

  const topY = handleDrop;
  const botY = topY + bodyH;
  const handleSpread = topHalfW * (0.62 - Math.min(0.18, wRatio * 0.15));

  // 1) Peeking bottle necks/caps out of the bag opening when packed tightly
  if (f > 0.5) {
    const peekCount = Math.min(3, Math.max(1, Math.floor((f - 0.35) * 3.5)));
    for (let i = 0; i < peekCount; i++) {
      const offX = peekCount === 1 ? 0 : (i - (peekCount - 1) * 0.5) * topHalfW * 0.52;
      const tilt = (i - 1) * 0.18;
      const bottleCol = i % 3 === 0 ? '#38bdf8' : i % 3 === 1 ? '#4ade80' : '#cbd5e1';
      ctx.save();
      ctx.translate(offX, topY + drawH * 0.008);
      ctx.rotate(tilt);
      ctx.fillStyle = bottleCol;
      ctx.strokeStyle = '#151822';
      ctx.lineWidth = strokeW * 0.72;
      const nw = drawW * 0.024;
      const nh = drawH * (0.026 + Math.min(0.022, (f - 0.5) * 0.032));
      ctx.beginPath();
      ctx.roundRect(-nw, -nh, nw * 2, nh + 3, nw * 0.5);
      ctx.fill();
      ctx.stroke();
      // Bottle cap
      ctx.fillStyle = i % 3 === 0 ? '#0284c7' : i % 3 === 1 ? '#b45309' : '#64748b';
      ctx.fillRect(-nw * 0.9, -nh - drawH * 0.008, nw * 1.8, drawH * 0.01);
      ctx.restore();
    }
  }

  // 2) Stretched handles from palm down to bag rim
  ctx.save();
  const handleCol = isVaszon
    ? '#1d4ed8'
    : isEros
    ? '#facc15'
    : 'rgba(238, 244, 255, 0.92)';
  ctx.strokeStyle = '#151822';
  ctx.lineWidth = Math.max(3.2, drawW * (isVaszon ? 0.036 : 0.03 - wRatio * 0.008) + strokeW * 1.35);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-handleSpread, topY + 2);
  ctx.quadraticCurveTo(-handleSpread * 0.45, topY * 0.35, -drawW * 0.014, 0);
  ctx.moveTo(handleSpread, topY + 2);
  ctx.quadraticCurveTo(handleSpread * 0.45, topY * 0.35, drawW * 0.014, 0);
  ctx.stroke();

  ctx.strokeStyle = handleCol;
  ctx.lineWidth = Math.max(1.8, drawW * (isVaszon ? 0.026 : 0.02 - wRatio * 0.007));
  ctx.beginPath();
  ctx.moveTo(-handleSpread, topY + 2);
  ctx.quadraticCurveTo(-handleSpread * 0.45, topY * 0.35, -drawW * 0.014, 0);
  ctx.moveTo(handleSpread, topY + 2);
  ctx.quadraticCurveTo(handleSpread * 0.45, topY * 0.35, drawW * 0.014, 0);
  ctx.stroke();
  ctx.restore();

  // 3) Build dynamic bulging bag body silhouette
  const buildBodyPath = () => {
    const lBump = f > 0.25 ? bulge * 0.14 : 0;
    const rBump = f > 0.35 ? bulge * 0.18 : 0;
    ctx.beginPath();
    ctx.moveTo(-topHalfW, topY);
    ctx.quadraticCurveTo(0, topY + drawH * (0.014 + wRatio * 0.01), topHalfW, topY);
    ctx.bezierCurveTo(
      topHalfW + bulge * 0.55 + rBump,
      topY + bodyH * 0.34,
      halfW + bulge,
      topY + bodyH * 0.72,
      halfW * 0.76,
      botY - sag * 0.35
    );
    ctx.quadraticCurveTo(0, botY + sag, -halfW * 0.76, botY - sag * 0.35);
    ctx.bezierCurveTo(
      -halfW - bulge,
      topY + bodyH * 0.72,
      -topHalfW - bulge * 0.55 - lBump,
      topY + bodyH * 0.34,
      -topHalfW,
      topY
    );
    ctx.closePath();
  };

  // Base fill
  buildBodyPath();
  if (isNejlon) {
    ctx.fillStyle = f > 0.2 ? 'rgba(232, 240, 252, 0.94)' : 'rgba(241, 246, 255, 0.85)';
  } else if (isEros) {
    ctx.fillStyle = '#facc15';
  } else {
    ctx.fillStyle = '#f3f1eb';
  }
  ctx.fill();

  // Interior clip for stripes, weave, internal bottle lump silhouettes & shading
  ctx.save();
  buildBodyPath();
  ctx.clip();

  // Subtle internal object shadows showing packed bottles/cans pressing through translucent plastic
  if (f > 0.15) {
    const lumpAlpha = isNejlon ? Math.min(0.28, 0.1 + f * 0.14) : Math.min(0.16, 0.06 + f * 0.08);
    ctx.fillStyle = `rgba(30, 58, 95, ${lumpAlpha})`;
    const lumps = Math.min(4, Math.max(1, bag.itemCount));
    for (let i = 0; i < lumps; i++) {
      const lx = lumps === 1 ? 0 : ((i / Math.max(1, lumps - 1)) - 0.5) * halfW * 1.15;
      const ly = topY + bodyH * (0.64 + (i % 2) * 0.12);
      const rx = halfW * (0.3 + f * 0.12);
      const ry = bodyH * 0.24;
      ctx.beginPath();
      ctx.ellipse(lx, ly, rx, ry, (i % 2 === 0 ? -0.18 : 0.22), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (isNejlon) {
    // Classic translucent Hungarian grocery bag blue stripes
    ctx.fillStyle = 'rgba(37, 99, 235, 0.72)';
    ctx.fillRect(-halfW * 0.86, topY, halfW * 0.2, bodyH + sag + 4);
    ctx.fillRect(halfW * 0.66, topY, halfW * 0.2, bodyH + sag + 4);
  } else if (isEros) {
    // Strong reklam bag bold red stripes + logo bar
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-halfW - bulge, topY + bodyH * 0.36, (halfW + bulge) * 2, bodyH * 0.13);
    ctx.fillStyle = '#1e293b';
    ctx.globalAlpha = 0.22;
    ctx.fillRect(-halfW * 0.55, topY + bodyH * 0.56, halfW * 1.1, bodyH * 0.11);
    ctx.globalAlpha = 1;
  } else if (isVaszon) {
    // Iconic checkered blue-red-white "kockás" shopping bag weave
    const step = Math.max(4, drawW * 0.044);
    ctx.fillStyle = 'rgba(29, 78, 216, 0.58)';
    for (let x = -halfW - bulge; x < halfW + bulge; x += step * 2) {
      ctx.fillRect(x, topY, step, bodyH + sag + 6);
    }
    ctx.fillStyle = 'rgba(185, 28, 28, 0.52)';
    for (let y = topY; y < botY + sag + 4; y += step * 2) {
      ctx.fillRect(-halfW - bulge, y, (halfW + bulge) * 2, step * 0.78);
    }
  }

  // Rim shadow & side curvature shadow (makes fullness look genuinely 3D!)
  const bodyGrad = ctx.createLinearGradient(-halfW - bulge * 0.5, topY, halfW + bulge * 0.5, botY);
  bodyGrad.addColorStop(0, 'rgba(255,255,255,0.22)');
  bodyGrad.addColorStop(0.55, 'rgba(0,0,0,0)');
  bodyGrad.addColorStop(1, 'rgba(15,23,42,0.24)');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(-halfW - bulge - 4, topY - 4, (halfW + bulge) * 2 + 8, bodyH + sag + 12);

  // Subtle crinkle / tension stretch lines when heavy
  if (f > 0.25 || wRatio >= 0.8) {
    ctx.strokeStyle =
      wRatio >= 0.85 ? 'rgba(255,255,255,0.78)' : 'rgba(255,255,255,0.48)';
    ctx.lineWidth = Math.max(1, strokeW * 0.52);
    ctx.beginPath();
    ctx.moveTo(-handleSpread * 0.85, topY + 2);
    ctx.lineTo(-halfW * 0.42, topY + bodyH * (0.28 + wRatio * 0.14));
    ctx.moveTo(handleSpread * 0.85, topY + 2);
    ctx.lineTo(halfW * 0.36, topY + bodyH * (0.26 + wRatio * 0.14));
    if (wRatio >= 0.85) {
      ctx.moveTo(-halfW * 0.2, topY + bodyH * 0.15);
      ctx.lineTo(0, topY + bodyH * 0.44);
      ctx.moveTo(halfW * 0.18, topY + bodyH * 0.18);
      ctx.lineTo(halfW * 0.02, topY + bodyH * 0.46);
    }
    ctx.stroke();
  }

  // Far-arm dimming overlay
  if (isBehind) {
    ctx.fillStyle = 'rgba(14, 10, 20, 0.28)';
    ctx.fillRect(-halfW - bulge - 4, topY - 4, (halfW + bulge) * 2 + 8, bodyH + sag + 12);
  }
  ctx.restore();

  // Crisp outer comic ink stroke
  buildBodyPath();
  ctx.strokeStyle = '#151822';
  ctx.lineWidth = strokeW;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Danger rim tint when near tearing
  if (wRatio >= 0.92) {
    ctx.save();
    buildBodyPath();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
    ctx.lineWidth = strokeW * 0.55;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// ---------- Public Entrypoint (100% Authentic Bob's Burgers Art · ZERO Duplicate Limbs!) ----------

export function renderHeroDirectional(
  ctx: CanvasRenderingContext2D,
  app: PlayerAppearance,
  dir8: HeroDir8,
  t: number,
  isMoving: boolean,
  mode: 'full' | 'bust',
  hideGroundShadow: boolean,
  lighting: LightingOpts = {},
  gripTarget?: HeroGripTarget,
  armPose?: HeroArmPose,
  heldBags?: HeroHeldBagsProp
): boolean {
  const genderKey: HeroGenderKey = app.gender === 'lány' ? 'girl' : 'boy';
  const { view, flipX } = resolveView(dir8);
  const base = ensureBaseLoaded(genderKey, view);
  if (!base) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    return false;
  }

  const rig = getRiggedParts(base, genderKey, view, app);
  const lm = LANDMARKS[genderKey][view];
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Draw helper that maps padded warped part canvases seamlessly onto original [0..drawW, 0..drawH] coords
  const drawPadded = (
    img: HTMLCanvasElement,
    dw: number,
    dh: number,
    sy0 = 0,
    shSrc = img.height,
    dyDst = 0,
    dhDst = dh
  ) => {
    const padDst = dw * WARP_PAD_FACTOR;
    ctx.drawImage(img, 0, sy0, img.width, shSrc, -padDst, dyDst, dw + padDst * 2, dhDst);
  };

  // BUST (Bathroom Mirror Closeup)
  if (mode === 'bust') {
    const targetH = H * 1.54;
    const targetW = targetH * base.aspect;
    const dx = (W - targetW) * 0.5;
    const br = Math.sin(t * 2.1);
    const dy = H * 0.14 + br * H * 0.005;
    const lw = Math.max(2.2, targetW * 0.017);
    const neckPx = targetW * lm.headCx;
    const neckPy = targetH * lm.neckCutY;
    const srcNeck = Math.round(rig.bodyWarped.height * lm.neckCutY);

    ctx.save();
    ctx.translate(dx, dy);
    const headTilt = Math.sin(t * 0.85) * 0.025;
    // 1) Behind-hair scaled to match head shape
    ctx.save();
    ctx.translate(neckPx, neckPy);
    ctx.rotate(headTilt);
    ctx.scale(rig.headAvgSx, rig.headHScale);
    ctx.translate(-neckPx, -neckPy);
    drawBehindHair(ctx, targetW, targetH, lm, genderKey, 'south', app, lw);
    ctx.restore();
    // 2) Warped torso & bag
    drawPadded(
      rig.bodyWarped,
      targetW,
      targetH,
      srcNeck,
      rig.bodyWarped.height - srcNeck,
      neckPy,
      targetH - neckPy
    );
    ctx.save();
    ctx.translate(targetW * lm.torsoCx, 0);
    ctx.scale(rig.torsoAvgSx, 1);
    ctx.translate(-targetW * lm.torsoCx, 0);
    drawTorsoBag(ctx, targetW, targetH, lm, genderKey, 'south', app, lw);
    ctx.restore();
    // 3) Warped head + scaled front accessories
    ctx.save();
    ctx.translate(neckPx, neckPy);
    ctx.rotate(headTilt);
    ctx.scale(1, rig.headHScale);
    ctx.translate(-neckPx, -neckPy);
    drawPadded(rig.bodyWarped, targetW, targetH, 0, srcNeck + 2, 0, neckPy + 2);
    ctx.save();
    ctx.translate(neckPx, 0);
    ctx.scale(rig.headAvgSx, 1);
    ctx.translate(-neckPx, 0);
    drawHeadFrontAccessories(ctx, targetW, targetH, lm, genderKey, 'south', app, t, lw / Math.sqrt(rig.headAvgSx));
    ctx.restore();
    ctx.restore();
    ctx.restore();
    applyDirectionalWorldShading(ctx, W, H, lighting, 'bust', lm, dx, dy, targetW, targetH);
    return true;
  }

  // FULL BODY — Articulated Authentic Bob's Burgers Paper-Doll Rig with live head/build/shape warping!
  const groundY = H * 0.94;
  const drawH = H * 0.86 * rig.buildHScale;
  const drawW = drawH * base.aspect / rig.buildHScale;
  const lw = Math.max(2.0, drawW * 0.02);

  const br = Math.sin(t * 2.2);
  const walkP = t * 9.2;
  const sinW = Math.sin(walkP);
  const absW = Math.abs(sinW);

  if (!hideGroundShadow) {
    const pulse = isMoving ? 1 + absW * 0.14 : 1 - br * 0.02;
    const rx = Math.max(16, drawW * 0.44 * rig.torsoAvgSx * pulse);
    const ry = Math.max(4, H * 0.025);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(W * 0.5, groundY, rx * 1.24, ry * 1.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(W * 0.5, groundY, rx * 0.78, ry * 0.84, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const bob = isMoving ? absW * drawH * 0.023 : br * drawH * 0.005;
  const bodyTilt = isMoving
    ? (view === 'east' ? 0.008 : 0) + sinW * 0.008
    : Math.sin(t * 1.05) * 0.009;
  const breathY = isMoving ? 1 + absW * 0.012 : 1 + br * 0.012;
  const breathX = 1 / Math.sqrt(breathY);
  const headRot = isMoving
    ? -sinW * 0.024
    : Math.sin(t * 1.1) * 0.028 - Math.sin(t * 1.05) * 0.009;
  const headDy = isMoving
    ? Math.sin(walkP * 2 - 0.5) * drawH * 0.004
    : Math.sin(t * 2.2 - 0.6) * drawH * 0.003;
  const hairSway = isMoving
    ? Math.sin(walkP - 0.65) * 0.045
    : Math.sin(t * 1.8 - 0.4) * 0.018;

  const neckPx = drawW * lm.headCx;
  const neckPy = drawH * lm.neckCutY;

  const drawPartPivot = (
    img: HTMLCanvasElement,
    pivN: Pt,
    rot: number,
    sx = 1,
    sy = 1,
    dx = 0,
    dy = 0
  ) => {
    const px = drawW * pivN[0];
    const py = drawH * pivN[1];
    ctx.save();
    ctx.translate(px + dx, py + dy);
    if (rot !== 0) ctx.rotate(rot);
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    ctx.translate(-px, -py);
    drawPadded(img, drawW, drawH);
    ctx.restore();
  };

  ctx.save();
  ctx.translate(W * 0.5, groundY);
  if (flipX) ctx.scale(-1, 1);
  ctx.rotate(bodyTilt);
  ctx.scale(breathX, breathY);
  ctx.translate(-drawW * 0.5, -drawH + bob);

  // Back-of-torso side backpack stays pinned to torso width
  ctx.save();
  ctx.translate(drawW * lm.torsoCx, 0);
  ctx.scale(rig.torsoAvgSx, 1);
  ctx.translate(-drawW * lm.torsoCx, 0);
  drawBehindBag(ctx, drawW, drawH, lm, genderKey, view, app, lw);
  ctx.restore();

  // Back hair swings smoothly with head + lagged inertia
  ctx.save();
  ctx.translate(neckPx, neckPy + headDy);
  ctx.rotate(headRot + hairSway);
  ctx.scale(rig.headAvgSx, rig.headHScale);
  ctx.translate(-neckPx, -neckPy);
  drawBehindHair(ctx, drawW, drawH, lm, genderKey, view, app, lw);
  ctx.restore();

  const drawTwoBone = (
    upper: HTMLCanvasElement,
    lower: HTMLCanvasElement,
    rootPiv: Pt,
    jointPiv: Pt,
    rootRot: number,
    jointRot: number,
    rootSx = 1,
    rootSy = 1,
    lowerSx = 1,
    lowerSy = 1,
    dx = 0,
    dy = 0
  ) => {
    const rpx = drawW * rootPiv[0];
    const rpy = drawH * rootPiv[1];
    const jpx = drawW * jointPiv[0];
    const jpy = drawH * jointPiv[1];
    ctx.save();
    ctx.translate(rpx + dx, rpy + dy);
    if (rootRot !== 0) ctx.rotate(rootRot);
    if (rootSx !== 1 || rootSy !== 1) ctx.scale(rootSx, rootSy);
    ctx.translate(-rpx, -rpy);
    drawPadded(upper, drawW, drawH);
    ctx.translate(jpx, jpy);
    if (jointRot !== 0) ctx.rotate(jointRot);
    if (lowerSx !== 1 || lowerSy !== 1) ctx.scale(lowerSx, lowerSy);
    ctx.translate(-jpx, -jpy);
    drawPadded(lower, drawW, drawH);
    ctx.restore();
  };

  // Transform a normalized palm anchor through the exact same 2-bone arm transforms as drawTwoBone
  const computePalmPos = (
    rootPiv: Pt,
    jointPiv: Pt,
    palmNorm: Pt,
    rootRot: number,
    jointRot: number,
    lowerSx = 1,
    lowerSy = 1,
    dx = 0,
    dy = 0
  ): { x: number; y: number } => {
    const rpx = drawW * rootPiv[0];
    const rpy = drawH * rootPiv[1];
    const jpx = drawW * jointPiv[0];
    const jpy = drawH * jointPiv[1];
    const vx1 = (drawW * palmNorm[0] - jpx) * lowerSx;
    const vy1 = (drawH * palmNorm[1] - jpy) * lowerSy;
    const cj = Math.cos(jointRot);
    const sj = Math.sin(jointRot);
    const ex = jpx + vx1 * cj - vy1 * sj;
    const ey = jpy + vx1 * sj + vy1 * cj;
    const vx0 = ex - rpx;
    const vy0 = ey - rpy;
    const cr = Math.cos(rootRot);
    const sr = Math.sin(rootRot);
    return {
      x: rpx + dx + vx0 * cr - vy0 * sr,
      y: rpy + dy + vx0 * sr + vy0 * cr
    };
  };

  const canRenderWorldBags = !gripTarget && !armPose && Boolean(heldBags && (heldBags.left || heldBags.right));

  if (view === 'east') {
    let armSwingF = isMoving ? sinW * 0.3 : Math.sin(t * 2.2 - 0.45) * 0.028;
    let armSwingB = isMoving ? -sinW * 0.3 : -Math.sin(t * 2.2 - 0.45) * 0.025;
    let elbowBendF = isMoving ? -0.05 - Math.max(0, -armSwingF) * 0.46 : -0.05;
    let elbowBendB = isMoving ? -0.05 - Math.max(0, -armSwingB) * 0.46 : -0.05;
    const legSwing = isMoving ? sinW * 0.36 : 0;
    const kneeBendF = isMoving ? Math.max(0, Math.cos(walkP + 0.18)) * 0.34 : 0;
    const kneeBendB = isMoving ? Math.max(0, Math.cos(walkP + Math.PI + 0.18)) * 0.34 : 0;

    // Analytical 2-bone arm IK for prop grip (e.g. night bus grab pole) using the current directional hero model
    if (gripTarget) {
      const useNear = gripTarget.arm === 'near';
      const shPiv = useNear ? rig.armLPivot : rig.armRPivot;
      const elPiv = useNear ? rig.elbowLPivot : rig.elbowRPivot;
      const palmNorm: Pt =
        genderKey === 'girl'
          ? useNear
            ? [0.535, 0.645]
            : [0.575, 0.645]
          : [elPiv[0], 0.655];

      const rx = gripTarget.x * W - W * 0.5;
      const ry = gripTarget.y * H - groundY;
      const ux = (flipX ? -rx : rx) / breathX;
      const uy = ry / breathY;
      const tx = ux + drawW * 0.5;
      const ty = uy + drawH - bob;

      const sx = shPiv[0] * drawW;
      const sy = shPiv[1] * drawH;
      const v1x = (elPiv[0] - shPiv[0]) * drawW;
      const v1y = (elPiv[1] - shPiv[1]) * drawH;
      const L1 = Math.max(1, Math.hypot(v1x, v1y));
      const restAng1 = Math.atan2(v1y, v1x);

      const v2x = (palmNorm[0] - elPiv[0]) * drawW;
      const v2y = (palmNorm[1] - elPiv[1]) * drawH;
      const L2 = Math.max(1, Math.hypot(v2x, v2y));
      const restAng2 = Math.atan2(v2y, v2x);

      const dx = tx - sx;
      const dy = ty - sy;
      const dist = Math.max(
        Math.abs(L1 - L2) + 1,
        Math.min(L1 + L2 - 1, Math.hypot(dx, dy))
      );
      const baseAng = Math.atan2(dy, dx);
      const cosAlpha = (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist);
      const alpha = Math.acos(Math.max(-1, Math.min(1, cosAlpha)));
      const bendDir = dx >= 0 ? 1 : -1;
      const worldAng1 = baseAng + bendDir * alpha;
      const elX = sx + Math.cos(worldAng1) * L1;
      const elY = sy + Math.sin(worldAng1) * L1;
      const worldAng2 = Math.atan2(ty - elY, tx - elX);
      const rootRot = worldAng1 - restAng1;
      const jointRot = worldAng2 - worldAng1 - (restAng2 - restAng1);

      if (useNear) {
        armSwingF = rootRot;
        elbowBendF = jointRot;
      } else {
        armSwingB = rootRot;
        elbowBendB = jointRot;
      }
    }

    // Dual-arm analytical 2-bone IK poses for bed wake-up & rage intro (works identically for male & female)
    if (armPose) {
      const solveLocalArmIK = (
        useNear: boolean,
        txNorm: number,
        tyNorm: number,
        bendDir: 1 | -1
      ): { rootRot: number; jointRot: number } => {
        const shPiv = useNear ? rig.armLPivot : rig.armRPivot;
        const elPiv = useNear ? rig.elbowLPivot : rig.elbowRPivot;
        const palmNorm: Pt =
          genderKey === 'girl'
            ? useNear
              ? [0.535, 0.645]
              : [0.575, 0.645]
            : [elPiv[0], 0.655];

        const sx = shPiv[0] * drawW;
        const sy = shPiv[1] * drawH;
        const tx = txNorm * drawW;
        const ty = tyNorm * drawH;

        const v1x = (elPiv[0] - shPiv[0]) * drawW;
        const v1y = (elPiv[1] - shPiv[1]) * drawH;
        const L1 = Math.max(1, Math.hypot(v1x, v1y));
        const restAng1 = Math.atan2(v1y, v1x);

        const v2x = (palmNorm[0] - elPiv[0]) * drawW;
        const v2y = (palmNorm[1] - elPiv[1]) * drawH;
        const L2 = Math.max(1, Math.hypot(v2x, v2y));
        const restAng2 = Math.atan2(v2y, v2x);

        const dx = tx - sx;
        const dy = ty - sy;
        const dist = Math.max(
          Math.abs(L1 - L2) + 1.5,
          Math.min(L1 + L2 - 1.5, Math.hypot(dx, dy))
        );
        const baseAng = Math.atan2(dy, dx);
        const cosAlpha = (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist);
        const alpha = Math.acos(Math.max(-1, Math.min(1, cosAlpha)));
        const worldAng1 = baseAng + bendDir * alpha;
        const elX = sx + Math.cos(worldAng1) * L1;
        const elY = sy + Math.sin(worldAng1) * L1;
        const worldAng2 = Math.atan2(ty - elY, tx - elX);
        return {
          rootRot: worldAng1 - restAng1,
          jointRot: worldAng2 - worldAng1 - (restAng2 - restAng1)
        };
      };

      if (armPose.kind === 'cover_ears') {
        const shake = armPose.shake ?? 0;
        const jitterX = Math.sin(t * 36) * 0.008 * shake;
        const jitterY = Math.cos(t * 42) * 0.008 * shake;
        // Near arm clamps tightly onto the visible ear; elbow bends prominently forward (+1) for unmistakable silhouette
        const earNearX = lm.earLX + (genderKey === 'girl' ? 0.014 : 0.012) + jitterX;
        const earNearY = lm.earY + 0.006 + jitterY;
        // Far arm reaches slightly higher/forward to the far ear so both raised elbows/arms read in silhouette
        const earFarX = lm.earLX + (genderKey === 'girl' ? 0.048 : 0.052) - jitterX;
        const earFarY = lm.earY - 0.018 + jitterY;

        const solNear = solveLocalArmIK(true, earNearX, earNearY, 1);
        const solFar = solveLocalArmIK(false, earFarX, earFarY, 1);
        armSwingF = solNear.rootRot;
        elbowBendF = solNear.jointRot;
        armSwingB = solFar.rootRot;
        elbowBendB = solFar.jointRot;
      } else if (armPose.kind === 'push_up') {
        // Compute world mattress contact behind/beside hips and transform back into the rotated torso's local space
        const hipX = 0.5;
        const hipY = 0.62;
        const rad = (armPose.torsoDeg * Math.PI) / 180;
        const cosT = Math.cos(rad);
        const sinT = Math.sin(rad);

        const uprightBlend = Math.max(0, Math.min(1, (armPose.torsoDeg + 18) / 38));
        const worldToLocal = (wx: number, wy: number): [number, number] => [
          hipX + wx * cosT + wy * sinT,
          hipY - wx * sinT + wy * cosT
        ];

        // While lying back pushing up, hands press straight behind the torso onto the mattress;
        // as torso sits forward to climb off, hands stay planted beside/behind the hips pushing off the edge.
        const nearWX = (genderKey === 'girl' ? -0.26 : -0.29) + uprightBlend * 0.07;
        const nearWY = 0.092 - uprightBlend * 0.11;
        const farWX = (genderKey === 'girl' ? -0.18 : -0.21) + uprightBlend * 0.06;
        const farWY = 0.085 - uprightBlend * 0.11;

        const [nTx, nTy] = worldToLocal(nearWX, nearWY);
        const [fTx, fTy] = worldToLocal(farWX, farWY);

        // bendDir = +1 kicks the elbow backward behind the shoulder toward the headboard for a clear pushing silhouette
        const solNear = solveLocalArmIK(true, nTx, nTy, 1);
        const solFar = solveLocalArmIK(false, fTx, fTy, 1);
        armSwingF = solNear.rootRot;
        elbowBendF = solNear.jointRot;
        armSwingB = solFar.rootRot;
        elbowBendB = solFar.jointRot;
      }
    }

    const nearBag = flipX ? heldBags?.left : heldBags?.right;
    const farBag = flipX ? heldBags?.right : heldBags?.left;
    const sidePalmNear: Pt = genderKey === 'girl' ? [0.535, 0.655] : [0.39, 0.675];
    const sidePalmFar: Pt = genderKey === 'girl' ? [0.575, 0.655] : [0.46, 0.675];
    const bagSwayF = isMoving ? Math.sin(walkP - 0.65) * 0.14 : Math.sin(t * 1.9 - 0.4) * 0.025;
    const bagSwayB = isMoving ? -Math.sin(walkP - 0.65) * 0.14 : -Math.sin(t * 1.9 - 0.4) * 0.02;

    if (canRenderWorldBags && farBag) {
      const pFar = computePalmPos(rig.armRPivot, rig.elbowRPivot, sidePalmFar, armSwingB, elbowBendB);
      drawHeldWorldBag(ctx, pFar.x, pFar.y, farBag, drawW, drawH, bagSwayB - bodyTilt * 0.7, lw, true);
    }

    drawTwoBone(rig.upperArmR, rig.forearmR, rig.armRPivot, rig.elbowRPivot, armSwingB, elbowBendB);

    if (!isMoving) {
      drawPadded(rig.legsIdle, drawW, drawH);
    } else {
      drawTwoBone(rig.thighR, rig.calfR, rig.legRPivot, rig.kneeRPivot, legSwing, kneeBendB);
      drawTwoBone(rig.thighL, rig.calfL, rig.legLPivot, rig.kneeLPivot, -legSwing, kneeBendF);
    }

    drawPadded(rig.torso, drawW, drawH);

    if (rig.skirt && isMoving) {
      drawPartPivot(rig.skirt, [0.55, rig.skirtPivotY], -sinW * 0.06);
    }
    ctx.save();
    ctx.translate(drawW * lm.torsoCx, 0);
    ctx.scale(rig.torsoAvgSx, 1);
    ctx.translate(-drawW * lm.torsoCx, 0);
    drawTorsoBag(ctx, drawW, drawH, lm, genderKey, view, app, lw);
    ctx.restore();

    ctx.save();
    ctx.translate(neckPx, neckPy + headDy);
    ctx.rotate(headRot);
    ctx.scale(1, rig.headHScale);
    ctx.translate(-neckPx, -neckPy);
    drawPadded(rig.head, drawW, drawH);
    ctx.save();
    ctx.translate(neckPx, 0);
    ctx.scale(rig.headAvgSx, 1);
    ctx.translate(-neckPx, 0);
    drawHeadFrontAccessories(ctx, drawW, drawH, lm, genderKey, view, app, t, lw / Math.sqrt(rig.headAvgSx));
    ctx.restore();
    ctx.restore();

    if (canRenderWorldBags && nearBag) {
      const pNear = computePalmPos(rig.armLPivot, rig.elbowLPivot, sidePalmNear, armSwingF, elbowBendF);
      drawHeldWorldBag(ctx, pNear.x, pNear.y, nearBag, drawW, drawH, bagSwayF - bodyTilt * 0.7, lw, false);
    }

    drawTwoBone(rig.upperArmL, rig.forearmL, rig.armLPivot, rig.elbowLPivot, armSwingF, elbowBendF);
  } else {
    const armPumpL = isMoving ? Math.max(0, sinW) : 0;
    const armPumpR = isMoving ? Math.max(0, -sinW) : 0;
    const armRotL = isMoving ? -armPumpL * 0.1 : -Math.sin(t * 2.4 - 0.5) * 0.028 - 0.01;
    const armRotR = isMoving
      ? armPumpR * 0.1
      : Math.sin(t * 2.4 - 0.5) * 0.028 + 0.01;
    // Slight inward/upward elbow bend when pumping forward
    const elbowRotL = isMoving ? armPumpL * 0.18 : 0.02;
    const elbowRotR = isMoving ? -armPumpR * 0.18 : -0.02;
    const armLiftL = isMoving ? -sinW * drawH * 0.016 : br * drawH * 0.004;
    const armLiftR = isMoving ? sinW * drawH * 0.016 : br * drawH * 0.004;
    const forearmSyL = isMoving ? 1 - armPumpL * 0.18 : 1;
    const forearmSyR = isMoving ? 1 - armPumpR * 0.18 : 1;

    // Lifted knee bends cleanly -> thigh slightly shortens & calf tucks up beneath knee!
    const kneeLiftL = isMoving ? Math.max(0, -sinW) : 0;
    const kneeLiftR = isMoving ? Math.max(0, sinW) : 0;
    const legRot = isMoving ? sinW * 0.032 : 0;
    const thighSyL = isMoving ? 1 - kneeLiftL * 0.12 : 1;
    const thighSyR = isMoving ? 1 - kneeLiftR * 0.12 : 1;
    const calfSyL = isMoving ? 1 - kneeLiftL * 0.24 : 1;
    const calfSyR = isMoving ? 1 - kneeLiftR * 0.24 : 1;

    // 1) EXACTLY 2 independent 2-bone legs anchored cleanly at hip/skirt hem
    drawTwoBone(
      rig.thighL,
      rig.calfL,
      rig.legLPivot,
      rig.kneeLPivot,
      legRot,
      -kneeLiftL * 0.07,
      1,
      thighSyL,
      1,
      calfSyL
    );
    drawTwoBone(
      rig.thighR,
      rig.calfR,
      rig.legRPivot,
      rig.kneeRPivot,
      legRot,
      kneeLiftR * 0.07,
      1,
      thighSyR,
      1,
      calfSyR
    );

    // 2) Girl skirt swaying softly over stepping legs
    if (rig.skirt) {
      drawPartPivot(
        rig.skirt,
        [0.5, rig.skirtPivotY],
        isMoving ? -sinW * 0.048 : 0
      );
    }

    // 3) Torso (zero arms baked in!)
    drawPadded(rig.torso, drawW, drawH);
    ctx.save();
    ctx.translate(drawW * lm.torsoCx, 0);
    ctx.scale(rig.torsoAvgSx, 1);
    ctx.translate(-drawW * lm.torsoCx, 0);
    drawTorsoBag(ctx, drawW, drawH, lm, genderKey, view, app, lw);
    ctx.restore();

    // 4) Left & right 2-bone arms with bending elbows + held world-space bags (anatomical left/right!)
    // Front view (south): viewer's left arm (armLPivot) is the hero's RIGHT hand!
    // Back view (north): viewer's left arm (armLPivot) is the hero's LEFT hand!
    const canvasLeftBag = view === 'south' ? heldBags?.right : heldBags?.left;
    const canvasRightBag = view === 'south' ? heldBags?.left : heldBags?.right;
    const frontPalmL: Pt =
      genderKey === 'girl'
        ? view === 'south'
          ? [0.105, 0.648]
          : [0.095, 0.67]
        : [0.115, 0.66];
    const frontPalmR: Pt = [1 - frontPalmL[0], frontPalmL[1]];
    const frontSwayL = isMoving ? Math.sin(walkP - 0.55) * 0.09 : Math.sin(t * 1.9 - 0.3) * 0.02;
    const frontSwayR = isMoving ? -Math.sin(walkP - 0.55) * 0.09 : -Math.sin(t * 1.9 - 0.3) * 0.02;

    if (canRenderWorldBags && canvasLeftBag) {
      const pL = computePalmPos(
        rig.armLPivot,
        rig.elbowLPivot,
        frontPalmL,
        armRotL,
        elbowRotL,
        1,
        forearmSyL,
        0,
        armLiftL
      );
      drawHeldWorldBag(ctx, pL.x, pL.y, canvasLeftBag, drawW, drawH, frontSwayL - bodyTilt * 0.7, lw, false);
    }
    if (canRenderWorldBags && canvasRightBag) {
      const pR = computePalmPos(
        rig.armRPivot,
        rig.elbowRPivot,
        frontPalmR,
        armRotR,
        elbowRotR,
        1,
        forearmSyR,
        0,
        armLiftR
      );
      drawHeldWorldBag(ctx, pR.x, pR.y, canvasRightBag, drawW, drawH, frontSwayR - bodyTilt * 0.7, lw, false);
    }

    drawTwoBone(
      rig.upperArmL,
      rig.forearmL,
      rig.armLPivot,
      rig.elbowLPivot,
      armRotL,
      elbowRotL,
      1,
      1,
      1,
      forearmSyL,
      0,
      armLiftL
    );
    drawTwoBone(
      rig.upperArmR,
      rig.forearmR,
      rig.armRPivot,
      rig.elbowRPivot,
      armRotR,
      elbowRotR,
      1,
      1,
      1,
      forearmSyR,
      0,
      armLiftR
    );

    // 5) Head + all accessories
    ctx.save();
    ctx.translate(neckPx, neckPy + headDy);
    ctx.rotate(headRot);
    ctx.scale(1, rig.headHScale);
    ctx.translate(-neckPx, -neckPy);
    drawPadded(rig.head, drawW, drawH);
    ctx.save();
    ctx.translate(neckPx, 0);
    ctx.scale(rig.headAvgSx, 1);
    ctx.translate(-neckPx, 0);
    drawHeadFrontAccessories(ctx, drawW, drawH, lm, genderKey, view, app, t, lw / Math.sqrt(rig.headAvgSx));
    ctx.restore();
    ctx.restore();
  }

  ctx.restore(); // root

  applyDirectionalWorldShading(
    ctx,
    W,
    H,
    lighting,
    'full',
    lm,
    W * 0.5 - drawW * 0.5,
    groundY - drawH + bob,
    drawW,
    drawH
  );

  return true;
}
