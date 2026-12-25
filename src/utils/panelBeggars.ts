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
// on the seamless 27x11 4th-floor corridor.
// Every candidate is STILL strictly re-validated against the live zone grid, portals, NPCs,
// and minimum pairwise separation so two beggars can never overlap each other, an NPC, or a door.
const WEST_CANDIDATES = [12, 13];
const EAST_CANDIDATES = [20, 22, 21];

// Explicit structural keep-out zones on the 4th-floor backdrop (in grid columns):
// 0..5: hero apartment door + shoe rack + radiator near door
// 6..8: neighbor apartment door + doormat
// 16..19: elevator shaft doorway + call button
// 24..26: descending right stairwell doorway
function isExcludedByBackdrop(x: number): boolean {
  return (x >= 0 && x <= 5) || (x >= 6 && x <= 8) || (x >= 16 && x <= 19) || x >= 24;
}

function isSafePanelBeggarTile(
  zone: ZoneMap,
  x: number,
  y: number,
  existing: DailyPanelBeggar[]
): boolean {
  if (y < 0 || y >= zone.grid.length || x < 0 || x >= (zone.grid[y]?.length ?? 0)) return false;
  if (isExcludedByBackdrop(x)) return false;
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
 * Returns the deterministic daily placements for the 4th-floor corridor beggars.
 * Spots and poses rotate once per in-game day (`gameDay`), while strictly forbidding
 * overlaps with each other, any NPC, or any doorway/elevator.
 */
export function getDailyPanelBeggars(
  gameDay: number,
  zone: ZoneMap,
  knockedOutBeggars: Record<string, number> = {}
): DailyPanelBeggar[] {
  const day = Math.max(0, Math.floor(gameDay) - 1);
  const row = 9;
  const result: DailyPanelBeggar[] = [];

  const westOrder = WEST_CANDIDATES.map(
    (_, idx) => WEST_CANDIDATES[(idx + day) % WEST_CANDIDATES.length]
  );
  const eastOrder = EAST_CANDIDATES.map(
    (_, idx) => EAST_CANDIDATES[(idx + day) % EAST_CANDIDATES.length]
  );

  // Pair distinct poses each day across all 4 drawn poses (0=begging, 1=squat, 2=knees-hugged, 3=lounger)
  const posePairs: [number, number][] = [
    [0, 2], // Day 1: seated begging + knees-hugged sleeper
    [1, 3], // Day 2: panel squat + side lounger
    [2, 0], // Day 3: knees-hugged + seated begging
    [3, 1]  // Day 4: side lounger + panel squat
  ];
  const [pose0, pose1] = posePairs[day % posePairs.length];

  const isKO = (id: string) => {
    const koDay = knockedOutBeggars[id];
    return typeof koDay === 'number' && gameDay < koDay + 1;
  };

  const westX = westOrder.find((x) => isSafePanelBeggarTile(zone, x, row, result));
  if (westX !== undefined) {
    const id = 'panel_beggar_0';
    result.push({
      id,
      x: westX,
      y: row,
      pose: pose0,
      variantSeed: westX * 7 + row * 13 + day * 5,
      isKnockedOut: isKO(id)
    });
  }

  const eastX = eastOrder.find((x) => isSafePanelBeggarTile(zone, x, row, result));
  if (eastX !== undefined) {
    const id = 'panel_beggar_1';
    result.push({
      id,
      x: eastX,
      y: row,
      pose: pose1,
      variantSeed: eastX * 7 + row * 13 + day * 11,
      isKnockedOut: isKO(id)
    });
  }

  return result;
}
