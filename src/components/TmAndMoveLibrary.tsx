import React, { useMemo, useState } from 'react';
import { CREATURES } from '../data/creatures';
import { KANTO_MOVES } from '../data/kantoMoves.generated';
import { getMoveEffectTags } from '../data/moves';
import { TM_CATALOG } from '../data/tmCatalog.generated';
import { ALL_TYPES, TYPE_META } from '../data/types';
import { CreatureType, MoveCategory } from '../types/game';
import { soundFx } from '../utils/sound';
import { TypeBadge } from './TypeBadge';

interface TmAndMoveLibraryProps {
  onSelectSpecies?: (speciesId: string) => void;
}

const ALL_MOVES_SORTED = Object.values(KANTO_MOVES).sort((a, b) =>
  a.name.localeCompare(b.name, 'hu')
);

const PAGE_STEP = 60;

export const TmAndMoveLibrary: React.FC<TmAndMoveLibraryProps> = ({ onSelectSpecies }) => {
  const [subTab, setSubTab] = useState<'tms' | 'moves'>('tms');
  const [search, setSearch] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<CreatureType | 'ALL'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<MoveCategory | 'ALL'>('ALL');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_STEP);

  const filteredTms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TM_CATALOG.filter((entry) => {
      const mv = KANTO_MOVES[entry.moveId];
      if (!mv) return false;
      if (typeFilter !== 'ALL' && mv.type !== typeFilter) return false;
      if (categoryFilter !== 'ALL' && mv.category !== categoryFilter) return false;
      if (q) {
        const hit =
          entry.code.toLowerCase().includes(q) ||
          mv.name.toLowerCase().includes(q) ||
          mv.description.toLowerCase().includes(q) ||
          TYPE_META[mv.type].label.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [search, typeFilter, categoryFilter]);

  const filteredMoves = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_MOVES_SORTED.filter((mv) => {
      if (typeFilter !== 'ALL' && mv.type !== typeFilter) return false;
      if (categoryFilter !== 'ALL' && mv.category !== categoryFilter) return false;
      if (q) {
        const hit =
          mv.name.toLowerCase().includes(q) ||
          mv.description.toLowerCase().includes(q) ||
          TYPE_META[mv.type].label.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [search, typeFilter, categoryFilter]);

  const totalCount = subTab === 'tms' ? filteredTms.length : filteredMoves.length;
  const shownTms = filteredTms.slice(0, visibleLimit);
  const shownMoves = filteredMoves.slice(0, visibleLimit);

  const categoryLabel = (cat?: MoveCategory) =>
    cat === 'status' ? 'Státusz' : cat === 'special' ? 'Spec.' : 'Fiz.';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#18202c] border border-slate-700">
          <button
            type="button"
            onClick={() => {
              soundFx.playSelect();
              setSubTab('tms');
              setVisibleLimit(PAGE_STEP);
            }}
            className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'tms'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            TM / HM / TR Katalógus ({TM_CATALOG.length})
          </button>
          <button
            type="button"
            onClick={() => {
              soundFx.playSelect();
              setSubTab('moves');
              setVisibleLimit(PAGE_STEP);
            }}
            className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'moves'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Összes Mozdulat ({ALL_MOVES_SORTED.length})
          </button>
        </div>

        <div className="text-xs font-mono-num text-slate-400">
          Találat: <span className="text-amber-300 font-bold">{totalCount}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setVisibleLimit(PAGE_STEP);
          }}
          placeholder="Keresés TM kód (pl. TM01), név vagy leírás alapján..."
          className="flex-1 min-w-[220px] px-3 py-2 bg-[#12171f] border border-slate-700 focus:border-amber-400 focus:outline-none text-xs sm:text-sm text-white placeholder-slate-500"
        />

        <select
          value={typeFilter}
          onChange={(e) => {
            soundFx.playSelect();
            setTypeFilter(e.target.value as CreatureType | 'ALL');
            setVisibleLimit(PAGE_STEP);
          }}
          aria-label="Szűrés típus szerint"
          className="px-3 py-2 bg-[#12171f] border border-slate-700 focus:border-amber-400 focus:outline-none text-xs sm:text-sm text-slate-200"
        >
          <option value="ALL">Minden típus (18)</option>
          {ALL_TYPES.map((t) => (
            <option key={t} value={t}>
              {TYPE_META[t].label}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => {
            soundFx.playSelect();
            setCategoryFilter(e.target.value as MoveCategory | 'ALL');
            setVisibleLimit(PAGE_STEP);
          }}
          aria-label="Szűrés kategória szerint"
          className="px-3 py-2 bg-[#12171f] border border-slate-700 focus:border-amber-400 focus:outline-none text-xs sm:text-sm text-slate-200"
        >
          <option value="ALL">Minden kategória</option>
          <option value="physical">Fizikai</option>
          <option value="special">Speciális</option>
          <option value="status">Státusz</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[70vh] overflow-y-auto pr-1">
        {subTab === 'tms'
          ? shownTms.map((entry) => {
              const mv = KANTO_MOVES[entry.moveId];
              if (!mv) return null;
              const tags = getMoveEffectTags(mv);
              const rowKey = `${entry.code}-${entry.moveId}`;
              const isExpanded = expandedKey === rowKey;
              return (
                <div
                  key={rowKey}
                  className="bg-[#18202c] border border-slate-700 p-3 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center flex-wrap gap-1.5 min-w-0">
                      <span className="px-1.5 py-0.5 bg-sky-900/60 border border-sky-500/50 text-sky-200 font-mono-num text-[10px] font-bold shrink-0">
                        {entry.code}
                      </span>
                      <TypeBadge type={mv.type} size="xs" short />
                      <span className="font-semibold text-sm text-white truncate">{mv.name}</span>
                    </div>
                    <span className="font-mono-num text-[11px] text-slate-300 whitespace-nowrap shrink-0">
                      {categoryLabel(mv.category)} · {mv.power > 0 ? mv.power : '—'} / {mv.accuracy}% · PP {mv.maxPp}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-snug">{mv.description}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
                    <span className="text-purple-300">
                      {tags.length > 0 ? tags.join(' · ') : 'Tiszta támadás'}
                    </span>
                    {entry.learners.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          soundFx.playSelect();
                          setExpandedKey(isExpanded ? null : rowKey);
                        }}
                        className="text-amber-300 hover:text-amber-200 font-semibold underline underline-offset-2"
                      >
                        {isExpanded
                          ? 'Tanulók elrejtése'
                          : `Tanulhatja: ${entry.learners.length} faj`}
                      </button>
                    ) : (
                      <span className="text-slate-500">Kanto #1–#150 nem tanulja</span>
                    )}
                  </div>

                  {isExpanded && entry.learners.length > 0 && (
                    <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-1">
                      {entry.learners.map((cid) => {
                        const sp = CREATURES[cid];
                        if (!sp) return null;
                        return (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => {
                              soundFx.playSelect();
                              onSelectSpecies?.(cid);
                            }}
                            className="px-2 py-0.5 bg-[#12171f] hover:bg-slate-800 border border-slate-700 hover:border-amber-400 text-[10px] text-slate-200 transition-colors"
                          >
                            #{String(sp.dexNumber).padStart(3, '0')} {sp.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          : shownMoves.map((mv) => {
              const tags = getMoveEffectTags(mv);
              return (
                <div
                  key={mv.id}
                  className="bg-[#18202c] border border-slate-700 p-3 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center flex-wrap gap-1.5 min-w-0">
                      <TypeBadge type={mv.type} size="xs" short />
                      <span className="font-semibold text-sm text-white truncate">{mv.name}</span>
                    </div>
                    <span className="font-mono-num text-[11px] text-slate-300 whitespace-nowrap shrink-0">
                      {categoryLabel(mv.category)} · {mv.power > 0 ? mv.power : '—'} / {mv.accuracy}% · PP {mv.maxPp}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-snug">{mv.description}</p>
                  {tags.length > 0 && (
                    <div className="text-[11px] text-purple-300">{tags.join(' · ')}</div>
                  )}
                </div>
              );
            })}
      </div>

      {totalCount > visibleLimit && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setVisibleLimit((v) => v + PAGE_STEP)}
            className="px-4 py-2 bg-[#18202c] hover:bg-[#222c3c] border border-amber-500/60 text-amber-300 text-xs font-semibold transition-colors"
          >
            Mutass többet ({totalCount - visibleLimit} további találat)
          </button>
        </div>
      )}
    </div>
  );
};
