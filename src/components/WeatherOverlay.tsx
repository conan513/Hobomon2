import React, { useEffect, useRef } from 'react';
import { normalizeWeatherId } from '../utils/weather';

interface WeatherOverlayProps {
  weather: string | null | undefined;
  className?: string;
}

interface WeatherDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  size: number;
  alpha: number;
  phase: number;
}

/**
 * Lightweight, pointer-events-none visual overlay for active Pokémon Gen 9 weather
 * (sun shimmer, rain streaks, sandstorm haze/grains, snowscape flakes).
 */
export const WeatherOverlay: React.FC<WeatherOverlayProps> = ({ weather, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const norm = normalizeWeatherId(weather);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (norm === 'clear') {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = Math.max(1, canvas.clientWidth);
    let height = Math.max(1, canvas.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = Math.max(1, canvas.clientWidth);
      height = Math.max(1, canvas.clientHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const isRain = norm === 'raindance' || norm === 'primordialsea';
    const isSand = norm === 'sandstorm';
    const isSnow = norm === 'snowscape' || norm === 'hail';
    const isSun = norm === 'sunnyday' || norm === 'desolateland';
    const heavy = norm === 'primordialsea' || norm === 'desolateland';

    const count = isRain ? (heavy ? 110 : 72) : isSand ? 64 : isSnow ? 56 : 18;
    const drops: WeatherDrop[] = Array.from({ length: count }, () => {
      if (isRain) {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: -115 - Math.random() * 55,
          vy: 560 + Math.random() * 260,
          len: 14 + Math.random() * 14,
          size: 1.1 + Math.random() * 0.7,
          alpha: 0.22 + Math.random() * 0.34,
          phase: Math.random() * Math.PI * 2
        };
      }
      if (isSand) {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 155 + Math.random() * 150,
          vy: 14 + Math.random() * 24,
          len: 8 + Math.random() * 16,
          size: 1.4 + Math.random() * 2.2,
          alpha: 0.16 + Math.random() * 0.26,
          phase: Math.random() * Math.PI * 2
        };
      }
      if (isSnow) {
        const isHail = norm === 'hail';
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: isHail ? -65 - Math.random() * 35 : -18 + Math.random() * 36,
          vy: isHail ? 320 + Math.random() * 140 : 38 + Math.random() * 44,
          len: 0,
          size: isHail ? 2 + Math.random() * 1.8 : 2 + Math.random() * 2.8,
          alpha: isHail ? 0.55 + Math.random() * 0.35 : 0.4 + Math.random() * 0.42,
          phase: Math.random() * Math.PI * 2
        };
      }
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: -6 + Math.random() * 12,
        vy: -10 - Math.random() * 12,
        len: 0,
        size: 1.8 + Math.random() * 2.6,
        alpha: 0.16 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2
      };
    });

    let lastTime = performance.now();
    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      if (isSun) {
        const pulse = 0.88 + 0.12 * Math.sin(now * 0.0014);
        const grad = ctx.createRadialGradient(
          width * 0.82,
          height * 0.08,
          10,
          width * 0.82,
          height * 0.08,
          Math.max(width, height) * 0.72
        );
        const boost = heavy ? 0.34 : 0.22;
        grad.addColorStop(0, `rgba(255, 224, 128, ${(boost * pulse).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(255, 186, 78, ${(boost * 0.38 * pulse).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 180, 60, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        for (const d of drops) {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          if (d.y < -10) {
            d.y = height + 8;
            d.x = Math.random() * width;
          }
          if (d.x < -10) d.x = width + 8;
          if (d.x > width + 10) d.x = -8;
          const a = d.alpha * (0.55 + 0.45 * Math.sin(now * 0.002 + d.phase));
          ctx.fillStyle = `rgba(255, 238, 175, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (isRain) {
        ctx.fillStyle = heavy ? 'rgba(15, 38, 76, 0.22)' : 'rgba(28, 52, 88, 0.14)';
        ctx.fillRect(0, 0, width, height);
        ctx.lineCap = 'round';
        for (const d of drops) {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          if (d.y > height + 20 || d.x < -20) {
            d.x = Math.random() * (width + 120);
            d.y = -20 - Math.random() * 60;
          }
          ctx.strokeStyle = `rgba(186, 230, 253, ${d.alpha.toFixed(3)})`;
          ctx.lineWidth = d.size;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x + d.vx * (d.len / 700), d.y + d.len);
          ctx.stroke();
        }
      } else if (isSand) {
        const haze = ctx.createLinearGradient(0, 0, width, height);
        haze.addColorStop(0, 'rgba(194, 148, 76, 0.16)');
        haze.addColorStop(0.5, 'rgba(168, 124, 58, 0.10)');
        haze.addColorStop(1, 'rgba(194, 148, 76, 0.18)');
        ctx.fillStyle = haze;
        ctx.fillRect(0, 0, width, height);

        for (const d of drops) {
          d.x += d.vx * dt;
          d.y += (d.vy + Math.sin(now * 0.003 + d.phase) * 14) * dt;
          if (d.x > width + 24) {
            d.x = -24;
            d.y = Math.random() * height;
          }
          if (d.y > height + 16) d.y = -12;
          ctx.fillStyle = `rgba(245, 208, 138, ${d.alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(d.x, d.y, d.len * 0.35, d.size * 0.55, 0.08, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (isSnow) {
        const isHail = norm === 'hail';
        ctx.fillStyle = isHail ? 'rgba(165, 212, 248, 0.12)' : 'rgba(205, 232, 255, 0.09)';
        ctx.fillRect(0, 0, width, height);
        for (const d of drops) {
          const sway = isHail ? 0 : Math.sin(now * 0.0018 + d.phase) * 20;
          d.x += (d.vx + sway) * dt;
          d.y += d.vy * dt;
          if (d.y > height + 12) {
            d.y = -12;
            d.x = Math.random() * width;
          }
          if (d.x < -12) d.x = width + 10;
          if (d.x > width + 12) d.x = -10;
          ctx.fillStyle = isHail
            ? `rgba(186, 230, 253, ${d.alpha.toFixed(3)})`
            : `rgba(240, 249, 255, ${d.alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [norm]);

  if (norm === 'clear') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
