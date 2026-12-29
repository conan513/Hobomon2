import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FastForward, Volume2, VolumeX } from 'lucide-react';
import introRooftopDawn from '../assets/images/intro_op_rooftop_dawn_1798465305499.jpg';
import introTramSprint from '../assets/images/intro_op_tram_sprint_1798465305091.jpg';
import introRivalClash from '../assets/images/intro_op_rival_clash_1798465306122.jpg';
import introCanThrow from '../assets/images/intro_op_can_throw_1798465306702.jpg';
import menuPanelComicBg from '../assets/images/menu_panel_comic_bg_1798421563743.jpg';
import menuSceneBlaha from '../assets/images/menu_scene_blaha_chaos_1798465116526.jpg';
import menuSceneKobanya from '../assets/images/menu_scene_kobanya_underworld_1798465117591.jpg';
import menuSceneOdyssey from '../assets/images/menu_scene_hungary_odyssey_1798465116964.jpg';
import { CREATURES } from '../data/creatures';
import { CsovimonComicMark } from './CsovimonLogoIntro';
import { DetailedStarterSprite } from './DetailedStarters';
import { DualTypeBadges } from './TypeBadge';

export const ANIME_INTRO_SONG_URL = '/assets/aistudio/Blaha-sors_7a14d2f0.mp3';
export const ANIME_INTRO_DURATION_MS = 30408;

export const ANIME_INTRO_ASSET_URLS = [
  introRooftopDawn,
  introTramSprint,
  introRivalClash,
  introCanThrow,
  menuPanelComicBg,
  menuSceneBlaha,
  menuSceneKobanya,
  menuSceneOdyssey
];

interface BeatSpec {
  id: string;
  startMs: number;
  endMs: number;
  caption?: string;
}

// Precisely synced to Blaha-sors_7a14d2f0.mp3 (30.408s)
const OP_BEATS: BeatSpec[] = [
  { id: 'cold_open', startMs: 0, endMs: 2300, caption: 'YEAH! BLAHA!' },
  {
    id: 'rooftop_dawn',
    startMs: 2300,
    endMs: 7400,
    caption: 'Panelházon ébred már a hajnal, üres a zsebem, de jön a nagy balhé!'
  },
  {
    id: 'tram_sprint',
    startMs: 7400,
    endMs: 10600,
    caption: 'Villamos mellett futok egy fröccsel...'
  },
  {
    id: 'can_throw',
    startMs: 10600,
    endMs: 14800,
    caption: 'Ötven forint, s enyém lesz az éj!'
  },
  {
    id: 'rival_clash',
    startMs: 14800,
    endMs: 17800,
    caption: 'Gyűjtsd össze mindet, ez a Blaha-sors!'
  },
  {
    id: 'cryptid_tease',
    startMs: 17800,
    endMs: 20100,
    caption: 'Szívben király, ha a pia gyors!'
  },
  { id: 'starter_boti', startMs: 20100, endMs: 21000, caption: 'Boti!' },
  { id: 'starter_pali', startMs: 21000, endMs: 21900, caption: 'Pali!' },
  { id: 'starter_szabi', startMs: 21900, endMs: 22800, caption: 'Szabi!' },
  {
    id: 'kobanya_drop',
    startMs: 22800,
    endMs: 24400,
    caption: 'És a sötét pince vár — CSÖVIMON!'
  },
  {
    id: 'charge_out',
    startMs: 24400,
    endMs: 26800,
    caption: 'Ha nincs már apród, akkor is tovább!'
  },
  {
    id: 'finale',
    startMs: 26800,
    endMs: ANIME_INTRO_DURATION_MS,
    caption: 'CSÖVIMON! Blaha Krónikák!'
  }
];

const STARTER_BEATS = {
  starter_boti: {
    id: 'szotyis_sanyi',
    bg: 'radial-gradient(circle at 62% 52%, #f59e0b 0%, #92400e 52%, #18130d 100%)',
    accent: '#fde047',
    slashColor: '#f5b942',
    enterClass: 'animate-anime-op-card-left',
    rimTheme: 'urban' as const,
    quote: 'Kéregetésben verhetetlen!'
  },
  starter_pali: {
    id: 'aluljaro_arpi',
    bg: 'radial-gradient(circle at 38% 52%, #ef4444 0%, #7f1d1d 52%, #190e10 100%)',
    accent: '#fdba74',
    slashColor: '#ef4444',
    enterClass: 'animate-anime-op-card-right',
    rimTheme: 'industrial' as const,
    quote: 'Tüzes tekintet, zéró félelem!'
  },
  starter_szabi: {
    id: 'flakonos_feri',
    bg: 'radial-gradient(circle at 52% 48%, #06b6d4 0%, #155e75 54%, #0b161c 100%)',
    accent: '#67e8f9',
    slashColor: '#22d3ee',
    enterClass: 'animate-anime-op-card-up',
    rimTheme: 'panel' as const,
    quote: 'Fröccsből táplált rakéta!'
  }
};

const RadialSpeedLines: React.FC<{ color?: string; opacity?: number }> = ({
  color = '#fff4cf',
  opacity = 0.24
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 1200 675"
    preserveAspectRatio="none"
    className="absolute inset-0 w-full h-full pointer-events-none animate-anime-op-speedlines"
    style={{ opacity }}
  >
    <g stroke={color} strokeWidth="3.5" strokeLinecap="round">
      <line x1="600" y1="337" x2="0" y2="20" />
      <line x1="600" y1="337" x2="180" y2="0" />
      <line x1="600" y1="337" x2="410" y2="0" />
      <line x1="600" y1="337" x2="790" y2="0" />
      <line x1="600" y1="337" x2="1020" y2="0" />
      <line x1="600" y1="337" x2="1200" y2="30" />
      <line x1="600" y1="337" x2="1200" y2="230" />
      <line x1="600" y1="337" x2="1200" y2="450" />
      <line x1="600" y1="337" x2="1200" y2="650" />
      <line x1="600" y1="337" x2="980" y2="675" />
      <line x1="600" y1="337" x2="760" y2="675" />
      <line x1="600" y1="337" x2="440" y2="675" />
      <line x1="600" y1="337" x2="210" y2="675" />
      <line x1="600" y1="337" x2="0" y2="640" />
      <line x1="600" y1="337" x2="0" y2="420" />
      <line x1="600" y1="337" x2="0" y2="195" />
    </g>
    <circle cx="600" cy="337" r="245" fill="none" stroke="none" />
  </svg>
);

const LightningBoltsOverlay: React.FC<{ color?: string }> = ({ color = '#fde047' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 1200 675"
    preserveAspectRatio="none"
    className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
  >
    <path
      d="M190 0L245 140L198 168L290 340L218 360L330 560"
      stroke={color}
      strokeWidth="6"
      strokeLinejoin="round"
      fill="none"
      style={{ filter: `drop-shadow(0 0 12px ${color})` }}
    />
    <path
      d="M1010 0L950 155L1005 182L910 370L968 398L870 610"
      stroke="#67e8f9"
      strokeWidth="5"
      strokeLinejoin="round"
      fill="none"
      style={{ filter: 'drop-shadow(0 0 12px #67e8f9)' }}
    />
  </svg>
);

interface AnimeIntroOpeningProps {
  muted: boolean;
  exiting: boolean;
  onToggleMute: () => void;
  onComplete: () => void;
}

export const AnimeIntroOpening: React.FC<AnimeIntroOpeningProps> = ({
  muted,
  exiting,
  onToggleMute,
  onComplete
}) => {
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [needsAudioUnlock, setNeedsAudioUnlock] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const completedRef = useRef<boolean>(false);
  const mutedRef = useRef<boolean>(muted);
  mutedRef.current = muted;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const stopAudio = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    try {
      el.pause();
      el.currentTime = 0;
    } catch {
      // Ignore cleanup errors
    }
  }, []);

  const finishOpening = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    stopAudio();
    onCompleteRef.current();
  }, [stopAudio]);

  // Keep <audio> mute state synced cleanly
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = muted;
    el.volume = muted ? 0 : 0.72;
    if (!muted && el.paused && !completedRef.current) {
      el.play()
        .then(() => setNeedsAudioUnlock(false))
        .catch(() => setNeedsAudioUnlock(true));
    }
  }, [muted]);

  // Start the intro song & drive timeline strictly from audio.currentTime when playing
  useEffect(() => {
    const audio = new Audio(ANIME_INTRO_SONG_URL);
    audio.preload = 'auto';
    audio.loop = false;
    audio.muted = mutedRef.current;
    audio.volume = mutedRef.current ? 0 : 0.72;
    audioRef.current = audio;

    const handleEnded = () => finishOpening();
    audio.addEventListener('ended', handleEnded);

    const startTime = performance.now();
    let audioUnlocked = false;

    const attemptPlay = () => {
      if (completedRef.current || mutedRef.current) return;
      audio
        .play()
        .then(() => {
          audioUnlocked = true;
          setNeedsAudioUnlock(false);
        })
        .catch(() => {
          setNeedsAudioUnlock(true);
        });
    };

    attemptPlay();

    let rafId = 0;
    const tick = (now: number) => {
      if (completedRef.current) return;
      const isAudioDriving =
        !audio.paused && !audio.ended && !mutedRef.current && audio.currentTime > 0.02;
      const next = isAudioDriving
        ? Math.min(ANIME_INTRO_DURATION_MS, audio.currentTime * 1000)
        : Math.min(ANIME_INTRO_DURATION_MS, now - startTime);

      setElapsedMs(next);

      if (next >= ANIME_INTRO_DURATION_MS) {
        finishOpening();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    const onGestureUnlock = () => {
      if (!audioUnlocked && !mutedRef.current && audio.paused && !completedRef.current) {
        audio
          .play()
          .then(() => {
            audioUnlocked = true;
            setNeedsAudioUnlock(false);
          })
          .catch(() => {});
      }
    };
    window.addEventListener('pointerdown', onGestureUnlock, { passive: true });
    window.addEventListener('keydown', onGestureUnlock, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      audio.removeEventListener('ended', handleEnded);
      window.removeEventListener('pointerdown', onGestureUnlock);
      window.removeEventListener('keydown', onGestureUnlock);
      stopAudio();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    };
  }, [finishOpening, stopAudio]);

  const currentBeat = useMemo(() => {
    return (
      OP_BEATS.find((b) => elapsedMs >= b.startMs && elapsedMs < b.endMs) ||
      OP_BEATS[OP_BEATS.length - 1]
    );
  }, [elapsedMs]);

  const progress = Math.max(0, Math.min(1, elapsedMs / ANIME_INTRO_DURATION_MS));
  const beatLocalMs = elapsedMs - currentBeat.startMs;

  const isStarterBeat =
    currentBeat.id === 'starter_boti' ||
    currentBeat.id === 'starter_pali' ||
    currentBeat.id === 'starter_szabi';

  const starterBeatData = isStarterBeat
    ? STARTER_BEATS[currentBeat.id as keyof typeof STARTER_BEATS]
    : null;
  const starterCreature = starterBeatData ? CREATURES[starterBeatData.id] : null;

  const handleSkip = () => {
    if (completedRef.current || elapsedMs < 350) return;
    finishOpening();
  };

  const handleUnlockAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (muted) onToggleMute();
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = 0.72;
    audio
      .play()
      .then(() => setNeedsAudioUnlock(false))
      .catch(() => {});
  };

  const cryptidShowSecond = beatLocalMs >= 1150;

  return (
    <div
      role="presentation"
      onClick={handleSkip}
      className={`fixed inset-0 z-50 overflow-hidden bg-[#0a0e14] text-[#f5ecd6] select-none cursor-pointer ${
        exiting ? 'animate-comic-intro-exit pointer-events-none' : ''
      }`}
    >
      {/* Letterbox cinematic bars */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-5 sm:h-7 bg-[#06090d] z-[40]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-14 sm:h-16 bg-[#06090d]/92 z-[40] border-t border-[#1d2732]"
      />

      {/* ── Beat 1: Cold Open ("Yeah! Blaha!") ── */}
      {currentBeat.id === 'cold_open' && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, #263544 0%, #0f161f 48%, #05070b 100%)'
          }}
        >
          <div
            aria-hidden="true"
            className="absolute w-72 h-72 rounded-full border-[4px] border-[#f5b942]/80 animate-anime-op-shockwave"
          />
          <div
            aria-hidden="true"
            className="absolute w-72 h-72 rounded-full border-[3px] border-[#67e8f9]/70 animate-anime-op-shockwave"
            style={{ animationDelay: '0.45s' }}
          />
          <LightningBoltsOverlay />

          <div className="relative z-10 flex flex-col items-center animate-anime-op-can-spin">
            <CsovimonComicMark animatePigeon className="w-28 h-28 sm:w-36 sm:h-36" />
          </div>

          <div
            className="relative z-10 mt-6 px-5 py-1.5 bg-[#f2e8cf] border-[3px] border-[#11151b] text-[#141920] -rotate-2 animate-anime-op-slam"
            style={{ boxShadow: '4px 4px 0 #11151b', animationDelay: '520ms' }}
          >
            <span className="font-comic-condensed font-extrabold text-lg sm:text-xl tracking-[0.16em] uppercase whitespace-nowrap">
              Yeah! Blaha!
            </span>
          </div>
        </div>
      )}

      {/* ── Beat 2: Rooftop Dawn + Title Slam ── */}
      {currentBeat.id === 'rooftop_dawn' && (
        <div className="absolute inset-0 overflow-hidden bg-[#1b140d]">
          <img
            src={introRooftopDawn}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center animate-anime-op-zoom-out"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 65% 58%, rgba(251,191,36,0.18) 0%, rgba(12,17,24,0.58) 78%)'
            }}
          />
          <RadialSpeedLines color="#fff4cf" opacity={0.22} />

          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 animate-anime-op-slam">
            <h1
              className="font-comic-display font-extrabold text-[4.1rem] sm:text-[6rem] lg:text-[7.2rem] leading-[0.9] tracking-[-0.03em] text-[#f5ecd6] text-center"
              style={{
                WebkitTextStroke: '4px #11151b',
                paintOrder: 'stroke fill',
                textShadow: '6px 6px 0 #11151b, 11px 11px 0 #b53e32'
              }}
            >
              Csövimon
            </h1>
            <div
              className="mt-4 px-6 py-2 bg-[#f5b942] border-[3.5px] border-[#11151b] text-[#11151b] -rotate-[1.8deg]"
              style={{ boxShadow: '5px 5px 0 #11151b' }}
            >
              <span className="font-comic-condensed font-extrabold text-xl sm:text-2xl tracking-[0.2em] uppercase whitespace-nowrap">
                Blaha Krónikák
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 3: High-Speed Tram Sprint ── */}
      {currentBeat.id === 'tram_sprint' && (
        <div className="absolute inset-0 overflow-hidden bg-[#101922] animate-anime-op-shake">
          <img
            src={introTramSprint}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center animate-anime-op-zoom-in"
          />
          <RadialSpeedLines color="#fef08a" opacity={0.28} />
        </div>
      )}

      {/* ── Beat 4: 50Ft Crushed-Can Throw ── */}
      {currentBeat.id === 'can_throw' && (
        <div className="absolute inset-0 overflow-hidden bg-[#121622] animate-anime-op-shake">
          <img
            src={introCanThrow}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center animate-anime-op-zoom-in"
          />
          <RadialSpeedLines color="#fde047" opacity={0.34} />
          <div
            aria-hidden="true"
            className="absolute right-[26%] top-[34%] w-56 h-56 rounded-full border-[5px] border-[#fde047]/80 animate-anime-op-shockwave"
          />
        </div>
      )}

      {/* ── Beat 5: Chorus Drop — Rival Clash ("Gyűjtsd össze mindet, ez a Blaha-sors!") ── */}
      {currentBeat.id === 'rival_clash' && (
        <div className="absolute inset-0 overflow-hidden bg-[#0c1218] animate-anime-op-shake">
          <img
            src={introRivalClash}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center animate-anime-op-zoom-in"
          />
          <LightningBoltsOverlay color="#34d399" />
          <RadialSpeedLines color="#5eead4" opacity={0.18} />
        </div>
      )}

      {/* ── Beat 6: Mythic Cryptid Tease ── */}
      {currentBeat.id === 'cryptid_tease' && (
        <div className="absolute inset-0 overflow-hidden bg-[#0b1019]">
          <img
            src={menuSceneOdyssey}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center animate-anime-op-zoom-out"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 animate-menu-lightning-flash"
            style={{
              background:
                'radial-gradient(ellipse 65% 65% at 55% 40%, rgba(254,243,199,0.5) 0%, rgba(251,146,60,0.2) 45%, transparent 78%)'
            }}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-[#070b12]/48" />

          <div className="absolute inset-0 flex items-center justify-center md:justify-start md:pl-[14%] pb-10">
            <div
              key={cryptidShowSecond ? 'harcsa' : 'fantom'}
              className="flex flex-col items-center animate-anime-op-slam"
            >
              <div
                style={{
                  filter: cryptidShowSecond
                    ? 'brightness(0) drop-shadow(0 0 28px rgba(251,146,60,0.85))'
                    : 'brightness(0) drop-shadow(0 0 28px rgba(52,211,153,0.85))'
                }}
              >
                <DetailedStarterSprite
                  speciesId={
                    cryptidShowSecond ? 'balatoni_harcsaszorny' : 'kobanyai_szopofantom'
                  }
                  size={290}
                  rimTheme="mystic"
                  animState="idle"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Beats 7–9: Rapid-Fire Name Callout ("Boti! Pali! Szabi!") ── */}
      {starterBeatData && starterCreature && (
        <div
          key={currentBeat.id}
          className="absolute inset-0 flex items-center justify-center overflow-hidden px-6 sm:px-14"
          style={{ background: starterBeatData.bg }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(#0b0f14 2px, transparent 2px)',
              backgroundSize: '18px 18px'
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-[-10%] left-[38%] w-[28%] -skew-x-[18deg] opacity-35"
            style={{ backgroundColor: starterBeatData.slashColor }}
          />
          <RadialSpeedLines color={starterBeatData.accent} opacity={0.32} />

          <div
            className={`relative z-10 flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 max-w-5xl w-full ${starterBeatData.enterClass}`}
          >
            <div className="relative flex flex-col items-center shrink-0">
              <DetailedStarterSprite
                speciesId={starterCreature.id}
                size={295}
                highlighted
                animState="happy"
                rimTheme={starterBeatData.rimTheme}
                applyWorldLighting
              />
              <span
                aria-hidden="true"
                className="-mt-6 w-52 h-6 rounded-full bg-[#090d12]/60"
              />
            </div>

            <div className="text-center md:text-left">
              <div className="mb-3 flex justify-center md:justify-start">
                <DualTypeBadges
                  primary={starterCreature.type}
                  secondary={starterCreature.secondaryType}
                  size="sm"
                />
              </div>
              <h2
                className="font-comic-display font-extrabold text-[3rem] sm:text-[4.2rem] lg:text-[5rem] leading-[0.94] text-[#f5ecd6]"
                style={{
                  WebkitTextStroke: '3px #11151b',
                  paintOrder: 'stroke fill',
                  textShadow: '5px 5px 0 #11151b'
                }}
              >
                {starterCreature.name}
              </h2>
              <div
                className="mt-3 inline-block px-4 py-1.5 bg-[#f2e8cf] border-[3px] border-[#11151b] text-[#141920] -rotate-1"
                style={{ boxShadow: '4px 4px 0 #11151b' }}
              >
                <span className="font-comic-condensed font-extrabold text-lg sm:text-xl tracking-wide uppercase">
                  {starterBeatData.quote}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 10: Kőbánya Drop ("...és a sötét pince vár — CSÖVIMON!") ── */}
      {currentBeat.id === 'kobanya_drop' && (
        <div className="absolute inset-0 overflow-hidden bg-[#0b1315] animate-anime-op-shake">
          <img
            src={menuSceneKobanya}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center animate-anime-op-zoom-in"
          />
          <LightningBoltsOverlay color="#34d399" />
          <div className="absolute inset-0 flex items-center justify-center bg-[#090f12]/38 px-6">
            <h2
              className="font-comic-display font-extrabold text-[4.2rem] sm:text-[6.2rem] lg:text-[7.5rem] leading-none text-[#f5b942] animate-anime-op-slam text-center"
              style={{
                WebkitTextStroke: '4px #11151b',
                paintOrder: 'stroke fill',
                textShadow: '6px 6px 0 #11151b, 10px 10px 0 #0f766e'
              }}
            >
              CSÖVIMON!
            </h2>
          </div>
        </div>
      )}

      {/* ── Beat 11: Final Charge ("Ha nincs már apród, akkor is tovább!") ── */}
      {currentBeat.id === 'charge_out' && (
        <div className="absolute inset-0 overflow-hidden bg-[#101822]">
          <img
            src={menuSceneBlaha}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center animate-anime-op-zoom-out"
          />
          <RadialSpeedLines color="#f7c85c" opacity={0.3} />
          <div className="absolute inset-0 bg-[#0d141c]/32" />
        </div>
      )}

      {/* ── Beat 12: Finale Power-Chord Slam ("CSÖVIMON! Blaha Krónikák!") ── */}
      {currentBeat.id === 'finale' && (
        <div className="absolute inset-0 overflow-hidden bg-[#111821]">
          <img
            src={menuPanelComicBg}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[center_42%] scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(245,185,66,0.32) 0%, rgba(12,17,24,0.74) 82%)'
            }}
          />
          <RadialSpeedLines color="#f7c85c" opacity={0.22} />

          <div className="absolute inset-0 flex flex-col items-center justify-center pb-14 px-6">
            <div className="flex items-end justify-center -space-x-6 sm:-space-x-8 mb-3 animate-anime-op-card-up">
              <DetailedStarterSprite
                speciesId="szotyis_sanyi"
                size={195}
                animState="happy"
                rimTheme="panel"
                applyWorldLighting
              />
              <DetailedStarterSprite
                speciesId="aluljaro_arpi"
                size={235}
                animState="happy"
                rimTheme="panel"
                applyWorldLighting
              />
              <DetailedStarterSprite
                speciesId="flakonos_feri"
                size={205}
                animState="happy"
                rimTheme="panel"
                applyWorldLighting
              />
            </div>

            <div className="flex items-center gap-4 animate-anime-op-slam">
              <CsovimonComicMark animatePigeon className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" />
              <h1
                className="font-comic-display font-extrabold text-[3.4rem] sm:text-[4.8rem] leading-[0.9] text-[#f5ecd6]"
                style={{
                  WebkitTextStroke: '3px #11151b',
                  paintOrder: 'stroke fill',
                  textShadow: '5px 5px 0 #11151b, 8px 8px 0 #b53e32'
                }}
              >
                Csövimon
              </h1>
            </div>
            <div
              className="mt-2 px-5 py-1 bg-[#f2e8cf] border-[3px] border-[#11151b] text-[#141920] -rotate-1"
              style={{ boxShadow: '4px 4px 0 #11151b' }}
            >
              <span className="font-comic-condensed font-extrabold text-lg sm:text-xl tracking-[0.18em] uppercase whitespace-nowrap">
                Blaha Krónikák
              </span>
            </div>
          </div>
        </div>
      )}

      {/* White anime impact flash on beat cuts */}
      <div
        key={`flash-${currentBeat.id}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#fff8e1] z-[35] animate-anime-op-flash-white"
      />

      {/* Top-left audio unlock button if browser blocks autoplay */}
      {needsAudioUnlock && !muted && (
        <div className="fixed top-6 sm:top-7 left-6 sm:left-12 z-[50]">
          <button
            type="button"
            onClick={handleUnlockAudio}
            className="inline-flex items-center gap-2 min-h-[48px] px-4 bg-[#f5b942] hover:bg-[#f7c85c] text-[#11151b] border-[3px] border-[#11151b] text-xs font-extrabold tracking-wide uppercase cursor-pointer whitespace-nowrap"
            style={{ boxShadow: '4px 4px 0 #11151b' }}
          >
            <Volume2 className="w-5 h-5" />
            <span>Zene indítása</span>
          </button>
        </div>
      )}

      {/* Top-right mute button */}
      <div className="fixed top-6 sm:top-7 right-6 sm:right-12 lg:right-16 z-[50]">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleMute();
          }}
          aria-label={muted ? 'Hang bekapcsolása' : 'Hang némítása'}
          title={muted ? 'Hang bekapcsolása' : 'Hang némítása'}
          className="w-14 h-14 flex items-center justify-center bg-[#1b242e]/95 hover:bg-[#f5b942] text-[#f2e8cf] hover:text-[#11151b] border-[3px] border-[#11151b] transition-colors cursor-pointer"
          style={{ boxShadow: '4px 4px 0 #11151b' }}
        >
          {muted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </button>
      </div>

      {/* Bottom lyric caption + Skip button */}
      <div className="fixed bottom-0 left-0 right-0 z-[50] h-14 sm:h-16 px-4 sm:px-8 flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1 flex items-center gap-4">
          {currentBeat.caption ? (
            <p
              key={currentBeat.id}
              className="font-comic-display font-bold text-sm sm:text-base text-[#f7e7ba] truncate animate-menu-caption-in"
              style={{ textShadow: '2px 2px 0 #090d12' }}
            >
              {currentBeat.caption}
            </p>
          ) : (
            <span className="font-mono-num text-xs text-[#c5ced4]/80 whitespace-nowrap">
              {Math.min(30, Math.floor(elapsedMs / 1000)).toString().padStart(2, '0')} / 30 mp
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="inline-flex items-center gap-2 min-h-[42px] px-4 bg-[#1b242e]/95 hover:bg-[#f5b942] text-[#f2e8cf] hover:text-[#11151b] border-[2.5px] border-[#11151b] text-xs font-extrabold tracking-wide uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
          style={{ boxShadow: '3px 3px 0 #090d12' }}
        >
          <span>Átugrás</span>
          <FastForward className="w-4 h-4" />
        </button>
      </div>

      {/* Progress strip */}
      <div
        aria-hidden="true"
        className="fixed bottom-14 sm:bottom-16 left-0 right-0 h-1 bg-[#1e2731] z-[50] pointer-events-none"
      >
        <div
          className="h-full bg-[#f5b942] origin-left"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
};
