import React, { useEffect, useRef } from 'react';
import { ZoneId } from '../types/game';
import { SeasonId, getTimeOfDayLighting } from '../utils/timeOfDay';
import { normalizeWeatherId } from '../utils/weather';

interface RainGroundOverlayProps {
  zoneId?: ZoneId;
  weatherId?: string | null;
  gameMinutes: number;
  season: SeasonId;
  className?: string;
}

type NormPt = [number, number];

interface PuddleSpec {
  /** Center X, Y in normalized 0..1 zone coordinates */
  x: number;
  y: number;
  /** Horizontal & vertical radii in normalized 0..1 coordinates */
  rx: number;
  ry: number;
  /** Deterministic wobble seed */
  seed: number;
}

interface WetZoneConfig {
  /** Polygon(s) defining open walkable ground/sidewalk/asphalt (strictly below cars, benches & walls) */
  groundPolys: NormPt[][];
  /** Top & bottom Y bounds for perspective ripple scaling */
  yMin: number;
  yMax: number;
  /** Organic puddles placed in real cracks, potholes & low pavement spots */
  puddles: PuddleSpec[];
  /** Soft warm wet-surface lamp reflection anchors at night (normalized X, Y, width, intensity) */
  lampReflections: { x: number; y: number; rx: number; ry: number; power: number }[];
}

const ZONE_WET_CONFIGS: Partial<Record<ZoneId, WetZoneConfig>> = {
  panel_parking: {
    groundPolys: [
      // Foreground flat sidewalk slab running edge to edge
      [
        [0, 0.77],
        [1, 0.77],
        [1, 1],
        [0, 1]
      ],
      // Open driving lane behind curb (stops cleanly in front of parked car tires)
      [
        [0.175, 0.70],
        [0.34, 0.70],
        [0.35, 0.74],
        [0.50, 0.74],
        [0.51, 0.77],
        [0.165, 0.77]
      ],
      // Open left lane curving back toward garages
      [
        [0.21, 0.575],
        [0.34, 0.575],
        [0.34, 0.70],
        [0.185, 0.70]
      ]
    ],
    yMin: 0.58,
    yMax: 0.99,
    puddles: [
      // Existing dark asphalt patches & cracks in panel_parking sidewalk
      { x: 0.062, y: 0.915, rx: 0.036, ry: 0.042, seed: 1.3 },
      { x: 0.175, y: 0.855, rx: 0.026, ry: 0.034, seed: 2.7 },
      { x: 0.305, y: 0.885, rx: 0.032, ry: 0.030, seed: 4.1 },
      { x: 0.440, y: 0.865, rx: 0.028, ry: 0.036, seed: 5.5 },
      { x: 0.545, y: 0.825, rx: 0.038, ry: 0.032, seed: 6.2 },
      { x: 0.638, y: 0.908, rx: 0.036, ry: 0.044, seed: 7.9 },
      { x: 0.785, y: 0.865, rx: 0.030, ry: 0.034, seed: 9.1 },
      { x: 0.915, y: 0.890, rx: 0.026, ry: 0.030, seed: 10.4 },
      // Smaller distant road puddles in open left lane
      { x: 0.255, y: 0.725, rx: 0.028, ry: 0.022, seed: 11.7 },
      { x: 0.275, y: 0.640, rx: 0.022, ry: 0.016, seed: 12.8 }
    ],
    lampReflections: [
      { x: 0.28, y: 0.90, rx: 0.12, ry: 0.11, power: 0.85 },
      { x: 0.72, y: 0.90, rx: 0.12, ry: 0.11, power: 0.85 },
      { x: 0.92, y: 0.80, rx: 0.07, ry: 0.08, power: 0.62 }
    ]
  },
  panel_courtyard: {
    groundPolys: [
      // Open courtyard sidewalk strictly below bench, cart, dumpster & entrance steps
      [
        [0, 0.76],
        [0.18, 0.76],
        [0.19, 0.82],
        [0.42, 0.82],
        [0.43, 0.75],
        [0.54, 0.75],
        [0.55, 0.80],
        [0.78, 0.80],
        [0.80, 0.74],
        [1, 0.74],
        [1, 1],
        [0, 1]
      ],
      // Left side alley walkway
      [
        [0.04, 0.56],
        [0.125, 0.56],
        [0.145, 0.76],
        [0.02, 0.76]
      ],
      // Right side alley walkway
      [
        [0.835, 0.56],
        [0.955, 0.56],
        [0.985, 0.74],
        [0.82, 0.74]
      ]
    ],
    yMin: 0.57,
    yMax: 0.99,
    puddles: [
      // Real cracked pavement depressions & low sidewalk spots
      { x: 0.132, y: 0.865, rx: 0.032, ry: 0.038, seed: 1.9 },
      { x: 0.285, y: 0.905, rx: 0.036, ry: 0.034, seed: 3.4 },
      { x: 0.372, y: 0.865, rx: 0.028, ry: 0.034, seed: 4.8 },
      { x: 0.482, y: 0.840, rx: 0.038, ry: 0.036, seed: 6.1 },
      { x: 0.602, y: 0.892, rx: 0.034, ry: 0.040, seed: 7.4 },
      { x: 0.745, y: 0.915, rx: 0.030, ry: 0.032, seed: 8.8 },
      { x: 0.862, y: 0.892, rx: 0.038, ry: 0.042, seed: 10.2 },
      // Side alley puddles
      { x: 0.088, y: 0.665, rx: 0.020, ry: 0.018, seed: 11.5 },
      { x: 0.905, y: 0.675, rx: 0.024, ry: 0.018, seed: 12.9 }
    ],
    lampReflections: [
      { x: 0.28, y: 0.85, rx: 0.08, ry: 0.10, power: 0.72 },
      { x: 0.48, y: 0.80, rx: 0.09, ry: 0.11, power: 0.60 },
      { x: 0.69, y: 0.85, rx: 0.08, ry: 0.10, power: 0.72 }
    ]
  },
  panel_garages: {
    groundPolys: [
      // Foreground flat sidewalk strip
      [
        [0, 0.92],
        [1, 0.92],
        [1, 1],
        [0, 1]
      ],
      // Perspective asphalt alley lane between garage bays
      [
        [0.42, 0.54],
        [0.58, 0.54],
        [0.885, 0.92],
        [0.115, 0.92]
      ]
    ],
    yMin: 0.55,
    yMax: 0.99,
    puddles: [
      // Prominent existing bottom-left dark puddle & cracked center asphalt lane
      { x: 0.242, y: 0.892, rx: 0.072, ry: 0.032, seed: 2.1 },
      { x: 0.525, y: 0.855, rx: 0.068, ry: 0.034, seed: 3.7 },
      { x: 0.675, y: 0.825, rx: 0.056, ry: 0.026, seed: 5.2 },
      { x: 0.405, y: 0.725, rx: 0.052, ry: 0.022, seed: 6.9 },
      { x: 0.575, y: 0.680, rx: 0.044, ry: 0.018, seed: 8.3 },
      { x: 0.495, y: 0.605, rx: 0.036, ry: 0.014, seed: 9.7 },
      // Foreground curb puddle
      { x: 0.715, y: 0.958, rx: 0.058, ry: 0.024, seed: 11.1 }
    ],
    lampReflections: [
      { x: 0.22, y: 0.82, rx: 0.09, ry: 0.14, power: 0.65 },
      { x: 0.78, y: 0.82, rx: 0.09, ry: 0.14, power: 0.65 },
      { x: 0.50, y: 0.72, rx: 0.12, ry: 0.15, power: 0.42 }
    ]
  }
};

const DEFAULT_WET_CONFIG: WetZoneConfig = {
  groundPolys: [
    [
      [0, 0.70],
      [1, 0.70],
      [1, 1],
      [0, 1]
    ]
  ],
  yMin: 0.71,
  yMax: 0.99,
  puddles: [
    { x: 0.18, y: 0.86, rx: 0.055, ry: 0.028, seed: 1.5 },
    { x: 0.42, y: 0.82, rx: 0.062, ry: 0.026, seed: 3.1 },
    { x: 0.68, y: 0.89, rx: 0.058, ry: 0.030, seed: 4.9 },
    { x: 0.84, y: 0.80, rx: 0.048, ry: 0.024, seed: 6.3 }
  ],
  lampReflections: []
};

interface GroundImpact {
  x: number;
  y: number;
  scale: number;
  age: number;
  maxAge: number;
  inPuddle: boolean;
  /** Splash crown micro-droplet velocities */
  beads: { vx: number; vy: number }[];
}

interface IncomingDrop {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  inPuddle: boolean;
}

function pointInPoly(px: number, py: number, poly: NormPt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const hit = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (hit) inside = !inside;
  }
  return inside;
}

function traceOrganicPuddle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed: number
) {
  const segs = 18;
  const pts: [number, number][] = [];
  for (let i = 0; i < segs; i++) {
    const ang = (i / segs) * Math.PI * 2;
    const wobble =
      1 +
      0.16 * Math.sin(ang * 3 + seed) +
      0.09 * Math.sin(ang * 5 - seed * 1.4) +
      0.05 * Math.cos(ang * 2 + seed * 0.7);
    pts.push([cx + Math.cos(ang) * rx * wobble, cy + Math.sin(ang) * ry * wobble]);
  }
  ctx.beginPath();
  const last = pts[pts.length - 1];
  const first = pts[0];
  ctx.moveTo((last[0] + first[0]) * 0.5, (last[1] + first[1]) * 0.5);
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i];
    const next = pts[(i + 1) % pts.length];
    ctx.quadraticCurveTo(cur[0], cur[1], (cur[0] + next[0]) * 0.5, (cur[1] + next[1]) * 0.5);
  }
  ctx.closePath();
}

function clipGroundPolys(ctx: CanvasRenderingContext2D, cfg: WetZoneConfig, w: number, h: number) {
  ctx.beginPath();
  for (const poly of cfg.groundPolys) {
    if (poly.length === 0) continue;
    ctx.moveTo(poly[0][0] * w, poly[0][1] * h);
    for (let i = 1; i < poly.length; i++) {
      ctx.lineTo(poly[i][0] * w, poly[i][1] * h);
    }
    ctx.closePath();
  }
  ctx.clip();
}

/**
 * Ground-level rain wetness, organic puddles, sky/lamp reflections, and perspective raindrop
 * splash impacts rendered strictly BELOW characters and foreground props.
 * Zero DOM / canvas / rAF overhead when not raining.
 */
export const RainGroundOverlay: React.FC<RainGroundOverlayProps> = ({
  zoneId,
  weatherId = 'clear',
  gameMinutes,
  season,
  className = ''
}) => {
  const norm = normalizeWeatherId(weatherId);
  const isRaining = norm === 'raindance' || norm === 'primordialsea';
  const isHeavy = norm === 'primordialsea';

  const tod = getTimeOfDayLighting(gameMinutes, season);
  const lampFactor = Math.max(0, Math.min(1, tod.outdoorLampFactor));
  const dayMix = Math.max(0, Math.min(1, tod.exteriorDayMix));

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const envRef = useRef({ isHeavy, lampFactor, dayMix });
  envRef.current = { isHeavy, lampFactor, dayMix };

  useEffect(() => {
    if (!isRaining) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cfg = (zoneId && ZONE_WET_CONFIGS[zoneId]) || DEFAULT_WET_CONFIG;
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let w = 640;
    let h = 320;
    let wetCache: HTMLCanvasElement | null = null;
    let cachedLampBucket = -1;
    let cachedDayBucket = -1;
    let cachedHeavy = false;

    const rebuildWetCache = (lamp: number, day: number, heavy: boolean) => {
      if (!wetCache) wetCache = document.createElement('canvas');
      wetCache.width = w;
      wetCache.height = h;
      const wctx = wetCache.getContext('2d');
      if (!wctx) return;
      wctx.clearRect(0, 0, w, h);

      wctx.save();
      clipGroundPolys(wctx, cfg, w, h);

      // 1. Dark soaked-concrete/asphalt base darkening (feathered smoothly along the top edge)
      const gTop = cfg.yMin * h;
      const darkGrad = wctx.createLinearGradient(0, gTop, 0, h);
      const baseDark = heavy ? 0.34 : 0.25;
      darkGrad.addColorStop(0, `rgba(12, 18, 28, ${(baseDark * 0.25).toFixed(3)})`);
      darkGrad.addColorStop(0.22, `rgba(10, 16, 26, ${(baseDark * 0.85).toFixed(3)})`);
      darkGrad.addColorStop(1, `rgba(8, 14, 24, ${baseDark.toFixed(3)})`);
      wctx.fillStyle = darkGrad;
      wctx.fillRect(0, gTop - 10, w, h - gTop + 10);

      // 2. Subtle damp overcast sky sheen reflecting off wet stone
      const sheenGrad = wctx.createLinearGradient(0, gTop, 0, h);
      const skySheen = (0.04 + day * 0.11) * (heavy ? 1.25 : 1);
      sheenGrad.addColorStop(0, `rgba(148, 174, 200, ${(skySheen * 1.15).toFixed(3)})`);
      sheenGrad.addColorStop(0.55, `rgba(120, 146, 174, ${(skySheen * 0.55).toFixed(3)})`);
      sheenGrad.addColorStop(1, `rgba(98, 122, 150, ${(skySheen * 0.30).toFixed(3)})`);
      wctx.fillStyle = sheenGrad;
      wctx.fillRect(0, gTop - 10, w, h - gTop + 10);

      // 3. Soft smeared sodium-amber streetlamp reflections across wet ground at night
      if (lamp > 0.04 && cfg.lampReflections.length > 0) {
        wctx.save();
        wctx.globalCompositeOperation = 'screen';
        for (const lr of cfg.lampReflections) {
          const lx = lr.x * w;
          const ly = lr.y * h;
          const lrx = lr.rx * w;
          const lry = lr.ry * h;
          const alpha = lr.power * lamp * (heavy ? 0.34 : 0.26);
          const lg = wctx.createRadialGradient(lx, ly, 2, lx, ly, Math.max(lrx, lry));
          lg.addColorStop(0, `rgba(255, 204, 128, ${alpha.toFixed(3)})`);
          lg.addColorStop(0.45, `rgba(255, 162, 76, ${(alpha * 0.45).toFixed(3)})`);
          lg.addColorStop(1, 'rgba(255, 140, 56, 0)');
          wctx.fillStyle = lg;
          wctx.save();
          wctx.translate(lx, ly);
          wctx.scale(lrx / Math.max(lrx, lry), lry / Math.max(lrx, lry));
          wctx.beginPath();
          wctx.arc(0, 0, Math.max(lrx, lry), 0, Math.PI * 2);
          wctx.fill();
          wctx.restore();
        }
        wctx.restore();
      }

      // 4. Organic feathered puddles anchored to real pavement cracks & low spots
      for (const p of cfg.puddles) {
        const px = p.x * w;
        const py = p.y * h;
        const prx = p.rx * w;
        const pry = p.ry * h;
        const grow = heavy ? 1.18 : 1;

        // Subtle damp darkened rim soaking into concrete around puddle edge
        traceOrganicPuddle(wctx, px, py, prx * 1.24 * grow, pry * 1.24 * grow, p.seed);
        wctx.fillStyle = `rgba(10, 16, 26, ${(heavy ? 0.22 : 0.16).toFixed(3)})`;
        wctx.fill();

        // Mirror-like puddle water body (reflecting cool overcast sky by day, moody slate-blue by night)
        wctx.save();
        traceOrganicPuddle(wctx, px, py, prx * grow, pry * grow, p.seed);
        const pg = wctx.createRadialGradient(px, py - pry * 0.25, 1, px, py, Math.max(prx, pry) * grow);
        const refR = Math.round(74 + day * 78 + lamp * 28);
        const refG = Math.round(92 + day * 82 + lamp * 14);
        const refB = Math.round(118 + day * 82 - lamp * 12);
        pg.addColorStop(0, `rgba(${refR}, ${refG}, ${refB}, ${(heavy ? 0.36 : 0.28).toFixed(3)})`);
        pg.addColorStop(0.68, `rgba(22, 34, 52, ${(heavy ? 0.42 : 0.34).toFixed(3)})`);
        pg.addColorStop(1, 'rgba(14, 22, 36, 0.12)');
        wctx.fillStyle = pg;
        wctx.fill();

        // Crisp subtle glossy upper-lip highlight
        wctx.strokeStyle = `rgba(210, 232, 252, ${(0.12 + day * 0.10).toFixed(3)})`;
        wctx.lineWidth = 1;
        wctx.stroke();
        wctx.restore();
      }

      wctx.restore();
      cachedLampBucket = Math.round(lamp * 10);
      cachedDayBucket = Math.round(day * 10);
      cachedHeavy = heavy;
    };

    const syncSize = () => {
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (cw <= 0 || ch <= 0) return;
      const scale = Math.min(0.75, 960 / cw);
      const tw = Math.max(240, Math.round(cw * scale));
      const th = Math.max(120, Math.round(ch * scale));
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
        w = tw;
        h = th;
        cachedLampBucket = -1;
      }
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    const pickGroundTarget = (): { x: number; y: number; inPuddle: boolean } => {
      // Bias ~42% of impacts onto visible puddles so concentric puddle ripples shine clearly
      if (cfg.puddles.length > 0 && Math.random() < 0.42) {
        const p = cfg.puddles[Math.floor(Math.random() * cfg.puddles.length)];
        const ang = Math.random() * Math.PI * 2;
        const rad = Math.sqrt(Math.random()) * 0.85;
        return {
          x: p.x + Math.cos(ang) * p.rx * rad,
          y: p.y + Math.sin(ang) * p.ry * rad,
          inPuddle: true
        };
      }
      for (let attempt = 0; attempt < 8; attempt++) {
        const poly = cfg.groundPolys[Math.floor(Math.random() * cfg.groundPolys.length)];
        let minX = 1, maxX = 0, minY = 1, maxY = 0;
        for (const pt of poly) {
          if (pt[0] < minX) minX = pt[0];
          if (pt[0] > maxX) maxX = pt[0];
          if (pt[1] < minY) minY = pt[1];
          if (pt[1] > maxY) maxY = pt[1];
        }
        const tx = minX + Math.random() * (maxX - minX);
        const ty = minY + Math.random() * (maxY - minY);
        if (pointInPoly(tx, ty, poly)) {
          return { x: tx, y: ty, inPuddle: false };
        }
      }
      return { x: 0.2 + Math.random() * 0.6, y: cfg.yMax - 0.1, inPuddle: false };
    };

    const spawnImpact = (nx: number, ny: number, inPuddle: boolean): GroundImpact => {
      const depthT = Math.max(0, Math.min(1, (ny - cfg.yMin) / Math.max(0.05, cfg.yMax - cfg.yMin)));
      const scale = 0.55 + depthT * 0.85;
      const beadCount = inPuddle ? 3 : 2;
      const beads = Array.from({ length: beadCount }, (_, idx) => {
        const spread = (idx - (beadCount - 1) * 0.5) * 26 + (-8 + Math.random() * 16);
        return {
          vx: spread * scale,
          vy: -(34 + Math.random() * 26) * scale
        };
      });
      return {
        x: nx,
        y: ny,
        scale,
        age: 0,
        maxAge: inPuddle ? 0.52 + Math.random() * 0.18 : 0.30 + Math.random() * 0.12,
        inPuddle,
        beads
      };
    };

    const impacts: GroundImpact[] = [];
    const incoming: IncomingDrop[] = [];
    // Seed a handful of active ripples immediately so rain hits the ground from frame 1
    for (let i = 0; i < 8; i++) {
      const t = pickGroundTarget();
      const imp = spawnImpact(t.x, t.y, t.inPuddle);
      imp.age = Math.random() * imp.maxAge * 0.7;
      impacts.push(imp);
    }

    let wetness = 0.58; // Start noticeably damp on arrival, deepening smoothly to fully soaked 1.0
    let spawnAccum = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const { isHeavy: heavy, lampFactor: lamp, dayMix: day } = envRef.current;
      const lampB = Math.round(lamp * 10);
      const dayB = Math.round(day * 10);
      if (!wetCache || lampB !== cachedLampBucket || dayB !== cachedDayBucket || heavy !== cachedHeavy) {
        rebuildWetCache(lamp, day, heavy);
      }

      if (wetness < 1) wetness = Math.min(1, wetness + dt * 0.12);

      ctx.clearRect(0, 0, w, h);

      // Draw cached soaked ground + puddles + night lamp reflections
      if (wetCache) {
        ctx.save();
        ctx.globalAlpha = wetness;
        ctx.drawImage(wetCache, 0, 0, w, h);
        ctx.restore();
      }

      if (!prefersReduced) {
        const rate = heavy ? 46 : 28; // impacts per second
        spawnAccum += dt * rate;
        const maxActive = heavy ? 54 : 34;
        while (spawnAccum >= 1) {
          spawnAccum -= 1;
          if (incoming.length + impacts.length < maxActive) {
            const tgt = pickGroundTarget();
            incoming.push({
              x: tgt.x + 0.018,
              y: tgt.y - 0.11,
              targetX: tgt.x,
              targetY: tgt.y,
              speed: heavy ? 0.92 : 0.78,
              inPuddle: tgt.inPuddle
            });
          }
        }
      }

      const warmMix = Math.min(0.55, lamp * (1 - day * 0.75) * 0.6);
      const rc = Math.round(204 + (255 - 204) * warmMix);
      const gc = Math.round(230 + (222 - 230) * warmMix);
      const bc = Math.round(252 + (166 - 252) * warmMix);

      // Brief slanted incoming drop streaks right before touching the ground
      ctx.lineCap = 'round';
      for (let i = incoming.length - 1; i >= 0; i--) {
        const d = incoming[i];
        d.x -= d.speed * 0.17 * dt;
        d.y += d.speed * dt;
        if (d.y >= d.targetY) {
          impacts.push(spawnImpact(d.targetX, d.targetY, d.inPuddle));
          incoming.splice(i, 1);
          continue;
        }
        const px = d.x * w;
        const py = d.y * h;
        ctx.strokeStyle = `rgba(${rc},${gc},${bc},0.48)`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px + 2.5, py - 11);
        ctx.lineTo(px, py);
        ctx.stroke();
      }

      // Ground impact ripple rings & micro-splash crowns
      for (let i = impacts.length - 1; i >= 0; i--) {
        const imp = impacts[i];
        if (!prefersReduced) imp.age += dt;
        if (imp.age >= imp.maxAge) {
          impacts.splice(i, 1);
          continue;
        }
        const t = imp.age / imp.maxAge;
        const ease = 1 - Math.pow(1 - t, 2);
        const ix = imp.x * w;
        const iy = imp.y * h;

        // Primary perspective-flattened elliptical ripple ring
        const rx = (imp.inPuddle ? 4.5 + ease * 19 : 2.8 + ease * 9.5) * imp.scale;
        const ry = rx * (imp.inPuddle ? 0.34 : 0.30);
        const ringAlpha = (1 - t) * (imp.inPuddle ? 0.62 : 0.42);
        ctx.strokeStyle = `rgba(${rc},${gc},${bc},${ringAlpha.toFixed(3)})`;
        ctx.lineWidth = imp.inPuddle ? Math.max(0.8, 1.35 * (1 - t * 0.5)) : 0.9;
        ctx.beginPath();
        ctx.ellipse(ix, iy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Secondary inner concentric ring inside puddles
        if (imp.inPuddle && t > 0.22) {
          const t2 = (t - 0.22) / 0.78;
          const rx2 = (2.5 + t2 * 11) * imp.scale;
          ctx.strokeStyle = `rgba(240,250,255,${((1 - t2) * 0.46).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.ellipse(ix, iy, rx2, rx2 * 0.34, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Tiny rising splash crown droplets during the first ~40% of impact lifetime
        if (t < 0.48) {
          const st = imp.age;
          const ba = (1 - t / 0.48) * 0.72;
          ctx.fillStyle = `rgba(242,250,255,${ba.toFixed(3)})`;
          for (const b of imp.beads) {
            const bx = ix + b.vx * st;
            const by = iy + b.vy * st + 145 * st * st;
            if (by <= iy + 2) {
              ctx.beginPath();
              ctx.arc(bx, by, 1.0 * imp.scale, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isRaining, zoneId]);

  if (!isRaining) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
