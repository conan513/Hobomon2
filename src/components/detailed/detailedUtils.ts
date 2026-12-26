export type DetailedLightingTheme = 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';
export type DetailedAnimState = 'idle' | 'lunge' | 'hit' | 'happy';

export interface DetailedDrawContext {
  ctx: CanvasRenderingContext2D;
  t: number;
  isShiny: boolean;
  rimTheme: DetailedLightingTheme;
  highlighted: boolean;
  animState: DetailedAnimState;
  seedOffset: number;
}

export const OUT = '#0d121c';

export const DETAILED_SPECIES_IDS: ReadonlySet<string> = new Set([
  'flakonos_feri',
  'kannas_kazmer',
  'szotyis_sanyi',
  'pirosarany_pista',
  'aluljaro_arpi',
  'blaha_baroja',
  'repontos_robi',
  'toltottcigis_toni',
  'harmonikas_huba',
  'kockasfulu_kalman',
  'kobanyai_karesz',
  'bevasarlokocsis_bandi',
  'bogracsos_bela',
  'langoslovag_lajos',
  'kurtoskalacsos_kelemen',
  'matrai_farkasember',
  'rezfaszu_bagoly',
  'balatoni_harcsaszorny',
  'kobanyai_szopofantom',
  'demizson_denes'
]);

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
  outline: string = OUT,
  hi?: string,
  sh?: string
) {
  px(ctx, x - 1, y, w + 2, h, outline);
  px(ctx, x, y - 1, w, h + 2, outline);
  px(ctx, x, y, w, h, fill);
  if (hi) px(ctx, x, y, Math.max(1, w - 1), 1, hi);
  if (sh) px(ctx, x, y + h - 1, w, 1, sh);
}

export function getRimColor(theme: DetailedLightingTheme): string {
  switch (theme) {
    case 'panel':
      return '#ffd485';
    case 'urban':
      return '#ffd97d';
    case 'industrial':
      return '#ff9e58';
    case 'steppe':
      return '#ffd075';
    case 'mystic':
      return '#70f3e6';
  }
}

export function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  px(ctx, rx, ry - r, 1, r * 2 + 1, color);
  px(ctx, rx - r, ry, r * 2 + 1, 1, color);
  px(ctx, rx, ry, 1, 1, '#ffffff');
}

export function drawAura(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  innerColor: string,
  outerColor: string
) {
  const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, radius);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.6, outerColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
}

export function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  cx: number = 31,
  y: number = 58,
  rx: number = 18
) {
  ctx.fillStyle = 'rgba(7, 11, 20, 0.48)';
  ctx.beginPath();
  ctx.ellipse(cx, y, rx, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawLegsAndBoots(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pantsMain: string,
  pantsHi: string,
  bootMain: string,
  bootHi: string,
  stepShift: number = 0,
  gap: number = 4
) {
  const legW = 8;
  const leftX = x;
  const rightX = x + legW + gap;
  const sL = Math.max(0, stepShift);
  const sR = Math.max(0, -stepShift);

  outlineRect(ctx, leftX, y - sL, legW, 8, pantsMain, OUT, pantsHi);
  outlineRect(ctx, leftX - 1, y + 6 - sL, legW + 2, 4, bootMain, OUT, bootHi);

  outlineRect(ctx, rightX, y - sR, legW, 8, pantsMain, OUT, pantsHi);
  outlineRect(ctx, rightX - 1, y + 6 - sR, legW + 2, 4, bootMain, OUT, bootHi);
}

export function drawExpressiveEyes(
  ctx: CanvasRenderingContext2D,
  leftX: number,
  rightX: number,
  y: number,
  blink: boolean,
  browColor: string,
  pupilColor: string = '#0f172a',
  angry: boolean = false,
  glowColor?: string
) {
  // Eyebrows
  if (angry) {
    px(ctx, leftX - 1, y - 3, 4, 1, browColor);
    px(ctx, leftX + 2, y - 2, 3, 1, browColor);
    px(ctx, rightX + 2, y - 3, 4, 1, browColor);
    px(ctx, rightX - 1, y - 2, 3, 1, browColor);
  } else {
    px(ctx, leftX - 1, y - 2, 6, 1, browColor);
    px(ctx, rightX, y - 2, 6, 1, browColor);
  }

  if (blink) {
    px(ctx, leftX, y + 1, 5, 1, OUT);
    px(ctx, rightX, y + 1, 5, 1, OUT);
    return;
  }

  if (glowColor) {
    px(ctx, leftX, y, 5, 3, glowColor);
    px(ctx, leftX + 1, y + 1, 2, 1, '#ffffff');
    px(ctx, rightX, y, 5, 3, glowColor);
    px(ctx, rightX + 2, y + 1, 2, 1, '#ffffff');
    return;
  }

  px(ctx, leftX, y, 5, 4, '#ffffff');
  px(ctx, leftX + 2, y + 1, 2, 3, pupilColor);
  px(ctx, leftX + 2, y + 1, 1, 1, '#ffffff');

  px(ctx, rightX, y, 5, 4, '#ffffff');
  px(ctx, rightX + 2, y + 1, 2, 3, pupilColor);
  px(ctx, rightX + 2, y + 1, 1, 1, '#ffffff');
}

export function drawShinySparkles(ctx: CanvasRenderingContext2D, t: number) {
  const phase1 = Math.sin(t * 5.2);
  const phase2 = Math.cos(t * 4.4);
  if (phase1 > 0.15) drawSparkle(ctx, 11 + Math.sin(t * 2) * 3, 13, 3, '#fde047');
  if (phase2 > 0.1) drawSparkle(ctx, 51, 15 + Math.cos(t * 2.5) * 4, 2, '#fef08a');
  if (Math.sin(t * 6.8 + 1.4) > 0.45) drawSparkle(ctx, 15, 46, 2, '#ffffff');
}

export function computeBob(d: DetailedDrawContext, speed = 3.2, amp = 1.0): number {
  const base = Math.round(Math.sin(d.t * speed + d.seedOffset) * amp);
  if (d.animState === 'lunge') return base - 2;
  if (d.animState === 'hit') return base + 1;
  return base;
}

export function isBlinking(d: DetailedDrawContext): boolean {
  if (d.animState === 'hit') return true;
  return Math.sin(d.t * 1.45 + d.seedOffset * 1.7) > 0.96;
}

/** Shifts hue/richness for shiny variants cleanly */
export function pick(isShiny: boolean, normal: string, shiny: string): string {
  return isShiny ? shiny : normal;
}
