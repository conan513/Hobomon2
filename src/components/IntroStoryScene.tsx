import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CREATURES, STARTER_IDS } from '../data/creatures';
import { getStarterOrWildMovesAtLevel } from '../data/learnsets';
import { MOVES } from '../data/moves';
import {
  getSpeciesBaseStats,
  getStatBarColor,
  getTotalStats
} from '../data/statsAndNatures';
import {
  DEFAULT_FEMALE_APPEARANCE,
  DEFAULT_PLAYER_APPEARANCE,
  DEFAULT_PLAYER_BACKSTORY,
  HeroGender,
  PlayerAppearance,
  PlayerBackstory
} from '../types/game';
import { PANEL_INTRO_BACKDROPS } from '../utils/hdAssets';
import { soundFx } from '../utils/sound';
import { DEFAULT_SEASON, START_GAME_MINUTES } from '../utils/timeOfDay';
import { MirrorCustomizerModal } from './AppearanceCustomizerPanel';
import { AtmosphericLightingCanvas } from './AtmosphericLightingCanvas';
import { BusWindowMotionCanvas } from './BusWindowMotionCanvas';
import { DetailedStarterSprite } from './DetailedStarters';
import {
  HeroCustomSprite,
  HeroMirrorPortrait
} from './HeroSprites';
import type { HeroArmPose } from './heroDirectionalRenderer';
import { BaitItemSprite } from './PixelSprites';
import { StarterInspectModal } from './StarterInspectModal';
import { DualTypeBadges, TypeBadge } from './TypeBadge';
import { ThoughtBubble } from './ThoughtBubble';
import { BirthYearPicker, normalizeBirthYear } from './BirthYearPicker';
import {
  ZoneTransitionOverlay,
  ZoneTransitionPhase
} from './ZoneTransitionOverlay';

interface IntroStorySceneProps {
  initialAppearance?: PlayerAppearance;
  initialBackstory?: PlayerBackstory;
  onComplete: (
    starterSpeciesId: string,
    appearance: PlayerAppearance,
    backstory: PlayerBackstory
  ) => void;
  onBackToTitle: () => void;
  onMusicPhaseChange?: (phase: 'bus' | 'silent') => void;
}

type IntroBeat =
  | 'bus_birth'
  | 'bus_kindergarten'
  | 'bus_rival'
  | 'bus_school'
  | 'bus_career_check'
  | 'bus_career_detail'
  | 'bus_outro'
  | 'doorway_dark'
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
  'bus_birth',
  'bus_kindergarten',
  'bus_rival',
  'bus_school',
  'bus_career_check',
  'bus_career_detail',
  'bus_outro',
  'doorway_dark',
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
  '„Brr… hideg kő…”',
  '„Áhh… álmos vagyok…”',
  '„Na… tükör…”'
] as const;

interface NightShoutEntry {
  text: string;
  left: string;
  top: string;
  rotate: string;
  tone: 'cream' | 'amber' | 'crimson';
  heroReact: string;
  shoutSfx?: boolean;
}

const NIGHT_SHOUTS: NightShoutEntry[] = [
  { text: '„Hé, tesó! Nincs egy cigid?!”', left: '49%', top: '16%', rotate: '-2deg', tone: 'cream', heroReact: '!', shoutSfx: true },
  { text: '„Gyere vissza, az enyém az a sör!”', left: '56%', top: '34%', rotate: '2deg', tone: 'amber', heroReact: '?!' },
  { text: '„Baszd meg, a kurva életbe…”', left: '48%', top: '44%', rotate: '-1deg', tone: 'cream', heroReact: 'Aludni akarnék…', shoutSfx: true },
  { text: '„Mi a faszomat csinálsz?”', left: '58%', top: '21%', rotate: '3deg', tone: 'amber', heroReact: 'Már megint?!' },
  { text: '„Hova a faszomba mész?”', left: '50%', top: '28%', rotate: '-3deg', tone: 'cream', heroReact: 'Halkabban…' },
  { text: '„Mi a faszt bámulsz?!”', left: '61%', top: '41%', rotate: '2deg', tone: 'amber', heroReact: 'Jaj ne…', shoutSfx: true },
  { text: '„Szopjon le a ló”', left: '62%', top: '15%', rotate: '2deg', tone: 'amber', heroReact: 'Ezt ne…' },
  { text: '„Szard már el magad”', left: '49%', top: '14%', rotate: '-2deg', tone: 'amber', heroReact: 'Pofa be már…' },
  { text: '„Szálljál le rólam, baszd meg!”', left: '54%', top: '39%', rotate: '-3deg', tone: 'cream', heroReact: 'Komolyan?!', shoutSfx: true },
  { text: '„Szétbaszom a fejed”', left: '57%', top: '30%', rotate: '-4deg', tone: 'crimson', heroReact: 'Nem igaz…' },
  { text: '„Kitépem a beled”', left: '52%', top: '45%', rotate: '3deg', tone: 'crimson', heroReact: 'Ez durva…', shoutSfx: true },
  { text: '„Takarodjál már innen!”', left: '60%', top: '22%', rotate: '2deg', tone: 'amber', heroReact: 'Csendet!!' },
  { text: '„Ne pofázzál, geci”', left: '51%', top: '17%', rotate: '-2deg', tone: 'amber', heroReact: 'Mindjárt lemegyek…' },
  { text: '„Te meg hova bújtál, geci?!”', left: '58%', top: '35%', rotate: '-3deg', tone: 'crimson', heroReact: 'Nem bírom már!', shoutSfx: true },
  { text: '„A jó kurva anyádat!”', left: '48%', top: '31%', rotate: '4deg', tone: 'crimson', heroReact: 'Elég volt!!' },
  { text: '„Kibaszom az ablakon a biciklid!”', left: '49%', top: '43%', rotate: '1deg', tone: 'amber', heroReact: 'Mi folyik itt?!' },
  { text: '„Megöllek!!”', left: '61%', top: '25%', rotate: '-4deg', tone: 'crimson', heroReact: 'Na ne már!!', shoutSfx: true },
  { text: '„Azt a rohadt kurva eget!”', left: '50%', top: '15%', rotate: '3deg', tone: 'crimson', heroReact: 'Megőrülök!' },
  { text: '„Leszarom, mint a szart”', left: '51%', top: '42%', rotate: '-2deg', tone: 'amber', heroReact: 'Pofa be!!' },
  { text: '„Faszom bele”', left: '63%', top: '15%', rotate: '3deg', tone: 'cream', heroReact: 'Betelt a pohár…', shoutSfx: true },
  { text: '„Elég volt a pofázásból!”', left: '55%', top: '29%', rotate: '-2deg', tone: 'crimson', heroReact: 'Pontosan!' },
  { text: '„Baszok én erre”', left: '49%', top: '26%', rotate: '-3deg', tone: 'amber', heroReact: 'Na jó, ennyi!' },
  { text: '„Holnap se lesz jobb, baszki!”', left: '52%', top: '44%', rotate: '2deg', tone: 'cream', heroReact: 'Kész vagyok…' },
  { text: '„Kész, vége, szart se ér”', left: '55%', top: '38%', rotate: '2deg', tone: 'crimson', heroReact: 'MOST LEMEGYEK!!', shoutSfx: true }
];

const STARTER_REACTIONS: Record<string, { bubble: string; line: string }> = {
  flakonos_feri: {
    bubble: '„Szódás fröccsre fel, főnök!”',
    line: 'Szifonos Szabi vigyorogva kimászik a kádból, zsebre vágja az aprót meg a cigit, és spriccel egyet a szifonjából: „Na, ez már beszéd! Elég volt az új arcokból — veled megyek rendet tenni!”'
  },
  szotyis_sanyi: {
    bubble: '„Na végre, füstöljünk el!”',
    line: 'Bagós Boti elégedetten lepattan a kád pereméről, pöfékel egyet a pipájából, és elkapja a cigit: „A szotyicsírám érted nő — zavarjuk el őket a környékről!”'
  },
  aluljaro_arpi: {
    bubble: '„Csípjük szét őket, főnök!”',
    line: 'Parázs Pali felpattintja a vihargyújtóját, és megrázza a csípős szószát: „Bölcs döntés, testvér! Gyere, fűtsünk alá a lépcsőháznak meg az egész környéknek!”'
  }
};

const STARTER_SARCASM: Record<string, string> = {
  flakonos_feri: '„Aha, jó, majd a szifon spricceli el a bánatát…”',
  szotyis_sanyi: '„Na persze, majd ha elfogy a pipadohány!”',
  aluljaro_arpi: '„Úgy látszik, nekem csak a szikra maradt a kádban…”'
};

const REVEAL_NERVOUS_BUBBLES: Record<string, string> = {
  flakonos_feri: '„Nyugi!”',
  szotyis_sanyi: '„Pöff…”',
  aluljaro_arpi: '„Ne égess!”'
};

const SILHOUETTE_APPEARANCE: PlayerAppearance = {
  ...DEFAULT_PLAYER_APPEARANCE,
  gender: 'fiú',
  hairStyle: 'short',
  hatStyle: 'none',
  bagStyle: 'none',
  bottomStyle: 'pants',
  hasGlasses: false,
  hasBeard: false,
  hasEarrings: false,
  hasMakeup: false
};

const SILHOUETTE_FEMALE_APPEARANCE: PlayerAppearance = {
  ...DEFAULT_FEMALE_APPEARANCE,
  gender: 'lány',
  hairStyle: 'wavy',
  hatStyle: 'none',
  bagStyle: 'none',
  bottomStyle: 'pleated_skirt',
  hasGlasses: false,
  hasBeard: false,
  hasEarrings: false,
  hasMakeup: false
};

// Exact night bus stage geometry (1376x768) so the hero's real skeletal arm locks onto the grab pole (x=561..578)
const BUS_STAGE_W = 1376;
const BUS_STAGE_H = 768;
const BUS_HERO_LEFT_PCT = 49.4;
const BUS_HERO_BOTTOM_PCT = 10;
const BUS_HERO_HEIGHT_PCT = 62;
const BUS_POLE_X = 569.5;
const BUS_POLE_GRIP_Y = 378;
const BUS_HERO_H_PX = (BUS_HERO_HEIGHT_PCT / 100) * BUS_STAGE_H;
const BUS_HERO_CENTER_X = (BUS_HERO_LEFT_PCT / 100) * BUS_STAGE_W;
const BUS_HERO_TOP_Y = (1 - (BUS_HERO_BOTTOM_PCT + BUS_HERO_HEIGHT_PCT) / 100) * BUS_STAGE_H;
const BUS_GRIP_TARGET = {
  x: 0.5 + (BUS_POLE_X - BUS_HERO_CENTER_X) / BUS_HERO_H_PX,
  y: (BUS_POLE_GRIP_Y - BUS_HERO_TOP_Y) / BUS_HERO_H_PX,
  arm: 'far' as const
};

export const IntroStoryScene: React.FC<IntroStorySceneProps> = ({
  initialAppearance,
  initialBackstory,
  onComplete,
  onBackToTitle,
  onMusicPhaseChange
}) => {
  const [beatIndex, setBeatIndex] = useState<number>(0);
  const [appearance, setAppearance] = useState<PlayerAppearance>(
    initialAppearance || DEFAULT_PLAYER_APPEARANCE
  );
  const [backstory, setBackstory] = useState<PlayerBackstory>(
    initialBackstory || DEFAULT_PLAYER_BACKSTORY
  );
  const [birthInput, setBirthInput] = useState<string>(
    normalizeBirthYear(initialBackstory?.birthYear)
  );
  const [rivalInput, setRivalInput] = useState<string>(
    initialBackstory?.rivalName || ''
  );
  const [schoolInput, setSchoolInput] = useState<string>(
    initialBackstory?.schoolName || ''
  );
  const [professionInput, setProfessionInput] = useState<string>(
    initialBackstory?.profession || ''
  );
  const [workplaceInput, setWorkplaceInput] = useState<string>(
    initialBackstory?.workplaceName || ''
  );
  const [positionInput, setPositionInput] = useState<string>(
    initialBackstory?.jobPosition || ''
  );
  const [busFadeToBed, setBusFadeToBed] = useState<boolean>(false);
  const [sleepTransition, setSleepTransition] = useState<'idle' | 'closing' | 'opening'>('idle');
  const [doorStep, setDoorStep] = useState<number>(0);
  const [hasRevealedSelf, setHasRevealedSelf] = useState<boolean>(false);
  const [mirrorModalOpen, setMirrorModalOpen] = useState<boolean>(false);
  const [selectedStarter, setSelectedStarter] = useState<string>(STARTER_IDS[0]);
  const [inspectedStarterId, setInspectedStarterId] = useState<string | null>(null);
  const [shoutStep, setShoutStep] = useState<number>(0);
  const [shoutPhase, setShoutPhase] = useState<'wave1' | 'pause1' | 'wave2' | 'pause2' | 'wave3'>('wave1');
  const [shoutsFinished, setShoutsFinished] = useState<boolean>(false);
  const [noiseStep, setNoiseStep] = useState<number>(0);
  const [revealDialogueStep, setRevealDialogueStep] = useState<number>(0);
  const [revealStartle, setRevealStartle] = useState<boolean>(false);
  const [unpickedExiting, setUnpickedExiting] = useState<boolean>(false);
  const [tossActive, setTossActive] = useState<boolean>(false);
  const [isHeroWalking, setIsHeroWalking] = useState<boolean>(false);
  const [gearWalkStep, setGearWalkStep] = useState<number>(0);
  const [bathDoorWalkStep, setBathDoorWalkStep] = useState<number>(0);
  const [bathWalkStep, setBathWalkStep] = useState<number>(0);
  const [bathZoneTransition, setBathZoneTransition] = useState<ZoneTransitionPhase | null>(null);
  const [thoughtBubble, setThoughtBubble] = useState<{ id: number; text: string } | null>(null);
  const [burstTrigger, setBurstTrigger] = useState<{
    id: number;
    xPct: number;
    yPct: number;
    color: string;
  } | null>(null);

  const burstIdRef = useRef<number>(1);
  const thoughtIdRef = useRef<number>(1);
  const activeBubbleSkipRef = useRef<(() => boolean) | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const starterTargetsRef = useRef<Record<string, HTMLElement | null>>({});
  const timersRef = useRef<number[]>([]);

  const beat = BEAT_ORDER[beatIndex];
  const isBus =
    beat === 'bus_birth' ||
    beat === 'bus_kindergarten' ||
    beat === 'bus_rival' ||
    beat === 'bus_school' ||
    beat === 'bus_career_check' ||
    beat === 'bus_career_detail' ||
    beat === 'bus_outro';
  const isDoorway = beat === 'doorway_dark';
  const isBathroom =
    beat === 'bathroom_enter' ||
    beat === 'bathroom_mirror' ||
    beat === 'bathroom_noise' ||
    beat === 'bathroom_reveal' ||
    beat === 'bathroom_recruit';
  const curtainOpen = beat === 'bathroom_reveal' || beat === 'bathroom_recruit';
  const isHeroSilhouette = !hasRevealedSelf;
  const genderSilhouette =
    backstory.gender === 'lány' ? SILHOUETTE_FEMALE_APPEARANCE : SILHOUETTE_APPEARANCE;
  const heroSpriteAppearance = isHeroSilhouette
    ? genderSilhouette
    : {
        ...appearance,
        gender: backstory.gender,
        hasBeard: backstory.gender === 'lány' ? false : appearance.hasBeard
      };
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

  // Fade out bus intro music completely as soon as the key-jingle cue begins,
  // and keep it silent until the player chooses a starter Csövimon.
  const shouldKeepIntroMusic = isBus || (isDoorway && doorStep === 0);
  useEffect(() => {
    onMusicPhaseChange?.(shouldKeepIntroMusic ? 'bus' : 'silent');
  }, [shouldKeepIntroMusic, onMusicPhaseChange]);

  useEffect(() => {
    clearTimers();
    if (beat === 'doorway_dark') {
      setThoughtBubble(null);
      setDoorStep(0);
      timersRef.current.push(
        window.setTimeout(() => {
          setDoorStep(1);
          soundFx.playKeysJingle();
        }, 180),
        window.setTimeout(() => {
          setDoorStep(2);
          soundFx.playDoorOpen();
        }, 1350),
        window.setTimeout(() => {
          setDoorStep(3);
          soundFx.playDoorClose();
        }, 2650)
      );
    } else if (beat === 'bedroom_shout') {
      setThoughtBubble(null);
      setShoutsFinished(false);
      setShoutPhase('wave1');
      setShoutStep(1);
      soundFx.playShout();

      const pushShout = (delayMs: number, stepNum: number, sfx?: 'shout' | 'alert' | 'both') => {
        timersRef.current.push(
          window.setTimeout(() => {
            setShoutStep(stepNum);
            if (sfx === 'both') {
              soundFx.playAlert();
              soundFx.playShout();
            } else if (sfx === 'shout') {
              soundFx.playShout();
            } else if (sfx === 'alert') {
              soundFx.playAlert();
            }
          }, delayMs)
        );
      };

      // Wave 1 (shouts 1–2): sleepy crack of the eyelids, then drifting right back to sleep
      pushShout(980, 2);
      timersRef.current.push(
        window.setTimeout(() => {
          setShoutPhase('pause1');
        }, 2150)
      );

      // Wave 2 (shouts 3–7, 5 lines): grumpy half-awake glare, then forcing eyes shut again
      timersRef.current.push(
        window.setTimeout(() => {
          setShoutPhase('wave2');
          setShoutStep(3);
          soundFx.playShout();
        }, 3950)
      );
      pushShout(4670, 4);
      pushShout(5390, 5);
      pushShout(6110, 6, 'shout');
      pushShout(6830, 7);
      timersRef.current.push(
        window.setTimeout(() => {
          setShoutPhase('pause2');
        }, 7950)
      );

      // Wave 3 (shouts 8–24, 17 lines): sudden relentless storm — hero SNAPS wide awake & rattles them off faster and faster!
      timersRef.current.push(
        window.setTimeout(() => {
          setShoutPhase('wave3');
          setShoutStep(8);
          soundFx.playAlert();
          soundFx.playShout();
        }, 9750)
      );
      let wave3Elapsed = 9750;
      for (let idx = 8; idx < NIGHT_SHOUTS.length; idx++) {
        const gap = idx < 12 ? 360 : idx < 17 ? 240 : 165;
        wave3Elapsed += gap;
        const entry = NIGHT_SHOUTS[idx];
        pushShout(wave3Elapsed, idx + 1, entry.shoutSfx ? 'shout' : undefined);
      }
      timersRef.current.push(
        window.setTimeout(() => {
          setShoutsFinished(true);
        }, wave3Elapsed + 480)
      );
    } else if (beat === 'bedroom_gear') {
      // Awkwardly climb off the bed (steps 0..3), shuffle to the nightstand (step 4), and pick up coins & cigarettes (step 5)
      setThoughtBubble(null);
      setGearWalkStep(0);
      setBathDoorWalkStep(0);
      setIsHeroWalking(false);
      timersRef.current.push(
        // Step 1: swing legs off the side of the bed while leaning forward
        window.setTimeout(() => {
          setGearWalkStep(1);
        }, 420),
        // Step 2: drop clumsily onto the rug beside the bed
        window.setTimeout(() => {
          setGearWalkStep(2);
        }, 980),
        // Step 3: slowly straighten back up and turn left toward the nightstand
        window.setTimeout(() => {
          setGearWalkStep(3);
        }, 1480),
        // Step 4: swap to standing hero mounted cleanly at bedside (30%) so CSS transition starts from 30%
        window.setTimeout(() => {
          setGearWalkStep(4);
          setIsHeroWalking(false);
        }, 1900),
        // Step 5: smoothly walk left from 30% to the nightstand (16%)
        window.setTimeout(() => {
          setGearWalkStep(5);
          setIsHeroWalking(true);
        }, 1960),
        // Step 6: arrive at the nightstand and pick up apró & cigi
        window.setTimeout(() => {
          setGearWalkStep(6);
          setIsHeroWalking(false);
          triggerBurst(0.085, 0.72, '#fde047');
        }, 3120)
      );
    } else if (beat === 'bedroom_to_bath') {
      // Walk from the nightstand (16%) across the room to the new bathroom entrance under the right window (78.1%)
      setThoughtBubble(null);
      setBathDoorWalkStep(0);
      setIsHeroWalking(false);
      timersRef.current.push(
        window.setTimeout(() => {
          setBathDoorWalkStep(1);
          setIsHeroWalking(true);
        }, 80),
        window.setTimeout(() => {
          setBathDoorWalkStep(2);
          setIsHeroWalking(false);
        }, 2280)
      );
    } else if (beat === 'bathroom_enter') {
      // Walk across bathroom tiles toward the mirror right as the transition curtain opens
      setBathWalkStep(0);
      setIsHeroWalking(false);
      setThoughtBubble(null);

      timersRef.current.push(
        // Begin walking from doorway (~72%) toward center (~47%) after curtain lifts
        window.setTimeout(() => {
          setBathWalkStep(1);
          setIsHeroWalking(true);
          showThought(BATHROOM_THOUGHTS[0]);
        }, 420),
        // Shuffle sleepily past the tub completely oblivious, muttering a drowsy word
        window.setTimeout(() => {
          setBathWalkStep(2);
          showThought(BATHROOM_THOUGHTS[1]);
        }, 1850),
        // Continue walking straight toward the mirror (~23.5%)
        window.setTimeout(() => {
          setBathWalkStep(3);
          setIsHeroWalking(true);
        }, 2550),
        // Stop in front of the mirror with 3rd sleepy thought
        window.setTimeout(() => {
          setBathWalkStep(4);
          setIsHeroWalking(false);
          showThought(BATHROOM_THOUGHTS[2]);
        }, 3800),
        // Transition to interactive mirror beat so player can click the mirror
        window.setTimeout(() => {
          setBeatIndex(BEAT_ORDER.indexOf('bathroom_mirror'));
        }, 4850)
      );
    } else if (beat === 'bathroom_mirror') {
      setIsHeroWalking(false);
      setBathWalkStep(4);
      if (!hasRevealedSelf) {
        showThought(BATHROOM_THOUGHTS[2]);
      } else {
        setThoughtBubble(null);
      }
    } else if (beat === 'bathroom_noise') {
      setThoughtBubble(null);
      setNoiseStep(1);
      setIsHeroWalking(true);
      timersRef.current.push(
        window.setTimeout(() => setIsHeroWalking(false), 680),
        window.setTimeout(() => {
          setNoiseStep(2);
        }, 900),
        window.setTimeout(() => {
          setNoiseStep(3);
        }, 1750)
      );
    }
    return clearTimers;
  }, [beat, hasRevealedSelf]);

  useEffect(() => {
    if (beat === 'bathroom_reveal') {
      setThoughtBubble(null);
      setRevealDialogueStep(0);
      setInspectedStarterId(null);
      setRevealStartle(true);
      soundFx.playAlert();
      triggerBurst(0.49, 0.54, '#e0f2fe');
      const t1 = window.setTimeout(() => triggerBurst(0.49, 0.46, '#fde047'), 260);
      const t2 = window.setTimeout(() => setRevealStartle(false), 620);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }
    setRevealStartle(false);
    setInspectedStarterId(null);
    if (beat === 'bathroom_recruit') {
      setThoughtBubble(null);
      setTossActive(true);
      setUnpickedExiting(false);
      const targetX =
        selectedStarter === STARTER_IDS[0]
          ? 0.391
          : selectedStarter === STARTER_IDS[1]
          ? 0.487
          : 0.584;
      const t1 = window.setTimeout(() => {
        setTossActive(false);
        triggerBurst(targetX, 0.54, '#fde047');
      }, 680);
      const t2 = window.setTimeout(() => {
        setUnpickedExiting(true);
      }, 3900);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }
    setUnpickedExiting(false);
    return undefined;
    // Intentionally scoped to [beat] so changing selectedStarter never resets reveal dialogue
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);

  const cleanAppearance = (app: PlayerAppearance): PlayerAppearance => {
    const isFemale = backstory.gender === 'lány';
    const fallbackName = isFemale ? DEFAULT_FEMALE_APPEARANCE.name : DEFAULT_PLAYER_APPEARANCE.name;
    return {
      ...app,
      gender: backstory.gender,
      hasBeard: isFemale ? false : app.hasBeard,
      name: app.name.trim() || fallbackName
    };
  };

  const cleanBackstory = (bs: PlayerBackstory): PlayerBackstory => ({
    birthYear: normalizeBirthYear(bs.birthYear),
    gender: bs.gender,
    rivalName: bs.rivalName.trim() || DEFAULT_PLAYER_BACKSTORY.rivalName,
    schoolName: bs.schoolName.trim() || DEFAULT_PLAYER_BACKSTORY.schoolName,
    profession: bs.profession.trim() || DEFAULT_PLAYER_BACKSTORY.profession,
    worksInField: bs.worksInField,
    workplaceName: bs.workplaceName.trim() || DEFAULT_PLAYER_BACKSTORY.workplaceName,
    jobPosition: bs.worksInField
      ? undefined
      : bs.jobPosition?.trim() || DEFAULT_PLAYER_BACKSTORY.jobPosition
  });

  const fadeToBeat = (targetBeat: IntroBeat) => {
    setBusFadeToBed(true);
    window.setTimeout(() => {
      setBeatIndex(BEAT_ORDER.indexOf(targetBeat));
      window.setTimeout(() => setBusFadeToBed(false), 120);
    }, 340);
  };

  const transitionFromBusToDoorway = () => {
    fadeToBeat('doorway_dark');
  };

  const transitionFromBusToBedroom = () => {
    fadeToBeat('bedroom_sleep');
  };

  const transitionFromDoorwayToBedroom = () => {
    if (sleepTransition !== 'idle') return;
    clearTimers();
    soundFx.playBedCollapse();
    setSleepTransition('closing');
    window.setTimeout(() => {
      setBeatIndex(BEAT_ORDER.indexOf('bedroom_sleep'));
      setSleepTransition('opening');
      window.setTimeout(() => {
        setSleepTransition('idle');
      }, 1150);
    }, 920);
  };

  const transitionToBathroom = () => {
    if (bathZoneTransition) return;
    clearTimers();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    soundFx.playDoorOpen();

    if (prefersReduced) {
      setBeatIndex(BEAT_ORDER.indexOf('bathroom_enter'));
      return;
    }

    setBathZoneTransition('closing');
    window.setTimeout(() => {
      setBeatIndex(BEAT_ORDER.indexOf('bathroom_enter'));
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          window.setTimeout(() => {
            setBathZoneTransition('opening');
            window.setTimeout(() => {
              setBathZoneTransition(null);
            }, 300);
          }, 260);
        });
      });
    }, 240);
  };

  const commitCurrentBusStepAndAdvance = () => {
    if (beat === 'bus_birth') {
      const val = normalizeBirthYear(birthInput);
      setBirthInput(val);
      setBackstory((prev) => ({ ...prev, birthYear: val }));
      setBeatIndex(BEAT_ORDER.indexOf('bus_kindergarten'));
      return;
    }
    if (beat === 'bus_rival') {
      const val = rivalInput.trim() || DEFAULT_PLAYER_BACKSTORY.rivalName;
      setRivalInput(val);
      setBackstory((prev) => ({ ...prev, rivalName: val }));
      setBeatIndex(BEAT_ORDER.indexOf('bus_school'));
      return;
    }
    if (beat === 'bus_school') {
      const schoolVal = schoolInput.trim() || DEFAULT_PLAYER_BACKSTORY.schoolName;
      const profVal = professionInput.trim() || DEFAULT_PLAYER_BACKSTORY.profession;
      setSchoolInput(schoolVal);
      setProfessionInput(profVal);
      setBackstory((prev) => ({ ...prev, schoolName: schoolVal, profession: profVal }));
      setBeatIndex(BEAT_ORDER.indexOf('bus_career_check'));
      return;
    }
    if (beat === 'bus_career_detail') {
      const wpVal = workplaceInput.trim() || DEFAULT_PLAYER_BACKSTORY.workplaceName;
      const posVal = positionInput.trim() || DEFAULT_PLAYER_BACKSTORY.jobPosition || 'dolgozó';
      setWorkplaceInput(wpVal);
      setPositionInput(posVal);
      setBackstory((prev) => ({
        ...prev,
        workplaceName: wpVal,
        jobPosition: prev.worksInField ? undefined : posVal
      }));
      setBeatIndex(BEAT_ORDER.indexOf('bus_outro'));
      return;
    }
    if (beat === 'bus_outro') {
      transitionFromBusToDoorway();
    }
  };

  const handleChooseGender = (gender: HeroGender) => {
    setBackstory((prev) => ({ ...prev, gender }));
    setAppearance((prev) => {
      const keepCustomName =
        prev.name.trim() &&
        prev.name !== DEFAULT_PLAYER_APPEARANCE.name &&
        prev.name !== DEFAULT_FEMALE_APPEARANCE.name;
      if (gender === 'lány') {
        return {
          ...DEFAULT_FEMALE_APPEARANCE,
          name: keepCustomName ? prev.name : DEFAULT_FEMALE_APPEARANCE.name
        };
      }
      return {
        ...DEFAULT_PLAYER_APPEARANCE,
        name: keepCustomName ? prev.name : DEFAULT_PLAYER_APPEARANCE.name
      };
    });
    setBeatIndex(BEAT_ORDER.indexOf('bus_rival'));
  };

  const handleChooseCareerMatch = (worksInField: boolean) => {
    setBackstory((prev) => ({ ...prev, worksInField }));
    setBeatIndex(BEAT_ORDER.indexOf('bus_career_detail'));
  };

  const openMirrorCustomizer = () => {
    setThoughtBubble(null);
    setHasRevealedSelf(true);
    setMirrorModalOpen(true);
  };

  const closeMirrorCustomizer = () => {
    setMirrorModalOpen(false);
    setHasRevealedSelf(true);
    setThoughtBubble(null);
    if (beat === 'bathroom_mirror') {
      setBeatIndex(BEAT_ORDER.indexOf('bathroom_noise'));
    }
  };

  const advanceBeat = () => {
    if (mirrorModalOpen) return;
    if (beat === 'bathroom_reveal') {
      if (revealStartle) return;
      if (revealDialogueStep < 6) {
        soundFx.playSelect();
        setRevealDialogueStep((s) => Math.min(6, s + 1));
      }
      return;
    }
    if (
      beat === 'bus_kindergarten' ||
      beat === 'bus_career_check'
    ) {
      return;
    }
    if (
      beat === 'bus_birth' ||
      beat === 'bus_rival' ||
      beat === 'bus_school' ||
      beat === 'bus_career_detail' ||
      beat === 'bus_outro'
    ) {
      commitCurrentBusStepAndAdvance();
      return;
    }
    if (beat === 'doorway_dark') {
      if (sleepTransition !== 'idle') return;
      if (doorStep < 3) {
        clearTimers();
        setDoorStep(3);
        return;
      }
      transitionFromDoorwayToBedroom();
      return;
    }
    if (beat === 'bedroom_to_bath') {
      transitionToBathroom();
      return;
    }
    if (beat === 'bathroom_enter') {
      if (bathZoneTransition) return;
      clearTimers();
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
      setBeatIndex(BEAT_ORDER.indexOf('bathroom_reveal'));
      return;
    }
    if (beat === 'bathroom_recruit') {
      onComplete(selectedStarter, cleanAppearance(appearance), cleanBackstory(backstory));
      return;
    }
    setBeatIndex((i) => Math.min(BEAT_ORDER.length - 1, i + 1));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (mirrorModalOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeMirrorCustomizer();
        }
        return;
      }
      if (inspectedStarterId) {
        if (e.key === 'Escape') {
          e.preventDefault();
          soundFx.playSelect();
          setInspectedStarterId(null);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          handleConfirmStarter(inspectedStarterId);
        }
        return;
      }
      if (isChoosingStarter) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          const curIdx = STARTER_IDS.indexOf(selectedStarter as (typeof STARTER_IDS)[number]);
          const delta = e.key === 'ArrowLeft' ? -1 : 1;
          const nextIdx = (curIdx + delta + STARTER_IDS.length) % STARTER_IDS.length;
          soundFx.playSelect();
          setSelectedStarter(STARTER_IDS[nextIdx]);
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          soundFx.playSelect();
          setInspectedStarterId(selectedStarter);
          return;
        }
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (activeBubbleSkipRef.current?.()) {
          return;
        }
        if (beat === 'bathroom_reveal') {
          if (revealStartle) return;
          soundFx.playSelect();
          if (revealDialogueStep < 6) {
            setRevealDialogueStep((s) => Math.min(6, s + 1));
          } else {
            setInspectedStarterId(selectedStarter);
          }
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
    setBeatIndex(BEAT_ORDER.indexOf('bathroom_reveal'));
  };

  const handleInspectStarter = (speciesId: string) => {
    if (!isChoosingStarter) return;
    soundFx.playSelect();
    setSelectedStarter(speciesId);
    setInspectedStarterId(speciesId);
  };

  const handleConfirmStarter = (speciesId: string) => {
    if (revealDialogueStep < 6) return;
    soundFx.playSelect();
    setSelectedStarter(speciesId);
    setInspectedStarterId(null);
    setBeatIndex(BEAT_ORDER.indexOf('bathroom_recruit'));
  };

  const skipToBedroom = () => {
    clearTimers();
    setBackstory((prev) => cleanBackstory({
      ...prev,
      birthYear: normalizeBirthYear(birthInput || prev.birthYear),
      rivalName: rivalInput.trim() || prev.rivalName,
      schoolName: schoolInput.trim() || prev.schoolName,
      profession: professionInput.trim() || prev.profession,
      workplaceName: workplaceInput.trim() || prev.workplaceName,
      jobPosition: positionInput.trim() || prev.jobPosition
    }));
    transitionFromBusToBedroom();
  };

  const skipToBathroom = () => {
    transitionToBathroom();
  };

  const dynamicLights = useMemo(() => {
    if (!isBathroom) {
      return [
        // Warm highlight at the nightstand while picking up coins & cigi
        ...(beat === 'bedroom_gear'
          ? [{ xPct: 0.08, yPct: 0.69, radius: 190, color: '255, 204, 118', intensity: gearWalkStep >= 6 ? 0.36 : 0.24 }]
          : []),
        // Red alarm clock pulse
        {
          xPct: 0.1,
          yPct: 0.688,
          radius: 58,
          color: '239, 68, 68',
          intensity: beat === 'bedroom_shout' ? 0.42 : 0.2
        },
        // Warm glow at the new bathroom entrance under the right window pane (tile 12,10)
        ...(beat === 'bedroom_to_bath'
          ? [{ xPct: 0.781, yPct: 0.9, radius: 145, color: '255, 210, 120', intensity: 0.38 }]
          : [])
      ];
    }

    const activeHighlightId =
      beat === 'bathroom_reveal'
        ? revealDialogueStep === 1
          ? STARTER_IDS[0]
          : revealDialogueStep === 2
          ? STARTER_IDS[1]
          : revealDialogueStep === 4
          ? STARTER_IDS[2]
          : revealDialogueStep === 6
          ? selectedStarter
          : null
        : selectedStarter;

    const selX =
      activeHighlightId === STARTER_IDS[0]
        ? 0.391
        : activeHighlightId === STARTER_IDS[1]
        ? 0.487
        : 0.584;

    return [
      // Gentle boost on the mirror sconce during mirror customizer beat
      ...(beat === 'bathroom_mirror'
        ? [{ xPct: 0.242, yPct: 0.305, radius: 175, color: '255, 206, 128', intensity: 0.24 }]
        : []),
      ...(curtainOpen && activeHighlightId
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
  }, [isBathroom, beat, gearWalkStep, curtainOpen, selectedStarter, revealDialogueStep]);

  // Bedroom hero placement matching OverworldMap scale:
  // articulated bed exit ends at (30%, bottom 6%) -> nightstand pickup (16%, 6%) -> new bathroom entrance (78.1%, 4.5%)
  const isArticulatedBedPose =
    beat === 'bedroom_sleep' ||
    beat === 'bedroom_shout' ||
    (beat === 'bedroom_gear' && gearWalkStep < 4);

  const articulatedPose = (() => {
    if (beat === 'bedroom_sleep') {
      return {
        left: '27.5%',
        top: '66.5%',
        legsDeg: -90,
        torsoDeg: -90,
        facing: 'right' as const,
        transition: 'left 340ms ease-out, top 340ms ease-out',
        limbTransition: 'transform 340ms cubic-bezier(0.22, 1.32, 0.36, 1)'
      };
    }
    if (beat === 'bedroom_shout') {
      if (shoutPhase === 'pause1' || shoutPhase === 'pause2') {
        return {
          left: '27.5%',
          top: '66.5%',
          legsDeg: -90,
          torsoDeg: -90,
          facing: 'right' as const,
          transition: 'left 340ms ease-out, top 340ms ease-out',
          limbTransition: 'transform 520ms ease-in-out'
        };
      }
      if (shoutPhase === 'wave1') {
        return {
          left: '27.5%',
          top: '66.5%',
          legsDeg: -90,
          torsoDeg: shoutStep <= 1 ? -72 : -64,
          facing: 'right' as const,
          transition: 'left 340ms ease-out, top 340ms ease-out',
          limbTransition: 'transform 380ms ease-out'
        };
      }
      if (shoutPhase === 'wave2') {
        const grumpyLean = -54 + Math.max(0, shoutStep - 3) * 5;
        const twitch = shoutStep % 2 === 0 ? 4 : -2;
        return {
          left: '27.5%',
          top: '66.5%',
          legsDeg: -90,
          torsoDeg: Math.min(-30, grumpyLean + twitch),
          facing: 'right' as const,
          transition: 'left 340ms ease-out, top 340ms ease-out',
          limbTransition: 'transform 260ms cubic-bezier(0.22, 1.25, 0.36, 1)'
        };
      }
      // wave3: bolts straight upright in sudden rage, jolting harder with each shout!
      const wave3Progress = Math.max(0, shoutStep - 8);
      const angerLean = Math.min(18, wave3Progress * 1.15);
      const jolt = shoutStep % 2 === 0 ? 7 : -3;
      return {
        left: '27.5%',
        top: '66.5%',
        legsDeg: -90,
        torsoDeg: Math.min(26, 4 + angerLean + jolt),
        facing: 'right' as const,
        transition: 'left 340ms ease-out, top 340ms ease-out',
        limbTransition: 'transform 170ms cubic-bezier(0.22, 1.55, 0.36, 1)'
      };
    }
    // beat === 'bedroom_gear' && gearWalkStep < 4: struggling off the bed
    if (gearWalkStep === 0) {
      return {
        left: '27.5%',
        top: '66.5%',
        legsDeg: -90,
        torsoDeg: 14,
        facing: 'right' as const,
        transition: 'left 380ms ease-in-out, top 380ms ease-in-out',
        limbTransition: 'transform 380ms ease-in-out'
      };
    }
    if (gearWalkStep === 1) {
      // Swings legs awkwardly off the side of the mattress while leaning forward
      return {
        left: '28.5%',
        top: '69.8%',
        legsDeg: -22,
        torsoDeg: 22,
        facing: 'right' as const,
        transition: 'left 500ms cubic-bezier(0.42, 0, 0.58, 1), top 500ms cubic-bezier(0.42, 0, 0.58, 1)',
        limbTransition: 'transform 500ms cubic-bezier(0.42, 0, 0.58, 1)'
      };
    }
    if (gearWalkStep === 2) {
      // Heavy clumsy drop onto the rug beside the bed, knees crouched slightly
      return {
        left: '30%',
        top: '76.8%',
        legsDeg: 6,
        torsoDeg: 18,
        facing: 'right' as const,
        transition: 'left 420ms cubic-bezier(0.32, 0, 0.67, 1.15), top 420ms cubic-bezier(0.32, 0, 0.67, 1.25)',
        limbTransition: 'transform 420ms cubic-bezier(0.32, 0, 0.67, 1.2)'
      };
    }
    // gearWalkStep === 3: straightens up at exact standing hip line (75.6% = bottom 6%) and turns left
    return {
      left: '30%',
      top: '75.6%',
      legsDeg: 0,
      torsoDeg: 0,
      facing: 'left' as const,
      transition: 'left 360ms ease-out, top 360ms ease-out',
      limbTransition: 'transform 360ms ease-out'
    };
  })();

  // Memoized dual-arm IK pose for the bed silhouette (works identically for male & female):
  // - pushing up off the mattress with both hands during wave1, wave2, and getting out of bed (gear steps 0..1)
  // - clamping both hands tightly over ears once bolted upright and furious in wave3
  const bedArmPose = useMemo<HeroArmPose | undefined>(() => {
    if (beat === 'bedroom_shout') {
      if (shoutPhase === 'wave1' || shoutPhase === 'wave2') {
        return { kind: 'push_up', torsoDeg: articulatedPose.torsoDeg };
      }
      if (shoutPhase === 'wave3') {
        const rageShake = Math.min(1.4, 0.55 + Math.max(0, shoutStep - 8) * 0.06);
        return { kind: 'cover_ears', shake: rageShake };
      }
      return undefined;
    }
    if (beat === 'bedroom_gear' && (gearWalkStep === 0 || gearWalkStep === 1)) {
      return { kind: 'push_up', torsoDeg: articulatedPose.torsoDeg };
    }
    return undefined;
  }, [beat, shoutPhase, shoutStep, gearWalkStep, articulatedPose.torsoDeg]);

  const bedroomHeroPlacement = (() => {
    if (beat === 'bedroom_gear') {
      if (gearWalkStep === 5) {
        return {
          left: '16%',
          bottom: '6%',
          facing: 'left' as const,
          walking: true,
          transition: 'left 1150ms linear, bottom 1150ms linear'
        };
      }
      if (gearWalkStep >= 6) {
        return {
          left: '16%',
          bottom: '6%',
          facing: 'left' as const,
          walking: false,
          transition: 'none'
        };
      }
      return {
        left: '30%',
        bottom: '6%',
        facing: 'left' as const,
        walking: false,
        transition: 'none'
      };
    }
    if (beat === 'bedroom_to_bath') {
      if (bathDoorWalkStep === 0) {
        return {
          left: '16%',
          bottom: '6%',
          facing: 'right' as const,
          walking: false,
          transition: 'none'
        };
      }
      if (bathDoorWalkStep === 1) {
        return {
          left: '78.1%',
          bottom: '4.5%',
          facing: 'right' as const,
          walking: true,
          transition: 'left 2200ms linear, bottom 2200ms linear'
        };
      }
      return {
        left: '78.1%',
        bottom: '4.5%',
        facing: 'right' as const,
        walking: false,
        transition: 'none'
      };
    }
    return {
      left: '30%',
      bottom: '6%',
      facing: 'left' as const,
      walking: isHeroWalking,
      transition: 'none'
    };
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

  const safeBirth = normalizeBirthYear(backstory.birthYear);
  const safeRival = backstory.rivalName.trim() || DEFAULT_PLAYER_BACKSTORY.rivalName;
  const safeSchool = backstory.schoolName.trim() || DEFAULT_PLAYER_BACKSTORY.schoolName;
  const safeProf = backstory.profession.trim() || DEFAULT_PLAYER_BACKSTORY.profession;
  const safeWork = backstory.workplaceName.trim() || DEFAULT_PLAYER_BACKSTORY.workplaceName;
  const safePos = backstory.jobPosition?.trim() || DEFAULT_PLAYER_BACKSTORY.jobPosition || 'dolgozó';

  const storyCopy: Partial<
    Record<IntroBeat, { speaker: string; role: string; text: string }>
  > = {
    bus_birth: {
      speaker: 'Hősünk',
      role: '02:14 · Éjszakai busz',
      text: 'Kattog az éjszakai busz a sötét sugárúton… Kint már alig ég valami, bent meg csak hallgatag sziluettek zötyögnek velem. Állok a kapaszkodónál, és azon jár az eszem, hogyan is jutottam idáig. Minden még akkor kezdődött, amikor megszülettem…'
    },
    bus_kindergarten: {
      speaker: 'Hősünk',
      role: `${safeBirth} · Óvodás évek`,
      text: `Szóval ${safeBirth}… még az oviban esett le, milyen is vagyok valójában, és ki is vagyok én. A homokozóban még minden olyan egyszerűnek tűnt.`
    },
    bus_rival: {
      speaker: 'Hősünk',
      role: 'Általános iskola · Rivális',
      text: `Aztán jött a suli. Ott lett egy igazán jó barátom, aki egyben az állandó riválisom is volt — ${
        backstory.gender === 'lány' ? 'lányként' : 'srácként'
      } is mindig mindenben versenyeztünk: ki ér be előbb, kié a jobb jegy, ki bírja tovább!`
    },
    bus_school: {
      speaker: 'Hősünk',
      role: `Középiskola · ${safeRival} emléke`,
      text: `${safeRival} mellett sosem unatkoztam… De aztán elváltak útjaink, én pedig belevágtam a továbbtanulásba. Milyen iskolába is jártam, és mit tanultam?`
    },
    bus_career_check: {
      speaker: 'Hősünk',
      role: safeSchool,
      text: `Miután kijártam a(z) ${safeSchool} padjait mint ${safeProf}, eljött a nagy kérdés: sikerült-e egyáltalán a szakmámban elhelyezkednem?`
    },
    bus_career_detail: backstory.worksInField
      ? {
          speaker: 'Hősünk',
          role: 'Szakmában dolgozik',
          text: `Valami csoda folytán tényleg ${safeProf}ként kaptam melót! Végre nem volt hiába a sok tanulás… Hol is dolgozom most?`
        }
      : {
          speaker: 'Hősünk',
          role: 'Más irány',
          text: `Hát persze, hogy nem ${safeProf}ként kötöttem ki… Mint majdnem mindenki, én is egészen más irányba sodródtam. Milyen cégnél és milyen pozícióban is vagyok most?`
        },
    bus_outro: {
      speaker: 'Hősünk',
      role: '02:38 · Panel megálló',
      text: backstory.worksInField
        ? `${safeBirth} óta hosszú utat jártam be. Néha még eszembe jut ${safeRival} és a régi sulis versenyek… Ma meg már a(z) ${safeWork} falai közt tolom ${safeProf}ként. Mindjárt itt a megállóm a panelnél — csak haza akarok érni és aludni egyet.`
        : `${safeBirth} óta hosszú utat jártam be. Néha még eszembe jut ${safeRival} és a régi sulis versenyek… ${safeProf}nak tanultam a(z) ${safeSchool} suliban, aztán mégis a(z) ${safeWork} cégnél kötöttem ki mint ${safePos}. Mindjárt itt a megállóm a panelnél — csak haza akarok érni és aludni egyet.`
    },
    doorway_dark: {
      speaker: 'Hősünk',
      role: '02:43 · Sötét előszoba',
      text: '„Túl fáradt vagyok, már nem is érdekel… ma büdösen fogok lefeküdni.”'
    },
    bedroom_sleep: {
      speaker: speakerLabel,
      role: '02:47 · Panel hálószoba',
      text: 'Végre hazaértem… a nátriumlámpa fénye csíkokban ömlik be az ablakon, lassan elnyom az álom…'
    },
    bedroom_shout: {
      speaker: speakerLabel,
      role: '02:47 · Zaj az utcáról',
      text: '„Már megint odalent ordibálnak! Képtelenség aludni ebben a városban — ebből elég!”'
    },
    bedroom_gear: {
      speaker: speakerLabel,
      role: 'Éjjeliszekrény',
      text: 'Elkapom az aprópénzt meg pár szál töltött cigit az éjjeliszekrényről. Egyedül nem bírok minddel — előbb magam mellé kell állítanom valakit!'
    },
    bedroom_to_bath: {
      speaker: speakerLabel,
      role: 'Irány a fürdőszoba',
      text: 'Mielőtt kilépnék a lépcsőházba, még benézek a fürdőbe a tükör elé, hogy rendbe szedjem magam…'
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
    bathroom_reveal:
      revealDialogueStep === 0
        ? {
            speaker: speakerLabel,
            role: 'Meglepetés a kádban',
            text: '„A kurva életbe! Kik vagytok ti, és mit kerestek hárman a fürdőkádban?!”'
          }
        : revealDialogueStep === 1
        ? {
            speaker: 'Szifonos Szabi',
            role: 'Magyarázkodás a kádból',
            text: '„Nyugi, főnök, ne haragudj! Valami elviselhetetlen síp hangja elől bújtunk be a nyitott ablakon — már teljesen az agyunkra ment!”'
          }
        : revealDialogueStep === 2
        ? {
            speaker: 'Bagós Boti',
            role: 'Magyarázkodás a kádból',
            text: '„Amióta az a síp szól, egy csomó idegen csöves lepte el a környéket, és elkezdték kiszorítani a régi helyi arcokat… Muszáj volt elbújnunk!”'
          }
        : revealDialogueStep === 3
        ? {
            speaker: speakerLabel,
            role: 'Kérdés',
            text: '„Egy síp? És még több csöves odakint? Na figyeljetek: van kedvetek segíteni nekem elzavarni őket, hogy végre aludni tudjak?”'
          }
        : revealDialogueStep === 4
        ? {
            speaker: 'Parázs Pali',
            role: 'Feltételek',
            text: '„Segíteni? Ingyen már a nap se kel fel, testvér. Némi apróért meg pár szál cigiért viszont simán vállaljuk!”'
          }
        : revealDialogueStep === 5
        ? {
            speaker: speakerLabel,
            role: 'Üres zsebek',
            text: 'Beletúrsz a zsebedbe, és gyorsan megszámolod: már csak egy marék apród és pár szál cigid maradt… Ebből legfeljebb EGY embert tudsz felbérelni.'
          }
        : {
            speaker: 'Döntés',
            role: 'Válassz kezdő Csövimont!',
            text: 'Nincs több cigid, csak az egyikükre futja. Kit választasz kezdő társadnak?'
          },
    bathroom_recruit: {
      speaker: chosenSpecies.name,
      role: 'Szövetség megkötve!',
      text: `${
        STARTER_REACTIONS[selectedStarter]?.line ||
        `${chosenSpecies.name} csatlakozott hozzád!`
      } A másik kettő gúnyos megjegyzéseket hátrahagyva elindul kifelé.`
    }
  };

  const isChoosingStarter = beat === 'bathroom_reveal' && revealDialogueStep === 6;

  const activeCopy = storyCopy[beat] || null;

  // Relative horizontal slots inside the open bathtub clip container (left: 33.8%, width: 31.8%)
  const tubStarterSlots = [
    { id: STARTER_IDS[0], leftPct: '20%', stageLeftPct: '40.2%' },
    { id: STARTER_IDS[1], leftPct: '50%', stageLeftPct: '49.7%' },
    { id: STARTER_IDS[2], leftPct: '81%', stageLeftPct: '59.6%' }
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
          (beat === 'bedroom_shout' && shoutPhase === 'wave3') || revealStartle
            ? 'animate-intro-shake'
            : ''
        }`}
      >
        {/* HD-2D Pixel Backdrop */}
        {isBus ? (
          <div className="absolute inset-0 animate-bus-ride z-[10]">
            <BusWindowMotionCanvas className="absolute inset-0 w-full h-full z-[4]" />
            <img
              src={PANEL_INTRO_BACKDROPS.bus}
              alt="Sötét éjszakai busz belseje utas-sziluettekkel"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-fill pixelated brightness-[0.86] contrast-[1.08] z-[10]"
            />

            {/* Subtle passing amber sodium streetlight sheen across the bus interior */}
            <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none z-[12]">
              <div
                className="absolute -inset-y-8 w-[18%] animate-bus-lamp-sweep"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(251,191,36,0.12) 45%, rgba(245,158,11,0.18) 55%, transparent 100%)'
                }}
              />
              <div
                className="absolute -inset-y-8 w-[11%] animate-bus-lamp-sweep"
                style={{
                  animationDelay: '-2.3s',
                  animationDuration: '3.9s',
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,214,120,0.10) 50%, transparent 100%)'
                }}
              />
            </div>

            {/* Subtle flickering warm ceiling strip wash */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[34%] pointer-events-none z-[14] animate-bus-ceiling-flicker"
              style={{
                background:
                  'radial-gradient(ellipse 62% 75% at 50% 0%, rgba(255,220,160,0.34) 0%, transparent 72%)'
              }}
            />

            {/* Deep moody darkness vignette so only human silhouettes read clearly */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none z-[18]"
              style={{
                background:
                  'radial-gradient(ellipse 76% 68% at 50% 45%, rgba(7,10,17,0.08) 0%, rgba(5,8,15,0.62) 78%, rgba(2,4,9,0.88) 100%)'
              }}
            />

            {/* Hero standing silhouette inside the bus aisle holding the foreground grab pole with their real skeletal arm */}
            <div
              className="absolute pointer-events-none flex items-end justify-center z-[26]"
              style={{
                left: `${BUS_HERO_LEFT_PCT}%`,
                bottom: `${BUS_HERO_BOTTOM_PCT}%`,
                height: `${BUS_HERO_HEIGHT_PCT}%`,
                transform: 'translateX(-50%)',
                filter: 'brightness(0) saturate(0) drop-shadow(1.5px 0 0 rgba(245,176,79,0.56))'
              }}
            >
              <div
                aria-hidden="true"
                className="absolute bottom-[3%] left-1/2 -translate-x-1/2 w-[38%] h-[5%] rounded-full bg-black/75 blur-[3px]"
              />
              <HeroCustomSprite
                appearance={genderSilhouette}
                facing="left"
                isMoving={false}
                fullHeight
                disableDropShadow
                hideGroundShadow
                applyWorldLighting={false}
                gripTarget={BUS_GRIP_TARGET}
              />
            </div>
          </div>
        ) : !isDoorway ? (
          <img
            src={
              isBathroom
                ? PANEL_INTRO_BACKDROPS.bathroom
                : PANEL_INTRO_BACKDROPS.bedroom
            }
            alt={
              isBathroom
                ? 'Panel lakás fürdőszoba tükörrel és káddal'
                : 'Panel lakás hálószoba éjszaka'
            }
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-fill pixelated ${
              !isBathroom && sleepTransition === 'opening'
                ? 'animate-bedroom-wake-zoom'
                : 'brightness-[0.94] contrast-[1.06]'
            }`}
          />
        ) : null}

        {/* === PITCH-BLACK DOORWAY SCENE (keys jingle -> door open -> door close) === */}
        {isDoorway && (
          <div className="absolute inset-0 bg-[#020408] z-[20] flex items-center justify-center overflow-hidden">
            {/* Subtle warm hallway light slit opening & closing */}
            <div
              aria-hidden="true"
              className="relative h-[78%] transition-all ease-out pointer-events-none"
              style={{
                width: doorStep === 2 ? 'clamp(22px, 6.5vw, 84px)' : '0px',
                opacity: doorStep === 2 ? 0.92 : 0,
                transitionDuration: doorStep === 2 ? '680ms' : '240ms',
                background:
                  'linear-gradient(180deg, rgba(251,191,36,0.16) 0%, rgba(245,158,11,0.52) 48%, rgba(180,83,9,0.22) 100%)',
                boxShadow:
                  doorStep === 2
                    ? '0 0 60px 18px rgba(245, 158, 11, 0.24), inset 0 0 24px rgba(255, 232, 170, 0.4)'
                    : 'none'
              }}
            />
            {/* Faint spill on the dark hallway floor when the door swings open */}
            <div
              aria-hidden="true"
              className="absolute bottom-[8%] left-1/2 -translate-x-1/2 h-[14%] rounded-full pointer-events-none transition-all ease-out"
              style={{
                width: doorStep === 2 ? '34%' : '0%',
                opacity: doorStep === 2 ? 0.5 : 0,
                transitionDuration: doorStep === 2 ? '680ms' : '240ms',
                background:
                  'radial-gradient(ellipse at center, rgba(245,158,11,0.34) 0%, rgba(245,158,11,0) 72%)'
              }}
            />
            {/* Atmospheric sound caption cues in the dark */}
            <div className="absolute inset-x-0 top-[44%] flex justify-center pointer-events-none px-4">
              {doorStep === 1 && (
                <span className="font-pixel text-xs sm:text-sm tracking-[0.14em] text-amber-200/75 animate-pulse">
                  * kulcszörgés *
                </span>
              )}
              {doorStep === 2 && (
                <span className="font-pixel text-xs sm:text-sm tracking-[0.14em] text-amber-200/85 animate-intro-pop">
                  * ajtó nyílik *
                </span>
              )}
              {doorStep === 3 && (
                <span className="font-pixel text-xs sm:text-sm tracking-[0.14em] text-slate-400/75">
                  * ajtó bezáródik *
                </span>
              )}
            </div>
          </div>
        )}

        {/* === NIGHT BUS PROGRESS DOTS === */}
        {isBus && (
          <>

            {/* Subtle top progress indicator for monologue steps */}
            <div
              aria-hidden="true"
              className="absolute top-3.5 left-4 z-[2050] pointer-events-none flex items-center gap-1.5"
            >
              {BEAT_ORDER.slice(0, 7).map((bId, idx) => (
                <span
                  key={bId}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === beatIndex
                      ? 'w-6 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                      : idx < beatIndex
                      ? 'w-2 bg-amber-400/55'
                      : 'w-2 bg-slate-600/60'
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {/* Exact same 6-layer Atmospheric Lighting Pipeline as OverworldMap (bedroom & bathroom) */}
        {!isBus && !isDoorway && (
          <>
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
              playerTargetRef={isArticulatedBedPose ? undefined : heroRef}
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
              playerTargetRef={isArticulatedBedPose ? undefined : heroRef}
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
              playerTargetRef={isArticulatedBedPose ? undefined : heroRef}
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
          </>
        )}

        {/* Brief dark fade transition between night bus and doorway */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-[#05070d] pointer-events-none z-[2200] transition-opacity duration-300 ${
            busFadeToBed ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Cinematic sleepy eyelid-blink transition from dark doorway to bedroom */}
        {sleepTransition !== 'idle' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-[2300] overflow-hidden"
          >
            {/* Top eyelid */}
            <div
              className={`absolute inset-x-0 top-0 h-[54%] bg-[#020408] shadow-[0_18px_40px_#020408] ${
                sleepTransition === 'closing'
                  ? 'animate-sleep-lid-close-top'
                  : 'animate-sleep-lid-open-top'
              }`}
              style={{ borderBottomLeftRadius: '50% 18px', borderBottomRightRadius: '50% 18px' }}
            />
            {/* Bottom eyelid */}
            <div
              className={`absolute inset-x-0 bottom-0 h-[54%] bg-[#020408] shadow-[0_-18px_40px_#020408] ${
                sleepTransition === 'closing'
                  ? 'animate-sleep-lid-close-bottom'
                  : 'animate-sleep-lid-open-bottom'
              }`}
              style={{ borderTopLeftRadius: '50% 18px', borderTopRightRadius: '50% 18px' }}
            />
            {/* Subtle sodium-amber bedroom light bloom as eyes open */}
            {sleepTransition === 'opening' && (
              <div
                className="absolute inset-0 animate-sleep-amber-pulse"
                style={{
                  background:
                    'radial-gradient(ellipse 68% 54% at 62% 38%, rgba(251,191,36,0.52) 0%, rgba(245,158,11,0.16) 46%, transparent 78%)'
                }}
              />
            )}
            {/* Floating pixel Zs drifting up while stumbling into bed */}
            {sleepTransition === 'closing' && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-pixel text-amber-200/85 text-xl tracking-widest animate-sleepy-z-drift">
                  Z
                </span>
                <span
                  className="font-pixel text-amber-100/75 text-base tracking-widest animate-sleepy-z-drift ml-3 mt-6"
                  style={{ animationDelay: '0.26s' }}
                >
                  z
                </span>
                <span
                  className="font-pixel text-slate-300/65 text-xs tracking-widest animate-sleepy-z-drift ml-2 mt-10"
                  style={{ animationDelay: '0.48s' }}
                >
                  z…
                </span>
              </div>
            )}
          </div>
        )}

        {/* === BEDROOM ELEMENTS === */}
        {!isBus && !isDoorway && !isBathroom && (
          <>
            {beat === 'bedroom_shout' && (() => {
              const visibleCount = Math.min(shoutStep, NIGHT_SHOUTS.length);
              const isPaused = shoutPhase === 'pause1' || shoutPhase === 'pause2';
              const isWave1 = shoutPhase === 'wave1';
              const isWave2 = shoutPhase === 'wave2';
              const isWave3 = shoutPhase === 'wave3';

              // Filter visible bubbles cleanly to the current wave so pauses go genuinely silent
              const waveFloor = isWave3 ? 7 : isWave2 ? 2 : 0;
              const maxSimultaneous = isWave3 ? 5 : isWave2 ? 3 : 2;
              const startIdx = Math.max(waveFloor, visibleCount - maxSimultaneous);
              const activeShouts = isPaused ? [] : NIGHT_SHOUTS.slice(startIdx, visibleCount);

              const latestIdx = Math.max(0, visibleCount - 1);
              const latestShout = NIGHT_SHOUTS[latestIdx];
              const isHighRage = isWave3 && visibleCount >= 14;

              // Curved drowsy eyelids reflecting sleepy peek -> shut -> grumpy peek -> shut -> WIDE OPEN!
              const lidOffsetPct =
                shoutPhase === 'pause1' || shoutPhase === 'pause2'
                  ? 12
                  : shoutPhase === 'wave1'
                  ? 52
                  : shoutPhase === 'wave2'
                  ? 66
                  : 104;
              const lidOpacity =
                shoutPhase === 'wave3'
                  ? 0
                  : shoutPhase === 'pause1' || shoutPhase === 'pause2'
                  ? 0.9
                  : 0.72;

              const heroReactLabel = isPaused
                ? shoutPhase === 'pause1'
                  ? 'Z z…'
                  : '…Z z'
                : isWave1
                ? shoutStep <= 1
                  ? 'Hm…?'
                  : '…kiabálnak?'
                : latestShout?.heroReact || '';

              return (
                <>
                  {/* Rhythmic animated eyelids peeking open/shut during the first two waves */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none z-[1320] overflow-hidden transition-opacity duration-300"
                    style={{ opacity: lidOpacity }}
                  >
                    <div
                      className="absolute inset-x-0 top-0 h-[56%] bg-[#020408] shadow-[0_24px_44px_#020408] transition-transform ease-in-out"
                      style={{
                        transform: `translateY(-${lidOffsetPct}%)`,
                        transitionDuration: isWave3 ? '180ms' : '520ms',
                        borderBottomLeftRadius: '50% 24px',
                        borderBottomRightRadius: '50% 24px'
                      }}
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 h-[56%] bg-[#020408] shadow-[0_-24px_44px_#020408] transition-transform ease-in-out"
                      style={{
                        transform: `translateY(${lidOffsetPct}%)`,
                        transitionDuration: isWave3 ? '180ms' : '520ms',
                        borderTopLeftRadius: '50% 24px',
                        borderTopRightRadius: '50% 24px'
                      }}
                    />
                    {isWave2 && (
                      <div
                        className="absolute inset-0 transition-opacity duration-300"
                        style={{
                          background:
                            'radial-gradient(ellipse 70% 50% at 50% 50%, rgba(245,158,11,0.16) 0%, transparent 72%)'
                        }}
                      />
                    )}
                  </div>

                  {/* Soft crimson jolt pulse when wave 3 erupts */}
                  {isWave3 && shoutStep === 8 && (
                    <div
                      key="wave3-wake-flash"
                      aria-hidden="true"
                      className="absolute inset-0 z-[1310] pointer-events-none bg-red-600/25 animate-sleep-amber-pulse"
                    />
                  )}

                  {/* Re-keyed subtle ripple wave on every active shout */}
                  {!isPaused && (
                    <>
                      <div
                        key={`ripple-a-${visibleCount}`}
                        className="absolute z-20 w-24 h-24 rounded-full border-2 border-amber-400/75 pointer-events-none animate-intro-ripple"
                        style={{ left: '66%', top: '30%' }}
                      />
                      <div
                        key={`ripple-b-${visibleCount}`}
                        className="absolute z-20 w-24 h-24 rounded-full border-2 border-red-400/80 pointer-events-none animate-intro-ripple"
                        style={{ left: '66%', top: '30%', animationDelay: '0.24s' }}
                      />
                    </>
                  )}

                  {/* Sliding window of overlapping shouts scoped to the active wave */}
                  {activeShouts.map((entry, offset) => {
                    const absoluteIdx = startIdx + offset;
                    const age = visibleCount - 1 - absoluteIdx; // 0 = newest
                    const toneCls =
                      entry.tone === 'crimson'
                        ? 'bg-red-700 text-amber-100 border-amber-300 font-bold'
                        : entry.tone === 'amber'
                        ? 'bg-[#f6f1e4] text-slate-900 border-amber-600'
                        : 'bg-[#f6f1e4] text-slate-900 border-red-700';
                    const opacity =
                      age === 0 ? 1 : age === 1 ? 0.92 : age === 2 ? 0.76 : age === 3 ? 0.56 : 0.38;
                    const scale = age === 0 ? 1.03 : age === 1 ? 0.98 : 0.94;

                    return (
                      <div
                        key={`shout-${absoluteIdx}`}
                        className="absolute pointer-events-none transition-opacity duration-200"
                        style={{
                          left: entry.left,
                          top: entry.top,
                          opacity,
                          transform: `rotate(${entry.rotate}) scale(${scale})`,
                          zIndex: 1350 + absoluteIdx
                        }}
                      >
                        <div
                          className={`px-2.5 py-1 border-2 font-pixel text-xs sm:text-sm shadow-lg whitespace-nowrap ${
                            age === 0 ? 'animate-intro-pop' : ''
                          } ${toneCls}`}
                        >
                          {entry.text}
                        </div>
                      </div>
                    );
                  })}

                  {/* Hero reaction right above the bed: sleepy Zzz -> grumpy squint -> enraged bolt-up */}
                  {heroReactLabel && (
                    <div
                      key={`hero-react-${shoutPhase}-${visibleCount}`}
                      className={`absolute z-[1390] px-2.5 py-1 border font-pixel shadow-xl whitespace-nowrap pointer-events-none ${
                        isPaused
                          ? 'bg-slate-900/80 text-amber-200/85 border-slate-600/80 text-xs sm:text-sm tracking-widest animate-intro-float'
                          : isHighRage
                          ? 'bg-red-600 text-amber-100 border-amber-200 text-sm sm:text-base font-bold animate-intro-pop'
                          : isWave3
                          ? 'bg-red-600 text-white border-amber-200 text-sm sm:text-base font-bold animate-intro-pop'
                          : isWave2
                          ? 'bg-amber-600 text-white border-amber-200 text-xs sm:text-sm animate-intro-pop'
                          : 'bg-slate-900/85 text-amber-100 border-amber-400/70 text-xs sm:text-sm animate-intro-pop'
                      }`}
                      style={{
                        left: '22%',
                        top: isWave3 ? '30%' : isWave2 ? '39%' : '44%'
                      }}
                    >
                      {heroReactLabel}
                    </div>
                  )}
                </>
              );
            })()}

            {/* Coins & cigarettes resting on the nightstand before pickup */}
            {beat === 'bedroom_gear' && gearWalkStep < 6 && (
              <div
                className="absolute z-[1340] flex items-center gap-0.5 pointer-events-none animate-pulse"
                style={{ left: '5.5%', top: '70.5%' }}
              >
                <BaitItemSprite itemId="apropenz" size={20} />
                <BaitItemSprite itemId="toltott_cigi" size={18} />
              </div>
            )}

            {beat === 'bedroom_gear' && gearWalkStep >= 6 && (
              <div
                className="absolute z-[1350] flex items-center gap-3 px-3 py-2 bg-slate-950/85 border border-amber-400/80 shadow-xl animate-intro-float pointer-events-none"
                style={{ left: '7.5%', bottom: '35%' }}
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
                style={{ left: '78.1%', top: '78%', transform: 'translateX(-50%)' }}
              >
                <div className="font-pixel text-sm px-2 py-1 bg-slate-950/85 border border-amber-400/80 text-amber-300 shadow-lg whitespace-nowrap animate-intro-float">
                  Fürdőszoba ▼
                </div>
              </div>
            )}

            {/* Hero: unified hip-hinged 128x128 short-hair silhouette in bed (sleep -> sit up -> struggle off bed!) */}
            {isArticulatedBedPose ? (
              <>
                {beat === 'bedroom_sleep' && (
                  <div
                    aria-hidden="true"
                    className="absolute pointer-events-none font-pixel text-amber-200/85 text-sm sm:text-base tracking-widest animate-intro-float"
                    style={{ left: '17%', top: '44%', zIndex: 35 }}
                  >
                    Z <span className="text-xs opacity-75">z</span>
                  </div>
                )}
                {beat === 'bedroom_gear' && gearWalkStep <= 2 && (
                  <div
                    aria-hidden="true"
                    className="absolute pointer-events-none font-pixel text-[11px] sm:text-xs px-2 py-1 bg-[#fffdf4] text-slate-900 border-2 border-slate-950 rounded-full shadow-md animate-intro-pop whitespace-nowrap"
                    style={{ left: '22%', top: gearWalkStep === 2 ? '48%' : '37%', zIndex: 35 }}
                  >
                    {gearWalkStep === 2 ? '„Hopp… majdnem!”' : '„Áhh, minek is kell…”'}
                  </div>
                )}
                {/* Unified silhouette filter on parent so torso & legs merge seamlessly with zero hip seam */}
                <div
                  ref={heroRef}
                  className="absolute pointer-events-none"
                  style={{
                    left: articulatedPose.left,
                    top: articulatedPose.top,
                    height: '49%',
                    aspectRatio: '1 / 1',
                    transform: 'translate(-50%, -62.5%)',
                    transition: articulatedPose.transition,
                    filter:
                      'brightness(0) saturate(0) drop-shadow(1px 0 0 rgba(245,176,79,0.64))',
                    zIndex: 30
                  }}
                >
                  {/* Flush rounded spine-to-hip bridge aligned with pelvis center (50%, 62%) and mattress edge */}
                  <div
                    aria-hidden="true"
                    className="absolute bg-black"
                    style={{
                      left: '41.2%',
                      top: '55.5%',
                      width: '17.5%',
                      height: '12.2%',
                      borderRadius:
                        articulatedPose.legsDeg < -20
                          ? '18% 28% 22% 48%'
                          : '45%',
                      opacity: articulatedPose.legsDeg < -20 ? 1 : 0.9,
                      transform:
                        articulatedPose.legsDeg < -20 && articulatedPose.torsoDeg < -45
                          ? 'rotate(-90deg)'
                          : 'none',
                      transformOrigin: '50% 53%'
                    }}
                  />
                  {/* Legs swing from lying flat (-90deg) down onto the rug (0deg); clip stray back-edge spike while seated */}
                  <div
                    className="absolute inset-0"
                    style={{
                      clipPath:
                        articulatedPose.legsDeg < -20
                          ? 'inset(60% 0% 0% 44%)'
                          : 'inset(59% 0% 0% 0%)',
                      transformOrigin: '50% 62%',
                      transform: `rotate(${articulatedPose.legsDeg}deg)`,
                      transition: articulatedPose.limbTransition
                    }}
                  >
                    <HeroCustomSprite
                      appearance={heroSpriteAppearance}
                      facing={articulatedPose.facing}
                      isMoving={false}
                      fullHeight
                      disableDropShadow
                      hideGroundShadow
                      applyWorldLighting={false}
                    />
                  </div>
                  {/* Upper body pivots cleanly around true spine/pelvis center (50%, 62%) overlapping into hip socket */}
                  <div
                    className="absolute inset-0"
                    style={{
                      clipPath:
                        bedArmPose?.kind === 'push_up'
                          ? 'inset(0% -30% 22% -30%)'
                          : bedArmPose?.kind === 'cover_ears'
                          ? 'inset(-12% -30% 35% -30%)'
                          : 'inset(0% 0% 35% 0%)',
                      transformOrigin: '50% 62%',
                      transform: `rotate(${articulatedPose.torsoDeg}deg)`,
                      transition: articulatedPose.limbTransition
                    }}
                  >
                    <HeroCustomSprite
                      appearance={heroSpriteAppearance}
                      facing={articulatedPose.facing}
                      isMoving={false}
                      fullHeight
                      disableDropShadow
                      hideGroundShadow
                      applyWorldLighting={false}
                      armPose={bedArmPose}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div
                ref={heroRef}
                className="absolute pointer-events-none flex items-end justify-center"
                style={{
                  left: bedroomHeroPlacement.left,
                  bottom: bedroomHeroPlacement.bottom,
                  height: '49%',
                  transform: 'translateX(-50%)',
                  transition: bedroomHeroPlacement.transition,
                  zIndex: 30
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[36%] h-[4.5%] rounded-full bg-black/50 blur-[2px]"
                />
                <HeroCustomSprite
                  appearance={heroSpriteAppearance}
                  facing={bedroomHeroPlacement.facing}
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
            {/* Clickable Live Mirror Reflection nestled flush inside the angled left wall mirror frame */}
            <button
              type="button"
              disabled={beat !== 'bathroom_mirror' && beat !== 'bathroom_noise'}
              onClick={() => {
                if (beat === 'bathroom_mirror' || beat === 'bathroom_noise') {
                  openMirrorCustomizer();
                }
              }}
              aria-label="Külső megváltoztatása a tükörnél"
              className={`group absolute z-30 overflow-hidden flex items-end justify-center transition-all ${
                beat === 'bathroom_mirror'
                  ? 'cursor-pointer animate-pulse'
                  : beat === 'bathroom_noise'
                  ? 'cursor-pointer'
                  : 'pointer-events-none'
              }`}
              style={{
                left: '13.52%',
                top: '36.46%',
                width: '4.51%',
                height: '17.71%',
                clipPath: 'polygon(0% 0%, 100% 7.4%, 100% 96.3%, 0% 100%)',
                filter:
                  beat === 'bathroom_mirror'
                    ? 'drop-shadow(0 0 14px rgba(251,191,36,0.75))'
                    : undefined,
                background:
                  'linear-gradient(155deg, rgba(255,214,135,0.16) 0%, rgba(15,23,42,0.52) 60%, rgba(30,41,59,0.76) 100%)'
              }}
            >
              <div className="w-[116%] shrink-0 aspect-square translate-y-[4%] pointer-events-none [&_canvas]:!w-full [&_canvas]:!h-full">
                <HeroMirrorPortrait
                  appearance={heroSpriteAppearance}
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
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <polygon
                  points="1,1 99,8.1 99,95.6 1,99"
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                  className={
                    beat === 'bathroom_mirror'
                      ? 'stroke-amber-300 stroke-[2.5]'
                      : beat === 'bathroom_noise'
                      ? 'stroke-amber-200/55 group-hover:stroke-amber-300 stroke-[1.5] transition-colors'
                      : 'stroke-amber-100/20 stroke-[1]'
                  }
                />
              </svg>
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

            {/* Bathtub interior clip plane — positioned cleanly inside open tub right of folded curtain */}
            <div
              className="absolute z-20 overflow-hidden"
              style={{
                left: '33.8%',
                width: '31.8%',
                top: '12%',
                bottom: '32.0%'
              }}
            >
              {curtainOpen &&
                tubStarterSlots.map((slot, slotIdx) => {
                  const sp = CREATURES[slot.id];
                  const isSelected = selectedStarter === slot.id;
                  const isRecruited = beat === 'bathroom_recruit' && isSelected;
                  const isUnpicked = beat === 'bathroom_recruit' && !isSelected;
                  const isSpeaking =
                    beat === 'bathroom_reveal' &&
                    ((revealDialogueStep === 1 && slot.id === STARTER_IDS[0]) ||
                      (revealDialogueStep === 2 && slot.id === STARTER_IDS[1]) ||
                      (revealDialogueStep === 4 && slot.id === STARTER_IDS[2]));
                  const isHighlighted =
                    (isChoosingStarter && isSelected) || isRecruited || isSpeaking;
                  const scattered = isUnpicked && unpickedExiting;

                  return (
                    <button
                      key={slot.id}
                      ref={(el) => {
                        if (el) starterTargetsRef.current[slot.id] = el;
                        else delete starterTargetsRef.current[slot.id];
                      }}
                      type="button"
                      disabled={!isChoosingStarter}
                      onClick={() => {
                        if (isChoosingStarter) {
                          handleInspectStarter(slot.id);
                        }
                      }}
                      className={`absolute flex flex-col items-center justify-end transition-all duration-700 ${
                        isChoosingStarter ? 'cursor-pointer' : 'cursor-default'
                      } ${
                        scattered
                          ? 'opacity-0 translate-y-12 scale-90 pointer-events-none'
                          : isUnpicked
                          ? 'opacity-80'
                          : 'opacity-100'
                      }`}
                      style={{
                        left: slot.leftPct,
                        bottom: '-16%',
                        height: '72%',
                        aspectRatio: '1 / 1',
                        zIndex: isHighlighted ? 30 : slotIdx === 1 ? 15 : 20,
                        transform: 'translateX(-50%)'
                      }}
                    >
                      <div
                        className={`h-full aspect-square transition-transform duration-200 [&_canvas]:!w-full [&_canvas]:!h-full ${
                          isHighlighted
                            ? 'scale-105'
                            : 'opacity-95 hover:opacity-100'
                        }`}
                      >
                        <DetailedStarterSprite
                          speciesId={sp.id}
                          size={256}
                          highlighted={isHighlighted}
                          animState={isRecruited || isSpeaking ? 'happy' : 'idle'}
                          rimTheme="panel"
                          gameMinutes={START_GAME_MINUTES}
                          season={DEFAULT_SEASON}
                          applyWorldLighting
                        />
                      </div>
                    </button>
                  );
                })}
            </div>

            {/* Floating name/reaction/sarcasm badges rendered ABOVE the shower curtain */}
            {curtainOpen &&
              tubStarterSlots.map((slot) => {
                const sp = CREATURES[slot.id];
                const isSelected = selectedStarter === slot.id;
                const isRecruited = beat === 'bathroom_recruit' && isSelected;
                const isUnpicked = beat === 'bathroom_recruit' && !isSelected;

                if (beat === 'bathroom_reveal') {
                  if (revealDialogueStep === 1 && !revealStartle) {
                    return (
                      <div
                        key={`nervous-${slot.id}`}
                        className="absolute z-[1350] pointer-events-none flex justify-center"
                        style={{
                          left: slot.stageLeftPct,
                          bottom: slot.id === STARTER_IDS[1] ? '57%' : '52%',
                          transform: 'translateX(-50%)'
                        }}
                      >
                        <span className="px-1.5 py-0.5 bg-[#f6f1e4] text-slate-900 border-2 border-slate-900 font-pixel text-[10px] sm:text-xs shadow-lg whitespace-nowrap animate-intro-pop">
                          {REVEAL_NERVOUS_BUBBLES[slot.id]}
                        </span>
                      </div>
                    );
                  }
                  return null;
                }

                if (isRecruited && !tossActive) {
                  return (
                    <div
                      key={`recruit-${slot.id}`}
                      className="absolute z-[1360] pointer-events-none flex justify-center"
                      style={{
                        left: slot.stageLeftPct,
                        bottom: '55%',
                        transform: 'translateX(-50%)'
                      }}
                    >
                      <span className="px-2 py-0.5 bg-[#f6f1e4] text-slate-900 border-2 border-amber-500 font-pixel text-[10px] sm:text-xs shadow-lg whitespace-nowrap animate-intro-pop">
                        {STARTER_REACTIONS[slot.id]?.bubble}
                      </span>
                    </div>
                  );
                }

                if (isUnpicked && !tossActive) {
                  const unpickedOrder = tubStarterSlots
                    .filter((s) => s.id !== selectedStarter)
                    .findIndex((s) => s.id === slot.id);
                  return (
                    <div
                      key={`sarcasm-${slot.id}`}
                      className={`absolute z-[1350] pointer-events-none flex justify-center transition-all duration-700 ${
                        unpickedExiting
                          ? 'opacity-0 translate-y-6 scale-90'
                          : 'opacity-100'
                      }`}
                      style={{
                        left: slot.stageLeftPct,
                        bottom: unpickedOrder === 0 ? '46%' : '64%',
                        transform: 'translateX(-50%)'
                      }}
                    >
                      <span className="px-2 py-0.5 bg-slate-900/95 text-rose-200 border border-rose-400/80 font-pixel text-[10px] sm:text-xs shadow-lg whitespace-nowrap animate-intro-pop">
                        {STARTER_SARCASM[slot.id]}
                      </span>
                    </div>
                  );
                }

                return null;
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
              {/* Retro Hungarian pleated opaque vinyl shower curtain */}
              <div
                className="w-full h-full border-x border-b border-slate-900/45 shadow-[0_14px_24px_rgba(0,0,0,0.55)]"
                style={{
                  backgroundImage: `
                    repeating-linear-gradient(
                      90deg,
                      rgb(218, 230, 222) 0%,
                      rgb(167, 194, 182) 7%,
                      rgb(118, 146, 136) 12%,
                      rgb(208, 222, 212) 17%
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
                appearance={heroSpriteAppearance}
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

            {/* Startled "!" burst badge right above the hero when pulling back the curtain */}
            {beat === 'bathroom_reveal' && revealDialogueStep === 0 && (
              <div
                className="absolute z-[1950] pointer-events-none flex flex-col items-center animate-intro-pop"
                style={{
                  left: bathroomHeroLeft,
                  bottom: '53.5%',
                  transform: 'translateX(-50%)'
                }}
              >
                <div
                  className="px-3 py-1 bg-rose-600 text-amber-100 border-[2.5px] border-slate-950 font-pixel text-lg sm:text-2xl leading-none"
                  style={{ boxShadow: '3px 3px 0 #0f172a' }}
                >
                  !
                </div>
              </div>
            )}

            {/* Dynamic Comic-Book Hero Thought Bubble hoisted above all lighting layers */}
            {thoughtBubble && !mirrorModalOpen && beat !== 'bathroom_mirror' && (
              <div
                className="absolute pointer-events-none z-[1950]"
                style={{
                  left: bathroomHeroLeft,
                  bottom: '53.5%',
                  transform: 'translateX(-50%)',
                  transition: bathroomHeroTransition
                }}
              >
                <ThoughtBubble
                  key={thoughtBubble.id}
                  text={thoughtBubble.text}
                  variant="thought"
                  tailDirection="bottom"
                  size="compact"
                  speedMs={24}
                  startDelayMs={160}
                />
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

          </>
        )}

        {/* Minimal Unobtrusive Top-Right Corner Controls (no header bar or separate frame!) */}
        {!mirrorModalOpen && !inspectedStarterId && (
          <div className="absolute top-3 right-3 z-[2050] flex items-center gap-2">
            {isBus ? (
              <button
                type="button"
                onClick={skipToBedroom}
                className="px-2.5 py-1 text-[11px] font-pixel text-amber-200 hover:text-white bg-slate-950/88 hover:bg-slate-900/95 border border-amber-400/45 transition-colors cursor-pointer whitespace-nowrap"
              >
                Szobába ▶
              </button>
            ) : beatIndex < BEAT_ORDER.indexOf('bathroom_enter') ? (
              <button
                type="button"
                onClick={skipToBathroom}
                className="px-2.5 py-1 text-[11px] font-pixel text-amber-200 hover:text-white bg-slate-950/88 hover:bg-slate-900/95 border border-amber-400/45 transition-colors cursor-pointer whitespace-nowrap"
              >
                Átugrás ▶
              </button>
            ) : null}
            <button
              type="button"
              onClick={onBackToTitle}
              className="px-2.5 py-1 text-[11px] font-pixel text-slate-300 hover:text-white bg-slate-950/88 hover:bg-slate-900/95 border border-slate-700/70 transition-colors cursor-pointer whitespace-nowrap"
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

        {/* Polished Starter Selection Showcase Menu */}
        {isChoosingStarter && !inspectedStarterId && (
          <div
            className="absolute inset-0 z-[1980] bg-slate-950/76 backdrop-blur-[2px] flex flex-col justify-between p-3 sm:p-6 overflow-y-auto animate-intro-pop"
            role="dialog"
            aria-modal="true"
            aria-label="Kezdő Csövimon kiválasztása"
          >
            {/* Header */}
            <div className="w-full max-w-5xl mx-auto flex flex-col items-center text-center pt-1 pb-3">
              <div className="text-[11px] font-medium text-amber-300/90 tracking-wide mb-1">
                Kezdő társ · Lv.5 · Egy választás
              </div>
              <h2 className="font-pixel text-3xl sm:text-4xl leading-none text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                Válassz első Csövimont
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xl">
                Hasonlítsd össze az alapértékeket, a típusokat és a kezdő mozdulatokat. A részletek gombra kattintva a fejlődési láncot is megnézheted.
              </p>
            </div>

            {/* 3 Elaborate Showcase Cards */}
            <div className="w-full max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 items-stretch my-auto">
              {STARTER_IDS.map((id, idx) => {
                const sp = CREATURES[id];
                const active = selectedStarter === id;
                const bs = getSpeciesBaseStats(sp);
                const bst = getTotalStats(bs);
                const moveIds = getStarterOrWildMovesAtLevel(sp, 5);
                const moves = moveIds
                  .map((mId) => MOVES[mId])
                  .filter((m): m is NonNullable<typeof m> => Boolean(m))
                  .slice(0, 4);
                const roleLabel =
                  idx === 0
                    ? 'Speciális tank · mérgező'
                    : idx === 1
                    ? 'Gyors támadó · lángoló'
                    : 'Fizikai/Spec. bástya · fröccsös';
                const statEntries = [
                  { label: 'HP', val: bs.hp },
                  { label: 'Tám', val: bs.atk },
                  { label: 'Véd', val: bs.def },
                  { label: 'SpT', val: bs.spAtk },
                  { label: 'SpV', val: bs.spDef },
                  { label: 'Seb', val: bs.spd }
                ];

                return (
                  <div
                    key={id}
                    onMouseEnter={() => setSelectedStarter(id)}
                    onClick={() => setSelectedStarter(id)}
                    className={`rounded-xl border transition-all duration-200 flex flex-col overflow-hidden cursor-pointer ${
                      active
                        ? 'bg-[#121a28]/96 border-amber-400 shadow-[0_18px_40px_rgba(0,0,0,0.65),0_0_0_1px_rgba(251,191,36,0.4)] md:-translate-y-1'
                        : 'bg-[#0b1019]/92 hover:bg-[#101724]/95 border-slate-700/80 hover:border-slate-500'
                    }`}
                  >
                    {/* Live Animated Sprite Spotlight */}
                    <div
                      className="relative h-36 sm:h-40 flex items-end justify-center overflow-hidden border-b border-slate-800/80"
                      style={{
                        background: active
                          ? 'radial-gradient(ellipse at 50% 68%, rgba(251,191,36,0.28) 0%, rgba(18,26,40,0.92) 68%)'
                          : 'radial-gradient(ellipse at 50% 68%, rgba(148,163,184,0.14) 0%, rgba(11,16,25,0.96) 72%)'
                      }}
                    >
                      <div className="mb-0.5 transition-transform duration-200">
                        <DetailedStarterSprite
                          speciesId={sp.id}
                          size={136}
                          highlighted={active}
                          animState={active ? 'happy' : 'idle'}
                        />
                      </div>
                      <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                        <span className="text-[11px] font-mono-num text-slate-300">
                          BST {bst}
                        </span>
                        <DualTypeBadges
                          primary={sp.type}
                          secondary={sp.secondaryType}
                          size="xs"
                        />
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-3.5 sm:p-4 flex-1 flex flex-col gap-2.5">
                      <div>
                        <h3 className="font-pixel text-2xl leading-none text-white">
                          {sp.name}
                        </h3>
                        <div className="text-xs text-amber-300 mt-1">
                          {sp.title}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {roleLabel}
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-snug line-clamp-3">
                        {sp.lore}
                      </p>

                      {/* 2x3 Visual Stat Bars */}
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-2 border-t border-slate-800/80">
                        {statEntries.map((st) => {
                          const pct = Math.min(100, Math.round((st.val / 75) * 100));
                          return (
                            <div key={st.label} className="flex items-center gap-1.5">
                              <span className="w-7 text-[11px] text-slate-400 shrink-0">
                                {st.label}
                              </span>
                              <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: getStatBarColor(st.val, 90)
                                  }}
                                />
                              </div>
                              <span className="w-6 text-right font-mono-num text-[11px] text-slate-100 shrink-0">
                                {st.val}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Starting Lv.5 Moves Preview */}
                      <div className="pt-2 border-t border-slate-800/80">
                        <div className="text-[11px] text-slate-400 mb-1.5">
                          Kezdő mozdulatok (Lv.5)
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {moves.map((m) => (
                            <div
                              key={m.id}
                              className="flex items-center justify-between gap-1 px-2 py-1 rounded-md bg-slate-900/90 border border-slate-800"
                            >
                              <span className="text-[11px] text-slate-200 truncate">
                                {m.name}
                              </span>
                              <TypeBadge type={m.type} size="xs" short />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="grid grid-cols-2 gap-2 pt-2.5 mt-auto">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleInspectStarter(id);
                          }}
                          className="px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-100 font-pixel text-sm border border-slate-600/80 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Részletek
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedStarter(id);
                            handleConfirmStarter(id);
                          }}
                          className={`px-3 py-2 rounded-lg font-pixel text-sm border transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200 font-bold'
                              : 'bg-amber-500/20 hover:bg-amber-400 text-amber-200 hover:text-slate-950 border-amber-400/50'
                          }`}
                        >
                          Választás
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Focus / Confirm Strip */}
            <div className="w-full max-w-5xl mx-auto pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-t border-slate-800/80 mt-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                <span>
                  Kijelölve:{' '}
                  <strong className="text-amber-300 font-pixel text-base font-normal">
                    {CREATURES[selectedStarter].name}
                  </strong>
                </span>
                <span className="text-slate-500 hidden sm:inline">·</span>
                <span className="text-slate-400 hidden sm:inline">
                  Nyilak: váltás · Enter: részletek
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleInspectStarter(selectedStarter)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 font-pixel text-sm border border-slate-600 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Adatlap megnyitása
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmStarter(selectedStarter)}
                  className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-pixel text-base font-bold border border-amber-100 shadow-[0_6px_20px_rgba(251,191,36,0.3)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Őt választom: {CREATURES[selectedStarter].name} ▶
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Head-Anchored Thought / Speech Bubble replacing the static bottom narration box */}
        {(() => {
          const isSceneAnimating =
            busFadeToBed ||
            sleepTransition !== 'idle' ||
            Boolean(bathZoneTransition) ||
            isHeroWalking ||
            tossActive ||
            (isDoorway && doorStep < 3) ||
            (beat === 'bedroom_shout' && !shoutsFinished) ||
            (beat === 'bedroom_gear' && gearWalkStep < 6) ||
            (beat === 'bedroom_to_bath' && bathDoorWalkStep < 2) ||
            beat === 'bathroom_enter' ||
            (beat === 'bathroom_noise' && noiseStep < 3) ||
            (beat === 'bathroom_reveal' && revealStartle);

          if (!activeCopy || mirrorModalOpen || isSceneAnimating || isChoosingStarter) return null;

          // Compute exact character head anchor & tail direction per beat
          let posStyle: React.CSSProperties = {
            left: '53.5%',
            top: '6%',
            width: 'min(43%, 560px)'
          };
          let tailDirection: 'bottom' | 'bottom-left' | 'bottom-right' | 'left' | 'right' | 'none' = 'bottom-left';
          let bubbleVariant: 'thought' | 'speech' = 'thought';
          let accentColor: 'ink' | 'amber' | 'rose' | 'emerald' = 'ink';

          if (isBus) {
            posStyle = {
              left: '48%',
              top: '5%',
              width: 'min(49%, 620px)'
            };
            tailDirection = 'bottom-left';
            bubbleVariant = 'thought';
            accentColor = 'ink';
          } else if (isDoorway) {
            posStyle = {
              left: '50%',
              top: '54%',
              width: 'min(74%, 520px)',
              transform: 'translateX(-50%)'
            };
            tailDirection = 'none';
            bubbleVariant = 'thought';
            accentColor = 'amber';
          } else if (beat === 'bedroom_sleep') {
            posStyle = {
              left: '11%',
              bottom: '49%',
              width: 'min(46%, 470px)'
            };
            tailDirection = 'bottom-left';
            bubbleVariant = 'thought';
          } else if (beat === 'bedroom_shout') {
            posStyle = {
              left: '19%',
              bottom: '57%',
              width: 'min(45%, 455px)'
            };
            tailDirection = 'bottom-left';
            bubbleVariant = 'thought';
            accentColor = 'rose';
          } else if (beat === 'bedroom_gear') {
            posStyle = {
              left: '11%',
              bottom: '56%',
              width: 'min(47%, 480px)'
            };
            tailDirection = 'bottom-left';
            bubbleVariant = 'thought';
            accentColor = 'amber';
          } else if (beat === 'bedroom_to_bath') {
            posStyle = {
              right: '8%',
              bottom: '55%',
              width: 'min(45%, 470px)'
            };
            tailDirection = 'bottom-right';
            bubbleVariant = 'thought';
          } else if (beat === 'bathroom_mirror') {
            posStyle = {
              left: '16%',
              bottom: '55%',
              width: 'min(42%, 440px)'
            };
            tailDirection = 'bottom-left';
            bubbleVariant = 'thought';
            accentColor = 'amber';
          } else if (beat === 'bathroom_noise') {
            posStyle = {
              left: '15%',
              bottom: '55%',
              width: 'min(44%, 460px)'
            };
            tailDirection = 'bottom-left';
            bubbleVariant = 'thought';
          } else if (beat === 'bathroom_reveal') {
            if (revealDialogueStep === 1) {
              posStyle = {
                left: '26%',
                bottom: '61%',
                width: 'min(42%, 440px)'
              };
              tailDirection = 'bottom';
              bubbleVariant = 'speech';
              accentColor = 'emerald';
            } else if (revealDialogueStep === 2) {
              posStyle = {
                left: '33%',
                bottom: '61%',
                width: 'min(42%, 440px)'
              };
              tailDirection = 'bottom';
              bubbleVariant = 'speech';
              accentColor = 'amber';
            } else if (revealDialogueStep === 4) {
              posStyle = {
                left: '42%',
                bottom: '61%',
                width: 'min(42%, 440px)'
              };
              tailDirection = 'bottom';
              bubbleVariant = 'speech';
              accentColor = 'rose';
            } else if (revealDialogueStep === 5) {
              posStyle = {
                left: '14%',
                bottom: '55%',
                width: 'min(44%, 460px)'
              };
              tailDirection = 'bottom-left';
              bubbleVariant = 'thought';
              accentColor = 'ink';
            } else {
              posStyle = {
                left: '14%',
                bottom: '55%',
                width: 'min(44%, 460px)'
              };
              tailDirection = 'bottom-left';
              bubbleVariant = 'speech';
              accentColor = 'ink';
            }
          } else if (beat === 'bathroom_recruit') {
            const slotIdx = Math.max(0, STARTER_IDS.indexOf(selectedStarter as (typeof STARTER_IDS)[number]));
            posStyle = {
              left: slotIdx === 0 ? '24%' : slotIdx === 1 ? '33%' : '42%',
              bottom: '61%',
              width: 'min(46%, 480px)'
            };
            tailDirection = 'bottom';
            bubbleVariant = 'speech';
            accentColor = 'emerald';
          }

          const hasBusForm =
            beat === 'bus_birth' ||
            beat === 'bus_kindergarten' ||
            beat === 'bus_rival' ||
            beat === 'bus_school' ||
            beat === 'bus_career_check' ||
            beat === 'bus_career_detail';

          const bubbleKey =
            beat === 'bathroom_reveal'
              ? `${beat}-${revealDialogueStep}`
              : `${beat}-${backstory.worksInField ? 'in' : 'out'}`;

          return (
            <div
              className="absolute z-[2000] pointer-events-auto max-sm:!left-2.5 max-sm:!right-2.5 max-sm:!w-auto max-sm:!transform-none"
              style={posStyle}
            >
              <ThoughtBubble
                key={bubbleKey}
                text={activeCopy.text}
                variant={bubbleVariant}
                tailDirection={tailDirection}
                size="narration"
                speakerLabel={activeCopy.speaker}
                contextLabel={activeCopy.role}
                accentColor={accentColor}
                speedMs={isBus ? 15 : 18}
                startDelayMs={bubbleVariant === 'thought' ? 210 : 120}
                interactive={!hasBusForm}
                skipRef={activeBubbleSkipRef}
                onClick={
                  hasBusForm
                    ? undefined
                    : beat === 'bathroom_mirror'
                    ? openMirrorCustomizer
                    : beat === 'bathroom_noise'
                    ? handleOpenCurtain
                    : advanceBeat
                }
              >
                {/* Interactive Bus Monologue Prompts */}
                {beat === 'bus_birth' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitCurrentBusStepAndAdvance();
                    }}
                    className="flex flex-col sm:flex-row sm:items-center gap-2"
                  >
                    <label
                      htmlFor="intro-birth"
                      className="text-xs font-semibold text-slate-700 shrink-0"
                    >
                      Mikor születtél?
                    </label>
                    <BirthYearPicker
                      id="intro-birth"
                      value={birthInput}
                      onChange={setBirthInput}
                      autoFocus
                    />
                    <button
                      type="submit"
                      data-bubble-action="true"
                      className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer rounded-md"
                    >
                      Tovább ▶
                    </button>
                  </form>
                )}

                {beat === 'bus_kindergarten' && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Fiú vagy lány vagy?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-bubble-action="true"
                        onClick={() => handleChooseGender('fiú')}
                        className={`px-4 py-1.5 font-pixel text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer rounded-md ${
                          backstory.gender === 'fiú'
                            ? 'bg-sky-700 text-white border-slate-900'
                            : 'bg-white hover:bg-sky-50 text-slate-900 border-slate-500'
                        }`}
                      >
                        Fiú
                      </button>
                      <button
                        type="button"
                        data-bubble-action="true"
                        onClick={() => handleChooseGender('lány')}
                        className={`px-4 py-1.5 font-pixel text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer rounded-md ${
                          backstory.gender === 'lány'
                            ? 'bg-rose-700 text-white border-slate-900'
                            : 'bg-white hover:bg-rose-50 text-slate-900 border-slate-500'
                        }`}
                      >
                        Lány
                      </button>
                    </div>
                  </div>
                )}

                {beat === 'bus_rival' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitCurrentBusStepAndAdvance();
                    }}
                    className="flex flex-col sm:flex-row sm:items-center gap-2"
                  >
                    <label
                      htmlFor="intro-rival"
                      className="text-xs font-semibold text-slate-700 shrink-0"
                    >
                      Riválisod neve:
                    </label>
                    <input
                      id="intro-rival"
                      type="text"
                      value={rivalInput}
                      onChange={(e) => setRivalInput(e.target.value)}
                      placeholder="pl. Bence, Tomi, Anna…"
                      autoFocus
                      className="flex-1 min-w-0 px-2.5 py-1.5 bg-white border-2 border-slate-400 focus:border-amber-600 focus:outline-none text-sm text-slate-900 font-medium rounded-md"
                    />
                    <button
                      type="submit"
                      data-bubble-action="true"
                      className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer rounded-md"
                    >
                      Tovább ▶
                    </button>
                  </form>
                )}

                {beat === 'bus_school' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitCurrentBusStepAndAdvance();
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-end"
                  >
                    <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-700">
                      Milyen iskolába jártál?
                      <input
                        type="text"
                        value={schoolInput}
                        onChange={(e) => setSchoolInput(e.target.value)}
                        placeholder="pl. Kandó Technikum"
                        autoFocus
                        className="px-2.5 py-1.5 bg-white border-2 border-slate-400 focus:border-amber-600 focus:outline-none text-sm text-slate-900 font-medium rounded-md"
                      />
                    </label>
                    <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-700">
                      Mit tanultál?
                      <input
                        type="text"
                        value={professionInput}
                        onChange={(e) => setProfessionInput(e.target.value)}
                        placeholder="pl. villanyszerelő…"
                        className="px-2.5 py-1.5 bg-white border-2 border-slate-400 focus:border-amber-600 focus:outline-none text-sm text-slate-900 font-medium rounded-md"
                      />
                    </label>
                    <div className="sm:col-span-2 flex justify-end">
                      <button
                        type="submit"
                        data-bubble-action="true"
                        className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer rounded-md"
                      >
                        Tovább ▶
                      </button>
                    </div>
                  </form>
                )}

                {beat === 'bus_career_check' && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Szakmában helyezkedtél el?
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-bubble-action="true"
                        onClick={() => handleChooseCareerMatch(true)}
                        className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-pixel text-xs sm:text-sm font-bold border-2 border-slate-900 transition-colors cursor-pointer rounded-md"
                      >
                        Igen, a szakmámban
                      </button>
                      <button
                        type="button"
                        data-bubble-action="true"
                        onClick={() => handleChooseCareerMatch(false)}
                        className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs sm:text-sm font-bold border-2 border-slate-900 transition-colors cursor-pointer rounded-md"
                      >
                        Nem, máshol dolgozom
                      </button>
                    </div>
                  </div>
                )}

                {beat === 'bus_career_detail' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitCurrentBusStepAndAdvance();
                    }}
                    className={`grid grid-cols-1 gap-2 items-end ${
                      backstory.worksInField ? 'sm:grid-cols-[1fr_auto]' : 'sm:grid-cols-2'
                    }`}
                  >
                    <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-700">
                      {backstory.worksInField
                        ? 'Munkahelyed neve:'
                        : 'Milyen cégnél dolgozol?'}
                      <input
                        type="text"
                        value={workplaceInput}
                        onChange={(e) => setWorkplaceInput(e.target.value)}
                        placeholder={
                          backstory.worksInField
                            ? 'pl. Fővárosi Művek Zrt.'
                            : 'pl. GyorsLogisztika Kft.'
                        }
                        autoFocus
                        className="px-2.5 py-1.5 bg-white border-2 border-slate-400 focus:border-amber-600 focus:outline-none text-sm text-slate-900 font-medium rounded-md"
                      />
                    </label>
                    {!backstory.worksInField && (
                      <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-700">
                        Milyen pozícióban?
                        <input
                          type="text"
                          value={positionInput}
                          onChange={(e) => setPositionInput(e.target.value)}
                          placeholder="pl. raktáros, ügyfélszolgálat…"
                          className="px-2.5 py-1.5 bg-white border-2 border-slate-400 focus:border-amber-600 focus:outline-none text-sm text-slate-900 font-medium rounded-md"
                        />
                      </label>
                    )}
                    <div className={!backstory.worksInField ? 'sm:col-span-2 flex justify-end' : 'flex justify-end'}>
                      <button
                        type="submit"
                        data-bubble-action="true"
                        className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer h-[38px] rounded-md"
                      >
                        Tovább ▶
                      </button>
                    </div>
                  </form>
                )}

                {!hasBusForm && (
                  <div className="flex justify-end">
                    {beat === 'bus_outro' ? (
                      <button
                        type="button"
                        data-bubble-action="true"
                        onClick={commitCurrentBusStepAndAdvance}
                        className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs sm:text-sm font-bold border border-slate-900 transition-colors whitespace-nowrap cursor-pointer rounded-md"
                      >
                        Hazáig a panelhez ▶
                      </button>
                    ) : beat === 'doorway_dark' ? (
                      <button
                        type="button"
                        data-bubble-action="true"
                        onClick={advanceBeat}
                        className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer rounded-md"
                      >
                        Ágyba ▶
                      </button>
                    ) : beat === 'bathroom_mirror' ? (
                      <button
                        type="button"
                        data-bubble-action="true"
                        onClick={openMirrorCustomizer}
                        className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs sm:text-sm font-bold border border-slate-900 transition-colors whitespace-nowrap cursor-pointer rounded-md"
                      >
                        Tükörbe nézek ▶
                      </button>
                    ) : beat === 'bathroom_noise' ? (
                      <button
                        type="button"
                        data-bubble-action="true"
                        onClick={handleOpenCurtain}
                        className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs sm:text-sm font-bold border border-slate-900 transition-colors whitespace-nowrap cursor-pointer rounded-md"
                      >
                        Zuhanyfüggöny elhúzása ▶
                      </button>
                    ) : beat === 'bathroom_reveal' ? (
                      <button
                        type="button"
                        data-bubble-action="true"
                        onClick={advanceBeat}
                        className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer rounded-md"
                      >
                        Tovább ▶
                      </button>
                    ) : beat === 'bathroom_recruit' ? (
                      <button
                        type="button"
                        data-bubble-action="true"
                        onClick={() => {
                          onComplete(
                            selectedStarter,
                            cleanAppearance(appearance),
                            cleanBackstory(backstory)
                          );
                        }}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-pixel text-xs sm:text-sm font-bold border border-slate-900 transition-colors whitespace-nowrap cursor-pointer rounded-md"
                      >
                        Indulás! ▶
                      </button>
                    ) : (
                      <button
                        type="button"
                        data-bubble-action="true"
                        onClick={advanceBeat}
                        className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer rounded-md"
                      >
                        Tovább ▶
                      </button>
                    )}
                  </div>
                )}
              </ThoughtBubble>
            </div>
          );
        })()}

        {/* Detailed Starter Inspection & Confirmation Modal */}
        {isChoosingStarter && inspectedStarterId && (
          <StarterInspectModal
            speciesId={inspectedStarterId}
            onClose={() => {
              soundFx.playSelect();
              setInspectedStarterId(null);
            }}
            onSelectOther={(id) => {
              soundFx.playSelect();
              setSelectedStarter(id);
              setInspectedStarterId(id);
            }}
            onConfirm={handleConfirmStarter}
          />
        )}

        {/* Enlarged Side-by-Side Bathroom Mirror Customizer Modal */}
        {mirrorModalOpen && (
          <MirrorCustomizerModal
            appearance={appearance}
            gender={backstory.gender}
            onChange={setAppearance}
            onClose={closeMirrorCustomizer}
            title="Fürdőszobai Tükör · Megjelenés és Név"
            confirmLabel="Kész vagyok ▶"
          />
        )}
        {/* Retro 16-bit room transition overlay when stepping from bedroom into bathroom */}
        {bathZoneTransition && (
          <ZoneTransitionOverlay
            phase={bathZoneTransition}
            targetZone="bathroom"
            isCached={true}
          />
        )}
      </div>
    </div>
  );
};
