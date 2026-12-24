import { ZoneId } from '../types/game';

export const MINUTES_PER_DAY = 1440;
/** Game begins at 03:33 (hajnali 3:33). */
export const START_GAME_MINUTES = 3 * 60 + 33;

export type DayPhaseId = 'night' | 'dawn' | 'morning' | 'day' | 'golden' | 'dusk';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface TimeOfDayLighting {
  minutes: number;
  clockText: string;
  phaseId: DayPhaseId;
  phaseLabel: string;
  phaseDescription: string;
  isNight: boolean;
  /** Sun progress across the sky (0 = sunrise 06:00, 0.5 = noon 12:30, 1 = sunset 19:30). -1 when below horizon. */
  skyProgress: number;
  /** Height above horizon (0..1) for whichever celestial body (sun or moon) is dominant. */
  bodyElevation: number;
  /** Horizontal slant of projected light shaft (-0.85 left .. +0.85 right). */
  beamSkewX: number;
  /** Vertical reach multiplier for light shafts (longer at low sun/moon, shorter at noon). */
  beamLength: number;
  /** Primary volumetric window beam color (sunlight or moonlight). */
  beamColor: RgbColor;
  /** Primary beam opacity (0..1). */
  beamAlpha: number;
  /** Secondary warm sodium-vapor city light pollution color blended at night. */
  cityGlowColor: RgbColor;
  /** Secondary city light pollution opacity (0 during day, peaks at night). */
  cityGlowAlpha: number;
  /** Tint painted directly inside window glass panes (sky/glare mood). */
  windowGlassColor: RgbColor;
  windowGlassAlpha: number;
  /** Subtle ambient wash for outdoor maps only (panel interior stays faithful). */
  outdoorTintColor: RgbColor;
  outdoorTintAlpha: number;
  /** Subtle bright sky-bounce screen lift for sunlit exterior areas during day (0 at night). */
  daylightLiftAlpha: number;
  /** Multiplier for outdoor streetlamps / neon signs (1.35 at night, 0.0 during full daylight). */
  outdoorLampFactor: number;
  /** 0 = night (baked night skyline shows), 1 = bright day (synthesized sky + sunlit blocks show). */
  exteriorDayMix: number;
  /** Synthesized exterior sky gradient colors for visible window views. */
  extSkyTop: RgbColor;
  extSkyBottom: RgbColor;
  extHorizonGlow: RgbColor;
  extBuildingTint: RgbColor;
  /** Wallpaper gradient colors for the in-game phone header. */
  phoneSkyFrom: string;
  phoneSkyTo: string;
}

export interface StaticLightOccluder {
  id: string;
  /** Normalized map coordinates (0..1). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Optional strength (0..1, default 0.92). */
  opacity?: number;
}

/** Static scene props positioned directly in front of windows that break light shafts. */
export const STATIC_LIGHT_OCCLUDERS: Partial<Record<ZoneId, StaticLightOccluder[]>> = {
  panel_f3: [
    // Classic leaning bicycle right beneath the frosted stairwell window
    { id: 'f3_bike_frame', x: 0.654, y: 0.345, w: 0.042, h: 0.115, opacity: 0.85 },
    { id: 'f3_bike_body', x: 0.696, y: 0.365, w: 0.082, h: 0.095, opacity: 0.72 }
  ],
  bathroom: [
    // Shower curtain rod & showerhead silhouette across the high frosted window light
    { id: 'bath_curtain_rod', x: 0.37, y: 0.236, w: 0.42, h: 0.018, opacity: 0.78 },
    { id: 'bath_showerhead', x: 0.415, y: 0.275, w: 0.032, h: 0.09, opacity: 0.68 }
  ],
  room: [
    // Footboard corner of the bed catching the bedroom window shafts
    { id: 'room_bed_post', x: 0.422, y: 0.6, w: 0.042, h: 0.23, opacity: 0.78 }
  ]
};

export interface ZoneWindowSpec {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Target floor Y (0..1) where the shaft terminates. */
  reachY?: number;
  kind: 'window' | 'frosted' | 'exterior' | 'doorway' | 'bounce';
  /** Number of vertical mullions to draw subtle pane shadow dividers (e.g. 3 for bedroom window). */
  panes?: number;
  /** Exact normalized glass pane rects inside (x, w) when mullions are thicker or asymmetric. */
  paneRects?: { x: number; w: number }[];
  /** Optional vertical offset (in full-canvas height fraction) from glass bottom (y + h) down to the inner sill ledge. */
  sillDrop?: number;
}

/**
 * Exact window / exterior doorway coordinates mapped to the HD-2D panelház backdrops.
 * Interior walls & corridor lamps stay untouched; light shifts only at these openings.
 */
export const ZONE_WINDOWS: Partial<Record<ZoneId, ZoneWindowSpec[]>> = {
  room: [
    {
      id: 'bedroom_main_window',
      x: 744 / 1376,
      y: 135 / 768,
      w: 359 / 1376,
      h: 241 / 768,
      reachY: 0.97,
      kind: 'window',
      panes: 3,
      paneRects: [
        { x: 0, w: 101 / 359 },
        { x: 126 / 359, w: 106 / 359 },
        { x: 258 / 359, w: 101 / 359 }
      ],
      sillDrop: 21 / 768
    }
  ],
  bathroom: [
    {
      id: 'bathroom_high_window',
      x: 0.508,
      y: 0.152,
      w: 0.144,
      h: 0.133,
      reachY: 0.86,
      kind: 'frosted',
      panes: 1
    }
  ],
  panel_f3: [
    {
      id: 'f3_stairwell_window',
      x: 0.595,
      y: 0.098,
      w: 0.073,
      h: 0.272,
      reachY: 0.74,
      kind: 'frosted',
      panes: 1
    }
  ],
  panel_lobby: [
    {
      id: 'lobby_street_strip',
      x: 0.805,
      y: 0.0,
      w: 0.195,
      h: 1.0,
      kind: 'exterior'
    },
    {
      id: 'lobby_open_doors',
      x: 0.798,
      y: 0.415,
      w: 0.032,
      h: 0.405,
      reachY: 0.84,
      kind: 'doorway'
    }
  ],
  panel: [
    {
      id: 'f4_stair_bounce',
      x: 0.76,
      y: 0.125,
      w: 0.074,
      h: 0.195,
      reachY: 0.52,
      kind: 'bounce'
    }
  ],
  panel_lift: [
    {
      id: 'f2_stair_bounce',
      x: 0.088,
      y: 0.125,
      w: 0.084,
      h: 0.205,
      reachY: 0.56,
      kind: 'bounce'
    }
  ]
};

interface Keyframe {
  h: number; // hour 0..24
  beamColor: RgbColor;
  beamAlpha: number;
  cityGlowAlpha: number;
  glassColor: RgbColor;
  glassAlpha: number;
  outdoorColor: RgbColor;
  outdoorAlpha: number;
  daylightLiftAlpha: number;
  lampFactor: number;
  exteriorDayMix: number;
  extSkyTop: RgbColor;
  extSkyBottom: RgbColor;
  extHorizonGlow: RgbColor;
  extBuildingTint: RgbColor;
  beamSkewX: number;
  beamLength: number;
}

const KEYFRAMES: Keyframe[] = [
  {
    h: 0.0,
    beamColor: { r: 122, g: 162, b: 242 },
    beamAlpha: 0.34,
    cityGlowAlpha: 0.46,
    glassColor: { r: 18, g: 30, b: 68 },
    glassAlpha: 0.24,
    outdoorColor: { r: 10, g: 18, b: 46 },
    outdoorAlpha: 0.44,
    daylightLiftAlpha: 0.0,
    lampFactor: 1.35,
    exteriorDayMix: 0.0,
    extSkyTop: { r: 12, g: 20, b: 48 },
    extSkyBottom: { r: 28, g: 38, b: 74 },
    extHorizonGlow: { r: 255, g: 146, b: 58 },
    extBuildingTint: { r: 18, g: 24, b: 42 },
    beamSkewX: 0.26,
    beamLength: 0.96
  },
  {
    h: 3.55, // 03:33 starting vibe: moonlight + sodium orange light pollution
    beamColor: { r: 138, g: 176, b: 250 },
    beamAlpha: 0.32,
    cityGlowAlpha: 0.5,
    glassColor: { r: 20, g: 32, b: 68 },
    glassAlpha: 0.2,
    outdoorColor: { r: 12, g: 18, b: 44 },
    outdoorAlpha: 0.42,
    daylightLiftAlpha: 0.0,
    lampFactor: 1.38,
    exteriorDayMix: 0.0,
    extSkyTop: { r: 14, g: 22, b: 52 },
    extSkyBottom: { r: 34, g: 44, b: 82 },
    extHorizonGlow: { r: 255, g: 148, b: 60 },
    extBuildingTint: { r: 22, g: 28, b: 46 },
    beamSkewX: -0.24,
    beamLength: 1.04
  },
  {
    h: 5.25,
    beamColor: { r: 214, g: 142, b: 196 },
    beamAlpha: 0.4,
    cityGlowAlpha: 0.28,
    glassColor: { r: 96, g: 64, b: 118 },
    glassAlpha: 0.32,
    outdoorColor: { r: 52, g: 32, b: 72 },
    outdoorAlpha: 0.24,
    daylightLiftAlpha: 0.04,
    lampFactor: 0.85,
    exteriorDayMix: 0.28,
    extSkyTop: { r: 48, g: 52, b: 112 },
    extSkyBottom: { r: 184, g: 108, b: 136 },
    extHorizonGlow: { r: 255, g: 162, b: 112 },
    extBuildingTint: { r: 48, g: 44, b: 72 },
    beamSkewX: 0.76,
    beamLength: 1.24
  },
  {
    h: 6.5,
    beamColor: { r: 255, g: 182, b: 112 },
    beamAlpha: 0.56,
    cityGlowAlpha: 0.04,
    glassColor: { r: 255, g: 190, b: 132 },
    glassAlpha: 0.44,
    outdoorColor: { r: 255, g: 168, b: 108 },
    outdoorAlpha: 0.14,
    daylightLiftAlpha: 0.14,
    lampFactor: 0.28,
    exteriorDayMix: 0.72,
    extSkyTop: { r: 96, g: 132, b: 196 },
    extSkyBottom: { r: 255, g: 196, b: 142 },
    extHorizonGlow: { r: 255, g: 224, b: 154 },
    extBuildingTint: { r: 92, g: 82, b: 96 },
    beamSkewX: 0.68,
    beamLength: 1.18
  },
  {
    h: 7.5,
    beamColor: { r: 255, g: 214, b: 146 },
    beamAlpha: 0.62,
    cityGlowAlpha: 0.0,
    glassColor: { r: 164, g: 204, b: 244 },
    glassAlpha: 0.52,
    outdoorColor: { r: 255, g: 238, b: 206 },
    outdoorAlpha: 0.08,
    daylightLiftAlpha: 0.2,
    lampFactor: 0.0,
    exteriorDayMix: 0.94,
    extSkyTop: { r: 88, g: 148, b: 224 },
    extSkyBottom: { r: 224, g: 236, b: 252 },
    extHorizonGlow: { r: 255, g: 240, b: 198 },
    extBuildingTint: { r: 118, g: 122, b: 132 },
    beamSkewX: 0.52,
    beamLength: 1.04
  },
  {
    h: 12.5,
    beamColor: { r: 255, g: 248, b: 226 },
    beamAlpha: 0.72,
    cityGlowAlpha: 0.0,
    glassColor: { r: 156, g: 208, b: 255 },
    glassAlpha: 0.58,
    outdoorColor: { r: 255, g: 252, b: 242 },
    outdoorAlpha: 0.06,
    daylightLiftAlpha: 0.28,
    lampFactor: 0.0,
    exteriorDayMix: 1.0,
    extSkyTop: { r: 64, g: 144, b: 232 },
    extSkyBottom: { r: 196, g: 228, b: 255 },
    extHorizonGlow: { r: 255, g: 252, b: 234 },
    extBuildingTint: { r: 138, g: 144, b: 152 },
    beamSkewX: -0.02,
    beamLength: 0.68
  },
  {
    h: 16.5,
    beamColor: { r: 255, g: 220, b: 150 },
    beamAlpha: 0.66,
    cityGlowAlpha: 0.0,
    glassColor: { r: 212, g: 204, b: 192 },
    glassAlpha: 0.48,
    outdoorColor: { r: 255, g: 212, b: 146 },
    outdoorAlpha: 0.1,
    daylightLiftAlpha: 0.18,
    lampFactor: 0.0,
    exteriorDayMix: 0.92,
    extSkyTop: { r: 88, g: 138, b: 206 },
    extSkyBottom: { r: 248, g: 214, b: 162 },
    extHorizonGlow: { r: 255, g: 220, b: 138 },
    extBuildingTint: { r: 122, g: 112, b: 112 },
    beamSkewX: -0.44,
    beamLength: 0.96
  },
  {
    h: 18.25,
    beamColor: { r: 255, g: 152, b: 82 },
    beamAlpha: 0.64,
    cityGlowAlpha: 0.1,
    glassColor: { r: 255, g: 146, b: 84 },
    glassAlpha: 0.46,
    outdoorColor: { r: 222, g: 102, b: 56 },
    outdoorAlpha: 0.18,
    daylightLiftAlpha: 0.08,
    lampFactor: 0.35,
    exteriorDayMix: 0.58,
    extSkyTop: { r: 74, g: 72, b: 138 },
    extSkyBottom: { r: 242, g: 128, b: 78 },
    extHorizonGlow: { r: 255, g: 178, b: 82 },
    extBuildingTint: { r: 80, g: 58, b: 76 },
    beamSkewX: -0.72,
    beamLength: 1.2
  },
  {
    h: 20.0,
    beamColor: { r: 208, g: 118, b: 142 },
    beamAlpha: 0.38,
    cityGlowAlpha: 0.36,
    glassColor: { r: 84, g: 48, b: 102 },
    glassAlpha: 0.34,
    outdoorColor: { r: 38, g: 22, b: 64 },
    outdoorAlpha: 0.32,
    daylightLiftAlpha: 0.0,
    lampFactor: 1.08,
    exteriorDayMix: 0.12,
    extSkyTop: { r: 34, g: 28, b: 74 },
    extSkyBottom: { r: 128, g: 64, b: 96 },
    extHorizonGlow: { r: 255, g: 142, b: 68 },
    extBuildingTint: { r: 38, g: 30, b: 52 },
    beamSkewX: -0.82,
    beamLength: 1.15
  },
  {
    h: 21.75,
    beamColor: { r: 128, g: 162, b: 238 },
    beamAlpha: 0.32,
    cityGlowAlpha: 0.46,
    glassColor: { r: 22, g: 34, b: 74 },
    glassAlpha: 0.24,
    outdoorColor: { r: 12, g: 20, b: 48 },
    outdoorAlpha: 0.42,
    daylightLiftAlpha: 0.0,
    lampFactor: 1.32,
    exteriorDayMix: 0.0,
    extSkyTop: { r: 14, g: 22, b: 52 },
    extSkyBottom: { r: 30, g: 40, b: 76 },
    extHorizonGlow: { r: 255, g: 146, b: 58 },
    extBuildingTint: { r: 20, g: 26, b: 44 },
    beamSkewX: 0.45,
    beamLength: 1.04
  },
  {
    h: 24.0,
    beamColor: { r: 122, g: 162, b: 242 },
    beamAlpha: 0.34,
    cityGlowAlpha: 0.46,
    glassColor: { r: 18, g: 30, b: 68 },
    glassAlpha: 0.24,
    outdoorColor: { r: 10, g: 18, b: 46 },
    outdoorAlpha: 0.44,
    daylightLiftAlpha: 0.0,
    lampFactor: 1.35,
    exteriorDayMix: 0.0,
    extSkyTop: { r: 12, g: 20, b: 48 },
    extSkyBottom: { r: 28, g: 38, b: 74 },
    extHorizonGlow: { r: 255, g: 146, b: 58 },
    extBuildingTint: { r: 18, g: 24, b: 42 },
    beamSkewX: 0.26,
    beamLength: 0.96
  }
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(a: RgbColor, b: RgbColor, t: number): RgbColor {
  return {
    r: Math.round(lerp(a.r, b.r, t)),
    g: Math.round(lerp(a.g, b.g, t)),
    b: Math.round(lerp(a.b, b.b, t))
  };
}

export function normalizeMinutes(minutes: number): number {
  const m = Math.floor(minutes) % MINUTES_PER_DAY;
  return m < 0 ? m + MINUTES_PER_DAY : m;
}

export function formatGameClock(minutes: number): string {
  const norm = normalizeMinutes(minutes);
  const hh = String(Math.floor(norm / 60)).padStart(2, '0');
  const mm = String(norm % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function rgbCss(c: RgbColor, alpha: number): string {
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha.toFixed(3)})`;
}

export const PHASE_JUMPS: { minutes: number; label: string; short: string }[] = [
  { minutes: 3 * 60 + 33, label: 'Hajnali 3:33', short: '03:33' },
  { minutes: 6 * 60 + 15, label: 'Napkelte', short: '06:15' },
  { minutes: 12 * 60 + 30, label: 'Déli fény', short: '12:30' },
  { minutes: 18 * 60 + 15, label: 'Aranyóra', short: '18:15' },
  { minutes: 20 * 60 + 15, label: 'Szürkület', short: '20:15' },
  { minutes: 23 * 60 + 30, label: 'Éjszaka', short: '23:30' }
];

export function getTimeOfDayLighting(minutes: number): TimeOfDayLighting {
  const norm = ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const h = norm / 60;

  let prev = KEYFRAMES[0];
  let next = KEYFRAMES[KEYFRAMES.length - 1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (h >= KEYFRAMES[i].h && h <= KEYFRAMES[i + 1].h) {
      prev = KEYFRAMES[i];
      next = KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.001, next.h - prev.h);
  const rawT = Math.max(0, Math.min(1, (h - prev.h) / span));
  const t = rawT * rawT * (3 - 2 * rawT); // smoothstep

  let phaseId: DayPhaseId = 'night';
  let phaseLabel = 'Éjszaka';
  let phaseDescription =
    'Hűvös holdfény és narancssárga nátriumlámpás városi fényszennyezés keveredik az ablakokban.';
  let phoneSkyFrom = '#0f1730';
  let phoneSkyTo = '#241b36';

  if (h >= 5.0 && h < 7.0) {
    phaseId = 'dawn';
    phaseLabel = 'Hajnal';
    phaseDescription =
      'Rózsaszínes-barack virradat érkezik, hosszú lapos fénysugarakat vetve a linóleumra.';
    phoneSkyFrom = '#2c224c';
    phoneSkyTo = '#8e4d5d';
  } else if (h >= 7.0 && h < 10.5) {
    phaseId = 'morning';
    phaseLabel = 'Reggel';
    phaseDescription =
      'Aranyszínű reggeli napfény süt be élesen oldalról a panelház ablakain.';
    phoneSkyFrom = '#1f4f80';
    phoneSkyTo = '#b7814e';
  } else if (h >= 10.5 && h < 16.5) {
    phaseId = 'day';
    phaseLabel = 'Nappal';
    phaseDescription =
      'Erős, tiszta napfény hullik be meredeken — rövid, fényes tócsák az ablakok alatt.';
    phoneSkyFrom = '#1e5788';
    phoneSkyTo = '#4a85a8';
  } else if (h >= 16.5 && h < 19.25) {
    phaseId = 'golden';
    phaseLabel = 'Aranyóra';
    phaseDescription =
      'Mély borostyán-réz napsugarak húzódnak hosszan az ellenkező irányba a folyosón.';
    phoneSkyFrom = '#3d2850';
    phoneSkyTo = '#c26932';
  } else if (h >= 19.25 && h < 21.25) {
    phaseId = 'dusk';
    phaseLabel = 'Szürkület';
    phaseDescription =
      'Kialszik a nappal, előbújik a budapesti fényszennyezés és a kék holdfény.';
    phoneSkyFrom = '#1d1c3d';
    phoneSkyTo = '#6d3c5c';
  }

  const isNight = h < 5.75 || h >= 20.5;
  const skyProgress = h >= 5.75 && h <= 19.75 ? (h - 5.75) / 14.0 : -1;
  const bodyElevation =
    skyProgress >= 0
      ? Math.sin(skyProgress * Math.PI)
      : Math.sin((((h >= 19.75 ? h - 19.75 : h + 4.25) / 10.0)) * Math.PI);

  return {
    minutes: norm,
    clockText: formatGameClock(norm),
    phaseId,
    phaseLabel,
    phaseDescription,
    isNight,
    skyProgress,
    bodyElevation: Math.max(0.05, Math.min(1, bodyElevation)),
    beamSkewX: lerp(prev.beamSkewX, next.beamSkewX, t),
    beamLength: lerp(prev.beamLength, next.beamLength, t),
    beamColor: lerpRgb(prev.beamColor, next.beamColor, t),
    beamAlpha: lerp(prev.beamAlpha, next.beamAlpha, t),
    // Sodium-vapor Budapest streetlamp glow mixed into night windows
    cityGlowColor: { r: 255, g: 146, b: 58 },
    cityGlowAlpha: lerp(prev.cityGlowAlpha, next.cityGlowAlpha, t),
    windowGlassColor: lerpRgb(prev.glassColor, next.glassColor, t),
    windowGlassAlpha: lerp(prev.glassAlpha, next.glassAlpha, t),
    outdoorTintColor: lerpRgb(prev.outdoorColor, next.outdoorColor, t),
    outdoorTintAlpha: lerp(prev.outdoorAlpha, next.outdoorAlpha, t),
    daylightLiftAlpha: lerp(prev.daylightLiftAlpha, next.daylightLiftAlpha, t),
    outdoorLampFactor: lerp(prev.lampFactor, next.lampFactor, t),
    exteriorDayMix: lerp(prev.exteriorDayMix, next.exteriorDayMix, t),
    extSkyTop: lerpRgb(prev.extSkyTop, next.extSkyTop, t),
    extSkyBottom: lerpRgb(prev.extSkyBottom, next.extSkyBottom, t),
    extHorizonGlow: lerpRgb(prev.extHorizonGlow, next.extHorizonGlow, t),
    extBuildingTint: lerpRgb(prev.extBuildingTint, next.extBuildingTint, t),
    phoneSkyFrom,
    phoneSkyTo
  };
}
