import React, { useEffect, useRef } from 'react';
import { ZoneId } from '../types/game';
import { getTimeBucket, getTrafikOpenStatus, getZugkocsmaOpenStatus } from '../data/worldEncounters';
import { BEDROOM_WINDOW_DAY_IMG, ZONE_LIGHTING } from '../utils/hdAssets';
import { getSpritePoseKey } from '../utils/spriteCache';
import {
  DEFAULT_SEASON,
  START_GAME_MINUTES,
  STATIC_LIGHT_OCCLUDERS,
  SeasonId,
  TimeOfDayLighting,
  ZONE_WINDOWS,
  ZoneWindowSpec,
  getTimeOfDayLighting,
  rgbCss
} from '../utils/timeOfDay';
import { getWeatherCelestialLightScale, normalizeWeatherId } from '../utils/weather';
import { MAP_REF_H, MAP_REF_W, WORLD_OCCLUDERS } from '../utils/worldOccluders';

type LayerMode = 'gi_color' | 'gi_bounce' | 'backdrop' | 'beams_back' | 'foreground' | 'beams' | 'both';
type ThemeId = 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  color: string;
}

interface BurstEffect {
  xPct: number;
  yPct: number;
  color: string;
  birth: number;
  duration: number;
  sparks: { angle: number; speed: number; size: number }[];
}

export interface OccluderBox {
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
  spriteCanvas?: HTMLCanvasElement;
  zOrder?: number;
  domIndex?: number;
}

interface AtmosphericLightingCanvasProps {
  theme: ThemeId;
  zoneId?: ZoneId;
  gameMinutes?: number;
  season?: SeasonId;
  weatherId?: string | null;
  playerLightPct?: { x: number; y: number } | null;
  playerTargetRef?: React.RefObject<HTMLElement | null>;
  npcTargetsRef?: React.RefObject<Record<string, HTMLElement | null>>;
  dynamicLights?: { xPct: number; yPct: number; radius: number; color: string; intensity: number; scaleY?: number }[];
  disableDefaultLamps?: boolean;
  zIndexOverride?: number;
  burstTrigger?: { id: number; xPct: number; yPct: number; color: string } | null;
  layer?: LayerMode;
  className?: string;
}

interface CleanSilhouette {
  upright: HTMLCanvasElement;
  flipped: HTMLCanvasElement;
  sw: number;
  sh: number;
  footPxY: number;
  headPxY: number;
  bodyPxH: number;
}

interface SilhouetteBuffers {
  read: HTMLCanvasElement;
  upright: HTMLCanvasElement;
  flipped: HTMLCanvasElement;
  upImg: ImageData | null;
  flImg: ImageData | null;
  lastPoseKey: string | null;
  lastExtractTime: number;
  lastResult: CleanSilhouette | null;
}

interface SharedFrameCtx {
  entities: OccluderBox[] | null;
  tod: TimeOfDayLighting | null;
  giShadowBase: string | null;
}

interface RegisteredRenderer {
  order: number;
  canvas: HTMLCanvasElement;
  getTargets: () => {
    playerEl: HTMLElement | null;
    npcMap: Record<string, HTMLElement | null> | null;
  };
  getTime: () => { minutes: number; season: SeasonId };
  getWeather: () => string | null | undefined;
  render: (now: number, shared: SharedFrameCtx | null) => void;
}

const SILHOUETTE_ALPHA_THRESHOLD = 210;
const SEASONAL_WINDOW_SCALE = 0.5;
const DAY_SRC_PANES = [
  { sx: 10, sy: 6, sw: 338, sh: 836 },
  { sx: 454, sy: 6, sw: 356, sh: 836 },
  { sx: 918, sy: 6, sw: 336, sh: 836 }
];
const DEFAULT_PANES = [
  { x: 0, w: 0.315 },
  { x: 0.342, w: 0.316 },
  { x: 0.685, w: 0.315 }
];

const LAYER_STYLES: Partial<Record<LayerMode, React.CSSProperties>> = {
  gi_bounce: { mixBlendMode: 'screen', opacity: 0.72, zIndex: 1212 },
  gi_color: { opacity: 0.14, zIndex: 1210 },
  beams: { mixBlendMode: 'screen', opacity: 0.88, zIndex: 1205 },
  beams_back: { mixBlendMode: 'screen', opacity: 0.92, zIndex: 4 }
};

const DUST_PALETTES: Record<string, string[]> = {
  indoor_dust: ['255, 232, 186', '226, 234, 244', '255, 206, 130'],
  city_dust: ['255, 224, 150', '255, 245, 210', '148, 210, 255'],
  steam_embers: ['255, 175, 85', '255, 120, 45', '220, 228, 240'],
  golden_embers: ['255, 200, 90', '255, 130, 35', '255, 240, 170'],
  fireflies: ['185, 255, 230', '255, 235, 120', '110, 231, 255']
};

const WEATHER_PALETTES: Record<SeasonId, string[]> = {
  spring: ['252, 200, 224', '255, 232, 240', '244, 168, 202'],
  summer: ['255, 242, 186', '255, 250, 224', '224, 248, 210'],
  autumn: ['234, 128, 44', '212, 82, 36', '244, 182, 62', '172, 64, 42'],
  winter: ['238, 246, 255', '216, 234, 255', '255, 255, 255']
};

const SHARED_SILHOUETTE_CACHE = new WeakMap<HTMLCanvasElement, SilhouetteBuffers>();
const INNER_CANVAS_CACHE = new WeakMap<HTMLElement, HTMLCanvasElement>();
const GLOW_SPRITE_CACHE = new Map<string, HTMLCanvasElement>();
const SEASONAL_WINDOW_CACHE = new Map<SeasonId, HTMLCanvasElement>();
const activeRenderers = new Set<RegisteredRenderer>();

let lastLightingFlushNow = -9999;
let sharedRafId = 0;
const IDLE_FRAME_INTERVAL_MS = 50; // ~20fps shared ambient & shadow sync when standing still
const MIN_MOVE_FLUSH_INTERVAL_MS = 25; // ~40fps smooth shadow tracking while walking

function tickSharedLighting(now: number): void {
  if (activeRenderers.size === 0) {
    sharedRafId = 0;
    return;
  }
  if (!document.hidden && now - lastLightingFlushNow >= IDLE_FRAME_INTERVAL_MS) {
    flushCharacterLighting(now);
  }
  sharedRafId = requestAnimationFrame(tickSharedLighting);
}

function ensureSharedLightingLoop(): void {
  if (sharedRafId === 0 && activeRenderers.size > 0) {
    sharedRafId = requestAnimationFrame(tickSharedLighting);
  }
}

let cachedDayImg: HTMLImageElement | null = null;
let cachedShaftAlpha: HTMLCanvasElement | null = null;
let cachedPatchAlpha: HTMLCanvasElement | null = null;
let cachedTintedShaft: HTMLCanvasElement | null = null;
let cachedTintedShaftKey = '';
let cachedTintedPatch: HTMLCanvasElement | null = null;
let cachedTintedPatchKey = '';
let cachedVigCanvas: HTMLCanvasElement | null = null;
let cachedVigKey = '';

const makeCanvas = (w: number, h: number): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, w);
  c.height = Math.max(1, h);
  return c;
};

const ensureSize = (c: HTMLCanvasElement, w: number, h: number) => {
  const tw = Math.max(1, Math.ceil(w));
  const th = Math.max(1, Math.ceil(h));
  if (c.width < tw || c.height < th) {
    c.width = Math.max(c.width, tw + 16);
    c.height = Math.max(c.height, th + 16);
  }
};

const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - e0) / Math.max(0.0001, e1 - e0)));
  return t * t * (3 - 2 * t);
};

const mixRgb = (
  a: { r: number; g: number; b: number },
  b: { r: number; g: number; b: number },
  t: number
) => {
  const k = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k)
  };
};

const hash2d = (x: number, y: number): number => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >> 13)) | 0;
  return ((Math.imul(n, 1274126177) ^ (Math.imul(n, 1274126177) >> 16)) >>> 0) / 4294967295;
};

const clamp255 = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

function getGlowSprite(colorCsv: string, size: 24 | 64 = 24): HTMLCanvasElement {
  const key = `${size}|${colorCsv}`;
  const hit = GLOW_SPRITE_CACHE.get(key);
  if (hit) return hit;
  if (GLOW_SPRITE_CACHE.size > 48) GLOW_SPRITE_CACHE.clear();
  const c = makeCanvas(size, size);
  const gctx = c.getContext('2d');
  if (gctx) {
    const r = size / 2;
    const g = gctx.createRadialGradient(r, r, size === 64 ? 1 : 0.4, r, r, r);
    g.addColorStop(0, `rgba(${colorCsv}, 1)`);
    g.addColorStop(size === 64 ? 0.45 : 0.38, `rgba(${colorCsv}, ${size === 64 ? 0.35 : 0.46})`);
    g.addColorStop(1, `rgba(${colorCsv}, 0)`);
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, size, size);
  }
  GLOW_SPRITE_CACHE.set(key, c);
  return c;
}

/**
 * Warm tungsten light spilling out of the open right-side garage #4 doorway (night pawnshop, 22:00–05:00)
 * onto the concrete apron, asphalt, and open door leaf. Coordinates match panel_garages_alley_1376.jpg.
 */
function drawGarage4NightSpill(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  prefersReduced: boolean
): void {
  const flicker = prefersReduced
    ? 1
    : 0.95 + Math.sin(t * 2.7) * 0.035 + (Math.sin(t * 15.1) > 0.95 ? -0.05 : 0);

  const px = (nx: number) => nx * w;
  const py = (ny: number) => ny * h;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 1. Interior doorway warm tungsten glow (keeps shelves & tires readable behind warm air)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(px(0.7238), py(0.4349));
  ctx.lineTo(px(0.7558), py(0.4193));
  ctx.lineTo(px(0.7558), py(0.6615));
  ctx.lineTo(px(0.7238), py(0.6458));
  ctx.closePath();
  ctx.clip();

  const innerGrad = ctx.createLinearGradient(px(0.755), py(0.425), px(0.724), py(0.655));
  innerGrad.addColorStop(0, `rgba(255, 222, 146, ${(0.56 * flicker).toFixed(3)})`);
  innerGrad.addColorStop(0.42, `rgba(255, 180, 84, ${(0.44 * flicker).toFixed(3)})`);
  innerGrad.addColorStop(0.78, `rgba(242, 146, 58, ${(0.28 * flicker).toFixed(3)})`);
  innerGrad.addColorStop(1, `rgba(224, 122, 42, ${(0.18 * flicker).toFixed(3)})`);
  ctx.fillStyle = innerGrad;
  ctx.fillRect(px(0.722), py(0.418), px(0.036), py(0.246));

  // Warm bulb hotspot peeking from deeper inside the ceiling
  const bulbR = Math.max(24, w * 0.042);
  ctx.globalAlpha = 0.62 * flicker;
  ctx.drawImage(getGlowSprite('255, 232, 168', 64), px(0.744) - bulbR, py(0.468) - bulbR, bulbR * 2, bulbR * 2);
  ctx.restore();

  // 2. Ground spill trapezoid stretching from threshold across concrete apron onto asphalt
  const floorGrad = ctx.createLinearGradient(px(0.744), py(0.646), px(0.628), py(0.785));
  floorGrad.addColorStop(0, `rgba(255, 204, 114, ${(0.46 * flicker).toFixed(3)})`);
  floorGrad.addColorStop(0.32, `rgba(255, 174, 82, ${(0.28 * flicker).toFixed(3)})`);
  floorGrad.addColorStop(0.68, `rgba(242, 142, 56, ${(0.11 * flicker).toFixed(3)})`);
  floorGrad.addColorStop(1, 'rgba(235, 128, 46, 0)');
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.moveTo(px(0.7235), py(0.6455));
  ctx.lineTo(px(0.7575), py(0.6625));
  ctx.lineTo(px(0.728), py(0.748));
  ctx.lineTo(px(0.678), py(0.808));
  ctx.lineTo(px(0.578), py(0.752));
  ctx.lineTo(px(0.648), py(0.692));
  ctx.closePath();
  ctx.fill();

  // 3. Soft volumetric mist wedge drifting out of the upper doorway into the night air
  const beamGrad = ctx.createLinearGradient(px(0.748), py(0.51), px(0.635), py(0.62));
  beamGrad.addColorStop(0, `rgba(255, 198, 108, ${(0.22 * flicker).toFixed(3)})`);
  beamGrad.addColorStop(0.5, `rgba(255, 168, 76, ${(0.09 * flicker).toFixed(3)})`);
  beamGrad.addColorStop(1, 'rgba(255, 150, 62, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(px(0.7238), py(0.4349));
  ctx.lineTo(px(0.7558), py(0.4193));
  ctx.lineTo(px(0.7558), py(0.6615));
  ctx.lineTo(px(0.668), py(0.728));
  ctx.lineTo(px(0.622), py(0.585));
  ctx.closePath();
  ctx.fill();

  // 4. Warm bounce graze on inner edge of open left door wing & closed right jamb
  const doorGraze = ctx.createLinearGradient(px(0.724), py(0.52), px(0.688), py(0.52));
  doorGraze.addColorStop(0, `rgba(255, 194, 102, ${(0.26 * flicker).toFixed(3)})`);
  doorGraze.addColorStop(0.55, `rgba(255, 168, 76, ${(0.08 * flicker).toFixed(3)})`);
  doorGraze.addColorStop(1, 'rgba(255, 158, 68, 0)');
  ctx.fillStyle = doorGraze;
  ctx.beginPath();
  ctx.moveTo(px(0.684), py(0.425));
  ctx.lineTo(px(0.7238), py(0.4349));
  ctx.lineTo(px(0.7238), py(0.6458));
  ctx.lineTo(px(0.684), py(0.6615));
  ctx.closePath();
  ctx.fill();

  const jambGraze = ctx.createLinearGradient(px(0.7558), py(0.52), px(0.774), py(0.52));
  jambGraze.addColorStop(0, `rgba(255, 206, 120, ${(0.28 * flicker).toFixed(3)})`);
  jambGraze.addColorStop(1, 'rgba(255, 172, 78, 0)');
  ctx.fillStyle = jambGraze;
  ctx.beginPath();
  ctx.moveTo(px(0.7558), py(0.4193));
  ctx.lineTo(px(0.774), py(0.414));
  ctx.lineTo(px(0.774), py(0.668));
  ctx.lineTo(px(0.7558), py(0.6615));
  ctx.closePath();
  ctx.fill();

  // 5. Soft ambient golden halo tying the doorway into the cool night alley
  const haloR = Math.max(90, h * 0.28);
  ctx.globalAlpha = 0.34 * flicker;
  ctx.drawImage(getGlowSprite('255, 186, 88', 64), px(0.736) - haloR, py(0.555) - haloR, haloR * 2, haloR * 2);

  // Bright warm threshold strip hugging the concrete sill
  const sillR = Math.max(26, w * 0.048);
  ctx.globalAlpha = 0.42 * flicker;
  ctx.drawImage(getGlowSprite('255, 214, 134', 64), px(0.736) - sillR, py(0.660) - sillR * 0.42, sillR * 2, sillR * 0.84);

  // 6. Thick cigarette smoke billowing out of the upper doorway into the night alley!
  ctx.globalCompositeOperation = 'source-over';
  const warmSmokeSprite = getGlowSprite('232, 206, 174', 64);
  const coolSmokeSprite = getGlowSprite('178, 192, 208', 64);
  const puffCount = 16;
  for (let i = 0; i < puffCount; i++) {
    const life = prefersReduced ? (i / puffCount) : ((t * (0.20 + (i % 3) * 0.045) + i / puffCount) % 1);
    const seed = i * 1.91;
    // Start inside the upper/mid open doorway (0.728..0.752, 0.435..0.540), billow out left & lazily upward
    const startX = 0.730 + (i % 4) * 0.0065;
    const startY = 0.432 + (i % 3) * 0.042;
    const driftX = -Math.pow(life, 0.88) * (0.145 + (i % 3) * 0.042) + Math.sin(life * 5.2 + seed) * 0.014;
    const driftY = -Math.pow(life, 1.08) * (0.165 + (i % 4) * 0.032) + Math.cos(life * 3.8 + seed) * 0.010;
    const rad = (0.022 + life * 0.072) * w * (0.85 + (i % 3) * 0.14);
    const fadeIn = smoothstep(0, 0.16, life);
    const fadeOut = 1 - smoothstep(0.46, 1, life);
    const alpha = fadeIn * fadeOut * (0.34 - life * 0.12);
    if (alpha <= 0.004) continue;
    ctx.globalAlpha = alpha;
    // Warm amber-tinted smoke near the doorway transitioning to cool night-grey smoke further out
    ctx.drawImage(life < 0.36 ? warmSmokeSprite : coolSmokeSprite, px(startX + driftX) - rad, py(startY + driftY) - rad * 0.78, rad * 2, rad * 1.56);
  }

  ctx.restore();
}

/**
 * Stale, layered 3 AM cigarette smoke hanging thick inside the illegal garage #4 pawnshop.
 * Uses soft low-alpha source-over wisps & upper haze so hero and Gyula stay crisp and opaque.
 */
function drawGarage4SmokeHaze(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  prefersReduced: boolean
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';

  // 1. Thick ceiling smoke bank pooling beneath the concrete slab & hanging lamps
  const bankGrad = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  bankGrad.addColorStop(0, 'rgba(182, 190, 200, 0.24)');
  bankGrad.addColorStop(0.32, 'rgba(198, 194, 184, 0.14)');
  bankGrad.addColorStop(0.72, 'rgba(186, 192, 202, 0.05)');
  bankGrad.addColorStop(1, 'rgba(186, 192, 202, 0)');
  ctx.fillStyle = bankGrad;
  ctx.fillRect(0, 0, w, h * 0.62);

  // 2. Drifting smoky ribbons crossing the room horizontally
  const warmWisp = getGlowSprite('226, 208, 182', 64);
  const greyWisp = getGlowSprite('190, 200, 212', 64);
  const ribbonCount = 12;
  for (let i = 0; i < ribbonCount; i++) {
    const speed = 0.018 + (i % 4) * 0.006;
    const base = (i / ribbonCount);
    const nx = prefersReduced ? base : ((base + t * speed * (i % 2 === 0 ? 1 : -0.65)) % 1.32) - 0.16;
    const ny = 0.14 + (i % 5) * 0.105 + Math.sin(t * 0.35 + i * 1.4) * 0.024;
    const rx = w * (0.16 + (i % 3) * 0.055);
    const ry = h * (0.075 + (i % 3) * 0.025);
    ctx.globalAlpha = 0.085 + (ny < 0.42 ? 0.055 : 0);
    ctx.drawImage(i % 2 === 0 ? greyWisp : warmWisp, nx * w - rx, ny * h - ry, rx * 2, ry * 2);
  }

  // 3. Thin curling plumes drifting up near the counter desk & Gyula toward the ceiling bulb
  for (let i = 0; i < 8; i++) {
    const life = prefersReduced ? (i / 8) : ((t * 0.16 + i / 8) % 1);
    const sx = 0.635 + Math.sin(life * 4.4 + i * 2.1) * 0.028 + life * 0.02;
    const sy = 0.44 - life * 0.32;
    const rad = (0.032 + life * 0.075) * w;
    const alpha = smoothstep(0, 0.2, life) * (1 - smoothstep(0.55, 1, life)) * 0.14;
    if (alpha <= 0.004) continue;
    ctx.globalAlpha = alpha;
    ctx.drawImage(warmWisp, sx * w - rad, sy * h - rad * 0.72, rad * 2, rad * 1.44);
  }

  ctx.restore();
}

function getVignetteCanvas(w: number, h: number, alpha: number): HTMLCanvasElement {
  const aKey = alpha.toFixed(2);
  const key = `${w}x${h}|${aKey}`;
  if (cachedVigCanvas && cachedVigKey === key) return cachedVigCanvas;
  const vw = Math.max(1, Math.round(w * 0.5));
  const vh = Math.max(1, Math.round(h * 0.5));
  const c = cachedVigCanvas ?? makeCanvas(vw, vh);
  if (c.width !== vw || c.height !== vh) {
    c.width = vw;
    c.height = vh;
  }
  const gctx = c.getContext('2d');
  if (gctx) {
    gctx.clearRect(0, 0, vw, vh);
    const g = gctx.createRadialGradient(
      vw * 0.5,
      vh * 0.48,
      Math.min(vw, vh) * 0.28,
      vw * 0.5,
      vh * 0.5,
      Math.max(vw, vh) * 0.72
    );
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(6,9,16,${aKey})`);
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, vw, vh);
  }
  cachedVigCanvas = c;
  cachedVigKey = key;
  return c;
}

function clipWindowPanes(ctx: CanvasRenderingContext2D, win: ZoneWindowSpec, wx: number, wy: number, ww: number, wh: number) {
  const panes = win.paneRects ?? DEFAULT_PANES;
  ctx.beginPath();
  for (let i = 0; i < panes.length; i++) {
    ctx.rect(wx + panes[i].x * ww, wy, panes[i].w * ww, wh);
  }
  ctx.clip();
  return panes;
}

function getCachedInnerCanvas(container: HTMLElement): HTMLCanvasElement | null {
  const cached = INNER_CANVAS_CACHE.get(container);
  if (cached && cached.isConnected) return cached;
  const found = container.querySelector('canvas') as HTMLCanvasElement | null;
  if (found) INNER_CANVAS_CACHE.set(container, found);
  return found;
}

function measureEntityOccluders(
  refCanvas: HTMLCanvasElement,
  logicalW: number,
  logicalH: number,
  playerEl: HTMLElement | null,
  npcMap: Record<string, HTMLElement | null> | null
): OccluderBox[] {
  const rect = refCanvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return [];
  const invX = logicalW / rect.width;
  const invY = logicalH / rect.height;
  const out: OccluderBox[] = [];

  let domIdx = 0;
  const push = (el: HTMLElement, opacity: number) => {
    const parsedZ = Number.parseFloat(el.style.zIndex);
    const curDomIdx = domIdx++;
    const ic = getCachedInnerCanvas(el);
    if (ic && ic.width > 0 && ic.height > 0) {
      const ir = ic.getBoundingClientRect();
      if (ir.width > 4 && ir.height > 4) {
        const y = (ir.top - rect.top) * invY;
        const h = ir.height * invY;
        out.push({
          x: (ir.left - rect.left) * invX,
          y,
          w: ir.width * invX,
          h,
          opacity,
          spriteCanvas: ic,
          zOrder: Number.isFinite(parsedZ) ? parsedZ : y + h,
          domIndex: curDomIdx
        });
        return;
      }
    }
    const cr = el.getBoundingClientRect();
    if (cr.width <= 0 || cr.height <= 0) return;
    const bw = cr.width * invX;
    const y = (cr.top - rect.top) * invY;
    const h = cr.height * invY * 0.96;
    out.push({
      x: (cr.left - rect.left) * invX + bw * 0.2,
      y,
      w: bw * 0.6,
      h,
      opacity,
      zOrder: Number.isFinite(parsedZ) ? parsedZ : y + h,
      domIndex: curDomIdx
    });
  };

  if (npcMap) {
    for (const el of Object.values(npcMap)) if (el) push(el, 0.98);
  }
  if (playerEl) push(playerEl, 1.0);
  return out;
}

function computeGiPalette(tod: TimeOfDayLighting, weatherId?: string | null) {
  const cScale = getWeatherCelestialLightScale(weatherId);
  const wNorm = normalizeWeatherId(weatherId);
  const isRain = wNorm === 'raindance' || wNorm === 'primordialsea';
  const rawBaseGi = mixRgb(tod.beamColor, tod.extSkyBottom, 0.36);
  const baseGi = isRain
    ? mixRgb(rawBaseGi, { r: 78, g: 94, b: 114 }, 0.72)
    : cScale < 1
    ? mixRgb(rawBaseGi, tod.extSkyBottom, 0.45)
    : rawBaseGi;
  // Cap cityMix so night GI stays cool moonlight blue instead of muddying with sodium orange
  const cityMix = Math.min(0.18, tod.cityGlowAlpha * 0.36);
  const giColor = cityMix > 0.01 ? mixRgb(baseGi, tod.cityGlowColor, cityMix) : baseGi;
  const rawSky = mixRgb(tod.extSkyTop, tod.extSkyBottom, 0.52);
  const giSky = isRain ? mixRgb(rawSky, { r: 58, g: 72, b: 92 }, 0.7) : rawSky;
  const giCeiling = mixRgb(giColor, giSky, 0.44);
  const chroma = (Math.max(giColor.r, giColor.g, giColor.b) - Math.min(giColor.r, giColor.g, giColor.b)) / 255;
  const giDayLift = Math.min(0.22, (tod.exteriorDayMix * 0.14 + tod.daylightLiftAlpha * 0.22) * cScale);
  const giStrength = Math.min(
    0.58,
    (isRain ? 0.08 : 0.16) + tod.beamAlpha * 0.34 * cScale + tod.exteriorDayMix * 0.12 * cScale + tod.cityGlowAlpha * 0.16
  );
  const shRgb = mixRgb({ r: 5, g: 8, b: 22 }, giColor, 0.18);
  const giShadowBase = `${Math.round(shRgb.r * 0.42)}, ${Math.round(shRgb.g * 0.42)}, ${Math.round(shRgb.b * 0.48)}`;
  return { giColor, giSky, giCeiling, chroma, giDayLift, giStrength, giShadowBase };
}

/**
 * Synchronously renders all active character-lighting layers in depth order
 * sharing ONE layout snapshot, ONE time-of-day lookup, and ONE GI palette per frame.
 */
export function flushCharacterLighting(nowArg?: number, force = false): void {
  if (activeRenderers.size === 0) return;
  const now = nowArg ?? performance.now();
  if (!force && now - lastLightingFlushNow < MIN_MOVE_FLUSH_INTERVAL_MS) return;
  lastLightingFlushNow = now;

  const sorted = Array.from(activeRenderers).sort((a, b) => a.order - b.order);
  const primary = sorted[0];
  const lw = Number(primary.canvas.dataset.lw) || 0;
  const lh = Number(primary.canvas.dataset.lh) || 0;
  const { minutes, season } = primary.getTime();
  const tod = getTimeOfDayLighting(minutes, season);
  const weatherId = primary.getWeather();
  const shared: SharedFrameCtx = {
    entities:
      lw > 0 && lh > 0
        ? measureEntityOccluders(primary.canvas, lw, lh, primary.getTargets().playerEl, primary.getTargets().npcMap)
        : null,
    tod,
    giShadowBase: computeGiPalette(tod, weatherId).giShadowBase
  };
  for (let i = 0; i < sorted.length; i++) sorted[i].render(now, shared);
}

function extractCleanSilhouette(source: HTMLCanvasElement, now: number): CleanSilhouette | null {
  try {
    const rawW = source.width;
    const rawH = source.height;
    if (rawW <= 0 || rawH <= 0) return null;
    // Crisp cached silhouette readback capped at 128px (4x fewer pixels than 256px; soft cast shadows look identical)
    const scale = Math.min(1, 128 / Math.max(rawW, rawH));
    const sw = Math.max(1, Math.round(rawW * scale));
    const sh = Math.max(1, Math.round(rawH * scale));

    let bufs = SHARED_SILHOUETTE_CACHE.get(source);
    if (!bufs) {
      bufs = {
        read: makeCanvas(sw, sh),
        upright: makeCanvas(sw, sh),
        flipped: makeCanvas(sw, sh),
        upImg: null,
        flImg: null,
        lastPoseKey: null,
        lastExtractTime: -9999,
        lastResult: null
      };
      SHARED_SILHOUETTE_CACHE.set(source, bufs);
    }

    const poseKey = getSpritePoseKey(source) ?? null;
    if (bufs.lastResult && bufs.lastResult.sw === sw && bufs.lastResult.sh === sh) {
      // Skip expensive GPU->CPU getImageData() when pose is unchanged OR extracted recently (<120ms)
      if (
        (poseKey !== null ? bufs.lastPoseKey === poseKey : false) ||
        now - bufs.lastExtractTime < 120
      ) {
        return bufs.lastResult;
      }
    }

    if (bufs.read.width !== sw || bufs.read.height !== sh) {
      bufs.read.width = sw;
      bufs.read.height = sh;
      bufs.upImg = null;
    }
    if (bufs.upright.width !== sw || bufs.upright.height !== sh) {
      bufs.upright.width = sw;
      bufs.upright.height = sh;
      bufs.upImg = null;
    }

    const rctx = bufs.read.getContext('2d', { willReadFrequently: true });
    const uctx = bufs.upright.getContext('2d');
    if (!rctx || !uctx) return null;

    rctx.imageSmoothingEnabled = true;
    rctx.imageSmoothingQuality = 'high';
    rctx.clearRect(0, 0, sw, sh);
    rctx.drawImage(source, 0, 0, sw, sh);
    const sd = rctx.getImageData(0, 0, sw, sh).data;
    if (!bufs.upImg || bufs.upImg.width !== sw || bufs.upImg.height !== sh) {
      bufs.upImg = uctx.createImageData(sw, sh);
    }
    const ud = bufs.upImg.data;
    ud.fill(0);

    let minY = sh;
    let maxY = -1;
    const edgeLow = 120;
    const edgeSpan = Math.max(1, SILHOUETTE_ALPHA_THRESHOLD - edgeLow);
    for (let y = 0; y < sh; y++) {
      const row = y * sw * 4;
      for (let x = 0; x < sw; x++) {
        const i = row + x * 4;
        const a = sd[i + 3];
        if (a > edgeLow) {
          const t = Math.min(1, (a - edgeLow) / edgeSpan);
          ud[i + 3] = Math.round(t * t * (3 - 2 * t) * 255);
          if (a >= SILHOUETTE_ALPHA_THRESHOLD) {
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
    }
    if (maxY < 0) {
      bufs.lastPoseKey = poseKey;
      bufs.lastExtractTime = now;
      bufs.lastResult = null;
      return null;
    }
    uctx.putImageData(bufs.upImg, 0, 0);

    const bodyPxH = maxY - minY + 1;
    if (bufs.flipped.width !== sw || bufs.flipped.height !== bodyPxH) {
      bufs.flipped.width = sw;
      bufs.flipped.height = bodyPxH;
      bufs.flImg = null;
    }
    const fctx = bufs.flipped.getContext('2d');
    if (!fctx) return null;
    if (!bufs.flImg || bufs.flImg.width !== sw || bufs.flImg.height !== bodyPxH) {
      bufs.flImg = fctx.createImageData(sw, bodyPxH);
    }
    const fd = bufs.flImg.data;
    fd.fill(0);
    for (let dy = 0; dy < bodyPxH; dy++) {
      const srcRow = (maxY - dy) * sw * 4;
      const dstRow = dy * sw * 4;
      for (let x = 0; x < sw; x++) fd[dstRow + x * 4 + 3] = ud[srcRow + x * 4 + 3];
    }
    fctx.putImageData(bufs.flImg, 0, 0);

    const res: CleanSilhouette = { upright: bufs.upright, flipped: bufs.flipped, sw, sh, footPxY: maxY + 1, headPxY: minY, bodyPxH };
    bufs.lastPoseKey = poseKey;
    bufs.lastExtractTime = now;
    bufs.lastResult = res;
    return res;
  } catch {
    return null;
  }
}

function buildAlphaTexture(w: number, h: number, fn: (u: number, v: number) => number): HTMLCanvasElement {
  const c = makeCanvas(w, h);
  const g = c.getContext('2d');
  if (!g) return c;
  const img = g.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const row = y * w * 4;
    for (let x = 0; x < w; x++) {
      const i = row + x * 4;
      d[i] = d[i + 1] = d[i + 2] = 255;
      d[i + 3] = Math.round(Math.min(1, Math.max(0, fn((x / (w - 1)) * 2 - 1, v))) * 255);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

function tintCanvas(src: HTMLCanvasElement, dst: HTMLCanvasElement | null, prevKey: string, c: { r: number; g: number; b: number }) {
  const key = `${c.r},${c.g},${c.b}`;
  if (dst && prevKey === key) return { canvas: dst, key };
  const out = dst ?? makeCanvas(src.width, src.height);
  if (out.width !== src.width || out.height !== src.height) {
    out.width = src.width;
    out.height = src.height;
  }
  const g = out.getContext('2d');
  if (g) {
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, out.width, out.height);
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = `rgb(${key})`;
    g.fillRect(0, 0, out.width, out.height);
    g.globalCompositeOperation = 'source-over';
  }
  return { canvas: out, key };
}

function getTintedShaftTexture(c: { r: number; g: number; b: number }) {
  if (!cachedShaftAlpha) {
    cachedShaftAlpha = buildAlphaTexture(96, 128, (u, v) => {
      const vFall = Math.min(1, smoothstep(0, 0.14, v) * Math.pow(1 - v, 1.2) * 1.28);
      const dv = Math.max(0, (v - 0.1) / 0.9);
      const half = 0.49 + dv * 0.29;
      const fe = 0.13 + dv * 0.11;
      return (1 - smoothstep(half - fe, half + fe, Math.abs(u))) * vFall;
    });
  }
  const res = tintCanvas(cachedShaftAlpha, cachedTintedShaft, cachedTintedShaftKey, c);
  cachedTintedShaft = res.canvas;
  cachedTintedShaftKey = res.key;
  return res.canvas;
}

function getTintedFloorPatchTexture(c: { r: number; g: number; b: number }) {
  if (!cachedPatchAlpha) {
    cachedPatchAlpha = buildAlphaTexture(64, 64, (u, v) => {
      const vy = smoothstep(0, 0.36, v) * (1 - smoothstep(0.62, 0.99, v));
      const half = 0.5 + v * 0.28;
      const fe = 0.16 + v * 0.1;
      return (1 - smoothstep(half - fe, half + fe, Math.abs(u))) * vy;
    });
  }
  const res = tintCanvas(cachedPatchAlpha, cachedTintedPatch, cachedTintedPatchKey, c);
  cachedTintedPatch = res.canvas;
  cachedTintedPatchKey = res.key;
  return res.canvas;
}

function getBedroomWindowDayImg(): HTMLImageElement {
  if (!cachedDayImg) {
    cachedDayImg = new Image();
    cachedDayImg.src = BEDROOM_WINDOW_DAY_IMG;
  }
  return cachedDayImg;
}

function getSeasonalBedroomWindowCanvas(season: SeasonId): HTMLCanvasElement | null {
  const cached = SEASONAL_WINDOW_CACHE.get(season);
  if (cached) return cached;
  const img = getBedroomWindowDayImg();
  if (!img.complete || img.naturalWidth <= 0) return null;

  const tw = Math.max(1, Math.round(img.naturalWidth * SEASONAL_WINDOW_SCALE));
  const th = Math.max(1, Math.round(img.naturalHeight * SEASONAL_WINDOW_SCALE));
  const c = makeCanvas(tw, th);
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!g) return null;
  g.imageSmoothingEnabled = false;
  g.drawImage(img, 0, 0, tw, th);

  const imgData = g.getImageData(0, 0, tw, th);
  const d = imgData.data;
  const src = new Uint8ClampedArray(d);
  const lumaAt = (idx: number) => 0.299 * src[idx] + 0.587 * src[idx + 1] + 0.114 * src[idx + 2];
  const isSkyAt = (idx: number, ny: number) => ny < 0.72 && src[idx + 2] >= src[idx] + 12 && src[idx + 2] >= src[idx + 1] - 4 && lumaAt(idx) > 132;

  for (let y = 0; y < th; y++) {
    const ny = y / th;
    for (let x = 0; x < tw; x++) {
      const i = (y * tw + x) * 4;
      let r = src[i];
      let gr = src[i + 1];
      let b = src[i + 2];
      const luma = lumaAt(i);
      const sky = isSkyAt(i, ny);
      const isFoliage =
        ny > 0.56 && gr > r + 4 && gr >= b - 3 && luma < 142 &&
        !(x > tw * 0.27 && x < tw * 0.36) && !(x > tw * 0.64 && x < tw * 0.73);
      const isPath = ny > 0.85 && x > tw * 0.36 && x < tw * 0.64;

      if (season === 'spring') {
        if (sky) { r += 10; gr += 12; b += 8; }
        else if (isFoliage) {
          const n = hash2d(x >> 2, y >> 2);
          const nearTop = lumaAt(Math.max(0, y - 5) * tw * 4 + x * 4) - luma > 18;
          if (ny < 0.9 && ((nearTop && n > 0.52) || (n > 0.78 && hash2d(x, y) > 0.38))) {
            const br = 0.82 + luma / 140;
            r = (n > 0.88 ? 248 : 238) * br;
            gr = (n > 0.88 ? 234 : 168) * br;
            b = (n > 0.88 ? 240 : 198) * br;
          } else {
            r = r * 0.92 + 8; gr = gr * 1.24 + 14; b *= 0.84;
          }
        }
      } else if (season === 'summer') {
        if (sky) { r *= 0.78; gr = gr * 0.98 + 4; b = b * 1.12 + 12; }
        else if (isFoliage) { r = r * 0.88 + 4; gr = gr * 1.18 + 10; b *= 0.72; }
        else { r = r * 1.05 + 5; gr = gr * 1.02 + 2; b *= 0.94; }
      } else if (season === 'autumn') {
        if (sky) { r = r * 1.12 + 18; gr = gr * 0.98 + 8; b *= 0.84; }
        else if (isFoliage) {
          const cl = hash2d(x >> 4, y >> 4);
          const sh = Math.max(0.5, Math.min(1.5, luma / 52));
          if (cl < 0.34) { r = 186 * sh; gr = 132 * sh; b = 38 * sh; }
          else if (cl < 0.72) { r = 176 * sh; gr = 86 * sh; b = 34 * sh; }
          else { r = 142 * sh; gr = 52 * sh; b = 34 * sh; }
        } else if (isPath && hash2d(x >> 1, y >> 1) > 0.72) {
          r += 48; gr += 22; b -= 12;
        } else {
          r = r * 1.06 + (isPath ? 8 : 6); gr = gr * 0.98 + (isPath ? 0 : 1); b *= isPath ? 0.84 : 0.88;
        }
      } else {
        // Winter: snow caps on upward edges, frosted trees, snow ground, crisp slate sky
        const up1 = Math.max(0, y - 1) * tw * 4 + x * 4;
        const up3 = Math.max(0, y - 3) * tw * 4 + x * 4;
        const up6 = Math.max(0, y - 6) * tw * 4 + x * 4;
        const a3 = lumaAt(up3);
        const ridge = !sky && !isPath && ny > 0.22 && (isSkyAt(up1, Math.max(0, (y - 1) / th)) || isSkyAt(up3, Math.max(0, (y - 3) / th)) || (a3 - luma > 26 && lumaAt(up6) - luma > 20));
        if (sky) {
          const ms = luma * 0.65;
          r = r * 0.52 + ms * 0.62 + 28; gr = gr * 0.58 + ms * 0.66 + 28; b = b * 0.68 + ms * 0.72 + 34;
        } else if (ridge) {
          const dr = hash2d(x >> 2, y >> 1) * 14;
          r = 216 + dr; gr = 226 + dr; b = 240 + dr * 0.8;
        } else if (isFoliage) {
          const fr = hash2d(x >> 1, y >> 1);
          if (a3 - luma > 10 || fr > 0.68) { r = 182 + fr * 36; gr = 196 + fr * 34; b = 214 + fr * 30; }
          else { const gv = luma * 0.88 + 18; r = gv - 2; gr = gv; b = gv + 14; }
        } else if (isPath) {
          const st = hash2d(x >> 1, y >> 1) * 22;
          r = 186 + st; gr = 198 + st; b = 218 + st;
        } else {
          const gv = luma * 0.94 + 8;
          r = r * 0.45 + gv * 0.55 - 2; gr = gr * 0.45 + gv * 0.55 + 2; b = b * 0.5 + gv * 0.55 + 12;
        }
      }
      d[i] = clamp255(r); d[i + 1] = clamp255(gr); d[i + 2] = clamp255(b);
    }
  }
  g.putImageData(imgData, 0, 0);
  SEASONAL_WINDOW_CACHE.set(season, c);
  return c;
}

function drawWeatherParticles(
  ctx: CanvasRenderingContext2D,
  list: Particle[],
  ox: number,
  oy: number,
  w: number,
  h: number,
  tod: TimeOfDayLighting,
  t: number,
  sizeScale: number
) {
  const isSnow = tod.weatherType === 'snow';
  const isLeaf = tod.weatherType === 'leaves';
  const dim = tod.isNight ? (isSnow ? 0.78 : 0.4) : 0.88;
  for (let i = 0; i < list.length; i++) {
    const wp = list[i];
    const px = ox + wp.x * w;
    const py = oy + wp.y * h;
    ctx.globalAlpha = wp.alpha * dim;
    ctx.fillStyle = `rgb(${wp.color})`;
    if (isSnow) {
      ctx.beginPath();
      ctx.arc(px, py, Math.max(0.8, wp.size * sizeScale), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * (isLeaf ? 1.9 : 1.2) + wp.phase);
      const rx = Math.max(1.2, wp.size * sizeScale * 1.2);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, rx * (isLeaf ? 0.54 : 0.67), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

function drawBedroomExteriorView(ctx: CanvasRenderingContext2D, win: ZoneWindowSpec, wx: number, wy: number, ww: number, wh: number, tod: TimeOfDayLighting) {
  ctx.save();
  const paneRects = clipWindowPanes(ctx, win, wx, wy, ww, wh);
  const mix = tod.exteriorDayMix;

  if (mix > 0.01) {
    const seasonal = getSeasonalBedroomWindowCanvas(tod.season);
    const dayImg = getBedroomWindowDayImg();
    const drawable: CanvasImageSource | null = seasonal ?? (dayImg.complete && dayImg.naturalWidth > 0 ? dayImg : null);
    if (drawable) {
      const sc = seasonal ? SEASONAL_WINDOW_SCALE : 1;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = Math.min(1, mix);
      for (let p = 0; p < paneRects.length; p++) {
        const pr = paneRects[p];
        const s = DAY_SRC_PANES[p] ?? DAY_SRC_PANES[0];
        ctx.drawImage(drawable, s.sx * sc, s.sy * sc, s.sw * sc, s.sh * sc, wx + pr.x * ww, wy, pr.w * ww, wh);
      }
      ctx.restore();
    }
  }

  // Seasonal night glazes so the baked night view matches winter snow / autumn leaves / spring blossoms
  if (mix < 0.85) {
    const nw = Math.min(1, (0.85 - mix) / 0.85);
    if (tod.season === 'winter') {
      const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      g.addColorStop(0, `rgba(128,174,232,${(nw * 0.18).toFixed(3)})`);
      g.addColorStop(0.7, `rgba(170,206,245,${(nw * 0.16).toFixed(3)})`);
      g.addColorStop(1, `rgba(218,234,255,${(nw * 0.34).toFixed(3)})`);
      ctx.fillStyle = g;
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = `rgba(202,222,246,${(nw * 0.28).toFixed(3)})`;
      const hCap = Math.max(2, wh * 0.015);
      ctx.fillRect(wx + ww * 0.36, wy + wh * 0.91, ww * 0.28, wh * 0.09);
      ctx.fillRect(wx, wy + wh * 0.26, ww * 0.17, hCap);
      ctx.fillRect(wx + ww * 0.44, wy + wh * 0.56, ww * 0.19, hCap);
      ctx.fillRect(wx + ww * 0.72, wy + wh * 0.48, ww * 0.24, hCap);
    } else if (tod.season === 'autumn' || tod.season === 'spring') {
      const start = tod.season === 'autumn' ? 0.55 : 0.65;
      const g = ctx.createLinearGradient(wx, wy + wh * start, wx, wy + wh);
      const col = tod.season === 'autumn' ? '186,86,30' : '216,148,184';
      g.addColorStop(0, `rgba(${col},0)`);
      g.addColorStop(1, `rgba(${col},${(nw * (tod.season === 'autumn' ? 0.22 : 0.12)).toFixed(3)})`);
      ctx.fillStyle = g;
      ctx.fillRect(wx, wy + wh * start, ww, wh * (1 - start));
    }
  }

  if (tod.phaseId === 'dawn' || tod.phaseId === 'golden' || tod.phaseId === 'dusk') {
    const ma = tod.phaseId === 'golden' ? (tod.season === 'autumn' ? 0.44 : tod.season === 'winter' ? 0.32 : 0.34) : 0.38;
    const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    g.addColorStop(0, rgbCss(tod.extSkyTop, ma * 0.65));
    g.addColorStop(0.65, rgbCss(tod.extSkyBottom, ma * 0.85));
    g.addColorStop(1, rgbCss(tod.extHorizonGlow, ma * 0.5));
    ctx.fillStyle = g;
    ctx.fillRect(wx, wy, ww, wh);
  } else if (mix < 0.8) {
    const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    g.addColorStop(0, rgbCss(tod.windowGlassColor, tod.windowGlassAlpha * (1 - mix * 0.65)));
    g.addColorStop(1, rgbCss(tod.cityGlowColor, tod.cityGlowAlpha * 0.35));
    ctx.fillStyle = g;
    ctx.fillRect(wx, wy, ww, wh);
  }

  // Winter corner frost crystals
  if (tod.frostAlpha > 0.02) {
    const a = tod.frostAlpha;
    for (const pr of paneRects) {
      const px = wx + pr.x * ww;
      const pw = pr.w * ww;
      const fr = Math.min(pw, wh) * 0.42;
      for (const [cx, cy] of [[px, wy], [px + pw, wy], [px, wy + wh], [px + pw, wy + wh]]) {
        const fg = ctx.createRadialGradient(cx, cy, 1, cx, cy, fr);
        fg.addColorStop(0, `rgba(222,240,255,${(a * 0.56).toFixed(3)})`);
        fg.addColorStop(0.45, `rgba(198,224,248,${(a * 0.22).toFixed(3)})`);
        fg.addColorStop(1, 'rgba(198,224,248,0)');
        ctx.fillStyle = fg;
        ctx.fillRect(px, wy, pw, wh);
      }
      const bg = ctx.createLinearGradient(px, wy + wh * 0.86, px, wy + wh);
      bg.addColorStop(0, 'rgba(225,242,255,0)');
      bg.addColorStop(1, `rgba(225,242,255,${(a * 0.42).toFixed(3)})`);
      ctx.fillStyle = bg;
      ctx.fillRect(px, wy + wh * 0.86, pw, wh * 0.14);
    }
  }
  ctx.restore();
}

function drawStaticLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  layer: 'gi_color' | 'gi_bounce' | 'backdrop',
  theme: ThemeId,
  curZoneId: ZoneId | undefined,
  tod: TimeOfDayLighting,
  weatherId?: string | null
) {
  ctx.clearRect(0, 0, w, h);
  const config = ZONE_LIGHTING[theme];
  const isPanelIndoor = theme === 'panel' && Boolean(curZoneId);
  const zoneWindows = curZoneId ? ZONE_WINDOWS[curZoneId] : undefined;
  const celestialScale = isPanelIndoor ? 1 : getWeatherCelestialLightScale(weatherId);
  const wNorm = normalizeWeatherId(weatherId);
  const isRain = !isPanelIndoor && (wNorm === 'raindance' || wNorm === 'primordialsea');
  const { giColor, giSky, giCeiling, chroma, giDayLift, giStrength, giShadowBase } = computeGiPalette(
    tod,
    isPanelIndoor ? 'clear' : weatherId
  );

  const fillRadial = (x: number, y: number, r0: number, r1: number, stops: [number, string][]) => {
    const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
    for (const [p, col] of stops) g.addColorStop(p, col);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  };

  if (layer === 'gi_color') {
    if (isPanelIndoor && !zoneWindows) {
      ctx.fillStyle = 'rgba(12, 16, 26, 0.08)';
      ctx.fillRect(0, 0, w, h);
      return;
    }
    const chromaBoost = 0.22 + Math.min(1, chroma * 2.2) * 0.78;
    if (isPanelIndoor && zoneWindows) {
      ctx.fillStyle = rgbCss(giColor, Math.min(0.48, (0.14 + giStrength * 0.44) * chromaBoost));
      ctx.fillRect(0, 0, w, h);
      for (const win of zoneWindows) {
        if (win.kind === 'exterior') continue;
        const ws = win.kind === 'bounce' ? 0.45 : win.kind === 'doorway' ? 0.72 : win.kind === 'frosted' ? 0.85 : 1;
        const ea = Math.min(0.32, (0.08 + tod.beamAlpha * 0.28) * ws * chromaBoost);
        fillRadial((win.x + win.w * 0.5) * w + tod.beamSkewX * w * 0.14, (win.y + win.h * 0.65) * h, 10, Math.max(w, h) * 0.72, [
          [0, rgbCss(tod.beamColor, ea)], [0.55, rgbCss(giColor, ea * 0.42)], [1, rgbCss(giColor, 0)]
        ]);
      }
    } else {
      ctx.fillStyle = rgbCss(giColor, Math.min(0.46, (0.16 + giStrength * 0.42) * chromaBoost));
      ctx.fillRect(0, 0, w, h);
    }
    return;
  }

  if (layer === 'gi_bounce') {
    if (isPanelIndoor && !zoneWindows) {
      return;
    }
    if (isPanelIndoor && giDayLift > 0.01) {
      ctx.fillStyle = rgbCss(giSky, giDayLift * 0.48);
      ctx.fillRect(0, 0, w, h);
    }
    if (isPanelIndoor && zoneWindows) {
      for (const win of zoneWindows) {
        if (win.kind === 'exterior') continue;
        const ws = win.kind === 'bounce' ? 0.42 : win.kind === 'doorway' ? 0.68 : win.kind === 'frosted' ? 0.8 : 0.92;
        const wx = win.x * w, wy = win.y * h, ww = win.w * w, wh = win.h * h;
        const cx = wx + ww * 0.5, cy = wy + wh * 0.55;
        const ha = Math.min(0.28, (0.07 + giStrength * 0.28) * ws);
        const fa = Math.min(0.24, (0.06 + tod.beamAlpha * 0.24 + tod.cityGlowAlpha * 0.1) * ws);
        const ca = Math.min(0.2, (0.04 + giStrength * 0.22) * ws);
        const door = win.kind === 'doorway';
        fillRadial(cx + tod.beamSkewX * w * 0.08, cy + wh * 0.16, Math.max(10, ww * 0.16), Math.max(w, h) * 0.82, [
          [0, rgbCss(giColor, ha)], [0.42, rgbCss(giColor, ha * 0.42)], [0.76, rgbCss(giSky, ha * 0.14)], [1, rgbCss(giSky, 0)]
        ]);
        fillRadial(door ? Math.max(w * 0.25, wx - w * 0.24) : Math.max(w * 0.12, Math.min(w * 0.88, cx + tod.beamSkewX * w * 0.24)), h * 0.82, 8, Math.max(w, h) * 0.56, [
          [0, rgbCss(tod.beamColor, fa)], [0.5, rgbCss(giColor, fa * 0.36)], [1, rgbCss(giColor, 0)]
        ]);
        fillRadial(door ? Math.max(w * 0.3, wx - w * 0.18) : Math.max(w * 0.18, Math.min(w * 0.82, cx + tod.beamSkewX * w * 0.11)), h * 0.06, 8, Math.max(w, h) * 0.56, [
          [0, rgbCss(giCeiling, ca)], [0.55, rgbCss(giSky, ca * 0.28)], [1, rgbCss(giSky, 0)]
        ]);
      }
    } else if (tod.isNight || tod.exteriorDayMix < 0.35) {
      // Keep subtle moonlight / dusk sky bounce at night (heavily suppressed during rain/overcast); daytime directional sun is rendered as an off-screen sun circle in OverworldMap
      const nightFade = tod.isNight ? 1 : Math.max(0, 1 - tod.exteriorDayMix / 0.35);
      const sx = w * Math.max(0.1, Math.min(0.9, 0.5 - tod.beamSkewX * 0.45));
      const oa = Math.min(0.22, 0.05 + tod.beamAlpha * 0.18) * nightFade * celestialScale;
      if (oa > 0.005) {
        fillRadial(sx, h * 0.08, 12, Math.max(w, h) * 0.85, [
          [0, rgbCss(tod.beamColor, oa)], [0.55, rgbCss(giSky, oa * 0.35)], [1, rgbCss(giSky, 0)]
        ]);
      }
    }
    return;
  }

  // Backdrop layer
  if (isPanelIndoor) {
    ctx.save();
    ctx.globalAlpha = Math.max(0.2, 1 - tod.exteriorDayMix * 0.8);
    ctx.fillStyle = config.ambientTint;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    if (zoneWindows && tod.exteriorDayMix < 0.75) {
      fillRadial(w * 0.58, h * 0.46, Math.min(w, h) * 0.24, Math.max(w, h) * 0.72, [
        [0, 'rgba(6,10,22,0)'], [1, `rgba(${giShadowBase},${Math.min(0.28, (0.75 - tod.exteriorDayMix) * 0.34).toFixed(3)})`]
      ]);
    }
    if (!zoneWindows) return;
    for (const win of zoneWindows) {
      const wx = win.x * w, wy = win.y * h, ww = win.w * w, wh = win.h * h;
      if (win.kind === 'exterior') {
        ctx.fillStyle = rgbCss(tod.outdoorTintColor, tod.outdoorTintAlpha * 0.92);
        ctx.fillRect(wx, wy, ww, wh);
        if (tod.daylightLiftAlpha > 0.01) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = rgbCss(tod.extSkyBottom, tod.daylightLiftAlpha * 0.52);
          ctx.fillRect(wx, wy, ww, wh);
          ctx.restore();
        }
        const lx = wx + ww * 0.72, ly = wy + wh * 0.095;
        const lampOff = Math.max(0, 1 - tod.outdoorLampFactor);
        if (lampOff > 0.02) {
          const hc = ctx.createRadialGradient(lx, ly, 2, lx, ly, ww * 0.38);
          hc.addColorStop(0, rgbCss({ r: 170, g: 185, b: 205 }, lampOff * 0.85));
          hc.addColorStop(0.55, rgbCss({ r: 135, g: 148, b: 168 }, lampOff * 0.45));
          hc.addColorStop(1, 'rgba(135,148,168,0)');
          ctx.fillStyle = hc;
          ctx.beginPath(); ctx.arc(lx, ly, ww * 0.38, 0, Math.PI * 2); ctx.fill();
          ctx.save();
          ctx.globalCompositeOperation = 'saturation';
          ctx.fillStyle = `rgba(128,128,128,${lampOff * 0.55})`;
          ctx.fillRect(wx + ww * 0.35, wy + wh * 0.05, ww * 0.65, wh * 0.65);
          ctx.restore();
        }
        if (tod.outdoorLampFactor > 0.04) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly + wh * 0.14, ww * 1.45);
          lg.addColorStop(0, rgbCss(tod.cityGlowColor, Math.min(0.65, 0.42 * tod.outdoorLampFactor)));
          lg.addColorStop(0.45, rgbCss(tod.cityGlowColor, Math.min(0.32, 0.18 * tod.outdoorLampFactor)));
          lg.addColorStop(1, rgbCss(tod.cityGlowColor, 0));
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(lx, ly + wh * 0.14, ww * 1.45, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      } else if (win.kind === 'window' && (curZoneId === 'room' || curZoneId === 'panel')) {
        drawBedroomExteriorView(ctx, win, wx, wy, ww, wh, tod);
      } else if (win.kind === 'frosted') {
        const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        if (tod.isNight) {
          g.addColorStop(0, rgbCss(tod.windowGlassColor, tod.windowGlassAlpha * 0.95));
          g.addColorStop(0.55, rgbCss(tod.beamColor, 0.16));
          g.addColorStop(1, rgbCss(tod.cityGlowColor, tod.cityGlowAlpha * 0.58));
        } else {
          g.addColorStop(0, rgbCss(tod.extSkyTop, 0.52 + tod.exteriorDayMix * 0.3));
          g.addColorStop(0.65, rgbCss(tod.extSkyBottom, 0.56 + tod.exteriorDayMix * 0.32));
          g.addColorStop(1, rgbCss(tod.beamColor, tod.beamAlpha * 0.68));
        }
        ctx.fillStyle = g;
        ctx.fillRect(wx, wy, ww, wh);
      }
    }
  } else {
    const day = Math.max(0, Math.min(1, tod.exteriorDayMix));
    // Fade dark ambient night tint cleanly out during bright daylight so noon never looks muddy
    // Under heavy rain clouds, keep overcast atmospheric shade even during daytime
    const darkFloor = isRain ? (wNorm === 'primordialsea' ? 0.56 : 0.42) : 0;
    const ambientAlpha = Math.max(darkFloor, 1 - day * 0.96);
    if (ambientAlpha > 0.04) {
      ctx.save();
      ctx.globalAlpha = ambientAlpha;
      ctx.fillStyle = config.ambientTint;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    // Keep rich night/twilight/dusk tint washes; during full bright daylight let GPU CSS blend layers paint crisp sun & sky
    const tintScale = day > 0.35 ? Math.max(0, 1 - (day - 0.35) * 1.45) : 1;
    if (tintScale > 0.01 && tod.outdoorTintAlpha > 0.005) {
      const tintColor = isRain
        ? mixRgb(tod.outdoorTintColor, { r: 22, g: 32, b: 48 }, 0.65)
        : tod.outdoorTintColor;
      const tintAlpha = isRain
        ? tod.outdoorTintAlpha * tintScale * 0.82
        : tod.outdoorTintAlpha * tintScale;
      ctx.fillStyle = rgbCss(tintColor, tintAlpha);
      ctx.fillRect(0, 0, w, h);
    }
    // Extra cool slate cloud-cover wash during daytime rain so rain clearly dims direct skylight
    if (isRain && day > 0.05) {
      ctx.fillStyle = `rgba(34, 48, 66, ${(day * (wNorm === 'primordialsea' ? 0.34 : 0.24)).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }
}

export const AtmosphericLightingCanvas: React.FC<AtmosphericLightingCanvasProps> = ({
  theme,
  zoneId,
  gameMinutes = START_GAME_MINUTES,
  season = DEFAULT_SEASON,
  weatherId = 'clear',
  playerTargetRef,
  npcTargetsRef,
  dynamicLights = [],
  disableDefaultLamps = false,
  zIndexOverride,
  burstTrigger = null,
  layer = 'both',
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const beamCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const shadowScratchRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const weatherRef = useRef<Particle[]>([]);
  const burstsRef = useRef<BurstEffect[]>([]);
  const lastBurstIdRef = useRef(-1);
  const playerRef = useRef(playerTargetRef);
  const npcsRef = useRef(npcTargetsRef);
  const dynLightsRef = useRef(dynamicLights);
  const disableDefaultLampsRef = useRef(disableDefaultLamps);
  const zoneIdRef = useRef(zoneId);
  const minutesRef = useRef(gameMinutes);
  const seasonRef = useRef<SeasonId>(season);
  const weatherIdRef = useRef<string | null | undefined>(weatherId);
  const sizeRef = useRef({ w: 0, h: 0, bw: 0, bh: 0, fgScale: 1 });

  playerRef.current = playerTargetRef;
  npcsRef.current = npcTargetsRef;
  dynLightsRef.current = dynamicLights;
  disableDefaultLampsRef.current = disableDefaultLamps;
  zoneIdRef.current = zoneId;
  minutesRef.current = gameMinutes;
  seasonRef.current = season;
  weatherIdRef.current = weatherId;

  const isStatic = layer === 'gi_color' || layer === 'gi_bounce' || layer === 'backdrop';
  const needDust = layer === 'foreground' || layer === 'beams' || layer === 'both';
  const needWeather =
    season !== 'summer' &&
    ((layer === 'beams_back' && zoneId === 'room') ||
      ((layer === 'foreground' || layer === 'both') && !(theme === 'panel' && Boolean(zoneId))));

  useEffect(() => {
    if (!burstTrigger || burstTrigger.id === lastBurstIdRef.current) return;
    lastBurstIdRef.current = burstTrigger.id;
    burstsRef.current.push({
      xPct: burstTrigger.xPct,
      yPct: burstTrigger.yPct,
      color: burstTrigger.color,
      birth: performance.now(),
      duration: 520,
      sparks: Array.from({ length: 18 }, (_, i) => ({
        angle: (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.35,
        speed: 75 + Math.random() * 145,
        size: 2.5 + Math.random() * 3.5
      }))
    });
  }, [burstTrigger]);

  // Layer-smart particle init: zero allocation for layers that don't render dust or weather!
  useEffect(() => {
    if (isStatic) return;
    if (needDust) {
      const cfg = ZONE_LIGHTING[theme];
      const pal = DUST_PALETTES[cfg.particleType];
      particlesRef.current = Array.from({ length: layer === 'beams' ? 16 : 16 }, () => ({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - (cfg.particleType === 'city_dust' ? 0.3 : 0.5)) * 0.018,
        vy: cfg.particleType === 'golden_embers' || cfg.particleType === 'steam_embers' ? -(0.015 + Math.random() * 0.03) : (Math.random() - 0.35) * 0.012,
        size: cfg.particleType === 'fireflies' ? 2 + Math.random() * 2.5 : 0.9 + Math.random() * 2.1,
        alpha: 0.28 + Math.random() * 0.62,
        phase: Math.random() * Math.PI * 2,
        color: pal[Math.floor(Math.random() * pal.length)]
      }));
    } else {
      particlesRef.current = [];
    }

    if (needWeather) {
      const pal = WEATHER_PALETTES[season];
      const count = season === 'winter' ? 24 : season === 'autumn' ? 14 : 12;
      weatherRef.current = Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        vx: season === 'winter' ? -0.025 + Math.random() * 0.05 : season === 'autumn' ? 0.035 + Math.random() * 0.045 : 0.022 + Math.random() * 0.03,
        vy: season === 'winter' ? 0.075 + Math.random() * 0.095 : season === 'autumn' ? 0.065 + Math.random() * 0.07 : 0.035 + Math.random() * 0.045,
        size: season === 'winter' ? 1.1 + Math.random() * 2.1 : season === 'autumn' ? 2.2 + Math.random() * 2.3 : 1.8 + Math.random() * 1.9,
        alpha: season === 'winter' ? 0.55 + Math.random() * 0.42 : 0.62 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
        color: pal[Math.floor(Math.random() * pal.length)]
      }));
    } else {
      weatherRef.current = [];
    }
  }, [theme, layer, isStatic, season, needDust, needWeather]);

  // Static layers (gi_color, gi_bounce, backdrop): zero rAF loops
  useEffect(() => {
    if (!isStatic) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const paint = () => {
      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (cw <= 0 || ch <= 0) return;
      const sc = layer === 'backdrop' ? 1 : 0.5;
      const tw = Math.max(1, Math.round(cw * sc)), th = Math.max(1, Math.round(ch * sc));
      if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      drawStaticLayer(
        ctx,
        tw,
        th,
        layer,
        theme,
        zoneIdRef.current,
        getTimeOfDayLighting(minutesRef.current, seasonRef.current),
        weatherIdRef.current
      );
    };

    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(canvas);
    const dayImg = layer === 'backdrop' ? getBedroomWindowDayImg() : null;
    if (dayImg && !dayImg.complete) dayImg.addEventListener('load', paint);
    return () => {
      ro.disconnect();
      if (dayImg) dayImg.removeEventListener('load', paint);
    };
  }, [isStatic, layer, theme, zoneId, gameMinutes, season, weatherId]);

  // Dynamic layers (beams_back, foreground, beams, both)
  useEffect(() => {
    if (isStatic) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const beamCanvas = (beamCanvasRef.current ??= makeCanvas(1, 1));
    const shadowScratch = (shadowScratchRef.current ??= makeCanvas(1, 1));
    const bctx = beamCanvas.getContext('2d');
    const sctx = shadowScratch.getContext('2d');
    if (!bctx || !sctx) return;

    const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const renderBeamsBack = layer === 'beams_back';
    const renderForeground = layer === 'foreground' || layer === 'both';
    const renderBeamsFront = layer === 'beams' || layer === 'both';
    const renderBeams = renderBeamsBack || renderBeamsFront;
    const layerOrder = renderBeamsBack ? 1 : layer === 'foreground' ? 2 : 3;
    const beamDustSprite = getGlowSprite('248, 246, 224', 24);

    const syncSizes = () => {
      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (cw <= 0 || ch <= 0) return;
      // Crisp foreground/shadow backing buffer capped at 800px wide
      const fgScale = Math.min(1, 800 / cw);
      const fw = Math.max(1, Math.round(cw * fgScale));
      const fh = Math.max(1, Math.round(ch * fgScale));
      if (canvas.width !== fw || canvas.height !== fh) { canvas.width = fw; canvas.height = fh; }
      // Soft volumetric beam & floor-shadow buffer capped at 640px wide
      const scale = Math.min(1, 640 / cw);
      const bw = Math.max(1, Math.round(cw * scale)), bh = Math.max(1, Math.round(ch * scale));
      if (beamCanvas.width !== bw || beamCanvas.height !== bh) { beamCanvas.width = bw; beamCanvas.height = bh; }
      sizeRef.current = { w: cw, h: ch, bw, bh, fgScale };
      canvas.dataset.lw = String(cw);
      canvas.dataset.lh = String(ch);
    };

    syncSizes();
    const ro = new ResizeObserver(syncSizes);
    ro.observe(canvas);

    let lastTime = performance.now();
    let backdropCacheCanvas: HTMLCanvasElement | null = null;
    let backdropCacheKey = '';

    const punchOutFrontCharacters = (
      targetCtx: CanvasRenderingContext2D,
      selfOcc: OccluderBox,
      occluders: OccluderBox[],
      destX: number,
      destY: number,
      boxW: number,
      boxH: number,
      now: number,
      includeSelf: boolean = false
    ) => {
      const selfZ = selfOcc.zOrder ?? selfOcc.y + selfOcc.h;
      const selfIdx = selfOcc.domIndex ?? -1;
      for (let j = 0; j < occluders.length; j++) {
        const other = occluders[j];
        if (!other.spriteCanvas) continue;
        const isSelf = other === selfOcc;
        if (isSelf && !includeSelf) continue;
        if (!isSelf) {
          const otherZ = other.zOrder ?? other.y + other.h;
          const otherIdx = other.domIndex ?? -1;
          const isInFront =
            otherZ > selfZ || (otherZ === selfZ && otherIdx > selfIdx);
          if (!isInFront) continue;
        }
        if (
          other.x >= destX + boxW ||
          other.x + other.w <= destX ||
          other.y >= destY + boxH ||
          other.y + other.h <= destY
        ) {
          continue;
        }
        const frontSil = extractCleanSilhouette(other.spriteCanvas, now);
        if (!frontSil) continue;
        targetCtx.globalCompositeOperation = 'destination-out';
        targetCtx.imageSmoothingEnabled = true;
        targetCtx.drawImage(
          frontSil.upright,
          other.x - destX,
          other.y - destY,
          other.w,
          other.h
        );
      }
      targetCtx.globalCompositeOperation = 'source-over';
    };

    const punchOutFrontWorldOccluders = (
      targetCtx: CanvasRenderingContext2D,
      selfOcc: OccluderBox,
      zoneKey: ZoneId | undefined,
      canvasW: number,
      canvasH: number,
      destX: number,
      destY: number
    ) => {
      if (!zoneKey) return;
      const list = WORLD_OCCLUDERS[zoneKey];
      if (!list || list.length === 0) return;
      const selfZ = selfOcc.zOrder ?? selfOcc.y + selfOcc.h;
      const refW =
        zoneKey === 'panel_courtyard' ||
        zoneKey === 'panel_storage' ||
        zoneKey === 'panel_playground'
          ? 2307
          : MAP_REF_W;
      const prevComp = targetCtx.globalCompositeOperation;
      const prevAlpha = targetCtx.globalAlpha;
      targetCtx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < list.length; i++) {
        const wocc = list[i];
        if (Math.round(wocc.footY) < selfZ || wocc.points.length < 3) continue;
        targetCtx.globalAlpha = wocc.opacity ?? 1;
        targetCtx.beginPath();
        for (let p = 0; p < wocc.points.length; p++) {
          const lx = (wocc.points[p][0] / refW) * canvasW - destX;
          const ly = (wocc.points[p][1] / MAP_REF_H) * canvasH - destY;
          if (p === 0) targetCtx.moveTo(lx, ly);
          else targetCtx.lineTo(lx, ly);
        }
        targetCtx.closePath();
        targetCtx.fill();
      }
      targetCtx.globalAlpha = prevAlpha;
      targetCtx.globalCompositeOperation = prevComp;
    };

    const drawFlippedShadow = (
      dest: CanvasRenderingContext2D, sil: CleanSilhouette, ox: number, oy: number, ow: number, oh: number,
      skewX: number, shH: number, c0: string, c1: string, c2: string, mid: number,
      maskOpts?: { selfOcc: OccluderBox; occluders: OccluderBox[]; now: number }
    ) => {
      const footY = oy + (sil.footPxY / sil.sh) * oh;
      const minX = Math.floor(Math.min(ox, ox + skewX * shH) - 4);
      const minY = Math.floor(footY - 4);
      const rw = Math.max(2, Math.ceil(Math.max(ox + ow, ox + skewX * shH + ow) + 4) - minX);
      const rh = Math.max(2, Math.ceil(footY + shH + 4) - minY);
      const sScale = Math.min(1, 420 / Math.max(rw, rh));
      const srw = Math.max(2, Math.ceil(rw * sScale));
      const srh = Math.max(2, Math.ceil(rh * sScale));
      ensureSize(shadowScratch, srw, srh);
      sctx.setTransform(sScale, 0, 0, sScale, 0, 0);
      sctx.globalCompositeOperation = 'source-over';
      sctx.globalAlpha = 1;
      sctx.clearRect(0, 0, rw, rh);
      sctx.save();
      sctx.translate(ox - minX, footY - minY);
      sctx.transform(1, 0, skewX, 1, 0, 0);
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = 'high';
      sctx.drawImage(sil.flipped, 0, 0, ow, shH);
      sctx.restore();
      sctx.globalCompositeOperation = 'source-in';
      const cxL = ox + ow * 0.5 - minX;
      const sg = sctx.createLinearGradient(cxL, footY - minY, cxL + skewX * shH, footY - minY + shH);
      sg.addColorStop(0, c0); sg.addColorStop(mid, c1); sg.addColorStop(1, c2);
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, rw, rh);
      if (maskOpts) {
        punchOutFrontCharacters(sctx, maskOpts.selfOcc, maskOpts.occluders, minX, minY, rw, rh, maskOpts.now, true);
        punchOutFrontWorldOccluders(sctx, maskOpts.selfOcc, zoneIdRef.current, sizeRef.current.w, sizeRef.current.h, minX, minY);
      }
      sctx.globalCompositeOperation = 'source-over';
      dest.imageSmoothingEnabled = true;
      dest.imageSmoothingQuality = 'high';
      dest.drawImage(shadowScratch, 0, 0, srw, srh, minX, minY, rw, rh);
    };

    const renderFrame = (now: number, shared: SharedFrameCtx | null) => {
      try {
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;
        const t = now / 1000;
        const { w, h, bw, bh, fgScale } = sizeRef.current;
        if (w <= 0 || h <= 0 || bw <= 0 || bh <= 0) return;
        const bxScale = bw / w, byScale = bh / h;

        const config = ZONE_LIGHTING[theme];
        const curZoneId = zoneIdRef.current;
        const tod = shared?.tod ?? getTimeOfDayLighting(minutesRef.current, seasonRef.current);
        const isPanelIndoor = theme === 'panel' && Boolean(curZoneId);
        const zoneWindows = curZoneId ? ZONE_WINDOWS[curZoneId] : undefined;

        ctx.setTransform(fgScale, 0, 0, fgScale, 0, 0);
        ctx.clearRect(0, 0, w, h);
        if (layer === 'both') {
          const bkWeather = normalizeWeatherId(weatherIdRef.current);
          const bkKey = `${theme}|${curZoneId ?? ''}|${tod.phaseId}|${tod.season}|${bkWeather}|${Math.round(tod.exteriorDayMix * 20)}|${Math.round(tod.bodyAzimuthX * 20)}|${Math.round(tod.outdoorTintAlpha * 100)}|${canvas.width}x${canvas.height}`;
          if (!backdropCacheCanvas || backdropCacheKey !== bkKey) {
            backdropCacheCanvas = backdropCacheCanvas ?? makeCanvas(canvas.width, canvas.height);
            if (backdropCacheCanvas.width !== canvas.width || backdropCacheCanvas.height !== canvas.height) {
              backdropCacheCanvas.width = canvas.width;
              backdropCacheCanvas.height = canvas.height;
            }
            const bkCtx = backdropCacheCanvas.getContext('2d');
            if (bkCtx) {
              bkCtx.setTransform(fgScale, 0, 0, fgScale, 0, 0);
              drawStaticLayer(bkCtx, w, h, 'backdrop', theme, curZoneId, tod, weatherIdRef.current);
            }
            backdropCacheKey = bkKey;
          }
          ctx.drawImage(backdropCacheCanvas, 0, 0, w, h);
        }

        const occluders: OccluderBox[] = [];
        const statics = curZoneId ? STATIC_LIGHT_OCCLUDERS[curZoneId] : undefined;
        if (statics) {
          for (const st of statics) occluders.push({ x: st.x * w, y: st.y * h, w: st.w * w, h: st.h * h, opacity: st.opacity ?? 0.85 });
        }
        const ents = shared?.entities ?? (
          playerRef.current?.current || npcsRef.current?.current
            ? measureEntityOccluders(canvas, w, h, playerRef.current?.current ?? null, npcsRef.current?.current ?? null)
            : null
        );
        if (ents) for (let i = 0; i < ents.length; i++) occluders.push(ents[i]);

        // Update only active particles for this layer
        if (!prefersReduced) {
          for (const p of particlesRef.current) {
            p.x += p.vx * dt; p.y += p.vy * dt;
            if (config.particleType === 'fireflies') {
              p.x += Math.sin(t * 1.4 + p.phase) * 0.00045;
              p.y += Math.cos(t * 1.1 + p.phase) * 0.00035;
            }
            if (p.x < -0.02) p.x = 1.02; else if (p.x > 1.02) p.x = -0.02;
            if (p.y < -0.02) p.y = 1.02; else if (p.y > 1.02) p.y = -0.02;
          }
          const swayFreq = tod.weatherType === 'snow' ? 1.4 : tod.weatherType === 'leaves' ? 2.2 : 1.9;
          const swayAmp = tod.weatherType === 'snow' ? 0.025 : tod.weatherType === 'leaves' ? 0.04 : 0.032;
          for (const wp of weatherRef.current) {
            wp.x += (wp.vx + Math.sin(t * swayFreq + wp.phase) * swayAmp) * dt;
            wp.y += wp.vy * dt;
            if (wp.x < -0.03) wp.x = 1.03; else if (wp.x > 1.03) wp.x = -0.03;
            if (wp.y < -0.03) wp.y = 1.03; else if (wp.y > 1.03) wp.y = -0.03;
          }
        }

        if (renderForeground) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const isOutdoorPanelZone =
            curZoneId === 'panel_courtyard' ||
            curZoneId === 'panel_storage' ||
            curZoneId === 'panel_parking' ||
            curZoneId === 'panel_playground';
          const lampScale = isPanelIndoor && !isOutdoorPanelZone ? 1 : tod.outdoorLampFactor;
          const activeLamps =
            curZoneId === 'room'
              ? [{ xPct: 0.062, yPct: 0.628, radius: 135, color: '255, 196, 108', intensity: 0.34 }]
              : curZoneId === 'bathroom'
              ? [{ xPct: 0.242, yPct: 0.305, radius: 145, color: '255, 206, 128', intensity: 0.32 }]
              : curZoneId === 'panel' || curZoneId === 'panel_f3' || curZoneId === 'panel_lift' || curZoneId === 'panel_lobby'
              ? [
                  { xPct: 0.1664, yPct: 0.264, radius: 160, color: '255, 196, 108', intensity: 0.36 },
                  { xPct: 0.5701, yPct: 0.264, radius: 160, color: '255, 196, 108', intensity: 0.36 },
                  { xPct: 0.948, yPct: 0.193, radius: 155, color: '255, 192, 102', intensity: 0.34 }
                ]
              : curZoneId === 'panel_courtyard'
              ? [
                  { xPct: 0.2849, yPct: 0.3047, radius: 175, color: '255, 198, 108', intensity: 0.42 },
                  { xPct: 0.4868, yPct: 0.3400, radius: 145, color: '255, 206, 122', intensity: 0.30 },
                  { xPct: 0.6883, yPct: 0.3050, radius: 175, color: '255, 198, 108', intensity: 0.42 }
                ]
              : curZoneId === 'panel_storage'
              ? (() => {
                  const baseLamps = [
                    { xPct: 0.1940, yPct: 0.3059, radius: 165, color: '255, 198, 108', intensity: 0.36 },
                    { xPct: 0.2847, yPct: 0.3059, radius: 175, color: '255, 198, 108', intensity: 0.42 },
                    { xPct: 0.6883, yPct: 0.3059, radius: 175, color: '255, 198, 108', intensity: 0.42 }
                  ];
                  if (getZugkocsmaOpenStatus(minutesRef.current) === 'open') {
                    return [
                      ...baseLamps,
                      { xPct: 0.6745, yPct: 0.6330, radius: 85, color: '255, 176, 78', intensity: 0.24 },
                      { xPct: 0.7870, yPct: 0.4890, radius: 120, color: '255, 168, 72', intensity: 0.28 },
                      { xPct: 0.9079, yPct: 0.6338, radius: 85, color: '255, 176, 78', intensity: 0.24 }
                    ];
                  }
                  return baseLamps;
                })()
              : curZoneId === 'panel_parking'
              ? (() => {
                  const tStatus = getTrafikOpenStatus(minutesRef.current);
                  const neonColor =
                    tStatus === 'open'
                      ? '72, 238, 152'
                      : tStatus === 'lunch'
                      ? '255, 190, 72'
                      : '255, 72, 64';
                  return [
                    // Real drawn fixtures: Nemzeti Dohánybolt backlit sign bar, window, door & status neon
                    { xPct: 0.892, yPct: 0.482, radius: 120, color: '255, 224, 168', intensity: 0.34 },
                    { xPct: 0.858, yPct: 0.615, radius: 95, color: '255, 212, 138', intensity: tStatus === 'open' ? 0.22 : 0.10 },
                    { xPct: 0.921, yPct: 0.618, radius: 105, color: '255, 214, 140', intensity: tStatus === 'open' ? 0.32 : 0.16 },
                    { xPct: 0.957, yPct: 0.594, radius: 58, color: neonColor, intensity: 0.38 },
                    // Real distant drawn streetlamp poles (beside P sign, behind van, right street edge)
                    { xPct: 0.499, yPct: 0.422, radius: 115, color: '255, 198, 108', intensity: 0.40 },
                    { xPct: 0.716, yPct: 0.445, radius: 105, color: '255, 198, 108', intensity: 0.34 },
                    { xPct: 0.781, yPct: 0.415, radius: 95, color: '255, 198, 108', intensity: 0.30 }
                  ];
                })()
              : curZoneId === 'panel_garages'
              ? [
                  { xPct: 0.110, yPct: 0.201, radius: 165, color: '255, 198, 108', intensity: 0.42 },
                  { xPct: 0.248, yPct: 0.302, radius: 125, color: '255, 198, 108', intensity: 0.38 },
                  { xPct: 0.326, yPct: 0.358, radius: 95, color: '255, 198, 108', intensity: 0.34 },
                  { xPct: 0.373, yPct: 0.393, radius: 72, color: '255, 198, 108', intensity: 0.28 },
                  { xPct: 0.890, yPct: 0.201, radius: 165, color: '255, 198, 108', intensity: 0.42 },
                  { xPct: 0.752, yPct: 0.302, radius: 125, color: '255, 198, 108', intensity: 0.38 },
                  { xPct: 0.674, yPct: 0.358, radius: 95, color: '255, 198, 108', intensity: 0.34 },
                  { xPct: 0.627, yPct: 0.393, radius: 72, color: '255, 198, 108', intensity: 0.28 }
                ]
              : curZoneId === 'panel_garage4'
              ? [
                  { xPct: 0.528, yPct: 0.252, radius: 78, color: '255, 200, 118', intensity: 0.16 },
                  { xPct: 0.594, yPct: 0.500, radius: 60, color: '255, 214, 140', intensity: 0.16 },
                  { xPct: 0.688, yPct: 0.335, radius: 64, color: '112, 232, 224', intensity: 0.12 },
                  { xPct: 0.305, yPct: 0.165, radius: 58, color: '255, 190, 96', intensity: 0.10 },
                  { xPct: 0.758, yPct: 0.165, radius: 58, color: '255, 190, 96', intensity: 0.10 },
                  { xPct: 0.088, yPct: 0.455, radius: 85, color: '124, 174, 255', intensity: 0.12 }
                ]
              : curZoneId === 'panel_trafik'
              ? [
                  { xPct: 0.380, yPct: 0.068, radius: 170, color: '255, 224, 172', intensity: 0.34 },
                  { xPct: 0.713, yPct: 0.068, radius: 170, color: '255, 224, 172', intensity: 0.34 },
                  { xPct: 0.922, yPct: 0.520, radius: 135, color: '148, 224, 255', intensity: 0.26 }
                ]
              : curZoneId === 'panel_zugkocsma'
              ? [
                  { xPct: 0.056, yPct: 0.275, radius: 135, color: '132, 186, 240', intensity: 0.24 },
                  { xPct: 0.390, yPct: 0.250, radius: 95, color: '132, 186, 240', intensity: 0.16 },
                  { xPct: 0.692, yPct: 0.250, radius: 95, color: '132, 186, 240', intensity: 0.16 },
                  { xPct: 0.246, yPct: 0.545, radius: 120, color: '255, 138, 172', intensity: 0.24 },
                  { xPct: 0.376, yPct: 0.258, radius: 165, color: '255, 198, 108', intensity: 0.34 },
                  { xPct: 0.618, yPct: 0.258, radius: 165, color: '255, 198, 108', intensity: 0.34 },
                  { xPct: 0.905, yPct: 0.390, radius: 145, color: '255, 188, 96', intensity: 0.28 }
                ]
              : curZoneId === 'panel_playground'
              ? [
                  { xPct: 0.2815, yPct: 0.2539, radius: 185, color: '255, 198, 108', intensity: 0.44 },
                  { xPct: 0.6886, yPct: 0.2387, radius: 185, color: '255, 198, 108', intensity: 0.44 },
                  { xPct: 0.9060, yPct: 0.2387, radius: 185, color: '255, 198, 108', intensity: 0.42 }
                ]
              : config.lamps;

          const drawLight = (
            xPct: number,
            yPct: number,
            radius: number,
            color: string,
            intensity: number,
            scaleY = 1
          ) => {
            const lx = xPct * w;
            const ly = yPct * h;
            const rad = radius * (h / 502);
            ctx.globalAlpha = Math.min(1, intensity);
            const sprite = getGlowSprite(color, 64);
            if (scaleY !== 1) {
              ctx.save();
              ctx.translate(lx, ly);
              ctx.scale(1, scaleY);
              ctx.drawImage(sprite, -rad, -rad, rad * 2, rad * 2);
              ctx.restore();
            } else {
              ctx.drawImage(sprite, lx - rad, ly - rad, rad * 2, rad * 2);
            }
          };

          if (lampScale > 0.01 && !disableDefaultLampsRef.current) {
            for (let i = 0; i < activeLamps.length; i++) {
              const lamp = activeLamps[i];
              const flicker = prefersReduced
                ? 1
                : theme === 'panel' && curZoneId !== 'room' && curZoneId !== 'bathroom' && curZoneId !== 'panel' && curZoneId !== 'panel_f3' && i === 2
                ? Math.sin(t * 17.5) > 0.88 ? 0.62 : 0.92 + Math.sin(t * 3.1) * 0.08
                : 0.93 + Math.sin(t * (2.2 + i * 0.7) + i * 2.1) * 0.07;
              drawLight(lamp.xPct, lamp.yPct, lamp.radius * (0.96 + flicker * 0.04), lamp.color, lamp.intensity * flicker * lampScale);
            }
          }

          // Night-only ground light pools strictly directly beneath real drawn lamps & backlit shop signs
          const nightPoolScale = tod.outdoorLampFactor;
          if (nightPoolScale > 0.03 && !disableDefaultLampsRef.current) {
            const groundPools: { xPct: number; yPct: number; radius: number; color: string; intensity: number; scaleY: number }[] =
              curZoneId === 'panel_parking'
                ? [
                    // Pools strictly under real streetlamp poles & right in front of the Nemzeti Dohánybolt
                    { xPct: 0.499, yPct: 0.59, radius: 175, color: '255, 194, 102', intensity: 0.28, scaleY: 0.34 },
                    { xPct: 0.716, yPct: 0.59, radius: 165, color: '255, 190, 96', intensity: 0.24, scaleY: 0.34 },
                    { xPct: 0.895, yPct: 0.76, radius: 195, color: '255, 206, 130', intensity: 0.30, scaleY: 0.30 }
                  ]
                : curZoneId === 'panel_courtyard'
                ? [
                    // Pools strictly under left/right caged wall lamps & central entrance door
                    { xPct: 0.285, yPct: 0.76, radius: 220, color: '255, 192, 98', intensity: 0.28, scaleY: 0.30 },
                    { xPct: 0.487, yPct: 0.76, radius: 210, color: '255, 198, 112', intensity: 0.26, scaleY: 0.30 },
                    { xPct: 0.688, yPct: 0.76, radius: 220, color: '255, 192, 98', intensity: 0.28, scaleY: 0.30 }
                  ]
                : curZoneId === 'panel_storage'
                ? [
                    // Pools strictly under the three real caged wall lamps
                    { xPct: 0.194, yPct: 0.76, radius: 205, color: '255, 190, 96', intensity: 0.26, scaleY: 0.30 },
                    { xPct: 0.285, yPct: 0.76, radius: 205, color: '255, 190, 96', intensity: 0.26, scaleY: 0.30 },
                    { xPct: 0.688, yPct: 0.76, radius: 210, color: '255, 192, 102', intensity: 0.28, scaleY: 0.30 }
                  ]
                : curZoneId === 'panel_playground'
                ? [
                    // Pools strictly under the three real lantern posts
                    { xPct: 0.282, yPct: 0.66, radius: 220, color: '255, 192, 98', intensity: 0.30, scaleY: 0.32 },
                    { xPct: 0.689, yPct: 0.66, radius: 220, color: '255, 192, 98', intensity: 0.30, scaleY: 0.32 },
                    { xPct: 0.906, yPct: 0.66, radius: 220, color: '255, 192, 98', intensity: 0.30, scaleY: 0.32 }
                  ]
                : [];
            for (const gp of groundPools) {
              drawLight(gp.xPct, gp.yPct, gp.radius, gp.color, gp.intensity * nightPoolScale, gp.scaleY);
            }
          }

          for (const dl of dynLightsRef.current) {
            const pulse = prefersReduced ? 1 : 0.88 + Math.sin(t * 3.1 + dl.xPct * 12) * 0.12;
            drawLight(dl.xPct, dl.yPct, dl.radius, dl.color, dl.intensity * pulse, dl.scaleY ?? 1);
          }
          ctx.globalAlpha = 1;
          ctx.restore();
        }

        // Open garage #4 (night pawnshop) warm interior light & billowing cigarette smoke (22:00–05:00 only)
        if (renderForeground && curZoneId === 'panel_garages' && getTimeBucket(minutesRef.current) === 'ejjel') {
          drawGarage4NightSpill(ctx, w, h, t, prefersReduced);
        }
        // Thick stale cigarette smoke haze inside garage #4 pawnshop & basement zugkocsma
        if (renderForeground && (curZoneId === 'panel_garage4' || curZoneId === 'panel_zugkocsma')) {
          drawGarage4SmokeHaze(ctx, w, h, t, prefersReduced);
        }

        // === 3D VOLUMETRIC WINDOW SHAFTS ===
        if (renderBeams && isPanelIndoor && zoneWindows) {
          const shimmer = prefersReduced ? 1 : 0.96 + Math.sin(t * 0.85) * 0.04;
          const buildDepthMaskedSil = (sil: CleanSilhouette, ow: number, oh: number, headKeep: number, chestKeep: number) => {
            const mw = Math.max(2, Math.ceil(ow)), mh = Math.max(2, Math.ceil(oh));
            ensureSize(shadowScratch, mw, mh);
            sctx.setTransform(1, 0, 0, 1, 0, 0);
            sctx.globalCompositeOperation = 'source-over';
            sctx.globalAlpha = 1;
            sctx.clearRect(0, 0, mw, mh);
            sctx.imageSmoothingEnabled = true;
            sctx.drawImage(sil.upright, 0, 0, mw, mh);
            sctx.globalCompositeOperation = 'source-in';
            const topF = Math.max(0.05, Math.min(0.45, sil.headPxY / sil.sh));
            const botF = Math.max(topF + 0.25, Math.min(1, sil.footPxY / sil.sh));
            const vg = sctx.createLinearGradient(0, topF * mh, 0, botF * mh);
            vg.addColorStop(0, `rgba(0,0,0,${headKeep.toFixed(3)})`);
            vg.addColorStop(0.32, `rgba(0,0,0,${chestKeep.toFixed(3)})`);
            vg.addColorStop(0.68, 'rgba(0,0,0,0.92)');
            vg.addColorStop(1, 'rgba(0,0,0,1)');
            sctx.fillStyle = vg;
            sctx.fillRect(0, 0, mw, mh);
            sctx.globalCompositeOperation = 'source-over';
            return { mw, mh };
          };

          const carveVolumetricRay = (
            sil: CleanSilhouette, ox: number, oy: number, ow: number, oh: number,
            dx: number, dy: number, reach: number, maxAlpha: number, headKeep: number, chestKeep: number
          ) => {
            const { mw, mh } = buildDepthMaskedSil(sil, ow, oh, headKeep, chestKeep);
            const steps = 3;
            bctx.save();
            bctx.imageSmoothingEnabled = true;
            for (let s = 1; s <= steps; s++) {
              const frac = s / steps;
              const d = frac * reach;
              const dw = ow * (1 + frac * 0.14);
              const dh = oh * (1 + frac * 0.04);
              bctx.globalAlpha = maxAlpha * Math.pow(1 - frac, 1.3) * 1.48;
              bctx.drawImage(shadowScratch, 0, 0, mw, mh, ox + dx * d - (dw - ow) * 0.5, oy + dy * d - (dh - oh) * 0.25, dw, dh);
            }
            bctx.restore();
          };

          for (const win of zoneWindows) {
            if (win.kind === 'exterior') continue;
            const wx = win.x * bw, wy = win.y * bh, ww = win.w * bw, wh = win.h * bh;
            const sScale = win.kind === 'bounce' ? 0.45 : win.kind === 'frosted' ? 0.9 : 1;
            const lOp = renderBeamsBack ? 0.88 : 0.4;

            bctx.setTransform(1, 0, 0, 1, 0, 0);
            bctx.globalCompositeOperation = 'source-over';
            bctx.globalAlpha = 1;
            bctx.clearRect(0, 0, bw, bh);
            bctx.save();

            let dirX = tod.beamSkewX, dirY = 1, originX = wx + ww * 0.5, originY = wy + wh * 0.12;
            const shaftTex = getTintedShaftTexture(tod.beamColor);

            if (win.kind === 'doorway') {
              dirX = -1; dirY = 0.12 + tod.beamSkewX * 0.12;
              const reachLen = Math.max(bw * 0.22, wx + ww * 0.6 - Math.max(bw * 0.36, wx - bw * (0.16 + tod.beamLength * 0.22)));
              originX = wx + ww * 0.85; originY = wy + wh * 0.5;
              bctx.save();
              bctx.globalCompositeOperation = 'lighter';
              bctx.translate(wx + ww * 0.72, wy + wh * 0.52);
              bctx.rotate(Math.PI * 0.5 - (0.1 + tod.beamSkewX * 0.1));
              bctx.globalAlpha = Math.min(0.78, tod.beamAlpha * 0.78 * lOp * shimmer);
              bctx.drawImage(shaftTex, -wh * 0.85, 0, wh * 1.7, reachLen * 1.15);
              bctx.restore();
              if (tod.cityGlowAlpha > 0.02) {
                bctx.save();
                bctx.globalCompositeOperation = 'lighter';
                bctx.translate(wx + ww * 0.72, wy + wh * 0.6);
                bctx.rotate(Math.PI * 0.5 - 0.08);
                bctx.globalAlpha = Math.min(0.65, tod.cityGlowAlpha * 0.5 * lOp * shimmer);
                bctx.drawImage(getTintedShaftTexture(tod.cityGlowColor), -wh * 0.72, 0, wh * 1.44, reachLen * 0.92);
                bctx.restore();
              }
            } else {
              const sillY = wy + wh + (win.sillDrop ?? 0) * bh;
              const dropV = Math.max(28, (win.reachY ?? 0.95) * bh - sillY) * Math.min(1.18, Math.max(0.62, tod.beamLength));
              const endY = Math.min(bh * 0.995, sillY + dropV);
              const shiftX = tod.beamSkewX * (dropV + wh * 0.55) * 0.96;
              const dropH = Math.max(24, endY - sillY);
              const skew = shiftX / Math.max(24, dropH + wh * 0.35);
              const glassLead = wh * 0.14;
              const winCx = wx + ww * 0.5;
              const perspFan = curZoneId === 'room' || curZoneId === 'panel' || curZoneId === 'panel_f3' ? 0.58 : 0.36;
              dirX = shiftX; dirY = dropH + wh * 0.35; originX = winCx; originY = sillY - glassLead;

              const pCount = win.kind === 'window' ? win.panes ?? 1 : 1;
              const gap = pCount > 1 ? 0.025 : 0;
              const defW = (1 - gap * (pCount - 1)) / pCount;
              const panes = win.paneRects ?? Array.from({ length: pCount }, (_, i) => ({ x: i * (defW + gap), w: defW }));
              const patchTex = getTintedFloorPatchTexture(tod.beamColor);

              bctx.globalCompositeOperation = 'lighter';
              if (renderBeamsBack) {
                const rimH = Math.max(3, wh * 0.07);
                const rg = bctx.createLinearGradient(0, sillY - rimH * 0.4, 0, sillY + rimH * 1.1);
                rg.addColorStop(0, rgbCss(tod.beamColor, 0));
                rg.addColorStop(0.45, rgbCss(tod.beamColor, Math.min(0.45, tod.beamAlpha * 0.44 * sScale * shimmer)));
                rg.addColorStop(1, rgbCss(tod.beamColor, 0));
                bctx.fillStyle = rg;
                for (const pr of panes) bctx.fillRect(wx + pr.x * ww, sillY - rimH * 0.4, pr.w * ww, rimH * 1.5);
              }

              const baseA = Math.min(0.76, tod.beamAlpha * 0.72 * sScale * lOp * shimmer);
              const spread = renderBeamsFront ? 1.14 : 1;
              const floorTopY = Math.max(sillY + dropH * 0.25, bh * (curZoneId === 'panel' || curZoneId === 'panel_f3' ? 0.75 : curZoneId === 'room' ? 0.67 : 0.66));
              const floorH = Math.max(18, Math.min(bh * 0.99, endY) - floorTopY);
              const floorDrop = floorTopY - sillY;
              const floorA = Math.min(0.42, tod.beamAlpha * 0.34 * sScale * shimmer);

              for (let p = 0; p < panes.length; p++) {
                const pr = panes[p];
                const paneW = pr.w * ww;
                const pCx = wx + pr.x * ww + paneW * 0.5;
                const pSkew = skew + ((pCx - winCx) * perspFan) / Math.max(24, dropH);
                const drift = prefersReduced ? 0 : Math.sin(t * 0.5 + p * 2.1) * paneW * 0.025;
                const dw = paneW * 1.92 * spread;

                bctx.save();
                bctx.translate(pCx + drift, sillY);
                bctx.transform(1, 0, pSkew, 1, 0, 0);
                bctx.globalAlpha = baseA;
                bctx.drawImage(shaftTex, -dw * 0.5, -glassLead, dw, glassLead + dropH);
                bctx.restore();

                if (renderBeamsBack) {
                  const fW = paneW * 1.88 * (1 + (floorDrop / Math.max(1, dropH)) * perspFan * 0.35);
                  bctx.save();
                  bctx.globalAlpha = floorA;
                  bctx.translate(pCx + floorDrop * pSkew, floorTopY);
                  bctx.transform(1, 0, pSkew, 1, 0, 0);
                  bctx.drawImage(patchTex, -fW * 0.5, 0, fW, floorH);
                  bctx.restore();
                }
              }

              if (renderBeamsBack && tod.cityGlowAlpha > 0.02) {
                const cr = Math.max(ww * 0.95, bh * 0.24) * (win.kind === 'bounce' ? 0.58 : 1);
                bctx.save();
                bctx.beginPath();
                bctx.rect(wx - ww * 0.45, sillY - 2, ww * 1.9, bh - sillY + 4);
                bctx.clip();
                bctx.globalAlpha = Math.min(0.46, tod.cityGlowAlpha * 0.4 * sScale * shimmer);
                bctx.drawImage(getGlowSprite('255, 146, 58', 64), winCx - cr, sillY + cr * 0.2 - cr, cr * 2, cr * 2);
                bctx.restore();
              }
            }

            if (renderBeamsFront) {
              bctx.globalCompositeOperation = 'source-atop';
              for (const p of particlesRef.current) {
                const tw = prefersReduced ? 0.9 : 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * (2.6 + (p.phase % 2)) + p.phase), 2);
                const r = Math.max(1.2, p.size * 2.8 * bxScale * (0.8 + p.y * 0.85));
                bctx.globalAlpha = Math.min(1, p.alpha * 1.15 * tw);
                bctx.drawImage(beamDustSprite, p.x * bw - r, p.y * bh - r, r * 2, r * 2);
              }
            }

            // Explicitly reset alpha=1 before destination-out shadow carving
            bctx.globalAlpha = 1;
            bctx.globalCompositeOperation = 'destination-out';
            const rLen = Math.hypot(dirX, dirY) || 1;
            const ux = dirX / rLen, uy = dirY / rLen;
            const castDist = Math.max(bw, bh) * 0.85;
            const sillNorm = win.y + win.h + (win.sillDrop ?? 0);

            for (const occ of occluders) {
              const ox = occ.x * bxScale, oy = occ.y * byScale, ow = occ.w * bxScale, oh = occ.h * byScale;
              const cx = ox + ow * 0.5, cy = oy + oh * 0.5;
              const depthT = smoothstep(sillNorm + 0.06, 0.96, (occ.y + occ.h) / h);
              const isDoor = win.kind === 'doorway';
              if (isDoor ? cx > originX + 6 : cy + oh * 0.5 < originY) continue;

              const sil = occ.spriteCanvas ? extractCleanSilhouette(occ.spriteCanvas, now) : null;
              if (sil) {
                const bodyH = (sil.bodyPxH / sil.sh) * oh;
                const shSkew = isDoor ? -1.05 : Math.max(-1.35, Math.min(1.35, tod.beamSkewX * 0.98 + Math.max(-1, Math.min(1, (cx - (wx + ww * 0.5)) / Math.max(ww * 0.65, 20))) * 0.28));
                const shH = bodyH * (isDoor ? 0.54 : Math.min(1.05, Math.max(0.42, tod.beamLength * 0.78)));
                const rn = isDoor ? 1 : Math.hypot(shSkew, 1) || 1;
                if (renderBeamsBack) {
                  carveVolumetricRay(
                    sil, ox, oy, ow, oh, isDoor ? ux : shSkew / rn, isDoor ? uy : 1 / rn,
                    isDoor ? Math.max(ow * 2.2, bw * 0.24) : Math.max(oh * 0.9, bh * 0.3),
                    occ.opacity * (isDoor ? 0.26 * (1 - depthT * 0.28) : 0.25 * (1 - depthT * 0.34)),
                    isDoor ? 0.32 + (1 - depthT) * 0.35 : 0.06 + (1 - depthT) * 0.22,
                    isDoor ? 0.78 : 0.48 + (1 - depthT) * 0.32
                  );
                  drawFlippedShadow(
                    bctx, sil, ox, oy, ow, oh, shSkew, shH,
                    `rgba(0,0,0,${occ.opacity * (isDoor ? 0.95 : 0.96)})`,
                    `rgba(0,0,0,${occ.opacity * (isDoor ? 0.72 : 0.78)})`,
                    `rgba(0,0,0,${occ.opacity * (isDoor ? 0.24 : 0.28)})`,
                    0.6
                  );
                }
                if (renderBeamsFront) {
                  const { mw, mh } = buildDepthMaskedSil(
                    sil, ow, oh,
                    isDoor ? 0.35 + (1 - depthT) * 0.25 : 0.22 + (1 - depthT) * 0.28,
                    isDoor ? 0.68 : 0.62 + (1 - depthT) * 0.2
                  );
                  bctx.save();
                  bctx.imageSmoothingEnabled = true;
                  bctx.globalAlpha = occ.opacity * (isDoor ? 0.62 - depthT * 0.22 : 0.68 - depthT * 0.32);
                  bctx.drawImage(shadowScratch, 0, 0, mw, mh, ox, oy, ow, oh);
                  bctx.restore();
                }
              } else if (renderBeamsBack) {
                if (isDoor) {
                  bctx.fillStyle = `rgba(0,0,0,${occ.opacity * 0.88})`;
                  bctx.beginPath();
                  bctx.moveTo(ox + ow * 0.35, oy); bctx.lineTo(ox + ow * 0.35, oy + oh);
                  bctx.lineTo(ox + ux * castDist, oy + oh + uy * castDist + oh * 0.18);
                  bctx.lineTo(ox + ux * castDist, oy + uy * castDist - oh * 0.18);
                  bctx.closePath(); bctx.fill();
                } else {
                  const pen = Math.max(4, ow * 0.24);
                  bctx.fillStyle = `rgba(0,0,0,${occ.opacity * 0.88})`;
                  bctx.fillRect(ox, oy, ow, oh);
                  bctx.fillStyle = `rgba(0,0,0,${occ.opacity * 0.58})`;
                  bctx.beginPath();
                  bctx.moveTo(ox + 1, oy + 2); bctx.lineTo(ox + ow - 1, oy + 2);
                  bctx.lineTo(ox + ow + ux * castDist + pen, oy + uy * castDist);
                  bctx.lineTo(ox + ux * castDist - pen, oy + uy * castDist);
                  bctx.closePath(); bctx.fill();
                }
              }
            }

            bctx.restore();
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(beamCanvas, 0, 0, w, h);
            ctx.restore();

            if (renderBeamsBack && curZoneId === 'room' && win.kind === 'window' && weatherRef.current.length > 0) {
              const wwx = win.x * w, wwy = win.y * h, www = win.w * w, wwh = win.h * h;
              ctx.save();
              clipWindowPanes(ctx, win, wwx, wwy, www, wwh);
              drawWeatherParticles(ctx, weatherRef.current, wwx, wwy, www, wwh, tod, t, www / 280);
              ctx.restore();
            }
          }
        }

        // Soft cast floor shadows for characters in front of windows
        if (renderForeground && isPanelIndoor && zoneWindows) {
          const mainWin = zoneWindows.find((zw) => zw.kind === 'window' || zw.kind === 'frosted');
          if (mainWin && tod.beamAlpha > 0.15) {
            const winCx = (mainWin.x + mainWin.w * 0.5) * w, winW = mainWin.w * w;
            const scaleY = Math.min(0.82, Math.max(0.32, tod.beamLength * 0.58));
            const wL = (mainWin.x - 0.18) * w, wR = (mainWin.x + mainWin.w + 0.18) * w;
            const minBotY = mainWin.y * h + mainWin.h * h * 0.5;
            for (const occ of occluders) {
              const cx = occ.x + occ.w * 0.5;
              if (cx < wL || cx > wR || occ.y + occ.h < minBotY) continue;
              const shA = Math.min(0.22, tod.beamAlpha * 0.3 * occ.opacity);
              const sil = occ.spriteCanvas ? extractCleanSilhouette(occ.spriteCanvas, now) : null;
              if (sil) {
                const skew = Math.max(-1.2, Math.min(1.2, tod.beamSkewX * 0.88 + Math.max(-1, Math.min(1, (cx - winCx) / Math.max(winW * 0.65, 20))) * 0.22));
                drawFlippedShadow(
                  ctx, sil, occ.x, occ.y, occ.w, occ.h, skew, (sil.bodyPxH / sil.sh) * occ.h * scaleY,
                  `rgba(6,10,20,${shA})`, `rgba(6,10,20,${shA * 0.45})`, 'rgba(6,10,20,0)', 0.55,
                  { selfOcc: occ, occluders, now }
                );
              } else {
                const fy = occ.y + occ.h, sLen = Math.min(h * 0.22, occ.h * scaleY * 0.68);
                const ex = cx + sLen * tod.beamSkewX * 0.65, ey = fy + sLen * 0.34;
                const sg = ctx.createLinearGradient(cx, fy, ex, ey);
                sg.addColorStop(0, `rgba(6,10,20,${shA})`); sg.addColorStop(1, 'rgba(6,10,20,0)');
                ctx.fillStyle = sg;
                ctx.beginPath(); ctx.moveTo(occ.x, fy - 2); ctx.lineTo(occ.x + occ.w, fy - 2);
                ctx.lineTo(ex + occ.w * 0.65, ey); ctx.lineTo(ex - occ.w * 0.65, ey); ctx.closePath(); ctx.fill();
              }
            }
          }
        }

        if (!renderForeground) return;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Outdoor polygon sunbeam stripes removed — daylight uses a massive circular off-screen sun in OverworldMap

        const inDim = isPanelIndoor ? 0.34 : 1;
        const szScale = theme === 'mystic' ? 1.5 : 1;
        for (const p of particlesRef.current) {
          const tw = prefersReduced ? 0.8 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3 + p.phase));
          const r = p.size * szScale * 3.2;
          ctx.globalAlpha = Math.min(1, p.alpha * tw * inDim);
          ctx.drawImage(getGlowSprite(p.color, 24), p.x * w - r, p.y * h - r, r * 2, r * 2);
        }
        ctx.globalAlpha = 1;

        if (!isPanelIndoor && weatherRef.current.length > 0) {
          ctx.globalCompositeOperation = 'source-over';
          drawWeatherParticles(ctx, weatherRef.current, 0, 0, w, h, tod, t, w / 900);
          ctx.globalCompositeOperation = 'lighter';
        }

        if (burstsRef.current.length > 0) {
          burstsRef.current = burstsRef.current.filter((b) => now - b.birth < b.duration);
          for (const b of burstsRef.current) {
            const p = (now - b.birth) / b.duration, ease = 1 - Math.pow(1 - p, 3);
            const bx = b.xPct * w, by = b.yPct * h;
            ctx.strokeStyle = b.color;
            ctx.globalAlpha = Math.max(0, 1 - p) * 0.85;
            ctx.lineWidth = Math.max(1, 5 * (1 - p));
            ctx.beginPath(); ctx.arc(bx, by, 14 + ease * 82, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = b.color;
            for (const sp of b.sparks) {
              const ss = Math.max(1, sp.size * (1 - p * 0.7));
              ctx.fillRect(Math.round(bx + Math.cos(sp.angle) * sp.speed * ease - ss / 2), Math.round(by + Math.sin(sp.angle) * sp.speed * ease - ss / 2), ss, ss);
            }
            ctx.globalAlpha = 1;
          }
        }
        ctx.restore();

        // Cached edge vignette (zero per-frame radial gradient allocation!)
        const vigA = config.vignetteStrength * (isPanelIndoor ? 1 : 0.26 + (1 - tod.exteriorDayMix) * 0.78);
        ctx.drawImage(getVignetteCanvas(w, h, vigA), 0, 0, w, h);
      } catch {
        // Keep animation loop alive if a transient canvas read fails
      }
    };

    const entry: RegisteredRenderer = {
      order: layerOrder,
      canvas,
      getTargets: () => ({ playerEl: playerRef.current?.current ?? null, npcMap: npcsRef.current?.current ?? null }),
      getTime: () => ({ minutes: minutesRef.current, season: seasonRef.current }),
      getWeather: () => weatherIdRef.current,
      render: renderFrame
    };
    activeRenderers.add(entry);
    ensureSharedLightingLoop();
    renderFrame(performance.now(), null);

    return () => {
      activeRenderers.delete(entry);
      if (activeRenderers.size === 0 && sharedRafId !== 0) {
        cancelAnimationFrame(sharedRafId);
        sharedRafId = 0;
      }
      ro.disconnect();
    };
  }, [theme, layer, isStatic, season, needDust, needWeather]);

  const resolvedStyle =
    zIndexOverride !== undefined
      ? { ...LAYER_STYLES[layer], zIndex: zIndexOverride }
      : LAYER_STYLES[layer];

  return (
    <canvas
      ref={canvasRef}
      style={resolvedStyle}
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
};
