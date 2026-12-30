import { ZoneId } from '../types/game';

export const MINUTES_PER_DAY = 1440;
/** Game begins at 03:33 (hajnali 3:33). */
export const START_GAME_MINUTES = 3 * 60 + 33;

export type DayPhaseId = 'night' | 'dawn' | 'morning' | 'day' | 'golden' | 'dusk';
export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type SeasonWeatherType = 'blossoms' | 'sunmotes' | 'leaves' | 'snow';

export const DEFAULT_SEASON: SeasonId = 'spring';
export const SEASON_ORDER: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface SeasonConfig {
  id: SeasonId;
  label: string;
  monthLabel: string;
  shortDesc: string;
  /** Budapest-calibrated astronomical day length (hours, 0..24). */
  sunriseH: number;
  sunsetH: number;
  /** Peak elevation (0..1) of the sun at solar noon. */
  maxSunElev: number;
  /** Peak elevation (0..1) of the moon at midnight (inverse of solar solstice). */
  maxMoonElev: number;
  /** Horizontal span multiplier of celestial arc inside the window view. */
  sunArcSpan: number;
  moonArcSpan: number;
  /** Base horizontal skew bias for winter vs summer sunlight angle. */
  beamSkewBias: number;
  /** Vertical shaft reach multiplier (longer low sun in winter, shorter steep sun in summer). */
  beamLengthMult: number;
  /** Primary volumetric beam opacity multiplier. */
  beamAlphaMult: number;
  /** Seasonal color grading targets blended gently onto day/golden/night lighting. */
  dayBeamTint: RgbColor;
  dayBeamMix: number;
  goldenBeamTint: RgbColor;
  goldenBeamMix: number;
  nightBeamTint: RgbColor;
  nightBeamMix: number;
  skyTopTint: RgbColor;
  skyTopMix: number;
  skyBottomTint: RgbColor;
  skyBottomMix: number;
  outdoorTint: RgbColor;
  outdoorMix: number;
  /** Zero-cost CSS filter applied to outdoor zone map backdrops (Blaha, Kőbánya, Hortobágy, Mátra-Balaton). */
  outdoorCssFilter: string;
  /** Atmospheric particle weather style. */
  weatherType: SeasonWeatherType;
  /** Frost intensity on window glass corners (0..1). */
  frostAlpha: number;
  /** Crisp night star visibility multiplier. */
  starStrength: number;
  /** Moon phase visual fraction (0.25 crescent .. 1.0 full). */
  moonPhaseShadow: number;
  /** Accent hex color for compact UI indicators (clock dot, phone badge). */
  accentHex: string;
}

export const SEASONS: Record<SeasonId, SeasonConfig> = {
  spring: {
    id: 'spring',
    label: 'Tavasz',
    monthLabel: 'Április',
    shortDesc: 'Virágzó fák, friss pasztell hajnal és kiegyensúlyozott napív.',
    sunriseH: 6.0,
    sunsetH: 19.5,
    maxSunElev: 0.72,
    maxMoonElev: 0.58,
    sunArcSpan: 0.44,
    moonArcSpan: 0.36,
    beamSkewBias: 0.02,
    beamLengthMult: 1.02,
    beamAlphaMult: 1.0,
    dayBeamTint: { r: 255, g: 246, b: 224 },
    dayBeamMix: 0.2,
    goldenBeamTint: { r: 255, g: 184, b: 148 },
    goldenBeamMix: 0.22,
    nightBeamTint: { r: 152, g: 190, b: 250 },
    nightBeamMix: 0.16,
    skyTopTint: { r: 108, g: 174, b: 242 },
    skyTopMix: 0.26,
    skyBottomTint: { r: 238, g: 234, b: 244 },
    skyBottomMix: 0.24,
    outdoorTint: { r: 255, g: 248, b: 224 },
    outdoorMix: 0.16,
    outdoorCssFilter: 'brightness(1.20) saturate(1.22) contrast(1.06)',
    weatherType: 'blossoms',
    frostAlpha: 0,
    starStrength: 0.78,
    moonPhaseShadow: 0.36,
    accentHex: '#f472b6'
  },
  summer: {
    id: 'summer',
    label: 'Nyár',
    monthLabel: 'Július',
    shortDesc: 'Korai napkelte, magas és meredek déli nap, hosszú forró alkonyat.',
    sunriseH: 4.85,
    sunsetH: 20.85,
    maxSunElev: 0.98,
    maxMoonElev: 0.36,
    sunArcSpan: 0.52,
    moonArcSpan: 0.32,
    beamSkewBias: 0.0,
    beamLengthMult: 0.76,
    beamAlphaMult: 1.12,
    dayBeamTint: { r: 255, g: 250, b: 212 },
    dayBeamMix: 0.34,
    goldenBeamTint: { r: 255, g: 172, b: 78 },
    goldenBeamMix: 0.36,
    nightBeamTint: { r: 172, g: 190, b: 242 },
    nightBeamMix: 0.18,
    skyTopTint: { r: 42, g: 128, b: 236 },
    skyTopMix: 0.36,
    skyBottomTint: { r: 218, g: 240, b: 255 },
    skyBottomMix: 0.2,
    outdoorTint: { r: 255, g: 232, b: 170 },
    outdoorMix: 0.24,
    outdoorCssFilter: 'brightness(1.26) saturate(1.28) contrast(1.08) sepia(0.08)',
    weatherType: 'sunmotes',
    frostAlpha: 0,
    starStrength: 0.62,
    moonPhaseShadow: 0.16,
    accentHex: '#fbbf24'
  },
  autumn: {
    id: 'autumn',
    label: 'Ősz',
    monthLabel: 'Október',
    shortDesc: 'Alacsonyabb rézszínű napfény, sárguló-vörös lombok és korai alkony.',
    sunriseH: 7.05,
    sunsetH: 17.95,
    maxSunElev: 0.5,
    maxMoonElev: 0.72,
    sunArcSpan: 0.38,
    moonArcSpan: 0.42,
    beamSkewBias: -0.08,
    beamLengthMult: 1.16,
    beamAlphaMult: 0.96,
    dayBeamTint: { r: 255, g: 212, b: 146 },
    dayBeamMix: 0.44,
    goldenBeamTint: { r: 244, g: 122, b: 58 },
    goldenBeamMix: 0.46,
    nightBeamTint: { r: 138, g: 162, b: 228 },
    nightBeamMix: 0.18,
    skyTopTint: { r: 112, g: 128, b: 174 },
    skyTopMix: 0.32,
    skyBottomTint: { r: 242, g: 196, b: 146 },
    skyBottomMix: 0.36,
    outdoorTint: { r: 244, g: 176, b: 96 },
    outdoorMix: 0.24,
    outdoorCssFilter: 'brightness(1.12) saturate(1.18) sepia(0.22) hue-rotate(-8deg) contrast(1.07)',
    weatherType: 'leaves',
    frostAlpha: 0,
    starStrength: 0.88,
    moonPhaseShadow: 0.46,
    accentHex: '#f97316'
  },
  winter: {
    id: 'winter',
    label: 'Tél',
    monthLabel: 'Január',
    shortDesc: 'Rövid nappal, nagyon lapos hosszú téli sugarak, hó és magas telihold.',
    sunriseH: 7.55,
    sunsetH: 16.25,
    maxSunElev: 0.3,
    maxMoonElev: 0.94,
    sunArcSpan: 0.28,
    moonArcSpan: 0.48,
    beamSkewBias: 0.1,
    beamLengthMult: 1.28,
    beamAlphaMult: 0.92,
    dayBeamTint: { r: 218, g: 234, b: 255 },
    dayBeamMix: 0.46,
    goldenBeamTint: { r: 238, g: 176, b: 198 },
    goldenBeamMix: 0.38,
    nightBeamTint: { r: 168, g: 210, b: 255 },
    nightBeamMix: 0.32,
    skyTopTint: { r: 122, g: 148, b: 186 },
    skyTopMix: 0.42,
    skyBottomTint: { r: 216, g: 228, b: 242 },
    skyBottomMix: 0.44,
    outdoorTint: { r: 204, g: 228, b: 255 },
    outdoorMix: 0.22,
    outdoorCssFilter: 'brightness(1.16) saturate(0.76) hue-rotate(8deg) contrast(1.09)',
    weatherType: 'snow',
    frostAlpha: 0.72,
    starStrength: 1.12,
    moonPhaseShadow: 0.04,
    accentHex: '#7dd3fc'
  }
};

export interface TimeOfDayLighting {
  minutes: number;
  clockText: string;
  season: SeasonId;
  seasonLabel: string;
  seasonMonth: string;
  sunriseH: number;
  sunsetH: number;
  sunriseText: string;
  sunsetText: string;
  weatherType: SeasonWeatherType;
  frostAlpha: number;
  starStrength: number;
  moonPhaseShadow: number;
  phaseId: DayPhaseId;
  phaseLabel: string;
  phaseDescription: string;
  isNight: boolean;
  /** Sun progress across the sky (0 = sunrise, 0.5 = solar noon, 1 = sunset). -1 when below horizon. */
  skyProgress: number;
  /** Moon progress across the night sky (0 = moonrise at sunset, 1 = moonset at sunrise). -1 during day. */
  moonProgress: number;
  /** Horizontal normalized position (0..1) of the active celestial body across the sky dome/window. */
  bodyAzimuthX: number;
  /** Height above horizon (0..1) for whichever celestial body (sun or moon) is dominant, scaled by season. */
  bodyElevation: number;
  /** Horizontal slant of projected light shaft (-0.85 left .. +0.85 right). */
  beamSkewX: number;
  /** Vertical reach multiplier for light shafts (longer at low sun/moon & winter, shorter at summer noon). */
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
    // Vintage Csepel bicycle chained beneath the frosted stairwell window on the 2307x768 panorama
    { id: 'f3_bike_handlebars', x: 0.391, y: 0.528, w: 0.036, h: 0.068, opacity: 0.85 },
    { id: 'f3_bike_frame', x: 0.365, y: 0.578, w: 0.135, h: 0.185, opacity: 0.78 }
  ],
  bathroom: [
    // Shower curtain rod & showerhead silhouette across the high frosted window light
    { id: 'bath_curtain_rod', x: 0.312, y: 0.294, w: 0.348, h: 0.016, opacity: 0.78 },
    { id: 'bath_showerhead', x: 0.33, y: 0.34, w: 0.032, h: 0.12, opacity: 0.68 }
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
      x: 0.437,
      y: 0.168,
      w: 0.124,
      h: 0.1,
      reachY: 0.84,
      kind: 'frosted',
      panes: 1
    }
  ],
  panel_f3: [
    {
      id: 'f3_stairwell_window',
      x: 943 / 2307,
      y: 163 / 768,
      w: 161 / 2307,
      h: 272 / 768,
      reachY: 0.96,
      kind: 'frosted',
      panes: 1,
      sillDrop: 12 / 768
    }
  ],
  panel_lobby: [
    {
      id: 'lobby_open_doors',
      x: 2127 / 2307,
      y: 151 / 768,
      w: 134 / 2307,
      h: 511 / 768,
      reachY: 0.94,
      kind: 'doorway'
    }
  ]
};

interface Keyframe {
  h: number; // canonical spring-anchored hour 0..24 (sunrise = 6.0, sunset = 19.5)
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
    beamColor: { r: 255, g: 244, b: 206 },
    beamAlpha: 0.78,
    cityGlowAlpha: 0.0,
    glassColor: { r: 156, g: 208, b: 255 },
    glassAlpha: 0.58,
    outdoorColor: { r: 255, g: 244, b: 208 },
    outdoorAlpha: 0.08,
    daylightLiftAlpha: 0.32,
    lampFactor: 0.0,
    exteriorDayMix: 1.0,
    extSkyTop: { r: 58, g: 156, b: 248 },
    extSkyBottom: { r: 214, g: 236, b: 255 },
    extHorizonGlow: { r: 255, g: 248, b: 216 },
    extBuildingTint: { r: 148, g: 150, b: 148 },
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
  const k = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(lerp(a.r, b.r, k)),
    g: Math.round(lerp(a.g, b.g, k)),
    b: Math.round(lerp(a.b, b.b, k))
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

/**
 * Dynamic CSS filter for outdoor map backdrops calibrated to both season AND time of day.
 * Counteracts the moody overcast slate-blue base art during bright daytime (especially summer noon!)
 * while returning smoothly to crisp, rich twilight/night levels after sunset.
 */
export function getOutdoorBackdropFilter(tod: TimeOfDayLighting, weatherId?: string | null): string {
  const low = (weatherId || '').toLowerCase().replace(/[^a-z]/g, '');
  const isRain = low === 'raindance' || low === 'rain' || low === 'primordialsea';
  const isHeavyRain = low === 'primordialsea';
  const isSnow = low === 'snowscape' || low === 'snow' || low === 'hail';
  const isSand = low === 'sandstorm' || low === 'sand';

  const day = Math.max(0, Math.min(1, tod.exteriorDayMix));
  const rawGolden =
    tod.phaseId === 'golden' ? 1 : tod.phaseId === 'dawn' ? 0.65 : tod.phaseId === 'dusk' ? 0.45 : 0;
  const goldenFactor = isRain ? rawGolden * 0.08 : isSnow || isSand ? rawGolden * 0.28 : rawGolden;

  // Base brightness ramps smoothly from moody night (0.88) to sunlit day depending on season
  const dayBright =
    tod.season === 'summer'
      ? 1.28
      : tod.season === 'spring'
      ? 1.21
      : tod.season === 'winter'
      ? 1.15
      : 1.13;
  let brightness = lerp(0.88, dayBright, day) + goldenFactor * 0.04;

  const daySat =
    tod.season === 'summer'
      ? 1.28
      : tod.season === 'spring'
      ? 1.22
      : tod.season === 'autumn'
      ? 1.2
      : 0.78;
  let saturate = lerp(0.92, daySat, day) + goldenFactor * 0.14;

  let contrast = lerp(1.06, tod.season === 'winter' ? 1.1 : 1.08, day) + goldenFactor * 0.04;

  // Subtle warm sepia tint for bright summer noon, autumn, and dawn/golden hour
  const baseSepia =
    tod.season === 'autumn'
      ? 0.2 * day
      : tod.season === 'summer'
      ? 0.09 * day
      : tod.season === 'spring'
      ? 0.03 * day
      : 0;
  let sepia = Math.min(0.32, baseSepia + goldenFactor * 0.12);

  let hue =
    tod.season === 'autumn'
      ? -8 * day
      : tod.season === 'winter'
      ? 8 * day
      : tod.season === 'summer'
      ? -2 * day
      : 0;

  if (isRain) {
    brightness = isHeavyRain ? lerp(0.74, 0.86, day) : lerp(0.80, 0.94, day);
    saturate = lerp(0.68, 0.76, day);
    contrast = lerp(1.02, 1.04, day);
    sepia *= 0.1;
    hue = 6;
  } else if (isSnow) {
    brightness = lerp(0.84, 1.08, day);
    saturate = lerp(0.62, 0.70, day);
    contrast = lerp(1.0, 1.03, day);
    sepia *= 0.2;
    hue = 6 * day;
  } else if (isSand) {
    brightness = lerp(0.84, 1.04, day);
    saturate = lerp(0.82, 0.95, day);
    contrast = 1.02;
    sepia = Math.min(0.38, sepia + 0.18);
  }

  const parts = [
    `brightness(${brightness.toFixed(2)})`,
    `saturate(${saturate.toFixed(2)})`,
    `contrast(${contrast.toFixed(2)})`
  ];
  if (sepia > 0.01) parts.push(`sepia(${sepia.toFixed(2)})`);
  if (Math.abs(hue) >= 0.5) parts.push(`hue-rotate(${Math.round(hue)}deg)`);
  return parts.join(' ');
}

/**
 * Maps real clock hour `h` smoothly onto the canonical spring-anchored timeline
 * (sunrise = 6.0, solar noon = 12.75, sunset = 19.5) so dawn, daylight, golden hour,
 * dusk and night automatically adapt to each season's actual sunrise & sunset!
 */
function mapSeasonHourToCanonical(h: number, cfg: SeasonConfig): number {
  const sr = cfg.sunriseH;
  const ss = cfg.sunsetH;
  const canSr = 6.0;
  const canSs = 19.5;
  const dayLen = ss - sr;
  const nightLen = 24 - dayLen;
  const canDayLen = canSs - canSr; // 13.5
  const canNightLen = 24 - canDayLen; // 10.5

  if (h >= sr && h <= ss) {
    return canSr + ((h - sr) / dayLen) * canDayLen;
  }
  const sinceSunset = h > ss ? h - ss : h + 24 - ss;
  const eff = canSs + (sinceSunset / nightLen) * canNightLen;
  return eff >= 24 ? eff - 24 : eff;
}

export function getSeasonPhaseJumps(
  season: SeasonId = DEFAULT_SEASON
): { minutes: number; label: string; short: string }[] {
  const cfg = SEASONS[season] ?? SEASONS[DEFAULT_SEASON];
  const roundTo5 = (hours: number) => {
    const mins = Math.round((hours * 60) / 5) * 5;
    return normalizeMinutes(mins);
  };
  const dawnMin = roundTo5(cfg.sunriseH + 0.15);
  const noonMin = roundTo5((cfg.sunriseH + cfg.sunsetH) / 2);
  const goldenMin = roundTo5(cfg.sunsetH - 1.15);
  const duskMin = roundTo5(cfg.sunsetH + 0.55);
  const nightMin = normalizeMinutes(23 * 60 + 30);
  const lateNightMin = normalizeMinutes(3 * 60 + 33);

  return [
    { minutes: lateNightMin, label: 'Hajnali 3:33', short: formatGameClock(lateNightMin) },
    { minutes: dawnMin, label: 'Napkelte', short: formatGameClock(dawnMin) },
    { minutes: noonMin, label: 'Déli fény', short: formatGameClock(noonMin) },
    { minutes: goldenMin, label: 'Aranyóra', short: formatGameClock(goldenMin) },
    { minutes: duskMin, label: 'Szürkület', short: formatGameClock(duskMin) },
    { minutes: nightMin, label: 'Éjszaka', short: formatGameClock(nightMin) }
  ];
}

export const PHASE_JUMPS: { minutes: number; label: string; short: string }[] =
  getSeasonPhaseJumps(DEFAULT_SEASON);

const TOD_CACHE = new Map<string, TimeOfDayLighting>();

export function getTimeOfDayLighting(
  minutes: number,
  season: SeasonId = DEFAULT_SEASON
): TimeOfDayLighting {
  const cfg = SEASONS[season] ?? SEASONS[DEFAULT_SEASON];
  const norm = ((Math.floor(minutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const cacheKey = `${norm}|${cfg.id}`;
  const cached = TOD_CACHE.get(cacheKey);
  if (cached) return cached;
  if (TOD_CACHE.size > 160) TOD_CACHE.clear();

  const realH = norm / 60;
  const effH = mapSeasonHourToCanonical(realH, cfg);

  let prev = KEYFRAMES[0];
  let next = KEYFRAMES[KEYFRAMES.length - 1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (effH >= KEYFRAMES[i].h && effH <= KEYFRAMES[i + 1].h) {
      prev = KEYFRAMES[i];
      next = KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.001, next.h - prev.h);
  const rawT = Math.max(0, Math.min(1, (effH - prev.h) / span));
  const t = rawT * rawT * (3 - 2 * rawT); // smoothstep

  let phaseId: DayPhaseId = 'night';
  let phaseLabel = 'Éjszaka';
  let phaseDescription =
    cfg.id === 'winter'
      ? 'Magas, fagyosan ragyogó téli holdfény és erős narancssárga utcai fény világítja meg a havas udvart.'
      : cfg.id === 'autumn'
      ? 'Hűvös őszi holdfény és meleg nátriumlámpák csillannak meg a párás, lombos udvar fölött.'
      : cfg.id === 'summer'
      ? 'Rövid, meleg nyári éjszaka — alacsonyan járó holddal és narancssárga városi ragyogással.'
      : 'Hűvös holdfény és narancssárga nátriumlámpás városi fényszennyezés keveredik az ablakokban.';
  let phoneSkyFrom = cfg.id === 'winter' ? '#0c1836' : '#0f1730';
  let phoneSkyTo = cfg.id === 'winter' ? '#1e2c52' : '#241b36';

  if (effH >= 5.0 && effH < 7.0) {
    phaseId = 'dawn';
    phaseLabel = 'Hajnal';
    phaseDescription =
      cfg.id === 'winter'
        ? 'Késői, rózsaszínes-jeges téli virradat kúszik át hosszan a szobán.'
        : 'Rózsaszínes-barack virradat érkezik, hosszú lapos fénysugarakat vetve a linóleumra.';
    phoneSkyFrom = cfg.id === 'winter' ? '#242952' : '#2c224c';
    phoneSkyTo = cfg.id === 'autumn' ? '#9e533e' : '#8e4d5d';
  } else if (effH >= 7.0 && effH < 10.5) {
    phaseId = 'morning';
    phaseLabel = 'Reggel';
    phaseDescription =
      cfg.id === 'autumn'
        ? 'Hűvös, rézszínű őszi reggeli napfény süt be laposan a sárguló fák közül.'
        : cfg.id === 'winter'
        ? 'Halvány, kristálytiszta téli napfény tör át hosszan a fagyos ablakon.'
        : 'Aranyszínű reggeli napfény süt be élesen oldalról a panelház ablakain.';
    phoneSkyFrom = cfg.id === 'winter' ? '#2a4d78' : '#1f4f80';
    phoneSkyTo = cfg.id === 'winter' ? '#8ca8c8' : cfg.id === 'autumn' ? '#c27a3d' : '#b7814e';
  } else if (effH >= 10.5 && effH < 16.5) {
    phaseId = 'day';
    phaseLabel = 'Nappal';
    phaseDescription =
      cfg.id === 'summer'
        ? 'Tűző, meredek nyári napfény — rövid, ragyogó fénytócsák az ablakpárkány alatt.'
        : cfg.id === 'winter'
        ? 'Még délben is alacsonyan jár a téli nap, így hosszú, hideg sugarak nyúlnak át a padlón.'
        : cfg.id === 'autumn'
        ? 'Lágy, borostyános őszi napfény világítja meg a vöröslő-sárguló lombokat.'
        : 'Erős, tiszta tavaszi napfény hullik be a virágzó fák mögül.';
    phoneSkyFrom = cfg.id === 'summer' ? '#14589c' : cfg.id === 'winter' ? '#3a5d84' : '#1e5788';
    phoneSkyTo = cfg.id === 'summer' ? '#3fa0d8' : cfg.id === 'autumn' ? '#b88952' : '#4a85a8';
  } else if (effH >= 16.5 && effH < 19.25) {
    phaseId = 'golden';
    phaseLabel = 'Aranyóra';
    phaseDescription =
      cfg.id === 'autumn'
        ? 'Izzó réz- és narancsszínű sugarak festik mély melegre a panelházat.'
        : 'Mély borostyán-réz napsugarak húzódnak hosszan az ellenkező irányba a folyosón.';
    phoneSkyFrom = '#3d2850';
    phoneSkyTo = cfg.id === 'winter' ? '#a45e86' : cfg.id === 'autumn' ? '#cc5726' : '#c26932';
  } else if (effH >= 19.25 && effH < 21.25) {
    phaseId = 'dusk';
    phaseLabel = 'Szürkület';
    phaseDescription =
      cfg.id === 'winter'
        ? 'Korán leszáll a fagyos téli este — felizzanak az utcai lámpák a hó fölött.'
        : 'Kialszik a nappal, előbújik a budapesti fényszennyezés és a kék holdfény.';
    phoneSkyFrom = cfg.id === 'winter' ? '#162044' : '#1d1c3d';
    phoneSkyTo = cfg.id === 'winter' ? '#4f3a6e' : '#6d3c5c';
  }

  const dayDuration = cfg.sunsetH - cfg.sunriseH;
  const nightDuration = 24 - dayDuration;
  const isDaytime = realH >= cfg.sunriseH && realH <= cfg.sunsetH;
  const skyProgress = isDaytime ? (realH - cfg.sunriseH) / dayDuration : -1;
  const moonProgress = !isDaytime
    ? (realH > cfg.sunsetH ? realH - cfg.sunsetH : realH + 24 - cfg.sunsetH) / nightDuration
    : -1;

  // Astronomical arc height: summer sun soars high (0.98) while winter sun stays low (0.30); moon is inverted!
  const bodyElevation = isDaytime
    ? Math.max(0.05, Math.sin(skyProgress * Math.PI) * cfg.maxSunElev)
    : Math.max(0.05, Math.sin(moonProgress * Math.PI) * cfg.maxMoonElev);

  // Horizontal position inside the window sky panes
  const bodyAzimuthX = isDaytime
    ? Math.max(0.08, Math.min(0.92, 0.5 + (0.5 - skyProgress) * cfg.sunArcSpan * 2))
    : Math.max(0.08, Math.min(0.92, 0.5 + (0.5 - moonProgress) * cfg.moonArcSpan * 2));

  const isNight = effH < 5.75 || effH >= 20.5;
  const rawBeamColor = lerpRgb(prev.beamColor, next.beamColor, t);
  const rawExtSkyTop = lerpRgb(prev.extSkyTop, next.extSkyTop, t);
  const rawExtSkyBottom = lerpRgb(prev.extSkyBottom, next.extSkyBottom, t);
  const rawOutdoorTint = lerpRgb(prev.outdoorColor, next.outdoorColor, t);
  const exteriorDayMix = lerp(prev.exteriorDayMix, next.exteriorDayMix, t);

  const isGoldenish = phaseId === 'golden' || phaseId === 'dawn' || phaseId === 'dusk';
  const beamTarget = isNight
    ? cfg.nightBeamTint
    : isGoldenish
    ? cfg.goldenBeamTint
    : cfg.dayBeamTint;
  const beamMix = isNight
    ? cfg.nightBeamMix
    : isGoldenish
    ? cfg.goldenBeamMix
    : cfg.dayBeamMix;

  const beamColor = lerpRgb(rawBeamColor, beamTarget, beamMix);
  const extSkyTop = lerpRgb(rawExtSkyTop, cfg.skyTopTint, cfg.skyTopMix * (0.35 + exteriorDayMix * 0.65));
  const extSkyBottom = lerpRgb(
    rawExtSkyBottom,
    cfg.skyBottomTint,
    cfg.skyBottomMix * (0.28 + exteriorDayMix * 0.72)
  );
  const outdoorTintColor = lerpRgb(rawOutdoorTint, cfg.outdoorTint, cfg.outdoorMix);
  const outdoorTintAlpha = Math.min(
    0.52,
    lerp(prev.outdoorAlpha, next.outdoorAlpha, t) + (season === 'winter' ? 0.08 : season === 'autumn' ? 0.05 : 0)
  );

  // Beam skew aligns naturally with the seasonal arc azimuth & low-sun length
  const rawSkew = lerp(prev.beamSkewX, next.beamSkewX, t);
  const skewFactor = isDaytime ? 0.72 + (1 - cfg.maxSunElev) * 0.45 : 0.85;
  const beamSkewX = Math.max(
    -0.95,
    Math.min(0.95, rawSkew * skewFactor + cfg.beamSkewBias * (isDaytime ? 1 : 0.35))
  );
  const beamLength = lerp(prev.beamLength, next.beamLength, t) * (isDaytime ? cfg.beamLengthMult : 0.96 + (1 - cfg.maxMoonElev) * 0.2);

  const result: TimeOfDayLighting = {
    minutes: norm,
    clockText: formatGameClock(norm),
    season: cfg.id,
    seasonLabel: cfg.label,
    seasonMonth: cfg.monthLabel,
    sunriseH: cfg.sunriseH,
    sunsetH: cfg.sunsetH,
    sunriseText: formatGameClock(Math.round(cfg.sunriseH * 60)),
    sunsetText: formatGameClock(Math.round(cfg.sunsetH * 60)),
    weatherType: cfg.weatherType,
    frostAlpha: cfg.frostAlpha,
    starStrength: cfg.starStrength,
    moonPhaseShadow: cfg.moonPhaseShadow,
    phaseId,
    phaseLabel,
    phaseDescription,
    isNight,
    skyProgress,
    moonProgress,
    bodyAzimuthX,
    bodyElevation: Math.max(0.05, Math.min(1, bodyElevation)),
    beamSkewX,
    beamLength: Math.max(0.56, Math.min(1.38, beamLength)),
    beamColor,
    beamAlpha: Math.min(0.86, lerp(prev.beamAlpha, next.beamAlpha, t) * cfg.beamAlphaMult),
    // Sodium-vapor Budapest streetlamp glow mixed into night windows
    cityGlowColor: { r: 255, g: 146, b: 58 },
    cityGlowAlpha: lerp(prev.cityGlowAlpha, next.cityGlowAlpha, t),
    windowGlassColor: lerpRgb(lerpRgb(prev.glassColor, next.glassColor, t), cfg.skyTopTint, cfg.skyTopMix * 0.45),
    windowGlassAlpha: lerp(prev.glassAlpha, next.glassAlpha, t),
    outdoorTintColor,
    outdoorTintAlpha,
    daylightLiftAlpha: lerp(prev.daylightLiftAlpha, next.daylightLiftAlpha, t) * (cfg.id === 'winter' ? 1.15 : 1),
    outdoorLampFactor: lerp(prev.lampFactor, next.lampFactor, t),
    exteriorDayMix,
    extSkyTop,
    extSkyBottom,
    extHorizonGlow: lerpRgb(prev.extHorizonGlow, next.extHorizonGlow, t),
    extBuildingTint: lerpRgb(prev.extBuildingTint, next.extBuildingTint, t),
    phoneSkyFrom,
    phoneSkyTo
  };
  TOD_CACHE.set(cacheKey, result);
  return result;
}
