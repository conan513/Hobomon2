import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CREATURES, STARTER_IDS } from '../data/creatures';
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
import { BaitItemSprite } from './PixelSprites';
import { DualTypeBadges } from './TypeBadge';

interface IntroStorySceneProps {
  initialAppearance?: PlayerAppearance;
  initialBackstory?: PlayerBackstory;
  onComplete: (
    starterSpeciesId: string,
    appearance: PlayerAppearance,
    backstory: PlayerBackstory
  ) => void;
  onBackToTitle: () => void;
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

export const IntroStoryScene: React.FC<IntroStorySceneProps> = ({
  initialAppearance,
  initialBackstory,
  onComplete,
  onBackToTitle
}) => {
  const [beatIndex, setBeatIndex] = useState<number>(0);
  const [appearance, setAppearance] = useState<PlayerAppearance>(
    initialAppearance || DEFAULT_PLAYER_APPEARANCE
  );
  const [backstory, setBackstory] = useState<PlayerBackstory>(
    initialBackstory || DEFAULT_PLAYER_BACKSTORY
  );
  const [birthInput, setBirthInput] = useState<string>(
    initialBackstory?.birthYear || ''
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
  const [shoutStep, setShoutStep] = useState<number>(0);
  const [noiseStep, setNoiseStep] = useState<number>(0);
  const [tossActive, setTossActive] = useState<boolean>(false);
  const [isHeroWalking, setIsHeroWalking] = useState<boolean>(false);
  const [gearWalkStep, setGearWalkStep] = useState<number>(0);
  const [bathDoorWalkStep, setBathDoorWalkStep] = useState<number>(0);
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
      setShoutStep(1);
      timersRef.current.push(
        window.setTimeout(() => {
          setShoutStep(2);
        }, 650),
        window.setTimeout(() => {
          setShoutStep(3);
        }, 1400)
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
          showThought(BATHROOM_THOUGHTS[0]);
        }, 220),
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
        }, 3250),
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
    } else if (beat === 'bathroom_reveal') {
      setThoughtBubble(null);
      triggerBurst(0.49, 0.54, '#e0f2fe');
      timersRef.current.push(
        window.setTimeout(() => triggerBurst(0.49, 0.46, '#fde047'), 280)
      );
    } else if (beat === 'bathroom_recruit') {
      setThoughtBubble(null);
      setTossActive(true);
      const targetX =
        selectedStarter === STARTER_IDS[0]
          ? 0.391
          : selectedStarter === STARTER_IDS[1]
          ? 0.487
          : 0.584;
      timersRef.current.push(
        window.setTimeout(() => {
          setTossActive(false);
          triggerBurst(targetX, 0.54, '#fde047');
        }, 680)
      );
    }
    return clearTimers;
  }, [beat, selectedStarter, hasRevealedSelf]);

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
    birthYear: bs.birthYear.trim() || DEFAULT_PLAYER_BACKSTORY.birthYear,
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

  const commitCurrentBusStepAndAdvance = () => {
    if (beat === 'bus_birth') {
      const val = birthInput.trim() || DEFAULT_PLAYER_BACKSTORY.birthYear;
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
    if (beat === 'bathroom_reveal') return;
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
    if (beat === 'bathroom_enter') {
      clearTimers();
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
    setBeatIndex(BEAT_ORDER.indexOf('bathroom_reveal'));
  };

  const handlePickStarter = () => {
    setBeatIndex(BEAT_ORDER.indexOf('bathroom_recruit'));
  };

  const skipToBedroom = () => {
    clearTimers();
    setBackstory((prev) => cleanBackstory({
      ...prev,
      birthYear: birthInput.trim() || prev.birthYear,
      rivalName: rivalInput.trim() || prev.rivalName,
      schoolName: schoolInput.trim() || prev.schoolName,
      profession: professionInput.trim() || prev.profession,
      workplaceName: workplaceInput.trim() || prev.workplaceName,
      jobPosition: positionInput.trim() || prev.jobPosition
    }));
    transitionFromBusToBedroom();
  };

  const skipToBathroom = () => {
    clearTimers();
    setBeatIndex(BEAT_ORDER.indexOf('bathroom_enter'));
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
  }, [isBathroom, beat, gearWalkStep, curtainOpen, selectedStarter]);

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
      return {
        left: '27.5%',
        top: '66.5%',
        legsDeg: -90,
        torsoDeg: 2,
        facing: 'right' as const,
        transition: 'left 340ms ease-out, top 340ms ease-out',
        limbTransition: 'transform 340ms cubic-bezier(0.22, 1.32, 0.36, 1)'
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

  const safeBirth = backstory.birthYear.trim() || DEFAULT_PLAYER_BACKSTORY.birthYear;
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
      role: 'Éjjeliszekrény',
      text: 'Odabotorkálsz az éjjeliszekrényhez, és felkapod az aprópénzt meg pár szál töltött cigit. Egyedül nem bírsz minddel: előbb magad mellé kell állítanod valakit!'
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
                className="absolute -inset-y-8 w-[18%] mix-blend-screen animate-bus-lamp-sweep"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(251,191,36,0.11) 45%, rgba(245,158,11,0.16) 55%, transparent 100%)'
                }}
              />
              <div
                className="absolute -inset-y-8 w-[11%] mix-blend-screen animate-bus-lamp-sweep"
                style={{
                  animationDelay: '-2.3s',
                  animationDuration: '3.9s',
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,214,120,0.09) 50%, transparent 100%)'
                }}
              />
            </div>

            {/* Subtle flickering warm ceiling strip wash */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[34%] pointer-events-none z-[14] mix-blend-screen animate-bus-ceiling-flicker"
              style={{
                background:
                  'radial-gradient(ellipse 62% 75% at 50% 0%, rgba(255,220,160,0.38) 0%, transparent 72%)'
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

            {/* Hero standing silhouette inside the bus aisle facing the foreground grab pole */}
            <div
              className="absolute pointer-events-none flex items-end justify-center z-[26]"
              style={{
                left: '48.2%',
                bottom: '10%',
                height: '62%',
                transform: 'translateX(-50%)',
                filter:
                  'brightness(0) saturate(0) drop-shadow(1.5px 0 0 rgba(245,176,79,0.52)) drop-shadow(-1.5px 0 0 rgba(125,180,255,0.22)) drop-shadow(0 -1px 0 rgba(245,176,79,0.28))'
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
              />
            </div>

            {/* Reaching silhouette arm, wrist & curled fingers locked pixel-for-pixel around the vertical grab pole (x=561..578) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1376 768"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-[28]"
            >
              {/* Warm amber sodium rim-light along upper arm & forearm */}
              <path
                d="M 642 421 L 606 435 L 579 386"
                fill="none"
                stroke="rgba(245,176,79,0.64)"
                strokeWidth="22"
                strokeLinecap="round"
                strokeLinejoin="round"
                transform="translate(0,-1.5)"
              />
              {/* Main solid silhouette upper arm -> bent elbow -> forearm */}
              <path
                d="M 642 421 L 606 435 L 579 386"
                fill="none"
                stroke="#050507"
                strokeWidth="20"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Faint cool aisle backlight along underside of sleeve */}
              <path
                d="M 636 430 L 604 443 L 580 395"
                fill="none"
                stroke="rgba(125,180,255,0.22)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Wrist & palm hugging the right side of the steel pole */}
              <rect x="572" y="374" width="14" height="25" rx="5" fill="#050507" />
              {/* Subtle thumb knuckle along upper-right edge */}
              <rect
                x="575"
                y="369"
                width="9"
                height="6"
                rx="3"
                fill="#050507"
                stroke="rgba(245,176,79,0.48)"
                strokeWidth="0.9"
              />
              {/* Four curled fingers wrapping across the FRONT of the steel pole (x=561..578) */}
              <rect
                x="559"
                y="374"
                width="20"
                height="5.2"
                rx="2.6"
                fill="#050507"
                stroke="rgba(245,176,79,0.58)"
                strokeWidth="0.9"
              />
              <rect
                x="558"
                y="380.2"
                width="21"
                height="5.2"
                rx="2.6"
                fill="#050507"
                stroke="rgba(245,176,79,0.5)"
                strokeWidth="0.8"
              />
              <rect
                x="558"
                y="386.4"
                width="21"
                height="5.2"
                rx="2.6"
                fill="#050507"
                stroke="rgba(245,176,79,0.42)"
                strokeWidth="0.7"
              />
              <rect
                x="559"
                y="392.6"
                width="19"
                height="5"
                rx="2.5"
                fill="#050507"
                stroke="rgba(245,176,79,0.34)"
                strokeWidth="0.6"
              />
            </svg>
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
              className="absolute top-3.5 left-4 z-[2050] flex items-center gap-1.5"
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
                className="absolute inset-0 animate-sleep-amber-pulse mix-blend-screen"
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
                    style={{ left: '26.5%', top: '34%' }}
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
                      'brightness(0) saturate(0) drop-shadow(1px 0 0 rgba(245,176,79,0.68)) drop-shadow(-1px 0 0 rgba(148,197,255,0.22)) drop-shadow(0 -1px 0 rgba(245,176,79,0.32))',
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
                    />
                  </div>
                  {/* Upper body pivots cleanly around true spine/pelvis center (50%, 62%) overlapping into hip socket */}
                  <div
                    className="absolute inset-0"
                    style={{
                      clipPath: 'inset(0% 0% 35% 0%)',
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
            {isBus ? (
              <button
                type="button"
                onClick={skipToBedroom}
                className="px-2.5 py-1 text-[11px] font-pixel text-amber-200 hover:text-white bg-slate-950/60 hover:bg-slate-900/85 border border-amber-400/45 backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Szobába ▶
              </button>
            ) : beatIndex < BEAT_ORDER.indexOf('bathroom_enter') ? (
              <button
                type="button"
                onClick={skipToBathroom}
                className="px-2.5 py-1 text-[11px] font-pixel text-amber-200 hover:text-white bg-slate-950/60 hover:bg-slate-900/85 border border-amber-400/45 backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Átugrás ▶
              </button>
            ) : null}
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
        {activeCopy && !mirrorModalOpen && sleepTransition === 'idle' && (!isDoorway || doorStep >= 3) && (
          <div className="absolute bottom-3 left-3 sm:left-8 right-3 sm:right-8 z-[2000] bg-[#f6f1e4]/96 text-slate-900 border-2 border-amber-400 p-3.5 sm:p-4 shadow-2xl backdrop-blur-sm">
            <div className="flex items-baseline justify-between gap-2 mb-1">
              <span className="font-pixel text-sm sm:text-base font-bold text-red-800">
                {activeCopy.speaker}
              </span>
              <span className="text-xs text-slate-600">{activeCopy.role}</span>
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-sm sm:text-base font-medium leading-relaxed">
                {activeCopy.text}
              </p>

              {/* Interactive Bus Monologue Prompts */}
              {beat === 'bus_birth' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    commitCurrentBusStepAndAdvance();
                  }}
                  className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1 border-t border-slate-300/80"
                >
                  <label
                    htmlFor="intro-birth"
                    className="text-xs font-semibold text-slate-700 shrink-0"
                  >
                    Mikor születtél?
                  </label>
                  <input
                    id="intro-birth"
                    type="text"
                    value={birthInput}
                    onChange={(e) => setBirthInput(e.target.value)}
                    placeholder="pl. 1998 vagy 1998. 05. 12."
                    autoFocus
                    className="flex-1 px-3 py-1.5 bg-white border-2 border-slate-400 focus:border-amber-600 focus:outline-none text-sm text-slate-900 font-medium"
                  />
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Tovább ▶
                  </button>
                </form>
              )}

              {beat === 'bus_kindergarten' && (
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-slate-300/80">
                  <span className="text-xs font-semibold text-slate-700">
                    Fiú vagy lány vagy?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleChooseGender('fiú')}
                      className={`px-5 py-1.5 font-pixel text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
                        backstory.gender === 'fiú'
                          ? 'bg-sky-700 text-white border-slate-900'
                          : 'bg-white hover:bg-sky-50 text-slate-900 border-slate-500'
                      }`}
                    >
                      Fiú
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChooseGender('lány')}
                      className={`px-5 py-1.5 font-pixel text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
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
                  className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1 border-t border-slate-300/80"
                >
                  <label
                    htmlFor="intro-rival"
                    className="text-xs font-semibold text-slate-700 shrink-0"
                  >
                    Mi volt a barátod / riválisod neve?
                  </label>
                  <input
                    id="intro-rival"
                    type="text"
                    value={rivalInput}
                    onChange={(e) => setRivalInput(e.target.value)}
                    placeholder="pl. Bence, Tomi, Anna…"
                    autoFocus
                    className="flex-1 px-3 py-1.5 bg-white border-2 border-slate-400 focus:border-amber-600 focus:outline-none text-sm text-slate-900 font-medium"
                  />
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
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
                  className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 pt-1 border-t border-slate-300/80 items-end"
                >
                  <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-700">
                    Milyen iskolába jártál?
                    <input
                      type="text"
                      value={schoolInput}
                      onChange={(e) => setSchoolInput(e.target.value)}
                      placeholder="pl. Kandó Technikum"
                      autoFocus
                      className="px-2.5 py-1.5 bg-white border-2 border-slate-400 focus:border-amber-600 focus:outline-none text-sm text-slate-900 font-medium"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-700">
                    Mit tanultál?
                    <input
                      type="text"
                      value={professionInput}
                      onChange={(e) => setProfessionInput(e.target.value)}
                      placeholder="pl. villanyszerelő, informatikus…"
                      className="px-2.5 py-1.5 bg-white border-2 border-slate-400 focus:border-amber-600 focus:outline-none text-sm text-slate-900 font-medium"
                    />
                  </label>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer h-[38px]"
                  >
                    Tovább ▶
                  </button>
                </form>
              )}

              {beat === 'bus_career_check' && (
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-slate-300/80">
                  <span className="text-xs font-semibold text-slate-700">
                    Sikerült a szakmában elhelyezkedni?
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleChooseCareerMatch(true)}
                      className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-pixel text-xs sm:text-sm font-bold border-2 border-slate-900 transition-colors cursor-pointer"
                    >
                      Igen, a szakmámban
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChooseCareerMatch(false)}
                      className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs sm:text-sm font-bold border-2 border-slate-900 transition-colors cursor-pointer"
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
                  className={`grid grid-cols-1 gap-2 pt-1 border-t border-slate-300/80 items-end ${
                    backstory.worksInField
                      ? 'sm:grid-cols-[1fr_auto]'
                      : 'sm:grid-cols-[1fr_1fr_auto]'
                  }`}
                >
                  <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-700">
                    {backstory.worksInField
                      ? 'Mi a munkahelyed neve?'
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
                      className="px-2.5 py-1.5 bg-white border-2 border-slate-400 focus:border-amber-600 focus:outline-none text-sm text-slate-900 font-medium"
                    />
                  </label>
                  {!backstory.worksInField && (
                    <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-700">
                      Milyen pozícióban?
                      <input
                        type="text"
                        value={positionInput}
                        onChange={(e) => setPositionInput(e.target.value)}
                        placeholder="pl. raktáros, ügyfélszolgálatos…"
                        className="px-2.5 py-1.5 bg-white border-2 border-slate-400 focus:border-amber-600 focus:outline-none text-sm text-slate-900 font-medium"
                      />
                    </label>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer h-[38px]"
                  >
                    Tovább ▶
                  </button>
                </form>
              )}

              {beat !== 'bus_birth' &&
                beat !== 'bus_kindergarten' &&
                beat !== 'bus_rival' &&
                beat !== 'bus_school' &&
                beat !== 'bus_career_check' &&
                beat !== 'bus_career_detail' && (
                  <div className="flex justify-end">
                    {beat === 'bus_outro' ? (
                      <button
                        type="button"
                        onClick={commitCurrentBusStepAndAdvance}
                        className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs sm:text-sm font-bold border border-slate-900 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Hazáig a panelhez ▶
                      </button>
                    ) : beat === 'doorway_dark' ? (
                      <button
                        type="button"
                        onClick={advanceBeat}
                        className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Ágyba ▶
                      </button>
                    ) : beat === 'bathroom_mirror' ? (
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
                          onComplete(
                            selectedStarter,
                            cleanAppearance(appearance),
                            cleanBackstory(backstory)
                          );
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
                )}
            </div>
          </div>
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
      </div>
    </div>
  );
};
