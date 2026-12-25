import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { CREATURES, STARTER_IDS } from '../data/creatures';
import { DEFAULT_PLAYER_APPEARANCE, PlayerAppearance } from '../types/game';
import { PANEL_INTRO_BACKDROPS } from '../utils/hdAssets';
import { soundFx } from '../utils/sound';
import { AtmosphericLightingCanvas } from './AtmosphericLightingCanvas';
import { DetailedStarterSprite } from './DetailedStarters';
import {
  HeroBedSilhouetteSprite,
  HeroCustomSprite,
  HeroMirrorPortrait
} from './HeroSprites';
import { BaitItemSprite } from './PixelSprites';
import { DualTypeBadges } from './TypeBadge';
import { BAG_STYLES, BAG_SWATCHES } from './AppearanceCustomizerPanel';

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
  | 'bathroom_mirror'
  | 'bathroom_noise'
  | 'bathroom_reveal'
  | 'bathroom_recruit';

const BEAT_ORDER: IntroBeat[] = [
  'bedroom_sleep',
  'bedroom_shout',
  'bedroom_gear',
  'bedroom_to_bath',
  'bathroom_mirror',
  'bathroom_noise',
  'bathroom_reveal',
  'bathroom_recruit'
];

const SKIN_SWATCHES = ['#f9d5be', '#f1be9e', '#dea079', '#b87650', '#7e4a30'];
const HAIR_SWATCHES = ['#2a1b14', '#4a2e1d', '#8c5328', '#d6a44e', '#64748b'];
const JACKET_SWATCHES = ['#2563eb', '#dc2626', '#0f766e', '#7c3aed', '#d97706', '#334155'];
const PANTS_SWATCHES = ['#1e293b', '#334155', '#1d4ed8', '#3f3f46', '#57534e'];

const HAIR_STYLES: { id: PlayerAppearance['hairStyle']; label: string }[] = [
  { id: 'messy', label: 'Kócos' },
  { id: 'short', label: 'Rövid' },
  { id: 'long', label: 'Hosszú' },
  { id: 'bun', label: 'Konty' },
  { id: 'bald', label: 'Kopasz' }
];

const HAT_STYLES: { id: PlayerAppearance['hatStyle']; label: string }[] = [
  { id: 'cap_red', label: 'Piros sildes' },
  { id: 'cap_black', label: 'Fekete sildes' },
  { id: 'beanie', label: 'Sapka' },
  { id: 'hood', label: 'Kapucni' },
  { id: 'none', label: 'Nincs' }
];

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
  const [selectedStarter, setSelectedStarter] = useState<string>(STARTER_IDS[0]);
  const [shoutStep, setShoutStep] = useState<number>(0);
  const [noiseStep, setNoiseStep] = useState<number>(0);
  const [tossActive, setTossActive] = useState<boolean>(false);
  const [isHeroWalking, setIsHeroWalking] = useState<boolean>(false);
  const [burstTrigger, setBurstTrigger] = useState<{
    id: number;
    xPct: number;
    yPct: number;
    color: string;
  } | null>(null);
  const burstIdRef = useRef<number>(1);
  const timersRef = useRef<number[]>([]);

  const beat = BEAT_ORDER[beatIndex];
  const isBathroom =
    beat === 'bathroom_mirror' ||
    beat === 'bathroom_noise' ||
    beat === 'bathroom_reveal' ||
    beat === 'bathroom_recruit';
  const curtainOpen = beat === 'bathroom_reveal' || beat === 'bathroom_recruit';
  const chosenSpecies = CREATURES[selectedStarter];

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const triggerBurst = (xPct: number, yPct: number, color: string) => {
    burstIdRef.current += 1;
    setBurstTrigger({ id: burstIdRef.current, xPct, yPct, color });
  };

  useEffect(() => {
    clearTimers();
    if (beat === 'bedroom_shout') {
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
      setIsHeroWalking(false);
      soundFx.playCoin();
      triggerBurst(0.4, 0.56, '#fde047');
    } else if (beat === 'bedroom_to_bath') {
      soundFx.playStep();
      setIsHeroWalking(true);
      timersRef.current.push(
        window.setTimeout(() => setIsHeroWalking(false), 720)
      );
    } else if (beat === 'bathroom_mirror') {
      setIsHeroWalking(false);
    } else if (beat === 'bathroom_noise') {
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
      triggerBurst(0.49, 0.54, '#e0f2fe');
      timersRef.current.push(
        window.setTimeout(() => triggerBurst(0.49, 0.46, '#fde047'), 280)
      );
    } else if (beat === 'bathroom_recruit') {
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
  }, [beat, selectedStarter]);

  const advanceBeat = () => {
    if (beat === 'bathroom_reveal') return;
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

  const cleanAppearance = (app: PlayerAppearance): PlayerAppearance => ({
    ...app,
    name: app.name.trim() || DEFAULT_PLAYER_APPEARANCE.name
  });

  const randomizeAppearance = () => {
    soundFx.playSelect();
    const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
    setAppearance((prev) => ({
      ...prev,
      skinTone: pick(SKIN_SWATCHES),
      hairStyle: pick(HAIR_STYLES).id,
      hairColor: pick(HAIR_SWATCHES),
      hatStyle: pick(HAT_STYLES).id,
      jacketColor: pick(JACKET_SWATCHES),
      pantsColor: pick(PANTS_SWATCHES),
      bagStyle: pick(BAG_STYLES).id,
      bagColor: pick(BAG_SWATCHES),
      hasGlasses: Math.random() > 0.65,
      hasBeard: Math.random() > 0.65
    }));
  };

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
    setBeatIndex(BEAT_ORDER.indexOf('bathroom_mirror'));
  };

  const dynamicLights = useMemo(() => {
    if (!isBathroom) {
      return [
        {
          xPct: 0.065,
          yPct: 0.56,
          radius: 195,
          color: '255, 194, 96',
          intensity: beat === 'bedroom_gear' ? 0.5 : 0.34
        },
        {
          xPct: 0.1,
          yPct: 0.64,
          radius: 68,
          color: '239, 68, 68',
          intensity: beat === 'bedroom_shout' ? 0.4 : 0.2
        },
        {
          xPct: 0.72,
          yPct: 0.3,
          radius: 255,
          color: '255, 178, 72',
          intensity: beat === 'bedroom_shout' ? 0.44 : 0.28
        },
        {
          xPct: 0.94,
          yPct: 0.54,
          radius: 150,
          color: '255, 210, 120',
          intensity: beat === 'bedroom_to_bath' ? 0.48 : 0.14
        }
      ];
    }

    const selX =
      selectedStarter === STARTER_IDS[0]
        ? 0.391
        : selectedStarter === STARTER_IDS[1]
        ? 0.487
        : 0.584;

    return [
      {
        xPct: 0.16,
        yPct: 0.275,
        radius: 215,
        color: '255, 198, 106',
        intensity: beat === 'bathroom_mirror' ? 0.54 : 0.4
      },
      {
        xPct: 0.5,
        yPct: 0.21,
        radius: 170,
        color: '186, 230, 253',
        intensity: 0.24
      },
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
              intensity: 0.26
            }
          ]
        : [])
    ];
  }, [isBathroom, beat, curtainOpen, selectedStarter]);

  // Matches OverworldMap room hero scale (540% of cell height / 11 rows ≈ 49.1% stage height)
  const bedroomHeroPlacement = (() => {
    switch (beat) {
      case 'bedroom_gear':
        return { left: '43%', bottom: '3%', walking: false };
      default:
        return { left: '67%', bottom: '3%', walking: isHeroWalking };
    }
  })();

  const storyCopy: Record<IntroBeat, { chapter: string; speaker: string; text: string }> = {
    bedroom_sleep: {
      chapter: '02:47 · A panel hálószoba',
      speaker: 'Narrátor',
      text: 'Késő éjjel van a pesti lakótelepen. A nátriumlámpa fénye csíkokban ömlik be az ablakon, és végre elnyomna az álom...'
    },
    bedroom_shout: {
      chapter: '02:47 · Zaj az utcáról',
      speaker: appearance.name.trim() || 'Hősünk',
      text: '„Már megint odalent ordibálnak! Képtelenség aludni ebben a városban — ebből elég!”'
    },
    bedroom_gear: {
      chapter: 'Elhatározás',
      speaker: appearance.name.trim() || 'Hősünk',
      text: 'Magadhoz veszel némi aprópénzt és pár szál töltött cigit. Egyedül nem bírsz minddel: előbb magad mellé kell állítanod néhányat, hogy legyőzhesd a többit!'
    },
    bedroom_to_bath: {
      chapter: 'Irány a fürdőszoba',
      speaker: 'Narrátor',
      text: 'Mielőtt kilépnél a lakásból a lépcsőházba, még benézel a fürdőbe a tükör elé, hogy rendbe szedd magad...'
    },
    bathroom_mirror: {
      chapter: 'A fürdőszoba · Tükörkép',
      speaker: 'Készülj fel',
      text: 'Szabd testre hősöd megjelenését a tükör előtt! Minden változtatás azonnal látszik a tükörben és később a térképen is.'
    },
    bathroom_noise: {
      chapter: 'A fürdőszoba · Gyanús zaj',
      speaker: appearance.name.trim() || 'Hősünk',
      text: '„Várjunk csak… mi zörög a zuhanyfüggöny mögött a kádban?!” Kattints a függönyre vagy a gombra, hogy elhúzd!'
    },
    bathroom_reveal: {
      chapter: 'Meglepetés a fürdőkádban',
      speaker: 'Döntés',
      text: 'Három csöves kuporog a kádban! Kattints arra a kezdő társra, akinek odaadod az apródat és a cigidet — ő lesz az első szövetségesed!'
    },
    bathroom_recruit: {
      chapter: 'Szövetség megkötve!',
      speaker: chosenSpecies.name,
      text: STARTER_REACTIONS[selectedStarter]?.line || `${chosenSpecies.name} csatlakozott hozzád!`
    }
  };

  const activeCopy = storyCopy[beat];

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
    <div className="min-h-screen bg-[#080c14] text-[#f4f1ea] flex flex-col justify-between">
      {/* Minimal Single-Line Top Bar */}
      <header className="w-full h-12 px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-slate-800/80 bg-[#0d131d]/95">
        <div className="flex items-center gap-3 text-xs min-w-0">
          <span className="font-pixel text-sm text-amber-300 whitespace-nowrap shrink-0">
            Csövimon
          </span>
          <span aria-hidden="true" className="text-slate-600 shrink-0">
            ·
          </span>
          <span className="text-slate-300 truncate">{activeCopy.chapter}</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {beatIndex < BEAT_ORDER.indexOf('bathroom_mirror') && (
            <button
              type="button"
              onClick={skipToBathroom}
              className="px-3 py-1 text-xs font-semibold text-amber-300 hover:text-amber-200 border border-amber-500/50 bg-amber-950/35 transition-colors whitespace-nowrap"
            >
              Átugrás a fürdőszobába
            </button>
          )}
          <button
            type="button"
            onClick={onBackToTitle}
            className="px-3 py-1 text-xs font-semibold text-slate-300 hover:text-white border border-slate-700 bg-slate-900/70 transition-colors whitespace-nowrap"
          >
            Főmenü
          </button>
        </div>
      </header>

      {/* Main HD-2D Cutscene Stage */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-2 sm:px-6 py-3 sm:py-4 flex flex-col justify-center gap-3.5">
        <div
          className={`relative w-full aspect-[16/9] max-w-[calc(60vh*16/9)] mx-auto bg-[#070a11] border border-slate-700/90 shadow-2xl overflow-hidden select-none ${
            beat === 'bedroom_shout' ? 'animate-intro-shake' : ''
          }`}
        >
          {/* HD-2D Pixel Backdrop */}
          <img
            src={isBathroom ? PANEL_INTRO_BACKDROPS.bathroom : PANEL_INTRO_BACKDROPS.bedroom}
            alt={isBathroom ? 'Panel lakás fürdőszoba tükörrel és káddal' : 'Panel lakás hálószoba éjszaka'}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pixelated brightness-[0.96] contrast-[1.06] transition-opacity duration-500"
          />

          {/* Dynamic Lighting & Atmospheric Particles */}
          <AtmosphericLightingCanvas
            theme="panel"
            dynamicLights={dynamicLights}
            burstTrigger={burstTrigger}
            className="absolute inset-0 w-full h-full z-10"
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
                      className="absolute z-30 px-2.5 py-1 bg-[#f6f1e4] text-slate-900 border-2 border-red-700 font-pixel text-xs sm:text-sm shadow-lg animate-intro-pop"
                      style={{ left: '53%', top: '18%' }}
                    >
                      „NINCS EGY 50-ESED, ÖCSÉM?!”
                    </div>
                  )}
                  {shoutStep >= 2 && (
                    <div
                      className="absolute z-30 px-2 py-0.5 bg-red-600 text-white border border-amber-200 font-pixel text-base shadow-lg animate-intro-pop"
                      style={{ left: '16%', top: '24%' }}
                    >
                      !
                    </div>
                  )}
                  {shoutStep >= 3 && (
                    <div
                      className="absolute z-30 px-2.5 py-1 bg-[#f6f1e4] text-slate-900 border-2 border-amber-600 font-pixel text-xs sm:text-sm shadow-lg animate-intro-pop"
                      style={{ left: '61%', top: '42%' }}
                    >
                      „HEEEJ! KIÁLTOK A LÉPCSŐHÁZBA!”
                    </div>
                  )}
                </>
              )}

              {beat === 'bedroom_gear' && (
                <div
                  className="absolute z-30 flex items-center gap-3 px-3 py-2 bg-slate-950/82 border border-amber-400/80 shadow-xl animate-intro-float"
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
                  className="absolute z-40 pointer-events-none"
                  style={{ left: '67%', top: '80%', transform: 'translateX(-50%)' }}
                >
                  <div className="font-pixel text-sm px-2 py-1 bg-slate-950/85 border border-amber-400/80 text-amber-300 shadow-lg whitespace-nowrap animate-intro-float">
                    Fürdőszoba ▼
                  </div>
                </div>
              )}

              {/* Hero: bed silhouette while sleeping/waking, current 128x128 model at gameplay scale when standing */}
              {beat === 'bedroom_sleep' || beat === 'bedroom_shout' ? (
                <div
                  className="absolute z-30 pointer-events-none"
                  style={{
                    left: '9.5%',
                    width: '35%',
                    top: beat === 'bedroom_sleep' ? '41%' : '32%',
                    height: beat === 'bedroom_sleep' ? '36%' : '44%'
                  }}
                >
                  <HeroBedSilhouetteSprite
                    pose={beat === 'bedroom_sleep' ? 'sleeping' : 'waking'}
                  />
                </div>
              ) : (
                <div
                  className="absolute z-30 transition-all duration-700 ease-out pointer-events-none flex items-end justify-center"
                  style={{
                    left: bedroomHeroPlacement.left,
                    bottom: bedroomHeroPlacement.bottom,
                    height: '49%',
                    transform: 'translateX(-50%)'
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[36%] h-[4.5%] rounded-full bg-black/50 blur-[2px]"
                  />
                  <div
                    className={`h-full flex items-end justify-center transition-[filter] duration-700 ${
                      beat === 'bedroom_gear'
                        ? 'brightness-[0.76] contrast-[1.08]'
                        : 'brightness-[0.88] contrast-[1.05]'
                    }`}
                  >
                    <HeroCustomSprite
                      appearance={appearance}
                      facing="right"
                      isMoving={bedroomHeroPlacement.walking}
                      fullHeight
                      disableDropShadow
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {/* === BATHROOM ELEMENTS === */}
          {isBathroom && (
            <>
              {/* Live Mirror Reflection nestled inside the angled left wall mirror */}
              <div
                className="absolute z-20 overflow-hidden pointer-events-none flex items-end justify-center border border-amber-100/20"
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
                <div className="w-[112%] shrink-0 aspect-square translate-y-[4%] [&_canvas]:!w-full [&_canvas]:!h-full">
                  <HeroMirrorPortrait appearance={appearance} size={120} />
                </div>
                {/* Glass highlight diagonal sheen */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(125deg, rgba(255,255,255,0.18) 0%, transparent 32%, transparent 66%, rgba(255,255,255,0.08) 100%)'
                  }}
                />
              </div>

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

              {/* Floating name/reaction badges rendered on z-40 ABOVE the shower curtain */}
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
                      className="absolute z-40 pointer-events-none flex justify-center"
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
                  beat === 'bathroom_noise' ? 'cursor-pointer animate-intro-shake' : 'pointer-events-none'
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
                  {/* Subtle retro tile-band stripe across the vinyl curtain */}
                  <div className="absolute inset-x-0 top-[26%] h-[8%] bg-teal-900/25 border-y border-amber-200/20" />
                  <div className="absolute inset-x-0 bottom-[16%] h-[6%] bg-teal-900/20 border-y border-slate-100/20" />
                  {/* Dark shadows of the 3 creatures shifting behind the closed vinyl */}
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
                    className="absolute z-40 w-24 h-24 rounded-full border-2 border-amber-300/75 pointer-events-none animate-intro-ripple"
                    style={{ left: '44%', top: '46%' }}
                  />
                  {noiseStep >= 1 && (
                    <div
                      className="absolute z-40 px-2.5 py-1 bg-[#f6f1e4] text-slate-900 border-2 border-amber-600 font-pixel text-xs sm:text-sm shadow-lg animate-intro-pop pointer-events-none"
                      style={{ left: '34%', top: '34%' }}
                    >
                      „Pszt, ne zörögj a szotyival!”
                    </div>
                  )}
                  {noiseStep >= 2 && (
                    <div
                      className="absolute z-40 px-2.5 py-1 bg-[#f6f1e4] text-slate-900 border-2 border-red-700 font-pixel text-xs sm:text-sm shadow-lg animate-intro-pop pointer-events-none"
                      style={{ left: '44%', top: '53%' }}
                    >
                      „Halkan, bejön a lakó!”
                    </div>
                  )}
                  {noiseStep >= 3 && (
                    <button
                      type="button"
                      onClick={handleOpenCurtain}
                      className="absolute z-40 px-3 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 border-2 border-slate-900 font-pixel text-xs sm:text-sm font-bold shadow-xl animate-intro-float whitespace-nowrap"
                      style={{ left: '38%', top: '65%' }}
                    >
                      ◀ Húzd el a függönyt!
                    </button>
                  )}
                </>
              )}

              {/* Customized Full-Body 128x128 Hero at OverworldMap bathroom scale (545% / 11 ≈ 49.5%) */}
              <div
                className="absolute z-30 transition-all duration-700 ease-out pointer-events-none flex items-end justify-center"
                style={{
                  left: beat === 'bathroom_mirror' ? '23.5%' : '22%',
                  bottom: '3%',
                  height: '49.5%',
                  transform: 'translateX(-50%)'
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[36%] h-[4.5%] rounded-full bg-black/45 blur-[2px]"
                />
                <HeroCustomSprite
                  appearance={appearance}
                  facing={beat === 'bathroom_mirror' ? 'left' : 'right'}
                  isMoving={beat === 'bathroom_noise' && isHeroWalking}
                  fullHeight
                  disableDropShadow
                />
              </div>

              {/* Flying coin & cigi arc during bathroom_recruit */}
              {beat === 'bathroom_recruit' && tossActive && (
                <div
                  className="absolute z-40 transition-all duration-500 ease-out pointer-events-none"
                  style={{ left: tossTargetX, bottom: '45%' }}
                >
                  <div className="flex items-center gap-1 animate-wobble">
                    <BaitItemSprite itemId="apropenz" size={30} />
                    <BaitItemSprite itemId="toltott_cigi" size={26} />
                  </div>
                </div>
              )}
            </>
          )}

          {/* Scene Progress Indicator in Top-Left */}
          <div className="absolute top-3 left-3 z-40 flex items-center gap-1.5 bg-slate-950/65 backdrop-blur-sm px-2.5 py-1.5 border border-slate-700/70">
            {BEAT_ORDER.map((b, i) => (
              <span
                key={b}
                className={`h-1.5 transition-all ${
                  i === beatIndex
                    ? 'w-5 bg-amber-400'
                    : i < beatIndex
                    ? 'w-2 bg-amber-300/60'
                    : 'w-2 bg-slate-600'
                }`}
              />
            ))}
          </div>
        </div>

        {/* === COMPACT CHARACTER CUSTOMIZER (ONLY during bathroom_mirror) === */}
        {beat === 'bathroom_mirror' && (
          <section className="max-w-5xl w-full mx-auto bg-[#101622] border border-slate-700/90 p-3.5 sm:p-4 shadow-xl grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Column 1: Name, Skin, Hair */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="hero-name-input" className="font-semibold text-amber-300">
                  Hős neve
                </label>
                <button
                  type="button"
                  onClick={randomizeAppearance}
                  className="flex items-center gap-1 px-2 py-0.5 text-[11px] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 transition-colors"
                >
                  <Shuffle className="w-3 h-3" />
                  Véletlen
                </button>
              </div>
              <input
                id="hero-name-input"
                type="text"
                maxLength={18}
                value={appearance.name}
                onChange={(e) => setAppearance((p) => ({ ...p, name: e.target.value }))}
                placeholder="Hősünk"
                className="w-full px-2.5 py-1.5 bg-[#090d16] border border-slate-700 text-slate-100 focus:outline-none focus:border-amber-400"
              />

              <div className="space-y-1">
                <span className="text-slate-400">Bőrszín</span>
                <div className="flex items-center gap-1.5">
                  {SKIN_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Bőrszín ${hex}`}
                      onClick={() => {
                        soundFx.playSelect();
                        setAppearance((p) => ({ ...p, skinTone: hex }));
                      }}
                      className={`w-6 h-6 border transition-transform ${
                        appearance.skinTone === hex
                          ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                          : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Column 2: Hair Style, Hair Color, Headwear */}
            <div className="space-y-2.5">
              <div className="space-y-1">
                <span className="text-slate-400">Frizura</span>
                <div className="flex flex-wrap gap-1">
                  {HAIR_STYLES.map((hs) => (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => {
                        soundFx.playSelect();
                        setAppearance((p) => ({ ...p, hairStyle: hs.id }));
                      }}
                      className={`px-2 py-1 border text-[11px] transition-colors ${
                        appearance.hairStyle === hs.id
                          ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                          : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      {hs.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400">Hajszín</span>
                <div className="flex items-center gap-1.5">
                  {HAIR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Hajszín ${hex}`}
                      onClick={() => {
                        soundFx.playSelect();
                        setAppearance((p) => ({ ...p, hairColor: hex }));
                      }}
                      className={`w-6 h-6 border transition-transform ${
                        appearance.hairColor === hex
                          ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                          : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setAppearance((p) => ({ ...p, hasGlasses: !p.hasGlasses }));
                  }}
                  className={`px-2.5 py-1 border text-[11px] transition-colors ${
                    appearance.hasGlasses
                      ? 'bg-sky-500/25 border-sky-400 text-sky-200 font-semibold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  Szemüveg: {appearance.hasGlasses ? 'Van' : 'Nincs'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setAppearance((p) => ({ ...p, hasBeard: !p.hasBeard }));
                  }}
                  className={`px-2.5 py-1 border text-[11px] transition-colors ${
                    appearance.hasBeard
                      ? 'bg-amber-500/25 border-amber-400 text-amber-200 font-semibold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  Szakáll: {appearance.hasBeard ? 'Van' : 'Nincs'}
                </button>
              </div>
            </div>

            {/* Column 3: Hat, Jacket, Pants */}
            <div className="space-y-2.5">
              <div className="space-y-1">
                <span className="text-slate-400">Fejfedő</span>
                <div className="flex flex-wrap gap-1">
                  {HAT_STYLES.map((ht) => (
                    <button
                      key={ht.id}
                      type="button"
                      onClick={() => {
                        soundFx.playSelect();
                        setAppearance((p) => ({ ...p, hatStyle: ht.id }));
                      }}
                      className={`px-2 py-1 border text-[11px] transition-colors ${
                        appearance.hatStyle === ht.id
                          ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                          : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      {ht.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-slate-400">Kabát</span>
                  <div className="flex flex-wrap gap-1.5">
                    {JACKET_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Kabát ${hex}`}
                        onClick={() => {
                          soundFx.playSelect();
                          setAppearance((p) => ({ ...p, jacketColor: hex }));
                        }}
                        className={`w-6 h-6 border transition-transform ${
                          appearance.jacketColor === hex
                            ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                            : 'border-slate-700'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400">Nadrág</span>
                  <div className="flex flex-wrap gap-1.5">
                    {PANTS_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Nadrág ${hex}`}
                        onClick={() => {
                          soundFx.playSelect();
                          setAppearance((p) => ({ ...p, pantsColor: hex }));
                        }}
                        className={`w-6 h-6 border transition-transform ${
                          appearance.pantsColor === hex
                            ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                            : 'border-slate-700'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
                <span className="text-slate-400">Táska</span>
                <div className="flex flex-wrap gap-1">
                  {BAG_STYLES.map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => {
                        soundFx.playSelect();
                        setAppearance((p) => ({ ...p, bagStyle: bg.id }));
                      }}
                      className={`px-2 py-1 border text-[11px] transition-colors ${
                        (appearance.bagStyle || 'classic') === bg.id
                          ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                          : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      {bg.label}
                    </button>
                  ))}
                </div>
                {(appearance.bagStyle || 'classic') !== 'none' && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {BAG_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Táska szín ${hex}`}
                        onClick={() => {
                          soundFx.playSelect();
                          setAppearance((p) => ({ ...p, bagColor: hex }));
                        }}
                        className={`w-6 h-6 border transition-transform ${
                          (appearance.bagColor || '#3b82f6') === hex
                            ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                            : 'border-slate-700'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* === STARTER COMPACT SELECTION CARDS (ONLY during bathroom_reveal) === */}
        {beat === 'bathroom_reveal' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-5xl w-full mx-auto">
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
                  className={`p-3 border text-left transition-colors flex flex-col gap-1.5 ${
                    active
                      ? 'bg-[#1a2436] border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.22)]'
                      : 'bg-[#101622] hover:bg-[#162030] border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-base text-white">{sp.name}</span>
                    <DualTypeBadges primary={sp.type} secondary={sp.secondaryType} size="xs" />
                  </div>
                  <div className="text-xs text-amber-300">{sp.title}</div>
                  <p className="text-xs text-slate-300 leading-snug line-clamp-2">{sp.lore}</p>
                  <div className="text-[11px] font-mono-num text-slate-400 pt-1 border-t border-slate-800/80">
                    HP {sp.baseHp} · Tám {sp.baseAtk} · Fejlődik: Lv.8 / Lv.16
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Dialogue & Action Bar */}
        <section className="max-w-5xl w-full mx-auto bg-[#f6f1e4] text-slate-900 border-2 border-amber-400 p-4 sm:p-5 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 flex-1 min-w-0">
            <div className="font-pixel text-sm sm:text-base font-bold text-red-800">
              {activeCopy.speaker}
            </div>
            <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-900">
              {activeCopy.text}
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-2">
            {beat === 'bathroom_mirror' ? (
              <button
                type="button"
                onClick={advanceBeat}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-sm sm:text-base font-bold border-2 border-slate-900 transition-colors whitespace-nowrap shadow-md"
              >
                Kész vagyok ▶
              </button>
            ) : beat === 'bathroom_noise' ? (
              <button
                type="button"
                onClick={handleOpenCurtain}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-sm sm:text-base font-bold border-2 border-slate-900 transition-colors whitespace-nowrap shadow-md"
              >
                Zuhanyfüggöny elhúzása ▶
              </button>
            ) : beat === 'bathroom_reveal' ? (
              <button
                type="button"
                onClick={handlePickStarter}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-sm sm:text-base font-bold border-2 border-slate-900 transition-colors whitespace-nowrap shadow-md"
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
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-pixel text-sm sm:text-base font-bold border-2 border-slate-900 transition-colors whitespace-nowrap shadow-md"
              >
                Kilépés a lépcsőházba ▶
              </button>
            ) : (
              <button
                type="button"
                onClick={advanceBeat}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-sm sm:text-base border border-slate-700 transition-colors whitespace-nowrap"
              >
                Tovább ▶
              </button>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
