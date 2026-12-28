import React, { useEffect, useRef } from 'react';

interface SmokePuff {
  x: number;
  y: number;
  vy: number;
  vx: number;
  age: number;
  life: number;
  baseSize: number;
  grow: number;
  phase: number;
  swayAmp: number;
  swayFreq: number;
  alpha: number;
  warm: boolean;
}

/**
 * Lightweight canvas overlay spawning curling, drifting translucent smoke wisps
 * and a softly pulsing lit ember right above Zacis Gyula's desk ashtray.
 */
export const AshtraySmokeCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 180;
    const H = 240;
    canvas.width = W;
    canvas.height = H;

    // Origin near bottom-center matching the lit butt resting on the right rim of the ashtray
    const ORIGIN_X = W * 0.56;
    const ORIGIN_Y = H * 0.90;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const createPuff = (randomProgress = false): SmokePuff => {
      const life = 3.2 + Math.random() * 2.2;
      const age = randomProgress ? Math.random() * life : 0;
      const fromEmber = Math.random() < 0.72;
      return {
        x: ORIGIN_X + (fromEmber ? (Math.random() - 0.5) * 4 : (Math.random() - 0.5) * 14),
        y: ORIGIN_Y + (fromEmber ? 0 : 2 + Math.random() * 3),
        vy: 28 + Math.random() * 14,
        vx: -2.5 + Math.random() * 5,
        age,
        life,
        baseSize: fromEmber ? 2.6 + Math.random() * 1.4 : 4.2 + Math.random() * 2.0,
        grow: 18 + Math.random() * 16,
        phase: Math.random() * Math.PI * 2,
        swayAmp: 8 + Math.random() * 12,
        swayFreq: 0.9 + Math.random() * 0.85,
        alpha: fromEmber ? 0.24 + Math.random() * 0.1 : 0.14 + Math.random() * 0.08,
        warm: Math.random() < 0.35
      };
    };

    const puffs: SmokePuff[] = Array.from({ length: 26 }, () => createPuff(true));

    // Pre-build two soft radial sprites for crisp GPU-fast blitting without per-frame gradient allocations
    const makeSprite = (rgb: string) => {
      const s = document.createElement('canvas');
      s.width = 64;
      s.height = 64;
      const sc = s.getContext('2d')!;
      const g = sc.createRadialGradient(32, 32, 1, 32, 32, 32);
      g.addColorStop(0, `rgba(${rgb}, 0.85)`);
      g.addColorStop(0.4, `rgba(${rgb}, 0.36)`);
      g.addColorStop(0.75, `rgba(${rgb}, 0.08)`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      sc.fillStyle = g;
      sc.fillRect(0, 0, 64, 64);
      return s;
    };
    const coolSmokeSprite = makeSprite('210, 218, 224');
    const warmSmokeSprite = makeSprite('226, 216, 198');
    const emberSprite = makeSprite('255, 118, 42');

    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now * 0.001;

      ctx.clearRect(0, 0, W, H);

      // Subtle breathing ember glow right on the resting cigarette tip
      const pulse = prefersReduced
        ? 0.65
        : 0.48 + 0.32 * Math.sin(t * 2.8) + 0.18 * Math.sin(t * 6.3 + 1.1);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = Math.max(0.18, Math.min(0.95, pulse * 0.85));
      ctx.drawImage(emberSprite, ORIGIN_X - 7, ORIGIN_Y - 7, 14, 14);
      ctx.globalAlpha = Math.max(0.35, Math.min(1, pulse));
      ctx.fillStyle = '#ff9848';
      ctx.beginPath();
      ctx.arc(ORIGIN_X, ORIGIN_Y, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Rising curling smoke puffs
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        if (!prefersReduced) {
          p.age += dt;
          if (p.age >= p.life) {
            puffs[i] = createPuff(false);
            continue;
          }
        }
        const u = p.age / p.life;
        const heightGain = u * p.life * p.vy * (0.85 + 0.25 * u);
        const curlX =
          Math.sin(u * Math.PI * 2.2 * p.swayFreq + p.phase) * p.swayAmp * (0.35 + u * 1.15) +
          u * p.vx * p.life * 0.8;
        const px = p.x + curlX;
        const py = p.y - heightGain;
        const r = p.baseSize + p.grow * Math.pow(u, 0.85);
        const fadeIn = Math.min(1, u / 0.12);
        const fadeOut = Math.pow(1 - u, 1.45);
        const a = p.alpha * fadeIn * fadeOut * (prefersReduced ? 0.65 : 1);
        if (a <= 0.004) continue;

        ctx.globalAlpha = a;
        ctx.drawImage(p.warm ? warmSmokeSprite : coolSmokeSprite, px - r, py - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(lastTime);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Anchored precisely above the lit cigarette on the right rim of the ashtray (approx x=999, y=488 on 1376x768)
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none select-none absolute z-[1150]"
      style={{
        left: '72.6%',
        top: '63.55%',
        width: '10.2%',
        height: '24.5%',
        transform: 'translate(-56%, -90%)'
      }}
    />
  );
};
