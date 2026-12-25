import React, { useEffect, useState } from 'react';

export type BootTransitionPhase = 'closing' | 'loading' | 'opening';

export interface GameBootTransitionState {
  phase: BootTransitionPhase;
  mode: 'new' | 'continue';
  title: string;
  subtitle: string;
  progress: number;
}

const LOADING_TIPS: string[] = [
  'A postagalamb nem felejt — főleg ha aprót ígérnek neki.',
  'Éjszaka más arcát mutatja a lépcsőház és a Blaha.',
  'A csillogó színváltozat ritka, de a kaparós sorsjegy segít.',
  'A fürdőszobai tükörnél bármikor átöltözhetsz.',
  'A REpont automata öt lépés után újra tele lesz palackkal.'
];

interface CsovimonCrestProps {
  className?: string;
}

/** Crisp geometric Budapest night-lantern & metro diamond crest for splash, menu, and loading screens. */
export const CsovimonCrest: React.FC<CsovimonCrestProps> = ({ className = 'w-14 h-14' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Outer bevelled diamond frame */}
    <path
      d="M32 4L58 32L32 60L6 32L32 4Z"
      fill="#0d1320"
      stroke="#f5b942"
      strokeWidth="2.5"
      strokeLinejoin="miter"
    />
    {/* Inner hairline border */}
    <path
      d="M32 10.5L51.5 32L32 53.5L12.5 32L32 10.5Z"
      stroke="#f5b942"
      strokeOpacity="0.35"
      strokeWidth="1.2"
    />
    {/* Stylized Budapest streetlamp post + glowing bulb */}
    <rect x="30.5" y="34" width="3" height="14" fill="#f5b942" />
    <rect x="26" y="47" width="12" height="2.4" fill="#f5b942" />
    <path d="M25 22H39L36.5 33.5H27.5L25 22Z" fill="#f5b942" fillOpacity="0.18" stroke="#f5b942" strokeWidth="2" />
    <path d="M23 22H41L32 15.5L23 22Z" fill="#f5b942" />
    <rect x="29.5" y="25" width="5" height="6" fill="#fef3c7" />
    {/* Subtle side pixel ticks */}
    <rect x="17" y="30.75" width="4" height="2.5" fill="#f5b942" fillOpacity="0.65" />
    <rect x="43" y="30.75" width="4" height="2.5" fill="#f5b942" fillOpacity="0.65" />
  </svg>
);

interface GameBootTransitionOverlayProps {
  state: GameBootTransitionState;
}

export const GameBootTransitionOverlay: React.FC<GameBootTransitionOverlayProps> = ({
  state
}) => {
  const [tipIndex, setTipIndex] = useState<number>(() =>
    Math.floor(Math.random() * LOADING_TIPS.length)
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setTipIndex((i) => (i + 1) % LOADING_TIPS.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, []);

  const clampedProgress = Math.max(0.06, Math.min(1, state.progress));
  const animClass =
    state.phase === 'closing'
      ? 'animate-boot-curtain-in'
      : state.phase === 'opening'
      ? 'animate-boot-curtain-out pointer-events-none'
      : 'opacity-100';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Betöltés: ${state.title}`}
      className={`fixed inset-0 z-[3000] overflow-hidden select-none bg-[#070a11] flex flex-col items-center justify-center ${animClass}`}
    >
      {/* Subtle twilight glow & faint CRT scanlines */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(245,185,66,0.11) 0%, rgba(12,17,28,0.6) 48%, rgba(4,6,11,0.96) 100%)'
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.1]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.09) 0px, rgba(255,255,255,0.09) 1px, transparent 1px, transparent 4px)'
        }}
      />

      {/* Centered loading emblem & progress */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-lg w-full">
        <div className="animate-boot-crest-pulse mb-6">
          <CsovimonCrest className="w-16 h-16 drop-shadow-[0_0_24px_rgba(245,185,66,0.3)]" />
        </div>

        <span className="text-xs tracking-[0.22em] text-amber-300/90 uppercase font-medium mb-2">
          {state.mode === 'new' ? 'Új történet' : 'Mentett kaland'}
        </span>

        <h2
          className="font-pixel text-3xl sm:text-4xl text-[#f4f1ea] tracking-wide drop-shadow-[0_3px_0_rgba(0,0,0,0.9)]"
          style={{ textWrap: 'balance' }}
        >
          {state.title}
        </h2>

        <p className="mt-2 text-sm text-slate-300/85">
          {state.subtitle}
        </p>

        {/* Smooth GPU-scaled loading bar */}
        <div className="mt-8 w-56 sm:w-64 h-[3px] bg-slate-800/90 overflow-hidden">
          <div
            className="h-full w-full bg-amber-400 origin-left transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${clampedProgress})` }}
          />
        </div>

        <div className="mt-3 text-xs text-slate-400 font-mono-num">
          Betöltés… {Math.round(clampedProgress * 100)}%
        </div>
      </div>

      {/* Quiet bottom atmospheric line */}
      <div className="absolute bottom-8 inset-x-0 px-6 flex justify-center z-10">
        <p
          key={tipIndex}
          className="text-xs sm:text-sm text-slate-400/90 text-center max-w-md animate-boot-tip-in"
        >
          {LOADING_TIPS[tipIndex]}
        </p>
      </div>
    </div>
  );
};
