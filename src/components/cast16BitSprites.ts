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

/** Sleek, sculpted hooded cowl (NOT a snowman ball!) with 4 headwear variants & layered shadow. */
function drawDetailedHood(
  pb: PixelBuffer64,
  headX: number,
  headY: number,
  hoodRamp: Ramp4,
  mode: 'front' | 'side',
  eyes: 'shadow' | 'ambush' | 'friendly' | 'stunned' | 'none',
  blink = false,
  seed = 0,
  hairHex = '#3a2d24',
  scarfRamp?: Ramp4,
  patchHex = '#6b6259'
) {
  const variant = Math.abs(seed) % 4;
  const hair = rampFromHex(hairHex, 0.85);
  const furTrim = rampFromHex('#8f8476', 0.45);
  const hatAccent = rampFromHex(variant === 1 ? '#3b4252' : '#4a4e54', 0.85);
  const beard = rampFromHex('#473b32', 0.72);
  const skinSh = rampFromHex('#9e745b', 0.75);

  const isHoodInside = (px: number, py: number): boolean => {
    const dx = px - headX;
    const dy = py - headY;
    if (mode === 'front') {
      // Tapered angular cowl: narrower peak at top, sloped outer temples, hugging lower jaw/neck
      if (dy < -9 || dy > 8) return false;
      const t = (dy + 9) / 17; // 0 = crown, 1 = collar
      let halfW = 9.4;
      if (t < 0.22) halfW = 4.6 + (t / 0.22) * 4.4; // peaked hood crown
      else if (t < 0.58) halfW = 9.0 + Math.sin(((t - 0.22) / 0.36) * Math.PI) * 0.9; // temple drape
      else halfW = 9.1 - ((t - 0.58) / 0.42) * 1.4; // taper cleanly into shoulders/scarf
      // Slight asymmetric cloth crinkle on top edges
      const wobble = dy >= -7 && dy <= -3 ? 0 : dy > 2 ? 0.2 : 0;
      return Math.abs(dx) <= halfW + wobble;
    }
    // Side view: authentic forward brow overhang + pointed folded rear hood tail!
    if (dy < -9 || dy > 8) return false;
    const t = (dy + 9) / 17;
    const frontX = t < 0.25 ? 4.2 + (t / 0.25) * 4.6 : t < 0.65 ? 8.8 - (t - 0.25) * 2.2 : 7.0;
    const backX =
      t < 0.28
        ? -4.0 - (t / 0.28) * 5.8
        : t < 0.62
        ? -9.8 - ((t - 0.28) / 0.34) * 3.0 // trailing cloth hood fold behind head
        : -11.8 + ((t - 0.62) / 0.38) * 3.5;
    return dx >= backX && dx <= frontX;
  };

  const isCavity = (px: number, py: number): boolean => {
    const dx = px - headX;
    const dy = py - headY;
    if (mode === 'front') {
      if (dy < -4 || dy > 5) return false;
      const t = (dy + 4) / 9;
      const hw = t < 0.3 ? 5.2 + t * 2.8 : 6.0 - (t - 0.3) * 2.2;
      return Math.abs(dx) <= hw;
    }
    if (dy < -4 || dy > 5) return false;
    return dx >= 0.4 && dx <= (dy < 1 ? 6.8 : 5.6);
  };

  const minX = Math.max(0, headX - 14);
  const maxX = Math.min(63, headX + 12);
  const minY = Math.max(0, headY - 12);
  const maxY = Math.min(63, headY + 10);

  for (let py = minY; py <= maxY; py++) {
    for (let px = minX; px <= maxX; px++) {
      if (!isHoodInside(px, py)) continue;
      const dx = px - headX;
      const dy = py - headY;

      if (isCavity(px, py)) {
        // Layered dark interior face cavity with subtle chin/jaw tone (never flat void egg!)
        if (dy >= 3 && Math.abs(dx) <= (mode === 'front' ? 3 : 4)) {
          pb.set(px, py, variant === 0 || variant === 2 ? beard.deep : skinSh.deep);
        } else if (dy <= -2 || (mode === 'side' && dx < 2)) {
          pb.set(px, py, '#07090f');
        } else {
          pb.set(px, py, '#101521');
        }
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
        isCavity(px - 1, py) ||
        isCavity(px + 1, py) ||
        isCavity(px, py - 1) ||
        isCavity(px, py + 1);
      if (nearCav) {
        // Variant 0: weathered faux-fur parka hood trim!
        if (variant === 0 && dy >= -5 && dy <= 4) {
          pb.set(px, py, (px + py) % 2 === 0 ? furTrim.base : furTrim.sh);
        } else {
          pb.set(px, py, hoodRamp.deep);
        }
        continue;
      }

      const nx = (dx - 1.2) / 9.5;
      const ny = (dy - 1.5) / 8.5;
      const l = nx * -0.4 + ny * -0.6;
      let col = hoodRamp.base;
      if (hoodRamp.spec && l > 0.62) col = hoodRamp.spec;
      else if (l > 0.24) col = hoodRamp.hi;
      else if (l < -0.45) col = hoodRamp.deep;
      else if (l < -0.15) col = hoodRamp.sh;
      pb.set(px, py, col);
    }
  }

  // Headwear & cloth fold details per variant (+ tattered frays & sewn hood patch!)
  const patchCol = rampFromHex(patchHex, 0.72);
  if (mode === 'side') {
    pb.rect(headX - 6, headY - 6, 6, 1, hoodRamp.hi);
    pb.rect(headX - 8, headY - 2, 4, 1, hoodRamp.sh);
    pb.rect(headX - 10, headY + 1, 5, 1, hoodRamp.deep);
    pb.rect(headX - 7, headY + 4, 4, 1, hoodRamp.sh);
    // Sewn scrap patch on back of hood
    pb.rect(headX - 8, headY - 4, 3, 3, patchCol.base);
    pb.set(headX - 8, headY - 4, '#cbd5e1');
    pb.set(headX - 6, headY - 2, '#cbd5e1');
    // Loose frayed thread on hood peak
    pb.set(headX - 11, headY + 2, hoodRamp.hi);
    if (variant === 1) {
      // Ribbed worn beanie cuff peeking inside front brow
      pb.rect(headX + 2, headY - 5, 5, 2, hatAccent.base);
      pb.set(headX + 3, headY - 5, hatAccent.hi);
      pb.set(headX + 5, headY - 5, hatAccent.deep);
    } else if (variant === 3) {
      // Slightly bent/frayed cap brim jutting forward out of hood!
      pb.rect(headX + 5, headY - 3, 5, 1, hatAccent.hi);
      pb.rect(headX + 6, headY - 2, 4, 1, INK);
      pb.set(headX + 9, headY - 3, '#cbd5e1');
    }
  } else {
    pb.rect(headX - 4, headY - 8, 8, 1, hoodRamp.hi);
    pb.rect(headX - 7, headY - 4, 1, 6, hoodRamp.sh);
    pb.rect(headX + 6, headY - 4, 1, 6, hoodRamp.sh);
    pb.rect(headX - 8, headY + 1, 1, 4, hoodRamp.deep);
    pb.rect(headX + 7, headY + 1, 1, 4, hoodRamp.deep);
    // Small asymmetric stitched patch & fray on crown/temple
    const pxSide = hashSeed(seed, 29) % 2 === 0 ? -7 : 4;
    pb.rect(headX + pxSide, headY - 5, 3, 3, patchCol.base);
    pb.set(headX + pxSide, headY - 5, '#d6d3d1');
    pb.set(headX + pxSide + 2, headY - 3, '#d6d3d1');
    // Tiny worn notch / frayed thread on outer hood edge
    pb.set(headX + (pxSide < 0 ? 8 : -8), headY - 2, hoodRamp.hi);
    if (variant === 0) {
      // Thick frayed patchy fur rim along top & sides of cavity
      pb.rect(headX - 5, headY - 5, 10, 1, furTrim.hi);
      pb.set(headX - 2, headY - 5, furTrim.sh);
      pb.set(headX + 3, headY - 5, INK);
      pb.set(headX + 1, headY - 6, furTrim.base);
    } else if (variant === 1) {
      // Knit beanie peeking inside top brow with worn loose thread
      pb.rect(headX - 5, headY - 4, 10, 2, hatAccent.base);
      for (let rx = headX - 4; rx <= headX + 4; rx += 2) pb.set(rx, headY - 4, hatAccent.hi);
      pb.set(headX + 2, headY - 3, INK);
    } else if (variant === 3) {
      // Flatcap brim peeking out under hood with scuff mark
      pb.rect(headX - 5, headY - 3, 10, 1, hatAccent.hi);
      pb.rect(headX - 5, headY - 2, 10, 1, hatAccent.deep);
      pb.set(headX - 2, headY - 3, INK);
    }
    // Messier stray hair tufts peeking inside upper forehead
    pb.set(headX - 4, headY - 2, hair.base);
    pb.set(headX - 3, headY - 1, hair.sh);
    pb.set(headX - 2, headY - 3, hair.hi);
    pb.set(headX + 3, headY - 2, hair.base);
    pb.set(headX + 4, headY - 1, hair.sh);
    // Scruffy beard/stubble hint inside chin for cozy worn humanity
    if (variant !== 1) {
      pb.rect(headX - 3, headY + 3, 6, 2, beard.base);
      pb.set(headX - 1, headY + 3, beard.hi);
      pb.set(headX + 2, headY + 4, beard.deep);
    }
  }

  // Wrapped tattered scarf collar hugging the base of the hood with ragged frayed tail!
  if (scarfRamp && mode === 'front') {
    pb.roundRect(headX - 8, headY + 6, 16, 4, 1, scarfRamp, INK);
    pb.rect(headX - 6, headY + 7, 12, 1, scarfRamp.hi);
    pb.rect(headX - 2, headY + 9, 4, 1, scarfRamp.deep);
    // Torn notch in scarf wrap
    pb.set(headX - 4, headY + 8, INK);
    // Uneven frayed scarf tail dangling down
    pb.rect(headX + 3, headY + 9, 3, 5, scarfRamp.base);
    pb.rect(headX + 3, headY + 13, 3, 1, scarfRamp.hi);
    pb.set(headX + 3, headY + 14, scarfRamp.sh);
    pb.set(headX + 5, headY + 15, scarfRamp.deep);
  } else if (scarfRamp && mode === 'side') {
    pb.roundRect(headX - 7, headY + 6, 14, 4, 1, scarfRamp, INK);
    pb.rect(headX - 5, headY + 7, 9, 1, scarfRamp.hi);
    pb.rect(headX + 3, headY + 9, 3, 4, scarfRamp.sh);
    pb.set(headX + 3, headY + 13, scarfRamp.hi);
    pb.set(headX + 5, headY + 12, INK);
  }

  // Eyes peeking out of the deep hood shadow!
  if (eyes === 'none') return;
  if (mode === 'side') {
    const ex = headX + 2;
    const ey = headY - 1;
    if (eyes === 'ambush') {
      pb.rect(ex, ey, 4, 2, '#ef4444');
      pb.rect(ex + 1, ey, 2, 1, '#fef08a');
    } else if (eyes === 'friendly') {
      pb.rect(ex, ey + 1, 3, 1, '#f8fafc');
      pb.set(ex + 2, ey + 1, '#38bdf8');
      pb.rect(ex, ey + 4, 3, 1, '#c99374');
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

  const lx = headX - 4;
  const rx = headX + 1;
  const ey = headY - 1;
  if (eyes === 'ambush') {
    pb.rect(lx, ey, 4, 2, '#ef4444');
    pb.rect(rx, ey, 4, 2, '#ef4444');
    pb.rect(lx + 1, ey, 2, 1, '#fef08a');
    pb.rect(rx + 1, ey, 2, 1, '#fef08a');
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
    pb.rect(headX - 2, ey + 4, 5, 1, '#c99374');
  } else if (eyes === 'stunned') {
    pb.set(lx, ey, '#f8fafc');
    pb.set(lx + 2, ey + 2, '#f8fafc');
    pb.set(lx + 1, ey + 1, '#94a3b8');
    pb.set(rx, ey + 2, '#f8fafc');
    pb.set(rx + 2, ey, '#f8fafc');
    pb.set(rx + 1, ey + 1, '#94a3b8');
  } else if (!blink) {
    // Weary brow + peeking glint inside shadow
    pb.rect(lx, ey, 3, 1, '#1e293b');
    pb.rect(rx, ey, 3, 1, '#1e293b');
    pb.rect(lx + 1, ey + 1, 2, 1, '#cbd5e1');
    pb.rect(rx, ey + 1, 2, 1, '#cbd5e1');
  }
}

/** Crisp laced worn boot with heel, treaded sole, scuff mud & optional silver duct-tape wrap! */
function drawWornBoot64(
  pb: PixelBuffer64,
  x: number,
  y: number,
  w: number,
  h: number,
  ramp: Ramp4,
  face: 'left' | 'right' | 'front' = 'front',
  ductTape = false
) {
  pb.roundRect(x, y, w, h, 1, ramp, INK);
  // Thick scuffed rubber sole + mud specks
  pb.rect(x + 1, y + h - 1, w - 2, 1, '#475569');
  pb.set(x + 1, y + h - 1, '#64748b');
  pb.set(x + w - 2, y + h - 1, '#574636');
  // Toe cap sheen & lace mark
  if (face === 'left') {
    pb.rect(x + 1, y + 1, 2, 1, ramp.hi);
    pb.set(x + 3, y + 1, '#94a3b8');
  } else if (face === 'right') {
    pb.rect(x + w - 3, y + 1, 2, 1, ramp.hi);
    pb.set(x + w - 4, y + 1, '#94a3b8');
  } else {
    pb.rect(x + 2, y + 1, w - 4, 1, ramp.hi);
    pb.set(x + Math.floor(w / 2), y, '#94a3b8');
  }
  // Silver duct-tape repair band wrapped around cracked sole/toe!
  if (ductTape) {
    const tx = face === 'left' ? x + 2 : face === 'right' ? x + w - 4 : x + Math.floor(w / 2) - 1;
    pb.rect(tx, y + 1, 2, h - 1, '#94a3b8');
    pb.set(tx, y + 1, '#e2e8f0');
  }
}

/** Detailed tapered coat torso with ragged torn hem, mismatched sewn patches, rips, grime & tape. */
function drawDetailedBeggarCoat(
  pb: PixelBuffer64,
  cx: number,
  topY: number,
  bottomY: number,
  shHalfW: number,
  hemHalfW: number,
  coat: Ramp4,
  seed: number,
  shirtRamp: Ramp4,
  patchHex = '#6b6259'
) {
  const variant = hashSeed(seed, 41) % 4;
  const height = Math.max(10, bottomY - topY);
  const patchCol = rampFromHex(patchHex, 0.78);
  const grimeCol = '#2a221c';

  // Tapered angular human torso with irregular jagged ragged bottom hem!
  const inside = (px: number, py: number): boolean => {
    if (py < topY || py > bottomY) return false;
    if (py >= bottomY - 1) {
      const notch = hashSeed(seed + px * 3, 53) % 5;
      if (py === bottomY && (notch === 0 || notch === 2)) return false;
      if (py === bottomY - 1 && notch === 0 && Math.abs(px - cx) > 2) return false;
    }
    const t = (py - topY) / height;
    let hw: number;
    if (t < 0.14) hw = shHalfW - 2 + (t / 0.14) * 2.2;
    else if (t < 0.68) hw = shHalfW - ((t - 0.14) / 0.54) * Math.max(1.5, shHalfW - hemHalfW + 1.5);
    else hw = hemHalfW - 1.5 + ((t - 0.68) / 0.32) * 2.1;
    return Math.abs(px - cx) <= hw;
  };

  for (let py = topY; py <= bottomY; py++) {
    for (let px = cx - shHalfW - 2; px <= cx + shHalfW + 2; px++) {
      if (!inside(px, py)) continue;
      const onEdge =
        !inside(px - 1, py) || !inside(px + 1, py) || !inside(px, py - 1) || !inside(px, py + 1);
      if (onEdge) {
        pb.set(px, py, INK);
        continue;
      }
      const nx = (px - cx) / Math.max(1, shHalfW);
      const ny = (py - (topY + height * 0.45)) / Math.max(1, height);
      const l = nx * -0.42 + ny * -0.58;
      let col = coat.base;
      if (coat.spec && l > 0.62) col = coat.spec;
      else if (l > 0.22) col = coat.hi;
      else if (l < -0.44) col = coat.deep;
      else if (l < -0.14) col = coat.sh;
      if (py >= bottomY - 3 && hashSeed(seed + px * 7 + py * 11, 59) % 4 === 0) {
        col = grimeCol;
      }
      pb.set(px, py, col);
    }
  }

  // Subtle flannel/hoodie shirt layer peeking at top chest & ragged hem gap
  pb.rect(cx - 2, topY + 2, 4, Math.min(6, height - 4), shirtRamp.base);
  pb.rect(cx - 1, topY + 2, 2, Math.min(5, height - 5), shirtRamp.hi);
  pb.rect(cx - 3, bottomY - 2, 6, 1, shirtRamp.sh);

  // Center zipper placket & missing button / broken zipper seam
  pb.rect(cx - 1, topY + 2, 2, height - 3, coat.deep);
  pb.rect(cx, topY + 3, 1, Math.max(2, height - 7), '#64748b');

  // Seed-varied gritty outerwear detailing
  if (variant === 0) {
    pb.rect(cx - hemHalfW + 2, bottomY - 5, 4, 3, coat.sh);
    pb.rect(cx - hemHalfW + 2, bottomY - 5, 4, 1, coat.hi);
    pb.rect(cx + hemHalfW - 6, bottomY - 5, 4, 3, coat.sh);
    pb.rect(cx + hemHalfW - 6, bottomY - 5, 4, 1, coat.hi);
    pb.set(cx - 2, topY + 6, '#94a3b8');
    pb.set(cx - 2, topY + 10, '#94a3b8');
    pb.rect(cx - shHalfW + 2, topY + 2, 3, 2, coat.deep);
  } else if (variant === 1) {
    for (let by = topY + 4; by < bottomY - 1; by += 4) {
      pb.rect(cx - shHalfW + 2, by, (shHalfW - 2) * 2, 1, coat.deep);
      pb.rect(cx - shHalfW + 2, by + 1, (shHalfW - 2) * 2, 1, coat.hi, 90);
    }
    const leakX = cx + (hashSeed(seed, 61) % 2 === 0 ? -3 : 3);
    pb.set(leakX, topY + 7, '#e2e8f0');
    pb.set(leakX + 1, topY + 8, INK);
  } else if (variant === 2) {
    pb.rect(cx - shHalfW + 2, topY + 4, 4, 3, coat.sh);
    pb.rect(cx - shHalfW + 2, topY + 4, 4, 1, coat.hi);
    pb.rect(cx + shHalfW - 6, topY + 4, 4, 3, coat.sh);
    pb.rect(cx + shHalfW - 6, topY + 4, 4, 1, coat.hi);
    pb.rect(cx - hemHalfW + 1, bottomY - 1, (hemHalfW - 1) * 2, 1, shirtRamp.deep);
    pb.set(cx - 4, topY + 6, '#cbd5e1');
  } else {
    pb.rect(cx - shHalfW + 2, topY + 2, 1, height - 4, '#cbd5e1', 140);
    pb.rect(cx + shHalfW - 3, topY + 2, 1, height - 4, '#cbd5e1', 140);
    pb.rect(cx - 3, topY + 2, 1, 5, '#d6d3d1');
    pb.rect(cx + 2, topY + 2, 1, 3, '#d6d3d1');
    pb.rect(cx - 5, bottomY - 5, 10, 1, coat.deep);
  }

  // Prominent sewn contrasting scrap patch with crisp stitch dots!
  const patchSide = hashSeed(seed, 67) % 2 === 0 ? -1 : 1;
  const pX = patchSide < 0 ? cx - Math.max(3, shHalfW - 3) : cx + 2;
  const pY = topY + Math.min(height - 6, 4 + (hashSeed(seed, 71) % 3));
  pb.rect(pX, pY, 4, 4, patchCol.base);
  pb.rect(pX, pY, 4, 1, patchCol.hi);
  pb.set(pX, pY, '#e2e8f0');
  pb.set(pX + 3, pY, '#e2e8f0');
  pb.set(pX, pY + 3, '#e2e8f0');
  pb.set(pX + 3, pY + 3, '#e2e8f0');

  // Diagonal tear rip / hole on opposite side exposing undershirt lining!
  const ripX = patchSide < 0 ? cx + 3 : cx - Math.max(3, hemHalfW - 3);
  const ripY = topY + Math.floor(height * 0.6);
  pb.rect(ripX, ripY, 3, 1, INK);
  pb.set(ripX + 1, ripY + 1, shirtRamp.base);
  pb.set(ripX + 2, ripY - 1, coat.hi);

  // Optional silver duct-tape repair strip on worn coat shoulder/chest
  if (hashSeed(seed, 73) % 2 === 0) {
    const tx = patchSide < 0 ? cx + 2 : cx - shHalfW + 3;
    pb.rect(tx, topY + 2, 3, 2, '#94a3b8');
    pb.set(tx, topY + 2, '#e2e8f0');
  }

  // Loose hanging fray threads along torn bottom hem
  pb.set(cx - Math.max(2, hemHalfW - 3), bottomY + 1, coat.sh);
  pb.set(cx + Math.max(2, hemHalfW - 4), bottomY + 1, shirtRamp.base);

  // Natural cloth fold creases across waist
  pb.rect(cx - hemHalfW + 2, topY + Math.floor(height * 0.62), 3, 1, coat.deep);
  pb.rect(cx + hemHalfW - 5, topY + Math.floor(height * 0.58), 3, 1, coat.deep);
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

  // Soft rosy Ghibli cheek blush
  pb.rect(headX - 7, headY + 2, 3, 2, '#e58e86', 78);
  pb.rect(headX + 4, headY + 2, 3, 2, '#e58e86', 78);
  // Minimal delicate nose dot
  pb.set(headX, headY + 2, skin.sh);
  pb.set(headX - 1, headY + 2, skin.sh, 140);
  // Gentle curved expression
  pb.rect(headX - 1, headY + 4, 2, 1, '#a6544b');
  pb.set(headX - 2, headY + 3, '#b8685c', 110);
  pb.set(headX + 1, headY + 3, '#b8685c', 110);

  // Expressive Studio Ghibli-inspired eyes with soft arched brows, catchlights & curved blink
  const ey = headY - 2;
  const drawEye = (ex: number, isLeft: boolean) => {
    pb.rect(ex, ey - 3, 2, 1, hair.sh);
    pb.set(isLeft ? ex + 2 : ex - 1, ey - 3, hair.sh);
    if (blink) {
      pb.set(ex, ey + 1, '#2b2024');
      pb.rect(ex + 1, ey + 2, 2, 1, '#2b2024');
      pb.set(ex + 3, ey + 1, '#2b2024');
      return;
    }
    pb.set(ex, ey - 1, '#3b2b2c');
    pb.rect(ex + 1, ey - 1, 2, 1, '#1e171c');
    pb.set(ex + 3, ey - 1, '#3b2b2c');
    pb.rect(ex, ey, 4, 3, '#fffdf7');
    const px = ex + 1 + (pupilShift > 0 ? 1 : 0);
    pb.rect(px, ey, 2, 3, '#1f2336');
    pb.set(px, ey + 2, '#475569');
    pb.set(px, ey, '#ffffff');
    pb.set(px, ey + 3, skin.sh, 110);
  };
  drawEye(headX - 6, true);
  drawEye(headX + 2, false);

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

const BEGGAR_COAT_HEXES = [
  '#465240', // faded army olive
  '#263d59', // dusty windbreaker blue
  '#5e2d33', // worn burgundy
  '#6b5332', // faded ochre / mustard brown
  '#38424d', // charcoal parka
  '#3f4d4f', // weathered slate teal
  '#543b4e', // faded plum
  '#4d4337', // muddy khaki trench
  '#633a2c', // rusted work jacket
  '#2d4a3e'  // faded forest green
];
const BEGGAR_HOOD_HEXES = [
  '#2f363d', '#3a322c', '#212d3b', '#3f282b', '#333b30', '#38303b', '#473c2e', '#263638'
];
const BEGGAR_PANTS_HEXES = [
  '#272f29', '#233142', '#332d27', '#1f242d', '#3b3330', '#2b3838', '#3e423a'
];
const BEGGAR_SCARF_HEXES = [
  '#7c2d35', '#78622e', '#3c5440', '#394f70', '#5e3c5c', '#6e4028', '#52525b', '#753c48'
];
const BEGGAR_SHIRT_HEXES = [
  '#9ca3af', '#7f1d1d', '#b8b2a6', '#8d7b68', '#64748b', '#57534e', '#4d6b53'
];
const BEGGAR_PATCH_HEXES = [
  '#78716c', '#475569', '#713f12', '#3f5240', '#6b2c32', '#52525b', '#6b5b47', '#354f63'
];
const BEGGAR_SHOES_HEXES = ['#1e1f26', '#38261a', '#2b2d30', '#332b24', '#262320'];
const BEGGAR_HAIR_HEXES = ['#3a2d24', '#5c402c', '#52525b', '#271c15', '#73563a'];
const BEGGAR_SKIN_HEXES = ['#c99a7b', '#b8896d', '#d4a88b', '#9f765d'];

function getBeggarColors(seed: number) {
  return {
    coat: BEGGAR_COAT_HEXES[hashSeed(seed, 101) % BEGGAR_COAT_HEXES.length],
    hood: BEGGAR_HOOD_HEXES[hashSeed(seed, 103) % BEGGAR_HOOD_HEXES.length],
    pants: BEGGAR_PANTS_HEXES[hashSeed(seed, 107) % BEGGAR_PANTS_HEXES.length],
    blanket: BLANKET_HEXES[hashSeed(seed, 109) % BLANKET_HEXES.length],
    scarf: BEGGAR_SCARF_HEXES[hashSeed(seed, 113) % BEGGAR_SCARF_HEXES.length],
    shirt: BEGGAR_SHIRT_HEXES[hashSeed(seed, 127) % BEGGAR_SHIRT_HEXES.length],
    patch: BEGGAR_PATCH_HEXES[hashSeed(seed, 131) % BEGGAR_PATCH_HEXES.length],
    shoes: BEGGAR_SHOES_HEXES[hashSeed(seed, 137) % BEGGAR_SHOES_HEXES.length],
    hair: BEGGAR_HAIR_HEXES[hashSeed(seed, 139) % BEGGAR_HAIR_HEXES.length],
    skin: BEGGAR_SKIN_HEXES[hashSeed(seed, 149) % BEGGAR_SKIN_HEXES.length],
    tapeLeft: hashSeed(seed, 151) % 2 === 0,
    tapeRight: hashSeed(seed, 157) % 3 === 0
  };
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

function drawAmbushDustPuff(
  pb: PixelBuffer64,
  cx: number,
  cy: number,
  radius: number,
  alpha = 180
) {
  const light = '#cbd5e1';
  const mid = '#94a3b8';
  const r = Math.max(1, Math.round(radius));
  pb.rect(cx - r, cy - 1, r * 2 + 1, 2, light, alpha);
  if (r >= 2) {
    pb.rect(cx - r + 1, cy - 2, Math.max(1, r * 2 - 1), 1, light, Math.round(alpha * 0.8));
    pb.rect(cx - r - 1, cy, r * 2 + 3, 1, mid, Math.round(alpha * 0.65));
  }
}

function drawBeggarTinCup(
  pb: PixelBuffer64,
  x: number,
  y: number,
  coinLift: number,
  shakeSpark: boolean
) {
  const cup = rampFromHex('#94a3b8', 0.35);
  pb.roundRect(x, y, 6, 7, 1, cup, INK);
  pb.rect(x + 1, y + 1, 4, 1, '#334155');
  pb.set(x + 2, y + 1 - coinLift, '#facc15');
  if (coinLift > 0) pb.set(x + 3, y - coinLift, '#fef08a');
  pb.set(x + 1, y + 4, '#f8fafc');
  if (shakeSpark) {
    pb.set(x - 1, y - 1, '#fde047');
    pb.set(x + 7, y + 1, '#fde047');
  }
}

function drawBeggarWindStreaks(pb: PixelBuffer64, x: number, y: number, phase: number) {
  pb.rect(x - 6, y, 6, 1, '#e2e8f0', 140);
  pb.rect(x - 8 + (phase % 2), y + 4, 7, 1, '#94a3b8', 110);
  pb.rect(x - 5, y + 8, 5, 1, '#cbd5e1', 120);
}

interface AmbushKeyframe {
  hipX: number;
  hipY: number;
  leanX: number;
  headOffX: number;
  headOffY: number;
  bKnee: [number, number];
  bFoot: [number, number];
  fKnee: [number, number];
  fFoot: [number, number];
  bElb: [number, number];
  bHand: [number, number];
  fElb: [number, number];
  fHand: [number, number];
  shadowX: number;
  shadowRx: number;
  shadowAlpha: number;
  eyes: 'shadow' | 'ambush' | 'stunned';
  headMode: 'front' | 'side';
  coatW: number;
  hemW: number;
  scarfWhip: number;
  cupLift?: number;
  dust?: 'takeoff' | 'land' | 'none';
  wind?: boolean;
  spark?: boolean;
  breath?: boolean;
}

const AMBUSH_INTRO_KEYS: AmbushKeyframe[] = [
  // 0: Startled coil on mat — eyes snap open, shoulders hunch, alert spark
  {
    hipX: 29, hipY: 47, leanX: 1, headOffX: 1, headOffY: 1,
    bKnee: [-8, 1], bFoot: [-11, 7], fKnee: [9, 1], fFoot: [11, 7],
    bElb: [-10, -2], bHand: [-10, 4], fElb: [10, -1], fHand: [10, 5],
    shadowX: 31, shadowRx: 17, shadowAlpha: 0.5,
    eyes: 'ambush', headMode: 'front', coatW: 9, hemW: 8, scarfWhip: 0,
    dust: 'none', spark: true
  },
  // 1: Deep crouch anticipation — weight drops low, hands brace forward to launch
  {
    hipX: 27, hipY: 49, leanX: 4, headOffX: 3, headOffY: 2,
    bKnee: [-7, 2], bFoot: [-11, 7], fKnee: [10, 0], fFoot: [8, 7],
    bElb: [-7, 0], bHand: [-3, 7], fElb: [10, 1], fHand: [14, 6],
    shadowX: 29, shadowRx: 18, shadowAlpha: 0.54,
    eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 7, scarfWhip: -1,
    dust: 'takeoff', spark: true
  },
  // 2: Explosive spring takeoff — legs push off diagonally, scarf whips back, dust bursts!
  {
    hipX: 26, hipY: 39, leanX: 6, headOffX: 4, headOffY: -1,
    bKnee: [-8, 9], bFoot: [-15, 17], fKnee: [10, 5], fFoot: [12, 13],
    bElb: [-9, -1], bHand: [-14, 3], fElb: [9, -4], fHand: [16, -6],
    shadowX: 26, shadowRx: 12, shadowAlpha: 0.34,
    eyes: 'ambush', headMode: 'side', coatW: 7, hemW: 6, scarfWhip: -4,
    dust: 'takeoff', wind: true
  },
  // 3: Rising lunge — airborne, front knee drives high toward chest, back leg trails
  {
    hipX: 28, hipY: 33, leanX: 7, headOffX: 4, headOffY: -1,
    bKnee: [-9, 8], bFoot: [-17, 15], fKnee: [11, 0], fFoot: [8, 10],
    bElb: [-10, -2], bHand: [-16, 0], fElb: [12, -2], fHand: [20, -3],
    shadowX: 29, shadowRx: 10, shadowAlpha: 0.24,
    eyes: 'ambush', headMode: 'side', coatW: 7, hemW: 6, scarfWhip: -5,
    wind: true
  },
  // 4: Mid-air apex reach — lunging violently forward toward player!
  {
    hipX: 30, hipY: 32, leanX: 8, headOffX: 4, headOffY: 0,
    bKnee: [-11, 6], bFoot: [-19, 12], fKnee: [11, 2], fFoot: [13, 11],
    bElb: [-11, 0], bHand: [-16, 4], fElb: [13, -1], fHand: [22, -2],
    shadowX: 31, shadowRx: 9, shadowAlpha: 0.22,
    eyes: 'ambush', headMode: 'side', coatW: 7, hemW: 6, scarfWhip: -6,
    wind: true, spark: true
  },
  // 5: Descending brace — front boot swings down toward floor
  {
    hipX: 30, hipY: 37, leanX: 6, headOffX: 3, headOffY: 0,
    bKnee: [-9, 7], bFoot: [-15, 14], fKnee: [10, 6], fFoot: [13, 15],
    bElb: [-9, 3], bHand: [-13, 8], fElb: [11, -1], fHand: [19, -1],
    shadowX: 32, shadowRx: 13, shadowAlpha: 0.36,
    eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -3,
    wind: true
  },
  // 6: Heavy stomp landing squash — boots slam wide, twin dust clouds explode!
  {
    hipX: 29, hipY: 45, leanX: 4, headOffX: 3, headOffY: 1,
    bKnee: [-9, 4], bFoot: [-12, 10], fKnee: [11, 4], fFoot: [13, 10],
    bElb: [-9, 3], bHand: [-11, 9], fElb: [12, 1], fHand: [21, 0],
    shadowX: 31, shadowRx: 19, shadowAlpha: 0.54,
    eyes: 'ambush', headMode: 'side', coatW: 9, hemW: 7, scarfWhip: -2,
    dust: 'land', cupLift: 2, spark: true
  },
  // 7: Rebound settle right at arm's reach
  {
    hipX: 28, hipY: 41, leanX: 3, headOffX: 3, headOffY: 0,
    bKnee: [-7, 7], bFoot: [-11, 14], fKnee: [10, 6], fFoot: [12, 14],
    bElb: [-7, 4], bHand: [-9, 9], fElb: [11, -1], fHand: [20, -2],
    shadowX: 30, shadowRx: 16, shadowAlpha: 0.48,
    eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -1,
    cupLift: 1, breath: true
  }
];

type BeggarAmbushGesture = 'cup_rattle' | 'grab_palm' | 'point_shout' | 'double_beg' | 'fist_pump';

interface AmbushVariationDef {
  gesture: BeggarAmbushGesture;
  frames: AmbushKeyframe[];
}

// 5 distinct, snappy 4-frame begging variations picked randomly on ambush!
const AMBUSH_VARIATIONS: AmbushVariationDef[] = [
  // 0: Tin cup rattle — aggressive leaned-forward stance shaking dented coin cup up & down
  {
    gesture: 'cup_rattle',
    frames: [
      {
        hipX: 29, hipY: 42, leanX: 4, headOffX: 4, headOffY: 0,
        bKnee: [-7, 6], bFoot: [-11, 13], fKnee: [10, 5], fFoot: [12, 13],
        bElb: [-7, 3], bHand: [-6, 8], fElb: [12, -2], fHand: [22, -4],
        shadowX: 31, shadowRx: 16, shadowAlpha: 0.5,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -1,
        cupLift: 3, spark: true
      },
      {
        hipX: 28, hipY: 42, leanX: 3, headOffX: 3, headOffY: 0,
        bKnee: [-7, 6], bFoot: [-11, 13], fKnee: [10, 5], fFoot: [12, 13],
        bElb: [-7, 4], bHand: [-8, 9], fElb: [10, 0], fHand: [18, -1],
        shadowX: 30, shadowRx: 15, shadowAlpha: 0.47,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: 0,
        cupLift: 0
      },
      {
        hipX: 30, hipY: 43, leanX: 5, headOffX: 4, headOffY: 1,
        bKnee: [-8, 5], bFoot: [-12, 12], fKnee: [10, 4], fFoot: [11, 12],
        bElb: [-6, 2], bHand: [-4, 6], fElb: [13, 1], fHand: [23, 1],
        shadowX: 32, shadowRx: 17, shadowAlpha: 0.52,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -2,
        cupLift: 2, spark: true, breath: true
      },
      {
        hipX: 29, hipY: 41, leanX: 4, headOffX: 3, headOffY: -1,
        bKnee: [-7, 7], bFoot: [-11, 14], fKnee: [10, 6], fFoot: [12, 14],
        bElb: [-7, 3], bHand: [-7, 8], fElb: [11, -1], fHand: [20, -2],
        shadowX: 31, shadowRx: 15, shadowAlpha: 0.46,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -1,
        cupLift: 1
      }
    ]
  },
  // 1: Demanding grabby palm — thrusting open outstretched hand snatching back & forth
  {
    gesture: 'grab_palm',
    frames: [
      {
        hipX: 29, hipY: 42, leanX: 5, headOffX: 4, headOffY: 0,
        bKnee: [-7, 6], bFoot: [-11, 13], fKnee: [10, 5], fFoot: [12, 13],
        bElb: [-8, 2], bHand: [-10, 7], fElb: [12, -1], fHand: [23, -2],
        shadowX: 31, shadowRx: 16, shadowAlpha: 0.5,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -2,
        spark: true
      },
      {
        hipX: 28, hipY: 41, leanX: 3, headOffX: 3, headOffY: 0,
        bKnee: [-7, 7], bFoot: [-11, 14], fKnee: [10, 6], fFoot: [12, 14],
        bElb: [-7, 3], bHand: [-8, 8], fElb: [9, 1], fHand: [16, 0],
        shadowX: 30, shadowRx: 15, shadowAlpha: 0.46,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: 0
      },
      {
        hipX: 30, hipY: 43, leanX: 5, headOffX: 4, headOffY: 1,
        bKnee: [-8, 5], bFoot: [-12, 12], fKnee: [10, 4], fFoot: [11, 12],
        bElb: [-7, 2], bHand: [-7, 7], fElb: [13, 0], fHand: [24, -1],
        shadowX: 32, shadowRx: 17, shadowAlpha: 0.52,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -2,
        spark: true
      },
      {
        hipX: 29, hipY: 42, leanX: 4, headOffX: 3, headOffY: 0,
        bKnee: [-7, 6], bFoot: [-11, 13], fKnee: [10, 5], fFoot: [12, 13],
        bElb: [-7, 3], bHand: [-8, 8], fElb: [10, -1], fHand: [19, -2],
        shadowX: 31, shadowRx: 16, shadowAlpha: 0.48,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -1
      }
    ]
  },
  // 2: Shouting & pointing — jabs accusatory finger straight at player while barking!
  {
    gesture: 'point_shout',
    frames: [
      {
        hipX: 27, hipY: 41, leanX: 2, headOffX: 2, headOffY: -1,
        bKnee: [-6, 7], bFoot: [-11, 14], fKnee: [10, 6], fFoot: [12, 14],
        bElb: [-8, 2], bHand: [-5, 5], fElb: [9, -2], fHand: [16, -4],
        shadowX: 29, shadowRx: 15, shadowAlpha: 0.46,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: 1
      },
      {
        hipX: 30, hipY: 42, leanX: 5, headOffX: 5, headOffY: 0,
        bKnee: [-8, 6], bFoot: [-12, 13], fKnee: [10, 5], fFoot: [12, 13],
        bElb: [-7, 3], bHand: [-4, 6], fElb: [13, -3], fHand: [24, -4],
        shadowX: 32, shadowRx: 17, shadowAlpha: 0.52,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -3,
        spark: true, breath: true
      },
      {
        hipX: 29, hipY: 42, leanX: 4, headOffX: 4, headOffY: 1,
        bKnee: [-7, 6], bFoot: [-11, 13], fKnee: [10, 5], fFoot: [12, 13],
        bElb: [-7, 3], bHand: [-4, 6], fElb: [12, -2], fHand: [22, -3],
        shadowX: 31, shadowRx: 16, shadowAlpha: 0.5,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -1,
        breath: true
      },
      {
        hipX: 28, hipY: 41, leanX: 3, headOffX: 3, headOffY: 0,
        bKnee: [-7, 7], bFoot: [-11, 14], fKnee: [10, 6], fFoot: [12, 14],
        bElb: [-7, 3], bHand: [-5, 6], fElb: [10, -2], fHand: [18, -3],
        shadowX: 30, shadowRx: 15, shadowAlpha: 0.47,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: 0
      }
    ]
  },
  // 3: Two-handed insistent begging — both hands rubbing/cupping eagerly up & down
  {
    gesture: 'double_beg',
    frames: [
      {
        hipX: 29, hipY: 43, leanX: 4, headOffX: 4, headOffY: 1,
        bKnee: [-7, 5], bFoot: [-11, 12], fKnee: [10, 4], fFoot: [12, 12],
        bElb: [1, 2], bHand: [11, 1], fElb: [9, 1], fHand: [17, 1],
        shadowX: 31, shadowRx: 17, shadowAlpha: 0.52,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -1,
        spark: true
      },
      {
        hipX: 29, hipY: 41, leanX: 4, headOffX: 4, headOffY: -1,
        bKnee: [-7, 7], bFoot: [-11, 14], fKnee: [10, 6], fFoot: [12, 14],
        bElb: [2, 0], bHand: [12, -3], fElb: [10, -1], fHand: [18, -3],
        shadowX: 31, shadowRx: 15, shadowAlpha: 0.46,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -2,
        breath: true
      },
      {
        hipX: 30, hipY: 43, leanX: 5, headOffX: 4, headOffY: 1,
        bKnee: [-8, 5], bFoot: [-12, 12], fKnee: [10, 4], fFoot: [11, 12],
        bElb: [2, 3], bHand: [12, 2], fElb: [10, 2], fHand: [19, 2],
        shadowX: 32, shadowRx: 17, shadowAlpha: 0.52,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -1
      },
      {
        hipX: 28, hipY: 42, leanX: 3, headOffX: 3, headOffY: 0,
        bKnee: [-7, 6], bFoot: [-11, 13], fKnee: [10, 5], fFoot: [12, 13],
        bElb: [1, 1], bHand: [10, -1], fElb: [9, 0], fHand: [16, -1],
        shadowX: 30, shadowRx: 16, shadowAlpha: 0.48,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: 0
      }
    ]
  },
  // 4: Aggressive fist-pump — wide stance pumping raised fist while gesturing demandingly
  {
    gesture: 'fist_pump',
    frames: [
      {
        hipX: 28, hipY: 42, leanX: 3, headOffX: 3, headOffY: 0,
        bKnee: [-8, 6], bFoot: [-12, 13], fKnee: [11, 5], fFoot: [13, 13],
        bElb: [-7, -1], bHand: [-5, -6], fElb: [11, -1], fHand: [20, -2],
        shadowX: 30, shadowRx: 16, shadowAlpha: 0.5,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: 1,
        spark: true
      },
      {
        hipX: 30, hipY: 43, leanX: 5, headOffX: 4, headOffY: 1,
        bKnee: [-8, 5], bFoot: [-12, 12], fKnee: [11, 4], fFoot: [13, 12],
        bElb: [-3, -1], bHand: [3, -5], fElb: [13, 0], fHand: [22, 0],
        shadowX: 32, shadowRx: 17, shadowAlpha: 0.54,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -3,
        breath: true, spark: true
      },
      {
        hipX: 28, hipY: 41, leanX: 3, headOffX: 3, headOffY: -1,
        bKnee: [-8, 7], bFoot: [-12, 14], fKnee: [11, 6], fFoot: [13, 14],
        bElb: [-7, 0], bHand: [-6, -7], fElb: [10, -2], fHand: [18, -3],
        shadowX: 30, shadowRx: 15, shadowAlpha: 0.46,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: 0
      },
      {
        hipX: 29, hipY: 42, leanX: 4, headOffX: 4, headOffY: 0,
        bKnee: [-8, 6], bFoot: [-12, 13], fKnee: [11, 5], fFoot: [13, 13],
        bElb: [-5, 1], bHand: [-1, -2], fElb: [12, -1], fHand: [21, -1],
        shadowX: 31, shadowRx: 16, shadowAlpha: 0.5,
        eyes: 'ambush', headMode: 'side', coatW: 8, hemW: 6, scarfWhip: -1
      }
    ]
  }
];

function renderBeggarAmbush(
  ctx: CanvasRenderingContext2D,
  pb: PixelBuffer64,
  seed: number,
  ambushStage: string,
  coat: Ramp4,
  hood: Ramp4,
  pants: Ramp4,
  shoes: Ramp4,
  skin: Ramp4,
  scarf: Ramp4,
  shirt: Ramp4,
  cuff: Ramp4,
  farCoat: Ramp4,
  farPants: Ramp4,
  farShoes: Ramp4
) {
  const isIntro = ambushStage.startsWith('i');
  let k: AmbushKeyframe;
  let gesture: BeggarAmbushGesture = Math.abs(seed) % 2 === 0 ? 'cup_rattle' : 'grab_palm';
  let idx = 0;

  if (isIntro) {
    idx = Math.max(0, Math.min(7, parseInt(ambushStage.slice(1), 10) || 0));
    k = AMBUSH_INTRO_KEYS[idx];
  } else {
    // Stage format: "v{0..4}f{0..3}"
    const m = /^v([0-4])f([0-3])$/.exec(ambushStage);
    const vIdx = m ? parseInt(m[1], 10) : 0;
    idx = m ? parseInt(m[2], 10) : 0;
    const variation = AMBUSH_VARIATIONS[vIdx] || AMBUSH_VARIATIONS[0];
    gesture = variation.gesture;
    k = variation.frames[idx] || variation.frames[0];
  }

  const kneePatch = rampFromHex('#475569', 0.48);

  const hipX = k.hipX;
  const hipY = k.hipY;
  const chestY = hipY - 14;
  const shX = hipX + k.leanX;
  const shY = chestY + 4;

  // Dynamic ground shadow scaling with jump height & stomp weight
  ctx.fillStyle = `rgba(7, 10, 18, ${k.shadowAlpha})`;
  ctx.beginPath();
  ctx.ellipse(k.shadowX, 59, k.shadowRx, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Takeoff / landing dust puffs on floor behind and around boots
  if (k.dust === 'takeoff') {
    drawAmbushDustPuff(pb, hipX - 11, 56, 4, 170);
    drawAmbushDustPuff(pb, hipX + 6, 57, 3, 130);
  } else if (k.dust === 'land') {
    drawAmbushDustPuff(pb, hipX - 14, 56, 5, 200);
    drawAmbushDustPuff(pb, hipX + 16, 56, 5, 200);
    drawAmbushDustPuff(pb, hipX + 2, 57, 4, 145);
  }

  // Mid-air speed streaks trailing behind lunging body
  if (k.wind) {
    drawBeggarWindStreaks(pb, hipX - 6, chestY + 2, idx);
  }

  const cols = getBeggarColors(seed);
  // Articulated legs + ripped knee patches + heavy duct-taped laced boots
  const bKx = hipX + k.bKnee[0];
  const bKy = hipY + k.bKnee[1];
  const bFx = hipX + k.bFoot[0];
  const bFy = hipY + k.bFoot[1];
  drawJointedLimb(pb, hipX - 1, hipY, bKx, bKy, bFx, bFy, 3.6, 3.0, 2.5, farPants);
  drawWornBoot64(pb, bFx - 3, bFy - 1, 9, 4, farShoes, k.headMode === 'front' ? 'left' : 'right', cols.tapeLeft);

  const fKx = hipX + k.fKnee[0];
  const fKy = hipY + k.fKnee[1];
  const fFx = hipX + k.fFoot[0];
  const fFy = hipY + k.fFoot[1];
  drawJointedLimb(pb, hipX + 2, hipY, fKx, fKy, fFx, fFy, 3.8, 3.1, 2.6, pants);
  pb.rect(fKx - 1, fKy - 1, 3, 2, kneePatch.hi);
  pb.set(fKx, fKy, INK);
  drawWornBoot64(pb, fFx - 3, fFy - 1, 9, 4, shoes, 'right', cols.tapeRight);

  // Waist / belt + detailed ragged coat torso
  pb.roundRect(hipX - 6, hipY - 3, 14, 6, 2, pants, INK);
  pb.rect(hipX - 6, hipY - 2, 13, 2, '#3b2416');
  drawDetailedBeggarCoat(pb, shX, chestY, hipY + 1, k.coatW, k.hemW, coat, seed, shirt, cols.patch);

  // Back bracing / gesturing arm with cuffed sleeve
  drawJointedLimb(
    pb,
    shX - 4,
    shY,
    shX + k.bElb[0],
    shY + k.bElb[1],
    shX + k.bHand[0],
    shY + k.bHand[1],
    2.9,
    2.4,
    2.0,
    farCoat,
    INK,
    cuff
  );
  pb.roundRect(shX + k.bHand[0] - 2, shY + k.bHand[1] - 2, 5, 4, 2, skin, INK);

  // Dynamic whipping scarf tail reacting to lunge velocity!
  if (k.scarfWhip !== 0) {
    const tailX = shX - 5 + k.scarfWhip;
    const tailY = chestY + (k.wind ? -2 : 0);
    pb.rect(tailX, tailY, Math.max(4, Math.abs(k.scarfWhip) + 2), 3, scarf.base);
    pb.rect(tailX, tailY, Math.max(3, Math.abs(k.scarfWhip) + 1), 1, scarf.hi);
    pb.set(tailX - 1, tailY + 2, scarf.sh);
  }

  // Sculpted tattered hood head with fierce glowing eyes
  drawDetailedHood(
    pb,
    shX + k.headOffX,
    chestY - 7 + k.headOffY,
    hood,
    k.headMode,
    k.eyes,
    false,
    seed,
    cols.hair,
    scarf,
    cols.patch
  );

  // Shouting puff / breath wisp when aggressively barking for change
  if (k.breath) {
    const bx = shX + k.headOffX + 8;
    const by = chestY - 5 + k.headOffY;
    pb.rect(bx, by, 2, 2, '#f1f5f9', 150);
    pb.set(bx + 3, by - 1, '#e2e8f0', 110);
  }

  // Alert spark over hood on startle / stomp / peak gesture
  if (k.spark) {
    const spX = shX + k.headOffX + (k.headMode === 'front' ? 9 : -4);
    const spY = chestY - 18 + k.headOffY;
    pb.rect(spX, spY, 1, 3, '#fde047');
    pb.set(spX + 2, spY + 1, '#f97316');
  }

  // Front demanding arm reaching toward player with variation-specific gesture/prop!
  const fx = shX + k.fHand[0];
  const fy = shY + k.fHand[1];
  drawJointedLimb(
    pb,
    shX + 3,
    shY,
    shX + k.fElb[0],
    shY + k.fElb[1],
    fx,
    fy,
    3.0,
    2.6,
    2.2,
    coat,
    INK,
    cuff
  );
  pb.roundRect(fx - 2, fy - 2, 6, 5, 2, skin, INK);
  pb.set(fx + 3, fy - 2, skin.hi);

  if (gesture === 'cup_rattle' && !(isIntro && idx <= 2)) {
    drawBeggarTinCup(pb, fx + 2, fy - 6, k.cupLift ?? 0, Boolean(k.spark));
  } else if (gesture === 'point_shout' && !isIntro) {
    // Extended accusatory pointing finger!
    pb.rect(fx + 4, fy - 1, 4, 2, skin.hi);
    pb.set(fx + 8, fy - 1, '#fef08a');
  } else if (gesture === 'double_beg' && !isIntro) {
    // Tiny rubbing glint between cupped palms
    pb.set(fx + 2, fy - 3, '#fde047');
    pb.set(fx - 1, fy - 4, '#f8fafc');
  } else if (gesture === 'fist_pump' && !isIntro) {
    // Clenched demanding knuckles on front hand + glint on raised back fist
    pb.rect(fx + 2, fy - 1, 2, 3, skin.sh);
    if (k.spark) {
      pb.set(shX + k.bHand[0] + 1, shY + k.bHand[1] - 4, '#fde047');
    }
  } else if (!(isIntro && idx <= 1)) {
    // Open demanding grabby palm fingers twitching toward player
    pb.set(fx + 4, fy - 3, skin.hi);
    pb.set(fx + 4, fy, skin.base);
    if (k.spark) {
      pb.set(fx + 6, fy - 2, '#fde047');
    }
  }

  pb.autoOutline(INK);
  pb.blitToCanvas();
}

function renderBeggarCanonical(
  ctx: CanvasRenderingContext2D,
  seed: number,
  poseIdx: number,
  action: BeggarSpriteAction,
  frameIdx: number,
  tick: number,
  _hideCardboard: boolean,
  ambushStage?: string
) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, SIZE, SIZE);

  const pb = new PixelBuffer64(ctx);
  const cols = getBeggarColors(seed);
  const coat = rampFromHex(cols.coat, 0.96);
  const hood = rampFromHex(cols.hood, 0.96);
  const pants = rampFromHex(cols.pants, 0.96);
  const blanket = rampFromHex(cols.blanket, 0.95);
  const shoes = rampFromHex(cols.shoes, 0.58);
  const skin = rampFromHex(cols.skin, 0.9);
  const scarf = rampFromHex(cols.scarf, 0.95);
  const shirt = rampFromHex(cols.shirt, 0.72);
  const kneePatch = rampFromHex(cols.patch, 0.56);
  const cuff = rampFromHex('#1e293b', 0.5);
  const farCoat = farRamp(coat);
  const farPants = farRamp(pants);
  const farShoes = farRamp(shoes);

  if (action === 'empty_mat') {
    return;
  }

  const exhaleY = frameIdx === 1 ? 1 : 0;
  const blink = frameIdx === 2;

  // ---- ACTION: AMBUSH (8-frame jump-up launch + 8-frame aggressive begging loop!) ----
  if (action === 'ambush') {
    renderBeggarAmbush(
      ctx,
      pb,
      seed,
      ambushStage || 'l0',
      coat,
      hood,
      pants,
      shoes,
      skin,
      scarf,
      shirt,
      cuff,
      farCoat,
      farPants,
      farShoes
    );
    return;
  }

  // ---- ACTION: FLEE / WALK_HAPPY (8-frame articulated run/walk cycle!) ----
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

    drawJointedLimb(pb, shX, shY, shX + k.fElb[0], shY + k.fElb[1], shX + k.fHand[0], shY + k.fHand[1], 2.7, 2.4, 2.0, farCoat, INK, cuff);
    pb.roundRect(shX + k.fHand[0] - 2, shY + k.fHand[1] - 2, 5, 4, 2, farRamp(skin), INK);

    drawJointedLimb(pb, hipX, hipY - 1, hipX + k.fKnee[0], hipY + k.fKnee[1], hipX + k.fAnkle[0], hipY + k.fAnkle[1], 3.5, 2.9, 2.4, farPants);
    drawWornBoot64(pb, hipX + k.fAnkle[0] - 3, hipY + k.fAnkle[1], 8, 4, farShoes, 'right', cols.tapeLeft);

    pb.roundRect(hipX - 6, hipY - 3, 12, 6, 2, pants, INK);

    drawJointedLimb(pb, hipX, hipY - 1, hipX + k.nKnee[0], hipY + k.nKnee[1], hipX + k.nAnkle[0], hipY + k.nAnkle[1], 3.6, 3.0, 2.5, pants);
    drawWornBoot64(pb, hipX + k.nAnkle[0] - 3, hipY + k.nAnkle[1], 8, 4, shoes, 'right', cols.tapeRight);

    drawDetailedBeggarCoat(pb, shX, chestY, hipY + 1, 7, 6, coat, seed, shirt, cols.patch);
    drawDetailedHood(pb, shX + 1, chestY - 7, hood, 'side', isFlee ? 'stunned' : 'friendly', false, seed, cols.hair, scarf, cols.patch);

    drawJointedLimb(pb, shX, shY, shX + k.nElb[0], shY + k.nElb[1], shX + k.nHand[0], shY + k.nHand[1], 2.9, 2.5, 2.1, coat, INK, cuff);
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

    drawJointedLimb(pb, hipX - 4, hipY - 2, hipX - 4, hipY + 8, hipX - 4, hipY + 15, 3.6, 3.0, 2.5, pants);
    drawJointedLimb(pb, hipX + 4, hipY - 2, hipX + 4, hipY + 8, hipX + 4, hipY + 15, 3.6, 3.0, 2.5, pants);
    drawWornBoot64(pb, hipX - 8, hipY + 15, 8, 5, shoes, 'front', cols.tapeLeft);
    drawWornBoot64(pb, hipX, hipY + 15, 8, 5, shoes, 'front', cols.tapeRight);
    // Ripped / patched worn knees
    pb.rect(hipX - 5, hipY + 7, 3, 2, kneePatch.base);
    pb.set(hipX - 5, hipY + 7, '#e2e8f0');
    pb.rect(hipX + 3, hipY + 8, 3, 1, INK);
    pb.roundRect(hipX - 8, hipY - 3, 17, 6, 2, pants, INK);
    pb.rect(hipX - 8, hipY - 2, 16, 2, '#3b2416');

    drawDetailedBeggarCoat(pb, hipX, chestY, hipY, 9, 8, coat, seed, shirt, cols.patch);

    if (isStartled) {
      drawJointedLimb(pb, hipX - 9, shY, hipX - 13, shY - 2, hipX - 15, shY - 6, 2.8, 2.4, 2.0, coat, INK, cuff);
      pb.roundRect(hipX - 17, shY - 8, 5, 4, 2, skin, INK);
    } else {
      drawJointedLimb(pb, hipX - 9, shY, hipX - 11, shY + 5, hipX - 11, shY + 10, 2.8, 2.4, 2.0, coat, INK, cuff);
      pb.roundRect(hipX - 13, shY + 9, 5, 4, 2, skin, INK);
    }

    if (isWave) {
      const waveOff = tick % 2 === 0 ? -1 : 1;
      drawJointedLimb(pb, hipX + 9, shY, hipX + 14, shY - 3, hipX + 15 + waveOff, shY - 10, 2.9, 2.5, 2.1, coat, INK, cuff);
      pb.roundRect(hipX + 13 + waveOff, shY - 12, 5, 5, 2, skin, INK);
    } else if (isDap || isRaise) {
      const ext = isDap ? 15 : 11;
      const fy = isDap ? shY + 1 : shY - 2;
      drawJointedLimb(pb, hipX + 9, shY, hipX + 12, fy, hipX + ext, fy, 2.9, 2.5, 2.1, coat, INK, cuff);
      pb.roundRect(hipX + ext - 1, fy - 2, 6, 5, 2, skin, INK);
    } else if (isStartled) {
      drawJointedLimb(pb, hipX + 9, shY, hipX + 13, shY - 2, hipX + 15, shY - 6, 2.8, 2.4, 2.0, coat, INK, cuff);
      pb.roundRect(hipX + 13, shY - 8, 5, 4, 2, skin, INK);
    }

    drawDetailedHood(
      pb,
      hipX,
      chestY - 7,
      hood,
      'front',
      isStartled ? 'stunned' : 'friendly',
      blink,
      seed,
      cols.hair,
      scarf,
      cols.patch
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

  // ---- IDLE: 4 ANATOMICAL, RAGGED, COLOR-VARIED SEATED / SQUATTING / LOUNGING FIGURES ----
  const pIdx = Math.abs(poseIdx) % 4;
  if (pIdx === 0) {
    // Pose 0: Seated beggar leaning against wall with bent ripped knees, taped boots, scarf, dented tin cup & lit cigi
    drawJointedLimb(pb, 26, 44, 20, 42, 18, 49, 3.8, 3.3, 2.8, pants);
    drawJointedLimb(pb, 36, 44, 42, 42, 44, 49, 3.8, 3.3, 2.8, pants);
    // Ripped / stitched knee patches
    pb.rect(19, 41, 3, 2, kneePatch.base);
    pb.set(19, 41, '#e2e8f0');
    pb.rect(40, 41, 3, 2, skin.sh);
    pb.set(41, 40, INK);
    drawWornBoot64(pb, 13, 49, 9, 5, shoes, 'left', cols.tapeLeft);
    drawWornBoot64(pb, 41, 49, 9, 5, shoes, 'right', cols.tapeRight);

    // Angular ragged coat torso slumped comfortably between knees
    drawDetailedBeggarCoat(pb, 31, 29 + exhaleY, 45, 9, 8, coat, seed, shirt, cols.patch);

    // Left arm resting on left knee holding lit cigarette
    drawJointedLimb(pb, 23, 33 + exhaleY, 19, 39 + exhaleY, 20, 43 + exhaleY, 2.8, 2.4, 2.0, coat, INK, cuff);
    pb.roundRect(17, 41 + exhaleY, 5, 4, 2, skin, INK);
    drawBeggarEmber(pb, 15, 42 + exhaleY, tick);

    // Right arm extended holding dented tin begging cup with tiny glinting coin!
    drawJointedLimb(pb, 39, 33 + exhaleY, 45, 37 + exhaleY, 50, 38 + exhaleY, 2.9, 2.5, 2.0, coat, INK, cuff);
    pb.roundRect(47, 36 + exhaleY, 5, 4, 2, skin, INK);
    const cup = rampFromHex('#94a3b8', 0.28);
    pb.roundRect(51, 33 + exhaleY, 6, 7, 1, cup, INK);
    pb.rect(52, 34 + exhaleY, 4, 1, '#334155');
    pb.set(53, 34 + exhaleY, '#facc15');
    pb.set(52, 37 + exhaleY, '#f8fafc');

    // Sculpted tattered hooded head + draped scarf
    drawDetailedHood(pb, 31, 22 + exhaleY, hood, 'front', 'shadow', blink, seed, cols.hair, scarf, cols.patch);
  } else if (pIdx === 1) {
    // Pose 1: Authentic deep Slav-squat with ripped knees, taped heels, ragged coat hem & forearms over knees
    drawJointedLimb(pb, 24, 42, 16, 36, 17, 49, 3.8, 3.4, 2.8, pants);
    drawJointedLimb(pb, 40, 42, 48, 36, 47, 49, 3.8, 3.4, 2.8, pants);
    pb.rect(14, 34, 3, 3, kneePatch.base);
    pb.set(14, 34, '#e2e8f0');
    pb.rect(47, 34, 3, 2, skin.sh);
    pb.set(48, 33, INK);
    drawWornBoot64(pb, 12, 49, 9, 5, shoes, 'left', cols.tapeLeft);
    drawWornBoot64(pb, 43, 49, 9, 5, shoes, 'right', cols.tapeRight);

    drawDetailedBeggarCoat(pb, 32, 30 + exhaleY, 46, 8, 7, coat, seed, shirt, cols.patch);
    pb.roundRect(28, 44 + exhaleY, 8, 4, 1, farCoat, INK);
    pb.set(30, 47 + exhaleY, shirt.sh);

    drawJointedLimb(pb, 24, 34 + exhaleY, 18, 35 + exhaleY, 21, 41 + exhaleY, 2.8, 2.4, 2.0, coat, INK, cuff);
    drawJointedLimb(pb, 40, 34 + exhaleY, 46, 35 + exhaleY, 43, 41 + exhaleY, 2.8, 2.4, 2.0, coat, INK, cuff);
    pb.roundRect(20, 40 + exhaleY, 5, 4, 2, skin, INK);
    pb.roundRect(39, 40 + exhaleY, 5, 4, 2, skin, INK);
    drawBeggarEmber(pb, 46, 42 + exhaleY, tick);

    drawDetailedHood(pb, 32, 23 + exhaleY, hood, 'front', 'shadow', blink, seed, cols.hair, scarf, cols.patch);
  } else if (pIdx === 2) {
    // Pose 2: Seated draped in a ragged, torn, patched plaid blanket with frayed hem & visible boots!
    pb.roundRect(21, 45, 9, 5, 2, farPants, INK);
    pb.roundRect(34, 45, 9, 5, 2, pants, INK);
    drawWornBoot64(pb, 14, 49, 9, 5, shoes, 'left', cols.tapeLeft);
    drawWornBoot64(pb, 41, 49, 9, 5, shoes, 'right', cols.tapeRight);

    const insideBlanket = (px: number, py: number): boolean => {
      const topY = 29 + exhaleY;
      const botY = 47;
      if (py < topY || py > botY) return false;
      // Torn jagged notches along bottom & lower sides of blanket
      if (py >= 46) {
        const notch = hashSeed(seed + px * 5, 79) % 5;
        if (py === 47 && (notch === 0 || notch === 3)) return false;
        if (py === 46 && notch === 0 && Math.abs(px - 32) > 4) return false;
      }
      const t = (py - topY) / (botY - topY);
      const hw = 8.5 + t * 6.5;
      return Math.abs(px - 32) <= hw;
    };
    const stripeCol = hashSeed(seed, 3) % 2 === 0 ? '#d6ccb8' : '#1e293b';
    const bPatch = rampFromHex(cols.patch, 0.72);
    for (let py = 29 + exhaleY; py <= 47; py++) {
      for (let px = 16; px <= 48; px++) {
        if (!insideBlanket(px, py)) continue;
        const onEdge =
          !insideBlanket(px - 1, py) ||
          !insideBlanket(px + 1, py) ||
          !insideBlanket(px, py - 1) ||
          !insideBlanket(px, py + 1);
        if (onEdge) {
          pb.set(px, py, INK);
          continue;
        }
        const nx = (px - 32) / 14;
        const ny = (py - 37) / 10;
        const l = nx * -0.35 + ny * -0.55;
        let col = blanket.base;
        if (l > 0.25) col = blanket.hi;
        else if (l < -0.32) col = blanket.deep;
        else if (l < -0.1) col = blanket.sh;
        if (py >= 43 && hashSeed(seed + px * 7 + py * 3, 83) % 5 === 0) {
          col = '#2a221c'; // grime stain near bottom edge
        }
        pb.set(px, py, col);
      }
    }
    // Woven plaid blanket stripes & draped diagonal fold creases
    pb.rect(20, 41, 24, 1, stripeCol, 125);
    pb.rect(22, 44, 20, 1, stripeCol, 100);
    pb.rect(26, 33 + exhaleY, 1, 13, blanket.deep);
    pb.rect(37, 33 + exhaleY, 1, 13, blanket.deep);
    // Sewn scrap patch on blanket + tiny rip exposing dark coat
    const bpSide = hashSeed(seed, 89) % 2 === 0 ? 21 : 38;
    pb.rect(bpSide, 39 + exhaleY, 5, 4, bPatch.base);
    pb.set(bpSide, 39 + exhaleY, '#e2e8f0');
    pb.set(bpSide + 4, 42 + exhaleY, '#e2e8f0');
    pb.rect(bpSide < 30 ? 39 : 22, 36 + exhaleY, 3, 1, INK);
    // Draped shoulder collar V-fold showing coat/shirt underneath
    pb.rect(30, 30 + exhaleY, 4, 4, coat.deep);
    pb.rect(31, 30 + exhaleY, 2, 3, shirt.base);
    // Hands clutched warmly together in front peeking out of blanket
    pb.roundRect(27, 37 + exhaleY, 5, 4, 2, skin, INK);
    pb.roundRect(32, 37 + exhaleY, 5, 4, 2, skin, INK);
    // Tiny worn tin mug clutched in hands + steam wisp
    pb.roundRect(29, 34 + exhaleY, 6, 5, 1, rampFromHex('#94a3b8', 0.25), INK);
    pb.set(31, 35 + exhaleY, '#78350f');
    const st = tick % 4;
    pb.rect(31 + (st % 2), 32 - st + exhaleY, 1, 2, '#f1f5f9', 120 - st * 25);
    // Uneven frayed fringe threads hanging off torn blanket edge
    for (let fx = 19; fx <= 45; fx += 4) pb.set(fx, 47 + (fx % 3 === 0 ? 1 : 0), blanket.hi);

    drawDetailedHood(pb, 32, 22 + exhaleY, hood, 'front', 'shadow', blink, seed, cols.hair, scarf, cols.patch);
  } else {
    // Pose 3: Asymmetric ragged street lounger propped on one elbow (1 torn bent knee up, 1 leg extended!)
    drawJointedLimb(pb, 29, 44, 39, 44, 49, 47, 3.6, 3.1, 2.7, farPants);
    drawWornBoot64(pb, 48, 45, 9, 5, farShoes, 'right', cols.tapeLeft);
    drawJointedLimb(pb, 31, 44, 38, 36, 41, 49, 3.8, 3.3, 2.8, pants);
    // Ripped knee hole showing skin/patch
    pb.rect(37, 35, 3, 2, skin.sh);
    pb.set(38, 34, INK);
    drawWornBoot64(pb, 38, 49, 9, 5, shoes, 'right', cols.tapeRight);

    drawDetailedBeggarCoat(pb, 25, 30 + exhaleY, 44, 8, 7, coat, seed, shirt, cols.patch);

    drawJointedLimb(pb, 20, 34 + exhaleY, 15, 42 + exhaleY, 14, 49, 2.9, 2.5, 2.1, coat, INK, cuff);
    pb.roundRect(12, 48, 5, 4, 2, skin, INK);

    drawJointedLimb(pb, 31, 34 + exhaleY, 36, 36 + exhaleY, 40, 38 + exhaleY, 2.8, 2.4, 2.0, coat, INK, cuff);
    pb.roundRect(38, 36 + exhaleY, 5, 4, 2, skin, INK);
    if (hashSeed(seed, 9) % 2 === 0) {
      const bot = rampFromHex('#1f6b3d', 0.92);
      pb.roundRect(42, 34 + exhaleY, 4, 7, 1, bot, INK);
      pb.rect(43, 31 + exhaleY, 2, 3, bot.base);
      pb.set(43, 36 + exhaleY, '#86efac');
    } else {
      drawBeggarEmber(pb, 44, 38 + exhaleY, tick);
    }

    drawDetailedHood(pb, 26, 23 + exhaleY, hood, 'side', 'shadow', blink, seed, cols.hair, scarf, cols.patch);
  }

  pb.autoOutline(INK);
  pb.blitToCanvas();
}

let sharedBeggarScratch: HTMLCanvasElement | null = null;
let sharedBeggarScratchCtx: CanvasRenderingContext2D | null = null;

export const AMBUSH_INTRO_DURATION_SEC = 0.56;
export const AMBUSH_VARIATION_COUNT = 5;

export function getBeggarAmbushStage(elapsedSec: number, variantIdx = 0): string {
  const e = Math.max(0, elapsedSec);
  if (e < AMBUSH_INTRO_DURATION_SEC) {
    const idx = Math.min(7, Math.floor((e / AMBUSH_INTRO_DURATION_SEC) * 8));
    return `i${idx}`;
  }
  const safeVariant = ((Math.floor(variantIdx) % AMBUSH_VARIATION_COUNT) + AMBUSH_VARIATION_COUNT) % AMBUSH_VARIATION_COUNT;
  // Snappy 4-frame cycle (~6.8 fps ≈ 0.59s per cycle)
  const loopIdx = Math.floor((e - AMBUSH_INTRO_DURATION_SEC) * 6.8) % 4;
  return `v${safeVariant}f${loopIdx}`;
}

export function draw16BitBeggarFrame(
  ctx: CanvasRenderingContext2D,
  seed: number,
  poseIdx: number,
  action: BeggarSpriteAction,
  dir: 'left' | 'right',
  t: number,
  hideCardboard: boolean,
  ambushElapsed = 0,
  ambushVariant = 0
): void {
  const isRun = action === 'flee' || action === 'walk_happy';
  const isAmbush = action === 'ambush';
  const ambushStage = isAmbush ? getBeggarAmbushStage(ambushElapsed, ambushVariant) : undefined;
  const frameIdx = isRun
    ? Math.floor(t * (action === 'flee' ? 12 : 9.5)) % 8
    : IDLE_TIMELINE[Math.floor(t * 4.0 + (seed % 7) * 0.3) % IDLE_TIMELINE.length];
  const tick = Math.floor(t * 4 + (seed % 5));
  const mirror = dir === 'left' && action !== 'idle' && action !== 'empty_mat';
  const cols = getBeggarColors(seed);

  const key = isAmbush
    ? `atmo128|${seed}|ambush|${ambushStage}|${mirror ? 1 : 0}`
    : `atmo128|${seed}|${poseIdx}|${action}|${frameIdx}|${tick % 4}|${hideCardboard ? 1 : 0}|${mirror ? 1 : 0}`;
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
      } else if (action !== 'idle' && action !== 'ambush') {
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
          renderBeggarCanonical(
            sharedBeggarScratchCtx,
            seed,
            poseIdx,
            action,
            frameIdx,
            tick,
            true,
            ambushStage
          );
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
    if (beggarSpriteCache.size > 260) {
      const oldest = beggarSpriteCache.keys().next().value;
      if (oldest) beggarSpriteCache.delete(oldest);
    }
    beggarSpriteCache.set(key, cached);
  }

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, ATMO_SIZE, ATMO_SIZE);
  ctx.drawImage(cached, 0, 0);
}
