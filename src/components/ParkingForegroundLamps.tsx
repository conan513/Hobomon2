import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { SeasonId, getTimeOfDayLighting } from '../utils/timeOfDay';
import { normalizeWeatherId } from '../utils/weather';
import poleLeftCutout from '../assets/images/parking_pole_left_cutout.png';
import poleRightCutout from '../assets/images/parking_pole_right_cutout.png';

interface ParkingForegroundLampsProps {
  gameMinutes: number;
  season: SeasonId;
  weatherId?: string | null;
  playerTargetRef?: React.RefObject<HTMLElement | null>;
}

export interface ParkingForegroundLampsHandle {
  /**
   * Updates GPU-accelerated horizontal foreground parallax transforms in real time.
   * @param txDeltaPct Camera X offset relative to center of panel_parking (in stage % units, negative = camera moved right)
   */
  setParallax: (txDeltaPct: number) => void;
}

// Matches 27-col wide panel_parking grid (2307x768)
export const PARKING_WORLD_W = 2307;
export const PARKING_WORLD_H = 768;

// Subtle foreground parallax so the thick tattered shafts float gently in front of the sidewalk
const POLE_PARALLAX_K = 0.14;

interface Point {
  x: number;
  y: number;
}

interface FlutterPatchSpec {
  /** Normalized region inside the cutout PNG (0..1), strictly outside the rigid shaft */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Which edge stays pinned dead-still to the pole/cable while the free end flutters */
  pin: 'left' | 'right' | 'top';
  /** Relative flexibility multiplier */
  flex: number;
  /** Phase offset so scraps wave naturally out of sync */
  phase: number;
}

interface ForegroundPoleSpec {
  id: string;
  src: string;
  /** Center X position as % of 2307px world width */
  centerPct: number;
  /** Center X position in 2307px SVG coords for the sidewalk-anchored night glow */
  x: number;
  /** Soft feathered sidewalk glow radii */
  poolRx: number;
  poolRy: number;
  warmCore: string;
  warmMid: string;
  /** Normalized cylinder shaft bounds inside the cutout PNG (0..1) */
  shaftLeft: number;
  shaftRight: number;
  /** Exact free-air torn paper scraps, ribbons, cords & pull-tabs sliced & waved by wind */
  flutterPatches: FlutterPatchSpec[];
  /** Normalized exact overhang/poster/cable tips where rainwater droplets form & detach */
  dripPoints: Point[];
  /** Normalized horizontal ledges (clamp collars, junction box, hatch) producing micro-splashes */
  splashLedges: { xMin: number; xMax: number; y: number }[];
}

// Two distinct weathered, tattered Budapest streetlamp poles framing the wide parking lot,
// keeping the spawn area, central cars, and Nemzeti Dohánybolt doorway completely open.
const FOREGROUND_POLES: ForegroundPoleSpec[] = [
  {
    id: 'pole_galvanized',
    src: poleLeftCutout,
    centerPct: 28, // ~646px — galvanized teal-grey pole with ELVESZETT PIRI, BKK 4-6, CSÖVIMON, GARÁZS #4
    x: 646,
    poolRx: 525,
    poolRy: 238,
    warmCore: '#ffe0a3',
    warmMid: '#ffb052',
    shaftLeft: 0.305,
    shaftRight: 0.675,
    flutterPatches: [
      // Right upper dangling cords + long beige torn paper ribbon
      { x0: 0.692, y0: 0.145, x1: 0.96, y1: 0.455, pin: 'left', flex: 1.0, phase: 0.4 },
      // Right lower long torn paper ribbon (stops cleanly above junction box)
      { x0: 0.698, y0: 0.565, x1: 0.90, y1: 0.768, pin: 'left', flex: 1.05, phase: 1.9 },
      // Left upper dangling cords & torn scrap
      { x0: 0.10, y0: 0.145, x1: 0.305, y1: 0.315, pin: 'right', flex: 0.9, phase: 2.7 },
      // Left mid fluttering torn paper edge behind ELVESZETT PIRI
      { x0: 0.16, y0: 0.320, x1: 0.298, y1: 0.485, pin: 'right', flex: 0.72, phase: 1.2 },
      // Overhanging leftmost pull-tab swaying gently from top tape line
      { x0: 0.16, y0: 0.505, x1: 0.298, y1: 0.590, pin: 'top', flex: 0.85, phase: 3.1 },
      // Left lower torn paper shreds & hanging cables
      { x0: 0.08, y0: 0.635, x1: 0.305, y1: 0.855, pin: 'right', flex: 1.0, phase: 3.8 }
    ],
    dripPoints: [
      { x: 0.312, y: 0.125 }, // top left clamp
      { x: 0.695, y: 0.135 }, // top right clamp screw
      { x: 0.195, y: 0.274 }, // left hanging zip-tie tip
      { x: 0.812, y: 0.268 }, // right hanging cord tip
      { x: 0.215, y: 0.556 }, // ELVESZETT PIRI pull-tab 1
      { x: 0.275, y: 0.570 }, // ELVESZETT PIRI pull-tab 2
      { x: 0.352, y: 0.576 }, // ELVESZETT PIRI pull-tab 3
      { x: 0.430, y: 0.578 }, // ELVESZETT PIRI pull-tab 4
      { x: 0.842, y: 0.415 }, // torn paper ribbon mid-right
      { x: 0.862, y: 0.768 }, // torn paper ribbon low-right
      { x: 0.695, y: 0.878 }, // junction box corner
      { x: 0.265, y: 0.938 }, // base collar left
      { x: 0.500, y: 0.958 }, // base collar center
      { x: 0.735, y: 0.938 }  // base collar right
    ],
    splashLedges: [
      { xMin: 0.315, xMax: 0.685, y: 0.088 },
      { xMin: 0.625, xMax: 0.765, y: 0.772 },
      { xMin: 0.265, xMax: 0.735, y: 0.922 }
    ]
  },
  {
    id: 'pole_reinforced',
    src: poleRightCutout,
    centerPct: 72, // ~1661px — heavy slate-brown cable pole with TILOS A RAGASZTÁS, GYULA ZACI, ELADÓ LADA 1200, TRAFIK 18+, PISTA FIGYEL
    x: 1661,
    poolRx: 540,
    poolRy: 245,
    warmCore: '#ffe2a8',
    warmMid: '#ffb254',
    shaftLeft: 0.330,
    shaftRight: 0.678,
    flutterPatches: [
      // Left hanging twin beige/yellow paper ribbons tied to black cable loop
      { x0: 0.08, y0: 0.385, x1: 0.245, y1: 0.595, pin: 'top', flex: 1.18, phase: 0.9 },
      // Right upper long fluttering ribbons (starts just past rigid clamp bolts)
      { x0: 0.708, y0: 0.100, x1: 0.91, y1: 0.380, pin: 'left', flex: 1.05, phase: 1.5 },
      // Right mid torn lime flyer shreds
      { x0: 0.686, y0: 0.435, x1: 0.805, y1: 0.530, pin: 'left', flex: 0.95, phase: 2.2 },
      // Right lower long white torn paper ribbon
      { x0: 0.686, y0: 0.540, x1: 0.895, y1: 0.725, pin: 'left', flex: 1.1, phase: 3.4 },
      // Left lower torn paper scrap
      { x0: 0.22, y0: 0.650, x1: 0.320, y1: 0.860, pin: 'right', flex: 0.85, phase: 4.6 }
    ],
    dripPoints: [
      { x: 0.300, y: 0.272 }, // left clamp bracket
      { x: 0.702, y: 0.272 }, // right clamp bracket
      { x: 0.186, y: 0.410 }, // black cable loop lowest bend
      { x: 0.244, y: 0.405 }, // second cable bend
      { x: 0.152, y: 0.505 }, // hanging ribbon left
      { x: 0.205, y: 0.576 }, // hanging ribbon lower tip
      { x: 0.308, y: 0.558 }, // ELADÓ LADA pull-tab 1
      { x: 0.372, y: 0.572 }, // ELADÓ LADA pull-tab 2
      { x: 0.438, y: 0.568 }, // ELADÓ LADA pull-tab 3
      { x: 0.642, y: 0.505 }, // torn lime shred left
      { x: 0.752, y: 0.482 }, // torn lime shred right
      { x: 0.852, y: 0.702 }, // torn white paper tip lower right
      { x: 0.405, y: 0.858 }, // service hatch bottom left
      { x: 0.515, y: 0.862 }, // service hatch bottom mid
      { x: 0.610, y: 0.855 }, // service hatch bottom right
      { x: 0.312, y: 0.918 }, // fluted base rim left
      { x: 0.500, y: 0.922 }, // fluted base rim center
      { x: 0.688, y: 0.918 }  // fluted base rim right
    ],
    splashLedges: [
      { xMin: 0.305, xMax: 0.695, y: 0.192 },
      { xMin: 0.392, xMax: 0.608, y: 0.594 },
      { xMin: 0.305, xMax: 0.695, y: 0.905 }
    ]
  }
];

interface WindProfile {
  amp: number;
  speed: number;
  gustStrength: number;
  biasX: number;
}

function getWindProfile(wNorm: string): WindProfile {
  if (wNorm === 'primordialsea' || wNorm === 'sandstorm') {
    return { amp: 1.55, speed: 3.9, gustStrength: 0.85, biasX: -0.78 };
  }
  if (wNorm === 'raindance') {
    return { amp: 1.18, speed: 3.1, gustStrength: 0.58, biasX: -0.52 };
  }
  if (wNorm === 'snowscape' || wNorm === 'hail') {
    return { amp: 0.90, speed: 2.55, gustStrength: 0.42, biasX: -0.35 };
  }
  if (wNorm === 'sunnyday' || wNorm === 'desolateland') {
    return { amp: 0.44, speed: 1.75, gustStrength: 0.18, biasX: -0.08 };
  }
  // Gentle, calm breeze in clear weather
  return { amp: 0.36, speed: 1.55, gustStrength: 0.14, biasX: -0.05 };
}

interface Rivulet {
  baseX: number;
  y: number;
  len: number;
  speed: number;
  wobblePhase: number;
  wobbleAmp: number;
  width: number;
  alpha: number;
  trackAlpha: number;
}

interface Drip {
  anchorIdx: number;
  phase: 'grow' | 'fall';
  charge: number;
  rate: number;
  y: number;
  vy: number;
  size: number;
  alpha: number;
}

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface PreparedPatch {
  spec: FlutterPatchSpec;
  canvas: HTMLCanvasElement;
  px0: number;
  py0: number;
  pw: number;
  ph: number;
}

interface PoleAnimatedCanvasProps {
  pole: ForegroundPoleSpec;
  weatherNorm: string;
  isRaining: boolean;
  isHeavy: boolean;
  lampFactor: number;
  dayMix: number;
  playerTargetRef?: React.RefObject<HTMLElement | null>;
}

const SLICE_COUNT = 12;

/**
 * Single unified per-pole canvas rendering:
 * 1) Rigid pole shaft with free-air hanging paper scraps cleanly separated out (zero ghosting)
 * 2) Smooth slice-warped fluttering wind motion on each pinned torn paper scrap/ribbon/pull-tab
 *    (gentle calm breeze in clear weather, gusty directional whipping in rain/snow/sandstorm)
 * 3) Rainwater rivulets, curved wet sheen, collar splashes & dripping droplets strictly while raining
 * 4) Soft translucent aura cutout around the player character when passing near/behind the pole
 */
const PoleAnimatedCanvas: React.FC<PoleAnimatedCanvasProps> = ({
  pole,
  weatherNorm,
  isRaining,
  isHeavy,
  lampFactor,
  dayMix,
  playerTargetRef
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const envRef = useRef({ weatherNorm, isRaining, isHeavy, lampFactor, dayMix, playerTargetRef });
  envRef.current = { weatherNorm, isRaining, isHeavy, lampFactor, dayMix, playerTargetRef };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let disposed = false;
    let rafId = 0;
    let w = 460;
    let h = 824;
    let baseCanvas: HTMLCanvasElement | null = null;
    let patches: PreparedPatch[] = [];

    const img = new Image();
    img.decoding = 'async';

    const spanX = pole.shaftRight - pole.shaftLeft;
    const makeRivulet = (randomY: boolean): Rivulet => ({
      baseX: pole.shaftLeft + 0.025 + Math.random() * (spanX - 0.05),
      y: randomY ? Math.random() * 0.96 : -0.05 - Math.random() * 0.14,
      len: 0.08 + Math.random() * 0.16,
      speed: 0.19 + Math.random() * 0.28,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleAmp: 0.004 + Math.random() * 0.007,
      width: 1.4 + Math.random() * 1.9,
      alpha: 0.42 + Math.random() * 0.4,
      trackAlpha: 0.14 + Math.random() * 0.16
    });

    const rivulets: Rivulet[] = Array.from({ length: 18 }, () => makeRivulet(true));
    const drips: Drip[] = pole.dripPoints.map((_, idx) => ({
      anchorIdx: idx,
      phase: 'grow',
      charge: Math.random(),
      rate: 0.34 + Math.random() * 0.56,
      y: 0,
      vy: 0,
      size: 2.2 + Math.random() * 1.6,
      alpha: 0.6 + Math.random() * 0.3
    }));
    const splashes: SplashDrop[] = [];
    let splashCooldown = 0;
    let lastTime = performance.now();
    let auraFade = 0;
    let lastPx = w * 0.5;
    let lastPy = h * 0.65;
    let lastRx = 110;
    let lastRy = 145;

    const startLoop = () => {
      if (disposed) return;
      w = img.naturalWidth || 460;
      h = img.naturalHeight || 824;
      canvas.width = w;
      canvas.height = h;

      // Build clean base pole (rigid shaft, posters, junction box & clamp bolts untouched)
      // with ONLY the free-air fluttering scraps cleared to transparent background
      baseCanvas = document.createElement('canvas');
      baseCanvas.width = w;
      baseCanvas.height = h;
      const bctx = baseCanvas.getContext('2d');
      if (!bctx) return;
      bctx.drawImage(img, 0, 0, w, h);

      patches = [];
      for (const spec of pole.flutterPatches) {
        const px0 = Math.max(0, Math.floor(spec.x0 * w));
        const py0 = Math.max(0, Math.floor(spec.y0 * h));
        const pw = Math.max(1, Math.min(w - px0, Math.ceil((spec.x1 - spec.x0) * w)));
        const ph = Math.max(1, Math.min(h - py0, Math.ceil((spec.y1 - spec.y0) * h)));

        const pc = document.createElement('canvas');
        pc.width = pw;
        pc.height = ph;
        const pctx = pc.getContext('2d');
        if (pctx) {
          pctx.drawImage(img, px0, py0, pw, ph, 0, 0, pw, ph);
          patches.push({ spec, canvas: pc, px0, py0, pw, ph });
          bctx.clearRect(px0, py0, pw, ph);
        }
      }

      lastTime = performance.now();
      const frame = (now: number) => {
        if (disposed || !baseCanvas) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        const t = now * 0.001;

        const {
          weatherNorm: wNorm,
          isRaining: raining,
          isHeavy: heavy,
          lampFactor: lamp,
          dayMix: day
        } = envRef.current;

        const wind = getWindProfile(wNorm);
        // Shared organic gust envelope slowly rolling across the parking lot
        const gustWave =
          0.5 +
          0.35 * Math.sin(t * 0.62 + (pole.centerPct * 0.04)) +
          0.15 * Math.sin(t * 1.41 + 1.1);
        const gust = wind.gustStrength * gustWave * gustWave;

        ctx.clearRect(0, 0, w, h);

        // 1. Rigid pole shaft base
        ctx.drawImage(baseCanvas, 0, 0);

        // 2. Fluttering pinned paper scraps, ribbons, cords & pull-tabs
        for (let pi = 0; pi < patches.length; pi++) {
          const p = patches[pi];
          const { spec, canvas: pc, px0, py0, pw, ph } = p;
          if (prefersReduced) {
            ctx.drawImage(pc, px0, py0);
            continue;
          }
          const effAmp = wind.amp * spec.flex;

          if (spec.pin === 'top') {
            const sliceH = ph / SLICE_COUNT;
            for (let i = 0; i < SLICE_COUNT; i++) {
              const sy = i * sliceH;
              const u = (sy + sliceH * 0.5) / ph;
              const bend = u * u;
              const w1 = Math.sin(t * wind.speed + spec.phase - u * 2.7);
              const w2 = Math.sin(t * wind.speed * 1.9 + spec.phase * 1.6 - u * 4.2);
              const dx =
                bend * effAmp * (wind.biasX * 14 + w1 * 15 + w2 * 5.5 + gust * -9);
              const dy = -Math.abs(dx) * 0.1;
              const drawH = i === SLICE_COUNT - 1 ? ph - sy : sliceH + 1.2;
              ctx.drawImage(pc, 0, sy, pw, drawH, px0 + dx, py0 + sy + dy, pw, drawH);
            }
          } else {
            const sliceW = pw / SLICE_COUNT;
            const pinLeft = spec.pin === 'left';
            for (let i = 0; i < SLICE_COUNT; i++) {
              const sx = i * sliceW;
              const u = pinLeft
                ? (sx + sliceW * 0.5) / pw
                : (pw - (sx + sliceW * 0.5)) / pw;
              const bend = u * u;
              const w1 = Math.sin(t * wind.speed + spec.phase - u * 2.9);
              const w2 = Math.sin(t * wind.speed * 1.95 + spec.phase * 1.5 - u * 4.5);
              const dy = bend * effAmp * (w1 * 14 + w2 * 5.5 + gust * (pinLeft ? -8 : 7));
              const dx =
                bend * effAmp * (pinLeft ? -Math.abs(dy) * 0.14 : Math.abs(dy) * 0.12) +
                bend * gust * wind.biasX * 7;
              const drawW = i === SLICE_COUNT - 1 ? pw - sx : sliceW + 1.2;
              ctx.drawImage(pc, sx, 0, drawW, ph, px0 + sx + dx, py0 + dy, drawW, ph);
            }
          }
        }

        // 3. Rainwater flowing down the pole shaft, collar splashes & dripping droplets (strictly while raining)
        if (raining) {
          const boost = heavy ? 1.38 : 1;
          const activeRivulets = heavy ? 18 : 13;
          const warmMix = Math.min(0.65, lamp * (1 - day * 0.7) * 0.68);
          const rCol = Math.round(206 + (255 - 206) * warmMix);
          const gCol = Math.round(230 + (224 - 230) * warmMix);
          const bCol = Math.round(252 + (170 - 252) * warmMix);
          const visBoost = 1 + (1 - day) * 0.25;

          // Subtle glistening wet-surface sheen down the curved metal/concrete shaft edges
          const sx0 = pole.shaftLeft * w;
          const sw = spanX * w;
          const sheenGrad = ctx.createLinearGradient(sx0, 0, sx0 + sw, 0);
          const sheenA = Math.min(0.32, (heavy ? 0.16 : 0.11) * visBoost);
          sheenGrad.addColorStop(0.0, `rgba(${rCol},${gCol},${bCol},0)`);
          sheenGrad.addColorStop(0.11, `rgba(${rCol},${gCol},${bCol},${(sheenA * 1.25).toFixed(3)})`);
          sheenGrad.addColorStop(0.24, `rgba(${rCol},${gCol},${bCol},0)`);
          sheenGrad.addColorStop(0.76, `rgba(${rCol},${gCol},${bCol},0)`);
          sheenGrad.addColorStop(0.89, `rgba(${rCol},${gCol},${bCol},${(sheenA * 1.05).toFixed(3)})`);
          sheenGrad.addColorStop(1.0, `rgba(${rCol},${gCol},${bCol},0)`);
          ctx.fillStyle = sheenGrad;
          ctx.fillRect(sx0, h * 0.02, sw, h * 0.94);

          ctx.lineCap = 'round';
          for (let i = 0; i < activeRivulets; i++) {
            const rv = rivulets[i];
            if (!prefersReduced) {
              rv.y += rv.speed * boost * dt;
              if (rv.y - rv.len > 1.02) {
                rivulets[i] = makeRivulet(false);
                continue;
              }
            }

            const headY = rv.y * h;
            const tailY = (rv.y - rv.len) * h;
            const steps = 6;
            const trackTop = Math.max(0, tailY - h * 0.06);
            const hx = (rv.baseX + Math.sin(rv.y * 19 + rv.wobblePhase) * rv.wobbleAmp) * w;
            const tx =
              (rv.baseX + Math.sin((rv.y - rv.len) * 19 + rv.wobblePhase) * rv.wobbleAmp) * w;

            const trGrad = ctx.createLinearGradient(0, trackTop, 0, headY);
            trGrad.addColorStop(0, `rgba(${rCol},${gCol},${bCol},0)`);
            trGrad.addColorStop(
              1,
              `rgba(${rCol},${gCol},${bCol},${Math.min(0.62, rv.trackAlpha * boost * visBoost).toFixed(3)})`
            );
            ctx.strokeStyle = trGrad;
            ctx.lineWidth = rv.width * 0.7;
            ctx.beginPath();
            ctx.moveTo(tx, trackTop);
            for (let s = 1; s <= steps; s++) {
              const u = s / steps;
              const sy = trackTop + (headY - trackTop) * u;
              const ny = sy / h;
              ctx.lineTo((rv.baseX + Math.sin(ny * 19 + rv.wobblePhase) * rv.wobbleAmp) * w, sy);
            }
            ctx.stroke();

            const rg = ctx.createLinearGradient(0, tailY, 0, headY);
            rg.addColorStop(0, `rgba(${rCol},${gCol},${bCol},0)`);
            rg.addColorStop(
              0.68,
              `rgba(${rCol},${gCol},${bCol},${Math.min(0.85, rv.alpha * 0.72 * visBoost).toFixed(3)})`
            );
            rg.addColorStop(1, `rgba(242,250,255,${Math.min(0.95, rv.alpha * visBoost).toFixed(3)})`);
            ctx.strokeStyle = rg;
            ctx.lineWidth = rv.width;
            ctx.beginPath();
            for (let s = 0; s <= steps; s++) {
              const u = s / steps;
              const sy = tailY + (headY - tailY) * u;
              const ny = sy / h;
              const sx = (rv.baseX + Math.sin(ny * 19 + rv.wobblePhase) * rv.wobbleAmp) * w;
              if (s === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            }
            ctx.stroke();

            if (headY >= 0 && headY <= h) {
              ctx.fillStyle = `rgba(246,252,255,${Math.min(0.95, (rv.alpha + 0.14) * visBoost).toFixed(3)})`;
              ctx.beginPath();
              ctx.ellipse(hx, headY, rv.width * 0.85, rv.width * 1.65, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          for (let i = 0; i < drips.length; i++) {
            const d = drips[i];
            const anchor = pole.dripPoints[d.anchorIdx];
            const ax = anchor.x * w;
            const ay = anchor.y * h;

            if (d.phase === 'grow') {
              if (!prefersReduced) {
                d.charge += d.rate * boost * dt;
                if (d.charge >= 1) {
                  d.phase = 'fall';
                  d.y = ay;
                  d.vy = 95;
                }
              }
              const r = d.size * (0.35 + Math.min(1, d.charge) * 0.9);
              ctx.fillStyle = `rgba(${rCol},${gCol},${bCol},${Math.min(0.95, d.alpha * (0.55 + d.charge * 0.45) * visBoost).toFixed(3)})`;
              ctx.beginPath();
              ctx.ellipse(ax, ay + r * 0.45, r * 0.72, r * 1.15, 0, 0, Math.PI * 2);
              ctx.fill();
            } else {
              if (!prefersReduced) {
                d.vy += 1100 * dt;
                d.y += d.vy * dt;
                if (d.y > h + 28) {
                  d.phase = 'grow';
                  d.charge = 0;
                  d.rate = 0.3 + Math.random() * 0.62;
                  continue;
                }
              }
              const stretch = Math.min(28, 6 + d.vy * 0.032);
              const dg = ctx.createLinearGradient(ax, d.y - stretch, ax, d.y);
              dg.addColorStop(0, `rgba(${rCol},${gCol},${bCol},0)`);
              dg.addColorStop(
                0.7,
                `rgba(${rCol},${gCol},${bCol},${Math.min(0.9, d.alpha * 0.75 * visBoost).toFixed(3)})`
              );
              dg.addColorStop(1, `rgba(248,253,255,${Math.min(0.96, d.alpha * visBoost).toFixed(3)})`);
              ctx.strokeStyle = dg;
              ctx.lineWidth = Math.max(1.8, d.size * 0.75);
              ctx.beginPath();
              ctx.moveTo(ax, d.y - stretch);
              ctx.lineTo(ax, d.y);
              ctx.stroke();

              ctx.fillStyle = `rgba(248,253,255,${Math.min(0.95, d.alpha * visBoost).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(ax, d.y, Math.max(1.6, d.size * 0.55), 0, Math.PI * 2);
              ctx.fill();
            }
          }

          if (!prefersReduced) {
            splashCooldown -= dt;
            if (splashCooldown <= 0 && splashes.length < (heavy ? 14 : 9)) {
              const ledge = pole.splashLedges[Math.floor(Math.random() * pole.splashLedges.length)];
              const sx = (ledge.xMin + Math.random() * (ledge.xMax - ledge.xMin)) * w;
              const sy = ledge.y * h;
              const count = 2 + (Math.random() > 0.6 ? 1 : 0);
              for (let k = 0; k < count; k++) {
                splashes.push({
                  x: sx,
                  y: sy,
                  vx: -55 + Math.random() * 110,
                  vy: -68 - Math.random() * 72,
                  life: 0,
                  maxLife: 0.24 + Math.random() * 0.16
                });
              }
              splashCooldown = (heavy ? 0.08 : 0.15) + Math.random() * 0.16;
            }
          }

          for (let i = splashes.length - 1; i >= 0; i--) {
            const sp = splashes[i];
            sp.life += dt;
            if (sp.life >= sp.maxLife) {
              splashes.splice(i, 1);
              continue;
            }
            sp.vy += 420 * dt;
            sp.x += sp.vx * dt;
            sp.y += sp.vy * dt;
            const a = (1 - sp.life / sp.maxLife) * 0.72 * visBoost;
            ctx.fillStyle = `rgba(235,248,255,${Math.min(0.9, a).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 4. Soft feathered translucent aura cutout around the player character so they stay visible behind the pole
        const pEl = envRef.current.playerTargetRef?.current;
        let nearPlayer = false;
        if (pEl) {
          const cRect = canvas.getBoundingClientRect();
          const pRect = pEl.getBoundingClientRect();
          if (cRect.width > 1 && cRect.height > 1 && pRect.width > 1 && pRect.height > 1) {
            const scaleX = w / cRect.width;
            const scaleY = h / cRect.height;
            const px = (pRect.left + pRect.width * 0.5 - cRect.left) * scaleX;
            const py = (pRect.top + pRect.height * 0.5 - cRect.top) * scaleY;
            const rx = Math.max(76, pRect.width * 1.18 * scaleX);
            const ry = Math.max(105, pRect.height * 0.88 * scaleY);
            if (px + rx > 0 && px - rx < w && py + ry > 0 && py - ry < h) {
              nearPlayer = true;
              lastPx = px;
              lastPy = py;
              lastRx = rx;
              lastRy = ry;
            }
          }
        }
        const targetFade = nearPlayer ? 1 : 0;
        auraFade += (targetFade - auraFade) * Math.min(1, dt * 14);
        if (auraFade > 0.01) {
          ctx.save();
          ctx.globalCompositeOperation = 'destination-out';
          ctx.translate(lastPx, lastPy);
          ctx.scale(1, lastRy / Math.max(1, lastRx));
          const ag = ctx.createRadialGradient(0, 0, 0, 0, 0, lastRx);
          ag.addColorStop(0, `rgba(0,0,0,${(0.84 * auraFade).toFixed(3)})`);
          ag.addColorStop(0.42, `rgba(0,0,0,${(0.70 * auraFade).toFixed(3)})`);
          ag.addColorStop(0.74, `rgba(0,0,0,${(0.28 * auraFade).toFixed(3)})`);
          ag.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = ag;
          ctx.beginPath();
          ctx.arc(0, 0, lastRx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        rafId = requestAnimationFrame(frame);
      };

      rafId = requestAnimationFrame(frame);
    };

    img.onload = startLoop;
    img.src = pole.src;
    if (img.complete && img.naturalWidth > 0) startLoop();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      img.onload = null;
    };
  }, [pole]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    />
  );
};

const SIDE_BLEED = 380;
const VIEW_X = -SIDE_BLEED;
const VIEW_W = PARKING_WORLD_W + SIDE_BLEED * 2;

/**
 * Foreground off-screen streetlamp poles for `panel_parking`:
 * - Two massive, distinct, hand-inked gritty Budapest streetlamp shafts with torn posters,
 *   hanging pull-tabs, dangling zip-ties/cables, and local Easter egg stickers.
 * - Only the poles move with a subtle 0.14x horizontal parallax; the soft feathered night
 *   sidewalk glow stays strictly anchored to the sidewalk world plane.
 * - Wind continuously flutters the torn hanging paper scraps & cords (gentle in clear weather,
 *   stronger and gustier in rain/storm/snow/sandstorm), and during rain water streams down
 *   each shaft and drips off the exact pull-tabs, ribbons, and cables.
 */
export const ParkingForegroundLamps = React.forwardRef<
  ParkingForegroundLampsHandle,
  ParkingForegroundLampsProps
>(({ gameMinutes, season, weatherId = 'clear', playerTargetRef }, ref) => {
  const poleLayerRef = useRef<HTMLDivElement | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      setParallax(txDeltaPct: number) {
        if (poleLayerRef.current) {
          const poleShiftPct = txDeltaPct * POLE_PARALLAX_K;
          poleLayerRef.current.style.transform = `translate3d(${poleShiftPct.toFixed(3)}%, 0, 0)`;
        }
      }
    }),
    []
  );

  const tod = getTimeOfDayLighting(gameMinutes, season);
  const lampFactor = Math.max(0, Math.min(1, tod.outdoorLampFactor));
  const dayMix = Math.max(0, Math.min(1, tod.exteriorDayMix));
  const wNorm = normalizeWeatherId(weatherId);
  const isRaining = wNorm === 'raindance' || wNorm === 'primordialsea';
  const isHeavyRain = wNorm === 'primordialsea';

  // Smoothly match the illustrated poles to the world's time-of-day mood (bright weathered day -> moody dark silhouette at night)
  // Slightly darker/slicker when soaked in rain
  const rainDim = isRaining ? (isHeavyRain ? 0.86 : 0.92) : 1;
  const poleBrightness = (0.44 + dayMix * 0.54) * rainDim;
  const poleSaturate = (0.72 + dayMix * 0.24) * (isRaining ? 0.88 : 1);
  const isGolden = !isRaining && (tod.phaseId === 'golden' || tod.phaseId === 'dawn');
  const warmHue = isGolden ? ' sepia(0.18)' : lampFactor > 0.2 ? ' sepia(0.12) brightness(0.96)' : '';

  const overhangStyle: React.CSSProperties = {
    left: `-${((SIDE_BLEED / PARKING_WORLD_W) * 100).toFixed(4)}%`,
    width: `${((VIEW_W / PARKING_WORLD_W) * 100).toFixed(4)}%`,
    top: '0%',
    height: '100%'
  };

  return (
    <>
      {/* Layer 0: Soft feathered night-only warm sodium glow anchored strictly to the sidewalk (no extra parallax) */}
      {lampFactor > 0.015 && (
        <div
          className="absolute inset-0 pointer-events-none select-none"
          style={{
            zIndex: 1202,
            mixBlendMode: 'screen',
            opacity: lampFactor
          }}
          aria-hidden="true"
        >
          <div className="absolute" style={overhangStyle}>
            <svg
              viewBox={`${VIEW_X} 0 ${VIEW_W} ${PARKING_WORLD_H}`}
              preserveAspectRatio="none"
              className="w-full h-full block"
            >
              <defs>
                {FOREGROUND_POLES.map((pole) => (
                  <radialGradient key={`defs-${pole.id}`} id={`pfl-pool-${pole.id}`} cx="50%" cy="60%" r="50%">
                    <stop offset="0%" stopColor={pole.warmCore} stopOpacity="0.54" />
                    <stop offset="22%" stopColor={pole.warmMid} stopOpacity="0.34" />
                    <stop offset="46%" stopColor="#ff9a3c" stopOpacity="0.16" />
                    <stop offset="70%" stopColor="#ff8828" stopOpacity="0.055" />
                    <stop offset="88%" stopColor="#ff7e1e" stopOpacity="0.014" />
                    <stop offset="100%" stopColor="#ff7818" stopOpacity="0" />
                  </radialGradient>
                ))}
              </defs>

              {FOREGROUND_POLES.map((pole) => (
                <ellipse
                  key={`light-${pole.id}`}
                  cx={pole.x}
                  cy={720}
                  rx={pole.poolRx}
                  ry={pole.poolRy}
                  fill={`url(#pfl-pool-${pole.id})`}
                />
              ))}
            </svg>
          </div>
        </div>
      )}

      {/* Layer 1: Massive tattered hand-inked foreground streetlamp shafts standing outside the monitor frame */}
      <div
        ref={poleLayerRef}
        className="absolute inset-0 pointer-events-none select-none"
        style={{
          zIndex: 1216,
          willChange: 'transform',
          filter: `brightness(${poleBrightness.toFixed(3)}) saturate(${poleSaturate.toFixed(3)}) contrast(1.03)${warmHue}`
        }}
        aria-hidden="true"
      >
        {FOREGROUND_POLES.map((pole) => (
          <div
            key={pole.id}
            className="absolute select-none pointer-events-none"
            style={{
              left: `${pole.centerPct}%`,
              top: '-3.5%',
              height: '107%',
              transform: 'translateX(-50%)'
            }}
          >
            {/* Invisible sizing img preserves exact intrinsic 460x824 aspect ratio with zero layout shift */}
            <img
              src={pole.src}
              alt=""
              draggable={false}
              decoding="async"
              className="block h-full w-auto max-w-none opacity-0 select-none pointer-events-none"
            />
            <PoleAnimatedCanvas
              pole={pole}
              weatherNorm={wNorm}
              isRaining={isRaining}
              isHeavy={isHeavyRain}
              lampFactor={lampFactor}
              dayMix={dayMix}
              playerTargetRef={playerTargetRef}
            />
          </div>
        ))}
      </div>
    </>
  );
});

ParkingForegroundLamps.displayName = 'ParkingForegroundLamps';
