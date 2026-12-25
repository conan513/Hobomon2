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
  room: { minFootY: 8.6, maxFootY: 10.9, scaleAtMin: 0.86, scaleAtMax: 1.03, curve: 1.05 },
  bathroom: { minFootY: 9.3, maxFootY: 10.9, scaleAtMin: 0.90, scaleAtMax: 1.03, curve: 1.05 },

  // Seamless 27x11 panelház corridors: gentle depth across the narrow 3-row terrazzo floor
  panel: { minFootY: 8.8, maxFootY: 10.9, scaleAtMin: 0.90, scaleAtMax: 1.04, curve: 1.0 },
  panel_f3: { minFootY: 8.8, maxFootY: 10.9, scaleAtMin: 0.90, scaleAtMax: 1.04, curve: 1.0 },
  panel_lift: { minFootY: 8.8, maxFootY: 10.9, scaleAtMin: 0.90, scaleAtMax: 1.04, curve: 1.0 },
  panel_lobby: { minFootY: 8.8, maxFootY: 10.9, scaleAtMin: 0.90, scaleAtMax: 1.04, curve: 1.0 },

  // Panel exterior zones: calibrated individually to each backdrop's horizon & prop scale
  panel_courtyard: { minFootY: 7.75, maxFootY: 10.85, scaleAtMin: 0.84, scaleAtMax: 1.03, curve: 1.06 },
  panel_storage: { minFootY: 7.75, maxFootY: 10.85, scaleAtMin: 0.84, scaleAtMax: 1.03, curve: 1.06 },
  // Parking lot: deepest exterior lane — player walks behind parked cars toward the lockup garages
  panel_parking: { minFootY: 6.45, maxFootY: 10.85, scaleAtMin: 0.70, scaleAtMax: 1.04, curve: 1.08 },
  // Trafik interior: gentle depth matching checkout counter back plane to foreground door/fridge
  panel_trafik: { minFootY: 7.8, maxFootY: 10.85, scaleAtMin: 0.88, scaleAtMax: 1.05, curve: 1.05 },
  // Playground: deep yard extending behind sandpit/bench toward the panelház fence gate
  panel_playground: { minFootY: 7.1, maxFootY: 10.85, scaleAtMin: 0.76, scaleAtMax: 1.03, curve: 1.08 },

  // Pulled-back top-down / semi-overhead outdoor zones: very subtle depth so characters never look tiny
  blaha: { minFootY: 2.0, maxFootY: 10.5, scaleAtMin: 0.90, scaleAtMax: 1.03, curve: 1.0 },
  kobanya: { minFootY: 2.0, maxFootY: 10.5, scaleAtMin: 0.90, scaleAtMax: 1.03, curve: 1.0 },
  hortobagy: { minFootY: 2.0, maxFootY: 10.5, scaleAtMin: 0.92, scaleAtMax: 1.03, curve: 1.0 },
  matra_balaton: { minFootY: 2.0, maxFootY: 10.5, scaleAtMin: 0.91, scaleAtMax: 1.03, curve: 1.0 }
};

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
