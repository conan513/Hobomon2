/**
 * Authentic 16-bit 64x64 pixel-art rasterizer for sculpting rounded GBA/SNES-era
 * character sprites with 4-step cel-shading ramps and automatic dark ink outlines.
 */

export interface Ramp4 {
  deep: string;
  sh: string;
  base: string;
  hi: string;
  spec?: string;
}

type RGB = [number, number, number];

function parseRgb(hex: string): RGB {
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

export class PixelBuffer64 {
  readonly size = 64;
  private readonly img: ImageData;
  private readonly data: Uint8ClampedArray;
  private readonly colorCache = new Map<string, RGB>();

  constructor(private readonly ctx: CanvasRenderingContext2D) {
    this.img = ctx.createImageData(64, 64);
    this.data = this.img.data;
  }

  private rgb(hex: string): RGB {
    let c = this.colorCache.get(hex);
    if (!c) {
      c = parseRgb(hex);
      this.colorCache.set(hex, c);
    }
    return c;
  }

  set(x: number, y: number, color: string, alpha = 255) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    if (rx < 0 || rx >= 64 || ry < 0 || ry >= 64) return;
    const [r, g, b] = this.rgb(color);
    const i = (ry * 64 + rx) * 4;
    if (alpha >= 255) {
      this.data[i] = r;
      this.data[i + 1] = g;
      this.data[i + 2] = b;
      this.data[i + 3] = 255;
    } else if (alpha > 0) {
      const a = alpha / 255;
      if (this.data[i + 3] === 0) {
        this.data[i] = r;
        this.data[i + 1] = g;
        this.data[i + 2] = b;
        this.data[i + 3] = alpha;
      } else {
        this.data[i] = Math.round(this.data[i] * (1 - a) + r * a);
        this.data[i + 1] = Math.round(this.data[i + 1] * (1 - a) + g * a);
        this.data[i + 2] = Math.round(this.data[i + 2] * (1 - a) + b * a);
        this.data[i + 3] = Math.min(255, this.data[i + 3] + alpha);
      }
    }
  }

  rect(x: number, y: number, w: number, h: number, color: string, alpha = 255) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const x1 = x0 + Math.round(w);
    const y1 = y0 + Math.round(h);
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.set(px, py, color, alpha);
      }
    }
  }

  /** Rounded box with 4-step top-left directional cel shading and optional crisp inner edge. */
  roundRect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    ramp: Ramp4,
    ink?: string,
    lightX = -0.35,
    lightY = -0.65
  ) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    const rad = Math.max(0, Math.min(r, Math.floor(Math.min(rw, rh) / 2)));

    const inside = (px: number, py: number) => {
      if (px < x0 || px >= x0 + rw || py < y0 || py >= y0 + rh) return false;
      const cx =
        px < x0 + rad ? x0 + rad : px >= x0 + rw - rad ? x0 + rw - rad - 1 : px;
      const cy =
        py < y0 + rad ? y0 + rad : py >= y0 + rh - rad ? y0 + rh - rad - 1 : py;
      const dx = px - cx;
      const dy = py - cy;
      return dx * dx + dy * dy <= rad * rad + 0.35;
    };

    for (let py = y0; py < y0 + rh; py++) {
      for (let px = x0; px < x0 + rw; px++) {
        if (!inside(px, py)) continue;
        if (
          ink &&
          (!inside(px - 1, py) ||
            !inside(px + 1, py) ||
            !inside(px, py - 1) ||
            !inside(px, py + 1))
        ) {
          this.set(px, py, ink);
          continue;
        }
        const nx = rw > 1 ? ((px - x0) / (rw - 1)) * 2 - 1 : 0;
        const ny = rh > 1 ? ((py - y0) / (rh - 1)) * 2 - 1 : 0;
        const l = nx * lightX + ny * lightY;
        let col = ramp.base;
        if (ramp.spec && l > 0.62) col = ramp.spec;
        else if (l > 0.28) col = ramp.hi;
        else if (l < -0.48) col = ramp.deep;
        else if (l < -0.18) col = ramp.sh;
        this.set(px, py, col);
      }
    }
  }

  /** Smooth cel-shaded ellipse with crisp optional inner ink contour. */
  ellipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    ramp: Ramp4,
    ink?: string,
    lightX = -0.38,
    lightY = -0.62
  ) {
    const x0 = Math.floor(cx - rx - 1);
    const x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1);
    const y1 = Math.ceil(cy + ry + 1);
    const inside = (px: number, py: number) => {
      const nx = (px - cx) / rx;
      const ny = (py - cy) / ry;
      return nx * nx + ny * ny <= 1.0;
    };

    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        if (!inside(px, py)) continue;
        if (
          ink &&
          (!inside(px - 1, py) ||
            !inside(px + 1, py) ||
            !inside(px, py - 1) ||
            !inside(px, py + 1))
        ) {
          this.set(px, py, ink);
          continue;
        }
        const nx = (px - cx) / rx;
        const ny = (py - cy) / ry;
        const l = nx * lightX + ny * lightY;
        let col = ramp.base;
        if (ramp.spec && l > 0.64) col = ramp.spec;
        else if (l > 0.24) col = ramp.hi;
        else if (l < -0.46) col = ramp.deep;
        else if (l < -0.16) col = ramp.sh;
        this.set(px, py, col);
      }
    }
  }

  /** Tapered triangle/spike (great for spiky 16-bit hair tufts & feathers!). */
  tuft(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    hi?: string
  ) {
    const minX = Math.floor(Math.min(x0, x1, x2));
    const maxX = Math.ceil(Math.max(x0, x1, x2));
    const minY = Math.floor(Math.min(y0, y1, y2));
    const maxY = Math.ceil(Math.max(y0, y1, y2));
    const area = (px: number, py: number, ax: number, ay: number, bx: number, by: number) =>
      (px - bx) * (ay - by) - (ax - bx) * (py - by);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d1 = area(x, y, x0, y0, x1, y1);
        const d2 = area(x, y, x1, y1, x2, y2);
        const d3 = area(x, y, x2, y2, x0, y0);
        const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
        const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
        if (!(hasNeg && hasPos)) {
          this.set(x, y, hi && y <= minY + 1 ? hi : color);
        }
      }
    }
  }

  /** Crisp 4-connected dark outer ink border around the entire sculpted sprite silhouette. */
  autoOutline(inkHex = '#090b12') {
    const solid = new Uint8Array(64 * 64);
    for (let i = 0; i < 64 * 64; i++) {
      if (this.data[i * 4 + 3] >= 180) solid[i] = 1;
    }
    const [ir, ig, ib] = this.rgb(inkHex);
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        const idx = y * 64 + x;
        if (solid[idx]) continue;
        if (
          (x > 0 && solid[idx - 1]) ||
          (x < 63 && solid[idx + 1]) ||
          (y > 0 && solid[idx - 64]) ||
          (y < 63 && solid[idx + 64])
        ) {
          const i = idx * 4;
          this.data[i] = ir;
          this.data[i + 1] = ig;
          this.data[i + 2] = ib;
          this.data[i + 3] = 255;
        }
      }
    }
  }

  /** Large expressive 16-bit GBA-style eye pair with colored iris, brow & crisp specular glint. */
  drawAnimeEyes(
    leftX: number,
    rightX: number,
    y: number,
    iris: string,
    irisDark: string,
    brow: string,
    opts?: { blink?: boolean; angry?: boolean; sleepy?: boolean }
  ) {
    const blink = opts?.blink;
    const angry = opts?.angry;
    const sleepy = opts?.sleepy;
    const drawOne = (ex: number, isRight: boolean) => {
      // Sculpted brow
      if (angry) {
        this.rect(ex + (isRight ? 1 : -1), y - 2, 4, 1, brow);
        this.rect(ex + (isRight ? 0 : 2), y - 1, 3, 1, brow);
      } else if (sleepy) {
        this.rect(ex, y - 1, 5, 1, brow);
      } else {
        this.rect(ex, y - 2, 5, 1, brow);
      }
      if (blink) {
        this.rect(ex, y + 2, 5, 1, '#0b0e17');
        return;
      }
      // Crisp dark lash line above white sclera
      this.rect(ex, y, 5, 1, '#0b0e17');
      this.rect(ex, y + 1, 5, sleepy ? 2 : 4, '#f8fafc');
      // Bottom rim shadow on sclera
      this.rect(ex, y + (sleepy ? 2 : 4), 5, 1, '#cbd5e1');
      // Colored iris & pupil
      const ih = sleepy ? 2 : 3;
      this.rect(ex + 1, y + 1, 3, ih, iris);
      this.rect(ex + 2, y + 1, 2, ih, irisDark);
      this.set(ex + 2, y + 1, '#0b0e17');
      // Crisp white specular glint dot!
      this.set(ex + 1, y + 1, '#ffffff');
    };
    drawOne(Math.round(leftX), false);
    drawOne(Math.round(rightX), true);
  }

  /** Chunky 16-bit sneakers with curved toe cap, colored cuff, white midsole & lace glint. */
  drawChunkyShoe(
    cx: number,
    footY: number,
    upper: Ramp4,
    cuff: Ramp4,
    sole = '#e2e8f0',
    accent?: string,
    ink = '#0b0e17'
  ) {
    this.roundRect(cx - 5, footY - 8, 10, 4, 1, cuff, ink);
    this.ellipse(cx + 0.3, footY - 2.6, 5.8, 3.8, upper, ink);
    // Crisp white thick rubber midsole
    this.rect(cx - 4, footY - 1, 9, 2, sole);
    this.rect(cx - 4, footY, 9, 1, '#94a3b8');
    // Toe highlight / stripe accent
    this.rect(cx - 2, footY - 4, 3, 2, upper.hi);
    if (accent) this.rect(cx + 1, footY - 3, 3, 1, accent);
    this.set(cx - 1, footY - 4, '#ffffff');
  }

  /** Chunky dark fingerless glove hand (signature 16-bit trainer look!). */
  drawGlovedHand(cx: number, cy: number, skin: Ramp4, glove: Ramp4, ink = '#0b0e17') {
    this.ellipse(cx, cy, 3.7, 3.5, glove, ink);
    this.rect(cx - 1, cy + 2, 3, 2, skin.base);
    this.set(cx, cy + 2, skin.hi);
    this.set(cx - 2, cy - 1, glove.spec ?? '#94a3b8');
  }

  blitToCanvas() {
    this.ctx.imageSmoothingEnabled = false;
    if (!sharedBlitCanvas) {
      sharedBlitCanvas = document.createElement('canvas');
      sharedBlitCanvas.width = 64;
      sharedBlitCanvas.height = 64;
      sharedBlitCtx = sharedBlitCanvas.getContext('2d');
    }
    if (!sharedBlitCtx) return;
    sharedBlitCtx.putImageData(this.img, 0, 0);
    this.ctx.drawImage(sharedBlitCanvas, 0, 0);
  }
}

let sharedBlitCanvas: HTMLCanvasElement | null = null;
let sharedBlitCtx: CanvasRenderingContext2D | null = null;

export const SKIN_WARM: Ramp4 = {
  deep: '#9b5239',
  sh: '#cb7b57',
  base: '#f2b184',
  hi: '#ffd2ac',
  spec: '#ffe8d2'
};

export const GLOVE_DARK: Ramp4 = {
  deep: '#0f1626',
  sh: '#202b40',
  base: '#33425c',
  hi: '#56688a',
  spec: '#8da1c2'
};
