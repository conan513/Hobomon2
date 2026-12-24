export interface ColorRig {
  out: string;
  skin: string;
  skinHi: string;
  skinSh: string;
  primary: string;
  primaryHi: string;
  primarySh: string;
  secondary: string;
  secondaryHi: string;
  secondarySh: string;
  accent: string;
  accentHi: string;
  pants: string;
  pantsSh: string;
  eye: string;
  rim: string;
}

export type UniqueSpriteDrawer = (
  ctx: CanvasRenderingContext2D,
  rig: ColorRig,
  t: number,
  isShiny: boolean
) => void;

export function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function outlineRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline: string,
  hi?: string,
  sh?: string
) {
  px(ctx, x - 1, y, w + 2, h, outline);
  px(ctx, x, y - 1, w, h + 2, outline);
  px(ctx, x, y, w, h, fill);
  if (hi) px(ctx, x, y, Math.max(1, w - 1), 1, hi);
  if (sh) px(ctx, x, y + h - 1, w, 1, sh);
}

export function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string
) {
  px(ctx, x, y - r, 1, r * 2 + 1, color);
  px(ctx, x - r, y, r * 2 + 1, 1, color);
  px(ctx, x, y, 1, 1, '#ffffff');
}

export function drawShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  alpha = 0.5
) {
  ctx.fillStyle = `rgba(6, 10, 18, ${alpha})`;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), 2);
  ctx.fillRect(Math.round(x + 2), Math.round(y - 1), Math.max(2, Math.round(w - 4)), 4);
}

export function drawAura(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  innerColor: string
) {
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
  g.addColorStop(0, innerColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
}

export function drawEyes(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number,
  t: number,
  pupilColor = '#111622',
  sclera = '#ffffff',
  size = 2
) {
  const blink = Math.sin(t * 1.6 + x1) > 0.965;
  if (blink) {
    px(ctx, x1, y + 1, size, 1, '#111622');
    px(ctx, x2, y + 1, size, 1, '#111622');
  } else {
    px(ctx, x1, y, size, size, sclera);
    px(ctx, x2, y, size, size, sclera);
    px(ctx, x1 + (size > 1 ? 1 : 0), y, 1, size, pupilColor);
    px(ctx, x2 + (size > 1 ? 1 : 0), y, 1, size, pupilColor);
  }
}

export function drawCrown(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  rig: ColorRig
) {
  outlineRect(ctx, x, y, w, 3, '#f59e0b', rig.out, '#fef08a', '#b45309');
  px(ctx, x, y - 2, 1, 2, '#fde047');
  px(ctx, x + Math.floor(w / 2), y - 3, 2, 3, '#fde047');
  px(ctx, x + w - 1, y - 2, 1, 2, '#fde047');
  px(ctx, x + Math.floor(w / 2), y + 1, 2, 1, '#dc2626');
}
