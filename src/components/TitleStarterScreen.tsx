import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Search, Volume2, VolumeX, X } from 'lucide-react';
import menuPanelComicBg from '../assets/images/menu_panel_comic_bg_1798421563743.jpg';
import menuSceneBlaha from '../assets/images/menu_scene_blaha_chaos_1798465116526.jpg';
import menuSceneKobanya from '../assets/images/menu_scene_kobanya_underworld_1798465117591.jpg';
import menuSceneOdyssey from '../assets/images/menu_scene_hungary_odyssey_1798465116964.jpg';
import { CREATURE_LIST, STARTER_IDS } from '../data/creatures';
import { STARTER_ONLY_IDS } from '../data/kantoRoutes';
import {
  TCG_RARITY_META,
  TCG_RARITY_ORDER,
  getTcgRarityMeta
} from '../data/tcgRarity';
import { ALL_TYPES, TYPE_META } from '../data/types';
import { OVERWORLD_BACKDROPS, PANEL_INTRO_BACKDROPS } from '../utils/hdAssets';
import { soundFx } from '../utils/sound';
import { formatGameClock } from '../utils/timeOfDay';
import { preloadImageAssets } from '../utils/zoneCache';
import { CreatureType, TcgRarityId, ZoneId } from '../types/game';
import { ANIME_INTRO_ASSET_URLS, AnimeIntroOpening } from './AnimeIntroOpening';
import { CsovimonTcgCard } from './CsovimonTcgCard';
import { CreatureSprite } from './PixelSprites';
import { RaritySymbol } from './RarityBadge';
import { TcgCardZoomOverlay } from './TcgCardZoomOverlay';
import { CsovimonComicMark } from './CsovimonLogoIntro';
import { MenuLivingCanvas, MenuSceneId } from './MenuLivingCanvas';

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
  onIntroVisibilityChange?: (showingIntro: boolean) => void;
}

type MenuActionId = 'continue' | 'new' | 'starters' | 'controls';
type ActiveModal = null | 'confirm_new' | 'starters' | 'controls';
type MenuPhase = 'splash' | 'splash_exit' | 'ready';

interface MenuChapter {
  id: MenuSceneId;
  number: string;
  title: string;
  tagline: string;
  image: string;
  objectPosition: string;
  kenBurnsClass: string;
  accentHex: string;
}

const MENU_CHAPTERS: MenuChapter[] = [
  {
    id: 'panel',
    number: '01',
    title: 'Panelházból a káoszba',
    tagline: 'Alkonyi udvar, pislákoló lámpák és gyanús utcai árnyak.',
    image: menuPanelComicBg,
    objectPosition: 'center 42%',
    kenBurnsClass: 'animate-menu-kenburns-a',
    accentHex: '#f5b942'
  },
  {
    id: 'blaha',
    number: '02',
    title: 'Blaha és a nagy aluljáró',
    tagline: 'Neonkebab, villamoscsilingelés, bevásárlókocsik és galambraj.',
    image: menuSceneBlaha,
    objectPosition: 'center 46%',
    kenBurnsClass: 'animate-menu-kenburns-b',
    accentHex: '#5eead4'
  },
  {
    id: 'kobanya',
    number: '03',
    title: 'Kőbánya mélye',
    tagline: 'Mészkőpincék, izzó alagutak és árnyékból előbújó legendák.',
    image: menuSceneKobanya,
    objectPosition: 'center 48%',
    kenBurnsClass: 'animate-menu-kenburns-a',
    accentHex: '#34d399'
  },
  {
    id: 'odyssey',
    number: '04',
    title: 'Hortobágyi kriptid-éjszaka',
    tagline: 'Tábortűz a pusztán, viharfény és egy gyanúsan óriási bagoly.',
    image: menuSceneOdyssey,
    objectPosition: 'center 40%',
    kenBurnsClass: 'animate-menu-kenburns-b',
    accentHex: '#fb923c'
  }
];

const CHAPTER_DURATION_MS = 7500;

const CONTROL_ROWS = [
  { keys: 'WASD / Nyilak', label: 'Mozgás és menüváltás' },
  { keys: 'E / Enter / Space', label: 'Interakció és megerősítés' },
  { keys: 'P / B / Tab', label: 'Telefon és gyorsmenü' },
  { keys: 'Esc', label: 'Ablak bezárása / vissza' }
] as const;

const FlyingPigeonSilhouette: React.FC<{
  className?: string;
  style?: React.CSSProperties;
}> = ({ className = '', style }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 64 36"
    fill="none"
    className={className}
    style={style}
  >
    {/* Back flapping wing */}
    <path
      d="M28 18C22 7 12 4 6 8C14 14 20 18 28 20Z"
      fill="#10161e"
      className="animate-menu-pigeon-wing"
      style={{ transformOrigin: '28px 18px' }}
    />
    {/* Body */}
    <path
      d="M12 20C18 15 36 14 48 18L58 16L52 21L44 22C34 25 22 25 12 22Z"
      fill="#18212b"
      stroke="#0c1015"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    {/* Front wing */}
    <path
      d="M32 17C26 5 18 1 11 4C18 12 24 17 32 19Z"
      fill="#263342"
      stroke="#0c1015"
      strokeWidth="1.2"
      className="animate-menu-pigeon-wing"
      style={{ transformOrigin: '32px 17px', animationDelay: '-0.06s' }}
    />
  </svg>
);

export const TitleStarterScreen: React.FC<TitleStarterScreenProps> = ({
  hasSavedGame,
  saveSummary,
  muted,
  skipSplash = false,
  onToggleMute,
  onContinueGame,
  onStartIntroStory,
  onSplashComplete,
  onIntroVisibilityChange
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [phase, setPhase] = useState<MenuPhase>(() => (skipSplash ? 'ready' : 'splash'));
  const [introRunKey, setIntroRunKey] = useState<number>(0);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [focusedStarterId, setFocusedStarterId] = useState<string>(STARTER_IDS[0]);
  const [zoomedStarterId, setZoomedStarterId] = useState<string | null>(null);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number } | undefined>(undefined);
  const [dexSearch, setDexSearch] = useState<string>('');
  const [dexTypeFilter, setDexTypeFilter] = useState<CreatureType | 'ALL'>('ALL');
  const [dexViewMode, setDexViewMode] = useState<'cards' | 'sprites'>('cards');
  const [dexRarity, setDexRarity] = useState<TcgRarityId>('common');
  const [dexReverseHolo, setDexReverseHolo] = useState<boolean>(false);
  const [dexShiny, setDexShiny] = useState<boolean>(false);
  const [dexZoomTab, setDexZoomTab] = useState<'card' | 'variants' | 'sprites'>('card');
  const [menuMounted, setMenuMounted] = useState<boolean>(skipSplash);
  const [cameFromSplash, setCameFromSplash] = useState<boolean>(!skipSplash);

  // Living chapter carousel & smooth pointer parallax
  const [chapterIndex, setChapterIndex] = useState<number>(0);
  const [chapterCycleKey, setChapterCycleKey] = useState<number>(0);
  const [chapterFlashKey, setChapterFlashKey] = useState<number>(0);
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const activeChapter = MENU_CHAPTERS[chapterIndex];

  const filteredGalleryCreatures = useMemo(() => {
    const q = dexSearch.trim().toLowerCase();
    return CREATURE_LIST.filter((sp) => {
      if (dexTypeFilter !== 'ALL' && sp.type !== dexTypeFilter && sp.secondaryType !== dexTypeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        sp.name.toLowerCase().includes(q) ||
        String(sp.dexNumber).padStart(3, '0').includes(q) ||
        String(sp.dexNumber).includes(q)
      );
    });
  }, [dexSearch, dexTypeFilter]);

  const menuItems = useMemo(() => {
    const list: { id: MenuActionId; label: string }[] = [];
    if (hasSavedGame) {
      list.push({ id: 'continue', label: 'Folytatás' });
    }
    list.push({ id: 'new', label: 'Új játék' });
    list.push({ id: 'starters', label: 'Csövimonok' });
    list.push({ id: 'controls', label: 'Irányítás' });
    return list;
  }, [hasSavedGame]);

  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const splashStartedAtRef = useRef<number>(Date.now());
  const exitingRef = useRef<boolean>(false);
  const onSplashCompleteRef = useRef(onSplashComplete);
  onSplashCompleteRef.current = onSplashComplete;

  useEffect(() => {
    if (selectedIndex >= menuItems.length) {
      setSelectedIndex(0);
    }
  }, [menuItems.length, selectedIndex]);

  useEffect(() => {
    onIntroVisibilityChange?.(phase !== 'ready');
    return () => onIntroVisibilityChange?.(false);
  }, [phase, onIntroVisibilityChange]);

  const goToChapter = useCallback((nextIndex: number) => {
    const normalized = (nextIndex + MENU_CHAPTERS.length) % MENU_CHAPTERS.length;
    setChapterIndex(normalized);
    setChapterCycleKey((k) => k + 1);
    setChapterFlashKey((k) => k + 1);
  }, []);

  // Automatic living chapter rotation while menu is visible and no modal is open
  useEffect(() => {
    if (phase !== 'ready' || activeModal) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setChapterIndex((prev) => (prev + 1) % MENU_CHAPTERS.length);
      setChapterCycleKey((k) => k + 1);
    }, CHAPTER_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [phase, activeModal, chapterCycleKey]);

  // Subtle GPU-only pointer parallax across the living menu stage
  useEffect(() => {
    if (phase !== 'ready') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [phase]);

  const finishSplash = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setCameFromSplash(true);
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
    }, 360);
  }, []);

  const replayIntro = useCallback(() => {
    soundFx.playSelect();
    exitingRef.current = false;
    splashStartedAtRef.current = Date.now();
    setActiveModal(null);
    setMenuMounted(false);
    setCameFromSplash(true);
    setIntroRunKey((k) => k + 1);
    setPhase('splash');
  }, []);

  // Preload anime intro frames + living menu scenes + initial game scenes smoothly
  useEffect(() => {
    const urlsToWarm: string[] = [
      ...ANIME_INTRO_ASSET_URLS,
      menuPanelComicBg,
      menuSceneBlaha,
      menuSceneKobanya,
      menuSceneOdyssey,
      PANEL_INTRO_BACKDROPS.bus,
      PANEL_INTRO_BACKDROPS.bedroom,
      PANEL_INTRO_BACKDROPS.bathroom
    ];
    if (saveSummary?.zoneId && OVERWORLD_BACKDROPS[saveSummary.zoneId]) {
      urlsToWarm.push(OVERWORLD_BACKDROPS[saveSummary.zoneId]);
    }

    void preloadImageAssets(urlsToWarm);
  }, [introRunKey, saveSummary?.zoneId]);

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

  // Keyboard navigation for intro skip, menu selection, chapter switching, and modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'splash') {
        const elapsed = Date.now() - splashStartedAtRef.current;
        if (elapsed > 350 && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
          e.preventDefault();
          finishSplash();
        }
        return;
      }

      if (phase !== 'ready') return;

      if (activeModal) {
        if (activeModal === 'starters' && zoomedStarterId) {
          return;
        }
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
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        soundFx.playMenuMove();
        goToChapter(chapterIndex + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        soundFx.playMenuMove();
        goToChapter(chapterIndex - 1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const item = menuItems[selectedIndex];
        if (item) handleTriggerAction(item.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    activeModal,
    menuItems,
    selectedIndex,
    chapterIndex,
    goToChapter,
    handleTriggerAction,
    finishSplash,
    onStartIntroStory
  ]);

  const formattedSaveMeta = saveSummary
    ? `${saveSummary.zoneTitle} · ${saveSummary.gameDay}. nap · ${formatGameClock(saveSummary.gameMinutes)}`
    : null;

  const isStageLive = phase !== 'splash';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0e1319] text-[#f3ebd7] select-none">
      {/* ── Living Multi-Chapter Parallax Stage ── */}
      <div
        className={`absolute inset-0 overflow-hidden transition-opacity duration-500 ease-out ${
          isStageLive ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background: 'radial-gradient(circle at 72% 38%, #2a3947 0%, #161e27 58%, #0c1016 100%)'
        }}
      >
        {MENU_CHAPTERS.map((scene, idx) => {
          const isCurrent = idx === chapterIndex;
          const failed = failedImages[scene.id];
          return (
            <div
              key={scene.id}
              aria-hidden={!isCurrent}
              className={`absolute -inset-6 transition-opacity duration-[1100ms] ease-in-out ${
                isCurrent ? 'opacity-100 z-[2]' : 'opacity-0 z-[1] pointer-events-none'
              }`}
              style={{
                transform: `translate3d(${parallax.x * -14}px, ${parallax.y * -9}px, 0)`,
                transition: 'opacity 1100ms ease-in-out, transform 240ms cubic-bezier(0.22, 1, 0.36, 1)'
              }}
            >
              {!failed && (
                <img
                  src={scene.image}
                  alt={scene.title}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [scene.id]: true }))
                  }
                  className={`w-full h-full object-cover ${isCurrent ? scene.kenBurnsClass : ''}`}
                  style={{ objectPosition: scene.objectPosition }}
                />
              )}
            </div>
          );
        })}

        {/* Subtle warm-to-accent flash on manual chapter switches */}
        {chapterFlashKey > 0 && (
          <div
            key={chapterFlashKey}
            aria-hidden="true"
            className="absolute inset-0 z-[8] pointer-events-none animate-menu-comic-flash"
            style={{
              background: `radial-gradient(circle at 70% 45%, ${activeChapter.accentHex}55 0%, transparent 65%)`
            }}
          />
        )}

        {/* ── Scene-Specific Living Lighting & Spectacles ── */}
        {activeChapter.id === 'panel' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[9] pointer-events-none animate-comic-lamp-glow"
            style={{
              background:
                'radial-gradient(ellipse 34% 46% at 80% 28%, rgba(247,200,92,0.28) 0%, rgba(245,185,66,0.08) 54%, transparent 78%)'
            }}
          />
        )}

        {activeChapter.id === 'blaha' && (
          <div aria-hidden="true" className="absolute inset-0 z-[9] pointer-events-none">
            <div
              className="absolute inset-0 animate-menu-neon-pulse"
              style={{
                background:
                  'radial-gradient(ellipse 32% 40% at 72% 48%, rgba(251,146,60,0.22) 0%, transparent 70%), radial-gradient(ellipse 30% 35% at 88% 36%, rgba(94,234,212,0.22) 0%, transparent 72%)'
              }}
            />
          </div>
        )}

        {activeChapter.id === 'kobanya' && (
          <div aria-hidden="true" className="absolute inset-0 z-[9] pointer-events-none">
            <div
              className="absolute right-[2%] bottom-[-8%] w-[52vw] h-[55vh] animate-menu-mist-drift"
              style={{
                background:
                  'radial-gradient(ellipse 55% 50% at 58% 72%, rgba(52,211,153,0.3) 0%, rgba(94,234,212,0.12) 45%, transparent 75%)'
              }}
            />
            <div
              className="absolute inset-0 animate-comic-lamp-glow"
              style={{
                background:
                  'radial-gradient(ellipse 38% 30% at 72% 20%, rgba(247,200,92,0.22) 0%, transparent 65%)'
              }}
            />
          </div>
        )}

        {activeChapter.id === 'odyssey' && (
          <div aria-hidden="true" className="absolute inset-0 z-[9] pointer-events-none">
            {/* Distant storm lightning behind the giant horned owl */}
            <div
              className="absolute inset-0 animate-menu-lightning-flash"
              style={{
                background:
                  'radial-gradient(ellipse 46% 52% at 82% 26%, rgba(254,243,199,0.52) 0%, rgba(251,146,60,0.2) 42%, transparent 74%)'
              }}
            />
            {/* Glowing owl eye glint */}
            <div
              className="hidden md:block absolute right-[13.5%] top-[14%] w-16 h-10 rounded-full animate-menu-owl-glint"
              style={{
                background:
                  'radial-gradient(circle, rgba(253,224,71,0.52) 0%, rgba(251,146,60,0.18) 48%, transparent 75%)'
              }}
            />
            {/* Warm campfire flicker pool */}
            <div
              className="absolute inset-0 animate-comic-lamp-glow"
              style={{
                background:
                  'radial-gradient(ellipse 28% 32% at 62% 72%, rgba(251,146,60,0.28) 0%, transparent 72%)'
              }}
            />
          </div>
        )}

        {/* Animated flying pigeon flock gliding high across urban scenes */}
        {(activeChapter.id === 'panel' || activeChapter.id === 'blaha') && isStageLive && (
          <div aria-hidden="true" className="absolute inset-0 z-[12] pointer-events-none overflow-hidden">
            <FlyingPigeonSilhouette
              className="absolute top-[13%] left-0 w-16 h-9 animate-menu-pigeon-glide-1"
              style={{ animationDelay: '-2s' }}
            />
            <FlyingPigeonSilhouette
              className="absolute top-[18%] left-0 w-12 h-7 animate-menu-pigeon-glide-1"
              style={{ animationDelay: '-3.1s', animationDuration: '15.5s' }}
            />
            <FlyingPigeonSilhouette
              className="absolute top-[25%] left-0 w-14 h-8 animate-menu-pigeon-glide-2"
              style={{ animationDelay: '-7s' }}
            />
          </div>
        )}

        {/* Atmospheric living particle canvas (motes, neon rain, emerald spores, campfire embers) */}
        <MenuLivingCanvas sceneId={activeChapter.id} active={isStageLive} />

        {/* Balanced left-side reading scrim so comic UI pops with strong contrast while the right spectacle shines */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[15] pointer-events-none"
          style={{
            background:
              'linear-gradient(96deg, rgba(12,17,24,0.88) 0%, rgba(12,17,24,0.68) 31%, rgba(12,17,24,0.22) 56%, rgba(12,17,24,0.06) 100%), linear-gradient(180deg, rgba(12,17,24,0.42) 0%, rgba(12,17,24,0) 24%, rgba(12,17,24,0) 70%, rgba(10,14,20,0.84) 100%)'
          }}
        />

        {/* Crisp European comic halftone dot vignette in the left shadow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[15] pointer-events-none opacity-[0.12]"
          style={{
            backgroundImage: 'radial-gradient(#090d12 1.35px, transparent 1.35px)',
            backgroundSize: '12px 12px',
            maskImage:
              'linear-gradient(90deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.2) 38%, transparent 66%)',
            WebkitMaskImage:
              'linear-gradient(90deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.2) 38%, transparent 66%)'
          }}
        />
      </div>

      {/* ── Foreground Main Menu UI Layer ── */}
      {phase === 'ready' && (
        <div
          className={`relative z-30 h-full w-full flex flex-col justify-between px-6 sm:px-12 lg:px-16 py-6 sm:py-7 ${
            cameFromSplash ? 'animate-menu-ready-fade' : ''
          }`}
        >
          {/* Top-right mute toggle aligned cleanly next to the Online button from App.tsx */}
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Hang bekapcsolása' : 'Hang némítása'}
              title={muted ? 'Hang bekapcsolása' : 'Hang némítása'}
              className="w-14 h-14 flex items-center justify-center bg-[#1b242e]/95 hover:bg-[#f5b942] text-[#f2e8cf] hover:text-[#11151b] border-[3px] border-[#11151b] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942] cursor-pointer"
              style={{ boxShadow: '4px 4px 0 #11151b' }}
            >
              {muted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
            </button>
          </div>

          {/* Left column: bold hand-inked Csövimon poster title + tactile enamel menu */}
          <div className="my-auto w-full max-w-xl">
            <div className={!cameFromSplash && menuMounted ? 'animate-comic-title-slam' : ''}>
              <div className="flex items-center gap-4 sm:gap-5">
                <CsovimonComicMark
                  animatePigeon
                  className="w-20 h-20 sm:w-24 sm:h-24 shrink-0"
                />
                <div className="min-w-0">
                  <h1
                    className="font-comic-display font-extrabold text-[3.25rem] sm:text-[4.25rem] lg:text-[4.85rem] leading-[0.92] tracking-[-0.025em] text-[#f5ecd6]"
                    style={{
                      WebkitTextStroke: '3px #11151b',
                      paintOrder: 'stroke fill',
                      textShadow: '5px 5px 0 #11151b, 8px 8px 0 #b53e32'
                    }}
                  >
                    Csövimon
                  </h1>
                </div>
              </div>

              {/* Tilted Budapest street-plaque subtitle */}
              <div
                className="mt-3 ml-1 inline-flex items-center gap-3 px-5 py-1.5 bg-[#f2e8cf] border-[3px] border-[#11151b] text-[#141920] -rotate-[1.2deg]"
                style={{ boxShadow: '4px 4px 0 #11151b' }}
              >
                <span className="font-comic-condensed font-extrabold text-lg sm:text-xl tracking-[0.14em] uppercase whitespace-nowrap">
                  Blaha Krónikák
                </span>
              </div>
            </div>

            {/* Tactile enamel vertical menu buttons */}
            <nav
              aria-label="Főmenü"
              className="mt-7 sm:mt-9 flex flex-col items-stretch gap-3 max-w-[390px]"
            >
              {menuItems.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <div key={item.id}>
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
                      className={`group w-full min-h-[60px] px-6 py-3 flex items-center justify-between gap-3 text-left border-[3px] border-[#11151b] transition-[transform,background-color,color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942] cursor-pointer ${
                        isSelected
                          ? 'bg-[#f5b942] text-[#11151b] translate-x-2.5 -translate-y-0.5'
                          : 'bg-[#1b2530]/95 text-[#f0e6ce] hover:bg-[#2a3847]'
                      }`}
                      style={{
                        boxShadow: isSelected
                          ? '7px 7px 0 #11151b'
                          : '4px 4px 0 #11151b'
                      }}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`font-comic-display font-extrabold text-xl w-5 shrink-0 transition-opacity duration-100 ${
                            isSelected ? 'opacity-100 text-[#11151b]' : 'opacity-0'
                          }`}
                        >
                          ▸
                        </span>
                        <span className="font-comic-display font-extrabold text-xl sm:text-2xl leading-tight whitespace-nowrap">
                          {item.label}
                        </span>
                      </span>

                      {item.id === 'continue' && (
                        <span
                          className={`font-mono-num text-xs font-extrabold tracking-wide uppercase whitespace-nowrap shrink-0 ${
                            isSelected ? 'text-[#11151b]/75' : 'text-[#f5b942]'
                          }`}
                        >
                          Mentés
                        </span>
                      )}
                    </button>

                    {item.id === 'continue' && formattedSaveMeta && (
                      <div className="mt-1.5 pl-2 text-xs font-mono-num text-[#f0e6ce]/90 tracking-wide">
                        {formattedSaveMeta}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* ── Bottom Bar: Scene Teaser, Chapter Switcher & Quiet Utility Links ── */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#e7dec7]/85">
              <div className="hidden sm:flex items-center gap-2.5 tracking-wide whitespace-nowrap">
                <span>↑↓ Választ</span>
                <span aria-hidden="true" className="text-[#f5b942]">·</span>
                <span>←→ Jelenet</span>
                <span aria-hidden="true" className="text-[#f5b942]">·</span>
                <span>Enter Indít</span>
              </div>
              <button
                type="button"
                onClick={replayIntro}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e7dec7]/90 hover:text-[#f5b942] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:underline"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Intro újrajátszása</span>
              </button>
            </div>

            {/* Unboxed chapter preview & switcher highlighting the absurd world */}
            <div className="flex flex-col items-start md:items-end gap-2 max-w-md">
              <div
                key={activeChapter.id}
                className="md:text-right animate-menu-caption-in"
              >
                <div
                  className="font-comic-condensed font-extrabold text-sm sm:text-base uppercase tracking-[0.12em]"
                  style={{ color: activeChapter.accentHex }}
                >
                  {activeChapter.number} · {activeChapter.title}
                </div>
                <p className="text-xs text-[#f0e6ce]/90 leading-snug max-w-[38ch] [text-wrap:balance]">
                  {activeChapter.tagline}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Előző jelenet"
                  onClick={() => {
                    soundFx.playMenuMove();
                    goToChapter(chapterIndex - 1);
                  }}
                  className="w-9 h-9 flex items-center justify-center bg-[#18212b]/90 hover:bg-[#f5b942] text-[#f2e8cf] hover:text-[#11151b] border-2 border-[#11151b] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-1.5" role="tablist" aria-label="Világ előnézetek">
                  {MENU_CHAPTERS.map((scene, idx) => {
                    const isCurrent = idx === chapterIndex;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        aria-label={`${scene.number} ${scene.title}`}
                        onClick={() => {
                          if (!isCurrent) {
                            soundFx.playMenuMove();
                            goToChapter(idx);
                          }
                        }}
                        className={`relative h-2.5 overflow-hidden border border-[#11151b] transition-[width,background-color] duration-300 cursor-pointer ${
                          isCurrent ? 'w-14 bg-[#263240]' : 'w-6 bg-[#f2e8cf]/35 hover:bg-[#f2e8cf]/70'
                        }`}
                      >
                        {isCurrent && (
                          <span
                            key={chapterCycleKey}
                            className="absolute inset-0 animate-menu-progress-fill"
                            style={{ backgroundColor: scene.accentHex }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  aria-label="Következő jelenet"
                  onClick={() => {
                    soundFx.playMenuMove();
                    goToChapter(chapterIndex + 1);
                  }}
                  className="w-9 h-9 flex items-center justify-center bg-[#18212b]/90 hover:bg-[#f5b942] text-[#f2e8cf] hover:text-[#11151b] border-2 border-[#11151b] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 30-second 90s-anime-parody opening sequence before the main menu */}
      {phase !== 'ready' && (
        <AnimeIntroOpening
          key={introRunKey}
          muted={muted}
          exiting={phase === 'splash_exit'}
          onToggleMute={onToggleMute}
          onComplete={finishSplash}
        />
      )}

      {/* Confirm overwrite save modal */}
      {activeModal === 'confirm_new' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-new-title"
          className="fixed inset-0 z-[100] bg-[#0c1117]/84 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-lg bg-[#1e2731] border-[3px] border-[#11151b] overflow-hidden animate-menu-modal-in"
            style={{ boxShadow: '8px 8px 0 #0b0f14' }}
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
                  className="min-h-[48px] px-5 py-2 text-sm font-bold text-[#f0e6ce] bg-[#293542] hover:bg-[#354454] border-[3px] border-[#11151b] transition-colors cursor-pointer whitespace-nowrap"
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
                  className="min-h-[48px] px-6 py-2 bg-[#f5b942] hover:bg-[#f7c85c] text-[#11151b] font-comic-display font-extrabold text-base border-[3px] border-[#11151b] transition-colors cursor-pointer whitespace-nowrap"
                  style={{ boxShadow: '3px 3px 0 #11151b' }}
                >
                  Új játék
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Csövimonok showcase: all 151 TCG cards on comic-book backdrop */}
      {activeModal === 'starters' && !zoomedStarterId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Csövimonok"
          className="fixed inset-0 z-[100] tcg-comic-backdrop overflow-hidden animate-intro-pop flex flex-col"
          onClick={() => {
            soundFx.playSelect();
            setActiveModal(null);
          }}
        >
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="tcg-comic-rays animate-tcg-comic-rays absolute inset-[-25%]" />
            <div className="tcg-comic-halftone absolute inset-0" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(12,17,28,0.12)_0%,rgba(7,10,16,0.68)_100%)]" />
          </div>

          {/* Sticky compact header bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-20 shrink-0 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-3 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-baseline gap-2.5">
              <h2
                className="font-comic-display font-extrabold text-[#f5ecd6] tracking-wide"
                style={{ fontSize: 'clamp(1.35rem, 2.6vw, 1.9rem)', textShadow: '3px 3px 0 #0b0f18' }}
              >
                Csövimonok
              </h2>
              <span className="font-mono-num font-bold text-[#f5b942] text-sm">
                {filteredGalleryCreatures.length}/{CREATURE_LIST.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={dexSearch}
                  onChange={(e) => setDexSearch(e.target.value)}
                  placeholder="Keresés név / #..."
                  aria-label="Csövimon keresése"
                  className="pl-8 pr-3 py-1.5 min-h-[38px] w-44 sm:w-52 bg-[#141a25]/92 border-2 border-[#39445a] focus:border-[#f5b942] outline-none text-[#f5ecd6] placeholder:text-slate-400 text-sm font-medium rounded-md"
                />
              </div>

              <select
                value={dexTypeFilter}
                onChange={(e) => setDexTypeFilter(e.target.value as CreatureType | 'ALL')}
                aria-label="Szűrés típus szerint"
                className="px-3 py-1.5 min-h-[38px] bg-[#141a25]/92 border-2 border-[#39445a] focus:border-[#f5b942] outline-none text-[#f5ecd6] text-sm font-medium rounded-md cursor-pointer"
              >
                <option value="ALL">Összes típus</option>
                {ALL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {TYPE_META[t].label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                aria-label="Bezárás"
                onClick={() => {
                  soundFx.playSelect();
                  setActiveModal(null);
                }}
                className="w-10 h-10 flex items-center justify-center bg-[#141a25]/92 hover:bg-[#f5b942] text-[#f5ecd6] hover:text-[#141920] border-2 border-[#39445a] hover:border-[#141920] rounded-md transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Second toolbar row: Kártyák / Sprite-ok + 8 TCG rarity tiers + RH + Shiny */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="inline-flex items-center p-0.5 bg-[#121722]/95 border-2 border-[#39445a] rounded-md shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setDexViewMode('cards');
                  }}
                  className={`min-h-[30px] px-2.5 py-1 text-xs font-bold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    dexViewMode === 'cards'
                      ? 'bg-[#f5b942] text-[#141920]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Kártyák
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setDexViewMode('sprites');
                  }}
                  className={`min-h-[30px] px-2.5 py-1 text-xs font-bold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    dexViewMode === 'sprites'
                      ? 'bg-[#f5b942] text-[#141920]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Sprite-ok
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {TCG_RARITY_ORDER.map((r) => {
                  const meta = TCG_RARITY_META[r];
                  const active = dexRarity === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        if (meta.rank >= 4) {
                          soundFx.playShinySparkle();
                        } else {
                          soundFx.playSelect();
                        }
                        setDexRarity(r);
                        if (!meta.canReverseHolo) setDexReverseHolo(false);
                      }}
                      title={`${meta.enName} (${meta.huName}) — ${meta.description}`}
                      className={`min-h-[30px] px-2 py-0.5 inline-flex items-center gap-1 text-[11px] font-bold border rounded transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-amber-300 text-white'
                          : 'bg-[#141a25]/92 border-[#39445a] text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                      style={active ? { background: meta.badgeBg } : undefined}
                    >
                      <RaritySymbol rarity={r} size="xs" />
                      <span>{meta.shortLabel}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    if (!getTcgRarityMeta(dexRarity).canReverseHolo) {
                      setDexRarity('rare');
                      setDexReverseHolo(true);
                    } else {
                      setDexReverseHolo((v) => !v);
                    }
                  }}
                  title="Reverse Holo (Common / Uncommon / Rare lapoknál csillogó keret)"
                  className={`min-h-[30px] px-2 py-0.5 text-[11px] font-extrabold border rounded transition-colors cursor-pointer whitespace-nowrap ${
                    dexReverseHolo && getTcgRarityMeta(dexRarity).canReverseHolo
                      ? 'bg-gradient-to-r from-cyan-400/35 via-fuchsia-400/25 to-amber-300/35 border-cyan-300 text-cyan-100'
                      : 'bg-[#141a25]/92 border-[#39445a] text-slate-300 hover:text-cyan-200'
                  }`}
                >
                  RH
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playShinySparkle();
                    setDexShiny((v) => !v);
                  }}
                  className={`min-h-[30px] px-2 py-0.5 text-[11px] font-bold border rounded transition-colors cursor-pointer whitespace-nowrap ${
                    dexShiny
                      ? 'bg-amber-400 border-amber-200 text-slate-950'
                      : 'bg-[#141a25]/92 border-[#39445a] text-slate-300 hover:border-amber-300'
                  }`}
                >
                  ★ Shiny
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable 150-card / sprite gallery */}
          <div className="relative z-10 flex-1 min-h-0 w-full overflow-y-auto px-4 sm:px-6 pb-8">
            <div
              className="w-full max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              {filteredGalleryCreatures.map((sp) => {
                const isFocused = focusedStarterId === sp.id;
                const activeRh =
                  dexReverseHolo && getTcgRarityMeta(dexRarity).canReverseHolo;

                if (dexViewMode === 'sprites') {
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onMouseEnter={() => setFocusedStarterId(sp.id)}
                      onClick={(e) => {
                        soundFx.playSelect();
                        const rect = e.currentTarget.getBoundingClientRect();
                        setZoomOrigin({
                          x: rect.left + rect.width / 2 - window.innerWidth / 2,
                          y: rect.top + rect.height / 2 - window.innerHeight / 2
                        });
                        setFocusedStarterId(sp.id);
                        setDexZoomTab('sprites');
                        setZoomedStarterId(sp.id);
                      }}
                      className={`group flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all cursor-pointer text-left ${
                        isFocused
                          ? 'bg-[#1b2434]/95 border-[#f5b942] -translate-y-1 shadow-[0_8px_24px_rgba(0,0,0,0.5)]'
                          : 'bg-[#111622]/86 border-[#303a4f] hover:border-amber-300/70 hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between text-[11px] font-mono-num">
                        <span className="text-slate-400 font-bold">
                          #{String(sp.dexNumber).padStart(3, '0')}
                        </span>
                        <RaritySymbol
                          rarity={dexRarity}
                          isReverseHolo={activeRh}
                          size="xs"
                        />
                      </div>
                      <div
                        className="w-28 h-28 flex items-center justify-center rounded-lg relative"
                        style={{
                          background:
                            'radial-gradient(circle at 50% 60%, rgba(51,65,85,0.4) 0%, rgba(10,14,22,0.72) 78%)'
                        }}
                      >
                        <CreatureSprite
                          speciesId={sp.id}
                          isShiny={dexShiny}
                          rarity={dexRarity}
                          isReverseHolo={activeRh}
                          size={96}
                          staticFrame
                        />
                      </div>
                      <div className="w-full min-w-0">
                        <div className="text-xs font-comic-display font-extrabold text-[#f5ecd6] truncate">
                          {sp.name}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {TYPE_META[sp.type].label}
                          {sp.secondaryType ? ` / ${TYPE_META[sp.secondaryType].label}` : ''}
                        </div>
                      </div>
                    </button>
                  );
                }

                return (
                  <div
                    key={sp.id}
                    onMouseEnter={() => setFocusedStarterId(sp.id)}
                    onClick={(e) => {
                      soundFx.playSelect();
                      const rect = e.currentTarget.getBoundingClientRect();
                      setZoomOrigin({
                        x: rect.left + rect.width / 2 - window.innerWidth / 2,
                        y: rect.top + rect.height / 2 - window.innerHeight / 2
                      });
                      setFocusedStarterId(sp.id);
                      setDexZoomTab('card');
                      setZoomedStarterId(sp.id);
                    }}
                    className={`group relative w-full cursor-pointer transition-transform duration-150 ${
                      isFocused ? '-translate-y-1 scale-[1.03]' : 'hover:-translate-y-0.5'
                    }`}
                  >
                    <CsovimonTcgCard
                      species={sp}
                      size="mini"
                      isShiny={dexShiny}
                      rarity={dexRarity}
                      isReverseHolo={activeRh}
                      staticFrame
                      showFlipControl={false}
                      selected={isFocused}
                    />
                    <button
                      type="button"
                      title="Összes variáció megtekintése"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundFx.playSelect();
                        setFocusedStarterId(sp.id);
                        setDexZoomTab('variants');
                        setZoomedStarterId(sp.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity absolute top-1.5 right-1.5 z-20 px-1.5 py-0.5 text-[10px] font-extrabold rounded bg-[#141a25]/92 hover:bg-[#f5b942] text-[#f5ecd6] hover:text-[#141920] border border-[#f5b942]/75 cursor-pointer"
                    >
                      11×
                    </button>
                  </div>
                );
              })}
            </div>
            {filteredGalleryCreatures.length === 0 && (
              <div className="text-center text-[#f5ecd6]/80 font-comic-display text-lg py-16">
                Nincs találat erre a szűrésre.
              </div>
            )}
          </div>
        </div>
      )}

      {activeModal === 'starters' && zoomedStarterId && (
        <TcgCardZoomOverlay
          speciesId={zoomedStarterId}
          originOffset={zoomOrigin}
          onClose={() => {
            soundFx.playSelect();
            setZoomedStarterId(null);
          }}
          useStarterArt={STARTER_ONLY_IDS.has(zoomedStarterId)}
          isShiny={dexShiny}
          rarity={dexRarity}
          isReverseHolo={dexReverseHolo && getTcgRarityMeta(dexRarity).canReverseHolo}
          showVariantControls
          initialTab={dexZoomTab}
          onStepSpecies={(delta) => {
            const list =
              filteredGalleryCreatures.length > 0
                ? filteredGalleryCreatures
                : CREATURE_LIST;
            const idx = list.findIndex((c) => c.id === zoomedStarterId);
            const base = idx >= 0 ? idx : 0;
            const next = list[(base + delta + list.length) % list.length];
            setFocusedStarterId(next.id);
            setZoomedStarterId(next.id);
          }}
        />
      )}

      {/* Controls modal */}
      {activeModal === 'controls' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="controls-modal-title"
          className="fixed inset-0 z-[100] bg-[#0c1117]/86 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-lg bg-[#1b242e] border-[3px] border-[#11151b] overflow-hidden animate-menu-modal-in"
            style={{ boxShadow: '8px 8px 0 #0b0f14' }}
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
                className="w-11 h-11 flex items-center justify-center bg-[#1b242e] hover:bg-[#b53e32] text-[#f2e8cf] border-[3px] border-[#11151b] transition-colors cursor-pointer"
                style={{ boxShadow: '3px 3px 0 #11151b' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-2">
              {CONTROL_ROWS.map((row) => (
                <div
                  key={row.keys}
                  className="flex items-center justify-between gap-4 py-3 border-b border-[#32404e] last:border-b-0"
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
