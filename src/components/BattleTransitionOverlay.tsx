import React from 'react';

export type BattleTransitionPhase = 'closing' | 'opening';

interface BattleTransitionOverlayProps {
  phase: BattleTransitionPhase;
  label?: string;
  accent?: 'crimson' | 'amber';
}

const SHUTTER_ROWS = 8;

export const BattleTransitionOverlay: React.FC<BattleTransitionOverlayProps> = ({
  phase,
  label = 'HARC!',
  accent = 'crimson'
}) => {
  const isClosing = phase === 'closing';
  const edgeGlow =
    accent === 'amber'
      ? 'bg-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.9)]'
      : 'bg-red-500 shadow-[0_0_16px_rgba(239,68,68,0.9)]';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[2600] pointer-events-auto overflow-hidden select-none"
    >
      {/* Classic RPG encounter double strobe flash right before shutters slam shut */}
      {isClosing && (
        <div
          className={`absolute inset-0 z-30 pointer-events-none animate-battle-strobe ${
            accent === 'amber' ? 'bg-amber-100' : 'bg-white'
          }`}
        />
      )}

      {/* 8 alternating horizontal retro shutter bars */}
      <div className="absolute inset-0 flex flex-col">
        {Array.from({ length: SHUTTER_ROWS }).map((_, i) => {
          const fromLeft = i % 2 === 0;
          const animClass = isClosing
            ? fromLeft
              ? 'animate-shutter-in-left'
              : 'animate-shutter-in-right'
            : fromLeft
            ? 'animate-shutter-out-left'
            : 'animate-shutter-out-right';
          const delayMs = isClosing ? 140 + i * 28 : i * 18;

          return (
            <div
              key={i}
              className={`relative flex-1 bg-[#070a11] ${animClass}`}
              style={{
                animationDelay: `${delayMs}ms`,
                animationFillMode: 'both'
              }}
            >
              {/* Razor-thin glowing leading edge on each shutter bar */}
              <div
                className={`absolute inset-y-0 w-1.5 ${edgeGlow} ${
                  fromLeft ? 'right-0' : 'left-0'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Punchy diagonal slash impact badge as shutters slam together */}
      {isClosing && (
        <div className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none">
          <div className="animate-battle-slash-badge flex flex-col items-center">
            <div className="w-[140vw] h-1 bg-gradient-to-r from-transparent via-amber-200 to-transparent -rotate-6 mb-2 opacity-90" />
            <span
              className={`font-pixel text-5xl sm:text-7xl tracking-[0.18em] uppercase -rotate-6 px-6 py-1 border-y-4 bg-slate-950/95 shadow-[0_0_50px_rgba(239,68,68,0.85)] ${
                accent === 'amber'
                  ? 'text-amber-200 border-amber-300'
                  : 'text-white border-red-500'
              }`}
            >
              {label}
            </span>
            <div className="w-[140vw] h-1 bg-gradient-to-r from-transparent via-red-400 to-transparent -rotate-6 mt-2 opacity-90" />
          </div>
        </div>
      )}
    </div>
  );
};
