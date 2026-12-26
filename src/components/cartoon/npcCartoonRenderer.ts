// High-detail Bob's Burgers × Eastern-European cartoon renderer for the 4 main panel-floor NPCs:
// - panel_laci  (Lépcsőházi Laci, 4th floor)
// - panel_bela  (Bódult Béla, 3rd floor)
// - panel_jani  (Kíváncsi Jani, 2nd floor)
// - panel_pista (Őrmester Pista, 2nd floor)
//
// Bodies stay firmly planted facing their natural direction (zero awkward whole-body flipping!),
// while their pupils smoothly track the player at 60fps and their heads smoothly turn over their
// shoulder when the player walks past them!

import {
  CharacterFXTheme,
  applyCharacterSurfaceFX
} from '../../utils/characterSurfaceFX';
import { SeasonId } from '../../utils/timeOfDay';

export type CartoonNpcId = 'panel_laci' | 'panel_bela' | 'panel_jani' | 'panel_pista';

export interface CartoonNpcLightingOpts {
  applyWorldLighting?: boolean;
  rimTheme?: CharacterFXTheme;
  gameMinutes?: number;
  season?: SeasonId;
}

interface EyeSpot {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  pupilR?: number;
}

interface CartoonNpcSpec {
  id: CartoonNpcId;
  imageUrl: string;
  nativeFacing: 'left' | 'right';
  groundY: number;
  feetX: [number, number];
  /** Neck pivot where head rotates/turns while body stays planted. */
  neckPivot: { x: number; y: number };
  /** Clean bounding polygon-free horizontal/vertical head cutout bounds (normalized 0..1). */
  headBox: { x0: number; x1: number; y0: number; cutY: number };
  neckCap: { rx: number; ry: number };
  eyes: [EyeSpot, EyeSpot];
  skinFallback: string;
  steamOrigin?: { x: number; y: number; kind: 'coffee' | 'smoke' };
  emberTip?: { x: number; y: number };
  scaleAdjust?: number;
}

const CARTOON_NPC_SPECS: Record<CartoonNpcId, CartoonNpcSpec> = {
  panel_laci: {
    id: 'panel_laci',
    imageUrl: '/src/assets/images/npc_laci_cartoon_1798266797246.jpg',
    nativeFacing: 'left',
    groundY: 0.962,
    feetX: [0.425, 0.555],
    neckPivot: { x: 0.518, y: 0.280 },
    headBox: { x0: 0.36, x1: 0.65, y0: 0.03, cutY: 0.286 },
    neckCap: { rx: 0.056, ry: 0.038 },
    eyes: [
      { cx: 0.436, cy: 0.181, rx: 0.017, ry: 0.020, pupilR: 0.0052 },
      { cx: 0.502, cy: 0.185, rx: 0.020, ry: 0.022, pupilR: 0.0056 }
    ],
    skinFallback: '#e5a882',
    steamOrigin: { x: 0.250, y: 0.335, kind: 'coffee' },
    scaleAdjust: 1.0
  },
  panel_bela: {
    id: 'panel_bela',
    imageUrl: '/src/assets/images/npc_bela_cartoon_1798266799342.jpg',
    nativeFacing: 'right',
    groundY: 0.965,
    feetX: [0.450, 0.555],
    neckPivot: { x: 0.490, y: 0.282 },
    headBox: { x0: 0.33, x1: 0.64, y0: 0.02, cutY: 0.292 },
    neckCap: { rx: 0.056, ry: 0.040 },
    eyes: [
      { cx: 0.498, cy: 0.183, rx: 0.020, ry: 0.018, pupilR: 0.0052 },
      { cx: 0.562, cy: 0.176, rx: 0.017, ry: 0.017, pupilR: 0.0048 }
    ],
    skinFallback: '#dcaa8a',
    steamOrigin: { x: 0.688, y: 0.456, kind: 'smoke' },
    emberTip: { x: 0.690, y: 0.460 },
    scaleAdjust: 1.0
  },
  panel_jani: {
    id: 'panel_jani',
    imageUrl: '/src/assets/images/npc_jani_cartoon_1798266799140.jpg',
    nativeFacing: 'right',
    groundY: 0.965,
    feetX: [0.452, 0.562],
    neckPivot: { x: 0.515, y: 0.280 },
    headBox: { x0: 0.39, x1: 0.67, y0: 0.03, cutY: 0.286 },
    neckCap: { rx: 0.052, ry: 0.038 },
    eyes: [
      { cx: 0.531, cy: 0.178, rx: 0.019, ry: 0.020, pupilR: 0.0050 },
      { cx: 0.596, cy: 0.176, rx: 0.015, ry: 0.019, pupilR: 0.0046 }
    ],
    skinFallback: '#e3ac89',
    scaleAdjust: 1.0
  },
  panel_pista: {
    id: 'panel_pista',
    imageUrl: '/src/assets/images/npc_pista_cartoon_1798266800384.jpg',
    nativeFacing: 'right',
    groundY: 0.975,
    feetX: [0.470, 0.575],
    neckPivot: { x: 0.516, y: 0.308 },
    headBox: { x0: 0.33, x1: 0.67, y0: 0.01, cutY: 0.316 },
    neckCap: { rx: 0.056, ry: 0.040 },
    eyes: [
      { cx: 0.523, cy: 0.214, rx: 0.018, ry: 0.019, pupilR: 0.0052 },
      { cx: 0.585, cy: 0.202, rx: 0.016, ry: 0.018, pupilR: 0.0048 }
    ],
    skinFallback: '#dca280',
    scaleAdjust: 1.02
  }
};

export const CARTOON_NPC_IDS = new Set<string>(Object.keys(CARTOON_NPC_SPECS));

export function isCartoonNpcId(npcId?: string): npcId is CartoonNpcId {
  return Boolean(npcId && CARTOON_NPC_IDS.has(npcId));
}

export function getCartoonNpcNativeFacing(npcId: CartoonNpcId): 'left' | 'right' {
  return CARTOON_NPC_SPECS[npcId].nativeFacing;
}

interface DetectedEye {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  pupilR: number;
  scleraColor: string;
}

interface ProcessedNpcAsset {
  spec: CartoonNpcSpec;
  bodyCanvas: HTMLCanvasElement;
  headCanvas: HTMLCanvasElement;
  skinColor: string;
  eyes: DetectedEye[];
}

interface NpcGazeState {
  gazeX: number;
  gazeY: number;
  /** Target world facing of the head (-1 = left, +1 = right). */
  headTargetDir: 1 | -1;
  /** Smoothly animated scale multiplier from +1 (right) through 0 to -1 (left). */
  headScaleDir: number;
  lastTime: number;
}

const processedCache = new Map<CartoonNpcId, ProcessedNpcAsset>();
const loadingPromises = new Map<CartoonNpcId, Promise<ProcessedNpcAsset | null>>();
const gazeStates = new Map<CartoonNpcId, NpcGazeState>();
let npcCompCanvas: HTMLCanvasElement | null = null;

function detectAndClearPupils(
  d: Uint8ClampedArray,
  S: number,
  spec: CartoonNpcSpec
): DetectedEye[] {
  return spec.eyes.map((hint) => {
    const cx0 = hint.cx * S;
    const cy0 = hint.cy * S;
    const rx = hint.rx * S;
    const ry = hint.ry * S;

    // 1) Measure actual white sclera pixels inside the eye hint to sample exact shaded white & bounds
    let sr = 0;
    let sg = 0;
    let sb = 0;
    let sc = 0;
    let minX = cx0 + rx;
    let maxX = cx0 - rx;
    let minY = cy0 + ry;
    let maxY = cy0 - ry;

    const bx0 = Math.max(0, Math.floor(cx0 - rx * 1.15));
    const bx1 = Math.min(S - 1, Math.ceil(cx0 + rx * 1.15));
    const by0 = Math.max(0, Math.floor(cy0 - ry * 1.15));
    const by1 = Math.min(S - 1, Math.ceil(cy0 + ry * 1.15));

    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const nx = (x - cx0) / (rx * 1.05);
        const ny = (y - cy0) / (ry * 1.05);
        if (nx * nx + ny * ny > 1) continue;
        const i = (y * S + x) * 4;
        if (d[i + 3] < 200) continue;
        const luma = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (luma > 185) {
          sr += d[i];
          sg += d[i + 1];
          sb += d[i + 2];
          sc++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const rS = sc > 0 ? Math.round(sr / sc) : 226;
    const gS = sc > 0 ? Math.round(sg / sc) : 224;
    const bS = sc > 0 ? Math.round(sb / sc) : 216;
    const eyeCx = sc > 10 ? (minX + maxX) * 0.5 : cx0;
    const eyeCy = sc > 10 ? (minY + maxY) * 0.5 : cy0;
    const eyeRx = sc > 10 ? Math.max(rx * 0.65, (maxX - minX) * 0.5) : rx;
    const eyeRy = sc > 10 ? Math.max(ry * 0.65, (maxY - minY) * 0.5) : ry;

    // 2) Replace ONLY the small interior dark pupil dot with clean sclera white,
    //    leaving outer dark eyelids, half-lids, wrinkles, and eyeglasses frames 100% untouched!
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const nx = (x - eyeCx) / (eyeRx * 0.64);
        const ny = (y - eyeCy) / (eyeRy * 0.64);
        if (nx * nx + ny * ny > 1) continue;
        const i = (y * S + x) * 4;
        if (d[i + 3] < 200) continue;
        const luma = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (luma < 145) {
          d[i] = rS;
          d[i + 1] = gS;
          d[i + 2] = bS;
        }
      }
    }

    return {
      cx: eyeCx / S,
      cy: eyeCy / S,
      rx: eyeRx / S,
      ry: eyeRy / S,
      pupilR: hint.pupilR ?? 0.005,
      scleraColor: `rgb(${rS}, ${gS}, ${bS})`
    };
  });
}

function processNpcImage(spec: CartoonNpcSpec, img: HTMLImageElement): ProcessedNpcAsset {
  const S = 512;
  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = S;
  fullCanvas.height = S;
  const fctx = fullCanvas.getContext('2d', { willReadFrequently: true })!;
  fctx.imageSmoothingEnabled = true;
  fctx.imageSmoothingQuality = 'high';
  fctx.drawImage(img, 0, 0, S, S);

  const imgData = fctx.getImageData(0, 0, S, S);
  const d = imgData.data;

  // 1) Remove pure neon green (#00FF00) AND darker green ground oval shadows (e.g. Jani's feet)
  //    while pulling anti-aliased edge pixels cleanly to warm espresso charcoal ink (zero green halo)
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const gMinusB = g - b;
    const gMinusR = g - r;

    if (g > 105 && gMinusB > 46 && gMinusR > 26) {
      d[i + 3] = 0;
    } else if (g > 72 && gMinusB > 22 && gMinusR > 10) {
      const t = Math.max(0, Math.min(1, Math.min((gMinusB - 22) / 26, (gMinusR - 10) / 18)));
      d[i + 3] = Math.round(255 * (1 - t));
      const inkMix = Math.min(1, t * 1.15);
      d[i] = Math.round(r * (1 - inkMix) + 32 * inkMix);
      d[i + 1] = Math.round(g * (1 - inkMix) + 28 * inkMix);
      d[i + 2] = Math.round(b * (1 - inkMix) + 27 * inkMix);
    } else if (d[i + 3] > 20) {
      // Subtle atmospheric Eastern-European dusty hallway grade matching player character & Csövimons
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const satKeep = luma < 52 ? 0.55 : 0.80;
      const mr = r * satKeep + luma * (1 - satKeep);
      const mg = g * satKeep + luma * (1 - satKeep);
      const mb = b * satKeep + luma * (1 - satKeep);
      d[i] = Math.max(0, Math.min(255, Math.round(mr * 0.88 + 66 * 0.12)));
      d[i + 1] = Math.max(0, Math.min(255, Math.round(mg * 0.88 + 71 * 0.12)));
      d[i + 2] = Math.max(0, Math.min(255, Math.round(mb * 0.88 + 72 * 0.12)));
    }
  }

  // 2) Detect eyes & cleanly remove ONLY the static black pupil dots so live eyes follow the player
  const eyes = detectAndClearPupils(d, S, spec);

  // Sample average skin color right below eye 0 for neck socket cap & blink eyelids
  const ex = Math.floor(spec.eyes[0].cx * S);
  const ey = Math.floor((spec.eyes[0].cy + spec.eyes[0].ry * 1.65) * S);
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let sc = 0;
  for (let y = Math.max(0, ey - 3); y <= Math.min(S - 1, ey + 3); y++) {
    for (let x = Math.max(0, ex - 4); x <= Math.min(S - 1, ex + 4); x++) {
      const i = (y * S + x) * 4;
      if (d[i + 3] < 200) continue;
      const luma = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      if (luma < 85) continue;
      sr += d[i];
      sg += d[i + 1];
      sb += d[i + 2];
      sc++;
    }
  }
  const skinColor =
    sc > 0 ? `rgb(${Math.round(sr / sc)}, ${Math.round(sg / sc)}, ${Math.round(sb / sc)})` : spec.skinFallback;

  fctx.putImageData(imgData, 0, 0);

  // 3) Split cleanly into bodyCanvas (planted, never flips!) and headCanvas (turns & tracks player!)
  const { x0, x1, y0, cutY } = spec.headBox;
  const cx = spec.neckPivot.x * S;
  const cy = cutY * S;
  const archW = (x1 - x0) * 0.5 * S;

  const traceHeadClip = (c: CanvasRenderingContext2D) => {
    c.beginPath();
    c.moveTo(x0 * S, y0 * S);
    c.lineTo(x1 * S, y0 * S);
    c.lineTo(x1 * S, cy - S * 0.012);
    // Gentle downward neck arch so chin & mustache stay 100% on headCanvas
    c.quadraticCurveTo(cx, cy + S * 0.018, x0 * S, cy - S * 0.012);
    c.closePath();
  };

  // Head canvas with rounded skin neck socket tucked underneath
  const headCanvas = document.createElement('canvas');
  headCanvas.width = S;
  headCanvas.height = S;
  const hctx = headCanvas.getContext('2d')!;
  hctx.imageSmoothingEnabled = true;
  hctx.imageSmoothingQuality = 'high';

  hctx.save();
  hctx.fillStyle = skinColor;
  hctx.beginPath();
  hctx.ellipse(cx, spec.neckPivot.y * S + S * 0.008, spec.neckCap.rx * S, spec.neckCap.ry * S, 0, 0, Math.PI * 2);
  hctx.fill();
  hctx.restore();

  hctx.save();
  traceHeadClip(hctx);
  hctx.clip();
  hctx.drawImage(fullCanvas, 0, 0);
  hctx.restore();

  // Body canvas with head neatly punched out + matching rounded neck backing so turning head shows zero gap
  const bodyCanvas = document.createElement('canvas');
  bodyCanvas.width = S;
  bodyCanvas.height = S;
  const bctx = bodyCanvas.getContext('2d')!;
  bctx.imageSmoothingEnabled = true;
  bctx.imageSmoothingQuality = 'high';

  // Solid neck backing behind the collar
  bctx.save();
  bctx.fillStyle = skinColor;
  bctx.beginPath();
  bctx.ellipse(cx, spec.neckPivot.y * S + S * 0.002, spec.neckCap.rx * S * 0.88, spec.neckCap.ry * S * 1.15, 0, 0, Math.PI * 2);
  bctx.fill();
  bctx.restore();

  const bodyArt = document.createElement('canvas');
  bodyArt.width = S;
  bodyArt.height = S;
  const bactx = bodyArt.getContext('2d')!;
  bactx.drawImage(fullCanvas, 0, 0);
  bactx.save();
  bactx.globalCompositeOperation = 'destination-out';
  bactx.beginPath();
  bactx.moveTo(x0 * S - 6, y0 * S - 6);
  bactx.lineTo(x1 * S + 6, y0 * S - 6);
  bactx.lineTo(x1 * S + 6, cy - S * 0.016);
  bactx.quadraticCurveTo(cx, cy + S * 0.004, x0 * S - 6, cy - S * 0.016);
  bactx.closePath();
  bactx.fill();
  // Extra guard so stray top hair/hat pixels never cling to body shoulders
  bactx.fillRect(cx - archW, 0, archW * 2, Math.max(0, cy - S * 0.022));
  bactx.restore();

  bctx.drawImage(bodyArt, 0, 0);

  return { spec, bodyCanvas, headCanvas, skinColor, eyes };
}

export function loadCartoonNpc(npcId: CartoonNpcId): Promise<ProcessedNpcAsset | null> {
  if (processedCache.has(npcId)) return Promise.resolve(processedCache.get(npcId)!);
  if (loadingPromises.has(npcId)) return loadingPromises.get(npcId)!;
  const spec = CARTOON_NPC_SPECS[npcId];
  const p = new Promise<ProcessedNpcAsset | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const asset = processNpcImage(spec, img);
        processedCache.set(npcId, asset);
        resolve(asset);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = spec.imageUrl;
  });
  loadingPromises.set(npcId, p);
  return p;
}

function drawGroundShadows(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  spec: CartoonNpcSpec
) {
  const gy = H * (spec.groundY - 0.01);
  const f0 = spec.feetX[0];
  const f1 = spec.feetX[1];
  const midX = (f0 + f1) * 0.5;

  ctx.save();
  const castGrad = ctx.createRadialGradient(
    W * (midX + 0.03), gy + H * 0.006, W * 0.02,
    W * (midX + 0.03), gy + H * 0.006, W * 0.21
  );
  castGrad.addColorStop(0, 'rgba(10, 12, 16, 0.34)');
  castGrad.addColorStop(0.58, 'rgba(12, 14, 18, 0.16)');
  castGrad.addColorStop(1, 'rgba(12, 14, 18, 0)');
  ctx.fillStyle = castGrad;
  ctx.beginPath();
  ctx.ellipse(W * (midX + 0.03), gy + H * 0.006, W * 0.21, H * 0.034, 0, 0, Math.PI * 2);
  ctx.fill();

  const aoGrad = ctx.createRadialGradient(W * midX, gy, W * 0.015, W * midX, gy, W * 0.13);
  aoGrad.addColorStop(0, 'rgba(8, 10, 14, 0.42)');
  aoGrad.addColorStop(0.65, 'rgba(10, 12, 16, 0.18)');
  aoGrad.addColorStop(1, 'rgba(10, 12, 16, 0)');
  ctx.fillStyle = aoGrad;
  ctx.beginPath();
  ctx.ellipse(W * midX, gy, W * 0.13, H * 0.021, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(6, 8, 12, 0.54)';
  ctx.beginPath();
  ctx.ellipse(W * f0, gy - H * 0.002, W * 0.056, H * 0.011, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(W * f1, gy - H * 0.005, W * 0.058, H * 0.011, 0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWorldShading(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  const grad = ctx.createLinearGradient(W * 0.15, H * 0.08, W * 0.85, H * 0.96);
  grad.addColorStop(0, 'rgba(255, 224, 178, 0.06)');
  grad.addColorStop(0.45, 'rgba(20, 24, 30, 0.04)');
  grad.addColorStop(1, 'rgba(12, 16, 24, 0.24)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const footGrad = ctx.createLinearGradient(0, H * 0.72, 0, H * 0.99);
  footGrad.addColorStop(0, 'rgba(10, 12, 16, 0)');
  footGrad.addColorStop(1, 'rgba(10, 12, 16, 0.26)');
  ctx.fillStyle = footGrad;
  ctx.fillRect(0, H * 0.72, W, H * 0.28);

  ctx.restore();
}

function drawSteamOrSmoke(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  W: number,
  H: number,
  t: number,
  kind: 'coffee' | 'smoke'
) {
  ctx.save();
  ctx.lineCap = 'round';
  const count = kind === 'coffee' ? 2 : 1;
  for (let s = 0; s < count; s++) {
    const phase = t * (kind === 'coffee' ? 1.65 : 1.35) + s * 1.9;
    const baseX = originX * W + (s - (count - 1) * 0.5) * W * 0.016;
    const baseY = originY * H;
    const rise = H * (kind === 'coffee' ? 0.095 : 0.115);
    const wave = Math.sin(phase) * W * 0.012;
    const wave2 = Math.cos(phase * 0.85) * W * 0.018;

    ctx.strokeStyle =
      kind === 'coffee'
        ? `rgba(226, 224, 212, ${0.28 + Math.sin(phase) * 0.08})`
        : `rgba(205, 210, 216, ${0.30 + Math.sin(phase) * 0.09})`;
    ctx.lineWidth = Math.max(2, W * (kind === 'coffee' ? 0.009 : 0.007));
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.bezierCurveTo(
      baseX + wave,
      baseY - rise * 0.35,
      baseX - wave2,
      baseY - rise * 0.68,
      baseX + wave * 0.7,
      baseY - rise
    );
    ctx.stroke();
  }
  ctx.restore();
}

export function renderCartoonNpc(
  ctx: CanvasRenderingContext2D,
  npcId: CartoonNpcId,
  facing: 'left' | 'right',
  t: number,
  disableDropShadow = false,
  /** Live delta from NPC to player in map tiles (+x = player is to the right, +y = player is closer/lower). */
  lookDelta?: { dx: number; dy: number } | null,
  lighting?: CartoonNpcLightingOpts
): boolean {
  const asset = processedCache.get(npcId);
  if (!asset) {
    loadCartoonNpc(npcId);
    return false;
  }

  const { spec, bodyCanvas, headCanvas, skinColor, eyes } = asset;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const nativeDir: 1 | -1 = spec.nativeFacing === 'right' ? 1 : -1;
  // Body only flips if explicitly commanded by a scripted cutscene (e.g. Pista walking off-screen left)
  const bodyFlip = facing !== spec.nativeFacing;

  // Update smooth gaze & independent head-turn state
  let st = gazeStates.get(npcId);
  if (!st) {
    st = {
      gazeX: nativeDir * 0.35,
      gazeY: 0,
      headTargetDir: nativeDir,
      headScaleDir: nativeDir,
      lastTime: t
    };
    gazeStates.set(npcId, st);
  }
  const dt = Math.max(0.001, Math.min(0.1, t - st.lastTime));
  st.lastTime = t;

  let targetGazeX = nativeDir * 0.32;
  let targetGazeY = 0;
  if (lookDelta) {
    // Player direction relative to NPC (smooth curve saturating around ~2.8 tiles away)
    targetGazeX = Math.tanh(lookDelta.dx / 2.2);
    targetGazeY = Math.max(-0.65, Math.min(0.65, lookDelta.dy * 0.24));

    // Smooth head turn with hysteresis so standing directly beside the NPC never jitters
    if (lookDelta.dx > 0.65) st.headTargetDir = 1;
    else if (lookDelta.dx < -0.65) st.headTargetDir = -1;
  } else {
    st.headTargetDir = facing === 'right' ? 1 : -1;
  }

  const gazeLerp = 1 - Math.exp(-dt * 11.5);
  st.gazeX += (targetGazeX - st.gazeX) * gazeLerp;
  st.gazeY += (targetGazeY - st.gazeY) * gazeLerp;

  // Quick snappy 2D cartoon head turn when switching left <-> right
  const headTurnLerp = 1 - Math.exp(-dt * 14.0);
  st.headScaleDir += (st.headTargetDir - st.headScaleDir) * headTurnLerp;
  const clampedScale = Math.abs(st.headScaleDir) < 0.08 ? (st.headTargetDir >= 0 ? 0.08 : -0.08) : st.headScaleDir;
  const headLocalFlip = clampedScale * nativeDir; // +1 when head faces native direction, -1 when turned over shoulder

  if (!npcCompCanvas) {
    npcCompCanvas = document.createElement('canvas');
  }
  if (npcCompCanvas.width !== W || npcCompCanvas.height !== H) {
    npcCompCanvas.width = W;
    npcCompCanvas.height = H;
  }
  const compCtx = npcCompCanvas.getContext('2d')!;
  compCtx.clearRect(0, 0, W, H);
  compCtx.imageSmoothingEnabled = true;
  compCtx.imageSmoothingQuality = 'high';

  const seed = npcId.charCodeAt(npcId.length - 1) * 1.73;
  const br = Math.sin(t * 1.9 + seed);
  const scaleY = 1 + br * 0.010;
  const scaleX = 1 - br * 0.005;
  const sc = spec.scaleAdjust ?? 1.0;

  if (!disableDropShadow) {
    drawGroundShadows(ctx, W, H, spec);
  }

  const gy = H * spec.groundY;

  // 1) Draw planted BODY (never turns/flips toward the player!)
  compCtx.save();
  compCtx.translate(W * 0.5, gy);
  compCtx.scale((bodyFlip ? -1 : 1) * sc * scaleX, sc * scaleY);
  compCtx.translate(-W * 0.5, -gy);
  compCtx.drawImage(bodyCanvas, 0, 0, W, H);

  // Subtle glowing ember on Bódult Béla's cigarette
  if (spec.emberTip) {
    const pulse = 0.55 + Math.sin(t * 2.8 + seed) * 0.35;
    compCtx.save();
    compCtx.fillStyle = `rgba(255, 118, 42, ${pulse})`;
    compCtx.beginPath();
    compCtx.arc(spec.emberTip.x * W, spec.emberTip.y * H, W * 0.007, 0, Math.PI * 2);
    compCtx.fill();
    compCtx.restore();
  }

  // 2) Draw HEAD on independent neck pivot — smoothly turns & tilts to follow the player!
  const npX = spec.neckPivot.x * W;
  const npY = spec.neckPivot.y * H;
  const idleNod = Math.sin(t * 0.9 + seed * 0.6) * 0.014;
  const trackTilt = lookDelta ? Math.max(-0.08, Math.min(0.08, -st.gazeX * 0.045 * (bodyFlip ? -1 : 1))) : 0;
  const neckLeanX = lookDelta ? st.gazeX * W * 0.010 * (bodyFlip ? -1 : 1) : 0;
  const neckBobY = br * H * 0.002;

  compCtx.save();
  compCtx.translate(npX + neckLeanX, npY + neckBobY);
  compCtx.rotate(idleNod + trackTilt);
  compCtx.scale(headLocalFlip, 1);
  compCtx.translate(-npX, -npY);
  compCtx.drawImage(headCanvas, 0, 0, W, H);

  // 3) Draw live eye-tracking pupils inside the cleaned sclera whites (or blink lids)
  const blinkCycle = (t + seed * 1.4) % 4.6;
  const isBlinking = blinkCycle > 4.42;
  const headWorldSign = (bodyFlip ? -1 : 1) * (headLocalFlip >= 0 ? 1 : -1);

  if (isBlinking) {
    for (const eye of eyes) {
      compCtx.fillStyle = skinColor;
      compCtx.beginPath();
      compCtx.ellipse(eye.cx * W, eye.cy * H, eye.rx * W * 1.12, eye.ry * H * 1.12, 0, 0, Math.PI * 2);
      compCtx.fill();
      compCtx.strokeStyle = '#241e1d';
      compCtx.lineWidth = Math.max(2, W * 0.0052);
      compCtx.lineCap = 'round';
      compCtx.beginPath();
      compCtx.moveTo((eye.cx - eye.rx * 0.92) * W, (eye.cy + eye.ry * 0.12) * H);
      compCtx.quadraticCurveTo(
        eye.cx * W,
        (eye.cy + eye.ry * 0.42) * H,
        (eye.cx + eye.rx * 0.92) * W,
        (eye.cy + eye.ry * 0.12) * H
      );
      compCtx.stroke();
    }
  } else {
    // Transform desired world gaze direction into head's local coordinate space so pupils ALWAYS stare at the player!
    const localGazeX = st.gazeX * headWorldSign;
    const localGazeY = st.gazeY;
    for (const eye of eyes) {
      const px = eye.cx * W + localGazeX * (eye.rx * W * 0.42);
      const py = eye.cy * H + localGazeY * (eye.ry * H * 0.34);
      const pr = Math.max(2.0, eye.pupilR * W);
      compCtx.fillStyle = '#211c1b';
      compCtx.beginPath();
      compCtx.arc(px, py, pr, 0, Math.PI * 2);
      compCtx.fill();
    }
  }

  compCtx.restore();
  compCtx.restore();

  // Apply unified global painterly texture + atmospheric lighting over the NPC (matching player & Csövimons)
  if (lighting?.applyWorldLighting !== false) {
    applyCharacterSurfaceFX(compCtx, W, H, {
      theme: lighting?.rimTheme ?? 'panel',
      gameMinutes: lighting?.gameMinutes,
      season: lighting?.season,
      strength: 1.0,
      chinAO: { x: npX, y: npY, r: W * 0.14 },
      floorAO: true
    });
  } else {
    drawWorldShading(compCtx, W, H);
  }
  ctx.drawImage(npcCompCanvas, 0, 0);

  // Soft rising coffee steam (Laci) or cigarette smoke wisp (Béla) outside the shading mask
  if (spec.steamOrigin) {
    const sx = bodyFlip ? 1 - spec.steamOrigin.x : spec.steamOrigin.x;
    drawSteamOrSmoke(ctx, sx, spec.steamOrigin.y, W, H, t + seed, spec.steamOrigin.kind);
  }

  return true;
}
