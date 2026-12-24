import React, { useEffect, useRef } from 'react';
import { ZoneId } from '../types/game';
import { ZONE_LIGHTING } from '../utils/hdAssets';
import {
  START_GAME_MINUTES,
  STATIC_LIGHT_OCCLUDERS,
  ZONE_WINDOWS,
  getTimeOfDayLighting,
  rgbCss
} from '../utils/timeOfDay';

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

export interface OccluderBox {
  x: number; // canvas px
  y: number;
  w: number;
  h: number;
  opacity: number;
  spriteCanvas?: HTMLCanvasElement;
}

interface AtmosphericLightingCanvasProps {
  theme: 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';
  zoneId?: ZoneId;
  gameMinutes?: number;
  playerLightPct?: { x: number; y: number } | null;
  playerTargetRef?: React.RefObject<HTMLElement | null>;
  npcTargetsRef?: React.RefObject<Record<string, HTMLElement | null>>;
  dynamicLights?: { xPct: number; yPct: number; radius: number; color: string; intensity: number }[];
  burstTrigger?: { id: number; xPct: number; yPct: number; color: string } | null;
  className?: string;
}

/**
 * Draws the distant daytime/twilight exterior sky, drifting clouds & panelház blocks
 * strictly inside the bedroom window glass panes so the view outside tracks the clock.
 */
function drawBedroomExteriorView(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  ww: number,
  wh: number,
  tod: ReturnType<typeof getTimeOfDayLighting>,
  t: number,
  prefersReduced: boolean
) {
  const mix = tod.exteriorDayMix;
  if (mix <= 0.01) return;

  ctx.save();
  const panes = 3;
  const gap = ww * 0.025;
  const paneW = (ww - gap * (panes - 1)) / panes;

  // Clip strictly to the 3 individual window glass panes so frame & mullions stay crisp
  ctx.beginPath();
  for (let p = 0; p < panes; p++) {
    ctx.rect(wx + p * (paneW + gap) + 1, wy + 2, paneW - 2, wh - 4);
  }
  ctx.clip();

  // Sky gradient
  const skyGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  skyGrad.addColorStop(0, rgbCss(tod.extSkyTop, mix * 0.96));
  skyGrad.addColorStop(0.68, rgbCss(tod.extSkyBottom, mix * 0.94));
  skyGrad.addColorStop(1, rgbCss(tod.extHorizonGlow, mix * 0.72));
  ctx.fillStyle = skyGrad;
  ctx.fillRect(wx, wy, ww, wh);

  // Subtle solar disc / atmospheric haze drifting horizontally across the window by hour
  if (tod.skyProgress >= 0) {
    const sunX = wx + ww * (0.14 + tod.skyProgress * 0.72);
    const sunY = wy + wh * (0.64 - Math.sin(tod.skyProgress * Math.PI) * 0.44);
    const sunR = ww * 0.34;
    const sg = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, sunR);
    sg.addColorStop(0, rgbCss({ r: 255, g: 252, b: 230 }, mix * 0.88));
    sg.addColorStop(0.32, rgbCss(tod.extHorizonGlow, mix * 0.46));
    sg.addColorStop(1, rgbCss(tod.extHorizonGlow, 0));
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft drifting daylight clouds
  const drift = prefersReduced ? 0 : (t * 0.008) % 1;
  ctx.fillStyle = rgbCss({ r: 255, g: 250, b: 242 }, mix * 0.36);
  for (let c = 0; c < 4; c++) {
    const cx = wx + (((c * 0.31 + drift) % 1.25) - 0.12) * ww;
    const cy = wy + wh * (0.18 + (c % 2) * 0.16);
    ctx.beginPath();
    ctx.ellipse(cx, cy, ww * (0.13 + (c % 2) * 0.04), wh * 0.065, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant panelház silhouettes tinted by time-of-day aerial perspective
  ctx.fillStyle = rgbCss(tod.extBuildingTint, mix * 0.82);
  const blocks = [
    [0.02, 0.34, 0.2, 0.66],
    [0.24, 0.46, 0.18, 0.54],
    [0.44, 0.52, 0.2, 0.48],
    [0.66, 0.42, 0.22, 0.58],
    [0.86, 0.54, 0.16, 0.46]
  ];
  for (const [bx, by, bw, bh] of blocks) {
    ctx.fillRect(wx + bx * ww, wy + by * wh, bw * ww, bh * wh);
    // Tiny sunlit wall edge highlight
    ctx.fillStyle = rgbCss(tod.extHorizonGlow, mix * 0.22);
    ctx.fillRect(wx + (bx + (tod.beamSkewX > 0 ? 0 : bw - 0.025)) * ww, wy + by * wh, 0.025 * ww, bh * wh);
    ctx.fillStyle = rgbCss(tod.extBuildingTint, mix * 0.82);
  }

  // Tiny daytime window pane grid on distant blocks
  ctx.fillStyle = rgbCss(tod.extSkyBottom, mix * 0.42);
  for (const [bx, by, bw, bh] of blocks) {
    for (let r = 0; r < 5; r++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillRect(
          wx + (bx + 0.03 + col * (bw * 0.28)) * ww,
          wy + (by + 0.06 + r * (bh * 0.16)) * wh,
          Math.max(2, bw * ww * 0.14),
          Math.max(2, bh * wh * 0.07)
        );
      }
    }
  }

  ctx.restore();
}

export const AtmosphericLightingCanvas: React.FC<AtmosphericLightingCanvasProps> = ({
  theme,
  zoneId,
  gameMinutes = START_GAME_MINUTES,
  playerTargetRef,
  npcTargetsRef,
  dynamicLights = [],
  burstTrigger = null,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const beamCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const burstsRef = useRef<BurstEffect[]>([]);
  const lastBurstIdRef = useRef<number>(-1);
  const playerTargetRefHolder = useRef(playerTargetRef);
  const npcTargetsRefHolder = useRef(npcTargetsRef);
  const dynamicLightsRef = useRef(dynamicLights);
  const zoneIdRef = useRef(zoneId);
  const gameMinutesRef = useRef(gameMinutes);

  playerTargetRefHolder.current = playerTargetRef;
  npcTargetsRefHolder.current = npcTargetsRef;
  dynamicLightsRef.current = dynamicLights;
  zoneIdRef.current = zoneId;
  gameMinutesRef.current = gameMinutes;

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
      indoor_dust: ['255, 232, 186', '226, 234, 244', '255, 206, 130'],
      city_dust: ['255, 224, 150', '255, 245, 210', '148, 210, 255'],
      steam_embers: ['255, 175, 85', '255, 120, 45', '220, 228, 240'],
      golden_embers: ['255, 200, 90', '255, 130, 35', '255, 240, 170'],
      fireflies: ['185, 255, 230', '255, 235, 120', '110, 231, 255']
    };
    const colors = paletteByType[config.particleType];

    particlesRef.current = Array.from({ length: 96 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx:
        config.particleType === 'city_dust'
          ? (Math.random() - 0.3) * 0.018
          : (Math.random() - 0.5) * 0.018,
      vy:
        config.particleType === 'golden_embers' || config.particleType === 'steam_embers'
          ? -(0.015 + Math.random() * 0.03)
          : (Math.random() - 0.35) * 0.012,
      size:
        config.particleType === 'fireflies'
          ? 2 + Math.random() * 2.5
          : 0.9 + Math.random() * 2.1,
      alpha: 0.28 + Math.random() * 0.62,
      phase: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!beamCanvasRef.current) {
      beamCanvasRef.current = document.createElement('canvas');
    }
    const beamCanvas = beamCanvasRef.current;
    const bctx = beamCanvas.getContext('2d');
    if (!bctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (cw <= 0 || ch <= 0) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetW = Math.round(cw * dpr);
      const targetH = Math.round(ch * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Scratch canvas for silky soft volumetric 3D shafts & shadow carving
      if (beamCanvas.width !== Math.round(cw) || beamCanvas.height !== Math.round(ch)) {
        beamCanvas.width = Math.max(1, Math.round(cw));
        beamCanvas.height = Math.max(1, Math.round(ch));
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      // Always size buffers using pre-transform layout dimensions so CSS camera zoom (scale 1.48)
      // never causes 1/1.48 buffer clipping or offset on zone switches.
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (beamCanvas.width !== Math.round(w) || beamCanvas.height !== Math.round(h)) {
        beamCanvas.width = Math.max(1, Math.round(w));
        beamCanvas.height = Math.max(1, Math.round(h));
      }

      const rect = canvas.getBoundingClientRect();
      const invScaleX = rect.width > 0 ? w / rect.width : 1;
      const invScaleY = rect.height > 0 ? h / rect.height : 1;

      const config = ZONE_LIGHTING[theme];
      const curZoneId = zoneIdRef.current;
      const tod = getTimeOfDayLighting(gameMinutesRef.current);
      const isPanelIndoor = theme === 'panel' && Boolean(curZoneId);
      const zoneWindows = curZoneId ? ZONE_WINDOWS[curZoneId] : undefined;
      ctx.clearRect(0, 0, w, h);

      // Collect live occluders (static props + NPCs + player body — NO self-emitting player light!)
      const occluders: OccluderBox[] = [];
      if (curZoneId && STATIC_LIGHT_OCCLUDERS[curZoneId]) {
        for (const st of STATIC_LIGHT_OCCLUDERS[curZoneId]!) {
          occluders.push({
            x: st.x * w,
            y: st.y * h,
            w: st.w * w,
            h: st.h * h,
            opacity: st.opacity ?? 0.85
          });
        }
      }
      const getSpriteOccluder = (container: HTMLElement, opacity: number): OccluderBox | null => {
        const innerCanvas = container.querySelector('canvas') as HTMLCanvasElement | null;
        if (innerCanvas && innerCanvas.width > 0 && innerCanvas.height > 0) {
          const ir = innerCanvas.getBoundingClientRect();
          if (ir.width > 4 && ir.height > 4) {
            return {
              x: (ir.left - rect.left) * invScaleX,
              y: (ir.top - rect.top) * invScaleY,
              w: ir.width * invScaleX,
              h: ir.height * invScaleY,
              opacity,
              spriteCanvas: innerCanvas
            };
          }
        }
        // Fallback for non-canvas sprites (e.g. outdoor mini pixel sprites)
        const cr = container.getBoundingClientRect();
        if (cr.width <= 0 || cr.height <= 0) return null;
        const lx = (cr.left - rect.left) * invScaleX;
        const ly = (cr.top - rect.top) * invScaleY;
        const bw = cr.width * invScaleX;
        const bh = cr.height * invScaleY;
        return {
          x: lx + bw * 0.2,
          y: ly,
          w: bw * 0.6,
          h: bh * 0.96,
          opacity
        };
      };

      const npcMap = npcTargetsRefHolder.current?.current;
      if (npcMap) {
        for (const el of Object.values(npcMap)) {
          if (!el) continue;
          const box = getSpriteOccluder(el, 0.98);
          if (box) occluders.push(box);
        }
      }
      const playerEl = playerTargetRefHolder.current?.current;
      if (playerEl) {
        const box = getSpriteOccluder(playerEl, 1.0);
        if (box) occluders.push(box);
      }

      // Base ambient tint (inside panelház, ambient stays fixed; outdoors tracks full 24h cycle)
      ctx.fillStyle = config.ambientTint;
      ctx.fillRect(0, 0, w, h);

      if (!isPanelIndoor) {
        ctx.fillStyle = rgbCss(tod.outdoorTintColor, tod.outdoorTintAlpha);
        ctx.fillRect(0, 0, w, h);
        if (tod.daylightLiftAlpha > 0.01) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = rgbCss(tod.extSkyBottom, tod.daylightLiftAlpha * 0.34);
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }
      }

      // Exterior visible regions & window glass transforms
      if (isPanelIndoor && zoneWindows) {
        for (const win of zoneWindows) {
          const wx = win.x * w;
          const wy = win.y * h;
          const ww = win.w * w;
          const wh = win.h * h;

          if (win.kind === 'exterior') {
            // Right-side open street alley in panel_lobby: tracks full 24h sky & dims baked streetlamp by day
            ctx.fillStyle = rgbCss(tod.outdoorTintColor, tod.outdoorTintAlpha * 0.92);
            ctx.fillRect(wx, wy, ww, wh);
            if (tod.daylightLiftAlpha > 0.01) {
              ctx.save();
              ctx.globalCompositeOperation = 'screen';
              ctx.fillStyle = rgbCss(tod.extSkyBottom, tod.daylightLiftAlpha * 0.56);
              ctx.fillRect(wx, wy, ww, wh);
              ctx.restore();
            }
            // Dim the baked orange streetlamp head & bright warm cobblestone pool during daytime (lamp OFF!)
            const lampOffMix = Math.max(0, 1 - tod.outdoorLampFactor);
            if (lampOffMix > 0.02) {
              const lx = wx + ww * 0.72;
              const ly = wy + wh * 0.095;
              const headCool = ctx.createRadialGradient(lx, ly, 2, lx, ly, ww * 0.38);
              headCool.addColorStop(0, rgbCss({ r: 170, g: 185, b: 205 }, lampOffMix * 0.85));
              headCool.addColorStop(0.55, rgbCss({ r: 135, g: 148, b: 168 }, lampOffMix * 0.45));
              headCool.addColorStop(1, 'rgba(135, 148, 168, 0)');
              ctx.fillStyle = headCool;
              ctx.beginPath();
              ctx.arc(lx, ly, ww * 0.38, 0, Math.PI * 2);
              ctx.fill();

              // Cool down the baked warm orange light patch on the cobblestones
              ctx.save();
              ctx.globalCompositeOperation = 'saturation';
              ctx.fillStyle = `rgba(128, 128, 128, ${lampOffMix * 0.55})`;
              ctx.fillRect(wx + ww * 0.35, wy + wh * 0.05, ww * 0.65, wh * 0.65);
              ctx.restore();
            }
            // At night/dusk, illuminate the outdoor streetlamp warmly
            if (tod.outdoorLampFactor > 0.04) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              const lx = wx + ww * 0.72;
              const ly = wy + wh * 0.095;
              const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly + wh * 0.14, ww * 1.45);
              lg.addColorStop(0, rgbCss(tod.cityGlowColor, Math.min(0.65, 0.42 * tod.outdoorLampFactor)));
              lg.addColorStop(0.45, rgbCss(tod.cityGlowColor, Math.min(0.32, 0.18 * tod.outdoorLampFactor)));
              lg.addColorStop(1, rgbCss(tod.cityGlowColor, 0));
              ctx.fillStyle = lg;
              ctx.beginPath();
              ctx.arc(lx, ly + wh * 0.14, ww * 1.45, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
            continue;
          }

          if (win.kind === 'window' && curZoneId === 'room') {
            drawBedroomExteriorView(ctx, wx, wy, ww, wh, tod, t, prefersReduced);
            // Nighttime moon/city glass tint overlay over the baked skyline when dark
            if (tod.exteriorDayMix < 0.8) {
              const glassGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
              glassGrad.addColorStop(
                0,
                rgbCss(tod.windowGlassColor, tod.windowGlassAlpha * (1 - tod.exteriorDayMix * 0.6))
              );
              glassGrad.addColorStop(
                1,
                rgbCss(tod.cityGlowColor, tod.cityGlowAlpha * 0.48)
              );
              ctx.fillStyle = glassGrad;
              ctx.fillRect(wx, wy, ww, wh);
            }
            continue;
          }

          if (win.kind === 'frosted') {
            const glassGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
            if (tod.isNight) {
              glassGrad.addColorStop(0, rgbCss(tod.windowGlassColor, tod.windowGlassAlpha * 0.95));
              glassGrad.addColorStop(0.55, rgbCss(tod.beamColor, 0.16));
              glassGrad.addColorStop(1, rgbCss(tod.cityGlowColor, tod.cityGlowAlpha * 0.58));
            } else {
              glassGrad.addColorStop(0, rgbCss(tod.extSkyTop, 0.52 + tod.exteriorDayMix * 0.3));
              glassGrad.addColorStop(0.65, rgbCss(tod.extSkyBottom, 0.56 + tod.exteriorDayMix * 0.32));
              glassGrad.addColorStop(1, rgbCss(tod.beamColor, tod.beamAlpha * 0.68));
            }
            ctx.fillStyle = glassGrad;
            ctx.fillRect(wx, wy, ww, wh);
          }
        }
      }

      // Volumetric additive light pools (streetlamps turned OFF during day outdoors!)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const lampTimeScale = isPanelIndoor ? 1 : tod.outdoorLampFactor;
      const activeLamps =
        curZoneId === 'room'
          ? [{ xPct: 0.062, yPct: 0.628, radius: 135, color: '255, 196, 108', intensity: 0.34 }]
          : curZoneId === 'bathroom'
          ? [{ xPct: 0.242, yPct: 0.305, radius: 145, color: '255, 206, 128', intensity: 0.32 }]
          : config.lamps;
      if (lampTimeScale > 0.01) {
        for (let i = 0; i < activeLamps.length; i++) {
          const lamp = activeLamps[i];
          const baseFlicker =
            theme === 'panel' && curZoneId !== 'room' && curZoneId !== 'bathroom' && i === 2
              ? Math.sin(t * 17.5) > 0.88
                ? 0.62
                : 0.92 + Math.sin(t * 3.1) * 0.08
              : 0.93 + Math.sin(t * (2.2 + i * 0.7) + i * 2.1) * 0.07;
          const flicker = prefersReduced ? 1 : baseFlicker;
          const lx = lamp.xPct * w;
          const ly = lamp.yPct * h;
          const rad = lamp.radius * (w / 900) * (0.96 + flicker * 0.04);

          const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, rad);
          const lAlpha = lamp.intensity * flicker * lampTimeScale;
          grad.addColorStop(0, `rgba(${lamp.color}, ${lAlpha})`);
          grad.addColorStop(0.45, `rgba(${lamp.color}, ${lAlpha * 0.35})`);
          grad.addColorStop(1, `rgba(${lamp.color}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(lx, ly, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Dynamic entity/POI lights (REpont, Trafik, Healing stands, Cryptids)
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
      ctx.restore();

      // Update floating dust particles once per frame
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
      }

      // === TRUE 3D-FEELING VOLUMETRIC WINDOW SHAFTS WITH REAL-TIME SHADOW OCCLUSION ===
      if (isPanelIndoor && zoneWindows) {
        const shimmer = prefersReduced ? 1 : 0.96 + Math.sin(t * 0.85) * 0.04;
        const bw = beamCanvas.width;
        const bh = beamCanvas.height;

        for (const win of zoneWindows) {
          if (win.kind === 'exterior') continue;

          const wx = win.x * bw;
          const wy = win.y * bh;
          const ww = win.w * bw;
          const wh = win.h * bh;
          const strengthScale =
            win.kind === 'bounce' ? 0.42 : win.kind === 'frosted' ? 0.88 : 1.0;

          bctx.clearRect(0, 0, bw, bh);
          bctx.save();

          let dirX = tod.beamSkewX;
          let dirY = 1;
          let originX = wx + ww * 0.5;
          let originY = wy + wh * 0.12;

          if (win.kind === 'doorway') {
            // Soft blurred 3D volumetric inward wedge through the open lobby glass doors
            dirX = -1.0;
            dirY = 0.12 + tod.beamSkewX * 0.12;
            const reachX = Math.max(bw * 0.36, wx - bw * (0.16 + tod.beamLength * 0.22));
            const spread = bh * 0.14;
            originX = wx + ww * 0.85;
            originY = wy + wh * 0.5;

            bctx.filter = 'blur(16px)';
            const slices = 12;
            for (let s = 0; s < slices; s++) {
              const u = s / (slices - 1);
              const px = wx + ww * 0.6 + (reachX - (wx + ww * 0.6)) * u;
              const topY = wy - spread * 0.35 * u;
              const botY = wy + wh + spread * 0.55 * u;
              const sliceAlpha = (1 - u) * (1 - u * 0.35) * 0.22 * tod.beamAlpha * shimmer;
              bctx.fillStyle = rgbCss(tod.beamColor, sliceAlpha);
              bctx.beginPath();
              bctx.ellipse(px, (topY + botY) * 0.5, Math.max(8, ww * (0.7 + u * 2.1)), (botY - topY) * 0.52, 0, 0, Math.PI * 2);
              bctx.fill();
            }
            if (tod.cityGlowAlpha > 0.02) {
              const cg = bctx.createLinearGradient(wx + ww * 0.6, wy + wh * 0.7, reachX + bw * 0.04, wy + wh * 0.7);
              cg.addColorStop(0, rgbCss(tod.cityGlowColor, tod.cityGlowAlpha * 0.44 * shimmer));
              cg.addColorStop(1, rgbCss(tod.cityGlowColor, 0));
              bctx.fillStyle = cg;
              bctx.beginPath();
              bctx.moveTo(wx + ww * 0.6, wy + wh * 0.1);
              bctx.lineTo(wx + ww * 0.6, wy + wh);
              bctx.lineTo(reachX, wy + wh + spread * 0.45);
              bctx.lineTo(reachX, wy);
              bctx.closePath();
              bctx.fill();
            }
            bctx.filter = 'none';
          } else {
            // Soft feathered 3D ray-marched volumetric stack (zero hard edges!)
            const baseBottomY = (win.reachY ?? 0.92) * bh;
            const startBottomY = wy + wh;
            const maxVerticalDrop = Math.max(50, baseBottomY - startBottomY);
            const verticalDrop = maxVerticalDrop * Math.min(1.16, Math.max(0.58, tod.beamLength));
            const endY = Math.min(bh * 0.99, startBottomY + verticalDrop);
            const shiftX = tod.beamSkewX * (verticalDrop + wh * 0.6) * 0.88;
            const flare = Math.max(ww * 0.34, verticalDrop * 0.22);

            dirX = shiftX;
            dirY = Math.max(40, endY - wy);

            const panes = win.kind === 'window' ? win.panes ?? 1 : 1;
            const gap = panes > 1 ? ww * 0.032 : 0;
            const paneW = (ww - gap * (panes - 1)) / panes;

            // Layer 1: Wide soft volumetric atmospheric scatter (back-to-front depth falloff)
            const slices = 14;
            for (let s = 0; s < slices; s++) {
              const u = s / (slices - 1);
              const uEase = u * u * 0.35 + u * 0.65;
              const yMid = wy + wh * 0.48 + (endY - (wy + wh * 0.48)) * uEase;
              const xMid = wx + ww * 0.5 + shiftX * uEase;
              const rx = (ww * 0.52 + flare * uEase) * (1 + Math.sin(u * Math.PI) * 0.14);
              const ry = (wh * 0.48 + flare * 0.22) * (1 - u * 0.32);
              const atten = Math.pow(1 - u * 0.82, 1.35);
              const a = tod.beamAlpha * 0.09 * strengthScale * shimmer * atten;

              const scaleY = Math.max(0.28, ry / Math.max(1, rx));
              bctx.save();
              bctx.translate(xMid, yMid);
              bctx.scale(1, scaleY);
              const sg = bctx.createRadialGradient(0, 0, 2, 0, 0, rx);
              sg.addColorStop(0, rgbCss(tod.beamColor, a * 1.4));
              sg.addColorStop(0.55, rgbCss(tod.beamColor, a * 0.5));
              sg.addColorStop(1, rgbCss(tod.beamColor, 0));
              bctx.fillStyle = sg;
              bctx.beginPath();
              bctx.arc(0, 0, rx, 0, Math.PI * 2);
              bctx.fill();
              bctx.restore();
            }

            // Layer 2: Feathered Gaussian-blurred volumetric 3D light shafts per window pane
            bctx.filter = 'blur(14px)';
            for (let p = 0; p < panes; p++) {
              const px0 = wx + p * (paneW + gap) + paneW * 0.05;
              const px1 = wx + p * (paneW + gap) + paneW * 0.95;
              const pxMid = (px0 + px1) * 0.5;
              const shaftGrad = bctx.createLinearGradient(pxMid, wy, pxMid + shiftX, endY);
              shaftGrad.addColorStop(0, rgbCss(tod.beamColor, tod.beamAlpha * 0.42 * strengthScale * shimmer));
              shaftGrad.addColorStop(0.45, rgbCss(tod.beamColor, tod.beamAlpha * 0.19 * strengthScale * shimmer));
              shaftGrad.addColorStop(0.85, rgbCss(tod.beamColor, tod.beamAlpha * 0.06 * strengthScale * shimmer));
              shaftGrad.addColorStop(1, rgbCss(tod.beamColor, 0));

              bctx.fillStyle = shaftGrad;
              bctx.beginPath();
              bctx.moveTo(px0, wy + wh * 0.06);
              bctx.lineTo(px1, wy + wh * 0.06);
              bctx.lineTo(px1 + shiftX + flare * 0.48, endY);
              bctx.lineTo(px0 + shiftX - flare * 0.48, endY);
              bctx.closePath();
              bctx.fill();
            }

            // Volumetric softly blurred shifting sub-rays (adds real depth texture inside the air volume)
            bctx.filter = 'blur(7px)';
            for (let p = 0; p < panes; p++) {
              const px0 = wx + p * (paneW + gap);
              const subRays = panes > 1 ? 3 : 5;
              for (let r = 0; r < subRays; r++) {
                const frac = (r + 0.5) / subRays;
                const wobble = prefersReduced ? 0 : Math.sin(t * (0.65 + r * 0.17) + p * 2.1 + r) * 0.035;
                const rTopX = px0 + paneW * Math.min(0.92, Math.max(0.08, frac + wobble));
                const rW = Math.max(4, paneW * (0.1 + (r % 2) * 0.07));
                const rGrad = bctx.createLinearGradient(rTopX, wy, rTopX + shiftX, endY);
                const rAlpha = tod.beamAlpha * (0.12 + (r % 3) * 0.04) * strengthScale * shimmer;
                rGrad.addColorStop(0, rgbCss(tod.beamColor, rAlpha));
                rGrad.addColorStop(0.55, rgbCss(tod.beamColor, rAlpha * 0.35));
                rGrad.addColorStop(1, rgbCss(tod.beamColor, 0));
                bctx.fillStyle = rGrad;
                bctx.beginPath();
                bctx.moveTo(rTopX - rW * 0.5, wy + wh * 0.1);
                bctx.lineTo(rTopX + rW * 0.5, wy + wh * 0.1);
                bctx.lineTo(rTopX + shiftX + rW * 2.3, endY);
                bctx.lineTo(rTopX + shiftX - rW * 2.3, endY);
                bctx.closePath();
                bctx.fill();
              }
            }

            // Layer 3: Soft blurred elliptical floor light pools (never sharp rectangles!)
            bctx.filter = 'blur(18px)';
            const poolY = Math.min(bh * 0.92, endY - verticalDrop * 0.09);
            const poolRxBase = Math.max(paneW * 0.65, (paneW + flare * 0.45) * 0.58);
            const poolRy = Math.max(18, bh * 0.055 * (0.85 + tod.beamLength * 0.3));
            for (let p = 0; p < panes; p++) {
              const pCx = wx + p * (paneW + gap) + paneW * 0.5 + shiftX * 0.88;
              bctx.save();
              bctx.translate(pCx, poolY);
              bctx.scale(1, poolRy / Math.max(1, poolRxBase));
              const fg = bctx.createRadialGradient(0, 0, 2, 0, 0, poolRxBase);
              fg.addColorStop(0, rgbCss(tod.beamColor, tod.beamAlpha * 0.34 * strengthScale * shimmer));
              fg.addColorStop(0.58, rgbCss(tod.beamColor, tod.beamAlpha * 0.14 * strengthScale * shimmer));
              fg.addColorStop(1, rgbCss(tod.beamColor, 0));
              bctx.fillStyle = fg;
              bctx.beginPath();
              bctx.arc(0, 0, poolRxBase, 0, Math.PI * 2);
              bctx.fill();
              bctx.restore();
            }

            bctx.filter = 'none';

            // Layer 4: Nighttime sodium-vapor urban light pollution blended cleanly at the lower sill
            if (tod.cityGlowAlpha > 0.02) {
              const sillX = wx + ww * 0.5;
              const sillY = wy + wh;
              const cityRad = Math.max(ww * 1.15, bh * 0.28) * (win.kind === 'bounce' ? 0.58 : 1);
              const cg = bctx.createRadialGradient(sillX, sillY, 4, sillX, sillY + cityRad * 0.24, cityRad);
              cg.addColorStop(0, rgbCss(tod.cityGlowColor, tod.cityGlowAlpha * 0.5 * strengthScale * shimmer));
              cg.addColorStop(0.5, rgbCss(tod.cityGlowColor, tod.cityGlowAlpha * 0.18 * strengthScale * shimmer));
              cg.addColorStop(1, rgbCss(tod.cityGlowColor, 0));
              bctx.fillStyle = cg;
              bctx.beginPath();
              bctx.arc(sillX, sillY + cityRad * 0.18, cityRad, 0, Math.PI * 2);
              bctx.fill();
            }

            // Soft glass-edge fresnel bloom right around the opening
            const sillCx = wx + ww * 0.5;
            const sillCy = wy + wh * 0.55;
            const sillRad = Math.max(ww, wh) * 0.85;
            const sillGlow = bctx.createRadialGradient(
              sillCx,
              sillCy,
              ww * 0.08,
              sillCx,
              sillCy,
              sillRad
            );
            sillGlow.addColorStop(0, rgbCss(tod.beamColor, tod.beamAlpha * 0.2 * strengthScale * shimmer));
            sillGlow.addColorStop(0.55, rgbCss(tod.beamColor, tod.beamAlpha * 0.06 * strengthScale * shimmer));
            sillGlow.addColorStop(1, rgbCss(tod.beamColor, 0));
            bctx.fillStyle = sillGlow;
            bctx.beginPath();
            bctx.arc(sillCx, sillCy, sillRad, 0, Math.PI * 2);
            bctx.fill();
          }

          // === CRISP GLITTERING DUST MOTES illuminated EXCLUSIVELY inside the volumetric beam ===
          bctx.filter = 'none';
          bctx.globalCompositeOperation = 'source-atop';
          for (const p of particlesRef.current) {
            const twinkle = prefersReduced
              ? 0.9
              : 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * (2.6 + (p.phase % 2)) + p.phase), 2);
            const px = p.x * bw;
            const py = p.y * bh;
            const r = p.size * 1.15;
            const glintColor = tod.isNight ? { r: 220, g: 236, b: 255 } : { r: 255, g: 246, b: 214 };
            // Soft outer halo
            const mg = bctx.createRadialGradient(px, py, 0.2, px, py, r * 3.4);
            mg.addColorStop(0, rgbCss(glintColor, Math.min(1, p.alpha * 1.35 * twinkle)));
            mg.addColorStop(0.45, rgbCss(tod.beamColor, Math.min(0.6, p.alpha * 0.55 * twinkle)));
            mg.addColorStop(1, rgbCss(tod.beamColor, 0));
            bctx.fillStyle = mg;
            bctx.beginPath();
            bctx.arc(px, py, r * 3.4, 0, Math.PI * 2);
            bctx.fill();
            // Tiny crisp bright sparkling pinpoint core
            bctx.fillStyle = rgbCss({ r: 255, g: 255, b: 255 }, Math.min(1, twinkle * 0.95));
            bctx.beginPath();
            bctx.arc(px, py, Math.max(0.7, r * 0.58), 0, Math.PI * 2);
            bctx.fill();
          }

          // === REAL-TIME 2D SOFT SHADOW CARVING (breaks the 3D shaft cleanly behind anyone/anything in the beam!) ===
          bctx.globalCompositeOperation = 'destination-out';
          const rayLen = Math.hypot(dirX, dirY) || 1;
          const ux = dirX / rayLen;
          const uy = dirY / rayLen;
          const castDist = Math.max(bw, bh) * 0.85;

          for (const occ of occluders) {
            const cx = occ.x + occ.w * 0.5;
            const cy = occ.y + occ.h * 0.5;

            if (win.kind === 'doorway') {
              if (cx > originX + 12) continue;
              const top0Y = occ.y;
              const bot0Y = occ.y + occ.h;
              const tx = occ.x;
              bctx.filter = 'blur(6px)';
              bctx.fillStyle = `rgba(0, 0, 0, ${occ.opacity})`;
              bctx.beginPath();
              bctx.moveTo(tx + occ.w * 0.35, top0Y);
              bctx.lineTo(tx + occ.w * 0.35, bot0Y);
              bctx.lineTo(tx + ux * castDist, bot0Y + uy * castDist + occ.h * 0.18);
              bctx.lineTo(tx + ux * castDist, top0Y + uy * castDist - occ.h * 0.18);
              bctx.closePath();
              bctx.fill();
              bctx.filter = 'none';
            } else {
              if (cy + occ.h * 0.5 < originY) continue;
              if (occ.spriteCanvas) {
                // 1) Pixel-exact cutout directly on the character silhouette (cap, pom-pom, sleeves, gap between legs!)
                bctx.save();
                bctx.filter = 'none';
                bctx.globalAlpha = occ.opacity;
                bctx.drawImage(occ.spriteCanvas, occ.x, occ.y, occ.w, occ.h);

                // 2) Extruded volumetric shadow ray trailing down-ray from the exact character outline
                bctx.filter = 'blur(5px)';
                const steps = 16;
                const maxShadowDist = Math.min(castDist * 0.72, bh * 0.65);
                for (let s = 1; s <= steps; s++) {
                  const u = s / steps;
                  const dist = u * maxShadowDist;
                  bctx.globalAlpha = occ.opacity * Math.max(0.22, 0.95 - u * 0.65);
                  bctx.drawImage(
                    occ.spriteCanvas,
                    occ.x + ux * dist,
                    occ.y + uy * dist,
                    occ.w,
                    occ.h
                  );
                }
                bctx.restore();
              } else {
                const leftX = occ.x;
                const rightX = occ.x + occ.w;
                const topHeadY = occ.y;
                const botFeetY = occ.y + occ.h;
                const penumbra = Math.max(6, occ.w * 0.22);

                bctx.filter = 'blur(3px)';
                bctx.fillStyle = `rgba(0, 0, 0, ${occ.opacity})`;
                bctx.fillRect(leftX, topHeadY, occ.w, botFeetY - topHeadY);

                bctx.filter = 'blur(10px)';
                bctx.fillStyle = `rgba(0, 0, 0, ${occ.opacity})`;
                bctx.beginPath();
                bctx.moveTo(leftX + 2, topHeadY + 4);
                bctx.lineTo(rightX - 2, topHeadY + 4);
                bctx.lineTo(rightX + ux * castDist + penumbra * 1.4, topHeadY + uy * castDist);
                bctx.lineTo(leftX + ux * castDist - penumbra * 1.4, topHeadY + uy * castDist);
                bctx.closePath();
                bctx.fill();

                bctx.fillStyle = `rgba(0, 0, 0, ${occ.opacity * 0.45})`;
                bctx.beginPath();
                bctx.moveTo(leftX - penumbra * 0.6, topHeadY);
                bctx.lineTo(rightX + penumbra * 0.6, topHeadY);
                bctx.lineTo(rightX + ux * castDist + penumbra * 2.5, topHeadY + uy * castDist);
                bctx.lineTo(leftX + ux * castDist - penumbra * 2.5, topHeadY + uy * castDist);
                bctx.closePath();
                bctx.fill();
                bctx.filter = 'none';
              }
            }
          }

          bctx.restore();

          // Composite the carved 3D volumetric shaft onto the live world canvas
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.drawImage(beamCanvas, 0, 0, w, h);
          ctx.restore();
        }
      }

      // Crisp subtle cast floor shadows from occluders standing inside window light
      if (isPanelIndoor && zoneWindows) {
        const mainWin = zoneWindows.find((zw) => zw.kind === 'window' || zw.kind === 'frosted');
        if (mainWin && tod.beamAlpha > 0.15) {
          const sx = tod.beamSkewX * 0.65;
          const sy = Math.max(0.28, tod.beamLength * 0.42);
          ctx.save();
          for (const occ of occluders) {
            // Only cast visible shadow when occluder is within horizontal influence of the window
            const wLeft = (mainWin.x - 0.14) * w;
            const wRight = (mainWin.x + mainWin.w + 0.14) * w;
            const occCx = occ.x + occ.w * 0.5;
            if (occCx < wLeft || occCx > wRight || occ.y + occ.h < mainWin.y * h + mainWin.h * h * 0.5) {
              continue;
            }
            const footY = occ.y + occ.h;
            const shadowLen = Math.min(h * 0.22, occ.h * sy);
            const shadowEndX = occCx + shadowLen * sx;
            const shadowEndY = footY + shadowLen * 0.34;
            const shAlpha = Math.min(0.32, tod.beamAlpha * 0.38 * occ.opacity);
            const shGrad = ctx.createLinearGradient(occCx, footY, shadowEndX, shadowEndY);
            shGrad.addColorStop(0, `rgba(6, 10, 20, ${shAlpha})`);
            shGrad.addColorStop(1, 'rgba(6, 10, 20, 0)');
            ctx.fillStyle = shGrad;
            ctx.beginPath();
            ctx.moveTo(occ.x, footY - 2);
            ctx.lineTo(occ.x + occ.w, footY - 2);
            ctx.lineTo(shadowEndX + occ.w * 0.65, shadowEndY);
            ctx.lineTo(shadowEndX - occ.w * 0.65, shadowEndY);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Diagonal sun/moon god-ray beams for outdoor steppe & mystic themes (angled to live time of day!)
      if (theme === 'steppe' || theme === 'mystic') {
        const rayShift = tod.beamSkewX * h * 0.65;
        const beamAlpha = prefersReduced
          ? 0.035
          : tod.beamAlpha * 0.08 + Math.sin(t * 0.9) * 0.01;
        for (let b = 0; b < 3; b++) {
          const bx = (0.18 + b * 0.26) * w;
          const beam = ctx.createLinearGradient(bx, 0, bx + rayShift, h * 0.85);
          beam.addColorStop(0, rgbCss(tod.beamColor, beamAlpha * 1.8));
          beam.addColorStop(1, rgbCss(tod.beamColor, 0));
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(bx, 0);
          ctx.lineTo(bx + 70, 0);
          ctx.lineTo(bx + 140 + rayShift, h * 0.85);
          ctx.lineTo(bx + rayShift, h * 0.85);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Ambient floating particles (reduced indoors so dust shines brightest inside the 3D window shafts!)
      for (const p of particlesRef.current) {
        const twinkle = prefersReduced
          ? 0.8
          : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.0 + p.phase));
        const px = p.x * w;
        const py = p.y * h;
        const r = p.size * (theme === 'mystic' ? 1.5 : 1.0);
        const indoorDim = isPanelIndoor ? 0.34 : 1.0;
        const pg = ctx.createRadialGradient(px, py, 0.5, px, py, r * 3.2);
        pg.addColorStop(0, `rgba(${p.color}, ${p.alpha * twinkle * indoorDim})`);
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

        ctx.strokeStyle = burst.color;
        ctx.globalAlpha = Math.max(0, 1 - progress) * 0.85;
        ctx.lineWidth = Math.max(1, 5 * (1 - progress));
        ctx.beginPath();
        ctx.arc(bx, by, 14 + ease * 82, 0, Math.PI * 2);
        ctx.stroke();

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

      // Cinematic edge vignette for HD-2D depth (slightly lighter outdoors at midday)
      const vigScale = isPanelIndoor ? 1 : 0.72 + (1 - tod.exteriorDayMix) * 0.35;
      const vig = ctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        Math.min(w, h) * 0.28,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72
      );
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, `rgba(6, 9, 16, ${(config.vignetteStrength * vigScale).toFixed(3)})`);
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
