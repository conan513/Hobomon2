import React, { useEffect, useRef } from 'react';
import { CREATURES } from '../data/creatures';
import { getRaritySpriteFilter } from '../data/tcgRarity';
import { DEFAULT_PLAYER_APPEARANCE, PlayerAppearance, TcgRarityId } from '../types/game';
import { CartoonStarterMesh } from './CartoonStarterMesh';
import { hasCartoonStarterRig } from './cartoon/starterRigs';
import { drawDetailedCreature, hasDetailedSprite } from './DetailedStarters';
import { RaritySpriteFx } from './RarityBadge';
import { drawUniqueSpecies } from './uniqueSprites';
import { setSpritePoseKey } from '../utils/spriteCache';
import { DEFAULT_SEASON, START_GAME_MINUTES, SeasonId } from '../utils/timeOfDay';
import { applyCharacterSurfaceFX } from '../utils/characterSurfaceFX';
import { PixelBuffer64 } from './detailed/pixel16Bit';
import {
  AMBUSH_VARIATION_COUNT,
  computeNpcAnimState,
  draw16BitBeggarFrame,
  draw16BitNpcFrame,
  getBeggarAmbushStage
} from './cast16BitSprites';
import { renderAtmospheric128 } from './atmosphericGrade';
import { computePigeonAnimState, drawPigeonNpc128 } from './PigeonSprite';

export type LightingTheme = 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';

// Helper to draw crisp pixel primitives on a virtual 32x32 grid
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

function drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  px(ctx, x, y - r, 1, r * 2 + 1, color);
  px(ctx, x - r, y, r * 2 + 1, 1, color);
  px(ctx, x, y, 1, 1, '#ffffff');
}

function hexShade(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
}

interface ColorRig {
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

function buildRig(speciesId: string, isShiny: boolean, rimTheme: LightingTheme): ColorRig {
  const rim =
    rimTheme === 'panel'
      ? '#ffd084'
      : rimTheme === 'urban'
      ? '#ffd479'
      : rimTheme === 'industrial'
      ? '#ff9d54'
      : rimTheme === 'steppe'
      ? '#ffc970'
      : '#6ef2e2';

  const sp = CREATURES[speciesId] || CREATURES.flakonos_feri;
  const pal = isShiny ? sp.shinyPalette : sp.normalPalette;

  const skin = pal.S || '#f1b99a';
  const basePrimary = pal.C || pal.H || pal.F || pal.B || pal.T || pal.P || '#3b5dc9';
  const baseSecondary = pal.H || pal.B || pal.R || pal.L || pal.V || pal.Y || '#b13e53';
  const baseAccent = pal.G || pal.Y || pal.O || pal.W || pal.R || '#f59e0b';
  const basePants = pal.P || pal.D || '#283347';

  return {
    out: '#111622',
    skin,
    skinHi: hexShade(skin, 1.14),
    skinSh: hexShade(skin, 0.78),
    primary: basePrimary,
    primaryHi: hexShade(basePrimary, 1.28),
    primarySh: hexShade(basePrimary, 0.68),
    secondary: baseSecondary,
    secondaryHi: hexShade(baseSecondary, 1.3),
    secondarySh: hexShade(baseSecondary, 0.66),
    accent: baseAccent,
    accentHi: hexShade(baseAccent, 1.32),
    pants: basePants,
    pantsSh: hexShade(basePants, 0.66),
    eye: pal.R && sp.isLegendary ? pal.R : '#111622',
    rim
  };
}

function drawHumanoidBase(
  ctx: CanvasRenderingContext2D,
  rig: ColorRig,
  t: number,
  opts: {
    hasBeard?: boolean;
    hasGlasses?: boolean;
    hasHat?:
      | 'beanie'
      | 'cap'
      | 'ushanka'
      | 'fedora'
      | 'hood'
      | 'crown'
      | 'flatcap'
      | 'chef'
      | 'helmet'
      | 'horns'
      | 'none';
    wide?: boolean;
    stripes?: boolean;
    scarf?: string;
    rimSide?: 'left' | 'right';
  }
) {
  const breathe = Math.round(Math.sin(t * 3.1) * 0.6);
  const blink = Math.sin(t * 1.45) > 0.96;
  const bodyW = opts.wide ? 12 : 10;
  const bx = Math.round(16 - bodyW / 2);
  const by = 14 + breathe;

  // Ground contact shadow
  ctx.fillStyle = 'rgba(6, 10, 18, 0.5)';
  ctx.fillRect(bx - 2, 28, bodyW + 4, 2);
  ctx.fillRect(bx, 27, bodyW, 4);

  // Legs / Shoes
  outlineRect(ctx, bx + 1, 23, 3, 4, rig.pants, rig.out, undefined, rig.pantsSh);
  outlineRect(ctx, bx + bodyW - 4, 23, 3, 4, rig.pants, rig.out, undefined, rig.pantsSh);
  outlineRect(ctx, bx, 27, 4, 2, '#1f2937', rig.out, '#475569');
  outlineRect(ctx, bx + bodyW - 4, 27, 4, 2, '#1f2937', rig.out, '#475569');

  // Torso Jacket / Coat with 3-stop shading
  outlineRect(ctx, bx, by, bodyW, 9, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
  // Side shadow fold
  px(ctx, bx + bodyW - 2, by + 1, 2, 7, rig.primarySh);
  // Zipper / center seam
  px(ctx, bx + Math.floor(bodyW / 2), by + 1, 1, 7, '#cbd5e1');
  if (opts.stripes) {
    px(ctx, bx + 1, by + 1, 1, 7, '#f8fafc');
    px(ctx, bx + bodyW - 2, by + 1, 1, 7, '#f8fafc');
  }

  // Rim highlight along lit shoulder edge
  px(ctx, opts.rimSide === 'left' ? bx : bx + bodyW - 1, by, 1, 6, rig.rim);

  // Left arm (sways slightly)
  const armSway = Math.round(Math.sin(t * 2.6) * 0.55);
  outlineRect(ctx, bx - 3, by + 1 + armSway, 3, 6, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
  px(ctx, bx - 3, by + 6 + armSway, 2, 2, rig.skin);

  // Right arm
  outlineRect(ctx, bx + bodyW, by + 1 - armSway, 3, 6, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
  px(ctx, bx + bodyW + 1, by + 6 - armSway, 2, 2, rig.skin);

  // Scarf if specified
  if (opts.scarf) {
    outlineRect(ctx, bx + 1, by - 1, bodyW - 2, 2, opts.scarf, rig.out, hexShade(opts.scarf, 1.3));
    const tailSway = Math.round(Math.sin(t * 3.8));
    px(ctx, bx + 2 + tailSway, by + 1, 2, 4, opts.scarf);
    px(ctx, bx + 2 + tailSway, by + 4, 2, 1, hexShade(opts.scarf, 0.72));
  }

  // Head
  const hx = 12;
  const hy = 6 + breathe;
  outlineRect(ctx, hx, hy, 8, 7, rig.skin, rig.out, rig.skinHi, rig.skinSh);
  // Subtle blush/nose
  px(ctx, hx + 3, hy + 3, 2, 1, rig.skinSh);
  px(ctx, hx + 1, hy + 4, 1, 1, '#e1957d');
  px(ctx, hx + 6, hy + 4, 1, 1, '#e1957d');

  // Eyes (with blink!)
  if (blink) {
    px(ctx, hx + 1, hy + 3, 2, 1, rig.out);
    px(ctx, hx + 5, hy + 3, 2, 1, rig.out);
  } else {
    px(ctx, hx + 1, hy + 2, 2, 2, '#ffffff');
    px(ctx, hx + 2, hy + 2, 1, 2, '#111622');
    px(ctx, hx + 5, hy + 2, 2, 2, '#ffffff');
    px(ctx, hx + 6, hy + 2, 1, 2, '#111622');
  }

  if (opts.hasGlasses) {
    px(ctx, hx, hy + 2, 8, 1, '#cbd5e1');
    px(ctx, hx + 1, hy + 2, 2, 2, 'rgba(186,230,253,0.45)');
    px(ctx, hx + 5, hy + 2, 2, 2, 'rgba(186,230,253,0.45)');
  }

  if (opts.hasBeard) {
    outlineRect(ctx, hx + 1, hy + 4, 6, 3, '#6b4226', rig.out, '#8d5b3a', '#4a2c18');
    px(ctx, hx + 3, hy + 5, 2, 1, '#e8b090');
  }

  // Headwear
  switch (opts.hasHat) {
    case 'beanie':
      outlineRect(ctx, hx - 1, hy - 3, 10, 4, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      px(ctx, hx - 1, hy, 10, 1, rig.secondarySh);
      px(ctx, hx + 3, hy - 4, 2, 2, rig.secondaryHi);
      break;
    case 'cap':
      outlineRect(ctx, hx - 1, hy - 2, 10, 3, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      outlineRect(ctx, hx + 6, hy, 4, 1, rig.secondarySh, rig.out);
      px(ctx, hx + 2, hy - 1, 2, 1, '#f8fafc');
      break;
    case 'ushanka':
      outlineRect(ctx, hx - 2, hy - 3, 12, 4, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      outlineRect(ctx, hx - 2, hy + 1, 2, 4, rig.secondarySh, rig.out);
      outlineRect(ctx, hx + 8, hy + 1, 2, 4, rig.secondarySh, rig.out);
      px(ctx, hx + 3, hy - 2, 2, 1, rig.accent);
      break;
    case 'fedora':
      outlineRect(ctx, hx - 2, hy, 12, 1, rig.secondarySh, rig.out);
      outlineRect(ctx, hx, hy - 3, 8, 3, rig.secondary, rig.out, rig.secondaryHi);
      px(ctx, hx, hy - 1, 8, 1, rig.accent);
      break;
    case 'hood':
      outlineRect(ctx, hx - 2, hy - 2, 12, 9, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      // Redraw face inside hood
      px(ctx, hx, hy, 8, 7, rig.skin);
      if (blink) {
        px(ctx, hx + 1, hy + 3, 2, 1, rig.out);
        px(ctx, hx + 5, hy + 3, 2, 1, rig.out);
      } else {
        px(ctx, hx + 1, hy + 2, 2, 2, '#fff');
        px(ctx, hx + 2, hy + 2, 1, 2, rig.out);
        px(ctx, hx + 5, hy + 2, 2, 2, '#fff');
        px(ctx, hx + 6, hy + 2, 1, 2, rig.out);
      }
      break;
    case 'crown':
      outlineRect(ctx, hx, hy - 4, 8, 4, '#f59e0b', rig.out, '#fef08a', '#b45309');
      px(ctx, hx + 1, hy - 5, 1, 2, '#fde047');
      px(ctx, hx + 3, hy - 6, 2, 2, '#fde047');
      px(ctx, hx + 6, hy - 5, 1, 2, '#fde047');
      px(ctx, hx + 3, hy - 2, 2, 1, '#dc2626');
      break;
    case 'flatcap':
      outlineRect(ctx, hx - 1, hy - 2, 10, 3, '#475569', rig.out, '#94a3b8', '#1e293b');
      px(ctx, hx + 5, hy, 5, 1, '#334155');
      break;
    case 'chef':
      outlineRect(ctx, hx - 1, hy - 4, 10, 4, '#f8fafc', rig.out, '#ffffff', '#cbd5e1');
      px(ctx, hx, hy - 5, 8, 2, '#ffffff');
      break;
    case 'helmet':
      outlineRect(ctx, hx - 1, hy - 3, 10, 4, '#eab308', rig.out, '#fef08a', '#a16207');
      px(ctx, hx + 2, hy - 4, 4, 1, '#fef08a');
      px(ctx, hx - 2, hy, 12, 1, '#ca8a04');
      break;
    case 'horns':
      px(ctx, hx, hy - 1, 8, 2, rig.secondarySh);
      outlineRect(ctx, hx - 2, hy - 5, 3, 5, '#e2e8f0', rig.out, '#ffffff');
      outlineRect(ctx, hx + 7, hy - 5, 3, 5, '#e2e8f0', rig.out, '#ffffff');
      break;
    default:
      px(ctx, hx, hy - 1, 8, 2, '#475569');
      break;
  }

  return { bx, by, hx, hy, breathe, armSway, bodyW };
}

function drawVisualHat(
  ctx: CanvasRenderingContext2D,
  rig: ColorRig,
  hat: string,
  hx: number,
  hy: number
) {
  switch (hat) {
    case 'beanie':
      outlineRect(ctx, hx - 1, hy - 3, 10, 4, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      px(ctx, hx + 3, hy - 4, 2, 2, rig.secondaryHi);
      break;
    case 'cap':
      outlineRect(ctx, hx - 1, hy - 2, 10, 3, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      outlineRect(ctx, hx + 6, hy, 4, 1, rig.secondarySh, rig.out);
      break;
    case 'ushanka':
      outlineRect(ctx, hx - 2, hy - 3, 12, 4, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      outlineRect(ctx, hx - 2, hy + 1, 2, 4, rig.secondarySh, rig.out);
      outlineRect(ctx, hx + 8, hy + 1, 2, 4, rig.secondarySh, rig.out);
      break;
    case 'fedora':
      outlineRect(ctx, hx - 2, hy, 12, 1, rig.secondarySh, rig.out);
      outlineRect(ctx, hx, hy - 3, 8, 3, rig.secondary, rig.out, rig.secondaryHi);
      px(ctx, hx, hy - 1, 8, 1, rig.accent);
      break;
    case 'crown':
      outlineRect(ctx, hx, hy - 4, 8, 4, '#f59e0b', rig.out, '#fef08a', '#b45309');
      px(ctx, hx + 1, hy - 5, 1, 2, '#fde047');
      px(ctx, hx + 3, hy - 6, 2, 2, '#fde047');
      px(ctx, hx + 6, hy - 5, 1, 2, '#fde047');
      px(ctx, hx + 3, hy - 2, 2, 1, '#dc2626');
      break;
    case 'helmet':
      outlineRect(ctx, hx - 1, hy - 3, 10, 4, '#eab308', rig.out, '#fef08a', '#a16207');
      px(ctx, hx + 2, hy - 4, 4, 1, '#fef08a');
      break;
    case 'horns':
      outlineRect(ctx, hx - 2, hy - 5, 3, 5, '#e2e8f0', rig.out, '#ffffff');
      outlineRect(ctx, hx + 7, hy - 5, 3, 5, '#e2e8f0', rig.out, '#ffffff');
      break;
    case 'chef':
      outlineRect(ctx, hx - 1, hy - 4, 10, 4, '#f8fafc', rig.out, '#ffffff', '#cbd5e1');
      px(ctx, hx, hy - 5, 8, 2, '#ffffff');
      break;
    case 'flatcap':
      outlineRect(ctx, hx - 1, hy - 2, 10, 3, '#475569', rig.out, '#94a3b8', '#1e293b');
      px(ctx, hx + 5, hy, 5, 1, '#334155');
      break;
    case 'hood':
      outlineRect(ctx, hx - 2, hy - 2, 12, 3, rig.secondary, rig.out, rig.secondaryHi);
      break;
    default:
      break;
  }
}

function drawVisualProp(
  ctx: CanvasRenderingContext2D,
  rig: ColorRig,
  prop: string,
  t: number,
  bob: number
) {
  switch (prop) {
    case 'pet_bottle':
      outlineRect(ctx, 23, 15 + bob, 5, 8, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      px(ctx, 24, 13 + bob, 3, 2, '#f8fafc');
      px(ctx, 24, 18 + bob, 3, 2, '#fef08a');
      break;
    case 'demijohn':
      outlineRect(ctx, 23, 14 + bob, 7, 10, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      px(ctx, 25, 12 + bob, 3, 2, '#fbbf24');
      px(ctx, 24, 18 + bob, 5, 3, rig.accent);
      break;
    case 'beer_mug':
      outlineRect(ctx, 23, 15 + bob, 5, 6, '#f59e0b', rig.out, '#fde047', '#b45309');
      px(ctx, 23, 14 + bob, 5, 2, '#ffffff');
      px(ctx, 28, 17 + bob, 1, 3, '#cbd5e1');
      break;
    case 'cigarette': {
      px(ctx, 22, 12 + bob, 5, 1, '#f8fafc');
      px(ctx, 27, 12 + bob, 1, 1, Math.sin(t * 8) > 0 ? '#ef4444' : '#fb923c');
      const lift = (t * 5) % 6;
      ctx.fillStyle = `rgba(226,232,240,${Math.max(0.2, 0.8 - lift / 7)})`;
      ctx.fillRect(27 + Math.round(Math.sin(t * 3)), Math.round(10 + bob - lift), 2, 2);
      break;
    }
    case 'coin_cup': {
      const shake = Math.round(Math.sin(t * 10) * 0.6);
      outlineRect(ctx, 23 + shake, 16 + bob, 4, 5, '#f59e0b', rig.out, '#fde047', '#b45309');
      px(ctx, 24 + shake, 15 + bob, 2, 1, '#fef08a');
      break;
    }
    case 'shopping_cart':
      outlineRect(ctx, 20, 15 + bob, 10, 7, '#94a3b8', rig.out, '#f8fafc', '#475569');
      px(ctx, 22, 17 + bob, 6, 1, '#1e293b');
      px(ctx, 22, 20 + bob, 6, 1, '#1e293b');
      outlineRect(ctx, 21, 23, 3, 3, '#334155', rig.out, '#cbd5e1');
      outlineRect(ctx, 26, 23, 3, 3, '#334155', rig.out, '#cbd5e1');
      break;
    case 'bogracs':
      outlineRect(ctx, 20, 17 + bob, 9, 6, '#dc2626', rig.out, '#f87171', '#7f1d1d');
      px(ctx, 24 + Math.round(Math.sin(t * 4)), 13 + bob, 1, 5, '#f59e0b');
      px(ctx, 21, 24, 7, 2, Math.sin(t * 10) > 0 ? '#f97316' : '#facc15');
      break;
    case 'langos':
      outlineRect(ctx, 21, 13 + bob, 8, 9, '#d97706', rig.out, '#fbbf24', '#92400e');
      px(ctx, 23, 15 + bob, 4, 5, '#fef08a');
      px(ctx, 24, 16 + bob, 2, 3, '#ffffff');
      break;
    case 'chimney_cake':
      outlineRect(ctx, 22, 12 + bob, 6, 10, '#b45309', rig.out, '#fbbf24', '#78350f');
      px(ctx, 22, 14 + bob, 6, 1, '#fde047');
      px(ctx, 22, 18 + bob, 6, 1, '#fde047');
      break;
    case 'accordion':
      outlineRect(ctx, 20, 15 + bob, 9, 6, '#dc2626', rig.out, '#f87171');
      px(ctx, 22, 16 + bob, 5, 4, '#f8fafc');
      break;
    case 'checks':
      outlineRect(ctx, 22, 14 + bob, 7, 6, '#fef08a', rig.out, '#ffffff', '#eab308');
      px(ctx, 23, 16 + bob, 5, 1, '#ef4444');
      px(ctx, 23, 18 + bob, 3, 1, '#475569');
      break;
    case 'scepter':
      outlineRect(ctx, 25, 8 + bob, 2, 18, '#f59e0b', rig.out, '#fef08a', '#92400e');
      outlineRect(ctx, 23, 6 + bob, 6, 4, '#facc15', rig.out, '#ffffff', '#b45309');
      px(ctx, 25, 7 + bob, 2, 2, rig.accentHi);
      break;
    case 'ikea_bag':
      outlineRect(ctx, 22, 15 + bob, 8, 9, '#1d4ed8', rig.out, '#60a5fa', '#1e3a8a');
      px(ctx, 24, 18 + bob, 4, 3, '#facc15');
      break;
    case 'guitar':
      outlineRect(ctx, 22, 16 + bob, 6, 7, '#b45309', rig.out, '#f59e0b', '#78350f');
      px(ctx, 24, 10 + bob, 2, 7, '#d97706');
      px(ctx, 24, 18 + bob, 2, 2, '#1e293b');
      break;
    case 'umbrella':
      outlineRect(ctx, 24, 13 + bob, 2, 12, '#cbd5e1', rig.out);
      outlineRect(ctx, 20, 8 + bob, 10, 5, rig.secondary, rig.out, rig.secondaryHi);
      break;
    case 'broom':
      outlineRect(ctx, 25, 8 + bob, 2, 15, '#92400e', rig.out, '#d97706');
      outlineRect(ctx, 22, 22 + bob, 8, 5, '#eab308', rig.out, '#fef08a');
      break;
    case 'radio':
      outlineRect(ctx, 21, 16 + bob, 9, 6, '#334155', rig.out, '#94a3b8', '#0f172a');
      px(ctx, 22, 18 + bob, 2, 2, '#06b6d4');
      px(ctx, 27, 18 + bob, 2, 2, '#06b6d4');
      px(ctx, 23, 13 + bob, 1, 3, '#cbd5e1');
      break;
    case 'sign':
      outlineRect(ctx, 25, 13 + bob, 2, 13, '#64748b', rig.out);
      outlineRect(ctx, 22, 7 + bob, 8, 6, '#facc15', rig.out, '#fef08a', '#b45309');
      px(ctx, 24, 9 + bob, 4, 2, '#dc2626');
      break;
    case 'lantern': {
      outlineRect(ctx, 23, 14 + bob, 5, 6, '#fde047', rig.out, '#ffffff', '#f59e0b');
      px(ctx, 24, 15 + bob, 3, 4, '#ffffff');
      const g = ctx.createRadialGradient(25.5, 17 + bob, 1, 25.5, 17 + bob, 7);
      g.addColorStop(0, 'rgba(254,240,138,0.45)');
      g.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = g;
      ctx.fillRect(18, 9 + bob, 14, 14);
      break;
    }
    default:
      break;
  }
}

function drawProceduralCreature(
  ctx: CanvasRenderingContext2D,
  speciesId: string,
  rig: ColorRig,
  t: number
) {
  const sp = CREATURES[speciesId];
  const vis = sp?.visual;
  const archetype = vis?.archetype ?? 'humanoid';
  const hat = vis?.hat ?? 'beanie';
  const prop = vis?.prop ?? 'none';
  const stageScale = vis?.stageScale ?? 1;
  const bob = Math.round(Math.sin(t * 3.1) * 0.6);

  // Subtle aura behind stage-3 evolutions & legendaries
  if (vis?.auraColor || sp?.isLegendary || stageScale === 3) {
    const aura = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
    aura.addColorStop(0, vis?.auraColor || 'rgba(245,158,11,0.28)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 32, 32);
  }

  // Optional billowing cape for evolved/legendary forms
  if (vis?.capeColor) {
    const wave = Math.round(Math.sin(t * 3.5));
    outlineRect(
      ctx,
      5 + wave,
      13 + bob,
      7,
      14,
      vis.capeColor,
      rig.out,
      hexShade(vis.capeColor, 1.25),
      hexShade(vis.capeColor, 0.7)
    );
  }

  switch (archetype) {
    case 'avian': {
      const flap = Math.round(Math.sin(t * 5.4) * 2.2);
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.fillRect(9, 28, 14, 3);
      // Wings
      outlineRect(ctx, 2, 11 + flap, 8, 9, rig.primary, rig.out, rig.rim, rig.primarySh);
      outlineRect(ctx, 22, 11 + flap, 8, 9, rig.primary, rig.out, rig.rim, rig.primarySh);
      px(ctx, 3, 14 + flap, 6, 2, rig.secondary);
      px(ctx, 23, 14 + flap, 6, 2, rig.secondary);
      // Plump bird body
      const bodyH = stageScale === 3 ? 16 : 13;
      outlineRect(ctx, 10, 10 + bob, 12, bodyH, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      outlineRect(ctx, 12, 15 + bob, 8, bodyH - 6, rig.secondary, rig.out, rig.secondaryHi);
      // Head, eyes & beak
      outlineRect(ctx, 11, 5 + bob, 10, 7, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      px(ctx, 13, 7 + bob, 2, 2, '#fff');
      px(ctx, 14, 7 + bob, 1, 2, rig.eye);
      px(ctx, 17, 7 + bob, 2, 2, '#fff');
      px(ctx, 18, 7 + bob, 1, 2, rig.eye);
      outlineRect(ctx, 15, 9 + bob, 3, 2, '#f59e0b', rig.out, '#fde047');
      drawVisualHat(ctx, rig, hat, 12, 5 + bob);
      // Feet
      px(ctx, 12, 26, 3, 3, '#f59e0b');
      px(ctx, 17, 26, 3, 3, '#f59e0b');
      if (prop !== 'none') drawVisualProp(ctx, rig, prop, t, bob);
      break;
    }

    case 'aquatic': {
      const und = Math.round(Math.sin(t * 4.2));
      ctx.fillStyle = 'rgba(45,212,191,0.28)';
      ctx.fillRect(5, 25, 22, 4);
      // Side fins
      outlineRect(ctx, 3, 14 - und, 6, 9, rig.secondary, rig.out, rig.secondaryHi);
      outlineRect(ctx, 23, 14 + und, 6, 9, rig.secondary, rig.out, rig.secondaryHi);
      // Fish/amphibian body
      outlineRect(ctx, 8, 9 + und, 16, 15, rig.primary, rig.out, rig.rim, rig.primarySh);
      outlineRect(ctx, 10, 14 + und, 12, 8, rig.secondary, rig.out, rig.secondaryHi);
      // Dorsal crest
      outlineRect(ctx, 13, 5 + und, 6, 4, rig.accent, rig.out, rig.accentHi);
      // Eyes & whiskers
      px(ctx, 11, 11 + und, 3, 2, rig.accentHi);
      px(ctx, 12, 11 + und, 1, 2, rig.out);
      px(ctx, 18, 11 + und, 3, 2, rig.accentHi);
      px(ctx, 19, 11 + und, 1, 2, rig.out);
      px(ctx, 4, 13 + und, 5, 1, rig.accent);
      px(ctx, 23, 13 + und, 5, 1, rig.accent);
      drawVisualHat(ctx, rig, hat, 12, 7 + und);
      px(ctx, 6, 26, 20, 1, '#99f6e4');
      if (prop !== 'none') drawVisualProp(ctx, rig, prop, t, und);
      break;
    }

    case 'cryptid_beast': {
      const heave = Math.round(Math.sin(t * 3.8) * 0.7);
      const w = stageScale === 3 ? 16 : stageScale === 2 ? 14 : 12;
      const x = Math.round(16 - w / 2);
      ctx.fillStyle = 'rgba(0,0,0,0.58)';
      ctx.fillRect(x - 2, 28, w + 4, 3);
      // Legs & claws
      outlineRect(ctx, x + 1, 22, 4, 6, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      outlineRect(ctx, x + w - 5, 22, 4, 6, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      px(ctx, x, 27, 2, 2, '#f8fafc');
      px(ctx, x + w - 2, 27, 2, 2, '#f8fafc');
      // Muscular torso
      outlineRect(ctx, x, 12 + heave, w, 11, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      outlineRect(ctx, x + 3, 14 + heave, w - 6, 7, rig.secondary, rig.out, rig.secondaryHi);
      // Arms
      outlineRect(ctx, x - 4, 13 - heave, 4, 8, rig.primary, rig.out, rig.primaryHi);
      outlineRect(ctx, x + w, 13 - heave, 4, 8, rig.primary, rig.out, rig.primaryHi);
      // Head + ears
      outlineRect(ctx, 10, 5 + heave, 12, 8, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      outlineRect(ctx, 9, 2 + heave, 3, 4, rig.secondary, rig.out);
      outlineRect(ctx, 20, 2 + heave, 3, 4, rig.secondary, rig.out);
      // Snout & glowing eyes
      outlineRect(ctx, 12, 9 + heave, 8, 3, rig.secondarySh, rig.out);
      px(ctx, 13, 10 + heave, 1, 2, '#fff');
      px(ctx, 18, 10 + heave, 1, 2, '#fff');
      px(ctx, 12, 7 + heave, 2, 2, sp?.isLegendary ? '#ef4444' : rig.accentHi);
      px(ctx, 18, 7 + heave, 2, 2, sp?.isLegendary ? '#ef4444' : rig.accentHi);
      drawVisualHat(ctx, rig, hat, 12, 5 + heave);
      if (prop !== 'none') drawVisualProp(ctx, rig, prop, t, heave);
      break;
    }

    case 'golem': {
      const stomp = Math.round(Math.sin(t * 2.5) * 0.5);
      ctx.fillStyle = 'rgba(0,0,0,0.58)';
      ctx.fillRect(5, 28, 22, 3);
      // Heavy blocky legs
      outlineRect(ctx, 8, 22, 6, 6, rig.primarySh, rig.out, rig.primary);
      outlineRect(ctx, 18, 22, 6, 6, rig.primarySh, rig.out, rig.primary);
      // Massive boxy body
      outlineRect(ctx, 6, 10 + stomp, 20, 13, rig.primary, rig.out, rig.rim, rig.primarySh);
      outlineRect(ctx, 9, 13 + stomp, 14, 7, rig.secondary, rig.out, rig.secondaryHi);
      px(ctx, 14, 15 + stomp, 4, 3, rig.accentHi); // glowing core
      // Giant fists
      outlineRect(ctx, 1, 13 - stomp, 5, 9, rig.secondary, rig.out, rig.secondaryHi);
      outlineRect(ctx, 26, 13 - stomp, 5, 9, rig.secondary, rig.out, rig.secondaryHi);
      // Visor head
      outlineRect(ctx, 11, 5 + stomp, 10, 6, rig.primary, rig.out, rig.primaryHi);
      px(ctx, 12, 7 + stomp, 8, 2, rig.accentHi);
      drawVisualHat(ctx, rig, hat, 12, 5 + stomp);
      if (prop !== 'none') drawVisualProp(ctx, rig, prop, t, stomp);
      break;
    }

    case 'phantom': {
      const hover = Math.round(Math.sin(t * 4.0) * 1.5);
      ctx.fillStyle = 'rgba(15,23,42,0.4)';
      ctx.fillRect(9, 28, 14, 2);
      // Floating wispy cloak
      outlineRect(ctx, 9, 10 + hover, 14, 13, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      px(ctx, 9, 22 + hover, 4, 3, rig.primarySh);
      px(ctx, 14, 23 + hover, 4, 3, rig.primarySh);
      px(ctx, 19, 22 + hover, 4, 3, rig.primarySh);
      // Hood & glowing eyes
      outlineRect(ctx, 10, 3 + hover, 12, 9, rig.primary, rig.out, rig.rim, rig.primarySh);
      px(ctx, 12, 6 + hover, 8, 5, '#090d16');
      px(ctx, 13, 8 + hover, 2, 2, rig.accentHi);
      px(ctx, 17, 8 + hover, 2, 2, rig.accentHi);
      drawVisualHat(ctx, rig, hat === 'hood' ? 'none' : hat, 12, 4 + hover);
      if (prop !== 'none') drawVisualProp(ctx, rig, prop, t, hover);
      break;
    }

    case 'heavy': {
      drawHumanoidBase(ctx, rig, t, {
        hasHat: hat,
        wide: true,
        hasBeard: vis?.hasBeard,
        hasGlasses: vis?.hasGlasses,
        stripes: vis?.stripes,
        scarf: vis?.scarfColor
      });
      if (prop !== 'none') drawVisualProp(ctx, rig, prop, t, bob);
      break;
    }

    case 'hooded': {
      drawHumanoidBase(ctx, rig, t, {
        hasHat: hat === 'none' ? 'hood' : hat,
        hasBeard: vis?.hasBeard,
        hasGlasses: vis?.hasGlasses,
        stripes: vis?.stripes,
        scarf: vis?.scarfColor
      });
      if (prop !== 'none') drawVisualProp(ctx, rig, prop, t, bob);
      break;
    }

    default: {
      drawHumanoidBase(ctx, rig, t, {
        hasHat: hat,
        wide: stageScale === 3,
        hasBeard: vis?.hasBeard,
        hasGlasses: vis?.hasGlasses,
        stripes: vis?.stripes,
        scarf: vis?.scarfColor
      });
      if (prop !== 'none') drawVisualProp(ctx, rig, prop, t, bob);
      break;
    }
  }
}

function drawCreatureFrame(
  ctx: CanvasRenderingContext2D,
  speciesId: string,
  isShiny: boolean,
  t: number,
  rimTheme: LightingTheme
) {
  ctx.clearRect(0, 0, 32, 32);
  const rig = buildRig(speciesId, isShiny, rimTheme);
  const bob = Math.round(Math.sin(t * 3.1) * 0.6);

  // Subtle ambient rim halo for Shiny creatures
  if (isShiny) {
    const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.28)');
    grad.addColorStop(0.6, 'rgba(56, 189, 248, 0.14)');
    grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
  }

  switch (speciesId) {
    case 'flakonos_feri': {
      const h = drawHumanoidBase(ctx, rig, t, { hasHat: 'beanie', stripes: true });
      // Animated sloshing 2L Koccintós PET bottle
      const bottleY = h.by + 2 - h.armSway;
      outlineRect(ctx, 24, bottleY, 5, 8, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      px(ctx, 25, bottleY - 2, 3, 2, '#f8fafc');
      px(ctx, 25, bottleY + 3, 3, 2, '#fef08a');
      // Animated wine slosh highlight
      px(ctx, 25, bottleY + 1 + (Math.sin(t * 5) > 0 ? 1 : 0), 1, 2, '#fff');
      break;
    }

    case 'kannas_kazmer': {
      const h = drawHumanoidBase(ctx, rig, t, {
        hasHat: 'ushanka',
        hasBeard: true,
        wide: true,
        scarf: '#9e2835'
      });
      // Huge 5L glass demijohn glowing with wine
      const dy = h.by + 1 - h.armSway;
      outlineRect(ctx, 24, dy, 6, 9, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      px(ctx, 26, dy - 2, 2, 2, '#fbbf24');
      px(ctx, 25, dy + 3, 4, 3, rig.accent);
      px(ctx, 25, dy + 2, 1, 2, '#ffffff');
      break;
    }

    case 'szotyis_sanyi': {
      const h = drawHumanoidBase(ctx, rig, t, { hasHat: 'cap', stripes: true });
      // Sunflower seed bag
      outlineRect(ctx, 23, h.by + 2 - h.armSway, 5, 6, '#facc15', rig.out, '#fef08a', '#ca8a04');
      px(ctx, 24, h.by + 4 - h.armSway, 3, 2, '#1e293b');
      // Flying szotyi shell particle!
      const sx = 19 + Math.round(((t * 14) % 9));
      const sy = h.hy + 4 + Math.round(Math.sin(t * 7) * 2);
      px(ctx, sx, sy, 2, 1, '#fef08a');
      break;
    }

    case 'pirosarany_pista': {
      // Giant paprika Piros Arany tube backpack!
      outlineRect(ctx, 4, 8 + bob, 6, 15, '#dc2626', rig.out, '#f87171', '#7f1d1d');
      outlineRect(ctx, 5, 5 + bob, 4, 3, '#16a34a', rig.out, '#4ade80');
      px(ctx, 5, 13 + bob, 4, 5, '#fef08a');
      drawHumanoidBase(ctx, rig, t, { hasHat: 'cap', wide: true, scarf: '#dc2626' });
      // Spicy aura ember
      const ey = 12 - Math.round((t * 8) % 9);
      px(ctx, 26, ey, 2, 2, Math.sin(t * 10) > 0 ? '#f97316' : '#facc15');
      break;
    }

    case 'aluljaro_arpi': {
      const h = drawHumanoidBase(ctx, rig, t, { hasHat: 'hood', scarf: '#475569' });
      // Shaking paper coin cup
      const shake = Math.round(Math.sin(t * 11) * 0.7);
      outlineRect(ctx, 23 + shake, h.by + 2, 4, 5, '#f59e0b', rig.out, '#fde047', '#b45309');
      px(ctx, 24 + shake, h.by + 1, 2, 1, '#fef08a');
      break;
    }

    case 'blaha_baroja': {
      // Billowing royal cape behind
      const capeWave = Math.round(Math.sin(t * 3.5));
      outlineRect(ctx, 6 + capeWave, 14 + bob, 6, 13, '#7e22ce', rig.out, '#a855f7', '#3b0764');
      const h = drawHumanoidBase(ctx, rig, t, {
        hasHat: 'crown',
        wide: true,
        scarf: '#b13e53'
      });
      // Golden tram-handle scepter
      outlineRect(ctx, 26, 8 + bob, 2, 19, '#f59e0b', rig.out, '#fef08a', '#92400e');
      outlineRect(ctx, 24, 6 + bob, 6, 4, '#facc15', rig.out, '#ffffff', '#b45309');
      px(ctx, 26, 7 + bob, 2, 2, '#06b6d4');
      break;
    }

    case 'repontos_robi': {
      const h = drawHumanoidBase(ctx, rig, t, { hasHat: 'cap', stripes: false });
      const swing = Math.round(Math.sin(t * 3.4));
      // Twin massive blue IKEA REpont bags!
      outlineRect(ctx, 2, 14 + swing, 8, 10, '#1d4ed8', rig.out, '#60a5fa', '#1e3a8a');
      px(ctx, 4, 17 + swing, 4, 3, '#facc15');
      outlineRect(ctx, 22, 14 - swing, 8, 10, '#1d4ed8', rig.out, '#60a5fa', '#1e3a8a');
      px(ctx, 24, 17 - swing, 4, 3, '#facc15');
      px(ctx, 25, 11 - swing, 2, 3, '#60a5fa');
      break;
    }

    case 'toltottcigis_toni': {
      const h = drawHumanoidBase(ctx, rig, t, { hasHat: 'flatcap' });
      // Lit cigarette with pulsing glowing ember
      const cx = h.hx + 8;
      const cy = h.hy + 5;
      px(ctx, cx, cy, 4, 1, '#f8fafc');
      px(ctx, cx + 4, cy, 1, 1, Math.sin(t * 8) > 0 ? '#ef4444' : '#fb923c');
      // Animated curling smoke trail
      for (let s = 0; s < 4; s++) {
        const lift = (t * 6 + s * 2.2) % 8;
        const drift = Math.sin(t * 3 + s) * 1.4;
        ctx.fillStyle = `rgba(226, 232, 240, ${Math.max(0.15, 0.78 - lift / 9)})`;
        ctx.fillRect(Math.round(cx + 4 + drift), Math.round(cy - 1 - lift), 2, 2);
      }
      break;
    }

    case 'harmonikas_huba': {
      const h = drawHumanoidBase(ctx, rig, t, { hasHat: 'fedora' });
      // Animated expanding red accordion across chest
      const stretch = Math.round(Math.sin(t * 5.2) * 1.2);
      outlineRect(ctx, 9 - stretch, h.by + 2, 14 + stretch * 2, 6, '#dc2626', rig.out, '#f87171', '#7f1d1d');
      px(ctx, 12 - stretch, h.by + 3, 8 + stretch * 2, 4, '#f8fafc');
      for (let k = 0; k < 4; k++) {
        px(ctx, 13 - stretch + k * 2, h.by + 3, 1, 4, '#1e293b');
      }
      // Floating musical note!
      const ny = 6 - Math.round((t * 6) % 5);
      px(ctx, 25, ny, 2, 2, '#facc15');
      px(ctx, 27, ny - 3, 1, 4, '#facc15');
      px(ctx, 27, ny - 3, 2, 1, '#facc15');
      break;
    }

    case 'kockasfulu_kalman': {
      const h = drawHumanoidBase(ctx, rig, t, {
        hasGlasses: true,
        hasHat: 'none',
        scarf: '#78350f'
      });
      // Fan of fluttering yellow postal checks!
      const flutter = Math.round(Math.sin(t * 6.5));
      outlineRect(ctx, 23, h.by + 1 + flutter, 6, 5, '#fef08a', rig.out, '#ffffff', '#eab308');
      px(ctx, 24, h.by + 3 + flutter, 4, 1, '#ef4444');
      px(ctx, 24, h.by + 4 + flutter, 3, 1, '#475569');
      break;
    }

    case 'kobanyai_karesz': {
      const h = drawHumanoidBase(ctx, rig, t, { hasHat: 'none', wide: true });
      // Foaming golden beer mug
      const my = h.by + 1 - h.armSway;
      outlineRect(ctx, 24, my, 5, 6, '#f59e0b', rig.out, '#fde047', '#b45309');
      px(ctx, 24, my - 1, 5, 2, '#ffffff');
      px(ctx, 29, my + 2, 1, 3, '#cbd5e1');
      if (Math.sin(t * 7) > 0) px(ctx, 26, my - 3, 1, 1, '#fff');
      break;
    }

    case 'bevasarlokocsis_bandi': {
      drawHumanoidBase(ctx, rig, t, { hasHat: 'beanie' });
      // Steel/Gold shopping cart on the right with spinning wheels
      const wheelTick = Math.floor(t * 8) % 2;
      const cx = 19;
      const cy = 14 + bob;
      outlineRect(ctx, cx, cy, 11, 8, rig.secondary, rig.out, '#ffffff', '#64748b');
      for (let gx = cx + 2; gx < cx + 10; gx += 2) {
        px(ctx, gx, cy + 1, 1, 6, '#1e293b');
      }
      px(ctx, cx, cy + 4, 10, 1, '#1e293b');
      outlineRect(ctx, cx - 2, cy - 1, 3, 2, '#ef4444', rig.out);
      // Wheels
      outlineRect(ctx, cx + 1, 24, 3, 3, '#334155', rig.out, wheelTick ? '#cbd5e1' : '#64748b');
      outlineRect(ctx, cx + 7, 24, 3, 3, '#334155', rig.out, wheelTick ? '#64748b' : '#cbd5e1');
      break;
    }

    case 'bogracsos_bela': {
      drawHumanoidBase(ctx, rig, t, { hasHat: 'chef', wide: true });
      // Roaring enamel bogrács pot & crackling flames
      outlineRect(ctx, 18, 17, 11, 7, '#dc2626', rig.out, '#f87171', '#7f1d1d');
      px(ctx, 19, 17, 9, 2, '#991b1b');
      // Stirring wooden spoon
      const stir = Math.round(Math.sin(t * 4.5));
      px(ctx, 23 + stir, 12, 2, 6, '#f59e0b');
      // Animated fire flames
      const fl = Math.sin(t * 12) > 0 ? 1 : 0;
      px(ctx, 19, 25 - fl, 9, 3, '#f97316');
      px(ctx, 21, 24 + fl, 5, 3, '#fde047');
      // Rising steam
      px(ctx, 21, 13 - ((t * 5) % 6), 2, 2, 'rgba(255,255,255,0.6)');
      break;
    }

    case 'langoslovag_lajos': {
      drawHumanoidBase(ctx, rig, t, { hasHat: 'cap', wide: true, scarf: '#d97706' });
      // Giant golden cheesy lángos shield!
      const sy = 11 + bob;
      outlineRect(ctx, 20, sy, 10, 12, '#d97706', rig.out, '#fbbf24', '#92400e');
      px(ctx, 22, sy + 2, 6, 8, '#f59e0b');
      px(ctx, 23, sy + 3, 4, 6, '#fef08a'); // cheese
      px(ctx, 24, sy + 4, 2, 4, '#ffffff'); // sour cream
      break;
    }

    case 'kurtoskalacsos_kelemen': {
      drawHumanoidBase(ctx, rig, t, { hasHat: 'chef' });
      // Spinning caramelized chimney cake over warm embers
      const spin = Math.floor(t * 6) % 2;
      outlineRect(ctx, 21, 10 + bob, 6, 11, '#b45309', rig.out, '#fbbf24', '#78350f');
      for (let r = 0; r < 5; r++) {
        px(ctx, 21, 11 + bob + r * 2 + spin * 0, 6, 1, r % 2 === spin ? '#fde047' : '#d97706');
      }
      px(ctx, 22, 23, 4, 2, Math.sin(t * 10) > 0 ? '#f97316' : '#ef4444');
      break;
    }

    // =========================================================================
    // LEGENDARY HUNGARIAN CRYPTIDS (High-Detail Animated Boss Sprites!)
    // =========================================================================

    case 'matrai_farkasember': {
      const heave = Math.round(Math.sin(t * 3.8));
      // Mystic dark aura
      const aura = ctx.createRadialGradient(16, 16, 3, 16, 16, 15);
      aura.addColorStop(0, isShiny ? 'rgba(250,204,21,0.34)' : 'rgba(239,68,68,0.28)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 32, 32);

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(6, 28, 20, 3);

      // Legs & massive claws
      outlineRect(ctx, 8, 22, 5, 6, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      outlineRect(ctx, 19, 22, 5, 6, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      px(ctx, 7, 27, 2, 2, '#f8fafc');
      px(ctx, 23, 27, 2, 2, '#f8fafc');

      // Massive muscular chest
      outlineRect(ctx, 7, 11 + heave, 18, 12, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      outlineRect(ctx, 11, 13 + heave, 10, 9, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      // Lit rim along shoulders
      px(ctx, 7, 11 + heave, 18, 1, rig.rim);

      // Clawed arms
      outlineRect(ctx, 2, 13 - heave, 5, 9, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      outlineRect(ctx, 25, 13 - heave, 5, 9, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      px(ctx, 2, 21 - heave, 2, 3, '#f8fafc');
      px(ctx, 28, 21 - heave, 2, 3, '#f8fafc');

      // Wolf Head & Pointed Ears
      outlineRect(ctx, 9, 4 + heave, 14, 9, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      outlineRect(ctx, 8, 1 + heave, 4, 4, rig.primary, rig.out, rig.primaryHi);
      outlineRect(ctx, 20, 1 + heave, 4, 4, rig.primary, rig.out, rig.primaryHi);
      // Snout & gleaming fangs
      outlineRect(ctx, 11, 9 + heave, 10, 4, rig.secondarySh, rig.out);
      px(ctx, 12, 11 + heave, 2, 2, '#ffffff');
      px(ctx, 18, 11 + heave, 2, 2, '#ffffff');
      // Glowing pulsing cryptid eyes!
      const eyeGlow = Math.sin(t * 7) > 0 ? '#ffffff' : rig.eye;
      px(ctx, 11, 7 + heave, 3, 2, rig.eye);
      px(ctx, 12, 7 + heave, 1, 1, eyeGlow);
      px(ctx, 18, 7 + heave, 3, 2, rig.eye);
      px(ctx, 19, 7 + heave, 1, 1, eyeGlow);
      break;
    }

    case 'rezfaszu_bagoly': {
      const flap = Math.round(Math.sin(t * 5.2) * 2.5);
      // Metallic brass halo ring behind owl
      const aura = ctx.createRadialGradient(16, 15, 2, 16, 15, 15);
      aura.addColorStop(0, isShiny ? 'rgba(34,211,238,0.34)' : 'rgba(245,158,11,0.32)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 32, 32);

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(9, 28, 14, 3);

      // Animated flapping burnished copper wings!
      outlineRect(ctx, 1, 10 + flap, 9, 10, rig.primary, rig.out, rig.rim, rig.primarySh);
      outlineRect(ctx, 22, 10 + flap, 9, 10, rig.primary, rig.out, rig.rim, rig.primarySh);
      px(ctx, 2, 13 + flap, 7, 2, rig.accent);
      px(ctx, 23, 13 + flap, 7, 2, rig.accent);
      px(ctx, 2, 17 + flap, 6, 2, rig.primarySh);
      px(ctx, 24, 17 + flap, 6, 2, rig.primarySh);

      // Body
      const by = 8 + Math.round(Math.sin(t * 3.5));
      outlineRect(ctx, 9, by, 14, 17, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      outlineRect(ctx, 11, by + 7, 10, 8, rig.secondary, rig.out, rig.accentHi, rig.secondarySh);
      // Ear tufts
      outlineRect(ctx, 8, by - 4, 4, 4, rig.accent, rig.out, '#fef08a');
      outlineRect(ctx, 20, by - 4, 4, 4, rig.accent, rig.out, '#fef08a');
      // Huge hypnotic owl eyes
      outlineRect(ctx, 11, by + 2, 4, 4, rig.accentHi, rig.out);
      outlineRect(ctx, 17, by + 2, 4, 4, rig.accentHi, rig.out);
      px(ctx, 12, by + 3, 2, 2, rig.eye);
      px(ctx, 18, by + 3, 2, 2, rig.eye);
      // Beak
      outlineRect(ctx, 15, by + 5, 2, 3, '#f59e0b', rig.out, '#fef08a');
      // Talons
      px(ctx, 11, 26, 3, 3, rig.accent);
      px(ctx, 18, 26, 3, 3, rig.accent);
      break;
    }

    case 'balatoni_harcsaszorny': {
      const undulate = Math.round(Math.sin(t * 4.0));
      // Shimmering water base glow
      const wg = ctx.createRadialGradient(16, 26, 2, 16, 26, 15);
      wg.addColorStop(0, 'rgba(45, 212, 191, 0.35)');
      wg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 32, 32);

      // Tail fin curving up behind
      outlineRect(ctx, 3, 14 - undulate, 6, 11, rig.primarySh, rig.out, rig.primaryHi);
      outlineRect(ctx, 22, 14 + undulate, 6, 11, rig.primarySh, rig.out, rig.primaryHi);

      // Massive armored catfish body
      outlineRect(ctx, 7, 8 + undulate, 18, 17, rig.primary, rig.out, rig.rim, rig.primarySh);
      outlineRect(ctx, 9, 13 + undulate, 14, 10, rig.secondary, rig.out, rig.secondaryHi);
      // Wide mouth
      px(ctx, 9, 14 + undulate, 14, 3, '#0f172a');
      for (let tx = 10; tx < 22; tx += 3) {
        px(ctx, tx, 14 + undulate, 1, 2, '#f8fafc');
      }
      // Animated long swishing whiskers!
      const wWave = Math.round(Math.sin(t * 5.8) * 1.6);
      px(ctx, 2, 13 + undulate + wWave, 7, 2, rig.accent);
      px(ctx, 1, 15 + undulate + wWave, 3, 2, rig.accentHi);
      px(ctx, 23, 13 + undulate - wWave, 7, 2, rig.accent);
      px(ctx, 28, 15 + undulate - wWave, 3, 2, rig.accentHi);
      // Glowing leviathan eyes
      px(ctx, 10, 10 + undulate, 3, 2, rig.accentHi);
      px(ctx, 11, 10 + undulate, 1, 2, '#0f172a');
      px(ctx, 19, 10 + undulate, 3, 2, rig.accentHi);
      px(ctx, 20, 10 + undulate, 1, 2, '#0f172a');
      // Water splash rim
      px(ctx, 4, 26, 24, 2, '#5eead4');
      px(ctx, 8, 25 + (Math.sin(t * 6) > 0 ? 1 : 0), 16, 1, '#ccfbf1');
      break;
    }

    case 'kobanyai_szopofantom': {
      const hover = Math.round(Math.sin(t * 4.2) * 1.6);
      const aura = ctx.createRadialGradient(16, 14, 2, 16, 14, 16);
      aura.addColorStop(0, isShiny ? 'rgba(250,204,21,0.34)' : 'rgba(99,102,241,0.36)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 32, 32);

      // Rusted spinning Csepel bicycle!
      const wheelTick = Math.floor(t * 10) % 2;
      outlineRect(ctx, 3, 20, 8, 8, '#1e293b', rig.out, '#94a3b8');
      px(ctx, 5, 22, 4, 4, '#090d16');
      px(ctx, wheelTick ? 6 : 5, 23, 2, 2, '#cbd5e1');

      outlineRect(ctx, 21, 20, 8, 8, '#1e293b', rig.out, '#94a3b8');
      px(ctx, 23, 22, 4, 4, '#090d16');
      px(ctx, wheelTick ? 24 : 25, 23, 2, 2, '#cbd5e1');

      // Bicycle frame
      px(ctx, 7, 21, 18, 2, '#94a3b8');
      px(ctx, 19, 15, 2, 7, '#94a3b8');
      px(ctx, 18, 14, 5, 1, '#f8fafc');

      // Floating phantom cloak & hood
      outlineRect(ctx, 9, 9 + hover, 13, 13, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
      outlineRect(ctx, 10, 3 + hover, 11, 8, rig.primary, rig.out, rig.rim, rig.primarySh);
      // Eerie dark hood interior + glowing neon visor eyes
      px(ctx, 12, 5 + hover, 7, 5, '#090d16');
      px(ctx, 12, 7 + hover, 3, 2, isShiny ? '#f43f5e' : '#22d3ee');
      px(ctx, 16, 7 + hover, 3, 2, isShiny ? '#f43f5e' : '#22d3ee');
      // Trailing spectral wisps
      const drift = Math.round(Math.sin(t * 7) * 1.5);
      px(ctx, 6 + drift, 12 + hover, 3, 2, 'rgba(99, 102, 241, 0.55)');
      px(ctx, 4 - drift, 15 + hover, 2, 2, 'rgba(34, 211, 238, 0.45)');
      break;
    }

    default:
      if (!drawUniqueSpecies(ctx, speciesId, rig, t, isShiny)) {
        drawProceduralCreature(ctx, speciesId, rig, t);
      }
      break;
  }

  // Animated Shiny pixel diamond sparkles!
  if (isShiny) {
    const p1 = (t * 2.2) % 1;
    const p2 = (t * 2.2 + 0.5) % 1;
    drawSparkle(ctx, 26, 6, p1 > 0.5 ? 2 : 1, '#fde047');
    drawSparkle(ctx, 5, 9, p2 > 0.5 ? 2 : 1, '#38bdf8');
    if (Math.sin(t * 6) > 0.4) {
      drawSparkle(ctx, 16, 2, 1, '#ffffff');
    }
  }
}

interface CreatureSpriteProps {
  speciesId: string;
  isShiny?: boolean;
  rarity?: TcgRarityId;
  isReverseHolo?: boolean;
  size?: number;
  flipX?: boolean;
  className?: string;
  showSparkles?: boolean;
  rimTheme?: LightingTheme;
  staticFrame?: boolean;
  animState?: 'idle' | 'lunge' | 'hit';
  gameMinutes?: number;
  season?: SeasonId;
  applyWorldLighting?: boolean;
}

export const CreatureSprite: React.FC<CreatureSpriteProps> = ({
  speciesId,
  isShiny = false,
  rarity,
  isReverseHolo = false,
  size = 128,
  flipX = false,
  className = '',
  showSparkles = true,
  rimTheme = 'urban',
  staticFrame = false,
  animState = 'idle',
  gameMinutes,
  season,
  applyWorldLighting = false
}) => {
  const rarityFilter = getRaritySpriteFilter(rarity, isReverseHolo);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animStateRef = useRef<'idle' | 'lunge' | 'hit'>(animState);
  animStateRef.current = animState;

  const species = CREATURES[speciesId] || CREATURES.flakonos_feri;
  const isCartoon = hasCartoonStarterRig(speciesId);
  const useDetailed = hasDetailedSprite(speciesId);
  const res = useDetailed ? 64 : 32;

  useEffect(() => {
    if (isCartoon) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const drawFrame = (t: number) => {
      if (useDetailed) {
        drawDetailedCreature(ctx, speciesId, t, {
          isShiny: isShiny && showSparkles,
          rimTheme,
          animState: animStateRef.current
        });
      } else {
        drawCreatureFrame(ctx, speciesId, isShiny && showSparkles, t, rimTheme);
      }
      applyCharacterSurfaceFX(ctx, res, res, {
        theme: rimTheme,
        gameMinutes,
        season,
        strength: applyWorldLighting ? 0.9 : 0.42,
        isPixelArt: true,
        floorAO: applyWorldLighting
      });
    };

    const prefersReduced =
      staticFrame ||
      (typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced) {
      drawFrame(0.5);
      return;
    }

    let rafId = 0;
    let lastDraw = performance.now();
    drawFrame(lastDraw / 1000);
    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || now - lastDraw < 50) return;
      lastDraw = now;
      drawFrame(now / 1000);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [speciesId, isShiny, showSparkles, rimTheme, staticFrame, useDetailed, isCartoon, applyWorldLighting, gameMinutes, season, res]);

  if (isCartoon) {
    return (
      <div
        className={`relative inline-flex items-center justify-center select-none ${className}`}
        style={{ width: size, height: size }}
      >
        {rarity && (
          <RaritySpriteFx
            rarity={rarity}
            isReverseHolo={isReverseHolo}
            staticFrame={staticFrame}
            layer="back"
          />
        )}
        <div
          className="relative z-10 w-full h-full"
          style={rarityFilter ? { filter: rarityFilter } : undefined}
        >
          <CartoonStarterMesh
            speciesId={speciesId}
            size={size}
            isShiny={isShiny && showSparkles}
            flipX={flipX}
            staticFrame={staticFrame}
            animState={animState}
            rimTheme={rimTheme}
            gameMinutes={gameMinutes}
            season={season}
            applyWorldLighting={applyWorldLighting}
            className="!w-full !h-full"
          />
        </div>
        {rarity && showSparkles && (
          <RaritySpriteFx
            rarity={rarity}
            isReverseHolo={isReverseHolo}
            staticFrame={staticFrame}
            layer="front"
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {rarity && (
        <RaritySpriteFx
          rarity={rarity}
          isReverseHolo={isReverseHolo}
          staticFrame={staticFrame}
          layer="back"
        />
      )}
      <canvas
        ref={canvasRef}
        width={res}
        height={res}
        className={`relative z-10 w-full h-full pixelated ${
          flipX ? '-scale-x-100' : ''
        }`}
        style={rarityFilter ? { filter: rarityFilter } : undefined}
        aria-label={`${species.name}${isShiny ? ' (Csillogó Shiny)' : ''}`}
      />
      {rarity && showSparkles && (
        <RaritySpriteFx
          rarity={rarity}
          isReverseHolo={isReverseHolo}
          staticFrame={staticFrame}
          layer="front"
        />
      )}
    </div>
  );
};

// Crisp shaded 16x16 HD pixel art item renderer
function drawItemIcon(ctx: CanvasRenderingContext2D, itemId: string) {
  ctx.clearRect(0, 0, 16, 16);
  const o = '#111622';
  switch (itemId) {
    case 'apropenz':
      outlineRect(ctx, 2, 7, 6, 6, '#cbd5e1', o, '#f8fafc', '#64748b');
      outlineRect(ctx, 7, 3, 6, 6, '#f59e0b', o, '#fef08a', '#b45309');
      px(ctx, 9, 5, 2, 2, '#fef08a');
      break;
    case 'toltott_cigi':
      outlineRect(ctx, 2, 7, 4, 3, '#d97706', o, '#fbbf24');
      outlineRect(ctx, 6, 7, 7, 3, '#f8fafc', o, '#ffffff', '#cbd5e1');
      px(ctx, 13, 7, 1, 3, '#ef4444');
      px(ctx, 12, 3, 2, 2, 'rgba(226,232,240,0.75)');
      px(ctx, 10, 1, 2, 2, 'rgba(226,232,240,0.45)');
      break;
    case 'koccintos':
      outlineRect(ctx, 5, 4, 6, 10, '#9f1239', o, '#fb7185', '#4c0519');
      outlineRect(ctx, 6, 1, 4, 3, '#dc2626', o, '#f87171');
      px(ctx, 6, 8, 4, 3, '#f8fafc');
      px(ctx, 6, 5, 1, 2, '#ffffff');
      break;
    case 'futyulos':
      outlineRect(ctx, 5, 5, 6, 9, '#f59e0b', o, '#fde047', '#b45309');
      outlineRect(ctx, 6, 1, 4, 4, '#78350f', o, '#d97706');
      px(ctx, 6, 8, 4, 3, '#fef3c7');
      px(ctx, 6, 6, 1, 2, '#ffffff');
      break;
    case 'unicum':
      outlineRect(ctx, 3, 6, 10, 8, '#14532d', o, '#22c55e', '#052e16');
      outlineRect(ctx, 6, 2, 4, 4, '#dc2626', o, '#f87171');
      outlineRect(ctx, 6, 8, 4, 4, '#dc2626', o);
      px(ctx, 7, 9, 2, 2, '#facc15');
      break;
    case 'tokaji_aszu':
      outlineRect(ctx, 5, 4, 6, 10, '#eab308', o, '#fef08a', '#a16207');
      outlineRect(ctx, 6, 1, 4, 3, '#facc15', o, '#ffffff');
      px(ctx, 6, 7, 4, 4, '#ffffff');
      px(ctx, 7, 8, 2, 2, '#b91c1c');
      drawSparkle(ctx, 13, 3, 1, '#fef08a');
      break;
    case 'langos':
      outlineRect(ctx, 2, 4, 12, 8, '#d97706', o, '#fbbf24', '#92400e');
      px(ctx, 4, 5, 8, 6, '#f59e0b');
      px(ctx, 5, 6, 6, 4, '#fde047');
      px(ctx, 6, 7, 4, 2, '#ffffff');
      break;
    case 'piros_arany':
      outlineRect(ctx, 4, 4, 8, 10, '#dc2626', o, '#f87171', '#7f1d1d');
      outlineRect(ctx, 5, 1, 6, 3, '#16a34a', o, '#4ade80');
      px(ctx, 5, 7, 6, 4, '#f8fafc');
      px(ctx, 7, 8, 2, 2, '#facc15');
      break;
    case 'csabai_kolbasz':
      outlineRect(ctx, 3, 9, 4, 4, '#991b1b', o, '#ea580c');
      outlineRect(ctx, 6, 6, 4, 4, '#991b1b', o, '#ea580c');
      outlineRect(ctx, 9, 3, 4, 4, '#991b1b', o, '#ea580c');
      px(ctx, 12, 2, 2, 2, '#facc15');
      break;
    case 'tyukhusleves':
      outlineRect(ctx, 2, 7, 12, 6, '#2563eb', o, '#60a5fa', '#1e3a8a');
      px(ctx, 3, 6, 10, 2, '#facc15');
      px(ctx, 5, 6, 3, 2, '#f97316');
      px(ctx, 6, 2, 1, 3, 'rgba(255,255,255,0.7)');
      px(ctx, 10, 1, 1, 3, 'rgba(255,255,255,0.5)');
      break;
    case 'term_menta':
      outlineRect(ctx, 4, 5, 8, 7, '#0d9488', o, '#5eead4', '#115e59');
      px(ctx, 5, 3, 6, 3, '#2dd4bf');
      px(ctx, 7, 5, 2, 6, '#ccfbf1');
      px(ctx, 6, 7, 4, 2, '#99f6e4');
      drawSparkle(ctx, 12, 3, 1, '#5eead4');
      break;
    case 'bottle_pet':
      outlineRect(ctx, 5, 5, 6, 9, '#38bdf8', o, '#bae6fd', '#0284c7');
      outlineRect(ctx, 6, 3, 4, 3, '#7dd3fc', o, '#e0f2fe');
      px(ctx, 6, 1, 4, 2, '#0284c7');
      px(ctx, 5, 8, 6, 3, '#f0f9ff');
      px(ctx, 6, 9, 4, 1, '#0369a1');
      break;
    case 'bottle_alu':
      outlineRect(ctx, 5, 4, 6, 9, '#94a3b8', o, '#e2e8f0', '#475569');
      px(ctx, 5, 6, 6, 4, '#0284c7');
      px(ctx, 6, 7, 4, 1, '#f8fafc');
      px(ctx, 6, 3, 4, 1, '#cbd5e1');
      break;
    case 'bottle_glass':
      outlineRect(ctx, 5, 6, 6, 8, '#15803d', o, '#4ade80', '#052e16');
      outlineRect(ctx, 6, 2, 4, 5, '#166534', o, '#22c55e');
      px(ctx, 6, 1, 4, 1, '#facc15');
      px(ctx, 5, 9, 6, 3, '#fef9c3');
      px(ctx, 6, 10, 4, 1, '#dc2626');
      break;
    case 'szatyor_nejlon':
      outlineRect(ctx, 3, 5, 10, 9, '#e2e8f0', o, '#ffffff', '#94a3b8');
      px(ctx, 4, 2, 2, 3, '#cbd5e1');
      px(ctx, 10, 2, 2, 3, '#cbd5e1');
      px(ctx, 5, 6, 1, 7, '#2563eb');
      px(ctx, 10, 6, 1, 7, '#2563eb');
      px(ctx, 7, 8, 2, 3, '#60a5fa');
      break;
    case 'szatyor_eros':
      outlineRect(ctx, 3, 5, 10, 9, '#facc15', o, '#fef08a', '#ca8a04');
      px(ctx, 4, 2, 2, 3, '#eab308');
      px(ctx, 10, 2, 2, 3, '#eab308');
      px(ctx, 5, 6, 1, 7, '#dc2626');
      px(ctx, 10, 6, 1, 7, '#dc2626');
      px(ctx, 7, 9, 2, 2, '#dc2626');
      break;
    case 'szatyor_vaszon':
      outlineRect(ctx, 2, 5, 12, 9, '#e2e8f0', o, '#f8fafc', '#94a3b8');
      px(ctx, 4, 2, 2, 3, '#0369a1');
      px(ctx, 10, 2, 2, 3, '#0369a1');
      px(ctx, 5, 5, 2, 9, '#0284c7');
      px(ctx, 9, 5, 2, 9, '#0284c7');
      px(ctx, 2, 8, 12, 2, '#dc2626');
      px(ctx, 2, 11, 12, 1, '#0284c7');
      break;
    case 'k_sorosalatet':
      // Soggy circular/octagonal beer coaster with crimson "K." wax stamp mark
      outlineRect(ctx, 2, 2, 12, 12, '#d6b482', o, '#f3e1c3', '#a68252');
      px(ctx, 3, 3, 10, 10, '#e9d3ad');
      // Subtle wine stain ring
      px(ctx, 9, 9, 3, 3, '#9f1239');
      px(ctx, 10, 10, 2, 2, '#be123c');
      // Bold red "K" stamp
      px(ctx, 4, 4, 2, 8, '#b91c1c');
      px(ctx, 6, 7, 1, 2, '#b91c1c');
      px(ctx, 7, 5, 2, 2, '#b91c1c');
      px(ctx, 7, 9, 2, 2, '#b91c1c');
      px(ctx, 9, 4, 1, 1, '#b91c1c');
      px(ctx, 9, 11, 1, 1, '#b91c1c');
      // Dot after K
      px(ctx, 11, 10, 2, 2, '#991b1b');
      break;
    case 'zalogcedula_garazs4':
      // Cream paper pawn receipt with dark "4" stamp & lines
      outlineRect(ctx, 3, 1, 10, 14, '#fef3c7', o, '#fffbeb', '#d6c18a');
      px(ctx, 4, 3, 8, 1, '#78350f');
      px(ctx, 4, 5, 6, 1, '#92400e');
      px(ctx, 4, 7, 5, 1, '#b45309');
      // Stamp seal at bottom right ("4")
      outlineRect(ctx, 7, 9, 5, 5, '#dc2626', '#7f1d1d', '#ef4444', '#991b1b');
      px(ctx, 8, 10, 1, 2, '#fef08a');
      px(ctx, 10, 10, 1, 3, '#fef08a');
      px(ctx, 8, 11, 3, 1, '#fef08a');
      break;
    default:
      outlineRect(ctx, 2, 4, 12, 8, '#eab308', o, '#fef08a', '#854d0e');
      px(ctx, 4, 6, 3, 4, '#10b981');
      px(ctx, 9, 6, 3, 4, '#10b981');
      drawSparkle(ctx, 13, 3, 1, '#fef08a');
      break;
  }
}

export const BaitItemSprite: React.FC<{ itemId: string; size?: number; className?: string }> = ({
  itemId,
  size = 40,
  className = ''
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    drawItemIcon(ctx, itemId);
  }, [itemId]);

  return (
    <canvas
      ref={ref}
      width={16}
      height={16}
      style={{ width: size, height: size }}
      className={`pixelated shrink-0 select-none ${className}`}
      aria-hidden="true"
    />
  );
};

// Animated HD-2D Overworld Player with glowing street lantern, walk bob & live custom appearance
export const PlayerOverworldSprite: React.FC<{
  size?: number;
  isMoving?: boolean;
  facing?: 'left' | 'right';
  appearance?: PlayerAppearance;
}> = ({ size = 44, isMoving = false, facing = 'right', appearance = DEFAULT_PLAYER_APPEARANCE }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const app = appearance;
    const jacketHi = hexShade(app.jacketColor, 1.28);
    const jacketSh = hexShade(app.jacketColor, 0.68);
    const skinHi = hexShade(app.skinTone, 1.14);
    const skinSh = hexShade(app.skinTone, 0.78);
    const hairSh = hexShade(app.hairColor, 0.7);

    let rafId = 0;
    let lastDraw = -9999;
    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || now - lastDraw < 50) return;
      lastDraw = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, 24, 24);
      const bob = Math.round(Math.sin(t * (isMoving ? 14 : 3.4)) * (isMoving ? 1.2 : 0.6));
      const stride = isMoving ? Math.round(Math.sin(t * 14) * 1.5) : 0;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.fillRect(6, 20, 12, 3);

      // Legs
      outlineRect(ctx, 8, 16 + Math.max(0, stride), 3, 4, app.pantsColor, '#0f172a');
      outlineRect(ctx, 13, 16 - Math.max(0, stride), 3, 4, app.pantsColor, '#0f172a');

      // Backpack
      outlineRect(ctx, 5, 10 + bob, 3, 6, '#b45309', '#0f172a', '#f59e0b');
      // Custom Jacket
      outlineRect(ctx, 8, 10 + bob, 8, 7, app.jacketColor, '#0f172a', jacketHi, jacketSh);
      px(ctx, 11, 11 + bob, 2, 5, '#e2e8f0');

      // Long hair behind head
      if (app.hairStyle === 'long') {
        px(ctx, 7, 5 + bob, 10, 7, hairSh);
      }

      // Head
      outlineRect(ctx, 8, 4 + bob, 8, 6, app.skinTone, '#0f172a', skinHi, skinSh);
      px(ctx, 10, 6 + bob, 2, 2, '#0f172a');
      px(ctx, 14, 6 + bob, 2, 2, '#0f172a');

      if (app.hasBeard) {
        px(ctx, 9, 8 + bob, 6, 2, hairSh);
      }
      if (app.hasGlasses) {
        px(ctx, 8, 6 + bob, 8, 1, '#1e293b');
      }

      // Hair
      if (app.hairStyle !== 'bald') {
        px(ctx, 8, 3 + bob, 8, 2, app.hairColor);
        if (app.hairStyle === 'bun') {
          px(ctx, 10, 1 + bob, 4, 2, app.hairColor);
        }
      }

      // Hat
      if (app.hatStyle === 'cap_red' || app.hatStyle === 'cap_black') {
        const cc = app.hatStyle === 'cap_red' ? '#dc2626' : '#1e293b';
        outlineRect(ctx, 7, 1 + bob, 10, 4, cc, '#0f172a', hexShade(cc, 1.3), hexShade(cc, 0.7));
        px(ctx, 14, 3 + bob, 5, 1, hexShade(cc, 0.7));
        px(ctx, 11, 2 + bob, 2, 1, '#ffffff');
      } else if (app.hatStyle === 'beanie') {
        outlineRect(ctx, 7, 1 + bob, 10, 4, '#0f766e', '#0f172a', '#2dd4bf', '#134e4a');
        px(ctx, 11, 0 + bob, 2, 2, '#14b8a6');
      } else if (app.hatStyle === 'hood') {
        outlineRect(ctx, 7, 1 + bob, 10, 4, app.jacketColor, '#0f172a', jacketHi, jacketSh);
      }

      // Glowing handheld lantern!
      const ly = 13 + bob + Math.round(Math.sin(t * 4) * 0.5);
      outlineRect(ctx, 17, ly, 4, 4, '#fde047', '#0f172a', '#ffffff', '#f59e0b');
      px(ctx, 18, ly + 1, 2, 2, '#ffffff');

    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [isMoving, appearance]);

  return (
    <canvas
      ref={ref}
      width={24}
      height={24}
      style={{ width: size, height: size }}
      className={`pixelated ${
        facing === 'left' ? '-scale-x-100' : ''
      }`}
    />
  );
};

function drawCryptidShrine64(ctx: CanvasRenderingContext2D, t: number) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 64);

  const pulse = Math.sin(t * 3.8);
  const aura = ctx.createRadialGradient(32, 28, 3, 32, 28, 28);
  aura.addColorStop(0, `rgba(192, 132, 252, ${(0.48 + pulse * 0.16).toFixed(2)})`);
  aura.addColorStop(1, 'rgba(192, 132, 252, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(2, 0, 60, 58);

  const pb = new PixelBuffer64(ctx);
  const stone = { deep: '#0f172a', sh: '#1e293b', base: '#334155', hi: '#64748b', spec: '#94a3b8' };
  const baseStone = { deep: '#111827', sh: '#1f2937', base: '#475569', hi: '#64748b', spec: '#cbd5e1' };
  const glowCore = pulse > 0 ? '#22d3ee' : '#c084fc';
  const glowEdge = pulse > 0 ? '#0284c7' : '#9333ea';

  // Monolith body & stepped pedestal
  pb.roundRect(14, 49, 36, 11, 2, baseStone, '#0a0d16');
  pb.roundRect(18, 12, 28, 39, 4, stone, '#0a0d16');
  pb.rect(20, 14, 2, 35, stone.hi);
  pb.rect(42, 14, 2, 35, stone.deep);

  // Carved glowing rune pillar
  pb.rect(27, 19, 10, 24, glowEdge);
  pb.rect(29, 21, 6, 20, glowCore);
  pb.rect(31, 23, 2, 16, '#ffffff');
  pb.rect(25, 29, 14, 3, glowCore);
  pb.rect(26, 30, 12, 1, '#ffffff');

  // Floating pixel sparkle above peak
  const sy = 6 + (pulse > 0.25 ? -1 : pulse < -0.25 ? 1 : 0);
  pb.rect(32, sy - 2, 1, 5, '#fde047');
  pb.rect(30, sy, 5, 1, '#fde047');
  pb.set(32, sy, '#ffffff');

  pb.autoOutline('#0a0d16');
  pb.blitToCanvas();
}

function drawCryptidShrine128(ctx: CanvasRenderingContext2D, t: number) {
  const scratch = document.createElement('canvas');
  scratch.width = 64;
  scratch.height = 64;
  const sctx = scratch.getContext('2d');
  if (!sctx) return;
  drawCryptidShrine64(sctx, t);
  renderAtmospheric128(scratch, ctx, { saturation: 0.72, grain: 7, warmRim: false });
}

// Animated 128x128 atmospheric indie-pixel NPC & Cryptid Shrine overworld sprites
export const NpcOverworldSprite: React.FC<{
  variant: 'prof' | 'inspector' | 'shopkeeper' | 'villager' | 'cryptid_shrine' | 'clue_note' | 'pigeon';
  npcId?: string;
  facing?: 'left' | 'right';
  size?: number;
  fullHeight?: boolean;
  rimTheme?: LightingTheme;
  gameMinutes?: number;
  season?: SeasonId;
  applyWorldLighting?: boolean;
}> = ({
  variant,
  npcId,
  facing = 'right',
  size = 44,
  fullHeight = false,
  rimTheme = 'panel',
  gameMinutes = START_GAME_MINUTES,
  season = DEFAULT_SEASON,
  applyWorldLighting = true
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

    const hrBucket = Math.floor((((gameMinutes % 1440) + 1440) % 1440) / 120);
    const fxKey = `${applyWorldLighting ? 1 : 0}|${rimTheme}|${season}|${hrBucket}`;
    const applyNpcFX = () => {
      if (!applyWorldLighting) return;
      applyCharacterSurfaceFX(ctx, 128, 128, {
        theme: rimTheme,
        gameMinutes,
        season,
        strength: 0.85,
        isPixelArt: true,
        floorAO: true
      });
    };

    const drawFrame = (t: number) => {
      if (variant === 'pigeon') {
        const pa = computePigeonAnimState(t, npcId);
        if (!setSpritePoseKey(c, `npc16|pigeon|${npcId ?? ''}|${facing}|${pa.pose}|${pa.blink ? 1 : 0}|${pa.dx}|${fxKey}`)) {
          return;
        }
        drawPigeonNpc128(ctx, npcId, facing, t);
        applyNpcFX();
        return;
      }
      if (variant === 'cryptid_shrine') {
        const pulseStep = Math.round((Math.sin(t * 3.8) + 1) * 2);
        if (!setSpritePoseKey(c, `npc128|shrine|${pulseStep}`)) return;
        drawCryptidShrine128(ctx, t);
        return;
      }
      if (variant === 'clue_note') {
        const fl = Math.sin(t * 3.1) > 0.2 ? -1 : 0;
        const sp = Math.sin(t * 5) > 0.25 ? 1 : 0;
        if (!setSpritePoseKey(c, `npc16|clue|${fl}|${sp}`)) return;
        draw16BitNpcFrame(ctx, 'clue_note', npcId, facing, t);
        return;
      }
      const { frame, propTick } = computeNpcAnimState(t);
      if (!setSpritePoseKey(c, `npc16|${variant}|${npcId ?? ''}|${facing}|${frame}|${propTick}|${fxKey}`)) {
        return;
      }
      draw16BitNpcFrame(ctx, variant, npcId, facing, t);
      applyNpcFX();
    };

    if (prefersReduced) {
      drawFrame(0.4);
      return;
    }

    let rafId = 0;
    let lastDraw = performance.now();
    drawFrame(lastDraw / 1000);
    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || now - lastDraw < 66) return;
      lastDraw = now;
      drawFrame(now / 1000);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [variant, npcId, facing, rimTheme, gameMinutes, season, applyWorldLighting]);

  return (
    <canvas
      ref={ref}
      width={128}
      height={128}
      style={fullHeight ? undefined : { width: size, height: size }}
      className={`pixelated ${fullHeight ? 'h-full w-auto aspect-square' : ''}`}
    />
  );
};

// Animated HD-2D Environmental Encounter Props:
// - urban (Blaha): Animated trash piles, tied garbage bags, cardboard boxes, glinting cans, fluttering paper & buzzing flies
// - industrial (Kőbánya): Stacked beer crates, bottles, damp trash sacks & curling steam
// - steppe (Hortobágy): Tall golden meadow grass & reeds swaying in the warm breeze
// - mystic (Mátra-Balaton): Tall moonlit ferns & grass with tiny glowing mushrooms & fireflies
export const EncounterPropSprite: React.FC<{
  theme: LightingTheme;
  variantSeed: number;
  size?: number;
}> = ({ theme, variantSeed, size = 44 }) => {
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

    let rafId = 0;
    let lastDraw = -9999;
    const render = (now: number) => {
      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
      if (!prefersReduced && (document.hidden || now - lastDraw < 80)) return;
      lastDraw = now;
      const t = prefersReduced ? 0.4 : now / 1000;
      const seed = variantSeed % 3;
      const phase = (variantSeed * 1.37);
      ctx.clearRect(0, 0, 24, 24);

      if (theme === 'panel') {
        // Legacy compact panel floors: flat walkable cardboard + blanket + bottle spot (never looks like a blocking box)
        ctx.fillStyle = 'rgba(8, 10, 14, 0.36)';
        ctx.fillRect(1, 14, 22, 8);
        // Flattened corrugated cardboard base
        px(ctx, 2, 15, 20, 6, '#7c5331');
        px(ctx, 3, 15, 18, 1, '#9b6c43');
        px(ctx, 2, 17, 20, 1, '#613f24');
        px(ctx, 11, 15, 2, 6, '#a47e52'); // tape seam
        // Folded blanket edge (variant color)
        const bMain = seed === 0 ? '#6b2f35' : seed === 1 ? '#4a5546' : '#2d4659';
        const bHi = seed === 0 ? '#8c444b' : seed === 1 ? '#64735e' : '#41647d';
        px(ctx, 3, 14, 8, 5, bMain);
        px(ctx, 4, 14, 6, 1, bHi);
        // Low lying bottle/can tucked at back edge
        if (seed === 0) {
          px(ctx, 15, 14, 4, 2, '#1f6a38');
          px(ctx, 18, 14, 2, 1, '#4ade80');
        } else if (seed === 1) {
          px(ctx, 15, 14, 3, 2, '#b91c1c');
          px(ctx, 16, 14, 1, 1, '#f87171');
        } else {
          px(ctx, 14, 14, 4, 2, '#94a3b8');
          px(ctx, 18, 15, 2, 1, '#38bdf8');
        }
        // Subtle pulsing cigarette ember + tiny rising smoke wisp
        const pulse = Math.sin(t * 5 + phase) > 0;
        px(ctx, 19, 19, 2, 1, '#e2e8f0');
        px(ctx, 21, 19, 1, 1, pulse ? '#fb923c' : '#ef4444');
        const sy = 15 - ((Math.floor(t * 3 + phase) % 5));
        const sx = 20 + Math.round(Math.sin(t * 2.2 + phase));
        ctx.fillStyle = `rgba(226, 232, 240, ${0.42 - (15 - sy) * 0.06})`;
        ctx.fillRect(sx, sy, 1, 1);
      } else if (theme === 'urban') {
        // Ground shadow beneath trash pile
        ctx.fillStyle = 'rgba(6, 10, 18, 0.56)';
        ctx.fillRect(3, 18, 18, 4);

        const rustle = Math.sin(t * 2.2 + phase) > 0.85 ? 1 : 0;

        if (seed === 0) {
          // Tied dark garbage bags + crushed cans + buzzing pixel fly
          outlineRect(ctx, 5, 11, 8, 8, '#1e293b', '#090d16', '#475569', '#0f172a');
          px(ctx, 7, 9, 4, 2, '#334155'); // tied knot
          px(ctx, 8, 8, 2, 1, '#64748b');
          // Second bag beside it leaning slightly
          outlineRect(ctx, 12, 13 + rustle, 7, 6, '#1e3a5f', '#090d16', '#60a5fa', '#0f172a');
          px(ctx, 14, 11 + rustle, 3, 2, '#3b82f6');
          // Scattered crushed beer cans & amber glass glint
          outlineRect(ctx, 3, 17, 3, 2, '#dc2626', '#090d16', '#f87171');
          outlineRect(ctx, 17, 17, 4, 2, '#d97706', '#090d16', '#fde047');
          // Warm streetlamp rim specular highlight on bags
          px(ctx, 6, 12, 2, 1, '#ffd479');
          px(ctx, 13, 14 + rustle, 2, 1, '#ffd479');
        } else if (seed === 1) {
          // Soggy cardboard box & overflowing newspapers + bottle
          outlineRect(ctx, 5, 11, 10, 8, '#8b5a2b', '#140c06', '#b8824c', '#5c3a1a');
          px(ctx, 5, 13, 10, 1, '#4a2e14'); // tape seam
          px(ctx, 4, 10, 4, 2, '#a47141'); // open flap
          px(ctx, 11, 10 + rustle, 5, 2, '#a47141'); // fluttering flap
          // Crumpled white newspaper sheet drifting softly
          const drift = Math.round(Math.sin(t * 2.6 + phase));
          px(ctx, 14 + drift, 16, 4, 3, '#cbd5e1');
          px(ctx, 15 + drift, 17, 2, 1, '#475569');
          // Green bottle peeking out
          outlineRect(ctx, 15, 10, 3, 4, '#15803d', '#090d16', '#4ade80');
        } else {
          // Trash sack + flattened carton + flickering cigarette butt ember
          outlineRect(ctx, 7, 12, 9, 7, '#27272a', '#090d16', '#52525b', '#09090b');
          px(ctx, 10, 10, 3, 2, '#3f3f46');
          outlineRect(ctx, 3, 15, 5, 4, '#92400e', '#090d16', '#d97706');
          outlineRect(ctx, 15, 16, 5, 2, '#94a3b8', '#090d16', '#f8fafc');
          // Tiny glowing cigarette butt ember pulsing nearby
          px(ctx, 12, 19, 2, 1, '#f8fafc');
          px(ctx, 14, 19, 1, 1, Math.sin(t * 6 + phase) > 0 ? '#ef4444' : '#f97316');
          // Rim gleam
          px(ctx, 8, 13, 2, 1, '#fde68a');
        }

        // Animated tiny buzzing pixel fly / dust mote orbiting above pile
        const fx = 12 + Math.round(Math.sin(t * 4.4 + phase) * 5.5);
        const fy = 7 + Math.round(Math.cos(t * 6.2 + phase) * 2.2);
        px(ctx, fx, fy, 1, 1, '#fef08a');
        px(ctx, fx + 1, fy, 1, 1, '#334155');
      } else if (theme === 'industrial') {
        // Kőbánya: Weathered beer crates, empty bottles, damp trash sack & curling steam
        ctx.fillStyle = 'rgba(6, 10, 18, 0.58)';
        ctx.fillRect(3, 18, 18, 4);

        if (seed === 0) {
          // Stacked red/brown plastic beer crate with gleaming bottles
          outlineRect(ctx, 5, 12, 11, 7, '#7f1d1d', '#090d16', '#b91c1c', '#450a0a');
          px(ctx, 7, 15, 2, 2, '#090d16');
          px(ctx, 11, 15, 2, 2, '#090d16');
          // Bottle necks sticking up
          px(ctx, 6, 9, 2, 3, '#15803d');
          px(ctx, 9, 10, 2, 2, '#b45309');
          px(ctx, 12, 9, 2, 3, '#15803d');
          px(ctx, 6, 9, 1, 1, '#fde68a');
          // Side damp bag
          outlineRect(ctx, 15, 14, 5, 5, '#1e293b', '#090d16', '#64748b');
        } else if (seed === 1) {
          // Wooden pallet scrap + old dark sack + metal can
          outlineRect(ctx, 4, 15, 14, 4, '#5c3a1a', '#090d16', '#8b5a2b', '#331d0b');
          px(ctx, 7, 15, 1, 4, '#1c1208');
          px(ctx, 13, 15, 1, 4, '#1c1208');
          outlineRect(ctx, 7, 10, 8, 6, '#1f2937', '#090d16', '#475569');
          px(ctx, 9, 11, 2, 1, '#ff9d54'); // orange lantern rim light!
          outlineRect(ctx, 16, 13, 3, 5, '#475569', '#090d16', '#94a3b8');
        } else {
          // Barrels/scrap heap & blue glass
          outlineRect(ctx, 5, 12, 7, 7, '#451a03', '#090d16', '#b45309', '#1c0b01');
          px(ctx, 5, 14, 7, 1, '#64748b');
          px(ctx, 5, 17, 7, 1, '#64748b');
          outlineRect(ctx, 12, 14, 7, 5, '#1e293b', '#090d16', '#475569');
          px(ctx, 14, 15, 2, 1, '#ff9d54');
        }

        // Animated faint rising steam wisp
        for (let i = 0; i < 2; i++) {
          const lift = (t * 4.5 + i * 3 + phase) % 7;
          const sx = 10 + i * 4 + Math.round(Math.sin(t * 2.5 + i) * 1.2);
          ctx.fillStyle = `rgba(203, 213, 225, ${Math.max(0.08, 0.45 - lift / 9)})`;
          ctx.fillRect(sx, Math.round(11 - lift), 2, 2);
        }
      } else if (theme === 'steppe') {
        // Hortobágy: Tall golden-olive swaying meadow grass & reeds!
        ctx.fillStyle = 'rgba(20, 14, 6, 0.36)';
        ctx.fillRect(4, 19, 16, 3);

        const sway = Math.sin(t * 2.7 + phase) * 1.8;
        const blades = [
          { x: 5, h: 10, c: '#4d7c0f', tip: '#bef264' },
          { x: 7, h: 13, c: '#65a30d', tip: '#fde047' },
          { x: 10, h: 11, c: '#3f6212', tip: '#eab308' },
          { x: 12, h: 14, c: '#84cc16', tip: '#fef08a' },
          { x: 15, h: 12, c: '#4d7c0f', tip: '#facc15' },
          { x: 17, h: 9, c: '#365314', tip: '#a3e635' }
        ];
        for (const b of blades) {
          const tipOff = Math.round(sway * (b.h / 12));
          // Dark base stalk
          px(ctx, b.x, 20 - Math.floor(b.h * 0.45), 2, Math.floor(b.h * 0.45), b.c);
          // Mid blade
          px(
            ctx,
            b.x + Math.round(tipOff * 0.45),
            20 - Math.floor(b.h * 0.78),
            2,
            Math.floor(b.h * 0.38),
            b.c
          );
          // Sunlit golden tip
          px(ctx, b.x + tipOff, 20 - b.h, 2, 3, b.tip);
        }
        // Subtle warm golden reed/pollen speck drifting
        const pxX = 11 + Math.round(Math.sin(t * 2.0 + phase) * 6);
        const pxY = 6 + Math.round(Math.cos(t * 2.4 + phase) * 3);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.78)';
        ctx.fillRect(pxX, pxY, 1, 1);
      } else {
        // Mátra–Balaton: Tall moonlit emerald/teal forest grass & tiny glowing mushrooms!
        ctx.fillStyle = 'rgba(4, 10, 20, 0.44)';
        ctx.fillRect(4, 19, 16, 3);

        const sway = Math.sin(t * 2.3 + phase) * 1.5;
        const blades = [
          { x: 4, h: 9, c: '#0f766e', tip: '#5eead4' },
          { x: 7, h: 12, c: '#115e59', tip: '#2dd4bf' },
          { x: 10, h: 13, c: '#15803d', tip: '#6ee7b7' },
          { x: 13, h: 11, c: '#0f766e', tip: '#99f6e4' },
          { x: 16, h: 10, c: '#065f46', tip: '#5eead4' }
        ];
        for (const b of blades) {
          const tipOff = Math.round(sway * (b.h / 12));
          px(ctx, b.x, 20 - Math.floor(b.h * 0.45), 2, Math.floor(b.h * 0.45), b.c);
          px(
            ctx,
            b.x + Math.round(tipOff * 0.45),
            20 - Math.floor(b.h * 0.78),
            2,
            Math.floor(b.h * 0.38),
            b.c
          );
          px(ctx, b.x + tipOff, 20 - b.h, 2, 3, b.tip);
        }

        // Tiny glowing bioluminescent mushroom beside grass on alternating variants
        if (seed !== 1) {
          const glow = Math.sin(t * 3.5 + phase) > 0 ? '#99f6e4' : '#38bdf8';
          px(ctx, 16, 18, 2, 2, '#cbd5e1');
          px(ctx, 15, 16, 4, 2, glow);
        }

        // Orbiting cyan firefly
        const fx = 12 + Math.round(Math.sin(t * 2.1 + phase) * 5.5);
        const fy = 8 + Math.round(Math.cos(t * 2.8 + phase) * 3);
        ctx.fillStyle = `rgba(153, 246, 228, ${0.55 + Math.sin(t * 5 + phase) * 0.4})`;
        ctx.fillRect(fx, fy, 2, 2);
      }

    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [theme, variantSeed]);

  return (
    <canvas
      ref={ref}
      width={24}
      height={24}
      style={{ width: size, height: size }}
      className="pixelated pointer-events-none select-none"
      aria-hidden="true"
    />
  );
};

// Perspective wide walkable Hungarian panelház encounter zone ("csöves-tanya"):
// Full NPC-scale seated & squatting hooded beggar silhouettes (exact 1:1 pixel density
// and #111622 outlines matching HdNpcSprite/HeroCustomSprite) leaning against the back wall
// with faces hidden in deep hood shadow, across 4 distinct postures over flattened cardboard.
export type BeggarSpriteAction =
  | 'idle'
  | 'ambush'
  | 'knockedOut'
  | 'empty_mat'
  | 'startled'
  | 'flee'
  | 'walk_happy'
  | 'befriend_raise'
  | 'befriend_dap'
  | 'befriend_wave';

export function getBeggarPalette(seed: number) {
  const s = Math.abs(seed) % 4;
  if (s === 1) {
    return {
      coatMain: '#465240',
      coatDark: '#2a3327',
      coatRim: '#708066',
      hoodMain: '#322d28',
      hoodDark: '#1d1916',
      hoodRim: '#6b6259',
      blanketMain: '#445042',
      blanketHi: '#5e6d5a'
    };
  }
  if (s === 2) {
    return {
      coatMain: '#233142',
      coatDark: '#141d28',
      coatRim: '#526985',
      hoodMain: '#1b2633',
      hoodDark: '#101720',
      hoodRim: '#4d6580',
      blanketMain: '#243a4d',
      blanketHi: '#385770'
    };
  }
  if (s === 3) {
    return {
      coatMain: '#3b372f',
      coatDark: '#211f1a',
      coatRim: '#696254',
      hoodMain: '#2e2b24',
      hoodDark: '#1a1814',
      hoodRim: '#635c4e',
      blanketMain: '#3d3b32',
      blanketHi: '#575346'
    };
  }
  return {
    coatMain: '#2f363d',
    coatDark: '#1c2026',
    coatRim: '#646e78',
    hoodMain: '#252b31',
    hoodDark: '#161a1f',
    hoodRim: '#5c6670',
    blanketMain: '#5e2930',
    blanketHi: '#7d3b43'
  };
}

export const PanelHangoutZoneSprite: React.FC<{
  variantSeed: number;
  pose?: number;
  ambushActive?: boolean;
  ambushDir?: 'left' | 'right';
  knockedOut?: boolean;
  action?: BeggarSpriteAction;
  actionDir?: 'left' | 'right';
  hideCardboard?: boolean;
}> = ({
  variantSeed,
  pose,
  ambushActive = false,
  ambushDir = 'right',
  knockedOut = false,
  action,
  actionDir = 'right',
  hideCardboard = false
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  const resolvedAction: BeggarSpriteAction = action
    ? action
    : ambushActive
    ? 'ambush'
    : knockedOut
    ? 'empty_mat'
    : 'idle';

  const resolvedDir: 'left' | 'right' = action ? actionDir : ambushDir;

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

    const seed = variantSeed;
    const poseIdx = pose ?? variantSeed;
    const isRun = resolvedAction === 'flee' || resolvedAction === 'walk_happy';
    const isAmbush = resolvedAction === 'ambush';
    const ambushStartMs = performance.now();
    // Pick a single random begging variation (0..4) for the entire interaction
    const ambushVariant = Math.floor(Math.random() * AMBUSH_VARIATION_COUNT);

    const drawFrame = (nowMs: number) => {
      const t = nowMs / 1000;
      const ambushElapsed = isAmbush ? Math.max(0, (nowMs - ambushStartMs) / 1000) : 0;
      const slot = isAmbush
        ? getBeggarAmbushStage(ambushElapsed, ambushVariant)
        : isRun
        ? Math.floor(t * (resolvedAction === 'flee' ? 12 : 9.5)) % 8
        : Math.floor(t * 4.0 + (seed % 7) * 0.3) % 16;
      const tick = Math.floor(t * 4 + (seed % 5)) % 4;
      const key = isAmbush
        ? `beg16|${seed}|ambush|${resolvedDir}|${slot}`
        : `beg16|${seed}|${poseIdx}|${resolvedAction}|${resolvedDir}|${slot}|${tick}|${
            hideCardboard ? 1 : 0
          }`;
      if (!setSpritePoseKey(c, key)) return;
      draw16BitBeggarFrame(
        ctx,
        seed,
        poseIdx,
        resolvedAction,
        resolvedDir,
        t,
        hideCardboard,
        ambushElapsed,
        ambushVariant
      );
      if (resolvedAction !== 'empty_mat') {
        applyCharacterSurfaceFX(ctx, 128, 128, {
          theme: 'panel',
          strength: 0.78,
          isPixelArt: true,
          floorAO: true
        });
      }
    };

    if (prefersReduced || resolvedAction === 'empty_mat') {
      drawFrame(isAmbush ? ambushStartMs + 600 : 400);
      return;
    }

    let rafId = 0;
    let lastDraw = performance.now();
    drawFrame(ambushStartMs);
    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || now - lastDraw < 50) return;
      lastDraw = now;
      drawFrame(now);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [variantSeed, pose, resolvedAction, resolvedDir, hideCardboard]);

  return (
    <canvas
      ref={ref}
      width={128}
      height={128}
      className="h-full w-auto aspect-square pixelated pointer-events-none select-none"
      aria-hidden="true"
    />
  );
};

// Crisp pixel-art dual-arm Bro Fist / Pacsi burst animation rendered right between the hero and beggar on capture!
export const BroFistBurstCanvas: React.FC<{
  heroJacketColor: string;
  heroSkinTone: string;
  beggarPose: number;
  heroOnLeft: boolean;
}> = ({ heroJacketColor, heroSkinTone, beggarPose, heroOnLeft }) => {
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

    const W = 96;
    const H = 64;
    const OUT = '#111622';
    const pal = getBeggarPalette(beggarPose);
    const start = performance.now();

    const drawFistArm = (
      side: 'left' | 'right',
      fistX: number,
      fistY: number,
      sleeve: string,
      skin: string
    ) => {
      if (side === 'left') {
        outlineRect(ctx, 0, fistY + 2, fistX - 7, 10, sleeve, OUT, 'rgba(255,255,255,0.22)', 'rgba(0,0,0,0.32)');
        outlineRect(ctx, fistX - 8, fistY - 1, 10, 15, skin, OUT, 'rgba(255,255,255,0.3)', 'rgba(0,0,0,0.22)');
        // Knuckle ridge pixels
        px(ctx, fistX + 1, fistY + 1, 2, 3, 'rgba(0,0,0,0.26)');
        px(ctx, fistX + 1, fistY + 5, 2, 3, 'rgba(0,0,0,0.26)');
        px(ctx, fistX + 1, fistY + 9, 2, 3, 'rgba(0,0,0,0.26)');
      } else {
        outlineRect(ctx, fistX + 7, fistY + 2, W - (fistX + 7), 10, sleeve, OUT, 'rgba(255,255,255,0.22)', 'rgba(0,0,0,0.32)');
        outlineRect(ctx, fistX - 2, fistY - 1, 10, 15, skin, OUT, 'rgba(255,255,255,0.3)', 'rgba(0,0,0,0.22)');
        px(ctx, fistX - 3, fistY + 1, 2, 3, 'rgba(0,0,0,0.26)');
        px(ctx, fistX - 3, fistY + 5, 2, 3, 'rgba(0,0,0,0.26)');
        px(ctx, fistX - 3, fistY + 9, 2, 3, 'rgba(0,0,0,0.26)');
      }
    };

    let rafId = 0;
    let lastDraw = -9999;
    const render = (now: number) => {
      const elapsed = prefersReduced ? 0.35 : Math.max(0, (now - start) / 1000);
      if (!prefersReduced && elapsed < 1.1) {
        rafId = requestAnimationFrame(render);
      }
      if (!prefersReduced && (document.hidden || (now - lastDraw < 33 && elapsed < 1.05))) return;
      lastDraw = now;
      ctx.clearRect(0, 0, W, H);

      // Phase 0..0.16s: fast punch-in approach
      // Phase 0.16s..: impact ring, starburst sparks, respectful double-bounce shake!
      const approach = Math.min(1, elapsed / 0.16);
      const easeIn = 1 - Math.pow(1 - approach, 3);
      const bounce =
        elapsed > 0.16 && !prefersReduced
          ? Math.sin((elapsed - 0.16) * 26) * Math.max(0, 1 - (elapsed - 0.16) / 0.48) * 3.5
          : 0;
      const offset = Math.round((1 - easeIn) * 28 + Math.max(0, bounce));
      const fy = 26;

      // Golden radial impact glow behind contact point
      if (elapsed >= 0.15) {
        const ie = elapsed - 0.15;
        const ringR = Math.round(6 + ie * 58);
        const alpha = Math.max(0, 1 - ie / 0.62);
        if (alpha > 0.04) {
          ctx.save();
          ctx.strokeStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(W / 2, fy + 6, ringR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = `rgba(254, 249, 195, ${(alpha * 0.65).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(W / 2, fy + 6, Math.max(4, Math.round(14 * alpha)), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      const leftSleeve = heroOnLeft ? heroJacketColor : pal.coatMain;
      const leftSkin = heroOnLeft ? heroSkinTone : '#c7a48a';
      const rightSleeve = heroOnLeft ? pal.coatMain : heroJacketColor;
      const rightSkin = heroOnLeft ? '#c7a48a' : heroSkinTone;

      drawFistArm('left', 44 - offset, fy, leftSleeve, leftSkin);
      drawFistArm('right', 52 + offset, fy, rightSleeve, rightSkin);

      // Explosive pixel star sparks radiating outward after contact
      if (elapsed >= 0.15) {
        const ie = elapsed - 0.15;
        const spAlpha = Math.max(0, 1 - ie / 0.72);
        if (spAlpha > 0.05) {
          const angles = [0, 0.78, 1.57, 2.35, 3.14, 3.92, 4.71, 5.5];
          for (let i = 0; i < angles.length; i++) {
            const ang = angles[i] + 0.2;
            const dist = 8 + ie * (i % 2 === 0 ? 52 : 38);
            const sx = Math.round(W / 2 + Math.cos(ang) * dist);
            const sy = Math.round(fy + 6 + Math.sin(ang) * dist);
            ctx.fillStyle =
              i % 2 === 0
                ? `rgba(253, 224, 71, ${spAlpha.toFixed(2)})`
                : `rgba(255, 255, 255, ${spAlpha.toFixed(2)})`;
            const sz = i % 2 === 0 ? 4 : 3;
            ctx.fillRect(sx - 1, sy - 1, sz, sz);
          }
          // Vertical impact flash streak right along knuckle seam
          if (ie < 0.16) {
            px(ctx, 47, fy - 12, 2, 36, '#fef9c3');
            px(ctx, 45, fy + 5, 6, 2, '#fef9c3');
          }
        }
      }

    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [heroJacketColor, heroSkinTone, beggarPose, heroOnLeft]);

  return (
    <canvas
      ref={ref}
      width={96}
      height={64}
      className="w-24 sm:w-28 h-auto pixelated pointer-events-none select-none"
      aria-hidden="true"
    />
  );
};
