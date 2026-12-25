import React, { useState } from 'react';
import { getAbility } from '../data/abilities';
import { getBstTierMeta } from '../data/bstBalance';
import {
  EV_MAX_PER_STAT,
  EV_MAX_TOTAL,
  IV_MAX_PER_STAT,
  NATURE_LIST,
  STAT_KEYS,
  STAT_META,
  getEffectiveNatureId,
  getEvYield,
  getIvRating,
  getNature,
  getSpeciesBaseStats,
  getStatBarColor,
  getStatMinMaxAt100,
  getTotalStats,
  toGen6ReferenceSpec
} from '../data/statsAndNatures';
import { CreatureInstance, CreatureSpecies, NatureId } from '../types/game';
import { StatHexChart } from './StatHexChart';

interface BaseStatsTableProps {
  species: CreatureSpecies;
  title?: string;
}

/**
 * Classic PokémonDB-inspired horizontal Base Stats table (HP, Atk, Def, Sp. Atk, Sp. Def, Speed, Total)
 * with colored proportional bars and Lv. 100 Min / Max range columns.
 */
export const BaseStatsTable: React.FC<BaseStatsTableProps> = ({
  species,
  title = 'Base stats'
}) => {
  const base = getSpeciesBaseStats(species);
  const total = getTotalStats(base);
  const tierMeta = getBstTierMeta(species);
  const evYield = getEvYield(species);
  const evYieldText = STAT_KEYS.filter((k) => evYield[k])
    .map((k) => `+${evYield[k]} ${STAT_META[k].label}`)
    .join(', ');

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="font-pixel text-sm text-amber-300">{title}</h4>
        <span className="text-[11px] text-slate-400">Lv. 100 Min / Max</span>
      </div>

      <div className="flex justify-center py-1">
        <StatHexChart
          stats={base}
          maxStat={Math.max(130, ...STAT_KEYS.map((k) => base[k]))}
          size={204}
        />
      </div>

      <div className="border-t border-slate-800 divide-y divide-slate-800/80 text-xs">
        {STAT_KEYS.map((key) => {
          const val = base[key];
          const { min, max } = getStatMinMaxAt100(val, key === 'hp', species.fixedOneHp);
          const maxBarRef = Math.max(160, ...STAT_KEYS.map((k) => base[k]));
          const barPct = Math.min(100, Math.max(8, Math.round((val / maxBarRef) * 100)));
          const barColor = getStatBarColor(val, 160);

          return (
            <div
              key={key}
              className="grid grid-cols-[64px_34px_1fr_36px_36px] items-center gap-2 py-1.5 font-mono-num"
            >
              <span className="text-slate-400 font-sans text-right pr-1">
                {STAT_META[key].label}
              </span>
              <span className="font-bold text-slate-100 text-right">{val}</span>
              <div className="h-2.5 bg-slate-900/90 border border-slate-800 overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${barPct}%`, backgroundColor: barColor }}
                />
              </div>
              <span className="text-slate-400 text-right">{min}</span>
              <span className="text-slate-200 font-semibold text-right">{max}</span>
            </div>
          );
        })}

        <div className="grid grid-cols-[64px_34px_1fr_36px_36px] items-center gap-2 py-1.5 font-mono-num bg-[#12171f]/60">
          <span className="text-slate-400 font-sans text-right pr-1">BST</span>
          <span className="font-bold text-amber-300 text-right">{total}</span>
          <span className="text-[10px] font-sans text-slate-400 pl-1">
            {tierMeta
              ? `${tierMeta.label} (${
                  tierMeta.range[0] === tierMeta.range[1]
                    ? tierMeta.range[0]
                    : `${tierMeta.range[0]}–${tierMeta.range[1]}`
                })`
              : '6 stat alapösszeg'}
          </span>
          <span className="text-[10px] font-sans text-slate-500 text-right">Min</span>
          <span className="text-[10px] font-sans text-slate-400 text-right">Max</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-slate-400">
        <span>
          Legyőzéskor EV yield: <strong className="text-sky-300 font-mono-num">{evYieldText}</strong>
        </span>
        <span className="text-slate-500">
          Max EV fixen {EV_MAX_PER_STAT}/stat · {EV_MAX_TOTAL} összesen
        </span>
      </div>

      {species.abilities && species.abilities.length > 0 && (
        <div className="pt-2 border-t border-slate-800/80 space-y-1 text-[11px]">
          <div className="text-slate-400 font-semibold">Lehetséges képességek:</div>
          <div className="space-y-1">
            {species.abilities.map((slot) => {
              const ab = getAbility(slot.id);
              return (
                <div key={`${slot.id}-${slot.isHidden ? 'h' : 'n'}`} className="leading-snug">
                  <span className={slot.isHidden ? 'text-purple-300 font-semibold' : 'text-amber-200 font-semibold'}>
                    {ab?.name ?? slot.id}
                  </span>
                  {slot.isHidden && (
                    <span className="text-purple-400/90 text-[10px] ml-1">(Rejtett)</span>
                  )}
                  {ab?.description && (
                    <span className="text-slate-400"> — {ab.description}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {species.fixedOneHp && (
        <p className="text-[11px] text-amber-300/90">
          Különleges szabály: a HP érték mindig fixen 1 (Shedinja-típusú mechanika).
        </p>
      )}
    </div>
  );
};

interface CreatureDetailedStatsProps {
  creature: CreatureInstance;
  species: CreatureSpecies;
  mintCount?: number;
  onApplyMint?: (natureId: NatureId) => void;
}

/**
 * Full per-creature IV / EV / Nature (+Mint override) breakdown table for Party & Storage cards.
 */
export const CreatureDetailedStats: React.FC<CreatureDetailedStatsProps> = ({
  creature,
  species,
  mintCount = 0,
  onApplyMint
}) => {
  const [showSpecJson, setShowSpecJson] = useState(false);
  const [showMintPicker, setShowMintPicker] = useState(false);
  const base = getSpeciesBaseStats(species);
  const ivs = creature.ivs || { hp: 0, atk: 0, def: 0, spAtk: 0, spDef: 0, spd: 0 };
  const evs = creature.evs || { hp: 0, atk: 0, def: 0, spAtk: 0, spDef: 0, spd: 0 };
  const currentStats = {
    hp: creature.maxHp,
    atk: creature.atk,
    def: creature.def,
    spAtk: creature.spAtk ?? base.spAtk,
    spDef: creature.spDef ?? base.spDef,
    spd: creature.spd
  };

  const baseTotal = getTotalStats(base);
  const ivTotal = getTotalStats(ivs);
  const evTotal = getTotalStats(evs);

  const innateNature = getNature(creature.nature);
  const effectiveNature = getNature(getEffectiveNatureId(creature));
  const hasMintOverride = Boolean(creature.mintNature && creature.mintNature !== creature.nature);

  return (
    <div className="space-y-3 pt-3 border-t border-slate-800 text-xs">
      {/* Nature & Mint Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#12171f] border border-slate-800 px-2.5 py-2">
        <div className="space-y-0.5">
          <div className="text-slate-200 font-semibold flex items-center flex-wrap gap-1.5">
            <span>
              Természet <span className="text-slate-500 font-normal">(véletlenszerű)</span>:{' '}
              <span className="text-amber-300">{innateNature.huName}</span>{' '}
              <span className="text-slate-400 font-normal">({innateNature.enName})</span>
            </span>
            {hasMintOverride && (
              <span className="text-sky-300 text-[11px] font-normal">
                · Menta hatás: {effectiveNature.huName} ({effectiveNature.enName})
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-400">
            {effectiveNature.increased && effectiveNature.decreased ? (
              <>
                <span className="text-emerald-400 font-semibold">
                  ▲ {STAT_META[effectiveNature.increased].label} +10%
                </span>
                <span aria-hidden="true"> · </span>
                <span className="text-rose-400 font-semibold">
                  ▼ {STAT_META[effectiveNature.decreased].label} -10%
                </span>
              </>
            ) : (
              <span>Semleges természet (minden stat 1,0×)</span>
            )}
          </div>
        </div>

        <span className="text-[10px] font-mono-num text-slate-400">
          {getIvRating(ivTotal)}
        </span>
      </div>

      {/* Active Ability */}
      {(() => {
        const activeAb = getAbility(creature.abilityId);
        if (!activeAb) return null;
        return (
          <div className="bg-[#12171f] border border-slate-800 px-2.5 py-1.5 text-[11px] leading-snug">
            <span className="text-slate-400">Képesség: </span>
            <span className={creature.isHiddenAbility ? 'text-purple-300 font-semibold' : 'text-amber-300 font-semibold'}>
              {activeAb.name}
            </span>
            {creature.isHiddenAbility && (
              <span className="text-purple-400/90 text-[10px] ml-1">(Rejtett)</span>
            )}
            <span className="text-slate-400"> — {activeAb.description}</span>
          </div>
        );
      })()}

      <div className="flex justify-center py-1 bg-slate-950/40 border border-slate-800/80">
        <StatHexChart
          stats={currentStats}
          maxStat={Math.max(40, ...STAT_KEYS.map((k) => currentStats[k]))}
          size={196}
          boostedStat={effectiveNature.increased}
          loweredStat={effectiveNature.decreased}
        />
      </div>

      {/* Classic 6-Stat Base / IV / EV / Current Table */}
      <div className="border-t border-slate-800 divide-y divide-slate-800/80">
        <div className="grid grid-cols-[58px_32px_1fr_36px_38px_38px] items-center gap-1.5 py-1 text-[10px] text-slate-400 font-semibold">
          <span className="text-right pr-1">Stat</span>
          <span className="text-right">Base</span>
          <span className="pl-1">Erősség</span>
          <span className="text-right">IV</span>
          <span className="text-right">EV</span>
          <span className="text-right text-slate-200">Akt.</span>
        </div>

        {STAT_KEYS.map((key) => {
          const bVal = base[key];
          const ivVal = ivs[key];
          const evVal = evs[key];
          const cVal = currentStats[key];
          const isBoosted = effectiveNature.increased === key;
          const isLowered = effectiveNature.decreased === key;
          const barPct = Math.min(100, Math.max(8, Math.round((bVal / 160) * 100)));
          const evPct = Math.round((evVal / EV_MAX_PER_STAT) * 100);

          return (
            <div
              key={key}
              className="grid grid-cols-[58px_32px_1fr_36px_38px_38px] items-center gap-1.5 py-1.5 font-mono-num"
            >
              <span
                className={`font-sans text-[11px] text-right pr-1 whitespace-nowrap ${
                  isBoosted
                    ? 'text-emerald-400 font-semibold'
                    : isLowered
                    ? 'text-rose-400 font-semibold'
                    : 'text-slate-300'
                }`}
              >
                {STAT_META[key].label}
                {isBoosted ? '▲' : isLowered ? '▼' : ''}
              </span>

              <span className="text-slate-300 text-right">{bVal}</span>

              <div className="space-y-0.5">
                <div className="h-2 bg-slate-900 border border-slate-800 overflow-hidden">
                  <div
                    className="h-full"
                    style={{
                      width: `${barPct}%`,
                      backgroundColor: getStatBarColor(bVal, 160)
                    }}
                  />
                </div>
                {evVal > 0 && (
                  <div className="h-1 bg-slate-900 overflow-hidden">
                    <div
                      className="h-full bg-sky-400"
                      style={{ width: `${evPct}%` }}
                    />
                  </div>
                )}
              </div>

              {(() => {
                const isHyperTrained = Boolean(creature.hyperTrained?.[key]);
                return (
                  <span
                    title={
                      isHyperTrained
                        ? `Eredeti IV: ${ivVal} (Hyper Trained → 31)`
                        : `Eredeti IV: ${ivVal}`
                    }
                    className={`text-right ${
                      isHyperTrained
                        ? 'text-sky-300 font-bold'
                        : ivVal === IV_MAX_PER_STAT
                        ? 'text-amber-300 font-bold'
                        : ivVal >= 25
                        ? 'text-emerald-300'
                        : ivVal <= 5
                        ? 'text-rose-400'
                        : 'text-slate-300'
                    }`}
                  >
                    {isHyperTrained ? '31*' : ivVal}
                  </span>
                );
              })()}

              <span
                className={`text-right ${
                  evVal >= EV_MAX_PER_STAT
                    ? 'text-sky-300 font-bold'
                    : evVal > 0
                    ? 'text-sky-200'
                    : 'text-slate-500'
                }`}
              >
                {evVal}
              </span>

              <span
                className={`text-right font-bold ${
                  isBoosted
                    ? 'text-emerald-300'
                    : isLowered
                    ? 'text-rose-300'
                    : 'text-white'
                }`}
              >
                {cVal}
              </span>
            </div>
          );
        })}

        <div className="grid grid-cols-[58px_32px_1fr_36px_38px_38px] items-center gap-1.5 py-1.5 font-mono-num bg-[#12171f]/60 text-[11px]">
          <span className="font-sans text-right pr-1 text-slate-400">Total</span>
          <span className="text-right font-bold text-amber-300">{baseTotal}</span>
          <span className="font-sans text-[10px] text-slate-500 pl-1">
            Fix max {EV_MAX_PER_STAT}/{EV_MAX_TOTAL}, fejlődéskor megmarad
          </span>
          <span className="text-right text-slate-300">{ivTotal}</span>
          <span className="text-right text-sky-300">
            {evTotal}/{EV_MAX_TOTAL}
          </span>
          <span className="text-right text-slate-500">—</span>
        </div>
      </div>

      {/* Optional Nature Mint Override Control + Gen 6+ Spec JSON Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
        {onApplyMint ? (
          <div className="flex flex-wrap items-center gap-2">
            {mintCount > 0 ? (
              !showMintPicker ? (
                <button
                  type="button"
                  onClick={() => setShowMintPicker(true)}
                  className="px-2 py-0.5 bg-[#12171f] hover:bg-slate-800 border border-sky-500/50 text-sky-300 text-[10px] transition-colors"
                >
                  Opcionális Menta ({mintCount} db)
                </button>
              ) : (
                <>
                  <select
                    aria-label="Opcionális Menta alkalmazása"
                    value=""
                    onChange={(e) => {
                      const picked = e.target.value as NatureId;
                      if (picked) {
                        onApplyMint(picked);
                        setShowMintPicker(false);
                      }
                    }}
                    className="px-2 py-1 bg-[#12171f] border border-sky-500/60 text-sky-200 text-[11px] focus:outline-none focus:border-amber-400"
                  >
                    <option value="">Menta hatás választása...</option>
                    {NATURE_LIST.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.huName} ({n.enName}){' '}
                        {n.increased && n.decreased
                          ? `— +${STAT_META[n.increased].short} / -${STAT_META[n.decreased].short}`
                          : '— Semleges'}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowMintPicker(false)}
                    className="px-1.5 py-0.5 text-slate-400 hover:text-slate-200 text-[10px]"
                  >
                    Mégse
                  </button>
                </>
              )
            ) : (
              <span className="text-slate-500 text-[10px]">
                A természet automatikusan sorsolt (opcionális Menta a Trafikban).
              </span>
            )}
          </div>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={() => setShowSpecJson((v) => !v)}
          className="px-2 py-0.5 bg-[#12171f] hover:bg-slate-800 border border-slate-700 text-[10px] font-mono-num text-slate-300 transition-colors"
        >
          {showSpecJson ? 'Spec JSON elrejtése' : 'Spec JSON'}
        </button>
      </div>

      {showSpecJson && (
        <pre className="p-2.5 bg-[#0a0d12] border border-slate-800 text-[10px] font-mono-num text-emerald-300/90 overflow-x-auto max-h-52 leading-relaxed">
          {JSON.stringify(toGen6ReferenceSpec(creature, species), null, 2)}
        </pre>
      )}
    </div>
  );
};
