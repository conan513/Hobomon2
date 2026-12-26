import { DEFAULT_SEASON, START_GAME_MINUTES, SeasonId, getTimeOfDayLighting } from './timeOfDay';

export type CharacterFXTheme = 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';

export interface CharacterSurfaceFXOptions {
  theme?: CharacterFXTheme;
  gameMinutes?: number;
  season?: SeasonId;
  /** Overall intensity (1.0 = full world blend, 0.45-0.6 = bust closeup or UI preview). */
  strength?: number;
  /** Optional bounding box inside the canvas to anchor lighting & floor AO. */
  bounds?: { x: number; y: number; w: number; h: number };
  /** True for 32x32 / 64x64 / 128x128 pixel-art sprites (uses finer, lighter grain to preserve crisp pixels). */
  isPixelArt?: boolean;
  /** Include under-chin ambient occlusion radial band (good for humanoid characters). */
  chinAO?: { x: number; y: number; r: number };
  /** Include horizontal fold occlusion band under jacket hem (good for humanoid characters). */
  hemAOY?: number;
  /** Include floor-bounce ambient occlusion gradient across lower legs/feet. */
  floorAO?: boolean;
  /** Disable atmospheric shading (e.g. silhouette mode). */
  enabled?: boolean;
}

export interface CharacterTextureSet {
  weave: CanvasPattern;
  mottle: CanvasPattern;
}

let cachedTexSet: CharacterTextureSet | null = null;
let cachedPixelTexSet: CharacterTextureSet | null = null;

function hash2dTex(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

/**
 * Shared deterministic painterly texture set (cloth/paper weave + gouache/plaster mottling).
 * Cached once globally so every hero, NPC, and Csövimon shares the exact same surface finish
 * at zero per-frame generation cost.
 */
export function getCharacterTextureSet(
  ctx: CanvasRenderingContext2D,
  isPixelArt = false
): CharacterTextureSet | null {
  if (isPixelArt && cachedPixelTexSet) return cachedPixelTexSet;
  if (!isPixelArt && cachedTexSet) return cachedTexSet;
  if (typeof document === 'undefined') return null;

  const size = isPixelArt ? 64 : 128;

  // 1) Fine cloth weave + dry-brush paper tooth
  const wCanvas = document.createElement('canvas');
  wCanvas.width = size;
  wCanvas.height = size;
  const wCtx = wCanvas.getContext('2d');
  if (!wCtx) return null;
  const wImg = wCtx.createImageData(size, size);
  const wd = wImg.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const r = hash2dTex(x, y);
      const r2 = hash2dTex(x >> 1, y >> 1);
      const weave = ((x + y * 2) & 3) === 0 ? -1 : ((x - y) & 7) === 0 ? 1 : 0;
      const i = (y * size + x) * 4;
      const bright = r * 0.65 + r2 * 0.35 > 0.52;
      const lum = bright ? 218 : 28;
      wd[i] = bright ? lum : 26;
      wd[i + 1] = bright ? lum - 6 : 28;
      wd[i + 2] = bright ? lum - 16 : 24;
      const baseA = Math.abs(r - 0.5) * (isPixelArt ? 68 : 92) + (weave !== 0 ? (isPixelArt ? 14 : 22) : 0);
      wd[i + 3] = Math.min(255, Math.round(baseA));
    }
  }
  wCtx.putImageData(wImg, 0, 0);

  // 2) Coarse painterly gouache / weathered plaster mottling
  const mCanvas = document.createElement('canvas');
  mCanvas.width = size;
  mCanvas.height = size;
  const mCtx = mCanvas.getContext('2d');
  if (!mCtx) return null;
  const grid = 8;
  const step = size / grid;
  const vals = new Float32Array(grid * grid);
  for (let gy = 0; gy < grid; gy++) {
    for (let gx = 0; gx < grid; gx++) {
      vals[gy * grid + gx] = hash2dTex(gx + 17, gy + 41);
    }
  }
  const mImg = mCtx.createImageData(size, size);
  const md = mImg.data;
  for (let y = 0; y < size; y++) {
    const fy = y / step;
    const y0 = Math.floor(fy) % grid;
    const y1 = (y0 + 1) % grid;
    const ty = fy - Math.floor(fy);
    const sy = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < size; x++) {
      const fx = x / step;
      const x0 = Math.floor(fx) % grid;
      const x1 = (x0 + 1) % grid;
      const tx = fx - Math.floor(fx);
      const sx = tx * tx * (3 - 2 * tx);
      const v00 = vals[y0 * grid + x0];
      const v10 = vals[y0 * grid + x1];
      const v01 = vals[y1 * grid + x0];
      const v11 = vals[y1 * grid + x1];
      const top = v00 + (v10 - v00) * sx;
      const bot = v01 + (v11 - v01) * sx;
      const v = top + (bot - top) * sy;
      const fine = hash2dTex(x + 91, y + 13) * 0.22;
      const i = (y * size + x) * 4;
      const shade = Math.round(145 + (v - 0.5) * 140 + (fine - 0.11) * 80);
      md[i] = Math.max(40, Math.min(240, shade + 4));
      md[i + 1] = Math.max(40, Math.min(240, shade + 1));
      md[i + 2] = Math.max(40, Math.min(240, shade - 8));
      md[i + 3] = Math.round(Math.abs(v - 0.48) * (isPixelArt ? 120 : 165) + 20);
    }
  }
  mCtx.putImageData(mImg, 0, 0);

  const weave = ctx.createPattern(wCanvas, 'repeat');
  const mottle = ctx.createPattern(mCanvas, 'repeat');
  if (!weave || !mottle) return null;

  const set: CharacterTextureSet = { weave, mottle };
  if (isPixelArt) cachedPixelTexSet = set;
  else cachedTexSet = set;
  return set;
}

/**
 * Global unified painterly surface & atmospheric shading overlay.
 * Strictly composites via `source-atop` so transparent backgrounds stay untouched and
 * every character (player, NPC, Csövimon) shares identical grit, mottling, AO, and lighting.
 */
export function applyCharacterSurfaceFX(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  opts: CharacterSurfaceFXOptions = {}
): void {
  if (opts.enabled === false || W <= 0 || H <= 0) return;
  const strength = opts.strength ?? 1.0;
  if (strength <= 0.01) return;

  const theme: CharacterFXTheme = opts.theme ?? 'panel';
  const tod = getTimeOfDayLighting(
    opts.gameMinutes ?? START_GAME_MINUTES,
    opts.season ?? DEFAULT_SEASON
  );
  const isNight = tod.exteriorDayMix < 0.35;
  const bx = opts.bounds?.x ?? 0;
  const by = opts.bounds?.y ?? 0;
  const bw = opts.bounds?.w ?? W;
  const bh = opts.bounds?.h ?? H;
  const isPixel = Boolean(opts.isPixelArt);

  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  // 1) Muted atmospheric wash (tames pure #FFF & neon hues into the painted game world)
  if (theme === 'panel') {
    ctx.fillStyle = `rgba(68, 64, 54, ${(0.12 * strength).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = `rgba(30, 38, 36, ${((isNight ? 0.24 : 0.16) * strength).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  } else if (theme === 'industrial') {
    ctx.fillStyle = `rgba(74, 64, 56, ${(0.1 * strength).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = `rgba(38, 34, 42, ${((isNight ? 0.22 : 0.11) * strength).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  } else if (theme === 'mystic') {
    ctx.fillStyle = `rgba(26, 36, 52, ${(0.16 * strength).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = `rgba(68, 64, 56, ${((isNight ? 0.14 : 0.06) * strength).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    if (isNight) {
      ctx.fillStyle = `rgba(22, 32, 54, ${(0.22 * strength).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // 2) Two-tier cylindrical form shadow (upper-left warm lamp -> cool turn-away right/back shadow)
  const formGrad = ctx.createLinearGradient(
    bx + bw * 0.12,
    by + bh * 0.08,
    bx + bw * 0.88,
    by + bh * 0.76
  );
  formGrad.addColorStop(0, `rgba(242, 212, 168, ${(0.09 * strength).toFixed(3)})`);
  formGrad.addColorStop(0.32, 'rgba(0, 0, 0, 0)');
  formGrad.addColorStop(0.58, `rgba(18, 24, 28, ${(0.11 * strength).toFixed(3)})`);
  formGrad.addColorStop(0.82, `rgba(14, 20, 24, ${(0.22 * strength).toFixed(3)})`);
  formGrad.addColorStop(1, `rgba(10, 14, 18, ${(0.34 * strength).toFixed(3)})`);
  ctx.fillStyle = formGrad;
  ctx.fillRect(0, 0, W, H);

  // 3) Optional anatomical & floor ambient occlusion bands
  if (opts.chinAO) {
    const { x: nx, y: ny, r: nr } = opts.chinAO;
    const chinGrad = ctx.createRadialGradient(nx, ny, nr * 0.12, nx, ny, nr);
    chinGrad.addColorStop(0, `rgba(18, 14, 16, ${(0.3 * strength).toFixed(3)})`);
    chinGrad.addColorStop(0.55, `rgba(18, 16, 20, ${(0.12 * strength).toFixed(3)})`);
    chinGrad.addColorStop(1, 'rgba(18, 16, 20, 0)');
    ctx.fillStyle = chinGrad;
    ctx.fillRect(nx - nr * 1.2, ny - nr * 0.4, nr * 2.4, nr * 1.2);
  }
  if (opts.hemAOY !== undefined) {
    const hy = opts.hemAOY;
    const hemGrad = ctx.createLinearGradient(0, hy - bh * 0.01, 0, hy + bh * 0.09);
    hemGrad.addColorStop(0, 'rgba(12, 16, 18, 0)');
    hemGrad.addColorStop(0.28, `rgba(12, 16, 18, ${(0.3 * strength).toFixed(3)})`);
    hemGrad.addColorStop(0.68, `rgba(14, 18, 20, ${(0.13 * strength).toFixed(3)})`);
    hemGrad.addColorStop(1, 'rgba(14, 18, 20, 0)');
    ctx.fillStyle = hemGrad;
    ctx.fillRect(0, hy - bh * 0.01, W, bh * 0.1);
  }
  if (opts.floorAO !== false) {
    const footStart = by + bh * 0.66;
    const footAO = ctx.createLinearGradient(0, footStart, 0, by + bh * 1.02);
    footAO.addColorStop(0, 'rgba(16, 20, 22, 0)');
    footAO.addColorStop(0.52, `rgba(16, 20, 22, ${(0.18 * strength).toFixed(3)})`);
    footAO.addColorStop(1, `rgba(10, 14, 16, ${(0.4 * strength).toFixed(3)})`);
    ctx.fillStyle = footAO;
    ctx.fillRect(0, footStart, W, Math.max(0, H - footStart));
  }

  // 4) Zone & time-of-day atmospheric vertical tint
  let topR = 204;
  let topG = 168;
  let topB = 122;
  let topA = 0.12;
  let botR = 34;
  let botG = 44;
  let botB = 42;
  let botA = 0.26;
  if (theme === 'urban' || theme === 'steppe') {
    topR = tod.beamColor.r;
    topG = tod.beamColor.g;
    topB = tod.beamColor.b;
    topA = isNight ? 0.18 : 0.11;
    botR = tod.extSkyBottom.r;
    botG = tod.extSkyBottom.g;
    botB = tod.extSkyBottom.b;
    botA = isNight ? 0.24 : 0.14;
  } else if (theme === 'industrial') {
    topR = 250;
    topG = 158;
    topB = 90;
    topA = 0.16;
    botR = 44;
    botG = 48;
    botB = 58;
    botA = 0.22;
  } else if (theme === 'mystic') {
    topR = 110;
    topG = 236;
    topB = 218;
    topA = 0.14;
    botR = 30;
    botG = 38;
    botB = 58;
    botA = 0.24;
  }
  const vGrad = ctx.createLinearGradient(0, by + bh * 0.04, 0, by + bh);
  vGrad.addColorStop(0, `rgba(${topR}, ${topG}, ${topB}, ${(topA * strength).toFixed(3)})`);
  vGrad.addColorStop(0.45, 'rgba(0, 0, 0, 0)');
  vGrad.addColorStop(1, `rgba(${botR}, ${botG}, ${botB}, ${(botA * strength).toFixed(3)})`);
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, W, H);

  // 5) Unified painterly gouache mottling + cloth/paper weave texture
  const tex = getCharacterTextureSet(ctx, isPixel);
  if (tex) {
    const mottleAlpha = (isPixel ? 0.18 : 0.22) * strength;
    const weaveAlpha = (isPixel ? 0.16 : 0.24) * strength;
    ctx.translate(bx, by);
    ctx.globalAlpha = mottleAlpha;
    ctx.fillStyle = tex.mottle;
    ctx.fillRect(-bx, -by, W, H);
    ctx.globalAlpha = weaveAlpha;
    ctx.fillStyle = tex.weave;
    ctx.fillRect(-bx, -by, W, H);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}
