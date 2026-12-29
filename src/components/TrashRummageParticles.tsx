import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { PanelSpotPropType } from '../utils/panelBeggars';

export interface TrashRummageHandle {
  emit: (nx: number, ny: number, propKind: PanelSpotPropType) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'rect' | 'circle' | 'shard';
}

const PROP_PALETTES: Record<PanelSpotPropType, string[]> = {
  trash_bags: ['#2e3440', '#434c5e', '#d8dee9', '#a3be8c', '#8f7d65'],
  cardboard_box: ['#c49a6c', '#a67c52', '#e0c097', '#d8dee9', '#8b6f4e'],
  bottle_bag: ['#88c0d0', '#a3be8c', '#e5e9f0', '#5e81ac', '#d08770'],
  lomtalanitas_pile: ['#bf616a', '#c49a6c', '#d8dee9', '#7b8794', '#ebcb8b'],
  box_stack: ['#c49a6c', '#8d6748', '#f0e0c0', '#6d4c3d', '#b8b0a0']
};

export const TrashRummageParticles = React.forwardRef<TrashRummageHandle>(
  (_props, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const rafRef = useRef<number | null>(null);
    const lastTimeRef = useRef<number>(0);

    const startLoop = () => {
      if (rafRef.current !== null) return;
      lastTimeRef.current = performance.now();

      const tick = (now: number) => {
        const canvas = canvasRef.current;
        if (!canvas) {
          rafRef.current = null;
          return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          rafRef.current = null;
          return;
        }

        const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000));
        lastTimeRef.current = now;

        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (width > 0 && height > 0) {
          const dpr = window.devicePixelRatio || 1;
          if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, width, height);

          const next: Particle[] = [];
          for (const p of particlesRef.current) {
            p.life += dt;
            if (p.life >= p.maxLife) continue;
            p.vy += 420 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rotation += p.vRot * dt;

            const alpha = Math.max(0, 1 - p.life / p.maxLife);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;

            if (p.shape === 'circle') {
              ctx.beginPath();
              ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
              ctx.fill();
            } else if (p.shape === 'shard') {
              ctx.beginPath();
              ctx.moveTo(-p.size * 0.6, -p.size * 0.35);
              ctx.lineTo(p.size * 0.7, 0);
              ctx.lineTo(-p.size * 0.2, p.size * 0.5);
              ctx.closePath();
              ctx.fill();
            } else {
              ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
            }

            ctx.restore();
            next.push(p);
          }
          particlesRef.current = next;
        }

        if (particlesRef.current.length > 0) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
        }
      };

      rafRef.current = window.requestAnimationFrame(tick);
    };

    useImperativeHandle(ref, () => ({
      emit(nx: number, ny: number, propKind: PanelSpotPropType) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const w = canvas.clientWidth || 1;
        const h = canvas.clientHeight || 1;
        const ox = nx * w;
        const oy = ny * h;
        const palette = PROP_PALETTES[propKind] || PROP_PALETTES.trash_bags;
        const count = 9;

        for (let i = 0; i < count; i++) {
          const angle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
          const speed = 55 + Math.random() * 115;
          const shapeRoll = Math.random();
          particlesRef.current.push({
            x: ox + (Math.random() - 0.5) * 14,
            y: oy + (Math.random() - 0.5) * 8,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 35,
            size: 3 + Math.random() * 4.5,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 10,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.3,
            color: palette[Math.floor(Math.random() * palette.length)],
            shape: shapeRoll < 0.33 ? 'circle' : shapeRoll < 0.66 ? 'shard' : 'rect'
          });
        }

        startLoop();
      }
    }));

    useEffect(() => {
      return () => {
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ zIndex: 999 }}
        aria-hidden="true"
      />
    );
  }
);

TrashRummageParticles.displayName = 'TrashRummageParticles';
