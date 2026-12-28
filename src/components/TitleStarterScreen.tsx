import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import menuPanelComicBg from '../assets/images/menu_panel_comic_bg_1798421563743.jpg';
import { CREATURES, STARTER_IDS } from '../data/creatures';
import { OVERWORLD_BACKDROPS, PANEL_INTRO_BACKDROPS } from '../utils/hdAssets';
import { soundFx } from '../utils/sound';
import { formatGameClock } from '../utils/timeOfDay';
import { preloadImageAssets } from '../utils/zoneCache';
import { ZoneId } from '../types/game';
import { CsovimonComicMark, CsovimonLogoIntro } from './CsovimonLogoIntro';
import { DetailedStarterSprite } from './DetailedStarters';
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

// Placement for the live animated cartoon starters idling on the right sidewalk under the streetlamp
const STREET_TRIO_CONFIG: {
  id: (typeof STARTER_IDS)[number];
  size: number;
  offsetClass: string;
  zClass: string;
}[] = [
  { id: 'szotyis_sanyi', size: 176, offsetClass: 'translate-y-2 -mr-5', zClass: 'z-10' },
  { id: 'aluljaro_arpi', size: 194, offsetClass: 'translate-y-5 -mr-5', zClass: 'z-20' },
  { id: 'flakonos_feri', size: 184, offsetClass: 'translate-y-1', zClass: 'z-10' }
];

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
  const [introRunKey, setIntroRunKey] = useState<number>(0);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [focusedStarterId, setFocusedStarterId] = useState<string>(STARTER_IDS[0]);
  const [hoveredStreetStarterId, setHoveredStreetStarterId] = useState<string | null>(null);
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
    }, 400);
  }, []);

  const replayIntro = useCallback(() => {
    soundFx.playSelect();
    exitingRef.current = false;
    splashStartedAtRef.current = Date.now();
    setActiveModal(null);
    setMenuMounted(false);
    setSplashProgress(0.1);
    setIntroRunKey((k) => k + 1);
    setPhase('splash');
  }, []);

  // Preload the new comic menu backdrop and initial scenes while the logo intro runs
  useEffect(() => {
    const urlsToWarm: string[] = [
      menuPanelComicBg,
      PANEL_INTRO_BACKDROPS.bus,
      PANEL_INTRO_BACKDROPS.bedroom,
      PANEL_INTRO_BACKDROPS.bathroom
    ];
    if (saveSummary?.zoneId && OVERWORLD_BACKDROPS[saveSummary.zoneId]) {
      urlsToWarm.push(OVERWORLD_BACKDROPS[saveSummary.zoneId]);
    }

    if (skipSplash && introRunKey === 0) {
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
      }, 240);
    };

    // Short, punchy Csövimon logo intro (~2.15s) before revealing the menu
    const minTimer = window.setTimeout(() => {
      minDelayDone = true;
      tryAdvance();
    }, 2150);

    const maxTimer = window.setTimeout(() => {
      if (!cancelled) {
        setSplashProgress(1);
        finishSplash();
      }
    }, 4600);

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
  }, [skipSplash, introRunKey, finishSplash, saveSummary?.zoneId]);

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

  // Keyboard navigation for intro skip, menu selection, and modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'splash') {
        const elapsed = Date.now() - splashStartedAtRef.current;
        if (
          elapsed > 380 &&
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
    <div className="relative h-screen w-screen overflow-hidden bg-[#121820] text-[#f3ebd7] select-none">
      {/* Full-bleed hand-drawn European comic panelház twilight scene */}
      <div
        className={`absolute inset-0 overflow-hidden transition-opacity duration-500 ease-out ${
          phase === 'splash' ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'radial-gradient(circle at 75% 36%, #31414e 0%, #1d2630 58%, #10151b 100%)',
          transform: 'translateZ(0)'
        }}
      >
        {!imgFailed && (
          <img
            src={menuPanelComicBg}
            alt="Budapest panelház udvar alkonyatkor"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-[center_42%]"
          />
        )}

        {/* Warm flickering sodium shimmer aligned over the painted streetlamp */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none animate-comic-lamp-glow"
          style={{
            background:
              'radial-gradient(ellipse 30% 42% at 82% 28%, rgba(247,200,92,0.2) 0%, rgba(245,185,66,0.06) 52%, transparent 78%)'
          }}
        />

        {/* Measured slate scrim over the left concrete wall so the comic menu pops cleanly */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background:
              'linear-gradient(96deg, rgba(16,22,29,0.82) 0%, rgba(16,22,29,0.62) 32%, rgba(16,22,29,0.16) 56%, rgba(16,22,29,0.08) 100%), linear-gradient(180deg, rgba(16,22,29,0.34) 0%, rgba(16,22,29,0) 24%, rgba(16,22,29,0) 74%, rgba(14,19,25,0.68) 100%)'
          }}
        />

        {/* Subtle comic halftone dot vignette in the bottom-left and top corners */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none opacity-[0.1]"
          style={{
            backgroundImage: 'radial-gradient(#0b0f14 1.25px, transparent 1.25px)',
            backgroundSize: '12px 12px',
            maskImage:
              'linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.15) 38%, transparent 65%)',
            WebkitMaskImage:
              'linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.15) 38%, transparent 65%)'
          }}
        />
      </div>

      {/* Live animated cartoon starter trio standing on the street under the lamp */}
      {phase === 'ready' && (
        <div
          className={`hidden lg:flex items-end justify-end absolute right-[5%] xl:right-[7%] bottom-[7%] z-20 pointer-events-none ${
            menuMounted ? 'animate-comic-crew-enter' : 'opacity-0'
          }`}
          style={{ animationDelay: '300ms' }}
        >
          {STREET_TRIO_CONFIG.map((cfg) => {
            const sp = CREATURES[cfg.id];
            const isHovered = hoveredStreetStarterId === cfg.id;
            return (
              <button
                key={cfg.id}
                type="button"
                onMouseEnter={() => {
                  setHoveredStreetStarterId(cfg.id);
                  soundFx.playMenuMove();
                }}
                onMouseLeave={() => setHoveredStreetStarterId(null)}
                onFocus={() => setHoveredStreetStarterId(cfg.id)}
                onBlur={() => setHoveredStreetStarterId(null)}
                onClick={() => {
                  soundFx.playSelect();
                  setFocusedStarterId(cfg.id);
                  setActiveModal('starters');
                }}
                aria-label={`${sp.name} megtekintése`}
                className={`group relative pointer-events-auto flex flex-col items-center focus-visible:outline-none cursor-pointer transition-transform duration-200 ease-out ${cfg.offsetClass} ${cfg.zClass} ${
                  isHovered ? '-translate-y-2 scale-[1.04]' : ''
                }`}
              >
                {/* Hover cream-paper comic nameplate */}
                <span
                  className={`mb-1 px-2.5 py-0.5 bg-[#f2e8cf] border-[2.5px] border-[#11151b] text-[#141920] font-comic-condensed font-extrabold text-sm tracking-wide whitespace-nowrap transition-[opacity,transform] duration-150 ${
                    isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'
                  }`}
                  style={{ boxShadow: '2.5px 2.5px 0 #11151b' }}
                >
                  {sp.name}
                </span>

                <DetailedStarterSprite
                  speciesId={cfg.id}
                  size={cfg.size}
                  highlighted={isHovered}
                  animState={isHovered ? 'happy' : 'idle'}
                  rimTheme="urban"
                  applyWorldLighting
                />

                {/* Grounded comic contact shadow */}
                <span
                  aria-hidden="true"
                  className="-mt-4 w-[66%] h-4 rounded-full bg-[#0d1117]/60 pointer-events-none"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Main menu UI layer */}
      {phase === 'ready' && (
        <div className="relative z-30 h-full w-full flex flex-col justify-between px-6 sm:px-12 lg:px-16 py-6 sm:py-8">
          {/* Top-right minimal ink-framed sound toggle */}
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Hang bekapcsolása' : 'Hang némítása'}
              title={muted ? 'Hang bekapcsolása' : 'Hang némítása'}
              className="w-11 h-11 flex items-center justify-center bg-[#1b242e]/95 hover:bg-[#f5b942] text-[#f2e8cf] hover:text-[#11151b] border-[2.5px] border-[#11151b] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942] cursor-pointer"
              style={{ boxShadow: '3px 3px 0 #11151b' }}
            >
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>

          {/* Left column: hand-inked Csövimon poster title + tactile enamel buttons */}
          <div className="my-auto w-full max-w-md lg:max-w-[430px]">
            <div
              className={menuMounted ? 'animate-comic-title-slam' : 'opacity-0'}
              style={{ animationDelay: '40ms' }}
            >
              <div className="flex items-center gap-3.5 sm:gap-4">
                <CsovimonComicMark
                  animatePigeon
                  className="w-16 h-16 sm:w-[76px] sm:h-[76px] shrink-0"
                />
                <div className="min-w-0">
                  <h1
                    className="font-comic-display font-extrabold text-[2.9rem] sm:text-[3.75rem] lg:text-[4.15rem] leading-[0.94] tracking-[-0.025em] text-[#f5ecd6]"
                    style={{
                      WebkitTextStroke: '2.5px #11151b',
                      paintOrder: 'stroke fill',
                      textShadow: '4px 4px 0 #11151b, 6px 6px 0 #b53e32'
                    }}
                  >
                    Csövimon
                  </h1>
                </div>
              </div>

              {/* Tilted Budapest street-plaque subtitle */}
              <div className="mt-3 ml-1 inline-flex items-center gap-2.5 px-4 py-1 bg-[#f2e8cf] border-[2.5px] border-[#11151b] text-[#141920] -rotate-[1.1deg]"
                style={{ boxShadow: '3.5px 3.5px 0 #11151b' }}
              >
                <span className="font-comic-condensed font-extrabold text-base sm:text-lg tracking-[0.14em] uppercase whitespace-nowrap">
                  Blaha Krónikák
                </span>
              </div>
            </div>

            {/* Tactile hand-inked enamel/poster vertical menu */}
            <nav
              aria-label="Főmenü"
              className="mt-8 sm:mt-10 flex flex-col items-stretch gap-3 max-w-[330px]"
            >
              {menuItems.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const delayMs = 180 + idx * 70;
                return (
                  <div
                    key={item.id}
                    className={menuMounted ? 'animate-comic-card-pop' : 'opacity-0'}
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
                      className={`group w-full min-h-[50px] px-5 py-2.5 flex items-center justify-between gap-3 text-left border-[2.5px] border-[#11151b] transition-[transform,background-color,color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942] cursor-pointer ${
                        isSelected
                          ? 'bg-[#f5b942] text-[#11151b] translate-x-2 -translate-y-0.5'
                          : 'bg-[#1d2732]/95 text-[#f0e6ce] hover:bg-[#2a3847]'
                      }`}
                      style={{
                        boxShadow: isSelected
                          ? '6px 6px 0 #11151b'
                          : '3.5px 3.5px 0 #11151b'
                      }}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`font-comic-display font-extrabold text-lg w-4 shrink-0 transition-opacity duration-100 ${
                            isSelected ? 'opacity-100 text-[#11151b]' : 'opacity-0'
                          }`}
                        >
                          ▸
                        </span>
                        <span className="font-comic-display font-bold text-xl sm:text-[22px] leading-tight whitespace-nowrap">
                          {item.label}
                        </span>
                      </span>

                      {item.id === 'continue' && (
                        <span
                          className={`font-mono-num text-[11px] font-bold tracking-wide uppercase whitespace-nowrap shrink-0 ${
                            isSelected ? 'text-[#11151b]/75' : 'text-[#f5b942]/85'
                          }`}
                        >
                          Mentés
                        </span>
                      )}
                    </button>

                    {/* Clean unboxed save metadata right beneath Folytatás */}
                    {item.id === 'continue' && formattedSaveMeta && (
                      <div className="mt-1.5 pl-2 text-xs font-mono-num text-[#e6dcc4]/85 tracking-wide">
                        {formattedSaveMeta}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Quiet bottom bar: keyboard hint + replay intro button */}
          <div
            className={`flex flex-wrap items-center justify-between gap-4 text-xs text-[#dfd5bc]/80 ${
              menuMounted ? 'animate-comic-crew-enter' : 'opacity-0'
            }`}
            style={{ animationDelay: '520ms' }}
          >
            <div className="hidden sm:flex items-center gap-2.5 tracking-wide">
              <span>↑↓ Választ</span>
              <span aria-hidden="true" className="text-[#f5b942]">·</span>
              <span>Enter Indít</span>
            </div>

            <button
              type="button"
              onClick={replayIntro}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#e7dec7]/85 hover:text-[#f5b942] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Intro újrajátszása</span>
            </button>
          </div>
        </div>
      )}

      {/* Short hand-inked Csövimon logo intro before the menu */}
      {phase !== 'ready' && (
        <CsovimonLogoIntro
          key={introRunKey}
          exiting={phase === 'splash_exit'}
          progress={splashProgress}
          onSkip={() => {
            if (Date.now() - splashStartedAtRef.current > 380) {
              finishSplash();
            }
          }}
        />
      )}

      {/* Confirm overwrite save modal (comic notice-board card) */}
      {activeModal === 'confirm_new' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-new-title"
          className="fixed inset-0 z-[100] bg-[#0c1117]/82 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-md bg-[#1e2731] border-[3px] border-[#11151b] overflow-hidden animate-menu-modal-in"
            style={{ boxShadow: '7px 7px 0 #0b0f14' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#f2e8cf] border-b-[3px] border-[#11151b]">
              <h2
                id="confirm-new-title"
                className="font-comic-display font-extrabold text-2xl text-[#141920]"
              >
                Új játék indítása?
              </h2>
            </div>

            <div className="p-6">
              <p className="text-sm text-[#e4dcc7] leading-relaxed">
                Már van egy mentett kalandod. Ha most új játékot indítasz, az eddigi mentésed felülíródik.
              </p>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setActiveModal(null);
                  }}
                  className="min-h-[42px] px-4 py-2 text-sm font-semibold text-[#f0e6ce] bg-[#293542] hover:bg-[#354454] border-[2.5px] border-[#11151b] transition-colors cursor-pointer whitespace-nowrap"
                  style={{ boxShadow: '3px 3px 0 #11151b' }}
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
                  className="min-h-[42px] px-5 py-2 bg-[#f5b942] hover:bg-[#f7c85c] text-[#11151b] font-comic-display font-bold text-base border-[2.5px] border-[#11151b] transition-colors cursor-pointer whitespace-nowrap"
                  style={{ boxShadow: '3px 3px 0 #11151b' }}
                >
                  Új játék
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Starters showcase modal (comic character dossier cards) */}
      {activeModal === 'starters' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="starters-modal-title"
          className="fixed inset-0 z-[100] bg-[#0c1117]/84 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[88vh] overflow-y-auto bg-[#1b242e] border-[3px] border-[#11151b] animate-menu-modal-in"
            style={{ boxShadow: '8px 8px 0 #0b0f14' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 sm:px-8 py-4 bg-[#f2e8cf] border-b-[3px] border-[#11151b] flex items-center justify-between gap-4">
              <div>
                <h2
                  id="starters-modal-title"
                  className="font-comic-display font-extrabold text-2xl sm:text-3xl text-[#141920] leading-tight"
                >
                  A három kezdő társ
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-[#39424b]">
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
                className="w-10 h-10 flex items-center justify-center bg-[#1b242e] hover:bg-[#b53e32] text-[#f2e8cf] border-[2.5px] border-[#11151b] transition-colors shrink-0 cursor-pointer"
                style={{ boxShadow: '3px 3px 0 #11151b' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-3 gap-5">
              {STARTER_IDS.map((id) => {
                const sp = CREATURES[id];
                const isFocused = focusedStarterId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      soundFx.playMenuMove();
                      setFocusedStarterId(id);
                    }}
                    className={`p-5 text-left border-[2.5px] border-[#11151b] flex flex-col gap-3 transition-[transform,background-color] duration-150 cursor-pointer ${
                      isFocused
                        ? 'bg-[#2a3745] -translate-y-1'
                        : 'bg-[#141b23] hover:bg-[#222d39]'
                    }`}
                    style={{
                      boxShadow: isFocused
                        ? '5px 5px 0 #f5b942'
                        : '4px 4px 0 #0d1117'
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <DualTypeBadges
                        primary={sp.type}
                        secondary={sp.secondaryType}
                        size="xs"
                      />
                      <span className="font-mono-num text-[11px] text-[#c7d0d6]/70">
                        #{String(sp.dexNumber).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="py-2 flex justify-center bg-[#324250]/65 border-[2px] border-[#11151b]">
                      <DetailedStarterSprite
                        speciesId={sp.id}
                        size={156}
                        highlighted={isFocused}
                        animState={isFocused ? 'happy' : 'idle'}
                        rimTheme="panel"
                      />
                    </div>

                    <div>
                      <h3 className="font-comic-display font-extrabold text-xl text-[#f5ecd6]">
                        {sp.name}
                      </h3>
                      <div className="text-xs font-medium text-[#f5b942] mt-0.5">
                        {sp.title}
                      </div>
                    </div>

                    <p className="text-xs text-[#d6dde2] leading-relaxed">
                      {sp.lore}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Controls modal (panelház notice board) */}
      {activeModal === 'controls' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="controls-modal-title"
          className="fixed inset-0 z-[100] bg-[#0c1117]/84 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-md bg-[#1b242e] border-[3px] border-[#11151b] overflow-hidden animate-menu-modal-in"
            style={{ boxShadow: '7px 7px 0 #0b0f14' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#f2e8cf] border-b-[3px] border-[#11151b] flex items-center justify-between gap-4">
              <h2
                id="controls-modal-title"
                className="font-comic-display font-extrabold text-2xl text-[#141920]"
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
                className="w-10 h-10 flex items-center justify-center bg-[#1b242e] hover:bg-[#b53e32] text-[#f2e8cf] border-[2.5px] border-[#11151b] transition-colors cursor-pointer"
                style={{ boxShadow: '3px 3px 0 #11151b' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-2">
              {CONTROL_ROWS.map((row) => (
                <div
                  key={row.keys}
                  className="flex items-center justify-between gap-4 py-2.5 border-b border-[#32404e] last:border-b-0"
                >
                  <span className="text-sm text-[#e6dec9]">{row.label}</span>
                  <span className="font-mono-num text-xs font-bold text-[#f5b942] whitespace-nowrap shrink-0">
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
