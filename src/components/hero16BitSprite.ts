import { PlayerAppearance } from '../types/game';
import { GLOVE_DARK, PixelBuffer64, Ramp4 } from './detailed/pixel16Bit';
import { ATMO_SIZE, renderAtmospheric128 } from './atmosphericGrade';

export type HeroDir8 =
  | 'south'
  | 'north'
  | 'east'
  | 'west'
  | 'south-east'
  | 'south-west'
  | 'north-east'
  | 'north-west';

export type HeroDir4 = 'south' | 'north' | 'east' | 'west';

const SIZE = 64;
const INK = '#0a0d16';

// ---- Color ramp builder (16-bit cool-shadow / warm-highlight hue shift) ----

function hexToRgb(hex: string): [number, number, number] {
  if (!hex || typeof hex !== 'string') return [128, 128, 128];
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
    deep: hslToHex(h + shShift * 1.1, Math.min(1, shSat * 0.9), Math.max(0.08, l * 0.48)),
    sh: hslToHex(h + shShift, Math.min(1, shSat), Math.max(0.15, l * (isWarmSkin ? 0.78 : 0.72))),
    base: hslToHex(h, Math.min(1, s * satBoost), l),
    hi: hslToHex(h + hiShift, Math.min(1, s * satBoost * 0.85), Math.min(0.88, l * 1.2 + 0.03)),
    spec: hslToHex(h + hiShift * 1.3, Math.min(1, s * 0.65), Math.min(0.95, l * 1.38 + 0.08))
  };
  rampCache.set(k, ramp);
  return ramp;
}

/** Shifts a ramp one notch darker for clean SEGA-style depth separation on far-side limbs. */
function farRamp(r: Ramp4): Ramp4 {
  return {
    deep: r.deep,
    sh: r.deep,
    base: r.sh,
    hi: r.base,
    spec: r.hi
  };
}

const SHIRT_WHITE: Ramp4 = {
  deep: '#64748b',
  sh: '#94a3b8',
  base: '#e2e8f0',
  hi: '#f8fafc',
  spec: '#ffffff'
};

const BELT_BROWN: Ramp4 = {
  deep: '#27150c',
  sh: '#4a2915',
  base: '#7a4424',
  hi: '#a8653a'
};

const STRAP_BROWN: Ramp4 = {
  deep: '#2e180c',
  sh: '#5c3318',
  base: '#8c5328',
  hi: '#bd7c44'
};

const CAP_BAND: Ramp4 = {
  deep: '#162033',
  sh: '#283956',
  base: '#3f5882',
  hi: '#6f8ec2',
  spec: '#b8cde8'
};

const CAP_RED_RAMP: Ramp4 = {
  deep: '#5f111b',
  sh: '#991b2b',
  base: '#dc2626',
  hi: '#f87171',
  spec: '#fecaca'
};

const CAP_BLACK_RAMP: Ramp4 = {
  deep: '#0f131b',
  sh: '#1e2430',
  base: '#333d4f',
  hi: '#56647d',
  spec: '#94a3b8'
};

const BEANIE_TEAL_RAMP: Ramp4 = {
  deep: '#0a3330',
  sh: '#0f5c57',
  base: '#0d9488',
  hi: '#2dd4bf',
  spec: '#99f6e4'
};

const BEANIE_CUFF_RAMP: Ramp4 = {
  deep: '#082624',
  sh: '#0d4743',
  base: '#115e59',
  hi: '#14b8a6'
};

const BUCKLE_SILVER: Ramp4 = {
  deep: '#334155',
  sh: '#64748b',
  base: '#cbd5e1',
  hi: '#f8fafc',
  spec: '#ffffff'
};

const SOLE_RAMP: Ramp4 = {
  deep: '#64748b',
  sh: '#94a3b8',
  base: '#f1f5f9',
  hi: '#ffffff'
};

export function onHeroSheetsReady(cb: () => void): () => void {
  cb();
  return () => {};
}

export function areHeroSheetsReady(_dir: HeroDir8): boolean {
  return true;
}

/** Normalizes any movement vector strictly into the 4 crisp cardinal directions. */
export function dir4FromVector(dx: number, dy: number, fallback: HeroDir4): HeroDir4 {
  const mag = Math.hypot(dx, dy);
  if (mag < 1e-4) return fallback;
  if (Math.abs(dx) * 1.05 >= Math.abs(dy)) {
    return dx < 0 ? 'west' : 'east';
  }
  return dy < 0 ? 'north' : 'south';
}

export function toDir4(dir: HeroDir8): HeroDir4 {
  if (dir === 'north') return 'north';
  if (dir === 'south') return 'south';
  if (dir === 'west' || dir === 'south-west' || dir === 'north-west') return 'west';
  return 'east';
}

export function dir8FromVector(dx: number, dy: number, fallback: HeroDir8): HeroDir8 {
  return dir4FromVector(dx, dy, toDir4(fallback));
}

// ---- Integer-locked single-pass SEGA pixel primitives ----

/**
 * Evaluates distance ratio to a single bone segment (returns <=1 inside, plus shading normal).
 */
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

/**
 * Draws a SEAMLESS single-pass two-bone limb (hip->knee->ankle or shoulder->elbow->hand).
 * Zero inner ink seam across the knee/elbow — pure smooth SEGA Mega Drive silhouette!
 */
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
  ink?: string,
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

  const lightX = -0.38;
  const lightY = -0.62;

  for (let py = minY; py <= maxY; py++) {
    for (let px = minX; px <= maxX; px++) {
      const a = segDist(px, py, x0, y0, x1, y1, r0, r1);
      const b = segDist(px, py, x1, y1, x2, y2, r1, r2);
      if (!a.inside && !b.inside) continue;

      if (
        ink &&
        (!isInside(px - 1, py) ||
          !isInside(px + 1, py) ||
          !isInside(px, py - 1) ||
          !isInside(px, py + 1))
      ) {
        pb.set(px, py, ink);
        continue;
      }

      // Use whichever segment is deeper inside for smooth shading across the joint!
      const useB = b.inside && (!a.inside || b.d < a.d);
      const nx = useB ? b.nx : a.nx;
      const ny = useB ? b.ny : a.ny;

      // Optional cuff wrapping seamlessly around the end of the forearm / shin
      let activeRamp = ramp;
      if (cuffRamp && useB && lenSq2 > 1e-4) {
        const t2 = ((px - x1) * dx2 + (py - y1) * dy2) / lenSq2;
        if (t2 >= cuffStartT) {
          activeRamp = cuffRamp;
        }
      }

      const l = nx * lightX + ny * lightY;
      let col = activeRamp.base;
      if (activeRamp.spec && l > 0.65) col = activeRamp.spec;
      else if (l > 0.24) col = activeRamp.hi;
      else if (l < -0.45) col = activeRamp.deep;
      else if (l < -0.15) col = activeRamp.sh;
      pb.set(px, py, col);
    }
  }
}

/** Single-segment crisp cel-shaded capsule (for straps). */
function drawStrapCapsule(
  pb: PixelBuffer64,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r: number,
  ramp: Ramp4,
  ink: string
) {
  const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
  const maxX = Math.min(63, Math.ceil(Math.max(x0, x1) + r + 1));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
  const maxY = Math.min(63, Math.ceil(Math.max(y0, y1) + r + 1));
  const inside = (px: number, py: number) => segDist(px, py, x0, y0, x1, y1, r, r).inside;
  for (let py = minY; py <= maxY; py++) {
    for (let px = minX; px <= maxX; px++) {
      if (!inside(px, py)) continue;
      if (!inside(px - 1, py) || !inside(px + 1, py) || !inside(px, py - 1) || !inside(px, py + 1)) {
        pb.set(px, py, ink);
      } else {
        pb.set(px, py, ramp.base);
      }
    }
  }
}

// ---- Hand-crafted integer-pixel SEGA sneakers (4 crisp poses, ZERO float rotation!) ----

type SideShoePose = 'flat' | 'heel_strike' | 'push_off' | 'passing';

function drawSideShoe(
  pb: PixelBuffer64,
  ax: number,
  ay: number,
  pose: SideShoePose,
  upper: Ramp4,
  cuff: Ramp4,
  accent: string | undefined,
  ink: string
) {
  const x = Math.round(ax);
  const y = Math.round(ay);

  if (pose === 'heel_strike') {
    // Crisp tilted toe-up sneaker (rounded heel lands, toe clearly raised!)
    pb.roundRect(x - 3, y - 3, 6, 4, 1, cuff, ink);
    pb.roundRect(x - 4, y, 8, 4, 2, upper, ink);
    pb.roundRect(x + 2, y - 2, 4, 4, 1, upper, ink); // raised toe cap
    // Angled crisp white midsole
    pb.rect(x - 3, y + 3, 4, 2, SOLE_RAMP.base);
    pb.rect(x + 1, y + 2, 3, 2, SOLE_RAMP.base);
    pb.rect(x + 4, y + 1, 2, 1, SOLE_RAMP.base);
    pb.rect(x - 3, y + 4, 4, 1, SOLE_RAMP.sh);
    pb.set(x + 3, y - 1, upper.spec ?? upper.hi);
    pb.set(x + 1, y, '#f8fafc'); // lace
    if (accent) pb.rect(x, y + 1, 2, 1, accent);
    return;
  }

  if (pose === 'push_off') {
    // Heel lifted HIGH, ball/toe planted solidly on ground line!
    pb.roundRect(x - 3, y - 3, 6, 4, 1, cuff, ink);
    pb.roundRect(x - 4, y - 1, 6, 4, 1, upper, ink); // lifted heel
    pb.roundRect(x, y + 1, 6, 4, 2, upper, ink); // planted toe
    // Crisp sloped white rubber midsole + underside tread visible at heel!
    pb.rect(x - 3, y + 2, 3, 1, SOLE_RAMP.base);
    pb.rect(x - 3, y + 3, 2, 1, SOLE_RAMP.sh);
    pb.rect(x, y + 4, 5, 2, SOLE_RAMP.base);
    pb.rect(x, y + 5, 5, 1, SOLE_RAMP.sh);
    pb.set(x + 2, y + 2, upper.hi);
    pb.set(x, y, '#f8fafc');
    if (accent) pb.rect(x + 1, y + 3, 2, 1, accent);
    return;
  }

  if (pose === 'passing') {
    // Slightly tucked mid-air dangling sneaker
    pb.roundRect(x - 3, y - 3, 6, 4, 1, cuff, ink);
    pb.roundRect(x - 3, y, 7, 4, 2, upper, ink);
    pb.roundRect(x + 1, y + 1, 4, 4, 1, upper, ink);
    pb.rect(x - 2, y + 3, 4, 2, SOLE_RAMP.sh);
    pb.rect(x + 2, y + 4, 3, 1, SOLE_RAMP.base);
    pb.set(x + 2, y + 1, upper.hi);
    pb.set(x, y + 1, '#f8fafc');
    return;
  }

  // 'flat' — crisp grounded chunky sneaker!
  pb.roundRect(x - 3, y - 3, 6, 4, 1, cuff, ink);
  pb.roundRect(x - 4, y, 10, 4, 2, upper, ink);
  pb.rect(x - 3, y + 3, 8, 2, SOLE_RAMP.base);
  pb.rect(x - 3, y + 4, 8, 1, SOLE_RAMP.sh);
  pb.rect(x + 2, y + 1, 2, 1, upper.hi);
  pb.set(x + 3, y + 1, upper.spec ?? '#ffffff');
  pb.rect(x, y, 2, 1, '#f8fafc'); // laces
  if (accent) pb.rect(x, y + 2, 2, 1, accent);
}

type FBShoePose = 'flat' | 'heel_up' | 'toe_up' | 'passing';

function drawFBShoe(
  pb: PixelBuffer64,
  ax: number,
  ay: number,
  pose: FBShoePose,
  facing: 'south' | 'north',
  upper: Ramp4,
  cuff: Ramp4,
  accent: string | undefined,
  ink: string
) {
  const cx = Math.round(ax);
  const y = Math.round(ay);

  pb.roundRect(cx - 3, y - 2, 6, 3, 1, cuff, ink);

  if (facing === 'north' && (pose === 'heel_up' || pose === 'passing')) {
    // Classic 16-bit walk-away detail: clean rubber sole facing camera!
    const sh = pose === 'heel_up' ? 4 : 3;
    pb.roundRect(cx - 4, y, 8, sh + 2, 2, upper, ink);
    pb.roundRect(cx - 3, y + 2, 6, sh, 1, SOLE_RAMP, ink);
    pb.rect(cx - 2, y + 3, 4, 1, '#475569');
    if (pose === 'heel_up') pb.rect(cx - 1, y + 5, 2, 1, '#64748b');
    return;
  }

  if (facing === 'south' && pose === 'toe_up') {
    pb.roundRect(cx - 4, y, 8, 4, 2, upper, ink);
    pb.rect(cx - 3, y + 3, 6, 2, SOLE_RAMP.base);
    pb.rect(cx - 3, y + 4, 6, 1, SOLE_RAMP.sh);
    pb.rect(cx - 2, y + 1, 2, 1, upper.hi);
    if (accent) pb.rect(cx + 1, y + 2, 2, 1, accent);
    return;
  }

  if (pose === 'passing') {
    pb.roundRect(cx - 3, y, 7, 4, 2, upper, ink);
    pb.rect(cx - 2, y + 3, 5, 1, SOLE_RAMP.sh);
    pb.set(cx - 1, y + 1, upper.hi);
    return;
  }

  // Flat grounded sneaker
  pb.roundRect(cx - 4, y, 8, 4, 2, upper, ink);
  pb.rect(cx - 3, y + 3, 6, 2, SOLE_RAMP.base);
  pb.rect(cx - 3, y + 4, 6, 1, SOLE_RAMP.sh);
  pb.rect(cx - 2, y + 1, 2, 1, upper.hi);
  if (accent && facing === 'south') pb.rect(cx + 1, y + 2, 2, 1, accent);
}

/** Clean integer-snapped fingerless glove attached firmly at wrist. */
function drawGlovedHand(
  pb: PixelBuffer64,
  wx: number,
  wy: number,
  skin: Ramp4,
  glove: Ramp4,
  ink: string
) {
  const x = Math.round(wx);
  const y = Math.round(wy);
  pb.roundRect(x - 3, y - 2, 6, 5, 2, glove, ink);
  pb.rect(x - 1, y + 1, 3, 2, skin.base);
  pb.set(x, y + 1, skin.hi);
  pb.set(x - 1, y - 1, glove.spec ?? '#94a3b8');
}

// ---- Palettes ----

interface HeroPalettes {
  skin: Ramp4;
  hair: Ramp4;
  jacket: Ramp4;
  pants: Ramp4;
  bag: Ramp4;
  shoeUp: Ramp4;
  shoeCuff: Ramp4;
  hatCrown: Ramp4;
  hatBand: Ramp4;
}

const BERET_RAMP_FALLBACK: Ramp4 = {
  deep: '#4c0519',
  sh: '#881337',
  base: '#be123c',
  hi: '#fb7185',
  spec: '#fecdd3'
};

const STRAW_RAMP: Ramp4 = {
  deep: '#78350f',
  sh: '#b45309',
  base: '#eab308',
  hi: '#fde047',
  spec: '#fef9c3'
};

const GOLD_JEWEL_RAMP: Ramp4 = {
  deep: '#78350f',
  sh: '#b45309',
  base: '#facc15',
  hi: '#fef08a',
  spec: '#ffffff'
};

const SOCK_WHITE_RAMP: Ramp4 = {
  deep: '#94a3b8',
  sh: '#cbd5e1',
  base: '#f1f5f9',
  hi: '#ffffff',
  spec: '#ffffff'
};

function buildPalettes(app: PlayerAppearance): HeroPalettes {
  const isFemale = app.gender === 'lány';
  const skin = rampFromHex(app.skinTone, 1.0);
  const hair = rampFromHex(app.hairColor, 1.0);
  const jacket = rampFromHex(app.jacketColor, 1.04);
  const pants = rampFromHex(app.pantsColor, 0.96);
  const bag = rampFromHex(app.bagColor || (isFemale ? '#e879a8' : '#3b82f6'), 1.06);
  const hatCrown =
    app.hatStyle === 'cap_black'
      ? CAP_BLACK_RAMP
      : app.hatStyle === 'beanie'
      ? BEANIE_TEAL_RAMP
      : app.hatStyle === 'hood'
      ? jacket
      : app.hatStyle === 'sunhat'
      ? STRAW_RAMP
      : app.hatStyle === 'beret'
      ? (isFemale ? jacket : BERET_RAMP_FALLBACK)
      : app.hatStyle === 'bow' || app.hatStyle === 'headband'
      ? bag
      : CAP_RED_RAMP;
  const hatBand =
    app.hatStyle === 'cap_black'
      ? { deep: '#111622', sh: '#242c3d', base: '#3d4a63', hi: '#64748b' }
      : app.hatStyle === 'beanie'
      ? BEANIE_CUFF_RAMP
      : app.hatStyle === 'hood'
      ? { deep: jacket.deep, sh: jacket.deep, base: jacket.sh, hi: jacket.base }
      : app.hatStyle === 'sunhat'
      ? jacket
      : app.hatStyle === 'beret'
      ? { deep: hatCrown.deep, sh: hatCrown.deep, base: hatCrown.sh, hi: hatCrown.base }
      : app.hatStyle === 'bow' || app.hatStyle === 'headband'
      ? { deep: bag.deep, sh: bag.sh, base: bag.hi, hi: bag.spec ?? bag.hi }
      : CAP_BAND;
  return {
    skin,
    hair,
    jacket,
    pants,
    bag,
    shoeUp: isFemale ? jacket : pants,
    shoeCuff: isFemale ? SOCK_WHITE_RAMP : jacket,
    hatCrown,
    hatBand
  };
}

// ---- PURE INTEGER SEGA 8-Frame Walk Cycle Tables (ZERO sub-pixel jitter!) ----

interface SideKey {
  hipY: number;
  chestDy: number; // relative to hipY (-14 default)
  leanX: number;
  packDx: number;
  packDy: number;
  hairDx: number;
  hairDy: number;
  shadowRx: number;
  nKnee: [number, number];
  nAnkle: [number, number];
  nShoe: SideShoePose;
  fKnee: [number, number];
  fAnkle: [number, number];
  fShoe: SideShoePose;
  nElbow: [number, number];
  nHand: [number, number];
  fElbow: [number, number];
  fHand: [number, number];
}

const SIDE_WALK_KEYS: SideKey[] = [
  // 0: CONTACT (Near heel strike forward, Far toe push-off)
  {
    hipY: 40, chestDy: -14, leanX: 1, packDx: 0, packDy: 0, hairDx: -1, hairDy: 0, shadowRx: 13,
    nKnee: [4, 7], nAnkle: [7, 15], nShoe: 'heel_strike',
    fKnee: [-2, 7], fAnkle: [-6, 14], fShoe: 'push_off',
    nElbow: [-3, 5], nHand: [-2, 10],
    fElbow: [3, 4], fHand: [6, 8]
  },
  // 1: DOWN (lowest point, knee absorbs weight, rear foot pushes off)
  {
    hipY: 41, chestDy: -14, leanX: 1, packDx: -1, packDy: -1, hairDx: -1, hairDy: -1, shadowRx: 12,
    nKnee: [4, 7], nAnkle: [4, 14], nShoe: 'flat',
    fKnee: [-3, 7], fAnkle: [-7, 12], fShoe: 'push_off',
    nElbow: [-4, 5], nHand: [-4, 9],
    fElbow: [4, 4], fHand: [7, 7]
  },
  // 2: PASSING (near stance leg straight & locked, far knee swings cleanly past)
  {
    hipY: 40, chestDy: -14, leanX: 0, packDx: 0, packDy: 0, hairDx: 0, hairDy: 0, shadowRx: 11,
    nKnee: [1, 8], nAnkle: [0, 15], nShoe: 'flat',
    fKnee: [3, 6], fAnkle: [-2, 12], fShoe: 'passing',
    nElbow: [-1, 5], nHand: [1, 10],
    fElbow: [1, 5], fHand: [2, 10]
  },
  // 3: UP / PUSH-OFF (highest point, near foot pushes off ball, far leg reaches)
  {
    hipY: 39, chestDy: -14, leanX: 1, packDx: -1, packDy: 1, hairDx: -1, hairDy: 1, shadowRx: 12,
    nKnee: [-1, 8], nAnkle: [-4, 15], nShoe: 'push_off',
    fKnee: [5, 6], fAnkle: [6, 13], fShoe: 'passing',
    nElbow: [3, 4], nHand: [6, 8],
    fElbow: [-3, 5], fHand: [-2, 10]
  },
  // 4: CONTACT (mirror phase: Far heel strike, Near push-off)
  {
    hipY: 40, chestDy: -14, leanX: 1, packDx: 0, packDy: 0, hairDx: -1, hairDy: 0, shadowRx: 13,
    fKnee: [4, 7], fAnkle: [7, 15], fShoe: 'heel_strike',
    nKnee: [-2, 7], nAnkle: [-6, 14], nShoe: 'push_off',
    fElbow: [-3, 5], fHand: [-2, 10],
    nElbow: [3, 4], nHand: [6, 8]
  },
  // 5: DOWN (mirror)
  {
    hipY: 41, chestDy: -14, leanX: 1, packDx: -1, packDy: -1, hairDx: -1, hairDy: -1, shadowRx: 12,
    fKnee: [4, 7], fAnkle: [4, 14], fShoe: 'flat',
    nKnee: [-3, 7], nAnkle: [-7, 12], nShoe: 'push_off',
    fElbow: [-4, 5], fHand: [-4, 9],
    nElbow: [4, 4], nHand: [7, 7]
  },
  // 6: PASSING (mirror)
  {
    hipY: 40, chestDy: -14, leanX: 0, packDx: 0, packDy: 0, hairDx: 0, hairDy: 0, shadowRx: 11,
    fKnee: [1, 8], fAnkle: [0, 15], fShoe: 'flat',
    nKnee: [3, 6], nAnkle: [-2, 12], nShoe: 'passing',
    fElbow: [-1, 5], fHand: [1, 10],
    nElbow: [1, 5], nHand: [2, 10]
  },
  // 7: UP / PUSH-OFF (mirror)
  {
    hipY: 39, chestDy: -14, leanX: 1, packDx: -1, packDy: 1, hairDx: -1, hairDy: 1, shadowRx: 12,
    fKnee: [-1, 8], fAnkle: [-4, 15], fShoe: 'push_off',
    nKnee: [5, 6], nAnkle: [6, 13], nShoe: 'passing',
    fElbow: [3, 4], fHand: [6, 8],
    nElbow: [-3, 5], nHand: [-2, 10]
  }
];

interface FBKey {
  hipY: number;
  swayX: number; // clean whole-integer hip shift (-1, 0, +1)
  twist: number; // clean whole-integer shoulder shift (-1, 0, +1)
  packDx: number;
  packDy: number;
  hairDy: number;
  shadowRx: number;
  lAnkleDy: number;
  lKneeDx: number;
  lShoe: FBShoePose;
  lDepth: -1 | 0 | 1;
  rAnkleDy: number;
  rKneeDx: number;
  rShoe: FBShoePose;
  rDepth: -1 | 0 | 1;
  lArmDy: number;
  rArmDy: number;
  lArmDepth: -1 | 0 | 1;
  rArmDepth: -1 | 0 | 1;
}

const FB_WALK_KEYS: FBKey[] = [
  // 0: Contact (L forward, R back)
  {
    hipY: 40, swayX: -1, twist: 1, packDx: 0, packDy: 0, hairDy: 0, shadowRx: 14,
    lAnkleDy: 15, lKneeDx: -1, lShoe: 'toe_up', lDepth: 1,
    rAnkleDy: 14, rKneeDx: 0, rShoe: 'heel_up', rDepth: -1,
    lArmDy: -2, rArmDy: 2, lArmDepth: -1, rArmDepth: 1
  },
  // 1: Down (L absorbs)
  {
    hipY: 41, swayX: -1, twist: 1, packDx: 1, packDy: -1, hairDy: -1, shadowRx: 14,
    lAnkleDy: 14, lKneeDx: -1, lShoe: 'flat', lDepth: 1,
    rAnkleDy: 12, rKneeDx: 1, rShoe: 'heel_up', rDepth: -1,
    lArmDy: -2, rArmDy: 2, lArmDepth: -1, rArmDepth: 1
  },
  // 2: Passing (L planted, R swings past)
  {
    hipY: 40, swayX: -1, twist: 0, packDx: 0, packDy: 0, hairDy: 0, shadowRx: 12,
    lAnkleDy: 15, lKneeDx: 0, lShoe: 'flat', lDepth: 0,
    rAnkleDy: 12, rKneeDx: 1, rShoe: 'passing', rDepth: 1,
    lArmDy: 0, rArmDy: 0, lArmDepth: 0, rArmDepth: 0
  },
  // 3: Up / Push-off
  {
    hipY: 39, swayX: 0, twist: -1, packDx: 0, packDy: 1, hairDy: 1, shadowRx: 13,
    lAnkleDy: 15, lKneeDx: 0, lShoe: 'heel_up', lDepth: -1,
    rAnkleDy: 14, rKneeDx: 1, rShoe: 'passing', rDepth: 1,
    lArmDy: 2, rArmDy: -2, lArmDepth: 1, rArmDepth: -1
  },
  // 4: Contact (R forward, L back)
  {
    hipY: 40, swayX: 1, twist: -1, packDx: 0, packDy: 0, hairDy: 0, shadowRx: 14,
    rAnkleDy: 15, rKneeDx: 1, rShoe: 'toe_up', rDepth: 1,
    lAnkleDy: 14, lKneeDx: 0, lShoe: 'heel_up', lDepth: -1,
    rArmDy: -2, lArmDy: 2, rArmDepth: -1, lArmDepth: 1
  },
  // 5: Down (R absorbs)
  {
    hipY: 41, swayX: 1, twist: -1, packDx: -1, packDy: -1, hairDy: -1, shadowRx: 14,
    rAnkleDy: 14, rKneeDx: 1, rShoe: 'flat', rDepth: 1,
    lAnkleDy: 12, lKneeDx: -1, lShoe: 'heel_up', lDepth: -1,
    rArmDy: -2, lArmDy: 2, rArmDepth: -1, lArmDepth: 1
  },
  // 6: Passing (R planted, L swings past)
  {
    hipY: 40, swayX: 1, twist: 0, packDx: 0, packDy: 0, hairDy: 0, shadowRx: 12,
    rAnkleDy: 15, rKneeDx: 0, rShoe: 'flat', rDepth: 0,
    lAnkleDy: 12, lKneeDx: -1, lShoe: 'passing', lDepth: 1,
    rArmDy: 0, lArmDy: 0, rArmDepth: 0, lArmDepth: 0
  },
  // 7: Up / Push-off
  {
    hipY: 39, swayX: 0, twist: 1, packDx: 0, packDy: 1, hairDy: 1, shadowRx: 13,
    rAnkleDy: 15, rKneeDx: 0, rShoe: 'heel_up', rDepth: -1,
    lAnkleDy: 14, lKneeDx: -1, lShoe: 'passing', lDepth: 1,
    rArmDy: 2, lArmDy: -2, rArmDepth: 1, lArmDepth: -1
  }
];

// ---- Single Customizable Backpack Renderer (5 distinct styles, integer-locked!) ----

function drawSingleBag(
  pb: PixelBuffer64,
  style: NonNullable<PlayerAppearance['bagStyle']>,
  bagRamp: Ramp4,
  cxIn: number,
  cyIn: number,
  mode: 'back' | 'side' | 'front'
) {
  if (style === 'none') return;
  const cx = Math.round(cxIn);
  const cy = Math.round(cyIn);

  if (mode === 'front') {
    if (style === 'purse') {
      drawStrapCapsule(pb, cx - 5, cy - 6, cx + 5, cy + 7, 1.0, GOLD_JEWEL_RAMP, INK);
      pb.roundRect(cx + 5, cy + 6, 6, 5, 2, bagRamp, INK);
      pb.set(cx + 7, cy + 8, '#fef08a');
      return;
    }
    if (style === 'tote') {
      pb.rect(cx + 4, cy - 5, 2, 10, bagRamp.sh);
      pb.roundRect(cx + 5, cy + 4, 5, 8, 1, bagRamp, INK);
      pb.rect(cx + 6, cy + 6, 3, 2, bagRamp.hi);
      return;
    }
    if (style === 'mini_backpack') {
      pb.rect(cx - 5, cy - 6, 2, 11, bagRamp.hi);
      pb.rect(cx + 3, cy - 6, 2, 11, bagRamp.hi);
      pb.roundRect(cx - 9, cy - 2, 2, 6, 1, farRamp(bagRamp), INK);
      pb.roundRect(cx + 7, cy - 2, 2, 6, 1, farRamp(bagRamp), INK);
      return;
    }
    if (style === 'satchel') {
      drawStrapCapsule(pb, cx - 5, cy - 6, cx + 6, cy + 7, 1.2, STRAP_BROWN, INK);
      pb.roundRect(cx + 6, cy + 6, 5, 6, 1, bagRamp, INK);
      return;
    }
    if (style === 'sport') {
      pb.rect(cx - 6, cy - 6, 2, 11, '#cbd5e1');
      pb.rect(cx + 4, cy - 6, 2, 11, '#cbd5e1');
      return;
    }
    const strapCol = style === 'tactical' ? '#334155' : STRAP_BROWN.base;
    pb.rect(cx - 6, cy - 6, 2, 12, strapCol);
    pb.rect(cx + 4, cy - 6, 2, 12, strapCol);
    if (style === 'tactical') {
      pb.rect(cx - 6, cy - 1, 12, 2, '#1e293b');
      pb.rect(cx - 1, cy - 1, 2, 2, BUCKLE_SILVER.base);
    }
    if (style === 'classic' || style === 'tactical') {
      pb.roundRect(cx - 11, cy - 4, 3, 9, 1, farRamp(bagRamp), INK);
      pb.roundRect(cx + 8, cy - 4, 3, 9, 1, farRamp(bagRamp), INK);
    }
    return;
  }

  if (mode === 'back') {
    if (style === 'purse') {
      drawStrapCapsule(pb, cx - 5, cy - 7, cx + 5, cy + 6, 1.0, GOLD_JEWEL_RAMP, INK);
      pb.roundRect(cx - 1, cy + 3, 10, 7, 2, bagRamp, INK);
      pb.roundRect(cx, cy + 3, 8, 3, 1, { ...bagRamp, base: bagRamp.hi }, INK);
      pb.set(cx + 3, cy + 6, '#fef08a');
      return;
    }
    if (style === 'tote') {
      pb.rect(cx + 3, cy - 6, 2, 9, bagRamp.sh);
      pb.roundRect(cx - 2, cy + 1, 11, 11, 2, bagRamp, INK);
      pb.rect(cx, cy + 4, 7, 1, bagRamp.hi);
      pb.rect(cx + 1, cy + 6, 5, 4, bagRamp.sh);
      return;
    }
    if (style === 'mini_backpack') {
      pb.rect(cx - 4, cy - 6, 2, 7, bagRamp.hi);
      pb.rect(cx + 2, cy - 6, 2, 7, bagRamp.hi);
      pb.roundRect(cx - 5, cy - 4, 11, 11, 4, bagRamp, INK);
      pb.roundRect(cx - 4, cy + 1, 9, 5, 2, farRamp(bagRamp), INK);
      pb.rect(cx - 2, cy - 2, 4, 1, '#fef08a');
      pb.set(cx, cy + 3, '#fef08a');
      pb.set(cx - 3, cy - 2, bagRamp.spec ?? '#ffffff');
      return;
    }
    if (style === 'satchel') {
      drawStrapCapsule(pb, cx - 6, cy - 7, cx + 5, cy + 6, 1.2, STRAP_BROWN, INK);
      pb.roundRect(cx - 4, cy + 2, 13, 9, 2, bagRamp, INK);
      pb.roundRect(cx - 3, cy + 2, 11, 4, 1, { ...bagRamp, base: bagRamp.hi }, INK);
      pb.rect(cx + 1, cy + 5, 3, 2, BUCKLE_SILVER.base);
      return;
    }
    if (style === 'sport') {
      pb.rect(cx - 6, cy - 7, 2, 9, '#e2e8f0');
      pb.rect(cx + 4, cy - 7, 2, 9, '#e2e8f0');
      pb.roundRect(cx - 6, cy - 5, 13, 14, 3, bagRamp, INK);
      pb.rect(cx - 4, cy - 4, 9, 1, '#f8fafc');
      for (let i = 0; i < 5; i++) {
        pb.rect(cx - 4 + i, cy + 3 - Math.round(i * 0.6), 2, 2, '#f8fafc');
      }
      pb.set(cx - 3, cy - 2, bagRamp.spec ?? '#ffffff');
      return;
    }
    if (style === 'tactical') {
      pb.rect(cx - 6, cy - 7, 2, 8, '#334155');
      pb.rect(cx + 4, cy - 7, 2, 8, '#334155');
      pb.roundRect(cx - 8, cy - 6, 16, 15, 2, bagRamp, INK);
      pb.roundRect(cx + 7, cy + 1, 3, 6, 1, farRamp(bagRamp), INK);
      pb.rect(cx - 6, cy - 1, 12, 1, bagRamp.deep);
      pb.rect(cx - 6, cy + 2, 12, 1, bagRamp.deep);
      pb.rect(cx - 6, cy + 5, 12, 1, bagRamp.deep);
      pb.rect(cx - 5, cy - 6, 2, 7, '#1e293b');
      pb.rect(cx + 3, cy - 6, 2, 7, '#1e293b');
      pb.rect(cx - 2, cy - 4, 4, 2, '#facc15');
      return;
    }
    // 'classic' single centered sculpted backpack
    pb.rect(cx - 6, cy - 7, 2, 8, STRAP_BROWN.base);
    pb.rect(cx + 4, cy - 7, 2, 8, STRAP_BROWN.base);
    pb.roundRect(cx - 7, cy - 6, 15, 15, 3, bagRamp, INK);
    pb.roundRect(cx - 7, cy - 6, 14, 6, 2, { ...bagRamp, base: bagRamp.hi }, INK);
    pb.roundRect(cx - 5, cy + 2, 10, 6, 1, farRamp(bagRamp), INK);
    pb.rect(cx - 4, cy - 5, 2, 6, STRAP_BROWN.base);
    pb.rect(cx + 3, cy - 5, 2, 6, STRAP_BROWN.base);
    pb.rect(cx - 4, cy, 2, 2, '#f59e0b');
    pb.rect(cx + 3, cy, 2, 2, '#f59e0b');
    pb.set(cx - 5, cy - 4, bagRamp.spec ?? '#ffffff');
    return;
  }

  // Side view ('east' canonical)
  if (style === 'purse') {
    pb.roundRect(cx - 3, cy + 3, 7, 7, 2, bagRamp, INK);
    pb.roundRect(cx - 3, cy + 3, 6, 3, 1, { ...bagRamp, base: bagRamp.hi }, INK);
    pb.set(cx, cy + 6, '#fef08a');
    return;
  }
  if (style === 'tote') {
    pb.roundRect(cx - 4, cy + 1, 7, 10, 1, bagRamp, INK);
    pb.rect(cx - 3, cy + 4, 5, 1, bagRamp.hi);
    return;
  }
  if (style === 'mini_backpack') {
    pb.roundRect(cx - 4, cy - 4, 7, 10, 3, bagRamp, INK);
    pb.roundRect(cx - 6, cy + 1, 4, 5, 1, farRamp(bagRamp), INK);
    pb.set(cx - 3, cy - 2, bagRamp.spec ?? '#ffffff');
    pb.set(cx - 4, cy + 2, '#fef08a');
    return;
  }
  if (style === 'satchel') {
    pb.roundRect(cx - 4, cy + 2, 8, 9, 2, bagRamp, INK);
    pb.roundRect(cx - 4, cy + 2, 7, 4, 1, { ...bagRamp, base: bagRamp.hi }, INK);
    pb.rect(cx - 1, cy + 5, 2, 2, BUCKLE_SILVER.base);
    return;
  }
  if (style === 'sport') {
    pb.roundRect(cx - 5, cy - 5, 7, 13, 2, bagRamp, INK);
    pb.rect(cx - 4, cy + 1, 5, 2, '#f8fafc');
    pb.set(cx - 3, cy - 3, bagRamp.spec ?? '#ffffff');
    return;
  }
  if (style === 'tactical') {
    pb.roundRect(cx - 7, cy - 6, 9, 15, 2, bagRamp, INK);
    pb.rect(cx - 6, cy - 1, 7, 1, bagRamp.deep);
    pb.rect(cx - 6, cy + 2, 7, 1, bagRamp.deep);
    pb.roundRect(cx - 8, cy + 1, 3, 6, 1, farRamp(bagRamp), INK);
    pb.rect(cx - 5, cy - 4, 3, 2, '#facc15');
    return;
  }
  pb.roundRect(cx - 6, cy - 6, 9, 14, 3, bagRamp, INK);
  pb.roundRect(cx - 6, cy - 6, 8, 6, 2, { ...bagRamp, base: bagRamp.hi }, INK);
  pb.roundRect(cx - 8, cy + 2, 4, 5, 1, farRamp(bagRamp), INK);
  pb.rect(cx - 4, cy - 1, 2, 2, '#f59e0b');
  pb.set(cx - 5, cy - 4, bagRamp.spec ?? '#ffffff');
}

// ---- Main 4-Direction Integer-Locked SEGA Character Renderer ----

function renderHeroFrame(
  ctx: CanvasRenderingContext2D,
  app: PlayerAppearance,
  canonical: 'south' | 'north' | 'east',
  frameIdx: number, // Walk: 0..7 | Idle: 0 (upright), 1 (calm +1px exhale), 2 (upright blink)
  isMoving: boolean
) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, SIZE, SIZE);

  const isFemale = app.gender === 'lány';
  const bottomStyle = app.bottomStyle || (isFemale ? 'pleated_skirt' : 'pants');
  const effectiveHair: PlayerAppearance['hairStyle'] = isFemale
    ? app.hairStyle === 'bald' || app.hairStyle === 'messy'
      ? 'wavy'
      : app.hairStyle === 'short'
      ? 'bob'
      : app.hairStyle
    : app.hairStyle;
  const bagStyle = app.bagStyle || (isFemale ? 'mini_backpack' : 'classic');
  const hasMakeup = isFemale && Boolean(app.hasMakeup);
  const hasEarrings = isFemale && Boolean(app.hasEarrings);
  const showBeard = !isFemale && app.hasBeard;

  const pb = new PixelBuffer64(ctx);
  const p = buildPalettes(app);
  const farPants = farRamp(p.pants);
  const farJacket = farRamp(p.jacket);
  const farShoeUp = farRamp(p.shoeUp);
  const farShoeCuff = farRamp(p.shoeCuff);
  const farSkin = farRamp(p.skin);

  // Classic SEGA idle: ROCK-SOLID feet/legs, cohesive rigid upper-body +1px exhale!
  const idleExhaleY = !isMoving && frameIdx === 1 ? 1 : 0;
  const blink = !isMoving && frameIdx === 2;

  const expr = app.expression || 'gentle';

  // Shared Studio Ghibli eye renderer used for BOTH front and side views so every expression matches 1:1 from all angles!
  const drawGhibliEye = (ex: number, y: number, variant: 'left' | 'right' | 'side') => {
    const isLeft = variant === 'left';
    const isSide = variant === 'side';
    const scleraBack = isLeft || isSide; // back/outer sclera on left edge for left & side-right views
    const browCol = effectiveHair === 'bald' ? p.skin.deep : p.hair.sh;
    const drawLashes = (lidY = y - 1) => {
      if (!isFemale) return;
      const lashX = isLeft ? ex - 1 : ex + 4;
      pb.set(lashX, lidY, '#140e14');
      pb.set(lashX, lidY - 1, hasMakeup ? '#140e14' : '#2e1f2a', hasMakeup ? 255 : 170);
      if (hasMakeup) {
        pb.rect(ex, lidY, 4, 1, '#140e14');
      }
    };

    // Brows tuned per expression (side brow sits 1px lower on smug/surprised/gentle only where hair curves lower)
    if (expr === 'determined') {
      pb.rect(isLeft || isSide ? ex : ex + 1, y - 2, 2, 1, browCol);
      pb.set(isLeft || isSide ? ex + 2 : ex, y - 1, browCol);
    } else if (expr === 'sleepy') {
      pb.rect(ex, y - 1, 3, 1, browCol);
    } else if (expr === 'happy') {
      pb.rect(ex + 1, y - 2, 2, 1, browCol);
      pb.set(isLeft ? ex : ex + 3, y - 1, browCol);
    } else if (expr === 'smug') {
      if (isLeft) {
        pb.rect(ex, y - 3, 2, 1, browCol);
        pb.set(ex + 2, y - 2, browCol);
      } else {
        pb.rect(ex + 1, y - 2, 3, 1, browCol);
      }
    } else if (expr === 'surprised') {
      pb.rect(ex + 1, y - 3, 2, 1, browCol);
      pb.set(isLeft ? ex : ex + 3, y - 2, browCol);
    } else {
      // gentle: soft gently arched eyebrow
      pb.rect(ex, y - 2, 3, 1, browCol);
    }

    if (expr === 'happy') {
      // Joyful curved upturned smiling eyes
      pb.set(ex, y + 1, '#2b2024');
      pb.rect(ex + 1, y, 2, 1, '#1e171c');
      pb.set(ex + 3, y + 1, '#2b2024');
      pb.set(ex + 1, y + 1, '#3b2b2c', 110);
      pb.set(ex + 2, y + 1, '#3b2b2c', 110);
      drawLashes(y);
      return;
    }

    if (blink) {
      // Gentle curved resting blink
      pb.set(ex, y + 1, '#2b2024');
      pb.rect(ex + 1, y + 2, 2, 1, '#2b2024');
      pb.set(ex + 3, y + 1, '#2b2024');
      if (isFemale) {
        pb.set(isLeft ? ex - 1 : ex + 4, y + 1, '#140e14');
      }
      return;
    }

    if (expr === 'sleepy') {
      // Cozy half-lidded Ghibli gaze (heavy lid, slim dark eye)
      pb.rect(ex, y, 4, 1, '#1e171c');
      pb.set(scleraBack ? ex : ex + 3, y + 1, '#f5efe6');
      pb.rect(scleraBack ? ex + 1 : ex, y + 1, 3, 1, '#242940');
      pb.set(scleraBack ? ex + 1 : ex + 2, y + 1, '#cbd5e1');
      pb.rect(ex + 1, y + 2, 2, 1, p.skin.sh, 95);
      drawLashes(y);
      return;
    }

    if (expr === 'surprised') {
      // Cute wide-open Ghibli surprise: tall rounded dark iris flanked by clean sclera slivers (no fish-eye!)
      pb.set(ex, y - 1, '#3b2b2c');
      pb.rect(ex + 1, y - 1, 2, 1, '#1e171c');
      pb.set(ex + 3, y - 1, '#3b2b2c');
      pb.rect(ex, y, 4, 2, '#fffdf7');
      pb.rect(ex + 1, y, 2, 3, '#1f2336');
      pb.set(scleraBack ? ex + 1 : ex + 2, y, '#ffffff');
      pb.set(scleraBack ? ex + 2 : ex + 1, y + 2, isFemale ? '#6d5ea8' : '#4a628c');
      drawLashes(y - 1);
      return;
    }

    if (expr === 'smug') {
      // Cool half-lidded sideways glance looking right
      pb.set(ex, y - 1, '#3b2b2c', 180);
      pb.rect(ex, y, 4, 1, '#1e171c');
      pb.set(ex, y + 1, '#f5efe6');
      pb.rect(ex + 1, y + 1, 3, 1, '#1f2336');
      pb.set(ex + 1, y + 1, '#e2e8f0');
      pb.rect(ex + 1, y + 2, 2, 1, p.skin.sh, 100);
      drawLashes(y);
      return;
    }

    if (expr === 'determined') {
      // Sharp, focused Ghibli gaze with crisp dark upper lid & deep iris
      pb.rect(ex, y - 1, 4, 1, '#1e171c');
      pb.set(scleraBack ? ex : ex + 3, y, '#f5efe6');
      pb.set(scleraBack ? ex : ex + 3, y + 1, '#f5efe6');
      pb.rect(scleraBack ? ex + 1 : ex, y, 3, 2, '#171c2e');
      pb.set(scleraBack ? ex + 1 : ex + 2, y, '#dbeafe');
      pb.set(scleraBack ? ex + 2 : ex + 1, y + 1, isFemale ? '#6d5ea8' : '#4a628c');
      pb.rect(ex + 1, y + 2, 2, 1, p.skin.sh, 110);
      drawLashes(y - 1);
      return;
    }

    // gentle (default): warm dark Ghibli iris with a delicate sclera sliver & luminous catchlight
    pb.set(ex, y - 1, '#3b2b2c');
    pb.rect(ex + 1, y - 1, 2, 1, '#1e171c');
    pb.set(ex + 3, y - 1, '#3b2b2c');
    pb.rect(scleraBack ? ex : ex + 3, y, 1, 2, '#f5efe6');
    pb.rect(scleraBack ? ex + 1 : ex, y, 3, 2, '#1f2336');
    pb.set(scleraBack ? ex + 2 : ex + 1, y + 1, isFemale ? '#6d5ea8' : '#4a628c'); // warm lower iris bounce
    pb.set(scleraBack ? ex + 1 : ex + 2, y, '#ffffff'); // crisp Ghibli catchlight
    pb.rect(ex + 1, y + 2, 2, 1, p.skin.sh, 95); // soft bottom roundness
    // Delicate winged Ghibli eyelashes for female character
    if (isFemale) {
      const lashX = isLeft ? ex - 1 : ex + 4;
      pb.set(lashX, y - 1, '#140e14');
      pb.set(lashX, y - 2, hasMakeup ? '#140e14' : '#2e1f2a', hasMakeup ? 255 : 170);
      if (hasMakeup) {
        pb.rect(ex, y - 1, 4, 1, '#140e14');
      }
    }
  };

  const drawCompactEyes = (headX: number, headY: number) => {
    const y = headY - 1;
    drawGhibliEye(headX - 6, y, 'left');
    drawGhibliEye(headX + 2, y, 'right');
  };

  // Helper: single-pass seamless cel-shaded cloth hood (ZERO internal black seams!)
  const drawUnifiedHoodLayer = (
    headX: number,
    headY: number,
    mode: 'front' | 'back' | 'side',
    layer: 'backdrop' | 'overlay'
  ) => {
    const isHoodInside = (px: number, py: number): boolean => {
      const dx = px - headX;
      const dy = py - headY;
      if (mode === 'front') {
        const arch = (dx / 12.2) ** 2 + ((dy + 1.0) / 11.2) ** 2 <= 1;
        const neck = Math.abs(dx) <= 10.5 && dy >= 2 && dy <= 9.5;
        return arch || neck;
      }
      if (mode === 'back') {
        const dome = (dx / 12.2) ** 2 + ((dy + 1.5) / 11.0) ** 2 <= 1;
        const drape = Math.abs(dx) <= Math.max(0, 11.0 - Math.max(0, dy - 7) * 1.15) && dy >= 1 && dy <= 14.5;
        return dome || drape;
      }
      // Side profile: smooth rounded crown + relaxed sagging cloth tail at back-nape (NOT a boxy helmet!)
      const dome = ((dx + 1.8) / 10.8) ** 2 + ((dy + 1.6) / 9.8) ** 2 <= 1;
      const tail = ((dx + 7.2) / 5.4) ** 2 + ((dy - 1.2) / 6.2) ** 2 <= 1;
      const nape = dx >= -10 && dx <= 1.5 && dy >= 2 && dy <= 8.5;
      return dome || tail || nape;
    };

    const isFaceOpening = (px: number, py: number): boolean => {
      if (layer !== 'overlay' || mode === 'back') return false;
      const dx = px - headX;
      const dy = py - headY;
      if (mode === 'front') {
        // Rounded cozy face opening leaving brow, eyes, glasses, cheeks, mouth & beard 100% visible
        return (dx / 8.8) ** 2 + ((dy - 0.5) / 7.8) ** 2 <= 1;
      }
      // Side opening: clear brow lip overhead, curves cleanly behind glasses/eye/cheek, leaves chin & jaw 100% open!
      if (dy < -5.8) return false;
      if (dy > 7.5) return true;
      const edgeX =
        dy < -3 ? 2.0 :
        dy < 1 ? 0.5 :
        dy < 4 ? 0.5 :
        dy < 6 ? 1.5 : 3.0;
      return dx >= edgeX;
    };

    const mask = (px: number, py: number): boolean =>
      isHoodInside(px, py) && !isFaceOpening(px, py);

    const minX = Math.max(0, headX - 15);
    const maxX = Math.min(63, headX + 14);
    const minY = Math.max(0, headY - 14);
    const maxY = Math.min(63, headY + 16);

    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        if (!mask(px, py)) continue;
        const onOuterEdge =
          !mask(px - 1, py) || !mask(px + 1, py) || !mask(px, py - 1) || !mask(px, py + 1);
        if (onOuterEdge) {
          // Crisp dark ink on outer silhouette; slightly softer deep jacket shade on face opening edge
          const nearOpening =
            layer === 'overlay' &&
            (isFaceOpening(px - 1, py) || isFaceOpening(px + 1, py) || isFaceOpening(px, py - 1) || isFaceOpening(px, py + 1));
          pb.set(px, py, nearOpening ? p.jacket.deep : INK);
          continue;
        }
        // Smooth continuous cel-shading across the entire hood fabric (NO inner black box borders!)
        const nx = (px - (headX - 1.5)) / 11.5;
        const ny = (py - (headY - 1.5)) / 10.5;
        const l = nx * -0.38 + ny * -0.64;
        let col = p.jacket.base;
        if (p.jacket.spec && l > 0.62) col = p.jacket.spec;
        else if (l > 0.24) col = p.jacket.hi;
        else if (l < -0.45) col = p.jacket.deep;
        else if (l < -0.16) col = p.jacket.sh;
        pb.set(px, py, col);
      }
    }

    if (layer !== 'overlay') return;

    // Delicate cloth folds, seams & crisp drawstrings (never chunky black lines!)
    if (mode === 'back') {
      pb.rect(headX - 1, headY - 11, 1, 22, p.jacket.deep);
      pb.rect(headX, headY - 11, 1, 20, p.jacket.hi);
      pb.rect(headX - 5, headY + 2, 1, 6, p.jacket.sh);
      pb.rect(headX + 4, headY + 2, 1, 6, p.jacket.sh);
    } else if (mode === 'front') {
      // Subtle top brow shadow + tiny peek of bangs
      pb.rect(headX - 6, headY - 7, 12, 1, p.jacket.deep);
      if (app.hairStyle !== 'bald') {
        pb.rect(headX - 5, headY - 6, 10, 1, p.hair.sh);
      }
      // Subtle cozy collar fold under chin + two dangling white drawstrings on chest
      pb.rect(headX - 6, headY + 8, 12, 1, p.jacket.deep);
      pb.rect(headX - 4, headY + 9, 1, 6, '#f8fafc');
      pb.set(headX - 4, headY + 15, '#cbd5e1');
      pb.rect(headX + 3, headY + 9, 1, 5, '#f8fafc');
      pb.set(headX + 3, headY + 14, '#cbd5e1');
    } else {
      // Delicate diagonal cloth fold sweeping naturally back toward the relaxed tail
      pb.rect(headX - 6, headY - 3, 2, 1, p.jacket.sh);
      pb.rect(headX - 8, headY - 2, 3, 1, p.jacket.sh);
      pb.rect(headX - 9, headY - 1, 2, 1, p.jacket.deep);
      pb.rect(headX - 7, headY + 3, 4, 1, p.jacket.sh);
      // Soft forehead shadow right under overhanging lip
      pb.rect(headX + 1, headY - 5, 5, 1, p.jacket.deep);
      if (app.hairStyle !== 'bald') {
        pb.rect(headX + 2, headY - 5, 3, 1, p.hair.sh);
      }
      // Single clean white hoodie drawstring hanging right down the front collar edge
      pb.rect(headX + 3, headY + 8, 1, 6, '#f8fafc');
      pb.set(headX + 3, headY + 14, '#cbd5e1');
    }
  };

  // True wrapping hoodie backdrop shell (drawn BEFORE head so the face sits INSIDE the hood!)
  const drawHoodBackdrop = (headX: number, headY: number, mode: 'front' | 'back' | 'side') => {
    if (app.hatStyle !== 'hood') return;
    if (mode !== 'back') {
      drawUnifiedHoodLayer(headX, headY, mode, 'backdrop');
    }
  };

  // Headgear locked strictly to integer (headX, headY) — distinct silhouettes per option!
  const drawHeadgear = (
    headX: number,
    headY: number,
    mode: 'front' | 'back' | 'side',
    hairDx: number,
    hairDy: number
  ) => {
    const hair = p.hair;
    const isSide = mode === 'side';
    const isBack = mode === 'back';

    if (app.hatStyle === 'hood') {
      drawUnifiedHoodLayer(headX, headY, mode, 'overlay');
      return;
    }

    // ---- Hair styles (seamless skull-hugging silhouettes, ZERO inner-ink seams, unique crown & bangs per style!) ----
    // Note: autoOutline(INK) wraps the final silhouette automatically, so overlapping hair lobes
    // intentionally omit inner INK borders — only subtle hair.deep/hair.sh depth shading is used.
    const drawCrownBase = (rx: number, ry: number, offsetY = 0, offsetX = 0) => {
      pb.ellipse(headX + offsetX, headY + offsetY, rx, ry, hair);
    };

    const drawSideBackHairCap = () => {
      if (isBack) {
        pb.ellipse(headX, headY - 1, 9.2, 6.2, hair);
      } else if (isSide) {
        pb.ellipse(headX - 3.6, headY - 1.5, 5.2, 5.0, hair);
      }
    };

    if (effectiveHair === 'wavy') {
      // Soft shoulder-length S-waves hugging the cheekbones and gently flaring at the tips
      if (isBack) {
        drawSideBackHairCap();
        pb.ellipse(headX, headY + 4 + hairDy, 9.8, 8.2, hair);
        pb.ellipse(headX - 6.8 + hairDx, headY + 10 + hairDy, 3.6, 5.2, hair);
        pb.ellipse(headX + 6.8 + hairDx, headY + 10 + hairDy, 3.6, 5.2, hair);
        pb.ellipse(headX + hairDx, headY + 11 + hairDy, 4.4, 4.2, hair);
        // Sculpted wave sheen & deep troughs
        pb.rect(headX - 7 + hairDx, headY + 2 + hairDy, 2, 10, hair.hi);
        pb.rect(headX + 5 + hairDx, headY + 2 + hairDy, 2, 10, hair.hi);
        pb.rect(headX - 5 + hairDx, headY + 6 + hairDy, 10, 1, hair.sh);
        pb.rect(headX - 4 + hairDx, headY + 11 + hairDy, 8, 1, hair.deep);
      } else if (mode === 'front') {
        // Left wave hugging head/ear (no gap!), curving gently outward near shoulder
        pb.roundRect(headX - 9, headY - 3, 3, 12 + hairDy, 1, hair);
        pb.ellipse(headX - 8.8, headY + 8.5 + hairDy, 2.5, 4.6, hair);
        pb.ellipse(headX - 9.8, headY + 11.5 + hairDy, 1.9, 2.4, hair);
        // Right wave mirror
        pb.roundRect(headX + 6, headY - 3, 3, 12 + hairDy, 1, hair);
        pb.ellipse(headX + 8.8, headY + 8.5 + hairDy, 2.5, 4.6, hair);
        pb.ellipse(headX + 9.8, headY + 11.5 + hairDy, 1.9, 2.4, hair);
        // Soft S-wave sheen & face-edge shadow (gives clean separation from skin)
        pb.rect(headX - 7, headY - 1, 1, 9, hair.deep);
        pb.rect(headX + 6, headY - 1, 1, 9, hair.deep);
        pb.rect(headX - 9, headY + 1, 1, 8, hair.hi);
        pb.rect(headX + 8, headY + 1, 1, 8, hair.hi);
        pb.set(headX - 10, headY + 10 + hairDy, hair.hi);
        pb.set(headX + 9, headY + 10 + hairDy, hair.hi);
      } else {
        drawSideBackHairCap();
        pb.roundRect(headX - 9 + hairDx, headY - 2 + hairDy, 6, 13, 3, hair);
        pb.ellipse(headX - 7.8 + hairDx, headY + 10 + hairDy, 3.2, 4.2, hair);
        pb.rect(headX - 7 + hairDx, headY + 1 + hairDy, 2, 9, hair.hi);
        pb.rect(headX - 4 + hairDx, headY + 2 + hairDy, 1, 8, hair.deep);
      }
    } else if (effectiveHair === 'long') {
      // Sleek straight shoulder-to-chest drapes hugging the sides cleanly
      if (isBack) {
        drawSideBackHairCap();
        pb.roundRect(headX - 9 + hairDx, headY - 1 + hairDy, 18, 17, 3, hair);
        pb.rect(headX - 6 + hairDx, headY + 3 + hairDy, 2, 11, hair.hi);
        pb.rect(headX + 4 + hairDx, headY + 3 + hairDy, 2, 11, hair.hi);
        pb.rect(headX - 1 + hairDx, headY + 4 + hairDy, 2, 11, hair.sh);
        pb.rect(headX - 8 + hairDx, headY + 14 + hairDy, 16, 1, hair.deep);
      } else if (mode === 'front') {
        pb.roundRect(headX - 9, headY - 4, 3, 19 + hairDy, 1, hair);
        pb.roundRect(headX + 6, headY - 4, 3, 19 + hairDy, 1, hair);
        pb.rect(headX - 9, headY + 14 + hairDy, 2, 2, hair.sh);
        pb.rect(headX + 7, headY + 14 + hairDy, 2, 2, hair.sh);
        // Inner cheek framing shadow + sleek vertical gloss
        pb.rect(headX - 7, headY - 1, 1, 14, hair.deep);
        pb.rect(headX + 6, headY - 1, 1, 14, hair.deep);
        pb.rect(headX - 8, headY + 2, 1, 10, hair.hi);
        pb.rect(headX + 7, headY + 2, 1, 10, hair.hi);
      } else {
        drawSideBackHairCap();
        pb.roundRect(headX - 8 + hairDx, headY - 2 + hairDy, 5, 17, 2, hair);
        pb.rect(headX - 7 + hairDx, headY + 2 + hairDy, 1, 11, hair.hi);
        pb.rect(headX - 4 + hairDx, headY + 1 + hairDy, 1, 13, hair.deep);
      }
    } else if (effectiveHair === 'bob') {
      // Chic compact chin-length bell bob curving inward neatly at the jaw
      if (isBack) {
        drawSideBackHairCap();
        pb.roundRect(headX - 9 + hairDx, headY - 2 + hairDy, 18, 10, 4, hair);
        pb.rect(headX - 7 + hairDx, headY + 2 + hairDy, 14, 1, hair.hi);
        pb.rect(headX - 7 + hairDx, headY + 7 + hairDy, 14, 1, hair.deep);
      } else if (mode === 'front') {
        // Tapered cheek-hugging sides ending tucked inward at chin level (headY + 5)
        pb.roundRect(headX - 9, headY - 4, 3, 9 + hairDy, 1, hair);
        pb.roundRect(headX + 6, headY - 4, 3, 9 + hairDy, 1, hair);
        pb.set(headX - 7, headY + 5 + hairDy, hair.sh);
        pb.set(headX - 6, headY + 5 + hairDy, hair.deep);
        pb.set(headX + 6, headY + 5 + hairDy, hair.sh);
        pb.set(headX + 5, headY + 5 + hairDy, hair.deep);
        pb.rect(headX - 7, headY - 1, 1, 5, hair.deep);
        pb.rect(headX + 6, headY - 1, 1, 5, hair.deep);
        pb.rect(headX - 8, headY, 1, 4, hair.hi);
        pb.rect(headX + 7, headY, 1, 4, hair.hi);
      } else {
        drawSideBackHairCap();
        pb.roundRect(headX - 8 + hairDx, headY - 2 + hairDy, 6, 8, 3, hair);
        pb.rect(headX - 6 + hairDx, headY + 5 + hairDy, 4, 1, hair.deep);
        pb.rect(headX - 6 + hairDx, headY + hairDy, 2, 4, hair.hi);
      }
    } else if (effectiveHair === 'ponytail') {
      const tieColor = p.bag.base;
      const tieHi = p.bag.hi;
      if (isBack) {
        drawSideBackHairCap();
        // Centered high scrunchie + lively tapering tail
        pb.ellipse(headX + hairDx, headY + 4 + hairDy, 3.8, 7.6, hair);
        pb.rect(headX - 1 + hairDx, headY + 1 + hairDy, 2, 7, hair.hi);
        pb.rect(headX - 3, headY - 3 + hairDy, 6, 2, tieColor);
        pb.rect(headX - 2, headY - 3 + hairDy, 3, 1, tieHi);
      } else if (mode === 'front') {
        // Sleek ponytail sweeping clearly out over the right shoulder + tiny side hair-tie peek
        pb.ellipse(headX + 7.5 + hairDx, headY - 6 + hairDy, 3.2, 3.2, hair);
        pb.rect(headX + 6, headY - 7 + hairDy, 2, 2, tieColor);
        pb.ellipse(headX + 9.4 + hairDx, headY + 1 + hairDy, 2.3, 6.2, hair);
        pb.rect(headX + 9 + hairDx, headY - 2 + hairDy, 1, 6, hair.hi);
        // Tiny neat wispy sideburn strand on opposite cheek
        pb.rect(headX - 8, headY - 4, 1, 5, hair.sh);
      } else {
        drawSideBackHairCap();
        pb.ellipse(headX - 10 + hairDx, headY + 1 + hairDy, 3.2, 7.2, hair);
        pb.ellipse(headX - 11.5 + hairDx, headY + 6 + hairDy, 1.8, 3.0, hair);
        pb.rect(headX - 10 + hairDx, headY - 2 + hairDy, 1, 6, hair.hi);
        pb.rect(headX - 8.5 + hairDx, headY - 5 + hairDy, 3, 3, tieColor);
        pb.set(headX - 8 + hairDx, headY - 5 + hairDy, tieHi);
      }
    } else if (effectiveHair === 'twin_tails') {
      const tieColor = p.bag.base;
      const tieHi = p.bag.hi;
      if (isBack) {
        drawSideBackHairCap();
        // Anchored high ties right at skull edges + tapered outward-flaring pigtails
        pb.ellipse(headX - 10 + hairDx, headY + 2 + hairDy, 2.6, 6.4, hair);
        pb.ellipse(headX + 10 + hairDx, headY + 2 + hairDy, 2.6, 6.4, hair);
        pb.rect(headX - 10 + hairDx, headY - 1 + hairDy, 1, 5, hair.hi);
        pb.rect(headX + 9 + hairDx, headY - 1 + hairDy, 1, 5, hair.hi);
        pb.rect(headX - 10, headY - 5 + hairDy, 3, 2, tieColor);
        pb.rect(headX + 7, headY - 5 + hairDy, 3, 2, tieColor);
        pb.set(headX - 9, headY - 5 + hairDy, tieHi);
        pb.set(headX + 8, headY - 5 + hairDy, tieHi);
      } else if (mode === 'front') {
        // Anchored right to the upper skull corners (NO floating gap!)
        pb.ellipse(headX - 10 + hairDx, headY + 2.5 + hairDy, 2.4, 6.0, hair);
        pb.ellipse(headX + 10 + hairDx, headY + 2.5 + hairDy, 2.4, 6.0, hair);
        pb.rect(headX - 10 + hairDx, headY + hairDy, 1, 5, hair.hi);
        pb.rect(headX + 9 + hairDx, headY + hairDy, 1, 5, hair.hi);
        // Cute matching hair-ties sitting flush at base of each pigtail
        pb.rect(headX - 10, headY - 4 + hairDy, 3, 2, tieColor);
        pb.rect(headX + 7, headY - 4 + hairDy, 3, 2, tieColor);
        pb.set(headX - 9, headY - 4 + hairDy, tieHi);
        pb.set(headX + 8, headY - 4 + hairDy, tieHi);
      } else {
        drawSideBackHairCap();
        pb.ellipse(headX - 9 + hairDx, headY + 2.5 + hairDy, 2.8, 6.4, hair);
        pb.rect(headX - 9 + hairDx, headY + hairDy, 1, 5, hair.hi);
        pb.rect(headX - 8 + hairDx, headY - 4 + hairDy, 3, 2, tieColor);
        pb.set(headX - 7 + hairDx, headY - 4 + hairDy, tieHi);
      }
    } else if (effectiveHair === 'bun') {
      if (isBack || isSide) {
        drawSideBackHairCap();
      } else {
        // Two delicate wispy face-framing strands on front view
        pb.rect(headX - 8, headY - 4, 1, 6, hair.sh);
        pb.rect(headX + 7, headY - 4, 1, 6, hair.sh);
      }
    } else if (effectiveHair === 'messy') {
      if (mode === 'front') {
        pb.tuft(headX - 13, headY - 1 + hairDy, headX - 7, headY - 6, headX - 7, headY + 2, hair.base, hair.hi);
        pb.tuft(headX - 11, headY + 3 + hairDy, headX - 7, headY - 1, headX - 6, headY + 4, hair.sh);
        pb.tuft(headX + 13, headY - 1 + hairDy, headX + 7, headY - 6, headX + 7, headY + 2, hair.base, hair.hi);
        pb.tuft(headX + 11, headY + 3 + hairDy, headX + 7, headY - 1, headX + 6, headY + 4, hair.sh);
      } else if (isBack) {
        drawSideBackHairCap();
        pb.tuft(headX - 13, headY - 1 + hairDy, headX - 7, headY - 6, headX - 7, headY + 2, hair.base, hair.hi);
        pb.tuft(headX + 13, headY - 1 + hairDy, headX + 7, headY - 6, headX + 7, headY + 2, hair.base, hair.hi);
        pb.tuft(headX - 6, headY + 6 + hairDy, headX - 3, headY + 1, headX - 1, headY + 5, hair.sh);
        pb.tuft(headX + 6, headY + 6 + hairDy, headX + 3, headY + 1, headX + 1, headY + 5, hair.sh);
      } else {
        drawSideBackHairCap();
        pb.tuft(headX - 12 + hairDx, headY + hairDy, headX - 5, headY - 5, headX - 5, headY + 3, hair.base, hair.hi);
        pb.tuft(headX - 10 + hairDx, headY + 4 + hairDy, headX - 4, headY, headX - 4, headY + 5, hair.sh);
      }
    } else if (effectiveHair === 'short') {
      if (isBack) {
        drawSideBackHairCap();
      } else if (isSide) {
        drawSideBackHairCap();
      } else {
        pb.rect(headX - 8, headY - 5, 2, 4, hair.base);
        pb.rect(headX + 6, headY - 5, 2, 4, hair.base);
      }
    }

    const drawHairCrown = () => {
      if (effectiveHair === 'bald') {
        if (!isBack) {
          pb.rect(headX - 3, headY - 6, 4, 1, p.skin.hi);
          pb.rect(headX - 2, headY - 5, 2, 1, p.skin.spec ?? '#ffffff');
          if (isSide) {
            pb.rect(headX - 2, headY - 5, 3, 1, p.skin.hi);
            pb.set(headX - 1, headY - 6, p.skin.spec ?? '#ffffff');
          }
        }
        return;
      }

      // Clean seamless head-hugging dome matching the skull radius (ZERO tumor overhang!)
      if (effectiveHair === 'messy') {
        drawCrownBase(isSide ? 7.9 : 8.9, isBack ? 4.8 : 3.6, isBack ? -4.8 : -6.2, isSide ? -0.6 : 0);
        const ty = isBack ? headY - 7 : headY - 7;
        pb.tuft(headX - 6, ty, headX, ty, headX - 4, ty - 6, hair.base, hair.hi);
        pb.tuft(headX - 2, ty, headX + 4, ty, headX + 1, ty - 7, hair.base, hair.spec ?? hair.hi);
        pb.tuft(headX + 3, ty, headX + 8, ty, headX + 7, ty - 5, hair.sh, hair.base);
        if (mode === 'front') {
          pb.tuft(headX - 7, headY - 6, headX - 4, headY - 6, headX - 6, headY - 3, hair.sh);
          pb.tuft(headX - 2, headY - 6, headX + 2, headY - 6, headX, headY - 3, hair.base);
          pb.tuft(headX + 4, headY - 6, headX + 7, headY - 6, headX + 6, headY - 3, hair.sh);
        }
        return;
      }

      if (effectiveHair === 'short') {
        drawCrownBase(isSide ? 7.7 : 8.6, isBack ? 4.6 : 3.1, isBack ? -4.6 : -6.4, isSide ? -0.5 : 0);
        if (mode === 'front') {
          pb.rect(headX - 6, headY - 6, 12, 1, hair.sh);
          pb.rect(headX - 5, headY - 5, 3, 1, hair.base);
          pb.rect(headX + 2, headY - 5, 3, 1, hair.base);
        }
        const sy = isBack ? headY - 7 : headY - 8;
        pb.rect(headX - 4, sy, 7, 1, hair.hi);
        pb.rect(headX - 2, sy - 1, 3, 1, hair.spec ?? hair.hi);
        return;
      }

      if (effectiveHair === 'bob') {
        // Crisp smooth rounded bob dome + iconic straight blunt bangs
        drawCrownBase(isSide ? 8.1 : 9.1, isBack ? 5.0 : 4.1, isBack ? -4.4 : -6.0, isSide ? -0.5 : 0);
        if (mode === 'front') {
          pb.rect(headX - 8, headY - 6, 16, 2, hair.base);
          pb.rect(headX - 7, headY - 4, 5, 1, hair.sh);
          pb.rect(headX + 2, headY - 4, 5, 1, hair.sh);
          pb.set(headX - 1, headY - 5, hair.deep);
          pb.set(headX + 1, headY - 5, hair.deep);
        } else if (isSide) {
          pb.rect(headX + 2, headY - 6, 5, 2, hair.base);
          pb.rect(headX + 3, headY - 4, 3, 1, hair.sh);
        }
        pb.rect(headX - 5, isBack ? headY - 6 : headY - 7, 10, 1, hair.hi);
        pb.rect(headX - 3, isBack ? headY - 7 : headY - 8, 5, 1, hair.spec ?? hair.hi);
        return;
      }

      if (effectiveHair === 'long') {
        // Sleek dome with clean center-parted curtain bangs
        drawCrownBase(isSide ? 8.0 : 8.9, isBack ? 4.8 : 3.9, isBack ? -4.6 : -6.1, isSide ? -0.5 : 0);
        if (mode === 'front') {
          pb.rect(headX - 8, headY - 6, 7, 2, hair.base);
          pb.rect(headX + 1, headY - 6, 7, 2, hair.base);
          pb.rect(headX - 8, headY - 4, 3, 1, hair.sh);
          pb.rect(headX + 5, headY - 4, 3, 1, hair.sh);
          pb.set(headX, headY - 8, hair.deep); // crisp center part line
          pb.set(headX, headY - 7, hair.deep);
        } else if (isSide) {
          pb.rect(headX + 2, headY - 6, 4, 2, hair.base);
          pb.set(headX + 5, headY - 4, hair.sh);
        }
        pb.rect(headX - 5, isBack ? headY - 6 : headY - 7, 4, 1, hair.hi);
        pb.rect(headX + 1, isBack ? headY - 6 : headY - 7, 4, 1, hair.hi);
        pb.set(headX - 3, isBack ? headY - 7 : headY - 8, hair.spec ?? hair.hi);
        pb.set(headX + 2, isBack ? headY - 7 : headY - 8, hair.spec ?? hair.hi);
        return;
      }

      if (effectiveHair === 'wavy') {
        // Soft voluminous S-wave crown with asymmetric swept romantic wave fringe
        drawCrownBase(isSide ? 8.1 : 9.0, isBack ? 5.0 : 4.2, isBack ? -4.5 : -6.0, isSide ? -0.5 : 0);
        if (mode === 'front') {
          // Asymmetric diagonal wave sweeping left-to-right across upper forehead
          pb.rect(headX - 8, headY - 6, 6, 2, hair.base);
          pb.rect(headX - 2, headY - 6, 5, 1, hair.hi);
          pb.rect(headX + 3, headY - 6, 5, 2, hair.base);
          pb.rect(headX - 7, headY - 4, 3, 1, hair.sh);
          pb.set(headX - 4, headY - 5, hair.sh);
          pb.set(headX + 6, headY - 4, hair.sh);
          pb.set(headX + 7, headY - 4, hair.deep);
        } else if (isSide) {
          pb.rect(headX + 1, headY - 6, 5, 2, hair.base);
          pb.rect(headX + 3, headY - 4, 2, 1, hair.sh);
        }
        pb.rect(headX - 6, isBack ? headY - 6 : headY - 8, 5, 1, hair.hi);
        pb.rect(headX + 1, isBack ? headY - 6 : headY - 7, 4, 1, hair.hi);
        pb.rect(headX - 4, isBack ? headY - 7 : headY - 9, 3, 1, hair.spec ?? hair.hi);
        return;
      }

      if (effectiveHair === 'ponytail') {
        // Tight sleek pulled-back forehead with one neat side-swept lock
        drawCrownBase(isSide ? 7.8 : 8.5, isBack ? 4.6 : 3.3, isBack ? -4.6 : -6.2, isSide ? -0.6 : 0);
        if (mode === 'front') {
          pb.rect(headX - 7, headY - 6, 4, 1, hair.sh);
          pb.rect(headX + 2, headY - 6, 5, 2, hair.base);
          pb.rect(headX + 4, headY - 4, 2, 1, hair.sh);
        } else if (isSide) {
          pb.rect(headX + 2, headY - 6, 3, 1, hair.base);
        }
        pb.rect(headX - 4, isBack ? headY - 6 : headY - 7, 7, 1, hair.hi);
        pb.set(headX - 2, isBack ? headY - 7 : headY - 8, hair.spec ?? hair.hi);
        return;
      }

      if (effectiveHair === 'bun') {
        const tieColor = isFemale ? p.bag.base : '#1e293b';
        const tieHi = isFemale ? p.bag.hi : '#475569';
        // Sleek smooth updo crown seated tightly with bun rigidly anchored into skull (ZERO floating!)
        drawCrownBase(isSide ? 7.7 : 8.4, isBack ? 4.5 : 3.1, isBack ? -4.6 : -6.3, isSide ? -0.6 : 0);
        if (mode === 'front') {
          pb.rect(headX - 7, headY - 6, 6, 1, hair.sh);
          pb.rect(headX + 1, headY - 6, 6, 1, hair.sh);
          pb.set(headX, headY - 7, hair.deep);
        }
        pb.rect(headX - 4, isBack ? headY - 6 : headY - 7, 6, 1, hair.hi);
        // Rigid skull-locked bun (never floats on breathing/walking frames or above hats)
        const bunX = isSide ? headX - 6 : headX;
        const bunY = isBack ? headY - 6.0 : isSide ? headY - 8.6 : headY - 10.2;
        pb.ellipse(bunX, bunY, 4.0, 3.4, hair);
        pb.rect(bunX - 3, isBack ? bunY + 2 : isSide ? bunY + 1 : bunY + 1, isSide ? 5 : 6, 2, tieColor);
        pb.rect(bunX - 2, isBack ? bunY + 2 : bunY + 1, 3, 1, tieHi);
        pb.set(bunX - 1, bunY - 2, hair.spec ?? hair.hi);
        pb.set(bunX - 2, bunY - 1, hair.hi);
        return;
      }

      // twin_tails: cute rounded crown with playful V-split wispy bangs
      drawCrownBase(isSide ? 7.9 : 8.7, isBack ? 4.6 : 3.7, isBack ? -4.6 : -6.1, isSide ? -0.5 : 0);
      if (mode === 'front') {
        pb.tuft(headX - 8, headY - 6, headX - 2, headY - 6, headX - 5, headY - 3, hair.base, hair.hi);
        pb.tuft(headX + 2, headY - 6, headX + 8, headY - 6, headX + 5, headY - 3, hair.base, hair.hi);
        pb.rect(headX - 2, headY - 6, 4, 1, hair.sh);
      } else if (isSide) {
        pb.rect(headX + 2, headY - 6, 4, 2, hair.base);
      }
      pb.rect(headX - 4, isBack ? headY - 6 : headY - 7, 8, 1, hair.hi);
      pb.rect(headX - 2, isBack ? headY - 7 : headY - 8, 4, 1, hair.spec ?? hair.hi);
    };

    // ---- Hat / Headwear (male & female silhouettes!) ----
    if (app.hatStyle === 'none') {
      drawHairCrown();
      return;
    }

    if (app.hatStyle === 'headband') {
      drawHairCrown();
      // Sleek curved hairband across top crown over hair
      if (isSide) {
        pb.rect(headX - 3, headY - 9, 4, 2, p.hatCrown.base);
        pb.rect(headX - 2, headY - 7, 3, 4, p.hatCrown.sh);
        pb.set(headX - 1, headY - 9, p.hatCrown.spec ?? '#ffffff');
      } else {
        pb.roundRect(headX - 9, headY - 9, 18, 2, 1, p.hatCrown, INK);
        pb.rect(headX - 9, headY - 8, 2, 4, p.hatCrown.sh);
        pb.rect(headX + 7, headY - 8, 2, 4, p.hatCrown.sh);
        pb.rect(headX - 4, headY - 9, 6, 1, p.hatCrown.spec ?? '#ffffff');
        if (!isBack) {
          // Cute tiny center knot/accent on headband
          pb.rect(headX + 3, headY - 10, 3, 3, p.hatCrown.hi);
          pb.set(headX + 4, headY - 9, '#fef08a');
        }
      }
      return;
    }

    if (app.hatStyle === 'bow') {
      drawHairCrown();
      const bx = isSide ? headX - 2 : headX + (isBack ? 0 : 4);
      const by = headY - 10 + hairDy;
      // Big adorable ribbon bow resting gracefully on crown
      pb.ellipse(bx - 4, by, 4.0, 2.8, p.hatCrown, INK);
      pb.ellipse(bx + 4, by, 4.0, 2.8, p.hatCrown, INK);
      pb.roundRect(bx - 2, by - 2, 4, 4, 1, p.hatBand, INK);
      pb.set(bx - 4, by - 1, p.hatCrown.spec ?? '#ffffff');
      pb.set(bx + 3, by - 1, p.hatCrown.spec ?? '#ffffff');
      pb.set(bx - 2, by + 3, p.hatCrown.base);
      pb.set(bx + 2, by + 3, p.hatCrown.base);
      return;
    }

    if (app.hatStyle === 'beret') {
      // Stylish tilted Parisian beret with tiny top stem
      const tiltX = isSide ? headX - 1 : headX - 2;
      pb.ellipse(tiltX, headY - 9, isSide ? 11.0 : 12.2, 5.4, p.hatCrown, INK);
      pb.roundRect(headX - (isSide ? 8 : 9), headY - 7, isSide ? 16 : 18, 2, 1, p.hatBand, INK);
      pb.rect(tiltX - 5, headY - 12, 7, 1, p.hatCrown.hi);
      pb.rect(tiltX - 1, headY - 15, 2, 2, p.hatBand.base); // cute stem
      return;
    }

    if (app.hatStyle === 'sunhat') {
      // Wide-brimmed woven straw sunhat with colored ribbon band
      pb.ellipse(headX, headY - 7, isSide ? 15.0 : 15.8, 3.0, STRAW_RAMP, INK);
      pb.ellipse(headX, headY - 10, isSide ? 8.6 : 9.4, 5.4, STRAW_RAMP, INK);
      pb.rect(headX - (isSide ? 8 : 9), headY - 9, isSide ? 16 : 18, 2, p.jacket.base);
      pb.rect(headX - (isSide ? 6 : 7), headY - 12, 7, 1, STRAW_RAMP.spec ?? '#fef9c3');
      if (!isBack && !isSide) {
        pb.rect(headX + 4, headY - 9, 3, 2, p.jacket.hi);
      }
      return;
    }

    if (app.hatStyle === 'beanie') {
      // Tall slouched knit beanie + chunky vertical-ribbed cuff + fluffy cream pom-pom!
      pb.ellipse(headX - (isSide ? 1 : 0), headY - 9, isSide ? 10.4 : 11.4, 7.6, p.hatCrown, INK);
      // Thick ribbed folded cuff (5px tall, unmistakably knit!)
      pb.roundRect(headX - (isSide ? 10 : 11), headY - 8, isSide ? 20 : 22, 5, 2, p.hatBand, INK);
      for (let rx = headX - 8; rx <= headX + 8; rx += 3) {
        pb.rect(rx, headY - 7, 1, 3, p.hatCrown.hi);
        pb.rect(rx + 1, headY - 7, 1, 3, p.hatCrown.deep);
      }
      // Fluffy bright off-white pom-pom on top
      const pomRamp: Ramp4 = {
        deep: '#94a3b8',
        sh: '#cbd5e1',
        base: '#f1f5f9',
        hi: '#ffffff',
        spec: '#ffffff'
      };
      pb.ellipse(headX + hairDx - (isSide ? 1 : 0), headY - 17 + hairDy, 3.6, 3.2, pomRamp, INK);
      pb.set(headX - 1 + hairDx, headY - 18 + hairDy, '#ffffff');
      return;
    }

    // Classic structured baseball cap (red or black) with sharp visor & button rivet
    const capW = isSide ? 10 : 11;
    pb.ellipse(headX, headY - 8, capW, 6.8, p.hatCrown, INK);
    pb.rect(headX - (isSide ? 2 : 4), headY - 14, 1, 6, p.hatBand.sh);
    if (!isSide) pb.rect(headX + 4, headY - 14, 1, 6, p.hatBand.sh);
    // Top button rivet
    pb.rect(headX - 1, headY - 16, 2, 2, p.hatBand.hi);
    pb.roundRect(headX - capW, headY - 8, capW * 2, 3, 1, p.hatBand, INK);
    if (mode === 'front') {
      pb.roundRect(headX - 3, headY - 12, 7, 4, 1, SHIRT_WHITE, INK);
      pb.rect(headX - 2, headY - 11, 2, 2, '#16a34a');
      pb.rect(headX + 1, headY - 11, 2, 2, app.hatStyle === 'cap_black' ? '#94a3b8' : '#dc2626');
      pb.ellipse(headX, headY - 5.4, 8.8, 2.0, p.hatBand, INK);
      pb.rect(headX - 5, headY - 6, 7, 1, p.hatBand.spec ?? '#b8cde8');
    } else if (isSide) {
      pb.roundRect(headX + 4, headY - 12, 4, 4, 1, SHIRT_WHITE, INK);
      pb.rect(headX + 5, headY - 11, 2, 2, '#16a34a');
      // Sharp forward-projecting baseball visor
      pb.ellipse(headX + 7.5, headY - 5, 9.6, 2.2, p.hatBand, INK);
      pb.rect(headX + 3, headY - 6, 10, 1, p.hatBand.spec ?? '#b8cde8');
    } else {
      // Back open adjuster strap + shiny metal buckle
      pb.rect(headX - 4, headY - 7, 8, 2, p.hatBand.hi);
      pb.rect(headX - 2, headY - 6, 4, 1, p.hatBand.deep);
      pb.set(headX - 1, headY - 6, BUCKLE_SILVER.base);
    }
  };

  // Facial details strictly relative to integer (headX, headY) — distinct glasses, earrings, makeup & beard!
  const drawFaceDetails = (headX: number, headY: number, mode: 'front' | 'side') => {
    const glassesFrame = isFemale ? '#451a03' : '#0f172a';
    if (mode === 'front') {
      // Soft rosy Ghibli cheek blush (slightly stronger for makeup or happy)
      const blushAlpha = hasMakeup ? 155 : expr === 'happy' ? 125 : expr === 'sleepy' ? 55 : isFemale ? 110 : 85;
      const blushCol = hasMakeup ? '#f43f5e' : '#e58e86';
      pb.rect(headX - 7, headY + 2, 3, 2, blushCol, blushAlpha);
      pb.rect(headX + 4, headY + 2, 3, 2, blushCol, blushAlpha);
      // Crisp tiny Ghibli nose (clearly visible on both lit & shaded sides of the face)
      pb.rect(headX - 1, headY + 2, 2, 1, p.skin.deep);
      pb.set(headX - 1, headY + 1, p.skin.hi, 180);
      // Expression-matched mouth (rosier lips when female/makeup)
      const lipCol = hasMakeup ? '#e11d48' : isFemale ? '#c85a64' : '#a6544b';
      if (expr === 'determined') {
        pb.rect(headX - 2, headY + 4, 4, 1, hasMakeup ? '#be123c' : '#8c453e');
      } else if (expr === 'sleepy') {
        pb.rect(headX - 1, headY + 4, 2, 1, hasMakeup ? '#e11d48' : '#9e625a');
      } else if (expr === 'happy') {
        pb.rect(headX - 2, headY + 4, 4, 1, lipCol);
        pb.rect(headX - 1, headY + 5, 2, 1, hasMakeup ? '#fb7185' : '#d97e75');
        pb.set(headX - 2, headY + 3, lipCol);
        pb.set(headX + 1, headY + 3, lipCol);
      } else if (expr === 'smug') {
        pb.rect(headX - 1, headY + 4, 3, 1, lipCol);
        pb.set(headX + 2, headY + 3, lipCol);
      } else if (expr === 'surprised') {
        pb.rect(headX - 1, headY + 4, 2, 2, hasMakeup ? '#be123c' : '#994740');
        pb.set(headX, headY + 4, hasMakeup ? '#fb7185' : '#d97e75', 140);
      } else {
        // gentle: warm soft smile
        pb.rect(headX - 1, headY + 4, 2, 1, lipCol);
        pb.set(headX - 2, headY + 3, lipCol, 130);
        pb.set(headX + 1, headY + 3, lipCol, 130);
      }
      drawCompactEyes(headX, headY);
      if (showBeard) {
        // Full sculpted jaw beard + crisp mustache (male only!)
        pb.roundRect(headX - 7, headY + 2, 14, 6, 2, p.hair, INK);
        pb.rect(headX - 4, headY + 2, 8, 2, p.hair.sh);
        pb.rect(headX - 2, headY + 4, 4, 1, '#d18e76');
      }
      if (hasEarrings && app.hatStyle !== 'hood') {
        // Sparkling drop earrings beneath both earlobes
        pb.set(headX - 9, headY + 4, GOLD_JEWEL_RAMP.base);
        pb.set(headX - 9, headY + 5, '#ffffff');
        pb.set(headX + 9, headY + 4, GOLD_JEWEL_RAMP.base);
        pb.set(headX + 9, headY + 5, '#ffffff');
      }
      if (app.hasGlasses) {
        pb.rect(headX - 8, headY - 3, 16, 1, glassesFrame);
        pb.rect(headX - 8, headY + 2, 6, 1, glassesFrame);
        pb.rect(headX + 2, headY + 2, 6, 1, glassesFrame);
        pb.rect(headX - 8, headY - 2, 1, 4, glassesFrame);
        pb.rect(headX - 2, headY - 2, 1, 4, glassesFrame);
        pb.rect(headX + 1, headY - 2, 1, 4, glassesFrame);
        pb.rect(headX + 7, headY - 2, 1, 4, glassesFrame);
        pb.rect(headX - 7, headY - 2, 5, 4, '#bae6fd', 125);
        pb.rect(headX + 2, headY - 2, 5, 4, '#bae6fd', 125);
        pb.set(headX - 6, headY - 1, '#ffffff');
        pb.set(headX - 5, headY, '#ffffff');
        pb.set(headX + 3, headY - 1, '#ffffff');
        pb.set(headX + 4, headY, '#ffffff');
      }
    } else {
      const blushAlpha = hasMakeup ? 155 : expr === 'happy' ? 125 : expr === 'sleepy' ? 55 : isFemale ? 110 : 85;
      pb.rect(headX + 1, headY + 3, 3, 1, hasMakeup ? '#f43f5e' : '#e58e86', blushAlpha);
      const lipCol = hasMakeup ? '#e11d48' : isFemale ? '#c85a64' : '#a6544b';
      if (expr === 'determined') {
        pb.rect(headX + 4, headY + 4, 3, 1, hasMakeup ? '#be123c' : '#8c453e');
      } else if (expr === 'sleepy') {
        pb.rect(headX + 5, headY + 4, 2, 1, lipCol);
      } else if (expr === 'happy') {
        pb.rect(headX + 5, headY + 4, 2, 1, lipCol);
        pb.set(headX + 4, headY + 3, lipCol);
        pb.set(headX + 6, headY + 5, hasMakeup ? '#fb7185' : '#d97e75', 160);
      } else if (expr === 'smug') {
        pb.rect(headX + 5, headY + 4, 2, 1, lipCol);
        pb.set(headX + 4, headY + 3, lipCol);
      } else if (expr === 'surprised') {
        pb.rect(headX + 5, headY + 4, 2, 2, hasMakeup ? '#be123c' : '#994740');
      } else {
        pb.rect(headX + 5, headY + 4, 2, 1, lipCol);
        pb.set(headX + 4, headY + 3, lipCol, 130);
      }

      drawGhibliEye(headX + 2, headY - 1, 'side');
      if (showBeard) {
        pb.roundRect(headX + 1, headY + 2, 8, 6, 2, p.hair, INK);
        pb.rect(headX + 3, headY + 3, 4, 1, p.hair.hi);
      }
      if (hasEarrings && app.hatStyle !== 'hood') {
        pb.set(headX - 4, headY + 4, GOLD_JEWEL_RAMP.base);
        pb.set(headX - 4, headY + 5, '#ffffff');
      }
      if (app.hasGlasses) {
        pb.rect(headX - 4, headY - 3, 12, 1, glassesFrame);
        pb.rect(headX + 1, headY + 2, 6, 1, glassesFrame);
        pb.rect(headX + 1, headY - 2, 1, 4, glassesFrame);
        pb.rect(headX + 6, headY - 2, 1, 4, glassesFrame);
        pb.rect(headX + 2, headY - 2, 4, 4, '#bae6fd', 120);
        pb.set(headX + 3, headY - 1, '#ffffff');
      }
    }
  };

  // =========================================================================
  // SIDE PROFILE ('east', mirrored cleanly to 'west')
  // =========================================================================
  if (canonical === 'east') {
    const k: SideKey = isMoving
      ? SIDE_WALK_KEYS[frameIdx % 8]
      : {
          hipY: 40,
          chestDy: -14 + idleExhaleY,
          leanX: 0,
          packDx: 0,
          packDy: idleExhaleY,
          hairDx: 0,
          hairDy: 0,
          shadowRx: 11,
          nKnee: [1, 7],
          nAnkle: [0, 15],
          nShoe: 'flat',
          fKnee: [2, 7],
          fAnkle: [2, 15],
          fShoe: 'flat',
          nElbow: [-1, 5],
          nHand: [1, 10],
          fElbow: [2, 5],
          fHand: [3, 10]
        };

    const hipX = 32;
    const hipY = k.hipY;
    const chestY = hipY + k.chestDy;
    const shX = hipX + k.leanX;
    const shY = chestY + 4;

    // 1. Single backpack behind torso
    drawSingleBag(pb, bagStyle, p.bag, shX - 5 + k.packDx, chestY + 7 + k.packDy, 'side');

    // 2. Far arm (single-pass seamless bent limb!)
    drawJointedLimb(
      pb,
      shX + 1,
      shY,
      shX + k.fElbow[0],
      shY + k.fElbow[1],
      shX + k.fHand[0],
      shY + k.fHand[1],
      isFemale ? 2.2 : 2.6,
      isFemale ? 1.9 : 2.3,
      isFemale ? 1.7 : 2.0,
      farJacket,
      INK,
      SHIRT_WHITE,
      0.72
    );
    if (isFemale) {
      pb.roundRect(Math.round(shX + k.fHand[0]) - 2, Math.round(shY + k.fHand[1]) - 2, 4, 4, 2, farSkin, INK);
    } else {
      drawGlovedHand(pb, shX + k.fHand[0], shY + k.fHand[1], farSkin, farRamp(GLOVE_DARK), INK);
    }

    const isSkirt = bottomStyle === 'pleated_skirt' || bottomStyle === 'skirt';
    const isBareLegs = isSkirt || bottomStyle === 'shorts';
    const legMainRamp = isBareLegs ? p.skin : p.pants;
    const legFarRamp = isBareLegs ? farSkin : farPants;
    const legR0 = isFemale ? 3.1 : 3.5;
    const legR1 = isFemale ? 2.6 : 2.9;
    const legR2 = isFemale ? 2.2 : 2.4;

    // 3. Far leg (single-pass seamless hip->knee->ankle, ALWAYS rooted in pelvis!)
    drawJointedLimb(
      pb,
      hipX,
      hipY - 1,
      hipX + k.fKnee[0],
      hipY + k.fKnee[1],
      hipX + k.fAnkle[0],
      hipY + k.fAnkle[1],
      legR0,
      legR1,
      legR2,
      legFarRamp,
      INK,
      isBareLegs ? farRamp(SOCK_WHITE_RAMP) : undefined,
      0.72
    );
    drawSideShoe(pb, hipX + k.fAnkle[0], hipY + k.fAnkle[1], k.fShoe, farShoeUp, farShoeCuff, undefined, INK);

    // 4. Pelvis block / shorts base
    pb.roundRect(hipX - (isFemale ? 5 : 6), hipY - 3, isFemale ? 10 : 12, bottomStyle === 'shorts' ? 8 : 6, 2, p.pants, INK);

    // 5. Near leg (single-pass seamless foreground limb!)
    drawJointedLimb(
      pb,
      hipX,
      hipY - 1,
      hipX + k.nKnee[0],
      hipY + k.nKnee[1],
      hipX + k.nAnkle[0],
      hipY + k.nAnkle[1],
      legR0 + 0.1,
      legR1 + 0.1,
      legR2 + 0.1,
      legMainRamp,
      INK,
      isBareLegs ? SOCK_WHITE_RAMP : { ...p.pants, base: p.pants.hi },
      0.74
    );
    drawSideShoe(pb, hipX + k.nAnkle[0], hipY + k.nAnkle[1], k.nShoe, p.shoeUp, p.shoeCuff, isFemale ? '#fef08a' : '#facc15', INK);

    // Side skirt flare over upper legs when wearing skirt/pleated_skirt
    if (isSkirt) {
      const skW = bottomStyle === 'pleated_skirt' ? 14 : 12;
      const skH = bottomStyle === 'pleated_skirt' ? 9 : 10;
      pb.roundRect(hipX - Math.round(skW / 2), hipY - 2, skW, skH, 3, p.pants, INK);
      pb.rect(hipX - Math.round(skW / 2) + 2, hipY + skH - 4, skW - 4, 1, p.pants.hi);
      if (bottomStyle === 'pleated_skirt') {
        pb.rect(hipX - 3, hipY, 1, skH - 3, p.pants.deep);
        pb.rect(hipX + 1, hipY, 1, skH - 3, p.pants.deep);
        pb.rect(hipX + 4, hipY, 1, skH - 3, p.pants.sh);
      }
    }

    // 6. Torso jacket/cardigan & waist belt locked cleanly over pelvis seam
    const torsoW = isFemale ? 11 : 13;
    pb.roundRect(shX - Math.floor(torsoW / 2), chestY + 1, torsoW, hipY - chestY, 3, p.jacket, INK);
    if (isFemale) {
      // Subtle blouse collar peek at the neckline only (no full-height white stripe!)
      pb.rect(shX + 3, chestY + 2, 2, 3, SHIRT_WHITE.sh);
      pb.set(shX + 4, chestY + 2, SHIRT_WHITE.base);
      // Soft cardigan placket seam + tiny gold buttons
      pb.rect(shX + 3, chestY + 5, 1, hipY - chestY - 7, p.jacket.sh);
      pb.set(shX + 4, chestY + 6, '#fef08a');
      pb.set(shX + 4, chestY + 9, '#fef08a');
    } else {
      pb.rect(shX + 4, chestY + 2, 2, hipY - chestY - 3, SHIRT_WHITE.base);
    }
    if (bagStyle !== 'none') {
      const strapC = bagStyle === 'tactical' ? '#334155' : bagStyle === 'sport' ? '#e2e8f0' : bagStyle === 'purse' ? GOLD_JEWEL_RAMP.base : bagStyle === 'mini_backpack' ? p.bag.hi : STRAP_BROWN.base;
      pb.rect(shX - 2, chestY + 1, isFemale ? 1 : 2, 12, strapC);
    }
    pb.rect(hipX - (isFemale ? 5 : 6), hipY - 2, isFemale ? 10 : 12, isFemale ? 2 : 3, isFemale ? p.bag.sh : BELT_BROWN.base);
    pb.rect(hipX + (isFemale ? 3 : 4), hipY - 2, 2, isFemale ? 2 : 3, isFemale ? GOLD_JEWEL_RAMP.hi : BUCKLE_SILVER.hi);

    // 7. Collar, neck & rigid integer head (zero eye/hat shimmer!)
    const headX = shX + 1;
    const headY = chestY - 8;
    pb.roundRect(shX - (isFemale ? 4 : 5), chestY - 2, isFemale ? 8 : 10, 4, 2, p.jacket, INK);
    drawHoodBackdrop(headX, headY, 'side');
    pb.ellipse(headX, headY, isFemale ? 7.7 : 8.0, 7.6, p.skin, INK);
    // Soft, rounded Ghibli profile nose seamlessly matching the shaded cheek
    pb.rect(headX + 7, headY + 1, isFemale ? 1 : 2, 2, p.skin.sh);
    pb.set(headX + 7, headY + 3, p.skin.deep, 130);
    if (app.hatStyle !== 'hood') {
      pb.ellipse(headX - 4, headY + 1, 2.2, 2.6, p.skin, INK);
    }
    drawFaceDetails(headX, headY, 'side');
    drawHeadgear(headX, headY, 'side', k.hairDx, k.hairDy);

    // 8. Near arm (single-pass seamless bent limb!)
    drawJointedLimb(
      pb,
      shX,
      shY,
      shX + k.nElbow[0],
      shY + k.nElbow[1],
      shX + k.nHand[0],
      shY + k.nHand[1],
      isFemale ? 2.5 : 2.9,
      isFemale ? 2.1 : 2.5,
      isFemale ? 1.8 : 2.1,
      p.jacket,
      INK,
      SHIRT_WHITE,
      0.72
    );
    if (isFemale) {
      pb.roundRect(Math.round(shX + k.nHand[0]) - 2, Math.round(shY + k.nHand[1]) - 2, 4, 4, 2, p.skin, INK);
    } else {
      drawGlovedHand(pb, shX + k.nHand[0], shY + k.nHand[1], p.skin, GLOVE_DARK, INK);
    }
  } else {
    // =========================================================================
    // FRONT ('south') & BACK ('north') VIEWS — Integer-locked SEGA smoothness
    // =========================================================================
    const isBack = canonical === 'north';
    const k: FBKey = isMoving
      ? FB_WALK_KEYS[frameIdx % 8]
      : {
          hipY: 40,
          swayX: 0,
          twist: 0,
          packDx: 0,
          packDy: idleExhaleY,
          hairDy: 0,
          shadowRx: 13,
          lAnkleDy: 15,
          lKneeDx: 0,
          lShoe: 'flat',
          lDepth: 0,
          rAnkleDy: 15,
          rKneeDx: 0,
          rShoe: 'flat',
          rDepth: 0,
          lArmDy: 0,
          rArmDy: 0,
          lArmDepth: 0,
          rArmDepth: 0
        };

    const cx = 32 + k.swayX;
    const hipY = k.hipY;
    const chestY = hipY - 14 + idleExhaleY;
    const shY = chestY + 4;

    const isSkirt = bottomStyle === 'pleated_skirt' || bottomStyle === 'skirt';
    const isBareLegs = isSkirt || bottomStyle === 'shorts';

    const drawLeg = (side: -1 | 1) => {
      const ankleDy = side === -1 ? k.lAnkleDy : k.rAnkleDy;
      const kneeDx = side === -1 ? k.lKneeDx : k.rKneeDx;
      const shoePose = side === -1 ? k.lShoe : k.rShoe;
      const depth = side === -1 ? k.lDepth : k.rDepth;
      const isFar = isBack ? depth === 1 : depth === -1;
      const legRamp = isBareLegs ? (isFar ? farSkin : p.skin) : isFar ? farPants : p.pants;
      const upRamp = isFar ? farShoeUp : p.shoeUp;
      const cfRamp = isFar ? farShoeCuff : p.shoeCuff;

      const hx = cx + side * (isFemale ? 3.5 : 4);
      const kx = hx + kneeDx;
      const ky = hipY + Math.round(ankleDy * 0.5);
      const ax = hx + kneeDx;
      const ay = hipY + ankleDy;

      drawJointedLimb(
        pb,
        hx,
        hipY - 2,
        kx,
        ky,
        ax,
        ay,
        isFemale ? 3.1 : 3.5,
        isFemale ? 2.6 : 3.0,
        isFemale ? 2.1 : 2.5,
        legRamp,
        INK,
        isBareLegs ? (isFar ? farRamp(SOCK_WHITE_RAMP) : SOCK_WHITE_RAMP) : { ...legRamp, base: isFar ? legRamp.base : legRamp.hi },
        0.74
      );
      drawFBShoe(
        pb,
        ax,
        ay,
        shoePose,
        isBack ? 'north' : 'south',
        upRamp,
        cfRamp,
        isBack ? p.shoeCuff.hi : isFemale ? '#fef08a' : '#facc15',
        INK
      );
    };

    const drawArm = (side: -1 | 1) => {
      const armDy = side === -1 ? k.lArmDy : k.rArmDy;
      const depth = side === -1 ? k.lArmDepth : k.rArmDepth;
      const isFar = isBack ? depth === 1 : depth === -1;
      const armRamp = isFar ? farJacket : p.jacket;
      const skRamp = isFar ? farSkin : p.skin;
      const glRamp = isFar ? farRamp(GLOVE_DARK) : GLOVE_DARK;

      const sx = cx + side * (isFemale ? 8 : 9);
      const ex = sx + side * (isFemale ? 1.5 : 2);
      const ey = shY + 5 + Math.round(armDy * 0.5);
      const hx = sx + side * (isFemale ? 1.8 : 2);
      const hy = shY + 10 + armDy;

      drawJointedLimb(
        pb,
        sx,
        shY,
        ex,
        ey,
        hx,
        hy,
        isFemale ? 2.5 : 2.9,
        isFemale ? 2.1 : 2.5,
        isFemale ? 1.8 : 2.1,
        armRamp,
        INK,
        SHIRT_WHITE,
        0.72
      );
      if (isFemale) {
        // Delicate bare hands matching feminine styling
        pb.roundRect(Math.round(hx) - 2, Math.round(hy) - 2, 4, 4, 2, skRamp, INK);
      } else {
        drawGlovedHand(pb, hx, hy, skRamp, glRamp, INK);
      }
    };

    const leftLegFar = isBack ? k.lDepth === 1 : k.lDepth === -1;
    if (leftLegFar) {
      drawLeg(-1);
      drawLeg(1);
    } else {
      drawLeg(1);
      drawLeg(-1);
    }

    // Solid pelvis bridge / shorts / sculpted skirt over both hip sockets!
    if (bottomStyle === 'shorts') {
      pb.roundRect(cx - 7, hipY - 3, 15, 7, 2, p.pants, INK);
      pb.rect(cx - 1, hipY + 1, 2, 3, p.pants.deep);
    } else if (isSkirt) {
      const skW = bottomStyle === 'pleated_skirt' ? 20 : 18;
      const skH = bottomStyle === 'pleated_skirt' ? 9 : 10;
      pb.roundRect(cx - Math.floor(skW / 2) + 1, hipY - 2, skW - 2, 4, 1, p.pants, INK);
      pb.roundRect(cx - Math.floor(skW / 2), hipY + 1, skW, skH - 3, 2, p.pants, INK);
      pb.rect(cx - Math.floor(skW / 2) + 2, hipY + skH - 4, skW - 4, 1, p.pants.hi);
      if (bottomStyle === 'pleated_skirt') {
        for (let pxOff = -6; pxOff <= 6; pxOff += 4) {
          pb.rect(cx + pxOff, hipY, 1, skH - 3, p.pants.deep);
        }
      }
    } else {
      pb.roundRect(cx - (isFemale ? 7 : 8), hipY - 3, isFemale ? 15 : 17, 6, 2, p.pants, INK);
    }

    const lArmFar = isBack ? k.lArmDepth === 1 : k.lArmDepth === -1;
    const rArmFar = isBack ? k.rArmDepth === 1 : k.rArmDepth === -1;
    if (lArmFar) drawArm(-1);
    if (rArmFar) drawArm(1);

    if (!isBack) {
      drawSingleBag(pb, bagStyle, p.bag, cx, chestY + 7 + k.packDy, 'front');
    }

    // Torso jacket/cardigan & belt locked cleanly over pelvis
    const torsoW = isFemale ? 15 : 18;
    const torsoX = cx - Math.floor(torsoW / 2);
    pb.roundRect(torsoX, chestY + 1, torsoW, hipY - chestY, isFemale ? 4 : 3, p.jacket, INK);
    if (!isBack) {
      if (isFemale) {
        // Cute soft blouse neckline & pearl/gold cardigan buttons
        pb.roundRect(cx - 3, chestY + 1, 6, 5, 2, SHIRT_WHITE, '#475569');
        pb.rect(cx - 1, chestY + 6, 2, hipY - chestY - 7, p.jacket.sh);
        pb.set(cx, chestY + 7, '#fef08a');
        pb.set(cx, chestY + 10, '#fef08a');
      } else {
        pb.roundRect(cx - 3, chestY + 2, 6, hipY - chestY - 3, 1, SHIRT_WHITE, '#475569');
        pb.rect(cx + 5, chestY + 6, 2, 2, '#facc15');
      }
      drawSingleBag(pb, bagStyle, p.bag, cx, chestY + 7 + k.packDy, 'front');
    }
    if (isFemale) {
      pb.rect(cx - 7, hipY - 2, 15, 2, isBack ? p.bag.deep : p.bag.sh);
      if (!isBack) pb.roundRect(cx - 2, hipY - 3, 4, 3, 1, GOLD_JEWEL_RAMP, INK);
    } else {
      pb.rect(cx - 8, hipY - 2, 17, 3, isBack ? BELT_BROWN.sh : BELT_BROWN.base);
      if (!isBack) {
        pb.roundRect(cx - 2, hipY - 3, 5, 4, 0, BUCKLE_SILVER, INK);
      } else {
        pb.rect(cx - 5, hipY - 3, 2, 4, BELT_BROWN.deep);
        pb.rect(cx + 3, hipY - 3, 2, 4, BELT_BROWN.deep);
      }
    }

    // Single centered customizable backpack on back!
    if (isBack) {
      drawSingleBag(pb, bagStyle, p.bag, cx + k.packDx, chestY + 8 + k.packDy, 'back');
    }

    if (!lArmFar) drawArm(-1);
    if (!rArmFar) drawArm(1);

    // Collar & strictly rigid integer head (locked over spine for silky SEGA stability)
    const headX = cx;
    const headY = chestY - 8;
    pb.roundRect(cx - (isFemale ? 5 : 6), chestY - 2, isFemale ? 11 : 13, 4, 2, p.jacket, INK);
    if (!isBack) pb.rect(cx - 3, chestY - 1, 6, 3, p.skin.sh);

    if (!isBack) drawHoodBackdrop(headX, headY, 'front');

    const hidesSideEars =
      effectiveHair === 'long' || effectiveHair === 'wavy' || effectiveHair === 'bob';
    if (app.hatStyle !== 'hood' && !hidesSideEars) {
      pb.ellipse(headX - 9, headY + 1, 2.0, 2.4, p.skin, INK);
      pb.ellipse(headX + 9, headY + 1, 2.0, 2.4, p.skin, INK);
    }
    if (isBack && app.hatStyle !== 'hood' && app.hasGlasses && !hidesSideEars) {
      pb.set(headX - 8, headY - 1, '#182030');
      pb.set(headX + 8, headY - 1, '#182030');
    }

    const headRamp = isBack && effectiveHair !== 'bald' ? p.hair : p.skin;
    pb.ellipse(headX, headY, isFemale ? 8.6 : 8.8, 7.8, headRamp, INK);
    if (isBack && effectiveHair === 'bald' && app.hatStyle !== 'hood') {
      pb.rect(headX - 2, headY - 4, 4, 2, p.skin.spec ?? p.skin.hi);
    }
    if (!isBack) drawFaceDetails(headX, headY, 'front');
    drawHeadgear(headX, headY, isBack ? 'back' : 'front', 0, k.hairDy);
  }

  pb.autoOutline(INK);
  pb.blitToCanvas();
}

// ---- Sprite Caching & Silky SEGA Frame Timing ----

const spriteCache = new Map<string, HTMLCanvasElement>();
let sharedMirrorCanvas: HTMLCanvasElement | null = null;
let sharedMirrorCtx: CanvasRenderingContext2D | null = null;

function getAppearanceKey(app: PlayerAppearance): string {
  return [
    app.gender || 'fiú',
    app.skinTone,
    app.hairStyle,
    app.hairColor,
    app.hatStyle,
    app.jacketColor,
    app.pantsColor,
    app.bottomStyle || (app.gender === 'lány' ? 'pleated_skirt' : 'pants'),
    app.bagStyle || (app.gender === 'lány' ? 'mini_backpack' : 'classic'),
    app.bagColor || (app.gender === 'lány' ? '#e879a8' : '#3b82f6'),
    app.hasGlasses ? 1 : 0,
    app.hasBeard ? 1 : 0,
    app.hasEarrings ? 1 : 0,
    app.hasMakeup ? 1 : 0,
    app.expression || 'gentle'
  ].join('|');
}

function getHeroFrameCanvas(
  app: PlayerAppearance,
  dir: HeroDir4,
  frameIdx: number,
  isMoving: boolean
): HTMLCanvasElement | null {
  const key = `${getAppearanceKey(app)}|${dir}|${frameIdx}|${isMoving ? 1 : 0}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = SIZE;
  c.height = SIZE;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  const mirror = dir === 'west';
  const canonical: 'south' | 'north' | 'east' = mirror ? 'east' : dir;

  if (mirror) {
    if (!sharedMirrorCanvas) {
      sharedMirrorCanvas = document.createElement('canvas');
      sharedMirrorCanvas.width = SIZE;
      sharedMirrorCanvas.height = SIZE;
      sharedMirrorCtx = sharedMirrorCanvas.getContext('2d');
    }
    if (sharedMirrorCtx) {
      renderHeroFrame(sharedMirrorCtx, app, canonical, frameIdx, isMoving);
      ctx.save();
      ctx.translate(SIZE, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(sharedMirrorCanvas, 0, 0);
      ctx.restore();
    }
  } else {
    renderHeroFrame(ctx, app, canonical, frameIdx, isMoving);
  }

  if (spriteCache.size > 220) {
    const oldest = spriteCache.keys().next().value;
    if (oldest) spriteCache.delete(oldest);
  }
  spriteCache.set(key, c);
  return c;
}

export const WALK_FPS = 10.2;
export const WALK_FRAMES = 8;

// Calm SEGA Mega Drive breathing cadence: hold upright -> gentle 1px exhale -> hold -> rare blink!
const IDLE_TIMELINE = [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 2];
const IDLE_STEP_FPS = 4.2;

export function computeHeroAnimFrame(t: number, isMoving: boolean): number {
  if (isMoving) {
    return Math.floor(t * WALK_FPS) % WALK_FRAMES;
  }
  const slot = Math.floor(t * IDLE_STEP_FPS) % IDLE_TIMELINE.length;
  return IDLE_TIMELINE[slot];
}

const heroAtmoCache = new Map<string, HTMLCanvasElement>();
let sharedHeroWorkCanvas: HTMLCanvasElement | null = null;
let sharedHeroWorkCtx: CanvasRenderingContext2D | null = null;
let sharedBustCropCanvas: HTMLCanvasElement | null = null;
let sharedBustCropCtx: CanvasRenderingContext2D | null = null;

function getGradedHero128(
  app: PlayerAppearance,
  dir4: HeroDir4,
  frameIdx: number,
  isMoving: boolean
): HTMLCanvasElement | null {
  const key = `${getAppearanceKey(app)}|${dir4}|${isMoving ? 'w' : 'i'}|${frameIdx}`;
  const hit = heroAtmoCache.get(key);
  if (hit) return hit;

  const raw = getHeroFrameCanvas(app, dir4, frameIdx, isMoving);
  if (!raw) return null;

  const out = document.createElement('canvas');
  out.width = ATMO_SIZE;
  out.height = ATMO_SIZE;
  const octx = out.getContext('2d');
  if (octx) {
    renderAtmospheric128(raw, octx, { saturation: 0.60, grain: 9, warmRim: true });
  }
  if (heroAtmoCache.size > 220) {
    const oldest = heroAtmoCache.keys().next().value;
    if (oldest) heroAtmoCache.delete(oldest);
  }
  heroAtmoCache.set(key, out);
  return out;
}

/** Draws the atmospheric 128x128 dark-indie pixel-art customizable hero sprite. */
export function draw16BitHeroFrame(
  ctx: CanvasRenderingContext2D,
  app: PlayerAppearance,
  dir: HeroDir8,
  t: number,
  isMoving: boolean,
  hideGroundShadow = false
): boolean {
  const dir4 = toDir4(dir);
  const frameIdx = computeHeroAnimFrame(t, isMoving);
  const frame = getGradedHero128(app, dir4, frameIdx, isMoving);
  if (!frame) return false;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, ATMO_SIZE, ATMO_SIZE);

  if (!hideGroundShadow) {
    let shadowRx = dir4 === 'east' || dir4 === 'west' ? 22 : 26;
    if (isMoving) {
      shadowRx =
        (dir4 === 'east' || dir4 === 'west'
          ? SIDE_WALK_KEYS[frameIdx % 8].shadowRx
          : FB_WALK_KEYS[frameIdx % 8].shadowRx) * 2;
    }

    // Soft atmospheric contact shadow matching terrazzo floor
    const sg = ctx.createRadialGradient(64, 119, 3, 64, 119, shadowRx);
    sg.addColorStop(0, 'rgba(12, 14, 16, 0.50)');
    sg.addColorStop(0.7, 'rgba(14, 16, 18, 0.25)');
    sg.addColorStop(1, 'rgba(14, 16, 18, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(64 - shadowRx, 112, shadowRx * 2, 14);
  }

  ctx.drawImage(frame, 0, 0);
  return true;
}

/** Crisp zoomed atmospheric mirror bust (80x80) cropped cleanly from the customizable 'south' hero! */
export function draw16BitHeroMirrorBust(
  ctx: CanvasRenderingContext2D,
  app: PlayerAppearance,
  t: number
): boolean {
  const frameIdx = computeHeroAnimFrame(t, false);
  const raw = getHeroFrameCanvas(app, 'south', frameIdx, false);
  if (!raw) return false;

  if (!sharedBustCropCanvas) {
    sharedBustCropCanvas = document.createElement('canvas');
    sharedBustCropCanvas.width = 40;
    sharedBustCropCanvas.height = 40;
    sharedBustCropCtx = sharedBustCropCanvas.getContext('2d');
  }
  if (!sharedHeroWorkCanvas) {
    sharedHeroWorkCanvas = document.createElement('canvas');
    sharedHeroWorkCanvas.width = 80;
    sharedHeroWorkCanvas.height = 80;
    sharedHeroWorkCtx = sharedHeroWorkCanvas.getContext('2d');
  }
  if (!sharedBustCropCtx || !sharedHeroWorkCtx) return false;

  sharedBustCropCtx.imageSmoothingEnabled = false;
  sharedBustCropCtx.clearRect(0, 0, 40, 40);
  sharedBustCropCtx.drawImage(raw, 13, 1, 38, 38, 1, 2, 38, 38);

  renderAtmospheric128(sharedBustCropCanvas, sharedHeroWorkCtx, {
    saturation: 0.66,
    grain: 6,
    warmRim: true,
    brightness: 1.06
  });

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 80, 80);

  const bg = ctx.createRadialGradient(40, 36, 4, 40, 36, 44);
  bg.addColorStop(0, 'rgba(224, 186, 128, 0.22)');
  bg.addColorStop(1, 'rgba(18, 22, 26, 0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 80, 80);

  ctx.drawImage(sharedHeroWorkCanvas, 0, 0);
  return true;
}
