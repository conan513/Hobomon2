import React from 'react';

interface CsovimonComicMarkProps {
  className?: string;
  animatePigeon?: boolean;
}

/**
 * Hand-inked comic emblem matching the game's European adult-cartoon panelház style:
 * weathered concrete badge, thick charcoal ink strokes, glowing sodium streetlamp,
 * and a tiny grumpy pigeon perched on the hood.
 */
export const CsovimonComicMark: React.FC<CsovimonComicMarkProps> = ({
  className = 'w-16 h-16',
  animatePigeon = false
}) => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Hard offset ink drop shadow */}
    <path
      d="M50 11L85 30L81 73L49 90L15 72L12 30L50 11Z"
      fill="#0d1117"
    />

    {/* Outer weathered cream enamel border */}
    <path
      d="M48 7L83 26L79 69L47 86L13 68L10 26L48 7Z"
      fill="#f1e6ca"
      stroke="#11151b"
      strokeWidth="4"
      strokeLinejoin="round"
    />

    {/* Inner panelház slate-blue field */}
    <path
      d="M48 14L76 29.5L72.5 64.5L47 78.5L19.5 63.5L17 29.5L48 14Z"
      fill="#384a59"
      stroke="#11151b"
      strokeWidth="3"
      strokeLinejoin="round"
    />

    {/* Subtle weathered olive lower band (matches panelház corridor wainscot) */}
    <path
      d="M18.6 50.5L73.9 50.5L72.5 64.5L47 78.5L19.5 63.5L18.6 50.5Z"
      fill="#525744"
    />
    <line x1="18.6" y1="50.5" x2="73.9" y2="50.5" stroke="#11151b" strokeWidth="2" />

    {/* Warm sodium light cone behind lantern */}
    <path
      d="M40 43L56 43L67 70L27 70L40 43Z"
      fill="#f5b942"
      fillOpacity="0.28"
    />

    {/* Vintage Budapest streetlamp */}
    <rect x="44.5" y="49" width="7" height="20" fill="#232c35" stroke="#11151b" strokeWidth="2.4" />
    <path d="M37 69H59V73H37V69Z" fill="#232c35" stroke="#11151b" strokeWidth="2.4" strokeLinejoin="round" />

    {/* Glowing lantern glass */}
    <path
      d="M36.5 34H59.5L55 49.5H41L36.5 34Z"
      fill="#f7c85c"
      stroke="#11151b"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Bright inner bulb highlight */}
    <ellipse cx="48" cy="40.5" rx="4.2" ry="5" fill="#fff4cf" />
    {/* Lamp cage struts */}
    <line x1="43" y1="34" x2="44.5" y2="49" stroke="#11151b" strokeWidth="2" />
    <line x1="53" y1="34" x2="51.5" y2="49" stroke="#11151b" strokeWidth="2" />

    {/* Lantern metal hood */}
    <path
      d="M32 34L48 23.5L64 34H32Z"
      fill="#26313c"
      stroke="#11151b"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {/* Tiny chimney knob */}
    <rect x="45.5" y="19" width="5" height="5" fill="#26313c" stroke="#11151b" strokeWidth="2.4" />

    {/* Small rusty Budapest rivet accents */}
    <circle cx="25.5" cy="34" r="1.8" fill="#11151b" />
    <circle cx="69.5" cy="34" r="1.8" fill="#11151b" />

    {/* Tiny perched comic pigeon silhouette on the right shoulder of the hood */}
    <g
      className={animatePigeon ? 'animate-comic-pigeon-bob' : undefined}
      style={{ transformOrigin: '60px 26px' }}
    >
      {/* Tail */}
      <path d="M62 24.5L68.5 22L66.5 26.5L62 26Z" fill="#7f8fa0" stroke="#11151b" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Body */}
      <ellipse cx="59" cy="24.5" rx="5.2" ry="4" fill="#95a5b5" stroke="#11151b" strokeWidth="2.1" />
      {/* Wing mark */}
      <path d="M57 24.5C59 22.8 61.5 23.5 62.5 25.5" stroke="#11151b" strokeWidth="1.6" strokeLinecap="round" />
      {/* Head */}
      <circle cx="55.2" cy="19.6" r="3.1" fill="#7d8f9f" stroke="#11151b" strokeWidth="2" />
      {/* Beak */}
      <path d="M52.3 19.6L49.5 20.6L52.6 21.5Z" fill="#e6a93f" stroke="#11151b" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Deadpan cartoon eye */}
      <circle cx="54.6" cy="19.1" r="1.1" fill="#fef3c7" stroke="#11151b" strokeWidth="0.9" />
      <circle cx="54.3" cy="19.1" r="0.5" fill="#11151b" />
    </g>

    {/* Hand-inked corner scratch hatching */}
    <path d="M23 56L28 53" stroke="#11151b" strokeWidth="1.6" strokeOpacity="0.45" strokeLinecap="round" />
    <path d="M24 60L30 56.5" stroke="#11151b" strokeWidth="1.6" strokeOpacity="0.45" strokeLinecap="round" />
    <path d="M62 59L68 55.5" stroke="#11151b" strokeWidth="1.6" strokeOpacity="0.45" strokeLinecap="round" />
  </svg>
);

interface CsovimonLogoIntroProps {
  exiting: boolean;
  progress: number;
  onSkip: () => void;
}

/** Short, punchy hand-inked Csövimon logo intro shown before the main menu. */
export const CsovimonLogoIntro: React.FC<CsovimonLogoIntroProps> = ({
  exiting,
  progress,
  onSkip
}) => {
  const clamped = Math.max(0.06, Math.min(1, progress));

  return (
    <div
      onClick={onSkip}
      role="presentation"
      className={`fixed inset-0 z-50 overflow-hidden bg-[#10161d] flex flex-col items-center justify-center px-6 cursor-pointer select-none ${
        exiting ? 'animate-comic-intro-exit pointer-events-none' : ''
      }`}
    >
      {/* Muted panelház dusk gradient backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 68% 62% at 50% 42%, #24313d 0%, #141b23 55%, #0c1016 100%)'
        }}
      />

      {/* Subtle comic halftone dot texture in corners */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.14]"
        style={{
          backgroundImage: 'radial-gradient(#090c10 1.4px, transparent 1.4px)',
          backgroundSize: '14px 14px',
          maskImage:
            'radial-gradient(ellipse 58% 58% at 50% 48%, transparent 25%, black 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 58% 58% at 50% 48%, transparent 25%, black 100%)'
        }}
      />

      {/* Flickering sodium streetlamp cone dropping from top */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[560px] max-w-[110vw] h-[78vh] pointer-events-none animate-comic-intro-lamp-beam"
        style={{
          background:
            'linear-gradient(180deg, rgba(247,200,92,0.28) 0%, rgba(245,185,66,0.12) 48%, rgba(245,185,66,0) 100%)',
          clipPath: 'polygon(40% 0%, 60% 0%, 96% 100%, 4% 100%)'
        }}
      />

      {/* Comic burst rays popping behind logo stamp */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 260"
        className="absolute w-[420px] sm:w-[540px] max-w-[92vw] pointer-events-none animate-comic-intro-burst"
        style={{ animationDelay: '340ms' }}
      >
        <g stroke="#f5b942" strokeWidth="3.5" strokeLinecap="round">
          <line x1="210" y1="22" x2="210" y2="48" />
          <line x1="126" y1="44" x2="144" y2="64" />
          <line x1="294" y1="44" x2="276" y2="64" />
          <line x1="48" y1="112" x2="78" y2="118" />
          <line x1="372" y1="112" x2="342" y2="118" />
          <line x1="72" y1="196" x2="96" y2="180" />
          <line x1="348" y1="196" x2="324" y2="180" />
        </g>
        <g stroke="#11151b" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.65">
          <line x1="168" y1="28" x2="174" y2="50" />
          <line x1="252" y1="28" x2="246" y2="50" />
          <line x1="38" y1="154" x2="68" y2="148" />
          <line x1="382" y1="154" x2="352" y2="148" />
        </g>
      </svg>

      {/* Main animated emblem + wordmark + enamel street plaque */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <div
          className="animate-comic-intro-crest-drop mb-4"
          style={{ animationDelay: '80ms' }}
        >
          <CsovimonComicMark
            animatePigeon
            className="w-24 h-24 sm:w-28 sm:h-28"
          />
        </div>

        {/* Bold rubber-stamped comic wordmark */}
        <div
          className="animate-comic-intro-stamp"
          style={{ animationDelay: '330ms' }}
        >
          <h1
            className="font-comic-display font-extrabold text-[3.4rem] sm:text-[4.8rem] lg:text-[5.5rem] leading-[0.94] tracking-[-0.025em] text-[#f5ecd6]"
            style={{
              WebkitTextStroke: '3px #11151b',
              paintOrder: 'stroke fill',
              textShadow: '5px 5px 0 #11151b, 8px 8px 0 #b53e32'
            }}
          >
            Csövimon
          </h1>
        </div>

        {/* Tilted Budapest enamel street-sign subtitle plate */}
        <div
          className="mt-4 animate-comic-intro-plate-slide"
          style={{ animationDelay: '610ms' }}
        >
          <div
            className="px-5 py-1.5 bg-[#f2e8cf] border-[3px] border-[#11151b] text-[#151a22]"
            style={{ boxShadow: '4px 4px 0 #11151b' }}
          >
            <span className="font-comic-condensed font-extrabold text-lg sm:text-xl tracking-[0.16em] uppercase whitespace-nowrap">
              Blaha Krónikák
            </span>
          </div>
        </div>

        {/* Crisp ink-framed asset loading strip */}
        <div
          className="mt-10 w-48 sm:w-56 h-2.5 bg-[#161c24] border-[2.5px] border-[#11151b] overflow-hidden"
          style={{ boxShadow: '3px 3px 0 #0b0f14' }}
        >
          <div
            className="h-full w-full bg-[#f5b942] origin-left transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${clamped})` }}
          />
        </div>

        <p className="mt-4 text-xs text-[#c5ced4]/75 tracking-wide">
          Kattints vagy nyomj gombot a továbblépéshez
        </p>
      </div>
    </div>
  );
};
