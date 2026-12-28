import React, { useState } from 'react';
import { ITEMS, SHOP_ITEM_ORDER } from '../data/items';
import { ItemCategory } from '../types/game';
import { soundFx } from '../utils/sound';
import { BaitItemSprite } from './PixelSprites';

interface TrafikShopViewProps {
  forint: number;
  inventory: Record<string, number>;
  onBuyItem: (itemId: string, quantity: number) => void;
}

export const TrafikShopView: React.FC<TrafikShopViewProps> = ({
  forint,
  inventory,
  onBuyItem
}) => {
  const [filter, setFilter] = useState<'all' | ItemCategory>('all');

  const itemsToDisplay = SHOP_ITEM_ORDER.map((id) => ITEMS[id]).filter(
    (item) => item && (filter === 'all' || item.category === filter)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="font-pixel text-xl sm:text-2xl text-amber-300">
            Nemzeti Dohánybolt &amp; Italdiszkont
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Nyitvatartás: 06:00–12:00, 13:00–19:00 (ebédszünet: 12:00–13:00) · Felvásárlás nincs (eladni a 4-es garázs éjszakai zacisánál tudsz!).
          </p>
        </div>

        <div className="font-mono-num text-base font-bold text-amber-300">
          Egyenleged: {forint.toLocaleString('hu-HU')} Ft
        </div>
      </div>

      {/* Interactive Filter Segmented Controls */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#18202c] border border-slate-700">
        {(
          [
            ['all', 'Összes Áru'],
            ['bag', 'Szatyrok'],
            ['capture', 'Befogó Csalik (Alkohol & Cigi)'],
            ['heal', 'Gyógyító Hungarikumok'],
            ['charm', 'Szerencse Sorsjegy']
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              soundFx.playSelect();
              setFilter(key);
            }}
            className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              filter === key
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Shop Catalog */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {itemsToDisplay.map((item) => {
          const owned = inventory[item.id] || 0;
          const isCharmOwned = item.category === 'charm' && owned >= 1;
          const canAfford1 = forint >= item.price && !isCharmOwned;
          const canAfford5 =
            item.category !== 'charm' && forint >= item.price * 5;

          return (
            <div
              key={item.id}
              className="bg-[#18202c] border-2 border-slate-700 p-4 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 bg-[#12171f] border border-slate-800 shrink-0">
                  <BaitItemSprite itemId={item.id} size={44} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-slate-400">
                    {item.id === 'term_menta'
                      ? 'Természet Menta (Nature)'
                      : item.category === 'bag'
                      ? `Szatyor · ${item.id === 'szatyor_vaszon' ? '5×4' : item.id === 'szatyor_eros' ? '4×3' : '3×3'} rács · Max ${((item.bagMaxWeightG ?? 1450) / 1000).toFixed(2).replace('.', ',')} kg`
                      : item.category === 'capture'
                      ? item.guaranteedCatch
                        ? 'Befogó Csali · 100% Garantált'
                        : `Befogó Csali · ${item.catchMultiplier}x esély`
                      : item.category === 'heal'
                      ? 'Gyógyító Hungarikum'
                      : 'Állandó Shiny Talizmán'}
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono-num text-slate-200">
                      Nálad: {owned} db
                    </span>
                  </div>
                  <h3 className="font-pixel text-base text-white mt-0.5">
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="font-mono-num text-sm font-bold text-amber-300">
                  {item.price.toLocaleString('hu-HU')} Ft
                </span>

                <div className="flex items-center gap-2">
                  {isCharmOwned ? (
                    <span className="text-xs font-semibold text-emerald-400">
                      Aktív a szatyorban ★
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={!canAfford1}
                        onClick={() => onBuyItem(item.id, 1)}
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-35 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        Vásárlás (1 db)
                      </button>
                      {item.category !== 'charm' && (
                        <button
                          type="button"
                          disabled={!canAfford5}
                          onClick={() => onBuyItem(item.id, 5)}
                          className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-slate-200 border border-slate-600 text-xs font-mono-num transition-colors whitespace-nowrap"
                        >
                          5 db
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
