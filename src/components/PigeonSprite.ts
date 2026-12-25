// Crisp 128x128 animated HD-2D pixel-art Budapest street pigeon renderer.
// Matches the ink-outlined cool blue-grey / muted slate aesthetic of the panelház courtyard.

export interface PigeonAnimState {
  pose: 'idle' | 'bob' | 'peck' | 'flutter' | 'hop';
  blink: boolean;
  stepTick: number;
  dx: number;
}

function hashId(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function computePigeonAnimState(t: number, npcId?: string): PigeonAnimState {
  const seed = hashId(npcId || 'galamb');
  const offset = (seed % 100) * 0.137;
  const speed = 0.88 + (seed % 5) * 0.06;
  const cycle = ((t * speed + offset) % 7.5 + 7.5) % 7.5;

  let pose: PigeonAnimState['pose'] = 'idle';
  if (cycle < 1.1) {
    pose = Math.floor(cycle * 4) % 2 === 0 ? 'bob' : 'idle';
  } else if (cycle < 2.4) {
    const p = (cycle - 1.1) * 5;
    pose = Math.floor(p) % 2 === 0 ? 'peck' : 'bob';
  } else if (cycle < 3.6) {
    pose = 'idle';
  } else if (cycle < 4.35) {
    pose = Math.floor((cycle - 3.6) * 8) % 2 === 0 ? 'flutter' : 'hop';
  } else if (cycle < 5.7) {
    pose = Math.floor((cycle - 4.35) * 3.5) % 2 === 0 ? 'bob' : 'idle';
  } else if (cycle < 6.5) {
    pose = Math.floor((cycle - 5.7) * 5.5) % 2 === 0 ? 'peck' : 'idle';
  } else {
    pose = 'idle';
  }

  const blink = ((t * 0.9 + offset * 1.7) % 4.3) > 4.08;
  const stepTick = Math.floor(t * 7 + seed) % 8;
  const dx = Math.round(Math.sin(t * 0.42 + offset) * 5);

  return { pose, blink, stepTick, dx };
}

function px(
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

export function drawPigeonNpc128(
  ctx: CanvasRenderingContext2D,
  npcId: string | undefined,
  facing: 'left' | 'right',
  t: number
) {
  ctx.clearRect(0, 0, 128, 128);
  const anim = computePigeonAnimState(t, npcId);
  const seed = hashId(npcId || 'galamb');

  // Subtle plump palette variation per bird so the flock looks organic
  const variants = [
    { body: '#8b99a6', light: '#b3c0cb', dark: '#5e6d7a', wing: '#6d7c8a', bar: '#2b3440', neck: '#3c7a7c', neck2: '#7a4d82' },
    { body: '#7e8c99', light: '#a7b4bf', dark: '#53616e', wing: '#62707e', bar: '#252e38', neck: '#396f78', neck2: '#6b4d7c' },
    { body: '#96a0a8', light: '#bec6cc', dark: '#67737c', wing: '#76818a', bar: '#303942', neck: '#437c73', neck2: '#7d567c' },
    { body: '#73808e', light: '#9aa8b4', dark: '#4a5664', wing: '#586674', bar: '#222a34', neck: '#3b7380', neck2: '#6e4776' }
  ];
  const pal = variants[seed % variants.length];

  const hopY = anim.pose === 'hop' ? -8 : anim.pose === 'flutter' ? -4 : 0;
  const peckDip = anim.pose === 'peck';
  const headBobX = anim.pose === 'bob' ? 5 : peckDip ? 12 : 0;
  const headBobY = anim.pose === 'bob' ? 2 : peckDip ? 18 : 0;
  const wingUp = anim.pose === 'flutter' || anim.pose === 'hop';

  ctx.save();
  // Grounded contact shadow (stays flat on concrete even during hop!)
  ctx.fillStyle = 'rgba(10, 14, 20, 0.36)';
  ctx.beginPath();
  ctx.ellipse(64 + anim.dx * 0.4, 114, anim.pose === 'hop' ? 18 : 24, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mirror cleanly when facing left (base sprite faces right)
  ctx.translate(64 + anim.dx * 0.4, 0);
  if (facing === 'left') ctx.scale(-1, 1);
  ctx.translate(-64, hopY);

  const ink = '#192028';
  const footColor = '#c96f62';
  const footDark = '#8d483f';

  // Draw crisp 3px pixel-art pigeon on a 2x scale grid (64x64 logical -> 128x128 canvas)
  ctx.save();
  ctx.scale(2, 2);

  // Legs & claws (planted at y=57)
  const legLift = anim.pose === 'hop' ? 2 : 0;
  // Back leg
  px(ctx, 29, 49, 2, 7 - legLift, footDark);
  px(ctx, 28, 55 - legLift, 5, 2, footDark);
  // Front leg
  px(ctx, 34, 49, 2, 7 - legLift, footColor);
  px(ctx, 33, 55 - legLift, 6, 2, footColor);

  // Tail feathers (extending back-left)
  px(ctx, 13, 43, 12, 5, ink);
  px(ctx, 10, 46, 10, 4, ink);
  px(ctx, 14, 44, 10, 3, pal.dark);
  px(ctx, 11, 47, 8, 2, pal.bar);

  // Plump body silhouette (outer ink)
  px(ctx, 22, 34, 21, 16, ink);
  px(ctx, 20, 37, 24, 12, ink);
  px(ctx, 24, 32, 17, 19, ink);

  // Body fill
  px(ctx, 22, 37, 21, 11, pal.body);
  px(ctx, 24, 34, 17, 15, pal.body);
  px(ctx, 26, 33, 14, 5, pal.light); // soft top rim highlight
  px(ctx, 25, 45, 16, 4, pal.dark); // plump shaded belly

  // Wing (either tucked neatly with twin black bars, or raised in flutter!)
  if (wingUp) {
    px(ctx, 21, 24, 16, 16, ink);
    px(ctx, 22, 25, 14, 14, pal.wing);
    px(ctx, 23, 27, 11, 3, pal.light);
    px(ctx, 23, 32, 10, 2, pal.bar);
    px(ctx, 24, 35, 9, 2, pal.bar);
  } else {
    px(ctx, 19, 36, 18, 10, ink);
    px(ctx, 20, 37, 16, 8, pal.wing);
    px(ctx, 21, 37, 13, 3, pal.light);
    // Iconic twin dark pigeon wing bars
    px(ctx, 22, 41, 11, 1.5, pal.bar);
    px(ctx, 24, 43.5, 9, 1.5, pal.bar);
  }

  // Iridescent neck + head (moves dynamically when bobbing or pecking!)
  const hx = Math.round(headBobX / 2);
  const hy = Math.round(headBobY / 2);

  // Neck bridge
  px(ctx, 35 + hx * 0.4, 29 + hy * 0.5, 9, 11, ink);
  px(ctx, 36 + hx * 0.4, 30 + hy * 0.5, 7, 9, pal.neck);
  px(ctx, 37 + hx * 0.4, 32 + hy * 0.5, 5, 4, pal.neck2);

  // Head silhouette
  const headX = 36 + hx;
  const headY = 22 + hy;
  px(ctx, headX, headY + 1, 11, 10, ink);
  px(ctx, headX + 1, headY, 9, 11, ink);
  px(ctx, headX + 1, headY + 1, 9, 9, pal.body);
  px(ctx, headX + 2, headY + 1, 6, 3, pal.light);
  px(ctx, headX + 1, headY + 7, 8, 3, pal.neck);

  // Beak (sharp tiny grey-dark beak + pale cere bump)
  px(ctx, headX + 10, headY + 4, 4, 3, ink);
  px(ctx, headX + 10, headY + 5, 3, 1.5, '#59616a');
  px(ctx, headX + 9, headY + 4, 2, 2, '#d5dde3');

  // Expressive blinking orange-black eye
  if (anim.blink) {
    px(ctx, headX + 6, headY + 4, 3, 1, ink);
  } else {
    px(ctx, headX + 6, headY + 3, 3, 3, '#d97a2b');
    px(ctx, headX + 7, headY + 4, 1.5, 1.5, '#11161d');
    px(ctx, headX + 7, headY + 3.5, 1, 1, '#f4f7fa');
  }

  // Tiny pecking sunflower-seed crumb flick on the concrete!
  if (peckDip) {
    px(ctx, 51, 54, 2, 2, '#d6c39c');
    px(ctx, 54, 52, 1.5, 1.5, '#8c7d5e');
  }

  ctx.restore();
  ctx.restore();
}
