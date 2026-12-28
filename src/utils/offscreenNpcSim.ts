import { ZONES, charToTile, isTileWalkable } from '../data/maps';
import {
  DistrictEventId,
  NPC_LOOT_ZONES,
  TimeBucket,
  rollNpcDroppedLoot
} from '../data/worldEncounters';
import { DroppedGroundPile, LootContainerItem, ZoneId } from '../types/game';
import {
  LOOT_CONTAINER_COLS,
  LOOT_CONTAINER_ROWS,
  createLootContainer,
  findFreeSlotInLootGrid,
  getItemDims,
  nextInvUid
} from './inventoryTetris';

export const MAX_PILES_PER_ZONE = 7;

const ROLE_CONFIG: Record<TimeBucket, { scavengerChance: number; dropChance: number }> = {
  reggel: { scavengerChance: 0.25, dropChance: 0.72 },
  nappal: { scavengerChance: 0.15, dropChance: 0.82 },
  este: { scavengerChance: 0.50, dropChance: 0.58 },
  ejjel: { scavengerChance: 0.80, dropChance: 0.42 }
};

interface SolidRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const PLAYGROUND_SOLID_RECTS: SolidRect[] = [
  { x0: 0, y0: 0, x1: 12.15, y1: 6.26 },
  { x0: 13.95, y0: 0, x1: 27, y1: 6.26 },
  { x0: 0, y0: 6.0, x1: 0.95, y1: 7.45 },
  { x0: 5.25, y0: 6.0, x1: 7.65, y1: 7.12 },
  { x0: 19.1, y0: 6.0, x1: 21.3, y1: 7.42 },
  { x0: 24.65, y0: 6.0, x1: 27, y1: 7.55 },
  { x0: 7.72, y0: 6.0, x1: 10.5, y1: 7.18 },
  { x0: 9.72, y0: 7.18, x1: 12.83, y1: 8.22 },
  { x0: 12.8, y0: 7.82, x1: 13.2, y1: 8.2 },
  { x0: 14.68, y0: 6.0, x1: 18.08, y1: 7.42 },
  { x0: 15.52, y0: 7.66, x1: 16.22, y1: 8.32 },
  { x0: 16.31, y0: 7.4, x1: 19.33, y1: 8.36 },
  { x0: 19.36, y0: 7.4, x1: 20.48, y1: 8.42 },
  { x0: 24.22, y0: 6.2, x1: 24.72, y1: 6.85 },
  // Bounding box around seesaw (libikóka)
  { x0: 5.8, y0: 6.85, x1: 9.18, y1: 8.26 }
];

function isWalkableForOffscreenNpc(zoneId: ZoneId, px: number, py: number): boolean {
  const zone = ZONES[zoneId];
  if (!zone) return false;
  const gridW = zone.grid[0]?.length ?? 16;
  const tx = Math.floor(px);
  const ty = Math.floor(py + 0.85);
  if (tx < 0 || tx >= gridW || ty < 0 || ty >= zone.grid.length) return false;
  const ch = zone.grid[ty]?.[tx];
  if (!ch || !isTileWalkable(charToTile(ch))) return false;
  if (zoneId === 'panel_playground') {
    const minX = px - 0.3;
    const maxX = px + 0.3;
    const minY = py + 0.55;
    const maxY = py + 0.92;
    for (const r of PLAYGROUND_SOLID_RECTS) {
      if (maxX > r.x0 && minX < r.x1 && maxY > r.y0 && minY < r.y1) return false;
    }
  }
  return true;
}

export function pickOffscreenWalkablePoint(zoneId: ZoneId): { x: number; y: number } {
  const zone = ZONES[zoneId];
  const gridW = zone?.grid[0]?.length ?? 27;

  for (let attempt = 0; attempt < 40; attempt++) {
    let x = 2.0 + Math.random() * Math.max(4, gridW - 4.0);
    let y = 8.0 + Math.random() * 1.1;

    if (zoneId === 'panel_parking') {
      if (Math.random() < 0.35) {
        x = 1.6 + Math.random() * 18.2;
        y = 6.08 + Math.random() * 0.36;
      } else {
        x = 1.8 + Math.random() * (gridW - 3.8);
        y = 7.95 + Math.random() * 1.32;
      }
    } else if (zoneId === 'panel_playground') {
      x = 2.1 + Math.random() * (gridW - 4.2);
      y = 6.2 + Math.random() * 3.05;
    } else if (zoneId === 'panel_storage') {
      x = 2.6 + Math.random() * (gridW - 4.4);
      y = 7.75 + Math.random() * 1.25;
    } else {
      x = 1.8 + Math.random() * (gridW - 3.6);
      y = 7.72 + Math.random() * 1.35;
    }

    const rx = Math.round(x * 100) / 100;
    const ry = Math.round(y * 100) / 100;
    if (isWalkableForOffscreenNpc(zoneId, rx, ry)) {
      return { x: rx, y: ry };
    }
  }

  return { x: Math.max(3, Math.min(gridW - 3, gridW * 0.5)), y: 8.6 };
}

/** Strict direct adjacency test: only merge two piles when right next to each other. */
export function arePilesDirectlyAdjacent(a: DroppedGroundPile, b: DroppedGroundPile): boolean {
  if (a.zoneId !== b.zoneId) return false;
  return Math.abs(a.x - b.x) <= 0.75 && Math.abs(a.y - b.y) <= 0.45;
}

export function mergeTwoPiles(a: DroppedGroundPile, b: DroppedGroundPile): DroppedGroundPile {
  const wa = Math.max(1, a.items.length);
  const wb = Math.max(1, b.items.length);
  const cols = Math.max(a.cols, b.cols, LOOT_CONTAINER_COLS);
  let rows = Math.max(a.rows, b.rows, LOOT_CONTAINER_ROWS);
  const mergedItems: LootContainerItem[] = a.items.map((it) => ({ ...it }));
  for (const it of b.items) {
    let slot = findFreeSlotInLootGrid(cols, rows, mergedItems, it.itemId, it.rotated);
    if (!slot) {
      const d = getItemDims(it.itemId, it.rotated);
      rows += Math.max(d.w, d.h);
      slot = findFreeSlotInLootGrid(cols, rows, mergedItems, it.itemId, false);
    }
    if (!slot) continue;
    mergedItems.push({
      ...it,
      uid: nextInvUid('loot'),
      x: slot.x,
      y: slot.y,
      rotated: slot.rotated
    });
  }
  return {
    id: a.id,
    zoneId: a.zoneId,
    x: Math.round(((a.x * wa + b.x * wb) / (wa + wb)) * 100) / 100,
    y: Math.round(((a.y * wa + b.y * wb) / (wa + wb)) * 100) / 100,
    cols,
    rows,
    items: mergedItems,
    createdAt: Math.min(a.createdAt, b.createdAt),
    origin: a.origin === 'player' || b.origin === 'player' ? 'player' : 'npc'
  };
}

export function mergeAdjacentDroppedPiles(piles: DroppedGroundPile[]): DroppedGroundPile[] {
  const list = piles.filter((p) => p && Array.isArray(p.items) && p.items.length > 0);
  let merged = true;
  while (merged) {
    merged = false;
    for (let i = 0; i < list.length && !merged; i++) {
      for (let j = i + 1; j < list.length; j++) {
        if (arePilesDirectlyAdjacent(list[i], list[j])) {
          list[i] = mergeTwoPiles(list[i], list[j]);
          list.splice(j, 1);
          merged = true;
          break;
        }
      }
    }
  }
  return list;
}

function createNpcPileAt(
  zoneId: ZoneId,
  timeBucket: TimeBucket,
  eventId: DistrictEventId
): DroppedGroundPile | null {
  const entries = rollNpcDroppedLoot(timeBucket, eventId);
  const lootTemplate = createLootContainer({
    title: 'Föld',
    kind: 'ground',
    entries,
    startRevealed: false
  });
  if (lootTemplate.items.length === 0) return null;
  const pt = pickOffscreenWalkablePoint(zoneId);
  return {
    id: lootTemplate.id,
    zoneId,
    x: pt.x,
    y: pt.y,
    cols: lootTemplate.cols,
    rows: lootTemplate.rows,
    items: lootTemplate.items,
    createdAt: Date.now(),
    origin: 'npc'
  };
}

export interface OffscreenTickResult {
  nextPiles: DroppedGroundPile[];
  playerPileTaken?: { zoneId: ZoneId; count: number };
}

/**
 * Simulates one background pass of litterers and scavengers across all off-screen NPC_LOOT_ZONES.
 * Respects day/night balance and cleans up BOTH NPC-dropped and player-dropped piles equally.
 */
export function simulateOffscreenZonesTick(
  currentPiles: DroppedGroundPile[],
  activeZoneId: ZoneId,
  timeBucket: TimeBucket,
  eventId: DistrictEventId,
  activityChance = 0.65
): OffscreenTickResult {
  const cfg = ROLE_CONFIG[timeBucket];
  let list = currentPiles.map((p) => p);
  let playerPileTaken: { zoneId: ZoneId; count: number } | undefined;

  for (const zId of NPC_LOOT_ZONES) {
    if (zId === activeZoneId) continue;
    if (Math.random() > activityChance) continue;

    const zonePiles = list.filter((p) => p.zoneId === zId && p.items.length > 0);
    const pilePressure = zonePiles.length >= 4 ? 0.16 : zonePiles.length >= 2 ? 0.08 : 0;
    const scavengerOdds = Math.min(0.92, cfg.scavengerChance + pilePressure);
    const isScavenger = Math.random() < scavengerOdds;

    if (isScavenger) {
      if (zonePiles.length === 0) continue;
      const target = zonePiles[Math.floor(Math.random() * zonePiles.length)];
      const maxTake = timeBucket === 'ejjel' ? 3 : 2;
      const take = Math.max(1, Math.min(maxTake, target.items.length));
      const remaining = target.items.slice(0, target.items.length - take);
      if (target.origin !== 'npc' && !playerPileTaken) {
        playerPileTaken = { zoneId: zId, count: take };
      }
      if (remaining.length === 0) {
        list = list.filter((p) => p.id !== target.id);
      } else {
        list = list.map((p) => (p.id === target.id ? { ...p, items: remaining } : p));
      }
      continue;
    }

    // Litterer drops a new unexamined pile if below cap
    if (zonePiles.length >= MAX_PILES_PER_ZONE) continue;
    if (Math.random() >= cfg.dropChance) continue;
    const created = createNpcPileAt(zId, timeBucket, eventId);
    if (created) {
      list.push(created);
    }
  }

  return {
    nextPiles: mergeAdjacentDroppedPiles(list),
    playerPileTaken
  };
}

/**
 * Seeds authentic initial piles into every empty NPC_LOOT_ZONE on startup so the first time
 * the player walks outside, the neighborhood is already lived-in.
 */
export function seedInitialOffscreenPiles(
  existingPiles: DroppedGroundPile[],
  timeBucket: TimeBucket,
  eventId: DistrictEventId
): DroppedGroundPile[] {
  const list = [...existingPiles];
  for (const zId of NPC_LOOT_ZONES) {
    const hasAny = list.some((p) => p.zoneId === zId && p.items.length > 0);
    if (hasAny) continue;

    const targetCount =
      timeBucket === 'ejjel'
        ? 1 + (Math.random() < 0.55 ? 1 : 0)
        : timeBucket === 'nappal'
        ? 3 + (Math.random() < 0.6 ? 1 : 0)
        : 2 + (Math.random() < 0.55 ? 1 : 0);

    for (let i = 0; i < targetCount; i++) {
      const created = createNpcPileAt(zId, timeBucket, eventId);
      if (created) list.push(created);
    }
  }
  return mergeAdjacentDroppedPiles(list);
}
