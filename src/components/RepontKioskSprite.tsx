import React, { useEffect, useRef, useState } from 'react';
import { applyCharacterSurfaceFX } from '../utils/characterSurfaceFX';
import { DEFAULT_SEASON, START_GAME_MINUTES, SeasonId } from '../utils/timeOfDay';

const REPONT_KIOSK_URL = '/src/assets/images/repont_kiosk_v4_1798429665117.jpg';

let cachedCleanCanvas: HTMLCanvasElement | null = null;
let loadPromise: Promise<HTMLCanvasElement | null> | null = null;

function buildCleanKioskCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const sw = img.naturalWidth || 896;
  const sh = img.naturalHeight || 1200;
  const work = document.createElement('canvas');
  work.width = sw;
  work.height = sh;
  const wctx = work.getContext('2d', { willReadFrequently: true })!;
  wctx.imageSmoothingEnabled = true;
  wctx.imageSmoothingQuality = 'high';
  wctx.drawImage(img, 0, 0, sw, sh);

  const imgData = wctx.getImageData(0, 0, sw, sh);
  const d = imgData.data;

  // Border flood-fill chroma key for pure magenta (#FF00FF) so 100% of the
  // REpont chartreuse-yellow panels, blue ring/screen, black casing and white
  // stickers remain untouched.
  const isMagentaBg = (i: number) => {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    return r > 155 && b > 140 && g < 110 && r - g > 85 && b - g > 75;
  };

  const visited = new Uint8Array(sw * sh);
  const queue = new Int32Array(sw * sh);
  let head = 0;
  let tail = 0;

  const push = (x: number, y: number) => {
    const p = y * sw + x;
    if (visited[p]) return;
    if (!isMagentaBg(p * 4)) return;
    visited[p] = 1;
    queue[tail++] = p;
  };

  for (let x = 0; x < sw; x++) {
    push(x, 0);
    push(x, sh - 1);
  }
  for (let y = 0; y < sh; y++) {
    push(0, y);
    push(sw - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % sw;
    const y = (p - x) / sw;
    d[p * 4 + 3] = 0;
    if (x > 0) push(x - 1, y);
    if (x < sw - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < sh - 1) push(x, y + 1);
  }

  // Pull any 1-2px magenta anti-alias fringe pixels adjacent to transparency to dark ink
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const p = y * sw + x;
      if (d[p * 4 + 3] === 0) continue;
      const nearBg =
        visited[p - 1] ||
        visited[p + 1] ||
        visited[p - sw] ||
        visited[p + sw] ||
        visited[p - sw - 1] ||
        visited[p - sw + 1] ||
        visited[p + sw - 1] ||
        visited[p + sw + 1];
      if (!nearBg) continue;
      const i = p * 4;
      if (d[i] > d[i + 1] + 18 && d[i + 2] > d[i + 1] + 16) {
        d[i] = 20;
        d[i + 1] = 22;
        d[i + 2] = 20;
      }
    }
  }

  wctx.putImageData(imgData, 0, 0);

  // Tightly crop to opaque machine bounds so placement maps 1:1 to the storefront bay
  let minX = sw;
  let maxX = 0;
  let minY = sh;
  let maxY = 0;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (d[(y * sw + x) * 4 + 3] > 200) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cw = Math.max(1, maxX - minX + 1);
  const ch = Math.max(1, maxY - minY + 1);
  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const octx = out.getContext('2d')!;
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(work, minX, minY, cw, ch, 0, 0, cw, ch);
  return out;
}

function loadCleanKiosk(): Promise<HTMLCanvasElement | null> {
  if (cachedCleanCanvas) return Promise.resolve(cachedCleanCanvas);
  if (loadPromise) return loadPromise;
  loadPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        cachedCleanCanvas = buildCleanKioskCanvas(img);
        resolve(cachedCleanCanvas);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = REPONT_KIOSK_URL;
  });
  return loadPromise;
}

interface RepontKioskSpriteProps {
  onClick: () => void;
  bagCount: number;
  isNearPlayer: boolean;
  gameMinutes?: number;
  season?: SeasonId;
}

export const RepontKioskSprite: React.FC<RepontKioskSpriteProps> = ({
  onClick,
  bagCount,
  isNearPlayer,
  gameMinutes = START_GAME_MINUTES,
  season = DEFAULT_SEASON
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(Boolean(cachedCleanCanvas));
  const lightingBucket = Math.floor((((gameMinutes % 1440) + 1440) % 1440) / 15);

  useEffect(() => {
    let cancelled = false;
    loadCleanKiosk().then((clean) => {
      if (!cancelled && clean) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const c = canvasRef.current;
    const clean = cachedCleanCanvas;
    if (!c || !clean) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    // Match backing canvas aspect ratio to the exact cropped machine bounds
    const targetW = 240;
    const targetH = Math.max(1, Math.round((targetW * clean.height) / clean.width));
    if (c.width !== targetW || c.height !== targetH) {
      c.width = targetW;
      c.height = targetH;
    }

    const W = c.width;
    const H = c.height;
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Tight grounded contact shadow directly beneath the flat metal base plate
    ctx.save();
    ctx.fillStyle = 'rgba(8, 10, 14, 0.48)';
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.985, W * 0.49, H * 0.016, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Gentle brightness/saturation pull so the lime-yellow sits naturally outdoors
    // beside the weathered Nemzeti Dohánybolt while remaining legible at dusk
    ctx.save();
    ctx.filter = 'brightness(0.97) saturate(0.92) contrast(1.02)';
    ctx.drawImage(clean, 0, 0, W, H * 0.99);
    ctx.restore();

    applyCharacterSurfaceFX(ctx, W, H, {
      theme: 'urban',
      gameMinutes: lightingBucket * 15,
      season,
      strength: 0.74,
      floorAO: true
    });
  }, [ready, lightingBucket, season]);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title="REpont palackvisszaváltó automata"
      aria-label="REpont palackvisszaváltó automata megnyitása"
      className="group relative flex items-end justify-center w-full h-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
    >
      <canvas
        ref={canvasRef}
        width={240}
        height={340}
        className="relative w-full h-full object-contain object-bottom drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
      />
      {/* Clean interaction prompt styled in REpont dark charcoal, lime-yellow & blue */}
      <span
        className={`pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 text-[10px] font-bold tracking-tight rounded bg-[#161a1e]/95 text-[#d4e21a] border border-[#1fa8f0]/85 shadow-md transition-opacity duration-150 ${
          isNearPlayer ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        REpont · E{bagCount > 0 ? ` (${bagCount})` : ''}
      </span>
    </button>
  );
};
