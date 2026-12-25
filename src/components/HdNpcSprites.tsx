import React, { useEffect, useRef } from 'react';
import { MapNpc } from '../types/game';
import { setSpritePoseKey } from '../utils/spriteCache';

function hexShade(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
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

function outlineRect(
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

interface NpcLook {
  skin: string;
  jacket: string;
  shirt: string;
  pants: string;
  shoes: string;
  hair: string;
  hat: 'flatcap' | 'beanie' | 'officer' | 'none';
  hatColor: string;
  beard?: boolean;
  mustache?: boolean;
  glasses?: boolean;
  badge?: boolean;
  stripes?: boolean;
  prop?: 'mug' | 'cigi' | 'clipboard' | 'baton';
}

function resolveNpcLook(variant: MapNpc['spriteVariant'], npcId?: string): NpcLook {
  switch (npcId) {
    case 'panel_laci':
      return {
        skin: '#f0b894',
        jacket: '#4b6b43',
        shirt: '#e5d5b7',
        pants: '#334155',
        shoes: '#2b1d14',
        hair: '#64748b',
        hat: 'flatcap',
        hatColor: '#475569',
        mustache: true,
        prop: 'mug'
      };
    case 'panel_bela':
      return {
        skin: '#e6b191',
        jacket: '#7f1d1d',
        shirt: '#f1f5f9',
        pants: '#1f2937',
        shoes: '#18181b',
        hair: '#3f2718',
        hat: 'beanie',
        hatColor: '#374151',
        beard: true,
        stripes: true,
        prop: 'cigi'
      };
    case 'panel_jani':
      return {
        skin: '#f3c1a2',
        jacket: '#b48a60',
        shirt: '#cbd5e1',
        pants: '#334155',
        shoes: '#27272a',
        hair: '#94a3b8',
        hat: 'none',
        hatColor: '#64748b',
        glasses: true,
        prop: 'clipboard'
      };
    case 'panel_pista':
      return {
        skin: '#e5af8e',
        jacket: '#1e293b',
        shirt: '#94a3b8',
        pants: '#0f172a',
        shoes: '#090d16',
        hair: '#1e1b18',
        hat: 'officer',
        hatColor: '#1e293b',
        mustache: true,
        badge: true,
        prop: 'baton'
      };
    default:
      break;
  }

  if (variant === 'prof') {
    return {
      skin: '#f2c1a0',
      jacket: '#cbd5e1',
      shirt: '#475569',
      pants: '#334155',
      shoes: '#1e293b',
      hair: '#94a3b8',
      hat: 'none',
      hatColor: '#64748b',
      glasses: true,
      beard: true,
      prop: 'clipboard'
    };
  }
  if (variant === 'inspector') {
    return {
      skin: '#e5af8e',
      jacket: '#1e293b',
      shirt: '#cbd5e1',
      pants: '#0f172a',
      shoes: '#090d16',
      hair: '#292524',
      hat: 'officer',
      hatColor: '#1e293b',
      badge: true,
      mustache: true
    };
  }
  if (variant === 'shopkeeper') {
    return {
      skin: '#f2bfa0',
      jacket: '#166534',
      shirt: '#fef3c7',
      pants: '#1f2937',
      shoes: '#18181b',
      hair: '#4a2e1d',
      hat: 'flatcap',
      hatColor: '#14532d'
    };
  }
  return {
    skin: '#f0b894',
    jacket: '#b45309',
    shirt: '#f1f5f9',
    pants: '#334155',
    shoes: '#27272a',
    hair: '#4a2e1d',
    hat: 'beanie',
    hatColor: '#7c2d12'
  };
}

function drawClueNoteHd(ctx: CanvasRenderingContext2D, t: number) {
  ctx.clearRect(0, 0, 48, 64);
  const float = Math.round(Math.sin(t * 3.1) * 1.4);
  const OUT = '#111622';

  // Soft warm spotlight pool on floor
  const g = ctx.createRadialGradient(24, 52, 2, 24, 52, 18);
  g.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
  g.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(6, 36, 36, 26);

  // Small dropped PET bottle & crumpled flyer resting on the floor
  outlineRect(ctx, 13, 47, 13, 10, '#f1e5c8', OUT, '#fffdf5', '#cbb78d');
  px(ctx, 15, 50, 9, 1, '#64748b');
  px(ctx, 15, 52, 7, 1, '#64748b');
  px(ctx, 15, 54, 5, 1, '#991b1b'); // red seal

  // Metallic whistle glinting beside flyer
  outlineRect(ctx, 29, 49, 8, 5, '#cbd5e1', OUT, '#ffffff', '#475569');
  px(ctx, 35, 50, 3, 2, '#94a3b8');

  // Floating subtle sparkle diamond
  const sp = Math.sin(t * 5) > 0.2 ? 1 : 0;
  px(ctx, 24, 38 + float - sp, 1, 3 + sp * 2, '#fde047');
  px(ctx, 23 - sp, 39 + float, 3 + sp * 2, 1, '#fde047');
  px(ctx, 24, 39 + float, 1, 1, '#ffffff');
}

function drawHdNpc(
  ctx: CanvasRenderingContext2D,
  look: NpcLook,
  t: number,
  facingRight: boolean
) {
  ctx.clearRect(0, 0, 48, 64);
  const OUT = '#111622';
  const skinHi = hexShade(look.skin, 1.14);
  const skinSh = hexShade(look.skin, 0.78);
  const jacketHi = hexShade(look.jacket, 1.26);
  const jacketSh = hexShade(look.jacket, 0.68);
  const pantsSh = hexShade(look.pants, 0.66);
  const hairHi = hexShade(look.hair, 1.24);
  const hairSh = hexShade(look.hair, 0.68);

  const bob = Math.round(Math.sin(t * 2.4) * 0.6);
  const blink = Math.sin(t * 1.15 + 1.4) > 0.965;
  const sway = Math.round(Math.sin(t * 2.1) * 0.5);

  // Soft floor contact shadow
  px(ctx, 13, 58, 22, 4, 'rgba(0,0,0,0.5)');
  px(ctx, 16, 57, 16, 6, 'rgba(0,0,0,0.34)');

  // Legs & boots
  outlineRect(ctx, 16, 40, 6, 15, look.pants, OUT, undefined, pantsSh);
  outlineRect(ctx, 26, 40, 6, 15, look.pants, OUT, undefined, pantsSh);
  outlineRect(ctx, 14, 54, 8, 4, look.shoes, OUT, '#52525b');
  outlineRect(ctx, 26, 54, 8, 4, look.shoes, OUT, '#52525b');

  // Left arm
  outlineRect(ctx, 10, 24 + bob + sway, 5, 13, look.jacket, OUT, jacketHi, jacketSh);
  px(ctx, 11, 36 + bob + sway, 3, 3, look.skin);

  // Right arm (holding prop when present)
  outlineRect(ctx, 33, 24 + bob - sway, 5, 13, look.jacket, OUT, jacketHi, jacketSh);
  px(ctx, 34, 36 + bob - sway, 3, 3, look.skin);

  // Jacket torso with shading, seam & warm amber rim highlight
  outlineRect(ctx, 15, 22 + bob, 18, 19, look.jacket, OUT, jacketHi, jacketSh);
  px(ctx, 21, 23 + bob, 6, 17, look.shirt);
  px(ctx, 23, 23 + bob, 2, 17, hexShade(look.shirt, 0.8));
  px(ctx, 15, 23 + bob, 1, 16, 'rgba(255, 214, 138, 0.52)');
  if (look.stripes) {
    px(ctx, 17, 23 + bob, 1, 17, '#f8fafc');
    px(ctx, 30, 23 + bob, 1, 17, '#f8fafc');
  }
  if (look.badge) {
    outlineRect(ctx, 17, 27 + bob, 3, 3, '#facc15', OUT, '#fef08a', '#b45309');
  }

  // Head
  outlineRect(ctx, 16, 8 + bob, 16, 14, look.skin, OUT, skinHi, skinSh);
  px(ctx, 23, 16 + bob, 2, 2, skinSh);
  px(ctx, 21, 19 + bob, 6, 1, '#9a4f3f');

  // Eyes
  if (blink) {
    px(ctx, 18, 14 + bob, 4, 1, OUT);
    px(ctx, 26, 14 + bob, 4, 1, OUT);
  } else {
    const pupilShift = facingRight ? 1 : -1;
    px(ctx, 18, 13 + bob, 4, 3, '#ffffff');
    px(ctx, 19 + pupilShift, 13 + bob, 2, 3, '#1e293b');
    px(ctx, 26, 13 + bob, 4, 3, '#ffffff');
    px(ctx, 27 + pupilShift, 13 + bob, 2, 3, '#1e293b');
  }

  if (look.glasses) {
    px(ctx, 16, 13 + bob, 16, 1, '#334155');
    px(ctx, 17, 13 + bob, 5, 4, 'rgba(186,230,253,0.34)');
    px(ctx, 26, 13 + bob, 5, 4, 'rgba(186,230,253,0.34)');
  }
  if (look.mustache) {
    outlineRect(ctx, 19, 17 + bob, 10, 2, hairSh, OUT, look.hair);
  }
  if (look.beard) {
    outlineRect(ctx, 17, 18 + bob, 14, 4, hairSh, OUT, look.hair);
    px(ctx, 21, 19 + bob, 6, 1, '#c98e75');
  }

  // Hair base
  outlineRect(ctx, 15, 6 + bob, 18, 5, look.hair, OUT, hairHi, hairSh);

  // Hat
  if (look.hat === 'flatcap') {
    const hc = look.hatColor;
    outlineRect(ctx, 14, 4 + bob, 20, 5, hc, OUT, hexShade(hc, 1.3), hexShade(hc, 0.7));
    outlineRect(ctx, facingRight ? 20 : 12, 8 + bob, 14, 2, hexShade(hc, 0.72), OUT);
  } else if (look.hat === 'beanie') {
    const hc = look.hatColor;
    outlineRect(ctx, 14, 2 + bob, 20, 7, hc, OUT, hexShade(hc, 1.28), hexShade(hc, 0.7));
    px(ctx, 14, 7 + bob, 20, 2, hexShade(hc, 0.65));
  } else if (look.hat === 'officer') {
    const hc = look.hatColor;
    outlineRect(ctx, 13, 3 + bob, 22, 6, hc, OUT, '#475569', '#0f172a');
    px(ctx, 13, 7 + bob, 22, 2, '#090d16');
    px(ctx, 22, 4 + bob, 4, 3, '#facc15');
    outlineRect(ctx, facingRight ? 18 : 13, 8 + bob, 16, 2, '#090d16', OUT);
  }

  // Small character props
  if (look.prop === 'mug') {
    outlineRect(ctx, 35, 32 + bob - sway, 6, 6, '#e2e8f0', OUT, '#ffffff', '#94a3b8');
    px(ctx, 36, 33 + bob - sway, 4, 2, '#78350f');
    const lift = (t * 4) % 5;
    ctx.fillStyle = `rgba(255,255,255,${Math.max(0.15, 0.6 - lift / 6)})`;
    ctx.fillRect(37, Math.round(30 + bob - lift), 2, 2);
  } else if (look.prop === 'cigi') {
    px(ctx, 30, 19 + bob, 6, 2, '#f8fafc');
    px(ctx, 36, 19 + bob, 1, 2, Math.sin(t * 7) > 0 ? '#ef4444' : '#f97316');
    const lift = (t * 5) % 7;
    ctx.fillStyle = `rgba(226,232,240,${Math.max(0.15, 0.7 - lift / 8)})`;
    ctx.fillRect(36 + Math.round(Math.sin(t * 2.5)), Math.round(16 + bob - lift), 2, 2);
  } else if (look.prop === 'clipboard') {
    outlineRect(ctx, 34, 30 + bob - sway, 8, 10, '#92400e', OUT, '#d97706');
    px(ctx, 35, 32 + bob - sway, 6, 7, '#f8fafc');
    px(ctx, 36, 34 + bob - sway, 4, 1, '#64748b');
    px(ctx, 36, 36 + bob - sway, 4, 1, '#64748b');
  } else if (look.prop === 'baton') {
    outlineRect(ctx, 37, 29 + bob - sway, 3, 14, '#334155', OUT, '#94a3b8');
    px(ctx, 37, 30 + bob - sway, 3, 2, '#facc15');
  }
}

export const HdNpcSprite: React.FC<{
  variant: MapNpc['spriteVariant'];
  npcId?: string;
  facing?: 'left' | 'right';
  fullHeight?: boolean;
  size?: number;
  disableDropShadow?: boolean;
}> = ({
  variant,
  npcId,
  facing = 'left',
  fullHeight = false,
  size = 128,
  disableDropShadow = false
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const look = resolveNpcLook(variant, npcId);
    const baseKey = `${variant}|${npcId ?? ''}|${facing}`;
    const computePoseKey = (t: number) => {
      if (variant === 'clue_note') {
        const fl = Math.round(Math.sin(t * 3.1) * 1.4);
        const sp = Math.sin(t * 5) > 0.2 ? 1 : 0;
        return `${baseKey}|${fl}|${sp}`;
      }
      const bob = Math.round(Math.sin(t * 2.4) * 0.6);
      const blink = Math.sin(t * 1.15 + 1.4) > 0.965 ? 1 : 0;
      const sway = Math.round(Math.sin(t * 2.1) * 0.5);
      // Prop smoke/ember flicker only affects non-silhouette pixels, so quantize to ~4Hz for cheap updates
      const propTick = look.prop === 'cigi' ? Math.floor(t * 4) : 0;
      return `${baseKey}|${bob}|${blink}|${sway}|${propTick}`;
    };

    const drawFrame = (t: number) => {
      const key = computePoseKey(t);
      if (!setSpritePoseKey(c, key)) return;
      if (variant === 'clue_note') {
        drawClueNoteHd(ctx, t);
      } else {
        drawHdNpc(ctx, look, t, facing === 'right');
      }
    };

    if (prefersReduced) {
      drawFrame(0.4);
      return;
    }

    let rafId = 0;
    drawFrame(performance.now() / 1000);
    const render = (now: number) => {
      drawFrame(now / 1000);
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [variant, npcId, facing]);

  return (
    <canvas
      ref={ref}
      width={48}
      height={64}
      style={fullHeight ? undefined : { width: size * 0.75, height: size }}
      className={`pixelated ${disableDropShadow ? '' : 'drop-shadow-[0_6px_12px_rgba(0,0,0,0.68)]'} ${
        fullHeight ? 'h-full w-auto aspect-[3/4]' : ''
      }`}
      aria-hidden="true"
    />
  );
};
