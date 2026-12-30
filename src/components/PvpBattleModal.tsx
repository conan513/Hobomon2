import React, { useEffect, useRef, useState } from 'react';
import { Flag, Shield, Swords, Trophy, WifiOff, X } from 'lucide-react';
import type { PvpBattleEndResult, PvpBattleView } from '../types/multiplayer';
import { CreatureSprite } from './PixelSprites';
import { RarityBadge } from './RarityBadge';
import { DualTypeBadges, TypeBadge } from './TypeBadge';

interface PvpBattleModalProps {
  view: PvpBattleView;
  endResult: PvpBattleEndResult | null;
  myUserId: string;
  myUsername: string;
  onAction: (actionType: 'move' | 'switch', index: number) => void;
  onForfeit: () => void;
  onCloseAfterEnd: () => void;
}

export const PvpBattleModal: React.FC<PvpBattleModalProps> = ({
  view,
  endResult,
  myUserId,
  myUsername,
  onAction,
  onForfeit,
  onCloseAfterEnd
}) => {
  const [confirmForfeit, setConfirmForfeit] = useState(false);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [view.logs.length]);

  const myHpPct = Math.max(
    0,
    Math.min(100, Math.round((view.myActive.hp / Math.max(1, view.myActive.maxHp)) * 100))
  );
  const hpColor = (pct: number) =>
    pct > 50 ? 'bg-emerald-400' : pct > 22 ? 'bg-amber-400' : 'bg-rose-500';

  const won = endResult ? endResult.winnerUserId === myUserId : false;
  const draw = endResult ? endResult.winnerUserId === null : false;

  const canChooseMove = !view.ended && !view.waitingForOpponent && !view.mustSwitch;
  const canSwitch = !view.ended && !view.waitingForOpponent && (!view.trapped || view.mustSwitch);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Online PvP párbaj"
      className="fixed inset-0 z-[2600] bg-[#0b1016]/90 flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
    >
      <div
        className="w-full max-w-5xl bg-[#161e28] border-[3px] border-[#11151b] text-[#f3ebd7] overflow-hidden flex flex-col max-h-[96vh]"
        style={{ boxShadow: '8px 8px 0 #090d12' }}
      >
        {/* Top bar */}
        <div className="px-5 py-3.5 bg-[#f2e8cf] text-[#141920] border-b-[3px] border-[#11151b] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Swords className="w-7 h-7 shrink-0 text-[#b53e32]" />
            <div className="min-w-0">
              <div className="font-comic-display font-extrabold text-xl sm:text-2xl leading-tight truncate">
                {myUsername} vs {view.opponentUsername}
              </div>
              <div className="font-mono-num text-xs text-[#3b424c]">
                {view.turn}. kör · Elo: {view.opponentRating}
                {view.weatherLabel ? ` · ${view.weatherLabel}` : ''}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!view.ended && (
              confirmForfeit ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmForfeit(false);
                      onForfeit();
                    }}
                    className="px-3.5 py-2 text-xs font-bold bg-[#b53e32] text-[#f5ecd6] border-2 border-[#11151b] cursor-pointer"
                  >
                    Biztosan feladom
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmForfeit(false)}
                    className="px-3 py-2 text-xs font-bold bg-[#d8ceb2] text-[#141920] border-2 border-[#11151b] cursor-pointer"
                  >
                    Mégsem
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmForfeit(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#25303d] hover:bg-[#b53e32] text-[#f2e8cf] border-2 border-[#11151b] transition-colors cursor-pointer"
                >
                  <Flag className="w-4 h-4" />
                  Feladás
                </button>
              )
            )}
            {view.ended && (
              <button
                type="button"
                onClick={onCloseAfterEnd}
                aria-label="Bezárás"
                className="p-2 bg-[#25303d] hover:bg-[#f5b942] text-[#f2e8cf] hover:text-[#11151b] border-2 border-[#11151b] cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>

        {/* Arena stage */}
        <div
          className="relative px-5 sm:px-8 py-5 grid grid-cols-1 md:grid-cols-2 gap-5 items-end min-h-[290px] border-b-[3px] border-[#11151b]"
          style={{
            background:
              'radial-gradient(ellipse 75% 70% at 50% 30%, #2c3c4c 0%, #17202b 65%, #10161e 100%)'
          }}
        >
          {view.opponentDisconnected && !view.ended && (
            <div className="md:col-span-2 flex items-center justify-center gap-2 px-4 py-2 bg-amber-500/20 border-2 border-amber-400/70 text-amber-200 text-xs font-semibold">
              <WifiOff className="w-5 h-5" />
              Az ellenfél megszakadt — várakozás újracsatlakozásra (15 mp)…
            </div>
          )}

          {/* My creature */}
          <div className="flex flex-col items-center md:items-start gap-2.5">
            <div className="w-full max-w-md bg-[#1d2733] border-[2.5px] border-[#11151b] p-3.5" style={{ boxShadow: '4px 4px 0 #0b0f14' }}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-comic-display font-extrabold text-lg truncate">
                  {view.myActive.name}
                  {view.myActive.shiny ? ' ✨' : ''}
                </span>
                <span className="font-mono-num text-sm text-amber-300 shrink-0">
                  Lv.{view.myActive.level}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <DualTypeBadges
                  primary={view.myActive.types[0] || 'Átlag'}
                  secondary={view.myActive.types[1]}
                  size="sm"
                />
                {view.myActive.status && (
                  <span className="px-2 py-0.5 text-xs font-bold uppercase bg-purple-700 text-purple-100 border border-[#11151b]">
                    {view.myActive.status}
                  </span>
                )}
              </div>
              <div className="mt-2.5 h-4 bg-[#0e141b] border-2 border-[#11151b] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${hpColor(myHpPct)}`}
                  style={{ width: `${myHpPct}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs font-mono-num text-slate-300">
                <span>HP: {view.myActive.hp} / {view.myActive.maxHp}</span>
                <span>{myHpPct}%</span>
              </div>
            </div>

            <div className="self-center md:self-start md:ml-8 flex flex-col items-center gap-1">
              <CreatureSprite
                speciesId={view.myActive.speciesId}
                isShiny={view.myActive.shiny}
                rarity={view.myActive.rarity}
                isReverseHolo={view.myActive.isReverseHolo}
                size={172}
                flipX
              />
              {view.myActive.rarity && (
                <RarityBadge
                  rarity={view.myActive.rarity}
                  isReverseHolo={view.myActive.isReverseHolo}
                  compact
                />
              )}
            </div>
          </div>

          {/* Opponent creature */}
          <div className="flex flex-col-reverse md:flex-col items-center md:items-end gap-2.5">
            <div className="self-center md:self-end md:mr-8 flex flex-col items-center gap-1">
              <CreatureSprite
                speciesId={view.opponentActive.speciesId}
                isShiny={view.opponentActive.shiny}
                rarity={view.opponentActive.rarity}
                isReverseHolo={view.opponentActive.isReverseHolo}
                size={172}
              />
              {view.opponentActive.rarity && (
                <RarityBadge
                  rarity={view.opponentActive.rarity}
                  isReverseHolo={view.opponentActive.isReverseHolo}
                  compact
                />
              )}
            </div>

            <div className="w-full max-w-md bg-[#1d2733] border-[2.5px] border-[#11151b] p-3.5" style={{ boxShadow: '4px 4px 0 #0b0f14' }}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-comic-display font-extrabold text-lg truncate">
                  {view.opponentActive.name}
                  {view.opponentActive.shiny ? ' ✨' : ''}
                </span>
                <span className="font-mono-num text-sm text-rose-300 shrink-0">
                  Lv.{view.opponentActive.level}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <DualTypeBadges
                  primary={view.opponentActive.types[0] || 'Átlag'}
                  secondary={view.opponentActive.types[1]}
                  size="sm"
                />
                <span className="font-mono-num text-xs text-slate-300">
                  {view.opponentRemainingCount}/{view.opponentTotalCount} aktív
                </span>
              </div>
              <div className="mt-2.5 h-4 bg-[#0e141b] border-2 border-[#11151b] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${hpColor(view.opponentActive.hpPct)}`}
                  style={{ width: `${view.opponentActive.hpPct}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs font-mono-num text-slate-300">
                <span>
                  {view.opponentActive.status ? `Státusz: ${view.opponentActive.status.toUpperCase()}` : 'Ellenfél'}
                </span>
                <span>{view.opponentActive.hpPct}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom area: Controls + Live battle log */}
        <div className="grid grid-cols-1 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-[#11151b] overflow-y-auto">
          <div className="lg:col-span-3 p-3 sm:p-4 bg-[#19222d] flex flex-col gap-3">
            {endResult ? (
              <div className="flex flex-col items-center justify-center text-center py-4 gap-2">
                <Trophy
                  className={`w-10 h-10 ${
                    draw ? 'text-slate-300' : won ? 'text-[#f5b942]' : 'text-rose-400'
                  }`}
                />
                <h3 className="font-comic-display font-extrabold text-2xl">
                  {draw ? 'Döntetlen!' : won ? 'Győzelem!' : 'Vereség'}
                </h3>
                <p className="text-sm text-slate-300">
                  {endResult.reason === 'forfeit'
                    ? 'A csata feladással ért véget.'
                    : endResult.reason === 'disconnect'
                    ? 'Az egyik fél megszakadt.'
                    : `Lejátszott körök: ${endResult.turns}.`}
                </p>
                <div className="mt-1 px-4 py-1.5 bg-[#0f151d] border-2 border-[#11151b] font-mono-num text-sm">
                  Új Elo: <strong className="text-[#f5b942]">{endResult.newRating}</strong>{' '}
                  <span className={endResult.ratingDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    ({endResult.ratingDelta >= 0 ? '+' : ''}{endResult.ratingDelta})
                  </span>{' '}
                  · {endResult.wins}W / {endResult.losses}L
                </div>
                <button
                  type="button"
                  onClick={onCloseAfterEnd}
                  className="mt-3 px-6 py-2 bg-[#f5b942] text-[#11151b] font-comic-display font-extrabold border-[2.5px] border-[#11151b] cursor-pointer"
                  style={{ boxShadow: '4px 4px 0 #11151b' }}
                >
                  Vissza a játékba
                </button>
              </div>
            ) : (
              <>
                {view.waitingForOpponent && (
                  <div className="px-3 py-2 bg-amber-500/15 border-2 border-amber-400/60 text-amber-200 text-xs font-semibold flex items-center gap-2">
                    <Shield className="w-4 h-4 shrink-0" />
                    Lépésed rögzítve a szerveren — várakozás {view.opponentUsername} lépésére…
                  </div>
                )}

                {view.mustSwitch && !view.waitingForOpponent && (
                  <div className="px-3 py-2 bg-rose-500/20 border-2 border-rose-400/70 text-rose-100 text-xs font-semibold">
                    Kidőlt a lényed! Válassz egy másikat a csapatból!
                  </div>
                )}

                {/* Moves */}
                {!view.mustSwitch && (
                  <div className="grid grid-cols-2 gap-2">
                    {view.moves.map((mv) => {
                      const disabled = !canChooseMove || mv.disabled;
                      return (
                        <button
                          key={`${mv.choiceIndex}-${mv.moveId}`}
                          type="button"
                          disabled={disabled}
                          onClick={() => onAction('move', mv.choiceIndex)}
                          className={`p-2.5 text-left border-[2.5px] border-[#11151b] transition-transform cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                            disabled ? 'bg-[#222d3a]' : 'bg-[#243242] hover:bg-[#2f4257] hover:-translate-y-0.5'
                          }`}
                          style={{ boxShadow: disabled ? 'none' : '3px 3px 0 #0c1016' }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-comic-display font-bold text-sm truncate">
                              {mv.name}
                            </span>
                            <TypeBadge type={mv.type} size="xs" />
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[11px] font-mono-num text-slate-300">
                            <span>Erő: {mv.power || '—'}</span>
                            <span>PP {mv.pp}/{mv.maxPp}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Switch bench */}
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Csapat (Csere)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {view.myTeam.map((tm) => {
                      const disabled = !canSwitch || tm.active || tm.fainted;
                      const pct = Math.round((tm.hp / Math.max(1, tm.maxHp)) * 100);
                      return (
                        <button
                          key={tm.partyIndex}
                          type="button"
                          disabled={disabled}
                          onClick={() => onAction('switch', tm.partyIndex)}
                          className={`px-2 py-1.5 text-left border-2 border-[#11151b] text-xs cursor-pointer disabled:cursor-not-allowed ${
                            tm.active
                              ? 'bg-[#f5b942]/20 border-[#f5b942] text-[#f5b942]'
                              : tm.fainted
                              ? 'bg-[#1a1d24] text-slate-500 line-through opacity-60'
                              : 'bg-[#202b38] hover:bg-[#2d3d50] text-[#f2e8cf]'
                          }`}
                        >
                          <div className="font-bold truncate">{tm.name}</div>
                          <div className="font-mono-num text-[10px] text-slate-300">
                            Lv.{tm.level} · {pct}% HP
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Battle log */}
          <div className="lg:col-span-2 bg-[#11171f] p-3 flex flex-col max-h-56 lg:max-h-72">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Harci napló (Szerver)
            </div>
            <div className="flex-1 overflow-y-auto space-y-1 pr-1 text-xs text-slate-200 font-mono-num">
              {view.logs.map((line, idx) => (
                <div
                  key={`${idx}-${line}`}
                  className={
                    line.startsWith('—')
                      ? 'text-[#f5b942] font-bold pt-1'
                      : 'text-slate-200/95 leading-snug'
                  }
                >
                  {line}
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
