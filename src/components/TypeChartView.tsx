import React, { useState } from 'react';
import {
  ALL_TYPES,
  TYPE_META,
  formatMultiplier,
  getDefensiveMatchups,
  getOffensiveMatchups,
  getTypeEffectiveness
} from '../data/types';
import { CreatureType } from '../types/game';
import { TypeBadge } from './TypeBadge';

interface TypeChartViewProps {
  compact?: boolean;
  initialType?: CreatureType;
}

export const TypeChartView: React.FC<TypeChartViewProps> = ({
  compact = false,
  initialType = 'Paprika'
}) => {
  const [selectedType, setSelectedType] = useState<CreatureType>(initialType);
  const [hoveredCell, setHoveredCell] = useState<{
    atk: CreatureType;
    def: CreatureType;
  } | null>(null);

  const offensive = getOffensiveMatchups(selectedType);
  const defensive = getDefensiveMatchups(selectedType);

  const renderBadgeRow = (label: string, types: CreatureType[], emptyText: string, tone: string) => (
    <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 py-1.5 border-b border-slate-800/80 last:border-b-0">
      <span className={`text-[11px] font-semibold w-44 shrink-0 ${tone}`}>{label}</span>
      <div className="flex flex-wrap gap-1 flex-1">
        {types.length > 0 ? (
          types.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedType(t)}
              className="hover:brightness-110 transition-all"
            >
              <TypeBadge type={t} size="xs" />
            </button>
          ))
        ) : (
          <span className="text-[11px] text-slate-500">{emptyText}</span>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Quick Type Selector Strip */}
      <div className="flex flex-wrap gap-1.5">
        {ALL_TYPES.map((t) => {
          const active = t === selectedType;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedType(t)}
              className={`transition-all ${
                active ? 'ring-2 ring-amber-300 scale-[1.04]' : 'opacity-80 hover:opacity-100'
              }`}
            >
              <TypeBadge type={t} size={compact ? 'xs' : 'sm'} />
            </button>
          );
        })}
      </div>

      {/* Selected Type Summary Panel */}
      <div className="bg-[#111722] border border-slate-700/90 p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <TypeBadge type={selectedType} size="sm" />
            <span className="font-pixel text-sm text-amber-300">
              gyors áttekintés
            </span>
            <span className="text-xs text-slate-400">
              · {TYPE_META[selectedType].flavor}
            </span>
          </div>
          {hoveredCell && (
            <div className="text-xs font-mono-num text-slate-200 flex items-center gap-1.5">
              <TypeBadge type={hoveredCell.atk} size="xs" />
              <span className="text-slate-400">→</span>
              <TypeBadge type={hoveredCell.def} size="xs" />
              <span className="font-bold text-amber-300">
                {formatMultiplier(getTypeEffectiveness(hoveredCell.atk, hoveredCell.def))}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-2">
          <div>
            <div className="text-[11px] font-pixel text-slate-400 mb-1">
              Támadásként ({TYPE_META[selectedType].label} támadás):
            </div>
            {renderBadgeRow('Nagyobb sebzés (2×):', offensive.strong, 'Nincs', 'text-emerald-400')}
            {renderBadgeRow('Kisebb sebzés (½×):', offensive.weak, 'Nincs', 'text-amber-300')}
            {renderBadgeRow('Hatástalan (0×):', offensive.immune, 'Nincs', 'text-rose-400')}
          </div>
          <div>
            <div className="text-[11px] font-pixel text-slate-400 mb-1">
              Védekezésben ({TYPE_META[selectedType].label} lény):
            </div>
            {renderBadgeRow('Érzékeny rá (2×):', defensive.strong, 'Nincs', 'text-rose-400')}
            {renderBadgeRow('Ellenáll neki (½×):', defensive.weak, 'Nincs', 'text-emerald-400')}
            {renderBadgeRow('Immunis rá (0×):', defensive.immune, 'Nincs', 'text-sky-300')}
          </div>
        </div>
      </div>

      {/* Full Interactive 18×18 Type Matrix */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>
            <strong className="text-slate-200">Sor:</strong> támadó típus ·{' '}
            <strong className="text-slate-200">Oszlop:</strong> védekező típus
          </span>
          <div className="flex items-center gap-3 font-mono-num">
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-4 inline-flex items-center justify-center bg-emerald-600/85 text-white font-bold text-[10px]">
                2
              </span>
              2× szuper
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-4 inline-flex items-center justify-center bg-amber-700/80 text-amber-100 font-bold text-[10px]">
                ½
              </span>
              ½× gyenge
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-4 inline-flex items-center justify-center bg-rose-950 text-rose-300 border border-rose-700/60 font-bold text-[10px]">
                0
              </span>
              0× immunis
            </span>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-700/90 bg-[#0d131d]">
          <table className="w-full border-collapse text-center font-mono-num text-[10px]">
            <thead>
              <tr>
                <th className="sticky left-0 z-20 bg-[#111722] border-b border-r border-slate-700 px-2 py-1.5 text-left text-[10px] font-pixel text-amber-300 whitespace-nowrap">
                  Tám ↓ / Véd →
                </th>
                {ALL_TYPES.map((def) => {
                  const activeCol = hoveredCell?.def === def || selectedType === def;
                  return (
                    <th
                      key={def}
                      title={def}
                      onClick={() => setSelectedType(def)}
                      className={`border-b border-slate-700 p-0.5 cursor-pointer transition-colors ${
                        activeCol ? 'bg-slate-800' : 'bg-[#111722]'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center justify-center w-7 h-6 font-pixel font-bold text-[10px] border ${
                          TYPE_META[def].bg
                        } ${TYPE_META[def].border} ${TYPE_META[def].text}`}
                      >
                        {TYPE_META[def].short}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {ALL_TYPES.map((atk) => {
                const isSelectedRow = selectedType === atk;
                const isHoveredRow = hoveredCell?.atk === atk;
                return (
                  <tr
                    key={atk}
                    className={
                      isHoveredRow || isSelectedRow ? 'bg-slate-800/45' : ''
                    }
                  >
                    <th
                      onClick={() => setSelectedType(atk)}
                      className={`sticky left-0 z-10 border-r border-b border-slate-800 px-2 py-1 text-left cursor-pointer whitespace-nowrap transition-colors ${
                        isSelectedRow || isHoveredRow ? 'bg-slate-800' : 'bg-[#111722]'
                      }`}
                    >
                      <TypeBadge type={atk} size="xs" />
                    </th>
                    {ALL_TYPES.map((def) => {
                      const mult = getTypeEffectiveness(atk, def);
                      const isCross =
                        hoveredCell?.atk === atk && hoveredCell?.def === def;
                      const isColMatch = hoveredCell?.def === def;

                      let cellClass = 'text-slate-600';
                      let label = '·';
                      if (mult === 2) {
                        cellClass = 'bg-emerald-600/80 text-white font-bold';
                        label = '2';
                      } else if (mult === 0.5) {
                        cellClass = 'bg-amber-800/70 text-amber-100 font-semibold';
                        label = '½';
                      } else if (mult === 0) {
                        cellClass = 'bg-rose-950 text-rose-300 font-bold';
                        label = '0';
                      } else if (isColMatch || isHoveredRow) {
                        cellClass = 'bg-slate-800/55 text-slate-400';
                      }

                      return (
                        <td
                          key={def}
                          title={`${atk} → ${def}: ${formatMultiplier(mult)}`}
                          onMouseEnter={() => setHoveredCell({ atk, def })}
                          onMouseLeave={() => setHoveredCell(null)}
                          onClick={() => setSelectedType(atk)}
                          className={`border-b border-r border-slate-800/70 w-7 h-6 cursor-pointer select-none ${cellClass} ${
                            isCross ? 'ring-2 ring-inset ring-amber-300 z-10 relative' : ''
                          }`}
                        >
                          {label}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
