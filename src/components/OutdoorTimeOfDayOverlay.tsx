import React from 'react';
import { SeasonId, getTimeOfDayLighting } from '../utils/timeOfDay';
import { getWeatherCelestialLightScale } from '../utils/weather';

interface OutdoorTimeOfDayOverlayProps {
  gameMinutes: number;
  season: SeasonId;
  mode: 'grade' | 'sun';
  weatherId?: string | null;
  className?: string;
}

/**
 * Reusable outdoor time-of-day GPU blend layers mirroring OverworldMap.tsx:
 * - mode="grade": soft-light sky-to-ground gradient + warm overlay tint
 * - mode="sun": viewport-anchored giant off-screen circular sun sphere sweeping by azimuth/elevation
 */
export const OutdoorTimeOfDayOverlay: React.FC<OutdoorTimeOfDayOverlayProps> = ({
  gameMinutes,
  season,
  mode,
  weatherId = 'clear',
  className = ''
}) => {
  const celestialScale = getWeatherCelestialLightScale(weatherId);
  if (celestialScale <= 0.12) return null;

  const tod = getTimeOfDayLighting(gameMinutes, season);
  const day = Math.max(0, Math.min(1, tod.exteriorDayMix)) * celestialScale;

  const isSummer = season === 'summer';
  const isSpring = season === 'spring';
  const isAutumn = season === 'autumn';
  const isGolden = (tod.phaseId === 'golden' || tod.phaseId === 'dawn') && celestialScale >= 0.5;

  if (mode === 'grade') {
    if (day <= 0.05) return null;
    const skyTopA = (day * (isSummer ? 0.56 : isSpring ? 0.44 : isAutumn ? 0.40 : 0.38)).toFixed(3);
    const skyMidA = (day * (isSummer ? 0.30 : 0.22)).toFixed(3);
    const groundA = (day * (isSummer ? 0.40 : isSpring ? 0.24 : isAutumn ? 0.32 : 0.14)).toFixed(3);
    const overlayA = (
      day * (isSummer ? 0.22 : isSpring ? 0.12 : isAutumn ? 0.16 : 0.07) +
      (isGolden ? 0.08 * celestialScale : 0)
    ).toFixed(3);
    const sunWarm = isSummer
      ? '255, 240, 178'
      : isAutumn
      ? '255, 214, 140'
      : isSpring
      ? '255, 248, 218'
      : '232, 244, 255';
    const sunEdge = isSummer
      ? '255, 224, 142'
      : isAutumn
      ? '255, 176, 98'
      : isSpring
      ? '255, 238, 198'
      : '196, 226, 255';

    return (
      <>
        <div
          aria-hidden="true"
          className={`absolute inset-0 pointer-events-none ${className}`}
          style={{
            mixBlendMode: 'soft-light',
            background: `linear-gradient(180deg, rgba(${tod.extSkyTop.r},${tod.extSkyTop.g},${tod.extSkyTop.b},${skyTopA}) 0%, rgba(${tod.extSkyBottom.r},${tod.extSkyBottom.g},${tod.extSkyBottom.b},${skyMidA}) 38%, rgba(${sunWarm},${groundA}) 72%, rgba(${sunEdge},${(Number(groundA) * 0.68).toFixed(3)}) 100%)`
          }}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 pointer-events-none ${className}`}
          style={{
            mixBlendMode: 'overlay',
            backgroundColor: `rgba(${sunWarm},${overlayA})`
          }}
        />
      </>
    );
  }

  if (day <= 0.04) return null;
  const sunX = 50 + (tod.bodyAzimuthX - 0.5) * 145;
  const sunY = -4 - tod.bodyElevation * 34;
  const seasonPower = isSummer ? 1.15 : isSpring ? 0.92 : isAutumn ? 0.88 : 0.65;
  const coreColor = isSummer
    ? '255, 252, 230'
    : isAutumn
    ? '255, 236, 186'
    : isSpring
    ? '255, 253, 240'
    : '244, 250, 255';
  const warmColor = isSummer
    ? '255, 232, 152'
    : isAutumn
    ? '255, 198, 114'
    : isSpring
    ? '255, 242, 198'
    : '216, 236, 255';
  const outerColor = isSummer
    ? '255, 206, 108'
    : isAutumn
    ? '255, 162, 82'
    : isSpring
    ? '255, 228, 168'
    : '184, 218, 255';
  const coronaAlpha = Math.min(0.82, day * (0.58 * seasonPower + (isGolden ? 0.14 : 0)));
  const washAlpha = Math.min(0.56, day * (0.38 * seasonPower + (isGolden ? 0.08 : 0)));
  const rimAlpha = Math.min(0.92, day * (0.68 * seasonPower + (isGolden ? 0.12 : 0)));

  return (
    <>
      <div
        aria-hidden="true"
        className={`pointer-events-none ${className}`}
        style={{
          position: 'absolute',
          left: `${sunX}%`,
          top: `${sunY}%`,
          width: '195%',
          aspectRatio: '1 / 1',
          borderRadius: '9999px',
          transform: 'translate(-50%, -50%)',
          mixBlendMode: 'soft-light',
          background: `radial-gradient(circle closest-side, rgba(${coreColor}, ${coronaAlpha.toFixed(3)}) 0%, rgba(${warmColor}, ${(coronaAlpha * 0.72).toFixed(3)}) 38%, rgba(${outerColor}, ${(coronaAlpha * 0.34).toFixed(3)}) 68%, rgba(${outerColor}, 0) 100%)`
        }}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none ${className}`}
        style={{
          position: 'absolute',
          left: `${sunX}%`,
          top: `${sunY}%`,
          width: '155%',
          aspectRatio: '1 / 1',
          borderRadius: '9999px',
          transform: 'translate(-50%, -50%)',
          mixBlendMode: 'screen',
          background: `radial-gradient(circle closest-side, rgba(${coreColor}, ${washAlpha.toFixed(3)}) 0%, rgba(${warmColor}, ${(washAlpha * 0.52).toFixed(3)}) 30%, rgba(${outerColor}, ${(washAlpha * 0.20).toFixed(3)}) 58%, rgba(${outerColor}, 0) 92%)`
        }}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none ${className}`}
        style={{
          position: 'absolute',
          left: `${sunX}%`,
          top: `${sunY}%`,
          width: '82%',
          aspectRatio: '1 / 1',
          borderRadius: '9999px',
          transform: 'translate(-50%, -50%)',
          mixBlendMode: 'screen',
          background: `radial-gradient(circle closest-side, rgba(255, 255, 246, ${rimAlpha.toFixed(3)}) 0%, rgba(${coreColor}, ${(rimAlpha * 0.78).toFixed(3)}) 38%, rgba(${warmColor}, ${(rimAlpha * 0.34).toFixed(3)}) 64%, rgba(${outerColor}, 0) 100%)`
        }}
      />
    </>
  );
};
