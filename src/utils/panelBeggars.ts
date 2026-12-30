import { charToTile, isTileWalkable } from '../data/maps';
import { ZoneId, ZoneMap } from '../types/game';

export const PANEL_SPOT_COOLDOWN_MS = 60_000;

export type PanelSpotPropType =
  | 'trash_bags'
  | 'cardboard_box'
  | 'bottle_bag'
  | 'lomtalanitas_pile'
  | 'box_stack';

export interface DailyPanelBeggar {
  id: string;
  x: number;
  y: number;
  pose: number;
  variantSeed: number;
  isKnockedOut: boolean;
  /** Cartoon trash/lomtalanítás pile rendered strictly along walkable path edges so players can always walk around it. */
  propType: PanelSpotPropType;
  outcome: 'battle' | 'bottles';
  bottleCount: number;
  forintReward: number;
  bonusItemId?: 'toltott_cigi' | 'apropenz';
  cueLabel: string;
  title: string;
  /** Persistence key inside `clearedEncounters` / `panelSpotCooldowns` (stable per slot so zone-hopping can't skip cooldown). */
  clearKey: string;
}

interface EdgeCandidate {
  x: number;
  y: number;
}

/** Route 1 (panel indoor corridors) + Route 2 (outdoor panel district) zones with edge-spawning trash piles. */
export const PANEL_SPOT_ZONES: ReadonlySet<ZoneId> = new Set<ZoneId>([
  // Route 1 — Panelház belseje
  'panel',
  'panel_f3',
  'panel_lift',
  'panel_lobby',
  // Route 2 — Panel környéke
  'panel_courtyard',
  'panel_storage',
  'panel_parking',
  'panel_garages',
  'panel_playground'
]);

export function isPanelSpotZone(zoneId: ZoneId): boolean {
  return PANEL_SPOT_ZONES.has(zoneId);
}

interface ZoneEdgePools {
  idPrefix: string;
  poolA: EdgeCandidate[];
  poolB: EdgeCandidate[];
  /** Minimum horizontal separation between two spawned piles (in grid columns). */
  minSpacingX?: number;
  /** Minimum 2D Euclidean separation between two spawned piles. */
  minDist?: number;
  /** Minimum 2D Euclidean separation from doorway/portal tiles (default 2.8). */
  minPortalDist?: number;
}

// Curated edge-of-walkway candidate coordinates for every Route 1 & Route 2 zone.
// Every single slot sits tight against a wall, fence, curb, or outer sidewalk border so:
//   - central / adjacent walkable lanes remain 100% open & avoidable,
//   - portals, doorways, elevator, NPCs, REpont kiosk, and solid playground props are never blocked.
const ZONE_EDGE_POOLS: Partial<Record<ZoneId, ZoneEdgePools>> = {
  // ── Route 1: Panelház belseje (27x11 corridors; y=8 back wall, rows 9-10 always clear, >=3 tiles from portals!) ──
  panel: {
    idPrefix: 'panel_beggar',
    poolA: [
      { x: 4, y: 8 },
      { x: 5, y: 8 },
      { x: 9, y: 8 },
      { x: 10, y: 8 },
      { x: 11, y: 8 }
    ],
    poolB: [
      { x: 12, y: 8 },
      { x: 13, y: 8 },
      { x: 20, y: 8 },
      { x: 21, y: 8 },
      { x: 22, y: 8 }
    ],
    minDist: 4
  },
  panel_f3: {
    idPrefix: 'panel_f3_beggar',
    poolA: [
      { x: 4, y: 8 },
      { x: 9, y: 8 },
      { x: 10, y: 8 },
      { x: 11, y: 8 }
    ],
    poolB: [
      { x: 12, y: 8 },
      { x: 20, y: 8 },
      { x: 21, y: 8 },
      { x: 22, y: 8 }
    ],
    minDist: 4
  },
  panel_lift: {
    idPrefix: 'panel_f2_beggar',
    poolA: [
      { x: 4, y: 8 },
      { x: 5, y: 8 }
    ],
    poolB: [
      { x: 9, y: 8 },
      { x: 10, y: 8 }
    ],
    minDist: 4
  },
  panel_lobby: {
    idPrefix: 'panel_lobby_beggar',
    poolA: [
      { x: 3, y: 8 },
      { x: 4, y: 8 },
      { x: 9, y: 8 }
    ],
    poolB: [
      { x: 20, y: 8 },
      { x: 21, y: 8 },
      { x: 22, y: 8 }
    ],
    minDist: 4
  },

  // ── Route 2: Panel környéke (outer edges of walkable paths, well clear of teleport zones!) ──
  // Courtyard (27x11): keep BIG encounter piles strictly along true outer edges (left corner wall,
  // south-left/south-right iron fences, and right barred iron fence), leaving doors, central lane & props clear!
  panel_courtyard: {
    idPrefix: 'route2_courtyard',
    poolA: [
      { x: 4, y: 8 },
      { x: 5, y: 9 },
      { x: 10, y: 9 }
    ],
    poolB: [
      { x: 21, y: 8 },
      { x: 22, y: 8 },
      { x: 23, y: 8 },
      { x: 22, y: 9 },
      { x: 23, y: 9 },
      { x: 24, y: 9 }
    ],
    minDist: 4,
    minPortalDist: 1.35
  },
  // Storage (27x11): left wall edge (y=8) + outer south sidewalk edge (y=10); row 9, bike/tires, bins, zugkocsma door (22,7) & east exit E(26) clear!
  panel_storage: {
    idPrefix: 'route2_storage',
    poolA: [
      { x: 2, y: 8 },
      { x: 3, y: 8 },
      { x: 4, y: 8 }
    ],
    poolB: [
      { x: 14, y: 10 },
      { x: 15, y: 10 },
      { x: 16, y: 10 },
      { x: 17, y: 10 }
    ],
    minDist: 4
  },
  // Parking (27x11): keep BIG encounter piles strictly along outer back edges (left iron fence,
  // driveway corner, and Nemzeti Dohánybolt side wall) so the foreground sidewalk, cars, doors & NPCs stay clear!
  panel_parking: {
    idPrefix: 'route2_parking',
    poolA: [
      { x: 3, y: 8 },
      { x: 4, y: 8 }
    ],
    poolB: [
      { x: 8, y: 8 },
      { x: 22, y: 8 }
    ],
    minDist: 4,
    minPortalDist: 1.9
  },
  // Garages (16x11 narrow 1-point perspective alley): far outer corners away from E(11,7) and DDDDDD(5-10,10); central lane 5..9 ALWAYS clear!
  panel_garages: {
    idPrefix: 'route2_garages',
    poolA: [
      { x: 2, y: 9 },
      { x: 2, y: 10 }
    ],
    poolB: [
      { x: 13, y: 9 },
      { x: 13, y: 10 }
    ],
    minDist: 5
  },
  // Playground (27x11): open grass/fence edges (y=6-7) >=3 tiles from south exit (2-24,10) & north gate (12-13,5),
  // avoiding all solid playground props, bushes, and NPCs.
  panel_playground: {
    idPrefix: 'route2_playground',
    poolA: [
      { x: 2, y: 6 },
      { x: 3, y: 6 },
      { x: 4, y: 6 },
      { x: 2, y: 7 },
      { x: 3, y: 7 }
    ],
    poolB: [
      { x: 22, y: 6 },
      { x: 23, y: 6 },
      { x: 22, y: 7 },
      { x: 23, y: 7 }
    ],
    minDist: 5
  }
};

function isSafePanelBeggarTile(
  zone: ZoneMap,
  x: number,
  y: number,
  existing: DailyPanelBeggar[],
  minDist: number,
  minPortalDist = 2.8
): boolean {
  if (y < 0 || y >= zone.grid.length || x < 0 || x >= (zone.grid[y]?.length ?? 0)) return false;
  if (!isTileWalkable(charToTile(zone.grid[y][x]))) return false;

  // Never block any doorway, portal, or heal station tile
  for (let py = 0; py < zone.grid.length; py++) {
    for (let px = 0; px < zone.grid[py].length; px++) {
      const t = charToTile(zone.grid[py][px]);
      if (
        t === 'portal_west' ||
        t === 'portal_east' ||
        t === 'portal_north' ||
        t === 'portal_south' ||
        t === 'shop_door' ||
        t === 'heal_stand'
      ) {
        if (Math.hypot(x - px, y - py) < minPortalDist) return false;
      }
    }
  }

  // Never crowd any NPC (even scheduled ones that may appear later)
  for (const npc of zone.npcs) {
    if (Math.hypot(x - npc.x, y - npc.y) < 1.35) return false;
  }

  // Guarantee at least one immediately adjacent walkable bypass tile (never plug a 1-tile pinch point)
  const neighbors: EdgeCandidate[] = [
    { x: x - 1, y },
    { x: x + 1, y },
    { x, y: y - 1 },
    { x, y: y + 1 }
  ];
  let openNeighbors = 0;
  for (const nb of neighbors) {
    const ch = zone.grid[nb.y]?.[nb.x];
    if (!ch || !isTileWalkable(charToTile(ch))) continue;
    const occupied = existing.some((other) => other.x === nb.x && other.y === nb.y);
    if (!occupied) openNeighbors++;
  }
  if (openNeighbors < 2) return false;

  // Keep spots comfortably separated so two piles never pinch off a corridor
  for (const other of existing) {
    if (Math.hypot(x - other.x, y - other.y) < minDist) return false;
  }

  return true;
}

function hashSpot(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = items.slice();
  let state = (seed ^ 0x9e3779b9) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    state = (Math.imul(state ^ (state >>> 15), 0x85ebca6b) + 0xc2b2ae35) >>> 0;
    const j = state % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

const PROP_META: Record<PanelSpotPropType, { cueLabel: string; title: string }> = {
  trash_bags: { cueLabel: 'ZÖRÖG', title: 'Kukazsák-kupac' },
  cardboard_box: { cueLabel: 'KOPOG', title: 'Hűtődoboz-bunker' },
  bottle_bag: { cueLabel: 'CSÖRÖG', title: 'Szatyor- & palackhegy' },
  lomtalanitas_pile: { cueLabel: 'MOTOZ', title: 'Lomtalanítás-kupac' },
  box_stack: { cueLabel: 'SUSTOROG', title: 'Kartondoboz-hegy' }
};

function buildSpotDetails(
  zoneId: string,
  gameDay: number,
  slotIdx: 0 | 1,
  id: string,
  visitSeed: number,
  contentRollSeed: number = 0
): Pick<
  DailyPanelBeggar,
  'propType' | 'outcome' | 'bottleCount' | 'forintReward' | 'bonusItemId' | 'cueLabel' | 'title' | 'clearKey'
> {
  const clearKey = `panel_spot:${zoneId}:${id}`;
  // Position/appearance stays daily (keyed by gameDay + slotIdx + visitSeed)
  const h = hashSpot(`${zoneId}:${gameDay}:${slotIdx}:${visitSeed}`);
  // Contents re-randomize whenever contentRollSeed changes (after each 1-minute cooldown refresh)
  const hc = hashSpot(`${zoneId}:${gameDay}:${slotIdx}:content:${contentRollSeed}`);

  const types: PanelSpotPropType[] = [
    'lomtalanitas_pile',
    'box_stack',
    'trash_bags',
    'bottle_bag',
    'cardboard_box'
  ];

  const propType: PanelSpotPropType = types[h % types.length];
  let outcome: 'battle' | 'bottles';

  if (gameDay <= 1 && contentRollSeed === 0) {
    // Balanced initial mix on Day 1: one battle pile + one bottle-loot pile per zone
    outcome = (slotIdx === 0) !== (zoneId === 'panel_lift' || zoneId === 'panel_f3')
      ? 'battle'
      : 'bottles';
  } else {
    const roll = ((hc >>> 8) % 100) / 100;
    // Discarded bottle bags lean toward 50 Ft PET bottles; giant junk/box heaps lean toward wild encounters
    const bottleChance = propType === 'bottle_bag' ? 0.65 : propType === 'lomtalanitas_pile' ? 0.35 : 0.3;
    outcome = roll < bottleChance ? 'bottles' : 'battle';
  }

  const bottleCount = 2 + ((hc >>> 16) % 4); // 2..5 db 50 Ft-os palack
  const forintReward = bottleCount * 50;
  const bonusRoll = (hc >>> 20) % 100;
  const bonusItemId: 'toltott_cigi' | 'apropenz' | undefined =
    outcome === 'bottles'
      ? bonusRoll < 18
        ? 'toltott_cigi'
        : bonusRoll < 32
        ? 'apropenz'
        : undefined
      : undefined;

  const meta = PROP_META[propType];
  return {
    propType,
    outcome,
    bottleCount,
    forintReward,
    bonusItemId,
    cueLabel: meta.cueLabel,
    title: meta.title,
    clearKey
  };
}

/**
 * Returns randomized edge-of-walkway trash/encounter piles for Route 1 (panel indoor corridors)
 * and Route 2 (outdoor panel district zones). Piles are strictly placed along walkway edges so
 * players can always bypass them cleanly.
 */
export function getDailyPanelBeggars(
  gameDay: number,
  zone: ZoneMap,
  _knockedOutBeggars: Record<string, number> = {},
  _clearedEncounters: Record<string, boolean> = {},
  spotCooldowns: Record<string, number> = {},
  nowMs: number = Date.now(),
  visitSeed: number = 0,
  spotRollSeeds: Record<string, number> = {}
): DailyPanelBeggar[] {
  const cfg = ZONE_EDGE_POOLS[zone.id];
  if (!cfg) return [];

  const minDist = cfg.minDist ?? 4;
  const minPortalDist = cfg.minPortalDist ?? 2.8;
  const result: DailyPanelBeggar[] = [];
  const seedBase = hashSpot(`${zone.id}:${gameDay}:${visitSeed}`);
  const poolAOrder = seededShuffle(cfg.poolA, seedBase);
  const poolBOrder = seededShuffle(cfg.poolB, seedBase ^ 0x5bd1e995);

  const posePairs: [number, number][] = [
    [0, 2],
    [1, 3],
    [2, 0],
    [3, 1]
  ];
  const [pose0, pose1] = posePairs[seedBase % posePairs.length];

  const isOnCooldown = (clearKey: string) => {
    const until = spotCooldowns[clearKey] ?? 0;
    return until > nowMs;
  };

  const spotA = poolAOrder.find((pt) => isSafePanelBeggarTile(zone, pt.x, pt.y, result, minDist, minPortalDist));
  if (spotA) {
    const id = `${cfg.idPrefix}_0`;
    const clearKeyA = `panel_spot:${zone.id}:${id}`;
    const details = buildSpotDetails(zone.id, gameDay, 0, id, visitSeed, spotRollSeeds[clearKeyA] ?? 0);
    result.push({
      id,
      x: spotA.x,
      y: spotA.y,
      pose: pose0,
      variantSeed: spotA.x * 7 + spotA.y * 13 + (seedBase % 97),
      isKnockedOut: isOnCooldown(details.clearKey),
      ...details
    });
  }

  const spotB = poolBOrder.find((pt) => isSafePanelBeggarTile(zone, pt.x, pt.y, result, minDist, minPortalDist));
  if (spotB) {
    const id = `${cfg.idPrefix}_1`;
    const clearKeyB = `panel_spot:${zone.id}:${id}`;
    const details = buildSpotDetails(zone.id, gameDay, 1, id, visitSeed, spotRollSeeds[clearKeyB] ?? 0);
    result.push({
      id,
      x: spotB.x,
      y: spotB.y,
      pose: pose1,
      variantSeed: spotB.x * 7 + spotB.y * 13 + ((seedBase >>> 7) % 97) + 31,
      isKnockedOut: isOnCooldown(details.clearKey),
      ...details
    });
  }

  return result;
}
