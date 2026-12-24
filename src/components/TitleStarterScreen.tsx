import React, { useState } from 'react';
import { CREATURES, STARTER_IDS } from '../data/creatures';
import { BATTLE_BACKDROPS } from '../utils/hdAssets';
import { soundFx } from '../utils/sound';
import { AtmosphericLightingCanvas } from './AtmosphericLightingCanvas';
import { DetailedStarterSprite } from './DetailedStarters';
import { DualTypeBadges } from './TypeBadge';

interface TitleStarterScreenProps {
  hasSavedGame: boolean;
  onContinueGame: () => void;
  onStartIntroStory: () => void;
}

export const TitleStarterScreen: React.FC<TitleStarterScreenProps> = ({
  hasSavedGame,
  onContinueGame,
  onStartIntroStory
}) => {
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-[#0c111a] text-[#f4f1ea] flex flex-col justify-between">
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10">
        {/* Full HD-2D Hero Showcase */}
        <section className="relative border border-slate-700/90 overflow-hidden bg-[#121a28] shadow-2xl">
          {!imgFailed && (
            <img
              src={BATTLE_BACKDROPS.urban}
              alt="HD-2D pixel art illusztráció a budapesti Blaha Lujza térről alkonyatkor, valós fényekkel és tükröződésekkel"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover pixelated"
            />
          )}
          <AtmosphericLightingCanvas
            theme="urban"
            className="absolute inset-0 w-full h-full z-10"
          />
          <div className="relative z-20 bg-gradient-to-r from-slate-950/92 via-slate-950/72 to-transparent p-7 sm:p-12 max-w-2xl space-y-5">
            <div className="text-xs font-semibold text-amber-300 tracking-wide">
              HD-2D Pixel-Art · 18 Típus &amp; Típustábla · 150 Faj · 14 Kriptid
            </div>
            <h1
              className="font-pixel text-3xl sm:text-5xl text-white leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
              style={{ textWrap: 'balance' }}
            >
              Csövimon: Blaha Krónikák
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Egy éjjel arra ébredsz a panelben, hogy odalent már megint ordibálnak. Szabd testre a hősödet a fürdőszobai tükörnél, húzd el a gyanús zuhanyfüggönyt, válassz társat a kádból — és takarítsd ki a lépcsőházat meg a Blahát!
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  onStartIntroStory();
                }}
                className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-base font-bold border border-amber-200 transition-colors whitespace-nowrap shadow-lg"
              >
                Új Kaland (Történet) ▶
              </button>

              {hasSavedGame && (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    onContinueGame();
                  }}
                  className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-pixel text-base font-bold border border-emerald-200 transition-colors whitespace-nowrap shadow-lg"
                >
                  Mentett Kaland Folytatása ▶
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Preview of the 3 Starter Csövimons chosen during the animated intro */}
        <section className="bg-[#141b27] border border-slate-700/90 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h2 className="font-pixel text-xl sm:text-2xl text-amber-300">
                A Három Kezdő Társ a Zuhanyfüggöny Mögött
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                A karakterkészítés után a kádban találod meg őket — részletesen kidolgozott HD pixel-artban. Válaszd ki, melyiküknek adod az apródat és a cigidet!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {STARTER_IDS.map((id) => {
              const sp = CREATURES[id];
              return (
                <div
                  key={id}
                  className="p-5 border bg-[#0f1520] border-slate-800 text-left flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <DualTypeBadges primary={sp.type} secondary={sp.secondaryType} size="xs" />
                      <span className="font-mono-num shrink-0">
                        #{String(sp.dexNumber).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="my-4 flex justify-center py-2 bg-gradient-to-b from-slate-900/40 to-amber-500/5 border border-slate-800/80">
                      <DetailedStarterSprite speciesId={sp.id} size={136} />
                    </div>
                    <h3 className="font-pixel text-lg text-white">{sp.name}</h3>
                    <div className="text-xs text-amber-300 mt-0.5">{sp.title}</div>
                    <p className="text-xs text-slate-300 leading-relaxed mt-2">
                      {sp.lore}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800 text-[11px] font-mono-num text-slate-400 flex justify-between">
                    <span>
                      HP {sp.baseHp} · Tám {sp.baseAtk}
                    </span>
                    <span>
                      Lv.8 -&gt; {CREATURES[sp.evolvesTo || '']?.name} -&gt; Lv.16
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-4 px-6 text-center text-xs text-slate-500">
        Csövimon: Blaha Krónikák · HD-2D magyar szatirikus szerepjáték
      </footer>
    </div>
  );
};
