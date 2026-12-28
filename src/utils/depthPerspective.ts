import { ZoneId } from '../types/game';

/**
 * Per-backdrop depth perspective ("térhatás") configuration.
 * Scales characters (player + NPCs) strictly according to the drawn perspective
 * of EACH specific background image so proportions stay realistic everywhere.
 *
 * - minFootY / maxFootY: character foot row coordinates (0..11 grid scale)
 * - scaleAtMin: scale multiplier when standing at the farthest walkable depth (back wall/fence)
 * - scaleAtMax: scale multiplier when standing in the closest walkable foreground
 */
export interface ZoneDepthConfig {
  minFootY: number;
  maxFootY: number;
  scaleAtMin: number;
  scaleAtMax: number;
  /** Optional gentle curve exponent (1 = linear, >1 = accelerates slightly closer to camera). */
  curve?: number;
}

export const ZONE_DEPTH_PERSPECTIVE: Record<ZoneId, ZoneDepthConfig> = {
  // Indoor rooms: subtle room depth matching floorboard / tile vanishing lines
  room: { minFootY: 8.6, maxFootY: 10.9, scaleAtMin: 0.90, scaleAtMax: 1.05, curve: 1.04 },
  bathroom: { minFootY: 9.3, maxFootY: 10.9, scaleAtMin: 0.92, scaleAtMax: 1.04, curve: 1.04 },

  // Seamless 27x11 panelház corridors: gentle depth across the 3-row terrazzo floor
  panel: { minFootY: 8.8, maxFootY: 10.9, scaleAtMin: 0.92, scaleAtMax: 1.05, curve: 1.0 },
  panel_f3: { minFootY: 8.8, maxFootY: 10.9, scaleAtMin: 0.92, scaleAtMax: 1.05, curve: 1.0 },
  panel_lift: { minFootY: 8.8, maxFootY: 10.9, scaleAtMin: 0.92, scaleAtMax: 1.05, curve: 1.0 },
  panel_lobby: { minFootY: 8.8, maxFootY: 10.9, scaleAtMin: 0.92, scaleAtMax: 1.05, curve: 1.0 },

  // Panel exterior zones: calibrated individually to each backdrop's horizon, doors & prop scale
  panel_courtyard: { minFootY: 7.75, maxFootY: 10.85, scaleAtMin: 0.86, scaleAtMax: 1.03, curve: 1.04 },
  panel_storage: { minFootY: 7.75, maxFootY: 10.85, scaleAtMin: 0.86, scaleAtMax: 1.03, curve: 1.04 },
  // Basement zugkocsma interior: close-up stairs & low ceiling dive bar
  panel_zugkocsma: { minFootY: 8.1, maxFootY: 10.9, scaleAtMin: 0.88, scaleAtMax: 1.04, curve: 1.04 },
  // Parking lot: 2307x768 scrolling panorama (courtyard fence left, upward road to garages, Lada/Golf/van, Trafik right)
  panel_parking: { minFootY: 6.4, maxFootY: 10.6, scaleAtMin: 0.62, scaleAtMax: 1.04, curve: 1.02 },
  // Garage alley: 2307x768 wide 1-point perspective road flanked by garages on both left and right sides
  panel_garages: { minFootY: 6.0, maxFootY: 10.6, scaleAtMin: 0.56, scaleAtMax: 1.06, curve: 1.08 },
  // Garage #4 pawnshop interior: tall open door on left (~72% img H), pawn counter on right
  panel_garage4: { minFootY: 8.2, maxFootY: 10.9, scaleAtMin: 0.84, scaleAtMax: 1.06, curve: 1.04 },
  // Trafik interior: close-up 18+ door/fridge (~71% img H) tapering back to checkout counter (~54%)
  panel_trafik: { minFootY: 7.8, maxFootY: 10.85, scaleAtMin: 0.78, scaleAtMax: 1.03, curve: 1.04 },
  // Playground: yard extending behind bench (~18%) and swing set (~33%) toward back fence
  panel_playground: { minFootY: 7.1, maxFootY: 10.85, scaleAtMin: 0.74, scaleAtMax: 1.06, curve: 1.04 },

  // Pulled-back top-down / semi-overhead outdoor zones: very subtle depth so characters never look tiny
  blaha: { minFootY: 2.0, maxFootY: 10.5, scaleAtMin: 0.90, scaleAtMax: 1.03, curve: 1.0 },
  kobanya: { minFootY: 2.0, maxFootY: 10.5, scaleAtMin: 0.90, scaleAtMax: 1.03, curve: 1.0 },
  hortobagy: { minFootY: 2.0, maxFootY: 10.5, scaleAtMin: 0.92, scaleAtMax: 1.03, curve: 1.0 },
  matra_balaton: { minFootY: 2.0, maxFootY: 10.5, scaleAtMin: 0.91, scaleAtMax: 1.03, curve: 1.0 }
};

/**
 * Per-zone container height percentages (relative to 1 tile row = 1/11 = 9.09% of backdrop height).
 * Calibrated accounting for each renderer's actual visible vertical fill ratio (including hero hood):
 * - Hero (heroDirectionalRenderer.ts): ~0.91–0.92 effective visual height with hood up (0.86 base * buildHScale)
 * - Cartoon NPCs: laci 0.887, bela 0.912, jani 0.906, pista 0.963 (+1.02 scaleAdjust)
 * - 16-bit NPCs / beggars: ~0.90 of canvas height
 */
export interface ZoneCharacterScale {
  heroHeightPct: number;
  npcHeightPct: number;
  pigeonHeightPct: number;
  clueHeightPct: number;
  /** Optional beggar mat/sprite container height in tile rows (wide panel floors). */
  beggarHeightRows?: number;
  /** Floating thought-bubble vertical lift in tile rows (pre-depthScale). */
  bubbleLiftRows: number;
}

export const ZONE_CHARACTER_SCALE: Record<ZoneId, ZoneCharacterScale> = {
  // Bedroom: right door leaf is ~51% img H -> ~43% visible hero near door (~85% of door)
  room: {
    heroHeightPct: 565,
    npcHeightPct: 540,
    pigeonHeightPct: 135,
    clueHeightPct: 155,
    bubbleLiftRows: 2.55
  },
  // Bathroom: doorway is ~46% img H -> ~40% visible hero (eyes centered in mirror)
  bathroom: {
    heroHeightPct: 525,
    npcHeightPct: 500,
    pigeonHeightPct: 130,
    clueHeightPct: 150,
    bubbleLiftRows: 2.35
  },

  // Wide panel floors: Door 18 inner opening ~46.1% img H (0.296..0.757) -> ~38-39% visible (~84% of opening)
  panel: {
    heroHeightPct: 505,
    npcHeightPct: 485,
    pigeonHeightPct: 120,
    clueHeightPct: 140,
    beggarHeightRows: 4.85,
    bubbleLiftRows: 2.25
  },
  panel_f3: {
    heroHeightPct: 505,
    npcHeightPct: 485,
    pigeonHeightPct: 120,
    clueHeightPct: 140,
    beggarHeightRows: 4.85,
    bubbleLiftRows: 2.25
  },
  panel_lift: {
    heroHeightPct: 505,
    npcHeightPct: 485,
    pigeonHeightPct: 120,
    clueHeightPct: 140,
    beggarHeightRows: 4.85,
    bubbleLiftRows: 2.25
  },
  panel_lobby: {
    heroHeightPct: 505,
    npcHeightPct: 485,
    pigeonHeightPct: 120,
    clueHeightPct: 140,
    beggarHeightRows: 4.85,
    bubbleLiftRows: 2.25
  },

  // Courtyard: Door #12 leaf is ~40.1% img H (0.315..0.716) -> ~32-33% visible hero at door (~81% of inner door)
  panel_courtyard: {
    heroHeightPct: 400,
    npcHeightPct: 385,
    pigeonHeightPct: 110,
    clueHeightPct: 130,
    bubbleLiftRows: 1.75
  },
  // Storage: cage gate (~42.9% img H) & zugkocsma door (~43.6% img H) -> ~35-36% visible hero at door (~83-84% of inner door)
  panel_storage: {
    heroHeightPct: 500,
    npcHeightPct: 480,
    pigeonHeightPct: 120,
    clueHeightPct: 140,
    bubbleLiftRows: 2.22
  },
  // Basement zugkocsma: matches green metal street door at top of stairs & seated pub regulars
  panel_zugkocsma: {
    heroHeightPct: 515,
    npcHeightPct: 495,
    pigeonHeightPct: 125,
    clueHeightPct: 145,
    bubbleLiftRows: 2.35
  },
  // Parking: matches 2307x768 courtyard fence, upward road, parked cars & Trafik door
  panel_parking: {
    heroHeightPct: 385,
    npcHeightPct: 365,
    pigeonHeightPct: 112,
    clueHeightPct: 132,
    bubbleLiftRows: 1.7
  },
  // Garage alley: deep 1-point perspective road flanked by tall garage doors on left & right
  panel_garages: {
    heroHeightPct: 400,
    npcHeightPct: 380,
    pigeonHeightPct: 112,
    clueHeightPct: 132,
    bubbleLiftRows: 1.75
  },
  // Garage #4 night pawnshop interior: matches tall open garage door & keeps Gyula adult-tall with magnifying-glass hand above counter
  panel_garage4: {
    heroHeightPct: 600,
    npcHeightPct: 635,
    pigeonHeightPct: 135,
    clueHeightPct: 155,
    bubbleLiftRows: 2.8
  },
  // Trafik: left 18+ door & right fridge ~71% img H -> ~58% foreground hero (~82%), Pityu ~42% behind counter
  panel_trafik: {
    heroHeightPct: 720,
    npcHeightPct: 650,
    pigeonHeightPct: 145,
    clueHeightPct: 165,
    bubbleLiftRows: 3.3
  },
  // Playground: swing ~33.3%, bench ~18% -> ~26.6% beside swing, ~29% beside bench, ~34% foreground
  panel_playground: {
    heroHeightPct: 420,
    npcHeightPct: 400,
    pigeonHeightPct: 115,
    clueHeightPct: 135,
    bubbleLiftRows: 1.75
  },

  // Top-down / semi-overhead outdoor zones (percentage height so sprites scale cleanly at every viewport size)
  blaha: {
    heroHeightPct: 128,
    npcHeightPct: 112,
    pigeonHeightPct: 75,
    clueHeightPct: 95,
    bubbleLiftRows: 0.6
  },
  kobanya: {
    heroHeightPct: 122,
    npcHeightPct: 106,
    pigeonHeightPct: 72,
    clueHeightPct: 92,
    bubbleLiftRows: 0.55
  },
  hortobagy: {
    heroHeightPct: 118,
    npcHeightPct: 104,
    pigeonHeightPct: 70,
    clueHeightPct: 90,
    bubbleLiftRows: 0.55
  },
  matra_balaton: {
    heroHeightPct: 120,
    npcHeightPct: 106,
    pigeonHeightPct: 70,
    clueHeightPct: 90,
    bubbleLiftRows: 0.55
  }
};

/**
 * Returns the container height percentage for a given NPC in a given zone,
 * accounting for per-variant fill differences (e.g. Pista's taller cartoon canvas).
 */
export function getNpcHeightPct(
  zoneId: ZoneId,
  npc: { id: string; spriteVariant: string }
): number {
  const cfg = ZONE_CHARACTER_SCALE[zoneId];
  if (npc.spriteVariant === 'pigeon') return cfg.pigeonHeightPct;
  if (npc.spriteVariant === 'clue_note') return cfg.clueHeightPct;
  // Pista's cartoon asset fills ~96% of its canvas (+1.02 scaleAdjust), so scale slightly down to match the elevator doorway
  if (npc.id === 'panel_pista') return Math.round(cfg.npcHeightPct * 0.93);
  return cfg.npcHeightPct;
}

/**
 * Computes the perspective scale factor for a character whose feet rest at `footY` (0..11 row units).
 * Always anchored safely within [scaleAtMin, scaleAtMax].
 */
export function getDepthScale(zoneId: ZoneId, footY: number): number {
  const cfg = ZONE_DEPTH_PERSPECTIVE[zoneId];
  if (!cfg) return 1;
  const span = Math.max(0.001, cfg.maxFootY - cfg.minFootY);
  const tRaw = Math.max(0, Math.min(1, (footY - cfg.minFootY) / span));
  const t = cfg.curve && cfg.curve !== 1 ? Math.pow(tRaw, cfg.curve) : tRaw;
  return cfg.scaleAtMin + (cfg.scaleAtMax - cfg.scaleAtMin) * t;
}
