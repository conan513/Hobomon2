import React, { useEffect, useRef } from 'react';

export type MenuSceneId = 'panel' | 'blaha' | 'kobanya' | 'odyssey';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'mote' | 'ember' | 'rain' | 'spore';
  wobble: number;
}

interface MenuLivingCanvasProps {
  sceneId: MenuSceneId;
  active: boolean;
}

const SCENE_COLORS: Record<MenuSceneId, string[]> = {
  panel: ['#f7c85c', '#fde68a', '#f5b942', '#cbd5e1'],
  blaha: ['#f7c85c', '#5eead4', '#fb923c', '#bae6fd'],
  kobanya: ['#5eead4', '#34d399', '#f7c85c', '#a7f3d0'],
  odyssey: ['#fb923c', '#fde047', '#f59e0b', '#fca5a5']
};

export const MenuLivingCanvas: React.FC<MenuLivingCanvasProps> = ({ sceneId, active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<MenuSceneId>(sceneId);
  sceneRef.current = sceneId;

  useEffect(() => {
    if (!active) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = [];
    const spawn = (init = false): Particle => {
      const s = sceneRef.current;
      const palette = SCENE_COLORS[s];
      const color = palette[Math.floor(Math.random() * palette.length)];

      if (s === 'blaha') {
        if (Math.random() < 0.62) {
          return {
            x: Math.random() * (width + 180) - 90,
            y: init ? Math.random() * height : -20 - Math.random() * 80,
            vx: -1.1 - Math.random() * 1.4,
            vy: 8.5 + Math.random() * 6.5,
            r: 1.2 + Math.random() * 1.2,
            alpha: 0.22 + Math.random() * 0.28,
            life: 0,
            maxLife: 180,
            color: Math.random() < 0.5 ? '#bae6fd' : '#fde68a',
            kind: 'rain',
            wobble: 0
          };
        }
        return {
          x: width * (0.38 + Math.random() * 0.62),
          y: init ? Math.random() * height : height * (0.55 + Math.random() * 0.45),
          vx: (Math.random() - 0.5) * 0.6,
          vy: -0.35 - Math.random() * 0.65,
          r: 1.8 + Math.random() * 2.8,
          alpha: 0.45 + Math.random() * 0.4,
          life: 0,
          maxLife: 160 + Math.random() * 140,
          color,
          kind: 'mote',
          wobble: Math.random() * Math.PI * 2
        };
      }

      if (s === 'kobanya') {
        return {
          x: width * (0.48 + Math.random() * 0.52),
          y: init ? Math.random() * height : height * (0.68 + Math.random() * 0.34),
          vx: (Math.random() - 0.5) * 0.55,
          vy: -0.45 - Math.random() * 0.9,
          r: 2 + Math.random() * 4.5,
          alpha: 0.32 + Math.random() * 0.45,
          life: 0,
          maxLife: 200 + Math.random() * 180,
          color,
          kind: 'spore',
          wobble: Math.random() * Math.PI * 2
        };
      }

      if (s === 'odyssey') {
        return {
          x: width * (0.32 + Math.random() * 0.6),
          y: init ? Math.random() * height : height * (0.72 + Math.random() * 0.25),
          vx: 0.15 + (Math.random() - 0.35) * 0.9,
          vy: -1.1 - Math.random() * 1.9,
          r: 1.6 + Math.random() * 2.6,
          alpha: 0.6 + Math.random() * 0.38,
          life: 0,
          maxLife: 150 + Math.random() * 130,
          color,
          kind: 'ember',
          wobble: Math.random() * Math.PI * 2
        };
      }

      // panel courtyard warm sodium dust motes
      return {
        x: Math.random() * width,
        y: init ? Math.random() * height : height * (0.1 + Math.random() * 0.85),
        vx: -0.2 + Math.random() * 0.5,
        vy: -0.25 - Math.random() * 0.45,
        r: 1.5 + Math.random() * 2.8,
        alpha: 0.35 + Math.random() * 0.45,
        life: 0,
        maxLife: 220 + Math.random() * 160,
        color,
        kind: 'mote',
        wobble: Math.random() * Math.PI * 2
      };
    };

    const TARGET_COUNT = 54;
    for (let i = 0; i < TARGET_COUNT; i++) {
      particles.push(spawn(true));
    }

    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min((now - lastTime) / 16.67, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      while (particles.length < TARGET_COUNT) {
        particles.push(spawn(false));
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        p.wobble += 0.04 * dt;

        if (p.kind === 'rain') {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y > height + 30 || p.x < -60) {
            particles[i] = spawn(false);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.r * 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2);
          ctx.stroke();
          ctx.restore();
          continue;
        }

        const driftX = p.kind === 'ember' ? Math.sin(p.wobble * 1.4) * 0.45 : Math.sin(p.wobble) * 0.25;
        p.x += (p.vx + driftX) * dt;
        p.y += p.vy * dt;

        const lifeRatio = p.life / p.maxLife;
        const fade = lifeRatio < 0.15 ? lifeRatio / 0.15 : lifeRatio > 0.78 ? (1 - lifeRatio) / 0.22 : 1;
        if (lifeRatio >= 1 || p.y < -30 || p.x < -40 || p.x > width + 40) {
          particles[i] = spawn(false);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha * fade);
        if (p.kind === 'spore') {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.4);
          g.addColorStop(0, p.color);
          g.addColorStop(1, 'rgba(94, 234, 212, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'ember') {
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[14]"
    />
  );
};
