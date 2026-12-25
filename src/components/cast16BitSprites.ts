import { MapNpc } from '../types/game';
import { PixelBuffer64, Ramp4 } from './detailed/pixel16Bit';
import type { BeggarSpriteAction } from './PixelSprites';
import {
  ATMO_SIZE,
  drawAtmosphericBeggarGround128,
  renderAtmospheric128
} from './atmosphericGrade';

const SIZE = 64;
const INK = '#0a0d16';

// ---- Color ramp helpers (shared authentic 16-bit hue-shift shading) ----

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [128, 128, 128];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const mx = Math.max(rn, gn, bn);
  const mn = Math.min(rn, gn, bn);
  const d = mx - mn;
  const l = (mx + mn) / 2;
  let h = 0;
  let s = 0;
  if (d > 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (mx === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (mx === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(1, s));
  const ln = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hn < 60) [r1, g1, b1] = [c, x, 0];
  else if (hn < 120) [r1, g1, b1] = [x, c, 0];
  else if (hn < 180) [r1, g1, b1] = [0, c, x];
  else if (hn < 240) [r1, g1, b1] = [0, x, c];
  else if (hn < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  const toH = (v: number) =>
    Math.max(0, Math.min(255, Math.round((v + m) * 255)))
      .toString(16)
      .padStart(2, '0');
  return `#${toH(r1)}${toH(g1)}${toH(b1)}`;
}

const rampCache = new Map<string, Ramp4>();
function rampFromHex(hex: string, satBoost = 1): Ramp4 {
  const k = `${hex}|${satBoost}`;
  const hit = rampCache.get(k);
  if (hit) return hit;
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const isWarmSkin = (h <= 46 || h >= 342) && s >= 0.16 && s <= 0.78 && l >= 0.35;
  const shShift = isWarmSkin ? -4 : h >= 190 && h <= 265 ? 10 : -8;
  const hiShift = isWarmSkin ? 4 : h >= 190 && h <= 265 ? -6 : 6;
  const shSat = isWarmSkin ? s * 0.82 : s * satBoost * 0.96;
  const ramp: Ramp4 = {
    deep: hslToHex(h + shShift * 1.1, Math.min(1, shSat * 0.9), Math.max(0.06, l * 0.48)),
    sh: hslToHex(h + shShift, Math.min(1, shSat), Math.max(0.14, l * (isWarmSkin ? 0.78 : 0.72))),
    base: hslToHex(h, Math.min(1, s * satBoost), l),
    hi: hslToHex(h + hiShift, Math.min(1, s * satBoost * 0.85), Math.min(0.88, l * 1.2 + 0.03)),
    spec: hslToHex(h + hiShift * 1.3, Math.min(1, s * 0.65), Math.min(0.95, l * 1.38 + 0.08))
  };
  rampCache.set(k, ramp);
  return ramp;
}

function farRamp(r: Ramp4): Ramp4 {
  return { deep: r.deep, sh: r.deep, base: r.sh, hi: r.base, spec: r.hi };
}

// ---- Seamless single-pass limb primitive (zero broken internal ink lines!) ----

function segDist(
  px: number,
  py: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r0: number,
  r1: number
): { inside: boolean; nx: number; ny: number; d: number } {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const lenSq = dx * dx + dy * dy;
  const t = lenSq > 1e-4 ? Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / lenSq)) : 0;
  const cx = x0 + t * dx;
  const cy = y0 + t * dy;
  const r = r0 + (r1 - r0) * t;
  const ex = px - cx;
  const ey = py - cy;
  const dSq = ex * ex + ey * ey;
  const rSq = r * r;
  if (dSq > rSq) return { inside: false, nx: 0, ny: 0, d: 2 };
  const invR = r > 0.1 ? 1 / r : 1;
  return { inside: true, nx: ex * invR, ny: ey * invR, d: dSq / rSq };
}

function drawJointedLimb(
  pb: PixelBuffer64,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r0: number,
  r1: number,
  r2: number,
  ramp: Ramp4,
  ink = INK,
  cuffRamp?: Ramp4,
  cuffStartT = 0.72
) {
  const maxR = Math.max(r0, r1, r2) + 2;
  const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2) - maxR));
  const maxX = Math.min(63, Math.ceil(Math.max(x0, x1, x2) + maxR));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2) - maxR));
  const maxY = Math.min(63, Math.ceil(Math.max(y0, y1, y2) + maxR));
  const dx2 = x2 - x1;
  const dy2 = y2 - y1;
  const lenSq2 = dx2 * dx2 + dy2 * dy2;

  const isInside = (px: number, py: number) =>
    segDist(px, py, x0, y0, x1, y1, r0, r1).inside ||
    segDist(px, py, x1, y1, x2, y2, r1, r2).inside;

  for (let py = minY; py <= maxY; py++) {
    for (let px = minX; px <= maxX; px++) {
      const a = segDist(px, py, x0, y0, x1, y1, r0, r1);
      const b = segDist(px, py, x1, y1, x2, y2, r1, r2);
      if (!a.inside && !b.inside) continue;
      if (!isInside(px - 1, py) || !isInside(px + 1, py) || !isInside(px, py - 1) || !isInside(px, py + 1)) {
        pb.set(px, py, ink);
        continue;
      }
      const useB = b.inside && (!a.inside || b.d < a.d);
      const nx = useB ? b.nx : a.nx;
      const ny = useB ? b.ny : a.ny;
      let active = ramp;
      if (cuffRamp && useB && lenSq2 > 1e-4) {
        const t2 = ((px - x1) * dx2 + (py - y1) * dy2) / lenSq2;
        if (t2 >= cuffStartT) active = cuffRamp;
      }
      const l = nx * -0.38 + ny * -0.62;
      let col = active.base;
      if (active.spec && l > 0.65) col = active.spec;
      else if (l > 0.24) col = active.hi;
      else if (l < -0.45) col = active.deep;
      else if (l < -0.15) col = active.sh;
      pb.set(px, py, col);
    }
  }
}

/** Smooth single-pass seamless hooded cloth shell for hooded beggars (NO boxy seams!). */
function drawSeamlessHood(
  pb: PixelBuffer64,
  headX: number,
  headY: number,
  hoodRamp: Ramp4,
  mode: 'front' | 'side',
  eyes: 'shadow' | 'ambush' | 'friendly' | 'stunned' | 'none',
  blink = false
) {
  const isHoodInside = (px: number, py: number): boolean => {
    const dx = px - headX;
    const dy = py - headY;
    if (mode === 'front') {
      const dome = (dx / 11.4) ** 2 + ((dy + 1.0) / 10.6) ** 2 <= 1;
      const neck = Math.abs(dx) <= 9.8 && dy >= 2 && dy <= 9.2;
      return dome || neck;
    }
    const dome = ((dx + 1.6) / 10.6) ** 2 + ((dy + 1.4) / 9.8) ** 2 <= 1;
    const tail = ((dx + 7.2) / 5.2) ** 2 + ((dy - 1.2) / 6.0) ** 2 <= 1;
    const nape = dx >= -10 && dx <= 1.5 && dy >= 2 && dy <= 8.5;
    return dome || tail || nape;
  };

  const isCavity = (px: number, py: number): boolean => {
    const dx = px - headX;
    const dy = py - headY;
    if (mode === 'front') {
      return (dx / 7.8) ** 2 + ((dy - 0.6) / 6.8) ** 2 <= 1;
    }
    if (dy < -5.2 || dy > 6.5) return false;
    return dx >= 0.8 && (dx / 8.0) ** 2 + ((dy - 0.2) / 6.5) ** 2 <= 1;
  };

  const minX = Math.max(0, headX - 15);
  const maxX = Math.min(63, headX + 13);
  const minY = Math.max(0, headY - 14);
  const maxY = Math.min(63, headY + 12);

  for (let py = minY; py <= maxY; py++) {
    for (let px = minX; px <= maxX; px++) {
      if (!isHoodInside(px, py)) continue;
      if (isCavity(px, py)) {
        // Deep cozy mysterious hood shadow void
        const dx = px - headX;
        const dy = py - headY;
        const deeper = dy < -1 || (mode === 'side' && dx < 3);
        pb.set(px, py, deeper ? '#07090f' : '#10141f');
        continue;
      }
      const onOuter =
        !isHoodInside(px - 1, py) ||
        !isHoodInside(px + 1, py) ||
        !isHoodInside(px, py - 1) ||
        !isHoodInside(px, py + 1);
      if (onOuter) {
        pb.set(px, py, INK);
        continue;
      }
      const nearCav =
        isCavity(px - 1, py) || isCavity(px + 1, py) || isCavity(px, py - 1) || isCavity(px, py + 1);
      if (nearCav) {
        pb.set(px, py, hoodRamp.deep);
        continue;
      }
      const nx = (px - (headX - 1.5)) / 11;
      const ny = (py - (headY - 1.5)) / 10;
      const l = nx * -0.38 + ny * -0.62;
      let col = hoodRamp.base;
      if (hoodRamp.spec && l > 0.62) col = hoodRamp.spec;
      else if (l > 0.24) col = hoodRamp.hi;
      else if (l < -0.45) col = hoodRamp.deep;
      else if (l < -0.16) col = hoodRamp.sh;
      pb.set(px, py, col);
    }
  }

  // Subtle cloth crease fold (no ugly black dividing lines)
  if (mode === 'side') {
    pb.rect(headX - 6, headY - 3, 2, 1, hoodRamp.sh);
    pb.rect(headX - 8, headY - 2, 3, 1, hoodRamp.sh);
    pb.rect(headX - 7, headY + 3, 4, 1, hoodRamp.sh);
  } else {
    pb.rect(headX - 5, headY - 8, 10, 1, hoodRamp.hi);
    pb.rect(headX - 8, headY + 1, 1, 5, hoodRamp.sh);
    pb.rect(headX + 7, headY + 1, 1, 5, hoodRamp.sh);
  }

  // Eyes peeking out of the deep hood shadow!
  if (eyes === 'none') return;
  if (mode === 'side') {
    const ex = headX + 3;
    const ey = headY - 1;
    if (eyes === 'ambush') {
      pb.rect(ex, ey, 4, 2, '#ef4444');
      pb.rect(ex + 1, ey, 2, 1, '#fef08a');
    } else if (eyes === 'friendly') {
      pb.rect(ex, ey + 1, 3, 1, '#f8fafc');
      pb.set(ex + 2, ey + 1, '#38bdf8');
      pb.rect(ex, ey + 4, 3, 1, '#9a6b55'); // warm subtle smile
    } else if (eyes === 'stunned') {
      pb.set(ex, ey, '#e2e8f0');
      pb.set(ex + 2, ey + 1, '#e2e8f0');
      pb.set(ex + 1, ey + 2, '#e2e8f0');
    } else if (!blink) {
      pb.rect(ex + 1, ey, 2, 1, '#e2e8f0');
      pb.set(ex + 2, ey, '#94a3b8');
    }
    return;
  }

  // Front eyes inside shadow
  const lx = headX - 4;
  const rx = headX + 2;
  const ey = headY - 1;
  if (eyes === 'ambush') {
    pb.rect(lx - 1, ey, 4, 2, '#ef4444');
    pb.rect(rx - 1, ey, 4, 2, '#ef4444');
    pb.rect(lx, ey, 2, 1, '#fef08a');
    pb.rect(rx, ey, 2, 1, '#fef08a');
  } else if (eyes === 'friendly') {
    if (blink) {
      pb.rect(lx, ey + 1, 3, 1, '#f1f5f9');
      pb.rect(rx, ey + 1, 3, 1, '#f1f5f9');
    } else {
      pb.rect(lx, ey, 3, 2, '#f8fafc');
      pb.rect(rx, ey, 3, 2, '#f8fafc');
      pb.rect(lx + 1, ey + 1, 2, 1, '#38bdf8');
      pb.rect(rx + 1, ey + 1, 2, 1, '#38bdf8');
    }
    pb.rect(headX - 2, ey + 4, 5, 1, '#c99374'); // warm smile
  } else if (eyes === 'stunned') {
    pb.set(lx, ey, '#f8fafc');
    pb.set(lx + 2, ey + 2, '#f8fafc');
    pb.set(lx + 1, ey + 1, '#94a3b8');
    pb.set(rx, ey + 2, '#f8fafc');
    pb.set(rx + 2, ey, '#f8fafc');
    pb.set(rx + 1, ey + 1, '#94a3b8');
  } else if (!blink) {
    // Subtle mysterious peeking glint
    pb.rect(lx + 1, ey + 1, 2, 1, '#cbd5e1');
    pb.rect(rx, ey + 1, 2, 1, '#cbd5e1');
  }
}

// ---- NPC Definitions & 64x64 16-bit SEGA Renderer ----

interface NpcLook {
  skin: string;
  jacket: string;
  shirt: string;
  pants: string;
  shoes: string;
  hair: string;
  hat: 'flatcap' | 'beanie' | 'officer' | 'none';
  hatColor: string;
  beard?: boolean;
  mustache?: boolean;
  glasses?: boolean;
  badge?: boolean;
  stripes?: boolean;
  prop?: 'mug' | 'cigi' | 'clipboard' | 'baton';
}

function resolveNpcLook(variant: MapNpc['spriteVariant'], npcId?: string): NpcLook {
  switch (npcId) {
    case 'panel_laci':
      return {
        skin: '#f0b894',
        jacket: '#4b6b43',
        shirt: '#e5d5b7',
        pants: '#334155',
        shoes: '#2b1d14',
        hair: '#64748b',
        hat: 'flatcap',
        hatColor: '#475569',
        mustache: true,
        prop: 'mug'
      };
    case 'panel_bela':
      return {
        skin: '#e6b191',
        jacket: '#8b2121',
        shirt: '#f1f5f9',
        pants: '#1f2937',
        shoes: '#18181b',
        hair: '#3f2718',
        hat: 'beanie',
        hatColor: '#374151',
        beard: true,
        stripes: true,
        prop: 'cigi'
      };
    case 'panel_jani':
      return {
        skin: '#f3c1a2',
        jacket: '#b48a60',
        shirt: '#cbd5e1',
        pants: '#334155',
        shoes: '#27272a',
        hair: '#94a3b8',
        hat: 'none',
        hatColor: '#64748b',
        glasses: true,
        prop: 'clipboard'
      };
    case 'panel_pista':
      return {
        skin: '#e5af8e',
        jacket: '#1e293b',
        shirt: '#94a3b8',
        pants: '#0f172a',
        shoes: '#090d16',
        hair: '#1e1b18',
        hat: 'officer',
        hatColor: '#1e293b',
        mustache: true,
        badge: true,
        prop: 'baton'
      };
    default:
      break;
  }

  if (variant === 'prof') {
    return {
      skin: '#f2c1a0',
      jacket: '#cbd5e1',
      shirt: '#475569',
      pants: '#334155',
      shoes: '#1e293b',
      hair: '#94a3b8',
      hat: 'none',
      hatColor: '#64748b',
      glasses: true,
      beard: true,
      prop: 'clipboard'
    };
  }
  if (variant === 'inspector') {
    return {
      skin: '#e5af8e',
      jacket: '#1e293b',
      shirt: '#cbd5e1',
      pants: '#0f172a',
      shoes: '#090d16',
      hair: '#292524',
      hat: 'officer',
      hatColor: '#1e293b',
      badge: true,
      mustache: true
    };
  }
  if (variant === 'shopkeeper') {
    return {
      skin: '#f2bfa0',
      jacket: '#166534',
      shirt: '#fef3c7',
      pants: '#1f2937',
      shoes: '#18181b',
      hair: '#4a2e1d',
      hat: 'flatcap',
      hatColor: '#14532d'
    };
  }
  return {
    skin: '#f0b894',
    jacket: '#b45309',
    shirt: '#f1f5f9',
    pants: '#334155',
    shoes: '#27272a',
    hair: '#4a2e1d',
    hat: 'beanie',
    hatColor: '#7c2d12'
  };
}

const IDLE_TIMELINE = [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 2];

export function computeNpcAnimState(t: number): { frame: number; propTick: number } {
  const slot = Math.floor(t * 4.2) % IDLE_TIMELINE.length;
  return { frame: IDLE_TIMELINE[slot], propTick: Math.floor(t * 4) % 8 };
}

function drawClueNote16Bit(ctx: CanvasRenderingContext2D, t: number) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, SIZE, SIZE);

  // Soft warm spotlight pool on the floor
  const g = ctx.createRadialGradient(32, 51, 3, 32, 51, 24);
  g.addColorStop(0, 'rgba(251, 191, 36, 0.36)');
  g.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(6, 30, 52, 32);

  const pb = new PixelBuffer64(ctx);
  const paper = rampFromHex('#eadab4', 0.9);
  const metal = rampFromHex('#cbd5e1', 0.5);
  const seal = rampFromHex('#dc2626', 1.1);
  const float = Math.sin(t * 3.1) > 0.2 ? -1 : 0;
  const sp = Math.sin(t * 5) > 0.25 ? 1 : 0;

  // Crumpled flyer with red seal
  pb.roundRect(15, 45, 19, 13, 2, paper, INK);
  pb.rect(18, 48, 12, 1, '#64748b');
  pb.rect(18, 51, 10, 1, '#64748b');
  pb.rect(18, 54, 7, 1, '#64748b');
  pb.ellipse(30, 54, 3, 2.5, seal, INK);

  // Glinting metallic whistle
  pb.ellipse(42, 51, 5.5, 4.2, metal, INK);
  pb.roundRect(45, 49, 6, 3, 1, metal, INK);
  pb.set(40, 49, '#ffffff');
  pb.set(42, 50, '#1e293b');

  // Crisp pixel sparkle diamond
  const sx = 32;
  const sy = 37 + float;
  pb.rect(sx, sy - 2 - sp, 1, 5 + sp * 2, '#fde047');
  pb.rect(sx - 2 - sp, sy, 5 + sp * 2, 1, '#fde047');
  pb.set(sx, sy, '#ffffff');

  pb.autoOutline(INK);
  pb.blitToCanvas();
}

function drawShoe64(pb: PixelBuffer64, cx: number, y: number, ramp: Ramp4) {
  pb.roundRect(cx - 4, y, 8, 4, 2, ramp, INK);
  pb.rect(cx - 3, y + 3, 6, 2, '#cbd5e1');
  pb.rect(cx - 3, y + 4, 6, 1, '#64748b');
  pb.rect(cx - 2, y + 1, 2, 1, ramp.hi);
}

let sharedNpcScratch: HTMLCanvasElement | null = null;
let sharedNpcScratchCtx: CanvasRenderingContext2D | null = null;
const npcAtmoCache = new Map<string, HTMLCanvasElement>();

function getNpcScratchCtx(): CanvasRenderingContext2D | null {
  if (!sharedNpcScratch) {
    sharedNpcScratch = document.createElement('canvas');
    sharedNpcScratch.width = SIZE;
    sharedNpcScratch.height = SIZE;
    sharedNpcScratchCtx = sharedNpcScratch.getContext('2d');
  }
  return sharedNpcScratchCtx;
}

/** Crisp 128x128 atmospheric dark-indie NPC sprite matching the hero & staircase style. */
export function draw16BitNpcFrame(
  ctx: CanvasRenderingContext2D,
  variant: MapNpc['spriteVariant'],
  npcId: string | undefined,
  facing: 'left' | 'right',
  t: number
): void {
  const sctx = getNpcScratchCtx();
  if (!sctx || !sharedNpcScratch) return;

  if (variant === 'clue_note') {
    const fl = Math.sin(t * 3.1) > 0.2 ? -1 : 0;
    const sp = Math.sin(t * 5) > 0.25 ? 1 : 0;
    const ck = `clue|${fl}|${sp}`;
    let cached = npcAtmoCache.get(ck);
    if (!cached) {
      drawClueNote16Bit(sctx, t);
      cached = document.createElement('canvas');
      cached.width = ATMO_SIZE;
      cached.height = ATMO_SIZE;
      const octx = cached.getContext('2d');
      if (octx) {
        renderAtmospheric128(sharedNpcScratch, octx, { saturation: 0.72, grain: 6, warmRim: false });
      }
      npcAtmoCache.set(ck, cached);
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, ATMO_SIZE, ATMO_SIZE);
    ctx.drawImage(cached, 0, 0);
    return;
  }

  const { frame, propTick } = computeNpcAnimState(t);
  const ck = `${variant}|${npcId ?? ''}|${facing}|${frame}|${propTick}`;
  let cached = npcAtmoCache.get(ck);
  if (!cached) {
    sctx.imageSmoothingEnabled = false;
    sctx.clearRect(0, 0, SIZE, SIZE);
    renderNpcCore64(sctx, variant, npcId, facing, t);
    cached = document.createElement('canvas');
    cached.width = ATMO_SIZE;
    cached.height = ATMO_SIZE;
    const octx = cached.getContext('2d');
    if (octx) {
      renderAtmospheric128(sharedNpcScratch, octx, { saturation: 0.58, grain: 9, warmRim: true });
    }
    if (npcAtmoCache.size > 160) {
      const oldest = npcAtmoCache.keys().next().value;
      if (oldest) npcAtmoCache.delete(oldest);
    }
    npcAtmoCache.set(ck, cached);
  }

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, ATMO_SIZE, ATMO_SIZE);

  // Soft terrazzo contact shadow underneath NPC feet
  const sg = ctx.createRadialGradient(64, 119, 3, 64, 119, 26);
  sg.addColorStop(0, 'rgba(12, 14, 16, 0.50)');
  sg.addColorStop(0.7, 'rgba(14, 16, 18, 0.25)');
  sg.addColorStop(1, 'rgba(14, 16, 18, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(36, 112, 56, 14);

  ctx.drawImage(cached, 0, 0);
}

function renderNpcCore64(
  ctx: CanvasRenderingContext2D,
  variant: MapNpc['spriteVariant'],
  npcId: string | undefined,
  facing: 'left' | 'right',
  t: number
): void {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, SIZE, SIZE);

  const pb = new PixelBuffer64(ctx);
  const look = resolveNpcLook(variant, npcId);
  const skin = rampFromHex(look.skin, 1.0);
  const jacket = rampFromHex(look.jacket, 1.02);
  const shirt = rampFromHex(look.shirt, 0.9);
  const pants = rampFromHex(look.pants, 0.96);
  const shoes = rampFromHex(look.shoes, 0.9);
  const hair = rampFromHex(look.hair, 0.95);
  const hat = rampFromHex(look.hatColor, 1.0);

  const { frame, propTick } = computeNpcAnimState(t);
  const exhaleY = frame === 1 ? 1 : 0;
  const blink = frame === 2;
  const facingRight = facing === 'right';
  const pupilShift = facingRight ? 1 : -1;

  const cx = 32;
  const hipY = 40;
  const chestY = hipY - 14 + exhaleY;
  const shY = chestY + 4;
  const headX = cx;
  const headY = chestY - 8;

  // Rock-solid planted legs (seamless unified limbs welded into pelvis!)
  drawJointedLimb(pb, cx - 4, hipY - 2, cx - 4, hipY + 8, cx - 4, hipY + 15, 3.6, 3.0, 2.5, pants);
  drawJointedLimb(pb, cx + 4, hipY - 2, cx + 4, hipY + 8, cx + 4, hipY + 15, 3.6, 3.0, 2.5, pants);
  drawShoe64(pb, cx - 4, hipY + 15, shoes);
  drawShoe64(pb, cx + 4, hipY + 15, shoes);

  // Solid pelvis bridge
  pb.roundRect(cx - 8, hipY - 3, 17, 6, 2, pants, INK);

  // Arms (integer-locked, move rigidly +1px down with exhale)
  drawJointedLimb(pb, cx - 9, shY, cx - 11, shY + 5, cx - 11, shY + 10, 2.9, 2.5, 2.1, jacket);
  pb.roundRect(cx - 13, shY + 9, 5, 4, 2, skin, INK);

  // Right arm (slightly raised if holding baton/clipboard/mug)
  const armHandY = look.prop === 'mug' || look.prop === 'clipboard' ? shY + 7 : shY + 10;
  const armHandX = look.prop === 'mug' || look.prop === 'clipboard' ? cx + 12 : cx + 11;
  drawJointedLimb(pb, cx + 9, shY, cx + 11, shY + 5, armHandX, armHandY, 2.9, 2.5, 2.1, jacket);
  pb.roundRect(armHandX - 2, armHandY - 1, 5, 4, 2, skin, INK);

  // Layered jacket torso & shirt & belt
  pb.roundRect(cx - 9, chestY + 1, 18, hipY - chestY, 3, jacket, INK);
  pb.roundRect(cx - 3, chestY + 2, 6, hipY - chestY - 3, 1, shirt, '#475569');
  if (look.stripes) {
    pb.rect(cx - 7, chestY + 2, 1, hipY - chestY - 3, '#f8fafc');
    pb.rect(cx + 6, chestY + 2, 1, hipY - chestY - 3, '#f8fafc');
  }
  if (look.badge) {
    pb.roundRect(cx + 4, chestY + 5, 4, 4, 1, rampFromHex('#facc15', 1.1), INK);
  }
  pb.rect(cx - 8, hipY - 2, 17, 3, '#3b2416');
  pb.roundRect(cx - 2, hipY - 3, 5, 4, 0, rampFromHex('#cbd5e1', 0.4), INK);

  // Collar & neck
  pb.roundRect(cx - 6, chestY - 2, 13, 4, 2, jacket, INK);
  pb.rect(cx - 3, chestY - 1, 6, 3, skin.sh);

  // Ears & head
  pb.ellipse(headX - 9, headY + 1, 2.1, 2.5, skin, INK);
  pb.ellipse(headX + 9, headY + 1, 2.1, 2.5, skin, INK);
  pb.ellipse(headX, headY, 8.8, 7.8, skin, INK);

  // Subtle indoor skin blush
  pb.rect(headX - 6, headY + 1, 2, 2, '#cf947e', 36);
  pb.rect(headX + 4, headY + 1, 2, 2, '#cf947e', 36);
  pb.rect(headX - 1, headY + 1, 2, 1, skin.sh);
  pb.rect(headX - 2, headY + 4, 4, 1, '#9c4e3d');

  // Compact grounded eyes with directional pupils
  const ey = headY - 2;
  const drawEye = (ex: number) => {
    pb.rect(ex, ey - 2, 3, 1, hair.deep);
    if (blink) {
      pb.rect(ex, ey + 1, 3, 1, INK);
      return;
    }
    pb.rect(ex, ey - 1, 3, 1, INK);
    pb.rect(ex, ey, 3, 3, '#f8fafc');
    const px = ex + (pupilShift > 0 ? 1 : 0);
    pb.rect(px, ey, 2, 3, '#1e293b');
    pb.set(px, ey, '#ffffff');
  };
  drawEye(headX - 5);
  drawEye(headX + 2);

  // Glasses
  if (look.glasses) {
    pb.rect(headX - 8, headY - 3, 16, 1, '#0f172a');
    pb.rect(headX - 8, headY + 2, 6, 1, '#0f172a');
    pb.rect(headX + 2, headY + 2, 6, 1, '#0f172a');
    pb.rect(headX - 7, headY - 2, 5, 4, '#bae6fd', 120);
    pb.rect(headX + 2, headY - 2, 5, 4, '#bae6fd', 120);
    pb.set(headX - 6, headY - 1, '#ffffff');
    pb.set(headX + 3, headY - 1, '#ffffff');
  }

  // Mustache / Beard
  if (look.beard) {
    pb.roundRect(headX - 7, headY + 2, 14, 6, 2, hair, INK);
    pb.rect(headX - 4, headY + 2, 8, 2, hair.sh);
    pb.rect(headX - 2, headY + 4, 4, 1, '#d18e76');
  } else if (look.mustache) {
    pb.roundRect(headX - 5, headY + 2, 10, 3, 1, hair, INK);
  }

  // Hair sideburns & fringe
  pb.rect(headX - 9, headY - 5, 2, 5, hair.base);
  pb.rect(headX + 7, headY - 5, 2, 5, hair.base);
  pb.rect(headX - 6, headY - 6, 12, 2, hair.sh);

  // Distinct 16-bit hats
  if (look.hat === 'flatcap') {
    pb.ellipse(headX, headY - 7, 10.6, 5.4, hat, INK);
    pb.ellipse(headX + (facingRight ? 3 : -3), headY - 5, 8.8, 2.2, farRamp(hat), INK);
    pb.rect(headX - 5, headY - 9, 6, 1, hat.hi);
  } else if (look.hat === 'beanie') {
    pb.ellipse(headX, headY - 9, 11.2, 7.2, hat, INK);
    pb.roundRect(headX - 11, headY - 8, 22, 5, 2, farRamp(hat), INK);
    for (let rx = headX - 8; rx <= headX + 8; rx += 3) {
      pb.rect(rx, headY - 7, 1, 3, hat.hi);
      pb.rect(rx + 1, headY - 7, 1, 3, hat.deep);
    }
  } else if (look.hat === 'officer') {
    pb.ellipse(headX, headY - 9, 12.2, 6.2, hat, INK);
    pb.roundRect(headX - 11, headY - 7, 22, 3, 1, { deep: '#05070c', sh: '#090d16', base: '#111827', hi: '#334155' }, INK);
    pb.ellipse(headX + (facingRight ? 2 : -2), headY - 5, 9.2, 2.2, { deep: '#05070c', sh: '#090d16', base: '#0f172a', hi: '#334155' }, INK);
    pb.roundRect(headX - 2, headY - 11, 4, 3, 1, rampFromHex('#facc15', 1.1), INK);
  } else {
    // Full neat hair crown
    pb.ellipse(headX, headY - 7, 10.2, 6.2, hair, INK);
    pb.rect(headX - 6, headY - 10, 8, 2, hair.hi);
  }

  // Character props (quantized gentle animations!)
  if (look.prop === 'mug') {
    pb.roundRect(armHandX + 1, armHandY - 5, 7, 7, 1, rampFromHex('#e2e8f0', 0.2), INK);
    pb.rect(armHandX + 2, armHandY - 4, 5, 2, '#78350f');
    pb.set(armHandX + 8, armHandY - 3, '#cbd5e1');
    pb.set(armHandX + 8, armHandY - 1, '#cbd5e1');
    const st = propTick % 4;
    pb.rect(armHandX + 3 + (st % 2), armHandY - 7 - st, 2, 2, '#f8fafc', 140 - st * 25);
  } else if (look.prop === 'cigi') {
    const cxCig = headX + (facingRight ? 5 : -10);
    pb.rect(cxCig, headY + 3, 6, 2, '#f8fafc');
    const ember = propTick % 2 === 0 ? '#ef4444' : '#fb923c';
    pb.set(facingRight ? cxCig + 5 : cxCig, headY + 3, ember);
    pb.set(facingRight ? cxCig + 5 : cxCig, headY + 4, '#f97316');
    const sm = propTick % 4;
    pb.rect((facingRight ? cxCig + 5 : cxCig) + (sm % 2), headY - 1 - sm * 2, 2, 2, '#e2e8f0', 145 - sm * 28);
  } else if (look.prop === 'clipboard') {
    pb.roundRect(armHandX, armHandY - 6, 9, 11, 1, rampFromHex('#92400e', 0.9), INK);
    pb.rect(armHandX + 1, armHandY - 4, 7, 8, '#f8fafc');
    pb.rect(armHandX + 2, armHandY - 2, 5, 1, '#64748b');
    pb.rect(armHandX + 2, armHandY, 5, 1, '#64748b');
    pb.rect(armHandX + 2, armHandY + 2, 3, 1, '#64748b');
  } else if (look.prop === 'baton') {
    pb.roundRect(armHandX + 2, armHandY - 8, 4, 15, 1, rampFromHex('#334155', 0.5), INK);
    pb.rect(armHandX + 2, armHandY - 7, 4, 2, '#facc15');
  }

  pb.autoOutline(INK);
  pb.blitToCanvas();
}

// ---- Hooded Homeless Beggar Figures (64x64 16-bit SEGA + all actions!) ----

function getBeggarColors(seed: number) {
  const s = Math.abs(seed) % 4;
  if (s === 1) return { coat: '#465240', hood: '#322d28', blanket: '#4f5e4b', pants: '#272f29' };
  if (s === 2) return { coat: '#26384d', hood: '#1b2633', blanket: '#314b63', pants: '#1a232e' };
  if (s === 3) return { coat: '#4a4337', hood: '#332e26', blanket: '#595344', pants: '#26231e' };
  return { coat: '#363d47', hood: '#252b31', blanket: '#6b3038', pants: '#1e242b' };
}

function hashSeed(seed: number, salt: number): number {
  let h = (Math.imul(Math.abs(seed) + 17, 374761393) + Math.imul(salt + 31, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return (h ^ (h >>> 16)) >>> 0;
}

const SLEEPING_BAG_HEXES = ['#365347', '#2b425c', '#5e2b33', '#6b4c2b', '#444b57'];
const BLANKET_HEXES = ['#6b3038', '#4f5e4b', '#314b63', '#5c4938', '#4d3c52', '#595344'];
const CLOTHES_PILE_PALETTES = [
  ['#4b5563', '#7c2d12', '#1e3a5f', '#6b5e4c'],
  ['#3f4f3c', '#5b3a4a', '#374151', '#786248'],
  ['#2c3e50', '#6d4c41', '#4a5568', '#52664f'],
  ['#4a4337', '#354b5e', '#733838', '#5c6670']
];

function drawSidePropLeft(pb: PixelBuffer64, kind: number, seed: number) {
  if (kind === 0) {
    // Half-open corrugated cardboard box with folded flaps
    const box = rampFromHex('#825b38', 0.88);
    pb.roundRect(2, 42, 13, 12, 1, box, INK);
    pb.rect(3, 43, 11, 2, box.deep);
    pb.rect(2, 41, 6, 3, box.hi);
    pb.rect(9, 41, 6, 2, box.base);
    pb.rect(5, 48, 7, 1, box.deep);
  } else if (kind === 1) {
    // Tied plastic garbage bag / nylon sack
    const bagHex = hashSeed(seed, 11) % 2 === 0 ? '#1f2937' : '#1e3a5f';
    const bag = rampFromHex(bagHex, 0.8);
    pb.ellipse(8, 49, 6.2, 5.2, bag, INK);
    pb.roundRect(6, 42, 4, 3, 1, bag, INK);
    pb.rect(5, 47, 2, 1, bag.hi);
    pb.set(6, 43, '#94a3b8'); // tie knot glint
  } else if (kind === 2) {
    // Slumped worn backpack
    const pack = rampFromHex(hashSeed(seed, 13) % 2 === 0 ? '#4d4133' : '#334155', 0.9);
    pb.roundRect(3, 41, 10, 14, 2, pack, INK);
    pb.roundRect(4, 48, 8, 5, 1, farRamp(pack), INK);
    pb.rect(5, 44, 6, 1, '#1e1b18');
    pb.set(7, 45, '#d97706'); // buckle
  } else if (kind === 3) {
    // Folded bundle of spare clothes / scarf
    const pal = CLOTHES_PILE_PALETTES[hashSeed(seed, 15) % CLOTHES_PILE_PALETTES.length];
    pb.roundRect(2, 48, 12, 6, 2, rampFromHex(pal[0], 0.9), INK);
    pb.roundRect(4, 44, 10, 5, 2, rampFromHex(pal[1], 0.95), INK);
    pb.rect(5, 45, 7, 1, rampFromHex(pal[1], 1.1).hi);
  }
}

function drawSidePropRight(pb: PixelBuffer64, kind: number, seed: number) {
  if (kind === 0) {
    // Crushed tin can + green glass bottle
    const can = rampFromHex('#94a3b8', 0.35);
    const bot = rampFromHex('#1f6b3d', 0.95);
    pb.roundRect(49, 53, 6, 4, 1, can, INK);
    pb.set(50, 54, '#f8fafc');
    pb.roundRect(54, 47, 5, 9, 1, bot, INK);
    pb.roundRect(55, 44, 3, 4, 1, bot, INK);
    pb.rect(55, 49, 1, 5, '#86efac');
  } else if (kind === 1) {
    // Small crumpled cardboard box on its side
    const box = rampFromHex('#785233', 0.85);
    pb.roundRect(48, 46, 13, 10, 1, box, INK);
    pb.rect(50, 48, 9, 6, box.deep);
    pb.rect(49, 46, 11, 2, box.hi);
    pb.rect(51, 51, 7, 1, '#b89462'); // tape strip
  } else if (kind === 2) {
    // REpont PET bottles (blue & red cap)
    const pet = rampFromHex('#7dd3fc', 0.55);
    pb.roundRect(49, 51, 8, 4, 1, pet, INK);
    pb.rect(57, 52, 2, 2, '#2563eb');
    pb.rect(51, 52, 4, 1, '#f8fafc');
    pb.roundRect(51, 55, 7, 3, 1, rampFromHex('#cbd5e1', 0.3), INK);
    pb.rect(58, 56, 2, 1, '#dc2626');
  } else if (kind === 3) {
    // Worn thermos flask & dented metal cup
    const th = rampFromHex(hashSeed(seed, 19) % 2 === 0 ? '#7f1d1d' : '#1e40af', 0.9);
    pb.roundRect(51, 46, 5, 10, 1, th, INK);
    pb.rect(51, 45, 5, 2, '#cbd5e1');
    pb.roundRect(56, 52, 5, 4, 1, rampFromHex('#94a3b8', 0.3), INK);
    pb.set(57, 53, '#f8fafc');
  } else if (kind === 4) {
    // Scattered folded newspapers
    const paper = rampFromHex('#cbd5e1', 0.25);
    pb.roundRect(46, 52, 14, 7, 1, paper, INK);
    pb.rect(48, 54, 10, 1, '#475569');
    pb.rect(48, 56, 7, 1, '#64748b');
    pb.rect(47, 53, 11, 1, '#f8fafc');
  } else {
    // Crumpled grocery bag with bottle peeking out
    const bag = rampFromHex('#e2e8f0', 0.2);
    pb.roundRect(49, 49, 10, 8, 2, bag, INK);
    pb.rect(51, 51, 6, 1, '#ef4444'); // shop stripe
    pb.rect(52, 46, 3, 4, '#228b4c');
    pb.set(53, 45, '#facc15');
  }
}

function drawGroundDetail(pb: PixelBuffer64, kind: number) {
  if (kind === 0) {
    // Crumpled paper ball & tiny cold cig stub
    pb.roundRect(19, 58, 4, 3, 1, rampFromHex('#d6ccb8', 0.45), INK);
    pb.rect(29, 60, 3, 1, '#e2e8f0');
    pb.set(32, 60, '#64748b');
  } else if (kind === 1) {
    // Spare ripped cardboard slat sticking out
    const card = rampFromHex('#6b4a2e', 0.85);
    pb.roundRect(21, 58, 16, 4, 1, card, INK);
    pb.rect(26, 59, 1, 2, card.deep);
    pb.rect(32, 59, 1, 2, card.deep);
  } else if (kind === 2) {
    // Rolled rag / sock
    pb.roundRect(36, 57, 7, 4, 1, rampFromHex('#64748b', 0.4), INK);
    pb.rect(38, 58, 2, 2, '#94a3b8');
  } else {
    // Tiny bottle caps & coin glint
    pb.set(22, 60, '#facc15');
    pb.set(28, 59, '#ef4444');
    pb.set(39, 60, '#38bdf8');
    pb.set(43, 58, '#d6ccb8');
  }
}

function drawRandomizedBeggarGround(pb: PixelBuffer64, seed: number, blanketHex: string) {
  const bedType = hashSeed(seed, 1) % 5;
  const colIdx = hashSeed(seed, 2);

  // Soft floor shadow strip underneath whole sleeping area
  pb.roundRect(3, 51, 58, 12, 3, { deep: '#07090f', sh: '#0a0d14', base: '#0f141f', hi: '#151c29' });

  if (bedType === 0) {
    // Sleeping bag (hálózsák) with quilted baffle seams, hood collar & zipper
    const bagHex = SLEEPING_BAG_HEXES[colIdx % SLEEPING_BAG_HEXES.length];
    const bag = rampFromHex(bagHex, 0.92);
    const pad = rampFromHex('#334155', 0.45);
    // Thin camping foam pad peeking underneath
    pb.roundRect(5, 50, 54, 11, 2, pad, INK);
    // Puffy quilted sleeping bag
    pb.roundRect(8, 48, 47, 13, 4, bag, INK);
    // Horizontal baffle quilting ribs
    for (let bx = 17; bx < 51; bx += 8) {
      pb.rect(bx, 49, 1, 11, bag.deep);
      pb.rect(bx + 1, 49, 1, 10, bag.hi);
    }
    // Folded inner flannel collar & zipper line
    pb.roundRect(9, 49, 10, 11, 3, rampFromHex('#cbd5e1', 0.3), INK);
    pb.rect(19, 54, 34, 1, '#0f172a');
    pb.set(22, 54, '#facc15'); // zipper pull
  } else if (bedType === 1) {
    // Spread-out woven plaid blanket / pokróc with rumpled pillow corner
    const blHex = BLANKET_HEXES[colIdx % BLANKET_HEXES.length];
    const bl = rampFromHex(blHex, 0.9);
    const stripe = hashSeed(seed, 3) % 2 === 0 ? '#d6ccb8' : '#1e293b';
    pb.roundRect(6, 49, 52, 13, 3, bl, INK);
    // Woven plaid lines
    for (let bx = 13; bx < 54; bx += 10) {
      pb.rect(bx, 50, 1, 11, stripe, 150);
    }
    pb.rect(8, 54, 48, 1, stripe, 150);
    pb.rect(8, 58, 48, 1, bl.deep);
    // Fringe edges on both sides
    for (let fy = 51; fy <= 59; fy += 2) {
      pb.set(5, fy, bl.hi);
      pb.set(58, fy, bl.hi);
    }
    // Bunched-up makeshift cloth pillow
    pb.roundRect(8, 47, 13, 6, 2, rampFromHex('#94a3b8', 0.3), INK);
  } else if (bedType === 2) {
    // Layered patchwork pile of discarded clothes forming a bed
    const pal = CLOTHES_PILE_PALETTES[colIdx % CLOTHES_PILE_PALETTES.length];
    pb.roundRect(5, 50, 26, 11, 3, rampFromHex(pal[0], 0.92), INK);
    pb.roundRect(26, 49, 28, 12, 3, rampFromHex(pal[1], 0.92), INK);
    pb.roundRect(14, 48, 22, 11, 3, rampFromHex(pal[2], 0.92), INK);
    pb.roundRect(35, 51, 18, 10, 3, rampFromHex(pal[3], 0.92), INK);
    // Subtle sweater stripe / sleeve cuff folds
    pb.rect(18, 52, 12, 1, '#e2e8f0', 140);
    pb.rect(18, 55, 10, 1, '#e2e8f0', 110);
    pb.roundRect(9, 48, 10, 6, 2, rampFromHex(pal[1], 1.05), INK);
    pb.rect(42, 53, 6, 1, rampFromHex(pal[3], 0.7).deep);
  } else if (bedType === 3) {
    // Flattened corrugated cardboard with tape & torn flap creases
    const card = rampFromHex('#785535', 0.85);
    const tape = rampFromHex('#b89462', 0.72);
    pb.roundRect(4, 49, 56, 13, 2, card, INK);
    for (let rx = 11; rx < 56; rx += 9) {
      pb.rect(rx, 50, 1, 11, card.deep);
    }
    pb.rect(28, 49, 7, 13, tape.base);
    pb.rect(29, 50, 5, 1, tape.hi);
    // Second slightly angled overlapping cardboard flap
    pb.roundRect(10, 52, 22, 9, 1, rampFromHex('#8c6642', 0.85), INK);
    pb.rect(18, 53, 1, 7, card.deep);
  } else {
    // Hybrid ripped foam mat / cardboard base with crooked blanket tossed over it
    const card = rampFromHex('#704e32', 0.85);
    const foam = rampFromHex('#5b6472', 0.4);
    const bl = rampFromHex(blanketHex, 0.92);
    pb.roundRect(4, 50, 55, 12, 2, card, INK);
    pb.roundRect(7, 49, 28, 11, 2, foam, INK);
    pb.rect(13, 50, 1, 9, foam.deep);
    pb.rect(21, 50, 1, 9, foam.deep);
    pb.roundRect(22, 50, 29, 11, 3, bl, INK);
    pb.rect(26, 54, 21, 1, bl.hi);
  }

  // Randomized surrounding clutter props (never obscures the beggar figure!)
  const leftProp = hashSeed(seed, 5) % 5; // 0..3 props, 4 = empty
  const rightProp = hashSeed(seed, 6) % 6; // 0..5 props
  const detailProp = hashSeed(seed, 7) % 4; // 0..3 small floor bits

  drawGroundDetail(pb, detailProp);
  if (leftProp < 4) drawSidePropLeft(pb, leftProp, seed);
  drawSidePropRight(pb, rightProp, seed);
}

function drawBeggarEmber(pb: PixelBuffer64, x: number, y: number, tick: number) {
  pb.rect(x - 2, y, 2, 1, '#e2e8f0');
  pb.set(x, y, tick % 2 === 0 ? '#fb923c' : '#ef4444');
  const s = tick % 4;
  pb.rect(x + (s % 2), y - 2 - s * 2, 2, 2, '#e2e8f0', 135 - s * 25);
}

// Crisp 8-frame integer running / walking leg-arm offsets (side view, canonical east)
const RUN_KEYS = [
  { hipY: 39, nKnee: [5, 7], nAnkle: [8, 15], fKnee: [-3, 7], fAnkle: [-8, 12], nElb: [-4, 5], nHand: [-2, 9], fElb: [4, 4], fHand: [8, 7] },
  { hipY: 41, nKnee: [4, 7], nAnkle: [3, 14], fKnee: [-4, 7], fAnkle: [-9, 11], nElb: [-5, 4], nHand: [-4, 8], fElb: [5, 3], fHand: [8, 6] },
  { hipY: 38, nKnee: [1, 8], nAnkle: [0, 15], fKnee: [4, 6], fAnkle: [-2, 11], nElb: [-1, 5], nHand: [1, 10], fElb: [1, 5], fHand: [2, 9] },
  { hipY: 37, nKnee: [-2, 8], nAnkle: [-6, 14], fKnee: [6, 5], fAnkle: [7, 11], nElb: [4, 4], nHand: [8, 7], fElb: [-4, 5], fHand: [-2, 9] },
  { hipY: 39, fKnee: [5, 7], fAnkle: [8, 15], nKnee: [-3, 7], nAnkle: [-8, 12], fElb: [-4, 5], fHand: [-2, 9], nElb: [4, 4], nHand: [8, 7] },
  { hipY: 41, fKnee: [4, 7], fAnkle: [3, 14], nKnee: [-4, 7], nAnkle: [-9, 11], fElb: [-5, 4], fHand: [-4, 8], nElb: [5, 3], nHand: [8, 6] },
  { hipY: 38, fKnee: [1, 8], fAnkle: [0, 15], nKnee: [4, 6], nAnkle: [-2, 11], fElb: [-1, 5], fHand: [1, 10], nElb: [1, 5], nHand: [2, 9] },
  { hipY: 37, fKnee: [-2, 8], fAnkle: [-6, 14], nKnee: [6, 5], nAnkle: [7, 11], fElb: [4, 4], fHand: [8, 7], nElb: [-4, 5], nHand: [-2, 9] }
];

const beggarSpriteCache = new Map<string, HTMLCanvasElement>();
let sharedBeggarMirror: HTMLCanvasElement | null = null;
let sharedBeggarMirrorCtx: CanvasRenderingContext2D | null = null;

function renderBeggarCanonical(
  ctx: CanvasRenderingContext2D,
  seed: number,
  poseIdx: number,
  action: BeggarSpriteAction,
  frameIdx: number,
  tick: number,
  hideCardboard: boolean
) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, SIZE, SIZE);

  const pb = new PixelBuffer64(ctx);
  const cols = getBeggarColors(seed);
  const coat = rampFromHex(cols.coat, 0.95);
  const hood = rampFromHex(cols.hood, 0.95);
  const pants = rampFromHex(cols.pants, 0.95);
  const blanket = rampFromHex(cols.blanket, 0.95);
  const shoes = rampFromHex('#1c1c21', 0.5);
  const skin = rampFromHex('#c99a7b', 0.9);
  const farCoat = farRamp(coat);
  const farPants = farRamp(pants);
  const farShoes = farRamp(shoes);

  if (action === 'empty_mat') {
    // Ground bedding is rendered natively at 128x128 in draw16BitBeggarFrame
    return;
  }

  const exhaleY = frameIdx === 1 ? 1 : 0;
  const blink = frameIdx === 2;

  // ---- ACTION: AMBUSH (lunging menacingly forward toward player!) ----
  if (action === 'ambush') {
    const hop = tick % 2 === 0 ? -1 : 0;
    const hipX = 28;
    const hipY = 41 + hop;
    const chestY = hipY - 13;
    const shX = hipX + 2;
    const shY = chestY + 4;

    // Grounded lunge shadow
    ctx.fillStyle = 'rgba(7, 10, 18, 0.48)';
    ctx.beginPath();
    ctx.ellipse(32, 59, 16, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wide crouched legs
    drawJointedLimb(pb, hipX, hipY, hipX - 6, hipY + 7, hipX - 10, hipY + 14, 3.6, 3.0, 2.5, farPants);
    pb.roundRect(hipX - 13, hipY + 13, 8, 4, 2, farShoes, INK);
    drawJointedLimb(pb, hipX + 2, hipY, hipX + 10, hipY + 6, hipX + 12, hipY + 14, 3.8, 3.1, 2.6, pants);
    pb.roundRect(hipX + 9, hipY + 13, 9, 4, 2, shoes, INK);

    // Coat & crouched torso
    pb.roundRect(hipX - 6, hipY - 3, 14, 6, 2, pants, INK);
    pb.roundRect(shX - 7, chestY, 15, 16, 4, coat, INK);
    pb.rect(shX - 1, chestY + 2, 2, 13, coat.deep);

    // Back arm braced
    drawJointedLimb(pb, shX - 4, shY, shX - 9, shY + 5, shX - 7, shY + 10, 2.8, 2.4, 2.0, farCoat);
    pb.roundRect(shX - 9, shY + 9, 5, 4, 2, skin, INK);

    // Hooded head with glowing red/amber eyes!
    drawSeamlessHood(pb, shX + 3, chestY - 7, hood, 'side', 'ambush');

    // Reaching menacing front arm straight toward player!
    drawJointedLimb(pb, shX + 3, shY, shX + 13, shY - 1, shX + 22, shY - 2, 3.0, 2.6, 2.2, coat);
    pb.roundRect(shX + 20, shY - 4, 6, 5, 2, skin, INK);
    pb.set(shX + 25, shY - 4, skin.hi);

    pb.autoOutline(INK);
    pb.blitToCanvas();
    return;
  }

  // ---- ACTION: FLEE / WALK_HAPPY (8-frame seamless articulated run/walk cycle!) ----
  if (action === 'flee' || action === 'walk_happy') {
    const k = RUN_KEYS[frameIdx % 8];
    const isFlee = action === 'flee';
    const hipX = 32;
    const hipY = k.hipY;
    const leanX = isFlee ? 2 : 1;
    const chestY = hipY - 14;
    const shX = hipX + leanX;
    const shY = chestY + 4;

    ctx.fillStyle = 'rgba(7, 10, 18, 0.44)';
    ctx.beginPath();
    ctx.ellipse(32, 59.5, isFlee ? 14 : 12, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Far arm
    drawJointedLimb(pb, shX, shY, shX + k.fElb[0], shY + k.fElb[1], shX + k.fHand[0], shY + k.fHand[1], 2.7, 2.4, 2.0, farCoat);
    pb.roundRect(shX + k.fHand[0] - 2, shY + k.fHand[1] - 2, 5, 4, 2, farRamp(skin), INK);

    // Far leg
    drawJointedLimb(pb, hipX, hipY - 1, hipX + k.fKnee[0], hipY + k.fKnee[1], hipX + k.fAnkle[0], hipY + k.fAnkle[1], 3.5, 2.9, 2.4, farPants);
    pb.roundRect(hipX + k.fAnkle[0] - 3, hipY + k.fAnkle[1], 8, 4, 2, farShoes, INK);

    // Pelvis
    pb.roundRect(hipX - 6, hipY - 3, 12, 6, 2, pants, INK);

    // Near leg
    drawJointedLimb(pb, hipX, hipY - 1, hipX + k.nKnee[0], hipY + k.nKnee[1], hipX + k.nAnkle[0], hipY + k.nAnkle[1], 3.6, 3.0, 2.5, pants);
    pb.roundRect(hipX + k.nAnkle[0] - 3, hipY + k.nAnkle[1], 8, 4, 2, shoes, INK);

    // Torso coat
    pb.roundRect(shX - 6, chestY + 1, 13, hipY - chestY + 1, 3, coat, INK);
    pb.rect(shX + 3, chestY + 2, 2, hipY - chestY - 2, coat.deep);

    // Hooded head
    drawSeamlessHood(pb, shX + 1, chestY - 8, hood, 'side', isFlee ? 'stunned' : 'friendly');

    // Near arm
    drawJointedLimb(pb, shX, shY, shX + k.nElb[0], shY + k.nElb[1], shX + k.nHand[0], shY + k.nHand[1], 2.9, 2.5, 2.1, coat);
    pb.roundRect(shX + k.nHand[0] - 2, shY + k.nHand[1] - 2, 5, 4, 2, skin, INK);

    pb.autoOutline(INK);
    pb.blitToCanvas();
    return;
  }

  // ---- ACTIONS: STARTLED / BEFRIEND (upright friendly or stunned poses!) ----
  if (action !== 'idle') {
    const isStartled = action === 'startled';
    const isWave = action === 'befriend_wave';
    const isDap = action === 'befriend_dap';
    const isRaise = action === 'befriend_raise';
    const bob = isStartled ? (tick % 2 === 0 ? -1 : 0) : exhaleY;
    const hipX = 32;
    const hipY = 40;
    const chestY = hipY - 14 + bob;
    const shY = chestY + 4;

    ctx.fillStyle = 'rgba(7, 10, 18, 0.44)';
    ctx.beginPath();
    ctx.ellipse(32, 59.5, 13, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Planted legs
    drawJointedLimb(pb, hipX - 4, hipY - 2, hipX - 4, hipY + 8, hipX - 4, hipY + 15, 3.6, 3.0, 2.5, pants);
    drawJointedLimb(pb, hipX + 4, hipY - 2, hipX + 4, hipY + 8, hipX + 4, hipY + 15, 3.6, 3.0, 2.5, pants);
    drawShoe64(pb, hipX - 4, hipY + 15, shoes);
    drawShoe64(pb, hipX + 4, hipY + 15, shoes);
    pb.roundRect(hipX - 8, hipY - 3, 17, 6, 2, pants, INK);

    // Coat
    pb.roundRect(hipX - 9, chestY + 1, 18, hipY - chestY, 3, coat, INK);
    pb.rect(hipX - 1, chestY + 2, 2, hipY - chestY - 2, coat.deep);

    // Left arm
    if (isStartled) {
      drawJointedLimb(pb, hipX - 9, shY, hipX - 13, shY - 2, hipX - 15, shY - 6, 2.8, 2.4, 2.0, coat);
      pb.roundRect(hipX - 17, shY - 8, 5, 4, 2, skin, INK);
    } else {
      drawJointedLimb(pb, hipX - 9, shY, hipX - 11, shY + 5, hipX - 11, shY + 10, 2.8, 2.4, 2.0, coat);
      pb.roundRect(hipX - 13, shY + 9, 5, 4, 2, skin, INK);
    }

    // Right arm (bro-fist / wave / startled!)
    if (isWave) {
      const waveOff = tick % 2 === 0 ? -1 : 1;
      drawJointedLimb(pb, hipX + 9, shY, hipX + 14, shY - 3, hipX + 15 + waveOff, shY - 10, 2.9, 2.5, 2.1, coat);
      pb.roundRect(hipX + 13 + waveOff, shY - 12, 5, 5, 2, skin, INK);
    } else if (isDap || isRaise) {
      const ext = isDap ? 15 : 11;
      const fy = isDap ? shY + 1 : shY - 2;
      drawJointedLimb(pb, hipX + 9, shY, hipX + 12, fy, hipX + ext, fy, 2.9, 2.5, 2.1, coat);
      pb.roundRect(hipX + ext - 1, fy - 2, 6, 5, 2, skin, INK);
    } else if (isStartled) {
      drawJointedLimb(pb, hipX + 9, shY, hipX + 13, shY - 2, hipX + 15, shY - 6, 2.8, 2.4, 2.0, coat);
      pb.roundRect(hipX + 13, shY - 8, 5, 4, 2, skin, INK);
    }

    // Hooded head
    drawSeamlessHood(
      pb,
      hipX,
      chestY - 8,
      hood,
      'front',
      isStartled ? 'stunned' : 'friendly',
      blink
    );

    if (isStartled) {
      const sx = tick % 2 === 0 ? 0 : 2;
      pb.set(hipX - 9 + sx, chestY - 20, '#fde047');
      pb.set(hipX + 9 - sx, chestY - 18, '#fde047');
    }

    pb.autoOutline(INK);
    pb.blitToCanvas();
    return;
  }

  // ---- IDLE: 4 DISTINCT SEATED / SQUATTING / LOUNGING HOODED POSTURES ----
  const pIdx = Math.abs(poseIdx) % 4;
  if (pIdx === 0) {
    // Pose 0: Seated leaning beggar holding out dented tin begging cup + lit cigi
    pb.roundRect(22, 46, 22, 7, 3, pants, INK);
    pb.roundRect(16, 48, 8, 5, 2, shoes, INK);
    pb.roundRect(38, 48, 8, 5, 2, shoes, INK);
    pb.roundRect(19, 31 + exhaleY, 24, 17, 5, coat, INK);
    pb.rect(30, 32 + exhaleY, 2, 15, coat.deep);
    // Extended arm holding dented tin cup
    drawJointedLimb(pb, 41, 35 + exhaleY, 47, 38 + exhaleY, 52, 39 + exhaleY, 2.8, 2.4, 2.0, coat);
    pb.roundRect(49, 37 + exhaleY, 5, 4, 2, skin, INK);
    pb.roundRect(52, 34 + exhaleY, 6, 6, 1, rampFromHex('#94a3b8', 0.25), INK);
    pb.set(54, 35 + exhaleY, '#facc15'); // tiny coin glint
    drawSeamlessHood(pb, 31, 22 + exhaleY, hood, 'front', 'shadow', blink);
    drawBeggarEmber(pb, 16, 45, tick);
  } else if (pIdx === 1) {
    // Pose 1: Deep Slav-squat hooded figure hugging knees
    drawJointedLimb(pb, 22, 41, 17, 36, 18, 50, 3.6, 3.2, 2.7, pants);
    drawJointedLimb(pb, 42, 41, 47, 36, 46, 50, 3.6, 3.2, 2.7, pants);
    pb.roundRect(13, 49, 9, 5, 2, shoes, INK);
    pb.roundRect(42, 49, 9, 5, 2, shoes, INK);
    pb.roundRect(21, 32 + exhaleY, 22, 17, 5, coat, INK);
    // Arms resting over knees
    drawJointedLimb(pb, 22, 35 + exhaleY, 19, 39 + exhaleY, 24, 41 + exhaleY, 2.6, 2.3, 2.0, coat);
    drawJointedLimb(pb, 42, 35 + exhaleY, 45, 39 + exhaleY, 40, 41 + exhaleY, 2.6, 2.3, 2.0, coat);
    pb.roundRect(22, 39 + exhaleY, 5, 4, 2, skin, INK);
    pb.roundRect(37, 39 + exhaleY, 5, 4, 2, skin, INK);
    drawSeamlessHood(pb, 32, 23 + exhaleY, hood, 'front', 'shadow', blink);
    drawBeggarEmber(pb, 49, 44, tick);
  } else if (pIdx === 2) {
    // Pose 2: Seated wrapped snugly inside a tattered blanket
    pb.roundRect(16, 47, 32, 7, 3, pants, INK);
    pb.roundRect(14, 49, 8, 4, 2, shoes, INK);
    pb.roundRect(42, 49, 8, 4, 2, shoes, INK);
    pb.roundRect(17, 30 + exhaleY, 30, 19, 6, blanket, INK);
    pb.rect(22, 34 + exhaleY, 2, 13, blanket.hi);
    pb.rect(38, 35 + exhaleY, 2, 12, blanket.deep);
    pb.rect(26, 40 + exhaleY, 12, 1, blanket.deep);
    drawSeamlessHood(pb, 32, 22 + exhaleY, hood, 'front', 'shadow', blink);
    drawBeggarEmber(pb, 14, 46, tick);
  } else {
    // Pose 3: Half-slumped side lounger propped lazily on one elbow
    pb.roundRect(30, 45, 22, 7, 3, pants, INK);
    pb.roundRect(48, 47, 8, 5, 2, shoes, INK);
    pb.roundRect(20, 32 + exhaleY, 19, 17, 5, coat, INK);
    // Supporting arm planted on cardboard
    drawJointedLimb(pb, 22, 35 + exhaleY, 16, 42 + exhaleY, 15, 50, 2.8, 2.4, 2.0, coat);
    pb.roundRect(13, 49, 5, 4, 2, skin, INK);
    drawSeamlessHood(pb, 28, 23 + exhaleY, hood, 'side', 'shadow', blink);
    drawBeggarEmber(pb, 46, 45, tick);
  }

  pb.autoOutline(INK);
  pb.blitToCanvas();
}

let sharedBeggarScratch: HTMLCanvasElement | null = null;
let sharedBeggarScratchCtx: CanvasRenderingContext2D | null = null;

export function draw16BitBeggarFrame(
  ctx: CanvasRenderingContext2D,
  seed: number,
  poseIdx: number,
  action: BeggarSpriteAction,
  dir: 'left' | 'right',
  t: number,
  hideCardboard: boolean
): void {
  const isRun = action === 'flee' || action === 'walk_happy';
  const frameIdx = isRun
    ? Math.floor(t * (action === 'flee' ? 12 : 9.5)) % 8
    : IDLE_TIMELINE[Math.floor(t * 4.0 + (seed % 7) * 0.3) % IDLE_TIMELINE.length];
  const tick = Math.floor(t * 4 + (seed % 5));
  const mirror = dir === 'left' && action !== 'idle' && action !== 'empty_mat';
  const cols = getBeggarColors(seed);

  const key = `atmo128|${seed}|${poseIdx}|${action}|${frameIdx}|${tick % 4}|${hideCardboard ? 1 : 0}|${mirror ? 1 : 0}`;
  let cached = beggarSpriteCache.get(key);
  if (!cached) {
    cached = document.createElement('canvas');
    cached.width = ATMO_SIZE;
    cached.height = ATMO_SIZE;
    const octx = cached.getContext('2d');
    if (octx) {
      octx.imageSmoothingEnabled = false;

      // 1. Flat perspective weathered bedding & clutter natively at 128x128 (zero black sticker border!)
      if (action === 'empty_mat' || (!hideCardboard && action === 'idle')) {
        drawAtmosphericBeggarGround128(octx, seed, cols.blanket);
      } else if (action !== 'idle') {
        const sg = octx.createRadialGradient(64, 118, 4, 64, 118, 28);
        sg.addColorStop(0, 'rgba(12, 14, 16, 0.50)');
        sg.addColorStop(0.7, 'rgba(14, 16, 18, 0.24)');
        sg.addColorStop(1, 'rgba(14, 16, 18, 0)');
        octx.fillStyle = sg;
        octx.fillRect(32, 110, 64, 16);
      }

      // 2. Render hooded beggar figure through 128x128 Scale2x + selout atmospheric shader
      if (action !== 'empty_mat') {
        if (!sharedBeggarScratch) {
          sharedBeggarScratch = document.createElement('canvas');
          sharedBeggarScratch.width = SIZE;
          sharedBeggarScratch.height = SIZE;
          sharedBeggarScratchCtx = sharedBeggarScratch.getContext('2d');
        }
        if (!sharedBeggarMirror) {
          sharedBeggarMirror = document.createElement('canvas');
          sharedBeggarMirror.width = ATMO_SIZE;
          sharedBeggarMirror.height = ATMO_SIZE;
          sharedBeggarMirrorCtx = sharedBeggarMirror.getContext('2d');
        }
        if (sharedBeggarScratchCtx && sharedBeggarMirrorCtx) {
          renderBeggarCanonical(sharedBeggarScratchCtx, seed, poseIdx, action, frameIdx, tick, true);
          renderAtmospheric128(sharedBeggarScratch, sharedBeggarMirrorCtx, {
            saturation: action === 'ambush' ? 0.68 : 0.55,
            grain: 10,
            warmRim: true
          });
          if (mirror) {
            octx.save();
            octx.translate(ATMO_SIZE, 0);
            octx.scale(-1, 1);
            octx.drawImage(sharedBeggarMirror, 0, 0);
            octx.restore();
          } else {
            octx.drawImage(sharedBeggarMirror, 0, 0);
          }
        }
      }
    }
    if (beggarSpriteCache.size > 200) {
      const oldest = beggarSpriteCache.keys().next().value;
      if (oldest) beggarSpriteCache.delete(oldest);
    }
    beggarSpriteCache.set(key, cached);
  }

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, ATMO_SIZE, ATMO_SIZE);
  ctx.drawImage(cached, 0, 0);
}
