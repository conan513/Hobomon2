import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CREATURES, STARTER_IDS } from '../data/creatures';
import { DEFAULT_PLAYER_APPEARANCE, PlayerAppearance } from '../types/game';
import { PANEL_INTRO_BACKDROPS } from '../utils/hdAssets';
import { soundFx } from '../utils/sound';
import { DEFAULT_SEASON, START_GAME_MINUTES } from '../utils/timeOfDay';
import { MirrorCustomizerModal } from './AppearanceCustomizerPanel';
import { AtmosphericLightingCanvas } from './AtmosphericLightingCanvas';
import { DetailedStarterSprite } from './DetailedStarters';
import {
  HeroBedSilhouetteSprite,
  HeroCustomSprite,
  HeroMirrorPortrait
} from './HeroSprites';
import { BaitItemSprite } from './PixelSprites';
import { DualTypeBadges } from './TypeBadge';

interface IntroStorySceneProps {
  initialAppearance?: PlayerAppearance;
  onComplete: (starterSpeciesId: string, appearance: PlayerAppearance) => void;
  onBackToTitle: () => void;
}

type IntroBeat =
  | 'bedroom_sleep'
  | 'bedroom_shout'
  | 'bedroom_gear'
  | 'bedroom_to_bath'
  | 'bathroom_enter'
  | 'bathroom_mirror'
  | 'bathroom_noise'
  | 'bathroom_reveal'
  | 'bathroom_recruit';

const BEAT_ORDER: IntroBeat[] = [
  'bedroom_sleep',
  'bedroom_shout',
  'bedroom_gear',
  'bedroom_to_bath',
  'bathroom_enter',
  'bathroom_mirror',
  'bathroom_noise',
  'bathroom_reveal',
  'bathroom_recruit'
];

const BATHROOM_THOUGHTS = [
  '„Brhh… jéghideg ez a járólap mezítláb.”',
  '„Mintha zörögne valami a függöny mögött…? Á, csak a szellőző.”',
  '„Na nézzük a tükörben, hogy festek ilyenkor…”'
] as const;

const STARTER_REACTIONS: Record<string, { bubble: string; line: string }> = {
  flakonos_feri: {
    bubble: '„Koccintsunk, főnök!”',
    line: 'Flakonos Feri kimászik a kádból, zsebre vágja az aprót és megemeli a kétliteresét: „A nyitott ablakon át valami fura sípszó hívott be minket… de veled megyek rendet tenni!”'
  },
  szotyis_sanyi: {
    bubble: '„Na végre egy rendes ember!”',
    line: 'Szotyis Sanyi vigyorogva lepattan a kád pereméről: „Hidd el, nem magunktól jöttünk be — valaki síppal csalta ide a csapatot! Érted két zacskó szotyit is elroppantok!”'
  },
  aluljaro_arpi: {
    bubble: '„Csörög a pohár, főnök!”',
    line: 'Aluljáró Árpi meghatottan csörgeti meg a poharát: „Csak bemenekültünk az elszabadult sípszó elől. Ha te vezetsz, együtt kitisztítjuk a lépcsőházat és az egész utcát!”'
  }
};

export const IntroStoryScene: React.FC<IntroStorySceneProps> = ({
  initialAppearance,
  onComplete,
  onBackToTitle
}) => {
  const [beatIndex, setBeatIndex] = useState<number>(0);
  const [appearance, setAppearance] = useState<PlayerAppearance>(
    initialAppearance || DEFAULT_PLAYER_APPEARANCE
  );
  const [hasRevealedSelf, setHasRevealedSelf] = useState<boolean>(false);
  const [mirrorModalOpen, setMirrorModalOpen] = useState<boolean>(false);
  const [selectedStarter, setSelectedStarter] = useState<string>(STARTER_IDS[0]);
  const [shoutStep, setShoutStep] = useState<number>(0);
  const [noiseStep, setNoiseStep] = useState<number>(0);
  const [tossActive, setTossActive] = useState<boolean>(false);
  const [isHeroWalking, setIsHeroWalking] = useState<boolean>(false);
  const [bathWalkStep, setBathWalkStep] = useState<number>(0);
  const [bathFadeIn, setBathFadeIn] = useState<boolean>(false);
  const [thoughtBubble, setThoughtBubble] = useState<{ id: number; text: string } | null>(null);
  const [burstTrigger, setBurstTrigger] = useState<{
    id: number;
    xPct: number;
    yPct: number;
    color: string;
  } | null>(null);

  const burstIdRef = useRef<number>(1);
  const thoughtIdRef = useRef<number>(1);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const beat = BEAT_ORDER[beatIndex];
  const isBathroom =
    beat === 'bathroom_enter' ||
    beat === 'bathroom_mirror' ||
    beat === 'bathroom_noise' ||
    beat === 'bathroom_reveal' ||
    beat === 'bathroom_recruit';
  const curtainOpen = beat === 'bathroom_reveal' || beat === 'bathroom_recruit';
  const isHeroSilhouette = !hasRevealedSelf;
  const chosenSpecies = CREATURES[selectedStarter];

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const triggerBurst = (xPct: number, yPct: number, color: string) => {
    burstIdRef.current += 1;
    setBurstTrigger({ id: burstIdRef.current, xPct, yPct, color });
  };

  const showThought = (text: string) => {
    thoughtIdRef.current += 1;
    setThoughtBubble({ id: thoughtIdRef.current, text });
  };

  useEffect(() => {
    clearTimers();
    if (beat === 'bedroom_shout') {
      setThoughtBubble(null);
      soundFx.playShout();
      setShoutStep(1);
      timersRef.current.push(
        window.setTimeout(() => {
          soundFx.playAlert();
          setShoutStep(2);
        }, 650),
        window.setTimeout(() => {
          soundFx.playShout();
          setShoutStep(3);
        }, 1400)
      );
    } else if (beat === 'bedroom_gear') {
      setThoughtBubble(null);
      setIsHeroWalking(false);
      soundFx.playCoin();
      triggerBurst(0.4, 0.56, '#fde047');
    } else if (beat === 'bedroom_to_bath') {
      setThoughtBubble(null);
      soundFx.playStep();
      setIsHeroWalking(true);
      timersRef.current.push(
        window.setTimeout(() => soundFx.playStep(), 320),
        window.setTimeout(() => setIsHeroWalking(false), 740)
      );
    } else if (beat === 'bathroom_enter') {
      // Smooth room entry: fade in, walk across bathroom tiles toward the mirror, dropping thoughts
      setBathFadeIn(true);
      setBathWalkStep(0);
      setIsHeroWalking(false);
      setThoughtBubble(null);

      timersRef.current.push(
        // Fade lifts right away
        window.setTimeout(() => {
          setBathFadeIn(false);
        }, 60),
        // Begin walking from doorway (~72%) toward center (~49%)
        window.setTimeout(() => {
          setBathWalkStep(1);
          setIsHeroWalking(true);
          soundFx.playStep();
          showThought(BATHROOM_THOUGHTS[0]);
        }, 220),
        window.setTimeout(() => soundFx.playStep(), 620),
        window.setTimeout(() => soundFx.playStep(), 1020),
        window.setTimeout(() => soundFx.playStep(), 1420),
        // Brief pause passing the bathtub/shower curtain with 2nd thought
        window.setTimeout(() => {
          setBathWalkStep(2);
          setIsHeroWalking(false);
          showThought(BATHROOM_THOUGHTS[1]);
        }, 1820),
        // Continue walking from center (~47%) to mirror (~23.5%)
        window.setTimeout(() => {
          setBathWalkStep(3);
          setIsHeroWalking(true);
          soundFx.playStep();
        }, 3250),
        window.setTimeout(() => soundFx.playStep(), 3650),
        window.setTimeout(() => soundFx.playStep(), 4050),
        // Stop in front of the mirror with 3rd thought
        window.setTimeout(() => {
          setBathWalkStep(4);
          setIsHeroWalking(false);
          showThought(BATHROOM_THOUGHTS[2]);
        }, 4500),
        // Transition to interactive mirror beat so player can click the mirror
        window.setTimeout(() => {
          setBeatIndex(BEAT_ORDER.indexOf('bathroom_mirror'));
        }, 5650)
      );
    } else if (beat === 'bathroom_mirror') {
      setBathFadeIn(false);
      setIsHeroWalking(false);
      setBathWalkStep(4);
      if (!hasRevealedSelf) {
        showThought(BATHROOM_THOUGHTS[2]);
      } else {
        setThoughtBubble(null);
      }
    } else if (beat === 'bathroom_noise') {
      setThoughtBubble(null);
      soundFx.playAlert();
      setNoiseStep(1);
      setIsHeroWalking(true);
      timersRef.current.push(
        window.setTimeout(() => setIsHeroWalking(false), 680),
        window.setTimeout(() => {
          soundFx.playMysteryWhistle();
          setNoiseStep(2);
        }, 750),
        window.setTimeout(() => {
          soundFx.playSelect();
          setNoiseStep(3);
        }, 1500)
      );
    } else if (beat === 'bathroom_reveal') {
      setThoughtBubble(null);
      triggerBurst(0.49, 0.54, '#e0f2fe');
      timersRef.current.push(
        window.setTimeout(() => triggerBurst(0.49, 0.46, '#fde047'), 280)
      );
    } else if (beat === 'bathroom_recruit') {
      setThoughtBubble(null);
      setTossActive(true);
      soundFx.playThrow();
      const targetX =
        selectedStarter === STARTER_IDS[0]
          ? 0.391
          : selectedStarter === STARTER_IDS[1]
          ? 0.487
          : 0.584;
      timersRef.current.push(
        window.setTimeout(() => soundFx.playWobble(), 340),
        window.setTimeout(() => {
          setTossActive(false);
          soundFx.playCaptureSuccess();
          triggerBurst(targetX, 0.54, '#fde047');
        }, 680)
      );
    }
    return clearTimers;
  }, [beat, selectedStarter, hasRevealedSelf]);

  const cleanAppearance = (app: PlayerAppearance): PlayerAppearance => ({
    ...app,
    name: app.name.trim() || DEFAULT_PLAYER_APPEARANCE.name
  });

  const openMirrorCustomizer = () => {
    soundFx.playSelect();
    setThoughtBubble(null);
    setHasRevealedSelf(true);
    setMirrorModalOpen(true);
  };

  const closeMirrorCustomizer = () => {
    soundFx.playSelect();
    setMirrorModalOpen(false);
    setHasRevealedSelf(true);
    setThoughtBubble(null);
    if (beat === 'bathroom_mirror') {
      setBeatIndex(BEAT_ORDER.indexOf('bathroom_noise'));
    }
  };

  const advanceBeat = () => {
    if (mirrorModalOpen) return;
    if (beat === 'bathroom_reveal') return;
    if (beat === 'bathroom_enter') {
      clearTimers();
      soundFx.playSelect();
      setBathFadeIn(false);
      setIsHeroWalking(false);
      setBathWalkStep(4);
      setBeatIndex(BEAT_ORDER.indexOf('bathroom_mirror'));
      return;
    }
    if (beat === 'bathroom_mirror') {
      openMirrorCustomizer();
      return;
    }
    if (beat === 'bathroom_noise') {
      soundFx.playCurtainSlide();
      setBeatIndex(BEAT_ORDER.indexOf('bathroom_reveal'));
      return;
    }
    soundFx.playSelect();
    if (beat === 'bathroom_recruit') {
      onComplete(selectedStarter, cleanAppearance(appearance));
      return;
    }
    setBeatIndex((i) => Math.min(BEAT_ORDER.length - 1, i + 1));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (mirrorModalOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeMirrorCustomizer();
        }
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (beat === 'bathroom_reveal') {
          soundFx.playSelect();
          setBeatIndex(BEAT_ORDER.indexOf('bathroom_recruit'));
        } else {
          advanceBeat();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleOpenCurtain = () => {
    if (beat !== 'bathroom_noise') return;
    soundFx.playCurtainSlide();
    setBeatIndex(BEAT_ORDER.indexOf('bathroom_reveal'));
  };

  const handlePickStarter = () => {
    soundFx.playSelect();
    setBeatIndex(BEAT_ORDER.indexOf('bathroom_recruit'));
  };

  const skipToBathroom = () => {
    soundFx.playSelect();
    clearTimers();
    setBeatIndex(BEAT_ORDER.indexOf('bathroom_enter'));
  };

  const dynamicLights = useMemo(() => {
    if (!isBathroom) {
      return [
        // Subtle boost on top of the built-in bedroom bedside lamp during gear beat
        ...(beat === 'bedroom_gear'
          ? [{ xPct: 0.062, yPct: 0.628, radius: 170, color: '255, 196, 108', intensity: 0.24 }]
          : []),
        // Red alarm clock pulse
        {
          xPct: 0.1,
          yPct: 0.688,
          radius: 58,
          color: '239, 68, 68',
          intensity: beat === 'bedroom_shout' ? 0.42 : 0.2
        },
        // Warm glow from the right door when heading to the bathroom
        ...(beat === 'bedroom_to_bath'
          ? [{ xPct: 0.94, yPct: 0.54, radius: 150, color: '255, 210, 120', intensity: 0.42 }]
          : [])
      ];
    }

    const selX =
      selectedStarter === STARTER_IDS[0]
        ? 0.391
        : selectedStarter === STARTER_IDS[1]
        ? 0.487
        : 0.584;

    return [
      // Gentle boost on the mirror sconce during mirror customizer beat
      ...(beat === 'bathroom_mirror'
        ? [{ xPct: 0.242, yPct: 0.305, radius: 175, color: '255, 206, 128', intensity: 0.24 }]
        : []),
      ...(curtainOpen
        ? [
            {
              xPct: selX,
              yPct: 0.54,
              radius: 155,
              color: '253, 224, 71',
              intensity: 0.44
            }
          ]
        : beat === 'bathroom_noise'
        ? [
            {
              xPct: 0.49,
              yPct: 0.5,
              radius: 165,
              color: '56, 189, 248',
              intensity: 0.28
            }
          ]
        : [])
    ];
  }, [isBathroom, beat, curtainOpen, selectedStarter]);

  // Bedroom hero placement matching OverworldMap scale
  const bedroomHeroPlacement = (() => {
    switch (beat) {
      case 'bedroom_gear':
        return { left: '43%', bottom: '3%', walking: false };
      default:
        return { left: '67%', bottom: '3%', walking: isHeroWalking };
    }
  })();

  // Bathroom hero placement: enters from doorway (72%) -> center past tub (47%) -> mirror (23.5%)
  const bathroomHeroLeft = (() => {
    if (beat === 'bathroom_enter') {
      if (bathWalkStep === 0) return '72%';
      if (bathWalkStep === 1 || bathWalkStep === 2) return '47%';
      return '23.5%';
    }
    if (beat === 'bathroom_mirror') return '23.5%';
    return '22%';
  })();

  const bathroomHeroTransition = (() => {
    if (beat === 'bathroom_enter') {
      if (bathWalkStep === 1) return 'left 1600ms linear';
      if (bathWalkStep === 3) return 'left 1250ms linear';
      return 'none';
    }
    return 'left 700ms ease-out';
  })();

  const speakerLabel = hasRevealedSelf
    ? appearance.name.trim() || 'Hősünk'
    : 'Hősünk';

  const storyCopy: Partial<
    Record<IntroBeat, { speaker: string; role: string; text: string }>
  > = {
    bedroom_sleep: {
      speaker: 'Narrátor',
      role: '02:47 · Panel hálószoba',
      text: 'Késő éjjel van a pesti lakótelepen. A nátriumlámpa fénye csíkokban ömlik be az ablakon, és végre elnyomna az álom...'
    },
    bedroom_shout: {
      speaker: speakerLabel,
      role: '02:47 · Zaj az utcáról',
      text: '„Már megint odalent ordibálnak! Képtelenség aludni ebben a városban — ebből elég!”'
    },
    bedroom_gear: {
      speaker: speakerLabel,
      role: 'Elhatározás',
      text: 'Magadhoz veszel némi aprópénzt és pár szál töltött cigit. Egyedül nem bírsz minddel: előbb magad mellé kell állítanod néhányat, hogy legyőzhesd a többit!'
    },
    bedroom_to_bath: {
      speaker: 'Narrátor',
      role: 'Irány a fürdőszoba',
      text: 'Mielőtt kilépnél a lakásból a lépcsőházba, még benézel a fürdőbe a tükör elé, hogy rendbe szedd magad...'
    },
    bathroom_mirror: {
      speaker: 'Fürdőszoba · Tükör',
      role: 'Kattints a tükörre!',
      text: 'Kattints a fali tükörre, hogy megnézd magad közelről, és testre szabd a nevedet meg a megjelenésedet!'
    },
    bathroom_noise: {
      speaker: speakerLabel,
      role: 'Gyanús zaj',
      text: '„Várjunk csak… mi zörög a zuhanyfüggöny mögött a kádban?!” Kattints a függönyre vagy a gombra, hogy elhúzd!'
    },
    bathroom_reveal: {
      speaker: 'Döntés',
      role: 'Meglepetés a kádban',
      text: 'Három csöves kuporog a kádban! Válaszd ki azt a kezdő társat, akinek odaadod az apródat és a cigidet!'
    },
    bathroom_recruit: {
      speaker: chosenSpecies.name,
      role: 'Szövetség megkötve!',
      text:
        STARTER_REACTIONS[selectedStarter]?.line ||
        `${chosenSpecies.name} csatlakozott hozzád!`
    }
  };

  const activeCopy = storyCopy[beat] || null;

  // Relative horizontal slots inside the bathtub clip container (left: 31.8%, width: 33.2%)
  const tubStarterSlots = [
    { id: STARTER_IDS[0], leftPct: '22%', stageLeftPct: '39.1%' },
    { id: STARTER_IDS[1], leftPct: '51%', stageLeftPct: '48.7%' },
    { id: STARTER_IDS[2], leftPct: '80%', stageLeftPct: '58.4%' }
  ];

  const tossTargetX =
    selectedStarter === STARTER_IDS[0]
      ? '37.5%'
      : selectedStarter === STARTER_IDS[1]
      ? '47.2%'
      : '56.8%';

  return (
    <div className="w-screen h-screen bg-[#070a11] flex items-center justify-center overflow-hidden text-[#f4f1ea]">
      {/* Exact same Full-Viewport HD-2D World Stage as OverworldMap (no separate frame/header!) */}
      <div
        className={`relative aspect-[1376/768] w-full max-w-[calc(100vh*1376/768)] max-h-screen bg-[#0a0e16] overflow-hidden select-none ${
          beat === 'bedroom_shout' ? 'animate-intro-shake' : ''
        }`}
      >
        {/* HD-2D Pixel Backdrop */}
        <img
          src={isBathroom ? PANEL_INTRO_BACKDROPS.bathroom : PANEL_INTRO_BACKDROPS.bedroom}
          alt={
            isBathroom
              ? 'Panel lakás fürdőszoba tükörrel és káddal'
              : 'Panel lakás hálószoba éjszaka'
          }
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-fill pixelated brightness-[0.94] contrast-[1.06]"
        />

        {/* Exact same 6-layer Atmospheric Lighting Pipeline as OverworldMap */}
        <AtmosphericLightingCanvas
          theme="panel"
          zoneId={isBathroom ? 'bathroom' : 'room'}
          gameMinutes={START_GAME_MINUTES}
          season={DEFAULT_SEASON}
          layer="backdrop"
          className="absolute inset-0 w-full h-full z-[3]"
        />
        <AtmosphericLightingCanvas
          theme="panel"
          zoneId={isBathroom ? 'bathroom' : 'room'}
          gameMinutes={START_GAME_MINUTES}
          season={DEFAULT_SEASON}
          playerTargetRef={heroRef}
          layer="beams_back"
          className="absolute inset-0 w-full h-full"
        />

        {/* Uniform ambient vignette matching OverworldMap */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-transparent to-slate-950/45 pointer-events-none"
          style={{ zIndex: 1100 }}
        />

        {/* Dynamic Lamps, Hero Rim/Backlight, Cast Shadows, Bursts & Vignette */}
        <AtmosphericLightingCanvas
          theme="panel"
          zoneId={isBathroom ? 'bathroom' : 'room'}
          gameMinutes={START_GAME_MINUTES}
          season={DEFAULT_SEASON}
          playerTargetRef={heroRef}
          dynamicLights={dynamicLights}
          burstTrigger={burstTrigger}
          layer="foreground"
          className="absolute inset-0 w-full h-full z-[1200]"
        />

        {/* Dedicated Screen-Blended Luminous Volumetric Window Shafts */}
        <AtmosphericLightingCanvas
          theme="panel"
          zoneId={isBathroom ? 'bathroom' : 'room'}
          gameMinutes={START_GAME_MINUTES}
          season={DEFAULT_SEASON}
          playerTargetRef={heroRef}
          layer="beams"
          className="absolute inset-0 w-full h-full"
        />

        {/* Full-Scene Global Illumination: chromatic color grade + window bounce */}
        <AtmosphericLightingCanvas
          theme="panel"
          zoneId={isBathroom ? 'bathroom' : 'room'}
          gameMinutes={START_GAME_MINUTES}
          season={DEFAULT_SEASON}
          layer="gi_color"
          className="absolute inset-0 w-full h-full"
        />
        <AtmosphericLightingCanvas
          theme="panel"
          zoneId={isBathroom ? 'bathroom' : 'room'}
          gameMinutes={START_GAME_MINUTES}
          season={DEFAULT_SEASON}
          layer="gi_bounce"
          className="absolute inset-0 w-full h-full"
        />

        {/* === BEDROOM ELEMENTS === */}
        {!isBathroom && (
          <>
            {beat === 'bedroom_shout' && (
              <>
                <div
                  className="absolute z-20 w-24 h-24 rounded-full border-2 border-amber-400/75 pointer-events-none animate-intro-ripple"
                  style={{ left: '66%', top: '30%' }}
                />
                <div
                  className="absolute z-20 w-24 h-24 rounded-full border-2 border-red-400/75 pointer-events-none animate-intro-ripple"
                  style={{ left: '66%', top: '30%', animationDelay: '0.5s' }}
                />
                {shoutStep >= 1 && (
                  <div
                    className="absolute z-[1350] px-2.5 py-1 bg-[#f6f1e4] text-slate-900 border-2 border-red-700 font-pixel text-xs sm:text-sm shadow-lg animate-intro-pop"
                    style={{ left: '53%', top: '18%' }}
                  >
                    „NINCS EGY 50-ESED, ÖCSÉM?!”
                  </div>
                )}
                {shoutStep >= 2 && (
                  <div
                    className="absolute z-[1350] px-2 py-0.5 bg-red-600 text-white border border-amber-200 font-pixel text-base shadow-lg animate-intro-pop"
                    style={{ left: '16%', top: '24%' }}
                  >
                    !
                  </div>
                )}
                {shoutStep >= 3 && (
                  <div
                    className="absolute z-[1350] px-2.5 py-1 bg-[#f6f1e4] text-slate-900 border-2 border-amber-600 font-pixel text-xs sm:text-sm shadow-lg animate-intro-pop"
                    style={{ left: '61%', top: '42%' }}
                  >
                    „HEEEJ! KIÁLTOK A LÉPCSŐHÁZBA!”
                  </div>
                )}
              </>
            )}

            {beat === 'bedroom_gear' && (
              <div
                className="absolute z-[1350] flex items-center gap-3 px-3 py-2 bg-slate-950/82 border border-amber-400/80 shadow-xl animate-intro-float"
                style={{ left: '35%', bottom: '56%' }}
              >
                <div className="flex items-center gap-1.5 text-xs font-pixel text-amber-200">
                  <BaitItemSprite itemId="apropenz" size={26} />
                  <span>+Aprópénz</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-pixel text-slate-100">
                  <BaitItemSprite itemId="toltott_cigi" size={26} />
                  <span>+Töltött Cigi</span>
                </div>
              </div>
            )}

            {beat === 'bedroom_to_bath' && (
              <div
                className="absolute z-[1350] pointer-events-none"
                style={{ left: '67%', top: '76%', transform: 'translateX(-50%)' }}
              >
                <div className="font-pixel text-sm px-2 py-1 bg-slate-950/85 border border-amber-400/80 text-amber-300 shadow-lg whitespace-nowrap animate-intro-float">
                  Fürdőszoba ▼
                </div>
              </div>
            )}

            {/* Hero: bed silhouette while sleeping/waking, black silhouette of 128x128 hero when standing */}
            {beat === 'bedroom_sleep' || beat === 'bedroom_shout' ? (
              <div
                ref={heroRef}
                className="absolute pointer-events-none"
                style={{
                  left: '9.5%',
                  width: '35%',
                  top: beat === 'bedroom_sleep' ? '41%' : '32%',
                  height: beat === 'bedroom_sleep' ? '36%' : '44%',
                  zIndex: 30
                }}
              >
                <HeroBedSilhouetteSprite
                  pose={beat === 'bedroom_sleep' ? 'sleeping' : 'waking'}
                />
              </div>
            ) : (
              <div
                ref={heroRef}
                className="absolute transition-all duration-700 ease-out pointer-events-none flex items-end justify-center"
                style={{
                  left: bedroomHeroPlacement.left,
                  bottom: bedroomHeroPlacement.bottom,
                  height: '49%',
                  transform: 'translateX(-50%)',
                  zIndex: 30
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[36%] h-[4.5%] rounded-full bg-black/50 blur-[2px]"
                />
                <HeroCustomSprite
                  appearance={appearance}
                  facing="right"
                  isMoving={bedroomHeroPlacement.walking}
                  fullHeight
                  disableDropShadow
                  silhouette={isHeroSilhouette}
                />
              </div>
            )}
          </>
        )}

        {/* === BATHROOM ELEMENTS === */}
        {isBathroom && (
          <>
            {/* Clickable Live Mirror Reflection nestled inside the angled left wall mirror (matches OverworldMap!) */}
            <button
              type="button"
              disabled={beat !== 'bathroom_mirror' && beat !== 'bathroom_noise'}
              onClick={() => {
                if (beat === 'bathroom_mirror' || beat === 'bathroom_noise') {
                  openMirrorCustomizer();
                }
              }}
              aria-label="Külső megváltoztatása a tükörnél"
              className={`absolute z-30 overflow-hidden flex items-end justify-center transition-all ${
                beat === 'bathroom_mirror'
                  ? 'cursor-pointer border-2 border-amber-300 shadow-[0_0_26px_rgba(251,191,36,0.85)] animate-pulse'
                  : beat === 'bathroom_noise'
                  ? 'cursor-pointer border border-amber-200/45 hover:border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.3)]'
                  : 'pointer-events-none border border-amber-100/20'
              }`}
              style={{
                left: '13.5%',
                top: '36.3%',
                width: '4.6%',
                height: '16.6%',
                transform: 'perspective(320px) rotateY(18deg)',
                background:
                  'linear-gradient(155deg, rgba(255,214,135,0.16) 0%, rgba(15,23,42,0.52) 60%, rgba(30,41,59,0.72) 100%)'
              }}
            >
              <div className="w-[112%] shrink-0 aspect-square translate-y-[4%] pointer-events-none [&_canvas]:!w-full [&_canvas]:!h-full">
                <HeroMirrorPortrait
                  appearance={appearance}
                  size={120}
                  silhouette={isHeroSilhouette}
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(125deg, rgba(255,255,255,0.18) 0%, transparent 32%, transparent 66%, rgba(255,255,255,0.08) 100%)'
                }}
              />
            </button>

            {/* In-game style glowing TÜKÖR badge when mirror is ready to click */}
            {(beat === 'bathroom_mirror' || beat === 'bathroom_noise') && (
              <span
                aria-hidden="true"
                className={`absolute z-[1350] pointer-events-none font-pixel text-[10px] px-1.5 py-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_12px_rgba(251,191,36,0.9)] ${
                  beat === 'bathroom_mirror' ? 'animate-intro-float' : ''
                }`}
                style={{ left: '12.6%', top: '31.2%' }}
              >
                {beat === 'bathroom_mirror' ? '▼ TÜKÖR' : 'TÜKÖR'}
              </span>
            )}

            {/* Bathtub interior clip plane — starters clearly stand INSIDE the enameled tub */}
            <div
              className="absolute z-20 overflow-hidden"
              style={{
                left: '31.8%',
                width: '33.2%',
                top: '29.4%',
                bottom: '32.0%'
              }}
            >
              {curtainOpen &&
                tubStarterSlots.map((slot) => {
                  const sp = CREATURES[slot.id];
                  const isSelected = selectedStarter === slot.id;
                  const isRecruited = beat === 'bathroom_recruit' && isSelected;
                  const scattered = beat === 'bathroom_recruit' && !isSelected;

                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={beat !== 'bathroom_reveal'}
                      onClick={() => {
                        if (beat === 'bathroom_reveal') {
                          soundFx.playSelect();
                          setSelectedStarter(slot.id);
                        }
                      }}
                      className={`absolute bottom-[-5%] flex flex-col items-center transition-all duration-500 ${
                        beat === 'bathroom_reveal' ? 'cursor-pointer' : 'cursor-default'
                      } ${
                        scattered
                          ? 'opacity-0 translate-y-12 scale-90 pointer-events-none'
                          : 'opacity-100'
                      }`}
                      style={{
                        left: slot.leftPct,
                        width: '35%',
                        transform: 'translateX(-50%)'
                      }}
                    >
                      <div
                        className={`w-full aspect-square transition-transform duration-200 [&_canvas]:!w-full [&_canvas]:!h-full ${
                          isSelected && (beat === 'bathroom_reveal' || isRecruited)
                            ? 'scale-105'
                            : 'opacity-90 hover:opacity-100'
                        }`}
                      >
                        <DetailedStarterSprite
                          speciesId={sp.id}
                          size={160}
                          highlighted={isSelected && (beat === 'bathroom_reveal' || isRecruited)}
                        />
                      </div>
                    </button>
                  );
                })}
            </div>

            {/* Floating name/reaction badges rendered ABOVE the shower curtain */}
            {curtainOpen &&
              tubStarterSlots.map((slot) => {
                const sp = CREATURES[slot.id];
                const isSelected = selectedStarter === slot.id;
                const isRecruited = beat === 'bathroom_recruit' && isSelected;
                if (!isSelected || (beat !== 'bathroom_reveal' && !isRecruited)) {
                  return null;
                }
                return (
                  <div
                    key={`label-${slot.id}`}
                    className="absolute z-[1350] pointer-events-none flex justify-center"
                    style={{
                      left: slot.stageLeftPct,
                      bottom: '54%',
                      transform: 'translateX(-50%)'
                    }}
                  >
                    {beat === 'bathroom_reveal' ? (
                      <span className="px-2 py-0.5 bg-amber-400 text-slate-950 font-pixel text-[10px] sm:text-xs font-bold border border-amber-100 shadow-lg whitespace-nowrap animate-intro-float">
                        ▼ {sp.name}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-[#f6f1e4] text-slate-900 border-2 border-amber-500 font-pixel text-[10px] sm:text-xs shadow-lg whitespace-nowrap animate-intro-pop">
                        {STARTER_REACTIONS[slot.id]?.bubble}
                      </span>
                    )}
                  </div>
                );
              })}

            {/* Subtle enameled tub-rim lip highlight sitting over starters' lower waist */}
            <div
              aria-hidden="true"
              className="absolute z-20 pointer-events-none"
              style={{
                left: '31.6%',
                width: '33.4%',
                top: '67.6%',
                height: '2.2%',
                background:
                  'linear-gradient(180deg, rgba(226,232,240,0.68) 0%, rgba(148,163,184,0.35) 100%)',
                boxShadow: '0 -2px 6px rgba(0,0,0,0.28)'
              }}
            />

            {/* Animated Shower Curtain hanging on the chrome rod */}
            <button
              type="button"
              disabled={beat !== 'bathroom_noise'}
              onClick={handleOpenCurtain}
              aria-label="Zuhanyfüggöny elhúzása"
              className={`absolute z-30 origin-left transition-transform duration-700 ease-out ${
                beat === 'bathroom_noise'
                  ? 'cursor-pointer animate-intro-shake'
                  : 'pointer-events-none'
              }`}
              style={{
                left: '31.2%',
                width: '34.8%',
                top: '29.4%',
                bottom: '20.5%',
                transform: curtainOpen ? 'scaleX(0.08)' : 'scaleX(1)'
              }}
            >
              {/* Curtain metal hanging rings along the chrome rod */}
              <div className="absolute -top-1.5 left-0 right-0 flex justify-around px-2">
                {Array.from({ length: 9 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="w-2.5 h-3.5 rounded-full border-2 border-slate-200/90 bg-slate-900/30 shadow-sm"
                  />
                ))}
              </div>
              {/* Retro Hungarian pleated translucent vinyl shower curtain */}
              <div
                className="w-full h-full border-x border-b border-slate-900/45 shadow-[0_14px_24px_rgba(0,0,0,0.55)]"
                style={{
                  backgroundImage: `
                    repeating-linear-gradient(
                      90deg,
                      rgba(220, 232, 224, 0.90) 0%,
                      rgba(167, 194, 182, 0.92) 7%,
                      rgba(118, 146, 136, 0.93) 12%,
                      rgba(210, 224, 214, 0.90) 17%
                    ),
                    repeating-linear-gradient(
                      180deg,
                      rgba(15, 23, 42, 0.08) 0px,
                      rgba(15, 23, 42, 0.08) 12px,
                      rgba(255, 255, 255, 0.08) 12px,
                      rgba(255, 255, 255, 0.08) 26px
                    )
                  `
                }}
              >
                <div className="absolute inset-x-0 top-[26%] h-[8%] bg-teal-900/25 border-y border-amber-200/20" />
                <div className="absolute inset-x-0 bottom-[16%] h-[6%] bg-teal-900/20 border-y border-slate-100/20" />
                {!curtainOpen && (
                  <div className="absolute inset-0 flex items-end justify-around pb-[20%] px-[8%] pointer-events-none">
                    <div className="w-[20%] h-[42%] rounded-t-full bg-slate-950/32 blur-[4px]" />
                    <div className="w-[22%] h-[48%] rounded-t-full bg-slate-950/38 blur-[4px]" />
                    <div className="w-[20%] h-[44%] rounded-t-full bg-slate-950/34 blur-[4px]" />
                  </div>
                )}
              </div>
            </button>

            {/* Muffled noise ripples & comic bubbles during bathroom_noise */}
            {beat === 'bathroom_noise' && (
              <>
                <div
                  className="absolute z-[1350] w-24 h-24 rounded-full border-2 border-amber-300/75 pointer-events-none animate-intro-ripple"
                  style={{ left: '44%', top: '46%' }}
                />
                {noiseStep >= 1 && (
                  <div
                    className="absolute z-[1350] px-2.5 py-1 bg-[#f6f1e4] text-slate-900 border-2 border-amber-600 font-pixel text-xs sm:text-sm shadow-lg animate-intro-pop pointer-events-none"
                    style={{ left: '34%', top: '34%' }}
                  >
                    „Pszt, ne zörögj a szotyival!”
                  </div>
                )}
                {noiseStep >= 2 && (
                  <div
                    className="absolute z-[1350] px-2.5 py-1 bg-[#f6f1e4] text-slate-900 border-2 border-red-700 font-pixel text-xs sm:text-sm shadow-lg animate-intro-pop pointer-events-none"
                    style={{ left: '44%', top: '53%' }}
                  >
                    „Halkan, bejön a lakó!”
                  </div>
                )}
                {noiseStep >= 3 && (
                  <button
                    type="button"
                    onClick={handleOpenCurtain}
                    className="absolute z-[1350] px-3 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 border-2 border-slate-900 font-pixel text-xs sm:text-sm font-bold shadow-xl animate-intro-float whitespace-nowrap cursor-pointer"
                    style={{ left: '38%', top: '65%' }}
                  >
                    ◀ Húzd el a függönyt!
                  </button>
                )}
              </>
            )}

            {/* Hero at exact OverworldMap bathroom scale (49.5% height) — BLACK SILHOUETTE until mirror reveal! */}
            <div
              ref={heroRef}
              className="absolute pointer-events-none flex items-end justify-center"
              style={{
                left: bathroomHeroLeft,
                bottom: '3%',
                height: '49.5%',
                transform: 'translateX(-50%)',
                transition: bathroomHeroTransition,
                zIndex: 30
              }}
            >
              <div
                aria-hidden="true"
                className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[36%] h-[4.5%] rounded-full bg-black/45 blur-[2px]"
              />
              <HeroCustomSprite
                appearance={appearance}
                facing={
                  beat === 'bathroom_enter' || beat === 'bathroom_mirror'
                    ? 'left'
                    : 'right'
                }
                isMoving={
                  (beat === 'bathroom_enter' || beat === 'bathroom_noise') &&
                  isHeroWalking
                }
                fullHeight
                disableDropShadow
                silhouette={isHeroSilhouette}
              />
            </div>

            {/* Comic-Book Hero Thought Bubble hoisted above all lighting layers */}
            {thoughtBubble && !mirrorModalOpen && (
              <div
                key={thoughtBubble.id}
                className="absolute flex flex-col items-center pointer-events-none animate-thought-pop z-[1950]"
                style={{
                  left: bathroomHeroLeft,
                  bottom: '53.5%',
                  transform: 'translateX(-50%)',
                  transition: bathroomHeroTransition
                }}
              >
                <div
                  className="w-max max-w-[230px] sm:max-w-[270px] bg-[#fffdf4] text-slate-900 border-[2.5px] border-slate-950 rounded-[22px] px-3.5 py-2 text-[11px] sm:text-xs font-semibold italic leading-snug text-center"
                  style={{ boxShadow: '3px 3px 0 #0f172a' }}
                >
                  {thoughtBubble.text}
                </div>
                <div className="flex flex-col items-center -mt-0.5 pointer-events-none">
                  <span
                    aria-hidden="true"
                    className="w-3.5 h-3.5 rounded-full bg-[#fffdf4] border-[2px] border-slate-950 -translate-x-1"
                    style={{ boxShadow: '2px 2px 0 #0f172a' }}
                  />
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-[#fffdf4] border-[2px] border-slate-950 mt-0.5 -translate-x-2.5"
                    style={{ boxShadow: '1.5px 1.5px 0 #0f172a' }}
                  />
                </div>
              </div>
            )}

            {/* Flying coin & cigi arc during bathroom_recruit */}
            {beat === 'bathroom_recruit' && tossActive && (
              <div
                className="absolute z-[1350] transition-all duration-500 ease-out pointer-events-none"
                style={{ left: tossTargetX, bottom: '45%' }}
              >
                <div className="flex items-center gap-1 animate-wobble">
                  <BaitItemSprite itemId="apropenz" size={30} />
                  <BaitItemSprite itemId="toltott_cigi" size={26} />
                </div>
              </div>
            )}

            {/* Brief dark fade-in when stepping through the door into the bathroom */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 bg-[#070a11] pointer-events-none z-[1800] transition-opacity duration-500 ${
                bathFadeIn ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </>
        )}

        {/* Minimal Unobtrusive Top-Right Corner Controls (no header bar or separate frame!) */}
        {!mirrorModalOpen && (
          <div className="absolute top-3 right-3 z-[2050] flex items-center gap-2">
            {beatIndex < BEAT_ORDER.indexOf('bathroom_enter') && (
              <button
                type="button"
                onClick={skipToBathroom}
                className="px-2.5 py-1 text-[11px] font-pixel text-amber-200 hover:text-white bg-slate-950/60 hover:bg-slate-900/85 border border-amber-400/45 backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Átugrás ▶
              </button>
            )}
            <button
              type="button"
              onClick={onBackToTitle}
              className="px-2.5 py-1 text-[11px] font-pixel text-slate-300 hover:text-white bg-slate-950/60 hover:bg-slate-900/85 border border-slate-700/70 backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Főmenü
            </button>
          </div>
        )}

        {/* Click-anywhere-to-skip overlay during the animated bathroom entrance walk */}
        {beat === 'bathroom_enter' && (
          <button
            type="button"
            onClick={advanceBeat}
            aria-label="Séta átugrása a tükörhöz"
            className="absolute inset-0 z-[1900] cursor-pointer bg-transparent"
          />
        )}

        {/* Compact Starter Selection Cards overlaid inside the viewport during bathroom_reveal */}
        {beat === 'bathroom_reveal' && (
          <div className="absolute bottom-[148px] sm:bottom-[142px] left-3 sm:left-8 right-3 sm:right-8 z-[1980] grid grid-cols-1 md:grid-cols-3 gap-2.5 max-w-5xl mx-auto">
            {STARTER_IDS.map((id) => {
              const sp = CREATURES[id];
              const active = selectedStarter === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setSelectedStarter(id);
                  }}
                  className={`p-2.5 border text-left transition-colors flex flex-col gap-1 backdrop-blur-sm cursor-pointer ${
                    active
                      ? 'bg-[#1a2436]/94 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.28)]'
                      : 'bg-[#0e1420]/88 hover:bg-[#162030]/94 border-slate-700/85'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-sm sm:text-base text-white">
                      {sp.name}
                    </span>
                    <DualTypeBadges
                      primary={sp.type}
                      secondary={sp.secondaryType}
                      size="xs"
                    />
                  </div>
                  <div className="text-[11px] text-amber-300">{sp.title}</div>
                  <p className="text-[11px] text-slate-300 leading-snug line-clamp-2 hidden sm:block">
                    {sp.lore}
                  </p>
                  <div className="text-[10px] font-mono-num text-slate-400 pt-1 border-t border-slate-800/80">
                    HP {sp.baseHp} · Tám {sp.baseAtk} · Fejlődik: Lv.8 / Lv.16
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Exact Same In-Viewport RPG Dialogue Box as OverworldMap! */}
        {activeCopy && !mirrorModalOpen && (
          <div className="absolute bottom-3 left-3 sm:left-8 right-3 sm:right-8 z-[2000] bg-[#f6f1e4]/96 text-slate-900 border-2 border-amber-400 p-3.5 sm:p-4 shadow-2xl backdrop-blur-sm">
            <div className="flex items-baseline justify-between gap-2 mb-1">
              <span className="font-pixel text-sm sm:text-base font-bold text-red-800">
                {activeCopy.speaker}
              </span>
              <span className="text-xs text-slate-600">{activeCopy.role}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <p className="text-sm sm:text-base font-medium leading-relaxed flex-1">
                {activeCopy.text}
              </p>
              <div className="shrink-0 flex justify-end">
                {beat === 'bathroom_mirror' ? (
                  <button
                    type="button"
                    onClick={openMirrorCustomizer}
                    className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs sm:text-sm font-bold border border-slate-900 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Tükörbe nézek ▶
                  </button>
                ) : beat === 'bathroom_noise' ? (
                  <button
                    type="button"
                    onClick={handleOpenCurtain}
                    className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs sm:text-sm font-bold border border-slate-900 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Zuhanyfüggöny elhúzása ▶
                  </button>
                ) : beat === 'bathroom_reveal' ? (
                  <button
                    type="button"
                    onClick={handlePickStarter}
                    className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs sm:text-sm font-bold border border-slate-900 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Aprót adok neki: {chosenSpecies.name} ▶
                  </button>
                ) : beat === 'bathroom_recruit' ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      onComplete(selectedStarter, cleanAppearance(appearance));
                    }}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-pixel text-xs sm:text-sm font-bold border border-slate-900 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Indulás! ▶
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={advanceBeat}
                    className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Tovább ▶
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Enlarged Side-by-Side Bathroom Mirror Customizer Modal */}
        {mirrorModalOpen && (
          <MirrorCustomizerModal
            appearance={appearance}
            onChange={setAppearance}
            onClose={closeMirrorCustomizer}
            title="Fürdőszobai Tükör · Megjelenés és Név"
            confirmLabel="Kész vagyok ▶"
          />
        )}
      </div>
    </div>
  );
};
