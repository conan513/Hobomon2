import React, { useEffect, useRef } from 'react';
import { ZONE_LIGHTING } from '../utils/hdAssets';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  color: string;
}

interface BurstEffect {
  id: number;
  xPct: number;
  yPct: number;
  color: string;
  birth: number;
  duration: number;
  sparks: { angle: number; speed: number; size: number }[];
}

interface AtmosphericLightingCanvasProps {
  theme: 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';
  playerLightPct?: { x: number; y: number } | null;
  playerTargetRef?: React.RefObject<HTMLElement | null>;
  dynamicLights?: { xPct: number; yPct: number; radius: number; color: string; intensity: number }[];
  burstTrigger?: { id: number; xPct: number; yPct: number; color: string } | null;
  className?: string;
}

export const AtmosphericLightingCanvas: React.FC<AtmosphericLightingCanvasProps> = ({
  theme,
  playerLightPct = null,
  playerTargetRef,
  dynamicLights = [],
  burstTrigger = null,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const burstsRef = useRef<BurstEffect[]>([]);
  const lastBurstIdRef = useRef<number>(-1);
  const playerLightRef = useRef(playerLightPct);
  const playerTargetRefHolder = useRef(playerTargetRef);
  const dynamicLightsRef = useRef(dynamicLights);

  playerLightRef.current = playerLightPct;
  playerTargetRefHolder.current = playerTargetRef;
  dynamicLightsRef.current = dynamicLights;

  useEffect(() => {
    if (!burstTrigger || burstTrigger.id === lastBurstIdRef.current) return;
    lastBurstIdRef.current = burstTrigger.id;
    const sparks = Array.from({ length: 18 }, (_, i) => ({
      angle: (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.35,
      speed: 75 + Math.random() * 145,
      size: 2.5 + Math.random() * 3.5
    }));
    burstsRef.current.push({
      id: burstTrigger.id,
      xPct: burstTrigger.xPct,
      yPct: burstTrigger.yPct,
      color: burstTrigger.color,
      birth: performance.now(),
      duration: 520,
      sparks
    });
  }, [burstTrigger]);

  useEffect(() => {
    const config = ZONE_LIGHTING[theme];
    const paletteByType: Record<string, string[]> = {
      indoor_dust: ['255, 226, 170', '226, 232, 240', '255, 200, 115'],
      city_dust: ['255, 224, 150', '255, 245, 210', '148, 210, 255'],
      steam_embers: ['255, 175, 85', '255, 120, 45', '220, 228, 240'],
      golden_embers: ['255, 200, 90', '255, 130, 35', '255, 240, 170'],
      fireflies: ['185, 255, 230', '255, 235, 120', '110, 231, 255']
    };
    const colors = paletteByType[config.particleType];

    particlesRef.current = Array.from({ length: 40 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx:
        config.particleType === 'city_dust'
          ? (Math.random() - 0.3) * 0.018
          : (Math.random() - 0.5) * 0.022,
      vy:
        config.particleType === 'golden_embers' || config.particleType === 'steam_embers'
          ? -(0.015 + Math.random() * 0.03)
          : (Math.random() - 0.5) * 0.014,
      size:
        config.particleType === 'fireflies'
          ? 2 + Math.random() * 2.5
          : 1.5 + Math.random() * 2.8,
      alpha: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const config = ZONE_LIGHTING[theme];
      ctx.clearRect(0, 0, w, h);

      // Subtle atmospheric color wash
      ctx.fillStyle = config.ambientTint;
      ctx.fillRect(0, 0, w, h);

      // Volumetric additive light pools (streetlamps, fire, moonbeams)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < config.lamps.length; i++) {
        const lamp = config.lamps[i];
        const baseFlicker =
          theme === 'panel' && i === 2
            ? Math.sin(t * 17.5) > 0.88
              ? 0.62
              : 0.92 + Math.sin(t * 3.1) * 0.08
            : 0.9 + Math.sin(t * (2.2 + i * 0.7) + i * 2.1) * 0.1;
        const flicker = prefersReduced ? 1 : baseFlicker;
        const lx = lamp.xPct * w;
        const ly = lamp.yPct * h;
        const rad = lamp.radius * (w / 900) * (0.96 + flicker * 0.04);

        const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, rad);
        grad.addColorStop(0, `rgba(${lamp.color}, ${lamp.intensity * flicker})`);
        grad.addColorStop(0.45, `rgba(${lamp.color}, ${lamp.intensity * 0.35 * flicker})`);
        grad.addColorStop(1, `rgba(${lamp.color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dynamic entity/POI lights (e.g., player lantern, Cryptid shrines, REpont, Trafik)
      for (const dl of dynamicLightsRef.current) {
        const pulse = prefersReduced ? 1 : 0.88 + Math.sin(t * 3.1 + dl.xPct * 12) * 0.12;
        const lx = dl.xPct * w;
        const ly = dl.yPct * h;
        const rad = dl.radius * (w / 900);
        const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, rad);
        grad.addColorStop(0, `rgba(${dl.color}, ${dl.intensity * pulse})`);
        grad.addColorStop(0.5, `rgba(${dl.color}, ${dl.intensity * 0.28 * pulse})`);
        grad.addColorStop(1, `rgba(${dl.color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Player warm lantern halo — track live animated DOM rect when provided so light never jumps ahead
      let playerPos = playerLightRef.current;
      const targetEl = playerTargetRefHolder.current?.current;
      if (targetEl) {
        const elRect = targetEl.getBoundingClientRect();
        playerPos = {
          x: (elRect.left + elRect.width * 0.5 - rect.left) / w,
          y: (elRect.top + elRect.height * 0.5 - rect.top) / h
        };
      }
      if (playerPos) {
        const px = playerPos.x * w;
        const py = playerPos.y * h;
        const pr = 115 * (w / 820);
        const pulse = prefersReduced ? 1 : 0.94 + Math.sin(t * 3.4) * 0.06;
        const pg = ctx.createRadialGradient(px, py, 4, px, py, pr);
        pg.addColorStop(0, `rgba(255, 224, 140, ${0.34 * pulse})`);
        pg.addColorStop(0.5, `rgba(255, 190, 95, ${0.14 * pulse})`);
        pg.addColorStop(1, 'rgba(255, 190, 95, 0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Diagonal god-ray beams for steppe, mystic & panel stairwell themes
      if (theme === 'steppe' || theme === 'mystic' || theme === 'panel') {
        const beamColor =
          theme === 'steppe'
            ? '255, 210, 130'
            : theme === 'panel'
            ? '255, 218, 148'
            : '155, 240, 255';
        const beamAlpha = prefersReduced
          ? 0.04
          : (theme === 'panel' ? 0.032 : 0.045) + Math.sin(t * 0.9) * 0.012;
        for (let b = 0; b < (theme === 'panel' ? 2 : 3); b++) {
          const bx = (theme === 'panel' ? 0.28 + b * 0.34 : 0.18 + b * 0.26) * w;
          const beam = ctx.createLinearGradient(bx, 0, bx + 110, h * 0.85);
          beam.addColorStop(0, `rgba(${beamColor}, ${beamAlpha * 1.6})`);
          beam.addColorStop(1, `rgba(${beamColor}, 0)`);
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(bx, 0);
          ctx.lineTo(bx + 70, 0);
          ctx.lineTo(bx + 210, h * 0.85);
          ctx.lineTo(bx + 70, h * 0.85);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Animated atmospheric particles (fireflies / embers / dust / steam)
      for (const p of particlesRef.current) {
        if (!prefersReduced) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (config.particleType === 'fireflies') {
            p.x += Math.sin(t * 1.4 + p.phase) * 0.00045;
            p.y += Math.cos(t * 1.1 + p.phase) * 0.00035;
          }
          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;
          if (p.y < -0.02) p.y = 1.02;
          if (p.y > 1.02) p.y = -0.02;
        }
        const twinkle = prefersReduced
          ? 0.8
          : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.0 + p.phase));
        const px = p.x * w;
        const py = p.y * h;
        const r = p.size * (theme === 'mystic' ? 1.5 : 1.0);
        const pg = ctx.createRadialGradient(px, py, 0.5, px, py, r * 3.2);
        pg.addColorStop(0, `rgba(${p.color}, ${p.alpha * twinkle})`);
        pg.addColorStop(1, `rgba(${p.color}, 0)`);
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dynamic battle impact / shiny burst particles
      burstsRef.current = burstsRef.current.filter((b) => now - b.birth < b.duration);
      for (const burst of burstsRef.current) {
        const progress = (now - burst.birth) / burst.duration;
        const ease = 1 - Math.pow(1 - progress, 3);
        const bx = burst.xPct * w;
        const by = burst.yPct * h;

        // Shockwave ring
        ctx.strokeStyle = burst.color;
        ctx.globalAlpha = Math.max(0, 1 - progress) * 0.85;
        ctx.lineWidth = Math.max(1, 5 * (1 - progress));
        ctx.beginPath();
        ctx.arc(bx, by, 14 + ease * 82, 0, Math.PI * 2);
        ctx.stroke();

        // Spark projectiles
        ctx.fillStyle = burst.color;
        for (const sp of burst.sparks) {
          const sx = bx + Math.cos(sp.angle) * sp.speed * ease;
          const sy = by + Math.sin(sp.angle) * sp.speed * ease;
          const ss = Math.max(1, sp.size * (1 - progress * 0.7));
          ctx.fillRect(Math.round(sx - ss / 2), Math.round(sy - ss / 2), ss, ss);
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();

      // Cinematic edge vignette for HD-2D depth
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, `rgba(6, 9, 16, ${config.vignetteStrength})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
};
