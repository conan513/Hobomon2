import React, { useEffect, useRef } from 'react';
import { PlayerAppearance } from '../types/game';
import {
  HeroDir8,
  toDir4
} from './hero16BitSprite';
import {
  drawCartoonHeroFrame,
  drawCartoonHeroMirrorBust
} from './heroCartoonSprite';
import {
  HeroGripTarget,
  HeroLightingTheme,
  renderHeroCartoonMesh
} from './heroCartoonMesh';
import { renderHeroDirectional } from './heroDirectionalRenderer';
import { DEFAULT_SEASON, START_GAME_MINUTES, SeasonId } from '../utils/timeOfDay';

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

/**
 * High-detail 48x64 pixel-art silhouette hero for the dark bedroom intro.
 * Uses realistic RPG anatomy (sculpted hair/profile, neck, sloped shoulders,
 * elbows, hands, waist taper, knees, boots) with warm amber window rim-lighting.
 */
export const HeroSilhouetteSprite: React.FC<{
  pose: 'sleeping' | 'waking' | 'idle' | 'walking';
  size?: number;
  facing?: 'left' | 'right';
}> = ({ pose, size = 156, facing = 'right' }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const BODY = '#090d16';
    const MID = '#141c2c';
    const RIM = '#f5b04f';
    const RIM_SOFT = 'rgba(255, 198, 112, 0.45)';

    let rafId = 0;
    let lastDraw = -9999;
    const render = (now: number) => {
      if (!document.hidden && now - lastDraw >= 50) {
        lastDraw = now;
        const t = now / 1000;
        ctx.clearRect(0, 0, 48, 64);

        if (pose === 'sleeping') {
          // Horizontal lying silhouette neatly resting on the pillow
          const br = Math.sin(t * 2.1) * 0.6;
          // Pillow shadow beneath head
          px(ctx, 4, 41, 20, 4, 'rgba(0,0,0,0.45)');
          // Head silhouette tilted gently on pillow
          px(ctx, 8, 30 + br, 10, 10, BODY);
          px(ctx, 6, 32 + br, 13, 6, BODY);
          px(ctx, 10, 29 + br, 7, 2, BODY);
          // Sculpted messy bedhead strands
          px(ctx, 5, 30 + br, 4, 3, BODY);
          px(ctx, 7, 27 + br, 3, 3, BODY);
          px(ctx, 11, 27 + br, 3, 2, BODY);
          px(ctx, 14, 28 + br, 2, 2, BODY);
          // Subtle nose profile facing up-right
          px(ctx, 18, 34 + br, 2, 2, BODY);
          // Neck & tucked shoulder silhouette leading under blanket
          px(ctx, 18, 37 + br, 6, 5, BODY);
          px(ctx, 22, 34 + br, 16, 8, BODY);
          px(ctx, 26, 32 + br, 10, 3, BODY);
          // Warm amber window rim light tracing upper hair, nose & shoulder ridge
          px(ctx, 10, 28 + br, 6, 1, RIM);
          px(ctx, 16, 30 + br, 2, 2, RIM);
          px(ctx, 18, 34 + br, 2, 1, RIM);
          px(ctx, 24, 32 + br, 11, 1, RIM);
          px(ctx, 35, 33 + br, 3, 1, RIM_SOFT);
          // Soft mid-tone volume fold
          px(ctx, 9, 32 + br, 7, 2, MID);
          px(ctx, 25, 35 + br, 9, 2, MID);

          // Rising delicate pixel Z's
          const z1 = (t * 5) % 12;
          const z2 = (t * 5 + 6) % 12;
          const drawZ = (zx: number, zy: number, alpha: number) => {
            ctx.fillStyle = `rgba(255, 228, 175, ${alpha.toFixed(2)})`;
            ctx.fillRect(Math.round(zx), Math.round(zy), 4, 1);
            ctx.fillRect(Math.round(zx + 2), Math.round(zy + 1), 1, 1);
            ctx.fillRect(Math.round(zx + 1), Math.round(zy + 2), 1, 1);
            ctx.fillRect(Math.round(zx), Math.round(zy + 3), 4, 1);
          };
          drawZ(22 + Math.sin(t * 2) * 1.4, 24 - z1, Math.max(0.15, 0.9 - z1 / 12));
          drawZ(28 + Math.cos(t * 2) * 1.6, 20 - z2, Math.max(0.1, 0.7 - z2 / 12));
        } else if (pose === 'waking') {
          // Dramatic sitting-up silhouette turning head sharply toward the window!
          const jolt = Math.round(Math.sin(t * 10) * 0.45);
          // Lower seated hips/blanket blend
          px(ctx, 13, 46, 24, 10, 'rgba(6,10,18,0.65)');
          // Curved back & torso leaning slightly forward-right
          px(ctx, 16, 29 + jolt, 14, 19, BODY);
          px(ctx, 14, 32 + jolt, 18, 14, BODY);
          px(ctx, 13, 36 + jolt, 3, 12, BODY); // back curve
          // Right shoulder & raised arm rubbing head / shielding ears
          px(ctx, 29, 30 + jolt, 5, 10, BODY);
          px(ctx, 32, 23 + jolt, 4, 9, BODY);
          px(ctx, 29, 20 + jolt, 4, 4, BODY); // hand near temple
          // Left shoulder & bracing hand pressing on mattress
          px(ctx, 11, 33 + jolt, 5, 11, BODY);
          px(ctx, 9, 42 + jolt, 4, 6, BODY);
          // Neck
          px(ctx, 20, 24 + jolt, 6, 6, BODY);
          // Sculpted profile head facing right (jaw, nose, brow, chin)
          px(ctx, 18, 13 + jolt, 11, 11, BODY);
          px(ctx, 17, 15 + jolt, 13, 7, BODY);
          px(ctx, 29, 17 + jolt, 3, 2, BODY); // nose profile
          px(ctx, 28, 21 + jolt, 2, 2, BODY); // chin
          // Tousled spiky bedhead hair silhouette
          px(ctx, 16, 12 + jolt, 12, 4, BODY);
          px(ctx, 14, 14 + jolt, 4, 4, BODY);
          px(ctx, 17, 9 + jolt, 3, 4, BODY);
          px(ctx, 21, 10 + jolt, 4, 3, BODY);
          px(ctx, 25, 11 + jolt, 3, 3, BODY);
          // Faint dark-amber silhouette eye glint (still a silhouette!)
          px(ctx, 26, 16 + jolt, 2, 1, 'rgba(255, 224, 150, 0.72)');
          // Soft internal shadow fold
          px(ctx, 19, 31 + jolt, 8, 12, MID);
          px(ctx, 20, 15 + jolt, 5, 4, MID);
          // Crisp dramatic orange-amber rim light strictly along right (window-facing) edge!
          px(ctx, 27, 11 + jolt, 2, 2, RIM);
          px(ctx, 29, 14 + jolt, 1, 3, RIM);
          px(ctx, 31, 17 + jolt, 1, 2, RIM);
          px(ctx, 29, 21 + jolt, 1, 2, RIM);
          px(ctx, 32, 20 + jolt, 1, 3, RIM);
          px(ctx, 35, 24 + jolt, 1, 8, RIM);
          px(ctx, 33, 31 + jolt, 1, 10, RIM);
          px(ctx, 31, 40 + jolt, 1, 6, RIM_SOFT);
          px(ctx, 21, 10 + jolt, 4, 1, RIM_SOFT);
        } else {
          // Full-body standing/walking detailed silhouette!
          const isWalk = pose === 'walking';
          const bob = Math.round(Math.sin(t * (isWalk ? 11 : 2.8)) * (isWalk ? 1.2 : 0.6));
          const swing = isWalk ? Math.round(Math.sin(t * 11) * 4.5) : 0;

          // Ground shadow ellipse
          px(ctx, 13, 58, 22, 4, 'rgba(0,0,0,0.48)');
          px(ctx, 16, 57, 16, 6, 'rgba(0,0,0,0.35)');

          // Back leg
          px(ctx, 19 - swing, 38 + bob, 6, 12, '#060911');
          px(ctx, 18 - swing, 48 + bob, 6, 9, '#060911');
          px(ctx, 17 - swing, 56 + bob, 8, 3, '#060911');

          // Front leg (sculpted thigh, knee taper, ankle, boot)
          px(ctx, 23 + swing, 38 + bob, 6, 11, BODY);
          px(ctx, 24 + swing, 48 + bob, 5, 9, BODY);
          px(ctx, 24 + swing, 56 + bob, 8, 3, BODY);

          // Coat/jacket tail & backpack silhouette
          px(ctx, 12, 21 + bob, 5, 13, '#060911'); // subtle backpack contour
          px(ctx, 15, 20 + bob, 18, 20, BODY); // torso
          px(ctx, 17, 29 + bob, 14, 10, BODY); // waist taper
          px(ctx, 14, 34 + bob, 20, 6, BODY); // jacket hem flare

          // Back arm
          px(ctx, 12 + Math.round(swing * 0.7), 22 + bob, 4, 12, '#060911');
          px(ctx, 12 + Math.round(swing * 0.7), 33 + bob, 4, 4, '#060911');

          // Front arm
          px(ctx, 30 - Math.round(swing * 0.7), 22 + bob, 4, 11, BODY);
          px(ctx, 31 - Math.round(swing * 0.7), 32 + bob, 4, 5, BODY);

          // Collar & neck
          px(ctx, 19, 17 + bob, 10, 4, BODY);
          px(ctx, 21, 15 + bob, 6, 4, BODY);

          // Head profile with hair & subtle jaw/nose
          px(ctx, 18, 5 + bob, 11, 11, BODY);
          px(ctx, 17, 7 + bob, 13, 7, BODY);
          px(ctx, 29, 9 + bob, 2, 2, BODY); // nose
          // Swept messy hair silhouette
          px(ctx, 16, 4 + bob, 13, 4, BODY);
          px(ctx, 15, 6 + bob, 3, 5, BODY);
          px(ctx, 18, 2 + bob, 4, 3, BODY);
          px(ctx, 23, 3 + bob, 4, 2, BODY);

          // Subtle cloth folds (dark navy-slate mid-tone)
          px(ctx, 20, 22 + bob, 7, 13, MID);
          px(ctx, 25 + swing, 41 + bob, 2, 13, MID);

          // Warm sodium rim-light tracing the right contour!
          px(ctx, 25, 4 + bob, 3, 1, RIM);
          px(ctx, 28, 6 + bob, 1, 3, RIM);
          px(ctx, 30, 9 + bob, 1, 2, RIM);
          px(ctx, 28, 12 + bob, 1, 3, RIM);
          px(ctx, 32, 21 + bob, 1, 4, RIM);
          px(ctx, 34 - Math.round(swing * 0.7), 24 + bob, 1, 11, RIM);
          px(ctx, 33, 35 + bob, 1, 4, RIM_SOFT);
          px(ctx, 29 + swing, 39 + bob, 1, 16, RIM_SOFT);
          px(ctx, 31 + swing, 56 + bob, 1, 2, RIM);
          // Very subtle cool edge on back shoulder for figure-ground separation
          px(ctx, 12, 22 + bob, 1, 9, 'rgba(148, 197, 255, 0.25)');
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [pose]);

  return (
    <canvas
      ref={ref}
      width={48}
      height={64}
      style={{ width: size * 0.75, height: size }}
      className={`pixelated pointer-events-none select-none ${
        facing === 'left' ? '-scale-x-100' : ''
      }`}
      aria-label="Hős sziluett"
    />
  );
};

/**
 * Full-bed 96x56 pixel-art silhouette hero specifically proportioned to fill
 * the entire panel-apartment bed (pillow through footboard) without floating.
 */
export const HeroBedSilhouetteSprite: React.FC<{
  pose: 'sleeping' | 'waking';
}> = ({ pose }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const BODY = '#090d16';
    const DEEP = '#060911';
    const MID = '#162033';
    const RIM = '#f5b04f';
    const RIM_BRIGHT = '#ffd88a';
    const RIM_SOFT = 'rgba(255, 198, 112, 0.42)';

    let rafId = 0;
    let lastDraw = -9999;
    const render = (now: number) => {
      if (!document.hidden && now - lastDraw >= 50) {
        lastDraw = now;
        const t = now / 1000;
        ctx.clearRect(0, 0, 96, 56);

        if (pose === 'sleeping') {
          const br = Math.sin(t * 2.0) * 0.7;

          // Soft organic pillow depression & blanket contact shadows (no harsh rectangular bars)
          px(ctx, 10, 41, 18, 2, 'rgba(5, 8, 15, 0.36)');
          px(ctx, 12, 43, 14, 1, 'rgba(5, 8, 15, 0.22)');
          px(ctx, 28, 44, 56, 3, 'rgba(5, 8, 15, 0.28)');
          px(ctx, 32, 47, 48, 2, 'rgba(5, 8, 15, 0.16)');

          // --- Full lying body tucked along the bed under the blanket ---
          // Blanket-draped lower torso, hips, slightly bent knees & feet toward footboard
          px(ctx, 31, 35 + br * 0.8, 22, 10, DEEP);
          px(ctx, 34, 32 + br, 20, 6, BODY);
          px(ctx, 51, 33 + br * 0.6, 20, 11, DEEP);
          px(ctx, 54, 29 + br * 0.5, 13, 6, BODY); // bent knee ridge under duvet
          px(ctx, 56, 28 + br * 0.5, 9, 2, BODY);
          px(ctx, 69, 36, 16, 9, DEEP); // calves
          px(ctx, 73, 34, 11, 4, BODY);
          px(ctx, 82, 30, 6, 12, BODY); // tucked feet upright under duvet end
          px(ctx, 83, 28, 4, 3, BODY);
          // Subtle duvet silhouette folds
          px(ctx, 36, 36 + br * 0.8, 14, 2, MID);
          px(ctx, 55, 33 + br * 0.5, 10, 2, MID);
          px(ctx, 72, 37, 9, 2, MID);

          // Exposed upper shoulder, chest & bent arm resting over blanket edge
          px(ctx, 23, 34 + br, 16, 10, BODY);
          px(ctx, 26, 31 + br, 14, 5, BODY);
          px(ctx, 29, 30 + br, 9, 2, BODY);
          // Forearm tucked forward along chest/duvet fold
          px(ctx, 34, 36 + br, 12, 4, BODY);
          px(ctx, 43, 35 + br, 5, 4, BODY);
          px(ctx, 36, 35 + br, 7, 1, MID);

          // Neck & tucked chin resting right into the pillow
          px(ctx, 20, 36 + br * 0.7, 7, 6, DEEP);
          px(ctx, 19, 34 + br * 0.7, 6, 4, BODY);

          // Sculpted sleeping head resting deeply on the pillow
          px(ctx, 8, 29 + br * 0.5, 13, 12, BODY);
          px(ctx, 6, 32 + br * 0.5, 16, 7, BODY);
          px(ctx, 9, 27 + br * 0.5, 10, 3, BODY);
          // Clean short-hair rounded silhouette (no accessories or spikes)
          px(ctx, 7, 28 + br * 0.5, 11, 4, BODY);
          px(ctx, 9, 26 + br * 0.5, 7, 3, BODY);
          // Profile brow, nose & chin tilted up toward ceiling
          px(ctx, 21, 31 + br * 0.5, 2, 2, BODY);
          px(ctx, 22, 33 + br * 0.5, 2, 2, BODY);
          px(ctx, 10, 32 + br * 0.5, 7, 3, MID);

          // Warm amber sodium window rim-light tracing the entire sleeping contour!
          px(ctx, 10, 26 + br * 0.5, 6, 1, RIM_BRIGHT);
          px(ctx, 16, 27 + br * 0.5, 2, 1, RIM);
          px(ctx, 20, 29 + br * 0.5, 1, 2, RIM);
          px(ctx, 22, 32 + br * 0.5, 2, 1, RIM);
          px(ctx, 29, 30 + br, 9, 1, RIM_BRIGHT);
          px(ctx, 38, 31 + br, 4, 1, RIM);
          px(ctx, 43, 33 + br * 0.8, 10, 1, RIM_SOFT);
          px(ctx, 55, 28 + br * 0.5, 9, 1, RIM_BRIGHT);
          px(ctx, 64, 29 + br * 0.5, 4, 1, RIM);
          px(ctx, 73, 34, 9, 1, RIM_SOFT);
          px(ctx, 83, 28, 4, 1, RIM_BRIGHT);
          px(ctx, 87, 30, 1, 5, RIM);
          // Very subtle cool bedside-lamp back-edge separating hair from dark headboard
          px(ctx, 6, 30 + br * 0.5, 1, 5, 'rgba(255, 212, 130, 0.34)');

          // Floating delicate pixel Z's rising above head
          const z1 = (t * 4.5) % 14;
          const z2 = (t * 4.5 + 7) % 14;
          const drawZ = (zx: number, zy: number, alpha: number) => {
            ctx.fillStyle = `rgba(255, 228, 175, ${alpha.toFixed(2)})`;
            ctx.fillRect(Math.round(zx), Math.round(zy), 5, 1);
            ctx.fillRect(Math.round(zx + 3), Math.round(zy + 1), 1, 1);
            ctx.fillRect(Math.round(zx + 2), Math.round(zy + 2), 1, 1);
            ctx.fillRect(Math.round(zx + 1), Math.round(zy + 3), 1, 1);
            ctx.fillRect(Math.round(zx), Math.round(zy + 4), 5, 1);
          };
          drawZ(22 + Math.sin(t * 2) * 1.8, 18 - z1, Math.max(0.1, 0.88 - z1 / 14));
          drawZ(30 + Math.cos(t * 1.8) * 2.0, 15 - z2, Math.max(0.1, 0.68 - z2 / 14));
        } else {
          // WAKING: Dramatic full-bed silhouette bolted upright in bed, legs stretching to footboard!
          const jolt = Math.round(Math.sin(t * 10) * 0.45);

          // Soft curved bed contact shadows
          px(ctx, 10, 44, 74, 4, 'rgba(5, 8, 15, 0.32)');
          px(ctx, 14, 47, 66, 2, 'rgba(5, 8, 15, 0.18)');

          // Legs stretching forward under the rumpled duvet right to footboard
          px(ctx, 32, 34, 24, 12, DEEP);
          px(ctx, 36, 30, 19, 6, BODY); // pulled-up knees
          px(ctx, 38, 28, 13, 3, BODY);
          px(ctx, 54, 35, 18, 10, DEEP);
          px(ctx, 58, 33, 13, 4, BODY);
          px(ctx, 70, 36, 15, 9, DEEP);
          px(ctx, 81, 30, 6, 13, BODY); // feet under sheet end
          px(ctx, 82, 28, 4, 3, BODY);
          px(ctx, 40, 31, 11, 2, MID);
          px(ctx, 60, 35, 9, 2, MID);

          // Seated back & torso bolted upright against headboard/pillow
          px(ctx, 13, 21 + jolt, 19, 24, BODY);
          px(ctx, 11, 24 + jolt, 22, 18, BODY);
          px(ctx, 12, 38, 23, 8, DEEP); // hip/duvet lap junction
          // Bracing left arm pressing onto mattress behind hip
          px(ctx, 8, 26 + jolt, 5, 14, DEEP);
          px(ctx, 7, 38, 5, 6, DEEP);
          // Raised right arm rubbing forehead / shielding ears from shouting outside!
          px(ctx, 29, 22 + jolt, 6, 10, BODY);
          px(ctx, 33, 14 + jolt, 5, 10, BODY);
          px(ctx, 28, 10 + jolt, 6, 5, BODY); // hand near brow/hair
          // Neck
          px(ctx, 18, 16 + jolt, 8, 6, BODY);
          // Detailed head profile looking sharply right toward window
          px(ctx, 15, 4 + jolt, 13, 13, BODY);
          px(ctx, 14, 7 + jolt, 15, 8, BODY);
          px(ctx, 28, 8 + jolt, 3, 2, BODY); // nose
          px(ctx, 27, 12 + jolt, 2, 2, BODY); // chin
          // Clean short-hair rounded silhouette (no accessories or spikes)
          px(ctx, 15, 3 + jolt, 12, 4, BODY);
          px(ctx, 17, 2 + jolt, 8, 2, BODY);
          px(ctx, 13, 5 + jolt, 3, 6, BODY);
          // Silhouette amber glint eye
          px(ctx, 25, 8 + jolt, 2, 1, 'rgba(255, 228, 160, 0.85)');
          // Internal cloth fold mid-tones
          px(ctx, 17, 24 + jolt, 10, 13, MID);
          px(ctx, 17, 7 + jolt, 6, 5, MID);

          // Crisp warm sodium rim light along right (window-facing) silhouette edges!
          px(ctx, 24, 2 + jolt, 2, 1, RIM_BRIGHT);
          px(ctx, 26, 3 + jolt, 2, 2, RIM);
          px(ctx, 29, 6 + jolt, 1, 2, RIM);
          px(ctx, 31, 8 + jolt, 1, 2, RIM_BRIGHT);
          px(ctx, 33, 10 + jolt, 1, 4, RIM);
          px(ctx, 37, 14 + jolt, 1, 10, RIM_BRIGHT);
          px(ctx, 34, 24 + jolt, 1, 7, RIM);
          px(ctx, 39, 28, 12, 1, RIM_BRIGHT);
          px(ctx, 51, 29, 4, 1, RIM);
          px(ctx, 59, 33, 11, 1, RIM_SOFT);
          px(ctx, 82, 28, 4, 1, RIM_BRIGHT);
          px(ctx, 86, 30, 1, 5, RIM);
          px(ctx, 11, 24 + jolt, 1, 9, 'rgba(255, 208, 126, 0.3)');
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [pose]);

  return (
    <canvas
      ref={ref}
      width={96}
      height={56}
      className="w-full h-full pixelated pointer-events-none select-none"
      aria-label="Hős sziluett az ágyban"
    />
  );
};

/**
 * Shared detailed custom hero renderer (supports both full-body 48x64 and mirror bust 40x40).
 */
function drawCustomHero(
  ctx: CanvasRenderingContext2D,
  app: PlayerAppearance,
  t: number,
  mode: 'full' | 'bust',
  facing: 'left' | 'right' | 'center',
  isMoving = false
) {
  const pupilShift = facing === 'right' ? 1 : facing === 'left' ? -1 : 0;
  const facingRight = facing !== 'left';
  const OUT = '#0f141e';
  const skin = app.skinTone;
  const skinHi = hexShade(skin, 1.14);
  const skinSh = hexShade(skin, 0.78);
  const hair = app.hairColor;
  const hairHi = hexShade(hair, 1.28);
  const hairSh = hexShade(hair, 0.68);
  const jacket = app.jacketColor;
  const jacketHi = hexShade(jacket, 1.26);
  const jacketSh = hexShade(jacket, 0.68);
  const pants = app.pantsColor;
  const pantsSh = hexShade(pants, 0.66);

  const bob = Math.round(Math.sin(t * (isMoving ? 11 : 2.9)) * (isMoving ? 1.1 : 0.6));
  const blink = Math.sin(t * 1.35) > 0.96;

  if (mode === 'bust') {
    ctx.clearRect(0, 0, 40, 40);
    // Warm mirror backlight glow
    const bg = ctx.createRadialGradient(20, 18, 2, 20, 18, 22);
    bg.addColorStop(0, 'rgba(255, 220, 150, 0.22)');
    bg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 40, 40);

    // Shoulders & jacket collar
    outlineRect(ctx, 8, 29 + bob, 24, 12, jacket, OUT, jacketHi, jacketSh);
    px(ctx, 17, 29 + bob, 6, 11, '#e2e8f0'); // shirt underneath
    px(ctx, 19, 30 + bob, 2, 10, '#cbd5e1');
    // Hood back if hood hat
    if (app.hatStyle === 'hood') {
      outlineRect(ctx, 9, 8 + bob, 22, 22, jacketSh, OUT, jacket);
    }

    // Neck
    outlineRect(ctx, 16, 24 + bob, 8, 6, skinSh, OUT, skin);

    // Long hair behind shoulders
    if (app.hairStyle === 'long') {
      outlineRect(ctx, 10, 10 + bob, 20, 22, hairSh, OUT, hair);
    }

    // Head
    outlineRect(ctx, 12, 9 + bob, 16, 16, skin, OUT, skinHi, skinSh);
    // Ears
    outlineRect(ctx, 10, 15 + bob, 2, 4, skin, OUT);
    outlineRect(ctx, 28, 15 + bob, 2, 4, skin, OUT);
    // Nose & slight smile
    px(ctx, 19, 18 + bob, 2, 2, skinSh);
    px(ctx, 17, 21 + bob, 6, 1, '#9a4f3f');
    px(ctx, 14, 19 + bob, 2, 1, 'rgba(235, 130, 115, 0.45)');
    px(ctx, 24, 19 + bob, 2, 1, 'rgba(235, 130, 115, 0.45)');

    // Eyes
    if (blink) {
      px(ctx, 14, 16 + bob, 4, 1, OUT);
      px(ctx, 22, 16 + bob, 4, 1, OUT);
    } else {
      px(ctx, 14, 14 + bob, 4, 4, '#ffffff');
      px(ctx, 15 + pupilShift, 15 + bob, 2, 3, '#1e293b');
      px(ctx, 15 + pupilShift, 15 + bob, 1, 1, '#ffffff');

      px(ctx, 22, 14 + bob, 4, 4, '#ffffff');
      px(ctx, 23 + pupilShift, 15 + bob, 2, 3, '#1e293b');
      px(ctx, 23 + pupilShift, 15 + bob, 1, 1, '#ffffff');
    }
    // Eyebrows
    px(ctx, 14, 13 + bob, 4, 1, app.hairStyle === 'bald' ? '#64748b' : hairSh);
    px(ctx, 22, 13 + bob, 4, 1, app.hairStyle === 'bald' ? '#64748b' : hairSh);

    // Beard
    if (app.hasBeard) {
      outlineRect(ctx, 13, 20 + bob, 14, 5, hairSh, OUT, hair);
      px(ctx, 17, 21 + bob, 6, 1, '#c98e75');
    }

    // Glasses
    if (app.hasGlasses) {
      px(ctx, 12, 14 + bob, 16, 1, '#1e293b');
      px(ctx, 13, 14 + bob, 6, 5, 'rgba(186,230,253,0.28)');
      px(ctx, 21, 14 + bob, 6, 5, 'rgba(186,230,253,0.28)');
      px(ctx, 13, 18 + bob, 6, 1, '#1e293b');
      px(ctx, 21, 18 + bob, 6, 1, '#1e293b');
      px(ctx, 19, 15 + bob, 2, 1, '#1e293b');
    }

    // Hair (under hat or full)
    if (app.hairStyle !== 'bald') {
      if (app.hairStyle === 'bun') {
        outlineRect(ctx, 16, 3 + bob, 8, 5, hair, OUT, hairHi, hairSh);
      }
      outlineRect(ctx, 11, 7 + bob, 18, 5, hair, OUT, hairHi, hairSh);
      if (app.hairStyle === 'messy') {
        px(ctx, 12, 5 + bob, 4, 3, hair);
        px(ctx, 17, 4 + bob, 5, 3, hairHi);
        px(ctx, 23, 5 + bob, 4, 3, hair);
        px(ctx, 13, 11 + bob, 3, 2, hair);
        px(ctx, 24, 11 + bob, 3, 2, hair);
      } else if (app.hairStyle === 'long') {
        px(ctx, 10, 11 + bob, 3, 13, hair);
        px(ctx, 27, 11 + bob, 3, 13, hair);
      }
    } else if (app.hatStyle === 'none') {
      px(ctx, 15, 10 + bob, 6, 1, skinHi);
    }

    // Headwear
    if (app.hatStyle === 'cap_red' || app.hatStyle === 'cap_black') {
      const cc = app.hatStyle === 'cap_red' ? '#dc2626' : '#1e293b';
      outlineRect(ctx, 11, 5 + bob, 18, 6, cc, OUT, hexShade(cc, 1.3), hexShade(cc, 0.7));
      outlineRect(ctx, 15, 10 + bob, 16, 2, hexShade(cc, 0.72), OUT);
      px(ctx, 17, 7 + bob, 5, 2, '#f8fafc');
    } else if (app.hatStyle === 'beanie') {
      outlineRect(ctx, 10, 4 + bob, 20, 7, '#0f766e', OUT, '#2dd4bf', '#134e4a');
      px(ctx, 10, 9 + bob, 20, 2, '#134e4a');
      outlineRect(ctx, 18, 1 + bob, 4, 3, '#14b8a6', OUT, '#99f6e4');
    } else if (app.hatStyle === 'hood') {
      outlineRect(ctx, 10, 5 + bob, 20, 5, jacket, OUT, jacketHi, jacketSh);
    }
    return;
  }

  // Full 48x64 detailed standing character
  ctx.clearRect(0, 0, 48, 64);

  // Soft floor contact shadow
  px(ctx, 13, 58, 22, 4, 'rgba(0,0,0,0.48)');
  px(ctx, 16, 57, 16, 6, 'rgba(0,0,0,0.34)');

  // Legs & boots
  const legSwing = isMoving ? Math.round(Math.sin(t * 11) * 3.5) : 0;
  const leftLift = isMoving ? Math.max(0, Math.round(Math.sin(t * 11) * 1.8)) : 0;
  const rightLift = isMoving ? Math.max(0, Math.round(-Math.sin(t * 11) * 1.8)) : 0;
  outlineRect(ctx, 16 - legSwing, 40 - leftLift, 6, 15, pants, OUT, undefined, pantsSh);
  outlineRect(ctx, 26 + legSwing, 40 - rightLift, 6, 15, pants, OUT, undefined, pantsSh);
  outlineRect(ctx, 14 - legSwing, 54 - leftLift, 8, 4, '#27272a', OUT, '#52525b');
  outlineRect(ctx, 26 + legSwing, 54 - rightLift, 8, 4, '#27272a', OUT, '#52525b');

  // Backpack peeking behind shoulder
  outlineRect(ctx, 10, 23 + bob, 5, 14, '#92400e', OUT, '#d97706', '#451a03');

  // Arms
  const sway = isMoving ? Math.round(Math.sin(t * 11) * 2.4) : Math.round(Math.sin(t * 2.9) * 0.6);
  outlineRect(ctx, 10, 24 + bob + sway, 5, 13, jacket, OUT, jacketHi, jacketSh);
  px(ctx, 11, 36 + bob + sway, 3, 3, skin);
  outlineRect(ctx, 33, 24 + bob - sway, 5, 13, jacket, OUT, jacketHi, jacketSh);
  px(ctx, 34, 36 + bob - sway, 3, 3, skin);

  // Jacket torso with collar, zipper & warm amber side rim highlight
  outlineRect(ctx, 15, 22 + bob, 18, 19, jacket, OUT, jacketHi, jacketSh);
  px(ctx, 21, 23 + bob, 6, 17, '#e2e8f0');
  px(ctx, 23, 23 + bob, 2, 17, '#94a3b8');
  px(ctx, 16, 34 + bob, 4, 2, jacketSh); // pocket
  px(ctx, 28, 34 + bob, 4, 2, jacketSh); // pocket
  px(ctx, 15, 23 + bob, 1, 16, 'rgba(255, 214, 138, 0.55)');

  // Hood behind neck if hood hat
  if (app.hatStyle === 'hood') {
    outlineRect(ctx, 14, 6 + bob, 20, 17, jacketSh, OUT, jacket);
  }

  // Long hair behind neck
  if (app.hairStyle === 'long') {
    outlineRect(ctx, 14, 10 + bob, 20, 18, hairSh, OUT, hair);
  }

  // Head
  outlineRect(ctx, 16, 8 + bob, 16, 14, skin, OUT, skinHi, skinSh);
  px(ctx, 23, 16 + bob, 2, 2, skinSh);
  px(ctx, 21, 19 + bob, 6, 1, '#9a4f3f');

  // Eyes
  if (blink) {
    px(ctx, 18, 14 + bob, 4, 1, OUT);
    px(ctx, 26, 14 + bob, 4, 1, OUT);
  } else {
    px(ctx, 18, 13 + bob, 4, 3, '#ffffff');
    px(ctx, 19 + pupilShift, 13 + bob, 2, 3, '#1e293b');
    px(ctx, 26, 13 + bob, 4, 3, '#ffffff');
    px(ctx, 27 + pupilShift, 13 + bob, 2, 3, '#1e293b');
  }

  if (app.hasBeard) {
    outlineRect(ctx, 17, 18 + bob, 14, 4, hairSh, OUT, hair);
    px(ctx, 21, 19 + bob, 6, 1, '#c98e75');
  }

  if (app.hasGlasses) {
    px(ctx, 16, 13 + bob, 16, 1, '#1e293b');
    px(ctx, 17, 13 + bob, 5, 4, 'rgba(186,230,253,0.32)');
    px(ctx, 26, 13 + bob, 5, 4, 'rgba(186,230,253,0.32)');
  }

  if (app.hairStyle !== 'bald') {
    if (app.hairStyle === 'bun') {
      outlineRect(ctx, 20, 2 + bob, 8, 5, hair, OUT, hairHi, hairSh);
    }
    outlineRect(ctx, 15, 6 + bob, 18, 5, hair, OUT, hairHi, hairSh);
    if (app.hairStyle === 'messy') {
      px(ctx, 16, 4 + bob, 4, 3, hair);
      px(ctx, 22, 3 + bob, 5, 3, hairHi);
    }
  }

  if (app.hatStyle === 'cap_red' || app.hatStyle === 'cap_black') {
    const cc = app.hatStyle === 'cap_red' ? '#dc2626' : '#1e293b';
    outlineRect(ctx, 15, 4 + bob, 18, 5, cc, OUT, hexShade(cc, 1.3), hexShade(cc, 0.7));
    outlineRect(ctx, facingRight ? 20 : 12, 8 + bob, 14, 2, hexShade(cc, 0.72), OUT);
    px(ctx, 22, 5 + bob, 4, 2, '#f8fafc');
  } else if (app.hatStyle === 'beanie') {
    outlineRect(ctx, 14, 3 + bob, 20, 6, '#0f766e', OUT, '#2dd4bf', '#134e4a');
    outlineRect(ctx, 22, 0 + bob, 4, 3, '#14b8a6', OUT, '#99f6e4');
  } else if (app.hatStyle === 'hood') {
    outlineRect(ctx, 14, 4 + bob, 20, 5, jacket, OUT, jacketHi, jacketSh);
  }
}

export const HeroCustomSprite: React.FC<{
  appearance: PlayerAppearance;
  size?: number;
  facing?: 'left' | 'right';
  dir8?: HeroDir8;
  isMoving?: boolean;
  fullHeight?: boolean;
  disableDropShadow?: boolean;
  hideGroundShadow?: boolean;
  silhouette?: boolean;
  applyWorldLighting?: boolean;
  rimTheme?: HeroLightingTheme;
  gameMinutes?: number;
  season?: SeasonId;
  gripTarget?: HeroGripTarget;
}> = ({
  appearance,
  size = 148,
  facing = 'right',
  dir8,
  isMoving = false,
  fullHeight = false,
  disableDropShadow = false,
  hideGroundShadow = false,
  silhouette = false,
  applyWorldLighting = true,
  rimTheme = 'panel',
  gameMinutes = START_GAME_MINUTES,
  season = DEFAULT_SEASON,
  gripTarget
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const resolvedDir8: HeroDir8 = dir8 ?? (facing === 'left' ? 'west' : 'east');
  const resolvedDir4 = toDir4(resolvedDir8);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const drawFrame = (t: number) => {
      const animT = prefersReduced ? 0 : t;
      const animMove = prefersReduced ? false : isMoving;
      let ok = false;
      if (!silhouette && !gripTarget) {
        ok = renderHeroDirectional(
          ctx,
          appearance,
          resolvedDir8,
          animT,
          animMove,
          'full',
          hideGroundShadow,
          {
            applyWorldLighting,
            rimTheme,
            gameMinutes,
            season
          }
        );
      }
      if (!ok) {
        ok = renderHeroCartoonMesh(
          ctx,
          appearance,
          resolvedDir8,
          animT,
          animMove,
          'full',
          hideGroundShadow,
          {
            applyWorldLighting,
            rimTheme,
            gameMinutes,
            season,
            silhouette
          },
          gripTarget
        );
      }
      if (!ok) {
        drawCartoonHeroFrame(
          ctx,
          appearance,
          resolvedDir8,
          animT,
          animMove,
          hideGroundShadow
        );
      }
    };

    if (prefersReduced) {
      drawFrame(0);
      return;
    }

    const intervalMs = isMoving ? 42 : 50; // ~24fps moving, 20fps idle
    let lastDraw = performance.now();
    drawFrame(lastDraw / 1000);
    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || now - lastDraw < intervalMs) return;
      lastDraw = now;
      drawFrame(now / 1000);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    appearance,
    resolvedDir8,
    resolvedDir4,
    isMoving,
    hideGroundShadow,
    applyWorldLighting,
    rimTheme,
    gameMinutes,
    season,
    silhouette,
    gripTarget
  ]);

  const silhouetteStyle: React.CSSProperties | undefined = silhouette
    ? {
        filter: 'brightness(0) saturate(0) drop-shadow(1px 0 0 rgba(245,176,79,0.58))'
      }
    : undefined;

  const canvasRes = fullHeight ? 384 : 256;

  return (
    <canvas
      ref={ref}
      width={canvasRes}
      height={canvasRes}
      style={fullHeight ? silhouetteStyle : { width: size, height: size, ...silhouetteStyle }}
      className={fullHeight ? 'h-full w-auto aspect-square' : ''}
      aria-label={silhouette ? 'Hős sziluett' : appearance.name}
    />
  );
};

export const HeroMirrorPortrait: React.FC<{
  appearance: PlayerAppearance;
  size?: number;
  silhouette?: boolean;
}> = ({ appearance, size = 112, silhouette = false }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    let rafId = 0;
    const drawFrame = (t: number) => {
      let ok = false;
      if (!silhouette) {
        ok = renderHeroDirectional(ctx, appearance, 'south', t, false, 'bust', true, {
          applyWorldLighting: false
        });
      }
      if (!ok) {
        ok = renderHeroCartoonMesh(ctx, appearance, 'south', t, false, 'bust', true, {
          silhouette
        });
      }
      if (!ok) {
        drawCartoonHeroMirrorBust(ctx, appearance, t);
      }
    };

    let lastDraw = performance.now();
    drawFrame(lastDraw / 1000);
    const render = (now: number) => {
      if (!document.hidden && now - lastDraw >= 50) {
        lastDraw = now;
        drawFrame(now / 1000);
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [appearance, silhouette]);

  return (
    <canvas
      ref={ref}
      width={256}
      height={256}
      style={{
        width: size,
        height: size,
        ...(silhouette
          ? {
              filter: 'brightness(0) saturate(0) drop-shadow(0 0 2px rgba(245,176,79,0.45))',
              opacity: 0.88
            }
          : undefined)
      }}
      className="transition-[filter,opacity] duration-700"
      aria-label={silhouette ? 'Ismeretlen tükörkép' : 'Hős tükörképe'}
    />
  );
};
