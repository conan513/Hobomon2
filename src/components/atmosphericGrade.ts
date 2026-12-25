/**
 * Atmospheric dark-indie pixel-art post-processor (HD-2D / Eastern-European noir style).
 * Transforms 64x64 cel-shaded sprites into crisp 128x128 textured sprites with:
 * - Scale2x (EPX) diagonal smoothing (finer indie pixel density matching background art)
 * - 1px tinted selective outlines ("selout") replacing thick pure-black sticker borders
 * - Desaturated dusty earth/slate palette grading matched to the panel hallway & room
 * - Subtle top-down warm tungsten ambient lighting & cool floor-bounce shadows
 * - Fine deterministic fabric/plaster grain so surfaces blend naturally into textured walls
 */

export const ATMO_SIZE = 128;

// Subtle dark slate-umber matching the staircase door/mailbox shadows (never pure #000 sticker ink)
const SHADOW_R = 26;
const SHADOW_G = 28;
const SHADOW_B = 31;

// Dim tungsten hallway sconce tint (matches wall lamps in screenshot)
const WARM_R = 216;
const WARM_G = 166;
const WARM_B = 104;

// Cool dusty olive-slate ambient fill (matches lower wall & terrazzo tiles)
const COOL_R = 64;
const COOL_G = 72;
const COOL_B = 68;

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function hash2d(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function isNearBlack(r: number, g: number, b: number, a: number): boolean {
  return a >= 180 && r < 26 && g < 26 && b < 36;
}

function sameColor(
  data: Uint8ClampedArray,
  i1: number,
  i2: number
): boolean {
  const a1 = data[i1 + 3];
  const a2 = data[i2 + 3];
  if (a1 < 64 && a2 < 64) return true;
  if (Math.abs(a1 - a2) > 40) return false;
  return (
    Math.abs(data[i1] - data[i2]) +
      Math.abs(data[i1 + 1] - data[i2 + 1]) +
      Math.abs(data[i1 + 2] - data[i2 + 2]) <=
    18
  );
}

/**
 * Finds the average non-ink neighbor color around (x, y) in a 128x128 buffer so outlines
 * become colored selective outlines ("selout") instead of harsh jet-black sticker borders.
 */
function sampleNeighborTint(
  buf: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number
): [number, number, number] | null {
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let count = 0;
  for (let dy = -2; dy <= 2; dy++) {
    const ny = y + dy;
    if (ny < 0 || ny >= h) continue;
    for (let dx = -2; dx <= 2; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx;
      if (nx < 0 || nx >= w) continue;
      const idx = (ny * w + nx) * 4;
      const a = buf[idx + 3];
      if (a < 180) continue;
      const r = buf[idx];
      const g = buf[idx + 1];
      const b = buf[idx + 2];
      if (isNearBlack(r, g, b, a)) continue;
      sr += r;
      sg += g;
      sb += b;
      count++;
    }
  }
  if (count === 0) return null;
  return [sr / count, sg / count, sb / count];
}

function gradePixelRgb(
  r: number,
  g: number,
  b: number,
  x: number,
  y: number,
  h: number,
  saturationScale: number,
  grainStrength: number
): [number, number, number] {
  // 1. Preserve subtle warmth/hue while desaturating neon/cartoon primaries into muted indie tones
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;
  const isBrightHighlight = luma > 215 && Math.max(r, g, b) - Math.min(r, g, b) < 35;
  const isStrongGlow = r > 220 && g > 180 && b < 110; // coin/ember/sparkle stays vibrant
  const isCrimsonEye = r > 210 && g < 90 && b < 90;

  let nr = r;
  let ng = g;
  let nb = b;

  if (!isStrongGlow && !isCrimsonEye) {
    const sat = isBrightHighlight ? 0.55 : saturationScale;
    nr = luma + (r - luma) * sat;
    ng = luma + (g - luma) * sat;
    nb = luma + (b - luma) * sat;

    // Pull harsh bright reds slightly toward worn dusty brick/burgundy
    if (nr > ng + 45 && nr > nb + 45) {
      nr *= 0.86;
      ng = ng * 0.92 + luma * 0.08;
    }

    // 2. Vertical atmospheric corridor lighting (warm sconce above, cool terrazzo bounce below)
    const vNorm = y / h;
    const warmWeight = Math.max(0, 1 - vNorm * 1.4) * 0.13;
    const coolWeight = Math.max(0, vNorm - 0.35) * 0.14;
    nr = nr * (1 - warmWeight - coolWeight) + WARM_R * warmWeight + COOL_R * coolWeight;
    ng = ng * (1 - warmWeight - coolWeight) + WARM_G * warmWeight + COOL_G * coolWeight;
    nb = nb * (1 - warmWeight - coolWeight) + WARM_B * warmWeight + COOL_B * coolWeight;

    // 3. Soften dynamic range to match overcast dusty staircase walls (lift blacks, tone whites)
    nr = nr * 0.86 + SHADOW_R * 0.12;
    ng = ng * 0.86 + SHADOW_G * 0.12;
    nb = nb * 0.85 + SHADOW_B * 0.13;

    // 4. Subtle deterministic painterly grit / cloth weave grain
    if (grainStrength > 0) {
      const n = (hash2d(x, y) - 0.5) * grainStrength;
      const weave = ((x + y * 2) & 3) === 0 ? -1.8 : 0;
      nr += n + weave;
      ng += n + weave;
      nb += n + weave;
    }
  }

  return [clampByte(nr), clampByte(ng), clampByte(nb)];
}

export interface AtmosphericOptions {
  /** Saturation multiplier (0.58-0.70 fits dusty hallway nicely). */
  saturation?: number;
  /** Subtle pixel surface noise strength (0-14). */
  grain?: number;
  /** Add soft dim tungsten rim pixels along upper edges. */
  warmRim?: boolean;
  /** Optional factor to lighten shadows slightly (e.g. close-up mirror portrait). */
  brightness?: number;
}

const sharedSrcCanvas =
  typeof document !== 'undefined' ? document.createElement('canvas') : null;
const sharedSrcCtx = sharedSrcCanvas
  ? (() => {
      sharedSrcCanvas.width = 64;
      sharedSrcCanvas.height = 64;
      return sharedSrcCanvas.getContext('2d', { willReadFrequently: true });
    })()
  : null;

/**
 * Renders a 64x64 sprite canvas into a crisp, moody 128x128 atmospheric pixel-art target canvas.
 * Preserves sharp pixelated aesthetic with Scale2x diagonal refinement, 1px tinted selout outlines,
 * muted Eastern-European palette grading, tungsten rim-light, and subtle fabric/plaster grain.
 */
export function renderAtmospheric128(
  srcCanvas: HTMLCanvasElement,
  dstCtx: CanvasRenderingContext2D,
  opts: AtmosphericOptions = {}
): void {
  const {
    saturation = 0.62,
    grain = 9,
    warmRim = true,
    brightness = 1.0
  } = opts;

  if (!sharedSrcCtx || !sharedSrcCanvas) {
    dstCtx.imageSmoothingEnabled = false;
    dstCtx.clearRect(0, 0, ATMO_SIZE, ATMO_SIZE);
    dstCtx.drawImage(srcCanvas, 0, 0, ATMO_SIZE, ATMO_SIZE);
    return;
  }

  const sw = srcCanvas.width;
  const sh = srcCanvas.height;
  if (sharedSrcCanvas.width !== sw || sharedSrcCanvas.height !== sh) {
    sharedSrcCanvas.width = sw;
    sharedSrcCanvas.height = sh;
  }
  sharedSrcCtx.clearRect(0, 0, sw, sh);
  sharedSrcCtx.imageSmoothingEnabled = false;
  sharedSrcCtx.drawImage(srcCanvas, 0, 0);

  const srcData = sharedSrcCtx.getImageData(0, 0, sw, sh).data;
  const dw = sw * 2;
  const dh = sh * 2;
  const rawImg = dstCtx.createImageData(dw, dh);
  const raw = rawImg.data;

  // Step 1: EPX / Scale2x diagonal refinement into 2x resolution
  const copyPx = (di: number, si: number) => {
    raw[di] = srcData[si];
    raw[di + 1] = srcData[si + 1];
    raw[di + 2] = srcData[si + 2];
    raw[di + 3] = srcData[si + 3];
  };

  for (let y = 0; y < sh; y++) {
    const ym = y > 0 ? y - 1 : 0;
    const yp = y < sh - 1 ? y + 1 : sh - 1;
    for (let x = 0; x < sw; x++) {
      const xm = x > 0 ? x - 1 : 0;
      const xp = x < sw - 1 ? x + 1 : sw - 1;
      const iP = (y * sw + x) * 4;
      const iA = (ym * sw + x) * 4;
      const iB = (y * sw + xp) * 4;
      const iC = (y * sw + xm) * 4;
      const iD = (yp * sw + x) * 4;

      const d00 = ((y * 2) * dw + x * 2) * 4;
      const d01 = d00 + 4;
      const d10 = d00 + dw * 4;
      const d11 = d10 + 4;

      if (!sameColor(srcData, iA, iD) && !sameColor(srcData, iC, iB)) {
        copyPx(d00, sameColor(srcData, iC, iA) ? iC : iP);
        copyPx(d01, sameColor(srcData, iA, iB) ? iB : iP);
        copyPx(d10, sameColor(srcData, iC, iD) ? iC : iP);
        copyPx(d11, sameColor(srcData, iD, iB) ? iB : iP);
      } else {
        copyPx(d00, iP);
        copyPx(d01, iP);
        copyPx(d10, iP);
        copyPx(d11, iP);
      }
    }
  }

  // Step 2: Atmospheric grade + thin 1px selective colored outline + subtle tungsten rim
  const outImg = dstCtx.createImageData(dw, dh);
  const out = outImg.data;

  const isAlphaSolid = (x: number, y: number) => {
    if (x < 0 || x >= dw || y < 0 || y >= dh) return false;
    return raw[(y * dw + x) * 4 + 3] >= 120;
  };

  for (let y = 0; y < dh; y++) {
    for (let x = 0; x < dw; x++) {
      const i = (y * dw + x) * 4;
      const a = raw[i + 3];
      if (a === 0) continue;

      const r = raw[i];
      const g = raw[i + 1];
      const b = raw[i + 2];

      const outerEdge =
        !isAlphaSolid(x - 1, y) ||
        !isAlphaSolid(x + 1, y) ||
        !isAlphaSolid(x, y - 1) ||
        !isAlphaSolid(x, y + 1);

      if (isNearBlack(r, g, b, a)) {
        if (outerEdge) {
          // Thin crisp 1px atmospheric selout outline tinted by adjacent material
          const tint = sampleNeighborTint(raw, dw, dh, x, y);
          const tr = tint ? tint[0] * 0.28 + SHADOW_R * 0.72 : SHADOW_R;
          const tg = tint ? tint[1] * 0.28 + SHADOW_G * 0.72 : SHADOW_G;
          const tb = tint ? tint[2] * 0.28 + SHADOW_B * 0.72 : SHADOW_B;
          out[i] = clampByte(tr);
          out[i + 1] = clampByte(tg);
          out[i + 2] = clampByte(tb);
          out[i + 3] = 225;
        } else {
          // Soften interior 1px black line into dark shaded crease instead of thick black Sharpie!
          const tint = sampleNeighborTint(raw, dw, dh, x, y);
          if (tint) {
            const [gr, gg, gb] = gradePixelRgb(
              tint[0] * 0.42 + SHADOW_R * 0.28,
              tint[1] * 0.42 + SHADOW_G * 0.28,
              tint[2] * 0.42 + SHADOW_B * 0.28,
              x,
              y,
              dh,
              saturation,
              grain * 0.5
            );
            out[i] = clampByte(gr * brightness);
            out[i + 1] = clampByte(gg * brightness);
            out[i + 2] = clampByte(gb * brightness);
            out[i + 3] = 255;
          } else {
            out[i] = SHADOW_R;
            out[i + 1] = SHADOW_G;
            out[i + 2] = SHADOW_B;
            out[i + 3] = 240;
          }
        }
        continue;
      }

      // Regular opaque/translucent fill pixel
      let [gr, gg, gb] = gradePixelRgb(r, g, b, x, y, dh, saturation, a >= 200 ? grain : 0);

      // Soft warm tungsten rim highlight along top-facing lit silhouette pixels
      if (warmRim && a >= 200 && !isAlphaSolid(x, y - 2) && y < dh * 0.78) {
        gr = gr * 0.78 + WARM_R * 0.22;
        gg = gg * 0.78 + WARM_G * 0.22;
        gb = gb * 0.78 + WARM_B * 0.22;
      }

      out[i] = clampByte(gr * brightness);
      out[i + 1] = clampByte(gg * brightness);
      out[i + 2] = clampByte(gb * brightness);
      out[i + 3] = a;
    }
  }

  dstCtx.imageSmoothingEnabled = false;
  dstCtx.clearRect(0, 0, dw, dh);
  dstCtx.putImageData(outImg, 0, 0);
}

// ---- Flat perspective-lying weathered ground bedding & clutter at native 128x128 (NO black sticker outline!) ----

function hashSeed(seed: number, salt: number): number {
  let h = (Math.imul(Math.abs(seed) + 17, 374761393) + Math.imul(salt + 31, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function drawWeatheredQuad(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
  baseRgb: [number, number, number],
  grain = 8,
  edgeShadow = true
) {
  const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2, x3)));
  const maxX = Math.min(127, Math.ceil(Math.max(x0, x1, x2, x3)));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2, y3)));
  const maxY = Math.min(127, Math.ceil(Math.max(y0, y1, y2, y3)));

  // Soft terrazzo contact shadow right underneath edge
  if (edgeShadow) {
    ctx.fillStyle = 'rgba(14, 16, 18, 0.38)';
    ctx.beginPath();
    ctx.moveTo(x0, y0 + 1);
    ctx.lineTo(x1, y1 + 1);
    ctx.lineTo(x2 + 1, y2 + 2.5);
    ctx.lineTo(x3 - 1, y3 + 2.5);
    ctx.closePath();
    ctx.fill();
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.clip();

  // Base flat gradient (slightly darker toward back/floor)
  const g = ctx.createLinearGradient(0, minY, 0, maxY);
  g.addColorStop(0, `rgb(${clampByte(baseRgb[0] + 10)},${clampByte(baseRgb[1] + 9)},${clampByte(baseRgb[2] + 7)})`);
  g.addColorStop(1, `rgb(${clampByte(baseRgb[0] - 12)},${clampByte(baseRgb[1] - 12)},${clampByte(baseRgb[2] - 10)})`);
  ctx.fillStyle = g;
  ctx.fillRect(minX, minY, maxX - minX + 1, maxY - minY + 1);

  // Fine dusty speckle/fabric grain matching the staircase terrazzo floor
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const n = hash2d(x * 3 + 7, y * 5 + 11);
      if (n < 0.22) {
        ctx.fillStyle = `rgba(18, 19, 20, ${((0.22 - n) * (grain / 14)).toFixed(2)})`;
        ctx.fillRect(x, y, 1, 1);
      } else if (n > 0.84) {
        ctx.fillStyle = `rgba(210, 195, 170, ${((n - 0.84) * (grain / 14)).toFixed(2)})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  // Thin atmospheric soft edge crease (NOT a harsh thick black cartoon border!)
  ctx.strokeStyle = 'rgba(24, 24, 22, 0.58)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawGroundBox128(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tone: [number, number, number]
) {
  // Ground shadow
  ctx.fillStyle = 'rgba(12, 14, 16, 0.42)';
  ctx.fillRect(x - 1, y + h - 1, w + 3, 3);
  // Front face
  ctx.fillStyle = `rgb(${tone[0]},${tone[1]},${tone[2]})`;
  ctx.fillRect(x, y + 4, w, h - 4);
  // Top receding lid plane
  drawWeatheredQuad(
    ctx,
    x + 3,
    y,
    x + w - 2,
    y,
    x + w,
    y + 4,
    x,
    y + 4,
    [clampByte(tone[0] + 16), clampByte(tone[1] + 14), clampByte(tone[2] + 10)],
    6,
    false
  );
  // Subtle tape & crease shadow
  ctx.fillStyle = 'rgba(148, 128, 98, 0.5)';
  ctx.fillRect(x + Math.floor(w / 2) - 2, y + 4, 4, Math.max(4, Math.floor((h - 4) * 0.6)));
  ctx.fillStyle = 'rgba(28, 22, 18, 0.45)';
  ctx.fillRect(x, y + 4, w, 1);
  ctx.fillRect(x, y + h - 1, w, 1);
  ctx.strokeStyle = 'rgba(26, 24, 22, 0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 4.5, w - 1, h - 5);
}

/**
 * Draws the randomized sleeping surface & surrounding clutter directly at 128x128 resolution
 * in true flat perspective matching the room & staircase terrazzo floor!
 */
export function drawAtmosphericBeggarGround128(
  ctx: CanvasRenderingContext2D,
  seed: number,
  blanketHex: string
): void {
  const bedType = hashSeed(seed, 1) % 5;
  const colIdx = hashSeed(seed, 2);

  // Soft wide ambient contact shadow blending into floor tiles
  const sg = ctx.createRadialGradient(64, 112, 8, 64, 112, 58);
  sg.addColorStop(0, 'rgba(12, 14, 16, 0.46)');
  sg.addColorStop(0.7, 'rgba(14, 16, 18, 0.22)');
  sg.addColorStop(1, 'rgba(14, 16, 18, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(4, 96, 120, 30);

  const sleepingBags: [number, number, number][] = [
    [54, 70, 62], // dusty army olive
    [48, 61, 74], // faded slate navy
    [76, 48, 50], // muted burgundy
    [82, 68, 50], // weathered ochre-brown
    [60, 64, 68]  // worn charcoal
  ];
  const blankets: [number, number, number][] = [
    [82, 48, 50],
    [64, 74, 60],
    [52, 64, 76],
    [78, 66, 56],
    [68, 58, 72],
    [74, 70, 58]
  ];
  const clothesPals: [number, number, number][][] = [
    [[68, 72, 76], [88, 56, 42], [48, 60, 74], [82, 74, 62]],
    [[60, 68, 58], [76, 54, 60], [58, 62, 66], [88, 76, 60]],
    [[54, 62, 70], [82, 64, 54], [64, 68, 72], [68, 76, 64]]
  ];

  // Slight natural organic variation per beggar
  const tiltL = (hashSeed(seed, 8) % 5) - 2;
  const tiltR = (hashSeed(seed, 9) % 5) - 2;

  if (bedType === 0) {
    // Sleeping bag (hálózsák) on thin dark foam pad in flat perspective
    drawWeatheredQuad(ctx, 18, 98, 108, 99, 118, 118, 10, 117, [48, 52, 54], 7);
    const bag = sleepingBags[colIdx % sleepingBags.length];
    drawWeatheredQuad(ctx, 22, 97 + tiltL, 104, 98 + tiltR, 110, 115, 16, 115, bag, 10);
    // Horizontal baffle quilting creases (subtle atmospheric lines, no cartoon outlines)
    for (let bx = 34; bx < 102; bx += 14) {
      ctx.fillStyle = 'rgba(20, 22, 22, 0.35)';
      ctx.fillRect(bx, 99, 1, 15);
      ctx.fillStyle = 'rgba(200, 192, 175, 0.14)';
      ctx.fillRect(bx + 2, 99, 1, 14);
    }
    // Folded inner flannel collar + dark zipper seam
    drawWeatheredQuad(ctx, 20, 98, 36, 98, 34, 115, 15, 114, [122, 118, 110], 8, false);
    ctx.fillStyle = 'rgba(24, 24, 26, 0.55)';
    ctx.fillRect(36, 106, 68, 1);
    ctx.fillStyle = 'rgba(196, 168, 104, 0.72)';
    ctx.fillRect(42, 105, 3, 2);
  } else if (bedType === 1) {
    // Spread-out woven plaid blanket / pokróc with subtle rumpled corner pillow
    const bl = blankets[colIdx % blankets.length];
    drawWeatheredQuad(ctx, 18, 99 + tiltL, 108, 98 + tiltR, 116, 117, 10, 118, bl, 11);
    ctx.fillStyle = 'rgba(205, 192, 168, 0.18)';
    for (let bx = 26; bx < 108; bx += 16) ctx.fillRect(bx, 100, 2, 17);
    ctx.fillRect(14, 108, 98, 2);
    ctx.fillStyle = 'rgba(22, 20, 20, 0.28)';
    ctx.fillRect(15, 104, 96, 1);
    ctx.fillRect(12, 113, 102, 1);
    // Thin frayed edge ticks
    ctx.fillStyle = `rgba(${bl[0] + 24},${bl[1] + 22},${bl[2] + 18},0.55)`;
    for (let fy = 101; fy <= 115; fy += 3) {
      ctx.fillRect(10, fy, 2, 1);
      ctx.fillRect(114, fy, 2, 1);
    }
    // Rumpled soft cloth pillow
    drawWeatheredQuad(ctx, 18, 95, 38, 95, 41, 103, 16, 104, [118, 114, 106], 9);
  } else if (bedType === 2) {
    // Layered patchwork pile of worn discarded clothes
    const pal = clothesPals[colIdx % clothesPals.length];
    drawWeatheredQuad(ctx, 14, 101, 58, 99, 64, 117, 10, 118, pal[0], 11);
    drawWeatheredQuad(ctx, 56, 98, 106, 100, 114, 117, 50, 117, pal[1], 11);
    drawWeatheredQuad(ctx, 30, 96, 76, 97, 82, 114, 24, 115, pal[2], 11);
    drawWeatheredQuad(ctx, 72, 102, 104, 101, 110, 116, 68, 116, pal[3], 10);
    // Faded knit sweater stripe
    ctx.fillStyle = 'rgba(210, 204, 192, 0.22)';
    ctx.fillRect(36, 104, 30, 2);
    ctx.fillRect(38, 109, 26, 1);
  } else if (bedType === 3) {
    // Flat perspective corrugated cardboard sheets with duct tape & subtle creases
    drawWeatheredQuad(ctx, 16, 100 + tiltL, 110, 100 + tiltR, 118, 117, 8, 117, [104, 82, 62], 12);
    // Subtle corrugation ribs
    for (let rx = 24; rx < 110; rx += 14) {
      ctx.fillStyle = 'rgba(42, 30, 20, 0.22)';
      ctx.fillRect(rx, 101, 1, 15);
    }
    // Weathered overlapping second flap
    drawWeatheredQuad(ctx, 30, 104, 72, 103, 76, 116, 24, 116, [116, 92, 68], 10, false);
    // Faded beige masking/packing tape seam
    drawWeatheredQuad(ctx, 58, 100, 68, 100, 67, 117, 57, 117, [138, 118, 88], 6, false);
  } else {
    // Hybrid flattened cardboard + foam pad + crooked dusty blanket
    drawWeatheredQuad(ctx, 16, 100, 110, 101, 117, 117, 9, 117, [98, 78, 58], 11);
    drawWeatheredQuad(ctx, 18, 99, 68, 99, 70, 116, 14, 116, [74, 80, 86], 9, false);
    const bl = blanketHex.startsWith('#') ? blanketHex : '#5a4a42';
    const r = parseInt(bl.slice(1, 3), 16) || 90;
    const g = parseInt(bl.slice(3, 5), 16) || 74;
    const b = parseInt(bl.slice(5, 7), 16) || 66;
    drawWeatheredQuad(
      ctx,
      46,
      98,
      102,
      100,
      108,
      116,
      42,
      115,
      [Math.round(r * 0.7 + 22), Math.round(g * 0.7 + 22), Math.round(b * 0.7 + 22)],
      11
    );
  }

  // Randomized grounded side clutter (low contrast, matching stairwell atmosphere)
  const leftProp = hashSeed(seed, 5) % 5;
  const rightProp = hashSeed(seed, 6) % 6;
  const detailProp = hashSeed(seed, 7) % 4;

  // Small flat floor scraps
  if (detailProp === 0) {
    ctx.fillStyle = 'rgba(182, 174, 158, 0.72)';
    ctx.fillRect(36, 115, 5, 3);
    ctx.fillStyle = 'rgba(22, 22, 20, 0.35)';
    ctx.fillRect(37, 118, 4, 1);
    ctx.fillStyle = 'rgba(202, 198, 188, 0.75)';
    ctx.fillRect(58, 118, 4, 1);
  } else if (detailProp === 1) {
    drawWeatheredQuad(ctx, 42, 113, 72, 113, 75, 119, 40, 119, [96, 76, 56], 8, false);
  } else if (detailProp === 2) {
    drawWeatheredQuad(ctx, 74, 112, 86, 112, 88, 118, 72, 118, [88, 94, 98], 9, false);
  } else {
    ctx.fillStyle = 'rgba(188, 154, 78, 0.65)';
    ctx.fillRect(44, 118, 2, 1);
    ctx.fillStyle = 'rgba(148, 68, 68, 0.65)';
    ctx.fillRect(56, 117, 2, 1);
    ctx.fillStyle = 'rgba(84, 128, 148, 0.65)';
    ctx.fillRect(78, 118, 2, 1);
  }

  // Left-side prop
  if (leftProp === 0) {
    drawGroundBox128(ctx, 5, 86, 22, 22, [106, 84, 62]);
  } else if (leftProp === 1) {
    // Soft tied dark plastic garbage sack
    ctx.fillStyle = 'rgba(12, 14, 16, 0.42)';
    ctx.fillRect(6, 108, 22, 4);
    ctx.fillStyle = hashSeed(seed, 11) % 2 === 0 ? '#282e34' : '#293542';
    ctx.beginPath();
    ctx.ellipse(16, 100, 10, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(13, 88, 6, 4);
    ctx.fillStyle = 'rgba(160, 168, 174, 0.25)';
    ctx.fillRect(11, 95, 4, 2);
    ctx.fillRect(14, 89, 3, 1);
  } else if (leftProp === 2) {
    // Slumped worn canvas backpack
    drawWeatheredQuad(ctx, 6, 86, 22, 86, 24, 110, 4, 110, [74, 66, 56], 10);
    ctx.fillStyle = 'rgba(30, 26, 22, 0.48)';
    ctx.fillRect(8, 96, 12, 2);
    ctx.fillStyle = 'rgba(176, 134, 72, 0.65)';
    ctx.fillRect(13, 97, 3, 2);
  } else if (leftProp === 3) {
    // Spare folded clothes bundle
    drawWeatheredQuad(ctx, 4, 100, 24, 100, 26, 110, 2, 110, [74, 78, 82], 10);
    drawWeatheredQuad(ctx, 7, 94, 23, 94, 25, 101, 6, 101, [94, 66, 58], 10);
  }

  // Right-side prop
  if (rightProp === 0) {
    // Crushed tin can & dusty green bottle
    ctx.fillStyle = '#7e868c';
    ctx.fillRect(98, 108, 9, 5);
    ctx.fillStyle = '#c4c8c8';
    ctx.fillRect(99, 109, 5, 1);
    ctx.fillStyle = '#2d5c42';
    ctx.fillRect(110, 96, 7, 15);
    ctx.fillRect(112, 90, 3, 7);
    ctx.fillStyle = 'rgba(154, 198, 166, 0.35)';
    ctx.fillRect(111, 98, 2, 8);
  } else if (rightProp === 1) {
    drawGroundBox128(ctx, 98, 94, 23, 19, [98, 78, 58]);
  } else if (rightProp === 2) {
    // Dusty PET bottles
    ctx.fillStyle = 'rgba(116, 148, 162, 0.72)';
    ctx.fillRect(98, 104, 13, 5);
    ctx.fillStyle = '#385888';
    ctx.fillRect(111, 105, 3, 3);
    ctx.fillStyle = 'rgba(158, 164, 168, 0.65)';
    ctx.fillRect(102, 110, 11, 4);
    ctx.fillStyle = '#8e3838';
    ctx.fillRect(113, 111, 3, 2);
  } else if (rightProp === 3) {
    // Worn thermos & tin mug
    ctx.fillStyle = hashSeed(seed, 19) % 2 === 0 ? '#6e3232' : '#324868';
    ctx.fillRect(102, 94, 8, 17);
    ctx.fillStyle = '#9aa2a6';
    ctx.fillRect(102, 91, 8, 3);
    ctx.fillStyle = '#80888c';
    ctx.fillRect(112, 104, 7, 7);
  } else if (rightProp === 4) {
    // Scattered dusty newspaper sheets
    drawWeatheredQuad(ctx, 94, 104, 118, 103, 122, 114, 90, 115, [152, 148, 138], 10);
    ctx.fillStyle = 'rgba(56, 58, 60, 0.55)';
    ctx.fillRect(96, 107, 18, 1);
    ctx.fillRect(95, 110, 14, 1);
  } else {
    // Crumpled pale shopping sack with bottle neck
    drawWeatheredQuad(ctx, 99, 98, 116, 98, 119, 112, 96, 112, [156, 152, 146], 11);
    ctx.fillStyle = 'rgba(148, 56, 56, 0.55)';
    ctx.fillRect(101, 103, 14, 2);
    ctx.fillStyle = '#2d5c42';
    ctx.fillRect(106, 92, 4, 7);
  }
}
