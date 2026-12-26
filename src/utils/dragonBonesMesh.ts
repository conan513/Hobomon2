// Lightweight DragonBones-compatible Skeletal Armature + Continuous Triangulated Skinned Mesh engine
// Renders high-res 2D cartoon characters with Linear Blend Skinning (LBS) over shared vertices
// so joints bend smoothly and continuously without ever tearing, gapping, or falling apart.

import {
  DEFAULT_SEASON,
  START_GAME_MINUTES,
  SeasonId,
  getTimeOfDayLighting
} from './timeOfDay';

export type CartoonAnimState = 'idle' | 'lunge' | 'hit' | 'happy';
export type CartoonLightingTheme = 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';

export interface Matrix2D {
  a: number;
  b: number;
  c: number;
  d: number;
  tx: number;
  ty: number;
}

export interface BoneData {
  name: string;
  parent: string | null;
  /** Rest-pose world-space position (normalized 0..1 of image) */
  restX: number;
  restY: number;
  /** Rest-pose bone tip (normalized 0..1 of image) — used for capsule distance weighting */
  tipX: number;
  tipY: number;
  /** Weight influence falloff radius (normalized 0..1) */
  radius: number;
  /** Weight stiffness exponent (higher = tighter local control, lower = softer bend) */
  sharpness?: number;
  /** Influence multiplier */
  influence?: number;
}

export interface BonePoseDelta {
  /** Local translation offset relative to parent (normalized 0..1) */
  dx?: number;
  dy?: number;
  /** Local rotation delta around bone pivot (radians) */
  rot?: number;
  /** Local scale multipliers around bone pivot */
  sx?: number;
  sy?: number;
}

export interface EyeSpec {
  /** Expected search center (normalized 0..1) */
  cx: number;
  cy: number;
  /** Horizontal & vertical radii (normalized 0..1) */
  rx: number;
  ry: number;
  /** Optional explicit eyelid skin color override (prevents thick eyebrows/unibrows from polluting sampling) */
  skinColor?: string;
}

export interface CutoutCapDef {
  /** Normalized center X (0..1) of the rounded socket cap or backing patch */
  x: number;
  /** Normalized center Y (0..1) of the rounded socket cap or backing patch */
  y: number;
  /** Normalized radius (0..1); if ry is omitted, draws a circle */
  r: number;
  /** Optional vertical radius (normalized 0..1) for elliptical patches */
  ry?: number;
  /** Optional rotation angle in radians for elliptical patches */
  rot?: number;
  /** Optional explicit fill color (if omitted, smartly auto-samples flat interior color from texture) */
  fillColor?: string;
  /** Optional normalized texture sample point X (0..1) for automatic normal+shiny color matching */
  sampleX?: number;
  /** Optional normalized texture sample point Y (0..1) for automatic normal+shiny color matching */
  sampleY?: number;
  /** Whether to draw a thick cartoon ink outline underneath the clipped source pixels */
  stroke?: boolean;
  /** Optional outline thickness multiplier (normalized to texSize) */
  strokeWidth?: number;
}

export interface CutoutPartDef {
  name: string;
  boneName: string;
  /** Draw order back-to-front (lower drawn first, higher drawn on top) */
  zOrder: number;
  /** Normalized polygon points [x, y] defining the cutout mask from the source illustration */
  polygon: Array<[number, number]>;
  /** Optional polygon regions carved OUT of this part (destination-out) */
  extraCutouts?: Array<Array<[number, number]>>;
  /** Rounded socket cap(s) / backing patch(es) rendered underneath this part's source pixels */
  fillPatches?: CutoutCapDef[];
}

export interface CartoonArmatureSpec {
  id: string;
  imageUrl: string;
  /** Studio backdrop chroma key color ('green' for #00FF00, 'blue' for #0033FF). */
  chromaKey?: 'green' | 'blue';
  bones: BoneData[];
  /** Optional true DragonBones-style multi-part cutout layers (limbs move freely without dragging torso!) */
  parts?: CutoutPartDef[];
  /** Grid resolution for continuous triangulated mesh */
  meshCols?: number;
  meshRows?: number;
  /** Root ground baseline normalized Y (for shadow placement & scaling) */
  groundY: number;
  /** Expected eyelid specs (used as fallback or hint for auto-detected white eye ovals) */
  eyes: EyeSpec[];
  /** Optional custom shiny palette transform */
  shinyMode: 'autumn_toxic' | 'blue_flame' | 'royal_violet';
  /** Procedural animation sampler returning per-bone pose deltas */
  samplePose: (
    state: CartoonAnimState,
    t: number,
    phase: number
  ) => Record<string, BonePoseDelta>;
  /** Extra animated cartoon accent drawn in deformed bone space (e.g. bottle slosh gleam, seed, coin glint) */
  drawPropsOverlay?: (
    ctx: CanvasRenderingContext2D,
    bones: Map<string, Matrix2D>,
    size: number,
    t: number,
    isShiny: boolean,
    state: CartoonAnimState
  ) => void;
  /** Optional override weight painter for precise limb separation (e.g. bottle/cup hand vs chest) */
  customWeightBias?: (
    boneName: string,
    x: number,
    y: number
  ) => number;
}

interface VertexWeight {
  boneIdx: number;
  weight: number;
}

interface SkinnedVertex {
  rx: number;
  ry: number;
  u: number;
  v: number;
  weights: VertexWeight[];
  /** Deformed position cache (pixel space of target canvas) */
  dx: number;
  dy: number;
}

interface MeshTriangle {
  i0: number;
  i1: number;
  i2: number;
}

interface DetectedEye {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  skinColor: string;
  outlineColor: string;
}

export interface BuiltPartLayer {
  name: string;
  boneIdx: number;
  zOrder: number;
  normalCanvas: HTMLCanvasElement;
  shinyCanvas: HTMLCanvasElement;
}

export interface BuiltArmature {
  spec: CartoonArmatureSpec;
  texSize: number;
  normalTex: HTMLCanvasElement;
  shinyTex: HTMLCanvasElement;
  /** Optional baked multi-part cutout layers sorted back-to-front by zOrder */
  partLayers?: BuiltPartLayer[];
  /** Reusable offscreen composite canvas for unified lighting in cutout mode */
  compCanvas?: HTMLCanvasElement;
  bones: BoneData[];
  boneIndex: Map<string, number>;
  /** Parent index (-1 for root) */
  parentIndices: number[];
  /** Inverse bind matrices in normalized 0..1 space */
  invBind: Matrix2D[];
  /** Rest local positions */
  restLocalPos: Array<{ x: number; y: number }>;
  vertices: SkinnedVertex[];
  triangles: MeshTriangle[];
  eyes: DetectedEye[];
}

function mulMat(m1: Matrix2D, m2: Matrix2D): Matrix2D {
  return {
    a: m1.a * m2.a + m1.c * m2.b,
    b: m1.b * m2.a + m1.d * m2.b,
    c: m1.a * m2.c + m1.c * m2.d,
    d: m1.b * m2.c + m1.d * m2.d,
    tx: m1.a * m2.tx + m1.c * m2.ty + m1.tx,
    ty: m1.b * m2.tx + m1.d * m2.ty + m1.ty
  };
}

function transformPt(m: Matrix2D, x: number, y: number): { x: number; y: number } {
  return {
    x: m.a * x + m.c * y + m.tx,
    y: m.b * x + m.d * y + m.ty
  };
}

function makePoseMat(tx: number, ty: number, rot: number, sx: number, sy: number): Matrix2D {
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  return {
    a: cos * sx,
    b: sin * sx,
    c: -sin * sy,
    d: cos * sy,
    tx,
    ty
  };
}

function pointToSegmentDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-6) return Math.hypot(px - ax, py - ay);
  const u = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / lenSq));
  return Math.hypot(px - (ax + u * vx), py - (ay + u * vy));
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = ((h % 1) + 1) % 1;
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return [
    Math.round(hue2rgb(hn + 1 / 3) * 255),
    Math.round(hue2rgb(hn) * 255),
    Math.round(hue2rgb(hn - 1 / 3) * 255)
  ];
}

/**
 * Smart chroma-key removal for pure #00FF00 green or #0033FF electric blue studio backgrounds.
 * Preserves thick dark ink outlines, white eyes/shoes/stripes, lavender smoke, and removes spill fringes.
 */
function buildCutoutTexture(
  img: HTMLImageElement,
  texSize: number,
  chromaKey: 'green' | 'blue' = 'green'
): {
  canvas: HTMLCanvasElement;
  alphaGrid: Uint8Array;
} {
  const canvas = document.createElement('canvas');
  canvas.width = texSize;
  canvas.height = texSize;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, texSize, texSize);

  const imageData = ctx.getImageData(0, 0, texSize, texSize);
  const data = imageData.data;
  const alphaGrid = new Uint8Array(texSize * texSize);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    if (chromaKey === 'blue') {
      const maxRG = Math.max(r, g);
      const minRG = Math.min(r, g);
      const blueDom = b - maxRG;
      // Only key pure saturated electric blue (#0033FF) so pale lavender smoke (high r & g) stays intact!
      if (b > 110 && blueDom > 82 && minRG < 105) {
        data[i + 3] = 0;
      } else if (b > 65 && blueDom > 36 && minRG < 115) {
        const t = Math.max(0, Math.min(1, (blueDom - 36) / 46));
        if (b > 82) {
          data[i + 3] = Math.round(255 * (1 - t));
        }
        // Despill blue halo cleanly along outlines
        data[i + 2] = Math.min(b, Math.round(maxRG * 0.96 + 4));
      }
    } else {
      const maxRB = Math.max(r, b);
      const greenDom = g - maxRB;

      if (g > 132 && greenDom > 68) {
        // Clear pure neon #00FF00 background (including interior gaps between arms & legs)
        // while preserving darker olive/leaf green details such as pepper stems
        data[i + 3] = 0;
      } else if (g > 72 && greenDom > 24) {
        // Anti-aliased outline edge: despill green & soften alpha cleanly
        const t = Math.max(0, Math.min(1, (greenDom - 24) / 44));
        const nextAlpha = g > 95 ? Math.round(255 * (1 - t)) : data[i + 3];
        data[i + 3] = nextAlpha;
        // Pull green down to match neutral outline warmth (zero green halo)
        data[i + 1] = Math.min(g, Math.round(maxRB * 0.96 + 2));
      }
    }
    alphaGrid[i >> 2] = data[i + 3];
  }

  ctx.putImageData(imageData, 0, 0);
  return { canvas, alphaGrid };
}

/**
 * Generates a curated Shiny color-shifted texture preserving skin tones, eyes, and dark ink outlines.
 */
function buildShinyTexture(
  normalCanvas: HTMLCanvasElement,
  mode: CartoonArmatureSpec['shinyMode']
): HTMLCanvasElement {
  const w = normalCanvas.width;
  const h = normalCanvas.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(normalCanvas, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 20) continue;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const [hue, sat, lit] = rgbToHsl(r, g, b);

    // Keep dark outlines and pure whites/greys crisp
    if (lit < 0.14 || (lit > 0.88 && sat < 0.18)) continue;

    // Detect warm peach skin tones & leave them natural
    const isSkin = hue > 0.03 && hue < 0.105 && sat > 0.35 && sat < 0.88 && lit > 0.56 && lit < 0.86;
    if (isSkin) continue;

    let newH = hue;
    let newS = sat;
    let newL = lit;

    if (mode === 'autumn_toxic') {
      // Bagós Boti Shiny (Szotyi/Dohány): mossy green hoodie -> autumn amber-gold, purple scarf -> bright lime-toxic
      if (hue > 0.22 && hue < 0.45 && sat > 0.16) {
        newH = 0.09;
        newS = Math.min(0.88, sat * 1.45);
        newL = Math.min(0.58, lit * 1.08);
      } else if (hue > 0.68 && hue < 0.92 && sat > 0.14) {
        newH = 0.25;
        newS = Math.min(0.75, sat * 1.35);
      }
    } else if (mode === 'blue_flame') {
      // Parázs Pali Shiny (Paprika): fiery orange/red vest, flame hair & sauce -> vivid electric blue fire!
      if ((hue < 0.13 || hue > 0.90) && sat > 0.30) {
        newH = hue > 0.90 || hue < 0.03 ? 0.60 : 0.54;
        newS = Math.min(0.95, sat * 1.05);
      } else if (hue >= 0.13 && hue < 0.19 && sat > 0.5) {
        newH = 0.51;
        newS = Math.min(0.95, sat);
      }
    } else {
      // Szifonos Szabi Shiny (Fröccs): cobalt/sky-blue rain gear & siphon -> royal amethyst-purple / magenta
      if (hue > 0.50 && hue < 0.68 && sat > 0.22) {
        newH = 0.78;
        newS = Math.min(0.82, sat * 1.12);
      }
    }

    const [nr, ng, nb] = hslToRgb(newH, newS, newL);
    d[i] = nr;
    d[i + 1] = ng;
    d[i + 2] = nb;
  }

  ctx.putImageData(imgData, 0, 0);
  return out;
}

function sampleHex(data: Uint8ClampedArray, w: number, h: number, nx: number, ny: number): string {
  const x = Math.max(0, Math.min(w - 1, Math.round(nx * w)));
  const y = Math.max(0, Math.min(h - 1, Math.round(ny * h)));
  const idx = (y * w + x) * 4;
  return `rgb(${data[idx]}, ${data[idx + 1]}, ${data[idx + 2]})`;
}

/**
 * Automatically snaps eyelid specs to the exact white sclera ovals inside each expected eye zone.
 */
function detectEyes(canvas: HTMLCanvasElement, eyeSpecs: EyeSpec[]): DetectedEye[] {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const data = ctx.getImageData(0, 0, w, h).data;

  return eyeSpecs.map((spec) => {
    const x0 = Math.max(0, Math.floor((spec.cx - spec.rx * 1.18) * w));
    const x1 = Math.min(w - 1, Math.ceil((spec.cx + spec.rx * 1.18) * w));
    const y0 = Math.max(0, Math.floor((spec.cy - spec.ry * 1.25) * h));
    const y1 = Math.min(h - 1, Math.ceil((spec.cy + spec.ry * 1.25) * h));

    let minX = w;
    let maxX = 0;
    let minY = h;
    let maxY = 0;
    let count = 0;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = (y * w + x) * 4;
        if (data[idx + 3] < 200) continue;
        // Pure crisp white sclera pixel
        if (data[idx] > 232 && data[idx + 1] > 232 && data[idx + 2] > 228) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          count++;
        }
      }
    }

    const detectedW = (maxX - minX) / w;
    const detectedH = (maxY - minY) / h;
    if (
      count > 24 &&
      maxX > minX &&
      maxY > minY &&
      detectedW <= spec.rx * 2.6 &&
      detectedH <= spec.ry * 2.7
    ) {
      const cx = (minX + maxX) * 0.5 / w;
      const cy = (minY + maxY) * 0.5 / h;
      const rx = ((maxX - minX) * 0.5 + 1.2) / w;
      const ry = ((maxY - minY) * 0.5 + 1.2) / h;
      // Sample peach skin tone slightly above the eye center unless explicitly overridden
      const skinColor = spec.skinColor ?? sampleHex(data, w, h, cx, Math.max(0, cy - ry * 1.65));
      return {
        cx,
        cy,
        rx,
        ry,
        skinColor,
        outlineColor: '#1f1612'
      };
    }

    // Fallback to configured spec
    return {
      cx: spec.cx,
      cy: spec.cy,
      rx: spec.rx,
      ry: spec.ry,
      skinColor: spec.skinColor ?? '#f3be9a',
      outlineColor: '#1f1612'
    };
  });
}

function sampleFlatColor(
  imgData: Uint8ClampedArray,
  w: number,
  h: number,
  nx: number,
  ny: number
): string | null {
  const cx = Math.max(0, Math.min(w - 1, Math.round(nx * w)));
  const cy = Math.max(0, Math.min(h - 1, Math.round(ny * h)));
  const rad = 5;
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let count = 0;

  for (let dy = -rad; dy <= rad; dy += 2) {
    const y = Math.max(0, Math.min(h - 1, cy + dy));
    for (let dx = -rad; dx <= rad; dx += 2) {
      const x = Math.max(0, Math.min(w - 1, cx + dx));
      const idx = (y * w + x) * 4;
      const a = imgData[idx + 3];
      if (a < 210) continue;
      const r = imgData[idx];
      const g = imgData[idx + 1];
      const b = imgData[idx + 2];
      // Skip dark ink outline strokes so we capture pure flat garment/pants fill
      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      if (lum < 48) continue;
      sr += r;
      sg += g;
      sb += b;
      count++;
    }
  }

  if (count === 0) return null;
  return `rgb(${Math.round(sr / count)}, ${Math.round(sg / count)}, ${Math.round(sb / count)})`;
}

function tracePolyPath(
  ctx: CanvasRenderingContext2D,
  poly: Array<[number, number]>,
  texSize: number
) {
  ctx.beginPath();
  for (let i = 0; i < poly.length; i++) {
    const px = poly[i][0] * texSize;
    const py = poly[i][1] * texSize;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function bakeSinglePartCanvas(
  sourceTex: HTMLCanvasElement,
  sourceData: Uint8ClampedArray,
  part: CutoutPartDef,
  texSize: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = texSize;
  canvas.height = texSize;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1) Paint rounded socket caps / backing patches underneath the cutout art.
  // At rest these stay hidden under the illustration; when a limb rotates strongly,
  // the matching color + outer ink stroke peeks smoothly out like a true DragonBones joint!
  if (part.fillPatches && part.fillPatches.length > 0) {
    for (const cap of part.fillPatches) {
      const fill =
        cap.fillColor ??
        sampleFlatColor(
          sourceData,
          texSize,
          texSize,
          cap.sampleX ?? cap.x,
          cap.sampleY ?? cap.y
        ) ??
        '#4a443f';
      const cx = cap.x * texSize;
      const cy = cap.y * texSize;
      const rx = cap.r * texSize;
      const ry = (cap.ry ?? cap.r) * texSize;
      const rot = cap.rot ?? 0;

      ctx.save();
      ctx.translate(cx, cy);
      if (rot !== 0) ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      if (cap.stroke) {
        ctx.strokeStyle = '#1d1512';
        ctx.lineWidth = (cap.strokeWidth ?? 0.0052) * texSize;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 2) Draw clipped crisp illustration pixels on top of the caps
  ctx.save();
  tracePolyPath(ctx, part.polygon, texSize);
  ctx.clip();
  ctx.drawImage(sourceTex, 0, 0, texSize, texSize);
  ctx.restore();

  // 3) Punch out optional negative cutout masks (e.g. clean armpit recesses)
  if (part.extraCutouts && part.extraCutouts.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    for (const cut of part.extraCutouts) {
      tracePolyPath(ctx, cut, texSize);
      ctx.fillStyle = '#000';
      ctx.fill();
    }
    ctx.restore();
  }

  return canvas;
}

function buildPartLayers(
  spec: CartoonArmatureSpec,
  boneIndex: Map<string, number>,
  normalTex: HTMLCanvasElement,
  shinyTex: HTMLCanvasElement
): BuiltPartLayer[] {
  if (!spec.parts || spec.parts.length === 0) return [];
  const texSize = normalTex.width;
  const nData = normalTex
    .getContext('2d', { willReadFrequently: true })!
    .getImageData(0, 0, texSize, texSize).data;
  const sData = shinyTex
    .getContext('2d', { willReadFrequently: true })!
    .getImageData(0, 0, texSize, texSize).data;

  const layers: BuiltPartLayer[] = [];
  for (const part of spec.parts) {
    const boneIdx = boneIndex.get(part.boneName) ?? 0;
    layers.push({
      name: part.name,
      boneIdx,
      zOrder: part.zOrder,
      normalCanvas: bakeSinglePartCanvas(normalTex, nData, part, texSize),
      shinyCanvas: bakeSinglePartCanvas(shinyTex, sData, part, texSize)
    });
  }

  layers.sort((a, b) => a.zOrder - b.zOrder);
  return layers;
}

function buildArmatureMesh(
  spec: CartoonArmatureSpec,
  normalTex: HTMLCanvasElement,
  shinyTex: HTMLCanvasElement,
  alphaGrid: Uint8Array
): BuiltArmature {
  const texSize = normalTex.width;
  const cols = spec.meshCols ?? 22;
  const rows = spec.meshRows ?? 24;

  const bones = spec.bones;
  const boneIndex = new Map<string, number>();
  bones.forEach((b, i) => boneIndex.set(b.name, i));

  const parentIndices = bones.map((b) =>
    b.parent && boneIndex.has(b.parent) ? boneIndex.get(b.parent)! : -1
  );

  // Rest-pose transforms are pure translations at (restX, restY) so inverse bind is simply (-restX, -restY)
  const invBind: Matrix2D[] = bones.map((b) => ({
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    tx: -b.restX,
    ty: -b.restY
  }));

  const restLocalPos = bones.map((b, i) => {
    const pIdx = parentIndices[i];
    if (pIdx === -1) return { x: b.restX, y: b.restY };
    return { x: b.restX - bones[pIdx].restX, y: b.restY - bones[pIdx].restY };
  });

  // Build shared continuous grid vertices (used when spec.parts is omitted)
  const vertices: SkinnedVertex[] = [];
  const triangles: MeshTriangle[] = [];
  const hasParts = Boolean(spec.parts && spec.parts.length > 0);

  if (!hasParts) {
    for (let r = 0; r <= rows; r++) {
      const v = r / rows;
      for (let c = 0; c <= cols; c++) {
        const u = c / cols;
        const weightsRaw: Array<{ boneIdx: number; w: number }> = [];
        let total = 0;

        for (let bi = 0; bi < bones.length; bi++) {
          const bone = bones[bi];
          if (bone.name === 'root') continue; // Root serves as parent transform anchor
          const dist = pointToSegmentDist(u, v, bone.restX, bone.restY, bone.tipX, bone.tipY);
          const rad = Math.max(0.02, bone.radius);
          const sharpness = bone.sharpness ?? 2.3;
          const influence = bone.influence ?? 1.0;
          const bias = spec.customWeightBias ? spec.customWeightBias(bone.name, u, v) : 1.0;
          if (bias <= 0.001) continue;
          // Smooth inverse-distance Gaussian blend so joints bend organically with zero tears
          const normalizedD = dist / rad;
          const rawW = influence * bias * Math.exp(-Math.pow(normalizedD, sharpness));
          if (rawW > 0.008) {
            weightsRaw.push({ boneIdx: bi, w: rawW });
            total += rawW;
          }
        }

        // Keep top 4 strongest bones per vertex (standard DragonBones / GPU skinning practice)
        weightsRaw.sort((a, b) => b.w - a.w);
        const top = weightsRaw.slice(0, 4);
        const topSum = top.reduce((s, item) => s + item.w, 0) || total || 1;
        const weights: VertexWeight[] =
          top.length > 0
            ? top.map((item) => ({ boneIdx: item.boneIdx, weight: item.w / topSum }))
            : [{ boneIdx: 0, weight: 1 }];

        vertices.push({
          rx: u,
          ry: v,
          u,
          v,
          weights,
          dx: u,
          dy: v
        });
      }
    }

    // Build triangle index list, culling completely empty transparent cells for blistering 60fps performance
    const stride = cols + 1;
    const hasVisiblePixel = (u0: number, v0: number, u1: number, v1: number): boolean => {
      const px0 = Math.max(0, Math.floor(u0 * texSize) - 2);
      const py0 = Math.max(0, Math.floor(v0 * texSize) - 2);
      const px1 = Math.min(texSize - 1, Math.ceil(u1 * texSize) + 2);
      const py1 = Math.min(texSize - 1, Math.ceil(v1 * texSize) + 2);
      for (let y = py0; y <= py1; y += 2) {
        const rowOffset = y * texSize;
        for (let x = px0; x <= px1; x += 2) {
          if (alphaGrid[rowOffset + x] > 18) return true;
        }
      }
      return false;
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u0 = c / cols;
        const v0 = r / rows;
        const u1 = (c + 1) / cols;
        const v1 = (r + 1) / rows;
        if (!hasVisiblePixel(u0, v0, u1, v1)) continue;
        const a = r * stride + c;
        const b = a + 1;
        const d = a + stride;
        const e = d + 1;
        triangles.push({ i0: a, i1: b, i2: d });
        triangles.push({ i0: b, i1: e, i2: d });
      }
    }
  }

  const partLayers = hasParts ? buildPartLayers(spec, boneIndex, normalTex, shinyTex) : undefined;
  const compCanvas = hasParts ? document.createElement('canvas') : undefined;
  const eyes = detectEyes(normalTex, spec.eyes);

  return {
    spec,
    texSize,
    normalTex,
    shinyTex,
    partLayers,
    compCanvas,
    bones,
    boneIndex,
    parentIndices,
    invBind,
    restLocalPos,
    vertices,
    triangles,
    eyes
  };
}

/**
 * Draws a single UV-mapped textured triangle with tiny outward centroid dilation (~0.7px)
 * to completely eliminate faint Canvas2D anti-aliasing seams between neighboring triangles.
 */
function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  tex: HTMLCanvasElement,
  texSize: number,
  x0: number,
  y0: number,
  u0: number,
  v0: number,
  x1: number,
  y1: number,
  u1: number,
  v1: number,
  x2: number,
  y2: number,
  u2: number,
  v2: number
) {
  const su0 = u0 * texSize;
  const sv0 = v0 * texSize;
  const su1 = u1 * texSize;
  const sv1 = v1 * texSize;
  const su2 = u2 * texSize;
  const sv2 = v2 * texSize;

  const denom =
    su0 * (sv1 - sv2) + su1 * (sv2 - sv0) + su2 * (sv0 - sv1);
  if (Math.abs(denom) < 1e-4) return;

  // Outset clip triangle by 0.65px from centroid to hide sub-pixel seams seamlessly
  const cx = (x0 + x1 + x2) / 3;
  const cy = (y0 + y1 + y2) / 3;
  const expand = 0.68;
  const expandPt = (x: number, y: number) => {
    const dx = x - cx;
    const dy = y - cy;
    const len = Math.hypot(dx, dy) || 1;
    return [x + (dx / len) * expand, y + (dy / len) * expand];
  };
  const [ex0, ey0] = expandPt(x0, y0);
  const [ex1, ey1] = expandPt(x1, y1);
  const [ex2, ey2] = expandPt(x2, y2);

  const a = (x0 * (sv1 - sv2) + x1 * (sv2 - sv0) + x2 * (sv0 - sv1)) / denom;
  const b = (y0 * (sv1 - sv2) + y1 * (sv2 - sv0) + y2 * (sv0 - sv1)) / denom;
  const c = (x0 * (su2 - su1) + x1 * (su0 - su2) + x2 * (su1 - su0)) / denom;
  const d = (y0 * (su2 - su1) + y1 * (su0 - su2) + y2 * (su1 - su0)) / denom;
  const e =
    (x0 * (su1 * sv2 - su2 * sv1) +
      x1 * (su2 * sv0 - su0 * sv2) +
      x2 * (su0 * sv1 - su1 * sv0)) /
    denom;
  const f =
    (y0 * (su1 * sv2 - su2 * sv1) +
      y1 * (su2 * sv0 - su0 * sv2) +
      y2 * (su0 * sv1 - su1 * sv0)) /
    denom;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ex0, ey0);
  ctx.lineTo(ex1, ey1);
  ctx.lineTo(ex2, ey2);
  ctx.closePath();
  ctx.clip();
  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(tex, 0, 0);
  ctx.restore();
}

/**
 * Evaluates hierarchical bone transforms and renders the continuous skinned cartoon mesh + blinking eyelids + world lighting + shiny sparkles.
 */
export function renderArmatureFrame(
  ctx: CanvasRenderingContext2D,
  armature: BuiltArmature,
  size: number,
  t: number,
  opts: {
    animState: CartoonAnimState;
    isShiny: boolean;
    highlighted: boolean;
    phase: number;
    flipX?: boolean;
    rimTheme?: CartoonLightingTheme;
    gameMinutes?: number;
    season?: SeasonId;
    applyWorldLighting?: boolean;
  }
) {
  ctx.clearRect(0, 0, size, size);

  const pose = armature.spec.samplePose(opts.animState, t, opts.phase);
  const { bones, parentIndices, invBind, restLocalPos, vertices, triangles, texSize } = armature;

  // 1) Forward Kinematics: compute hierarchical world matrices
  const worldMats: Matrix2D[] = new Array(bones.length);
  const skinMats: Matrix2D[] = new Array(bones.length);
  const boneMap = new Map<string, Matrix2D>();

  for (let i = 0; i < bones.length; i++) {
    const b = bones[i];
    const delta = pose[b.name];
    const local = makePoseMat(
      restLocalPos[i].x + (delta?.dx ?? 0),
      restLocalPos[i].y + (delta?.dy ?? 0),
      delta?.rot ?? 0,
      delta?.sx ?? 1,
      delta?.sy ?? 1
    );
    const pIdx = parentIndices[i];
    worldMats[i] = pIdx === -1 ? local : mulMat(worldMats[pIdx], local);
    skinMats[i] = mulMat(worldMats[i], invBind[i]);
    boneMap.set(b.name, worldMats[i]);
  }

  const useCutoutParts = Boolean(
    armature.partLayers && armature.partLayers.length > 0 && armature.compCanvas
  );

  // Use offscreen composite buffer in cutout mode so source-atop lighting applies uniformly across overlapping joints
  let targetCtx = ctx;
  if (useCutoutParts && armature.compCanvas) {
    const comp = armature.compCanvas;
    if (comp.width !== size || comp.height !== size) {
      comp.width = size;
      comp.height = size;
    }
    targetCtx = comp.getContext('2d')!;
    targetCtx.clearRect(0, 0, size, size);
  }

  targetCtx.save();
  if (opts.flipX) {
    targetCtx.translate(size, 0);
    targetCtx.scale(-1, 1);
  }

  targetCtx.imageSmoothingEnabled = true;
  targetCtx.imageSmoothingQuality = 'high';

  if (useCutoutParts && armature.partLayers) {
    // 2A) Render true layered DragonBones cutout parts back-to-front with crisp bone transforms
    for (let i = 0; i < armature.partLayers.length; i++) {
      const layer = armature.partLayers[i];
      const m = skinMats[layer.boneIdx];
      const partCanvas = opts.isShiny ? layer.shinyCanvas : layer.normalCanvas;
      targetCtx.save();
      targetCtx.transform(m.a, m.b, m.c, m.d, m.tx * size, m.ty * size);
      targetCtx.drawImage(partCanvas, 0, 0, size, size);
      targetCtx.restore();
    }
  } else {
    // 2B) Linear Blend Skinning (LBS) over shared mesh vertices (fallback for non-part rigs)
    for (let i = 0; i < vertices.length; i++) {
      const v = vertices[i];
      let sx = 0;
      let sy = 0;
      for (let wi = 0; wi < v.weights.length; wi++) {
        const { boneIdx, weight } = v.weights[wi];
        const m = skinMats[boneIdx];
        sx += (m.a * v.rx + m.c * v.ry + m.tx) * weight;
        sy += (m.b * v.rx + m.d * v.ry + m.ty) * weight;
      }
      v.dx = sx * size;
      v.dy = sy * size;
    }

    // 3) Render continuous skinned mesh triangles
    const tex = opts.isShiny ? armature.shinyTex : armature.normalTex;
    for (let i = 0; i < triangles.length; i++) {
      const tri = triangles[i];
      const v0 = vertices[tri.i0];
      const v1 = vertices[tri.i1];
      const v2 = vertices[tri.i2];
      drawTexturedTriangle(
        targetCtx,
        tex,
        texSize,
        v0.dx,
        v0.dy,
        v0.u,
        v0.v,
        v1.dx,
        v1.dy,
        v1.u,
        v1.v,
        v2.dx,
        v2.dy,
        v2.u,
        v2.v
      );
    }
  }

  // 4) Procedural cartoon blinking eyelids locked smoothly onto the head bone
  const blinkCycle = (t + opts.phase * 1.7) % 4.4;
  let blinkAmt = 0;
  if (blinkCycle > 4.08) {
    const p = (blinkCycle - 4.08) / 0.32;
    blinkAmt = Math.sin(p * Math.PI);
  }
  if (opts.animState === 'hit') {
    blinkAmt = 1;
  }

  const headIdx = armature.boneIndex.get('head');
  if (blinkAmt > 0.08 && headIdx !== undefined) {
    const hm = skinMats[headIdx];
    const angle = Math.atan2(hm.b, hm.a);
    for (const eye of armature.eyes) {
      const center = transformPt(hm, eye.cx, eye.cy);
      const ex = center.x * size;
      const ey = center.y * size;
      const erx = eye.rx * size * 1.08;
      const ery = eye.ry * size * 1.08;

      targetCtx.save();
      targetCtx.translate(ex, ey);
      targetCtx.rotate(angle);
      targetCtx.beginPath();
      targetCtx.ellipse(0, 0, erx, ery, 0, 0, Math.PI * 2);
      targetCtx.clip();

      // Upper eyelid sliding down smoothly
      const coverH = ery * 2 * blinkAmt;
      targetCtx.fillStyle = eye.skinColor;
      targetCtx.fillRect(-erx - 2, -ery - 2, (erx + 2) * 2, coverH + 2);

      // Crisp cartoon ink lash line matching reference illustration stroke weight
      targetCtx.strokeStyle = eye.outlineColor;
      targetCtx.lineWidth = Math.max(1.3, size * 0.011);
      targetCtx.lineCap = 'round';
      targetCtx.beginPath();
      targetCtx.moveTo(-erx * 0.95, -ery + coverH);
      targetCtx.quadraticCurveTo(0, -ery + coverH + ery * 0.25, erx * 0.95, -ery + coverH);
      targetCtx.stroke();
      targetCtx.restore();
    }
  }

  // 5) Optional animated prop micro-overlays locked to prop/head bones
  if (armature.spec.drawPropsOverlay) {
    const deformedBoneMats = new Map<string, Matrix2D>();
    for (let i = 0; i < bones.length; i++) {
      deformedBoneMats.set(bones[i].name, skinMats[i]);
    }
    armature.spec.drawPropsOverlay(targetCtx, deformedBoneMats, size, t, opts.isShiny, opts.animState);
  }

  // 6) Exact same atmospheric lighting rules as the player (atmosphericGrade.ts + timeOfDay.ts)
  // Masked strictly to opaque character pixels via source-atop so silhouettes stay crystal clean!
  if (opts.applyWorldLighting) {
    const theme = opts.rimTheme ?? 'panel';
    const tod = getTimeOfDayLighting(
      opts.gameMinutes ?? START_GAME_MINUTES,
      opts.season ?? DEFAULT_SEASON
    );
    const isNight = tod.exteriorDayMix < 0.35;

    targetCtx.save();
    targetCtx.globalCompositeOperation = 'source-atop';

    // Theme-matched warm overhead sconce / skylight & cool lower terrazzo bounce shadow
    let topR = 216;
    let topG = 166;
    let topB = 104;
    let topA = 0.14;
    let botR = 64;
    let botG = 72;
    let botB = 68;
    let botA = 0.19;

    if (theme === 'panel') {
      // Matches atmosphericGrade.ts WARM_R/G/B (216,166,104) & COOL_R/G/B (64,72,68)
      topA = 0.15;
      botA = 0.20;
    } else if (theme === 'urban') {
      topR = tod.beamColor.r;
      topG = tod.beamColor.g;
      topB = tod.beamColor.b;
      topA = isNight ? 0.18 : 0.14;
      botR = tod.extSkyBottom.r;
      botG = tod.extSkyBottom.g;
      botB = tod.extSkyBottom.b;
      botA = isNight ? 0.24 : 0.16;
    } else if (theme === 'industrial') {
      topR = 255;
      topG = 157;
      topB = 84;
      topA = 0.18;
      botR = 48;
      botG = 54;
      botB = 66;
      botA = 0.22;
    } else if (theme === 'steppe') {
      topR = tod.beamColor.r;
      topG = tod.beamColor.g;
      topB = tod.beamColor.b;
      topA = 0.15;
      botR = 72;
      botG = 80;
      botB = 72;
      botA = 0.16;
    } else {
      // mystic
      topR = 110;
      topG = 242;
      topB = 226;
      topA = 0.18;
      botR = 32;
      botG = 40;
      botB = 64;
      botA = 0.26;
    }

    const vGrad = targetCtx.createLinearGradient(0, size * 0.06, 0, size * 0.96);
    vGrad.addColorStop(0, `rgba(${topR}, ${topG}, ${topB}, ${topA.toFixed(3)})`);
    vGrad.addColorStop(0.45, 'rgba(0, 0, 0, 0)');
    vGrad.addColorStop(1, `rgba(${botR}, ${botG}, ${botB}, ${botA.toFixed(3)})`);
    targetCtx.fillStyle = vGrad;
    targetCtx.fillRect(0, 0, size, size);

    // Subtle directional rim highlight along the lit shoulder/head side matching HeroCustomSprite
    const rimGrad = targetCtx.createLinearGradient(0, size * 0.12, size, size * 0.55);
    if (theme === 'mystic') {
      rimGrad.addColorStop(0, 'rgba(110, 242, 226, 0.20)');
    } else if (theme === 'industrial') {
      rimGrad.addColorStop(0, 'rgba(255, 168, 92, 0.22)');
    } else if (isNight && theme !== 'panel') {
      rimGrad.addColorStop(0, 'rgba(148, 197, 255, 0.18)');
    } else {
      rimGrad.addColorStop(0, 'rgba(245, 176, 79, 0.20)');
    }
    rimGrad.addColorStop(0.28, 'rgba(0, 0, 0, 0)');
    rimGrad.addColorStop(0.75, 'rgba(26, 28, 31, 0.10)');
    rimGrad.addColorStop(1, 'rgba(18, 22, 32, 0.18)');
    targetCtx.fillStyle = rimGrad;
    targetCtx.fillRect(0, 0, size, size);

    // Soften stark black/white dynamic range into moody Eastern-European world shadows
    const shadeAlpha = theme === 'panel' ? 0.10 : isNight ? 0.18 : 0.06;
    targetCtx.fillStyle = `rgba(26, 28, 31, ${shadeAlpha.toFixed(3)})`;
    targetCtx.fillRect(0, 0, size, size);

    targetCtx.restore();
  }

  targetCtx.restore();

  if (useCutoutParts && armature.compCanvas) {
    ctx.drawImage(armature.compCanvas, 0, 0, size, size);
  }

  // 7) Selection / Shiny halo drawn strictly BEHIND character via destination-over
  if (opts.highlighted || opts.isShiny) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    const glow = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      size * 0.08,
      size * 0.5,
      size * 0.5,
      size * 0.48
    );
    if (opts.highlighted) {
      glow.addColorStop(0, 'rgba(253, 224, 71, 0.30)');
      glow.addColorStop(0.55, 'rgba(251, 191, 36, 0.11)');
      glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    } else {
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
      glow.addColorStop(0.6, 'rgba(250, 204, 21, 0.14)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();
  }

  // 8) Shiny 4-point cartoon sparkles
  if (opts.isShiny) {
    const drawStar = (x: number, y: number, r: number, color: string, alpha: number) => {
      if (alpha <= 0.05) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.28;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    const p1 = 0.5 + 0.5 * Math.sin(t * 3.8 + opts.phase);
    const p2 = 0.5 + 0.5 * Math.sin(t * 3.8 + opts.phase + 2.1);
    const p3 = 0.5 + 0.5 * Math.sin(t * 4.5 + opts.phase + 4.2);
    drawStar(size * 0.22, size * 0.24, size * (0.04 + 0.025 * p1), '#fde047', p1);
    drawStar(size * 0.80, size * 0.20, size * (0.035 + 0.02 * p2), '#38bdf8', p2);
    drawStar(size * 0.76, size * 0.72, size * (0.03 + 0.02 * p3), '#ffffff', p3 * 0.9);
  }
}

/**
 * Exports a starter's rig definition as a valid DragonBones 5.5 skeleton descriptor JSON.
 */
export function exportArmatureToDragonBonesJSON(spec: CartoonArmatureSpec) {
  return {
    frameRate: 60,
    name: `csovimon_${spec.id}`,
    version: '5.5',
    armature: [
      {
        type: 'Armature',
        frameRate: 60,
        name: spec.id,
        bone: spec.bones.map((b) => ({
          name: b.name,
          parent: b.parent ?? undefined,
          length: Math.round(Math.hypot(b.tipX - b.restX, b.tipY - b.restY) * 512),
          transform: {
            x: Math.round(b.restX * 512),
            y: Math.round(b.restY * 512)
          }
        })),
        slot: [{ name: 'body_mesh', parent: 'root', displayIndex: 0 }],
        skin: [
          {
            slot: [
              {
                name: 'body_mesh',
                display: [
                  {
                    type: 'mesh',
                    name: `${spec.id}_mesh`,
                    path: spec.imageUrl
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  };
}

// Singleton cache of built skinned armatures keyed by species id
const armatureCache = new Map<string, Promise<BuiltArmature>>();

export function loadCartoonArmature(spec: CartoonArmatureSpec): Promise<BuiltArmature> {
  const cached = armatureCache.get(spec.id);
  if (cached) return cached;

  const promise = new Promise<BuiltArmature>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const texSize = 768;
        const { canvas: normalTex, alphaGrid } = buildCutoutTexture(
          img,
          texSize,
          spec.chromaKey ?? 'green'
        );
        const shinyTex = buildShinyTexture(normalTex, spec.shinyMode);
        resolve(buildArmatureMesh(spec, normalTex, shinyTex, alphaGrid));
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = (err) => {
      armatureCache.delete(spec.id);
      reject(err);
    };
    img.src = spec.imageUrl;
  });

  armatureCache.set(spec.id, promise);
  return promise;
}
