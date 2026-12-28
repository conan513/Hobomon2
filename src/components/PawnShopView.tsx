import React from 'react';
import { X } from 'lucide-react';
import { ITEMS } from '../data/items';
import { ITEM_TETRIS_SPECS } from '../utils/inventoryTetris';
import { soundFx } from '../utils/sound';
import { BaitItemSprite } from './PixelSprites';

interface PawnShopViewProps {
  forint: number;
  inventory: Record<string, number>;
  onSellItem: (itemId: string, quantity: number, unitPrice: number) => void;
  onClose: () => void;
}

/** Sneaky under-market pawnshop price (~40% rounded to 5 Ft; 25 Ft for 50 Ft deposit bottles). */
export function getPawnSellPrice(itemId: string): number {
  if (itemId === 'bottle_pet' || itemId === 'bottle_alu' || itemId === 'bottle_glass') {
    return 25;
  }
  const item = ITEMS[itemId];
  if (item && item.price > 0) {
    return Math.max(5, Math.floor((item.price * 0.4) / 5) * 5);
  }
  return 15;
}

export function getPawnItemName(itemId: string): string {
  return ITEMS[itemId]?.shortName || ITEMS[itemId]?.name || ITEM_TETRIS_SPECS[itemId]?.label || itemId;
}

function getItemLabel(itemId: string): { name: string; sub: string } {
  const item = ITEMS[itemId];
  if (item) {
    return {
      name: item.name,
      sub: `Bolti ár: ${item.price.toLocaleString('hu-HU')} Ft`
    };
  }
  const spec = ITEM_TETRIS_SPECS[itemId];
  if (spec) {
    return {
      name: spec.label,
      sub: spec.isBottle ? 'REpont díj: 50 Ft' : 'Talált tárgy'
    };
  }
  return { name: itemId, sub: 'Vegyes áru' };
}

export const PawnShopView: React.FC<PawnShopViewProps> = ({
  forint,
  inventory,
  onSellItem,
  onClose
}) => {
  const entries = Object.entries(inventory)
    .filter(([itemId, qty]) => qty > 0 && ITEMS[itemId]?.category !== 'key')
    .sort(([aId], [bId]) => getPawnSellPrice(bId) - getPawnSellPrice(aId));

  return (
    <div
      className="fixed inset-0 z-[1500] bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[86vh] flex flex-col bg-[#111419] border-2 border-amber-500/60 shadow-[0_20px_60px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-800 bg-[#171b22]">
          <div>
            <h2 className="font-pixel text-lg sm:text-xl text-amber-300">
              Éjszakai Zacis · 4-es garázs
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Gyula mindent átvesz kérdezés nélkül, de csak áron alul (~40%) · Nyitvatartás: 22:00–05:00
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono-num text-sm sm:text-base font-bold text-amber-300">
              {forint.toLocaleString('hu-HU')} Ft
            </span>
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                onClose();
              }}
              aria-label="Bezárás"
              className="p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Item list */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {entries.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              „Üres a szatyrod, tesó. Hozz bármit — palackot, cigit, piát, kacatot — és kp-ban kifizetem.”
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {entries.map(([itemId, qty]) => {
                const unitPrice = getPawnSellPrice(itemId);
                const { name, sub } = getItemLabel(itemId);
                const totalPrice = unitPrice * qty;
                return (
                  <div
                    key={itemId}
                    className="bg-[#181e28] border border-slate-700/90 p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 bg-[#10141b] border border-slate-800 shrink-0">
                        <BaitItemSprite itemId={itemId} size={36} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-pixel text-xs sm:text-sm text-white truncate">
                          {name}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Nálad: <span className="font-mono-num text-slate-200">{qty} db</span>
                          <span aria-hidden="true"> · </span>
                          {sub}
                        </div>
                        <div className="font-mono-num text-xs font-bold text-amber-300 mt-0.5">
                          Kifizetés: {unitPrice.toLocaleString('hu-HU')} Ft / db
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSellItem(itemId, 1, unitPrice)}
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-slate-950 text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Elad 1 db
                      </button>
                      {qty > 1 && (
                        <button
                          type="button"
                          onClick={() => onSellItem(itemId, qty, unitPrice)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-200 text-[11px] font-mono-num transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Mind ({totalPrice.toLocaleString('hu-HU')} Ft)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-[#151920] flex items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500">
            Vigyázz: 05:00-kor Gyula bezár és kirak a garázs elé!
          </p>
          <button
            type="button"
            onClick={() => {
              soundFx.playSelect();
              onClose();
            }}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            Vissza a garázsba
          </button>
        </div>
      </div>
    </div>
  );
};
