import React from 'react';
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
import { DetailedStarterSprite } from './DetailedStarters';
import { StatHexChart } from './StatHexChart';
import { DualTypeBadges, TypeBadge } from './TypeBadge';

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
      className="absolute inset-0 z-[2100] bg-slate-950/75 backdrop-blur-[2px] flex items-center justify-center p-2.5 sm:p-5 animate-intro-pop"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${sp.name} részletes adatai`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-full overflow-y-auto bg-[#0d1320]/98 border-2 border-amber-400 shadow-[0_24px_60px_rgba(0,0,0,0.85)] text-[#f4f1ea] flex flex-col"
      >
        {/* Top quick-switch tabs + close button */}
        <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 bg-[#141d2e] border-b border-slate-700/90">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {STARTER_IDS.map((id) => {
              const cand = CREATURES[id];
              const active = id === sp.id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectOther(id)}
                  className={`px-2.5 py-1 font-pixel text-sm sm:text-base whitespace-nowrap border transition-colors cursor-pointer ${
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
            className="px-2 py-0.5 font-pixel text-base text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-700 cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Main details grid */}
        <div className="p-3 sm:p-4 grid grid-cols-1 md:grid-cols-[225px_1fr] gap-3.5 sm:gap-4">
          {/* Left column: Sprite, identity, lore & evolution chain */}
          <div className="flex flex-col gap-2.5">
            <div
              className="relative flex items-center justify-center py-2 border border-slate-700/90 overflow-hidden"
              style={{
                background:
                  'radial-gradient(circle at 50% 62%, rgba(251,191,36,0.22) 0%, rgba(15,23,42,0.95) 68%)'
              }}
            >
              <DetailedStarterSprite speciesId={sp.id} size={176} highlighted animState="happy" />
            </div>

            <div>
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-pixel text-2xl leading-none text-white">
                  {sp.name}
                </h2>
                <DualTypeBadges
                  primary={sp.type}
                  secondary={sp.secondaryType}
                  size="xs"
                />
              </div>
              <div className="text-xs text-amber-300 mt-1">{sp.title}</div>
            </div>

            <p className="text-xs text-slate-300 leading-snug">{sp.lore}</p>

            <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-2">
              <span className="text-slate-500">Kedvenc:</span>{' '}
              <span className="text-amber-200">{sp.favoriteDrink}</span>
            </div>

            {evolutionChain.length > 1 && (
              <div className="bg-slate-950/65 border border-slate-800 p-2">
                <div className="font-pixel text-xs text-amber-300 mb-1">
                  Fejlődési lánc
                </div>
                <div className="flex flex-col gap-0.5 text-[11px] text-slate-200">
                  {evolutionChain.map((step, idx) => (
                    <div key={step.id} className="flex items-center gap-1.5">
                      <span className="text-slate-500 font-mono-num">
                        {idx === 0 ? '●' : `↳ Lv.${step.level ?? '?'}`}
                      </span>
                      <span className={idx === 0 ? 'text-white' : 'text-slate-300'}>
                        {step.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right column: Base Stats & Moves */}
          <div className="flex flex-col gap-3">
            {/* 6-Stat Pokémon-style Hexagon Chart + Bars */}
            <div className="bg-slate-950/65 border border-slate-800 p-2.5 sm:p-3">
              <div className="flex items-baseline justify-between mb-2">
                <span className="font-pixel text-base text-amber-300">
                  Alapértékek (6 stat)
                </span>
                <span className="text-[11px] font-mono-num text-slate-400">
                  BST: <strong className="text-amber-300">{bst}</strong> · Kezdő szint: Lv.5
                </span>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <StatHexChart stats={baseStats} maxStat={72} size={184} />
                <div className="flex-1 w-full flex flex-col gap-1.5">
                  {statRows.map((row) => {
                    const pct = Math.min(100, Math.round((row.value / 72) * 100));
                    return (
                      <div key={row.label} className="flex items-center gap-2">
                        <span className="w-[46px] text-[11px] text-slate-300 shrink-0 text-right">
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
                        <span className="w-6 text-right font-mono-num text-xs text-white shrink-0">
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
              <div className="font-pixel text-base text-amber-300">
                Kezdő képességek (Lv.5)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {startMoves.map((move) => {
                  const cat: MoveCategory =
                    move.category ?? (move.power > 0 ? 'physical' : 'status');
                  return (
                  <div
                    key={move.id}
                    className="bg-slate-900/85 border border-slate-700/85 p-2 flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-pixel text-base leading-none text-white">
                        {move.name}
                      </span>
                      <TypeBadge type={move.type} size="xs" />
                    </div>
                    <div className="flex items-center flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] font-mono-num">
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
                      {move.priority ? (
                        <span className="text-emerald-300">
                          Elsőbbség +{move.priority}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {move.description}
                    </p>
                  </div>
                  );
                })}
              </div>
            </div>

            {/* Upcoming level-up moves */}
            {upcomingMoves.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400 bg-slate-950/50 border border-slate-800/80 px-2.5 py-1.5">
                <span className="font-pixel text-sm text-amber-200 mr-1">
                  Később tanulja:
                </span>
                {upcomingMoves.map((entry, idx) => (
                  <span key={`${entry.level}-${entry.move.id}`} className="text-slate-200">
                    <span className="font-mono-num text-amber-300">
                      Lv.{entry.level}
                    </span>{' '}
                    {entry.move.name}
                    {idx < upcomingMoves.length - 1 ? ' ·' : ''}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Confirmation Bar */}
        <div className="px-3 sm:px-4 py-3 bg-[#f6f1e4] text-slate-900 border-t-2 border-amber-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <div className="font-pixel text-xl leading-tight text-red-800">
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
              className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-900 font-pixel text-base border border-slate-500 transition-colors whitespace-nowrap cursor-pointer"
            >
              ◀ Mégse
            </button>
            <button
              type="button"
              onClick={() => onConfirm(sp.id)}
              className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-base border border-slate-950 shadow-[2px_2px_0_#0f172a] transition-colors whitespace-nowrap cursor-pointer"
            >
              Igen, őt választom! ▶
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
