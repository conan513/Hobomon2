import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Backpack,
  Banknote,
  Box,
  ChevronDown,
  ChevronRight,
  Coins,
  Glasses,
  Hand,
  HelpCircle,
  Loader2,
  MapPin,
  Package,
  RotateCw,
  Search,
  Shirt,
  ShoppingBag,
  Trash2,
  Weight,
  X
} from 'lucide-react';
import { ITEMS } from '../data/items';
import {
  ActiveLootContainer,
  BagHand,
  BagItemId,
  BagPackedItem,
  BagStyleId,
  BottomStyleId,
  HatStyleId,
  HeldBagState,
  InventoryState,
  LootContainerItem,
  LootContainerKind,
  PlayerAppearance
} from '../types/game';
import {
  addItemToInventoryState,
  buildHeroHeldBagsProp,
  canPlaceInBagGrid,
  canPlaceInGrid,
  canPlaceInLootGrid,
  findFreeSlotInBagGrid,
  findFreeSlotInGrid,
  findFreeSlotInLootGrid,
  formatWeightKg,
  getBackpackWeightG,
  getBagGridDims,
  getBagMaxWeightG,
  getBagStateByHand,
  getBagWeightG,
  getEntryWeightG,
  getItemDims,
  getItemTetrisSpec,
  getUsedGridCells,
  isBagItemId,
  LOOT_CONTAINER_COLS,
  LOOT_CONTAINER_ROWS,
  nextInvUid,
  setBagStateByHand
} from '../utils/inventoryTetris';
import { soundFx } from '../utils/sound';
import { SeasonId } from '../utils/timeOfDay';
import { HeroCustomSprite } from './HeroSprites';
import { BaitItemSprite } from './PixelSprites';

interface InventoryAndBagViewProps {
  inventoryState: InventoryState;
  activeLootContainer: ActiveLootContainer | null;
  playerAppearance: PlayerAppearance;
  forint: number;
  repontCount: number;
  gameMinutes?: number;
  season?: SeasonId;
  onChangeInventoryState: (updater: (prev: InventoryState) => InventoryState) => void;
  onChangeLootContainer: (
    updater: (prev: ActiveLootContainer | null) => ActiveLootContainer | null
  ) => void;
  onCollectCash: (amount: number) => void;
  onCloseLootView: () => void;
  onOpenShop: () => void;
  onStatusMessage: (text: string) => void;
}

const CELL_PX = 40;
const EXAMINE_MS = 620;

const HAT_LABELS: Record<HatStyleId, string> = {
  cap_red: 'Piros sapka',
  cap_black: 'Fekete sapka',
  beanie: 'Kötött sapi',
  hood: 'Kapucni',
  bow: 'Masni',
  headband: 'Fejpánt',
  beret: 'Baret',
  sunhat: 'Szalmakalap',
  none: 'Üres'
};

const BOTTOM_LABELS: Record<BottomStyleId, string> = {
  pants: 'Hosszúnadrág',
  pleated_skirt: 'Rakott szoknya',
  skirt: 'Szoknya',
  shorts: 'Rövidnadrág'
};

const BACKPACK_LABELS: Record<BagStyleId, string> = {
  classic: 'Klasszikus zsák',
  tactical: 'Taktikai zsák',
  satchel: 'Oldaltáska',
  sport: 'Sporttáska',
  mini_backpack: 'Kis hátizsák',
  purse: 'Válltáska',
  tote: 'Vászontáska',
  none: 'Alap táska'
};

const HAND_LABELS: Record<BagHand, string> = {
  right: 'Jobb kéz',
  left: 'Bal kéz'
};

const CONTAINER_KIND_LABELS: Record<LootContainerKind, string> = {
  ground: 'FÖLD',
  trash: 'KUKA',
  crate: 'LÁDA / DOBOZ',
  bag: 'SZATYOR',
  secret: 'REJTEKHELY'
};

type GridLocation = 'backpack' | 'right_bag' | 'left_bag' | 'container' | 'pending';
type PreviewDir = 'south' | 'east' | 'north';

interface DragItem {
  uid: string;
  itemId: string;
  qty: number;
  source: GridLocation;
  rotated: boolean;
  cashAmount?: number;
}

interface SelectedRef {
  uid: string;
  source: GridLocation;
}

interface HoverTarget {
  loc: GridLocation;
  x: number;
  y: number;
}

/** Authentic Tarkov-style angled gray section header bar. */
const TarkovSectionHeader: React.FC<{
  title: string;
  meta?: string;
  open?: boolean;
  onToggle?: () => void;
  rightSlot?: React.ReactNode;
}> = ({ title, meta, open, onToggle, rightSlot }) => (
  <div className="flex items-stretch justify-between gap-2 bg-[#14171b] border-b border-[#2c3138]">
    <button
      type="button"
      onClick={onToggle}
      disabled={!onToggle}
      className={`flex items-center gap-2 px-2.5 py-1 bg-[#d4d6d9] text-[#111316] font-semibold text-[11px] tracking-wider uppercase shrink-0 ${
        onToggle ? 'cursor-pointer hover:bg-white' : 'cursor-default'
      }`}
      style={{ clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 100%, 0 100%)' }}
    >
      {onToggle &&
        (open ? (
          <ChevronDown className="w-3 h-3 shrink-0" />
        ) : (
          <ChevronRight className="w-3 h-3 shrink-0" />
        ))}
      <span className="pr-2">{title}</span>
    </button>
    <div className="flex items-center gap-2 pr-2 min-w-0">
      {meta && (
        <span className="text-[10px] font-mono-num text-[#9ba2aa] truncate">{meta}</span>
      )}
      {rightSlot}
    </div>
  </div>
);

export const InventoryAndBagView: React.FC<InventoryAndBagViewProps> = ({
  inventoryState,
  activeLootContainer,
  playerAppearance,
  forint,
  repontCount,
  gameMinutes,
  season,
  onChangeInventoryState,
  onChangeLootContainer,
  onCollectCash,
  onCloseLootView,
  onOpenShop,
  onStatusMessage
}) => {
  const { gridCols, gridRows, gridItems, leftHandBag, rightHandBag, pendingLoot } = inventoryState;

  const [previewDir, setPreviewDir] = useState<PreviewDir>('south');
  const [selected, setSelected] = useState<SelectedRef | null>(null);
  const [dragging, setDragging] = useState<DragItem | null>(null);
  const [hover, setHover] = useState<HoverTarget | null>(null);

  // Collapsible middle-column container sections (just like Tarkov!)
  const [openBackpack, setOpenBackpack] = useState(true);
  const [openRightBag, setOpenRightBag] = useState(true);
  const [openLeftBag, setOpenLeftBag] = useState(true);

  // Tarkov-style item examine / search animation inside right-hand loot container
  const [examiningUid, setExaminingUid] = useState<string | null>(null);
  const [examineProgress, setExamineProgress] = useState<number>(0);
  const [searchAllActive, setSearchAllActive] = useState<boolean>(false);
  const examineRafRef = useRef<number | null>(null);
  const examineStartRef = useRef<number>(0);

  useEffect(() => {
    if (activeLootContainer) {
      setSearchAllActive(false);
      setSelected(null);
    }
  }, [activeLootContainer?.id]);

  useEffect(() => {
    return () => {
      if (examineRafRef.current) window.cancelAnimationFrame(examineRafRef.current);
    };
  }, []);

  const heroHeldBags = useMemo(
    () => buildHeroHeldBagsProp(inventoryState),
    [inventoryState]
  );

  const backpackWeightG = getBackpackWeightG(inventoryState);
  const rightBagWeightG = getBagWeightG(rightHandBag);
  const leftBagWeightG = getBagWeightG(leftHandBag);
  const totalWeightG = backpackWeightG + rightBagWeightG + leftBagWeightG;
  const usedCells = getUsedGridCells(inventoryState);
  const totalCells = gridCols * gridRows;

  const unrevealedItems = useMemo(
    () => activeLootContainer?.items.filter((it) => !it.revealed) || [],
    [activeLootContainer]
  );

  const startExamineItem = (uid: string) => {
    if (!activeLootContainer || examiningUid) return;
    const target = activeLootContainer.items.find((it) => it.uid === uid);
    if (!target || target.revealed) return;

    setExaminingUid(uid);
    setExamineProgress(0);
    examineStartRef.current = performance.now();
    soundFx.playBagRustle(0.3);

    const tick = (now: number) => {
      const pct = Math.min(1, (now - examineStartRef.current) / EXAMINE_MS);
      setExamineProgress(pct);
      if (pct >= 1) {
        examineRafRef.current = null;
        setExaminingUid(null);
        setExamineProgress(0);
        soundFx.playSelect();
        onChangeLootContainer((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            items: prev.items.map((it) => (it.uid === uid ? { ...it, revealed: true } : it))
          };
        });
        setSelected({ uid, source: 'container' });
        return;
      }
      examineRafRef.current = window.requestAnimationFrame(tick);
    };
    examineRafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (!searchAllActive || examiningUid) return;
    if (!activeLootContainer) {
      setSearchAllActive(false);
      return;
    }
    const nextUnrev = activeLootContainer.items.find((it) => !it.revealed);
    if (!nextUnrev) {
      setSearchAllActive(false);
      return;
    }
    startExamineItem(nextUnrev.uid);
  }, [searchAllActive, examiningUid, activeLootContainer]);

  // Resolve currently selected item object across all containers
  const selectedDetails = useMemo(() => {
    if (!selected) return null;
    if (selected.source === 'backpack') {
      const it = gridItems.find((e) => e.uid === selected.uid);
      return it ? { ...it, rotated: Boolean(it.rotated), source: selected.source } : null;
    }
    if (selected.source === 'right_bag' && rightHandBag) {
      const it = rightHandBag.items.find((e) => e.uid === selected.uid);
      return it
        ? {
            uid: it.uid,
            itemId: it.itemId,
            qty: it.qty,
            x: it.x ?? 0,
            y: it.y ?? 0,
            rotated: Boolean(it.rotated),
            source: selected.source
          }
        : null;
    }
    if (selected.source === 'left_bag' && leftHandBag) {
      const it = leftHandBag.items.find((e) => e.uid === selected.uid);
      return it
        ? {
            uid: it.uid,
            itemId: it.itemId,
            qty: it.qty,
            x: it.x ?? 0,
            y: it.y ?? 0,
            rotated: Boolean(it.rotated),
            source: selected.source
          }
        : null;
    }
    if (selected.source === 'container' && activeLootContainer) {
      const it = activeLootContainer.items.find((e) => e.uid === selected.uid && e.revealed);
      return it
        ? {
            uid: it.uid,
            itemId: it.itemId,
            qty: it.qty,
            x: it.x,
            y: it.y,
            rotated: it.rotated,
            cashAmount: it.cashAmount,
            source: selected.source
          }
        : null;
    }
    if (selected.source === 'pending') {
      const it = pendingLoot.find((e) => e.uid === selected.uid);
      return it
        ? { uid: it.uid, itemId: it.itemId, qty: it.qty, x: 0, y: 0, rotated: false, source: selected.source }
        : null;
    }
    return null;
  }, [selected, gridItems, rightHandBag, leftHandBag, activeLootContainer, pendingLoot]);

  // Helper: remove item from any source
  const removeItemFromSource = (uid: string, source: GridLocation) => {
    if (source === 'backpack') {
      onChangeInventoryState((prev) => ({
        ...prev,
        gridItems: prev.gridItems.filter((it) => it.uid !== uid)
      }));
    } else if (source === 'right_bag') {
      onChangeInventoryState((prev) => {
        if (!prev.rightHandBag) return prev;
        return setBagStateByHand(prev, 'right', {
          ...prev.rightHandBag,
          items: prev.rightHandBag.items.filter((it) => it.uid !== uid)
        });
      });
    } else if (source === 'left_bag') {
      onChangeInventoryState((prev) => {
        if (!prev.leftHandBag) return prev;
        return setBagStateByHand(prev, 'left', {
          ...prev.leftHandBag,
          items: prev.leftHandBag.items.filter((it) => it.uid !== uid)
        });
      });
    } else if (source === 'pending') {
      onChangeInventoryState((prev) => ({
        ...prev,
        pendingLoot: prev.pendingLoot.filter((it) => it.uid !== uid)
      }));
    } else if (source === 'container') {
      onChangeLootContainer((prev) => {
        if (!prev) return prev;
        return { ...prev, items: prev.items.filter((it) => it.uid !== uid) };
      });
    }
    if (selected?.uid === uid) setSelected(null);
  };

  // Validate if an item can be placed at a destination slot (includes bag weight cap!)
  const canDropAt = (item: DragItem, targetLoc: GridLocation, x: number, y: number): boolean => {
    if (item.itemId === 'cash_forint') return targetLoc !== 'container' || item.source === 'container';
    const isProtected = (id: string) => id === 'kaparos_sorsjegy' || ITEMS[id]?.category === 'key';
    if (isProtected(item.itemId) && targetLoc === 'container') return false;
    const sameSrc = item.source === targetLoc;

    if (targetLoc === 'backpack') {
      return canPlaceInGrid(
        gridCols,
        gridRows,
        gridItems,
        item.itemId,
        x,
        y,
        item.rotated,
        sameSrc ? item.uid : undefined
      );
    }
    if (targetLoc === 'right_bag' || targetLoc === 'left_bag') {
      const hand: BagHand = targetLoc === 'right_bag' ? 'right' : 'left';
      const bag = getBagStateByHand(inventoryState, hand);
      if (!bag) return false;
      if (isProtected(item.itemId)) return false;
      const dims = getBagGridDims(bag.bagItemId);
      const fitsGrid = canPlaceInBagGrid(
        dims.cols,
        dims.rows,
        bag.items,
        item.itemId,
        x,
        y,
        item.rotated,
        sameSrc ? item.uid : undefined
      );
      if (!fitsGrid) return false;
      if (!sameSrc) {
        const addedG = getEntryWeightG(item.itemId, item.qty);
        if (getBagWeightG(bag) + addedG > getBagMaxWeightG(bag.bagItemId)) return false;
      }
      return true;
    }
    if (targetLoc === 'container') {
      if (!activeLootContainer) {
        const dims = getItemDims(item.itemId, item.rotated);
        return x >= 0 && y >= 0 && x + dims.w <= LOOT_CONTAINER_COLS && y + dims.h <= LOOT_CONTAINER_ROWS;
      }
      return canPlaceInLootGrid(
        activeLootContainer.cols,
        activeLootContainer.rows,
        activeLootContainer.items,
        item.itemId,
        x,
        y,
        item.rotated,
        sameSrc ? item.uid : undefined
      );
    }
    return false;
  };

  // Execute drop onto any grid cell across all 4 grids!
  const handleDropOnSlot = (targetLoc: GridLocation, cellX: number, cellY: number) => {
    if (!dragging) return;
    const item = dragging;
    setDragging(null);
    setHover(null);

    // Pocketing cash from container onto backpack/hand
    if (item.itemId === 'cash_forint' && item.source === 'container' && targetLoc !== 'container') {
      const amount = item.cashAmount ?? 0;
      if (amount > 0) {
        onCollectCash(amount);
        onStatusMessage(`Zsebre tettél +${amount} Ft-ot!`);
      }
      removeItemFromSource(item.uid, 'container');
      return;
    }

    if ((item.itemId === 'kaparos_sorsjegy' || ITEMS[item.itemId]?.category === 'key') && targetLoc === 'container') {
      soundFx.playRepontReject();
      onStatusMessage(
        ITEMS[item.itemId]?.category === 'key'
          ? 'Ez fontos bizonyíték — maradjon a táskádban!'
          : 'A Shiny Sorsjegyet nem lehet letenni a földre!'
      );
      return;
    }

    // Check bag weight limit specifically so we can give clear feedback
    if ((targetLoc === 'right_bag' || targetLoc === 'left_bag') && item.source !== targetLoc) {
      const hand: BagHand = targetLoc === 'right_bag' ? 'right' : 'left';
      const bag = getBagStateByHand(inventoryState, hand);
      if (bag) {
        const maxG = getBagMaxWeightG(bag.bagItemId);
        if (getBagWeightG(bag) + getEntryWeightG(item.itemId, item.qty) > maxG) {
          soundFx.playRepontReject();
          onStatusMessage(
            `Túl nehéz! Ez a szatyor legfeljebb ${formatWeightKg(maxG)}-ot bír el.`
          );
          return;
        }
      }
    }

    if (!canDropAt(item, targetLoc, cellX, cellY)) {
      soundFx.playRepontReject();
      return;
    }

    // Reorder within same grid
    if (item.source === targetLoc) {
      soundFx.playSelect();
      if (targetLoc === 'backpack') {
        onChangeInventoryState((prev) => ({
          ...prev,
          gridItems: prev.gridItems.map((it) =>
            it.uid === item.uid ? { ...it, x: cellX, y: cellY, rotated: item.rotated } : it
          )
        }));
      } else if (targetLoc === 'right_bag' || targetLoc === 'left_bag') {
        const hand: BagHand = targetLoc === 'right_bag' ? 'right' : 'left';
        onChangeInventoryState((prev) => {
          const bag = getBagStateByHand(prev, hand);
          if (!bag) return prev;
          return setBagStateByHand(prev, hand, {
            ...bag,
            items: bag.items.map((it) =>
              it.uid === item.uid ? { ...it, x: cellX, y: cellY, rotated: item.rotated } : it
            )
          });
        });
      } else if (targetLoc === 'container') {
        onChangeLootContainer((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            items: prev.items.map((it) =>
              it.uid === item.uid ? { ...it, x: cellX, y: cellY, rotated: item.rotated } : it
            )
          };
        });
      }
      return;
    }

    // Cross-container move!
    soundFx.playBagRustle(0.35);
    const newUid = nextInvUid(targetLoc === 'container' ? 'loot' : targetLoc === 'backpack' ? 'g' : 'bi');

    if (targetLoc === 'container') {
      removeItemFromSource(item.uid, item.source);
      const entry: LootContainerItem = {
        uid: newUid,
        itemId: item.itemId,
        qty: item.qty,
        x: cellX,
        y: cellY,
        rotated: item.rotated,
        revealed: true,
        playerDropped: item.source !== 'container' ? true : undefined
      };
      if (activeLootContainer) {
        onChangeLootContainer((prev) => (prev ? { ...prev, items: [...prev.items, entry] } : prev));
      } else {
        onChangeLootContainer(() => ({
          id: nextInvUid('ground'),
          title: 'Föld',
          subtitle: 'A lábad elé letett cuccok',
          kind: 'ground',
          cols: LOOT_CONTAINER_COLS,
          rows: LOOT_CONTAINER_ROWS,
          items: [entry]
        }));
      }
      setSelected({ uid: newUid, source: 'container' });
      return;
    }

    if (item.source === 'container') {
      removeItemFromSource(item.uid, 'container');
    }

    onChangeInventoryState((prev) => {
      let next = prev;
      if (item.source === 'backpack') {
        next = { ...next, gridItems: next.gridItems.filter((it) => it.uid !== item.uid) };
      } else if (item.source === 'right_bag' && next.rightHandBag) {
        next = setBagStateByHand(next, 'right', {
          ...next.rightHandBag,
          items: next.rightHandBag.items.filter((it) => it.uid !== item.uid)
        });
      } else if (item.source === 'left_bag' && next.leftHandBag) {
        next = setBagStateByHand(next, 'left', {
          ...next.leftHandBag,
          items: next.leftHandBag.items.filter((it) => it.uid !== item.uid)
        });
      } else if (item.source === 'pending') {
        next = { ...next, pendingLoot: next.pendingLoot.filter((it) => it.uid !== item.uid) };
      }

      if (targetLoc === 'backpack') {
        next = {
          ...next,
          gridItems: [
            ...next.gridItems,
            { uid: newUid, itemId: item.itemId, qty: item.qty, x: cellX, y: cellY, rotated: item.rotated }
          ]
        };
      } else if (targetLoc === 'right_bag' || targetLoc === 'left_bag') {
        const hand: BagHand = targetLoc === 'right_bag' ? 'right' : 'left';
        const bag = getBagStateByHand(next, hand);
        if (bag) {
          next = setBagStateByHand(next, hand, {
            ...bag,
            items: [
              ...bag.items,
              { uid: newUid, itemId: item.itemId, qty: item.qty, x: cellX, y: cellY, rotated: item.rotated }
            ]
          });
        }
      }
      return next;
    });
    setSelected({ uid: newUid, source: targetLoc });
  };

  // Auto-transfer helper (double-click / quick button)
  const quickMoveItem = (
    item: { uid: string; itemId: string; qty: number; rotated: boolean; cashAmount?: number },
    from: GridLocation,
    to: GridLocation
  ) => {
    if (item.itemId === 'cash_forint' && from === 'container') {
      const amount = item.cashAmount ?? 0;
      if (amount > 0) {
        onCollectCash(amount);
        onStatusMessage(`Zsebre tettél +${amount} Ft-ot!`);
      }
      removeItemFromSource(item.uid, 'container');
      return;
    }

    const dragShape: DragItem = { ...item, source: from };

    if (to === 'backpack') {
      const slot = findFreeSlotInGrid(gridCols, gridRows, gridItems, item.itemId, item.rotated);
      if (!slot) {
        soundFx.playRepontReject();
        onStatusMessage('Nincs hely a hátizsákban! Forgasd el (R), vagy tedd szatyorba.');
        return;
      }
      executeDirectMove({ ...dragShape, rotated: slot.rotated }, 'backpack', slot.x, slot.y);
      return;
    }

    if (to === 'right_bag' || to === 'left_bag') {
      const hand: BagHand = to === 'right_bag' ? 'right' : 'left';
      const bag = getBagStateByHand(inventoryState, hand);
      if (!bag) {
        soundFx.playRepontReject();
        onStatusMessage(`Nincs szatyor a ${HAND_LABELS[hand].toLowerCase()}ben!`);
        return;
      }
      if (item.itemId === 'kaparos_sorsjegy' || ITEMS[item.itemId]?.category === 'key') {
        soundFx.playRepontReject();
        onStatusMessage(
          ITEMS[item.itemId]?.category === 'key'
            ? 'Ez a bizonyíték maradjon a hátizsákban!'
            : 'A Shiny Sorsjegy maradjon a hátizsákban!'
        );
        return;
      }
      const maxG = getBagMaxWeightG(bag.bagItemId);
      if (getBagWeightG(bag) + getEntryWeightG(item.itemId, item.qty) > maxG) {
        soundFx.playRepontReject();
        onStatusMessage(`Túl nehéz! Max teherbírás: ${formatWeightKg(maxG)}.`);
        return;
      }
      const dims = getBagGridDims(bag.bagItemId);
      const slot = findFreeSlotInBagGrid(dims.cols, dims.rows, bag.items, item.itemId, item.rotated);
      if (!slot) {
        soundFx.playRepontReject();
        onStatusMessage(`Nincs elég hely a ${HAND_LABELS[hand].toLowerCase()} szatyor rácsában!`);
        return;
      }
      executeDirectMove({ ...dragShape, rotated: slot.rotated }, to, slot.x, slot.y);
      return;
    }

    if (to === 'container') {
      if (item.itemId === 'kaparos_sorsjegy' || ITEMS[item.itemId]?.category === 'key') {
        soundFx.playRepontReject();
        onStatusMessage(
          ITEMS[item.itemId]?.category === 'key'
            ? 'Ez fontos bizonyíték — nem lehet eldobni!'
            : 'A Shiny Sorsjegyet nem lehet eldobni!'
        );
        return;
      }
      const cols = activeLootContainer?.cols ?? LOOT_CONTAINER_COLS;
      let rows = activeLootContainer?.rows ?? LOOT_CONTAINER_ROWS;
      const items = activeLootContainer?.items ?? [];
      let slot = findFreeSlotInLootGrid(cols, rows, items, item.itemId, item.rotated);
      let expandedRows = false;
      if (!slot) {
        const dims = getItemDims(item.itemId, item.rotated);
        rows += Math.max(dims.w, dims.h);
        slot = findFreeSlotInLootGrid(cols, rows, items, item.itemId, false);
        expandedRows = Boolean(slot);
      }
      if (!slot) {
        soundFx.playRepontReject();
        onStatusMessage('Nincs hely a földön / konténerben!');
        return;
      }
      if (expandedRows && activeLootContainer) {
        onChangeLootContainer((prev) => (prev ? { ...prev, rows: Math.max(prev.rows, rows) } : prev));
      }
      executeDirectMove({ ...dragShape, rotated: slot.rotated }, 'container', slot.x, slot.y, rows);
    }
  };

  const executeDirectMove = (
    item: DragItem,
    targetLoc: GridLocation,
    x: number,
    y: number,
    minContainerRows?: number
  ) => {
    soundFx.playBagRustle(0.32);
    const newUid = nextInvUid(targetLoc === 'container' ? 'loot' : targetLoc === 'backpack' ? 'g' : 'bi');

    if (targetLoc === 'container') {
      removeItemFromSource(item.uid, item.source);
      const entry: LootContainerItem = {
        uid: newUid,
        itemId: item.itemId,
        qty: item.qty,
        x,
        y,
        rotated: item.rotated,
        revealed: true,
        playerDropped: item.source !== 'container' ? true : undefined
      };
      if (activeLootContainer) {
        onChangeLootContainer((prev) =>
          prev
            ? {
                ...prev,
                rows: minContainerRows ? Math.max(prev.rows, minContainerRows) : prev.rows,
                items: [...prev.items, entry]
              }
            : prev
        );
      } else {
        onChangeLootContainer(() => ({
          id: nextInvUid('ground'),
          title: 'Föld',
          subtitle: 'A lábad elé letett cuccok',
          kind: 'ground',
          cols: LOOT_CONTAINER_COLS,
          rows: minContainerRows ? Math.max(LOOT_CONTAINER_ROWS, minContainerRows) : LOOT_CONTAINER_ROWS,
          items: [entry]
        }));
      }
      setSelected({ uid: newUid, source: 'container' });
      return;
    }

    if (item.source === 'container') removeItemFromSource(item.uid, 'container');

    onChangeInventoryState((prev) => {
      let next = prev;
      if (item.source === 'backpack') {
        next = { ...next, gridItems: next.gridItems.filter((it) => it.uid !== item.uid) };
      } else if (item.source === 'right_bag' && next.rightHandBag) {
        next = setBagStateByHand(next, 'right', {
          ...next.rightHandBag,
          items: next.rightHandBag.items.filter((it) => it.uid !== item.uid)
        });
      } else if (item.source === 'left_bag' && next.leftHandBag) {
        next = setBagStateByHand(next, 'left', {
          ...next.leftHandBag,
          items: next.leftHandBag.items.filter((it) => it.uid !== item.uid)
        });
      } else if (item.source === 'pending') {
        next = { ...next, pendingLoot: next.pendingLoot.filter((it) => it.uid !== item.uid) };
      }

      if (targetLoc === 'backpack') {
        next = {
          ...next,
          gridItems: [
            ...next.gridItems,
            { uid: newUid, itemId: item.itemId, qty: item.qty, x, y, rotated: item.rotated }
          ]
        };
      } else if (targetLoc === 'right_bag' || targetLoc === 'left_bag') {
        const hand: BagHand = targetLoc === 'right_bag' ? 'right' : 'left';
        const bag = getBagStateByHand(next, hand);
        if (bag) {
          next = setBagStateByHand(next, hand, {
            ...bag,
            items: [
              ...bag.items,
              { uid: newUid, itemId: item.itemId, qty: item.qty, x, y, rotated: item.rotated }
            ]
          });
        }
      }
      return next;
    });
    setSelected({ uid: newUid, source: targetLoc });
  };

  // Equip bag from backpack/container into Left or Right hand
  const handleEquipBag = (
    itemId: string,
    uid: string,
    source: GridLocation,
    targetHand: BagHand
  ) => {
    if (!isBagItemId(itemId)) return;
    const existing = getBagStateByHand(inventoryState, targetHand);
    if (existing && existing.items.length > 0) {
      soundFx.playRepontReject();
      onStatusMessage(
        `Előbb ürítsd ki a ${HAND_LABELS[targetHand].toLowerCase()} szatyrát!`
      );
      return;
    }
    const oldBagId = existing?.bagItemId;
    soundFx.playBagRustle(0.55);
    if (source === 'container') removeItemFromSource(uid, 'container');
    onChangeInventoryState((prev) => {
      let next = prev;
      if (source === 'backpack') {
        next = { ...next, gridItems: next.gridItems.filter((it) => it.uid !== uid) };
      } else if (source === 'pending') {
        next = { ...next, pendingLoot: next.pendingLoot.filter((it) => it.uid !== uid) };
      }
      next = setBagStateByHand(next, targetHand, {
        uid: nextInvUid('bag'),
        bagItemId: itemId as BagItemId,
        items: [],
        wear: 0
      });
      if (oldBagId) {
        next = addItemToInventoryState(next, oldBagId, 1).next;
      }
      return next;
    });
    if (targetHand === 'right') setOpenRightBag(true);
    else setOpenLeftBag(true);
    setSelected(null);
    onStatusMessage(`${HAND_LABELS[targetHand]}be vetted: ${ITEMS[itemId]?.shortName}!`);
  };

  const handleEmptyBag = (hand: BagHand) => {
    const bag = getBagStateByHand(inventoryState, hand);
    if (!bag || bag.items.length === 0) return;
    soundFx.playBagRustle(0.5);
    onChangeInventoryState((prev) => {
      const cur = getBagStateByHand(prev, hand);
      if (!cur) return prev;
      let next = setBagStateByHand(prev, hand, { ...cur, items: [] });
      for (const it of cur.items) {
        next = addItemToInventoryState(next, it.itemId, it.qty).next;
      }
      return next;
    });
    onStatusMessage(`Kiürítetted a ${HAND_LABELS[hand].toLowerCase()} szatyrát a hátizsákba.`);
  };

  const handleFoldBag = (hand: BagHand) => {
    const bag = getBagStateByHand(inventoryState, hand);
    if (!bag) return;
    if (bag.items.length > 0) {
      soundFx.playRepontReject();
      onStatusMessage('Előbb ürítsd ki a szatyrot!');
      return;
    }
    soundFx.playBagRustle(0.35);
    onChangeInventoryState((prev) => {
      const cur = getBagStateByHand(prev, hand);
      if (!cur) return prev;
      return addItemToInventoryState(setBagStateByHand(prev, hand, null), cur.bagItemId, 1).next;
    });
    setSelected(null);
    onStatusMessage('Összehajtottad és eltettük a szatyrot a hátizsákba.');
  };

  const handleSwapHands = () => {
    soundFx.playBagRustle(0.45);
    onChangeInventoryState((prev) => ({
      ...prev,
      leftHandBag: prev.rightHandBag,
      rightHandBag: prev.leftHandBag,
      heldBag: undefined
    }));
    onStatusMessage('Megcserélted a két kezedben lévő szatyrokat!');
  };

  // Rotate selected or dragged item with R
  const rotateSelected = () => {
    if (!selectedDetails) return;
    const spec = getItemTetrisSpec(selectedDetails.itemId);
    if (spec.w === spec.h) return;
    const nextRot = !selectedDetails.rotated;
    const src = selectedDetails.source;
    const testItem: DragItem = {
      uid: selectedDetails.uid,
      itemId: selectedDetails.itemId,
      qty: selectedDetails.qty,
      source: src,
      rotated: nextRot
    };
    if (canDropAt(testItem, src, selectedDetails.x, selectedDetails.y)) {
      soundFx.playSelect();
      if (src === 'backpack') {
        onChangeInventoryState((prev) => ({
          ...prev,
          gridItems: prev.gridItems.map((it) =>
            it.uid === selectedDetails.uid ? { ...it, rotated: nextRot } : it
          )
        }));
      } else if (src === 'right_bag' || src === 'left_bag') {
        const hand: BagHand = src === 'right_bag' ? 'right' : 'left';
        onChangeInventoryState((prev) => {
          const bag = getBagStateByHand(prev, hand);
          if (!bag) return prev;
          return setBagStateByHand(prev, hand, {
            ...bag,
            items: bag.items.map((it) =>
              it.uid === selectedDetails.uid ? { ...it, rotated: nextRot } : it
            )
          });
        });
      } else if (src === 'container') {
        onChangeLootContainer((prev) =>
          prev
            ? {
                ...prev,
                items: prev.items.map((it) =>
                  it.uid === selectedDetails.uid ? { ...it, rotated: nextRot } : it
                )
              }
            : prev
        );
      }
    } else {
      soundFx.playRepontReject();
      onStatusMessage('Nincs hely a forgatáshoz!');
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'r' && e.key !== 'R') return;
      if (dragging) {
        e.preventDefault();
        soundFx.playSelect();
        setDragging((prev) => (prev ? { ...prev, rotated: !prev.rotated } : null));
        return;
      }
      if (selectedDetails) {
        e.preventDefault();
        rotateSelected();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dragging, selectedDetails, gridItems, rightHandBag, leftHandBag, activeLootContainer]);

  // Shared Tarkov Tetris grid renderer used for Backpack, Right Bag, Left Bag, AND Loot Container!
  const renderTetrisGrid = (params: {
    loc: GridLocation;
    cols: number;
    rows: number;
    cellPx?: number;
    items: Array<{
      uid: string;
      itemId: string;
      qty: number;
      x: number;
      y: number;
      rotated: boolean;
      revealed?: boolean;
      cashAmount?: number;
    }>;
    emptyHint?: string;
    onDoubleClickItem?: (item: {
      uid: string;
      itemId: string;
      qty: number;
      rotated: boolean;
      cashAmount?: number;
    }) => void;
  }) => {
    const px = params.cellPx ?? CELL_PX;
    const isHoveredHere = hover?.loc === params.loc && Boolean(dragging);
    const ghostValid =
      isHoveredHere && dragging && hover
        ? canDropAt(dragging, params.loc, hover.x, hover.y)
        : false;

    return (
      <div
        className="relative bg-[#0c0e11] border border-[#2a2f36] select-none shrink-0"
        style={{
          width: params.cols * px,
          height: params.rows * px,
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)',
          backgroundSize: `${px}px ${px}px`
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!dragging) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const dims = getItemDims(dragging.itemId, dragging.rotated);
          const cx = Math.floor((e.clientX - rect.left) / px);
          const cy = Math.floor((e.clientY - rect.top) / px);
          setHover({
            loc: params.loc,
            x: Math.max(0, Math.min(params.cols - dims.w, cx)),
            y: Math.max(0, Math.min(params.rows - dims.h, cy))
          });
        }}
        onDragLeave={() => {
          setHover((cur) => (cur?.loc === params.loc ? null : cur));
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (hover && hover.loc === params.loc) {
            handleDropOnSlot(params.loc, hover.x, hover.y);
          }
        }}
        onClick={() => setSelected(null)}
      >
        {params.items.length === 0 && params.emptyHint && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-2 text-center text-[10px] text-[#5e656f]">
            {params.emptyHint}
          </div>
        )}

        {/* Placement ghost preview */}
        {isHoveredHere && dragging && hover && (() => {
          const dims = getItemDims(dragging.itemId, dragging.rotated);
          return (
            <div
              className={`pointer-events-none absolute border z-20 ${
                ghostValid
                  ? 'bg-emerald-500/22 border-emerald-400'
                  : 'bg-red-500/25 border-red-400'
              }`}
              style={{
                left: hover.x * px,
                top: hover.y * px,
                width: dims.w * px,
                height: dims.h * px
              }}
            />
          );
        })()}

        {params.items.map((it) => {
          const spec = getItemTetrisSpec(it.itemId);
          const dims = getItemDims(it.itemId, it.rotated);
          const isUnrevealed = it.revealed === false;
          const isExamining = examiningUid === it.uid;
          const isSelected = selected?.uid === it.uid && selected.source === params.loc;
          const isDragged = dragging?.uid === it.uid && dragging.source === params.loc;
          const isCash = it.itemId === 'cash_forint';
          const entryG = getEntryWeightG(it.itemId, it.qty);

          if (isUnrevealed) {
            return (
              <button
                key={it.uid}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  startExamineItem(it.uid);
                }}
                style={{
                  left: it.x * px + 1,
                  top: it.y * px + 1,
                  width: dims.w * px - 2,
                  height: dims.h * px - 2
                }}
                title={`Ismeretlen (${dims.w}×${dims.h}) — kattints az átvizsgáláshoz!`}
                className={`absolute border flex flex-col items-center justify-center overflow-hidden cursor-pointer transition-colors ${
                  isExamining
                    ? 'bg-[#20242a] border-[#d8b467] z-10'
                    : 'bg-[#171a1f] hover:bg-[#22272f] border-[#3d434d] hover:border-[#b79a61] z-[2]'
                }`}
              >
                {isExamining ? (
                  <Search className="w-4 h-4 text-[#e2be70] animate-pulse" />
                ) : (
                  <HelpCircle className="w-4 h-4 text-[#7c8490]" />
                )}
                <span className="pointer-events-none absolute top-0.5 left-1 text-[8px] font-mono-num text-[#7f8792] leading-none">
                  {dims.w}×{dims.h}
                </span>
                {isExamining && (
                  <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-1 bg-[#0a0c0e]">
                    <div
                      className="h-full bg-[#e2be70]"
                      style={{ width: `${Math.round(examineProgress * 100)}%` }}
                    />
                  </div>
                )}
              </button>
            );
          }

          return (
            <div
              key={it.uid}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData(
                  'application/x-csovimon-item',
                  JSON.stringify({ uid: it.uid, itemId: it.itemId, qty: it.qty })
                );
                e.dataTransfer.effectAllowed = 'move';
                setDragging({
                  uid: it.uid,
                  itemId: it.itemId,
                  qty: it.qty,
                  source: params.loc,
                  rotated: it.rotated,
                  cashAmount: it.cashAmount
                });
                setSelected({ uid: it.uid, source: params.loc });
              }}
              onDragEnd={() => {
                setDragging(null);
                setHover(null);
              }}
              onClick={(e) => {
                e.stopPropagation();
                soundFx.playSelect();
                setSelected({ uid: it.uid, source: params.loc });
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                params.onDoubleClickItem?.(it);
              }}
              style={{
                left: it.x * px + 1,
                top: it.y * px + 1,
                width: dims.w * px - 2,
                height: dims.h * px - 2,
                backgroundColor: isCash ? 'rgba(6,78,59,0.52)' : spec.bgTint,
                borderColor: isSelected ? '#e8c474' : isCash ? 'rgba(52,211,153,0.75)' : spec.borderTint
              }}
              title={
                isCash
                  ? `${it.cashAmount} Ft készpénz`
                  : `${spec.label} (${formatWeightKg(entryG)})`
              }
              className={`absolute border flex flex-col items-center justify-center p-0.5 cursor-grab active:cursor-grabbing ${
                isSelected ? 'z-10 ring-1 ring-[#e8c474]' : 'z-[2]'
              } ${isDragged ? 'opacity-35' : 'opacity-100'}`}
            >
              {isCash ? (
                <Banknote className="w-5 h-5 text-emerald-300" />
              ) : (
                <BaitItemSprite
                  itemId={it.itemId}
                  size={Math.max(18, Math.min(dims.w, dims.h) * (px * 0.56))}
                  className={it.rotated ? 'rotate-90 transition-transform' : ''}
                />
              )}
              <span className="pointer-events-none absolute top-0 left-0.5 right-0.5 text-[7.5px] font-medium text-[#e7eaee]/90 leading-tight truncate text-right pr-0.5">
                {isCash ? `${it.cashAmount}Ft` : spec.shortLabel}
              </span>
              {!isCash && (
                <span className="pointer-events-none absolute bottom-0 left-0.5 text-[7px] font-mono-num text-[#cdd2d8]/75 leading-tight">
                  {entryG >= 1000 ? `${(entryG / 1000).toFixed(1)}k` : `${entryG}g`}
                </span>
              )}
              {it.qty > 1 && !isCash && (
                <span className="pointer-events-none absolute bottom-0 right-0.5 text-[8px] font-mono-num font-bold text-[#f3d17d] leading-tight">
                  {it.qty}
                </span>
              )}
              {spec.fragile && (
                <span className="pointer-events-none absolute top-0 left-0.5 text-[7px] text-rose-300 leading-tight">
                  ◆
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // Render an equipped carrier bag section in the middle Tarkov column
  const renderHandBagSection = (hand: BagHand, bag: HeldBagState, isOpen: boolean, setOpen: (v: boolean) => void) => {
    const dims = getBagGridDims(bag.bagItemId);
    const bagDef = ITEMS[bag.bagItemId];
    const wG = getBagWeightG(bag);
    const maxG = getBagMaxWeightG(bag.bagItemId);
    const ratio = maxG > 0 ? Math.min(1, wG / maxG) : 0;
    const loc: GridLocation = hand === 'right' ? 'right_bag' : 'left_bag';

    return (
      <div className="bg-[#121417] border border-[#282d33]">
        <TarkovSectionHeader
          title={hand === 'right' ? 'JOBB KÉZI SZATYOR' : 'BAL KÉZI SZATYOR'}
          meta={`${dims.cols}×${dims.rows} · ${formatWeightKg(wG)} / ${formatWeightKg(maxG)}`}
          open={isOpen}
          onToggle={() => setOpen(!isOpen)}
          rightSlot={
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={bag.items.length === 0}
                onClick={(e) => {
                  e.stopPropagation();
                  handleEmptyBag(hand);
                }}
                className="px-1.5 py-0.5 bg-[#1e2228] hover:bg-[#2c323a] disabled:opacity-35 border border-[#363c44] text-[9px] text-[#e0c179] cursor-pointer"
              >
                Kiürít
              </button>
              <button
                type="button"
                disabled={bag.items.length > 0}
                onClick={(e) => {
                  e.stopPropagation();
                  handleFoldBag(hand);
                }}
                className="px-1.5 py-0.5 bg-[#1e2228] hover:bg-[#2c323a] disabled:opacity-35 border border-[#363c44] text-[9px] text-[#c7ccd2] cursor-pointer"
              >
                Eltesz
              </button>
            </div>
          }
        />
        {isOpen && (
          <div className="p-2.5 flex flex-wrap items-start gap-2.5">
            {/* Left Tarkov gear icon card */}
            <div className="w-[74px] shrink-0 bg-[#171a1f] border border-[#6e5f44] p-1.5 flex flex-col items-center justify-between gap-1">
              <div className="text-[8px] font-medium text-[#d8dadf] text-center leading-tight line-clamp-1 w-full">
                {bagDef?.shortName}
              </div>
              <BaitItemSprite itemId={bag.bagItemId} size={40} />
              <div className="w-full space-y-0.5">
                <div className="h-1 w-full bg-[#0a0c0e] overflow-hidden">
                  <div
                    className={`h-full ${
                      ratio >= 0.9 ? 'bg-red-500' : ratio >= 0.7 ? 'bg-amber-400' : 'bg-emerald-400'
                    }`}
                    style={{ width: `${Math.round(ratio * 100)}%` }}
                  />
                </div>
                <div className="text-[8px] font-mono-num text-[#9ca3ad] text-center">
                  {Math.round(ratio * 100)}%
                </div>
              </div>
            </div>

            <div className="overflow-x-auto max-w-full">
              {renderTetrisGrid({
                loc,
                cols: dims.cols,
                rows: dims.rows,
                cellPx: CELL_PX,
                items: bag.items.map((it) => ({
                  uid: it.uid,
                  itemId: it.itemId,
                  qty: it.qty,
                  x: it.x ?? 0,
                  y: it.y ?? 0,
                  rotated: Boolean(it.rotated)
                })),
                emptyHint: 'Húzd ide a cuccokat',
                onDoubleClickItem: (it) => quickMoveItem(it, loc, 'backpack')
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Equip slot card helper for left Tarkov silhouette column
  const renderHandEquipSlot = (hand: BagHand) => {
    const bag = getBagStateByHand(inventoryState, hand);
    const bagDef = bag ? ITEMS[bag.bagItemId] : null;
    const wG = getBagWeightG(bag);
    const maxG = bag ? getBagMaxWeightG(bag.bagItemId) : 0;
    const dims = bag ? getBagGridDims(bag.bagItemId) : null;

    return (
      <div
        className={`relative bg-[#111316]/90 border px-2.5 py-2 flex items-center gap-2.5 min-h-[70px] ${
          bag ? 'border-[#7c6a4a]' : 'border-dashed border-[#343a42]'
        }`}
      >
        <div className="absolute -top-2 left-2 px-1 bg-[#0a0b0d] text-[9px] font-semibold tracking-wider text-[#aeb4bc] uppercase flex items-center gap-1">
          <Hand className="w-2.5 h-2.5" />
          {HAND_LABELS[hand]}
        </div>
        {bag && bagDef && dims ? (
          <>
            <div className="w-11 h-11 shrink-0 bg-[#171a1f] border border-[#2f353d] flex items-center justify-center">
              <BaitItemSprite itemId={bag.bagItemId} size={34} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[#eceef0] truncate">
                {bagDef.shortName}
              </div>
              <div className="text-[10px] font-mono-num text-[#9ca3ad] mt-0.5">
                {dims.cols}×{dims.rows} rács · {formatWeightKg(wG)} / {formatWeightKg(maxG)}
              </div>
              <div className="h-1 w-full bg-[#090a0c] mt-1 overflow-hidden">
                <div
                  className={`h-full ${
                    wG / maxG >= 0.9 ? 'bg-red-500' : wG / maxG >= 0.7 ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.min(100, Math.round((wG / maxG) * 100))}%` }}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="text-[11px] text-[#666d78] w-full text-center">
            Üres kéz — tegyél bele szatyrot
          </div>
        )}
      </div>
    );
  };

  const containerCols = activeLootContainer?.cols ?? LOOT_CONTAINER_COLS;
  const containerRows = activeLootContainer?.rows ?? LOOT_CONTAINER_ROWS;

  return (
    <div className="bg-[#090a0c] border border-[#282d33] text-[#e5e7eb] -mx-1 sm:mx-0">
      {/* Compact Top Utility Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#111316] border-b border-[#282d33]">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-pixel text-sm sm:text-base text-[#e6c478] truncate">
            {activeLootContainer
              ? `${CONTAINER_KIND_LABELS[activeLootContainer.kind]} · ${activeLootContainer.title}`
              : 'FELSZERELÉS & TÁSKA'}
          </span>
          <span className="hidden md:inline text-[11px] text-[#8d949e]">
            Húzd át a cuccokat · <kbd className="px-1 bg-[#1e2228] border border-[#3a4049] text-[#e6c478]">R</kbd> forgatás · dupla kattintás = gyors átpakolás
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenShop}
            className="px-2.5 py-1 bg-[#1a1e24] hover:bg-[#262c34] border border-[#383e47] text-[11px] text-[#e6c478] flex items-center gap-1 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Szatyor (Trafik)
          </button>
          <button
            type="button"
            onClick={onCloseLootView}
            className="px-3 py-1 bg-[#d4d6d9] hover:bg-white text-[#111316] font-semibold text-xs flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" /> Vissza
          </button>
        </div>
      </div>

      {/* MAIN 3-COLUMN ESCAPE FROM TARKOV LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-[292px_minmax(0,1fr)_316px] xl:grid-cols-[310px_minmax(0,1fr)_336px] min-h-[600px]">
        {/* ============ COLUMN 1: LEFT — EQUIP / CHARACTER SILHOUETTE ============ */}
        <aside className="relative bg-gradient-to-b from-[#13161a] via-[#0c0e11] to-[#08090b] border-b lg:border-b-0 lg:border-r border-[#262b32] p-3 flex flex-col justify-between gap-3">
          {/* Background live character preview layered cleanly like Tarkov operator */}
          <div className="pointer-events-none absolute inset-x-0 top-12 bottom-16 flex items-center justify-center opacity-55">
            <HeroCustomSprite
              appearance={playerAppearance}
              dir8={previewDir}
              isMoving={false}
              heldBags={heroHeldBags}
              size={250}
              applyWorldLighting={false}
              gameMinutes={gameMinutes}
              season={season}
            />
          </div>

          {/* Relative slot overlay */}
          <div className="relative z-10 space-y-3">
            {/* View direction & swap hands strip */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex border border-[#2f353d] bg-[#0e1013]">
                {([
                  { id: 'south', label: 'Elöl' },
                  { id: 'east', label: 'Oldalt' },
                  { id: 'north', label: 'Hátul' }
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setPreviewDir(opt.id);
                    }}
                    className={`px-2 py-0.5 text-[10px] cursor-pointer ${
                      previewDir === opt.id
                        ? 'bg-[#d4d6d9] text-[#111316] font-semibold'
                        : 'text-[#9aa1aa] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {(leftHandBag || rightHandBag) && (
                <button
                  type="button"
                  onClick={handleSwapHands}
                  className="px-2 py-0.5 bg-[#16191e]/90 hover:bg-[#232830] border border-[#353b44] text-[10px] text-[#d6d9de] flex items-center gap-1 cursor-pointer"
                  title="Kezek felcserélése"
                >
                  <ArrowLeftRight className="w-3 h-3" /> Csere
                </button>
              )}
            </div>

            {/* Top gear row: Fejfedő & Szemüveg */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="relative bg-[#111316]/85 border border-[#3a4048] p-2 min-h-[62px] flex flex-col justify-between">
                <span className="absolute -top-2 left-1.5 px-1 bg-[#0b0d10] text-[8px] font-semibold tracking-wider text-[#9ea5ae] uppercase">
                  Fejfedő
                </span>
                <div className="text-[11px] text-[#e5e7eb] truncate mt-1">
                  {HAT_LABELS[playerAppearance.hatStyle] || 'Üres'}
                </div>
                <span className="text-[8px] text-[#6d747e]">Később cserélhető</span>
              </div>

              <div className="relative bg-[#111316]/85 border border-[#3a4048] p-2 min-h-[62px] flex flex-col justify-between">
                <span className="absolute -top-2 left-1.5 px-1 bg-[#0b0d10] text-[8px] font-semibold tracking-wider text-[#9ea5ae] uppercase">
                  Szemüveg
                </span>
                <div className="flex items-center gap-1.5 text-[11px] text-[#e5e7eb] mt-1">
                  <Glasses className="w-3.5 h-3.5 text-[#9ea5ae]" />
                  <span className="truncate">{playerAppearance.hasGlasses ? 'Szemüveg' : 'Üres'}</span>
                </div>
                <span className="text-[8px] text-[#6d747e]">Később cserélhető</span>
              </div>
            </div>

            {/* Clothing row: Felső & Alsó */}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <div className="relative bg-[#111316]/85 border border-[#3a4048] p-2 min-h-[62px] flex flex-col justify-between">
                <span className="absolute -top-2 left-1.5 px-1 bg-[#0b0d10] text-[8px] font-semibold tracking-wider text-[#9ea5ae] uppercase">
                  Felső
                </span>
                <div className="flex items-center gap-1.5 text-[11px] text-[#e5e7eb] mt-1">
                  <span
                    className="w-2.5 h-2.5 border border-white/30 shrink-0"
                    style={{ backgroundColor: playerAppearance.jacketColor }}
                  />
                  <Shirt className="w-3.5 h-3.5 text-[#9ea5ae] shrink-0" />
                  <span className="truncate">Kabát</span>
                </div>
                <span className="text-[8px] text-[#6d747e]">Később cserélhető</span>
              </div>

              <div className="relative bg-[#111316]/85 border border-[#3a4048] p-2 min-h-[62px] flex flex-col justify-between">
                <span className="absolute -top-2 left-1.5 px-1 bg-[#0b0d10] text-[8px] font-semibold tracking-wider text-[#9ea5ae] uppercase">
                  Alsó
                </span>
                <div className="flex items-center gap-1.5 text-[11px] text-[#e5e7eb] mt-1">
                  <span
                    className="w-2.5 h-2.5 border border-white/30 shrink-0"
                    style={{ backgroundColor: playerAppearance.pantsColor }}
                  />
                  <span className="truncate">
                    {BOTTOM_LABELS[playerAppearance.bottomStyle || 'pants'] || 'Nadrág'}
                  </span>
                </div>
                <span className="text-[8px] text-[#6d747e]">Később cserélhető</span>
              </div>
            </div>

            {/* Backpack slot summary card */}
            <div className="relative bg-[#111316]/88 border border-[#6e5f44] px-2.5 py-2 flex items-center gap-2.5 mt-2">
              <span className="absolute -top-2 left-2 px-1 bg-[#0b0d10] text-[8px] font-semibold tracking-wider text-[#9ea5ae] uppercase">
                Hátizsák
              </span>
              <div className="w-10 h-10 shrink-0 bg-[#171a1f] border border-[#2f353d] flex items-center justify-center text-[#c9d0d8]">
                <Backpack className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#eceef0] truncate">
                  {BACKPACK_LABELS[playerAppearance.bagStyle || 'classic']}
                </div>
                <div className="text-[10px] font-mono-num text-[#9ca3ad]">
                  {gridCols}×{gridRows} rács · {usedCells}/{totalCells} foglalt · {formatWeightKg(backpackWeightG)}
                </div>
              </div>
            </div>

            {/* Dual Hand Bag Slots (Tarkov weapon-card style!) */}
            <div className="space-y-3 pt-2">
              {renderHandEquipSlot('right')}
              {renderHandEquipSlot('left')}
            </div>
          </div>

          {/* Bottom Tarkov vital status row */}
          <div className="relative z-10 flex items-center justify-between gap-2 pt-2.5 border-t border-[#252930] font-mono-num text-xs">
            <div className="flex items-center gap-1.5 text-[#eceef0]" title="Összsúly">
              <Weight className="w-3.5 h-3.5 text-[#aeb4bc]" />
              <strong>{(totalWeightG / 1000).toFixed(2).replace('.', ',')}</strong>
              <span className="text-[9px] text-[#8d949e]">KG</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-300" title="Forint">
              <Coins className="w-3.5 h-3.5 text-emerald-400" />
              <strong>{forint}</strong>
              <span className="text-[9px] text-[#8d949e]">FT</span>
            </div>
            <div className="flex items-center gap-1.5 text-sky-300" title="Visszaváltható palackok">
              <Package className="w-3.5 h-3.5 text-sky-400" />
              <strong>{repontCount}</strong>
              <span className="text-[9px] text-[#8d949e]">PAL</span>
            </div>
          </div>
        </aside>

        {/* ============ COLUMN 2: MIDDLE — STACKED TETRIS CONTAINERS (BACKPACK + HAND BAGS) ============ */}
        <section className="bg-[#0a0b0d] border-b lg:border-b-0 lg:border-r border-[#262b32] p-3 space-y-3 overflow-y-auto max-h-[760px]">
          {/* 1) HÁTIZSÁK */}
          <div className="bg-[#121417] border border-[#282d33]">
            <TarkovSectionHeader
              title="HÁTIZSÁK"
              meta={`${gridCols}×${gridRows} · ${usedCells}/${totalCells} · ${formatWeightKg(backpackWeightG)}`}
              open={openBackpack}
              onToggle={() => setOpenBackpack((v) => !v)}
            />
            {openBackpack && (
              <div className="p-2.5 flex flex-wrap items-start gap-2.5">
                <div className="w-[74px] shrink-0 bg-[#171a1f] border border-[#6e5f44] p-1.5 flex flex-col items-center justify-center gap-1.5 min-h-[82px]">
                  <div className="text-[8px] font-medium text-[#d8dadf] text-center leading-tight line-clamp-1 w-full">
                    {BACKPACK_LABELS[playerAppearance.bagStyle || 'classic']}
                  </div>
                  <Backpack className="w-9 h-9 text-[#c9d0d8]" />
                  <div className="text-[8px] font-mono-num text-[#9ca3ad]">
                    {gridCols}×{gridRows}
                  </div>
                </div>
                <div className="overflow-x-auto max-w-full">
                  {renderTetrisGrid({
                    loc: 'backpack',
                    cols: gridCols,
                    rows: gridRows,
                    cellPx: CELL_PX,
                    items: gridItems.map((it) => ({
                      uid: it.uid,
                      itemId: it.itemId,
                      qty: it.qty,
                      x: it.x,
                      y: it.y,
                      rotated: it.rotated
                    })),
                    emptyHint: 'Üres a hátizsákod',
                    onDoubleClickItem: (it) => {
                      if (isBagItemId(it.itemId)) {
                        const targetHand: BagHand = !rightHandBag
                          ? 'right'
                          : !leftHandBag
                          ? 'left'
                          : 'right';
                        handleEquipBag(it.itemId, it.uid, 'backpack', targetHand);
                      } else if (rightHandBag) {
                        quickMoveItem(it, 'backpack', 'right_bag');
                      } else if (leftHandBag) {
                        quickMoveItem(it, 'backpack', 'left_bag');
                      } else {
                        quickMoveItem(it, 'backpack', 'container');
                      }
                    }
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2) JOBB KÉZI SZATYOR (appears as a Tarkov Tetris grid when equipped!) */}
          {rightHandBag &&
            renderHandBagSection('right', rightHandBag, openRightBag, setOpenRightBag)}

          {/* 3) BAL KÉZI SZATYOR (appears as a Tarkov Tetris grid when equipped!) */}
          {leftHandBag &&
            renderHandBagSection('left', leftHandBag, openLeftBag, setOpenLeftBag)}

          {/* Overflow tray if older saves / full grid left anything waiting */}
          {pendingLoot.length > 0 && (
            <div className="bg-[#1b1610] border border-[#7c5a2a] p-2.5 space-y-2">
              <div className="text-[11px] font-semibold text-[#e6c478] uppercase tracking-wider">
                Kézben váró cuccok ({pendingLoot.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {pendingLoot.map((entry) => {
                  const spec = getItemTetrisSpec(entry.itemId);
                  return (
                    <div
                      key={entry.uid}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData(
                          'application/x-csovimon-item',
                          JSON.stringify({ uid: entry.uid, itemId: entry.itemId, qty: entry.qty })
                        );
                        setDragging({
                          uid: entry.uid,
                          itemId: entry.itemId,
                          qty: entry.qty,
                          source: 'pending',
                          rotated: false
                        });
                      }}
                      onDragEnd={() => {
                        setDragging(null);
                        setHover(null);
                      }}
                      className="flex items-center gap-1.5 px-2 py-1 bg-[#121417] border border-[#6b5330] cursor-grab"
                    >
                      <BaitItemSprite itemId={entry.itemId} size={20} />
                      <span className="text-[10px] text-[#e5e7eb]">
                        {spec.shortLabel} {entry.qty > 1 ? `×${entry.qty}` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          quickMoveItem(
                            { ...entry, rotated: false },
                            'pending',
                            'backpack'
                          )
                        }
                        className="px-1 py-0.5 bg-[#262b32] hover:bg-[#353c45] text-[9px] text-[#e6c478] cursor-pointer"
                      >
                        Táska
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {!rightHandBag && !leftHandBag && (
            <div className="bg-[#121417] border border-dashed border-[#343a42] p-3 flex items-center justify-between gap-2 text-xs text-[#8f96a0]">
              <span>Nincs szatyor a kezedben. A Trafikból vehetsz extra tárolóhelyet!</span>
              <button
                type="button"
                onClick={onOpenShop}
                className="px-2.5 py-1 bg-[#22272f] hover:bg-[#2f3641] border border-[#454d59] text-[11px] text-[#e6c478] shrink-0 cursor-pointer"
              >
                Trafik →
              </button>
            </div>
          )}
        </section>

        {/* ============ COLUMN 3: RIGHT — LOOT CONTAINER / FÖLD ============ */}
        <section className="bg-[#0e1013] flex flex-col justify-between">
          <div>
            <TarkovSectionHeader
              title={activeLootContainer ? activeLootContainer.title : 'FÖLD'}
              meta={
                activeLootContainer
                  ? `${activeLootContainer.items.length} db${unrevealedItems.length > 0 ? ` · ${unrevealedItems.length} ?` : ''}`
                  : 'Üres'
              }
              rightSlot={
                unrevealedItems.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setSearchAllActive((v) => !v)}
                    className="px-2 py-0.5 bg-[#d8b467] hover:bg-[#ebd08a] text-[#111316] font-semibold text-[10px] flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    {searchAllActive ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" /> Átnézés
                      </>
                    ) : (
                      <>
                        <Search className="w-3 h-3" /> Átnéz mind
                      </>
                    )}
                  </button>
                ) : null
              }
            />

            {activeLootContainer?.subtitle && (
              <div className="px-3 py-1.5 bg-[#121519] border-b border-[#252a31] text-[11px] text-[#9aa1aa] flex items-center gap-1.5">
                {activeLootContainer.kind === 'ground' ? (
                  <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Box className="w-3.5 h-3.5 text-[#d8b467] shrink-0" />
                )}
                <span className="truncate">{activeLootContainer.subtitle}</span>
              </div>
            )}

            <div className="p-3 overflow-x-auto flex justify-center">
              {renderTetrisGrid({
                loc: 'container',
                cols: containerCols,
                rows: containerRows,
                cellPx: CELL_PX,
                items: (activeLootContainer?.items || []).map((it) => ({
                  uid: it.uid,
                  itemId: it.itemId,
                  qty: it.qty,
                  x: it.x,
                  y: it.y,
                  rotated: it.rotated,
                  revealed: it.revealed,
                  cashAmount: it.cashAmount
                })),
                emptyHint: activeLootContainer
                  ? 'Üres! Minden cuccot kiszedtél.'
                  : 'Dobd ide a cuccokat a földre.',
                onDoubleClickItem: (it) => quickMoveItem(it, 'container', 'backpack')
              })}
            </div>
          </div>

          {/* Bottom Inspector Bar (works for selected item in ANY column!) */}
          <div className="border-t border-[#2a2f36] bg-[#121519] p-3 min-h-[96px] flex flex-col justify-between gap-2">
            {selectedDetails ? (() => {
              const isCash = selectedDetails.itemId === 'cash_forint';
              const spec = getItemTetrisSpec(selectedDetails.itemId);
              const dims = getItemDims(selectedDetails.itemId, selectedDetails.rotated);
              return (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-9 h-9 bg-[#191d23] border border-[#343a42] flex items-center justify-center shrink-0">
                        {isCash ? (
                          <Banknote className="w-5 h-5 text-emerald-300" />
                        ) : (
                          <BaitItemSprite itemId={selectedDetails.itemId} size={28} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {isCash
                            ? `${selectedDetails.cashAmount} Ft készpénz`
                            : `${spec.label}${selectedDetails.qty > 1 ? ` ×${selectedDetails.qty}` : ''}`}
                        </div>
                        <div className="text-[10px] font-mono-num text-[#9ca3ad]">
                          {isCash
                            ? 'Készpénz'
                            : `${dims.w}×${dims.h} · ${formatWeightKg(getEntryWeightG(selectedDetails.itemId, selectedDetails.qty))}${spec.fragile ? ' · Törékeny' : ''}`}
                        </div>
                      </div>
                    </div>
                    {!isCash && spec.w !== spec.h && (
                      <button
                        type="button"
                        onClick={rotateSelected}
                        className="px-2 py-1 bg-[#1e2228] hover:bg-[#2b313a] border border-[#3d444e] text-[10px] text-[#e6c478] flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <RotateCw className="w-3 h-3" /> R
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {isCash && selectedDetails.source === 'container' ? (
                      <button
                        type="button"
                        onClick={() => quickMoveItem(selectedDetails, 'container', 'backpack')}
                        className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-[#0b0d10] font-semibold text-[11px] cursor-pointer"
                      >
                        Zsebre tesz (+{selectedDetails.cashAmount} Ft)
                      </button>
                    ) : isBagItemId(selectedDetails.itemId) && selectedDetails.source !== 'right_bag' && selectedDetails.source !== 'left_bag' ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleEquipBag(
                              selectedDetails.itemId,
                              selectedDetails.uid,
                              selectedDetails.source,
                              'right'
                            )
                          }
                          className="px-2 py-1 bg-[#d8b467] hover:bg-[#ebd08a] text-[#111316] font-semibold text-[10px] cursor-pointer"
                        >
                          Jobb kézbe
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleEquipBag(
                              selectedDetails.itemId,
                              selectedDetails.uid,
                              selectedDetails.source,
                              'left'
                            )
                          }
                          className="px-2 py-1 bg-[#a8b3c2] hover:bg-white text-[#111316] font-semibold text-[10px] cursor-pointer"
                        >
                          Bal kézbe
                        </button>
                        {selectedDetails.source === 'container' && (
                          <button
                            type="button"
                            onClick={() => quickMoveItem(selectedDetails, 'container', 'backpack')}
                            className="px-2 py-1 bg-[#252a32] hover:bg-[#333a44] text-white text-[10px] cursor-pointer"
                          >
                            Táskába
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        {selectedDetails.source !== 'backpack' && (
                          <button
                            type="button"
                            onClick={() =>
                              quickMoveItem(selectedDetails, selectedDetails.source, 'backpack')
                            }
                            className="px-2 py-1 bg-[#252a32] hover:bg-[#343b46] border border-[#3e4550] text-[10px] text-white font-semibold cursor-pointer"
                          >
                            Táskába
                          </button>
                        )}
                        {rightHandBag && selectedDetails.source !== 'right_bag' && selectedDetails.itemId !== 'kaparos_sorsjegy' && ITEMS[selectedDetails.itemId]?.category !== 'key' && (
                          <button
                            type="button"
                            onClick={() =>
                              quickMoveItem(selectedDetails, selectedDetails.source, 'right_bag')
                            }
                            className="px-2 py-1 bg-[#d8b467] hover:bg-[#ebd08a] text-[#111316] font-semibold text-[10px] cursor-pointer"
                          >
                            Jobb szatyorba
                          </button>
                        )}
                        {leftHandBag && selectedDetails.source !== 'left_bag' && selectedDetails.itemId !== 'kaparos_sorsjegy' && ITEMS[selectedDetails.itemId]?.category !== 'key' && (
                          <button
                            type="button"
                            onClick={() =>
                              quickMoveItem(selectedDetails, selectedDetails.source, 'left_bag')
                            }
                            className="px-2 py-1 bg-[#9fb0c4] hover:bg-white text-[#111316] font-semibold text-[10px] cursor-pointer"
                          >
                            Bal szatyorba
                          </button>
                        )}
                      </>
                    )}
                    {selectedDetails.source !== 'container' && selectedDetails.itemId !== 'kaparos_sorsjegy' && ITEMS[selectedDetails.itemId]?.category !== 'key' && (
                      <button
                        type="button"
                        onClick={() =>
                          quickMoveItem(selectedDetails, selectedDetails.source, 'container')
                        }
                        className="ml-auto px-2 py-1 bg-[#2a1818] hover:bg-[#3d2121] border border-[#613434] text-rose-200 text-[10px] flex items-center gap-1 cursor-pointer"
                        title="Letesz a földre"
                      >
                        <Trash2 className="w-3 h-3" /> Földre
                      </button>
                    )}
                  </div>
                </>
              );
            })() : (
              <div className="my-auto text-[11px] text-[#7f8792]">
                {unrevealedItems.length > 0
                  ? 'Kattints a ? mezőkre jobb oldalt, hogy megnézd mi van bennük!'
                  : 'Kattints egy tárgyra a forgatáshoz vagy gyors átpakoláshoz.'}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
