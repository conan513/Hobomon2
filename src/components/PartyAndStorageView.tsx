import React, { useState } from 'react';
import { getAbility } from '../data/abilities';
import { CREATURES } from '../data/creatures';
import { ITEMS } from '../data/items';
import { getRemindableMoves } from '../data/learnsets';
import { MOVES, getMoveEffectTags } from '../data/moves';
import {
  STAT_META,
  getEffectiveNatureId,
  getNature,
  getTotalStats
} from '../data/statsAndNatures';
import { getEffectiveTcgRarity, getTcgRarityMeta } from '../data/tcgRarity';
import { CreatureInstance, NatureId } from '../types/game';
import { soundFx } from '../utils/sound';
import { BaitItemSprite, CreatureSprite } from './PixelSprites';
import { RarityBadge, RaritySymbol } from './RarityBadge';
import { CreatureDetailedStats } from './StatsBreakdownPanel';
import { DualTypeBadges, TypeBadge } from './TypeBadge';

interface PartyAndStorageViewProps {
  party: CreatureInstance[];
  storage: CreatureInstance[];
  inventory: Record<string, number>;
  onSetLead: (index: number) => void;
  onMoveToStorage: (partyIndex: number) => void;
  onWithdrawFromStorage: (storageIndex: number) => void;
  onHealAllAtStand: () => void;
  onUseOutBattleHeal: (itemId: string, partyIndex: number) => void;
  onApplyMint?: (partyIndex: number, natureId: NatureId) => void;
  onSetMove?: (partyIndex: number, slotIndex: number, moveId: string) => void;
}

export const PartyAndStorageView: React.FC<PartyAndStorageViewProps> = ({
  party,
  storage,
  inventory,
  onSetLead,
  onMoveToStorage,
  onWithdrawFromStorage,
  onHealAllAtStand,
  onUseOutBattleHeal,
  onApplyMint,
  onSetMove
}) => {
  const [expandedUid, setExpandedUid] = useState<string | null>(party[0]?.uid || null);
  const [remindSlotMap, setRemindSlotMap] = useState<Record<string, number>>({});
  const healItems = Object.values(ITEMS).filter(
    (i) => i.category === 'heal' && (i.healAmount || i.revive)
  );
  const mintCount = inventory.term_menta || 0;

  return (
    <div className="space-y-8">
      {/* Header & Quick Full Heal */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="font-pixel text-xl sm:text-2xl text-amber-300">
            Aktív Csapat ({party.length}/6)
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Az első helyen álló Csövimon lép pályára a harcok kezdetekor. Lv. 16 elérésekor a kezdő lények átalakulnak!
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundFx.playHeal();
            onHealAllAtStand();
          }}
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-pixel text-xs border border-emerald-400 transition-colors whitespace-nowrap shrink-0"
        >
          Lángos-Pihenő (Teljes Gyógyítás)
        </button>
      </div>

      {/* Active Party Grid (max 6, single-level cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {party.map((mon, idx) => {
          const sp = CREATURES[mon.speciesId];
          const caughtItem = ITEMS[mon.caughtWithItemId] || ITEMS.apropenz;
          const hpPct = Math.round((mon.currentHp / Math.max(1, mon.maxHp)) * 100);
          const effNature = getNature(getEffectiveNatureId(mon));
          const evTotal = mon.evs ? getTotalStats(mon.evs) : 0;
          const effRarity = getEffectiveTcgRarity(mon, sp);
          const rarityMeta = getTcgRarityMeta(effRarity);
          const isExpanded = expandedUid === mon.uid;

          return (
            <div
              key={mon.uid}
              className="bg-[#18202c] border-2 p-4 flex flex-col justify-between gap-4"
              style={{
                borderColor: rarityMeta.rank >= 3 ? rarityMeta.badgeBorder : '#334155',
                boxShadow:
                  rarityMeta.rank >= 6 ? '0 0 18px rgba(250,204,21,0.18)' : undefined
              }}
            >
              <div>
                <div className="flex items-start gap-4">
                  <div className="bg-gradient-to-b from-[#1a2438] to-[#0e141f] p-2 border border-slate-700 shrink-0">
                    <CreatureSprite
                      speciesId={mon.speciesId}
                      isShiny={mon.isShiny}
                      rarity={effRarity}
                      isReverseHolo={mon.isReverseHolo}
                      size={92}
                      rimTheme={sp.isLegendary ? 'mystic' : 'urban'}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-slate-400 flex items-center flex-wrap gap-1.5">
                      <span>{idx === 0 ? '★ Kezdő Harcos' : `${idx + 1}. Csapattag`}</span>
                      {mon.isShiny && (
                        <span className="text-amber-300 font-semibold">· ★ Shiny</span>
                      )}
                    </div>
                    <h3 className="font-pixel text-base text-white truncate mt-0.5">
                      {sp.name}
                    </h3>
                    <div className="mt-1 flex items-center flex-wrap gap-1.5">
                      <DualTypeBadges primary={sp.type} secondary={sp.secondaryType} size="xs" />
                      <RarityBadge rarity={effRarity} isReverseHolo={mon.isReverseHolo} />
                    </div>
                    <div className="text-xs font-mono-num text-slate-300 mt-1">
                      Lv. {mon.level} · TP {mon.xp}/{mon.nextLevelXp}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-1">
                      <span className="text-amber-200 font-semibold">{effNature.huName}</span>
                      {effNature.increased && effNature.decreased ? (
                        <span className="font-mono-num text-[10px]">
                          (<span className="text-emerald-400">+{STAT_META[effNature.increased].short}</span>/
                          <span className="text-rose-400">-{STAT_META[effNature.decreased].short}</span>)
                        </span>
                      ) : (
                        <span className="text-[10px]">(semleges)</span>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num text-sky-300">EV {evTotal}/510</span>
                    </div>
                    {(() => {
                      const ab = getAbility(mon.abilityId);
                      if (!ab) return null;
                      return (
                        <div
                          title={ab.description}
                          className="text-[11px] text-slate-400 mt-0.5 truncate cursor-help"
                        >
                          Képesség:{' '}
                          <span className={mon.isHiddenAbility ? 'text-purple-300 font-semibold' : 'text-emerald-300 font-semibold'}>
                            {ab.name}
                          </span>
                          {mon.isHiddenAbility ? ' (Rejtett)' : ''}
                        </div>
                      );
                    })()}

                    {/* HP Bar */}
                    <div className="mt-2">
                      <div className="h-2.5 bg-slate-900 border border-slate-700 overflow-hidden">
                        <div
                          className={`h-full transition-transform duration-200 origin-left ${
                            hpPct > 50
                              ? 'bg-emerald-500'
                              : hpPct > 20
                              ? 'bg-amber-500'
                              : 'bg-red-600'
                          }`}
                          style={{ transform: `scaleX(${hpPct / 100})` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] font-mono-num text-slate-400 mt-1">
                        <span>
                          HP {mon.currentHp}/{mon.maxHp}
                        </span>
                        <span>
                          Tám {mon.atk} · SpT {mon.spAtk ?? '—'} · Seb {mon.spd}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Moves summary as clean unboxed list */}
                <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-300 space-y-1">
                  <div className="text-[11px] text-slate-400">
                    Meggyőzve ezzel: <span className="text-amber-200">{caughtItem.shortName}</span> · Helyszín: {mon.caughtZone}
                  </div>
                  <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-300">
                    {mon.moves.map((m, mIdx) => {
                      const mv = MOVES[m.moveId];
                      if (!mv) return null;
                      const cat =
                        mv.category === 'status'
                          ? 'Státusz'
                          : mv.category === 'special'
                          ? `Spec ${mv.power}`
                          : mv.power > 0
                          ? `Fiz ${mv.power}`
                          : 'Gyógyít';
                      const tags = getMoveEffectTags(mv);
                      return (
                        <div
                          key={`${m.moveId}-${mIdx}`}
                          className="px-2 py-1.5 bg-[#12171f] border border-slate-800 space-y-0.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 min-w-0">
                              <TypeBadge type={mv.type} size="xs" short />
                              <span className="font-medium text-slate-100 truncate">{mv.name}</span>
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono-num shrink-0">
                              {cat} · {mv.accuracy}% · {m.currentPp}/{mv.maxPp}
                            </span>
                          </div>
                          <p className="text-[10.5px] leading-snug text-slate-400">
                            {mv.description}
                          </p>
                          {tags.length > 0 && (
                            <div className="text-[10px] text-sky-300/90">
                              {tags.join(' · ')}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                {isExpanded && (
                  <>
                    <CreatureDetailedStats
                      creature={mon}
                      species={sp}
                      mintCount={mintCount}
                      onApplyMint={
                        onApplyMint ? (natureId) => onApplyMint(idx, natureId) : undefined
                      }
                    />

                    {/* Move Reminder (Újratanuló) — zero swap anxiety */}
                    {onSetMove && (() => {
                      const remindable = getRemindableMoves(mon, sp).filter(
                        (e) => !mon.moves.some((m) => m.moveId === e.moveId)
                      );
                      if (remindable.length === 0) return null;
                      const defaultSlot = mon.moves.length < 4 ? mon.moves.length : 0;
                      const chosenSlot = remindSlotMap[mon.uid] ?? defaultSlot;
                      return (
                        <div className="mt-3 pt-3 border-t border-slate-800 space-y-2 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-amber-300">
                              Move Reminder (Újratanulható skillek)
                            </span>
                            {mon.moves.length === 4 ? (
                              <select
                                aria-label="Cserélendő mozdulat helye"
                                value={chosenSlot}
                                onChange={(e) =>
                                  setRemindSlotMap((prev) => ({
                                    ...prev,
                                    [mon.uid]: Number(e.target.value)
                                  }))
                                }
                                className="px-2 py-0.5 bg-[#12171f] border border-slate-700 text-slate-200 text-[11px]"
                              >
                                {mon.moves.map((m, sIdx) => (
                                  <option key={m.moveId} value={sIdx}>
                                    Csere: {sIdx + 1}. {MOVES[m.moveId]?.name || m.moveId}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <span className="text-[11px] text-emerald-400">
                                Üres slot szabad ({mon.moves.length}/4)
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {remindable.map((entry) => {
                              const mv = MOVES[entry.moveId];
                              if (!mv) return null;
                              const srcLabel =
                                entry.source === 'evolution'
                                  ? 'Evo'
                                  : entry.source === 'tm'
                                  ? 'TM'
                                  : `Lv.${entry.level}`;
                              const cat =
                                mv.category === 'status'
                                  ? 'Státusz'
                                  : mv.category === 'special'
                                  ? `Spec ${mv.power}`
                                  : mv.power > 0
                                  ? `Fiz ${mv.power}`
                                  : 'Gyógyít';
                              const tags = getMoveEffectTags(mv);
                              return (
                                <button
                                  key={entry.moveId}
                                  type="button"
                                  onClick={() => onSetMove(idx, chosenSlot, entry.moveId)}
                                  className="text-left px-2 py-1.5 bg-[#12171f] hover:bg-slate-800 border border-slate-700 hover:border-amber-400 text-[11px] text-slate-200 transition-colors space-y-0.5"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 min-w-0">
                                      <span className="text-slate-400 font-mono-num shrink-0">{srcLabel}</span>
                                      <TypeBadge type={mv.type} size="xs" short />
                                      <span className="font-medium truncate">{mv.name}</span>
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono-num shrink-0">
                                      {cat} · {mv.accuracy}%
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] leading-snug text-slate-400">
                                    {mv.description}
                                  </p>
                                  {tags.length > 0 && (
                                    <div className="text-[10px] text-sky-300/90">
                                      {tags.join(' · ')}
                                    </div>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </>
                )}
              </div>

              {/* Quick Heal, EV/IV/Nature Toggle & Team Ordering Actions */}
              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setExpandedUid(isExpanded ? null : mon.uid);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap ${
                      isExpanded
                        ? 'bg-sky-600/25 border-sky-400 text-sky-200'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                    }`}
                  >
                    {isExpanded ? 'EV/IV bezár' : 'EV / IV / Nature'}
                  </button>

                  {idx !== 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playSelect();
                        onSetLead(idx);
                      }}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      Élre állít
                    </button>
                  )}

                  {party.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playSelect();
                        onMoveToStorage(idx);
                      }}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-xs transition-colors whitespace-nowrap"
                    >
                      Raktárba küld
                    </button>
                  )}
                </div>

                {/* Quick food heal if injured */}
                {mon.currentHp < mon.maxHp && (
                  <div className="flex items-center gap-1">
                    {healItems.map((hi) => {
                      const qty = inventory[hi.id] || 0;
                      if (qty <= 0) return null;
                      if (hi.revive && mon.currentHp > 0) return null;
                      if (!hi.revive && mon.currentHp <= 0) return null;
                      return (
                        <button
                          key={hi.id}
                          type="button"
                          title={`${hi.name} használata (x${qty})`}
                          onClick={() => onUseOutBattleHeal(hi.id, idx)}
                          className="p-1.5 bg-emerald-900/60 hover:bg-emerald-800 border border-emerald-600/60 flex items-center gap-1 text-[11px] text-emerald-100 whitespace-nowrap"
                        >
                          <BaitItemSprite itemId={hi.id} size={18} />
                          <span className="font-mono-num">x{qty}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Postagalamb Raktár (PC Storage Box) */}
      <div className="pt-6 border-t border-slate-800">
        <div className="mb-4">
          <h3 className="font-pixel text-lg text-amber-300">
            Postagalamb Raktár ({storage.length} befogott tartalék)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Ha tele a 6 fős csapatod, az újonnan befogott lények és Kriptidek a szobádban ülő postagalambnál pihennek.
          </p>
        </div>

        {storage.length === 0 ? (
          <div className="bg-[#18202c] border border-slate-800 p-6 text-sm text-slate-400">
            A Postagalamb Raktár jelenleg üres. Fogj be több mint 6 Csövimont az aluljáróban vagy a vidéki zónákban!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {storage.map((mon, sIdx) => {
              const sp = CREATURES[mon.speciesId];
              const effRarity = getEffectiveTcgRarity(mon, sp);
              const rarityMeta = getTcgRarityMeta(effRarity);
              return (
                <div
                  key={mon.uid}
                  className="bg-[#18202c] border p-3 flex items-center justify-between gap-3"
                  style={{
                    borderColor: rarityMeta.rank >= 3 ? rarityMeta.badgeBorder : '#334155'
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CreatureSprite
                      speciesId={mon.speciesId}
                      isShiny={mon.isShiny}
                      rarity={effRarity}
                      isReverseHolo={mon.isReverseHolo}
                      size={48}
                    />
                    <div className="min-w-0">
                      <div className="font-pixel text-xs text-white truncate inline-flex items-center gap-1">
                        {mon.isShiny ? '★ ' : ''}
                        <span>{sp.name}</span>
                        <RaritySymbol rarity={effRarity} isReverseHolo={mon.isReverseHolo} size="xs" />
                      </div>
                      <div className="text-[11px] font-mono-num text-slate-400 mt-0.5 flex items-center gap-1 flex-wrap">
                        <span>Lv.{mon.level}</span>
                        <DualTypeBadges primary={sp.type} secondary={sp.secondaryType} size="xs" />
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={party.length >= 6}
                    onClick={() => {
                      soundFx.playSelect();
                      onWithdrawFromStorage(sIdx);
                    }}
                    className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-35 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    {party.length >= 6 ? 'Csapat tele' : 'Csapatba'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
