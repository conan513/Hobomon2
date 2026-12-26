import {
  BagStyleId,
  BottomStyleId,
  HairStyleId,
  HatStyleId,
  PlayerAppearance
} from '../types/game';
import { HeroDir8 } from './hero16BitSprite';
import { HeroLightingTheme } from './heroCartoonMesh';
import { START_GAME_MINUTES, SeasonId } from '../utils/timeOfDay';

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

const INK = '#231c1b';

interface BaseSpriteData {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
  aspect: number;
}

const baseCache = new Map<string, BaseSpriteData | 'loading' | 'error'>();
const bodyCache = new Map<string, HTMLCanvasElement>();
const rigCache = new Map<string, RiggedParts>();
const MAX_BODY_CACHE = 28;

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

function inkFill(ctx: CanvasRenderingContext2D, fill: string, lw: number) {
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
    } else if (g > r * 1.06 && g > b * 1.24 && g > 44) {
      const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
      if (dist < 145) {
        d[i + 3] = Math.round(Math.min(1, Math.max(0, (dist - 88) / 57)) * 255);
      }
      const capG = Math.round(Math.max(r, b) * 0.88);
      if (d[i + 1] > capG) d[i + 1] = capG;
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
  return { canvas: cropped, w: cw, h: ch, aspect: cw / ch };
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
  };
  img.onerror = () => baseCache.set(key, 'error');
  img.src = IMAGE_URLS[genderKey][view];
  return null;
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
  const REF_HAIR: [number, number, number] = [100, 64, 42];
  const REF_JACKET: [number, number, number] = [188, 52, 48];
  const REF_PANTS: [number, number, number] = [51, 103, 210];

  const tint = (i: number, target: [number, number, number], ref: [number, number, number]) => {
    const refLum = ref[0] * 0.299 + ref[1] * 0.587 + ref[2] * 0.114;
    const pixLum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
    const ratio = Math.max(0.58, Math.min(1.22, pixLum / Math.max(1, refLum)));
    d[i] = Math.min(255, Math.max(0, Math.round(target[0] * ratio)));
    d[i + 1] = Math.min(255, Math.max(0, Math.round(target[1] * ratio)));
    d[i + 2] = Math.min(255, Math.max(0, Math.round(target[2] * ratio)));
  };

  // Precompute hair-candidate mask so anti-aliased ink+skin outlines (nose, chin, ears, neck) are NEVER tinted as hair!
  const isRefHairPixel = (idx: number, ny: number): boolean => {
    if (ny >= lm.backHairMaxY) return false;
    const r = d[idx];
    const g = d[idx + 1];
    const b = d[idx + 2];
    const lum = r * 0.299 + g * 0.587 + b * 0.114;
    if (d[idx + 3] < 25 || (lum < 48 && Math.max(r, g, b) < 62)) return false;
    return (
      r > 48 &&
      r < 168 &&
      g > 28 &&
      g < 122 &&
      b > 14 &&
      b < 92 &&
      r > g + 6 &&
      g >= b - 4 &&
      lum < 125
    );
  };
  const maxHairY = Math.min(base.h, Math.ceil(lm.backHairMaxY * base.h));
  const hairCand = new Uint8Array(base.w * maxHairY);
  for (let y = 0; y < maxHairY; y++) {
    const ny = y / base.h;
    for (let x = 0; x < base.w; x++) {
      if (isRefHairPixel((y * base.w + x) * 4, ny)) {
        hairCand[y * base.w + x] = 1;
      }
    }
  }
  const isSolidHair = (x: number, y: number, nx: number, ny: number): boolean => {
    if (y >= maxHairY || !hairCand[y * base.w + x]) return false;
    // Never recolor pixels inside the face interior (eyes, nose, mouth, chin) or boy's neck/collar
    if (view === 'south' && ny > lm.browY + 0.004 && nx > lm.faceL + 0.01 && nx < lm.faceR - 0.01) {
      return false;
    }
    if (view === 'east' && ny > lm.browY + 0.004 && nx > 0.62) {
      return false;
    }
    if (genderKey === 'boy' && ny > lm.chinY + 0.002 && (view === 'south' || nx > 0.34)) {
      return false;
    }
    // Count 3x3 hair-colored neighbors: 1-2px anti-aliased nose/ear/chin/neck outlines have few neighbors!
    let count = 0;
    for (let dy = -1; dy <= 1; dy++) {
      const yy = y + dy;
      if (yy < 0 || yy >= maxHairY) continue;
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const xx = x + dx;
        if (xx < 0 || xx >= base.w) continue;
        if (hairCand[yy * base.w + xx]) count++;
      }
    }
    return count >= (ny < lm.browY ? 2 : 4);
  };

  for (let y = 0; y < base.h; y++) {
    const ny = y / base.h;
    for (let x = 0; x < base.w; x++) {
      const nx = x / base.w;
      const i = (y * base.w + x) * 4;
      if (d[i + 3] < 25) continue;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      if (lum < 48 && Math.max(r, g, b) < 62) continue;

      if (isSolidHair(x, y, nx, ny)) {
        tint(i, hairRGB, REF_HAIR);
        continue;
      }
      if (
        r > 180 &&
        g > 110 &&
        g < 222 &&
        b > 60 &&
        b < 185 &&
        r - b > 38 &&
        r - g > 14 &&
        !(genderKey === 'boy' && ny > lm.shoeTopY)
      ) {
        tint(i, skinRGB, REF_SKIN);
        continue;
      }
      if (
        ny < lm.shoeTopY &&
        ny > lm.chinY - 0.025 &&
        ((r > 92 && r - g > 28 && r - b > 18) ||
          (r > 58 && r <= 96 && g < 54 && b < 48 && r - g > 18 && r - b > 14))
      ) {
        tint(i, jacketRGB, REF_JACKET);
        continue;
      }
      if (ny > lm.hemY - 0.05 && b > 105 && b - r > 30 && b > g + 10) {
        tint(i, pantsRGB, REF_PANTS);
        continue;
      }
      if (genderKey === 'boy' && ny >= lm.shoeTopY && r > 115 && r - g > 42 && r - b > 32) {
        tint(i, jacketRGB, REF_JACKET);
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

  // Clean exterior lower waves for female tied styles
  if (
    genderKey === 'girl' &&
    (app.hairStyle === 'ponytail' ||
      app.hairStyle === 'bun' ||
      app.hairStyle === 'twin_tails' ||
      app.hairStyle === 'bob')
  ) {
    const tr = ctx.getImageData(0, 0, base.w, base.h);
    const td = tr.data;
    const startY = Math.round((app.hairStyle === 'bob' ? lm.chinY + 0.045 : lm.chinY + 0.008) * base.h);
    const endY = Math.round(lm.backHairMaxY * base.h);
    const [hr, hg, hb] = hairRGB;
    for (let y = startY; y < endY; y++) {
      const ny = y / base.h;
      for (let x = 0; x < base.w; x++) {
        const nx = x / base.w;
        if (view === 'south' && ny < lm.shoulderY - 0.01 && nx > lm.faceL && nx < lm.faceR) continue;
        const i = (y * base.w + x) * 4;
        if (td[i + 3] < 40) continue;
        const dist = Math.abs(td[i] - hr) + Math.abs(td[i + 1] - hg) + Math.abs(td[i + 2] - hb);
        const isHairOrEdge = dist < 110 || (td[i] < 55 && td[i + 1] < 50 && td[i + 2] < 50);
        if (!isHairOrEdge) continue;
        if (view === 'south' && ny >= lm.chinY + 0.01 && (nx < lm.shoulderL + 0.08 || nx > lm.shoulderR - 0.08)) {
          td[i + 3] = 0;
        } else if (view === 'east' && nx < lm.earLX - 0.04 && ny >= lm.earY + 0.015) {
          td[i + 3] = 0;
        } else if (view === 'north' && app.hairStyle !== 'bob' && ny > lm.earY + 0.06) {
          td[i + 3] = 0;
        }
      }
    }
    ctx.putImageData(tr, 0, 0);
  }

  // Bake non-native bottomStyle cleanly onto the cached body (zero per-frame overhead!)
  drawBottomAdaptation(ctx, base.w, base.h, lm, genderKey, view, app, Math.max(1.8, base.w * 0.02));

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

  const [upper, uctx] = makeCanvas(w, h);
  uctx.drawImage(src, 0, 0, w, jy + 1, 0, 0, w, jy + 1);
  // Rounded cap at bottom of upper segment so bending never opens a notch
  uctx.save();
  uctx.fillStyle = capColor;
  uctx.beginPath();
  uctx.ellipse(jx, jy, rx, ry, 0, 0, Math.PI * 2);
  uctx.fill();
  uctx.strokeStyle = 'rgba(35,28,27,0.28)';
  uctx.lineWidth = Math.max(1.0, w * 0.011);
  uctx.beginPath();
  uctx.ellipse(jx, jy, rx, ry, 0, 0.25 * Math.PI, 0.75 * Math.PI);
  uctx.stroke();
  uctx.restore();

  const [lower, lctx] = makeCanvas(w, h);
  lctx.drawImage(src, 0, jy, w, h - jy, 0, jy, w, h - jy);
  // Rounded cap at top of lower segment tucked seamlessly inside joint
  lctx.save();
  lctx.fillStyle = capColor;
  lctx.beginPath();
  lctx.ellipse(jx, jy, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2);
  lctx.fill();
  lctx.restore();

  return { upper, lower };
}

function getRiggedParts(
  base: BaseSpriteData,
  genderKey: HeroGenderKey,
  view: HeroViewDir,
  app: PlayerAppearance
): RiggedParts {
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
  const hit = rigCache.get(key);
  if (hit) return hit;

  const body = getRecoloredBody(base, genderKey, view, app);
  const w = body.width;
  const h = body.height;
  const lm = LANDMARKS[genderKey][view];
  const isGirl = genderKey === 'girl';
  const hasSkirt = isGirl && bottomStyle !== 'pants';
  const legTopY = hasSkirt ? lm.skirtBotY : lm.hemY;
  const lw = Math.max(1.8, w * 0.018);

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

  if (view === 'east') {
    // Side profile: extract the REAL front arm & sleeve cleanly out of the torso
    const armPoly: Pt[] = isGirl
      ? [
          [0.37, 0.315],
          [0.575, 0.315],
          [0.64, 0.59],
          [0.665, 0.715],
          [0.41, 0.715],
          [0.38, 0.59]
        ]
      : [
          [0.215, 0.32],
          [0.535, 0.325],
          [0.56, 0.615],
          [0.555, 0.725],
          [0.215, 0.725],
          [0.2, 0.615]
        ];
    armLPivot = isGirl ? [0.475, 0.355] : [0.38, 0.365];
    elbowLPivot = isGirl ? [0.49, 0.468] : [0.385, 0.492];
    armRPivot = isGirl ? [0.55, 0.355] : [0.46, 0.365];
    elbowRPivot = isGirl ? [0.555, 0.468] : [0.455, 0.492];
    armCapRx = isGirl ? 0.095 : 0.145;
    legCapRx = isGirl ? 0.095 : 0.165;

    armL = cropClipped(body, armPoly, 0);
    // Strip any trouser/skirt pixels caught inside the lower hand bounding box (even very dark/black pants!)
    {
      const actx = armL.getContext('2d')!;
      const aw = armL.width;
      const ah = armL.height;
      const imgD = actx.getImageData(0, 0, aw, ah);
      const dd = imgD.data;
      const [sr, sg, sb] = parseHex(app.skinTone);
      const [pr, pg, pb] = parseHex(app.pantsColor);
      const [jr, jg, jb] = parseHex(app.jacketColor);
      const cuffY = Math.round(h * (isGirl ? lm.hemY + 0.014 : lm.hemY + 0.008));
      const cuffBandEnd = Math.round(cuffY + h * 0.024);
      const keep = new Uint8Array(aw * ah);

      // Pass 1: mark genuine skin fingers (and jacket cuff edge right at cuffY)
      for (let y = cuffY; y < ah; y++) {
        for (let x = 0; x < aw; x++) {
          const idx = y * aw + x;
          const i = idx * 4;
          if (dd[i + 3] === 0) continue;
          const r = dd[i];
          const g = dd[i + 1];
          const b = dd[i + 2];
          const dSkin = Math.hypot(r - sr, g - sg, b - sb);
          const dPants = Math.hypot(r - pr, g - pg, b - pb);
          const dJacket = Math.hypot(r - jr, g - jg, b - jb);
          const lum = r * 0.299 + g * 0.587 + b * 0.114;
          if (dSkin < 86 && (dSkin < dPants * 0.96 || (dSkin < 46 && lum > 34))) {
            keep[idx] = 1;
          } else if (y < cuffBandEnd && dJacket < 78 && dJacket < dPants * 0.88 && lum > 32) {
            keep[idx] = 1;
          }
        }
      }

      // Pass 2: preserve crisp dark ink outlines within 3px of kept skin/cuff pixels
      const finalKeep = new Uint8Array(keep);
      for (let y = cuffY; y < ah; y++) {
        for (let x = 0; x < aw; x++) {
          const idx = y * aw + x;
          if (keep[idx]) continue;
          const i = idx * 4;
          if (dd[i + 3] === 0) continue;
          const lum = dd[i] * 0.299 + dd[i + 1] * 0.587 + dd[i + 2] * 0.114;
          if (lum >= 64) continue;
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
        for (let x = 0; x < aw; x++) {
          const idx = y * aw + x;
          if (!finalKeep[idx]) {
            dd[idx * 4 + 3] = 0;
          }
        }
      }
      actx.putImageData(imgD, 0, 0);
    }
    // Shaded far arm clone (ONLY drawn behind torso -> EXACTLY 2 arms total!)
    const [armRCanvas, armRctx] = makeCanvas(armL.width, armL.height);
    armRctx.drawImage(armL, 0, 0);
    armRctx.save();
    armRctx.globalCompositeOperation = 'source-atop';
    armRctx.fillStyle = 'rgba(14,10,20,0.28)';
    armRctx.fillRect(0, 0, armRCanvas.width, armRCanvas.height);
    armRctx.restore();
    armR = armRCanvas;

    // Torso slice (neckCutY .. hemY) with interior gap seamlessly filled with jacket color
    const [tc, tctx] = makeCanvas(w, h);
    const ty0 = Math.floor(h * lm.neckCutY);
    const ty1 = Math.ceil(h * lm.hemY) + 2;
    tctx.drawImage(body, 0, ty0, w, ty1 - ty0, 0, ty0, w, ty1 - ty0);
    // Paint solid jacket inside the extracted arm slot so swinging leaves ZERO hole/ghost outline!
    tctx.save();
    tctx.beginPath();
    if (isGirl) {
      tctx.rect(w * 0.36, h * 0.33, w * 0.24, h * (lm.hemY - 0.33));
    } else {
      tctx.rect(w * 0.205, h * 0.335, w * 0.34, h * (lm.hemY - 0.335));
    }
    tctx.clip();
    tctx.globalCompositeOperation = 'source-atop';
    tctx.fillStyle = app.jacketColor;
    tctx.fillRect(0, ty0, w, ty1 - ty0);
    // Subtle dark vertical garment fold for depth
    tctx.strokeStyle = shadeHex(app.jacketColor, 0.78);
    tctx.lineWidth = lw * 0.9;
    tctx.beginPath();
    tctx.moveTo(w * (isGirl ? 0.52 : 0.44), h * 0.35);
    tctx.lineTo(w * (isGirl ? 0.5 : 0.41), h * (lm.hemY - 0.01));
    tctx.stroke();
    tctx.restore();
    torso = tc;

    // Idle lower body (untouched original standing pose below hemY, hand pixels removed)
    const [li, lictx] = makeCanvas(w, h);
    const ly0 = Math.floor(h * lm.hemY);
    lictx.drawImage(body, 0, ly0, w, h - ly0, 0, ly0, w, h - ly0);
    // Patch the tiny hanging hand area on pants/skirt so arms can sway even when idle!
    lictx.save();
    lictx.globalCompositeOperation = 'source-atop';
    lictx.fillStyle = app.pantsColor;
    if (isGirl) {
      lictx.fillRect(w * 0.4, h * lm.hemY, w * 0.25, h * (0.72 - lm.hemY));
      if (hasSkirt) {
        lictx.strokeStyle = '#231c1b';
        lictx.lineWidth = lw * 0.75;
        for (const px of [0.46, 0.55]) {
          lictx.beginPath();
          lictx.moveTo(w * px, h * lm.hemY);
          lictx.lineTo(w * (px + 0.012), h * 0.725);
          lictx.stroke();
        }
      }
    } else {
      lictx.fillRect(w * 0.21, h * lm.hemY, w * 0.36, h * (0.735 - lm.hemY));
    }
    lictx.restore();
    legsIdle = li;

    if (hasSkirt) {
      // Separate girl skirt band (hemY .. skirtBotY) with hanging hand patched
      const [sc, sctx] = makeCanvas(w, h);
      const sy0 = Math.floor(h * lm.hemY);
      const sy1 = Math.ceil(h * lm.skirtBotY) + 3;
      sctx.drawImage(legsIdle, 0, sy0, w, sy1 - sy0, 0, sy0, w, sy1 - sy0);
      skirt = sc;
    }

    // Extract single clean front leg + shoe for walking stride (ZERO extra far-toe sliver!)
    const frontLegPoly: Pt[] = isGirl
      ? [
          [0.41, legTopY - 0.01],
          [0.7, legTopY - 0.01],
          [0.69, 0.92],
          [0.76, 0.94],
          [0.82, 0.96],
          [0.82, 1.0],
          [0.4, 1.0]
        ]
      : [
          [0.2, legTopY - 0.01],
          [0.63, legTopY - 0.01],
          [0.59, 0.91],
          [0.68, 0.93],
          [0.78, 0.956],
          [0.79, 1.0],
          [0.2, 1.0]
        ];
    legLPivot = isGirl ? [0.555, legTopY] : [0.43, legTopY + 0.008];
    kneeLPivot = isGirl ? [0.56, 0.855] : [0.42, 0.785];
    legRPivot = isGirl ? [0.575, legTopY] : [0.45, legTopY + 0.008];
    kneeRPivot = isGirl ? [0.57, 0.855] : [0.44, 0.785];
    legL = cropClipped(legsIdle, frontLegPoly, 0);
    legR = cropClipped(legsIdle, frontLegPoly, 0.25);

    // Paint clean leg top cap so swinging doesn't leave a sharp cut corner
    const capCol = isGirl && hasSkirt ? app.skinTone : app.pantsColor;
    for (const lg of [legL, legR]) {
      const lctx = lg.getContext('2d')!;
      lctx.save();
      lctx.beginPath();
      lctx.ellipse(
        w * legLPivot[0],
        h * legTopY,
        w * (isGirl ? 0.11 : 0.19),
        h * 0.018,
        0,
        0,
        Math.PI * 2
      );
      lctx.fillStyle = lg === legR ? shadeHex(capCol, 0.78) : capCol;
      lctx.fill();
      lctx.restore();
    }
  } else {
    // FRONT / BACK (south / north): BOTH real arms & BOTH real legs sit cleanly separated!
    const armPolyL: Pt[] = isGirl
      ? view === 'south'
        ? [
            [0.0, 0.34],
            [0.215, 0.33],
            [0.235, 0.42],
            [0.18, 0.565],
            [0.165, 0.72],
            [0.0, 0.72]
          ]
        : [
            [0.0, 0.34],
            [0.195, 0.33],
            [0.225, 0.43],
            [0.175, 0.58],
            [0.17, 0.72],
            [0.0, 0.72]
          ]
      : view === 'south'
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
    armLPivot = isGirl
      ? view === 'south'
        ? [0.225, 0.35]
        : [0.19, 0.365]
      : view === 'south'
      ? [0.225, 0.345]
      : [0.21, 0.345];
    elbowLPivot = isGirl
      ? view === 'south'
        ? [0.135, 0.468]
        : [0.12, 0.478]
      : view === 'south'
      ? [0.13, 0.465]
      : [0.125, 0.468];
    armRPivot = [1 - armLPivot[0], armLPivot[1]];
    elbowRPivot = [1 - elbowLPivot[0], elbowLPivot[1]];
    armCapRx = 0.068;
    legCapRx = isGirl ? 0.065 : 0.095;

    armL = cropClipped(body, armPolyL, 0);
    armR = cropClipped(body, armPolyR, 0);

    // Torso slice with arms REMOVED (zero duplicate arms!) + tiny jacket shoulder caps under pivots
    const [tc, tctx] = makeCanvas(w, h);
    const ty0 = Math.floor(h * lm.neckCutY);
    const ty1 = Math.ceil(h * lm.hemY) + 2;
    tctx.drawImage(body, 0, ty0, w, ty1 - ty0, 0, ty0, w, ty1 - ty0);
    erasePoly(tctx, armPolyL, w, h);
    erasePoly(tctx, armPolyR, w, h);
    // Tuck subtle rounded shoulder sockets BEHIND where the arms pivot so outward swing shows zero gap
    tctx.save();
    tctx.globalCompositeOperation = 'destination-over';
    tctx.fillStyle = app.jacketColor;
    for (const piv of [armLPivot, armRPivot]) {
      tctx.beginPath();
      tctx.arc(w * piv[0], h * piv[1], w * 0.085, 0, Math.PI * 2);
      tctx.fill();
    }
    tctx.restore();
    torso = tc;

    // Lower body with hanging hands REMOVED!
    const [li, lictx] = makeCanvas(w, h);
    const ly0 = Math.floor(h * lm.hemY);
    lictx.drawImage(body, 0, ly0, w, h - ly0, 0, ly0, w, h - ly0);
    erasePoly(lictx, armPolyL, w, h);
    erasePoly(lictx, armPolyR, w, h);
    legsIdle = li;

    if (hasSkirt) {
      const [sc, sctx] = makeCanvas(w, h);
      const sy0 = Math.floor(h * lm.hemY);
      const sy1 = Math.ceil(h * lm.skirtBotY) + 3;
      sctx.drawImage(legsIdle, 0, sy0, w, sy1 - sy0, 0, sy0, w, sy1 - sy0);
      skirt = sc;
    }

    // Split legs cleanly down exact center (x = 0.50) below legTopY!
    const lyStart = Math.floor(h * legTopY);
    const midX = Math.round(w * 0.5);
    const [lL, lLctx] = makeCanvas(w, h);
    lLctx.drawImage(legsIdle, 0, lyStart, midX, h - lyStart, 0, lyStart, midX, h - lyStart);
    const [lR, lRctx] = makeCanvas(w, h);
    lRctx.drawImage(legsIdle, midX, lyStart, w - midX, h - lyStart, midX, lyStart, w - midX, h - lyStart);
    legL = lL;
    legR = lR;
    legLPivot = isGirl ? [0.34, legTopY] : [0.32, legTopY];
    kneeLPivot = isGirl ? [0.34, 0.845] : [0.33, 0.785];
    legRPivot = isGirl ? [0.66, legTopY] : [0.68, legTopY];
    kneeRPivot = isGirl ? [0.66, 0.845] : [0.67, 0.785];
  }

  // Split every extracted arm & leg into true 2-bone upper + lower segments with rounded joint caps!
  const armCap = app.jacketColor;
  const armCapDark = shadeHex(armCap, view === 'east' ? 0.72 : 1.0);
  const legCap = isGirl && hasSkirt ? app.skinTone : app.pantsColor;
  const legCapDark = shadeHex(legCap, view === 'east' ? 0.75 : 1.0);

  const aL = splitLimbAtJoint(armL, elbowLPivot, armCapRx, armCapRy, armCap);
  const aR = splitLimbAtJoint(armR, elbowRPivot, armCapRx, armCapRy, armCapDark);
  const lL = splitLimbAtJoint(legL, kneeLPivot, legCapRx, legCapRy, legCap);
  const lR = splitLimbAtJoint(legR, kneeRPivot, legCapRx, legCapRy, legCapDark);

  const parts: RiggedParts = {
    w,
    h,
    head,
    torso,
    skirt,
    upperArmL: aL.upper,
    forearmL: aL.lower,
    upperArmR: aR.upper,
    forearmR: aR.lower,
    thighL: lL.upper,
    calfL: lL.lower,
    thighR: lR.upper,
    calfR: lR.lower,
    legsIdle,
    armLPivot,
    elbowLPivot,
    armRPivot,
    elbowRPivot,
    legLPivot,
    kneeLPivot,
    legRPivot,
    kneeRPivot,
    legTopY,
    skirtPivotY: lm.hemY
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
  }
  if (!isHooded && app.hairStyle === 'ponytail' && view === 'east') {
    const px = w * (lm.earLX - 0.18);
    const py = h * (hasCrownHat ? 0.145 : 0.1);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px - w * 0.36, py - h * 0.01, px - w * 0.3, py + h * 0.24);
    ctx.quadraticCurveTo(px - w * 0.12, py + h * 0.2, px - w * 0.04, py + h * 0.05);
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
      if (view === 'south') {
        ctx.beginPath();
        ctx.moveTo(w * (lm.faceL + 0.015), h * (lm.mouthY - 0.012));
        ctx.quadraticCurveTo(w * lm.headCx, h * (lm.chinY + 0.024), w * (lm.faceR - 0.015), h * (lm.mouthY - 0.012));
        ctx.quadraticCurveTo(w * lm.headCx, h * (lm.mouthY + 0.022), w * (lm.faceL + 0.015), h * (lm.mouthY - 0.012));
        ctx.closePath();
        ctx.fillStyle = hairSh;
        ctx.globalAlpha = 0.88;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = INK;
        ctx.lineWidth = lw * 0.78;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(w * lm.mouthX, h * (lm.mouthY - 0.01), w * 0.145, h * 0.011, 0, Math.PI * 0.9, Math.PI * 2.1);
        inkFill(ctx, hair, lw * 0.8);
      } else {
        ctx.beginPath();
        ctx.moveTo(w * (lm.earLX + 0.08), h * (lm.mouthY - 0.008));
        ctx.quadraticCurveTo(w * (lm.mouthX + 0.05), h * (lm.chinY + 0.02), w * (lm.mouthX + 0.09), h * (lm.mouthY - 0.01));
        ctx.lineTo(w * (lm.earLX + 0.14), h * (lm.mouthY + 0.014));
        ctx.closePath();
        ctx.fillStyle = hairSh;
        ctx.globalAlpha = 0.88;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = INK;
        ctx.lineWidth = lw * 0.78;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(w * (lm.mouthX + 0.055), h * (lm.mouthY - 0.011), w * 0.095, h * 0.01, 0.08, 0, Math.PI * 2);
        inkFill(ctx, hair, lw * 0.8);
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
    const j = app.jacketColor;
    const jSh = shadeHex(j, 0.74);
    if (view === 'north') {
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.135, w * 0.45, h * 0.155, 0, 0, Math.PI * 2);
      inkFill(ctx, j, lw);
      ctx.strokeStyle = jSh;
      ctx.lineWidth = lw;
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
      inkFill(ctx, j, lw);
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
      ctx.fillStyle = j;
      ctx.fill('evenodd');
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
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
      ctx.strokeStyle = colSh;
      ctx.lineWidth = lw * 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.25, h * (lm.shoulderY + 0.01));
      ctx.lineTo(w * 0.74, h * (lm.hemY + 0.01));
      ctx.stroke();
      roundRectPath(ctx, w * 0.72, h * (lm.hemY - 0.01), w * 0.21, h * (bagStyle === 'tote' ? 0.14 : 0.105), w * 0.04);
      inkFill(ctx, col, lw);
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
      ctx.strokeStyle = colSh;
      ctx.lineWidth = lw * 1.8;
      ctx.beginPath();
      ctx.moveTo(w * lm.torsoCx, h * (lm.shoulderY + 0.01));
      ctx.lineTo(px + pw * 0.5, py);
      ctx.stroke();
      roundRectPath(ctx, px, py, pw, ph, w * 0.04);
      inkFill(ctx, col, lw);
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

function getLightingTint(lighting: LightingOpts): { color: string; alpha: number } | null {
  if (!lighting.applyWorldLighting) return null;
  const mins = lighting.gameMinutes ?? START_GAME_MINUTES;
  const hr = (((mins % 1440) + 1440) % 1440) / 60;
  const theme = lighting.rimTheme || 'panel';
  if (theme === 'panel') {
    if (hr >= 20 || hr < 5) return { color: '#24304c', alpha: 0.24 };
    if (hr >= 17) return { color: '#6b3e26', alpha: 0.14 };
    if (hr < 8) return { color: '#8f6b47', alpha: 0.12 };
    return { color: '#334155', alpha: 0.08 };
  }
  if (hr >= 20 || hr < 5) return { color: '#1b2845', alpha: 0.28 };
  if (hr >= 17 || hr < 7.5) return { color: '#d97706', alpha: 0.11 };
  return null;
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
  lighting: LightingOpts = {}
): boolean {
  const genderKey: HeroGenderKey = app.gender === 'lány' ? 'girl' : 'boy';
  const { view, flipX } = resolveView(dir8);
  const base = ensureBaseLoaded(genderKey, view);
  if (!base) return false;

  const body = getRecoloredBody(base, genderKey, view, app);
  const lm = LANDMARKS[genderKey][view];
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.clearRect(0, 0, W, H);

  const archScale =
    app.faceArchetype === 'slim'
      ? 0.94
      : app.faceArchetype === 'square'
      ? 1.05
      : app.faceArchetype === 'round'
      ? 1.03
      : 1.0;

  // BUST (Bathroom Mirror Closeup)
  if (mode === 'bust') {
    const targetH = H * 1.54;
    const targetW = targetH * base.aspect * archScale;
    const dx = (W - targetW) * 0.5;
    const br = Math.sin(t * 2.1);
    const dy = H * 0.14 + br * H * 0.005;
    const lw = Math.max(1.8, targetW * 0.015);
    const neckPx = targetW * lm.headCx;
    const neckPy = targetH * lm.neckCutY;
    const srcNeck = Math.round(body.height * lm.neckCutY);

    ctx.save();
    ctx.translate(dx, dy);
    // 1) Behind-hair MUST render FIRST (behind torso & clothes — NEVER over chest/shirt/suspenders!)
    const headTilt = Math.sin(t * 0.85) * 0.025;
    ctx.save();
    ctx.translate(neckPx, neckPy);
    ctx.rotate(headTilt);
    ctx.translate(-neckPx, -neckPy);
    drawBehindHair(ctx, targetW, targetH, lm, genderKey, 'south', app, lw);
    ctx.restore();
    // 2) Torso & bag
    ctx.drawImage(body, 0, srcNeck, body.width, body.height - srcNeck, 0, neckPy, targetW, targetH - neckPy);
    drawTorsoBag(ctx, targetW, targetH, lm, genderKey, 'south', app, lw);
    // 3) Head tilting gently on neck pivot + front accessories
    ctx.translate(neckPx, neckPy);
    ctx.rotate(headTilt);
    ctx.translate(-neckPx, -neckPy);
    ctx.drawImage(body, 0, 0, body.width, srcNeck + 2, 0, 0, targetW, neckPy + 2);
    drawHeadFrontAccessories(ctx, targetW, targetH, lm, genderKey, 'south', app, t, lw);
    ctx.restore();
    return true;
  }

  // FULL BODY — Articulated Authentic Bob's Burgers Paper-Doll Rig (EXACTLY 1 Head, 1 Torso, 2 Arms, 2 Legs!)
  const rig = getRiggedParts(base, genderKey, view, app);
  const groundY = H * 0.94;
  const drawH = H * 0.86;
  const drawW = drawH * base.aspect * archScale;
  const lw = Math.max(1.5, drawW * 0.018);

  const br = Math.sin(t * 2.2);
  // Ground-locked upright stroll tempo: 0.34s/step (2.93 steps/s) matches stride & footstep audio 1:1!
  const walkP = t * 9.2;
  const sinW = Math.sin(walkP);
  const absW = Math.abs(sinW);

  // Dynamic grounded 2-layer ellipse shadow (widens slightly across wide V-stride, zero shadowBlur!)
  if (!hideGroundShadow) {
    const pulse = isMoving ? 1 + absW * 0.14 : 1 - br * 0.02;
    const rx = Math.max(16, drawW * 0.44 * pulse);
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

  // Exact planted-foot hip drop: legLen*(1-cos(0.36)) ≈ 0.023*drawH keeps stance foot glued to groundY!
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
    ctx.drawImage(img, 0, 0, drawW, drawH);
    ctx.restore();
  };

  ctx.save();
  ctx.translate(W * 0.5, groundY);
  if (flipX) ctx.scale(-1, 1);
  ctx.rotate(bodyTilt);
  ctx.scale(breathX, breathY);
  ctx.translate(-drawW * 0.5, -drawH + bob);

  // Back-of-torso side backpack stays pinned to torso
  drawBehindBag(ctx, drawW, drawH, lm, genderKey, view, app, lw);

  // Back hair swings smoothly with head + lagged inertia
  ctx.save();
  ctx.translate(neckPx, neckPy + headDy);
  ctx.rotate(headRot + hairSway);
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
    ctx.drawImage(upper, 0, 0, drawW, drawH);
    // Child segment rotates around elbow / knee locked inside parent matrix!
    ctx.translate(jpx, jpy);
    if (jointRot !== 0) ctx.rotate(jointRot);
    if (lowerSx !== 1 || lowerSy !== 1) ctx.scale(lowerSx, lowerSy);
    ctx.translate(-jpx, -jpy);
    ctx.drawImage(lower, 0, 0, drawW, drawH);
    ctx.restore();
  };

  if (view === 'east') {
    // Ground-locked upright 2-bone side-profile walk (2.93 steps/s * 0.254*drawH = 0.744*drawH/s!)
    const armSwingF = isMoving ? sinW * 0.3 : Math.sin(t * 2.2 - 0.45) * 0.028;
    const armSwingB = isMoving ? -sinW * 0.3 : -Math.sin(t * 2.2 - 0.45) * 0.025;
    // Relaxed pendulum curve — gentle forward elbow bend, NO stiff jogging L-arms!
    const elbowBendF = isMoving
      ? -0.05 - Math.max(0, -armSwingF) * 0.46
      : -0.05;
    const elbowBendB = isMoving
      ? -0.05 - Math.max(0, -armSwingB) * 0.46
      : -0.05;

    const legSwing = isMoving ? sinW * 0.36 : 0;
    // Knee bends smoothly ONLY while passing back->front; straightens to 0 at heel-strike & weight-bearing stance!
    const kneeBendF = isMoving ? Math.max(0, Math.cos(walkP + 0.18)) * 0.34 : 0;
    const kneeBendB = isMoving ? Math.max(0, Math.cos(walkP + Math.PI + 0.18)) * 0.34 : 0;

    // 1) Far 2-bone arm (shaded, opposite phase -> EXACTLY 2 arms total!)
    drawTwoBone(
      rig.upperArmR,
      rig.forearmR,
      rig.armRPivot,
      rig.elbowRPivot,
      armSwingB,
      elbowBendB
    );

    // 2) Legs (idle = untouched standing pair | walk = grounded natural 2-bone stroll!)
    if (!isMoving) {
      ctx.drawImage(rig.legsIdle, 0, 0, drawW, drawH);
    } else {
      drawTwoBone(
        rig.thighR,
        rig.calfR,
        rig.legRPivot,
        rig.kneeRPivot,
        legSwing,
        kneeBendB
      );
      drawTwoBone(
        rig.thighL,
        rig.calfL,
        rig.legLPivot,
        rig.kneeLPivot,
        -legSwing,
        kneeBendF
      );
    }

    // 3) Torso (arm slot seamlessly filled -> zero hole, zero duplicate arm!)
    ctx.drawImage(rig.torso, 0, 0, drawW, drawH);

    // Skirt sways subtly over the bending legs while walking
    if (rig.skirt && isMoving) {
      drawPartPivot(rig.skirt, [0.55, rig.skirtPivotY], -sinW * 0.06);
    }
    drawTorsoBag(ctx, drawW, drawH, lm, genderKey, view, app, lw);

    // 4) Head + all accessories
    ctx.save();
    ctx.translate(neckPx, neckPy + headDy);
    ctx.rotate(headRot);
    ctx.translate(-neckPx, -neckPy);
    ctx.drawImage(rig.head, 0, 0, drawW, drawH);
    drawHeadFrontAccessories(ctx, drawW, drawH, lm, genderKey, view, app, t, lw);
    ctx.restore();

    // 5) Real front 2-bone arm (elbow bends forward dynamically!)
    drawTwoBone(
      rig.upperArmL,
      rig.forearmL,
      rig.armLPivot,
      rig.elbowLPivot,
      armSwingF,
      elbowBendF
    );
  } else {
    // FRONT / BACK (south / north) — 2-bone foreshortened elbow & knee bending!
    const armPumpL = isMoving ? Math.max(0, sinW) : 0;
    const armPumpR = isMoving ? Math.max(0, -sinW) : 0;
    const armRotL = isMoving
      ? -armPumpL * 0.1
      : -Math.sin(t * 2.4 - 0.5) * 0.028 - 0.01;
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
    ctx.drawImage(rig.torso, 0, 0, drawW, drawH);
    drawTorsoBag(ctx, drawW, drawH, lm, genderKey, view, app, lw);

    // 4) Left & right 2-bone arms with bending elbows!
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
    ctx.translate(-neckPx, -neckPy);
    ctx.drawImage(rig.head, 0, 0, drawW, drawH);
    drawHeadFrontAccessories(ctx, drawW, drawH, lm, genderKey, view, app, t, lw);
    ctx.restore();
  }

  ctx.restore(); // root

  const tint = getLightingTint(lighting);
  if (tint) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = tint.alpha;
    ctx.fillStyle = tint.color;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  return true;
}
