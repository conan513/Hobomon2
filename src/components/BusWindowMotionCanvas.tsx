import React, { useEffect, useRef } from 'react';

interface BusWindowMotionCanvasProps {
  className?: string;
}

interface ExteriorLamp {
  side: -1 | 1;
  z: number; // 1.0 = far horizon, 0.05 = passing window
  heightOffset: number;
}

interface ExteriorBuilding {
  side: -1 | 1;
  z: number;
  depth: number;
  height: number;
  seed: number;
}

interface RainStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

// Half-resolution 16:9 backing buffer (688x384 = 4x fewer pixels than 1376x768) stretched smoothly behind the pixel-cutout bus window
const W = 688;
const H = 384;
// True one-point vanishing point aligned with the real windshield road
const VP_X = W * 0.642;
const VP_Y = H * 0.482;

// Deterministic pseudo-random helper for stable apartment window patterns
function hash01(seed: number, i: number, j: number): number {
  const n = Math.sin(seed * 127.1 + i * 311.7 + j * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * Full-bleed perspective-projected night Budapest exterior rendered BEHIND
 * `night_bus_cutout.png`. The real pixel-cutout foreground PNG provides exact
 * masking for all glass panes, passenger heads/rim-lights, hanging straps,
 * windshield wipers, rearview mirror, and vertical grab poles.
 */
export const BusWindowMotionCanvas: React.FC<BusWindowMotionCanvasProps> = ({
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lamps: ExteriorLamp[] = [];
    for (let i = 0; i < 6; i++) {
      lamps.push({ side: -1, z: 0.1 + (i / 6) * 0.92, heightOffset: 0.0 });
      lamps.push({ side: 1, z: 0.18 + (i / 6) * 0.92, heightOffset: 0.0 });
    }

    const buildings: ExteriorBuilding[] = [];
    for (let i = 0; i < 5; i++) {
      buildings.push({
        side: -1,
        z: 0.15 + i * 0.2,
        depth: 0.14 + hash01(i, 1, 2) * 0.05,
        height: 0.42 + hash01(i, 3, 4) * 0.26,
        seed: i * 17 + 3
      });
      buildings.push({
        side: 1,
        z: 0.1 + i * 0.2,
        depth: 0.14 + hash01(i, 5, 6) * 0.05,
        height: 0.45 + hash01(i, 7, 8) * 0.25,
        seed: i * 29 + 11
      });
    }

    const rain: RainStreak[] = Array.from({ length: 68 }, (_, i) => ({
      x: hash01(i, 9, 1) * W,
      y: hash01(i, 2, 7) * H * 0.72,
      len: 7 + hash01(i, 4, 8) * 10,
      speed: 260 + hash01(i, 3, 5) * 210,
      alpha: 0.15 + hash01(i, 6, 2) * 0.22
    }));

    // Pre-build static background gradients once instead of allocating per frame
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.72);
    skyGrad.addColorStop(0.0, '#04070f');
    skyGrad.addColorStop(0.42, '#0b1120');
    skyGrad.addColorStop(0.68, '#1d1925');
    skyGrad.addColorStop(0.76, '#17131a');
    skyGrad.addColorStop(1.0, '#090a10');

    const haze = ctx.createRadialGradient(VP_X, VP_Y + 3, 4, VP_X, VP_Y + 6, 145);
    haze.addColorStop(0, 'rgba(255, 165, 65, 0.28)');
    haze.addColorStop(0.45, 'rgba(180, 95, 35, 0.14)');
    haze.addColorStop(1, 'rgba(0, 0, 0, 0)');

    const roadGrad = ctx.createLinearGradient(0, VP_Y + 23, 0, VP_Y + 2);
    roadGrad.addColorStop(0, 'rgba(255, 148, 48, 0.2)');
    roadGrad.addColorStop(0.65, 'rgba(255, 168, 72, 0.08)');
    roadGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    const glassTint = ctx.createLinearGradient(0, 0, 0, H);
    glassTint.addColorStop(0, 'rgba(8, 12, 24, 0.26)');
    glassTint.addColorStop(0.5, 'rgba(12, 18, 34, 0.12)');
    glassTint.addColorStop(1, 'rgba(6, 9, 18, 0.30)');

    let rafId = 0;
    let lastTs = performance.now();
    let roadPhase = 0;

    const renderFrame = (dt: number) => {
      const speed = prefersReduced ? 0 : 0.25;
      roadPhase = (roadPhase + dt * (prefersReduced ? 0 : 2.3)) % 1;

      lamps.forEach((l) => {
        l.z -= dt * speed;
        if (l.z <= 0.04) l.z += 1.0;
      });
      buildings.forEach((b) => {
        b.z -= dt * speed * 0.65;
        if (b.z <= 0.04) {
          b.z += 1.0;
          b.seed += 13;
        }
      });

      ctx.clearRect(0, 0, W, H);

      // 1. Dark late-night rainy Budapest sky + wet asphalt horizon
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle horizon orange city glow ahead through the windshield
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, W, H);

      // 2. Wet moving road dashes through the front windshield
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 200, 120, 0.28)';
      for (let i = 0; i < 6; i++) {
        const z1 = 0.08 + ((i + roadPhase) % 6) * 0.15;
        const z2 = z1 + 0.065;
        const p1y = VP_Y + 0.055 * (H / z1) * 0.28;
        const p2y = VP_Y + 0.055 * (H / z2) * 0.28;
        ctx.lineWidth = Math.max(0.8, 1.4 * (1 - z1));
        ctx.beginPath();
        ctx.moveTo(VP_X, p1y);
        ctx.lineTo(VP_X, p2y);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Scrolling Budapest panel apartment block silhouettes (back to front)
      const sortedBuildings = [...buildings].sort((a, b) => b.z - a.z);
      for (const b of sortedBuildings) {
        const zNear = Math.max(0.06, b.z);
        const zFar = Math.max(0.08, b.z + b.depth);
        const sNear = 1 / (zNear * 1.45 + 0.25);
        const sFar = 1 / (zFar * 1.45 + 0.25);

        const lateral = b.side * 0.56 * W;
        const baseOff = 0.08 * H;
        const topOff = -b.height * H;

        const x1 = VP_X + lateral * sFar;
        const x2 = VP_X + lateral * sNear;
        const yBase1 = VP_Y + baseOff * sFar;
        const yBase2 = VP_Y + baseOff * sNear;
        const yTop1 = VP_Y + topOff * sFar;
        const yTop2 = VP_Y + topOff * sNear;

        const shade = Math.min(26, Math.floor(9 + (1 - b.z) * 14));
        ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 12})`;
        ctx.beginPath();
        ctx.moveTo(x1, yTop1);
        ctx.lineTo(x2, yTop2);
        ctx.lineTo(x2, yBase2);
        ctx.lineTo(x1, yBase1);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(x1, yTop1);
        ctx.lineTo(x2, yTop2);
        ctx.stroke();

        const cols = 4;
        const rows = 5;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const litChance = hash01(b.seed, r, c);
            if (litChance < 0.72) continue;
            const u0 = (c + 0.18) / cols;
            const u1 = (c + 0.64) / cols;
            const v0 = (r + 0.22) / rows;
            const v1 = (r + 0.62) / rows;

            const lx = x1 + (x2 - x1) * u0;
            const rx = x1 + (x2 - x1) * u1;
            const lyTop = (yTop1 + (yBase1 - yTop1) * v0) * (1 - u0) + (yTop2 + (yBase2 - yTop2) * v0) * u0;
            const ryTop = (yTop1 + (yBase1 - yTop1) * v0) * (1 - u1) + (yTop2 + (yBase2 - yTop2) * v0) * u1;
            const lyBot = (yTop1 + (yBase1 - yTop1) * v1) * (1 - u0) + (yTop2 + (yBase2 - yTop2) * v1) * u0;
            const ryBot = (yTop1 + (yBase1 - yTop1) * v1) * (1 - u1) + (yTop2 + (yBase2 - yTop2) * v1) * u1;

            ctx.fillStyle = litChance > 0.88 ? 'rgba(255, 206, 122, 0.72)' : 'rgba(255, 168, 72, 0.48)';
            ctx.beginPath();
            ctx.moveTo(lx, lyTop);
            ctx.lineTo(rx, ryTop);
            ctx.lineTo(rx, ryBot);
            ctx.lineTo(lx, lyBot);
            ctx.closePath();
            ctx.fill();
          }
        }
      }

      // 4. Wet curb + amber sodium reflection wash along the road plane
      ctx.fillStyle = roadGrad;
      ctx.fillRect(0, VP_Y + 2, W, H * 0.26);

      // 5. Passing sodium streetlamps rushing outward from vanishing point
      const sortedLamps = [...lamps].sort((a, b) => b.z - a.z);
      for (const l of sortedLamps) {
        const s = 1 / (l.z * 1.42 + 0.18);
        const poleX = VP_X + l.side * 0.34 * W * s;
        const lampHeadX = VP_X + l.side * 0.285 * W * s;
        const baseY = VP_Y + 0.068 * H * s;
        const headY = VP_Y - (0.145 + l.heightOffset) * H * s;

        ctx.strokeStyle = 'rgba(18, 22, 34, 0.88)';
        ctx.lineWidth = Math.max(0.8, 1.9 * s * 0.45);
        ctx.beginPath();
        ctx.moveTo(poleX, baseY);
        ctx.lineTo(poleX, headY + 2 * s);
        ctx.lineTo(lampHeadX, headY);
        ctx.stroke();

        const haloR = Math.max(5, 23 * s * 0.72);
        const halo = ctx.createRadialGradient(lampHeadX, headY, 0.5, lampHeadX, headY, haloR);
        halo.addColorStop(0, 'rgba(255, 240, 185, 0.96)');
        halo.addColorStop(0.24, 'rgba(255, 168, 56, 0.66)');
        halo.addColorStop(0.65, 'rgba(245, 118, 24, 0.20)');
        halo.addColorStop(1, 'rgba(245, 118, 24, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(lampHeadX, headY, haloR, 0, Math.PI * 2);
        ctx.fill();

        if (l.z < 0.34) {
          const streakAlpha = (1 - l.z / 0.34) * 0.56;
          const streakLen = (1 - l.z / 0.34) * 62 * s * 0.45;
          const sg = ctx.createLinearGradient(
            lampHeadX - l.side * streakLen,
            headY,
            lampHeadX + l.side * 6,
            headY
          );
          sg.addColorStop(0, 'rgba(255, 168, 56, 0)');
          sg.addColorStop(0.7, `rgba(255, 198, 96, ${streakAlpha.toFixed(3)})`);
          sg.addColorStop(1, `rgba(255, 236, 180, ${(streakAlpha * 0.85).toFixed(3)})`);
          ctx.fillStyle = sg;
          ctx.fillRect(
            Math.min(lampHeadX, lampHeadX - l.side * streakLen),
            headY - 2,
            Math.abs(streakLen) + 6,
            4
          );
        }

        const reflY = Math.min(H * 0.67, baseY - 1);
        const reflR = Math.max(4, 19 * s * 0.55);
        const refl = ctx.createRadialGradient(lampHeadX, reflY, 0.5, lampHeadX, reflY, reflR);
        refl.addColorStop(0, 'rgba(255, 158, 52, 0.36)');
        refl.addColorStop(1, 'rgba(255, 120, 24, 0)');
        ctx.fillStyle = refl;
        ctx.beginPath();
        ctx.ellipse(lampHeadX, reflY, reflR * 1.9, reflR * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Diagonal rain streaks sweeping across the night windows
      ctx.strokeStyle = 'rgba(200, 222, 255, 0.30)';
      ctx.lineWidth = 0.7;
      for (const r of rain) {
        r.x -= dt * r.speed * (prefersReduced ? 0 : 0.32);
        r.y += dt * r.speed * (prefersReduced ? 0 : 0.82);
        if (r.y > H * 0.72 || r.x < -20) {
          r.y = -10 - Math.random() * 70;
          r.x = Math.random() * (W + 60);
        }
        ctx.globalAlpha = r.alpha;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.36, r.y + r.len);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // 7. Subtle rainy glass tint behind the real pixel-cutout bus interior
      ctx.fillStyle = glassTint;
      ctx.fillRect(0, 0, W, H);
    };

    let lastDraw = 0;
    const tick = (now: number) => {
      if (!document.hidden && now - lastDraw >= 33) {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;
        lastDraw = now;
        renderFrame(dt);
      }
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    renderFrame(0.016);
    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    />
  );
};
