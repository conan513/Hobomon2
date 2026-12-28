import React, { useMemo, useState } from 'react';
import { getAbility } from '../data/abilities';
import { CREATURE_LIST, CREATURES } from '../data/creatures';
import { STARTER_ONLY_IDS, getSpeciesHabitats } from '../data/kantoRoutes';
import { getSpeciesLearnset } from '../data/learnsets';
import { MOVES, getMoveEffectTags } from '../data/moves';
import { ALL_TYPES, TYPE_META, getDefensiveMatchups } from '../data/types';
import { CreatureSpecies, CreatureType, CsovidexRecord } from '../types/game';
import { soundFx } from '../utils/sound';
import { CreatureSprite } from './PixelSprites';
import { BaseStatsTable } from './StatsBreakdownPanel';
import { TmAndMoveLibrary } from './TmAndMoveLibrary';
import { DualTypeBadges, TypeBadge } from './TypeBadge';

interface CsovidexViewProps {
  csovidex: Record<string, CsovidexRecord>;
}

type FilterMode = 'all' | 'caught' | 'chain3' | 'chain2' | 'chain1' | 'cryptids' | 'shiny';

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

export const CsovidexView: React.FC<CsovidexViewProps> = ({ csovidex }) => {
  const [selectedId, setSelectedId] = useState<string>(CREATURE_LIST[0].id);
  const [previewShiny, setPreviewShiny] = useState<boolean>(false);
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [typeFilter, setTypeFilter] = useState<CreatureType | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showTmMoves, setShowTmMoves] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'dex' | 'library'>('dex');

  const totalSpecies = CREATURE_LIST.length;
  const totalCaught = useMemo(
    () => CREATURE_LIST.filter((c) => csovidex[c.id]?.caught).length,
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

  // Precompute evolution family length for each species (1, 2, or 3)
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
      if (filterMode === 'cryptids' && !sp.isLegendary) return false;
      if (filterMode === 'shiny' && !(rec?.shinyCaught || rec?.shinySeen)) return false;
      if (filterMode === 'chain3' && chainLengthMap[sp.id] !== 3) return false;
      if (filterMode === 'chain2' && chainLengthMap[sp.id] !== 2) return false;
      if (filterMode === 'chain1' && chainLengthMap[sp.id] !== 1) return false;

      if (typeFilter !== 'ALL' && sp.type !== typeFilter && sp.secondaryType !== typeFilter) {
        return false;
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
  }, [csovidex, filterMode, typeFilter, searchQuery, chainLengthMap]);

  const activeSpecies = CREATURES[selectedId] || CREATURE_LIST[0];
  const activeChain = useMemo(() => getEvolutionChain(activeSpecies), [activeSpecies]);
  const activeRecord = csovidex[activeSpecies.id] || {
    seen: false,
    caught: false,
    shinySeen: false,
    shinyCaught: false,
    countCaught: 0
  };
  const defMatchups = getDefensiveMatchups(activeSpecies.type, activeSpecies.secondaryType);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="font-pixel text-xl sm:text-2xl text-amber-300">
            Csövidex &amp; Magyar Kriptid Lexikon
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {totalSpecies} faj (1, 2 és 3 lépcsős evolúciókkal), 18 saját típus és ★ Csillogó (Shiny) változatok!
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
              className={`px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'dex'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Csövidex ({totalSpecies})
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                setViewMode('library');
              }}
              className={`px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'library'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              TM-ek &amp; Mozdulatok (920)
            </button>
          </div>
          <div className="text-xs sm:text-sm font-mono-num text-slate-300">
            Befogva: <span className="text-amber-300 font-bold">{totalCaught}/{totalSpecies}</span>
            <span aria-hidden="true"> · </span>
            ★ Shiny: <span className="text-emerald-400 font-bold">{totalShinyCaught}/{totalSpecies}</span>
          </div>
        </div>
      </div>

      {viewMode === 'library' ? (
        <TmAndMoveLibrary
          onSelectSpecies={(speciesId) => {
            setSelectedId(speciesId);
            setViewMode('dex');
          }}
        />
      ) : (
        <>
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-2.5">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#18202c] border border-slate-700">
          {(
            [
              ['all', `Összes (${totalSpecies})`],
              ['caught', `Befogott (${totalCaught})`],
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
              className={`px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filterMode === key
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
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

          <div className="text-xs font-mono-num text-slate-400">
            Találat: <span className="text-amber-300 font-bold">{filteredSpecies.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Scrollable Species Grid (staticFrame keeps 150 cards at 60fps!) */}
        <div className="lg:col-span-7 max-h-[72vh] overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
          {filteredSpecies.length === 0 ? (
            <div className="sm:col-span-2 bg-[#18202c] border border-slate-800 p-6 text-sm text-slate-400">
              Nincs találat ebben a szűrőben. Próbálj másik keresőszót vagy típust!
            </div>
          ) : (
            filteredSpecies.map((sp) => {
              const rec = csovidex[sp.id];
              const isSelected = sp.id === activeSpecies.id;
              const chainLen = chainLengthMap[sp.id] || 1;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setSelectedId(sp.id);
                  }}
                  className={`p-2.5 border-2 text-left flex items-center gap-3 transition-colors ${
                    isSelected
                      ? 'bg-[#202b3b] border-amber-400'
                      : 'bg-[#18202c] hover:bg-[#1d2736] border-slate-700'
                  }`}
                >
                  <div className="bg-gradient-to-b from-[#1a2438] to-[#0e141f] p-1 border border-slate-700 shrink-0">
                    <CreatureSprite
                      speciesId={sp.id}
                      isShiny={previewShiny}
                      size={56}
                      showSparkles={previewShiny}
                      rimTheme={sp.isLegendary ? 'mystic' : 'urban'}
                      staticFrame={true}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-mono-num text-slate-400 flex items-center gap-1.5 flex-wrap">
                      <span>#{String(sp.dexNumber).padStart(3, '0')}</span>
                      {sp.isLegendary && <span className="text-purple-300">· Kriptid</span>}
                      {!sp.isLegendary && chainLen > 1 && (
                        <span className="text-sky-300/90">
                          · {sp.evolutionStage || 1}/{chainLen}
                        </span>
                      )}
                    </div>
                    <div className="font-pixel text-xs sm:text-sm text-white truncate">
                      {sp.name}
                    </div>
                    <div className="mt-1">
                      <DualTypeBadges primary={sp.type} secondary={sp.secondaryType} size="xs" />
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {rec?.caught ? (
                        <span className="text-emerald-400 font-semibold">
                          Befogva ({rec.countCaught}x)
                        </span>
                      ) : rec?.seen ? (
                        <span className="text-amber-200">Látott</span>
                      ) : (
                        <span>Ismeretlen nyom</span>
                      )}
                      {rec?.shinyCaught && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-amber-300 font-bold">★ Shiny</span>
                        </>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Sticky Detailed Dossier + Animated Showcase + Evolution Chain */}
        <div className="lg:col-span-5 lg:sticky lg:top-4 bg-[#18202c] border-2 border-slate-700 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <div className="text-xs font-mono-num text-slate-400">
                #{String(activeSpecies.dexNumber).padStart(3, '0')} · {activeSpecies.rarity}
              </div>
              <h3 className="font-pixel text-xl text-amber-300 mt-0.5">
                {activeSpecies.name}
              </h3>
              <div className="text-xs text-slate-300">{activeSpecies.title}</div>
            </div>

            {/* Interactive Normal vs Shiny Color Toggle */}
            <div className="inline-flex items-center p-0.5 bg-[#12171f] border border-slate-700 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  setPreviewShiny(false);
                }}
                className={`px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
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
                className={`px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  previewShiny
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                ★ Shiny
              </button>
            </div>
          </div>

          {/* Large Animated HD-2D Pixel Sprite Showcase */}
          <div className="relative bg-gradient-to-b from-[#1a2438] via-[#121928] to-[#0d121d] border border-slate-700 py-5 flex flex-col items-center justify-center overflow-hidden">
            <div
              className="w-40 h-40 rounded-full blur-2xl absolute pointer-events-none"
              style={{
                background: previewShiny
                  ? 'rgba(250, 204, 21, 0.22)'
                  : activeSpecies.isLegendary
                  ? 'rgba(168, 85, 247, 0.24)'
                  : 'rgba(245, 158, 11, 0.14)'
              }}
            />
            <CreatureSprite
              speciesId={activeSpecies.id}
              isShiny={previewShiny}
              size={148}
              rimTheme={activeSpecies.isLegendary ? 'mystic' : 'urban'}
            />
            <span className="relative z-10 text-xs text-slate-300 mt-1.5">
              {previewShiny
                ? '★ Ritka Csillogó (Shiny) eltérő színpaletta & csillag-aura'
                : 'Animált HD-2D modell'}
            </span>
          </div>

          <p className="text-sm text-slate-200 leading-relaxed">
            {activeSpecies.lore}
          </p>

          {/* Clickable Evolution Chain (supports branching evolutions like Eevee) */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <div className="text-xs font-semibold text-slate-300">
              {activeChain[0]?.branchEvolutions && activeChain[0].branchEvolutions.length > 1
                ? `Evolúciós lánc (Elágazó — ${activeChain[0].branchEvolutions.length} irány):`
                : `Evolúciós lánc (${activeChain.length === 1 ? 'Egyedülálló forma' : `${activeChain.length} lépcsős`}):`}
            </div>
            {activeChain[0]?.branchEvolutions && activeChain[0].branchEvolutions.length > 1 ? (
              <div className="flex flex-wrap items-center gap-2">
                {(() => {
                  const baseSp = activeChain[0];
                  const isBaseCurr = baseSp.id === activeSpecies.id;
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playSelect();
                        setSelectedId(baseSp.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 border text-left transition-colors ${
                        isBaseCurr
                          ? 'bg-[#253147] border-amber-400 text-amber-200'
                          : 'bg-[#12171f] hover:bg-[#1a2230] border-slate-700 text-slate-300'
                      }`}
                    >
                      <CreatureSprite
                        speciesId={baseSp.id}
                        isShiny={previewShiny}
                        size={28}
                        showSparkles={false}
                        staticFrame={true}
                      />
                      <div className="leading-tight">
                        <div className="text-[10px] font-mono-num text-slate-400">
                          #{String(baseSp.dexNumber).padStart(3, '0')}
                        </div>
                        <div className="text-[11px] font-semibold whitespace-nowrap">
                          {baseSp.name}
                        </div>
                      </div>
                    </button>
                  );
                })()}
                <span className="text-[10px] font-mono-num text-emerald-300 shrink-0">
                  Lv.{activeChain[0].evolveLevel ?? 22} →
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeChain[0].branchEvolutions.map((opt) => {
                    const targetSp = CREATURES[opt.speciesId];
                    if (!targetSp) return null;
                    const isCurr = targetSp.id === activeSpecies.id;
                    return (
                      <button
                        key={opt.speciesId}
                        type="button"
                        onClick={() => {
                          soundFx.playSelect();
                          setSelectedId(targetSp.id);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2 py-1 border text-left transition-colors ${
                          isCurr
                            ? 'bg-[#253147] border-amber-400 text-amber-200'
                            : 'bg-[#12171f] hover:bg-[#1a2230] border-slate-700 text-slate-300'
                        }`}
                      >
                        <CreatureSprite
                          speciesId={targetSp.id}
                          isShiny={previewShiny}
                          size={28}
                          showSparkles={false}
                          staticFrame={true}
                        />
                        <div className="leading-tight">
                          <div className="text-[10px] font-mono-num text-slate-400">
                            #{String(targetSp.dexNumber).padStart(3, '0')}
                          </div>
                          <div className="text-[11px] font-semibold whitespace-nowrap">
                            {targetSp.name}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                {activeChain.map((stageSp, idx) => {
                  const isCurr = stageSp.id === activeSpecies.id;
                  const prevSp = idx > 0 ? activeChain[idx - 1] : null;
                  return (
                    <React.Fragment key={stageSp.id}>
                      {prevSp && (
                        <span className="text-[10px] font-mono-num text-emerald-300 px-1 shrink-0">
                          Lv.{prevSp.evolveLevel ?? '?'} →
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          soundFx.playSelect();
                          setSelectedId(stageSp.id);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2 py-1 border text-left transition-colors ${
                          isCurr
                            ? 'bg-[#253147] border-amber-400 text-amber-200'
                            : 'bg-[#12171f] hover:bg-[#1a2230] border-slate-700 text-slate-300'
                        }`}
                      >
                        <CreatureSprite
                          speciesId={stageSp.id}
                          isShiny={previewShiny}
                          size={28}
                          showSparkles={false}
                          staticFrame={true}
                        />
                        <div className="leading-tight">
                          <div className="text-[10px] font-mono-num text-slate-400">
                            #{String(stageSp.dexNumber).padStart(3, '0')}
                          </div>
                          <div className="text-[11px] font-semibold whitespace-nowrap">
                            {stageSp.name}
                          </div>
                        </div>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>

          <div className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-800">
            <div className="flex items-center flex-wrap gap-2">
              <span className="text-slate-400">Típus:</span>
              <DualTypeBadges
                primary={activeSpecies.type}
                secondary={activeSpecies.secondaryType}
                size="xs"
              />
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-slate-400">Kedvenc csali:</span>{' '}
              <span className="text-amber-300 font-semibold">
                {activeSpecies.favoriteDrink}
              </span>
            </div>

            <div>
              <span className="text-slate-400">Gyűjteményi státusz:</span>{' '}
              <span>
                {activeRecord.caught
                  ? `Befogva (${activeRecord.countCaught} db)`
                  : activeRecord.seen
                  ? 'Csak harcban látott'
                  : 'Még felfedezésre vár'}
              </span>
            </div>

            {(() => {
              const habitats = getSpeciesHabitats(activeSpecies.id);
              const isStarter = STARTER_ONLY_IDS.has(activeSpecies.id);
              return (
                <div className="pt-1">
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
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {habitats.map((h) => (
                        <span
                          key={`${h.zoneId}-${h.isShrine ? 'shrine' : 'wild'}`}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 border text-[10.5px] font-mono-num ${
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
                              : `${h.totalRate}% · Lv.${h.minLv === h.maxLv ? h.minLv : `${h.minLv}–${h.maxLv}`}`}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            {activeSpecies.abilities && activeSpecies.abilities.length > 0 && (
              <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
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

          {/* PokémonDB-Style 6-Stat Base Stats Table with Bars & Lv.100 Min/Max */}
          <div className="pt-3 border-t border-slate-800">
            <BaseStatsTable species={activeSpecies} />
          </div>

          {/* Defensive Type Matchups */}
          <div className="pt-3 border-t border-slate-800 space-y-2 text-[11px]">
            <div className="font-semibold text-slate-300">Típusérzékenység (Védekezés):</div>
            {(defMatchups.quad.length > 0 || defMatchups.strong.length > 0) && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-rose-400 font-semibold mr-1">Gyenge:</span>
                {defMatchups.quad.map((t) => (
                  <span key={`4-${t}`} className="inline-flex items-center gap-0.5">
                    <TypeBadge type={t} size="xs" />
                    <span className="font-mono-num text-[10px] text-rose-300 font-bold">4×</span>
                  </span>
                ))}
                {defMatchups.strong.map((t) => (
                  <TypeBadge key={`2-${t}`} type={t} size="xs" />
                ))}
              </div>
            )}
            {(defMatchups.weak.length > 0 || defMatchups.quarter.length > 0) && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-emerald-400 font-semibold mr-1">Ellenáll:</span>
                {defMatchups.quarter.map((t) => (
                  <span key={`q-${t}`} className="inline-flex items-center gap-0.5">
                    <TypeBadge type={t} size="xs" />
                    <span className="font-mono-num text-[10px] text-emerald-300 font-bold">¼×</span>
                  </span>
                ))}
                {defMatchups.weak.map((t) => (
                  <TypeBadge key={`h-${t}`} type={t} size="xs" />
                ))}
              </div>
            )}
            {defMatchups.immune.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-sky-300 font-semibold mr-1">Immunis (0×):</span>
                {defMatchups.immune.map((t) => (
                  <TypeBadge key={`0-${t}`} type={t} size="xs" />
                ))}
              </div>
            )}
          </div>

          {/* Learnset Table (Level / Evolution + collapsible TM section) */}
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
                  <div className="grid grid-cols-[44px_1fr_auto] items-center gap-2">
                    <span
                      className={`font-mono-num text-[10px] ${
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
                        <span className="text-[10px] text-purple-300">· {tags.join(', ')}</span>
                      )}
                    </div>
                    <span className="font-mono-num text-[10px] text-slate-400 whitespace-nowrap">
                      {cat} · {mv.power > 0 ? mv.power : '—'} / {mv.accuracy}% · PP {mv.maxPp}
                    </span>
                  </div>
                  <p className="pl-[52px] text-[10.5px] leading-snug text-slate-400">
                    {mv.description}
                  </p>
                </div>
              );
            };

            return (
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="text-xs font-semibold text-amber-300">
                    Mozdulattábla ({levelEntries.length} szint + {tmEntries.length} TM)
                  </div>
                  {tmEntries.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowTmMoves((v) => !v)}
                      className="text-[10px] font-semibold text-sky-300 hover:text-sky-200 underline underline-offset-2"
                    >
                      {showTmMoves ? 'TM lista elrejtése' : `TM lista mutatása (${tmEntries.length})`}
                    </button>
                  )}
                </div>
                <div className="border-t border-slate-800 divide-y divide-slate-800/80 text-[11px] max-h-96 overflow-y-auto pr-1">
                  {levelEntries.map(renderMoveRow)}
                  {showTmMoves && tmEntries.map(renderMoveRow)}
                </div>
              </div>
            );
          })()}
        </div>
      </div>
        </>
      )}
    </div>
  );
};
