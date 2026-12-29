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
  KeyRound,
  Loader2,
  MapPin,
  Package,
  RotateCw,
  Search,
  Shirt,
  ShoppingBag,
  Sparkles,
  Trash2,
  Weight,
  X
} from 'lucide-react';
import { ITEMS } from '../data/items';
import {
  ActiveLootContainer,
  BagHand,
  BagItemId,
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
  isBottleItemId,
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

const CELL_PX = 50;
const LOOT_CELL_PX = 48;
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

interface HoverPreviewData {
  kind: 'item' | 'gear';
  clientX: number;
  clientY: number;
  // For items
  itemId?: string;
  qty?: number;
  rotated?: boolean;
  cashAmount?: number;
  revealed?: boolean;
  source?: GridLocation;
  // For gear/slot summaries
  gearTitle?: string;
  gearSubtitle?: string;
  gearDesc?: string;
  gearColor?: string;
  gearIcon?: 'hat' | 'glasses' | 'jacket' | 'bottom' | 'backpack';
  gearBagItemId?: string;
}

function getCategoryMeta(itemId: string): { label: string; className: string } {
  if (itemId === 'cash_forint') {
    return { label: 'Készpénz', className: 'bg-emerald-950/90 border-emerald-500/60 text-emerald-300' };
  }
  if (isBottleItemId(itemId)) {
    return { label: 'REpont palack', className: 'bg-sky-950/90 border-sky-500/60 text-sky-300' };
  }
  const cat = ITEMS[itemId]?.category;
  if (cat === 'capture') {
    return { label: 'Csali', className: 'bg-amber-950/90 border-amber-500/60 text-amber-300' };
  }
  if (cat === 'heal') {
    return { label: 'Gyógyítás', className: 'bg-rose-950/90 border-rose-500/60 text-rose-300' };
  }
  if (cat === 'bag') {
    return { label: 'Szatyor', className: 'bg-indigo-950/90 border-indigo-400/60 text-indigo-200' };
  }
  if (cat === 'charm') {
    return { label: 'Talizmán', className: 'bg-yellow-950/90 border-yellow-400/60 text-yellow-200' };
  }
  if (cat === 'key') {
    return { label: 'Kulcstárgy', className: 'bg-orange-950/90 border-orange-400/60 text-orange-200' };
  }
  return { label: 'Tárgy', className: 'bg-[#1f242c] border-[#434c59] text-[#cbd2db]' };
}

function getItemDescription(itemId: string, cashAmount?: number): string {
  if (itemId === 'cash_forint') {
    return `${cashAmount ?? 0} Ft apró és bankjegy. Húzd át a táskádba vagy kattints duplán, hogy azonnal zsebre tedd.`;
  }
  if (itemId === 'bottle_pet') {
    return 'Visszaváltható műanyag palack. A REpont automatában 50 Ft-ot kapsz érte darabonként.';
  }
  if (itemId === 'bottle_alu') {
    return 'Összegyűretlen alumínium italosdoboz. Kompakt 1×1 méret, 50 Ft visszaváltási díjjal.';
  }
  if (itemId === 'bottle_glass') {
    return 'Visszaváltható üvegpalack (50 Ft). Nehéz és törékeny — óvatosan pakold!';
  }
  return ITEMS[itemId]?.description || 'Utcai lelet a zsebedbe.';
}

function getHintForItem(params: {
  revealed?: boolean;
  isCash?: boolean;
  isBag?: boolean;
  isRotatable?: boolean;
  source?: GridLocation;
}): string {
  if (params.revealed === false) {
    return 'Kattints rá az átvizsgáláshoz';
  }
  if (params.isCash) {
    return 'Dupla katt vagy áthúzás: zsebre tesz';
  }
  if (params.isBag && params.source !== 'right_bag' && params.source !== 'left_bag') {
    return 'Dupla katt: kézbe vesz · Húzd át átrakáshoz';
  }
  const parts = ['Húzd át'];
  if (params.isRotatable) parts.push('R: forgat');
  parts.push('Dupla katt: gyors átrakás');
  return parts.join(' · ');
}

function isProtectedItem(itemId: string): boolean {
  return itemId === 'kaparos_sorsjegy' || ITEMS[itemId]?.category === 'key';
}

/** Crisp angled section header bar with safe non-clipping layout. */
const TarkovSectionHeader: React.FC<{
  title: string;
  meta?: string;
  open?: boolean;
  onToggle?: () => void;
  rightSlot?: React.ReactNode;
}> = ({ title, meta, open, onToggle, rightSlot }) => (
  <div className="flex items-center justify-between gap-2 bg-[#14181e] border-b border-[#2b323d] min-h-[38px] overflow-hidden">
    <button
      type="button"
      onClick={onToggle}
      disabled={!onToggle}
      className={`flex items-center gap-1.5 pl-2.5 pr-4 py-1.5 bg-[#d9dce0] text-[#101317] font-bold text-[12px] tracking-wider uppercase min-w-0 shrink ${
        onToggle ? 'cursor-pointer hover:bg-white' : 'cursor-default'
      }`}
      style={{ clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 100%, 0 100%)' }}
      title={title}
    >
      {onToggle &&
        (open ? (
          <ChevronDown className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        ))}
      <span className="truncate">{title}</span>
    </button>
    <div className="flex items-center gap-2 pr-2 shrink-0">
      {meta && (
        <span className="text-[12px] font-mono-num text-[#9aa4b2] whitespace-nowrap">{meta}</span>
      )}
      {rightSlot}
    </div>
  </div>
);

/** Large floating preview card clamped strictly inside the viewport. */
const HoverPreviewCard: React.FC<{ data: HoverPreviewData }> = ({ data }) => {
  const CARD_W = 324;
  const EST_H = data.kind === 'item' ? 275 : 190;
  const OFFSET = 18;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;

  let left = data.clientX + OFFSET;
  let top = data.clientY + OFFSET;
  if (left + CARD_W > vw - 14) {
    left = Math.max(12, data.clientX - CARD_W - OFFSET);
  }
  if (top + EST_H > vh - 14) {
    top = Math.max(12, Math.min(vh - EST_H - 14, data.clientY - EST_H - 10));
  }

  if (data.kind === 'gear') {
    return (
      <div
        className="pointer-events-none fixed z-[220] w-[300px] bg-[#0e1116]/98 border-2 border-[#6e5f44] shadow-[0_18px_50px_rgba(0,0,0,0.78)] p-3.5 text-[#eef1f5]"
        style={{ left, top }}
      >
        <div className="flex items-center gap-3.5">
          <div className="w-20 h-20 shrink-0 bg-[#171c24] border border-[#363e4b] flex items-center justify-center relative">
            {data.gearBagItemId ? (
              <BaitItemSprite itemId={data.gearBagItemId} size={62} />
            ) : data.gearIcon === 'glasses' ? (
              <Glasses className="w-10 h-10 text-[#cbd2db]" />
            ) : data.gearIcon === 'jacket' ? (
              <Shirt className="w-10 h-10" style={{ color: data.gearColor || '#cbd2db' }} />
            ) : data.gearIcon === 'backpack' ? (
              <Backpack className="w-10 h-10 text-[#e6c478]" />
            ) : data.gearIcon === 'bottom' ? (
              <span
                className="w-10 h-10 border-2 border-white/40"
                style={{ backgroundColor: data.gearColor || '#475569' }}
              />
            ) : (
              <Package className="w-10 h-10 text-[#cbd2db]" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[16px] font-bold text-white leading-tight">
              {data.gearTitle}
            </div>
            {data.gearSubtitle && (
              <div className="mt-1 text-[12px] font-mono-num text-[#e6c478]">
                {data.gearSubtitle}
              </div>
            )}
          </div>
        </div>
        {data.gearDesc && (
          <p className="mt-2.5 pt-2 border-t border-[#262d37] text-[13px] leading-relaxed text-[#b7c0cc]">
            {data.gearDesc}
          </p>
        )}
      </div>
    );
  }

  const itemId = data.itemId || '';
  const isUnrevealed = data.revealed === false;
  const isCash = itemId === 'cash_forint';
  const spec = getItemTetrisSpec(itemId);
  const dims = getItemDims(itemId, Boolean(data.rotated));
  const qty = data.qty ?? 1;
  const entryG = isCash ? 0 : getEntryWeightG(itemId, qty);
  const cat = isUnrevealed
    ? { label: 'Ismeretlen', className: 'bg-[#20252d] border-[#4b5463] text-[#c8d0db]' }
    : getCategoryMeta(itemId);
  const itemDef = ITEMS[itemId];
  const isBag = isBagItemId(itemId);
  const isBottle = isBottleItemId(itemId);
  const protectedFlag = isProtectedItem(itemId);

  const unitPrice = isBottle ? 50 : itemDef?.price ?? 0;

  return (
    <div
      className="pointer-events-none fixed z-[220] w-[324px] bg-[#0e1116]/98 border-2 shadow-[0_20px_56px_rgba(0,0,0,0.82)] overflow-hidden text-[#eef1f5]"
      style={{
        left,
        top,
        borderColor: isUnrevealed
          ? '#b79a61'
          : isCash
          ? 'rgba(52,211,153,0.85)'
          : spec.borderTint
      }}
    >
      {/* Top hero preview row with BIG icon */}
      <div className="p-3.5 flex items-center gap-3.5 bg-[#12161d]">
        <div
          className="w-24 h-24 shrink-0 border flex items-center justify-center relative"
          style={{
            backgroundColor: isUnrevealed
              ? '#181c23'
              : isCash
              ? 'rgba(6,78,59,0.52)'
              : spec.bgTint,
            borderColor: isUnrevealed
              ? '#5a6370'
              : isCash
              ? 'rgba(52,211,153,0.7)'
              : spec.borderTint
          }}
        >
          {isUnrevealed ? (
            <HelpCircle className="w-12 h-12 text-[#d8b467]" />
          ) : isCash ? (
            <Banknote className="w-12 h-12 text-emerald-300" />
          ) : (
            <BaitItemSprite
              itemId={itemId}
              size={74}
              className={data.rotated ? 'rotate-90' : ''}
            />
          )}
          {!isUnrevealed && !isCash && qty > 1 && (
            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-[#090b0f]/95 border border-[#5d5033] text-[12px] font-mono-num font-bold text-[#f3d17d] leading-none">
              ×{qty}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`px-1.5 py-0.5 border text-[12px] font-semibold leading-none ${cat.className}`}
            >
              {cat.label}
            </span>
            {!isUnrevealed && spec.fragile && (
              <span className="px-1.5 py-0.5 border border-rose-500/60 bg-rose-950/80 text-rose-200 text-[12px] font-semibold leading-none">
                Törékeny
              </span>
            )}
          </div>

          <div className="text-[16px] font-bold text-white leading-snug">
            {isUnrevealed
              ? 'Ismeretlen tárgy'
              : isCash
              ? `${data.cashAmount ?? 0} Ft készpénz`
              : itemDef?.name || spec.label}
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12px] font-mono-num text-[#b8c1cd]">
            <span>{dims.w}×{dims.h} rács</span>
            {!isUnrevealed && !isCash && <span>{formatWeightKg(entryG)}</span>}
            {!isUnrevealed && !isCash && unitPrice > 0 && (
              <span className="text-emerald-300">
                {isBottle ? '50 Ft/db' : `${unitPrice} Ft`}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Body description */}
      <div className="px-3.5 py-2.5 border-t border-[#262d37] space-y-2">
        <p className="text-[13px] leading-relaxed text-[#cfd6e0]">
          {isUnrevealed
            ? 'Még nem nézted meg, mi ez. Kattints rá (vagy használd az Átnéz mind gombot)!'
            : getItemDescription(itemId, data.cashAmount)}
        </p>

        {!isUnrevealed && protectedFlag && (
          <div className="flex items-center gap-1.5 text-[12px] text-amber-300 font-medium">
            {itemId === 'kaparos_sorsjegy' ? (
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {itemId === 'kaparos_sorsjegy'
                ? 'Védett kabala — a hátizsákban marad.'
                : 'Fontos kulcstárgy — nem dobható el.'}
            </span>
          </div>
        )}

        <div className="pt-1.5 border-t border-[#1e242d] text-[12px] text-[#8d98a8]">
          {getHintForItem({
            revealed: data.revealed,
            isCash,
            isBag,
            isRotatable: !isCash && spec.w !== spec.h,
            source: data.source
          })}
        </div>
      </div>
    </div>
  );
};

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
  const [hoverPreview, setHoverPreview] = useState<HoverPreviewData | null>(null);

  // Collapsible middle-column container sections
  const [openBackpack, setOpenBackpack] = useState(true);
  const [openRightBag, setOpenRightBag] = useState(true);
  const [openLeftBag, setOpenLeftBag] = useState(true);

  // Examine / search animation inside right-hand loot container
  const [examiningUid, setExaminingUid] = useState<string | null>(null);
  const [examineProgress, setExamineProgress] = useState<number>(0);
  const [searchAllActive, setSearchAllActive] = useState<boolean>(false);
  const examineRafRef = useRef<number | null>(null);
  const examineStartRef = useRef<number>(0);

  useEffect(() => {
    if (activeLootContainer) {
      setSearchAllActive(false);
      setSelected(null);
      setHoverPreview(null);
    }
  }, [activeLootContainer?.id]);

  useEffect(() => {
    if (dragging) setHoverPreview(null);
  }, [dragging]);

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

  const showItemPreview = (
    e: React.MouseEvent,
    payload: Omit<HoverPreviewData, 'kind' | 'clientX' | 'clientY'>
  ) => {
    if (dragging) return;
    setHoverPreview({
      kind: 'item',
      clientX: e.clientX,
      clientY: e.clientY,
      ...payload
    });
  };

  const showGearPreview = (
    e: React.MouseEvent,
    payload: Omit<HoverPreviewData, 'kind' | 'clientX' | 'clientY'>
  ) => {
    if (dragging) return;
    setHoverPreview({
      kind: 'gear',
      clientX: e.clientX,
      clientY: e.clientY,
      ...payload
    });
  };

  const movePreview = (e: React.MouseEvent) => {
    if (dragging) return;
    setHoverPreview((prev) =>
      prev ? { ...prev, clientX: e.clientX, clientY: e.clientY } : prev
    );
  };

  const clearPreview = () => setHoverPreview(null);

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
    if (isProtectedItem(item.itemId) && targetLoc === 'container') return false;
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
      if (isProtectedItem(item.itemId)) return false;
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

  // Execute drop onto any grid cell across all 4 grids
  const handleDropOnSlot = (targetLoc: GridLocation, cellX: number, cellY: number) => {
    if (!dragging) return;
    const item = dragging;
    setDragging(null);
    setHover(null);
    setHoverPreview(null);

    if (item.itemId === 'cash_forint' && item.source === 'container' && targetLoc !== 'container') {
      const amount = item.cashAmount ?? 0;
      if (amount > 0) {
        onCollectCash(amount);
        onStatusMessage(`Zsebre tettél +${amount} Ft-ot!`);
      }
      removeItemFromSource(item.uid, 'container');
      return;
    }

    if (isProtectedItem(item.itemId) && targetLoc === 'container') {
      soundFx.playRepontReject();
      onStatusMessage(
        ITEMS[item.itemId]?.category === 'key'
          ? 'Ez fontos bizonyíték — maradjon a táskádban!'
          : 'A Shiny Sorsjegyet nem lehet letenni a földre!'
      );
      return;
    }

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
    setHoverPreview(null);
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
      if (isProtectedItem(item.itemId)) {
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
      if (isProtectedItem(item.itemId)) {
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
    setHoverPreview(null);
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
    setHoverPreview(null);
    onStatusMessage('Összehajtottad és eltetted a szatyrot a hátizsákba.');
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

  // Fixed, pixel-perfect, icon-only CSS Grid Tetris renderer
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
    const gridW = params.cols * px;
    const gridH = params.rows * px;
    const isHoveredHere = hover?.loc === params.loc && Boolean(dragging);
    const ghostValid =
      isHoveredHere && dragging && hover
        ? canDropAt(dragging, params.loc, hover.x, hover.y)
        : false;
    const bgCells = Array.from({ length: params.cols * params.rows });

    return (
      <div className="inline-block bg-[#080a0d] border border-[#323a46] p-[1px] shrink-0 shadow-[inset_0_0_24px_rgba(0,0,0,0.65)]">
        <div
          className="relative box-content select-none"
          style={{ width: gridW, height: gridH }}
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
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setHover((cur) => (cur?.loc === params.loc ? null : cur));
            }
          }}
          onDrop={(e) => {
            e.preventDefault();
            if (hover && hover.loc === params.loc) {
              handleDropOnSlot(params.loc, hover.x, hover.y);
            }
          }}
          onClick={() => setSelected(null)}
        >
          {/* Explicit CSS Grid backdrop cells — 100% locked alignment, zero gradient drift */}
          <div
            className="grid pointer-events-none"
            style={{
              gridTemplateColumns: `repeat(${params.cols}, ${px}px)`,
              gridTemplateRows: `repeat(${params.rows}, ${px}px)`,
              width: gridW,
              height: gridH
            }}
          >
            {bgCells.map((_, idx) => {
              const col = idx % params.cols;
              const row = Math.floor(idx / params.cols);
              const isChecker = (col + row) % 2 === 1;
              return (
                <div
                  key={idx}
                  className={`box-border border border-[#1c222b] ${
                    isChecker ? 'bg-[#0e1217]' : 'bg-[#0b0e13]'
                  }`}
                  style={{ width: px, height: px }}
                />
              );
            })}
          </div>

          {params.items.length === 0 && params.emptyHint && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-3 text-center text-[12px] text-[#5e6875]">
              {params.emptyHint}
            </div>
          )}

          {/* Drag placement ghost highlight */}
          {isHoveredHere && dragging && hover && (() => {
            const dims = getItemDims(dragging.itemId, dragging.rotated);
            return (
              <div
                className={`pointer-events-none absolute box-border border-2 z-20 transition-none ${
                  ghostValid
                    ? 'bg-emerald-500/20 border-emerald-400'
                    : 'bg-rose-500/22 border-rose-400'
                }`}
                style={{
                  left: hover.x * px + 1,
                  top: hover.y * px + 1,
                  width: dims.w * px - 2,
                  height: dims.h * px - 2
                }}
              />
            );
          })()}

          {/* Icon-only placed items */}
          {params.items.map((it) => {
            const spec = getItemTetrisSpec(it.itemId);
            const dims = getItemDims(it.itemId, it.rotated);
            const isUnrevealed = it.revealed === false;
            const isExamining = examiningUid === it.uid;
            const isSelected = selected?.uid === it.uid && selected.source === params.loc;
            const isDragged = dragging?.uid === it.uid && dragging.source === params.loc;
            const isCash = it.itemId === 'cash_forint';
            const protectedFlag = isProtectedItem(it.itemId);

            const boxW = dims.w * px - 4;
            const boxH = dims.h * px - 4;
            const iconSize = Math.max(24, Math.min(Math.floor(Math.min(boxW, boxH) * 0.78), 76));

            if (isUnrevealed) {
              return (
                <button
                  key={it.uid}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startExamineItem(it.uid);
                  }}
                  onMouseEnter={(e) =>
                    showItemPreview(e, {
                      itemId: it.itemId,
                      qty: it.qty,
                      rotated: it.rotated,
                      revealed: false,
                      source: params.loc
                    })
                  }
                  onMouseMove={movePreview}
                  onMouseLeave={clearPreview}
                  style={{
                    left: it.x * px + 2,
                    top: it.y * px + 2,
                    width: boxW,
                    height: boxH
                  }}
                  aria-label="Ismeretlen tárgy — kattints az átvizsgáláshoz"
                  className={`absolute box-border border flex items-center justify-center overflow-hidden cursor-pointer transition-colors ${
                    isExamining
                      ? 'bg-[#21252d] border-[#e2be70] z-10'
                      : 'bg-[#161a21] hover:bg-[#222833] border-[#3d4654] hover:border-[#d8b467] z-[2]'
                  }`}
                >
                  {isExamining ? (
                    <Search className="w-6 h-6 text-[#e2be70] animate-spin" />
                  ) : (
                    <HelpCircle
                      className="text-[#8590a0]"
                      style={{
                        width: Math.max(20, Math.min(Math.min(boxW, boxH) * 0.52, 32)),
                        height: Math.max(20, Math.min(Math.min(boxW, boxH) * 0.52, 32))
                      }}
                    />
                  )}
                  {isExamining && (
                    <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-1.5 bg-[#0a0c0e]">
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
                  setHoverPreview(null);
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
                onMouseEnter={(e) =>
                  showItemPreview(e, {
                    itemId: it.itemId,
                    qty: it.qty,
                    rotated: it.rotated,
                    cashAmount: it.cashAmount,
                    revealed: true,
                    source: params.loc
                  })
                }
                onMouseMove={movePreview}
                onMouseLeave={clearPreview}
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
                  left: it.x * px + 2,
                  top: it.y * px + 2,
                  width: boxW,
                  height: boxH,
                  backgroundColor: isCash ? 'rgba(6,78,59,0.58)' : spec.bgTint,
                  borderColor: isSelected
                    ? '#f0cf7b'
                    : isCash
                    ? 'rgba(52,211,153,0.82)'
                    : spec.borderTint
                }}
                aria-label={isCash ? `${it.cashAmount} Ft készpénz` : spec.label}
                className={`absolute box-border border flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing transition-[opacity,box-shadow] ${
                  isSelected ? 'z-10 ring-2 ring-[#f0cf7b]/80' : 'z-[2] hover:z-10 hover:brightness-110'
                } ${isDragged ? 'opacity-30' : 'opacity-100'}`}
              >
                {isCash ? (
                  <Banknote
                    className="text-emerald-300"
                    style={{
                      width: Math.max(24, Math.min(Math.min(boxW, boxH) * 0.62, 42)),
                      height: Math.max(24, Math.min(Math.min(boxW, boxH) * 0.62, 42))
                    }}
                  />
                ) : (
                  <BaitItemSprite
                    itemId={it.itemId}
                    size={iconSize}
                    className={it.rotated ? 'rotate-90 transition-transform' : ''}
                  />
                )}

                {/* Minimal corner marker for fragile items (no text) */}
                {!isCash && spec.fragile && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1 left-1 w-2 h-2 rotate-45 bg-rose-400 border border-[#0b0d10]"
                  />
                )}

                {/* Minimal corner pip for protected/key items (no text) */}
                {!isCash && protectedFlag && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-300 border border-[#0b0d10]"
                  />
                )}

                {/* Only text allowed in a cell: crisp stack count when qty > 1 */}
                {it.qty > 1 && !isCash && (
                  <span className="pointer-events-none absolute bottom-0.5 right-0.5 px-1 bg-[#090b0f]/92 border border-[#4c422c] text-[12px] font-mono-num font-bold text-[#f4d27c] leading-none">
                    {it.qty}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Render an equipped carrier bag section in the middle column
  const renderHandBagSection = (
    hand: BagHand,
    bag: HeldBagState,
    isOpen: boolean,
    setOpen: (v: boolean) => void
  ) => {
    const dims = getBagGridDims(bag.bagItemId);
    const bagDef = ITEMS[bag.bagItemId];
    const wG = getBagWeightG(bag);
    const maxG = getBagMaxWeightG(bag.bagItemId);
    const ratio = maxG > 0 ? Math.min(1, wG / maxG) : 0;
    const loc: GridLocation = hand === 'right' ? 'right_bag' : 'left_bag';

    return (
      <div className="bg-[#12151a] border border-[#2a313c]">
        <TarkovSectionHeader
          title={hand === 'right' ? 'JOBB SZATYOR' : 'BAL SZATYOR'}
          meta={`${dims.cols}×${dims.rows} · ${formatWeightKg(wG)}/${formatWeightKg(maxG)}`}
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
                className="px-2 py-1 bg-[#1e232b] hover:bg-[#2b323e] disabled:opacity-35 border border-[#3a4350] text-[12px] font-medium text-[#e6c478] cursor-pointer whitespace-nowrap"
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
                className="px-2 py-1 bg-[#1e232b] hover:bg-[#2b323e] disabled:opacity-35 border border-[#3a4350] text-[12px] font-medium text-[#cbd2db] cursor-pointer whitespace-nowrap"
              >
                Eltesz
              </button>
            </div>
          }
        />
        {isOpen && (
          <div className="p-3 flex flex-wrap items-start gap-3">
            {/* Icon-only bag badge with fill bar (full details on hover) */}
            <div
              onMouseEnter={(e) =>
                showGearPreview(e, {
                  gearTitle: bagDef?.name || 'Szatyor',
                  gearSubtitle: `${dims.cols}×${dims.rows} rács · ${formatWeightKg(wG)} / ${formatWeightKg(maxG)}`,
                  gearDesc: bagDef?.description,
                  gearBagItemId: bag.bagItemId
                })
              }
              onMouseMove={movePreview}
              onMouseLeave={clearPreview}
              className="w-[72px] shrink-0 bg-[#171c23] border border-[#6e5f44] p-2 flex flex-col items-center justify-center gap-2 cursor-help"
            >
              <BaitItemSprite itemId={bag.bagItemId} size={46} />
              <div className="w-full h-1.5 bg-[#090b0e] overflow-hidden">
                <div
                  className={`h-full ${
                    ratio >= 0.9 ? 'bg-rose-500' : ratio >= 0.7 ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.round(ratio * 100)}%` }}
                />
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

  // Equip slot card helper for left silhouette column
  const renderHandEquipSlot = (hand: BagHand) => {
    const bag = getBagStateByHand(inventoryState, hand);
    const bagDef = bag ? ITEMS[bag.bagItemId] : null;
    const wG = getBagWeightG(bag);
    const maxG = bag ? getBagMaxWeightG(bag.bagItemId) : 0;
    const dims = bag ? getBagGridDims(bag.bagItemId) : null;
    const ratio = maxG > 0 ? Math.min(1, wG / maxG) : 0;

    return (
      <div
        onMouseEnter={(e) => {
          if (bag && bagDef && dims) {
            showGearPreview(e, {
              gearTitle: bagDef.name,
              gearSubtitle: `${HAND_LABELS[hand]} · ${dims.cols}×${dims.rows} · ${formatWeightKg(wG)} / ${formatWeightKg(maxG)}`,
              gearDesc: bagDef.description,
              gearBagItemId: bag.bagItemId
            });
          } else {
            showGearPreview(e, {
              gearTitle: `${HAND_LABELS[hand]} — Üres`,
              gearSubtitle: 'Nincs felszerelt szatyor',
              gearDesc: 'Vegyél szatyrot a Trafikban vagy kattints duplán egy szatyorra a táskádban, hogy kézbe vedd.'
            });
          }
        }}
        onMouseMove={movePreview}
        onMouseLeave={clearPreview}
        className={`relative bg-[#111419]/92 border px-3 py-2.5 flex items-center gap-3 min-h-[68px] ${
          bag ? 'border-[#7c6a4a] cursor-help' : 'border-dashed border-[#343c47]'
        }`}
      >
        <div className="absolute -top-2.5 left-2 px-1.5 bg-[#0b0d11] text-[12px] font-semibold tracking-wide text-[#aeb6c2] uppercase flex items-center gap-1 leading-none">
          <Hand className="w-3 h-3" />
          {HAND_LABELS[hand]}
        </div>
        {bag && bagDef && dims ? (
          <>
            <div className="w-11 h-11 shrink-0 bg-[#171c23] border border-[#343c47] flex items-center justify-center">
              <BaitItemSprite itemId={bag.bagItemId} size={36} />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="text-[13px] font-semibold text-[#eef1f5] truncate">
                {bagDef.shortName}
              </div>
              <div className="h-1.5 w-full bg-[#090a0c] overflow-hidden">
                <div
                  className={`h-full ${
                    ratio >= 0.9 ? 'bg-rose-500' : ratio >= 0.7 ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.round(ratio * 100)}%` }}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="text-[12px] text-[#6d7684] w-full text-center">Üres kéz</div>
        )}
      </div>
    );
  };

  const containerCols = activeLootContainer?.cols ?? LOOT_CONTAINER_COLS;
  const containerRows = activeLootContainer?.rows ?? LOOT_CONTAINER_ROWS;

  return (
    <div className="bg-[#090b0e] border border-[#2a313c] text-[#e7ebf0] -mx-1 sm:mx-0">
      {/* Top Utility Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#12161c] border-b border-[#2a313c]">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-pixel text-[18px] text-[#e6c478] truncate">
            {activeLootContainer
              ? `${CONTAINER_KIND_LABELS[activeLootContainer.kind]} · ${activeLootContainer.title}`
              : 'FELSZERELÉS & TÁSKA'}
          </span>
          <span className="hidden xl:inline text-[12px] text-[#8f99a8] whitespace-nowrap">
            Rámutat: részletek · Húzás · <kbd className="px-1.5 py-0.5 bg-[#1d222b] border border-[#3d4654] text-[#e6c478]">R</kbd> forgat
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenShop}
            className="px-3 py-1.5 bg-[#1b2028] hover:bg-[#272f3a] border border-[#3b4452] text-[12px] font-medium text-[#e6c478] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Szatyor (Trafik)
          </button>
          <button
            type="button"
            onClick={onCloseLootView}
            className="px-3 py-1.5 bg-[#d9dce0] hover:bg-white text-[#101317] font-bold text-[12px] flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" /> Vissza
          </button>
        </div>
      </div>

      {/* MAIN 3-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_336px] xl:grid-cols-[280px_minmax(0,1fr)_360px] min-h-[580px]">
        {/* ============ COLUMN 1: LEFT — CHARACTER & EQUIPMENT ============ */}
        <aside className="relative bg-gradient-to-b from-[#13171e] via-[#0c0f14] to-[#080a0d] border-b lg:border-b-0 lg:border-r border-[#272e38] p-3 flex flex-col justify-between gap-3">
          {/* Background live character preview */}
          <div className="pointer-events-none absolute inset-x-0 top-14 bottom-16 flex items-center justify-center opacity-50">
            <HeroCustomSprite
              appearance={playerAppearance}
              dir8={previewDir}
              isMoving={false}
              heldBags={heroHeldBags}
              size={240}
              applyWorldLighting={false}
              gameMinutes={gameMinutes}
              season={season}
            />
          </div>

          <div className="relative z-10 space-y-3.5">
            {/* View direction & swap hands strip */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex border border-[#323a46] bg-[#0e1116]">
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
                    className={`px-2 py-1 text-[12px] cursor-pointer whitespace-nowrap ${
                      previewDir === opt.id
                        ? 'bg-[#d9dce0] text-[#101317] font-bold'
                        : 'text-[#9aa4b2] hover:text-white'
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
                  className="px-2 py-1 bg-[#161a21]/92 hover:bg-[#232934] border border-[#394250] text-[12px] text-[#dce2ea] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  title="Kezek felcserélése"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" /> Csere
                </button>
              )}
            </div>

            {/* Compact icon-first paper-doll grid (details on hover!) */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div
                onMouseEnter={(e) =>
                  showGearPreview(e, {
                    gearTitle: HAT_LABELS[playerAppearance.hatStyle] || 'Üres',
                    gearSubtitle: 'Fejfedő',
                    gearDesc: 'A karaktered megjelenése. Később külön ruhaként is cserélhető lesz.',
                    gearIcon: 'hat'
                  })
                }
                onMouseMove={movePreview}
                onMouseLeave={clearPreview}
                className="relative bg-[#111419]/88 border border-[#38404d] hover:border-[#7c6a4a] px-2 py-2.5 min-h-[60px] flex items-center justify-center cursor-help"
              >
                <span className="absolute -top-2.5 left-1.5 px-1 bg-[#0b0d11] text-[12px] font-semibold text-[#9ea8b6] leading-none">
                  Fej
                </span>
                <span className="text-[12px] font-medium text-[#e7ebf0] truncate">
                  {HAT_LABELS[playerAppearance.hatStyle] || 'Üres'}
                </span>
              </div>

              <div
                onMouseEnter={(e) =>
                  showGearPreview(e, {
                    gearTitle: playerAppearance.hasGlasses ? 'Szemüveg' : 'Nincs szemüveg',
                    gearSubtitle: 'Szemüveg',
                    gearDesc: 'Optikai vagy napszemüveg kiegészítő a karakteredhez.',
                    gearIcon: 'glasses'
                  })
                }
                onMouseMove={movePreview}
                onMouseLeave={clearPreview}
                className="relative bg-[#111419]/88 border border-[#38404d] hover:border-[#7c6a4a] px-2 py-2.5 min-h-[60px] flex items-center justify-center gap-1.5 cursor-help"
              >
                <span className="absolute -top-2.5 left-1.5 px-1 bg-[#0b0d11] text-[12px] font-semibold text-[#9ea8b6] leading-none">
                  Szem
                </span>
                <Glasses className={`w-6 h-6 ${playerAppearance.hasGlasses ? 'text-[#e6c478]' : 'text-[#5b6472]'}`} />
              </div>

              <div
                onMouseEnter={(e) =>
                  showGearPreview(e, {
                    gearTitle: 'Kabát',
                    gearSubtitle: 'Felsőruházat',
                    gearDesc: 'A viselt felsőd színe és fazonja.',
                    gearIcon: 'jacket',
                    gearColor: playerAppearance.jacketColor
                  })
                }
                onMouseMove={movePreview}
                onMouseLeave={clearPreview}
                className="relative bg-[#111419]/88 border border-[#38404d] hover:border-[#7c6a4a] px-2 py-2.5 min-h-[60px] flex items-center justify-center gap-2 cursor-help"
              >
                <span className="absolute -top-2.5 left-1.5 px-1 bg-[#0b0d11] text-[12px] font-semibold text-[#9ea8b6] leading-none">
                  Felső
                </span>
                <Shirt className="w-6 h-6 shrink-0" style={{ color: playerAppearance.jacketColor }} />
              </div>

              <div
                onMouseEnter={(e) =>
                  showGearPreview(e, {
                    gearTitle: BOTTOM_LABELS[playerAppearance.bottomStyle || 'pants'] || 'Nadrág',
                    gearSubtitle: 'Alsóruházat',
                    gearDesc: 'A viselt nadrágod vagy szoknyád fazonja és színe.',
                    gearIcon: 'bottom',
                    gearColor: playerAppearance.pantsColor
                  })
                }
                onMouseMove={movePreview}
                onMouseLeave={clearPreview}
                className="relative bg-[#111419]/88 border border-[#38404d] hover:border-[#7c6a4a] px-2 py-2.5 min-h-[60px] flex items-center justify-center gap-2 cursor-help"
              >
                <span className="absolute -top-2.5 left-1.5 px-1 bg-[#0b0d11] text-[12px] font-semibold text-[#9ea8b6] leading-none">
                  Alsó
                </span>
                <span
                  className="w-6 h-6 border border-white/40 shrink-0"
                  style={{ backgroundColor: playerAppearance.pantsColor }}
                />
              </div>
            </div>

            {/* Backpack slot summary card */}
            <div
              onMouseEnter={(e) =>
                showGearPreview(e, {
                  gearTitle: BACKPACK_LABELS[playerAppearance.bagStyle || 'classic'],
                  gearSubtitle: `${gridCols}×${gridRows} rács · ${usedCells}/${totalCells} foglalt · ${formatWeightKg(backpackWeightG)}`,
                  gearDesc: 'Fő hátizsákod: itt maradnak a kulcstárgyak, csalik és az összegyűjtött cuccok.',
                  gearIcon: 'backpack'
                })
              }
              onMouseMove={movePreview}
              onMouseLeave={clearPreview}
              className="relative bg-[#111419]/92 border border-[#6e5f44] px-3 py-2.5 flex items-center gap-3 cursor-help"
            >
              <span className="absolute -top-2.5 left-2 px-1.5 bg-[#0b0d11] text-[12px] font-semibold text-[#aeb6c2] uppercase leading-none">
                Hátizsák
              </span>
              <div className="w-11 h-11 shrink-0 bg-[#171c23] border border-[#343c47] flex items-center justify-center text-[#e6c478]">
                <Backpack className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-[13px] font-semibold text-[#eef1f5] truncate">
                  {BACKPACK_LABELS[playerAppearance.bagStyle || 'classic']}
                </div>
                <div className="h-1.5 w-full bg-[#090a0c] overflow-hidden">
                  <div
                    className={`h-full ${
                      usedCells / totalCells >= 0.9
                        ? 'bg-rose-500'
                        : usedCells / totalCells >= 0.7
                        ? 'bg-amber-400'
                        : 'bg-sky-400'
                    }`}
                    style={{ width: `${Math.min(100, Math.round((usedCells / totalCells) * 100))}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Dual Hand Bag Slots */}
            <div className="space-y-3 pt-1">
              {renderHandEquipSlot('right')}
              {renderHandEquipSlot('left')}
            </div>
          </div>

          {/* Bottom vital status row */}
          <div className="relative z-10 flex items-center justify-between gap-2 pt-2.5 border-t border-[#262d37] font-mono-num text-[13px]">
            <div className="flex items-center gap-1 text-[#eef1f5]" title="Összsúly">
              <Weight className="w-3.5 h-3.5 text-[#aeb6c2] shrink-0" />
              <strong>{(totalWeightG / 1000).toFixed(2).replace('.', ',')}</strong>
              <span className="text-[12px] text-[#8f99a8]">kg</span>
            </div>
            <div className="flex items-center gap-1 text-emerald-300" title="Forint">
              <Coins className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <strong>{forint}</strong>
              <span className="text-[12px] text-[#8f99a8]">Ft</span>
            </div>
            <div className="flex items-center gap-1 text-sky-300" title="Visszaváltható palackok">
              <Package className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <strong>{repontCount}</strong>
            </div>
          </div>
        </aside>

        {/* ============ COLUMN 2: MIDDLE — FIXED ICON-ONLY TETRIS CONTAINERS ============ */}
        <section className="bg-[#0a0c10] border-b lg:border-b-0 lg:border-r border-[#272e38] p-3 space-y-3 overflow-y-auto max-h-[780px] min-w-0">
          {/* 1) HÁTIZSÁK */}
          <div className="bg-[#12151a] border border-[#2a313c]">
            <TarkovSectionHeader
              title="HÁTIZSÁK"
              meta={`${gridCols}×${gridRows} · ${usedCells}/${totalCells} · ${formatWeightKg(backpackWeightG)}`}
              open={openBackpack}
              onToggle={() => setOpenBackpack((v) => !v)}
            />
            {openBackpack && (
              <div className="p-3 flex flex-wrap items-start gap-3">
                {/* Icon-only backpack badge (full info on hover) */}
                <div
                  onMouseEnter={(e) =>
                    showGearPreview(e, {
                      gearTitle: BACKPACK_LABELS[playerAppearance.bagStyle || 'classic'],
                      gearSubtitle: `${gridCols}×${gridRows} rács · ${usedCells}/${totalCells} · ${formatWeightKg(backpackWeightG)}`,
                      gearDesc: 'A fő hátizsákod rácsa. Mutass bármelyik ikonra a részletes adatokhoz.',
                      gearIcon: 'backpack'
                    })
                  }
                  onMouseMove={movePreview}
                  onMouseLeave={clearPreview}
                  className="w-[72px] shrink-0 bg-[#171c23] border border-[#6e5f44] p-2 flex flex-col items-center justify-center gap-2 cursor-help"
                >
                  <Backpack className="w-10 h-10 text-[#e6c478]" />
                  <div className="w-full h-1.5 bg-[#090b0e] overflow-hidden">
                    <div
                      className={`h-full ${
                        usedCells / totalCells >= 0.9
                          ? 'bg-rose-500'
                          : usedCells / totalCells >= 0.7
                          ? 'bg-amber-400'
                          : 'bg-sky-400'
                      }`}
                      style={{ width: `${Math.min(100, Math.round((usedCells / totalCells) * 100))}%` }}
                    />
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

          {/* 2) JOBB KÉZI SZATYOR */}
          {rightHandBag &&
            renderHandBagSection('right', rightHandBag, openRightBag, setOpenRightBag)}

          {/* 3) BAL KÉZI SZATYOR */}
          {leftHandBag &&
            renderHandBagSection('left', leftHandBag, openLeftBag, setOpenLeftBag)}

          {/* Overflow tray (icon-only!) */}
          {pendingLoot.length > 0 && (
            <div className="bg-[#1b1610] border border-[#7c5a2a] p-3 space-y-2">
              <div className="text-[12px] font-bold text-[#e6c478] uppercase tracking-wider">
                Kézben váró cuccok ({pendingLoot.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {pendingLoot.map((entry) => {
                  const spec = getItemTetrisSpec(entry.itemId);
                  return (
                    <button
                      key={entry.uid}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData(
                          'application/x-csovimon-item',
                          JSON.stringify({ uid: entry.uid, itemId: entry.itemId, qty: entry.qty })
                        );
                        setHoverPreview(null);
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
                      onClick={() =>
                        quickMoveItem(
                          { ...entry, rotated: false },
                          'pending',
                          'backpack'
                        )
                      }
                      onMouseEnter={(e) =>
                        showItemPreview(e, {
                          itemId: entry.itemId,
                          qty: entry.qty,
                          rotated: false,
                          revealed: true,
                          source: 'pending'
                        })
                      }
                      onMouseMove={movePreview}
                      onMouseLeave={clearPreview}
                      style={{ backgroundColor: spec.bgTint, borderColor: spec.borderTint }}
                      className="relative w-12 h-12 border flex items-center justify-center cursor-grab hover:brightness-110"
                      aria-label={spec.label}
                    >
                      <BaitItemSprite itemId={entry.itemId} size={34} />
                      {entry.qty > 1 && (
                        <span className="pointer-events-none absolute bottom-0.5 right-0.5 px-1 bg-[#090b0f]/92 border border-[#4c422c] text-[12px] font-mono-num font-bold text-[#f4d27c] leading-none">
                          {entry.qty}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!rightHandBag && !leftHandBag && (
            <div className="bg-[#12151a] border border-dashed border-[#363e4a] p-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#9aa4b2]">
              <span>Nincs szatyor a kezedben. A Trafikból vehetsz extra tárolót!</span>
              <button
                type="button"
                onClick={onOpenShop}
                className="px-3 py-1 bg-[#222832] hover:bg-[#303846] border border-[#485261] text-[12px] font-medium text-[#e6c478] shrink-0 cursor-pointer whitespace-nowrap"
              >
                Trafik →
              </button>
            </div>
          )}
        </section>

        {/* ============ COLUMN 3: RIGHT — LOOT CONTAINER / FÖLD ============ */}
        <section className="bg-[#0e1116] flex flex-col justify-between min-w-0">
          <div>
            <TarkovSectionHeader
              title={activeLootContainer ? activeLootContainer.title : 'FÖLD'}
              meta={
                activeLootContainer
                  ? `${activeLootContainer.items.length} db`
                  : undefined
              }
              rightSlot={
                unrevealedItems.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setSearchAllActive((v) => !v)}
                    className="px-2.5 py-1 bg-[#d8b467] hover:bg-[#ecd18d] text-[#101317] font-bold text-[12px] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {searchAllActive ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Átnézés
                      </>
                    ) : (
                      <>
                        <Search className="w-3.5 h-3.5" /> Átnéz mind
                      </>
                    )}
                  </button>
                ) : null
              }
            />

            {activeLootContainer?.subtitle && (
              <div className="px-3 py-1.5 bg-[#12161c] border-b border-[#262d37] text-[12px] text-[#9aa4b2] flex items-center gap-1.5 min-w-0">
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
                cellPx: LOOT_CELL_PX,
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

          {/* Bottom Inspector & Action Bar (for clicked/selected items) */}
          <div className="border-t border-[#2a313c] bg-[#12161c] p-3 min-h-[112px] flex flex-col justify-between gap-2.5">
            {selectedDetails ? (() => {
              const isCash = selectedDetails.itemId === 'cash_forint';
              const spec = getItemTetrisSpec(selectedDetails.itemId);
              const dims = getItemDims(selectedDetails.itemId, selectedDetails.rotated);
              const protectedFlag = isProtectedItem(selectedDetails.itemId);
              return (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-11 h-11 border flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: isCash ? 'rgba(6,78,59,0.52)' : spec.bgTint,
                          borderColor: isCash ? 'rgba(52,211,153,0.75)' : spec.borderTint
                        }}
                      >
                        {isCash ? (
                          <Banknote className="w-6 h-6 text-emerald-300" />
                        ) : (
                          <BaitItemSprite itemId={selectedDetails.itemId} size={34} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[14px] font-bold text-white truncate">
                          {isCash
                            ? `${selectedDetails.cashAmount} Ft készpénz`
                            : `${spec.label}${selectedDetails.qty > 1 ? ` ×${selectedDetails.qty}` : ''}`}
                        </div>
                        <div className="text-[12px] font-mono-num text-[#9aa4b2]">
                          {isCash
                            ? 'Készpénz'
                            : `${dims.w}×${dims.h} · ${formatWeightKg(getEntryWeightG(selectedDetails.itemId, selectedDetails.qty))}`}
                        </div>
                      </div>
                    </div>
                    {!isCash && spec.w !== spec.h && (
                      <button
                        type="button"
                        onClick={rotateSelected}
                        className="px-2.5 py-1.5 bg-[#1e232b] hover:bg-[#2b323e] border border-[#3e4756] text-[12px] font-semibold text-[#e6c478] flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <RotateCw className="w-3.5 h-3.5" /> R
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {isCash && selectedDetails.source === 'container' ? (
                      <button
                        type="button"
                        onClick={() => quickMoveItem(selectedDetails, 'container', 'backpack')}
                        className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-[#0b0d10] font-bold text-[12px] cursor-pointer whitespace-nowrap"
                      >
                        Zsebre tesz (+{selectedDetails.cashAmount} Ft)
                      </button>
                    ) : isBagItemId(selectedDetails.itemId) &&
                      selectedDetails.source !== 'right_bag' &&
                      selectedDetails.source !== 'left_bag' ? (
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
                          className="px-2.5 py-1.5 bg-[#d8b467] hover:bg-[#ecd18d] text-[#101317] font-bold text-[12px] cursor-pointer whitespace-nowrap"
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
                          className="px-2.5 py-1.5 bg-[#a8b6c7] hover:bg-white text-[#101317] font-bold text-[12px] cursor-pointer whitespace-nowrap"
                        >
                          Bal kézbe
                        </button>
                        {selectedDetails.source === 'container' && (
                          <button
                            type="button"
                            onClick={() => quickMoveItem(selectedDetails, 'container', 'backpack')}
                            className="px-2.5 py-1.5 bg-[#252b35] hover:bg-[#333b48] text-white text-[12px] font-medium cursor-pointer whitespace-nowrap"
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
                            className="px-2.5 py-1.5 bg-[#252b35] hover:bg-[#343c49] border border-[#424b59] text-[12px] text-white font-semibold cursor-pointer whitespace-nowrap"
                          >
                            Táskába
                          </button>
                        )}
                        {rightHandBag &&
                          selectedDetails.source !== 'right_bag' &&
                          !protectedFlag && (
                            <button
                              type="button"
                              onClick={() =>
                                quickMoveItem(selectedDetails, selectedDetails.source, 'right_bag')
                              }
                              className="px-2.5 py-1.5 bg-[#d8b467] hover:bg-[#ecd18d] text-[#101317] font-bold text-[12px] cursor-pointer whitespace-nowrap"
                            >
                              Jobb szatyorba
                            </button>
                          )}
                        {leftHandBag &&
                          selectedDetails.source !== 'left_bag' &&
                          !protectedFlag && (
                            <button
                              type="button"
                              onClick={() =>
                                quickMoveItem(selectedDetails, selectedDetails.source, 'left_bag')
                              }
                              className="px-2.5 py-1.5 bg-[#a8b6c7] hover:bg-white text-[#101317] font-bold text-[12px] cursor-pointer whitespace-nowrap"
                            >
                              Bal szatyorba
                            </button>
                          )}
                      </>
                    )}
                    {selectedDetails.source !== 'container' && !protectedFlag && (
                      <button
                        type="button"
                        onClick={() =>
                          quickMoveItem(selectedDetails, selectedDetails.source, 'container')
                        }
                        className="ml-auto px-2.5 py-1.5 bg-[#2a1818] hover:bg-[#3d2121] border border-[#613434] text-rose-200 text-[12px] font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        title="Letesz a földre"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Földre
                      </button>
                    )}
                  </div>
                </>
              );
            })() : (
              <div className="my-auto text-[13px] text-[#8d98a8] leading-snug">
                {unrevealedItems.length > 0
                  ? 'Mutass rá bármelyik ikonra a részletekért, vagy kattints a ? mezőkre az átnézéshez.'
                  : 'Mutass rá bármelyik ikonra a nagy előnézetért, kattints a műveletekhez.'}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Large Floating Hover Preview Card */}
      {hoverPreview && !dragging && <HoverPreviewCard data={hoverPreview} />}
    </div>
  );
};
