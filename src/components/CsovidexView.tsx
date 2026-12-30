import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, X } from 'lucide-react';
import { getAbility } from '../data/abilities';
import { CREATURE_LIST, CREATURES } from '../data/creatures';
import { STARTER_ONLY_IDS, getSpeciesHabitats } from '../data/kantoRoutes';
import { getSpeciesLearnset } from '../data/learnsets';
import { MOVES, getMoveEffectTags } from '../data/moves';
import {
  TCG_RARITY_META,
  TCG_RARITY_ORDER,
  getEffectiveTcgRarity,
  getTcgRarityMeta
} from '../data/tcgRarity';
import { ALL_TYPES, TYPE_META, getDefensiveMatchups } from '../data/types';
import { CreatureSpecies, CreatureType, CsovidexRecord, TcgRarityId } from '../types/game';
import { soundFx } from '../utils/sound';
import { CsovimonTcgCard } from './CsovimonTcgCard';
import { CreatureSprite } from './PixelSprites';
import { RarityBadge, RaritySymbol } from './RarityBadge';
import { BaseStatsTable } from './StatsBreakdownPanel';
import { TmAndMoveLibrary } from './TmAndMoveLibrary';
import { DualTypeBadges, TypeBadge } from './TypeBadge';

interface CsovidexViewProps {
  csovidex: Record<string, CsovidexRecord>;
}

type FilterMode = 'all' | 'caught' | 'missing' | 'chain3' | 'chain2' | 'chain1' | 'cryptids' | 'shiny';

const CARDS_PER_PAGE = 9;
const CARDS_PER_SPREAD = CARDS_PER_PAGE * 2; // 18 cards (two 3x3 pages)

function getEvolutionChain(species: CreatureSpecies): CreatureSpecies[] {
  let root: CreatureSpecies = species;
  const visitedBack = new Set<string>([root.id]);
  while (root.evolvesFrom && CREATURES[root.evolvesFrom] && !visitedBack.has(root.evolvesFrom)) {
    root = CREATURES[root.evolvesFrom];
    visitedBack.add(root.id);
  }
  const chain: CreatureSpecies[] = [root];
  const visitedFwd = new Set<string>([root.id]);
  let curr: CreatureSpecies = root;
  while (curr.evolvesTo && CREATURES[curr.evolvesTo] && !visitedFwd.has(curr.evolvesTo)) {
    curr = CREATURES[curr.evolvesTo];
    chain.push(curr);
    visitedFwd.add(curr.id);
  }
  return chain;
}

const BinderRing: React.FC = () => (
  <div className="relative flex flex-col items-center justify-center w-full py-2">
    {/* Metal D-ring */}
    <div
      className="relative w-8 h-12 rounded-full"
      style={{
        background:
          'linear-gradient(90deg, #5c6370 0%, #f1f5f9 36%, #94a3b8 62%, #3f4652 100%)',
        boxShadow:
          'inset 0 2px 3px rgba(255,255,255,0.6), 0 4px 10px rgba(0,0,0,0.75)',
        border: '1.5px solid #2b303a'
      }}
    >
      {/* Inner hole revealing spine leather */}
      <div
        className="absolute inset-x-[6px] inset-y-[9px] rounded-full bg-[#15110e]"
        style={{ boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.9)' }}
      />
    </div>
    {/* Left & right punch rivets */}
    <div className="flex items-center justify-between w-10 -mt-1 pointer-events-none">
      <span className="w-2 h-2 rounded-full bg-[#0a0d12] border border-slate-700" />
      <span className="w-2 h-2 rounded-full bg-[#0a0d12] border border-slate-700" />
    </div>
  </div>
);

export const CsovidexView: React.FC<CsovidexViewProps> = ({ csovidex }) => {
  const [viewMode, setViewMode] = useState<'dex' | 'library'>('dex');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [typeFilter, setTypeFilter] = useState<CreatureType | 'ALL'>('ALL');
  const [rarityFilter, setRarityFilter] = useState<TcgRarityId | 'ALL' | 'reverse'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewShiny, setPreviewShiny] = useState<boolean>(false);
  const [previewRarity, setPreviewRarity] = useState<TcgRarityId | 'caught'>('caught');
  const [previewReverseHolo, setPreviewReverseHolo] = useState<boolean>(false);
  const [spreadIndex, setSpreadIndex] = useState<number>(0);
  const [pageTurnDir, setPageTurnDir] = useState<'next' | 'prev' | null>(null);
  const [pageTurnKey, setPageTurnKey] = useState<number>(0);

  // Lightbox inspect state when pulling a card out of its binder pocket
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [cardFlipped, setCardFlipped] = useState<boolean>(false);
  const [cardBackMode, setCardBackMode] = useState<'stats' | 'brand'>('stats');
  const [showTmMoves, setShowTmMoves] = useState<boolean>(false);
  const [revealUncaughtInBinder, setRevealUncaughtInBinder] = useState<boolean>(false);

  const totalSpecies = CREATURE_LIST.length;
  const totalCaught = useMemo(
    () => CREATURE_LIST.filter((c) => csovidex[c.id]?.caught).length,
    [csovidex]
  );
  const totalSeen = useMemo(
    () => CREATURE_LIST.filter((c) => csovidex[c.id]?.seen && !csovidex[c.id]?.caught).length,
    [csovidex]
  );
  const totalShinyCaught = useMemo(
    () => CREATURE_LIST.filter((c) => csovidex[c.id]?.shinyCaught).length,
    [csovidex]
  );
  const totalCryptids = useMemo(
    () => CREATURE_LIST.filter((c) => c.isLegendary).length,
    []
  );
  const completionPct = totalSpecies > 0 ? Math.round((totalCaught / totalSpecies) * 100) : 0;

  const chainLengthMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const sp of CREATURE_LIST) {
      map[sp.id] = getEvolutionChain(sp).length;
    }
    return map;
  }, []);

  const filteredSpecies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CREATURE_LIST.filter((sp) => {
      const rec = csovidex[sp.id];
      if (filterMode === 'caught' && !rec?.caught) return false;
      if (filterMode === 'missing' && rec?.caught) return false;
      if (filterMode === 'cryptids' && !sp.isLegendary) return false;
      if (filterMode === 'shiny' && !(rec?.shinyCaught || rec?.shinySeen)) return false;
      if (filterMode === 'chain3' && chainLengthMap[sp.id] !== 3) return false;
      if (filterMode === 'chain2' && chainLengthMap[sp.id] !== 2) return false;
      if (filterMode === 'chain1' && chainLengthMap[sp.id] !== 1) return false;

      if (typeFilter !== 'ALL' && sp.type !== typeFilter && sp.secondaryType !== typeFilter) {
        return false;
      }

      if (rarityFilter !== 'ALL') {
        if (rarityFilter === 'reverse') {
          if (!rec?.reverseHoloCaught) return false;
        } else {
          const count = rec?.raritiesCaught?.[rarityFilter] ?? 0;
          const legacyFallback =
            rec?.caught &&
            !rec.raritiesCaught &&
            getEffectiveTcgRarity(undefined, sp) === rarityFilter;
          if (count <= 0 && !legacyFallback) return false;
        }
      }

      if (q) {
        const dexStr = String(sp.dexNumber).padStart(3, '0');
        const matches =
          sp.name.toLowerCase().includes(q) ||
          sp.title.toLowerCase().includes(q) ||
          dexStr.includes(q) ||
          String(sp.dexNumber) === q ||
          sp.type.toLowerCase().includes(q) ||
          TYPE_META[sp.type].label.toLowerCase().includes(q) ||
          (sp.secondaryType &&
            (sp.secondaryType.toLowerCase().includes(q) ||
              TYPE_META[sp.secondaryType].label.toLowerCase().includes(q)));
        if (!matches) return false;
      }
      return true;
    });
  }, [csovidex, filterMode, typeFilter, rarityFilter, searchQuery, chainLengthMap]);

  const totalSpreads = Math.max(1, Math.ceil(filteredSpecies.length / CARDS_PER_SPREAD));
  const safeSpreadIndex = Math.min(spreadIndex, totalSpreads - 1);

  useEffect(() => {
    setSpreadIndex(0);
  }, [filterMode, typeFilter, rarityFilter, searchQuery]);

  const goToSpread = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(totalSpreads - 1, next));
      if (clamped === safeSpreadIndex) return;
      soundFx.playMenuMove();
      setPageTurnDir(clamped > safeSpreadIndex ? 'next' : 'prev');
      setPageTurnKey((k) => k + 1);
      setSpreadIndex(clamped);
    },
    [safeSpreadIndex, totalSpreads]
  );

  const spreadStart = safeSpreadIndex * CARDS_PER_SPREAD;
  const leftPageItems = filteredSpecies.slice(spreadStart, spreadStart + CARDS_PER_PAGE);
  const rightPageItems = filteredSpecies.slice(
    spreadStart + CARDS_PER_PAGE,
    spreadStart + CARDS_PER_SPREAD
  );

  const activeSpecies = inspectedId ? CREATURES[inspectedId] || null : null;
  const activeChain = useMemo(
    () => (activeSpecies ? getEvolutionChain(activeSpecies) : []),
    [activeSpecies]
  );
  const activeRecord = activeSpecies
    ? csovidex[activeSpecies.id] || {
        seen: false,
        caught: false,
        shinySeen: false,
        shinyCaught: false,
        countCaught: 0
      }
    : null;
  const resolveCardRarity = useCallback(
    (
      sp: CreatureSpecies,
      rec?: CsovidexRecord | null
    ): { rarity: TcgRarityId; isReverseHolo: boolean } => {
      if (previewRarity === 'caught') {
        const caughtRarity: TcgRarityId =
          rec?.highestRarity || (sp.isLegendary ? 'rare' : 'common');
        const rh = Boolean(
          rec?.caught &&
            rec?.reverseHoloCaught &&
            getTcgRarityMeta(caughtRarity).canReverseHolo
        );
        return { rarity: caughtRarity, isReverseHolo: rh };
      }
      const rh = Boolean(
        previewReverseHolo && getTcgRarityMeta(previewRarity).canReverseHolo
      );
      return { rarity: previewRarity, isReverseHolo: rh };
    },
    [previewRarity, previewReverseHolo]
  );

  const activeResolvedRarity = activeSpecies
    ? resolveCardRarity(activeSpecies, activeRecord)
    : null;

  const defMatchups = activeSpecies
    ? getDefensiveMatchups(activeSpecies.type, activeSpecies.secondaryType)
    : null;

  const activeFilteredIdx = useMemo(
    () => (activeSpecies ? filteredSpecies.findIndex((s) => s.id === activeSpecies.id) : -1),
    [activeSpecies, filteredSpecies]
  );

  const openCard = useCallback((speciesId: string) => {
    soundFx.playSelect();
    setInspectedId(speciesId);
    setCardFlipped(false);
    setShowTmMoves(false);
  }, []);

  const stepInspectedCard = useCallback(
    (delta: number) => {
      const list = filteredSpecies.length > 0 ? filteredSpecies : CREATURE_LIST;
      const curIdx = activeSpecies ? list.findIndex((s) => s.id === activeSpecies.id) : 0;
      const baseIdx = curIdx >= 0 ? curIdx : 0;
      const nextIdx = (baseIdx + delta + list.length) % list.length;
      const nextSp = list[nextIdx];
      soundFx.playMenuMove();
      setInspectedId(nextSp.id);
      setCardFlipped(false);
      // Keep binder page synced with inspected card
      const targetSpread = Math.floor(nextIdx / CARDS_PER_SPREAD);
      if (targetSpread !== safeSpreadIndex) {
        setSpreadIndex(targetSpread);
      }
    },
    [activeSpecies, filteredSpecies, safeSpreadIndex]
  );

  // Keyboard navigation for binder spreads & inspected card modal
  useEffect(() => {
    if (viewMode !== 'dex') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (inspectedId) {
        if (e.key === 'Escape') {
          e.preventDefault();
          soundFx.playSelect();
          setInspectedId(null);
        } else if (e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          soundFx.playSelect();
          setCardFlipped((f) => !f);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepInspectedCard(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepInspectedCard(1);
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSpread(safeSpreadIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSpread(safeSpreadIndex + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, inspectedId, goToSpread, safeSpreadIndex, stepInspectedCard]);

  const renderPocketSlot = (
    sp: CreatureSpecies | undefined,
    slotKey: string,
    slotLabelNum?: number
  ) => {
    if (!sp) {
      return (
        <div
          key={slotKey}
          className="relative aspect-[63/88] w-full flex flex-col items-center justify-center overflow-hidden"
          style={{
            borderRadius: 7,
            background: 'rgba(10, 14, 20, 0.52)',
            border: '1.5px dashed rgba(148, 163, 184, 0.16)',
            boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.65)'
          }}
        >
          <span
            className="font-mono-num text-slate-600 font-semibold"
            style={{ fontSize: 10 }}
          >
            {slotLabelNum ? `#${String(slotLabelNum).padStart(3, '0')}` : '—'}
          </span>
          <div className="tcg-pocket-sheen absolute inset-0" />
        </div>
      );
    }

    const rec = csovidex[sp.id];
    const isCaught = Boolean(rec?.caught);
    const isSeen = Boolean(rec?.seen);
    const showRealCard = isCaught || isSeen || revealUncaughtInBinder;
    const resolved = resolveCardRarity(sp, rec);
    const showRarityChip =
      (isCaught || previewRarity !== 'caught') &&
      (resolved.rarity !== 'common' || resolved.isReverseHolo);

    return (
      <div
        key={sp.id}
        className="relative aspect-[63/88] w-full p-[3px] flex items-center justify-center group"
        style={{
          borderRadius: 8,
          background: 'rgba(12, 16, 24, 0.65)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.72)'
        }}
      >
        {showRealCard ? (
          <div className="relative w-full h-full">
            <CsovimonTcgCard
              species={sp}
              size="mini"
              isShiny={previewShiny}
              rarity={resolved.rarity}
              isReverseHolo={resolved.isReverseHolo}
              staticFrame
              caughtCount={rec?.countCaught}
              seenOnly={!isCaught && !revealUncaughtInBinder}
              selected={inspectedId === sp.id}
              onClick={() => openCard(sp.id)}
            />
            {/* Glossy plastic sleeve seam glare */}
            <div
              className="tcg-pocket-sheen absolute inset-0 rounded-[7px] opacity-65 group-hover:opacity-25 transition-opacity"
            />
            {showRarityChip && (
              <span
                className="pointer-events-none absolute -top-1 -left-1 px-1 py-0.5 rounded bg-[#0e131b]/92 border border-slate-700/90 shadow flex items-center"
              >
                <RaritySymbol
                  rarity={resolved.rarity}
                  isReverseHolo={resolved.isReverseHolo}
                  size="xs"
                />
              </span>
            )}
            {isCaught && rec?.shinyCaught && !previewShiny && (
              <span
                title="Shiny változat is megvan!"
                className="pointer-events-none absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 border border-[#141920] text-[#141920] font-bold flex items-center justify-center shadow"
                style={{ fontSize: 10, lineHeight: 1 }}
              >
                ★
              </span>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openCard(sp.id)}
            title={`#${String(sp.dexNumber).padStart(3, '0')} — Még nincs befogva (kattints a részletekhez)`}
            className="relative w-full h-full flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors hover:bg-slate-800/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            style={{
              borderRadius: 6,
              border: '1.5px dashed rgba(148, 163, 184, 0.28)',
              background:
                'radial-gradient(circle at 50% 42%, rgba(30, 41, 59, 0.45) 0%, rgba(10, 14, 22, 0.78) 72%)'
            }}
          >
            <span
              className="font-mono-num text-slate-500 group-hover:text-amber-300/90 font-bold transition-colors"
              style={{ fontSize: 11, lineHeight: 1 }}
            >
              #{String(sp.dexNumber).padStart(3, '0')}
            </span>
            <span
              aria-hidden="true"
              className="w-7 h-9 rounded border border-slate-700/70 bg-slate-900/50 flex items-center justify-center text-slate-600 group-hover:text-slate-400 font-comic-display font-extrabold"
              style={{ fontSize: 15 }}
            >
              ?
            </span>
            <span
              className="text-slate-500 group-hover:text-slate-300 transition-colors"
              style={{ fontSize: 9.5, lineHeight: 1 }}
            >
              Üres zseb
            </span>
            <div className="tcg-pocket-sheen absolute inset-0 rounded-[6px]" />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Binder Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-3.5 border-b border-slate-800">
        <div>
          <h2 className="font-comic-display font-extrabold text-2xl sm:text-3xl text-[#f5ecd6] leading-tight">
            Csövidex Gyűjtőalbum
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {totalSpecies} gyűjthető kártya 9 zsebes albumlapokon · kattints bármelyik zsebre a kétoldalas nagyításhoz.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-[#18202c] border border-slate-700">
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                setViewMode('dex');
              }}
              className={`min-h-[36px] px-3 py-1 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'dex'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Gyűjtőalbum ({totalSpecies})
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                setViewMode('library');
              }}
              className={`min-h-[36px] px-3 py-1 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'library'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              TM-ek &amp; Mozdulatok (920)
            </button>
          </div>

          <div className="flex flex-col items-end gap-1 min-w-[200px]">
            <div className="text-xs font-mono-num text-slate-300 whitespace-nowrap">
              Befogva: <span className="text-amber-300 font-bold">{totalCaught}/{totalSpecies}</span>
              <span aria-hidden="true"> · </span>
              Látott: <span className="text-sky-300 font-bold">{totalSeen}</span>
              <span aria-hidden="true"> · </span>
              ★ <span className="text-emerald-400 font-bold">{totalShinyCaught}</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {viewMode === 'library' ? (
        <TmAndMoveLibrary
          onSelectSpecies={(speciesId) => {
            setViewMode('dex');
            const idx = CREATURE_LIST.findIndex((c) => c.id === speciesId);
            if (idx >= 0) {
              setFilterMode('all');
              setTypeFilter('ALL');
              setRarityFilter('ALL');
              setSearchQuery('');
              setSpreadIndex(Math.floor(idx / CARDS_PER_SPREAD));
            }
            openCard(speciesId);
          }}
        />
      ) : (
        <>
          {/* Filter / Search / Sleeve Controls */}
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#18202c] border border-slate-700">
                {(
                  [
                    ['all', `Összes (${totalSpecies})`],
                    ['caught', `Befogott (${totalCaught})`],
                    ['missing', `Hiányzó (${totalSpecies - totalCaught})`],
                    ['chain3', '3 lépcsős'],
                    ['chain2', '2 lépcsős'],
                    ['chain1', 'Egyedülálló'],
                    ['cryptids', `Kriptidek (${totalCryptids})`],
                    ['shiny', '★ Shiny']
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setFilterMode(key);
                    }}
                    className={`min-h-[34px] px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filterMode === key
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setRevealUncaughtInBinder((v) => !v);
                  }}
                  className={`min-h-[36px] px-3 py-1 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                    revealUncaughtInBinder
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-[#18202c] border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  {revealUncaughtInBinder ? 'Hiányzók: látható' : 'Hiányzók: üres zseb'}
                </button>

                <div className="inline-flex items-center p-0.5 bg-[#12171f] border border-slate-700 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setPreviewShiny(false);
                    }}
                    className={`min-h-[32px] px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      !previewShiny
                        ? 'bg-slate-200 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Normál
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playShinySparkle();
                      setPreviewShiny(true);
                    }}
                    className={`min-h-[32px] px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      previewShiny
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    ★ Shiny
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Keresés név, #szám vagy típus alapján..."
                className="flex-1 min-w-[220px] px-3 py-2 bg-[#12171f] border border-slate-700 focus:border-amber-400 focus:outline-none text-xs sm:text-sm text-white placeholder-slate-500"
              />
              <select
                value={typeFilter}
                onChange={(e) => {
                  soundFx.playSelect();
                  setTypeFilter(e.target.value as CreatureType | 'ALL');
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
                value={rarityFilter}
                onChange={(e) => {
                  soundFx.playSelect();
                  setRarityFilter(e.target.value as TcgRarityId | 'ALL' | 'reverse');
                }}
                aria-label="Szűrés ritkaság szerint"
                className="px-3 py-2 bg-[#12171f] border border-slate-700 focus:border-amber-400 focus:outline-none text-xs sm:text-sm text-slate-200"
              >
                <option value="ALL">Minden ritkaság (8)</option>
                {TCG_RARITY_ORDER.map((r) => {
                  const m = TCG_RARITY_META[r];
                  return (
                    <option key={r} value={r}>
                      {m.symbol} {m.enName} ({m.huName})
                    </option>
                  );
                })}
                <option value="reverse">RH · Reverse Holo</option>
              </select>
              <div className="text-xs font-mono-num text-slate-400">
                Találat: <span className="text-amber-300 font-bold">{filteredSpecies.length}</span>
              </div>
            </div>

            {/* Rarity Preview Bar (apply any of the 8 S&V tiers + Reverse Holo procedurally) */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] font-semibold text-slate-400 mr-1">
                Ritkaság nézet:
              </span>
              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  setPreviewRarity('caught');
                }}
                className={`min-h-[28px] px-2 py-0.5 text-[11px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                  previewRarity === 'caught'
                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                    : 'bg-[#12171f] text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                Fogott legjobb
              </button>
              {TCG_RARITY_ORDER.map((r) => {
                const meta = TCG_RARITY_META[r];
                const active = previewRarity === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      if (meta.rank >= 4) {
                        soundFx.playShinySparkle();
                      } else {
                        soundFx.playSelect();
                      }
                      setPreviewRarity(r);
                      if (!meta.canReverseHolo) setPreviewReverseHolo(false);
                    }}
                    title={`${meta.enName} (${meta.huName}) — ${meta.description}`}
                    className={`min-h-[28px] px-2 py-0.5 inline-flex items-center gap-1 text-[11px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-amber-300 text-white'
                        : 'bg-[#12171f] border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                    style={active ? { background: meta.badgeBg } : undefined}
                  >
                    <RaritySymbol rarity={r} size="xs" />
                    <span>{meta.shortLabel}</span>
                  </button>
                );
              })}
              <button
                type="button"
                disabled={
                  previewRarity !== 'caught' &&
                  !getTcgRarityMeta(previewRarity).canReverseHolo
                }
                onClick={() => {
                  soundFx.playSelect();
                  if (previewRarity === 'caught') {
                    setPreviewRarity('common');
                    setPreviewReverseHolo(true);
                  } else {
                    setPreviewReverseHolo((v) => !v);
                  }
                }}
                title="Reverse Holo (Common / Uncommon / Rare lapoknál csillogó keret)"
                className={`min-h-[28px] px-2 py-0.5 text-[11px] font-bold border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  previewReverseHolo &&
                  previewRarity !== 'caught' &&
                  getTcgRarityMeta(previewRarity).canReverseHolo
                    ? 'bg-gradient-to-r from-cyan-400/30 via-fuchsia-400/25 to-amber-300/30 border-cyan-300 text-cyan-100'
                    : 'bg-[#12171f] border-slate-700 text-slate-300 hover:text-cyan-200'
                }`}
              >
                RH
              </button>
            </div>
          </div>

          {/* ════════ OPEN LEATHER-BOUND 2-PAGE COLLECTOR BINDER ════════ */}
          <div
            className="tcg-binder-leather relative rounded-2xl p-3 sm:p-5 border-[3px] border-[#110e0c]"
            style={{
              boxShadow:
                '0 24px 60px rgba(0,0,0,0.72), inset 0 1px 0 rgba(255,255,255,0.08)'
            }}
          >
            {/* Subtle stitched leather border */}
            <div
              className="pointer-events-none absolute inset-1.5 rounded-xl border border-dashed border-[#8a6d52]/35"
              aria-hidden="true"
            />
            {/* Brass corner guards */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-5 h-5 border-t-[4px] border-l-[4px] border-[#c89d46] rounded-tl-2xl"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 w-5 h-5 border-t-[4px] border-r-[4px] border-[#c89d46] rounded-tr-2xl"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 w-5 h-5 border-b-[4px] border-l-[4px] border-[#c89d46] rounded-bl-2xl"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 w-5 h-5 border-b-[4px] border-r-[4px] border-[#c89d46] rounded-br-2xl"
            />

            {filteredSpecies.length === 0 ? (
              <div className="tcg-binder-page relative z-10 rounded-lg border border-slate-800 p-10 text-center text-sm text-slate-300">
                Nincs találat ebben a szűrőben. Próbálj másik keresőszót, típust vagy albumfül-választást!
              </div>
            ) : (
              <div
                key={pageTurnKey}
                className={`relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_44px_1fr] gap-4 lg:gap-0 items-stretch ${
                  pageTurnDir === 'next'
                    ? 'animate-tcg-page-next'
                    : pageTurnDir === 'prev'
                    ? 'animate-tcg-page-prev'
                    : ''
                }`}
              >
                {/* Left 9-Pocket Page */}
                <div
                  className="tcg-binder-page rounded-lg lg:rounded-r-none p-3 sm:p-4 border border-slate-700/70 lg:border-r-0 flex flex-col gap-3"
                  style={{
                    boxShadow:
                      'inset -14px 0 24px rgba(0,0,0,0.48), 0 4px 16px rgba(0,0,0,0.4)'
                  }}
                >
                  <div className="flex items-center justify-between text-xs text-slate-400 px-0.5">
                    <span className="font-comic-condensed font-bold tracking-wider text-amber-200/90">
                      {safeSpreadIndex * 2 + 1}. oldal
                    </span>
                    <span className="font-mono-num">
                      {leftPageItems.length > 0
                        ? `#${String(leftPageItems[0].dexNumber).padStart(3, '0')} – #${String(
                            leftPageItems[leftPageItems.length - 1].dexNumber
                          ).padStart(3, '0')}`
                        : 'Üres'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3 flex-1">
                    {Array.from({ length: CARDS_PER_PAGE }).map((_, i) =>
                      renderPocketSlot(leftPageItems[i], `L-${safeSpreadIndex}-${i}`)
                    )}
                  </div>
                </div>

                {/* Center 3-Ring Binder Spine (Desktop) */}
                <div
                  aria-hidden="true"
                  className="hidden lg:flex flex-col items-center justify-evenly py-6 bg-[#130f0c] border-y border-slate-800/80"
                  style={{
                    boxShadow:
                      'inset 6px 0 12px rgba(0,0,0,0.75), inset -6px 0 12px rgba(0,0,0,0.75)'
                  }}
                >
                  <BinderRing />
                  <BinderRing />
                  <BinderRing />
                </div>

                {/* Right 9-Pocket Page */}
                <div
                  className="tcg-binder-page rounded-lg lg:rounded-l-none p-3 sm:p-4 border border-slate-700/70 lg:border-l-0 flex flex-col gap-3"
                  style={{
                    boxShadow:
                      'inset 14px 0 24px rgba(0,0,0,0.48), 0 4px 16px rgba(0,0,0,0.4)'
                  }}
                >
                  <div className="flex items-center justify-between text-xs text-slate-400 px-0.5">
                    <span className="font-comic-condensed font-bold tracking-wider text-amber-200/90">
                      {safeSpreadIndex * 2 + 2}. oldal
                    </span>
                    <span className="font-mono-num">
                      {rightPageItems.length > 0
                        ? `#${String(rightPageItems[0].dexNumber).padStart(3, '0')} – #${String(
                            rightPageItems[rightPageItems.length - 1].dexNumber
                          ).padStart(3, '0')}`
                        : '—'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3 flex-1">
                    {Array.from({ length: CARDS_PER_PAGE }).map((_, i) =>
                      renderPocketSlot(rightPageItems[i], `R-${safeSpreadIndex}-${i}`)
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Binder Page-Turn Footer & Quick Index Tabs */}
            <div className="relative z-10 mt-4 pt-3 border-t border-[#8a6d52]/30 flex flex-col md:flex-row items-center justify-between gap-3">
              <button
                type="button"
                disabled={safeSpreadIndex === 0}
                onClick={() => goToSpread(safeSpreadIndex - 1)}
                className="min-h-[42px] px-4 py-1.5 inline-flex items-center gap-1.5 bg-[#151a22] hover:bg-amber-400 disabled:opacity-40 disabled:hover:bg-[#151a22] disabled:hover:text-[#f5ecd6] text-[#f5ecd6] hover:text-[#141920] border border-[#8a6d52]/55 font-comic-display font-bold text-xs transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Előző lap</span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {Array.from({ length: totalSpreads }).map((_, idx) => {
                  const sIdx = idx * CARDS_PER_SPREAD;
                  const firstSp = filteredSpecies[sIdx];
                  const lastSp = filteredSpecies[Math.min(filteredSpecies.length - 1, sIdx + CARDS_PER_SPREAD - 1)];
                  const label =
                    firstSp && lastSp
                      ? `${String(firstSp.dexNumber).padStart(3, '0')}–${String(
                          lastSp.dexNumber
                        ).padStart(3, '0')}`
                      : `${idx + 1}`;
                  const active = idx === safeSpreadIndex;
                  return (
                    <button
                      key={`tab-${idx}`}
                      type="button"
                      onClick={() => goToSpread(idx)}
                      className={`min-h-[34px] px-2.5 py-1 font-mono-num text-xs font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-slate-950 border-amber-200'
                          : 'bg-[#151a22] text-slate-300 border-slate-700 hover:border-amber-400/60 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={safeSpreadIndex >= totalSpreads - 1}
                onClick={() => goToSpread(safeSpreadIndex + 1)}
                className="min-h-[42px] px-4 py-1.5 inline-flex items-center gap-1.5 bg-[#151a22] hover:bg-amber-400 disabled:opacity-40 disabled:hover:bg-[#151a22] disabled:hover:text-[#f5ecd6] text-[#f5ecd6] hover:text-[#141920] border border-[#8a6d52]/55 font-comic-display font-bold text-xs transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <span>Következő lap</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* ════════ PULLED-OUT CARD INSPECT LIGHTBOX (2-Sided 3D Card + Full Dossier) ════════ */}
      {activeSpecies && activeRecord && defMatchups && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeSpecies.name} gyűjtőkártya`}
          onClick={() => {
            soundFx.playSelect();
            setInspectedId(null);
          }}
          className="fixed inset-0 z-[3600] bg-[#090d14]/88 backdrop-blur-[4px] flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-intro-pop"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl max-h-[92vh] overflow-y-auto bg-[#131924] border-2 border-amber-400/80 shadow-[0_28px_80px_rgba(0,0,0,0.88)] flex flex-col"
          >
            {/* Lightbox Header */}
            <div className="px-4 sm:px-6 py-3 bg-[#1a2232] border-b border-slate-700/90 flex items-center justify-between gap-3 sticky top-0 z-20">
              <div className="min-w-0">
                <div className="text-xs font-mono-num text-slate-400">
                  #{String(activeSpecies.dexNumber).padStart(3, '0')} · {activeSpecies.rarity}
                  {activeRecord.caught
                    ? ` · Befogva (${activeRecord.countCaught} db)`
                    : activeRecord.seen
                    ? ' · Látott'
                    : ' · Még hiányzik az albumból'}
                </div>
                <h3 className="font-comic-display font-extrabold text-xl sm:text-2xl text-[#f5ecd6] flex items-center gap-2 flex-wrap">
                  <span className="truncate">{activeSpecies.name}</span>
                  {activeResolvedRarity && (
                    <RarityBadge
                      rarity={activeResolvedRarity.rarity}
                      isReverseHolo={activeResolvedRarity.isReverseHolo}
                      compact
                    />
                  )}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="inline-flex items-center p-0.5 bg-[#0f141e] border border-slate-700">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setPreviewShiny(false);
                    }}
                    className={`min-h-[34px] px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      !previewShiny
                        ? 'bg-slate-200 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Normál
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playShinySparkle();
                      setPreviewShiny(true);
                    }}
                    className={`min-h-[34px] px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      previewShiny
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    ★ Shiny
                  </button>
                </div>

                <button
                  type="button"
                  aria-label="Bezárás"
                  onClick={() => {
                    soundFx.playSelect();
                    setInspectedId(null);
                  }}
                  className="w-10 h-10 flex items-center justify-center bg-slate-900 hover:bg-red-700 text-slate-200 hover:text-white border border-slate-600 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Lightbox Body */}
            <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
              {/* Left: Pulled 3D Interactive 2-Sided Card */}
              <div className="flex flex-col items-center gap-3 lg:sticky lg:top-20">
                <CsovimonTcgCard
                  species={activeSpecies}
                  flipped={cardFlipped}
                  onToggleFlip={() => {
                    soundFx.playSelect();
                    setCardFlipped((f) => !f);
                  }}
                  backMode={cardBackMode}
                  isShiny={previewShiny}
                  rarity={activeResolvedRarity?.rarity}
                  isReverseHolo={activeResolvedRarity?.isReverseHolo}
                  useStarterArt={STARTER_ONLY_IDS.has(activeSpecies.id)}
                  size="large"
                  interactiveTilt
                  dragToFlip
                  onUserFlip={(isBack) => {
                    soundFx.playMenuMove();
                    setCardFlipped(isBack);
                  }}
                  selected
                  discoveredIds={csovidex}
                />

                {/* Quick 8-tier TCG rarity preview switcher */}
                <div className="w-full max-w-[360px] flex flex-wrap items-center justify-center gap-1 pt-0.5">
                  {TCG_RARITY_ORDER.map((r) => {
                    const meta = TCG_RARITY_META[r];
                    const isActive = activeResolvedRarity?.rarity === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          if (meta.rank >= 4) {
                            soundFx.playShinySparkle();
                          } else {
                            soundFx.playSelect();
                          }
                          setPreviewRarity(r);
                          if (!meta.canReverseHolo) setPreviewReverseHolo(false);
                        }}
                        title={`${meta.enName} (${meta.huName}) — ${meta.description}`}
                        className={`min-h-[26px] px-1.5 py-0.5 inline-flex items-center gap-0.5 text-[10px] font-bold border transition-colors cursor-pointer ${
                          isActive
                            ? 'border-amber-300 text-white'
                            : 'bg-[#18202c] border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                        style={isActive ? { background: meta.badgeBg } : undefined}
                      >
                        <RaritySymbol rarity={r} size="xs" />
                        <span>{meta.shortLabel}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      const currentR = activeResolvedRarity?.rarity ?? 'common';
                      if (!getTcgRarityMeta(currentR).canReverseHolo) {
                        setPreviewRarity('rare');
                        setPreviewReverseHolo(true);
                      } else {
                        if (previewRarity === 'caught') {
                          setPreviewRarity(currentR);
                          setPreviewReverseHolo(!activeResolvedRarity?.isReverseHolo);
                        } else {
                          setPreviewReverseHolo((v) => !v);
                        }
                      }
                    }}
                    title="Reverse Holo (Common / Uncommon / Rare)"
                    className={`min-h-[26px] px-1.5 py-0.5 text-[10px] font-extrabold border transition-colors cursor-pointer ${
                      activeResolvedRarity?.isReverseHolo
                        ? 'bg-gradient-to-r from-cyan-400/30 via-fuchsia-400/25 to-amber-300/30 border-cyan-300 text-cyan-100'
                        : 'bg-[#18202c] border-slate-700 text-slate-300 hover:text-cyan-200'
                    }`}
                  >
                    RH
                  </button>
                </div>

                <div className="w-full max-w-[360px] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setCardFlipped((f) => !f);
                    }}
                    className="flex-1 min-h-[40px] px-3 py-1.5 inline-flex items-center justify-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-comic-display font-extrabold text-xs border border-amber-100 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>{cardFlipped ? 'Előlap' : 'Hátlap (F)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setCardBackMode((m) => (m === 'stats' ? 'brand' : 'stats'));
                      setCardFlipped(true);
                    }}
                    className="min-h-[40px] px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {cardBackMode === 'stats' ? 'Címer hátlap' : 'Stat hátlap'}
                  </button>
                </div>

                <div className="w-full max-w-[360px] flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => stepInspectedCard(-1)}
                    className="min-h-[38px] px-3 py-1.5 inline-flex items-center gap-1 bg-[#18202c] hover:bg-[#243247] text-slate-200 border border-slate-700 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Előző</span>
                  </button>
                  <span className="font-mono-num text-xs text-slate-400">
                    {activeFilteredIdx >= 0
                      ? `${activeFilteredIdx + 1} / ${filteredSpecies.length}`
                      : `#${activeSpecies.dexNumber}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepInspectedCard(1)}
                    className="min-h-[38px] px-3 py-1.5 inline-flex items-center gap-1 bg-[#18202c] hover:bg-[#243247] text-slate-200 border border-slate-700 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <span>Következő</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right: Complete Collector & Battle Dossier */}
              <div className="space-y-4 min-w-0">
                <div className="space-y-2 pb-3 border-b border-slate-800">
                  <div className="flex items-center flex-wrap gap-2">
                    <DualTypeBadges
                      primary={activeSpecies.type}
                      secondary={activeSpecies.secondaryType}
                      size="xs"
                    />
                    <span className="text-xs text-amber-300 font-semibold">
                      {activeSpecies.title}
                    </span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">{activeSpecies.lore}</p>
                  <div className="text-xs text-slate-300">
                    <span className="text-slate-400">Kedvenc csali:</span>{' '}
                    <span className="text-amber-300 font-semibold">
                      {activeSpecies.favoriteDrink}
                    </span>
                  </div>

                  {/* Collected TCG Rarity Breakdown */}
                  <div className="pt-2 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-300">
                        Megszerzett ritkaságok (kattints az előnézethez):
                      </span>
                      {activeRecord.reverseHoloCaught && (
                        <span className="px-1.5 py-0.5 text-[10px] font-extrabold border border-cyan-300/70 bg-gradient-to-r from-cyan-400/20 via-fuchsia-400/20 to-amber-300/20 text-cyan-100">
                          Reverse Holo megvan
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {TCG_RARITY_ORDER.map((r) => {
                        const meta = TCG_RARITY_META[r];
                        const count = activeRecord.raritiesCaught?.[r] ?? 0;
                        const legacyMatch =
                          activeRecord.caught &&
                          !activeRecord.raritiesCaught &&
                          getEffectiveTcgRarity(undefined, activeSpecies) === r;
                        const owned = count > 0 || legacyMatch;
                        const isPreviewed = activeResolvedRarity?.rarity === r;
                        return (
                          <button
                            key={r}
                            type="button"
                            onClick={() => {
                              if (meta.rank >= 4) soundFx.playShinySparkle();
                              else soundFx.playSelect();
                              setPreviewRarity(r);
                              if (!meta.canReverseHolo) setPreviewReverseHolo(false);
                            }}
                            title={meta.description}
                            className={`px-2 py-1 border text-left transition-colors cursor-pointer ${
                              isPreviewed
                                ? 'border-amber-300 bg-[#1e293b]'
                                : owned
                                ? 'border-slate-600 bg-[#161e2b] hover:border-amber-400/60'
                                : 'border-slate-800 bg-[#0d121a] opacity-65 hover:opacity-100'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <RaritySymbol rarity={r} size="xs" />
                              <span
                                className={`font-mono-num text-[10px] font-bold ${
                                  owned ? 'text-emerald-300' : 'text-slate-500'
                                }`}
                              >
                                {count > 0 ? `${count} db` : legacyMatch ? '1 db' : '—'}
                              </span>
                            </div>
                            <div className="text-[10px] font-semibold text-slate-200 truncate mt-0.5">
                              {meta.enName}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Clickable Evolution Chain */}
                <div className="space-y-2 pb-3 border-b border-slate-800">
                  <div className="text-xs font-semibold text-slate-300">
                    {activeChain[0]?.branchEvolutions && activeChain[0].branchEvolutions.length > 1
                      ? `Evolúciós lánc (Elágazó — ${activeChain[0].branchEvolutions.length} irány):`
                      : `Evolúciós lánc (${
                          activeChain.length === 1 ? 'Egyedülálló forma' : `${activeChain.length} lépcsős`
                        }):`}
                  </div>
                  {activeChain[0]?.branchEvolutions && activeChain[0].branchEvolutions.length > 1 ? (
                    <div className="flex flex-wrap items-center gap-2">
                      {(() => {
                        const baseSp = activeChain[0];
                        const isBaseCurr = baseSp.id === activeSpecies.id;
                        const isBaseRevealed =
                          isBaseCurr || Boolean(csovidex[baseSp.id]?.seen || csovidex[baseSp.id]?.caught);
                        return (
                          <button
                            type="button"
                            disabled={!isBaseRevealed}
                            onClick={() => isBaseRevealed && openCard(baseSp.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 border text-left transition-colors ${
                              isBaseCurr
                                ? 'bg-[#253147] border-amber-400 text-amber-200 cursor-pointer'
                                : isBaseRevealed
                                ? 'bg-[#0f141e] hover:bg-[#1a2230] border-slate-700 text-slate-300 cursor-pointer'
                                : 'bg-[#0f141e]/70 border-slate-700/70 text-slate-500 cursor-default'
                            }`}
                          >
                            {isBaseRevealed ? (
                              <CreatureSprite
                                speciesId={baseSp.id}
                                isShiny={previewShiny}
                                rarity={previewRarity === 'caught' ? undefined : previewRarity}
                                isReverseHolo={previewRarity !== 'caught' && previewReverseHolo}
                                size={28}
                                showSparkles={false}
                                staticFrame
                              />
                            ) : (
                              <span className="w-7 h-7 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center text-sm font-extrabold text-slate-400 shrink-0">
                                ?
                              </span>
                            )}
                            <div className="leading-tight">
                              <div className="text-xs font-mono-num text-slate-400">
                                #{isBaseRevealed ? String(baseSp.dexNumber).padStart(3, '0') : '???'}
                              </div>
                              <div className="text-xs font-semibold whitespace-nowrap">
                                {isBaseRevealed ? baseSp.name : '???'}
                              </div>
                            </div>
                          </button>
                        );
                      })()}
                      <span className="text-xs font-mono-num text-emerald-300 shrink-0">
                        Lv.{activeChain[0].evolveLevel ?? 22} →
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {activeChain[0].branchEvolutions.map((opt) => {
                          const targetSp = CREATURES[opt.speciesId];
                          if (!targetSp) return null;
                          const isCurr = targetSp.id === activeSpecies.id;
                          const isRevealed =
                            isCurr || Boolean(csovidex[targetSp.id]?.seen || csovidex[targetSp.id]?.caught);
                          return (
                            <button
                              key={opt.speciesId}
                              type="button"
                              disabled={!isRevealed}
                              onClick={() => isRevealed && openCard(targetSp.id)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 border text-left transition-colors ${
                                isCurr
                                  ? 'bg-[#253147] border-amber-400 text-amber-200 cursor-pointer'
                                  : isRevealed
                                  ? 'bg-[#0f141e] hover:bg-[#1a2230] border-slate-700 text-slate-300 cursor-pointer'
                                  : 'bg-[#0f141e]/70 border-slate-700/70 text-slate-500 cursor-default'
                              }`}
                            >
                              {isRevealed ? (
                                <CreatureSprite
                                  speciesId={targetSp.id}
                                  isShiny={previewShiny}
                                  rarity={previewRarity === 'caught' ? undefined : previewRarity}
                                  isReverseHolo={previewRarity !== 'caught' && previewReverseHolo}
                                  size={28}
                                  showSparkles={false}
                                  staticFrame
                                />
                              ) : (
                                <span className="w-7 h-7 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center text-sm font-extrabold text-slate-400 shrink-0">
                                  ?
                                </span>
                              )}
                              <div className="leading-tight">
                                <div className="text-xs font-mono-num text-slate-400">
                                  #{isRevealed ? String(targetSp.dexNumber).padStart(3, '0') : '???'}
                                </div>
                                <div className="text-xs font-semibold whitespace-nowrap">
                                  {isRevealed ? targetSp.name : '???'}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      {activeChain.map((stageSp, idx) => {
                        const isCurr = stageSp.id === activeSpecies.id;
                        const isRevealed =
                          isCurr || Boolean(csovidex[stageSp.id]?.seen || csovidex[stageSp.id]?.caught);
                        const prevSp = idx > 0 ? activeChain[idx - 1] : null;
                        return (
                          <React.Fragment key={stageSp.id}>
                            {prevSp && (
                              <span className="text-xs font-mono-num text-emerald-300 px-1 shrink-0">
                                Lv.{prevSp.evolveLevel ?? '?'} →
                              </span>
                            )}
                            <button
                              type="button"
                              disabled={!isRevealed}
                              onClick={() => isRevealed && openCard(stageSp.id)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 border text-left transition-colors ${
                                isCurr
                                  ? 'bg-[#253147] border-amber-400 text-amber-200 cursor-pointer'
                                  : isRevealed
                                  ? 'bg-[#0f141e] hover:bg-[#1a2230] border-slate-700 text-slate-300 cursor-pointer'
                                  : 'bg-[#0f141e]/70 border-slate-700/70 text-slate-500 cursor-default'
                              }`}
                            >
                              {isRevealed ? (
                                <CreatureSprite
                                  speciesId={stageSp.id}
                                  isShiny={previewShiny}
                                  rarity={previewRarity === 'caught' ? undefined : previewRarity}
                                  isReverseHolo={previewRarity !== 'caught' && previewReverseHolo}
                                  size={28}
                                  showSparkles={false}
                                  staticFrame
                                />
                              ) : (
                                <span className="w-7 h-7 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center text-sm font-extrabold text-slate-400 shrink-0">
                                  ?
                                </span>
                              )}
                              <div className="leading-tight">
                                <div className="text-xs font-mono-num text-slate-400">
                                  #{isRevealed ? String(stageSp.dexNumber).padStart(3, '0') : '???'}
                                </div>
                                <div className="text-xs font-semibold whitespace-nowrap">
                                  {isRevealed ? stageSp.name : '???'}
                                </div>
                              </div>
                            </button>
                          </React.Fragment>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Habitats & Abilities */}
                <div className="text-xs text-slate-300 space-y-2 pb-3 border-b border-slate-800">
                  {(() => {
                    const habitats = getSpeciesHabitats(activeSpecies.id);
                    const isStarter = STARTER_ONLY_IDS.has(activeSpecies.id);
                    return (
                      <div>
                        <span className="text-slate-400">Élőhely (Route): </span>
                        {isStarter ? (
                          <span className="text-emerald-300 font-semibold">
                            Csak kezdőtárs (vadon nem spawnol)
                          </span>
                        ) : habitats.length === 0 ? (
                          <span className="text-slate-300">
                            {activeSpecies.evolvesFrom
                              ? 'Fejlesztéssel szerezhető (vadon nem spawnol)'
                              : 'Különleges találkozás / bővítés'}
                          </span>
                        ) : (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {habitats.map((h) => (
                              <span
                                key={`${h.zoneId}-${h.isShrine ? 'shrine' : 'wild'}`}
                                className={`inline-flex items-center gap-1.5 px-2 py-0.5 border text-xs font-mono-num ${
                                  h.isShrine
                                    ? 'bg-purple-950/60 border-purple-500/45 text-purple-200'
                                    : h.isExpansionPreview
                                    ? 'bg-slate-900 border-slate-700 text-slate-400'
                                    : h.totalRate <= 5
                                    ? 'bg-amber-950/45 border-amber-500/45 text-amber-200'
                                    : 'bg-sky-950/45 border-sky-500/35 text-sky-200'
                                }`}
                              >
                                <span className="font-sans font-semibold">{h.displayLabel}</span>
                                <span>
                                  {h.isShrine
                                    ? `Oltár · Lv.${h.minLv}`
                                    : `${h.totalRate}% · Lv.${
                                        h.minLv === h.maxLv ? h.minLv : `${h.minLv}–${h.maxLv}`
                                      }`}
                                </span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {activeSpecies.abilities && activeSpecies.abilities.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-slate-400">Képességek:</span>
                      {activeSpecies.abilities.map((slot) => {
                        const ab = getAbility(slot.id);
                        return (
                          <span
                            key={`${slot.id}-${slot.isHidden ? 'h' : 'n'}`}
                            title={ab?.description}
                            className={
                              slot.isHidden
                                ? 'text-purple-300 font-semibold cursor-help'
                                : 'text-amber-200 font-semibold cursor-help'
                            }
                          >
                            {ab?.name ?? slot.id}
                            {slot.isHidden ? ' (Rejtett)' : ''}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Base Stats Table */}
                <div className="pb-3 border-b border-slate-800">
                  <BaseStatsTable species={activeSpecies} />
                </div>

                {/* Defensive Type Matchups */}
                <div className="space-y-2 pb-3 border-b border-slate-800 text-xs">
                  <div className="font-semibold text-slate-300">Típusérzékenység (Védekezés):</div>
                  {(defMatchups.quad.length > 0 || defMatchups.strong.length > 0) && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-rose-400 font-semibold mr-1">Gyenge:</span>
                      {defMatchups.quad.map((t) => (
                        <span key={`4-${t}`} className="inline-flex items-center gap-0.5">
                          <TypeBadge type={t} size="xs" />
                          <span className="font-mono-num text-xs text-rose-300 font-bold">4×</span>
                        </span>
                      ))}
                      {defMatchups.strong.map((t) => (
                        <TypeBadge key={`2-${t}`} type={t} size="xs" />
                      ))}
                    </div>
                  )}
                  {(defMatchups.weak.length > 0 || defMatchups.quarter.length > 0) && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-emerald-400 font-semibold mr-1">Ellenáll:</span>
                      {defMatchups.quarter.map((t) => (
                        <span key={`q-${t}`} className="inline-flex items-center gap-0.5">
                          <TypeBadge type={t} size="xs" />
                          <span className="font-mono-num text-xs text-emerald-300 font-bold">¼×</span>
                        </span>
                      ))}
                      {defMatchups.weak.map((t) => (
                        <TypeBadge key={`h-${t}`} type={t} size="xs" />
                      ))}
                    </div>
                  )}
                  {defMatchups.immune.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sky-300 font-semibold mr-1">Immunis (0×):</span>
                      {defMatchups.immune.map((t) => (
                        <TypeBadge key={`0-${t}`} type={t} size="xs" />
                      ))}
                    </div>
                  )}
                </div>

                {/* Learnset Table */}
                {(() => {
                  const allEntries = getSpeciesLearnset(activeSpecies);
                  const levelEntries = allEntries.filter((e) => e.source !== 'tm');
                  const tmEntries = allEntries.filter((e) => e.source === 'tm');
                  const renderMoveRow = (entry: (typeof allEntries)[number]) => {
                    const mv = MOVES[entry.moveId];
                    if (!mv) return null;
                    const src =
                      entry.source === 'evolution'
                        ? 'Evo'
                        : entry.source === 'tm'
                        ? 'TM'
                        : `Lv.${entry.level}`;
                    const cat =
                      mv.category === 'status'
                        ? 'Státusz'
                        : mv.category === 'special'
                        ? 'Spec.'
                        : 'Fiz.';
                    const tags = getMoveEffectTags(mv);
                    return (
                      <div
                        key={`${entry.source}-${entry.level}-${entry.moveId}`}
                        className="py-1.5 space-y-0.5"
                      >
                        <div className="grid grid-cols-[48px_1fr_auto] items-center gap-2">
                          <span
                            className={`font-mono-num text-xs ${
                              entry.source === 'evolution'
                                ? 'text-emerald-300 font-semibold'
                                : entry.source === 'tm'
                                ? 'text-sky-300 font-semibold'
                                : 'text-slate-400'
                            }`}
                          >
                            {src}
                          </span>
                          <div className="flex items-center flex-wrap gap-1.5 min-w-0">
                            <TypeBadge type={mv.type} size="xs" short />
                            <span className="text-slate-200 font-medium truncate">{mv.name}</span>
                            {tags.length > 0 && (
                              <span className="text-xs text-purple-300">· {tags.join(', ')}</span>
                            )}
                          </div>
                          <span className="font-mono-num text-xs text-slate-400 whitespace-nowrap">
                            {cat} · {mv.power > 0 ? mv.power : '—'} / {mv.accuracy}% · PP {mv.maxPp}
                          </span>
                        </div>
                        <p className="pl-[56px] text-xs leading-snug text-slate-400">
                          {mv.description}
                        </p>
                      </div>
                    );
                  };

                  return (
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="text-xs font-semibold text-amber-300">
                          Mozdulattábla ({levelEntries.length} szint + {tmEntries.length} TM)
                        </div>
                        {tmEntries.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setShowTmMoves((v) => !v)}
                            className="text-xs font-semibold text-sky-300 hover:text-sky-200 underline underline-offset-2 cursor-pointer"
                          >
                            {showTmMoves ? 'TM lista elrejtése' : `TM lista mutatása (${tmEntries.length})`}
                          </button>
                        )}
                      </div>
                      <div className="border-t border-slate-800 divide-y divide-slate-800/80 max-h-72 overflow-y-auto pr-1">
                        {levelEntries.map(renderMoveRow)}
                        {showTmMoves && tmEntries.map(renderMoveRow)}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
