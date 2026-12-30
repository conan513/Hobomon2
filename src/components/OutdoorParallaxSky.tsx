import React, { useImperativeHandle, useRef } from 'react';
import { ZoneId } from '../types/game';
import { SeasonId, getTimeOfDayLighting } from '../utils/timeOfDay';
import type { BattleWeatherId } from '../utils/weather';
import distantSkylineImg from '../assets/images/budapest_distant_skyline_cutout.png';

export interface OutdoorParallaxSkyHandle {
  /**
   * Updates GPU-composited background parallax layers in real time (zero React re-renders).
   * @param txDeltaPct Camera X offset relative to center of wide zone (in stage % units, negative = camera moved right)
   */
  setParallax: (txDeltaPct: number) => void;
}

interface OutdoorParallaxSkyProps {
  zoneId: ZoneId;
  gameMinutes: number;
  season: SeasonId;
  weatherId: BattleWeatherId;
}

// Subtle counter-shift inside cameraStageRef (stage itself moves at 1.0x):
// - Sky/clouds counter-shift -0.10 -> net 0.90x world speed (just a whisper slower than the street)
// - Distant Budapest skyline counter-shift -0.05 -> net 0.95x world speed (subtle depth behind roofs)
const SKY_PARALLAX_K = -0.10;
const SKYLINE_PARALLAX_K = -0.05;

export const SKY_PARALLAX_ZONES: ReadonlySet<ZoneId> = new Set<ZoneId>([
  'panel_parking',
  'panel_courtyard',
  'panel_garages'
]);

const STARS: { x: number; y: number; s: number; a: number }[] = [
  { x: 6, y: 8, s: 2, a: 0.78 },
  { x: 11, y: 18, s: 1.5, a: 0.55 },
  { x: 17, y: 5, s: 2, a: 0.85 },
  { x: 23, y: 14, s: 1.5, a: 0.62 },
  { x: 29, y: 7, s: 2.2, a: 0.74 },
  { x: 35, y: 20, s: 1.4, a: 0.5 },
  { x: 42, y: 6, s: 2, a: 0.8 },
  { x: 48, y: 15, s: 1.5, a: 0.58 },
  { x: 54, y: 9, s: 2.2, a: 0.76 },
  { x: 61, y: 4, s: 1.6, a: 0.68 },
  { x: 67, y: 17, s: 2, a: 0.72 },
  { x: 74, y: 7, s: 1.5, a: 0.64 },
  { x: 80, y: 13, s: 2.2, a: 0.82 },
  { x: 87, y: 6, s: 1.6, a: 0.6 },
  { x: 93, y: 16, s: 2, a: 0.75 },
  { x: 14, y: 25, s: 1.4, a: 0.45 },
  { x: 39, y: 24, s: 1.5, a: 0.48 },
  { x: 58, y: 22, s: 1.4, a: 0.42 },
  { x: 76, y: 24, s: 1.6, a: 0.46 },
  { x: 89, y: 23, s: 1.4, a: 0.44 }
];

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function rgbStr(r: number, g: number, b: number, a = 1): string {
  return a < 1 ? `rgba(${r},${g},${b},${a.toFixed(3)})` : `rgb(${r},${g},${b})`;
}

function blendRgb(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [lerp(c1[0], c2[0], k), lerp(c1[1], c2[1], k), lerp(c1[2], c2[2], k)];
}

/**
 * Multi-plane parallax sky & distant Budapest skyline rendered strictly behind skycut outdoor backdrops.
 * Dynamically responds to BOTH weather (clear, sunnyday, raindance, sandstorm, snowscape) and time of day.
 */
export const OutdoorParallaxSky = React.forwardRef<
  OutdoorParallaxSkyHandle,
  OutdoorParallaxSkyProps
>(({ zoneId, gameMinutes, season, weatherId }, ref) => {
  const skyLayerRef = useRef<HTMLDivElement | null>(null);
  const skylineLayerRef = useRef<HTMLDivElement | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      setParallax(txDeltaPct: number) {
        if (skyLayerRef.current) {
          skyLayerRef.current.style.transform = `translate3d(${(txDeltaPct * SKY_PARALLAX_K).toFixed(3)}%, 0, 0)`;
        }
        if (skylineLayerRef.current) {
          skylineLayerRef.current.style.transform = `translate3d(${(txDeltaPct * SKYLINE_PARALLAX_K).toFixed(3)}%, 0, 0)`;
        }
      }
    }),
    []
  );

  if (!SKY_PARALLAX_ZONES.has(zoneId)) return null;

  const isWide = zoneId === 'panel_parking' || zoneId === 'panel_courtyard';
  const tod = getTimeOfDayLighting(gameMinutes, season);
  const dayMix = Math.max(0, Math.min(1, tod.exteriorDayMix));
  const isGolden = tod.phaseId === 'golden' || tod.phaseId === 'dawn';

  // Base time-of-day sky colors
  let topRgb: [number, number, number] = [tod.extSkyTop.r, tod.extSkyTop.g, tod.extSkyTop.b];
  let botRgb: [number, number, number] = [tod.extSkyBottom.r, tod.extSkyBottom.g, tod.extSkyBottom.b];
  let cloudColor = dayMix > 0.4 ? 'rgba(244,248,252,0.52)' : 'rgba(84,102,134,0.34)';
  let cloudDuration = '120s';
  let cloudOpacity = 0.55;
  let starOpacity = Math.max(0, (1 - dayMix * 2.1) * 0.85);
  let skylineFilter = `brightness(${(0.36 + dayMix * 0.68).toFixed(2)}) saturate(${(0.65 + dayMix * 0.25).toFixed(2)})`;
  let skylineOpacity = 0.92;
  let horizonHazeColor = isGolden
    ? 'rgba(255,190,120,0.28)'
    : dayMix > 0.4
    ? 'rgba(182,208,228,0.26)'
    : 'rgba(14,22,42,0.44)';

  // Weather overrides blended smoothly with day/night brightness
  if (weatherId === 'sunnyday') {
    const sunnyTop: [number, number, number] = isGolden ? [86, 132, 198] : [62, 138, 218];
    const sunnyBot: [number, number, number] = isGolden ? [255, 206, 146] : [206, 232, 250];
    topRgb = blendRgb(topRgb, sunnyTop, 0.72 * Math.max(0.25, dayMix));
    botRgb = blendRgb(botRgb, sunnyBot, 0.72 * Math.max(0.25, dayMix));
    cloudColor = 'rgba(255,252,240,0.68)';
    cloudDuration = '100s';
    cloudOpacity = dayMix > 0.2 ? 0.62 : 0.24;
    skylineFilter = `brightness(${(0.42 + dayMix * 0.74).toFixed(2)}) saturate(0.82) sepia(${isGolden ? '0.24' : '0.10'})`;
    horizonHazeColor = dayMix > 0.35 ? 'rgba(255,232,174,0.34)' : 'rgba(28,36,56,0.35)';
  } else if (weatherId === 'raindance') {
    const rainTop: [number, number, number] = [34, 46, 62];
    const rainBot: [number, number, number] = [78, 96, 114];
    topRgb = blendRgb(topRgb, rainTop, 0.78);
    botRgb = blendRgb(botRgb, rainBot, 0.72);
    cloudColor = 'rgba(42,54,68,0.72)';
    cloudDuration = '55s';
    cloudOpacity = 0.92;
    starOpacity = 0;
    skylineFilter = `brightness(${(0.30 + dayMix * 0.38).toFixed(2)}) saturate(0.42) contrast(0.86)`;
    skylineOpacity = 0.74;
    horizonHazeColor = 'rgba(92,114,134,0.44)';
  } else if (weatherId === 'sandstorm') {
    const sandTop: [number, number, number] = [148, 108, 66];
    const sandBot: [number, number, number] = [208, 166, 112];
    topRgb = blendRgb(topRgb, sandTop, 0.78 * (0.45 + dayMix * 0.55));
    botRgb = blendRgb(botRgb, sandBot, 0.80 * (0.45 + dayMix * 0.55));
    cloudColor = 'rgba(218,176,118,0.58)';
    cloudDuration = '38s';
    cloudOpacity = 0.88;
    starOpacity = 0;
    skylineFilter = `brightness(${(0.42 + dayMix * 0.44).toFixed(2)}) sepia(0.72) saturate(0.88) contrast(0.84)`;
    skylineOpacity = 0.68;
    horizonHazeColor = 'rgba(216,174,116,0.52)';
  } else if (weatherId === 'snowscape') {
    const snowTop: [number, number, number] = [116, 134, 154];
    const snowBot: [number, number, number] = [196, 210, 224];
    topRgb = blendRgb(topRgb, snowTop, 0.76 * (0.4 + dayMix * 0.6));
    botRgb = blendRgb(botRgb, snowBot, 0.80 * (0.4 + dayMix * 0.6));
    cloudColor = 'rgba(226,236,246,0.70)';
    cloudDuration = '75s';
    cloudOpacity = 0.86;
    starOpacity = 0;
    skylineFilter = `brightness(${(0.46 + dayMix * 0.52).toFixed(2)}) saturate(0.32) contrast(0.80)`;
    skylineOpacity = 0.66;
    horizonHazeColor = 'rgba(214,228,242,0.50)';
  }

  // Slight zone-specific vertical anchor so the hazy Budapest domes peek naturally above roofs
  const skylineTopPct = zoneId === 'panel_garages' ? 8 : 3;
  const skylineHeightPct = zoneId === 'panel_garages' ? 38 : 36;

  return (
    <div
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      {/* Plane 0: Sky gradient + stars + sun/moon glow + drifting weather clouds (0.22x world speed) */}
      <div
        ref={skyLayerRef}
        className="absolute top-0 h-[56%]"
        style={{
          left: isWide ? '-18%' : '0%',
          width: isWide ? '136%' : '100%',
          willChange: isWide ? 'transform' : 'auto',
          background: `linear-gradient(180deg, ${rgbStr(topRgb[0], topRgb[1], topRgb[2])} 0%, ${rgbStr(botRgb[0], botRgb[1], botRgb[2])} 82%, ${rgbStr(botRgb[0], botRgb[1], botRgb[2])} 100%)`
        }}
      >
        {/* Subtle distant twinkling stars on clear nights */}
        {starOpacity > 0.04 && (
          <div className="absolute inset-0" style={{ opacity: starOpacity }}>
            {STARS.map((st, idx) => (
              <span
                key={idx}
                className="absolute rounded-full bg-[#eef4ff]"
                style={{
                  left: `${st.x}%`,
                  top: `${st.y}%`,
                  width: `${st.s}px`,
                  height: `${st.s}px`,
                  opacity: st.a
                }}
              />
            ))}
          </div>
        )}

        {/* Warm solar / cool lunar atmospheric bloom on the sky horizon */}
        {(weatherId === 'clear' || weatherId === 'sunnyday') && (
          <div
            className="absolute inset-x-0 bottom-0 h-[75%]"
            style={{
              background:
                dayMix > 0.25
                  ? `radial-gradient(ellipse 42% 85% at ${Math.round(25 + tod.bodyAzimuthX * 50)}% 38%, rgba(255,${isGolden ? 210 : 244},${isGolden ? 148 : 206},${(weatherId === 'sunnyday' ? 0.44 : 0.22) * dayMix}), transparent 72%)`
                  : `radial-gradient(ellipse 28% 58% at ${Math.round(28 + tod.bodyAzimuthX * 44)}% 30%, rgba(188,214,255,0.22), transparent 68%)`
            }}
          />
        )}

        {/* Soft GPU-drifting weather cloud banks */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ opacity: cloudOpacity }}
        >
          <div
            className="absolute top-[6%] left-0 flex w-[200%] h-[42%] animate-parallax-cloud-drift"
            style={{ animationDuration: cloudDuration }}
          >
            {[0, 1].map((half) => (
              <div key={half} className="relative w-1/2 h-full">
                <div
                  className="absolute top-[10%] left-[4%] w-[28%] h-[68%] rounded-full"
                  style={{ background: `radial-gradient(ellipse, ${cloudColor} 0%, transparent 72%)` }}
                />
                <div
                  className="absolute top-[22%] left-[28%] w-[36%] h-[74%] rounded-full"
                  style={{ background: `radial-gradient(ellipse, ${cloudColor} 0%, transparent 72%)` }}
                />
                <div
                  className="absolute top-[8%] left-[60%] w-[30%] h-[66%] rounded-full"
                  style={{ background: `radial-gradient(ellipse, ${cloudColor} 0%, transparent 72%)` }}
                />
                <div
                  className="absolute top-[28%] left-[82%] w-[22%] h-[62%] rounded-full"
                  style={{ background: `radial-gradient(ellipse, ${cloudColor} 0%, transparent 72%)` }}
                />
              </div>
            ))}
          </div>
          <div
            className="absolute top-[24%] left-0 flex w-[200%] h-[38%] animate-parallax-cloud-drift-slow"
            style={{ animationDuration: `calc(${cloudDuration} * 1.45)` }}
          >
            {[0, 1].map((half) => (
              <div key={half} className="relative w-1/2 h-full">
                <div
                  className="absolute top-[16%] left-[14%] w-[34%] h-[72%] rounded-full"
                  style={{ background: `radial-gradient(ellipse, ${cloudColor} 0%, transparent 74%)` }}
                />
                <div
                  className="absolute top-[10%] left-[52%] w-[38%] h-[76%] rounded-full"
                  style={{ background: `radial-gradient(ellipse, ${cloudColor} 0%, transparent 74%)` }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Occasional distant silent storm-cloud lightning flicker during raindance */}
        {weatherId === 'raindance' && (
          <div
            className="absolute inset-0 animate-parallax-lightning"
            style={{
              background: 'radial-gradient(ellipse 60% 70% at 62% 28%, rgba(210,232,255,0.45), transparent 70%)'
            }}
          />
        )}
      </div>

      {/* Plane 1: Very distant misty Budapest skyline silhouette (0.48x world speed) */}
      <div
        ref={skylineLayerRef}
        className="absolute"
        style={{
          left: isWide ? '-14%' : '0%',
          width: isWide ? '128%' : '100%',
          top: `${skylineTopPct}%`,
          height: `${skylineHeightPct}%`,
          opacity: skylineOpacity,
          willChange: isWide ? 'transform' : 'auto',
          filter: skylineFilter
        }}
      >
        {isWide ? (
          <div className="flex w-full h-full">
            <img
              src={distantSkylineImg}
              alt=""
              draggable={false}
              decoding="async"
              className="w-1/2 h-full object-fill select-none max-w-none"
            />
            <img
              src={distantSkylineImg}
              alt=""
              draggable={false}
              decoding="async"
              className="w-1/2 h-full object-fill select-none max-w-none"
              style={{ transform: 'scaleX(-1)' }}
            />
          </div>
        ) : (
          <img
            src={distantSkylineImg}
            alt=""
            draggable={false}
            decoding="async"
            className="w-full h-full object-fill select-none"
          />
        )}
      </div>

      {/* Atmospheric distance mist band blending skyline softly into the horizon behind midground roofs */}
      <div
        className="absolute inset-x-0 top-[20%] h-[28%]"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${horizonHazeColor} 65%, transparent 100%)`
        }}
      />
    </div>
  );
});

OutdoorParallaxSky.displayName = 'OutdoorParallaxSky';
