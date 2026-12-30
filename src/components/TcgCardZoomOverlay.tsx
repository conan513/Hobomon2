import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { CREATURES } from '../data/creatures';
import {
  TCG_RARITY_META,
  TCG_RARITY_ORDER,
  getTcgRarityMeta
} from '../data/tcgRarity';
import type { TcgRarityId } from '../types/game';
import { soundFx } from '../utils/sound';
import { CsovimonTcgCard } from './CsovimonTcgCard';
import { CreatureSprite } from './PixelSprites';
import { RarityBadge, RaritySymbol } from './RarityBadge';

const TUTORIAL_STORAGE_KEY = 'csovimon_tcg_flip_tutorial_seen_v1';

type OverlayTab = 'card' | 'variants' | 'sprites';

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
  /** Optional TCG rarity tier preview. */
  rarity?: TcgRarityId;
  /** Optional Reverse Holo preview (for Common/Uncommon/Rare). */
  isReverseHolo?: boolean;
  /** Enable interactive 8-tier rarity switcher, all-variants grid, and character sprite viewer. */
  showVariantControls?: boolean;
  /** Initial view tab when opened with showVariantControls enabled. */
  initialTab?: OverlayTab;
  /** Optional handler to step to previous/next species while inspecting. */
  onStepSpecies?: (delta: number) => void;
  /** Optional Csövidex discovery map/set to reveal evolved forms on the card back. */
  discoveredIds?: Set<string> | Record<string, { seen?: boolean; caught?: boolean }>;
}

const SPRITE_ANIM_OPTIONS: { id: 'idle' | 'lunge' | 'hit'; label: string }[] = [
  { id: 'idle', label: 'Alap' },
  { id: 'lunge', label: 'Támadás' },
  { id: 'hit', label: 'Találat' }
];

export const TcgCardZoomOverlay: React.FC<TcgCardZoomOverlayProps> = ({
  speciesId,
  originOffset,
  onConfirm,
  onClose,
  useStarterArt = true,
  isShiny = false,
  rarity,
  isReverseHolo = false,
  showVariantControls = false,
  initialTab = 'card',
  onStepSpecies,
  discoveredIds
}) => {
  const species = CREATURES[speciesId];
  const [flipped, setFlipped] = useState(false);
  const [activeTab, setActiveTab] = useState<OverlayTab>(initialTab);
  const [localRarity, setLocalRarity] = useState<TcgRarityId>(rarity ?? 'common');
  const [localReverseHolo, setLocalReverseHolo] = useState<boolean>(isReverseHolo);
  const [localShiny, setLocalShiny] = useState<boolean>(isShiny);
  const [spriteAnim, setSpriteAnim] = useState<'idle' | 'lunge' | 'hit'>('idle');
  const [spriteFlipX, setSpriteFlipX] = useState<boolean>(false);

  useEffect(() => {
    setLocalRarity(rarity ?? 'common');
  }, [rarity]);

  useEffect(() => {
    setLocalReverseHolo(isReverseHolo);
  }, [isReverseHolo]);

  useEffect(() => {
    setLocalShiny(isShiny);
  }, [isShiny]);

  useEffect(() => {
    setFlipped(false);
  }, [speciesId]);

  const effectiveRarity: TcgRarityId = showVariantControls
    ? localRarity
    : rarity ?? 'common';
  const effectiveReverseHolo = showVariantControls
    ? Boolean(localReverseHolo && getTcgRarityMeta(localRarity).canReverseHolo)
    : Boolean(isReverseHolo && getTcgRarityMeta(effectiveRarity).canReverseHolo);
  const effectiveShiny = showVariantControls ? localShiny : isShiny;

  const computeScale = () => {
    if (typeof window === 'undefined') return 1.45;
    const chromeReserve = onConfirm ? 104 : showVariantControls ? 156 : 36;
    const availH = window.innerHeight - chromeReserve;
    const availW = window.innerWidth * (onStepSpecies ? 0.8 : 0.92);
    return Math.max(0.75, Math.min(availH / (312 * (88 / 63)), availW / 312, 1.95));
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
  }, [Boolean(onConfirm), showVariantControls, Boolean(onStepSpecies)]);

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
      } else if ((e.key === 'f' || e.key === 'F') && activeTab === 'card') {
        e.preventDefault();
        soundFx.playSelect();
        setFlipped((f) => !f);
        dismissTutorial();
      } else if (e.key === 'ArrowLeft' && onStepSpecies) {
        e.preventDefault();
        soundFx.playMenuMove();
        onStepSpecies(-1);
      } else if (e.key === 'ArrowRight' && onStepSpecies) {
        e.preventDefault();
        soundFx.playMenuMove();
        onStepSpecies(1);
      } else if (e.key === 'Enter' && onConfirm) {
        e.preventDefault();
        onConfirm(speciesId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speciesId, onClose, onConfirm, showTutorial, activeTab, onStepSpecies]);

  if (!species) return null;

  const zoomStyle = {
    '--tcg-ox': `${Math.round(originOffset?.x ?? 0)}px`,
    '--tcg-oy': `${Math.round(originOffset?.y ?? 24)}px`
  } as React.CSSProperties;

  const activeMeta = getTcgRarityMeta(effectiveRarity);

  const selectRarity = (r: TcgRarityId, rh?: boolean) => {
    const m = getTcgRarityMeta(r);
    if (m.rank >= 4) {
      soundFx.playShinySparkle();
    } else {
      soundFx.playSelect();
    }
    setLocalRarity(r);
    if (typeof rh === 'boolean') {
      setLocalReverseHolo(m.canReverseHolo && rh);
    } else if (!m.canReverseHolo) {
      setLocalReverseHolo(false);
    }
  };

  const variantCards: {
    key: string;
    rarity: TcgRarityId;
    isReverseHolo: boolean;
    label: string;
  }[] = [
    ...TCG_RARITY_ORDER.map((r) => ({
      key: r,
      rarity: r,
      isReverseHolo: false,
      label: TCG_RARITY_META[r].enName
    })),
    {
      key: 'common_rh',
      rarity: 'common',
      isReverseHolo: true,
      label: 'Common RH'
    },
    {
      key: 'uncommon_rh',
      rarity: 'uncommon',
      isReverseHolo: true,
      label: 'Uncommon RH'
    },
    {
      key: 'rare_rh',
      rarity: 'rare',
      isReverseHolo: true,
      label: 'Rare RH'
    }
  ];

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
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(12,17,28,0.18)_0%,rgba(7,10,16,0.78)_100%)]"
      />

      {/* Top View Mode Bar when variant controls are enabled */}
      {showVariantControls && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative z-20 shrink-0 w-full max-w-5xl mb-2 px-2 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono-num text-xs font-bold text-[#f5b942]">
              #{String(species.dexNumber).padStart(3, '0')}
            </span>
            <h3
              className="font-comic-display font-extrabold text-base sm:text-lg text-[#f5ecd6] truncate"
              style={{ textShadow: '2px 2px 0 #0b0f18' }}
            >
              {species.name}
            </h3>
            <RarityBadge
              rarity={effectiveRarity}
              isReverseHolo={effectiveReverseHolo}
              compact
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex items-center p-0.5 bg-[#121722]/95 border-2 border-[#39445a] rounded-md">
              {(
                [
                  ['card', 'Kártya'],
                  ['variants', 'Variációk (11)'],
                  ['sprites', 'Sprite-ok']
                ] as const
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setActiveTab(tab);
                  }}
                  className={`min-h-[30px] px-2.5 py-1 text-xs font-bold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === tab
                      ? 'bg-[#f5b942] text-[#141920]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                soundFx.playShinySparkle();
                setLocalShiny((s) => !s);
              }}
              className={`min-h-[34px] px-2.5 py-1 text-xs font-bold border-2 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                localShiny
                  ? 'bg-amber-400 border-amber-200 text-slate-950'
                  : 'bg-[#141a25]/92 border-[#39445a] text-slate-200 hover:border-amber-300'
              }`}
            >
              ★ Shiny
            </button>

            <button
              type="button"
              aria-label="Bezárás"
              onClick={() => {
                soundFx.playSelect();
                onClose();
              }}
              className="w-[34px] h-[34px] flex items-center justify-center bg-[#141a25]/92 hover:bg-[#f5b942] text-[#f5ecd6] hover:text-[#141920] border-2 border-[#39445a] rounded-md transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Optional Left/Right species stepper arrows */}
      {onStepSpecies && (
        <>
          <button
            type="button"
            aria-label="Előző Csövimon"
            onClick={(e) => {
              e.stopPropagation();
              soundFx.playMenuMove();
              onStepSpecies(-1);
            }}
            className="hidden sm:flex fixed left-3 top-1/2 -translate-y-1/2 z-30 w-11 h-11 items-center justify-center bg-[#141a25]/90 hover:bg-[#f5b942] text-[#f5ecd6] hover:text-[#141920] border-2 border-[#39445a] rounded-full shadow-lg transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            aria-label="Következő Csövimon"
            onClick={(e) => {
              e.stopPropagation();
              soundFx.playMenuMove();
              onStepSpecies(1);
            }}
            className="hidden sm:flex fixed right-3 top-1/2 -translate-y-1/2 z-30 w-11 h-11 items-center justify-center bg-[#141a25]/90 hover:bg-[#f5b942] text-[#f5ecd6] hover:text-[#141920] border-2 border-[#39445a] rounded-full shadow-lg transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* ─── TAB 1: Zoomed 3D Draggable Card ─── */}
      {activeTab === 'card' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            ...zoomStyle,
            width: Math.round(312 * cardScale)
          }}
          className="relative z-10 flex flex-col items-center gap-3 animate-tcg-zoom-in"
        >
          <div className="relative w-full">
            <CsovimonTcgCard
              species={species}
              flipped={flipped}
              onToggleFlip={() => setFlipped((f) => !f)}
              backMode="stats"
              useStarterArt={useStarterArt}
              isShiny={effectiveShiny}
              rarity={effectiveRarity}
              isReverseHolo={effectiveReverseHolo}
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
      )}

      {/* ─── TAB 2: All 11 Card Variations Side-by-Side (8 Tiers + 3 Reverse Holos) ─── */}
      {showVariantControls && activeTab === 'variants' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 flex-1 min-h-0 w-full max-w-6xl overflow-y-auto px-2 sm:px-4 pb-6"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-4 pt-1">
            {variantCards.map((v) => {
              const meta = TCG_RARITY_META[v.rarity];
              const isSelected =
                effectiveRarity === v.rarity && effectiveReverseHolo === v.isReverseHolo;
              return (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => {
                    selectRarity(v.rarity, v.isReverseHolo);
                    setActiveTab('card');
                  }}
                  className={`group flex flex-col items-center gap-1.5 p-2 rounded-lg border-2 transition-all cursor-pointer text-left ${
                    isSelected
                      ? 'bg-[#1f293c]/95 border-[#f5b942] shadow-[0_0_20px_rgba(245,185,66,0.28)]'
                      : 'bg-[#111622]/82 border-slate-700/80 hover:border-amber-300/75 hover:-translate-y-0.5'
                  }`}
                >
                  <div className="w-full pointer-events-none">
                    <CsovimonTcgCard
                      species={species}
                      size="mini"
                      useStarterArt={useStarterArt}
                      isShiny={effectiveShiny}
                      rarity={v.rarity}
                      isReverseHolo={v.isReverseHolo}
                      staticFrame
                      showFlipControl={false}
                      selected={isSelected}
                    />
                  </div>
                  <div className="w-full flex items-center justify-between gap-1 px-0.5">
                    <span className="text-[11px] font-bold text-[#f5ecd6] truncate">
                      {v.label}
                    </span>
                    <RaritySymbol
                      rarity={v.rarity}
                      isReverseHolo={v.isReverseHolo}
                      size="xs"
                    />
                  </div>
                  <span className="w-full px-0.5 text-[10px] text-slate-400 truncate">
                    {v.isReverseHolo ? 'Csillogó keret (Reverse Holo)' : meta.huName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── TAB 3: Character Sprite Showcase Across All Rarities ─── */}
      {showVariantControls && activeTab === 'sprites' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 flex-1 min-h-0 w-full max-w-5xl overflow-y-auto px-2 sm:px-4 pb-6 space-y-4"
        >
          {/* Hero large animated sprite + animation controls */}
          <div className="bg-[#111722]/90 border-2 border-[#39445a] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5">
            <div
              className="relative w-44 h-44 sm:w-52 sm:h-52 shrink-0 rounded-xl border border-slate-700/90 flex items-center justify-center overflow-hidden"
              style={{
                background:
                  'radial-gradient(circle at 50% 60%, rgba(51,65,85,0.48) 0%, rgba(12,17,26,0.94) 76%)'
              }}
            >
              <CreatureSprite
                speciesId={species.id}
                isShiny={effectiveShiny}
                rarity={effectiveRarity}
                isReverseHolo={effectiveReverseHolo}
                size={156}
                flipX={spriteFlipX}
                animState={spriteAnim}
              />
            </div>

            <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <RarityBadge
                  rarity={effectiveRarity}
                  isReverseHolo={effectiveReverseHolo}
                />
                {effectiveShiny && (
                  <span className="px-2 py-0.5 text-[11px] font-bold bg-amber-400/20 border border-amber-300 text-amber-200">
                    ★ Shiny paletta
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeMeta.description}
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <div className="inline-flex items-center p-0.5 bg-[#0b1019] border border-slate-700 rounded">
                  {SPRITE_ANIM_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundFx.playSelect();
                        setSpriteAnim(opt.id);
                      }}
                      className={`min-h-[30px] px-2.5 py-1 text-xs font-bold rounded transition-colors cursor-pointer ${
                        spriteAnim === opt.id
                          ? 'bg-[#f5b942] text-[#141920]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setSpriteFlipX((v) => !v);
                  }}
                  className={`min-h-[34px] px-3 py-1 text-xs font-bold border rounded transition-colors cursor-pointer ${
                    spriteFlipX
                      ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                      : 'bg-[#0b1019] border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  Tükrözés
                </button>
              </div>
            </div>
          </div>

          {/* All 8 rarity sprites side-by-side */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {TCG_RARITY_ORDER.map((r) => {
              const meta = TCG_RARITY_META[r];
              const isSelected = effectiveRarity === r && !effectiveReverseHolo;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => selectRarity(r, false)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1f293c]/95 border-[#f5b942]'
                      : 'bg-[#111622]/85 border-slate-700/80 hover:border-amber-300/60'
                  }`}
                >
                  <div className="w-24 h-24 flex items-center justify-center relative">
                    <CreatureSprite
                      speciesId={species.id}
                      isShiny={effectiveShiny}
                      rarity={r}
                      size={88}
                      flipX={spriteFlipX}
                      animState={spriteAnim}
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <RaritySymbol rarity={r} size="xs" />
                    <span className="text-[11px] font-bold text-[#f5ecd6]">
                      {meta.shortLabel} · {meta.huName}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Rarity Quick-Switch Strip (card tab only) */}
      {showVariantControls && activeTab === 'card' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative z-20 shrink-0 mt-3 px-2 flex flex-wrap items-center justify-center gap-1.5"
        >
          {TCG_RARITY_ORDER.map((r) => {
            const meta = TCG_RARITY_META[r];
            const isActive = effectiveRarity === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => selectRarity(r)}
                title={`${meta.enName} (${meta.huName})`}
                className={`min-h-[30px] px-2 py-1 inline-flex items-center gap-1 text-[11px] font-bold border rounded transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-amber-300 text-white shadow'
                    : 'bg-[#141a25]/92 border-[#39445a] text-slate-300 hover:border-slate-500'
                }`}
                style={isActive ? { background: meta.badgeBg } : undefined}
              >
                <RaritySymbol rarity={r} size="xs" />
                <span>{meta.shortLabel}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              if (!activeMeta.canReverseHolo) {
                selectRarity('rare', true);
              } else {
                selectRarity(effectiveRarity, !effectiveReverseHolo);
              }
            }}
            title="Reverse Holo (Common / Uncommon / Rare)"
            className={`min-h-[30px] px-2 py-1 text-[11px] font-extrabold border rounded transition-colors cursor-pointer whitespace-nowrap ${
              effectiveReverseHolo
                ? 'bg-gradient-to-r from-cyan-400/35 via-fuchsia-400/25 to-amber-300/35 border-cyan-300 text-cyan-100'
                : 'bg-[#141a25]/92 border-[#39445a] text-slate-300 hover:text-cyan-200'
            }`}
          >
            RH
          </button>
        </div>
      )}
    </div>
  );
};
