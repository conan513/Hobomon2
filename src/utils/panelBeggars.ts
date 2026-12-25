import { charToTile, isTileWalkable } from '../data/maps';
import { ZoneMap } from '../types/game';

export interface DailyPanelBeggar {
  id: string;
  x: number;
  y: number;
  pose: number;
  variantSeed: number;
  isKnockedOut: boolean;
}

// Curated wall-side hallway columns known to sit clear of doors, elevator, and stairwells
// on the seamless 27x11 panoramic panelház corridors (4th & 3rd floor).
// Every candidate is STILL strictly re-validated against the live zone grid, portals, NPCs,
// and minimum pairwise separation so two beggars can never overlap each other, an NPC, or a door.
const F4_WEST_CANDIDATES = [12, 13];
const F4_EAST_CANDIDATES = [20, 22, 21];

const F3_WEST_CANDIDATES = [4, 3];
const F3_EAST_CANDIDATES = [21, 22, 20];

const F2_WEST_CANDIDATES = [4, 3];
const F2_MID_CANDIDATES = [9, 10];

// Explicit structural keep-out zones on the wide panoramic backdrops (in grid columns):
// F4: 0..5 hero door/radiator, 6..8 neighbor door, 16..19 elevator, 24..26 stairwell
// F3: 0..2 UP stairwell, 6..8 door #13, 9..13 frosted window & Csepel bike, 14..15 pillar/Béla, 16..19 elevator, 24..26 DOWN stairwell
// F2: 0..2 UP stairwell, 6..8 door #9, 11..15 shelf crates/Jani/pillar, 16..19 elevator/Pista, 20..26 stacked crates/barricaded stairwell
function isExcludedByBackdrop(zoneId: string, x: number): boolean {
  if (zoneId === 'panel_f3') {
    return (
      (x >= 0 && x <= 2) ||
      (x >= 6 && x <= 8) ||
      (x >= 9 && x <= 13) ||
      (x >= 14 && x <= 19) ||
      x >= 24
    );
  }
  if (zoneId === 'panel_lift') {
    return (
      (x >= 0 && x <= 2) ||
      (x >= 6 && x <= 8) ||
      (x >= 11 && x <= 19) ||
      x >= 20
    );
  }
  return (x >= 0 && x <= 5) || (x >= 6 && x <= 8) || (x >= 16 && x <= 19) || x >= 24;
}

function isSafePanelBeggarTile(
  zone: ZoneMap,
  x: number,
  y: number,
  existing: DailyPanelBeggar[]
): boolean {
  if (y < 0 || y >= zone.grid.length || x < 0 || x >= (zone.grid[y]?.length ?? 0)) return false;
  if (isExcludedByBackdrop(zone.id, x)) return false;
  if (!isTileWalkable(charToTile(zone.grid[y][x]))) return false;

  // Never sit on or adjacent to any doorway portal tile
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
        if (Math.abs(x - px) < 2) return false;
      }
    }
  }

  // Never sit on or crowd any NPC
  for (const npc of zone.npcs) {
    if (Math.abs(x - npc.x) < 2) return false;
  }

  // Never sit on top of or overlap another beggar
  for (const other of existing) {
    if (Math.abs(x - other.x) < 4) return false;
  }

  return true;
}

/**
 * Returns the deterministic daily placements for the wide panoramic corridor beggars (4th, 3rd & 2nd floor).
 * Spots and poses rotate once per in-game day (`gameDay`), while strictly forbidding
 * overlaps with each other, any NPC, or any doorway/bike/crates/elevator.
 */
export function getDailyPanelBeggars(
  gameDay: number,
  zone: ZoneMap,
  knockedOutBeggars: Record<string, number> = {}
): DailyPanelBeggar[] {
  const isF3 = zone.id === 'panel_f3';
  const isF2 = zone.id === 'panel_lift';
  const day = Math.max(0, Math.floor(gameDay) - 1);
  const row = 9;
  const result: DailyPanelBeggar[] = [];

  const westPool = isF2 ? F2_WEST_CANDIDATES : isF3 ? F3_WEST_CANDIDATES : F4_WEST_CANDIDATES;
  const eastPool = isF2 ? F2_MID_CANDIDATES : isF3 ? F3_EAST_CANDIDATES : F4_EAST_CANDIDATES;
  const idPrefix = isF2 ? 'panel_f2_beggar' : isF3 ? 'panel_f3_beggar' : 'panel_beggar';
  const dayOffset = isF2 ? day + 1 : isF3 ? day + 2 : day;

  const westOrder = westPool.map((_, idx) => westPool[(idx + dayOffset) % westPool.length]);
  const eastOrder = eastPool.map((_, idx) => eastPool[(idx + dayOffset) % eastPool.length]);

  // Pair distinct poses each day across all 4 drawn poses (0=begging, 1=squat, 2=knees-hugged, 3=lounger)
  const posePairs: [number, number][] = [
    [0, 2], // Day 1: seated begging + knees-hugged sleeper
    [1, 3], // Day 2: panel squat + side lounger
    [2, 0], // Day 3: knees-hugged + seated begging
    [3, 1]  // Day 4: side lounger + panel squat
  ];
  const [pose0, pose1] = posePairs[dayOffset % posePairs.length];

  const isKO = (id: string) => {
    const koDay = knockedOutBeggars[id];
    return typeof koDay === 'number' && gameDay < koDay + 1;
  };

  const westX = westOrder.find((x) => isSafePanelBeggarTile(zone, x, row, result));
  if (westX !== undefined) {
    const id = `${idPrefix}_0`;
    result.push({
      id,
      x: westX,
      y: row,
      pose: pose0,
      variantSeed: westX * 7 + row * 13 + dayOffset * 5 + (isF2 ? 73 : isF3 ? 31 : 0),
      isKnockedOut: isKO(id)
    });
  }

  const eastX = eastOrder.find((x) => isSafePanelBeggarTile(zone, x, row, result));
  if (eastX !== undefined) {
    const id = `${idPrefix}_1`;
    result.push({
      id,
      x: eastX,
      y: row,
      pose: pose1,
      variantSeed: eastX * 7 + row * 13 + dayOffset * 11 + (isF2 ? 89 : isF3 ? 47 : 0),
      isKnockedOut: isKO(id)
    });
  }

  return result;
}
