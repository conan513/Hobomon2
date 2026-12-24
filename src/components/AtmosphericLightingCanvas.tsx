import React, { useEffect, useRef } from 'react';
import { ZoneId } from '../types/game';
import { BEDROOM_WINDOW_DAY_IMG, ZONE_LIGHTING } from '../utils/hdAssets';
import {
  START_GAME_MINUTES,
  STATIC_LIGHT_OCCLUDERS,
  ZONE_WINDOWS,
  ZoneWindowSpec,
  getTimeOfDayLighting,
  rgbCss
} from '../utils/timeOfDay';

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
  id: number;
  xPct: number;
  yPct: number;
  color: string;
  birth: number;
  duration: number;
  sparks: { angle: number; speed: number; size: number }[];
}

export interface OccluderBox {
  x: number; // canvas px
  y: number;
  w: number;
  h: number;
  opacity: number;
  spriteCanvas?: HTMLCanvasElement;
}

interface AtmosphericLightingCanvasProps {
  theme: 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';
  zoneId?: ZoneId;
  gameMinutes?: number;
  playerLightPct?: { x: number; y: number } | null;
  playerTargetRef?: React.RefObject<HTMLElement | null>;
  npcTargetsRef?: React.RefObject<Record<string, HTMLElement | null>>;
  dynamicLights?: { xPct: number; yPct: number; radius: number; color: string; intensity: number }[];
  burstTrigger?: { id: number; xPct: number; yPct: number; color: string } | null;
  /** 'gi_color' / 'gi_bounce' apply real CSS-blended interior Global Illumination directly onto the room backdrop; 'backdrop' paints exterior window/glass strictly behind characters; 'beams_back' paints 3D back light shafts & floor patches behind characters; 'foreground' paints lamps/soft shadows/vignette; 'beams' renders screen-blended foreground veil, rim light & dust; 'both' renders all. */
  layer?: 'gi_color' | 'gi_bounce' | 'backdrop' | 'beams_back' | 'foreground' | 'beams' | 'both';
  className?: string;
}

interface CleanSilhouette {
  upright: HTMLCanvasElement;
  flipped: HTMLCanvasElement;
  sw: number;
  sh: number;
  /** Lowest opaque pixel row + 1 (exact bottom edge of boots, excluding floor shadow). */
  footPxY: number;
  /** Highest opaque pixel row (exact top edge of hat/hair). */
  headPxY: number;
  /** Height in sprite pixels from headPxY (inclusive) to footPxY (exclusive). */
  bodyPxH: number;
}

interface SilhouetteBuffers {
  read: HTMLCanvasElement;
  upright: HTMLCanvasElement;
  flipped: HTMLCanvasElement;
  upImg: ImageData | null;
  flImg: ImageData | null;
  lastFrameId: number;
  lastResult: CleanSilhouette | null;
}

/** Shared across backdrop/foreground/beams instances so each sprite is sampled at most once per rendered frame (ZERO multi-frame lag!). */
const SHARED_SILHOUETTE_CACHE = new WeakMap<HTMLCanvasElement, SilhouetteBuffers>();

/** Alpha threshold that strips translucent baked floor shadows (max ~167) and soft glows while preserving all solid character pixels (255). */
const SILHOUETTE_ALPHA_THRESHOLD = 210;

let activeLightingFrameId = 1;
let lastLightingFlushNow = -9999;
let lastIdleLightingFrameNow = -9999;
const afterMoveRenderers = new Set<(now: number) => void>();

/**
 * Synchronously re-renders all active character-lighting canvases immediately after player/camera DOM transforms update.
 * Guarantees 0.00px / 0-frame lag between character movement and its rim highlights, 3D shadows & cast floor shadows.
 */
export function flushCharacterLighting(): void {
  if (afterMoveRenderers.size === 0) return;
  const now = performance.now();
  activeLightingFrameId += 1;
  lastLightingFlushNow = now;
  afterMoveRenderers.forEach((fn) => fn(now));
}

function extractCleanSilhouette(
  source: HTMLCanvasElement,
  frameId: number
): CleanSilhouette | null {
  try {
    const sw = source.width;
    const sh = source.height;
    if (sw <= 0 || sh <= 0) return null;

    let bufs = SHARED_SILHOUETTE_CACHE.get(source);
    if (!bufs) {
      bufs = {
        read: document.createElement('canvas'),
        upright: document.createElement('canvas'),
        flipped: document.createElement('canvas'),
        upImg: null,
        flImg: null,
        lastFrameId: -1,
        lastResult: null
      };
      SHARED_SILHOUETTE_CACHE.set(source, bufs);
    }

    if (
      bufs.lastResult &&
      bufs.lastResult.sw === sw &&
      bufs.lastResult.sh === sh &&
      bufs.lastFrameId === frameId
    ) {
      return bufs.lastResult;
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

    rctx.globalCompositeOperation = 'source-over';
    rctx.clearRect(0, 0, sw, sh);
    rctx.drawImage(source, 0, 0);
    const sd = rctx.getImageData(0, 0, sw, sh).data;

    if (!bufs.upImg || bufs.upImg.width !== sw || bufs.upImg.height !== sh) {
      bufs.upImg = uctx.createImageData(sw, sh);
    }
    const ud = bufs.upImg.data;
    ud.fill(0);
    let minY = sh;
    let maxY = -1;

    for (let y = 0; y < sh; y++) {
      const rowOff = y * sw * 4;
      for (let x = 0; x < sw; x++) {
        const i = rowOff + x * 4;
        if (sd[i + 3] >= SILHOUETTE_ALPHA_THRESHOLD) {
          ud[i + 3] = 255;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxY < 0) {
      bufs.lastFrameId = frameId;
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
      const sy = maxY - dy;
      const srcRow = sy * sw * 4;
      const dstRow = dy * sw * 4;
      for (let x = 0; x < sw; x++) {
        fd[dstRow + x * 4 + 3] = ud[srcRow + x * 4 + 3];
      }
    }
    fctx.putImageData(bufs.flImg, 0, 0);

    const res: CleanSilhouette = {
      upright: bufs.upright,
      flipped: bufs.flipped,
      sw,
      sh,
      footPxY: maxY + 1,
      headPxY: minY,
      bodyPxH
    };
    bufs.lastFrameId = frameId;
    bufs.lastResult = res;
    return res;
  } catch {
    return null;
  }
}

const SHAFT_TEX_W = 96;
const SHAFT_TEX_H = 128;
const PATCH_TEX_SIZE = 64;
let cachedShaftAlphaCanvas: HTMLCanvasElement | null = null;
let cachedTintedShaftCanvas: HTMLCanvasElement | null = null;
let cachedTintedShaftKey = '';
let cachedPatchAlphaCanvas: HTMLCanvasElement | null = null;
let cachedTintedPatchCanvas: HTMLCanvasElement | null = null;
let cachedTintedPatchKey = '';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(0.0001, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function mixRgb(
  a: { r: number; g: number; b: number },
  b: { r: number; g: number; b: number },
  t: number
): { r: number; g: number; b: number } {
  const k = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k)
  };
}

/**
 * Generates a cached 96x128 flat-top rectangular window-pane volumetric light alpha mask.
 * Uniform across the pane aperture with silky feathered edges (no center spotlight blob, no hard razor lines)
 * and a vertical profile that stays clear over the upper sky, peaks softly at the window sill, and decays into the room.
 */
function getShaftAlphaTexture(): HTMLCanvasElement {
  if (cachedShaftAlphaCanvas) return cachedShaftAlphaCanvas;
  const c = document.createElement('canvas');
  c.width = SHAFT_TEX_W;
  c.height = SHAFT_TEX_H;
  const sctx = c.getContext('2d');
  if (!sctx) {
    cachedShaftAlphaCanvas = c;
    return c;
  }
  const img = sctx.createImageData(SHAFT_TEX_W, SHAFT_TEX_H);
  const d = img.data;
  for (let y = 0; y < SHAFT_TEX_H; y++) {
    const v = y / (SHAFT_TEX_H - 1); // 0 = lower glass entry, ~0.12 = sill ledge, 1 = foreground floor
    const rise = smoothstep(0.0, 0.14, v);
    const decay = Math.pow(1 - v, 1.2);
    const vFall = Math.min(1, rise * decay * 1.28);

    // Continuous 3D perspective widening from pane width at sill (0.49) to flared beam near camera (0.78)
    const depthV = Math.max(0, (v - 0.10) / 0.90);
    const halfEdge = 0.49 + depthV * 0.29;
    const feather = 0.13 + depthV * 0.11;
    const row = y * SHAFT_TEX_W * 4;
    for (let x = 0; x < SHAFT_TEX_W; x++) {
      const u = (x / (SHAFT_TEX_W - 1)) * 2 - 1;
      const hFall = 1 - smoothstep(halfEdge - feather, halfEdge + feather, Math.abs(u));
      const i = row + x * 4;
      d[i] = 255;
      d[i + 1] = 255;
      d[i + 2] = 255;
      d[i + 3] = Math.round(Math.min(1, hFall * vFall) * 255);
    }
  }
  sctx.putImageData(img, 0, 0);
  cachedShaftAlphaCanvas = c;
  return c;
}

function getFloorPatchAlphaTexture(): HTMLCanvasElement {
  if (cachedPatchAlphaCanvas) return cachedPatchAlphaCanvas;
  const c = document.createElement('canvas');
  c.width = PATCH_TEX_SIZE;
  c.height = PATCH_TEX_SIZE;
  const pctx = c.getContext('2d');
  if (!pctx) {
    cachedPatchAlphaCanvas = c;
    return c;
  }
  const img = pctx.createImageData(PATCH_TEX_SIZE, PATCH_TEX_SIZE);
  const d = img.data;
  for (let y = 0; y < PATCH_TEX_SIZE; y++) {
    const v = y / (PATCH_TEX_SIZE - 1);
    const vy = smoothstep(0.0, 0.36, v) * (1 - smoothstep(0.62, 0.99, v));
    // Smooth perspective flare across the parquet floor plane
    const halfEdge = 0.50 + v * 0.28;
    const feather = 0.16 + v * 0.10;
    const row = y * PATCH_TEX_SIZE * 4;
    for (let x = 0; x < PATCH_TEX_SIZE; x++) {
      const u = (x / (PATCH_TEX_SIZE - 1)) * 2 - 1;
      const hx = 1 - smoothstep(halfEdge - feather, halfEdge + feather, Math.abs(u));
      const i = row + x * 4;
      d[i] = 255;
      d[i + 1] = 255;
      d[i + 2] = 255;
      d[i + 3] = Math.round(Math.min(1, hx * vy) * 255);
    }
  }
  pctx.putImageData(img, 0, 0);
  cachedPatchAlphaCanvas = c;
  return c;
}

function tintAlphaCanvas(
  source: HTMLCanvasElement,
  target: HTMLCanvasElement | null,
  prevKey: string,
  color: { r: number; g: number; b: number }
): { canvas: HTMLCanvasElement; key: string } {
  const key = `${color.r},${color.g},${color.b}`;
  if (target && prevKey === key) {
    return { canvas: target, key };
  }
  const out = target ?? document.createElement('canvas');
  if (out.width !== source.width || out.height !== source.height) {
    out.width = source.width;
    out.height = source.height;
  }
  const tctx = out.getContext('2d');
  if (tctx) {
    tctx.globalCompositeOperation = 'source-over';
    tctx.clearRect(0, 0, out.width, out.height);
    tctx.drawImage(source, 0, 0);
    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`;
    tctx.fillRect(0, 0, out.width, out.height);
    tctx.globalCompositeOperation = 'source-over';
  }
  return { canvas: out, key };
}

function getTintedShaftTexture(color: { r: number; g: number; b: number }): HTMLCanvasElement {
  const res = tintAlphaCanvas(getShaftAlphaTexture(), cachedTintedShaftCanvas, cachedTintedShaftKey, color);
  cachedTintedShaftCanvas = res.canvas;
  cachedTintedShaftKey = res.key;
  return res.canvas;
}

function getTintedFloorPatchTexture(color: { r: number; g: number; b: number }): HTMLCanvasElement {
  const res = tintAlphaCanvas(getFloorPatchAlphaTexture(), cachedTintedPatchCanvas, cachedTintedPatchKey, color);
  cachedTintedPatchCanvas = res.canvas;
  cachedTintedPatchKey = res.key;
  return res.canvas;
}

// Cached pixel-matched daytime window view (same skyline, all lamps & lit windows OFF)
let cachedBedroomDayImg: HTMLImageElement | null = null;
function getBedroomWindowDayImg(): HTMLImageElement {
  if (!cachedBedroomDayImg) {
    const img = new Image();
    img.src = BEDROOM_WINDOW_DAY_IMG;
    cachedBedroomDayImg = img;
  }
  return cachedBedroomDayImg;
}

// Measured exact glass pane crops in bedroom_window_day_1798152862758.jpg (1264x848)
const DAY_SRC_PANES = [
  { sx: 10, sy: 6, sw: 338, sh: 836 },
  { sx: 454, sy: 6, sw: 356, sh: 836 },
  { sx: 918, sy: 6, sw: 336, sh: 836 }
];

/**
 * Draws the exact pixel-matched daytime Budapest skyline inside the 3 bedroom glass panes
 * (crossfading from the night view so the exact same buildings & lamp pole remain visible,
 * with all streetlamps & apartment lights turned off by day), plus a sun/moon glow locked
 * mathematically opposite tod.beamSkewX.
 */
function drawBedroomExteriorView(
  ctx: CanvasRenderingContext2D,
  win: ZoneWindowSpec,
  wx: number,
  wy: number,
  ww: number,
  wh: number,
  tod: ReturnType<typeof getTimeOfDayLighting>
) {
  const paneRects = win.paneRects ?? [
    { x: 0, w: 0.315 },
    { x: 0.342, w: 0.316 },
    { x: 0.685, w: 0.315 }
  ];

  ctx.save();
  // Clip strictly to the 3 measured glass panes so bedroom frame, mullions & handles stay razor sharp
  ctx.beginPath();
  for (const pr of paneRects) {
    ctx.rect(wx + pr.x * ww, wy, pr.w * ww, wh);
  }
  ctx.clip();

  // Crossfade real pixel-art daytime view (identical skyline & streetlamp pole, ZERO lit lamps!)
  const mix = tod.exteriorDayMix;
  const dayImg = getBedroomWindowDayImg();
  if (mix > 0.01 && dayImg.complete && dayImg.naturalWidth > 0) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = Math.min(1, mix);
    for (let p = 0; p < paneRects.length; p++) {
      const pr = paneRects[p];
      const src = DAY_SRC_PANES[p] ?? DAY_SRC_PANES[0];
      ctx.drawImage(
        dayImg,
        src.sx,
        src.sy,
        src.sw,
        src.sh,
        wx + pr.x * ww,
        wy,
        pr.w * ww,
        wh
      );
    }
    ctx.restore();
  }

  // Subtle time-of-day atmospheric color grade over the real skyline (dawn peach, golden amber, dusk indigo)
  if (tod.phaseId === 'dawn' || tod.phaseId === 'golden' || tod.phaseId === 'dusk') {
    const moodAlpha = tod.phaseId === 'golden' ? 0.34 : 0.38;
    const moodGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    moodGrad.addColorStop(0, rgbCss(tod.extSkyTop, moodAlpha * 0.65));
    moodGrad.addColorStop(0.65, rgbCss(tod.extSkyBottom, moodAlpha * 0.85));
    moodGrad.addColorStop(1, rgbCss(tod.extHorizonGlow, moodAlpha * 0.5));
    ctx.fillStyle = moodGrad;
    ctx.fillRect(wx, wy, ww, wh);
  } else if (mix < 0.8) {
    const glassGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    glassGrad.addColorStop(
      0,
      rgbCss(tod.windowGlassColor, tod.windowGlassAlpha * (1 - mix * 0.65))
    );
    glassGrad.addColorStop(
      1,
      rgbCss(tod.cityGlowColor, tod.cityGlowAlpha * 0.35)
    );
    ctx.fillStyle = glassGrad;
    ctx.fillRect(wx, wy, ww, wh);
  }

  // Celestial body (sun by day, subtle moon by night) positioned mathematically OPPOSITE tod.beamSkewX
  // so incoming rays & shadows can NEVER disagree with where the sun/moon stands in the sky!
  const bodyNormX = Math.max(0.08, Math.min(0.92, 0.5 - tod.beamSkewX * 0.46));
  const bodyX = wx + ww * bodyNormX;
  const bodyY = wy + wh * (0.48 - tod.bodyElevation * 0.34);

  if (tod.skyProgress >= 0) {
    const sunR = ww * 0.28;
    const sunGlow = ctx.createRadialGradient(bodyX, bodyY, 2, bodyX, bodyY, sunR);
    const sunStrength = Math.max(0.25, Math.min(0.85, tod.beamAlpha * 1.1));
    sunGlow.addColorStop(0, rgbCss({ r: 255, g: 252, b: 228 }, sunStrength * 0.82));
    sunGlow.addColorStop(0.18, rgbCss(tod.beamColor, sunStrength * 0.52));
    sunGlow.addColorStop(0.55, rgbCss(tod.extHorizonGlow, sunStrength * 0.18));
    sunGlow.addColorStop(1, rgbCss(tod.extHorizonGlow, 0));
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(bodyX, bodyY, sunR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (tod.isNight) {
    const moonR = ww * 0.19;
    const moonGlow = ctx.createRadialGradient(bodyX, bodyY, 2, bodyX, bodyY, moonR);
    moonGlow.addColorStop(0, 'rgba(226, 238, 255, 0.48)');
    moonGlow.addColorStop(0.28, rgbCss(tod.beamColor, 0.24));
    moonGlow.addColorStop(1, rgbCss(tod.beamColor, 0));
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(bodyX, bodyY, moonR, 0, Math.PI * 2);
    ctx.fill();
    // Crisp small moon disc tucked naturally in the night sky
    ctx.fillStyle = 'rgba(232, 242, 255, 0.72)';
    ctx.beginPath();
    ctx.arc(bodyX, bodyY, Math.max(3, ww * 0.022), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export const AtmosphericLightingCanvas: React.FC<AtmosphericLightingCanvasProps> = ({
  theme,
  zoneId,
  gameMinutes = START_GAME_MINUTES,
  playerTargetRef,
  npcTargetsRef,
  dynamicLights = [],
  burstTrigger = null,
  layer = 'both',
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const beamCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const floorShadowCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const burstsRef = useRef<BurstEffect[]>([]);
  const lastBurstIdRef = useRef<number>(-1);
  const playerTargetRefHolder = useRef(playerTargetRef);
  const npcTargetsRefHolder = useRef(npcTargetsRef);
  const dynamicLightsRef = useRef(dynamicLights);
  const zoneIdRef = useRef(zoneId);
  const gameMinutesRef = useRef(gameMinutes);

  playerTargetRefHolder.current = playerTargetRef;
  npcTargetsRefHolder.current = npcTargetsRef;
  dynamicLightsRef.current = dynamicLights;
  zoneIdRef.current = zoneId;
  gameMinutesRef.current = gameMinutes;

  useEffect(() => {
    if (!burstTrigger || burstTrigger.id === lastBurstIdRef.current) return;
    lastBurstIdRef.current = burstTrigger.id;
    const sparks = Array.from({ length: 18 }, (_, i) => ({
      angle: (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.35,
      speed: 75 + Math.random() * 145,
      size: 2.5 + Math.random() * 3.5
    }));
    burstsRef.current.push({
      id: burstTrigger.id,
      xPct: burstTrigger.xPct,
      yPct: burstTrigger.yPct,
      color: burstTrigger.color,
      birth: performance.now(),
      duration: 520,
      sparks
    });
  }, [burstTrigger]);

  useEffect(() => {
    const config = ZONE_LIGHTING[theme];
    const paletteByType: Record<string, string[]> = {
      indoor_dust: ['255, 232, 186', '226, 234, 244', '255, 206, 130'],
      city_dust: ['255, 224, 150', '255, 245, 210', '148, 210, 255'],
      steam_embers: ['255, 175, 85', '255, 120, 45', '220, 228, 240'],
      golden_embers: ['255, 200, 90', '255, 130, 35', '255, 240, 170'],
      fireflies: ['185, 255, 230', '255, 235, 120', '110, 231, 255']
    };
    const colors = paletteByType[config.particleType];

    const particleCount = layer === 'beams' ? 38 : 42;
    particlesRef.current = Array.from({ length: particleCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx:
        config.particleType === 'city_dust'
          ? (Math.random() - 0.3) * 0.018
          : (Math.random() - 0.5) * 0.018,
      vy:
        config.particleType === 'golden_embers' || config.particleType === 'steam_embers'
          ? -(0.015 + Math.random() * 0.03)
          : (Math.random() - 0.35) * 0.012,
      size:
        config.particleType === 'fireflies'
          ? 2 + Math.random() * 2.5
          : 0.9 + Math.random() * 2.1,
      alpha: 0.28 + Math.random() * 0.62,
      phase: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!beamCanvasRef.current) {
      beamCanvasRef.current = document.createElement('canvas');
    }
    if (!floorShadowCanvasRef.current) {
      floorShadowCanvasRef.current = document.createElement('canvas');
    }
    const beamCanvas = beamCanvasRef.current;
    const floorShadowCanvas = floorShadowCanvasRef.current;
    const bctx = beamCanvas.getContext('2d');
    const fsctx = floorShadowCanvas.getContext('2d');
    if (!bctx || !fsctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();
    let lastBackdropDraw = -9999;
    let lastBackdropKey = '';

    const syncBufferSizes = (cw: number, ch: number) => {
      const dpr = layer === 'beams' || layer === 'beams_back' ? 1 : Math.min(2, window.devicePixelRatio || 1);
      const targetW = Math.max(1, Math.round(cw * dpr));
      const targetH = Math.max(1, Math.round(ch * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Half-resolution scratch buffers (~4x fewer pixels & naturally soft upscale, zero blur filters!)
      const scale = cw > 640 ? 0.5 : 0.75;
      const bw = Math.max(1, Math.round(cw * scale));
      const bh = Math.max(1, Math.round(ch * scale));
      if (beamCanvas.width !== bw || beamCanvas.height !== bh) {
        beamCanvas.width = bw;
        beamCanvas.height = bh;
      }
      if (floorShadowCanvas.width !== bw || floorShadowCanvas.height !== bh) {
        floorShadowCanvas.width = bw;
        floorShadowCanvas.height = bh;
      }
      return { bw, bh };
    };

    const resize = () => {
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (cw <= 0 || ch <= 0) return;
      syncBufferSizes(cw, ch);
      lastBackdropKey = '';
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const isDynamicCharLayer =
      layer === 'beams_back' || layer === 'foreground' || layer === 'beams' || layer === 'both';

    const renderFrame = (now: number, fromFlush: boolean) => {
      try {
        // Advance shared frame token once per idle rAF tick so all layers share the exact same fresh silhouette readback
        if (!fromFlush && isDynamicCharLayer && now - lastIdleLightingFrameNow >= 8) {
          lastIdleLightingFrameNow = now;
          activeLightingFrameId += 1;
        }
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;
        const t = now / 1000;

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (w <= 0 || h <= 0) return;
        const { bw, bh } = syncBufferSizes(w, h);
        const bxScale = bw / w;
        const byScale = bh / h;

        const config = ZONE_LIGHTING[theme];
        const curZoneId = zoneIdRef.current;
        const tod = getTimeOfDayLighting(gameMinutesRef.current);
        const isPanelIndoor = theme === 'panel' && Boolean(curZoneId);
        const zoneWindows = curZoneId ? ZONE_WINDOWS[curZoneId] : undefined;

        // Live Global Illumination palette derived from the exterior sky, sun/moonlight & night sodium city glow
        const baseGi = mixRgb(tod.beamColor, tod.extSkyBottom, 0.36);
        const cityMix = Math.min(0.42, tod.cityGlowAlpha * 0.82);
        const giColor = cityMix > 0.01 ? mixRgb(baseGi, tod.cityGlowColor, cityMix) : baseGi;
        const giSky = mixRgb(tod.extSkyTop, tod.extSkyBottom, 0.52);
        const giCeiling = mixRgb(giColor, giSky, 0.44);
        const giDayLift = Math.min(0.32, tod.exteriorDayMix * 0.22 + tod.daylightLiftAlpha * 0.34);
        const giStrength = Math.min(
          0.62,
          0.18 + tod.beamAlpha * 0.38 + tod.exteriorDayMix * 0.16 + tod.cityGlowAlpha * 0.14
        );
        // Darkened GI-tinted shadow color so character shadows harmonize with sunset/dawn/day/night rooms
        const giShadowRgb = mixRgb({ r: 5, g: 8, b: 22 }, giColor, 0.16);
        const giShadowBase = `${Math.round(giShadowRgb.r * 0.42)}, ${Math.round(giShadowRgb.g * 0.42)}, ${Math.round(giShadowRgb.b * 0.48)}`;

        const renderGiColor = layer === 'gi_color';
        const renderGiBounce = layer === 'gi_bounce';
        const renderBackdrop = layer === 'backdrop' || layer === 'both';
        const renderBeamsBack = layer === 'beams_back';
        const renderForeground = layer === 'foreground' || layer === 'both';
        const renderBeamsFront = layer === 'beams' || layer === 'both';
        const renderBeams = renderBeamsBack || renderBeamsFront;

        // Throttle static backdrop & GI redraws (repaints immediately when zone, time, size, or day image load changes)
        if (layer === 'backdrop' || renderGiColor || renderGiBounce) {
          const dayReady = layer === 'backdrop' && getBedroomWindowDayImg().complete ? 1 : 0;
          const bKey = `${w}x${h}|${curZoneId ?? ''}|${theme}|${gameMinutesRef.current}|${dayReady}`;
          if (bKey === lastBackdropKey && now - lastBackdropDraw < 400) {
            return;
          }
          lastBackdropKey = bKey;
          lastBackdropDraw = now;
        }

        ctx.clearRect(0, 0, w, h);

        const rect = renderForeground || renderBeams ? canvas.getBoundingClientRect() : null;
        const invScaleX = rect && rect.width > 0 ? w / rect.width : 1;
        const invScaleY = rect && rect.height > 0 ? h / rect.height : 1;

        // Collect live occluders (static props + NPCs + player body — NO self-emitting player light!)
        const occluders: OccluderBox[] = [];
        if ((renderForeground || renderBeams) && curZoneId && STATIC_LIGHT_OCCLUDERS[curZoneId]) {
          for (const st of STATIC_LIGHT_OCCLUDERS[curZoneId]!) {
            occluders.push({
              x: st.x * w,
              y: st.y * h,
              w: st.w * w,
              h: st.h * h,
              opacity: st.opacity ?? 0.85
            });
          }
        }
      const getSpriteOccluder = (container: HTMLElement, opacity: number): OccluderBox | null => {
        if (!rect) return null;
        const innerCanvas = container.querySelector('canvas') as HTMLCanvasElement | null;
        if (innerCanvas && innerCanvas.width > 0 && innerCanvas.height > 0) {
          const ir = innerCanvas.getBoundingClientRect();
          if (ir.width > 4 && ir.height > 4) {
            return {
              x: (ir.left - rect.left) * invScaleX,
              y: (ir.top - rect.top) * invScaleY,
              w: ir.width * invScaleX,
              h: ir.height * invScaleY,
              opacity,
              spriteCanvas: innerCanvas
            };
          }
        }
        // Fallback for non-canvas sprites (e.g. outdoor mini pixel sprites)
        const cr = container.getBoundingClientRect();
        if (cr.width <= 0 || cr.height <= 0) return null;
        const lx = (cr.left - rect.left) * invScaleX;
        const ly = (cr.top - rect.top) * invScaleY;
        const bwPx = cr.width * invScaleX;
        const bhPx = cr.height * invScaleY;
        return {
          x: lx + bwPx * 0.2,
          y: ly,
          w: bwPx * 0.6,
          h: bhPx * 0.96,
          opacity
        };
      };

      if (renderForeground || renderBeams) {
        const npcMap = npcTargetsRefHolder.current?.current;
        if (npcMap) {
          for (const el of Object.values(npcMap)) {
            if (!el) continue;
            const box = getSpriteOccluder(el, 0.98);
            if (box) occluders.push(box);
          }
        }
        const playerEl = playerTargetRefHolder.current?.current;
        if (playerEl) {
          const box = getSpriteOccluder(playerEl, 1.0);
          if (box) occluders.push(box);
        }
      }

      // === CSS-BLENDED INTERIOR GLOBAL ILLUMINATION (blends directly over real room artwork via mix-blend-mode!) ===
      if ((renderGiColor || renderGiBounce) && isPanelIndoor && zoneWindows) {
        const giWindows = zoneWindows.filter((zw) => zw.kind !== 'exterior');
        if (giWindows.length > 0) {
          if (renderGiColor) {
            // Shifts walls, ceiling, curtains, wardrobe, bed & parquet hues to match live outdoor sky/sun/moon/city color
            // (CSS mix-blend-mode: 'color' preserves 100% of original luminance & hand-painted textures!)
            const colorAlpha = Math.min(0.68, 0.24 + giStrength * 0.62);
            ctx.fillStyle = rgbCss(giColor, colorAlpha);
            ctx.fillRect(0, 0, w, h);

            // Extra directional chroma bleed from each window opening onto nearby surfaces
            for (const win of giWindows) {
              const winScale =
                win.kind === 'bounce' ? 0.45 : win.kind === 'doorway' ? 0.72 : win.kind === 'frosted' ? 0.86 : 1.0;
              const winCx = (win.x + win.w * 0.5) * w + tod.beamSkewX * w * 0.14;
              const winCy = (win.y + win.h * 0.65) * h;
              const rad = Math.max(w, h) * 0.68;
              const cg = ctx.createRadialGradient(winCx, winCy, 12, winCx, winCy, rad);
              const extraA = Math.min(0.45, (0.14 + tod.beamAlpha * 0.42) * winScale);
              cg.addColorStop(0, rgbCss(tod.beamColor, extraA));
              cg.addColorStop(0.55, rgbCss(giColor, extraA * 0.4));
              cg.addColorStop(1, rgbCss(giColor, 0));
              ctx.fillStyle = cg;
              ctx.fillRect(0, 0, w, h);
            }
          }

          if (renderGiBounce) {
            // Soft overall daytime sky-dome ambient lift (CSS mix-blend-mode: 'screen' lifts shadows naturally by day!)
            if (giDayLift > 0.015) {
              ctx.fillStyle = rgbCss(giSky, giDayLift * 0.52);
              ctx.fillRect(0, 0, w, h);
            }

            // Per-window multi-bounce radiosity: window wall hemisphere + directional floor bounce + secondary ceiling bounce
            for (const win of giWindows) {
              const winScale =
                win.kind === 'bounce' ? 0.45 : win.kind === 'doorway' ? 0.72 : win.kind === 'frosted' ? 0.86 : 1.0;
              const wx = win.x * w;
              const wy = win.y * h;
              const ww = win.w * w;
              const wh = win.h * h;
              const winCx = wx + ww * 0.5;
              const winCy = wy + wh * 0.55;

              // 1) Wide hemisphere bounce radiating off the window onto walls, curtains & door frame
              const hemiRad = Math.max(w, h) * 0.78;
              const hemiX = winCx + tod.beamSkewX * w * 0.08;
              const hemiY = winCy + wh * 0.16;
              const hemiGrad = ctx.createRadialGradient(hemiX, hemiY, Math.max(12, ww * 0.18), hemiX, hemiY, hemiRad);
              const hemiAlpha = Math.min(0.42, (0.12 + giStrength * 0.44) * winScale);
              hemiGrad.addColorStop(0, rgbCss(giColor, hemiAlpha));
              hemiGrad.addColorStop(0.42, rgbCss(giColor, hemiAlpha * 0.45));
              hemiGrad.addColorStop(0.76, rgbCss(giSky, hemiAlpha * 0.16));
              hemiGrad.addColorStop(1, rgbCss(giSky, 0));
              ctx.fillStyle = hemiGrad;
              ctx.fillRect(0, 0, w, h);

              // 2) Directional floor-bounce radiosity anchored where the sun/moon beam hits the parquet/rug
              const floorX =
                win.kind === 'doorway'
                  ? Math.max(w * 0.25, wx - w * 0.24)
                  : Math.max(w * 0.12, Math.min(w * 0.88, winCx + tod.beamSkewX * w * 0.24));
              const floorY = h * 0.82;
              const floorRad = Math.max(w, h) * 0.56;
              const floorGrad = ctx.createRadialGradient(floorX, floorY, 10, floorX, floorY, floorRad);
              const floorAlpha = Math.min(0.38, (0.1 + tod.beamAlpha * 0.4 + tod.cityGlowAlpha * 0.15) * winScale);
              floorGrad.addColorStop(0, rgbCss(tod.beamColor, floorAlpha));
              floorGrad.addColorStop(0.5, rgbCss(giColor, floorAlpha * 0.4));
              floorGrad.addColorStop(1, rgbCss(giColor, 0));
              ctx.fillStyle = floorGrad;
              ctx.fillRect(0, 0, w, h);

              // 3) Secondary ceiling bounce (light reflected upward from floor & sill onto ceiling plaster)
              const ceilX =
                win.kind === 'doorway'
                  ? Math.max(w * 0.3, wx - w * 0.18)
                  : Math.max(w * 0.18, Math.min(w * 0.82, winCx + tod.beamSkewX * w * 0.11));
              const ceilY = h * 0.05;
              const ceilRad = Math.max(w, h) * 0.58;
              const ceilGrad = ctx.createRadialGradient(ceilX, ceilY, 8, ceilX, ceilY, ceilRad);
              const ceilAlpha = Math.min(0.28, (0.06 + giStrength * 0.3) * winScale);
              ceilGrad.addColorStop(0, rgbCss(giCeiling, ceilAlpha));
              ceilGrad.addColorStop(0.55, rgbCss(giSky, ceilAlpha * 0.34));
              ceilGrad.addColorStop(1, rgbCss(giSky, 0));
              ctx.fillStyle = ceilGrad;
              ctx.fillRect(0, 0, w, h);
            }
          }

          // Cut out the exterior glass panes & open street strips so outdoor sky stays 100% crisp and un-washed!
          ctx.save();
          ctx.globalCompositeOperation = 'destination-out';
          for (const win of zoneWindows) {
            if (win.kind === 'bounce') continue;
            ctx.fillRect(win.x * w, win.y * h, win.w * w, win.h * h);
          }
          ctx.restore();
        }
      }

      if (renderGiColor || renderGiBounce) {
        return;
      }

      // Base ambient tint (inside panelház, relaxes during daylight so sunny GI illuminates the room naturally!)
      if (renderBackdrop) {
        if (isPanelIndoor) {
          ctx.save();
          ctx.globalAlpha = Math.max(0.22, 1 - tod.exteriorDayMix * 0.78);
          ctx.fillStyle = config.ambientTint;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();

          // Nighttime far-corner shadow conservation so moody panel corners keep depth when lamps glow
          if (zoneWindows && tod.exteriorDayMix < 0.75) {
            const cornerDark = Math.min(0.28, (0.75 - tod.exteriorDayMix) * 0.34);
            const farCorner = ctx.createRadialGradient(
              w * 0.58,
              h * 0.46,
              Math.min(w, h) * 0.24,
              w * 0.5,
              h * 0.5,
              Math.max(w, h) * 0.72
            );
            farCorner.addColorStop(0, 'rgba(6, 10, 22, 0)');
            farCorner.addColorStop(1, `rgba(${giShadowBase}, ${cornerDark.toFixed(3)})`);
            ctx.fillStyle = farCorner;
            ctx.fillRect(0, 0, w, h);
          }
        } else {
          ctx.fillStyle = config.ambientTint;
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = rgbCss(tod.outdoorTintColor, tod.outdoorTintAlpha);
          ctx.fillRect(0, 0, w, h);
          if (tod.daylightLiftAlpha > 0.01) {
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.fillStyle = rgbCss(tod.extSkyBottom, tod.daylightLiftAlpha * 0.34);
            ctx.fillRect(0, 0, w, h);
            ctx.restore();
          }
        }
      }

      // Exterior visible regions & window glass transforms (always rendered BEHIND characters!)
      if (renderBackdrop && isPanelIndoor && zoneWindows) {
        for (const win of zoneWindows) {
          const wx = win.x * w;
          const wy = win.y * h;
          const ww = win.w * w;
          const wh = win.h * h;

          if (win.kind === 'exterior') {
            // Right-side open street alley in panel_lobby: tracks full 24h sky & dims baked streetlamp by day
            ctx.fillStyle = rgbCss(tod.outdoorTintColor, tod.outdoorTintAlpha * 0.92);
            ctx.fillRect(wx, wy, ww, wh);
            if (tod.daylightLiftAlpha > 0.01) {
              ctx.save();
              ctx.globalCompositeOperation = 'screen';
              ctx.fillStyle = rgbCss(tod.extSkyBottom, tod.daylightLiftAlpha * 0.56);
              ctx.fillRect(wx, wy, ww, wh);
              ctx.restore();
            }
            // Dim the baked orange streetlamp head & bright warm cobblestone pool during daytime (lamp OFF!)
            const lampOffMix = Math.max(0, 1 - tod.outdoorLampFactor);
            if (lampOffMix > 0.02) {
              const lx = wx + ww * 0.72;
              const ly = wy + wh * 0.095;
              const headCool = ctx.createRadialGradient(lx, ly, 2, lx, ly, ww * 0.38);
              headCool.addColorStop(0, rgbCss({ r: 170, g: 185, b: 205 }, lampOffMix * 0.85));
              headCool.addColorStop(0.55, rgbCss({ r: 135, g: 148, b: 168 }, lampOffMix * 0.45));
              headCool.addColorStop(1, 'rgba(135, 148, 168, 0)');
              ctx.fillStyle = headCool;
              ctx.beginPath();
              ctx.arc(lx, ly, ww * 0.38, 0, Math.PI * 2);
              ctx.fill();

              // Cool down the baked warm orange light patch on the cobblestones
              ctx.save();
              ctx.globalCompositeOperation = 'saturation';
              ctx.fillStyle = `rgba(128, 128, 128, ${lampOffMix * 0.55})`;
              ctx.fillRect(wx + ww * 0.35, wy + wh * 0.05, ww * 0.65, wh * 0.65);
              ctx.restore();
            }
            // At night/dusk, illuminate the outdoor streetlamp warmly
            if (tod.outdoorLampFactor > 0.04) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              const lx = wx + ww * 0.72;
              const ly = wy + wh * 0.095;
              const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly + wh * 0.14, ww * 1.45);
              lg.addColorStop(0, rgbCss(tod.cityGlowColor, Math.min(0.65, 0.42 * tod.outdoorLampFactor)));
              lg.addColorStop(0.45, rgbCss(tod.cityGlowColor, Math.min(0.32, 0.18 * tod.outdoorLampFactor)));
              lg.addColorStop(1, rgbCss(tod.cityGlowColor, 0));
              ctx.fillStyle = lg;
              ctx.beginPath();
              ctx.arc(lx, ly + wh * 0.14, ww * 1.45, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
            continue;
          }

          if (win.kind === 'window' && curZoneId === 'room') {
            drawBedroomExteriorView(ctx, win, wx, wy, ww, wh, tod);
            continue;
          }

          if (win.kind === 'frosted') {
            const glassGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
            if (tod.isNight) {
              glassGrad.addColorStop(0, rgbCss(tod.windowGlassColor, tod.windowGlassAlpha * 0.95));
              glassGrad.addColorStop(0.55, rgbCss(tod.beamColor, 0.16));
              glassGrad.addColorStop(1, rgbCss(tod.cityGlowColor, tod.cityGlowAlpha * 0.58));
            } else {
              glassGrad.addColorStop(0, rgbCss(tod.extSkyTop, 0.52 + tod.exteriorDayMix * 0.3));
              glassGrad.addColorStop(0.65, rgbCss(tod.extSkyBottom, 0.56 + tod.exteriorDayMix * 0.32));
              glassGrad.addColorStop(1, rgbCss(tod.beamColor, tod.beamAlpha * 0.68));
            }
            ctx.fillStyle = glassGrad;
            ctx.fillRect(wx, wy, ww, wh);
          }
        }
      }

      if (!renderForeground && !renderBeams) {
        return;
      }

      // Collect all active light sources affecting characters (lamps + dynamic POIs + window/outdoor sky)
      interface SceneLightSample {
        x: number;
        y: number;
        radius: number;
        r: number;
        g: number;
        b: number;
        strength: number;
        /** Optional directional vector pointing TOWARD the light (used for window sun/moon & outdoor sky). */
        dirX?: number;
        dirY?: number;
        isBeam?: boolean;
        isBacklight?: boolean;
        winLeft?: number;
        winRight?: number;
        winTop?: number;
        beamMinX?: number;
        beamMaxX?: number;
      }
      const parseRgb = (csv: string): { r: number; g: number; b: number } => {
        const parts = csv.split(',');
        return {
          r: Number(parts[0]) || 255,
          g: Number(parts[1]) || 220,
          b: Number(parts[2]) || 160
        };
      };
      const sceneLights: SceneLightSample[] = [];

      // Volumetric additive light pools (streetlamps turned OFF during day outdoors!)
      if (renderForeground) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const lampTimeScale = isPanelIndoor ? 1 : tod.outdoorLampFactor;
      const activeLamps =
        curZoneId === 'room'
          ? [{ xPct: 0.062, yPct: 0.628, radius: 135, color: '255, 196, 108', intensity: 0.34 }]
          : curZoneId === 'bathroom'
          ? [{ xPct: 0.242, yPct: 0.305, radius: 145, color: '255, 206, 128', intensity: 0.32 }]
          : config.lamps;
      if (lampTimeScale > 0.01) {
        for (let i = 0; i < activeLamps.length; i++) {
          const lamp = activeLamps[i];
          const baseFlicker =
            theme === 'panel' && curZoneId !== 'room' && curZoneId !== 'bathroom' && i === 2
              ? Math.sin(t * 17.5) > 0.88
                ? 0.62
                : 0.92 + Math.sin(t * 3.1) * 0.08
              : 0.93 + Math.sin(t * (2.2 + i * 0.7) + i * 2.1) * 0.07;
          const flicker = prefersReduced ? 1 : baseFlicker;
          const lx = lamp.xPct * w;
          const ly = lamp.yPct * h;
          const rad = lamp.radius * (w / 900) * (0.96 + flicker * 0.04);

          const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, rad);
          const lAlpha = lamp.intensity * flicker * lampTimeScale;
          grad.addColorStop(0, `rgba(${lamp.color}, ${lAlpha})`);
          grad.addColorStop(0.45, `rgba(${lamp.color}, ${lAlpha * 0.35})`);
          grad.addColorStop(1, `rgba(${lamp.color}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(lx, ly, rad, 0, Math.PI * 2);
          ctx.fill();

          const rgb = parseRgb(lamp.color);
          sceneLights.push({
            x: lx,
            y: ly,
            radius: rad * 2.15,
            r: rgb.r,
            g: rgb.g,
            b: rgb.b,
            strength: Math.min(1, lAlpha * 2.15)
          });
        }
      }

      // Dynamic entity/POI lights (REpont, Trafik, Healing stands, Cryptids)
      for (const dl of dynamicLightsRef.current) {
        const pulse = prefersReduced ? 1 : 0.88 + Math.sin(t * 3.1 + dl.xPct * 12) * 0.12;
        const lx = dl.xPct * w;
        const ly = dl.yPct * h;
        const rad = dl.radius * (w / 900);
        const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, rad);
        grad.addColorStop(0, `rgba(${dl.color}, ${dl.intensity * pulse})`);
        grad.addColorStop(0.5, `rgba(${dl.color}, ${dl.intensity * 0.28 * pulse})`);
        grad.addColorStop(1, `rgba(${dl.color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly, rad, 0, Math.PI * 2);
        ctx.fill();

        const rgb = parseRgb(dl.color);
        sceneLights.push({
          x: lx,
          y: ly,
          radius: rad * 1.65,
          r: rgb.r,
          g: rgb.g,
          b: rgb.b,
          strength: Math.min(1, dl.intensity * pulse * 1.7)
        });
      }

      // Window sun/moonlight directional sample (or outdoor sky sun/moonlight)
      if (isPanelIndoor && zoneWindows) {
        for (const win of zoneWindows) {
          if (win.kind === 'exterior' || win.kind === 'bounce') continue;
          const winX = (win.x + win.w * 0.5) * w;
          const winY = (win.y + win.h * 0.6) * h;
          const winW = win.w * w;
          const shiftFull = tod.beamSkewX * (h * 0.55);
          if (win.kind === 'doorway') {
            sceneLights.push({
              x: winX,
              y: winY,
              radius: w * 0.42,
              r: tod.beamColor.r,
              g: tod.beamColor.g,
              b: tod.beamColor.b,
              strength: Math.min(0.95, tod.beamAlpha * 1.05),
              dirX: 0.94,
              dirY: -0.2,
              isBeam: true,
              beamMinX: Math.max(0, win.x * w - w * 0.36),
              beamMaxX: (win.x + win.w) * w + w * 0.04
            });
          } else if (tod.beamAlpha > 0.08) {
            // Vector pointing TOWARD the sun/moon (opposite tod.beamSkewX!)
            const dx = -tod.beamSkewX * 1.1;
            const dy = -0.82;
            const len = Math.hypot(dx, dy) || 1;
            sceneLights.push({
              x: winX,
              y: winY,
              radius: winW * 1.8,
              r: tod.beamColor.r,
              g: tod.beamColor.g,
              b: tod.beamColor.b,
              strength: Math.min(1, tod.beamAlpha * 1.18),
              dirX: dx / len,
              dirY: dy / len,
              isBeam: true,
              isBacklight: true,
              winLeft: win.x * w,
              winRight: (win.x + win.w) * w,
              winTop: win.y * h,
              beamMinX: Math.min(win.x * w, win.x * w + shiftFull) - winW * 0.25,
              beamMaxX: Math.max((win.x + win.w) * w, (win.x + win.w) * w + shiftFull) + winW * 0.25
            });
          }
        }
      } else if (!isPanelIndoor) {
        const dx = -tod.beamSkewX * 1.05;
        const dy = -0.85;
        const len = Math.hypot(dx, dy) || 1;
        sceneLights.push({
          x: w * 0.5,
          y: 0,
          radius: w * 2,
          r: tod.beamColor.r,
          g: tod.beamColor.g,
          b: tod.beamColor.b,
          strength: Math.min(0.85, tod.beamAlpha * 0.85),
          dirX: dx / len,
          dirY: dy / len,
          isBeam: true,
          beamMinX: -w,
          beamMaxX: w * 2
        });
      }
      ctx.restore();
      } // end renderForeground lamps/dynamicLights

      // Update floating dust particles once per frame
      for (const p of particlesRef.current) {
        if (!prefersReduced) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (config.particleType === 'fireflies') {
            p.x += Math.sin(t * 1.4 + p.phase) * 0.00045;
            p.y += Math.cos(t * 1.1 + p.phase) * 0.00035;
          }
          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;
          if (p.y < -0.02) p.y = 1.02;
          if (p.y > 1.02) p.y = -0.02;
        }
      }

      // Shared per-frame silhouette lookup (fresh every frame, deduplicated across beams_back/foreground/beams!)
      const getSilhouette = (src: HTMLCanvasElement): CleanSilhouette | null =>
        extractCleanSilhouette(src, activeLightingFrameId);

      // === 3D PERSPECTIVE VOLUMETRIC WINDOW SHAFTS (depth sandwich: back shafts + floor patches behind hero; soft air veil + rim light + dust in front!) ===
      if (renderBeams && isPanelIndoor && zoneWindows) {
        const shimmer = prefersReduced ? 1 : 0.96 + Math.sin(t * 0.85) * 0.04;
        const SLICES = 10;

        for (const win of zoneWindows) {
          if (win.kind === 'exterior') continue;

          const wx = win.x * bw;
          const wy = win.y * bh;
          const ww = win.w * bw;
          const wh = win.h * bh;
          const strengthScale =
            win.kind === 'bounce' ? 0.45 : win.kind === 'frosted' ? 0.9 : 1.0;

          // Front layer carries delicate Tyndall haze so hero stays vivid; back layer holds floor light + strong wall volume + cast shadow
          const layerOpacity = renderBeamsBack ? 0.88 : 0.40;

          bctx.setTransform(1, 0, 0, 1, 0, 0);
          bctx.globalCompositeOperation = 'source-over';
          bctx.globalAlpha = 1;
          bctx.filter = 'none';
          bctx.clearRect(0, 0, bw, bh);
          bctx.save();

          let dirX = tod.beamSkewX;
          let dirY = 1;
          let originX = wx + ww * 0.5;
          let originY = wy + wh * 0.12;
          let beamMinX = wx;
          let beamMaxX = wx + ww;

          if (win.kind === 'doorway') {
            dirX = -1.0;
            dirY = 0.12 + tod.beamSkewX * 0.12;
            const reachX = Math.max(bw * 0.36, wx - bw * (0.16 + tod.beamLength * 0.22));
            originX = wx + ww * 0.85;
            originY = wy + wh * 0.5;
            beamMinX = reachX;
            beamMaxX = wx + ww;

            const shaftTex = getTintedShaftTexture(tod.beamColor);
            const reachLen = Math.max(bw * 0.22, wx + ww * 0.6 - reachX);
            bctx.save();
            bctx.globalCompositeOperation = 'lighter';
            bctx.imageSmoothingEnabled = true;
            bctx.translate(wx + ww * 0.72, wy + wh * 0.52);
            bctx.rotate(Math.PI * 0.5 - (0.1 + tod.beamSkewX * 0.1));
            bctx.globalAlpha = Math.min(0.78, tod.beamAlpha * 0.78 * layerOpacity * shimmer);
            bctx.drawImage(shaftTex, -wh * 0.85, 0, wh * 1.7, reachLen * 1.15);
            bctx.restore();
            if (tod.cityGlowAlpha > 0.02) {
              const cityTex = getTintedShaftTexture(tod.cityGlowColor);
              bctx.save();
              bctx.globalCompositeOperation = 'lighter';
              bctx.imageSmoothingEnabled = true;
              bctx.translate(wx + ww * 0.72, wy + wh * 0.6);
              bctx.rotate(Math.PI * 0.5 - 0.08);
              bctx.globalAlpha = Math.min(0.65, tod.cityGlowAlpha * 0.5 * layerOpacity * shimmer);
              bctx.drawImage(cityTex, -wh * 0.72, 0, wh * 1.44, reachLen * 0.92);
              bctx.restore();
            }
          } else {
            const baseBottomY = (win.reachY ?? 0.95) * bh;
            const sillY = wy + wh + (win.sillDrop ?? 0) * bh;
            const maxVerticalDrop = Math.max(28, baseBottomY - sillY);
            const verticalDrop = maxVerticalDrop * Math.min(1.18, Math.max(0.62, tod.beamLength));
            const endY = Math.min(bh * 0.995, sillY + verticalDrop);
            const shiftX = tod.beamSkewX * (verticalDrop + wh * 0.55) * 0.96;
            const dropH = Math.max(24, endY - sillY);
            const skew = shiftX / Math.max(24, dropH + wh * 0.35);

            // Start softly just above the sill ledge (upper sky stays crisp & untouched!)
            const glassLead = wh * 0.14;
            const totalBeamH = glassLead + dropH;
            const winCx = wx + ww * 0.5;
            const perspFan = curZoneId === 'room' ? 0.58 : 0.36;

            dirX = shiftX;
            dirY = dropH + wh * 0.35;
            originX = winCx;
            originY = sillY - glassLead;

            const paneCount = win.kind === 'window' ? win.panes ?? 1 : 1;
            const paneGap = paneCount > 1 ? 0.025 : 0;
            const defaultPaneW = (1 - paneGap * (paneCount - 1)) / paneCount;
            const paneRects =
              win.paneRects ??
              Array.from({ length: paneCount }, (_, i) => ({
                x: i * (defaultPaneW + paneGap),
                w: defaultPaneW
              }));

            const shaftTex = getTintedShaftTexture(tod.beamColor);
            const patchTex = getTintedFloorPatchTexture(tod.beamColor);

            beamMinX = Math.min(wx, wx + shiftX - ww * perspFan * 0.5);
            beamMaxX = Math.max(wx + ww, wx + ww + shiftX + ww * perspFan * 0.5);

            bctx.globalCompositeOperation = 'lighter';
            bctx.imageSmoothingEnabled = true;

            // Layer 1 (back): Crisp thin specular rim glow right on the inner window sill ledge
            if (renderBeamsBack) {
              const rimH = Math.max(3, wh * 0.07);
              const rimGrad = bctx.createLinearGradient(0, sillY - rimH * 0.4, 0, sillY + rimH * 1.1);
              rimGrad.addColorStop(0, rgbCss(tod.beamColor, 0));
              rimGrad.addColorStop(0.45, rgbCss(tod.beamColor, Math.min(0.45, tod.beamAlpha * 0.44 * strengthScale * shimmer)));
              rimGrad.addColorStop(1, rgbCss(tod.beamColor, 0));
              bctx.fillStyle = rimGrad;
              for (const pr of paneRects) {
                bctx.fillRect(wx + pr.x * ww, sillY - rimH * 0.4, pr.w * ww, rimH * 1.5);
              }
            }

            // Layer 2: Silky continuous 3D perspective-diverging shafts (ONE sheared drawImage per pane — ZERO stairsteps!)
            // Each pane's shear angle diverges smoothly away from window center while the texture widens continuously toward the camera
            const baseAlpha = Math.min(0.76, tod.beamAlpha * 0.72 * strengthScale * layerOpacity * shimmer);
            for (let p = 0; p < paneRects.length; p++) {
              const pr = paneRects[p];
              const paneW = pr.w * ww;
              const pCx0 = wx + pr.x * ww + paneW * 0.5;
              const paneOffset0 = pCx0 - winCx;
              const paneSkew = skew + (paneOffset0 * perspFan) / Math.max(24, dropH);
              const drawW = paneW * 1.92;
              const driftWisp = prefersReduced ? 0 : Math.sin(t * 0.5 + p * 2.1) * paneW * 0.025;

              bctx.save();
              bctx.translate(pCx0 + driftWisp, sillY);
              bctx.transform(1, 0, paneSkew, 1, 0, 0);
              bctx.globalAlpha = baseAlpha;
              bctx.drawImage(shaftTex, -drawW * 0.5, -glassLead, drawW, totalBeamH);
              bctx.restore();
            }

            // Layer 3 (back ONLY): Continuous silky perspective floor patches blending seamlessly onto the parquet & rug
            if (renderBeamsBack) {
              const floorTopY = Math.max(sillY + dropH * 0.25, bh * (curZoneId === 'room' ? 0.67 : 0.66));
              const floorBotY = Math.min(bh * 0.99, endY);
              const floorH = Math.max(18, floorBotY - floorTopY);
              const floorDropTop = floorTopY - sillY;
              bctx.globalAlpha = Math.min(0.42, tod.beamAlpha * 0.34 * strengthScale * shimmer);
              for (const pr of paneRects) {
                const paneW = pr.w * ww;
                const pCx0 = wx + pr.x * ww + paneW * 0.5;
                const paneOffset0 = pCx0 - winCx;
                const paneSkew = skew + (paneOffset0 * perspFan) / Math.max(24, dropH);
                const topCx = pCx0 + floorDropTop * paneSkew;
                const fScaleTop = 1.0 + (floorDropTop / Math.max(1, dropH)) * (perspFan * 0.35);
                const fDrawW = paneW * 1.88 * fScaleTop;

                bctx.save();
                bctx.translate(topCx, floorTopY);
                bctx.transform(1, 0, paneSkew, 1, 0, 0);
                bctx.drawImage(patchTex, -fDrawW * 0.5, 0, fDrawW, floorH);
                bctx.restore();
              }
            }

            // Layer 4 (back): Nighttime sodium-vapor urban light pollution spilled softly BELOW the sill
            if (renderBeamsBack && tod.cityGlowAlpha > 0.02) {
              const cityRad = Math.max(ww * 0.95, bh * 0.24) * (win.kind === 'bounce' ? 0.58 : 1);
              const cg = bctx.createRadialGradient(winCx, sillY + cityRad * 0.16, 2, winCx, sillY + cityRad * 0.24, cityRad);
              cg.addColorStop(0, rgbCss(tod.cityGlowColor, Math.min(0.48, tod.cityGlowAlpha * 0.42 * strengthScale * shimmer)));
              cg.addColorStop(0.5, rgbCss(tod.cityGlowColor, Math.min(0.22, tod.cityGlowAlpha * 0.16 * strengthScale * shimmer)));
              cg.addColorStop(1, rgbCss(tod.cityGlowColor, 0));
              bctx.save();
              bctx.beginPath();
              bctx.rect(wx - ww * 0.45, sillY - 2, ww * 1.9, bh - sillY + 4);
              bctx.clip();
              bctx.fillStyle = cg;
              bctx.beginPath();
              bctx.arc(winCx, sillY + cityRad * 0.2, cityRad, 0, Math.PI * 2);
              bctx.fill();
              bctx.restore();
            }
          }

          // === DEPTH-SCALED GLITTERING DUST MOTES floating exclusively inside the 3D beam cone (front layer!) ===
          if (renderBeamsFront) {
            bctx.globalCompositeOperation = 'source-atop';
            const glintColor = tod.isNight ? { r: 220, g: 236, b: 255 } : { r: 255, g: 248, b: 220 };
            for (const p of particlesRef.current) {
              const twinkle = prefersReduced
                ? 0.9
                : 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * (2.6 + (p.phase % 2)) + p.phase), 2);
              const px = p.x * bw;
              const py = p.y * bh;
              // Foreground motes drift lower & render larger for front-to-back parallax depth
              const depthBoost = 0.8 + p.y * 0.85;
              const r = Math.max(0.8, p.size * 0.95 * bxScale * 1.6 * depthBoost);
              const mg = bctx.createRadialGradient(px, py, 0.2, px, py, r * 3.0);
              mg.addColorStop(0, rgbCss(glintColor, Math.min(1, p.alpha * 1.35 * twinkle)));
              mg.addColorStop(0.45, rgbCss(tod.beamColor, Math.min(0.6, p.alpha * 0.5 * twinkle)));
              mg.addColorStop(1, rgbCss(tod.beamColor, 0));
              bctx.fillStyle = mg;
              bctx.beginPath();
              bctx.arc(px, py, r * 3.0, 0, Math.PI * 2);
              bctx.fill();
            }
          }

          // === ACCURATE SILHOUETTE SHADOW CARVING (strong cast floor shadow on back layer; soft cutout on front air veil!) ===
          bctx.globalCompositeOperation = 'destination-out';
          const rayLen = Math.hypot(dirX, dirY) || 1;
          const ux = dirX / rayLen;
          const uy = dirY / rayLen;
          const castDist = Math.max(bw, bh) * 0.85;

          for (const occ of occluders) {
            const ox = occ.x * bxScale;
            const oy = occ.y * byScale;
            const ow = occ.w * bxScale;
            const oh = occ.h * byScale;
            const cx = ox + ow * 0.5;
            const cy = oy + oh * 0.5;

            if (win.kind === 'doorway') {
              if (cx > originX + 6) continue;
              if (occ.spriteCanvas) {
                const sil = getSilhouette(occ.spriteCanvas);
                if (sil) {
                  const footScreenY = oy + (sil.footPxY / sil.sh) * oh;
                  const bodyScreenH = (sil.bodyPxH / sil.sh) * oh;
                  const shadowH = bodyScreenH * 0.48;
                  const doorSkewX = -1.05;

                  if (renderBeamsFront) {
                    bctx.save();
                    bctx.imageSmoothingEnabled = false;
                    bctx.globalAlpha = occ.opacity * 0.52;
                    bctx.drawImage(sil.upright, ox, oy, ow, oh);
                    bctx.restore();
                  }

                  if (renderBeamsBack) {
                    fsctx.setTransform(1, 0, 0, 1, 0, 0);
                    fsctx.globalCompositeOperation = 'source-over';
                    fsctx.globalAlpha = 1;
                    fsctx.clearRect(0, 0, bw, bh);
                    fsctx.save();
                    fsctx.translate(ox, footScreenY);
                    fsctx.transform(1, 0, doorSkewX, 1, 0, 0);
                    fsctx.imageSmoothingEnabled = true;
                    fsctx.drawImage(sil.flipped, 0, 0, ow, shadowH);
                    fsctx.restore();
                    fsctx.save();
                    fsctx.globalCompositeOperation = 'source-in';
                    const sg = fsctx.createLinearGradient(cx, footScreenY, cx + doorSkewX * shadowH, footScreenY + shadowH);
                    sg.addColorStop(0, `rgba(0,0,0,${occ.opacity * 0.9})`);
                    sg.addColorStop(0.65, `rgba(0,0,0,${occ.opacity * 0.58})`);
                    sg.addColorStop(1, `rgba(0,0,0,${occ.opacity * 0.16})`);
                    fsctx.fillStyle = sg;
                    fsctx.fillRect(0, 0, bw, bh);
                    fsctx.restore();
                    bctx.drawImage(floorShadowCanvas, 0, 0, bw, bh);
                  }
                  continue;
                }
              }
              if (renderBeamsBack) {
                const tx = ox;
                bctx.fillStyle = `rgba(0, 0, 0, ${occ.opacity * 0.85})`;
                bctx.beginPath();
                bctx.moveTo(tx + ow * 0.35, oy);
                bctx.lineTo(tx + ow * 0.35, oy + oh);
                bctx.lineTo(tx + ux * castDist, oy + oh + uy * castDist + oh * 0.18);
                bctx.lineTo(tx + ux * castDist, oy + uy * castDist - oh * 0.18);
                bctx.closePath();
                bctx.fill();
              }
            } else {
              if (cy + oh * 0.5 < originY) continue;
              if (occ.spriteCanvas) {
                const sil = getSilhouette(occ.spriteCanvas);
                if (sil) {
                  const footScreenY = oy + (sil.footPxY / sil.sh) * oh;
                  const bodyScreenH = (sil.bodyPxH / sil.sh) * oh;
                  const winCx = wx + ww * 0.5;
                  const relFromWin = Math.max(-1, Math.min(1, (cx - winCx) / Math.max(ww * 0.65, 20)));
                  const shadowSkewX = Math.max(-1.25, Math.min(1.25, tod.beamSkewX * 0.96 + relFromWin * 0.24));
                  const scaleY = Math.min(0.92, Math.max(0.36, tod.beamLength * 0.68));
                  const shadowH = bodyScreenH * scaleY;

                  // Front air veil lets ~28% of hazy air wrap gently in front of the hero while preserving deep 3D character shadows
                  if (renderBeamsFront) {
                    bctx.save();
                    bctx.imageSmoothingEnabled = false;
                    bctx.globalAlpha = occ.opacity * 0.72;
                    bctx.drawImage(sil.upright, ox, oy, ow, oh);
                    bctx.restore();
                  }

                  // Back floor & wall light carves crisp-yet-smooth shadow strictly BEHIND the boots (2px leg gap open!)
                  if (renderBeamsBack) {
                    fsctx.setTransform(1, 0, 0, 1, 0, 0);
                    fsctx.globalCompositeOperation = 'source-over';
                    fsctx.globalAlpha = 1;
                    fsctx.clearRect(0, 0, bw, bh);
                    fsctx.save();
                    fsctx.translate(ox, footScreenY);
                    fsctx.transform(1, 0, shadowSkewX, 1, 0, 0);
                    fsctx.imageSmoothingEnabled = true;
                    fsctx.drawImage(sil.flipped, 0, 0, ow, shadowH);
                    fsctx.restore();
                    fsctx.save();
                    fsctx.globalCompositeOperation = 'source-in';
                    const endX = cx + shadowH * shadowSkewX;
                    const endY = footScreenY + shadowH;
                    const sg = fsctx.createLinearGradient(cx, footScreenY, endX, endY);
                    sg.addColorStop(0, `rgba(0,0,0,${occ.opacity * 0.92})`);
                    sg.addColorStop(0.55, `rgba(0,0,0,${occ.opacity * 0.68})`);
                    sg.addColorStop(1, `rgba(0,0,0,${occ.opacity * 0.2})`);
                    fsctx.fillStyle = sg;
                    fsctx.fillRect(0, 0, bw, bh);
                    fsctx.restore();
                    bctx.drawImage(floorShadowCanvas, 0, 0, bw, bh);
                  }
                  continue;
                }
              }
              if (renderBeamsBack) {
                const penumbra = Math.max(4, ow * 0.24);
                bctx.fillStyle = `rgba(0, 0, 0, ${occ.opacity * 0.85})`;
                bctx.fillRect(ox, oy, ow, oh);
                bctx.fillStyle = `rgba(0, 0, 0, ${occ.opacity * 0.55})`;
                bctx.beginPath();
                bctx.moveTo(ox + 1, oy + 2);
                bctx.lineTo(ox + ow - 1, oy + 2);
                bctx.lineTo(ox + ow + ux * castDist + penumbra, oy + uy * castDist);
                bctx.lineTo(ox + ux * castDist - penumbra, oy + uy * castDist);
                bctx.closePath();
                bctx.fill();
              }
            }
          }

          bctx.restore();

          // Upscale carved 0.5x volumetric beam smoothly onto full canvas (silky soft edges for free!)
          ctx.save();
          ctx.imageSmoothingEnabled = true;
          ctx.globalCompositeOperation = 'lighter';
          ctx.drawImage(beamCanvas, 0, 0, w, h);
          ctx.restore();
        }
      }

      // === UNIFIED MULTI-LIGHT 3D CHARACTER SHADING (backlit core darkening + opposite-side core shadow + tight wrap + rim highlights!) ===
      if (renderForeground && sceneLights.length > 0) {
        const shiftMax = 2.4;
        for (const occ of occluders) {
          if (!occ.spriteCanvas) continue;
          const sil = getSilhouette(occ.spriteCanvas);
          if (!sil) continue;

          const ox = occ.x * bxScale;
          const oy = occ.y * byScale;
          const ow = occ.w * bxScale;
          const oh = occ.h * byScale;
          const fullCx = occ.x + occ.w * 0.5;
          const fullCy = occ.y + occ.h * 0.45;
          const cx = ox + ow * 0.5;
          const cy = oy + oh * 0.48;
          // Use sprite's real elliptical half-extents so the shadow roll-off spans shoulder-to-shoulder & head-to-boot
          const halfW = Math.max(8, ow * 0.48);
          const halfH = Math.max(12, oh * 0.48);

          interface LightHit {
            lx: number;
            ly: number;
            weight: number;
            r: number;
            g: number;
            b: number;
          }
          const hits: LightHit[] = [];
          let netX = 0;
          let netY = 0;
          let totalW = 0;
          let backlightStrength = 0;
          let frontLampFill = 0;

          for (const sl of sceneLights) {
            let att = 0;
            let ldx = 0;
            let ldy = -1;

            if (sl.isBeam && sl.dirX !== undefined && sl.dirY !== undefined) {
              const minX = sl.beamMinX ?? -w;
              const maxX = sl.beamMaxX ?? w * 2;
              const distOut = fullCx < minX ? minX - fullCx : fullCx > maxX ? fullCx - maxX : 0;
              att = Math.max(0, 1 - distOut / Math.max(36, w * 0.16));
              if (att <= 0.04) continue;
              ldx = sl.dirX;
              ldy = sl.dirY;

              if (
                sl.isBacklight &&
                sl.winLeft !== undefined &&
                sl.winRight !== undefined &&
                sl.winTop !== undefined &&
                occ.y + occ.h > sl.winTop + 12
              ) {
                const winW = Math.max(40, sl.winRight - sl.winLeft);
                const pad = winW * 0.18;
                const dWin =
                  fullCx < sl.winLeft - pad
                    ? sl.winLeft - pad - fullCx
                    : fullCx > sl.winRight + pad
                    ? fullCx - (sl.winRight + pad)
                    : 0;
                const winAlign = Math.max(0, 1 - dWin / (winW * 0.55));
                backlightStrength = Math.max(backlightStrength, sl.strength * winAlign);
              }
            } else {
              const dx = sl.x - fullCx;
              const dy = sl.y - fullCy;
              const dist = Math.hypot(dx, dy);
              if (dist >= sl.radius) continue;
              att = Math.pow(1 - dist / sl.radius, 1.45);
              if (att <= 0.04) continue;
              const invD = dist > 1 ? 1 / dist : 1;
              ldx = dx * invD;
              ldy = dy * invD;
              frontLampFill += sl.strength * att;
            }

            const weight = sl.strength * att;
            hits.push({ lx: ldx, ly: ldy, weight, r: sl.r, g: sl.g, b: sl.b });
            netX += ldx * weight;
            netY += ldy * weight;
            totalW += weight;
          }

          if (totalW <= 0.05 || hits.length === 0) continue;

          // Dominant light direction vector (pointing TOWARD the strongest net light source)
          const netLen = Math.hypot(netX, netY);
          const avgLx = netLen > 0.001 ? netX / netLen : 0;
          const avgLy = netLen > 0.001 ? netY / netLen : -1;

          // 1a) REAL BACKLIGHTING SHADOW when standing in front of a bright window (darkens front torso/face/legs cleanly)
          const netBacklight = Math.max(0, backlightStrength - frontLampFill * 0.55);
          const backDark = Math.min(0.42, netBacklight * 0.54);

          // 1b) 3D CORE SHADOW on the side of the character OPPOSITE the dominant net light source
          const shadowAlpha = Math.min(0.76, 0.28 + totalW * 0.52);

          fsctx.setTransform(1, 0, 0, 1, 0, 0);
          fsctx.globalCompositeOperation = 'source-over';
          fsctx.globalAlpha = 1;
          fsctx.clearRect(0, 0, bw, bh);

          // Base GI-tinted shadow across front when backlit (carves cylindrical volume, keeps silhouette readable & vibrant)
          if (backDark > 0.02) {
            const rad = Math.max(halfW, halfH) * 1.15;
            const backGrad = fsctx.createRadialGradient(
              cx - avgLx * halfW * 0.22,
              cy - avgLy * halfH * 0.14,
              halfW * 0.12,
              cx,
              cy,
              rad
            );
            backGrad.addColorStop(0, `rgba(${giShadowBase}, ${(backDark * 0.96).toFixed(3)})`);
            backGrad.addColorStop(0.65, `rgba(${giShadowBase}, ${(backDark * 0.72).toFixed(3)})`);
            backGrad.addColorStop(1, `rgba(${giShadowBase}, ${(backDark * 0.34).toFixed(3)})`);
            fsctx.fillStyle = backGrad;
            fsctx.fillRect(ox - 2, oy - 2, ow + 4, oh + 4);
          }

          // Directional opposite-side core shadow mapped directly across the sprite's real width & height
          const shGrad = fsctx.createLinearGradient(
            cx + avgLx * halfW * 1.05,
            cy + avgLy * halfH * 0.95,
            cx - avgLx * halfW * 1.05,
            cy - avgLy * halfH * 0.95
          );
          shGrad.addColorStop(0, `rgba(${giShadowBase}, 0)`);
          shGrad.addColorStop(0.28, `rgba(${giShadowBase}, ${(shadowAlpha * 0.12).toFixed(3)})`);
          shGrad.addColorStop(0.55, `rgba(${giShadowBase}, ${(shadowAlpha * 0.52).toFixed(3)})`);
          shGrad.addColorStop(0.80, `rgba(${giShadowBase}, ${(shadowAlpha * 0.86).toFixed(3)})`);
          shGrad.addColorStop(1, `rgba(${giShadowBase}, ${shadowAlpha.toFixed(3)})`);
          fsctx.fillStyle = shGrad;
          fsctx.fillRect(ox - 2, oy - 2, ow + 4, oh + 4);

          // Mask BOTH layered shadows cleanly to the exact character silhouette
          fsctx.globalCompositeOperation = 'destination-in';
          fsctx.imageSmoothingEnabled = false;
          fsctx.drawImage(sil.upright, ox, oy, ow, oh);
          fsctx.globalCompositeOperation = 'source-over';

          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(floorShadowCanvas, 0, 0, w, h);
          ctx.restore();

          // 2) TOP-3 LOCAL LIGHTS: tight colored edge wrap + crisp sunward/lampward rim highlight
          hits.sort((a, b) => b.weight - a.weight);
          const topHits = hits.slice(0, 3);
          for (const hit of topHits) {
            // Keep wrap tight near the lit edge so it doesn't wash out the darkened shadow side
            const wAlpha = Math.min(0.22, hit.weight * 0.24);
            const rAlpha = Math.min(0.82, hit.weight * 0.90);
            const rimR = Math.min(255, Math.round(hit.r * 0.78 + 56));
            const rimG = Math.min(255, Math.round(hit.g * 0.78 + 56));
            const rimB = Math.min(255, Math.round(hit.b * 0.78 + 56));

            // 2a) Tight directional color wrap across only the light-facing side edge
            fsctx.setTransform(1, 0, 0, 1, 0, 0);
            fsctx.globalCompositeOperation = 'source-over';
            fsctx.globalAlpha = 1;
            fsctx.clearRect(0, 0, bw, bh);
            fsctx.imageSmoothingEnabled = false;
            fsctx.drawImage(sil.upright, ox, oy, ow, oh);
            fsctx.globalCompositeOperation = 'source-in';
            const wrapGrad = fsctx.createLinearGradient(
              cx + hit.lx * halfW * 1.05,
              cy + hit.ly * halfH * 0.95,
              cx - hit.lx * halfW * 0.08,
              cy - hit.ly * halfH * 0.08
            );
            wrapGrad.addColorStop(0, `rgba(${hit.r}, ${hit.g}, ${hit.b}, ${wAlpha.toFixed(3)})`);
            wrapGrad.addColorStop(0.5, `rgba(${hit.r}, ${hit.g}, ${hit.b}, ${(wAlpha * 0.22).toFixed(3)})`);
            wrapGrad.addColorStop(1, `rgba(${hit.r}, ${hit.g}, ${hit.b}, 0)`);
            fsctx.fillStyle = wrapGrad;
            fsctx.fillRect(ox - 2, oy - 2, ow + 4, oh + 4);
            fsctx.globalCompositeOperation = 'source-over';

            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.globalCompositeOperation = 'lighter';
            ctx.drawImage(floorShadowCanvas, 0, 0, w, h);
            ctx.restore();

            // 2b) Crisp 1.5-2px rim highlight hugging the edge pixels facing this specific light source
            const shiftX = -hit.lx * shiftMax;
            const shiftY = -hit.ly * (shiftMax * 0.82);
            fsctx.setTransform(1, 0, 0, 1, 0, 0);
            fsctx.globalCompositeOperation = 'source-over';
            fsctx.globalAlpha = 1;
            fsctx.clearRect(0, 0, bw, bh);
            fsctx.imageSmoothingEnabled = false;
            fsctx.drawImage(sil.upright, ox, oy, ow, oh);
            fsctx.globalCompositeOperation = 'destination-out';
            fsctx.drawImage(sil.upright, ox + shiftX, oy + shiftY, ow, oh);
            fsctx.globalCompositeOperation = 'source-in';
            fsctx.fillStyle = `rgba(${rimR}, ${rimG}, ${rimB}, ${rAlpha.toFixed(3)})`;
            fsctx.fillRect(ox - 4, oy - 4, ow + 8, oh + 8);
            fsctx.globalCompositeOperation = 'source-over';

            ctx.save();
            ctx.imageSmoothingEnabled = true;
            ctx.globalCompositeOperation = 'lighter';
            ctx.drawImage(floorShadowCanvas, 0, 0, w, h);
            ctx.restore();
          }
        }
      }

      // Soft cast floor silhouette shadows (grounds character gently without harsh black sticker effect)
      if (renderForeground && isPanelIndoor && zoneWindows) {
        const mainWin = zoneWindows.find((zw) => zw.kind === 'window' || zw.kind === 'frosted');
        if (mainWin && tod.beamAlpha > 0.15) {
          const winCx = (mainWin.x + mainWin.w * 0.5) * bw;
          const winW = mainWin.w * bw;
          const scaleY = Math.min(0.82, Math.max(0.32, tod.beamLength * 0.58));
          for (const occ of occluders) {
            const wLeft = (mainWin.x - 0.18) * w;
            const wRight = (mainWin.x + mainWin.w + 0.18) * w;
            const occCxFull = occ.x + occ.w * 0.5;
            if (occCxFull < wLeft || occCxFull > wRight || occ.y + occ.h < mainWin.y * h + mainWin.h * h * 0.5) {
              continue;
            }
            const shAlpha = Math.min(0.2, tod.beamAlpha * 0.28 * occ.opacity);
            const ox = occ.x * bxScale;
            const oy = occ.y * byScale;
            const ow = occ.w * bxScale;
            const oh = occ.h * byScale;
            const occCx = ox + ow * 0.5;
            if (occ.spriteCanvas) {
              const sil = getSilhouette(occ.spriteCanvas);
              if (sil) {
                const footScreenY = oy + (sil.footPxY / sil.sh) * oh;
                const bodyScreenH = (sil.bodyPxH / sil.sh) * oh;
                const shadowH = bodyScreenH * scaleY;
                const relFromWin = Math.max(-1, Math.min(1, (occCx - winCx) / Math.max(winW * 0.65, 20)));
                const shadowSkewX = Math.max(-1.2, Math.min(1.2, tod.beamSkewX * 0.88 + relFromWin * 0.22));
                const shadowEndX = occCx + shadowH * shadowSkewX;
                const shadowEndY = footScreenY + shadowH;

                fsctx.setTransform(1, 0, 0, 1, 0, 0);
                fsctx.globalCompositeOperation = 'source-over';
                fsctx.globalAlpha = 1;
                fsctx.clearRect(0, 0, bw, bh);

                fsctx.save();
                fsctx.translate(ox, footScreenY);
                fsctx.transform(1, 0, shadowSkewX, 1, 0, 0);
                fsctx.imageSmoothingEnabled = true;
                fsctx.drawImage(sil.flipped, 0, 0, ow, shadowH);
                fsctx.restore();

                fsctx.save();
                fsctx.globalCompositeOperation = 'source-in';
                const shGrad = fsctx.createLinearGradient(occCx, footScreenY, shadowEndX, shadowEndY);
                shGrad.addColorStop(0, `rgba(6, 10, 20, ${shAlpha})`);
                shGrad.addColorStop(0.55, `rgba(6, 10, 20, ${shAlpha * 0.45})`);
                shGrad.addColorStop(1, 'rgba(6, 10, 20, 0)');
                fsctx.fillStyle = shGrad;
                fsctx.fillRect(0, 0, bw, bh);
                fsctx.restore();

                ctx.save();
                ctx.imageSmoothingEnabled = true;
                ctx.drawImage(floorShadowCanvas, 0, 0, w, h);
                ctx.restore();
                continue;
              }
            }
            const footY = occ.y + occ.h;
            const shadowLen = Math.min(h * 0.22, occ.h * scaleY * 0.68);
            const shadowEndX = occCxFull + shadowLen * tod.beamSkewX * 0.65;
            const shadowEndY = footY + shadowLen * 0.34;
            const shGrad = ctx.createLinearGradient(occCxFull, footY, shadowEndX, shadowEndY);
            shGrad.addColorStop(0, `rgba(6, 10, 20, ${shAlpha})`);
            shGrad.addColorStop(1, 'rgba(6, 10, 20, 0)');
            ctx.save();
            ctx.fillStyle = shGrad;
            ctx.beginPath();
            ctx.moveTo(occ.x, footY - 2);
            ctx.lineTo(occ.x + occ.w, footY - 2);
            ctx.lineTo(shadowEndX + occ.w * 0.65, shadowEndY);
            ctx.lineTo(shadowEndX - occ.w * 0.65, shadowEndY);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
      }

      if (!renderForeground) {
        return;
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Diagonal sun/moon god-ray beams for outdoor steppe & mystic themes (angled to live time of day!)
      if (theme === 'steppe' || theme === 'mystic') {
        const rayShift = tod.beamSkewX * h * 0.65;
        const beamAlpha = prefersReduced
          ? 0.035
          : tod.beamAlpha * 0.08 + Math.sin(t * 0.9) * 0.01;
        for (let b = 0; b < 3; b++) {
          const bx = (0.18 + b * 0.26) * w;
          const beam = ctx.createLinearGradient(bx, 0, bx + rayShift, h * 0.85);
          beam.addColorStop(0, rgbCss(tod.beamColor, beamAlpha * 1.8));
          beam.addColorStop(1, rgbCss(tod.beamColor, 0));
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(bx, 0);
          ctx.lineTo(bx + 70, 0);
          ctx.lineTo(bx + 140 + rayShift, h * 0.85);
          ctx.lineTo(bx + rayShift, h * 0.85);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Ambient floating particles (reduced indoors so dust shines brightest inside the 3D window shafts!)
      for (const p of particlesRef.current) {
        const twinkle = prefersReduced
          ? 0.8
          : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.0 + p.phase));
        const px = p.x * w;
        const py = p.y * h;
        const r = p.size * (theme === 'mystic' ? 1.5 : 1.0);
        const indoorDim = isPanelIndoor ? 0.34 : 1.0;
        const pg = ctx.createRadialGradient(px, py, 0.5, px, py, r * 3.2);
        pg.addColorStop(0, `rgba(${p.color}, ${p.alpha * twinkle * indoorDim})`);
        pg.addColorStop(1, `rgba(${p.color}, 0)`);
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dynamic battle impact / shiny burst particles
      burstsRef.current = burstsRef.current.filter((b) => now - b.birth < b.duration);
      for (const burst of burstsRef.current) {
        const progress = (now - burst.birth) / burst.duration;
        const ease = 1 - Math.pow(1 - progress, 3);
        const bx = burst.xPct * w;
        const by = burst.yPct * h;

        ctx.strokeStyle = burst.color;
        ctx.globalAlpha = Math.max(0, 1 - progress) * 0.85;
        ctx.lineWidth = Math.max(1, 5 * (1 - progress));
        ctx.beginPath();
        ctx.arc(bx, by, 14 + ease * 82, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = burst.color;
        for (const sp of burst.sparks) {
          const sx = bx + Math.cos(sp.angle) * sp.speed * ease;
          const sy = by + Math.sin(sp.angle) * sp.speed * ease;
          const ss = Math.max(1, sp.size * (1 - progress * 0.7));
          ctx.fillRect(Math.round(sx - ss / 2), Math.round(sy - ss / 2), ss, ss);
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();

      // Cinematic edge vignette for HD-2D depth (slightly lighter outdoors at midday)
      const vigScale = isPanelIndoor ? 1 : 0.72 + (1 - tod.exteriorDayMix) * 0.35;
      const vig = ctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        Math.min(w, h) * 0.28,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72
      );
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, `rgba(6, 9, 16, ${(config.vignetteStrength * vigScale).toFixed(3)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      } catch {
        // Keep animation loop alive if a transient canvas read fails
      }
    };

    const syncAfterMove = (now: number) => renderFrame(now, true);
    if (isDynamicCharLayer) {
      afterMoveRenderers.add(syncAfterMove);
    }

    const tick = (now: number) => {
      // If OverworldMap already flushed this exact frame right after updating player/camera transforms, skip redundant early draw
      if (!(isDynamicCharLayer && now - lastLightingFlushNow < 12)) {
        renderFrame(now, false);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      afterMoveRenderers.delete(syncAfterMove);
      ro.disconnect();
    };
  }, [theme, layer]);

  return (
    <canvas
      ref={canvasRef}
      style={
        layer === 'beams'
          ? { mixBlendMode: 'screen', zIndex: 1205 }
          : layer === 'beams_back'
          ? { mixBlendMode: 'screen', zIndex: 4 }
          : layer === 'gi_bounce'
          ? { mixBlendMode: 'screen', zIndex: 2 }
          : layer === 'gi_color'
          ? { mixBlendMode: 'color', zIndex: 1 }
          : undefined
      }
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
};
