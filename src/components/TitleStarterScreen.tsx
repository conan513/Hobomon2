import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { CREATURES, STARTER_IDS } from '../data/creatures';
import { BATTLE_BACKDROPS, OVERWORLD_BACKDROPS, PANEL_INTRO_BACKDROPS } from '../utils/hdAssets';
import { soundFx } from '../utils/sound';
import { formatGameClock } from '../utils/timeOfDay';
import { preloadImageAssets } from '../utils/zoneCache';
import { ZoneId } from '../types/game';
import { DetailedStarterSprite } from './DetailedStarters';
import { CsovimonCrest } from './GameBootTransitionOverlay';
import { DualTypeBadges } from './TypeBadge';

export interface TitleSaveSummary {
  zoneId: ZoneId;
  zoneTitle: string;
  gameDay: number;
  gameMinutes: number;
  partyCount: number;
}

interface TitleStarterScreenProps {
  hasSavedGame: boolean;
  saveSummary: TitleSaveSummary | null;
  muted: boolean;
  skipSplash?: boolean;
  onToggleMute: () => void;
  onContinueGame: () => void;
  onStartIntroStory: () => void;
  onSplashComplete?: () => void;
}

type MenuActionId = 'continue' | 'new' | 'starters' | 'controls';
type ActiveModal = null | 'confirm_new' | 'starters' | 'controls';
type MenuPhase = 'splash' | 'splash_exit' | 'ready';

const CONTROL_ROWS = [
  { keys: 'WASD / Nyilak', label: 'Mozgás és menüváltás' },
  { keys: 'E / Enter / Space', label: 'Interakció és megerősítés' },
  { keys: 'P / B / Tab', label: 'Telefon és gyorsmenü' },
  { keys: 'Esc', label: 'Ablak bezárása / vissza' }
] as const;

export const TitleStarterScreen: React.FC<TitleStarterScreenProps> = ({
  hasSavedGame,
  saveSummary,
  muted,
  skipSplash = false,
  onToggleMute,
  onContinueGame,
  onStartIntroStory,
  onSplashComplete
}) => {
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const [phase, setPhase] = useState<MenuPhase>(() => (skipSplash ? 'ready' : 'splash'));
  const [splashProgress, setSplashProgress] = useState<number>(skipSplash ? 1 : 0.08);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [menuMounted, setMenuMounted] = useState<boolean>(skipSplash);

  const menuItems = useMemo(() => {
    const list: { id: MenuActionId; label: string }[] = [];
    if (hasSavedGame) {
      list.push({ id: 'continue', label: 'Folytatás' });
    }
    list.push({ id: 'new', label: 'Új játék' });
    list.push({ id: 'starters', label: 'Kezdő társak' });
    list.push({ id: 'controls', label: 'Irányítás' });
    return list;
  }, [hasSavedGame]);

  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const splashStartedAtRef = useRef<number>(Date.now());
  const exitingRef = useRef<boolean>(false);
  const onSplashCompleteRef = useRef(onSplashComplete);
  onSplashCompleteRef.current = onSplashComplete;

  // Keep selected index valid if menuItems changes
  useEffect(() => {
    if (selectedIndex >= menuItems.length) {
      setSelectedIndex(0);
    }
  }, [menuItems.length, selectedIndex]);

  const finishSplash = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase('ready');
      setMenuMounted(true);
      onSplashCompleteRef.current?.();
      return;
    }

    setPhase('splash_exit');
    window.setTimeout(() => {
      setPhase('ready');
      setMenuMounted(true);
      onSplashCompleteRef.current?.();
    }, 380);
  }, []);

  // Preload title backdrop and key initial assets while logo splash plays
  useEffect(() => {
    const urlsToWarm: string[] = [
      BATTLE_BACKDROPS.urban,
      PANEL_INTRO_BACKDROPS.bus,
      PANEL_INTRO_BACKDROPS.bedroom,
      PANEL_INTRO_BACKDROPS.bathroom
    ];
    if (saveSummary?.zoneId && OVERWORLD_BACKDROPS[saveSummary.zoneId]) {
      urlsToWarm.push(OVERWORLD_BACKDROPS[saveSummary.zoneId]);
    }

    if (skipSplash) {
      void preloadImageAssets(urlsToWarm);
      return;
    }

    let cancelled = false;
    let assetsReady = false;
    let minDelayDone = false;

    const tryAdvance = () => {
      if (cancelled || !assetsReady || !minDelayDone) return;
      setSplashProgress(1);
      window.setTimeout(() => {
        if (!cancelled) finishSplash();
      }, 220);
    };

    const minTimer = window.setTimeout(() => {
      minDelayDone = true;
      tryAdvance();
    }, 1550);

    const maxTimer = window.setTimeout(() => {
      if (!cancelled) {
        setSplashProgress(1);
        finishSplash();
      }
    }, 4500);

    void preloadImageAssets(urlsToWarm, (ratio) => {
      if (!cancelled) {
        setSplashProgress((prev) => Math.max(prev, 0.1 + ratio * 0.9));
      }
    }).then(() => {
      assetsReady = true;
      tryAdvance();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [skipSplash, finishSplash, saveSummary?.zoneId]);

  const handleTriggerAction = useCallback(
    (id: MenuActionId) => {
      soundFx.playSelect();
      if (id === 'continue') {
        onContinueGame();
        return;
      }
      if (id === 'new') {
        if (hasSavedGame) {
          setActiveModal('confirm_new');
        } else {
          onStartIntroStory();
        }
        return;
      }
      if (id === 'starters') {
        setActiveModal('starters');
        return;
      }
      if (id === 'controls') {
        setActiveModal('controls');
      }
    },
    [hasSavedGame, onContinueGame, onStartIntroStory]
  );

  // Keyboard navigation for splash skip, menu selection, and modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'splash') {
        const elapsed = Date.now() - splashStartedAtRef.current;
        if (
          elapsed > 420 &&
          (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')
        ) {
          e.preventDefault();
          finishSplash();
        }
        return;
      }

      if (phase !== 'ready') return;

      if (activeModal) {
        if (e.key === 'Escape') {
          e.preventDefault();
          soundFx.playSelect();
          setActiveModal(null);
        } else if (activeModal === 'confirm_new' && e.key === 'Enter') {
          e.preventDefault();
          soundFx.playSelect();
          setActiveModal(null);
          onStartIntroStory();
        }
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        soundFx.playMenuMove();
        setSelectedIndex((i) => (i + 1) % menuItems.length);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        soundFx.playMenuMove();
        setSelectedIndex((i) => (i - 1 + menuItems.length) % menuItems.length);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const item = menuItems[selectedIndex];
        if (item) handleTriggerAction(item.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, activeModal, menuItems, selectedIndex, handleTriggerAction, finishSplash, onStartIntroStory]);

  const formattedSaveMeta = saveSummary
    ? `${saveSummary.zoneTitle} · ${saveSummary.gameDay}. nap · ${formatGameClock(saveSummary.gameMinutes)}`
    : null;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#070a11] text-[#f4f1ea] select-none">
      {/* Live full-bleed HD-2D twilight backdrop */}
      <div
        className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ease-out ${
          phase === 'splash' ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'radial-gradient(circle at 72% 42%, #241d2e 0%, #101624 55%, #070a11 100%)',
          transform: 'translateZ(0)',
          contain: 'strict'
        }}
      >
        {!imgFailed && (
          <img
            src={BATTLE_BACKDROPS.urban}
            alt="Blaha Lujza tér alkonyatkor"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover pixelated"
          />
        )}
        {/* Static CSS twilight atmosphere replacing live fullscreen canvas for 0% idle GPU load */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 46% 52% at 76% 36%, rgba(255,184,96,0.18) 0%, rgba(255,148,58,0.06) 45%, transparent 75%), radial-gradient(ellipse 65% 60% at 50% 45%, transparent 40%, rgba(6,9,16,0.52) 100%)'
          }}
        />
        {/* Measured scrim so left menu stack has strong readability while the square shines on the right */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-20 pointer-events-none"
          style={{
            background:
              'linear-gradient(95deg, rgba(6,9,16,0.92) 0%, rgba(7,11,20,0.78) 38%, rgba(7,11,20,0.28) 72%, rgba(6,9,16,0.52) 100%), linear-gradient(180deg, rgba(6,9,16,0.45) 0%, rgba(6,9,16,0) 24%, rgba(6,9,16,0) 76%, rgba(6,9,16,0.72) 100%)'
          }}
        />
        {/* Very subtle CRT scanlines for cohesive HD-2D atmosphere */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-20 pointer-events-none opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to bottom, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 1px, transparent 1px, transparent 4px)',
            backgroundSize: '100% 4px'
          }}
        />
      </div>

      {/* Main menu UI layer */}
      {phase === 'ready' && (
        <div className="relative z-30 h-full w-full flex flex-col justify-between px-7 sm:px-14 lg:px-20 py-7 sm:py-10">
          {/* Top bar: minimal audio toggle only */}
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Hang bekapcsolása' : 'Hang némítása'}
              title={muted ? 'Hang bekapcsolása' : 'Hang némítása'}
              className="w-11 h-11 flex items-center justify-center border border-slate-400/30 bg-slate-950/50 hover:bg-slate-900/75 hover:border-amber-300/60 text-slate-200 hover:text-amber-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
            >
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>

          {/* Center-left classic game title + staggered animated menu */}
          <div className="my-auto max-w-xl w-full">
            <div
              className={menuMounted ? 'animate-menu-title-in' : 'opacity-0'}
              style={{ animationDelay: '60ms' }}
            >
              <div className="flex items-center gap-4 sm:gap-5 mb-3">
                <CsovimonCrest className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" />
                <div>
                  <h1
                    className="font-pixel text-5xl sm:text-6xl lg:text-7xl leading-none text-[#f9f4e8] tracking-wide"
                    style={{ textShadow: '0 4px 0 rgba(0,0,0,0.85)' }}
                  >
                    Csövimon
                  </h1>
                </div>
              </div>

              <div
                className={`h-[2px] w-56 sm:w-72 bg-gradient-to-r from-amber-400 via-amber-300/65 to-transparent mb-2.5 ${
                  menuMounted ? 'animate-menu-divider-in' : 'opacity-0'
                }`}
                style={{ animationDelay: '220ms' }}
              />

              <p
                className="font-pixel text-lg sm:text-xl text-amber-300/95 tracking-[0.22em] uppercase"
                style={{ textShadow: '0 2px 0 rgba(0,0,0,0.8)' }}
              >
                Blaha Krónikák
              </p>
            </div>

            {/* Classic JRPG / HD-2D vertical menu stack */}
            <nav
              aria-label="Főmenü"
              className="mt-10 sm:mt-12 flex flex-col items-start gap-2.5"
            >
              {menuItems.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const delayMs = 340 + idx * 85;
                return (
                  <div
                    key={item.id}
                    className={`w-full max-w-sm ${
                      menuMounted ? 'animate-menu-item-in' : 'opacity-0'
                    }`}
                    style={{ animationDelay: `${delayMs}ms` }}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => {
                        if (selectedIndex !== idx) {
                          setSelectedIndex(idx);
                          soundFx.playMenuMove();
                        }
                      }}
                      onFocus={() => setSelectedIndex(idx)}
                      onClick={() => handleTriggerAction(item.id)}
                      className={`group w-full min-h-[46px] flex items-center gap-3.5 py-2 pr-5 pl-2 text-left transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer ${
                        isSelected
                          ? 'text-amber-200 translate-x-1.5'
                          : 'text-slate-200/85 hover:text-amber-100'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`font-pixel text-xl w-5 shrink-0 flex items-center justify-center transition-opacity duration-100 ${
                          isSelected
                            ? 'opacity-100 text-amber-400'
                            : 'opacity-0'
                        }`}
                      >
                        ▸
                      </span>
                      <span
                        className="font-pixel text-2xl sm:text-[28px] leading-tight tracking-wide whitespace-nowrap"
                        style={{ textShadow: '0 2px 0 rgba(0,0,0,0.9)' }}
                      >
                        {item.label}
                      </span>
                    </button>

                    {/* Quiet unboxed save line right beneath Folytatás */}
                    {item.id === 'continue' && formattedSaveMeta && (
                      <div
                        className={`pl-11 -mt-0.5 mb-1 text-xs font-mono-num tracking-wide transition-opacity duration-200 ${
                          isSelected ? 'text-slate-200/90 opacity-100' : 'text-slate-400/75 opacity-80'
                        }`}
                      >
                        {formattedSaveMeta}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Quiet bottom hint strip */}
          <div
            className={`flex items-center justify-between gap-4 text-xs text-slate-300/75 ${
              menuMounted ? 'animate-menu-title-in' : 'opacity-0'
            }`}
            style={{ animationDelay: '720ms' }}
          >
            <div className="hidden sm:flex items-center gap-3 tracking-wide">
              <span>↑↓ Választ</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>Enter Indít</span>
            </div>
            <div className="text-slate-400/70 tracking-wide">
              Csövimon: Blaha Krónikák
            </div>
          </div>
        </div>
      )}

      {/* Initial animated logo splash while menu backdrop & key assets load */}
      {phase !== 'ready' && (
        <div
          onClick={() => {
            if (Date.now() - splashStartedAtRef.current > 420) {
              finishSplash();
            }
          }}
          className={`fixed inset-0 z-50 bg-[#070a11] flex flex-col items-center justify-center px-6 cursor-pointer ${
            phase === 'splash_exit' ? 'animate-menu-logo-exit pointer-events-none' : ''
          }`}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at center, rgba(245,185,66,0.12) 0%, rgba(12,17,28,0.5) 45%, rgba(4,6,11,0.96) 100%)'
            }}
          />

          <div className="relative z-10 flex flex-col items-center text-center animate-menu-logo-in">
            <CsovimonCrest className="w-20 h-20 sm:w-24 sm:h-24 mb-6" />
            <h1
              className="font-pixel text-5xl sm:text-6xl text-[#f9f4e8] tracking-[0.06em]"
              style={{ textShadow: '0 4px 0 rgba(0,0,0,0.9)' }}
            >
              Csövimon
            </h1>
            <div className="mt-3 w-44 sm:w-56 h-[2px] bg-gradient-to-r from-transparent via-amber-400/90 to-transparent" />
            <p className="mt-3 font-pixel text-base sm:text-lg text-amber-300/90 tracking-[0.26em] uppercase">
              Blaha Krónikák
            </p>

            {/* Sleek asset-preload bar */}
            <div className="mt-10 w-44 sm:w-52 h-[2px] bg-slate-800/90 overflow-hidden">
              <div
                className="h-full w-full bg-amber-400 origin-left transition-transform duration-300 ease-out"
                style={{ transform: `scaleX(${Math.min(1, Math.max(0.06, splashProgress))})` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Confirm overwrite save modal */}
      {activeModal === 'confirm_new' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-new-title"
          className="fixed inset-0 z-[100] bg-slate-950/88 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-md bg-[#0f1522] border border-slate-700/90 p-6 sm:p-7 shadow-2xl animate-menu-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="confirm-new-title"
              className="font-pixel text-2xl text-amber-300"
            >
              Új játék indítása?
            </h2>
            <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
              Már van egy mentett kalandod. Ha most új játékot indítasz, az eddigi mentésed felülíródik.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  setActiveModal(null);
                }}
                className="min-h-[42px] px-4 py-2 text-sm text-slate-200 hover:text-white border border-slate-700 hover:border-slate-500 transition-colors cursor-pointer"
              >
                Vissza
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  setActiveModal(null);
                  onStartIntroStory();
                }}
                className="min-h-[42px] px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-base font-bold transition-colors cursor-pointer"
              >
                Új játék
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Starters showcase modal */}
      {activeModal === 'starters' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="starters-modal-title"
          className="fixed inset-0 z-[100] bg-slate-950/88 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[88vh] overflow-y-auto bg-[#0e1420] border border-slate-700/90 p-6 sm:p-8 shadow-2xl animate-menu-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
              <div>
                <h2
                  id="starters-modal-title"
                  className="font-pixel text-2xl sm:text-3xl text-amber-300"
                >
                  A három kezdő társ
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Egyikük a kádból csatlakozik hozzád az első éjszaka után.
                </p>
              </div>
              <button
                type="button"
                aria-label="Bezárás"
                onClick={() => {
                  soundFx.playSelect();
                  setActiveModal(null);
                }}
                className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-amber-300 border border-slate-700 hover:border-amber-400/60 transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {STARTER_IDS.map((id) => {
                const sp = CREATURES[id];
                return (
                  <div
                    key={id}
                    className="p-5 bg-[#0a0f18] border border-slate-800 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <DualTypeBadges
                        primary={sp.type}
                        secondary={sp.secondaryType}
                        size="xs"
                      />
                    </div>
                    <div className="py-1 flex justify-center">
                      <DetailedStarterSprite speciesId={sp.id} size={156} />
                    </div>
                    <div>
                      <h3 className="font-pixel text-xl text-white">{sp.name}</h3>
                      <div className="text-xs text-amber-300 mt-0.5">{sp.title}</div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {sp.lore}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Controls modal */}
      {activeModal === 'controls' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="controls-modal-title"
          className="fixed inset-0 z-[100] bg-slate-950/88 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-md bg-[#0e1420] border border-slate-700/90 p-6 sm:p-7 shadow-2xl animate-menu-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3.5 mb-5">
              <h2
                id="controls-modal-title"
                className="font-pixel text-2xl text-amber-300"
              >
                Irányítás
              </h2>
              <button
                type="button"
                aria-label="Bezárás"
                onClick={() => {
                  soundFx.playSelect();
                  setActiveModal(null);
                }}
                className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-amber-300 border border-slate-700 hover:border-amber-400/60 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {CONTROL_ROWS.map((row) => (
                <div
                  key={row.keys}
                  className="flex items-center justify-between gap-4 py-2 border-b border-slate-800/70 last:border-b-0"
                >
                  <span className="text-sm text-slate-300">{row.label}</span>
                  <span className="font-mono-num text-xs text-amber-200 whitespace-nowrap shrink-0">
                    {row.keys}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
