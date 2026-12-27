import { charToTile, isTileWalkable } from '../data/maps';
import { ZoneMap } from '../types/game';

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
  /** Cartoon hallway prop rendered tightly against the back wall (row 8) so rows 9-10 stay completely avoidable. */
  propType: PanelSpotPropType;
  outcome: 'battle' | 'bottles';
  bottleCount: number;
  forintReward: number;
  bonusItemId?: 'toltott_cigi' | 'apropenz';
  cueLabel: string;
  title: string;
  /** Persistence key inside `clearedEncounters` for bottle/loot pickups. */
  clearKey: string;
}

// Curated wall-side hallway columns known to sit clear of doors, elevator, and stairwells
// on the seamless 27x11 panoramic panelház corridors (4th, 3rd & 2nd floor).
// Placed strictly on ROW 8 (back wall) so rows 9 and 10 stay 100% open & avoidable!
// F4: x=10 sits dead-center under the framed landscape painting (clear of Door #18 & fire hose);
//     x=21 sits squarely under the fuse box (clear of elevator button & radiator at 22.5+).
const F4_WEST_CANDIDATES = [10];
const F4_EAST_CANDIDATES = [21, 20];

// F3: x=4 leans in front of the left radiator (clear of stairwell & Door #13);
//     x=20/21 sits cleanly under the electrical box (clear of elevator, broom & radiator).
const F3_WEST_CANDIDATES = [4];
const F3_EAST_CANDIDATES = [20, 21];

// F2: x=4 leans in front of the left radiator; x=10 sits on open wall beside the existing crates.
const F2_WEST_CANDIDATES = [4];
const F2_MID_CANDIDATES = [10, 9];

// Explicit structural keep-out zones on the wide panoramic backdrops (in grid columns):
// F4: 0..5 hero door/radiator, 6..8 neighbor door, 11.5..15 fire-hose/pillar, 16..19 elevator, 22..26 radiator/stairwell
// F3: 0..2 UP stairwell, 6..8 door #13, 9..13 frosted window & Csepel bike, 14..19 pillar/Béla/elevator, 22..26 radiator/DOWN stairwell
// F2: 0..2 UP stairwell, 6..8 door #9, 11..19 shelf crates/Jani/pillar/elevator/Pista, 20..26 stacked crates/barricaded stairwell
function isExcludedByBackdrop(zoneId: string, x: number): boolean {
  if (zoneId === 'panel_f3') {
    return (
      (x >= 0 && x <= 2) ||
      (x >= 6 && x <= 8) ||
      (x >= 9 && x <= 13) ||
      (x >= 14 && x <= 19) ||
      x >= 22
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
  return (
    (x >= 0 && x <= 5) ||
    (x >= 6 && x <= 8) ||
    (x >= 12 && x <= 19) ||
    x >= 22
  );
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

  // Never block any doorway portal tile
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

  // Never crowd any NPC
  for (const npc of zone.npcs) {
    if (Math.abs(x - npc.x) < 2) return false;
  }

  // Keep spots comfortably separated
  for (const other of existing) {
    if (Math.abs(x - other.x) < 4) return false;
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
  id: string
): Pick<
  DailyPanelBeggar,
  'propType' | 'outcome' | 'bottleCount' | 'forintReward' | 'bonusItemId' | 'cueLabel' | 'title' | 'clearKey'
> {
  const clearKey = `panel_spot:${zoneId}:${id}`;
  const h = hashSpot(`${zoneId}:${gameDay}:${slotIdx}`);

  let propType: PanelSpotPropType;
  let outcome: 'battle' | 'bottles';

  if (gameDay <= 1) {
    // Day 1 curated mix showcasing huge iconic lomtalanítás heaps alongside bottle loot piles
    if (zoneId === 'panel') {
      propType = slotIdx === 0 ? 'lomtalanitas_pile' : 'bottle_bag';
      outcome = slotIdx === 0 ? 'battle' : 'bottles';
    } else if (zoneId === 'panel_f3') {
      propType = slotIdx === 0 ? 'trash_bags' : 'box_stack';
      outcome = 'battle';
    } else {
      propType = slotIdx === 0 ? 'bottle_bag' : 'lomtalanitas_pile';
      outcome = slotIdx === 0 ? 'bottles' : 'battle';
    }
  } else {
    const types: PanelSpotPropType[] = [
      'lomtalanitas_pile',
      'box_stack',
      'trash_bags',
      'bottle_bag',
      'cardboard_box'
    ];
    propType = types[h % types.length];
    const roll = ((h >>> 8) % 100) / 100;
    // Discarded bottle bags often contain real 50 Ft PET bottles; giant junk/box heaps lean toward battles
    const bottleChance = propType === 'bottle_bag' ? 0.65 : propType === 'lomtalanitas_pile' ? 0.28 : 0.22;
    outcome = roll < bottleChance ? 'bottles' : 'battle';
  }

  const bottleCount = 2 + ((h >>> 16) % 4); // 2..5 db 50 Ft-os palack
  const forintReward = bottleCount * 50;
  const bonusRoll = (h >>> 20) % 100;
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
 * Returns the deterministic daily wall-hugging panelház encounter spots (4th, 3rd & 2nd floor).
 * Always placed along row 8 (back wall) so rows 9 & 10 remain completely clear and avoidable.
 */
export function getDailyPanelBeggars(
  gameDay: number,
  zone: ZoneMap,
  _knockedOutBeggars: Record<string, number> = {},
  _clearedEncounters: Record<string, boolean> = {},
  spotCooldowns: Record<string, number> = {},
  nowMs: number = Date.now()
): DailyPanelBeggar[] {
  const isF3 = zone.id === 'panel_f3';
  const isF2 = zone.id === 'panel_lift';
  const day = Math.max(0, Math.floor(gameDay) - 1);
  const row = 8; // Back-wall lane so rows 9 & 10 are 100% avoidable
  const result: DailyPanelBeggar[] = [];

  const westPool = isF2 ? F2_WEST_CANDIDATES : isF3 ? F3_WEST_CANDIDATES : F4_WEST_CANDIDATES;
  const eastPool = isF2 ? F2_MID_CANDIDATES : isF3 ? F3_EAST_CANDIDATES : F4_EAST_CANDIDATES;
  const idPrefix = isF2 ? 'panel_f2_beggar' : isF3 ? 'panel_f3_beggar' : 'panel_beggar';
  const dayOffset = isF2 ? day + 1 : isF3 ? day + 2 : day;

  const westOrder = westPool.map((_, idx) => westPool[(idx + dayOffset) % westPool.length]);
  const eastOrder = eastPool.map((_, idx) => eastPool[(idx + dayOffset) % eastPool.length]);

  const posePairs: [number, number][] = [
    [0, 2],
    [1, 3],
    [2, 0],
    [3, 1]
  ];
  const [pose0, pose1] = posePairs[dayOffset % posePairs.length];

  const isOnCooldown = (clearKey: string) => {
    const until = spotCooldowns[clearKey] ?? 0;
    return until > nowMs;
  };

  const westX = westOrder.find((x) => isSafePanelBeggarTile(zone, x, row, result));
  if (westX !== undefined) {
    const id = `${idPrefix}_0`;
    const details = buildSpotDetails(zone.id, gameDay, 0, id);
    result.push({
      id,
      x: westX,
      y: row,
      pose: pose0,
      variantSeed: westX * 7 + row * 13 + dayOffset * 5 + (isF2 ? 73 : isF3 ? 31 : 0),
      isKnockedOut: isOnCooldown(details.clearKey),
      ...details
    });
  }

  const eastX = eastOrder.find((x) => isSafePanelBeggarTile(zone, x, row, result));
  if (eastX !== undefined) {
    const id = `${idPrefix}_1`;
    const details = buildSpotDetails(zone.id, gameDay, 1, id);
    result.push({
      id,
      x: eastX,
      y: row,
      pose: pose1,
      variantSeed: eastX * 7 + row * 13 + dayOffset * 11 + (isF2 ? 89 : isF3 ? 47 : 0),
      isKnockedOut: isOnCooldown(details.clearKey),
      ...details
    });
  }

  return result;
}
