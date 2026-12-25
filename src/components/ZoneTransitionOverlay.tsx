import React from 'react';
import { ZoneId } from '../types/game';
import { getZoneTransitionMeta } from '../utils/zoneCache';

export type ZoneTransitionPhase = 'closing' | 'loading' | 'opening';

interface ZoneTransitionOverlayProps {
  phase: ZoneTransitionPhase;
  targetZone: ZoneId;
  isCached: boolean;
}

export const ZoneTransitionOverlay: React.FC<ZoneTransitionOverlayProps> = ({
  phase,
  targetZone,
  isCached
}) => {
  const meta = getZoneTransitionMeta(targetZone);
  const isClosing = phase === 'closing';
  const isLoading = phase === 'loading';
  const isOpening = phase === 'opening';

  const curtainAnim = isClosing
    ? 'animate-zone-curtain-in'
    : isOpening
    ? 'animate-zone-curtain-out'
    : 'opacity-100';

  const cardAnim = isClosing
    ? 'animate-zone-card-in'
    : isOpening
    ? 'opacity-0 transition-opacity duration-200'
    : 'opacity-100';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Töltés: ${meta.title}`}
      className={`fixed inset-0 z-[2550] pointer-events-auto overflow-hidden select-none flex items-center justify-center bg-[#070a11] ${curtainAnim}`}
    >
      {/* Subtle 16-bit CRT scanline sheen & warm edge vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.14]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 4px)'
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(251,191,36,0.06) 0%, rgba(7,10,17,0.45) 58%, rgba(3,5,10,0.92) 100%)'
        }}
      />

      {/* Minimal retro 16-bit destination title card */}
      <div
        className={`relative z-10 flex flex-col items-center text-center px-6 max-w-md ${cardAnim}`}
      >
        <span className="font-mono-num text-[11px] sm:text-xs tracking-[0.28em] text-amber-300/90 uppercase mb-2">
          {meta.code}
        </span>

        <div className="w-40 sm:w-56 h-[2px] bg-gradient-to-r from-transparent via-amber-400/85 to-transparent mb-3" />

        <h2 className="font-pixel text-2xl sm:text-4xl tracking-[0.12em] text-[#f4f1ea] uppercase drop-shadow-[0_2px_0_rgba(0,0,0,0.95)]">
          {meta.title}
        </h2>

        <p className="mt-2 text-xs sm:text-sm text-slate-300/85 tracking-wide">
          {meta.subtitle}
        </p>

        {/* Minimal stepped 16-bit loading bar (stays subtle when hot in memory, active while decoding) */}
        <div
          className={`mt-5 flex flex-col items-center gap-1.5 transition-opacity duration-150 ${
            !isCached || isLoading ? 'opacity-100' : 'opacity-65'
          }`}
        >
          <div className="w-36 sm:w-44 h-2 border border-amber-300/45 bg-[#0f1626] p-[1px] overflow-hidden">
            <div
              className={`h-full bg-amber-300 ${
                isCached && !isLoading ? 'w-full' : 'animate-zone-bar-pulse'
              }`}
            />
          </div>
          {(!isCached || isLoading) && (
            <span className="font-pixel text-[11px] tracking-[0.18em] text-amber-200/80 uppercase">
              Betöltés…
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
