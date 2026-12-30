import React, { useEffect, useState } from 'react';
import { CREATURES } from '../data/creatures';
import { soundFx } from '../utils/sound';
import { CsovimonTcgCard } from './CsovimonTcgCard';

const TUTORIAL_STORAGE_KEY = 'csovimon_tcg_flip_tutorial_seen_v1';

export interface TcgCardZoomOverlayProps {
  speciesId: string;
  /** Optional starting offset relative to viewport center for the zoom-in animation. */
  originOffset?: { x: number; y: number };
  /** Show starter confirmation action when used inside the starter picker. */
  onConfirm?: (speciesId: string) => void;
  /** Called when closing the zoomed card (backdrop click / Escape). */
  onClose: () => void;
  /** Show starter cartoon art on the card. */
  useStarterArt?: boolean;
  /** Display card as shiny variant. */
  isShiny?: boolean;
  /** Optional Csövidex discovery map/set to reveal evolved forms on the card back. */
  discoveredIds?: Set<string> | Record<string, { seen?: boolean; caught?: boolean }>;
}

export const TcgCardZoomOverlay: React.FC<TcgCardZoomOverlayProps> = ({
  speciesId,
  originOffset,
  onConfirm,
  onClose,
  useStarterArt = true,
  isShiny = false,
  discoveredIds
}) => {
  const species = CREATURES[speciesId];
  const [flipped, setFlipped] = useState(false);
  const computeScale = () => {
    if (typeof window === 'undefined') return 1.45;
    const availH = window.innerHeight - (onConfirm ? 104 : 36);
    const availW = window.innerWidth * 0.92;
    return Math.max(0.85, Math.min(availH / (312 * (88 / 63)), availW / 312, 2.1));
  };
  const [cardScale, setCardScale] = useState<number>(computeScale);
  const [showTutorial, setShowTutorial] = useState(() => {
    try {
      return !window.localStorage.getItem(TUTORIAL_STORAGE_KEY);
    } catch {
      return true;
    }
  });
  const [hasFlippedOnce, setHasFlippedOnce] = useState(false);

  useEffect(() => {
    const onResize = () => setCardScale(computeScale());
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(onConfirm)]);

  const dismissTutorial = () => {
    if (!showTutorial) return;
    setShowTutorial(false);
    setHasFlippedOnce(true);
    try {
      window.localStorage.setItem(TUTORIAL_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundFx.playSelect();
        onClose();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        soundFx.playSelect();
        setFlipped((f) => !f);
        dismissTutorial();
      } else if (e.key === 'Enter' && onConfirm) {
        e.preventDefault();
        onConfirm(speciesId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speciesId, onClose, onConfirm, showTutorial]);

  if (!species) return null;

  const zoomStyle = {
    '--tcg-ox': `${Math.round(originOffset?.x ?? 0)}px`,
    '--tcg-oy': `${Math.round(originOffset?.y ?? 24)}px`
  } as React.CSSProperties;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={species.name}
      onClick={() => {
        soundFx.playSelect();
        onClose();
      }}
      className="fixed inset-0 z-[2200] flex flex-col items-center justify-center p-2 sm:p-3 overflow-hidden select-none tcg-comic-backdrop"
    >
      {/* Animated comic starburst rays */}
      <div
        aria-hidden="true"
        className="tcg-comic-rays animate-tcg-comic-rays absolute inset-[-20%] pointer-events-none"
      />
      {/* Halftone comic vignette dots */}
      <div
        aria-hidden="true"
        className="tcg-comic-halftone absolute inset-0 pointer-events-none"
      />
      {/* Extra contrast focus vignette behind the zoomed card */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(12,17,28,0.18)_0%,rgba(7,10,16,0.72)_100%)]"
      />

      {/* Zoomed 3D Draggable Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          ...zoomStyle,
          width: Math.round(312 * cardScale)
        }}
        className="relative z-10 flex flex-col items-center gap-3.5 animate-tcg-zoom-in"
      >
        <div className="relative w-full">
          <CsovimonTcgCard
            species={species}
            flipped={flipped}
            onToggleFlip={() => setFlipped((f) => !f)}
            backMode="stats"
            useStarterArt={useStarterArt}
            isShiny={isShiny}
            size="regular"
            renderScale={cardScale}
            interactiveTilt
            dragToFlip
            peekWiggle={showTutorial && !hasFlippedOnce}
            showFlipControl={false}
            selected
            discoveredIds={discoveredIds}
            onUserFlip={() => {
              soundFx.playMenuMove();
              dismissTutorial();
            }}
          />

          {/* First-Time Drag-to-Flip Tutorial Overlay */}
          {showTutorial && (
            <div
              onClick={() => dismissTutorial()}
              className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-2.5"
            >
              {/* Curved double-arrow track + sliding hand icon */}
              <div className="relative flex items-center justify-center w-44 h-16">
                <svg
                  viewBox="0 0 180 56"
                  fill="none"
                  className="w-full h-full drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)]"
                  aria-hidden="true"
                >
                  <path
                    d="M28 32 Q90 8 152 32"
                    stroke="#f5b942"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="6 6"
                  />
                  <path
                    d="M36 22 L22 33 L38 38"
                    stroke="#f5b942"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M144 22 L158 33 L142 38"
                    stroke="#f5b942"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                {/* Animated dragging hand / pointer */}
                <div className="animate-tcg-tut-hand absolute top-3 left-1/2 -ml-5 drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)]">
                  <svg viewBox="0 0 40 44" width="40" height="44" fill="none" aria-hidden="true">
                    <path
                      d="M16 4c-2.2 0-4 1.8-4 4v14l-3.6-2.4c-1.7-1.1-4-.7-5.1 1-1.1 1.7-.7 4 1 5.1l9.5 6.8C15.5 34.4 17.6 36 20.4 36h6.4c4.9 0 8.8-4 8.8-8.8V16.8c0-2-1.6-3.6-3.6-3.6-1 0-1.9.4-2.5 1.1-.6-1.5-2.1-2.5-3.8-2.5-1 0-2 .4-2.7 1.1-.7-1.3-2-2.2-3.6-2.2-.6 0-1.2.1-1.8.4V8c0-2.2-1.8-4-4-4Z"
                      fill="#f5ecd6"
                      stroke="#141920"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <div
                className="px-3.5 py-1.5 bg-[#141920]/92 border-2 border-[#f5b942] text-[#f5ecd6] font-comic-display font-extrabold text-xs tracking-wide whitespace-nowrap"
                style={{
                  borderRadius: 8,
                  boxShadow: '3px 3px 0 #090c12'
                }}
              >
                Fogd meg és forgasd meg!
              </div>
            </div>
          )}
        </div>

        {/* Confirm & Cancel buttons when choosing a starter in story mode */}
        {onConfirm && (
          <div className="flex items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                onClose();
              }}
              className="flex-1 max-w-[180px] min-h-[48px] px-6 py-2.5 bg-[#1b2432] hover:bg-[#2a384e] text-[#f5ecd6] font-comic-display font-extrabold text-base border-[3px] border-[#11151b] transition-colors cursor-pointer whitespace-nowrap"
              style={{ boxShadow: '4px 4px 0 #090d14' }}
            >
              Mégse
            </button>
            <button
              type="button"
              onClick={() => onConfirm(species.id)}
              className="flex-1 max-w-[220px] min-h-[48px] px-6 py-2.5 bg-[#f5b942] hover:bg-[#f7c85c] text-[#11151b] font-comic-display font-extrabold text-base border-[3px] border-[#11151b] transition-colors cursor-pointer whitespace-nowrap"
              style={{ boxShadow: '4px 4px 0 #090d14' }}
            >
              Őt választom
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
