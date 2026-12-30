import React, { useState } from 'react';
import { RotateCw } from 'lucide-react';
import { CREATURES, STARTER_IDS } from '../data/creatures';
import {
  getSpeciesLearnset,
  getStarterOrWildMovesAtLevel
} from '../data/learnsets';
import { MOVES } from '../data/moves';
import {
  getSpeciesBaseStats,
  getStatBarColor,
  getTotalStats
} from '../data/statsAndNatures';
import { MoveCategory } from '../types/game';
import { soundFx } from '../utils/sound';
import { CsovimonTcgCard } from './CsovimonTcgCard';
import { StatHexChart } from './StatHexChart';
import { TypeBadge } from './TypeBadge';

interface StarterInspectModalProps {
  speciesId: string;
  onClose: () => void;
  onConfirm: (speciesId: string) => void;
  onSelectOther: (speciesId: string) => void;
}

const CATEGORY_LABEL: Record<MoveCategory, string> = {
  physical: 'Fizikai',
  special: 'Speciális',
  status: 'Státusz'
};

const CATEGORY_COLOR: Record<MoveCategory, string> = {
  physical: 'text-orange-300',
  special: 'text-sky-300',
  status: 'text-slate-300'
};

export const StarterInspectModal: React.FC<StarterInspectModalProps> = ({
  speciesId,
  onClose,
  onConfirm,
  onSelectOther
}) => {
  const sp = CREATURES[speciesId] || CREATURES[STARTER_IDS[0]];
  const [cardFlipped, setCardFlipped] = useState(false);
  const [backMode, setBackMode] = useState<'stats' | 'brand'>('stats');

  const startMoveIds = getStarterOrWildMovesAtLevel(sp, 5);
  const startMoves = startMoveIds
    .map((id) => MOVES[id])
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const upcomingMoves = getSpeciesLearnset(sp)
    .filter((entry) => entry.source === 'level' && entry.level > 5)
    .slice(0, 3)
    .map((entry) => ({
      level: entry.level,
      move: MOVES[entry.moveId]
    }))
    .filter((item) => Boolean(item.move));

  const evolutionChain: { id: string; name: string; level?: number }[] = [
    { id: sp.id, name: sp.name }
  ];
  let cursor = sp;
  const seen = new Set<string>([sp.id]);
  while (cursor.evolvesTo && CREATURES[cursor.evolvesTo] && !seen.has(cursor.evolvesTo)) {
    const next = CREATURES[cursor.evolvesTo];
    seen.add(next.id);
    evolutionChain.push({
      id: next.id,
      name: next.name,
      level: cursor.evolveLevel
    });
    cursor = next;
  }

  const baseStats = getSpeciesBaseStats(sp);
  const bst = getTotalStats(baseStats);
  const statRows = [
    { label: 'HP', value: baseStats.hp },
    { label: 'Tám', value: baseStats.atk },
    { label: 'Véd', value: baseStats.def },
    { label: 'Sp.Tám', value: baseStats.spAtk },
    { label: 'Sp.Véd', value: baseStats.spDef },
    { label: 'Seb', value: baseStats.spd }
  ];

  return (
    <div
      className="absolute inset-0 z-[2100] bg-slate-950/88 flex items-center justify-center p-2.5 sm:p-5 animate-intro-pop"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${sp.name} részletes adatai`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-full overflow-y-auto bg-[#0d1320]/98 border-2 border-amber-400 shadow-[0_24px_60px_rgba(0,0,0,0.85)] text-[#f4f1ea] flex flex-col"
      >
        {/* Top quick-switch tabs + close button */}
        <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5 bg-[#141d2e] border-b border-slate-700/90">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {STARTER_IDS.map((id) => {
              const cand = CREATURES[id];
              const active = id === sp.id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    onSelectOther(id);
                  }}
                  className={`min-h-[38px] px-3 py-1 font-comic-display font-extrabold text-sm whitespace-nowrap border transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-amber-400/60 hover:text-white'
                  }`}
                >
                  {cand.name}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Bezárás"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center font-bold text-base text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-700 cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Main details grid: Large Interactive 2-Sided TCG Card + Stats/Moves Dossier */}
        <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5 items-start">
          {/* Left column: Flippable 2-Sided TCG Card + Flip Controls */}
          <div className="flex flex-col items-center gap-3">
            <CsovimonTcgCard
              species={sp}
              flipped={cardFlipped}
              onToggleFlip={() => {
                soundFx.playSelect();
                setCardFlipped((f) => !f);
              }}
              backMode={backMode}
              size="large"
              useStarterArt
              interactiveTilt
              selected
            />

            <div className="w-full max-w-[360px] flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  setCardFlipped((f) => !f);
                }}
                className="flex-1 min-h-[40px] px-3 py-1.5 inline-flex items-center justify-center gap-1.5 bg-amber-400/15 hover:bg-amber-400 text-amber-200 hover:text-slate-950 border border-amber-400/50 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{cardFlipped ? 'Előlap mutatása' : 'Kártya megfordítása'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  const nextMode = backMode === 'stats' ? 'brand' : 'stats';
                  setBackMode(nextMode);
                  setCardFlipped(true);
                }}
                className="min-h-[40px] px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {backMode === 'stats' ? 'Címer hátlap' : 'Stat hátlap'}
              </button>
            </div>
          </div>

          {/* Right column: Base Stats, Moves, Evolution & Lore */}
          <div className="flex flex-col gap-3.5 min-w-0">
            <div className="bg-slate-950/65 border border-slate-800 p-3 space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <h2 className="font-comic-display font-extrabold text-2xl text-white leading-tight">
                  {sp.name}
                </h2>
                <span className="text-xs text-amber-300 font-semibold">{sp.title}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{sp.lore}</p>
              <div className="text-xs text-slate-400 pt-1">
                <span className="text-slate-500">Kedvenc csali:</span>{' '}
                <span className="text-amber-200 font-semibold">{sp.favoriteDrink}</span>
              </div>
            </div>

            {/* 6-Stat Pokémon-style Hexagon Chart + Bars */}
            <div className="bg-slate-950/65 border border-slate-800 p-3">
              <div className="flex items-baseline justify-between mb-2">
                <span className="font-comic-display font-bold text-sm text-amber-300">
                  Alapértékek (6 stat)
                </span>
                <span className="text-xs font-mono-num text-slate-400">
                  BST: <strong className="text-amber-300">{bst}</strong> · Lv.5
                </span>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <StatHexChart stats={baseStats} maxStat={72} size={160} />
                <div className="flex-1 w-full flex flex-col gap-1.5">
                  {statRows.map((row) => {
                    const pct = Math.min(100, Math.round((row.value / 72) * 100));
                    return (
                      <div key={row.label} className="flex items-center gap-2">
                        <span className="w-12 text-xs text-slate-300 shrink-0 text-right">
                          {row.label}
                        </span>
                        <div className="flex-1 h-2 bg-slate-800 overflow-hidden">
                          <div
                            className="h-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: getStatBarColor(row.value, 90)
                            }}
                          />
                        </div>
                        <span className="w-7 text-right font-mono-num text-xs text-white shrink-0">
                          {row.value}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Starting Moves */}
            <div className="flex flex-col gap-1.5">
              <div className="font-comic-display font-bold text-sm text-amber-300">
                Kezdő képességek (Lv.5)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {startMoves.map((move) => {
                  const cat: MoveCategory =
                    move.category ?? (move.power > 0 ? 'physical' : 'status');
                  return (
                    <div
                      key={move.id}
                      className="bg-slate-900/85 border border-slate-700/85 p-2.5 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-comic-display font-bold text-sm leading-none text-white">
                          {move.name}
                        </span>
                        <TypeBadge type={move.type} size="xs" />
                      </div>
                      <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs font-mono-num">
                        <span className={CATEGORY_COLOR[cat]}>
                          {CATEGORY_LABEL[cat]}
                        </span>
                        <span className="text-slate-300">
                          Erő: {move.power > 0 ? move.power : '—'}
                        </span>
                        <span className="text-slate-300">
                          Pont.: {move.accuracy}%
                        </span>
                        <span className="text-slate-400">PP: {move.maxPp}</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-snug">
                        {move.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Evolution Chain & Upcoming */}
            <div className="flex flex-col sm:flex-row gap-2">
              {evolutionChain.length > 1 && (
                <div className="flex-1 bg-slate-950/65 border border-slate-800 px-3 py-2">
                  <div className="text-xs font-bold text-amber-300 mb-1">
                    Fejlődési lánc
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-slate-200">
                    {evolutionChain.map((step, idx) => (
                      <span key={step.id} className="whitespace-nowrap">
                        {idx > 0 ? (
                          <span className="text-slate-400 font-mono-num mr-1">
                            → Lv.{step.level ?? '?'}
                          </span>
                        ) : null}
                        <span className={idx === 0 ? 'text-white font-bold' : 'text-slate-300'}>
                          {step.name}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {upcomingMoves.length > 0 && (
                <div className="flex-1 bg-slate-950/65 border border-slate-800 px-3 py-2">
                  <div className="text-xs font-bold text-sky-300 mb-1">
                    Később tanulja
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-200">
                    {upcomingMoves.map((entry, idx) => (
                      <span key={`${entry.level}-${entry.move.id}`}>
                        <span className="font-mono-num text-amber-300">
                          Lv.{entry.level}
                        </span>{' '}
                        {entry.move.name}
                        {idx < upcomingMoves.length - 1 ? ' ·' : ''}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Confirmation Bar */}
        <div className="px-4 py-3 bg-[#f6f1e4] text-slate-900 border-t-2 border-amber-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <div className="font-comic-display font-extrabold text-lg leading-tight text-red-800">
              Biztosan őt választod: {sp.name}?
            </div>
            <div className="text-xs text-slate-700">
              Nincs több cigid, csak egy társra futja az apródból.
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-900 font-comic-display font-bold text-sm border border-slate-500 transition-colors whitespace-nowrap cursor-pointer"
            >
              ◀ Mégse
            </button>
            <button
              type="button"
              onClick={() => onConfirm(sp.id)}
              className="min-h-[42px] px-5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-comic-display font-extrabold text-sm border border-slate-950 shadow-[2px_2px_0_#0f172a] transition-colors whitespace-nowrap cursor-pointer"
            >
              Igen, őt választom! ▶
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
