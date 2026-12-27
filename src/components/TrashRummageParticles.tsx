import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { PanelSpotPropType } from '../utils/panelBeggars';

export interface TrashRummageHandle {
  /** Emit a burst of hand-drawn debris particles at normalized map coords (0..1). */
  emit: (nx: number, ny: number, propType?: PanelSpotPropType) => void;
}

type DebrisKind = 'cardboard' | 'paper' | 'plastic' | 'dust' | 'cap' | 'foil';

interface DebrisParticle {
  x: number; // px in canvas space
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  size: number;
  age: number;
  life: number;
  kind: DebrisKind;
  color: string;
}

const CARDBOARD_COLORS = ['#8f6a46', '#a47d56', '#725132'];
const PAPER_COLORS = ['#e2ddd1', '#d4cec0', '#f1ece0'];
const PLASTIC_COLORS = ['#2a2f38', '#3c434f', '#1f232a'];
const CAP_COLORS = ['#2563eb', '#16a34a', '#dc2626', '#f8fafc'];
const FOIL_COLORS = ['#cbd5e1', '#94a3b8', '#e2e8f0'];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function chooseKind(propType?: PanelSpotPropType): { kind: DebrisKind; color: string } {
  const r = Math.random();
  if (propType === 'bottle_bag') {
    if (r < 0.28) return { kind: 'cap', color: pick(CAP_COLORS) };
    if (r < 0.56) return { kind: 'foil', color: pick(FOIL_COLORS) };
    if (r < 0.78) return { kind: 'paper', color: pick(['#dbeafe', '#e2e8f0', '#bfdbfe']) };
    return { kind: 'dust', color: '#cbd5e1' };
  }
  if (propType === 'cardboard_box' || propType === 'box_stack') {
    if (r < 0.45) return { kind: 'cardboard', color: pick(CARDBOARD_COLORS) };
    if (r < 0.72) return { kind: 'paper', color: pick(PAPER_COLORS) };
    if (r < 0.86) return { kind: 'dust', color: '#d6c8b2' };
    return { kind: 'plastic', color: pick(PLASTIC_COLORS) };
  }
  if (propType === 'lomtalanitas_pile') {
    if (r < 0.26) return { kind: 'cardboard', color: pick(CARDBOARD_COLORS) };
    if (r < 0.50) return { kind: 'paper', color: pick(PAPER_COLORS) };
    if (r < 0.72) return { kind: 'plastic', color: pick(PLASTIC_COLORS) };
    if (r < 0.84) return { kind: 'cap', color: pick(CAP_COLORS) };
    return { kind: 'dust', color: '#c8bfb0' };
  }
  // trash_bags / default
  if (r < 0.40) return { kind: 'plastic', color: pick(PLASTIC_COLORS) };
  if (r < 0.64) return { kind: 'paper', color: pick(PAPER_COLORS) };
  if (r < 0.78) return { kind: 'cap', color: pick(CAP_COLORS) };
  if (r < 0.88) return { kind: 'foil', color: pick(FOIL_COLORS) };
  return { kind: 'dust', color: '#b8bec7' };
}

export const TrashRummageParticles = React.forwardRef<TrashRummageHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<DebrisParticle[]>([]);
  const rafRef = useRef<number>(0);
  const lastTsRef = useRef<number>(0);

  const ensureLoop = () => {
    if (rafRef.current) return;
    lastTsRef.current = performance.now();

    const step = (now: number) => {
      const c = canvasRef.current;
      const ctx = c?.getContext('2d');
      if (!c || !ctx) {
        rafRef.current = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.008, (now - lastTsRef.current) / 1000));
      lastTsRef.current = now;

      const list = particlesRef.current;
      ctx.clearRect(0, 0, c.width, c.height);

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.age += dt;
        if (p.age >= p.life) {
          list.splice(i, 1);
          continue;
        }

        const isDust = p.kind === 'dust';
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (isDust) {
          p.vx *= 0.92;
          p.vy -= 18 * dt;
        } else {
          p.vx *= 0.96;
          p.vy += 420 * dt;
        }
        p.rot += p.vRot * dt;

        const lifeRatio = p.age / p.life;
        const alpha = lifeRatio < 0.65 ? 1 : Math.max(0, 1 - (lifeRatio - 0.65) / 0.35);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = isDust ? alpha * 0.45 : alpha;

        if (isDust) {
          ctx.fillStyle = p.color;
          const r = p.size * (0.7 + lifeRatio * 0.9);
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'cap') {
          ctx.fillStyle = p.color;
          ctx.strokeStyle = '#181416';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.55, p.size * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (p.kind === 'foil') {
          ctx.fillStyle = p.color;
          ctx.strokeStyle = '#1c1819';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-p.size * 0.6, -p.size * 0.25);
          ctx.lineTo(p.size * 0.45, -p.size * 0.45);
          ctx.lineTo(p.size * 0.65, p.size * 0.3);
          ctx.lineTo(-p.size * 0.35, p.size * 0.45);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (p.kind === 'plastic') {
          ctx.fillStyle = p.color;
          ctx.strokeStyle = '#0f1115';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(-p.size * 0.7, -p.size * 0.2);
          ctx.lineTo(p.size * 0.1, -p.size * 0.55);
          ctx.lineTo(p.size * 0.75, p.size * 0.1);
          ctx.lineTo(p.size * 0.05, p.size * 0.48);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          // cardboard or crumpled newspaper scrap
          ctx.fillStyle = p.color;
          ctx.strokeStyle = '#1c1819';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(-p.size * 0.55, -p.size * 0.38, p.size * 1.1, p.size * 0.76, 1.5);
          ctx.fill();
          ctx.stroke();
          if (p.kind === 'paper') {
            ctx.fillStyle = '#52525b';
            ctx.fillRect(-p.size * 0.32, -p.size * 0.12, p.size * 0.64, 1.3);
            ctx.fillRect(-p.size * 0.28, p.size * 0.08, p.size * 0.46, 1.2);
          }
        }

        ctx.restore();
      }

      if (list.length > 0) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  useImperativeHandle(ref, () => ({
    emit: (nx, ny, propType) => {
      const c = canvasRef.current;
      if (!c) return;
      const ox = nx * c.width;
      const oy = ny * c.height;
      const count = 8 + Math.floor(Math.random() * 5);
      for (let i = 0; i < count; i++) {
        const { kind, color } = chooseKind(propType);
        const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.15;
        const speed = kind === 'dust' ? 35 + Math.random() * 55 : 95 + Math.random() * 165;
        particlesRef.current.push({
          x: ox + (Math.random() - 0.5) * 38,
          y: oy + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (kind === 'dust' ? 12 : 45),
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 11,
          size: kind === 'dust' ? 8 + Math.random() * 10 : 7 + Math.random() * 8,
          age: 0,
          life: kind === 'dust' ? 0.52 + Math.random() * 0.22 : 0.48 + Math.random() * 0.34,
          kind,
          color
        });
      }
      if (particlesRef.current.length > 160) {
        particlesRef.current.splice(0, particlesRef.current.length - 160);
      }
      ensureLoop();
    }
  }));

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={1280}
      height={520}
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      style={{ zIndex: 1200 }}
      aria-hidden="true"
    />
  );
});

TrashRummageParticles.displayName = 'TrashRummageParticles';
