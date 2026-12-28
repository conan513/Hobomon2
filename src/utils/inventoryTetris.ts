import { ITEMS } from '../data/items';
import {
  ActiveLootContainer,
  BagHand,
  BagItemId,
  BagPackedItem,
  BottleItemId,
  HeldBagState,
  HeroHeldBagVisual,
  HeroHeldBagsProp,
  InventoryState,
  LootContainerItem,
  LootContainerKind,
  PlacedGridItem,
  RepontBag
} from '../types/game';

export const BACKPACK_COLS = 8;
export const BACKPACK_ROWS = 6;

export interface ItemTetrisSpec {
  id: string;
  label: string;
  shortLabel: string;
  w: number;
  h: number;
  weightG: number;
  maxStack: number;
  fragile?: boolean;
  isBottle?: boolean;
  bottleKind?: 'pet' | 'alu' | 'glass';
  isBag?: boolean;
  /** Physical body radius ratio (relative to bag half-width) for the 2D physics bag simulation. */
  physRadius: number;
  /** Physical aspect ratio (height / width) for capsule/rect-like visual rendering inside the bag. */
  physAspect: number;
  bgTint: string;
  borderTint: string;
  accentHex: string;
}

export const BOTTLE_ITEM_IDS: readonly BottleItemId[] = [
  'bottle_pet',
  'bottle_alu',
  'bottle_glass'
];

export const BAG_ITEM_IDS: readonly BagItemId[] = [
  'szatyor_nejlon',
  'szatyor_eros',
  'szatyor_vaszon'
];

export function isBottleItemId(itemId: string): itemId is BottleItemId {
  return (
    itemId === 'bottle_pet' ||
    itemId === 'bottle_alu' ||
    itemId === 'bottle_glass'
  );
}

export function isBagItemId(itemId: string): itemId is BagItemId {
  return (
    itemId === 'szatyor_nejlon' ||
    itemId === 'szatyor_eros' ||
    itemId === 'szatyor_vaszon'
  );
}

export const ITEM_TETRIS_SPECS: Record<string, ItemTetrisSpec> = {
  // Bottles (50 Ft REpont containers)
  bottle_pet: {
    id: 'bottle_pet',
    label: 'PET Palack (50 Ft)',
    shortLabel: 'PET',
    w: 1,
    h: 2,
    weightG: 160,
    maxStack: 1,
    isBottle: true,
    bottleKind: 'pet',
    physRadius: 0.22,
    physAspect: 2.1,
    bgTint: 'rgba(14, 116, 144, 0.34)',
    borderTint: 'rgba(56, 189, 248, 0.72)',
    accentHex: '#38bdf8'
  },
  bottle_alu: {
    id: 'bottle_alu',
    label: 'Alumínium Doboz (50 Ft)',
    shortLabel: 'Alu',
    w: 1,
    h: 1,
    weightG: 110,
    maxStack: 1,
    isBottle: true,
    bottleKind: 'alu',
    physRadius: 0.16,
    physAspect: 1.55,
    bgTint: 'rgba(71, 85, 105, 0.42)',
    borderTint: 'rgba(203, 213, 225, 0.72)',
    accentHex: '#cbd5e1'
  },
  bottle_glass: {
    id: 'bottle_glass',
    label: 'Üvegpalack (50 Ft)',
    shortLabel: 'Üveg',
    w: 1,
    h: 2,
    weightG: 520,
    maxStack: 1,
    fragile: true,
    isBottle: true,
    bottleKind: 'glass',
    physRadius: 0.21,
    physAspect: 2.05,
    bgTint: 'rgba(20, 83, 45, 0.42)',
    borderTint: 'rgba(74, 222, 128, 0.72)',
    accentHex: '#4ade80'
  },

  // Carrier bags (szatyrok)
  szatyor_nejlon: {
    id: 'szatyor_nejlon',
    label: 'Vékony Nejlon Szatyor',
    shortLabel: 'Nejlon',
    w: 1,
    h: 1,
    weightG: 15,
    maxStack: 1,
    isBag: true,
    physRadius: 0.15,
    physAspect: 1.1,
    bgTint: 'rgba(59, 130, 246, 0.28)',
    borderTint: 'rgba(147, 197, 253, 0.75)',
    accentHex: '#93c5fd'
  },
  szatyor_eros: {
    id: 'szatyor_eros',
    label: 'Erős Reklámszatyor',
    shortLabel: 'Reklám',
    w: 1,
    h: 1,
    weightG: 40,
    maxStack: 1,
    isBag: true,
    physRadius: 0.17,
    physAspect: 1.1,
    bgTint: 'rgba(234, 179, 8, 0.28)',
    borderTint: 'rgba(250, 204, 21, 0.78)',
    accentHex: '#facc15'
  },
  szatyor_vaszon: {
    id: 'szatyor_vaszon',
    label: 'Kockás Vászon Szatyor',
    shortLabel: 'Kockás',
    w: 2,
    h: 1,
    weightG: 160,
    maxStack: 1,
    isBag: true,
    physRadius: 0.22,
    physAspect: 1.0,
    bgTint: 'rgba(14, 165, 233, 0.30)',
    borderTint: 'rgba(125, 211, 252, 0.85)',
    accentHex: '#38bdf8'
  },

  // Capture / Bait items
  apropenz: {
    id: 'apropenz',
    label: 'Marék Aprópénz',
    shortLabel: 'Apró',
    w: 1,
    h: 1,
    weightG: 65,
    maxStack: 20,
    physRadius: 0.13,
    physAspect: 1.0,
    bgTint: 'rgba(161, 98, 7, 0.34)',
    borderTint: 'rgba(251, 191, 36, 0.75)',
    accentHex: '#fbbf24'
  },
  toltott_cigi: {
    id: 'toltott_cigi',
    label: 'Házi Töltött Cigi',
    shortLabel: 'Cigi',
    w: 1,
    h: 1,
    weightG: 30,
    maxStack: 10,
    physRadius: 0.14,
    physAspect: 1.2,
    bgTint: 'rgba(120, 53, 15, 0.36)',
    borderTint: 'rgba(253, 186, 116, 0.7)',
    accentHex: '#fdba74'
  },
  koccintos: {
    id: 'koccintos',
    label: 'Kőbányai & Koccintós Szett',
    shortLabel: 'Koccintós',
    w: 2,
    h: 2,
    weightG: 1120,
    maxStack: 1,
    physRadius: 0.28,
    physAspect: 1.55,
    bgTint: 'rgba(127, 29, 29, 0.38)',
    borderTint: 'rgba(248, 113, 113, 0.75)',
    accentHex: '#f87171'
  },
  futyulos: {
    id: 'futyulos',
    label: 'Fütyülős Mézes Barack',
    shortLabel: 'Fütyülős',
    w: 1,
    h: 2,
    weightG: 680,
    maxStack: 1,
    fragile: true,
    physRadius: 0.20,
    physAspect: 2.0,
    bgTint: 'rgba(180, 83, 9, 0.38)',
    borderTint: 'rgba(251, 191, 36, 0.78)',
    accentHex: '#f59e0b'
  },
  unicum: {
    id: 'unicum',
    label: 'Zwack Unicum Szilva',
    shortLabel: 'Unicum',
    w: 2,
    h: 2,
    weightG: 820,
    maxStack: 1,
    fragile: true,
    physRadius: 0.26,
    physAspect: 1.15,
    bgTint: 'rgba(30, 41, 59, 0.65)',
    borderTint: 'rgba(244, 63, 94, 0.72)',
    accentHex: '#f43f5e'
  },
  tokaji_aszu: {
    id: 'tokaji_aszu',
    label: '6 Puttonyos Tokaji Aszú',
    shortLabel: 'Tokaji',
    w: 1,
    h: 3,
    weightG: 940,
    maxStack: 1,
    fragile: true,
    physRadius: 0.21,
    physAspect: 2.4,
    bgTint: 'rgba(133, 77, 14, 0.44)',
    borderTint: 'rgba(253, 224, 71, 0.90)',
    accentHex: '#fde047'
  },

  // Healing items
  langos: {
    id: 'langos',
    label: 'Sajtos-Tejfölös Lángos',
    shortLabel: 'Lángos',
    w: 2,
    h: 1,
    weightG: 260,
    maxStack: 2,
    physRadius: 0.24,
    physAspect: 0.68,
    bgTint: 'rgba(202, 138, 4, 0.32)',
    borderTint: 'rgba(250, 204, 21, 0.72)',
    accentHex: '#facc15'
  },
  piros_arany: {
    id: 'piros_arany',
    label: 'Piros Arany Tubus',
    shortLabel: 'Piros Ar.',
    w: 1,
    h: 1,
    weightG: 160,
    maxStack: 3,
    physRadius: 0.14,
    physAspect: 1.4,
    bgTint: 'rgba(153, 27, 27, 0.40)',
    borderTint: 'rgba(252, 165, 165, 0.75)',
    accentHex: '#ef4444'
  },
  csabai_kolbasz: {
    id: 'csabai_kolbasz',
    label: 'Csabai Vastagkolbász',
    shortLabel: 'Kolbász',
    w: 2,
    h: 1,
    weightG: 420,
    maxStack: 1,
    physRadius: 0.18,
    physAspect: 2.2,
    bgTint: 'rgba(154, 52, 18, 0.42)',
    borderTint: 'rgba(251, 146, 60, 0.78)',
    accentHex: '#fb923c'
  },
  tyukhusleves: {
    id: 'tyukhusleves',
    label: 'Vasárnapi Húsleves',
    shortLabel: 'Húsleves',
    w: 2,
    h: 2,
    weightG: 620,
    maxStack: 1,
    physRadius: 0.25,
    physAspect: 1.0,
    bgTint: 'rgba(30, 64, 175, 0.38)',
    borderTint: 'rgba(147, 197, 253, 0.78)',
    accentHex: '#60a5fa'
  },
  term_menta: {
    id: 'term_menta',
    label: 'Természet Menta',
    shortLabel: 'Menta',
    w: 1,
    h: 1,
    weightG: 45,
    maxStack: 3,
    physRadius: 0.13,
    physAspect: 1.1,
    bgTint: 'rgba(15, 118, 110, 0.38)',
    borderTint: 'rgba(94, 234, 212, 0.78)',
    accentHex: '#2dd4bf'
  },
  kaparos_sorsjegy: {
    id: 'kaparos_sorsjegy',
    label: 'Shiny Sorsjegy',
    shortLabel: 'Sorsjegy',
    w: 1,
    h: 1,
    weightG: 10,
    maxStack: 1,
    physRadius: 0.14,
    physAspect: 0.72,
    bgTint: 'rgba(161, 98, 7, 0.42)',
    borderTint: 'rgba(254, 240, 138, 0.92)',
    accentHex: '#fef08a'
  },
  cash_forint: {
    id: 'cash_forint',
    label: 'Készpénz / Apró',
    shortLabel: 'Forint',
    w: 1,
    h: 1,
    weightG: 15,
    maxStack: 1,
    physRadius: 0.13,
    physAspect: 0.75,
    bgTint: 'rgba(6, 95, 70, 0.48)',
    borderTint: 'rgba(52, 211, 153, 0.88)',
    accentHex: '#34d399'
  },
  k_sorosalatet: {
    id: 'k_sorosalatet',
    label: '„K.” sörösalátét & cédula',
    shortLabel: '„K.” alátét',
    w: 1,
    h: 1,
    weightG: 12,
    maxStack: 1,
    physRadius: 0.14,
    physAspect: 1.0,
    bgTint: 'rgba(127, 29, 29, 0.45)',
    borderTint: 'rgba(248, 113, 113, 0.90)',
    accentHex: '#f87171'
  },
  zalogcedula_garazs4: {
    id: 'zalogcedula_garazs4',
    label: '4-es garázs zálogcédulája',
    shortLabel: 'Zálogcédula',
    w: 1,
    h: 1,
    weightG: 8,
    maxStack: 1,
    physRadius: 0.13,
    physAspect: 0.72,
    bgTint: 'rgba(120, 53, 15, 0.45)',
    borderTint: 'rgba(251, 191, 36, 0.92)',
    accentHex: '#fbbf24'
  }
};

export function getItemTetrisSpec(itemId: string): ItemTetrisSpec {
  const found = ITEM_TETRIS_SPECS[itemId];
  if (found) return found;
  const gameItem = ITEMS[itemId];
  return {
    id: itemId,
    label: gameItem?.name || itemId,
    shortLabel: gameItem?.shortName || itemId,
    w: 1,
    h: 1,
    weightG: 150,
    maxStack: 5,
    physRadius: 0.16,
    physAspect: 1.0,
    bgTint: 'rgba(51, 65, 85, 0.45)',
    borderTint: 'rgba(148, 163, 184, 0.75)',
    accentHex: '#94a3b8'
  };
}

export function getItemDims(itemId: string, rotated: boolean): { w: number; h: number } {
  const spec = getItemTetrisSpec(itemId);
  return rotated ? { w: spec.h, h: spec.w } : { w: spec.w, h: spec.h };
}

export function getEntryWeightG(itemId: string, qty: number): number {
  return getItemTetrisSpec(itemId).weightG * Math.max(0, qty);
}

export function formatWeightKg(grams: number): string {
  if (grams < 1000) return `${Math.round(grams)} g`;
  return `${(grams / 1000).toFixed(2).replace('.', ',')} kg`;
}

let uidCounter = 1;
export function nextInvUid(prefix = 'inv'): string {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter.toString(36)}_${Math.floor(Math.random() * 999)}`;
}

export const BAG_GRID_DIMS: Record<BagItemId, { cols: number; rows: number }> = {
  szatyor_nejlon: { cols: 3, rows: 3 },
  szatyor_eros: { cols: 4, rows: 3 },
  szatyor_vaszon: { cols: 5, rows: 4 }
};

export function getBagGridDims(bagItemId: BagItemId): { cols: number; rows: number } {
  return BAG_GRID_DIMS[bagItemId] ?? { cols: 3, rows: 3 };
}

export function getBagMaxWeightG(bagItemId: BagItemId): number {
  return ITEMS[bagItemId]?.bagMaxWeightG ?? 1450;
}

export function canPlaceInBagGrid(
  cols: number,
  rows: number,
  items: BagPackedItem[],
  itemId: string,
  x: number,
  y: number,
  rotated: boolean,
  ignoreUid?: string
): boolean {
  const { w, h } = getItemDims(itemId, rotated);
  if (x < 0 || y < 0 || x + w > cols || y + h > rows) return false;
  for (const other of items) {
    if (ignoreUid && other.uid === ignoreUid) continue;
    if (typeof other.x !== 'number' || typeof other.y !== 'number') continue;
    const od = getItemDims(other.itemId, Boolean(other.rotated));
    const overlap =
      x < other.x + od.w &&
      x + w > other.x &&
      y < other.y + od.h &&
      y + h > other.y;
    if (overlap) return false;
  }
  return true;
}

export function findFreeSlotInBagGrid(
  cols: number,
  rows: number,
  items: BagPackedItem[],
  itemId: string,
  preferRotated = false
): { x: number; y: number; rotated: boolean } | null {
  const spec = getItemTetrisSpec(itemId);
  const orientations: boolean[] =
    spec.w === spec.h ? [false] : preferRotated ? [true, false] : [false, true];
  for (const rot of orientations) {
    const { w, h } = getItemDims(itemId, rot);
    for (let y = 0; y <= rows - h; y++) {
      for (let x = 0; x <= cols - w; x++) {
        if (canPlaceInBagGrid(cols, rows, items, itemId, x, y, rot)) {
          return { x, y, rotated: rot };
        }
      }
    }
  }
  return null;
}

/** Ensure every item inside a carrier bag has valid non-overlapping Tetris coordinates. */
export function normalizeBagGridItems(bag: HeldBagState | null): {
  bag: HeldBagState | null;
  overflow: BagPackedItem[];
} {
  if (!bag) return { bag: null, overflow: [] };
  const { cols, rows } = getBagGridDims(bag.bagItemId);
  const placed: BagPackedItem[] = [];
  const overflow: BagPackedItem[] = [];

  for (const it of bag.items) {
    const hasCoords = typeof it.x === 'number' && typeof it.y === 'number';
    if (
      hasCoords &&
      canPlaceInBagGrid(cols, rows, placed, it.itemId, it.x!, it.y!, Boolean(it.rotated))
    ) {
      placed.push({ ...it, rotated: Boolean(it.rotated) });
      continue;
    }
    const slot = findFreeSlotInBagGrid(cols, rows, placed, it.itemId, Boolean(it.rotated));
    if (slot) {
      placed.push({ ...it, x: slot.x, y: slot.y, rotated: slot.rotated });
    } else {
      overflow.push(it);
    }
  }

  return {
    bag: { ...bag, items: placed },
    overflow
  };
}

export function getBagStateByHand(state: InventoryState, hand: BagHand): HeldBagState | null {
  return hand === 'left' ? state.leftHandBag : state.rightHandBag;
}

export function setBagStateByHand(
  state: InventoryState,
  hand: BagHand,
  bag: HeldBagState | null
): InventoryState {
  return hand === 'left'
    ? { ...state, leftHandBag: bag, heldBag: undefined }
    : { ...state, rightHandBag: bag, heldBag: undefined };
}

export function getBagWeightG(bag: HeldBagState | null): number {
  if (!bag) return 0;
  return bag.items.reduce((sum, it) => sum + getEntryWeightG(it.itemId, it.qty), 0);
}

export function getHeldBagWeightG(state: InventoryState): number {
  return getBagWeightG(state.leftHandBag) + getBagWeightG(state.rightHandBag);
}

export function getHeldBagMaxWeightG(state: InventoryState): number {
  let maxG = 0;
  if (state.leftHandBag) maxG += getBagMaxWeightG(state.leftHandBag.bagItemId);
  if (state.rightHandBag) maxG += getBagMaxWeightG(state.rightHandBag.bagItemId);
  return maxG;
}

export function getBagVisual(bag: HeldBagState | null): HeroHeldBagVisual | null {
  if (!bag) return null;
  const maxG = Math.max(1, getBagMaxWeightG(bag.bagItemId));
  const weightG = getBagWeightG(bag);
  const weightRatio = Math.max(0, weightG / maxG);
  const countRatio = bag.items.length > 0 ? Math.min(1.1, 0.16 + bag.items.length * 0.12) : 0;
  const fillRatio = Math.min(1.25, Math.max(weightRatio, countRatio));
  return {
    bagItemId: bag.bagItemId,
    fillRatio,
    itemCount: bag.items.length,
    weightRatio
  };
}

export function buildHeroHeldBagsProp(state: InventoryState): HeroHeldBagsProp {
  return {
    left: getBagVisual(state.leftHandBag),
    right: getBagVisual(state.rightHandBag)
  };
}

export function normalizeInventoryState(raw: Partial<InventoryState>): InventoryState {
  const hasNewFields =
    Object.prototype.hasOwnProperty.call(raw, 'leftHandBag') ||
    Object.prototype.hasOwnProperty.call(raw, 'rightHandBag');
  const legacyHeld = raw.heldBag ?? null;
  const rawLeft = hasNewFields ? raw.leftHandBag ?? null : null;
  const rawRight = hasNewFields ? raw.rightHandBag ?? null : legacyHeld;

  const normLeft = normalizeBagGridItems(rawLeft);
  const normRight = normalizeBagGridItems(rawRight);

  let next: InventoryState = {
    gridCols: typeof raw.gridCols === 'number' ? raw.gridCols : BACKPACK_COLS,
    gridRows: typeof raw.gridRows === 'number' ? raw.gridRows : BACKPACK_ROWS,
    gridItems: Array.isArray(raw.gridItems) ? raw.gridItems : [],
    leftHandBag: normLeft.bag,
    rightHandBag: normRight.bag,
    pendingLoot: Array.isArray(raw.pendingLoot) ? raw.pendingLoot : []
  };

  for (const ov of [...normLeft.overflow, ...normRight.overflow]) {
    next = addItemToInventoryState(next, ov.itemId, ov.qty).next;
  }

  return next;
}

export function getBackpackWeightG(state: InventoryState): number {
  return state.gridItems.reduce((sum, it) => sum + getEntryWeightG(it.itemId, it.qty), 0);
}

export function getUsedGridCells(state: InventoryState): number {
  return state.gridItems.reduce((sum, it) => {
    const d = getItemDims(it.itemId, it.rotated);
    return sum + d.w * d.h;
  }, 0);
}

export function canPlaceInGrid(
  cols: number,
  rows: number,
  gridItems: PlacedGridItem[],
  itemId: string,
  x: number,
  y: number,
  rotated: boolean,
  ignoreUid?: string
): boolean {
  const { w, h } = getItemDims(itemId, rotated);
  if (x < 0 || y < 0 || x + w > cols || y + h > rows) return false;
  for (const other of gridItems) {
    if (ignoreUid && other.uid === ignoreUid) continue;
    const od = getItemDims(other.itemId, other.rotated);
    const overlap =
      x < other.x + od.w &&
      x + w > other.x &&
      y < other.y + od.h &&
      y + h > other.y;
    if (overlap) return false;
  }
  return true;
}

export function findFreeSlotInGrid(
  cols: number,
  rows: number,
  gridItems: PlacedGridItem[],
  itemId: string,
  preferRotated = false
): { x: number; y: number; rotated: boolean } | null {
  const spec = getItemTetrisSpec(itemId);
  const orientations: boolean[] =
    spec.w === spec.h ? [false] : preferRotated ? [true, false] : [false, true];
  for (const rot of orientations) {
    const { w, h } = getItemDims(itemId, rot);
    for (let y = 0; y <= rows - h; y++) {
      for (let x = 0; x <= cols - w; x++) {
        if (canPlaceInGrid(cols, rows, gridItems, itemId, x, y, rot)) {
          return { x, y, rotated: rot };
        }
      }
    }
  }
  return null;
}

/** Add one or more units of an item to the InventoryState (stacks -> grid -> pendingLoot). */
export function addItemToInventoryState(
  prev: InventoryState,
  itemId: string,
  qty: number
): { next: InventoryState; placedInGrid: number; placedInPending: number } {
  if (qty <= 0) return { next: prev, placedInGrid: 0, placedInPending: 0 };
  const spec = getItemTetrisSpec(itemId);
  let remaining = qty;
  let placedInGrid = 0;
  let placedInPending = 0;
  const gridItems = prev.gridItems.map((it) => ({ ...it }));
  const pendingLoot = prev.pendingLoot.map((it) => ({ ...it }));

  // 1) Top up existing stacks in the backpack grid
  if (spec.maxStack > 1) {
    for (const entry of gridItems) {
      if (remaining <= 0) break;
      if (entry.itemId !== itemId) continue;
      const room = spec.maxStack - entry.qty;
      if (room <= 0) continue;
      const take = Math.min(room, remaining);
      entry.qty += take;
      remaining -= take;
      placedInGrid += take;
    }
  }

  // 2) Place new discrete entries / stacks into free backpack grid slots
  while (remaining > 0) {
    const take = Math.min(spec.maxStack, remaining);
    const slot = findFreeSlotInGrid(prev.gridCols, prev.gridRows, gridItems, itemId);
    if (!slot) break;
    gridItems.push({
      uid: nextInvUid('g'),
      itemId,
      qty: take,
      x: slot.x,
      y: slot.y,
      rotated: slot.rotated
    });
    remaining -= take;
    placedInGrid += take;
  }

  // 3) Overflow goes to pendingLoot (so nothing found or bought is silently deleted!)
  while (remaining > 0) {
    const take = Math.min(spec.maxStack, remaining);
    pendingLoot.push({
      uid: nextInvUid('p'),
      itemId,
      qty: take
    });
    remaining -= take;
    placedInPending += take;
  }

  return {
    next: {
      ...prev,
      gridItems,
      pendingLoot
    },
    placedInGrid,
    placedInPending
  };
}

/** Remove up to qty units of itemId, optionally preferring held bags first (used for REpont return). */
export function removeItemFromInventoryState(
  prev: InventoryState,
  itemId: string,
  qty: number,
  preferHeldBagFirst = false
): InventoryState {
  if (qty <= 0) return prev;
  let remaining = qty;
  let gridItems = prev.gridItems.map((it) => ({ ...it }));
  let pendingLoot = prev.pendingLoot.map((it) => ({ ...it }));
  let rightHandBag = prev.rightHandBag
    ? { ...prev.rightHandBag, items: prev.rightHandBag.items.map((it) => ({ ...it })) }
    : null;
  let leftHandBag = prev.leftHandBag
    ? { ...prev.leftHandBag, items: prev.leftHandBag.items.map((it) => ({ ...it })) }
    : null;

  const drainGrid = () => {
    const nextGrid: PlacedGridItem[] = [];
    for (const it of gridItems) {
      if (remaining > 0 && it.itemId === itemId) {
        const take = Math.min(it.qty, remaining);
        remaining -= take;
        if (it.qty - take > 0) nextGrid.push({ ...it, qty: it.qty - take });
      } else {
        nextGrid.push(it);
      }
    }
    gridItems = nextGrid;
  };

  const drainSingleBag = (bag: HeldBagState | null): HeldBagState | null => {
    if (!bag) return null;
    const nextItems: BagPackedItem[] = [];
    for (const it of bag.items) {
      if (remaining > 0 && it.itemId === itemId) {
        const take = Math.min(it.qty, remaining);
        remaining -= take;
        if (it.qty - take > 0) nextItems.push({ ...it, qty: it.qty - take });
      } else {
        nextItems.push(it);
      }
    }
    return { ...bag, items: nextItems };
  };

  const drainHeldBags = () => {
    rightHandBag = drainSingleBag(rightHandBag);
    leftHandBag = drainSingleBag(leftHandBag);
  };

  const drainPending = () => {
    const nextPending = [];
    for (const it of pendingLoot) {
      if (remaining > 0 && it.itemId === itemId) {
        const take = Math.min(it.qty, remaining);
        remaining -= take;
        if (it.qty - take > 0) nextPending.push({ ...it, qty: it.qty - take });
      } else {
        nextPending.push(it);
      }
    }
    pendingLoot = nextPending;
  };

  if (preferHeldBagFirst) {
    drainHeldBags();
    drainGrid();
    drainPending();
  } else {
    drainGrid();
    drainHeldBags();
    drainPending();
  }

  return {
    ...prev,
    gridItems,
    leftHandBag,
    rightHandBag,
    heldBag: undefined,
    pendingLoot
  };
}

/** Migrate legacy flat inventory + repontBag into a valid InventoryState. */
export function buildInitialInventoryState(
  legacyInventory: Record<string, number>,
  legacyRepontBag: RepontBag
): InventoryState {
  let state: InventoryState = {
    gridCols: BACKPACK_COLS,
    gridRows: BACKPACK_ROWS,
    gridItems: [],
    leftHandBag: null,
    rightHandBag: null,
    pendingLoot: []
  };

  // Start with a classic cheap nylon bag ready in right hand if player owns none
  const hasAnyBagInLegacy = BAG_ITEM_IDS.some((id) => (legacyInventory[id] || 0) > 0);
  if (!hasAnyBagInLegacy) {
    state.rightHandBag = {
      uid: nextInvUid('bag'),
      bagItemId: 'szatyor_nejlon',
      items: [],
      wear: 0
    };
  }

  // Place larger items first so Tetris auto-packing is neat and compact
  const itemIds = Object.keys(legacyInventory).filter((id) => (legacyInventory[id] || 0) > 0);
  itemIds.sort((a, b) => {
    const sa = getItemTetrisSpec(a);
    const sb = getItemTetrisSpec(b);
    return sb.w * sb.h - sa.w * sa.h;
  });

  for (const id of itemIds) {
    const count = Math.floor(legacyInventory[id] || 0);
    if (count <= 0) continue;
    // Put first owned bag directly into right hand if empty
    if (isBagItemId(id) && !state.rightHandBag) {
      state.rightHandBag = {
        uid: nextInvUid('bag'),
        bagItemId: id,
        items: [],
        wear: 0
      };
      if (count > 1) {
        state = addItemToInventoryState(state, id, count - 1).next;
      }
      continue;
    }
    state = addItemToInventoryState(state, id, count).next;
  }

  // Add legacy bottles into right hand bag Tetris grid or backpack grid
  const addBottle = (bottleId: BottleItemId, count: number) => {
    for (let i = 0; i < count; i++) {
      if (
        state.rightHandBag &&
        getBagWeightG(state.rightHandBag) + getItemTetrisSpec(bottleId).weightG <=
          getBagMaxWeightG(state.rightHandBag.bagItemId)
      ) {
        const dims = getBagGridDims(state.rightHandBag.bagItemId);
        const slot = findFreeSlotInBagGrid(
          dims.cols,
          dims.rows,
          state.rightHandBag.items,
          bottleId
        );
        if (slot) {
          state = {
            ...state,
            rightHandBag: {
              ...state.rightHandBag,
              items: [
                ...state.rightHandBag.items,
                {
                  uid: nextInvUid('bi'),
                  itemId: bottleId,
                  qty: 1,
                  x: slot.x,
                  y: slot.y,
                  rotated: slot.rotated
                }
              ]
            }
          };
          continue;
        }
      }
      state = addItemToInventoryState(state, bottleId, 1).next;
    }
  };

  addBottle('bottle_pet', Math.max(0, Math.floor(legacyRepontBag.pet || 0)));
  addBottle('bottle_alu', Math.max(0, Math.floor(legacyRepontBag.alu || 0)));
  addBottle('bottle_glass', Math.max(0, Math.floor(legacyRepontBag.glass || 0)));

  return state;
}

/** Derive flat legacy inventory counts (excludes virtual bottle items). */
export function computeDerivedInventoryCounts(state: InventoryState): Record<string, number> {
  const counts: Record<string, number> = {};
  const add = (id: string, qty: number) => {
    if (isBottleItemId(id)) return;
    counts[id] = (counts[id] || 0) + qty;
  };
  for (const it of state.gridItems) add(it.itemId, it.qty);
  for (const it of state.pendingLoot) add(it.itemId, it.qty);
  for (const bag of [state.leftHandBag, state.rightHandBag]) {
    if (!bag) continue;
    add(bag.bagItemId, 1);
    for (const it of bag.items) add(it.itemId, it.qty);
  }
  return counts;
}

/** Derive REpont bottle counts across backpack + both held bags + pending loot. */
export function computeDerivedRepontBag(state: InventoryState): RepontBag {
  const bag: RepontBag = { pet: 0, alu: 0, glass: 0 };
  const add = (id: string, qty: number) => {
    if (id === 'bottle_pet') bag.pet += qty;
    else if (id === 'bottle_alu') bag.alu += qty;
    else if (id === 'bottle_glass') bag.glass += qty;
  };
  for (const it of state.gridItems) add(it.itemId, it.qty);
  for (const it of state.pendingLoot) add(it.itemId, it.qty);
  for (const hb of [state.leftHandBag, state.rightHandBag]) {
    if (!hb) continue;
    for (const it of hb.items) add(it.itemId, it.qty);
  }
  return bag;
}

export const LOOT_CONTAINER_COLS = 6;
export const LOOT_CONTAINER_ROWS = 5;

export interface LootContainerEntryInput {
  itemId: string;
  qty: number;
  cashAmount?: number;
}

export function canPlaceInLootGrid(
  cols: number,
  rows: number,
  items: LootContainerItem[],
  itemId: string,
  x: number,
  y: number,
  rotated: boolean,
  ignoreUid?: string
): boolean {
  const { w, h } = getItemDims(itemId, rotated);
  if (x < 0 || y < 0 || x + w > cols || y + h > rows) return false;
  for (const other of items) {
    if (ignoreUid && other.uid === ignoreUid) continue;
    const od = getItemDims(other.itemId, other.rotated);
    const overlap =
      x < other.x + od.w &&
      x + w > other.x &&
      y < other.y + od.h &&
      y + h > other.y;
    if (overlap) return false;
  }
  return true;
}

export function findFreeSlotInLootGrid(
  cols: number,
  rows: number,
  items: LootContainerItem[],
  itemId: string,
  preferRotated = false
): { x: number; y: number; rotated: boolean } | null {
  const spec = getItemTetrisSpec(itemId);
  const orientations: boolean[] =
    spec.w === spec.h ? [false] : preferRotated ? [true, false] : [false, true];
  for (const rot of orientations) {
    const { w, h } = getItemDims(itemId, rot);
    for (let y = 0; y <= rows - h; y++) {
      for (let x = 0; x <= cols - w; x++) {
        if (canPlaceInLootGrid(cols, rows, items, itemId, x, y, rot)) {
          return { x, y, rotated: rot };
        }
      }
    }
  }
  return null;
}

/**
 * Create a Tarkov-style loot container grid where every discovered item starts
 * unexamined (`revealed: false`), showing only its grid footprint (`?`) until clicked.
 */
export function createLootContainer(params: {
  id?: string;
  title: string;
  subtitle?: string;
  kind: LootContainerKind;
  entries: LootContainerEntryInput[];
  cols?: number;
  rows?: number;
  sourceKey?: string;
  startRevealed?: boolean;
}): ActiveLootContainer {
  const cols = params.cols ?? LOOT_CONTAINER_COLS;
  let rows = params.rows ?? LOOT_CONTAINER_ROWS;
  const items: LootContainerItem[] = [];

  // Place larger items first for clean packing, mixing orientation slightly for realism
  const expanded: LootContainerEntryInput[] = [];
  for (const e of params.entries) {
    if (e.qty <= 0) continue;
    if (e.itemId === 'cash_forint') {
      if ((e.cashAmount ?? 0) > 0) expanded.push({ itemId: 'cash_forint', qty: 1, cashAmount: e.cashAmount });
      continue;
    }
    const spec = getItemTetrisSpec(e.itemId);
    if (spec.maxStack <= 1 && e.qty > 1) {
      for (let i = 0; i < e.qty; i++) expanded.push({ itemId: e.itemId, qty: 1 });
    } else {
      let rem = e.qty;
      while (rem > 0) {
        const take = Math.min(Math.max(1, spec.maxStack), rem);
        expanded.push({ itemId: e.itemId, qty: take });
        rem -= take;
      }
    }
  }

  expanded.sort((a, b) => {
    const sa = getItemTetrisSpec(a.itemId);
    const sb = getItemTetrisSpec(b.itemId);
    return sb.w * sb.h - sa.w * sa.h;
  });

  for (let i = 0; i < expanded.length; i++) {
    const entry = expanded[i];
    const spec = getItemTetrisSpec(entry.itemId);
    const preferRot = spec.w !== spec.h && Math.random() < 0.35;
    let slot = findFreeSlotInLootGrid(cols, rows, items, entry.itemId, preferRot);
    if (!slot) {
      rows += Math.max(spec.w, spec.h);
      slot = findFreeSlotInLootGrid(cols, rows, items, entry.itemId, false);
    }
    if (!slot) continue;
    items.push({
      uid: nextInvUid('loot'),
      itemId: entry.itemId,
      qty: entry.qty,
      x: slot.x,
      y: slot.y,
      rotated: slot.rotated,
      revealed: Boolean(params.startRevealed),
      cashAmount: entry.cashAmount
    });
  }

  return {
    id: params.id || nextInvUid('container'),
    title: params.title,
    subtitle: params.subtitle,
    kind: params.kind,
    cols,
    rows,
    items,
    sourceKey: params.sourceKey
  };
}


