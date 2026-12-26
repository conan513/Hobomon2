import { BodyBuildId, BodyShapeId, HeadShapeId, PlayerAppearance } from '../types/game';
import { HeroDir4, HeroDir8, toDir4 } from './hero16BitSprite';

// Clean, friendly, everyday Bob's Burgers-inspired 2D adult-cartoon hero renderer.
// Renders smooth vector shapes with thick uniform dark rounded outlines and crisp flat cel-shading
// at native 256x256 resolution while supporting 100% of live PlayerAppearance customizations.

const INK = '#14100f';

function hexToRgb(hex: string): [number, number, number] {
  if (!hex || typeof hex !== 'string') return [200, 160, 130];
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [200, 160, 130];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function shadeHex(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r * factor)}, ${clamp(g * factor)}, ${clamp(b * factor)})`;
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r1 + (r2 - r1) * t)}, ${clamp(g1 + (g2 - g1) * t)}, ${clamp(b1 + (b2 - b1) * t)})`;
}

interface FaceMetrics {
  halfW: number;
  headH: number;
  neckHalfW: number;
  cheekBulge: number;
  jawFlat: number;
  topScale: number;
  noseW: number;
  noseH: number;
  eyeSpread: number;
  eyeR: number;
  earSize: number;
  chinCurve: number;
}

interface BodyMetrics {
  shoulderW: number;
  waistW: number;
  hipW: number;
  armW: number;
  legW: number;
  heightScale: number;
}

function getBodyMetrics(
  build: BodyBuildId | undefined,
  shape: BodyShapeId | undefined,
  isFemale: boolean
): BodyMetrics {
  const baseW = isFemale ? 54 : 60;
  const buildMap: Record<BodyBuildId, { w: number; h: number; limb: number }> = {
    skinny: { w: 0.84, h: 1.03, limb: 0.82 },
    normal: { w: 1.0, h: 1.0, limb: 1.0 },
    athletic: { w: 1.08, h: 1.03, limb: 1.06 },
    chubby: { w: 1.19, h: 0.98, limb: 1.14 },
    stocky: { w: 1.24, h: 0.92, limb: 1.18 },
    heavy: { w: 1.34, h: 0.99, limb: 1.26 }
  };
  const shapeMap: Record<BodyShapeId, { sh: number; wa: number; hi: number }> = {
    balanced: { sh: 1.0, wa: 1.0, hi: 1.0 },
    inverted_triangle: { sh: 1.18, wa: 0.9, hi: 0.86 },
    pear: { sh: 0.88, wa: 1.0, hi: 1.2 },
    rectangle: { sh: 1.05, wa: 1.08, hi: 1.05 },
    apple: { sh: 1.01, wa: 1.24, hi: 1.07 },
    hourglass: { sh: 1.12, wa: 0.84, hi: 1.17 }
  };
  const bm = buildMap[build || 'normal'] || buildMap.normal;
  const sm = shapeMap[shape || (isFemale ? 'hourglass' : 'balanced')] || shapeMap.balanced;
  return {
    shoulderW: baseW * bm.w * sm.sh,
    waistW: baseW * bm.w * sm.wa,
    hipW: baseW * bm.w * sm.hi,
    armW: 17 * bm.limb,
    legW: 17 * bm.limb * (0.65 + sm.hi * 0.35),
    heightScale: bm.h
  };
}

function getFaceMetrics(shape: HeadShapeId | undefined, isFemale: boolean): FaceMetrics {
  switch (shape) {
    case 'slim':
      return {
        halfW: isFemale ? 27 : 28,
        headH: 60,
        neckHalfW: 16.5,
        cheekBulge: 1.5,
        jawFlat: 0,
        topScale: 0.96,
        noseW: 5.5,
        noseH: 10,
        eyeSpread: 12.2,
        eyeR: 7.4,
        earSize: 6.2,
        chinCurve: 0.35
      };
    case 'square':
      return {
        halfW: isFemale ? 31 : 33,
        headH: 55,
        neckHalfW: 21.5,
        cheekBulge: 0,
        jawFlat: 5.5,
        topScale: 1.06,
        noseW: 6.8,
        noseH: 11.5,
        eyeSpread: 13.8,
        eyeR: 7.0,
        earSize: 7.0,
        chinCurve: 0.1
      };
    case 'round':
      return {
        halfW: isFemale ? 34 : 36,
        headH: 54,
        neckHalfW: 23,
        cheekBulge: 5.5,
        jawFlat: 1.5,
        topScale: 0.96,
        noseW: 7.2,
        noseH: 10.5,
        eyeSpread: 14.5,
        eyeR: 7.2,
        earSize: 7.2,
        chinCurve: 0.55
      };
    case 'pear':
      return {
        halfW: isFemale ? 31 : 33,
        headH: 57,
        neckHalfW: 22.5,
        cheekBulge: 5.2,
        jawFlat: 4.0,
        topScale: 0.84,
        noseW: 6.6,
        noseH: 10.8,
        eyeSpread: 13.0,
        eyeR: 7.2,
        earSize: 6.8,
        chinCurve: 0.45
      };
    case 'heart':
      return {
        halfW: isFemale ? 30.5 : 32,
        headH: 58,
        neckHalfW: 16.0,
        cheekBulge: 2.0,
        jawFlat: -1.5,
        topScale: 1.12,
        noseW: 5.8,
        noseH: 10.2,
        eyeSpread: 13.8,
        eyeR: 7.5,
        earSize: 6.4,
        chinCurve: 0.25
      };
    case 'wide':
      return {
        halfW: isFemale ? 36 : 38.5,
        headH: 53,
        neckHalfW: 24,
        cheekBulge: 4.5,
        jawFlat: 3.5,
        topScale: 1.03,
        noseW: 7.4,
        noseH: 10.4,
        eyeSpread: 15.2,
        eyeR: 7.1,
        earSize: 7.3,
        chinCurve: 0.42
      };
    case 'classic':
    default:
      return {
        halfW: isFemale ? 29.5 : 31.5,
        headH: 57,
        neckHalfW: 19.5,
        cheekBulge: 2.2,
        jawFlat: 2.0,
        topScale: 1.0,
        noseW: 6.2,
        noseH: 10.8,
        eyeSpread: 13.2,
        eyeR: 7.3,
        earSize: 6.6,
        chinCurve: 0.32
      };
  }
}

function getHatColor(hatStyle: PlayerAppearance['hatStyle'], jacketColor: string): string {
  switch (hatStyle) {
    case 'cap_red':
      return '#dc2626';
    case 'cap_black':
      return '#262b38';
    case 'beanie':
      return '#0f766e';
    case 'hood':
      return jacketColor;
    case 'bow':
      return '#ec4899';
    case 'headband':
      return '#e11d48';
    case 'beret':
      return '#881337';
    case 'sunhat':
      return '#e6c280';
    default:
      return '#334155';
  }
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function strokeAndFill(
  ctx: CanvasRenderingContext2D,
  fill: string,
  lineWidth: number,
  stroke = INK
) {
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

/**
 * Draws the signature Bob's Burgers chinless head-and-neck silhouette path (front or back view).
 */
function traceFrontHeadNeck(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  m: FaceMetrics,
  neckBottomY: number
) {
  const w = m.halfW;
  const tw = w * m.topScale;
  const nw = m.neckHalfW;
  const eyeLineY = topY + m.headH * 0.56;
  const cheekY = topY + m.headH * 0.82;
  ctx.beginPath();
  // Top crown curving smoothly across forehead
  ctx.moveTo(cx - tw * 0.86, topY + m.headH * 0.24);
  ctx.bezierCurveTo(
    cx - tw * 0.72,
    topY - 2,
    cx + tw * 0.72,
    topY - 2,
    cx + tw * 0.86,
    topY + m.headH * 0.24
  );
  // Right temple curving softly into cheek and chinless neck
  ctx.bezierCurveTo(
    cx + w + m.cheekBulge,
    eyeLineY,
    cx + w + m.cheekBulge * 0.8 + m.jawFlat * 0.5,
    cheekY,
    cx + nw + m.jawFlat * 0.35,
    cheekY + (neckBottomY - cheekY) * 0.55
  );
  ctx.quadraticCurveTo(
    cx + nw * 0.94,
    neckBottomY - 6,
    cx + nw * 0.92,
    neckBottomY
  );
  // Neck bottom hidden behind collar
  ctx.lineTo(cx - nw * 0.92, neckBottomY);
  // Left neck rising smoothly into cheek and temple
  ctx.quadraticCurveTo(
    cx - nw * 0.94,
    neckBottomY - 6,
    cx - nw - m.jawFlat * 0.35,
    cheekY + (neckBottomY - cheekY) * 0.55
  );
  ctx.bezierCurveTo(
    cx - w - m.cheekBulge * 0.8 - m.jawFlat * 0.5,
    cheekY,
    cx - w - m.cheekBulge,
    eyeLineY,
    cx - tw * 0.86,
    topY + m.headH * 0.24
  );
  ctx.closePath();
}

/**
 * Draws the signature Bob's Burgers 3/4 side-profile head-and-neck silhouette facing RIGHT (+X).
 */
function traceSideHeadNeck(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  m: FaceMetrics,
  neckBottomY: number
) {
  const w = m.halfW * 0.88;
  const nw = m.neckHalfW * 0.86;
  const frontX = cx + w * 0.78;
  const backX = cx - w * 0.88;
  const browY = topY + m.headH * 0.42;
  const jawY = topY + m.headH * 0.88;
  ctx.beginPath();
  // Start back of crown
  ctx.moveTo(backX, topY + m.headH * 0.26);
  ctx.bezierCurveTo(backX + 4, topY - 2, frontX - 4, topY - 2, frontX - 2, topY + m.headH * 0.25);
  // Forehead -> gentle slope down front face -> Bob's Burgers chinless throat curve
  ctx.bezierCurveTo(frontX + 4, browY, frontX + 6 + m.cheekBulge * 0.5, jawY - 6, cx + nw * 0.7, jawY + 6);
  ctx.quadraticCurveTo(cx + nw * 0.52, neckBottomY - 5, cx + nw * 0.55, neckBottomY);
  // Bottom neck
  ctx.lineTo(cx - nw * 0.85, neckBottomY);
  // Back of neck sloping smoothly up into skull
  ctx.bezierCurveTo(
    cx - nw * 0.86,
    jawY + 4,
    backX - 2,
    browY + 18,
    backX,
    topY + m.headH * 0.26
  );
  ctx.closePath();
}

function drawBackHairLayer(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  m: FaceMetrics,
  hairStyle: PlayerAppearance['hairStyle'],
  hairColor: string,
  hairSh: string,
  lw: number,
  sideView = false,
  sway = 0
) {
  if (hairStyle === 'bald' || hairStyle === 'short' || hairStyle === 'messy') return;
  const w = m.halfW;
  const earY = topY + m.headH * 0.58;

  if (hairStyle === 'long') {
    ctx.beginPath();
    if (sideView) {
      ctx.moveTo(cx - w * 0.86, topY + m.headH * 0.18);
      ctx.quadraticCurveTo(cx - w * 1.25, topY + m.headH * 0.75, cx - w * 1.05 + sway, topY + m.headH * 1.55);
      ctx.quadraticCurveTo(cx - w * 0.3, topY + m.headH * 1.65, cx + w * 0.05 + sway * 0.5, topY + m.headH * 1.48);
      ctx.lineTo(cx + w * 0.05, topY + m.headH * 0.35);
    } else {
      ctx.moveTo(cx - w * 1.04, topY + m.headH * 0.22);
      ctx.quadraticCurveTo(cx - w * 1.28, topY + m.headH * 0.9, cx - w * 1.18 + sway, topY + m.headH * 1.52);
      ctx.quadraticCurveTo(cx, topY + m.headH * 1.66, cx + w * 1.18 + sway, topY + m.headH * 1.52);
      ctx.quadraticCurveTo(cx + w * 1.28, topY + m.headH * 0.9, cx + w * 1.04, topY + m.headH * 0.22);
    }
    ctx.closePath();
    strokeAndFill(ctx, hairSh, lw);
  } else if (hairStyle === 'wavy') {
    // Classic Linda Belcher-inspired upturned soft bob flare!
    ctx.beginPath();
    if (sideView) {
      ctx.moveTo(cx - w * 0.75, topY + m.headH * 0.22);
      ctx.bezierCurveTo(
        cx - w * 1.18,
        topY + m.headH * 0.75,
        cx - w * 1.32,
        topY + m.headH * 1.22,
        cx - w * 0.8 + sway,
        topY + m.headH * 1.34
      );
      ctx.quadraticCurveTo(cx - w * 0.1, topY + m.headH * 1.36, cx + w * 0.1, topY + m.headH * 1.12);
      ctx.lineTo(cx - w * 0.1, topY + m.headH * 0.3);
    } else {
      ctx.moveTo(cx - w * 1.08, topY + m.headH * 0.24);
      ctx.bezierCurveTo(
        cx - w * 1.22,
        topY + m.headH * 0.88,
        cx - w * 1.44 + sway,
        topY + m.headH * 1.16,
        cx - w * 1.16 + sway,
        topY + m.headH * 1.28
      );
      ctx.quadraticCurveTo(cx, topY + m.headH * 1.4, cx + w * 1.16 + sway, topY + m.headH * 1.28);
      ctx.bezierCurveTo(
        cx + w * 1.44 + sway,
        topY + m.headH * 1.16,
        cx + w * 1.22,
        topY + m.headH * 0.88,
        cx + w * 1.08,
        topY + m.headH * 0.24
      );
    }
    ctx.closePath();
    strokeAndFill(ctx, hairSh, lw);
  } else if (hairStyle === 'bob') {
    // Classic Tina Belcher smooth curved bob!
    ctx.beginPath();
    if (sideView) {
      ctx.moveTo(cx - w * 0.88, topY + m.headH * 0.18);
      ctx.bezierCurveTo(cx - w * 1.22, topY + m.headH * 0.72, cx - w * 1.08, topY + m.headH * 1.08, cx - w * 0.1, topY + m.headH * 1.02);
      ctx.lineTo(cx, topY + m.headH * 0.26);
    } else {
      ctx.moveTo(cx - w * 1.08, topY + m.headH * 0.2);
      ctx.bezierCurveTo(cx - w * 1.32, topY + m.headH * 0.85, cx - w * 1.06, topY + m.headH * 1.1, cx - w * 0.45, topY + m.headH * 1.06);
      ctx.lineTo(cx + w * 0.45, topY + m.headH * 1.06);
      ctx.bezierCurveTo(cx + w * 1.06, topY + m.headH * 1.1, cx + w * 1.32, topY + m.headH * 0.85, cx + w * 1.08, topY + m.headH * 0.2);
    }
    ctx.closePath();
    strokeAndFill(ctx, hairSh, lw);
  } else if (hairStyle === 'ponytail') {
    ctx.beginPath();
    if (sideView) {
      ctx.moveTo(cx - w * 0.82, topY + m.headH * 0.34);
      ctx.bezierCurveTo(
        cx - w * 1.55,
        topY + m.headH * 0.3,
        cx - w * 1.55 + sway,
        topY + m.headH * 1.18,
        cx - w * 1.08 + sway,
        topY + m.headH * 1.48
      );
      ctx.quadraticCurveTo(cx - w * 0.92, topY + m.headH * 0.9, cx - w * 0.72, topY + m.headH * 0.52);
    } else {
      ctx.moveTo(cx + w * 0.75, earY - 4);
      ctx.bezierCurveTo(
        cx + w * 1.48,
        earY - 8,
        cx + w * 1.56 + sway,
        earY + 34,
        cx + w * 1.16 + sway,
        earY + 54
      );
      ctx.quadraticCurveTo(cx + w * 0.96, earY + 24, cx + w * 0.7, earY + 12);
    }
    ctx.closePath();
    strokeAndFill(ctx, hairColor, lw);
  } else if (hairStyle === 'twin_tails') {
    // Classic Louise-style peeking twin pigtails!
    const drawTail = (side: -1 | 1) => {
      if (sideView && side === 1) return;
      const sx = sideView ? cx - w * 0.84 : cx + side * w * 0.88;
      ctx.beginPath();
      ctx.moveTo(sx, earY - 2);
      ctx.bezierCurveTo(
        sx + side * 22,
        earY - 6,
        sx + side * 26 + sway,
        earY + 22,
        sx + side * 12 + sway,
        earY + 42
      );
      ctx.quadraticCurveTo(sx + side * 2, earY + 20, sx, earY + 10);
      ctx.closePath();
      strokeAndFill(ctx, hairColor, lw);
      // Small hair tie
      ctx.beginPath();
      ctx.arc(sx + side * 3, earY + 2, 4.5, 0, Math.PI * 2);
      strokeAndFill(ctx, '#ec4899', lw * 0.72);
    };
    drawTail(-1);
    drawTail(1);
  } else if (hairStyle === 'bun') {
    const bx = sideView ? cx - w * 0.82 : cx;
    const by = sideView ? topY + m.headH * 0.08 : topY - 12;
    ctx.beginPath();
    ctx.arc(bx, by, 13.5, 0, Math.PI * 2);
    strokeAndFill(ctx, hairColor, lw);
    // Hair tie band
    ctx.beginPath();
    ctx.ellipse(bx, by + 9, 8.5, 3.2, sideView ? -0.5 : 0, 0, Math.PI * 2);
    strokeAndFill(ctx, '#e11d48', lw * 0.65);
  }
}

function drawFrontHairLayer(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  m: FaceMetrics,
  hairStyle: PlayerAppearance['hairStyle'],
  hairColor: string,
  hairHi: string,
  lw: number,
  sideView = false,
  backView = false
) {
  if (hairStyle === 'bald') return;
  const w = m.halfW;
  const bangY = topY + m.headH * 0.34;

  if (backView) {
    // Full solid clean back-of-head hair cap
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.98, topY + m.headH * 0.28);
    ctx.bezierCurveTo(cx - w * 0.82, topY - 10, cx + w * 0.82, topY - 10, cx + w * 0.98, topY + m.headH * 0.28);
    const botY = hairStyle === 'short' ? topY + m.headH * 0.72 : hairStyle === 'messy' ? topY + m.headH * 0.76 : topY + m.headH * 0.96;
    ctx.quadraticCurveTo(cx + w * 0.96, botY, cx, botY + 4);
    ctx.quadraticCurveTo(cx - w * 0.96, botY, cx - w * 0.98, topY + m.headH * 0.28);
    ctx.closePath();
    strokeAndFill(ctx, hairColor, lw);
    // Subtle top sheen arc
    ctx.beginPath();
    ctx.arc(cx - 4, topY + 14, w * 0.42, Math.PI * 1.15, Math.PI * 1.68);
    ctx.strokeStyle = hairHi;
    ctx.lineWidth = lw * 1.15;
    ctx.lineCap = 'round';
    ctx.stroke();
    return;
  }

  ctx.beginPath();
  if (sideView) {
    const frontX = cx + w * 0.78;
    const backX = cx - w * 0.88;
    ctx.moveTo(backX - 2, topY + m.headH * 0.56);
    ctx.bezierCurveTo(backX - 10, topY + m.headH * 0.14, backX + 6, topY - 10, cx + 6, topY - 8);
    if (hairStyle === 'messy') {
      ctx.lineTo(frontX - 12, topY - 16);
      ctx.lineTo(frontX - 2, topY - 3);
      ctx.lineTo(frontX + 10, topY - 1);
      ctx.lineTo(frontX + 3, bangY - 3);
      ctx.quadraticCurveTo(cx + 8, bangY - 10, cx - 2, bangY + 4);
    } else if (hairStyle === 'short') {
      ctx.quadraticCurveTo(frontX + 4, topY - 4, frontX + 4, topY + m.headH * 0.2);
      ctx.quadraticCurveTo(cx + 12, bangY - 10, cx - 2, bangY + 2);
    } else {
      // Smooth bangs for bob/wavy/long/ponytail/bun/twin_tails
      ctx.quadraticCurveTo(frontX + 6, topY - 4, frontX + 6, bangY - 2);
      ctx.quadraticCurveTo(cx + 10, bangY - 4, cx - 4, bangY + 2);
    }
    ctx.quadraticCurveTo(cx - 12, topY + m.headH * 0.52, backX - 2, topY + m.headH * 0.56);
  } else {
    // Front view hair cap matching Bob's Burgers rounded dome silhouettes
    ctx.moveTo(cx - w * 0.96, topY + m.headH * 0.44);
    ctx.bezierCurveTo(cx - w * 1.12, topY + m.headH * 0.04, cx - w * 0.65, topY - 11, cx, topY - 10);
    if (hairStyle === 'messy') {
      // Clean cheeky adult-cartoon quiff/tufts (like Jimmy Jr. / Bob!)
      ctx.lineTo(cx + w * 0.14, topY - 18);
      ctx.lineTo(cx + w * 0.34, topY - 8);
      ctx.lineTo(cx + w * 0.58, topY - 13);
      ctx.bezierCurveTo(cx + w * 1.05, topY + 2, cx + w * 1.1, topY + m.headH * 0.16, cx + w * 0.96, topY + m.headH * 0.44);
      ctx.quadraticCurveTo(cx + w * 0.72, bangY - 6, cx + w * 0.44, bangY - 4);
      ctx.quadraticCurveTo(cx + w * 0.14, bangY + 4, cx - w * 0.12, bangY - 6);
      ctx.quadraticCurveTo(cx - w * 0.54, bangY + 2, cx - w * 0.96, topY + m.headH * 0.44);
    } else if (hairStyle === 'short') {
      ctx.bezierCurveTo(cx + w * 0.65, topY - 11, cx + w * 1.12, topY + m.headH * 0.04, cx + w * 0.96, topY + m.headH * 0.44);
      ctx.quadraticCurveTo(cx + w * 0.7, topY + m.headH * 0.2, cx, topY + m.headH * 0.19);
      ctx.quadraticCurveTo(cx - w * 0.7, topY + m.headH * 0.2, cx - w * 0.96, topY + m.headH * 0.44);
    } else if (hairStyle === 'bob' || hairStyle === 'twin_tails') {
      ctx.bezierCurveTo(cx + w * 0.65, topY - 11, cx + w * 1.12, topY + m.headH * 0.04, cx + w * 0.98, topY + m.headH * 0.46);
      ctx.quadraticCurveTo(cx + w * 0.5, bangY, cx, bangY - 1);
      ctx.quadraticCurveTo(cx - w * 0.5, bangY, cx - w * 0.98, topY + m.headH * 0.46);
    } else {
      // Side-swept clean bangs (wavy, long, ponytail, bun)
      ctx.bezierCurveTo(cx + w * 0.65, topY - 11, cx + w * 1.12, topY + m.headH * 0.04, cx + w * 0.98, topY + m.headH * 0.46);
      ctx.quadraticCurveTo(cx + w * 0.62, bangY - 6, cx + w * 0.12, topY + m.headH * 0.18);
      ctx.quadraticCurveTo(cx - w * 0.48, bangY - 2, cx - w * 0.98, topY + m.headH * 0.46);
    }
  }
  ctx.closePath();
  strokeAndFill(ctx, hairColor, lw);

  // Subtle flat cel-highlight band on upper hair
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx - (sideView ? 4 : 6), topY + 12, w * 0.44, Math.PI * 1.18, Math.PI * 1.68);
  ctx.strokeStyle = hairHi;
  ctx.lineWidth = lw * 1.05;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // Signature tiny yellow barrette clip on Bob's Burgers bob hairstyle!
  if (hairStyle === 'bob' && !sideView) {
    drawRoundedRectPath(ctx, cx - w * 0.64, topY + m.headH * 0.18, 9, 3.8, 1.8);
    strokeAndFill(ctx, '#facc15', lw * 0.55);
  }
}

function drawHeadwear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  m: FaceMetrics,
  hatStyle: PlayerAppearance['hatStyle'],
  jacketColor: string,
  lw: number,
  sideView = false,
  backView = false
) {
  if (!hatStyle || hatStyle === 'none') return;
  const w = m.halfW;
  const color = getHatColor(hatStyle, jacketColor);
  const hi = shadeHex(color, 1.24);
  const sh = shadeHex(color, 0.72);

  if (hatStyle === 'cap_red' || hatStyle === 'cap_black') {
    // Clean curved baseball cap
    ctx.beginPath();
    ctx.moveTo(cx - w * 1.02, topY + m.headH * 0.24);
    ctx.bezierCurveTo(cx - w * 0.92, topY - 14, cx + w * 0.92, topY - 14, cx + w * 1.02, topY + m.headH * 0.24);
    ctx.closePath();
    strokeAndFill(ctx, color, lw);

    // Highlight stripe on cap dome
    ctx.beginPath();
    ctx.arc(cx - 4, topY + 10, w * 0.46, Math.PI * 1.18, Math.PI * 1.58);
    ctx.strokeStyle = hi;
    ctx.lineWidth = lw * 0.85;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Button on top
    ctx.beginPath();
    ctx.arc(cx, topY - 10, 3.2, 0, Math.PI * 2);
    strokeAndFill(ctx, sh, lw * 0.75);

    if (!backView) {
      // Crisp curved visor bill
      ctx.beginPath();
      if (sideView) {
        ctx.moveTo(cx + w * 0.1, topY + m.headH * 0.24);
        ctx.quadraticCurveTo(cx + w * 1.48, topY + m.headH * 0.21, cx + w * 1.44, topY + m.headH * 0.34);
        ctx.quadraticCurveTo(cx + w * 0.6, topY + m.headH * 0.3, cx + w * 0.05, topY + m.headH * 0.27);
      } else {
        ctx.moveTo(cx - w * 0.98, topY + m.headH * 0.24);
        ctx.quadraticCurveTo(cx, topY + m.headH * 0.12, cx + w * 0.98, topY + m.headH * 0.24);
        ctx.quadraticCurveTo(cx + w * 0.72, topY + m.headH * 0.34, cx, topY + m.headH * 0.3);
        ctx.quadraticCurveTo(cx - w * 0.72, topY + m.headH * 0.34, cx - w * 0.98, topY + m.headH * 0.24);
      }
      ctx.closePath();
      strokeAndFill(ctx, sh, lw);
    }
  } else if (hatStyle === 'beanie') {
    // Clean cozy knit beanie (no holes!)
    ctx.beginPath();
    ctx.moveTo(cx - w * 1.06, topY + m.headH * 0.24);
    ctx.bezierCurveTo(cx - w * 0.96, topY - 18, cx + w * 0.96, topY - 18, cx + w * 1.06, topY + m.headH * 0.24);
    ctx.closePath();
    strokeAndFill(ctx, color, lw);
    // Clean fold cuff
    drawRoundedRectPath(ctx, cx - w * 1.08, topY + m.headH * 0.12, w * 2.16, 13, 6);
    strokeAndFill(ctx, sh, lw);
    // Subtle knit lines
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.45;
    for (let i = -2; i <= 2; i++) {
      const lx = cx + i * (w * 0.34);
      ctx.beginPath();
      ctx.moveTo(lx, topY + m.headH * 0.14);
      ctx.lineTo(lx, topY + m.headH * 0.33);
      ctx.stroke();
    }
    // Pom-pom
    ctx.beginPath();
    ctx.arc(cx, topY - 16, 6.5, 0, Math.PI * 2);
    strokeAndFill(ctx, hi, lw * 0.8);
  } else if (hatStyle === 'hood') {
    ctx.beginPath();
    ctx.moveTo(cx - w * 1.14, topY + m.headH * 0.56);
    ctx.bezierCurveTo(cx - w * 1.24, topY - 12, cx + w * 1.24, topY - 12, cx + w * 1.14, topY + m.headH * 0.56);
    if (backView) {
      ctx.lineTo(cx + w * 1.05, topY + m.headH * 0.98);
      ctx.lineTo(cx - w * 1.05, topY + m.headH * 0.98);
    } else {
      ctx.lineTo(cx + w * 0.96, topY + m.headH * 0.34);
      ctx.bezierCurveTo(cx + w * 0.82, topY - 2, cx - w * 0.82, topY - 2, cx - w * 0.96, topY + m.headH * 0.34);
    }
    ctx.closePath();
    strokeAndFill(ctx, color, lw);
  } else if (hatStyle === 'bow') {
    const bx = sideView ? cx + w * 0.18 : cx + w * 0.5;
    const by = topY + 2;
    ctx.beginPath();
    ctx.ellipse(bx - 10, by, 10, 6.5, -0.35, 0, Math.PI * 2);
    strokeAndFill(ctx, color, lw * 0.85);
    ctx.beginPath();
    ctx.ellipse(bx + 10, by, 10, 6.5, 0.35, 0, Math.PI * 2);
    strokeAndFill(ctx, color, lw * 0.85);
    ctx.beginPath();
    ctx.arc(bx, by, 4.8, 0, Math.PI * 2);
    strokeAndFill(ctx, hi, lw * 0.8);
  } else if (hatStyle === 'headband') {
    ctx.beginPath();
    ctx.ellipse(cx, topY + m.headH * 0.18, w * 1.03, 5.2, 0, Math.PI, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.55;
    ctx.stroke();
  } else if (hatStyle === 'beret') {
    ctx.beginPath();
    ctx.ellipse(cx + (sideView ? -2 : 4), topY + 4, w * 1.15, 13, sideView ? -0.14 : -0.12, 0, Math.PI * 2);
    strokeAndFill(ctx, color, lw);
    ctx.beginPath();
    ctx.moveTo(cx + 2, topY - 8);
    ctx.lineTo(cx + 4, topY - 14);
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.9;
    ctx.stroke();
  } else if (hatStyle === 'sunhat') {
    ctx.beginPath();
    ctx.ellipse(cx, topY + m.headH * 0.2, w * 1.56, 10, 0, 0, Math.PI * 2);
    strokeAndFill(ctx, color, lw);
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.96, topY + m.headH * 0.18);
    ctx.bezierCurveTo(cx - w * 0.86, topY - 15, cx + w * 0.86, topY - 15, cx + w * 0.96, topY + m.headH * 0.18);
    ctx.closePath();
    strokeAndFill(ctx, color, lw);
    drawRoundedRectPath(ctx, cx - w * 0.94, topY + m.headH * 0.08, w * 1.88, 6.5, 3);
    strokeAndFill(ctx, '#be123c', lw * 0.65);
  }
}

function drawFaceDetails(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  m: FaceMetrics,
  app: PlayerAppearance,
  blink: boolean,
  lw: number,
  sideView = false
) {
  const isFemale = app.gender === 'lány';
  const skinSh = shadeHex(app.skinTone, 0.84);
  const browColor = app.hairStyle === 'bald' ? '#57534e' : shadeHex(app.hairColor, 0.72);
  const eyeY = topY + m.headH * 0.5;
  const exLeft = sideView ? cx + m.eyeSpread * 0.35 : cx - m.eyeSpread;
  const exRight = sideView ? cx + m.eyeSpread * 1.48 : cx + m.eyeSpread;
  const expr = app.expression || 'gentle';

  // Soft rosy cheeks when makeup enabled OR round archetype
  if (app.hasMakeup || app.headShape === 'round' || app.faceArchetype === 'round') {
    ctx.save();
    ctx.globalAlpha = app.hasMakeup ? 0.34 : 0.18;
    ctx.fillStyle = '#fb7185';
    if (!sideView) {
      ctx.beginPath();
      ctx.ellipse(exLeft - 6, eyeY + 13, 6.8, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(exRight + 6, eyeY + 13, 6.8, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(exLeft - 2, eyeY + 13, 6.5, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Signature Bob's Burgers big white circular eyes with tiny pinpoint pupils!
  const drawEye = (ex: number, rScale = 1) => {
    const r = m.eyeR * rScale;
    const isSleepy = expr === 'sleepy';
    const isHappy = expr === 'happy';
    if (blink) {
      ctx.beginPath();
      ctx.moveTo(ex - r, eyeY + 1);
      ctx.quadraticCurveTo(ex, eyeY + 4, ex + r, eyeY + 1);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.stroke();
      return;
    }

    // White sclera circle
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, r, r * (expr === 'surprised' ? 1.12 : 1.03), 0, 0, Math.PI * 2);
    strokeAndFill(ctx, '#ffffff', lw * 0.85);

    // Pinpoint black dot pupil
    const pupilY = eyeY + (expr === 'determined' ? 0.4 : 0.2);
    ctx.beginPath();
    ctx.arc(ex + (sideView ? 1.8 : 0.8), pupilY, expr === 'surprised' ? 1.35 : 1.75, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();

    // Sleepy / smug upper eyelid cover
    if (isSleepy || expr === 'smug') {
      const cutY = isSleepy ? eyeY - r * 0.05 : eyeY - r * 0.28;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, r, r * 1.03, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = app.skinTone;
      ctx.fillRect(ex - r - 2, eyeY - r - 2, r * 2 + 4, cutY - (eyeY - r - 2));
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(ex - r, cutY);
      ctx.lineTo(ex + r, cutY);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 0.82;
      ctx.stroke();
    } else if (isHappy) {
      // Gentle cheerful lower cheek lift curve
      ctx.beginPath();
      ctx.moveTo(ex - r * 0.8, eyeY + r * 0.72);
      ctx.quadraticCurveTo(ex, eyeY + r * 0.55, ex + r * 0.8, eyeY + r * 0.72);
      ctx.strokeStyle = skinSh;
      ctx.lineWidth = lw * 0.55;
      ctx.stroke();
    }

    // Optional clean eyelashes for female / makeup
    if (isFemale && app.hasMakeup) {
      ctx.beginPath();
      ctx.moveTo(ex + r * 0.72, eyeY - r * 0.45);
      ctx.lineTo(ex + r * 1.15, eyeY - r * 0.75);
      ctx.moveTo(ex + r * 0.5, eyeY - r * 0.78);
      ctx.lineTo(ex + r * 0.85, eyeY - r * 1.12);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 0.65;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  };

  drawEye(exLeft, 1);
  if (!sideView) {
    drawEye(exRight, 1);
  } else {
    drawEye(exRight, 0.88);
  }

  // Expressive eyebrows
  const browY = eyeY - m.eyeR - 4.5;
  const drawBrow = (ex: number, tilt: number, len = 11) => {
    ctx.beginPath();
    ctx.moveTo(ex - len * 0.5, browY + tilt);
    ctx.quadraticCurveTo(ex, browY - 2.2, ex + len * 0.5, browY - tilt);
    ctx.strokeStyle = browColor;
    ctx.lineWidth = lw * 1.15;
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  if (expr === 'determined') {
    drawBrow(exLeft, -2.5, 11);
    if (!sideView) drawBrow(exRight, 2.5, 11);
  } else if (expr === 'surprised') {
    drawBrow(exLeft, 2.5, 11);
    if (!sideView) drawBrow(exRight, -2.5, 11);
  } else if (expr === 'smug') {
    drawBrow(exLeft, -1.6, 11);
    if (!sideView) drawBrow(exRight, 2.2, 11);
  } else {
    drawBrow(exLeft, 0.6, 10.5);
    if (!sideView) drawBrow(exRight, -0.6, 10.5);
  }

  // Classic Bob's Burgers U-shaped cartoon nose!
  const noseX = sideView ? cx + m.eyeSpread * 1.12 : cx;
  const noseTopY = eyeY + 1;
  ctx.beginPath();
  if (sideView) {
    ctx.moveTo(noseX, noseTopY);
    ctx.bezierCurveTo(
      noseX + m.noseW * 2.2,
      noseTopY + m.noseH * 0.15,
      noseX + m.noseW * 2.1,
      noseTopY + m.noseH * 1.15,
      noseX - 2,
      noseTopY + m.noseH * 0.95
    );
  } else {
    ctx.moveTo(noseX - m.noseW * 0.72, noseTopY + 1);
    ctx.bezierCurveTo(
      noseX - m.noseW * 0.95,
      noseTopY + m.noseH * 1.12,
      noseX + m.noseW * 0.95,
      noseTopY + m.noseH * 1.12,
      noseX + m.noseW * 0.72,
      noseTopY + 1
    );
  }
  ctx.fillStyle = app.skinTone;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 0.85;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Glasses (Tina/Mort thick rounded-square frames OR Linda red cat-eye frames!)
  if (app.hasGlasses) {
    const frameCol = isFemale ? '#dc2626' : '#1b1411';
    const drawLens = (lx: number, scale = 1) => {
      const gw = m.eyeR * 2.38 * scale;
      const gh = m.eyeR * 2.02 * scale;
      drawRoundedRectPath(ctx, lx - gw * 0.5, eyeY - gh * 0.5, gw, gh, isFemale ? 6 : 4);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.24)';
      ctx.fill();
      ctx.strokeStyle = frameCol;
      ctx.lineWidth = lw * 1.08;
      ctx.stroke();
    };
    drawLens(exLeft, 1);
    drawLens(exRight, sideView ? 0.88 : 1);
    // Bridge
    ctx.beginPath();
    ctx.moveTo(exLeft + m.eyeR * 1.18, eyeY - 1);
    ctx.lineTo(exRight - m.eyeR * (sideView ? 1.02 : 1.18), eyeY - 1);
    ctx.strokeStyle = frameCol;
    ctx.lineWidth = lw * 0.95;
    ctx.stroke();
  }

  // Mouth (clean expressive Bob's Burgers flat mouth!)
  const mouthY = topY + m.headH * 0.78;
  const mouthX = sideView ? cx + m.eyeSpread * 0.85 : cx;
  const lipColor = app.hasMakeup ? '#e11d48' : INK;
  if (expr === 'happy') {
    ctx.beginPath();
    ctx.moveTo(mouthX - (sideView ? 8 : 11), mouthY - 2);
    ctx.quadraticCurveTo(mouthX, mouthY + 12, mouthX + (sideView ? 8 : 11), mouthY - 2);
    ctx.closePath();
    strokeAndFill(ctx, '#4c1d24', lw * 0.78, lipColor);
    // Cute flat pink tongue
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY + 4.5, 5.5, 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fb7185';
    ctx.fill();
  } else if (expr === 'surprised') {
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY + 2, 7.5, 6.2, 0, 0, Math.PI * 2);
    strokeAndFill(ctx, '#4c1d24', lw * 0.8, lipColor);
  } else if (expr === 'smug') {
    ctx.beginPath();
    ctx.moveTo(mouthX - 8, mouthY + 1);
    ctx.quadraticCurveTo(mouthX + 2, mouthY + 4, mouthX + 10, mouthY - 3);
    ctx.strokeStyle = lipColor;
    ctx.lineWidth = lw * 0.88;
    ctx.lineCap = 'round';
    ctx.stroke();
  } else if (expr === 'determined') {
    ctx.beginPath();
    ctx.moveTo(mouthX - 9, mouthY + 1);
    ctx.lineTo(mouthX + 9, mouthY + 1);
    ctx.strokeStyle = lipColor;
    ctx.lineWidth = lw * 0.88;
    ctx.lineCap = 'round';
    ctx.stroke();
  } else if (expr === 'sleepy') {
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY + 2, 5.2, 2.2, 0, 0, Math.PI * 2);
    strokeAndFill(ctx, '#5c2a30', lw * 0.72, lipColor);
  } else {
    // Gentle friendly smile
    ctx.beginPath();
    ctx.moveTo(mouthX - (sideView ? 7.5 : 10), mouthY - 1);
    ctx.quadraticCurveTo(mouthX, mouthY + 6.5, mouthX + (sideView ? 7.5 : 10), mouthY - 1);
    ctx.strokeStyle = lipColor;
    ctx.lineWidth = lw * 0.86;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Signature Bob's Burgers tiny chin crease mark beneath mouth
  if (!app.hasBeard) {
    ctx.beginPath();
    ctx.arc(mouthX, mouthY + 10.5, 4.2, Math.PI * 0.18, Math.PI * 0.82);
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.56;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Clean Bob's Burgers mustache/beard (Bob Belcher-style tidy dark mustache — NOT dirty/hobo!)
  if (app.hasBeard) {
    const hair = app.hairStyle === 'bald' ? '#3f3f46' : shadeHex(app.hairColor, 0.78);
    ctx.beginPath();
    ctx.moveTo(mouthX - (sideView ? 9 : 13.5), mouthY - 2);
    ctx.bezierCurveTo(
      mouthX - 7,
      mouthY - 9,
      mouthX + 7,
      mouthY - 9,
      mouthX + (sideView ? 9 : 13.5),
      mouthY - 2
    );
    ctx.quadraticCurveTo(mouthX, mouthY - 1.5, mouthX - (sideView ? 9 : 13.5), mouthY - 2);
    ctx.closePath();
    strokeAndFill(ctx, hair, lw * 0.78);
  }
}

function drawBagBack(
  ctx: CanvasRenderingContext2D,
  cx: number,
  torsoTopY: number,
  torsoW: number,
  torsoH: number,
  app: PlayerAppearance,
  lw: number
) {
  const bagStyle = app.bagStyle || 'none';
  if (bagStyle === 'none') return;
  const color = app.bagColor || (app.gender === 'lány' ? '#e879a8' : '#3b82f6');
  const sh = shadeHex(color, 0.75);

  const isMini = bagStyle === 'mini_backpack';
  const bw = isMini ? torsoW * 0.68 : torsoW * 0.82;
  const bh = isMini ? torsoH * 0.62 : torsoH * 0.78;
  const bx = cx - bw / 2;
  const by = torsoTopY + (isMini ? 14 : 9);

  // Shoulder straps
  ctx.strokeStyle = sh;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - torsoW * 0.34, torsoTopY + 4);
  ctx.lineTo(bx + 6, by + 10);
  ctx.moveTo(cx + torsoW * 0.34, torsoTopY + 4);
  ctx.lineTo(bx + bw - 6, by + 10);
  ctx.stroke();

  drawRoundedRectPath(ctx, bx, by, bw, bh, 11);
  strokeAndFill(ctx, color, lw);
  // Front pouch
  drawRoundedRectPath(ctx, bx + 7, by + bh * 0.48, bw - 14, bh * 0.38, 6);
  strokeAndFill(ctx, sh, lw * 0.78);
  // Tiny zipper line
  ctx.beginPath();
  ctx.moveTo(bx + 10, by + bh * 0.52);
  ctx.lineTo(bx + bw - 10, by + bh * 0.52);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = lw * 0.6;
  ctx.stroke();
}

function drawBagSidePeeking(
  ctx: CanvasRenderingContext2D,
  cx: number,
  torsoTopY: number,
  torsoH: number,
  app: PlayerAppearance,
  lw: number
) {
  const bagStyle = app.bagStyle || 'none';
  if (bagStyle === 'none') return;
  const color = app.bagColor || (app.gender === 'lány' ? '#e879a8' : '#3b82f6');
  const sh = shadeHex(color, 0.74);

  if (bagStyle === 'purse' || bagStyle === 'tote' || bagStyle === 'satchel') {
    // Neat side sling bag
    drawRoundedRectPath(ctx, cx - 22, torsoTopY + torsoH * 0.56, 20, 22, 5);
    strokeAndFill(ctx, color, lw);
    return;
  }

  // Backpack hanging neatly behind shoulders
  const bw = bagStyle === 'mini_backpack' ? 18 : 23;
  const bh = bagStyle === 'mini_backpack' ? torsoH * 0.58 : torsoH * 0.74;
  drawRoundedRectPath(ctx, cx - 18 - bw * 0.6, torsoTopY + 12, bw, bh, 9);
  strokeAndFill(ctx, color, lw);
  drawRoundedRectPath(ctx, cx - 18 - bw * 0.6 - 2, torsoTopY + bh * 0.56, 6, bh * 0.32, 3);
  strokeAndFill(ctx, sh, lw * 0.72);
}

/**
 * Draws the clean normal Bob's Burgers full-body protagonist onto a 256x256 canvas.
 */
export function drawCartoonHeroFrame(
  ctx: CanvasRenderingContext2D,
  app: PlayerAppearance,
  dir8: HeroDir8,
  t: number,
  isMoving: boolean,
  hideGroundShadow = false
) {
  const dir: HeroDir4 = toDir4(dir8);
  const mirrorX = dir === 'west';
  const sideView = dir === 'east' || dir === 'west';
  const backView = dir === 'north';

  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.clearRect(0, 0, W, H);

  const scale = W / 256;
  const lw = 3.2;
  const isFemale = app.gender === 'lány';
  const m = getFaceMetrics((app.headShape || app.faceArchetype) as HeadShapeId | undefined, isFemale);
  const bm = getBodyMetrics(app.bodyBuild, app.bodyShape, isFemale);

  const skin = app.skinTone || '#f1be9e';
  const skinSh = shadeHex(skin, 0.86);
  const hairColor = app.hairColor || '#633f28';
  const hairHi = shadeHex(hairColor, 1.24);
  const hairSh = shadeHex(hairColor, 0.76);
  const jacket = app.jacketColor || '#256ba3';
  const jacketSh = shadeHex(jacket, 0.8);
  const pants = app.pantsColor || '#334155';
  const pantsSh = shadeHex(pants, 0.76);
  const bottomStyle = app.bottomStyle || 'pants';

  const walkPhase = isMoving ? t * 10.5 : 0;
  const bob = isMoving ? Math.abs(Math.sin(walkPhase)) * -5.2 : Math.sin(t * 2.4) * 1.9;
  const legSwing = isMoving ? Math.sin(walkPhase) * 14 : 0;
  const armSwing = isMoving ? Math.sin(walkPhase) * 13 : Math.sin(t * 2.4 + 0.5) * 2.2;
  const sway = isMoving ? Math.sin(walkPhase) * 3.5 : Math.sin(t * 1.8) * 1.4;
  const blink = (t % 3.8) > 3.66;

  ctx.save();
  ctx.scale(scale, scale);

  // Soft ground contact shadow matching the starters
  if (!hideGroundShadow) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(128, 240, sideView ? 28 : 34, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (mirrorX) {
    ctx.translate(256, 0);
    ctx.scale(-1, 1);
  }

  const cx = 128;
  const torsoW = (bm.shoulderW + bm.waistW + bm.hipW) / 3;
  const torsoH = 54 * bm.heightScale;
  const hipY = 176 + bob;
  const torsoTopY = hipY - torsoH;
  const headTopY = torsoTopY - 64 + bob * 0.1;
  const neckBottomY = torsoTopY + 12;

  // --- Side view far-side backpack peeks behind shoulders ---
  if (sideView) {
    drawBagSidePeeking(ctx, cx, torsoTopY, torsoH, app, lw);
  }

  // --- Far arm (behind body in side view) ---
  if (sideView) {
    ctx.save();
    ctx.translate(cx + 2, torsoTopY + 14);
    ctx.rotate((-armSwing * 0.028));
    drawRoundedRectPath(ctx, -8, -4, 16, 40, 8);
    strokeAndFill(ctx, jacketSh, lw);
    ctx.beginPath();
    ctx.arc(0, 38, 7.2, 0, Math.PI * 2);
    strokeAndFill(ctx, skinSh, lw * 0.9);
    ctx.restore();
  }

  // --- Legs & clean sneakers ---
  const drawLeg = (lx: number, swingPx: number, isFar: boolean) => {
    const legCol = bottomStyle === 'shorts' || bottomStyle === 'skirt' || bottomStyle === 'pleated_skirt'
      ? (isFar ? skinSh : skin)
      : (isFar ? pantsSh : pants);
    const shoeCol = isFar ? '#cbd5e1' : '#f8fafc';
    const shoeTrim = mixHex(jacket, '#1e293b', 0.35);

    ctx.save();
    ctx.translate(lx, hipY - 4);
    ctx.rotate((swingPx * 0.025));

    // Leg cylinder
    drawRoundedRectPath(ctx, -bm.legW * 0.5, 0, bm.legW, 52, 7.5);
    strokeAndFill(ctx, legCol, lw);

    // Neat shorts hem if shorts
    if (bottomStyle === 'shorts') {
      drawRoundedRectPath(ctx, -10.5, -2, 21, 22, 4);
      strokeAndFill(ctx, isFar ? pantsSh : pants, lw);
    }

    // Clean everyday cartoon sneaker (NOT dirty/ripped!)
    const footX = sideView ? 4 : 0;
    ctx.beginPath();
    ctx.ellipse(footX, 55, sideView ? 15 : 12.5, 8.2, 0, 0, Math.PI * 2);
    strokeAndFill(ctx, shoeCol, lw);
    // Colored sneaker top stripe
    ctx.beginPath();
    ctx.ellipse(footX - 1, 52.5, sideView ? 11.5 : 9.5, 4.6, 0, Math.PI, Math.PI * 2);
    strokeAndFill(ctx, shoeTrim, lw * 0.72);
    // Crisp white sole bottom line
    ctx.beginPath();
    ctx.moveTo(footX - 11, 58);
    ctx.lineTo(footX + 11, 58);
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.65;
    ctx.stroke();

    ctx.restore();
  };

  if (sideView) {
    drawLeg(cx - 2, -legSwing, true);
    drawLeg(cx + 2, legSwing, false);
  } else {
    drawLeg(cx - 14.5, -legSwing * 0.45, false);
    drawLeg(cx + 14.5, legSwing * 0.45, false);
  }

  // --- Skirt / pants pelvis band ---
  if (bottomStyle === 'pleated_skirt' || bottomStyle === 'skirt') {
    const skTopW = sideView ? torsoW * 0.66 : torsoW * 0.88;
    const skBotW = sideView ? torsoW * 0.96 : torsoW * 1.24;
    ctx.beginPath();
    ctx.moveTo(cx - skTopW * 0.5, hipY - 8);
    ctx.lineTo(cx + skTopW * 0.5, hipY - 8);
    ctx.lineTo(cx + skBotW * 0.5 + sway * 0.4, hipY + 28);
    ctx.quadraticCurveTo(cx + sway * 0.4, hipY + 34, cx - skBotW * 0.5 + sway * 0.4, hipY + 28);
    ctx.closePath();
    strokeAndFill(ctx, pants, lw);

    if (bottomStyle === 'pleated_skirt') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 0.55;
      const lines = sideView ? 3 : 5;
      for (let i = 1; i < lines; i++) {
        const frac = i / lines;
        const tx = cx - skTopW * 0.5 + skTopW * frac;
        const bx = cx - skBotW * 0.5 + sway * 0.4 + skBotW * frac;
        ctx.beginPath();
        ctx.moveTo(tx, hipY - 5);
        ctx.lineTo(bx, hipY + 29);
        ctx.stroke();
      }
    }
  } else {
    // Neat waistband connecting jacket to pants/shorts
    drawRoundedRectPath(
      ctx,
      cx - (sideView ? torsoW * 0.34 : torsoW * 0.44),
      hipY - 8,
      sideView ? torsoW * 0.68 : torsoW * 0.88,
      16,
      5
    );
    strokeAndFill(ctx, pants, lw);
  }

  // --- Front/Back Arms (behind head in front view so shoulders stay seamless) ---
  if (!sideView) {
    const drawFrontArm = (side: -1 | 1) => {
      ctx.save();
      ctx.translate(cx + side * (bm.shoulderW * 0.48), torsoTopY + 11);
      ctx.rotate(side * 0.1 + (side * armSwing * 0.015));
      drawRoundedRectPath(ctx, -bm.armW * 0.5, -2, bm.armW, 41, 8);
      strokeAndFill(ctx, jacket, lw);
      // Clean hand
      ctx.beginPath();
      ctx.arc(0, 41, Math.max(6.8, bm.armW * 0.44), 0, Math.PI * 2);
      strokeAndFill(ctx, skin, lw * 0.9);
      ctx.restore();
    };
    drawFrontArm(-1);
    drawFrontArm(1);
  }

  // --- Torso (sculpted shoulders/waist/hips reflecting BodyBuild & BodyShape!) ---
  const tw = sideView ? torsoW * 0.72 : bm.shoulderW;
  const shH = (sideView ? torsoW * 0.72 : bm.shoulderW) * 0.5;
  const waH = (sideView ? bm.waistW * 0.78 : bm.waistW) * 0.5;
  const hiH = (sideView ? bm.hipW * 0.76 : bm.hipW) * 0.5;
  const waistY = torsoTopY + torsoH * 0.54;
  ctx.beginPath();
  ctx.moveTo(cx - shH * 0.85, torsoTopY);
  ctx.lineTo(cx + shH * 0.85, torsoTopY);
  ctx.bezierCurveTo(cx + shH * 1.08, torsoTopY + 4, cx + waH * 1.02, waistY - 4, cx + waH, waistY);
  ctx.bezierCurveTo(cx + waH * 1.02, waistY + 8, cx + hiH * 1.04, torsoTopY + torsoH - 4, cx + hiH * 0.9, torsoTopY + torsoH);
  ctx.lineTo(cx - hiH * 0.9, torsoTopY + torsoH);
  ctx.bezierCurveTo(cx - hiH * 1.04, torsoTopY + torsoH - 4, cx - waH * 1.02, waistY + 8, cx - waH, waistY);
  ctx.bezierCurveTo(cx - waH * 1.02, waistY - 4, cx - shH * 1.08, torsoTopY + 4, cx - shH * 0.85, torsoTopY);
  ctx.closePath();
  strokeAndFill(ctx, jacket, lw);

  if (!backView && !sideView) {
    // Crisp white t-shirt center strip inside open jacket
    drawRoundedRectPath(ctx, cx - 10, torsoTopY + 2, 20, torsoH - 5, 5);
    strokeAndFill(ctx, '#f8fafc', lw * 0.75);
    // Clean jacket collar notch & flat cel-shadow side
    ctx.beginPath();
    ctx.moveTo(cx - tw * 0.44, torsoTopY + 4);
    ctx.lineTo(cx - 10, torsoTopY + 18);
    ctx.moveTo(cx + tw * 0.44, torsoTopY + 4);
    ctx.lineTo(cx + 10, torsoTopY + 18);
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.7;
    ctx.stroke();

    // Subtle right-side flat cel-shading strip on jacket
    ctx.fillStyle = jacketSh;
    ctx.globalAlpha = 0.32;
    drawRoundedRectPath(ctx, cx + 10, torsoTopY + 4, tw * 0.5 - 12, torsoH - 8, 8);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Satchel / purse strap on front view
  if (!backView && !sideView && (app.bagStyle === 'satchel' || app.bagStyle === 'purse' || app.bagStyle === 'tote')) {
    const bCol = app.bagColor || (isFemale ? '#e879a8' : '#3b82f6');
    ctx.beginPath();
    ctx.moveTo(cx - tw * 0.34, torsoTopY + 3);
    ctx.lineTo(cx + tw * 0.38, hipY - 2);
    ctx.strokeStyle = shadeHex(bCol, 0.78);
    ctx.lineWidth = 5.5;
    ctx.stroke();
    drawRoundedRectPath(ctx, cx + tw * 0.25, hipY - 12, 18, 20, 4);
    strokeAndFill(ctx, bCol, lw * 0.85);
  }

  // Back view backpack rendered cleanly over torso
  if (backView) {
    drawBagBack(ctx, cx, torsoTopY, tw, torsoH, app, lw);
  }

  // --- Hair behind head (long/wavy/bob/ponytail/bun/twin_tails) ---
  drawBackHairLayer(ctx, cx, headTopY, m, app.hairStyle, hairColor, hairSh, lw, sideView, sway);

  // --- Head & Neck (signature Bob's Burgers chinless silhouette!) ---
  if (sideView) {
    traceSideHeadNeck(ctx, cx, headTopY, m, neckBottomY);
  } else {
    traceFrontHeadNeck(ctx, cx, headTopY, m, neckBottomY);
  }
  strokeAndFill(ctx, skin, lw);

  // Ears + optional cute gold stud earrings
  const earY = headTopY + m.headH * 0.56;
  const drawEar = (ex: number) => {
    ctx.beginPath();
    ctx.arc(ex, earY, m.earSize, 0, Math.PI * 2);
    strokeAndFill(ctx, skin, lw * 0.9);
    if (app.hasEarrings) {
      ctx.beginPath();
      ctx.arc(ex, earY + m.earSize * 0.82, 2.8, 0, Math.PI * 2);
      strokeAndFill(ctx, '#facc15', lw * 0.6);
    }
  };
  if (sideView) {
    drawEar(cx - m.halfW * 0.44);
  } else {
    drawEar(cx - m.halfW * 0.96);
    drawEar(cx + m.halfW * 0.96);
  }

  // --- Face Details (eyes, brows, nose, glasses, mouth, mustache/beard) ---
  if (!backView) {
    drawFaceDetails(ctx, cx, headTopY, m, app, blink, lw, sideView);
  }

  // --- Front Hair & Headwear ---
  drawFrontHairLayer(ctx, cx, headTopY, m, app.hairStyle, hairColor, hairHi, lw, sideView, backView);
  drawHeadwear(ctx, cx, headTopY, m, app.hatStyle, jacket, lw, sideView, backView);

  // --- Near arm (in side view drawn cleanly in front of torso) ---
  if (sideView) {
    ctx.save();
    ctx.translate(cx - 2, torsoTopY + 14);
    ctx.rotate(armSwing * 0.028);
    drawRoundedRectPath(ctx, -8.5, -4, 17, 40, 8);
    strokeAndFill(ctx, jacket, lw);
    ctx.beginPath();
    ctx.arc(0, 38, 7.6, 0, Math.PI * 2);
    strokeAndFill(ctx, skin, lw * 0.9);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws a crisp close-up Bob's Burgers mirror bust portrait onto a 256x256 canvas.
 */
export function drawCartoonHeroMirrorBust(
  ctx: CanvasRenderingContext2D,
  app: PlayerAppearance,
  t: number
) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.clearRect(0, 0, W, H);

  const scale = W / 256;
  const lw = 3.0;
  const isFemale = app.gender === 'lány';
  const m = getFaceMetrics((app.headShape || app.faceArchetype) as HeadShapeId | undefined, isFemale);
  const bm = getBodyMetrics(app.bodyBuild, app.bodyShape, isFemale);

  const skin = app.skinTone || '#f1be9e';
  const hairColor = app.hairColor || '#633f28';
  const hairHi = shadeHex(hairColor, 1.24);
  const hairSh = shadeHex(hairColor, 0.76);
  const jacket = app.jacketColor || '#256ba3';
  const jacketSh = shadeHex(jacket, 0.8);

  const bob = Math.sin(t * 2.2) * 2.4;
  const sway = Math.sin(t * 1.4) * 1.2;
  const blink = (t % 3.8) > 3.66;

  ctx.save();
  ctx.scale(scale, scale);

  // Subtle warm vanity mirror glow behind portrait
  const glow = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
  glow.addColorStop(0, 'rgba(255, 226, 175, 0.24)');
  glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 256);

  // Zoomed bust transform centered cleanly inside the mirror frame
  ctx.translate(128, 18 + bob);
  ctx.scale(1.62, 1.62);
  ctx.translate(-128, -42);

  const cx = 128;
  const torsoTopY = 128;
  const headTopY = 58;
  const neckBottomY = torsoTopY + 18;
  const tw = bm.shoulderW * 1.38;

  // Shoulders / clean casual jacket
  drawRoundedRectPath(ctx, cx - tw * 0.5, torsoTopY, tw, 92, 28);
  strokeAndFill(ctx, jacket, lw);
  // Crisp white t-shirt inside collar
  drawRoundedRectPath(ctx, cx - 16, torsoTopY + 3, 32, 86, 8);
  strokeAndFill(ctx, '#f8fafc', lw * 0.72);
  ctx.beginPath();
  ctx.moveTo(cx - tw * 0.36, torsoTopY + 2);
  ctx.lineTo(cx - 16, torsoTopY + 22);
  ctx.moveTo(cx + tw * 0.36, torsoTopY + 2);
  ctx.lineTo(cx + 16, torsoTopY + 22);
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 0.65;
  ctx.stroke();

  // Flat cel-shadow on right shoulder
  ctx.fillStyle = jacketSh;
  ctx.globalAlpha = 0.28;
  drawRoundedRectPath(ctx, cx + 16, torsoTopY + 6, tw * 0.5 - 19, 80, 12);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Back hair layer
  drawBackHairLayer(ctx, cx, headTopY, m, app.hairStyle, hairColor, hairSh, lw, false, sway);

  // Head & Neck
  traceFrontHeadNeck(ctx, cx, headTopY, m, neckBottomY);
  strokeAndFill(ctx, skin, lw);

  // Ears + optional earrings
  const earY = headTopY + m.headH * 0.56;
  const drawEar = (ex: number) => {
    ctx.beginPath();
    ctx.arc(ex, earY, m.earSize, 0, Math.PI * 2);
    strokeAndFill(ctx, skin, lw * 0.9);
    if (app.hasEarrings) {
      ctx.beginPath();
      ctx.arc(ex, earY + m.earSize * 0.82, 2.8, 0, Math.PI * 2);
      strokeAndFill(ctx, '#facc15', lw * 0.6);
    }
  };
  drawEar(cx - m.halfW * 0.96);
  drawEar(cx + m.halfW * 0.96);

  // Face details
  drawFaceDetails(ctx, cx, headTopY, m, app, blink, lw, false);

  // Front hair & headwear
  drawFrontHairLayer(ctx, cx, headTopY, m, app.hairStyle, hairColor, hairHi, lw, false, false);
  drawHeadwear(ctx, cx, headTopY, m, app.hatStyle, jacket, lw, false, false);

  ctx.restore();
}
