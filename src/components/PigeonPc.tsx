import React from 'react';
import { CREATURES } from '../data/creatures';
import { CreatureInstance } from '../types/game';
import { soundFx } from '../utils/sound';
import { setSpritePoseKey } from '../utils/spriteCache';
import { getEffectiveTcgRarity } from '../data/tcgRarity';
import { CreatureSprite } from './PixelSprites';
import { RaritySymbol } from './RarityBadge';
import { DualTypeBadges } from './TypeBadge';

function drawRect(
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

function fillEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
) {
  ctx.fillStyle = color;
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  for (let y = y0; y <= y1; y++) {
    const dy = (y - cy) / ry;
    if (Math.abs(dy) > 1) continue;
    const span = Math.sqrt(1 - dy * dy) * rx;
    const sx = Math.round(cx - span);
    const ex = Math.round(cx + span);
    if (ex > sx) ctx.fillRect(sx, y, ex - sx, 1);
  }
}

function drawOutlinedEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  outline: string
) {
  fillEllipse(ctx, cx, cy, rx + 1, ry + 1, outline);
  fillEllipse(ctx, cx, cy, rx, ry, fill);
}

/**
 * Hand-crafted 64x64 16-bit pixel-art Budapest carrier pigeon ("Postagalamb")
 * with shaded slate-blue plumage, iridescent neck sheen, dual dark wing bars,
 * pink feet, and a glinting red-and-gold message capsule ring.
 *
 * When `mode === 'perched'`, automatically cycles through 3 distinct idle animations:
 *  1) look_around  — calm breathing, glancing/tilting head, blinking, neck shimmer
 *  2) preen_ruffle — dips head to preen wing feathers, then puffs & ruffles wings (with floating down-feathers)
 *  3) peck_coo     — pecks windowsill twice, puffs throat proudly to coo (with tiny sound rings), glints leg ring
 */
export const PigeonPixelSprite: React.FC<{
  mode?: 'flying' | 'perched' | 'startled';
  size?: number;
  flipX?: boolean;
  className?: string;
}> = ({ mode = 'perched', size = 68, flipX = false, className = '' }) => {
  const ref = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const OUT = '#101521';
    const DEEP = '#283246';
    const DARK = '#425068';
    const MID = '#667895';
    const LIGHT = '#8fa0b8';
    const PALE = '#bac8da';
    const SPEC = '#e4edf7';
    const BAR = '#1b2434';
    const EDGE_LT = 'rgba(226, 238, 255, 0.26)';

    const TEAL_DK = '#0f6d66';
    const TEAL = '#14b8a6';
    const TEAL_LT = '#5eead4';
    const PURP_DK = '#5b21b6';
    const PURP = '#a855f7';
    const PURP_LT = '#e879f9';

    const FOOT_DK = '#9a364d';
    const FOOT = '#df6a83';
    const FOOT_LT = '#f7a5b6';
    const RING_DK = '#b45309';
    const RING_GOLD = '#fde047';
    const RING_RED = '#dc2626';
    const RING_RED_LT = '#fca5a5';

    const drawPixelEye = (ex: number, ey: number, blink: boolean, wide: boolean) => {
      if (blink) {
        drawRect(ctx, ex - 1, ey, 4, 1, OUT);
        drawRect(ctx, ex, ey + 1, 2, 1, DARK);
        return;
      }
      if (wide) {
        drawRect(ctx, ex - 2, ey - 2, 5, 5, OUT);
        drawRect(ctx, ex - 1, ey - 1, 3, 3, '#fb923c');
        drawRect(ctx, ex - 1, ey - 1, 2, 1, '#fed7aa');
        drawRect(ctx, ex, ey, 1, 1, OUT);
        drawRect(ctx, ex - 1, ey - 1, 1, 1, '#ffffff');
      } else {
        drawRect(ctx, ex - 1, ey - 2, 4, 4, OUT);
        drawRect(ctx, ex - 1, ey - 1, 3, 2, '#f97316');
        drawRect(ctx, ex, ey - 1, 2, 1, '#fdba74');
        drawRect(ctx, ex, ey, 2, 1, OUT);
        drawRect(ctx, ex, ey - 1, 1, 1, '#ffffff');
      }
    };

    const drawFootWithRing = (
      fx: number,
      fy: number,
      liftY: number,
      isFront: boolean,
      ringGlint: boolean
    ) => {
      const y = Math.round(fy - liftY);
      // Shank
      drawRect(ctx, fx - 1, y - 6, 3, 6, isFront ? FOOT : FOOT_DK);
      drawRect(ctx, fx, y - 6, 1, 5, isFront ? FOOT_LT : FOOT);
      // Back toe + 2 front splayed toes + claws
      drawRect(ctx, fx - 4, y, 3, 2, isFront ? FOOT : FOOT_DK);
      drawRect(ctx, fx - 5, y + 1, 1, 1, OUT);
      drawRect(ctx, fx + 1, y, 5, 2, isFront ? FOOT : FOOT_DK);
      drawRect(ctx, fx + 2, y, 3, 1, isFront ? FOOT_LT : FOOT);
      drawRect(ctx, fx + 6, y + 1, 1, 1, OUT);
      drawRect(ctx, fx + 1, y + 1, 3, 1, isFront ? FOOT_DK : '#6f2235');

      // Carrier message ring & crimson tube on the front ankle
      if (isFront) {
        drawRect(ctx, fx - 2, y - 5, 5, 4, OUT);
        drawRect(ctx, fx - 1, y - 4, 3, 2, ringGlint ? '#fef08a' : RING_GOLD);
        drawRect(ctx, fx - 1, y - 2, 3, 1, RING_DK);
        // Tiny red scroll capsule hanging on right side
        drawRect(ctx, fx + 2, y - 6, 3, 5, OUT);
        drawRect(ctx, fx + 3, y - 5, 1, 3, ringGlint ? RING_RED_LT : RING_RED);
        if (ringGlint) {
          drawRect(ctx, fx + 4, y - 7, 1, 1, '#ffffff');
          drawRect(ctx, fx + 3, y - 6, 1, 1, '#fef9c3');
        }
      }
    };

    const drawTail = (tx: number, ty: number, angleDrop: number, fan: number) => {
      const d = Math.round(angleDrop);
      // Outer tail silhouette
      for (let i = 0; i < 16; i++) {
        const py = ty + Math.round((i / 16) * (5 + d));
        const px = tx - i;
        const thick = 4 + Math.round((i / 16) * (2 + fan));
        drawRect(ctx, px - 1, py - 1, 3, thick + 2, OUT);
      }
      // Layered feathers
      for (let i = 0; i < 16; i++) {
        const py = ty + Math.round((i / 16) * (5 + d));
        const px = tx - i;
        const thick = 4 + Math.round((i / 16) * (2 + fan));
        const isTip = i >= 12;
        const col = isTip ? BAR : i % 3 === 0 ? DARK : MID;
        drawRect(ctx, px, py, 2, thick, col);
        if (i < 13) drawRect(ctx, px, py, 1, 1, LIGHT);
      }
    };

    const drawFoldedWing = (wx: number, wy: number, liftY: number, shake: number) => {
      const y = Math.round(wy - liftY);
      const sx = Math.round(shake);
      // Main rounded folded wing body
      drawOutlinedEllipse(ctx, wx + sx, y, 13, 8, MID, OUT);
      // Shoulder covert highlight
      fillEllipse(ctx, wx + 4 + sx, y - 2, 8, 5, LIGHT);
      fillEllipse(ctx, wx + 5 + sx, y - 4, 5, 2, PALE);
      // Underside shade
      fillEllipse(ctx, wx - 2 + sx, y + 4, 10, 3, DARK);
      // Iconic twin dark rock-dove wing bars!
      drawRect(ctx, wx - 4 + sx, y - 2, 3, 8, BAR);
      drawRect(ctx, wx - 3 + sx, y - 1, 2, 6, DEEP);
      drawRect(ctx, wx - 1 + sx, y - 1, 1, 6, PALE);
      drawRect(ctx, wx + 2 + sx, y - 1, 3, 7, BAR);
      drawRect(ctx, wx + 3 + sx, y, 1, 5, DEEP);
      // Swept tapering primary wingtips extending back toward tail
      for (let i = 0; i < 9; i++) {
        drawRect(ctx, wx - 10 - i + sx, y + 1 + Math.round(i * 0.45), 3, 4 - Math.floor(i / 4), OUT);
      }
      for (let i = 0; i < 8; i++) {
        drawRect(ctx, wx - 9 - i + sx, y + 2 + Math.round(i * 0.45), 2, 3 - Math.floor(i / 4), i > 4 ? BAR : DARK);
      }
      // Subtle scalloped covert highlights
      drawRect(ctx, wx + 5 + sx, y - 3, 2, 1, SPEC);
      drawRect(ctx, wx + 8 + sx, y - 1, 1, 2, SPEC);
    };

    const drawFeatherPuff = (fx: number, fy: number, alpha: number) => {
      if (alpha <= 0.05) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      drawRect(ctx, fx, fy, 4, 2, SPEC);
      drawRect(ctx, fx + 1, fy - 1, 2, 1, PALE);
      drawRect(ctx, fx + 2, fy + 1, 2, 1, LIGHT);
      ctx.restore();
    };

    let rafId = 0;
    let lastDraw = -9999;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || now - lastDraw < 50) return;
      lastDraw = now;
      const t = now / 1000;
      const poseRate = mode === 'perched' ? 10 : 20;
      setSpritePoseKey(c, `pigeon:${mode}:${flipX ? 'L' : 'R'}:${Math.floor(t * poseRate)}`);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, 64, 64);
      if (flipX) {
        ctx.translate(64, 0);
        ctx.scale(-1, 1);
      }

      if (mode === 'flying') {
        const cycle = t * 18;
        const flap = Math.sin(cycle);
        const bob = Math.round(Math.sin(cycle) * 2.2);

        // Swept tail fan behind torso
        drawTail(20, 32 + bob, 1, 3);

        // Back wing behind body
        const wingYBack = flap > 0 ? 18 + bob : 38 + bob;
        ctx.save();
        for (let i = 0; i < 14; i++) {
          const px = 26 + Math.round(i * 0.4);
          const py = flap > 0 ? wingYBack + i : wingYBack - i;
          drawRect(ctx, px - 1, py - 1, 14 - Math.floor(i * 0.6), 3, OUT);
          drawRect(ctx, px, py, 12 - Math.floor(i * 0.6), 2, i < 5 ? LIGHT : DARK);
        }
        ctx.restore();

        // Sleek aerodynamic body
        drawOutlinedEllipse(ctx, 32, 33 + bob, 14, 8, MID, OUT);
        fillEllipse(ctx, 34, 31 + bob, 10, 5, LIGHT);
        fillEllipse(ctx, 35, 36 + bob, 10, 3, DARK);
        fillEllipse(ctx, 36, 30 + bob, 6, 2, PALE);

        // Iridescent neck band
        drawOutlinedEllipse(ctx, 43, 29 + bob, 6, 5, TEAL, OUT);
        fillEllipse(ctx, 43, 30 + bob, 5, 3, PURP);
        drawRect(ctx, 42, 27 + bob, 3, 2, TEAL_LT);

        // Head & sharp profile
        drawOutlinedEllipse(ctx, 48, 25 + bob, 6, 5, PALE, OUT);
        fillEllipse(ctx, 49, 23 + bob, 4, 2, SPEC);
        drawPixelEye(50, 24 + bob, false, false);
        // Cere & beak
        drawRect(ctx, 53, 24 + bob, 2, 2, '#f1f5f9');
        drawRect(ctx, 54, 25 + bob, 5, 2, OUT);
        drawRect(ctx, 54, 25 + bob, 4, 1, '#f59e0b');
        drawRect(ctx, 55, 26 + bob, 2, 1, '#92400e');

        // Front main wing sweeping dynamically up/down
        const up = flap >= 0;
        const baseY = 30 + bob;
        for (let i = 0; i < 18; i++) {
          const prog = i / 18;
          const py = up
            ? Math.round(baseY - i * 1.15)
            : Math.round(baseY + i * 1.05);
          const wLen = Math.round(18 - prog * 10);
          const px = Math.round(25 - prog * 9);
          drawRect(ctx, px - 1, py - 1, wLen + 2, 4, OUT);
        }
        for (let i = 0; i < 18; i++) {
          const prog = i / 18;
          const py = up
            ? Math.round(baseY - i * 1.15)
            : Math.round(baseY + i * 1.05);
          const wLen = Math.round(18 - prog * 10);
          const px = Math.round(25 - prog * 9);
          const featherCol =
            i === 6 || i === 10
              ? BAR
              : i > 13
              ? DARK
              : i < 5
              ? PALE
              : LIGHT;
          drawRect(ctx, px, py, wLen, 2, featherCol);
        }

        // Tucked feet + glinting gold/red ring
        drawRect(ctx, 25, 41 + bob, 4, 2, FOOT_DK);
        drawRect(ctx, 27, 40 + bob, 4, 3, OUT);
        drawRect(ctx, 28, 41 + bob, 2, 1, RING_GOLD);
        drawRect(ctx, 29, 42 + bob, 1, 1, RING_RED);
      } else if (mode === 'startled') {
        const jolt = Math.round(Math.sin(t * 28) * 1.4);
        const hop = Math.round(Math.abs(Math.sin(t * 14)) * 3.5);

        // Shadow on windowsill
        fillEllipse(ctx, 32, 56, 13, 3, 'rgba(0,0,0,0.42)');

        // Raised frantic wings
        for (let s = -1; s <= 1; s += 2) {
          for (let i = 0; i < 14; i++) {
            const px = 30 + s * (7 + i);
            const py = 27 - hop - Math.round(i * 0.9) + (s === -1 ? jolt : -jolt);
            drawRect(ctx, px - 2, py - 2, 6, 5, OUT);
          }
          for (let i = 0; i < 14; i++) {
            const px = 30 + s * (7 + i);
            const py = 27 - hop - Math.round(i * 0.9) + (s === -1 ? jolt : -jolt);
            drawRect(ctx, px - 1, py - 1, 4, 3, i % 4 === 0 ? BAR : i < 5 ? PALE : MID);
          }
        }

        drawTail(22, 41 - hop, 3, 2);
        drawFootWithRing(27, 55, hop * 0.6, false, false);
        drawFootWithRing(35, 55, hop * 0.6, true, true);

        // Puffed body
        drawOutlinedEllipse(ctx, 32, 36 - hop, 13, 12, MID, OUT);
        fillEllipse(ctx, 35, 34 - hop, 9, 8, LIGHT);
        fillEllipse(ctx, 37, 31 - hop, 5, 4, PALE);
        fillEllipse(ctx, 29, 43 - hop, 9, 4, DARK);

        // Iridescent ruffled neck
        drawOutlinedEllipse(ctx, 36, 23 - hop, 7, 6, TEAL, OUT);
        fillEllipse(ctx, 36, 25 - hop, 6, 3, PURP);
        drawRect(ctx, 34, 21 - hop, 4, 2, TEAL_LT);

        // Wide startled head
        drawOutlinedEllipse(ctx, 38, 15 - hop, 7, 6, PALE, OUT);
        fillEllipse(ctx, 39, 12 - hop, 4, 2, SPEC);
        drawPixelEye(41, 14 - hop, false, true);
        drawRect(ctx, 44, 15 - hop, 2, 2, '#f1f5f9');
        drawRect(ctx, 45, 16 - hop, 5, 3, OUT);
        drawRect(ctx, 45, 16 - hop, 4, 1, '#f59e0b');
        drawRect(ctx, 45, 18 - hop, 3, 1, '#b45309');

        // Loose floating feathers
        drawFeatherPuff(16 + Math.sin(t * 7) * 2, 22 - ((t * 10) % 10), 0.9);
        drawFeatherPuff(49 + Math.cos(t * 6) * 2, 24 - ((t * 9 + 4) % 10), 0.85);

        // Crisp comic exclamation mark
        drawRect(ctx, 46, 3 - hop, 4, 7, OUT);
        drawRect(ctx, 47, 4 - hop, 2, 5, RING_GOLD);
        drawRect(ctx, 46, 11 - hop, 4, 3, OUT);
        drawRect(ctx, 47, 12 - hop, 2, 1, RING_RED);
      } else {
        // === PERCHED: 3 DISTINCT CYCLING IDLE ANIMATIONS (12s loop) ===
        const cycle = t % 12;
        const animIndex = cycle < 4.2 ? 0 : cycle < 8.0 ? 1 : 2;
        const localT = animIndex === 0 ? cycle : animIndex === 1 ? cycle - 4.2 : cycle - 8.0;

        // Soft contact shadow on windowsill
        fillEllipse(ctx, 31, 56, 15, 3, 'rgba(0,0,0,0.44)');
        fillEllipse(ctx, 32, 56, 10, 2, 'rgba(0,0,0,0.28)');

        let breathY = Math.sin(t * 2.3) * 0.7;
        let headX = 37;
        let headY = 17;
        let headTurn = 0; // -1 = glancing slightly back, 0 = right, +1 = forward alert
        let beakOpen = false;
        let wingLift = 0;
        let wingShake = 0;
        let frontFootLift = 0;
        let neckPuff = 0;
        let tailDrop = 1;
        let tailFan = 0;
        let ringGlint = false;
        let blink = false;
        let showCoo = false;
        let cooProgress = 0;
        let featherPuffAge = -1;

        if (animIndex === 0) {
          // IDLE 1: Calm breathing, head glance/bob & iridescent blink
          headY = 17 + breathY;
          if (localT > 0.7 && localT < 1.9) {
            headTurn = -1;
            headX = 35;
            headY += 1;
          } else if (localT > 2.4 && localT < 3.5) {
            headTurn = 1;
            headX = 39;
            headY -= 1;
          }
          blink = (localT > 1.95 && localT < 2.12) || (localT > 3.7 && localT < 3.85);
          ringGlint = localT > 2.7 && localT < 3.4;
        } else if (animIndex === 1) {
          // IDLE 2: Preening folded wing feathers + brisk wing ruffle & drifting down-feathers
          if (localT < 1.9) {
            const p = Math.sin((localT / 1.9) * Math.PI);
            headX = 37 - p * 9;
            headY = 17 + p * 12 + Math.sin(localT * 14) * 1.1;
            headTurn = -1;
            wingLift = p * 2.2;
            tailFan = p * 1.5;
            blink = true;
          } else if (localT >= 1.9 && localT < 2.8) {
            // Quick wing ruffle / chest shake!
            const shakeP = (localT - 1.9) / 0.9;
            wingShake = Math.sin(shakeP * Math.PI * 10) * 2.2 * (1 - shakeP * 0.4);
            wingLift = Math.sin(shakeP * Math.PI) * 3;
            neckPuff = Math.sin(shakeP * Math.PI) * 2;
            tailFan = Math.sin(shakeP * Math.PI) * 2;
            featherPuffAge = localT - 1.9;
          } else {
            // Settle neatly back into calm posture
            featherPuffAge = localT - 1.9;
            ringGlint = localT > 3.0 && localT < 3.6;
          }
        } else {
          // IDLE 3: Two windowsill pecks + proud puffed coo + banded leg glint!
          if (localT < 1.5) {
            // Double peck down to glass crumbs on windowsill
            const peckWave =
              localT < 0.72
                ? Math.sin((localT / 0.72) * Math.PI)
                : localT > 0.78 && localT < 1.45
                ? Math.sin(((localT - 0.78) / 0.67) * Math.PI)
                : 0;
            headX = 37 + peckWave * 8;
            headY = 17 + peckWave * 24;
            tailDrop = 1 - peckWave * 4;
            breathY = peckWave * 2;
          } else if (localT >= 1.65 && localT < 3.15) {
            // Proud puffed throat coo + raised banded leg glint!
            const cooP = Math.sin(((localT - 1.65) / 1.5) * Math.PI);
            neckPuff = cooP * 3.2;
            headY = 16 - cooP * 1.6;
            beakOpen = localT > 1.85 && localT < 2.65;
            frontFootLift = Math.max(0, Math.sin(((localT - 2.0) / 1.0) * Math.PI) * 4);
            ringGlint = localT > 1.9 && localT < 3.15;
            showCoo = true;
            cooProgress = (localT - 1.65) / 1.5;
          } else {
            blink = localT > 3.55 && localT < 3.72;
          }
        }

        const bodyY = Math.round(37 + breathY * 0.6);

        // Tail behind body
        drawTail(22, bodyY + 3, tailDrop, tailFan);

        // Back leg & Front leg (with gold/red carrier message capsule!)
        drawFootWithRing(27, 55, 0, false, false);
        drawFootWithRing(35, 55, frontFootLift, true, ringGlint);

        // Plump sculpted 16-bit torso
        drawOutlinedEllipse(ctx, 31, bodyY, 13, 11 + neckPuff * 0.25, MID, OUT);
        // Deep lower belly shadow
        fillEllipse(ctx, 29, bodyY + 6, 11, 5, DARK);
        fillEllipse(ctx, 28, bodyY + 8, 8, 3, DEEP);
        // Lit breast & rounded chest
        fillEllipse(ctx, 35, bodyY - 1, 9 + neckPuff * 0.45, 8 + neckPuff * 0.35, LIGHT);
        fillEllipse(ctx, 38, bodyY - 3, 5 + neckPuff * 0.35, 5 + neckPuff * 0.25, PALE);
        // Subtle neutral edge highlight along chest contour (dynamic lights provide real rim tint)
        drawRect(ctx, 42 + Math.round(neckPuff * 0.4), bodyY - 6, 1, 7, EDGE_LT);

        // Folded wing on side (distinct dual black bars!)
        drawFoldedWing(26, bodyY - 1, wingLift, wingShake);

        // Sleek arched iridescent neck connecting torso to head
        const neckX = Math.round((35 + headX) * 0.5);
        const neckY = Math.round((27 + headY) * 0.5 + 2);
        const shimmer = Math.sin(t * 3.6);
        drawOutlinedEllipse(ctx, neckX, neckY, 6 + neckPuff * 0.65, 6 + neckPuff * 0.3, TEAL_DK, OUT);
        fillEllipse(ctx, neckX + 1, neckY - 1, 5 + neckPuff * 0.5, 4, shimmer > 0.2 ? TEAL_LT : TEAL);
        fillEllipse(ctx, neckX, neckY + 2, 5 + neckPuff * 0.5, 2.5, shimmer < -0.2 ? PURP_LT : PURP);
        fillEllipse(ctx, neckX - 2, neckY + 3, 3, 2, PURP_DK);

        // Sculpted pigeon head
        const hx = Math.round(headX);
        const hy = Math.round(headY);
        drawOutlinedEllipse(ctx, hx, hy, 7, 6, PALE, OUT);
        fillEllipse(ctx, hx - 2, hy + 2, 4, 3, LIGHT);
        fillEllipse(ctx, hx + 1, hy - 3, 4, 2, SPEC);
        drawRect(ctx, hx + 5, hy - 2, 1, 4, EDGE_LT);

        // Face, eye, cere & beak (mirrored subtly when glancing left during Idle 1/2)
        if (headTurn === -1) {
          drawPixelEye(hx - 2, hy, blink, false);
          drawRect(ctx, hx - 8, hy, 2, 2, '#e2e8f0');
          drawRect(ctx, hx - 12, hy + 1, 5, 2, OUT);
          drawRect(ctx, hx - 11, hy + 1, 4, 1, '#f59e0b');
        } else {
          drawPixelEye(hx + 2, hy, blink, false);
          // Pale cere bump at base of beak
          drawRect(ctx, hx + 6, hy, 2, 2, '#f1f5f9');
          drawRect(ctx, hx + 6, hy + 1, 2, 1, '#cbd5e1');
          // Tapered hooked beak (opens briefly during coo!)
          drawRect(ctx, hx + 7, hy + 1, 6, 2, OUT);
          drawRect(ctx, hx + 7, hy + 1, 5, 1, '#f59e0b');
          drawRect(ctx, hx + 11, hy + 2, 1, 1, '#b45309');
          if (beakOpen) {
            drawRect(ctx, hx + 7, hy + 4, 4, 2, OUT);
            drawRect(ctx, hx + 7, hy + 4, 3, 1, '#fbbf24');
          }
        }

        // Drifting down-feathers during Idle 2 (preen & wing ruffle)
        if (featherPuffAge >= 0 && featherPuffAge < 1.9) {
          const p = featherPuffAge / 1.9;
          drawFeatherPuff(
            18 - p * 8 + Math.sin(p * 8) * 2,
            26 + p * 18,
            1 - p
          );
          drawFeatherPuff(
            30 + p * 6 + Math.cos(p * 7) * 2,
            22 + p * 22,
            Math.max(0, 0.9 - p * 1.1)
          );
        }

        // Tiny rising pixel coo rings & musical spark during Idle 3
        if (showCoo && cooProgress > 0.08 && cooProgress < 0.95) {
          const alpha = Math.sin(cooProgress * Math.PI);
          ctx.save();
          ctx.globalAlpha = alpha * 0.9;
          const ry = Math.round(hy - 4 - cooProgress * 11);
          const rx = Math.round(hx + 11 + cooProgress * 5);
          // Delicate pixel note / coo puff
          drawRect(ctx, rx, ry, 2, 2, '#e0f2fe');
          drawRect(ctx, rx + 2, ry - 4, 1, 5, '#bae6fd');
          drawRect(ctx, rx + 2, ry - 4, 3, 1, '#bae6fd');
          drawRect(ctx, rx - 3, ry + 3, 2, 1, 'rgba(224,242,254,0.8)');
          ctx.restore();
        }
      }

    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [mode, flipX]);

  return (
    <canvas
      ref={ref}
      width={64}
      height={64}
      style={{ width: size, height: size }}
      className={`pixelated select-none ${className}`}
      aria-label="Postagalamb"
    />
  );
};

const PANE_W = 106;
const PANE_H = 241;

// Asymmetric jagged pigeon-sized hole punched through the middle glass pane
const HOLE_POLY: [number, number][] = [
  [18, 124],
  [27, 108],
  [41, 101],
  [49, 89],
  [65, 96],
  [79, 91],
  [85, 112],
  [89, 131],
  [77, 148],
  [69, 169],
  [50, 161],
  [36, 171],
  [24, 152],
  [27, 136]
];

const HOLE_CLIP_PATH = `polygon(${HOLE_POLY.map(
  ([x, y]) => `${((x / PANE_W) * 100).toFixed(2)}% ${((y / PANE_H) * 100).toFixed(2)}%`
).join(', ')})`;

function pointInPoly(px: number, py: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const hit = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (hit) inside = !inside;
  }
  return inside;
}

function drawPixelLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  thickness = 1,
  skipInsideHole = false
) {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;

  ctx.fillStyle = color;
  for (;;) {
    if (!skipInsideHole || !pointInPoly(ix0 + 0.5, iy0 + 0.5, HOLE_POLY)) {
      ctx.fillRect(ix0, iy0, thickness, thickness);
    }
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = err * 2;
    if (e2 > -dy) {
      err -= dy;
      ix0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

function drawPixelPolyLines(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  color: string,
  thickness = 1,
  closed = false,
  skipInsideHole = false
) {
  for (let i = 0; i < pts.length - 1; i++) {
    drawPixelLine(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], color, thickness, skipInsideHole);
  }
  if (closed && pts.length > 2) {
    drawPixelLine(
      ctx,
      pts[pts.length - 1][0],
      pts[pts.length - 1][1],
      pts[0][0],
      pts[0][1],
      color,
      thickness,
      skipInsideHole
    );
  }
}

function fillPixelTri(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  color: string
) {
  const minX = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
  const maxX = Math.min(ctx.canvas.width - 1, Math.ceil(Math.max(ax, bx, cx)));
  const minY = Math.max(0, Math.floor(Math.min(ay, by, cy)));
  const maxY = Math.min(ctx.canvas.height - 1, Math.ceil(Math.max(ay, by, cy)));
  const denom = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
  if (Math.abs(denom) < 0.001) return;

  ctx.fillStyle = color;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const u = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / denom;
      const v = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / denom;
      const w = 1 - u - v;
      if (u >= 0 && v >= 0 && w >= 0) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

function fillPixelPoly(
  ctx: CanvasRenderingContext2D,
  poly: [number, number][],
  color: string
) {
  let minX = PANE_W;
  let maxX = 0;
  let minY = PANE_H;
  let maxY = 0;
  for (const [x, y] of poly) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  ctx.fillStyle = color;
  for (let y = Math.max(0, Math.floor(minY)); y <= Math.min(PANE_H - 1, Math.ceil(maxY)); y++) {
    for (let x = Math.max(0, Math.floor(minX)); x <= Math.min(PANE_W - 1, Math.ceil(maxX)); x++) {
      if (pointInPoly(x + 0.5, y + 0.5, poly)) ctx.fillRect(x, y, 1, 1);
    }
  }
}

/**
 * Pixel-aligned 16-bit shattered glass pane (no cobweb rings!).
 * Uses faceted broken glass slabs with shifted sheen angles, thick icy-cyan cut edges,
 * crystal-clear open breach, and a few asymmetric corner fractures.
 */
export const BrokenWindowPaneOverlay: React.FC = () => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, PANE_W, PANE_H);

    // 1) Large cracked glass slabs still clinging around the hole, each catching light differently!
    const slabs: { poly: [number, number][]; tint: string; stripeOffset: number; stripeAlpha: number }[] = [
      // Top-left large tilted glass slab
      {
        poly: [[0, 0], [52, 0], [49, 89], [41, 101], [27, 108], [18, 124], [0, 114]],
        tint: 'rgba(186, 224, 248, 0.14)',
        stripeOffset: 24,
        stripeAlpha: 0.22
      },
      // Top-right bright slab tilted opposite way
      {
        poly: [[52, 0], [106, 0], [106, 86], [79, 91], [65, 96], [49, 89]],
        tint: 'rgba(224, 242, 254, 0.20)',
        stripeOffset: 68,
        stripeAlpha: 0.28
      },
      // Right narrow jagged shard slab
      {
        poly: [[106, 86], [106, 178], [77, 148], [89, 131], [85, 112], [79, 91]],
        tint: 'rgba(125, 200, 240, 0.18)',
        stripeOffset: 10,
        stripeAlpha: 0.20
      },
      // Bottom-left hanging sharp pane
      {
        poly: [[0, 114], [18, 124], [27, 136], [24, 152], [36, 171], [22, 241], [0, 241]],
        tint: 'rgba(155, 210, 242, 0.16)',
        stripeOffset: 42,
        stripeAlpha: 0.24
      },
      // Bottom-center cracked slab
      {
        poly: [[36, 171], [50, 161], [69, 169], [86, 241], [22, 241]],
        tint: 'rgba(205, 232, 250, 0.12)',
        stripeOffset: 16,
        stripeAlpha: 0.16
      },
      // Bottom-right bright angled piece
      {
        poly: [[77, 148], [106, 178], [106, 241], [86, 241], [69, 169]],
        tint: 'rgba(224, 242, 254, 0.19)',
        stripeOffset: 54,
        stripeAlpha: 0.26
      }
    ];

    for (const s of slabs) {
      fillPixelPoly(ctx, s.poly, s.tint);
      // Offset glossy diagonal window glare inside each individual slab (classic 16-bit glass tell!)
      ctx.fillStyle = `rgba(240, 249, 255, ${s.stripeAlpha.toFixed(2)})`;
      for (let y = 0; y < PANE_H; y++) {
        for (let x = 0; x < PANE_W; x++) {
          const band = (x + Math.floor(y * 0.55) + s.stripeOffset) % 92;
          if (band >= 0 && band < 10 && pointInPoly(x + 0.5, y + 0.5, s.poly)) {
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }

    // 2) Only 5 bold, asymmetric stress cracks separating the glass slabs (no spiderweb rings!)
    const seamCracks: [number, number][][] = [
      [[49, 89], [52, 46], [52, 0]],
      [[79, 91], [94, 88], [106, 86]],
      [[77, 148], [93, 165], [106, 178]],
      [[69, 169], [77, 204], [86, 241]],
      [[36, 171], [29, 206], [22, 241]],
      [[18, 124], [8, 119], [0, 114]]
    ];

    for (const seg of seamCracks) {
      // Subtle cyan glass-thickness shadow beside each crack
      drawPixelPolyLines(
        ctx,
        seg.map(([x, y]) => [x + 1, y + 1] as [number, number]),
        'rgba(14, 116, 144, 0.42)',
        1,
        false,
        true
      );
      // Crisp bright icy crack line
      drawPixelPolyLines(ctx, seg, 'rgba(224, 242, 254, 0.88)', 1, false, true);
    }

    // Two tiny natural edge chips / short stress ticks (not symmetrical!)
    drawPixelLine(ctx, 52, 46, 38, 30, 'rgba(224, 242, 254, 0.65)', 1, true);
    drawPixelLine(ctx, 29, 206, 13, 214, 'rgba(224, 242, 254, 0.62)', 1, true);
    drawPixelLine(ctx, 93, 165, 102, 148, 'rgba(186, 230, 253, 0.60)', 1, true);

    // 3) Chunky jewel-like 16-bit glass edge thickness & inward sharp teeth around the open hole
    const edgeShards: {
      tri: [number, number, number, number, number, number];
      hi: [number, number, number, number];
    }[] = [
      // Top hanging fang
      { tri: [49, 89, 57, 109, 65, 96], hi: [49, 89, 57, 109] },
      // Right jagged shard pointing left
      { tri: [85, 112, 72, 119, 89, 131], hi: [85, 112, 72, 119] },
      // Left sharp tooth
      { tri: [18, 124, 34, 129, 27, 136], hi: [18, 124, 34, 129] },
      // Bottom upward glass spike
      { tri: [50, 161, 56, 146, 69, 169], hi: [50, 161, 56, 146] }
    ];

    for (const e of edgeShards) {
      const [ax, ay, bx, by, cx, cy] = e.tri;
      fillPixelTri(ctx, ax, ay, bx, by, cx, cy, 'rgba(125, 211, 252, 0.42)');
      drawPixelLine(ctx, ax, ay, bx, by, 'rgba(240, 249, 255, 0.95)', 1, false);
      drawPixelLine(ctx, bx, by, cx, cy, 'rgba(56, 189, 248, 0.85)', 1, false);
      drawRect(ctx, bx, by, 1, 1, '#ffffff');
    }

    // Thick 2-tone crystal bevel rim framing the completely open hole (outer edge tinted cyan-teal, inner edge pure white)
    drawPixelPolyLines(
      ctx,
      HOLE_POLY.map(([x, y]) => [x + 1, y + 1] as [number, number]),
      'rgba(14, 165, 233, 0.65)',
      1,
      true,
      true
    );
    drawPixelPolyLines(
      ctx,
      HOLE_POLY,
      '#e0f2fe',
      1,
      true,
      false
    );
    // Razor-sharp white sparkle pixels on the broken rim corners
    for (const [vx, vy] of [
      [49, 89],
      [79, 91],
      [89, 131],
      [69, 169],
      [36, 171],
      [18, 124],
      [57, 109],
      [56, 146]
    ]) {
      drawRect(ctx, vx, vy, 2, 1, '#ffffff');
      drawRect(ctx, vx, vy - 1, 1, 1, '#e0f2fe');
    }

    // 4) Chunky 16-bit glass shards + tiny feather scattered on the bottom windowsill
    const crumbs: [number, number, number, number, number, number][] = [
      [8, 239, 15, 230, 23, 239],
      [25, 239, 29, 234, 34, 239],
      [44, 239, 51, 229, 58, 239],
      [60, 239, 64, 234, 69, 239],
      [73, 239, 80, 228, 88, 239],
      [90, 239, 95, 233, 100, 239]
    ];
    for (const [ax, ay, bx, by, cx, cy] of crumbs) {
      drawRect(ctx, ax + 1, ay + 1, Math.max(2, cx - ax), 1, 'rgba(10, 18, 32, 0.45)');
      fillPixelTri(ctx, ax, ay, bx, by, cx, cy, 'rgba(125, 211, 252, 0.65)');
      drawPixelLine(ctx, ax, ay, bx, by, '#ffffff', 1, false);
      drawPixelLine(ctx, bx, by, cx, cy, 'rgba(186, 230, 253, 0.85)', 1, false);
      drawRect(ctx, bx, by, 1, 1, '#ffffff');
    }
    // Stray pigeon feather resting beside left shard
    drawRect(ctx, 35, 236, 7, 2, '#64748b');
    drawRect(ctx, 37, 235, 5, 1, '#cbd5e1');
    drawRect(ctx, 41, 236, 2, 1, '#f8fafc');
    drawRect(ctx, 34, 237, 2, 1, '#334155');
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute z-[12] pointer-events-none"
      style={{
        left: `${(870 / 1376) * 100}%`,
        top: `${(135 / 768) * 100}%`,
        width: `${(PANE_W / 1376) * 100}%`,
        height: `${(PANE_H / 768) * 100}%`
      }}
    >
      {/* Unobstructed clearer exterior view right through the open hole (no glass dimming/haze) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          clipPath: HOLE_CLIP_PATH,
          backdropFilter: 'brightness(1.22) contrast(1.08) saturate(1.12)',
          WebkitBackdropFilter: 'brightness(1.22) contrast(1.08) saturate(1.12)'
        }}
      />
      <canvas
        ref={canvasRef}
        width={PANE_W}
        height={PANE_H}
        className="w-full h-full pixelated relative block"
      />
    </div>
  );
};

/**
 * Animated 16-bit pixel-art glass shatter burst & tumbling pigeon feathers right on impact.
 */
export const GlassShatterBurst: React.FC = () => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const W = 160;
    const H = 160;
    const cx = W / 2;
    const cy = H / 2;
    const DURATION = 680;
    const start = performance.now();

    const shards = Array.from({ length: 18 }, (_, i) => {
      const ang = (Math.PI * 2 * i) / 18 + Math.sin(i * 4.7) * 0.24;
      const spd = 48 + ((i * 29) % 58);
      return {
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 14,
        rot: (i * 1.1) % (Math.PI * 2),
        spin: (i % 2 === 0 ? 1 : -1) * (6 + (i % 5) * 2.2),
        sz: 4 + (i % 4) * 1.8,
        tint: i % 3 === 0 ? '#f0f9ff' : i % 3 === 1 ? '#bae6fd' : '#7dd3fc'
      };
    });

    const feathers = Array.from({ length: 5 }, (_, i) => {
      const ang = -Math.PI * 0.8 + i * 0.65;
      return {
        vx: Math.cos(ang) * (28 + i * 9),
        vy: Math.sin(ang) * 22 - 8,
        phase: i * 1.7,
        col: i % 2 === 0 ? '#e2e8f0' : '#94a3b8'
      };
    });

    let rafId = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / DURATION);
      const t = elapsed / 1000;
      ctx.clearRect(0, 0, W, H);

      // 1) Crisp pixel impact flash star & jagged shock ring
      if (p < 0.28) {
        const fp = p / 0.28;
        ctx.save();
        ctx.globalAlpha = 1 - fp;
        const r = Math.round(6 + fp * 24);
        drawRect(ctx, cx - r, cy - 1, r * 2, 2, '#e0f2fe');
        drawRect(ctx, cx - 1, cy - r, 2, r * 2, '#e0f2fe');
        const dr = Math.round(r * 0.65);
        drawPixelLine(ctx, cx - dr, cy - dr, cx + dr, cy + dr, '#ffffff', 1, false);
        drawPixelLine(ctx, cx - dr, cy + dr, cx + dr, cy - dr, '#ffffff', 1, false);
        // Jagged expanding ring
        const pts: [number, number][] = [];
        for (let k = 0; k < 10; k++) {
          const a = (Math.PI * 2 * k) / 10;
          const rad = 8 + fp * 30 + (k % 2 === 0 ? 4 : -2);
          pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
        }
        drawPixelPolyLines(ctx, pts, '#bae6fd', 1, true, false);
        ctx.restore();
      }

      // 2) Faceted spinning 16-bit glass shards flying outward with gravity
      const easeOut = 1 - Math.pow(1 - p, 2.2);
      const alpha = Math.max(0, 1 - Math.pow(p, 1.8));
      ctx.save();
      ctx.globalAlpha = alpha;
      for (const s of shards) {
        const sx = cx + s.vx * easeOut * 1.25;
        const sy = cy + s.vy * easeOut * 1.25 + t * t * 92;
        const r = s.rot + t * s.spin;
        const ax = sx + Math.cos(r) * s.sz;
        const ay = sy + Math.sin(r) * s.sz;
        const bx = sx + Math.cos(r + 2.15) * (s.sz * 0.72);
        const by = sy + Math.sin(r + 2.15) * (s.sz * 0.72);
        const cxp = sx + Math.cos(r + 4.3) * (s.sz * 0.86);
        const cyp = sy + Math.sin(r + 4.3) * (s.sz * 0.86);
        fillPixelTri(ctx, ax, ay, bx, by, cxp, cyp, s.tint);
        drawPixelLine(ctx, ax, ay, bx, by, '#0e7490', 1, false);
        drawPixelLine(ctx, bx, by, cxp, cyp, '#ffffff', 1, false);
      }

      // 3) Tumbling pixel pigeon down-feathers
      for (const f of feathers) {
        const fx = Math.round(cx + f.vx * easeOut * 1.35 + Math.sin(t * 14 + f.phase) * 4);
        const fy = Math.round(cy + f.vy * easeOut * 1.3 + t * t * 38);
        drawRect(ctx, fx - 3, fy - 1, 6, 2, f.col);
        drawRect(ctx, fx - 2, fy - 2, 3, 1, '#f8fafc');
        drawRect(ctx, fx + 2, fy, 2, 1, '#475569');
      }
      ctx.restore();

      if (p < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute z-[1500] pointer-events-none"
      style={{
        left: '67.1%',
        top: '34%',
        transform: 'translate(-50%, -50%)'
      }}
    >
      <canvas
        ref={canvasRef}
        width={160}
        height={160}
        className="w-[240px] h-[240px] pixelated block"
      />
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-2.5 py-0.5 bg-amber-300 text-slate-950 border-2 border-slate-950 font-pixel text-sm sm:text-base font-bold shadow-[3px_3px_0px_#020617] animate-intro-pop whitespace-nowrap"
      >
        CSATT!!
      </div>
    </div>
  );
};

interface PigeonPcModalProps {
  party: CreatureInstance[];
  storage: CreatureInstance[];
  onSetLead: (partyIndex: number) => void;
  onMoveToStorage: (partyIndex: number) => void;
  onWithdrawFromStorage: (storageIndex: number) => void;
  onClose: () => void;
}

/**
 * Pokémon-style PC Storage modal hosted by the bedroom windowsill carrier pigeon.
 * Enforces max 6 Csövimon in the active party and at least 1 active Csövimon.
 */
export const PigeonPcModal: React.FC<PigeonPcModalProps> = ({
  party,
  storage,
  onSetLead,
  onMoveToStorage,
  onWithdrawFromStorage,
  onClose
}) => {
  return (
    <div
      className="fixed inset-0 z-[2200] bg-slate-950/88 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Postagalamb PC Raktár"
    >
      <div className="w-full max-w-5xl max-h-[88vh] bg-[#0b1019]/98 border-2 border-amber-400/90 shadow-[0_24px_64px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-intro-pop">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3 bg-gradient-to-r from-[#1a2436] via-[#131c2b] to-[#1a2436] border-b border-slate-700/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 bg-[#0b1019] border border-amber-400/60 flex items-center justify-center shrink-0">
              <PigeonPixelSprite mode="perched" size={40} />
            </div>
            <div className="min-w-0">
              <h2 className="font-pixel text-base sm:text-lg text-amber-300 truncate">
                Postagalamb PC · Csövimon Raktár
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                Csapat: <span className="font-mono-num text-amber-200 font-bold">{party.length}/6</span> · Galambnál tárolva:{' '}
                <span className="font-mono-num text-sky-300 font-bold">{storage.length}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundFx.playSelect();
              onClose();
            }}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs font-bold border border-amber-200 transition-colors cursor-pointer shrink-0"
          >
            Bezár
          </button>
        </div>

        {/* Two-column PC interface: LEFT = Active Party (max 6), RIGHT = Pigeon Storage */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800 overflow-hidden">
          {/* LEFT: Aktív Csapat (max 6) */}
          <div className="flex flex-col min-h-0 overflow-hidden p-4 bg-[#0e1523]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-pixel text-sm text-amber-200">
                Aktív Csapat ({party.length}/6)
              </h3>
              <span className="text-[11px] text-slate-400">Max. 6 Csövimon fér be</span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {party.map((mon, idx) => {
                const sp = CREATURES[mon.speciesId];
                const hpPct = Math.round((mon.currentHp / Math.max(1, mon.maxHp)) * 100);
                return (
                  <div
                    key={mon.uid}
                    className={`p-2.5 border flex items-center justify-between gap-2.5 ${
                      idx === 0
                        ? 'bg-[#1a2438] border-amber-400/70'
                        : 'bg-[#121a28] border-slate-700/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="bg-[#090d16] p-1 border border-slate-700/80 shrink-0">
                        <CreatureSprite
                          speciesId={mon.speciesId}
                          isShiny={mon.isShiny}
                          rarity={getEffectiveTcgRarity(mon, sp)}
                          isReverseHolo={mon.isReverseHolo}
                          size={44}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-pixel text-xs text-white truncate">
                            {mon.isShiny ? '★ ' : ''}
                            {sp.name}
                          </span>
                          <RaritySymbol
                            rarity={getEffectiveTcgRarity(mon, sp)}
                            isReverseHolo={mon.isReverseHolo}
                            size="xs"
                          />
                          <span className="text-[10px] font-mono-num text-amber-200">
                            Lv.{mon.level}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
                          <DualTypeBadges primary={sp.type} secondary={sp.secondaryType} size="xs" />
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-slate-900 border border-slate-700 overflow-hidden">
                            <div
                              className={`h-full ${
                                hpPct > 50
                                  ? 'bg-emerald-500'
                                  : hpPct > 20
                                  ? 'bg-amber-500'
                                  : 'bg-red-600'
                              }`}
                              style={{ width: `${hpPct}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-mono-num text-slate-400">
                            {mon.currentHp}/{mon.maxHp}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1.5 shrink-0">
                      {idx !== 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            soundFx.playSelect();
                            onSetLead(idx);
                          }}
                          className="px-2 py-1 bg-amber-600/90 hover:bg-amber-500 text-slate-950 font-semibold text-[11px] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Élre
                        </button>
                      ) : (
                        <span className="px-2 py-1 text-[10px] font-pixel text-amber-300 whitespace-nowrap">
                          ★ Kezdő
                        </span>
                      )}
                      <button
                        type="button"
                        disabled={party.length <= 1}
                        onClick={() => {
                          soundFx.playPigeonCoo();
                          onMoveToStorage(idx);
                        }}
                        title={
                          party.length <= 1
                            ? 'Legalább 1 Csövimonnak a csapatban kell maradnia!'
                            : 'Elküldés a postagalambbal a raktárba'
                        }
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-slate-200 border border-slate-600 text-[11px] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Tárol ▶
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Postagalamb Raktár (Stored Csövimon) */}
          <div className="flex flex-col min-h-0 overflow-hidden p-4 bg-[#0b1019]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-pixel text-sm text-sky-300">
                Galamb Raktár ({storage.length} db)
              </h3>
              <span className="text-[11px] text-slate-400">Bármikor visszahívhatók</span>
            </div>

            {storage.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 p-6 border border-dashed border-slate-700/80 text-slate-400 text-xs">
                <PigeonPixelSprite mode="perched" size={56} />
                <p className="max-w-xs leading-relaxed">
                  „Bruuu… még senkit nem küldtél ide! Ha több mint 6 Csövimont gyűjtesz össze, a többiek nálam pihennek a párkányon.”
                </p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {storage.map((mon, sIdx) => {
                  const sp = CREATURES[mon.speciesId];
                  const partyFull = party.length >= 6;
                  return (
                    <div
                      key={mon.uid}
                      className="p-2.5 bg-[#121a28] border border-slate-700/80 flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="bg-[#090d16] p-1 border border-slate-700/80 shrink-0">
                          <CreatureSprite
                            speciesId={mon.speciesId}
                            isShiny={mon.isShiny}
                            rarity={getEffectiveTcgRarity(mon, sp)}
                            isReverseHolo={mon.isReverseHolo}
                            size={44}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-pixel text-xs text-white truncate">
                              {mon.isShiny ? '★ ' : ''}
                              {sp.name}
                            </span>
                            <RaritySymbol
                              rarity={getEffectiveTcgRarity(mon, sp)}
                              isReverseHolo={mon.isReverseHolo}
                              size="xs"
                            />
                            <span className="text-[10px] font-mono-num text-slate-300">
                              Lv.{mon.level}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
                            <DualTypeBadges
                              primary={sp.type}
                              secondary={sp.secondaryType}
                              size="xs"
                            />
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                            {mon.caughtZone} · HP {mon.currentHp}/{mon.maxHp}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={partyFull}
                        onClick={() => {
                          soundFx.playPigeonCoo();
                          onWithdrawFromStorage(sIdx);
                        }}
                        className="px-2.5 py-1.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-35 text-white font-semibold text-[11px] border border-sky-300/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {partyFull ? 'Tele (6/6)' : '◀ Csapatba'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
