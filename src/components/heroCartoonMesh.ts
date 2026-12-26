import { FaceArchetypeId, PlayerAppearance } from '../types/game';
import {
  DEFAULT_SEASON,
  START_GAME_MINUTES,
  SeasonId,
  getTimeOfDayLighting
} from '../utils/timeOfDay';
import { HeroDir4, HeroDir8, toDir4 } from './hero16BitSprite';

export type HeroLightingTheme = 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';

export interface HeroGripTarget {
  /** Target X in normalized rendered canvas space (0..1, after facing mirror). */
  x: number;
  /** Target Y in normalized rendered canvas space (0..1). */
  y: number;
  /** Which arm should reach for the target ('far' = front/pole-side arm behind torso, 'near' = camera-side arm). */
  arm?: 'far' | 'near';
}

export interface HeroLightingOptions {
  applyWorldLighting?: boolean;
  rimTheme?: HeroLightingTheme;
  gameMinutes?: number;
  season?: SeasonId;
  silhouette?: boolean;
}

// High-detail Bob's Burgers hero renderer powered by our 5 studio-generated archetype illustrations
// + continuous triangulated DragonBones-style skeletal mesh (LBS) + real-time semantic color
// recoloring (skin, hair, jacket, pants/skirt) + multi-layered atmospheric shading, AO shadows,
// subtle painterly grain, grounded triple floor shadows + deformed bone-space accessories!

type HeroRigKey =
  | 'boy_classic'
  | 'boy_square'
  | 'boy_round'
  | 'girl_slim'
  | 'girl_round';

interface BoneDef {
  name: string;
  parent: string | null;
  restX: number;
  restY: number;
  tipX: number;
  tipY: number;
  radius: number;
  sharpness: number;
  influence: number;
}

interface EyeAnchor {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

type PolyPt = [number, number];

interface HeroPartCap {
  type: 'ellipse' | 'poly' | 'capsule';
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  x0?: number;
  y0?: number;
  x1?: number;
  y1?: number;
  rot?: number;
  points?: PolyPt[];
  sampleX: number;
  sampleY: number;
  darken?: number;
  strokeInk?: boolean;
}

interface HeroCutoutPart {
  id: string;
  bone: string;
  z: number;
  clipPoly: PolyPt[];
  extraCutouts?: PolyPt[][];
  caps?: HeroPartCap[];
}

interface HeroBaseSpec {
  key: HeroRigKey;
  imageUrl: string;
  scaleX: number;
  groundY: number;
  skinFallback: string;
  eyes: [EyeAnchor, EyeAnchor];
  noseTip: { x: number; y: number };
  mouthPos: { x: number; y: number };
  earPos: { x: number; y: number };
  hatCrown: { x: number; y: number; w: number };
  bones: BoneDef[];
  parts: HeroCutoutPart[];
}

const polyBox = (x0: number, y0: number, x1: number, y1: number): PolyPt[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1]
];

interface BoyRigCfg {
  neck: [number, number];
  headTop: number;
  headL: number;
  headR: number;
  shL: [number, number];
  elL: [number, number];
  armLInnerTop: [number, number];
  armLInnerBot: [number, number];
  armLOuterX: number;
  armLHandBot: number;
  shR: [number, number];
  elR: [number, number];
  armRInnerTop: [number, number];
  armRInnerBot: [number, number];
  armROuterX: number;
  armRHandBot: number;
  hipY: number;
  hipL: number;
  hipR: number;
  kneeL: number;
  kneeR: number;
  crotchX: number;
  crotchY: number;
  hemY: number;
  waistTop: number;
  pantsL: number;
  pantsR: number;
  jacSample: [number, number];
  panSample: [number, number];
  skinSample: [number, number];
  armWidthL?: number;
  armWidthR?: number;
  thighR?: number;
}

function makeBoyParts(c: BoyRigCfg): HeroCutoutPart[] {
  const awL = c.armWidthL ?? 0.025;
  const awR = c.armWidthR ?? 0.018;
  const thR = c.thighR ?? 0.035;
  const armRInnerEdgeTop = Math.min(c.armRInnerTop[0], c.shR[0] - 0.014);
  const wristRY = c.elR[1] + (c.armRHandBot - c.elR[1]) * 0.56;
  const wristLY = c.elL[1] + (c.armLHandBot - c.elL[1]) * 0.58;
  const armLClip: PolyPt[] = [
    [c.armLOuterX, c.shL[1] - 0.036],
    [c.shL[0] + 0.022, c.shL[1] - 0.03],
    [c.armLInnerTop[0], c.armLInnerTop[1]],
    [c.armLInnerBot[0] + 0.006, c.elL[1] + 0.012],
    [c.armLOuterX, c.elL[1] + 0.016]
  ];
  const forearmLClip: PolyPt[] = [
    [c.armLOuterX, c.elL[1] - 0.016],
    [c.armLInnerBot[0] + 0.008, c.elL[1] - 0.016],
    [c.armLInnerBot[0] + 0.01, c.armLHandBot],
    [c.armLOuterX, c.armLHandBot]
  ];
  const armRClip: PolyPt[] = [
    [armRInnerEdgeTop, c.armRInnerTop[1] - 0.040],
    [c.armROuterX, c.shR[1] - 0.028],
    [c.armROuterX, c.elR[1] + 0.016],
    [c.armRInnerBot[0] - 0.012, c.elR[1] + 0.012]
  ];
  const forearmRClip: PolyPt[] = [
    [c.armRInnerBot[0] - 0.014, c.elR[1] - 0.016],
    [c.armROuterX, c.elR[1] - 0.016],
    [c.armROuterX, c.armRHandBot],
    [c.armRInnerBot[0] - 0.014, c.armRHandBot]
  ];
  const armLFullCutout: PolyPt[] = [
    [c.armLOuterX, c.shL[1] - 0.03],
    [c.armLInnerTop[0] - 0.002, c.armLInnerTop[1]],
    [c.armLInnerBot[0] + 0.002, c.armLInnerBot[1]],
    [c.armLInnerBot[0] + 0.010, c.armLHandBot],
    [c.armLOuterX, c.armLHandBot]
  ];
  const armRFullCutout: PolyPt[] = [
    [c.armRInnerTop[0] + 0.002, c.armRInnerTop[1] - 0.03],
    [c.armROuterX, c.shR[1] - 0.03],
    [c.armROuterX, c.armRHandBot],
    [c.armRInnerBot[0] - 0.006, c.armRHandBot]
  ];
  const legHandPatch = {
    type: 'poly' as const,
    points: [
      [c.pantsL - 0.002, c.hemY - 0.018],
      [c.hipL + 0.014, c.hemY - 0.018],
      [c.hipL + 0.014, c.crotchY + 0.012],
      [c.pantsL - 0.002, c.crotchY + 0.012]
    ] as PolyPt[],
    sampleX: c.panSample[0],
    sampleY: c.panSample[1],
    darken: 0.94,
    strokeInk: true
  };
  return [
    {
      // Solid jeans backing gusset behind both legs so wide hip strides never expose a hole
      id: 'crotch_back',
      bone: 'pelvis',
      z: 8,
      clipPoly: polyBox(c.pantsL + 0.01, c.waistTop, c.pantsR - 0.01, c.crotchY - 0.004),
      extraCutouts: [armLFullCutout, armRFullCutout],
      caps: [
        {
          type: 'ellipse',
          cx: c.crotchX,
          cy: c.hipY + 0.018,
          rx: (c.pantsR - c.pantsL) * 0.42,
          ry: 0.068,
          sampleX: c.panSample[0],
          sampleY: c.panSample[1],
          darken: 0.86
        }
      ]
    },
    {
      id: 'leg_r',
      bone: 'leg_r',
      z: 10,
      clipPoly: polyBox(c.crotchX - 0.006, c.hemY - 0.002, c.pantsR + 0.03, c.kneeR + 0.022),
      extraCutouts: [armRFullCutout],
      caps: [
        { type: 'ellipse', cx: c.hipR, cy: c.hipY, rx: thR * 1.04, ry: 0.056, sampleX: c.panSample[0], sampleY: c.panSample[1], darken: 0.88 }
      ]
    },
    {
      id: 'shin_r',
      bone: 'shin_r',
      z: 11,
      clipPoly: polyBox(c.crotchX - 0.012, c.kneeR - 0.020, c.pantsR + 0.08, 0.99),
      caps: [
        { type: 'ellipse', cx: c.hipR + 0.004, cy: c.kneeR, rx: thR * 0.82, ry: 0.028, sampleX: c.panSample[0], sampleY: c.panSample[1], darken: 0.92 }
      ]
    },
    {
      id: 'leg_l',
      bone: 'leg_l',
      z: 14,
      clipPoly: polyBox(c.pantsL - 0.03, c.hemY - 0.002, c.crotchX + 0.012, c.kneeL + 0.022),
      extraCutouts: [armLFullCutout],
      caps: [
        // Jeans pocket backing attached to the front thigh so it moves with leg_l when swinging
        legHandPatch,
        { type: 'ellipse', cx: c.hipL, cy: c.hipY, rx: thR * 1.06, ry: 0.058, sampleX: c.panSample[0], sampleY: c.panSample[1], darken: 0.96 }
      ]
    },
    {
      id: 'shin_l',
      bone: 'shin_l',
      z: 15,
      clipPoly: polyBox(c.pantsL - 0.04, c.kneeL - 0.020, c.crotchX + 0.04, 0.99),
      caps: [
        { type: 'ellipse', cx: c.hipL, cy: c.kneeL, rx: thR * 0.82, ry: 0.028, sampleX: c.panSample[0], sampleY: c.panSample[1], darken: 0.95 }
      ]
    },
    {
      id: 'arm_r',
      bone: 'arm_r',
      z: 16,
      clipPoly: armRClip,
      caps: [
        { type: 'ellipse', cx: c.shR[0], cy: c.shR[1], rx: awR * 0.96, ry: awR * 1.05, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.86 },
        { type: 'capsule', x0: c.shR[0], y0: c.shR[1], x1: c.elR[0], y1: c.elR[1], rx: awR * 0.94, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.86 }
      ]
    },
    {
      id: 'forearm_r',
      bone: 'forearm_r',
      z: 17,
      clipPoly: forearmRClip,
      caps: [
        { type: 'ellipse', cx: c.elR[0], cy: c.elR[1], rx: awR * 0.88, ry: awR * 0.88, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.86 },
        { type: 'capsule', x0: c.elR[0], y0: c.elR[1], x1: c.elR[0], y1: wristRY, rx: awR * 0.88, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.86 }
      ]
    },
    {
      // Keep front pelvis strictly to the belt/waistband so the full upper thighs visibly swing from the hips
      id: 'pelvis',
      bone: 'pelvis',
      z: 20,
      clipPoly: polyBox(c.pantsL - 0.015, c.waistTop, c.pantsR + 0.015, Math.max(c.waistTop + 0.032, c.hemY + 0.004)),
      extraCutouts: [armLFullCutout, armRFullCutout]
    },
    {
      id: 'torso',
      bone: 'spine',
      z: 24,
      clipPoly: polyBox(c.armLOuterX - 0.01, c.neck[1] - 0.025, c.armROuterX + 0.01, c.hemY + 0.018),
      extraCutouts: [
        polyBox(c.headL - 0.02, c.headTop - 0.02, c.headR + 0.02, c.neck[1] - 0.014),
        armLFullCutout,
        armRFullCutout
      ],
      caps: [
        // Jacket side backing panel underneath front arm so swinging arm_l exposes solid fabric
        {
          type: 'poly',
          points: [
            [c.shL[0] - 0.012, c.shL[1] - 0.012],
            [c.armLInnerTop[0] + 0.022, c.shL[1] - 0.018],
            [c.armLInnerBot[0] + 0.024, c.hemY],
            [c.armLInnerBot[0] - 0.008, c.hemY - 0.004]
          ],
          sampleX: c.jacSample[0],
          sampleY: c.jacSample[1],
          darken: 0.90,
          strokeInk: true
        },
        // Subtle right shoulder backing behind back arm
        {
          type: 'ellipse',
          cx: c.shR[0] - 0.006,
          cy: c.shR[1] + 0.012,
          rx: 0.024,
          ry: 0.042,
          sampleX: c.jacSample[0],
          sampleY: c.jacSample[1],
          darken: 0.88
        }
      ]
    },
    {
      id: 'head',
      bone: 'head',
      z: 30,
      clipPoly: polyBox(c.headL, c.headTop, c.headR, c.neck[1] + 0.024),
      caps: [
        { type: 'ellipse', cx: c.neck[0], cy: c.neck[1] + 0.008, rx: 0.042, ry: 0.028, sampleX: c.skinSample[0], sampleY: c.skinSample[1], darken: 0.92 }
      ]
    },
    {
      id: 'arm_l',
      bone: 'arm_l',
      z: 34,
      clipPoly: armLClip,
      caps: [
        { type: 'ellipse', cx: c.shL[0] + 0.002, cy: c.shL[1] + 0.002, rx: awL * 0.96, ry: awL * 1.05, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.97 },
        { type: 'capsule', x0: c.shL[0], y0: c.shL[1], x1: c.elL[0], y1: c.elL[1], rx: awL * 0.92, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.97 }
      ]
    },
    {
      id: 'forearm_l',
      bone: 'forearm_l',
      z: 36,
      clipPoly: forearmLClip,
      caps: [
        { type: 'ellipse', cx: c.elL[0], cy: c.elL[1], rx: awL * 0.88, ry: awL * 0.88, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.97 },
        { type: 'capsule', x0: c.elL[0], y0: c.elL[1], x1: c.elL[0], y1: wristLY, rx: awL * 0.88, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.97 }
      ]
    }
  ];
}

interface GirlRigCfg {
  neck: [number, number];
  headTop: number;
  headL: number;
  headR: number;
  shL: [number, number];
  elL: [number, number];
  armLInnerTop: [number, number];
  armLInnerBot: [number, number];
  armLOuterX: number;
  armLHandBot: number;
  shR: [number, number];
  elR: [number, number];
  armRInnerTop: [number, number];
  armRInnerBot: [number, number];
  armROuterX: number;
  armRHandBot: number;
  skirtTop: number;
  skirtBot: number;
  skirtL: number;
  skirtR: number;
  hemY: number;
  hipY: number;
  legClipTop: number;
  kneeY: number;
  legLX: number;
  legRX: number;
  legSplitX: number;
  jacSample: [number, number];
  panSample: [number, number];
  skinSample: [number, number];
  armWidthL?: number;
  armWidthR?: number;
  legHalfW?: number;
}

function makeGirlParts(c: GirlRigCfg): HeroCutoutPart[] {
  const awL = c.armWidthL ?? 0.021;
  const awR = c.armWidthR ?? 0.016;
  const armRInnerEdgeTop = Math.min(c.armRInnerTop[0], c.shR[0] - 0.012);
  const wristRY = c.elR[1] + (c.armRHandBot - c.elR[1]) * 0.56;
  const wristLY = c.elL[1] + (c.armLHandBot - c.elL[1]) * 0.58;
  const armLClip: PolyPt[] = [
    [c.armLOuterX, c.shL[1] - 0.036],
    [c.shL[0] + 0.018, c.shL[1] - 0.028],
    [c.armLInnerTop[0], c.armLInnerTop[1]],
    [c.armLInnerBot[0] + 0.006, c.elL[1] + 0.012],
    [c.armLOuterX, c.elL[1] + 0.016]
  ];
  const forearmLClip: PolyPt[] = [
    [c.armLOuterX, c.elL[1] - 0.016],
    [c.armLInnerBot[0] + 0.008, c.elL[1] - 0.016],
    [c.armLInnerBot[0] + 0.010, c.armLHandBot],
    [c.armLOuterX, c.armLHandBot]
  ];
  const armRClip: PolyPt[] = [
    [armRInnerEdgeTop, c.armRInnerTop[1] - 0.040],
    [c.armROuterX, c.shR[1] - 0.026],
    [c.armROuterX, c.elR[1] + 0.014],
    [c.armRInnerBot[0] - 0.012, c.elR[1] + 0.012]
  ];
  const forearmRClip: PolyPt[] = [
    [c.armRInnerBot[0] - 0.014, c.elR[1] - 0.016],
    [c.armROuterX, c.elR[1] - 0.016],
    [c.armROuterX, c.armRHandBot],
    [c.armRInnerBot[0] - 0.014, c.armRHandBot]
  ];
  const armLFullCutout: PolyPt[] = [
    [c.armLOuterX, c.shL[1] - 0.03],
    [c.armLInnerTop[0] - 0.002, c.armLInnerTop[1]],
    [c.armLInnerBot[0] + 0.002, c.armLInnerBot[1]],
    [c.armLInnerBot[0] + 0.010, c.armLHandBot],
    [c.armLOuterX, c.armLHandBot]
  ];
  const armRFullCutout: PolyPt[] = [
    [c.armRInnerTop[0] + 0.002, c.armRInnerTop[1] - 0.03],
    [c.armROuterX, c.shR[1] - 0.03],
    [c.armROuterX, c.armRHandBot],
    [c.armRInnerBot[0] - 0.006, c.armRHandBot]
  ];
  const legW = c.legHalfW ?? 0.025;
  const thighTop = c.hipY - 0.02;
  const thighBot = c.legClipTop + 0.018;
  const thighMidY = (thighTop + thighBot) * 0.5;
  const thighHalfH = (thighBot - thighTop) * 0.5;
  return [
    {
      // Upper thigh swings freely from the true hip hidden inside the skirt
      id: 'leg_r',
      bone: 'leg_r',
      z: 10,
      clipPoly: polyBox(c.legSplitX - 0.008, c.legClipTop, c.skirtR + 0.04, c.kneeY + 0.022),
      caps: [
        { type: 'ellipse', cx: c.legRX, cy: thighMidY, rx: legW, ry: thighHalfH, sampleX: c.skinSample[0], sampleY: c.skinSample[1], darken: 0.85, strokeInk: true }
      ]
    },
    {
      id: 'shin_r',
      bone: 'shin_r',
      z: 11,
      clipPoly: polyBox(c.legSplitX - 0.010, c.kneeY - 0.014, c.skirtR + 0.06, 0.99),
      caps: [
        { type: 'ellipse', cx: c.legRX, cy: c.kneeY, rx: legW * 0.92, ry: 0.022, sampleX: c.skinSample[0], sampleY: c.skinSample[1], darken: 0.88 }
      ]
    },
    {
      id: 'leg_l',
      bone: 'leg_l',
      z: 14,
      clipPoly: polyBox(c.skirtL - 0.02, c.legClipTop, c.legSplitX + 0.012, c.kneeY + 0.022),
      caps: [
        { type: 'ellipse', cx: c.legLX, cy: thighMidY, rx: legW, ry: thighHalfH, sampleX: c.skinSample[0], sampleY: c.skinSample[1], darken: 0.90, strokeInk: true }
      ]
    },
    {
      id: 'shin_l',
      bone: 'shin_l',
      z: 15,
      clipPoly: polyBox(c.skirtL - 0.03, c.kneeY - 0.014, c.legSplitX + 0.014, 0.99),
      caps: [
        { type: 'ellipse', cx: c.legLX, cy: c.kneeY, rx: legW * 0.92, ry: 0.022, sampleX: c.skinSample[0], sampleY: c.skinSample[1], darken: 0.93 }
      ]
    },
    {
      id: 'arm_r',
      bone: 'arm_r',
      z: 16,
      clipPoly: armRClip,
      caps: [
        { type: 'ellipse', cx: c.shR[0], cy: c.shR[1], rx: awR * 0.96, ry: awR * 1.05, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.86 },
        { type: 'capsule', x0: c.shR[0], y0: c.shR[1], x1: c.elR[0], y1: c.elR[1], rx: awR * 0.94, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.86 }
      ]
    },
    {
      id: 'forearm_r',
      bone: 'forearm_r',
      z: 17,
      clipPoly: forearmRClip,
      caps: [
        { type: 'ellipse', cx: c.elR[0], cy: c.elR[1], rx: awR * 0.88, ry: awR * 0.88, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.86 },
        { type: 'capsule', x0: c.elR[0], y0: c.elR[1], x1: c.elR[0], y1: wristRY, rx: awR * 0.88, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.86 }
      ]
    },
    {
      id: 'skirt',
      bone: 'skirt',
      z: 20,
      clipPoly: polyBox(c.skirtL, c.skirtTop, c.skirtR, c.skirtBot),
      extraCutouts: [armLFullCutout, armRFullCutout],
      caps: [
        // Skirt backing patch underneath front resting hand so arm swing never shows a hand-shaped hole
        {
          type: 'poly',
          points: [
            [c.armLInnerBot[0] - 0.032, c.hemY - 0.02],
            [c.armLInnerBot[0] + 0.025, c.hemY - 0.02],
            [c.armLInnerBot[0] + 0.022, c.armLHandBot + 0.01],
            [c.skirtL + 0.018, c.armLHandBot + 0.008]
          ],
          sampleX: c.panSample[0],
          sampleY: c.panSample[1],
          darken: 0.94,
          strokeInk: true
        }
      ]
    },
    {
      id: 'torso',
      bone: 'spine',
      z: 24,
      clipPoly: polyBox(c.armLOuterX - 0.01, c.neck[1] - 0.022, c.armROuterX + 0.01, c.hemY + 0.012),
      extraCutouts: [
        polyBox(c.headL - 0.02, c.headTop - 0.02, c.headR + 0.02, c.neck[1] - 0.012),
        armLFullCutout,
        armRFullCutout
      ],
      caps: [
        // Cardigan side backing patch beneath front arm
        {
          type: 'poly',
          points: [
            [c.shL[0] - 0.01, c.shL[1] - 0.01],
            [c.armLInnerTop[0] + 0.02, c.shL[1] - 0.015],
            [c.armLInnerBot[0] + 0.02, c.hemY],
            [c.armLInnerBot[0] - 0.006, c.hemY - 0.004]
          ],
          sampleX: c.jacSample[0],
          sampleY: c.jacSample[1],
          darken: 0.90,
          strokeInk: true
        },
        {
          type: 'ellipse',
          cx: c.shR[0] - 0.006,
          cy: c.shR[1] + 0.01,
          rx: 0.02,
          ry: 0.036,
          sampleX: c.jacSample[0],
          sampleY: c.jacSample[1],
          darken: 0.88
        }
      ]
    },
    {
      id: 'head',
      bone: 'head',
      z: 30,
      clipPoly: polyBox(c.headL, c.headTop, c.headR, c.neck[1] + 0.025),
      caps: [
        { type: 'ellipse', cx: c.neck[0], cy: c.neck[1] + 0.008, rx: 0.038, ry: 0.028, sampleX: c.skinSample[0], sampleY: c.skinSample[1], darken: 0.92 }
      ]
    },
    {
      id: 'arm_l',
      bone: 'arm_l',
      z: 34,
      clipPoly: armLClip,
      caps: [
        { type: 'ellipse', cx: c.shL[0] + 0.002, cy: c.shL[1] + 0.002, rx: awL * 0.96, ry: awL * 1.05, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.97 },
        { type: 'capsule', x0: c.shL[0], y0: c.shL[1], x1: c.elL[0], y1: c.elL[1], rx: awL * 0.92, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.97 }
      ]
    },
    {
      id: 'forearm_l',
      bone: 'forearm_l',
      z: 36,
      clipPoly: forearmLClip,
      caps: [
        { type: 'ellipse', cx: c.elL[0], cy: c.elL[1], rx: awL * 0.88, ry: awL * 0.88, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.97 },
        { type: 'capsule', x0: c.elL[0], y0: c.elL[1], x1: c.elL[0], y1: wristLY, rx: awL * 0.88, sampleX: c.jacSample[0], sampleY: c.jacSample[1], darken: 0.97 }
      ]
    }
  ];
}

const HERO_BASE_SPECS: Record<HeroRigKey, HeroBaseSpec> = {
  boy_classic: {
    key: 'boy_classic',
    imageUrl: '/src/assets/images/hero_boy_classic_v1_1798263876353.jpg',
    scaleX: 1,
    groundY: 0.96,
    skinFallback: '#f4be97',
    eyes: [
      { cx: 0.514, cy: 0.193, rx: 0.025, ry: 0.026 },
      { cx: 0.581, cy: 0.187, rx: 0.020, ry: 0.023 }
    ],
    noseTip: { x: 0.556, y: 0.214 },
    mouthPos: { x: 0.545, y: 0.244 },
    earPos: { x: 0.440, y: 0.218 },
    hatCrown: { x: 0.506, y: 0.118, w: 0.195 },
    bones: [
      { name: 'root', parent: null, restX: 0.50, restY: 0.96, tipX: 0.50, tipY: 0.96, radius: 0.10, sharpness: 2.0, influence: 0.5 },
      { name: 'pelvis', parent: 'root', restX: 0.505, restY: 0.62, tipX: 0.505, tipY: 0.55, radius: 0.15, sharpness: 2.1, influence: 0.95 },
      { name: 'spine', parent: 'pelvis', restX: 0.505, restY: 0.55, tipX: 0.505, tipY: 0.305, radius: 0.14, sharpness: 2.3, influence: 1.2 },
      { name: 'head', parent: 'spine', restX: 0.505, restY: 0.305, tipX: 0.505, tipY: 0.05, radius: 0.16, sharpness: 2.4, influence: 1.7 },
      { name: 'arm_l', parent: 'spine', restX: 0.422, restY: 0.345, tipX: 0.388, tipY: 0.495, radius: 0.085, sharpness: 2.7, influence: 1.45 },
      { name: 'forearm_l', parent: 'arm_l', restX: 0.388, restY: 0.495, tipX: 0.390, tipY: 0.695, radius: 0.075, sharpness: 2.7, influence: 1.3 },
      { name: 'arm_r', parent: 'spine', restX: 0.580, restY: 0.375, tipX: 0.600, tipY: 0.495, radius: 0.075, sharpness: 2.8, influence: 1.35 },
      { name: 'forearm_r', parent: 'arm_r', restX: 0.600, restY: 0.495, tipX: 0.602, tipY: 0.665, radius: 0.068, sharpness: 2.8, influence: 1.2 },
      { name: 'leg_l', parent: 'pelvis', restX: 0.465, restY: 0.625, tipX: 0.462, tipY: 0.785, radius: 0.082, sharpness: 2.6, influence: 1.4 },
      { name: 'shin_l', parent: 'leg_l', restX: 0.462, restY: 0.785, tipX: 0.462, tipY: 0.968, radius: 0.078, sharpness: 2.6, influence: 1.35 },
      { name: 'leg_r', parent: 'pelvis', restX: 0.558, restY: 0.625, tipX: 0.562, tipY: 0.780, radius: 0.082, sharpness: 2.6, influence: 1.4 },
      { name: 'shin_r', parent: 'leg_r', restX: 0.562, restY: 0.780, tipX: 0.562, tipY: 0.946, radius: 0.078, sharpness: 2.6, influence: 1.35 }
    ],
    parts: makeBoyParts({
      neck: [0.505, 0.305],
      headTop: 0.02,
      headL: 0.37,
      headR: 0.65,
      shL: [0.422, 0.345],
      elL: [0.388, 0.495],
      armLInnerTop: [0.432, 0.405],
      armLInnerBot: [0.415, 0.620],
      armLOuterX: 0.34,
      armLHandBot: 0.705,
      shR: [0.580, 0.375],
      elR: [0.600, 0.495],
      armRInnerTop: [0.568, 0.415],
      armRInnerBot: [0.582, 0.595],
      armROuterX: 0.665,
      armRHandBot: 0.675,
      hipY: 0.625,
      hipL: 0.465,
      hipR: 0.558,
      kneeL: 0.785,
      kneeR: 0.780,
      crotchX: 0.508,
      crotchY: 0.710,
      hemY: 0.625,
      waistTop: 0.565,
      pantsL: 0.405,
      pantsR: 0.605,
      jacSample: [0.465, 0.455],
      panSample: [0.460, 0.745],
      skinSample: [0.505, 0.275]
    })
  },
  boy_square: {
    key: 'boy_square',
    imageUrl: '/src/assets/images/hero_boy_square_v1_1798263878348.jpg',
    scaleX: 1,
    groundY: 0.96,
    skinFallback: '#f4be97',
    eyes: [
      { cx: 0.517, cy: 0.175, rx: 0.025, ry: 0.025 },
      { cx: 0.577, cy: 0.168, rx: 0.020, ry: 0.022 }
    ],
    noseTip: { x: 0.555, y: 0.194 },
    mouthPos: { x: 0.543, y: 0.222 },
    earPos: { x: 0.438, y: 0.200 },
    hatCrown: { x: 0.504, y: 0.104, w: 0.19 },
    bones: [
      { name: 'root', parent: null, restX: 0.50, restY: 0.96, tipX: 0.50, tipY: 0.96, radius: 0.10, sharpness: 2.0, influence: 0.5 },
      { name: 'pelvis', parent: 'root', restX: 0.502, restY: 0.61, tipX: 0.502, tipY: 0.55, radius: 0.15, sharpness: 2.1, influence: 0.95 },
      { name: 'spine', parent: 'pelvis', restX: 0.504, restY: 0.54, tipX: 0.508, tipY: 0.295, radius: 0.14, sharpness: 2.3, influence: 1.2 },
      { name: 'head', parent: 'spine', restX: 0.508, restY: 0.295, tipX: 0.508, tipY: 0.05, radius: 0.16, sharpness: 2.4, influence: 1.7 },
      { name: 'arm_l', parent: 'spine', restX: 0.422, restY: 0.340, tipX: 0.392, tipY: 0.490, radius: 0.085, sharpness: 2.7, influence: 1.45 },
      { name: 'forearm_l', parent: 'arm_l', restX: 0.392, restY: 0.490, tipX: 0.395, tipY: 0.690, radius: 0.075, sharpness: 2.7, influence: 1.3 },
      { name: 'arm_r', parent: 'spine', restX: 0.582, restY: 0.365, tipX: 0.598, tipY: 0.485, radius: 0.075, sharpness: 2.8, influence: 1.35 },
      { name: 'forearm_r', parent: 'arm_r', restX: 0.598, restY: 0.485, tipX: 0.600, tipY: 0.655, radius: 0.068, sharpness: 2.8, influence: 1.2 },
      { name: 'leg_l', parent: 'pelvis', restX: 0.462, restY: 0.618, tipX: 0.460, tipY: 0.785, radius: 0.082, sharpness: 2.6, influence: 1.4 },
      { name: 'shin_l', parent: 'leg_l', restX: 0.460, restY: 0.785, tipX: 0.460, tipY: 0.970, radius: 0.078, sharpness: 2.6, influence: 1.35 },
      { name: 'leg_r', parent: 'pelvis', restX: 0.552, restY: 0.618, tipX: 0.558, tipY: 0.778, radius: 0.082, sharpness: 2.6, influence: 1.4 },
      { name: 'shin_r', parent: 'leg_r', restX: 0.558, restY: 0.778, tipX: 0.558, tipY: 0.945, radius: 0.078, sharpness: 2.6, influence: 1.35 }
    ],
    parts: makeBoyParts({
      neck: [0.508, 0.295],
      headTop: 0.02,
      headL: 0.38,
      headR: 0.63,
      shL: [0.422, 0.340],
      elL: [0.392, 0.490],
      armLInnerTop: [0.435, 0.400],
      armLInnerBot: [0.420, 0.615],
      armLOuterX: 0.345,
      armLHandBot: 0.700,
      shR: [0.582, 0.365],
      elR: [0.598, 0.485],
      armRInnerTop: [0.565, 0.410],
      armRInnerBot: [0.578, 0.590],
      armROuterX: 0.66,
      armRHandBot: 0.665,
      hipY: 0.618,
      hipL: 0.462,
      hipR: 0.552,
      kneeL: 0.785,
      kneeR: 0.778,
      crotchX: 0.504,
      crotchY: 0.700,
      hemY: 0.618,
      waistTop: 0.555,
      pantsL: 0.405,
      pantsR: 0.598,
      jacSample: [0.468, 0.440],
      panSample: [0.456, 0.740],
      skinSample: [0.505, 0.265]
    })
  },
  boy_round: {
    key: 'boy_round',
    imageUrl: '/src/assets/images/hero_boy_round_v1_1798263879661.jpg',
    scaleX: 1,
    groundY: 0.96,
    skinFallback: '#f4be97',
    eyes: [
      { cx: 0.506, cy: 0.181, rx: 0.024, ry: 0.024 },
      { cx: 0.581, cy: 0.175, rx: 0.020, ry: 0.022 }
    ],
    noseTip: { x: 0.550, y: 0.205 },
    mouthPos: { x: 0.542, y: 0.236 },
    earPos: { x: 0.412, y: 0.214 },
    hatCrown: { x: 0.495, y: 0.105, w: 0.195 },
    bones: [
      { name: 'root', parent: null, restX: 0.50, restY: 0.96, tipX: 0.50, tipY: 0.96, radius: 0.10, sharpness: 2.0, influence: 0.5 },
      { name: 'pelvis', parent: 'root', restX: 0.505, restY: 0.635, tipX: 0.505, tipY: 0.56, radius: 0.17, sharpness: 2.1, influence: 0.95 },
      { name: 'spine', parent: 'pelvis', restX: 0.50, restY: 0.55, tipX: 0.495, tipY: 0.29, radius: 0.17, sharpness: 2.2, influence: 1.25 },
      { name: 'head', parent: 'spine', restX: 0.495, restY: 0.29, tipX: 0.495, tipY: 0.06, radius: 0.165, sharpness: 2.4, influence: 1.7 },
      { name: 'arm_l', parent: 'spine', restX: 0.375, restY: 0.340, tipX: 0.338, tipY: 0.500, radius: 0.095, sharpness: 2.7, influence: 1.45 },
      { name: 'forearm_l', parent: 'arm_l', restX: 0.338, restY: 0.500, tipX: 0.345, tipY: 0.715, radius: 0.082, sharpness: 2.7, influence: 1.3 },
      { name: 'arm_r', parent: 'spine', restX: 0.625, restY: 0.360, tipX: 0.650, tipY: 0.495, radius: 0.085, sharpness: 2.8, influence: 1.35 },
      { name: 'forearm_r', parent: 'arm_r', restX: 0.650, restY: 0.495, tipX: 0.652, tipY: 0.680, radius: 0.075, sharpness: 2.8, influence: 1.2 },
      { name: 'leg_l', parent: 'pelvis', restX: 0.440, restY: 0.650, tipX: 0.435, tipY: 0.805, radius: 0.095, sharpness: 2.6, influence: 1.4 },
      { name: 'shin_l', parent: 'leg_l', restX: 0.435, restY: 0.805, tipX: 0.435, tipY: 0.968, radius: 0.088, sharpness: 2.6, influence: 1.35 },
      { name: 'leg_r', parent: 'pelvis', restX: 0.578, restY: 0.648, tipX: 0.580, tipY: 0.800, radius: 0.095, sharpness: 2.6, influence: 1.4 },
      { name: 'shin_r', parent: 'leg_r', restX: 0.580, restY: 0.800, tipX: 0.580, tipY: 0.945, radius: 0.088, sharpness: 2.6, influence: 1.35 }
    ],
    parts: makeBoyParts({
      neck: [0.495, 0.290],
      headTop: 0.04,
      headL: 0.36,
      headR: 0.64,
      shL: [0.375, 0.340],
      elL: [0.338, 0.500],
      armLInnerTop: [0.408, 0.415],
      armLInnerBot: [0.380, 0.630],
      armLOuterX: 0.285,
      armLHandBot: 0.725,
      shR: [0.625, 0.360],
      elR: [0.650, 0.495],
      armRInnerTop: [0.610, 0.415],
      armRInnerBot: [0.630, 0.600],
      armROuterX: 0.725,
      armRHandBot: 0.690,
      hipY: 0.650,
      hipL: 0.440,
      hipR: 0.578,
      kneeL: 0.805,
      kneeR: 0.800,
      crotchX: 0.512,
      crotchY: 0.735,
      hemY: 0.640,
      waistTop: 0.575,
      pantsL: 0.360,
      pantsR: 0.655,
      jacSample: [0.445, 0.460],
      panSample: [0.445, 0.755],
      skinSample: [0.500, 0.265],
      armWidthL: 0.032,
      armWidthR: 0.022,
      thighR: 0.044
    })
  },
  girl_slim: {
    key: 'girl_slim',
    imageUrl: '/src/assets/images/hero_girl_slim_v1_1798263880789.jpg',
    scaleX: 1,
    groundY: 0.96,
    skinFallback: '#f6c39c',
    eyes: [
      { cx: 0.511, cy: 0.176, rx: 0.023, ry: 0.023 },
      { cx: 0.568, cy: 0.172, rx: 0.018, ry: 0.021 }
    ],
    noseTip: { x: 0.546, y: 0.194 },
    mouthPos: { x: 0.535, y: 0.224 },
    earPos: { x: 0.456, y: 0.205 },
    hatCrown: { x: 0.495, y: 0.088, w: 0.185 },
    bones: [
      { name: 'root', parent: null, restX: 0.50, restY: 0.96, tipX: 0.50, tipY: 0.96, radius: 0.10, sharpness: 2.0, influence: 0.5 },
      { name: 'pelvis', parent: 'root', restX: 0.50, restY: 0.58, tipX: 0.50, tipY: 0.54, radius: 0.15, sharpness: 2.1, influence: 0.95 },
      { name: 'spine', parent: 'pelvis', restX: 0.50, restY: 0.54, tipX: 0.505, tipY: 0.305, radius: 0.135, sharpness: 2.3, influence: 1.2 },
      { name: 'head', parent: 'spine', restX: 0.505, restY: 0.305, tipX: 0.505, tipY: 0.05, radius: 0.165, sharpness: 2.4, influence: 1.75 },
      { name: 'arm_l', parent: 'spine', restX: 0.438, restY: 0.355, tipX: 0.415, tipY: 0.485, radius: 0.08, sharpness: 2.7, influence: 1.45 },
      { name: 'forearm_l', parent: 'arm_l', restX: 0.415, restY: 0.485, tipX: 0.418, tipY: 0.680, radius: 0.072, sharpness: 2.7, influence: 1.3 },
      { name: 'arm_r', parent: 'spine', restX: 0.560, restY: 0.365, tipX: 0.578, tipY: 0.485, radius: 0.072, sharpness: 2.8, influence: 1.35 },
      { name: 'forearm_r', parent: 'arm_r', restX: 0.578, restY: 0.485, tipX: 0.582, tipY: 0.640, radius: 0.064, sharpness: 2.8, influence: 1.2 },
      { name: 'skirt', parent: 'pelvis', restX: 0.50, restY: 0.560, tipX: 0.50, tipY: 0.785, radius: 0.16, sharpness: 2.1, influence: 1.0 },
      { name: 'leg_l', parent: 'pelvis', restX: 0.470, restY: 0.625, tipX: 0.470, tipY: 0.795, radius: 0.078, sharpness: 2.6, influence: 1.4 },
      { name: 'shin_l', parent: 'leg_l', restX: 0.470, restY: 0.795, tipX: 0.470, tipY: 0.968, radius: 0.074, sharpness: 2.6, influence: 1.35 },
      { name: 'leg_r', parent: 'pelvis', restX: 0.542, restY: 0.625, tipX: 0.542, tipY: 0.790, radius: 0.078, sharpness: 2.6, influence: 1.4 },
      { name: 'shin_r', parent: 'leg_r', restX: 0.542, restY: 0.790, tipX: 0.542, tipY: 0.945, radius: 0.074, sharpness: 2.6, influence: 1.35 }
    ],
    parts: makeGirlParts({
      neck: [0.505, 0.305],
      headTop: 0.02,
      headL: 0.35,
      headR: 0.63,
      shL: [0.438, 0.355],
      elL: [0.415, 0.485],
      armLInnerTop: [0.460, 0.420],
      armLInnerBot: [0.446, 0.595],
      armLOuterX: 0.375,
      armLHandBot: 0.690,
      shR: [0.560, 0.365],
      elR: [0.578, 0.485],
      armRInnerTop: [0.548, 0.415],
      armRInnerBot: [0.562, 0.575],
      armROuterX: 0.635,
      armRHandBot: 0.650,
      skirtTop: 0.555,
      skirtBot: 0.805,
      skirtL: 0.375,
      skirtR: 0.625,
      hemY: 0.600,
      hipY: 0.625,
      legClipTop: 0.784,
      kneeY: 0.795,
      legLX: 0.470,
      legRX: 0.542,
      legSplitX: 0.508,
      jacSample: [0.480, 0.440],
      panSample: [0.500, 0.680],
      skinSample: [0.505, 0.275],
      legHalfW: 0.023
    })
  },
  girl_round: {
    key: 'girl_round',
    imageUrl: '/src/assets/images/hero_girl_round_v1_1798263881155.jpg',
    scaleX: 1,
    groundY: 0.96,
    skinFallback: '#f5c098',
    eyes: [
      { cx: 0.509, cy: 0.172, rx: 0.025, ry: 0.024 },
      { cx: 0.580, cy: 0.167, rx: 0.019, ry: 0.022 }
    ],
    noseTip: { x: 0.552, y: 0.193 },
    mouthPos: { x: 0.538, y: 0.223 },
    earPos: { x: 0.435, y: 0.200 },
    hatCrown: { x: 0.495, y: 0.095, w: 0.20 },
    bones: [
      { name: 'root', parent: null, restX: 0.50, restY: 0.96, tipX: 0.50, tipY: 0.96, radius: 0.10, sharpness: 2.0, influence: 0.5 },
      { name: 'pelvis', parent: 'root', restX: 0.50, restY: 0.56, tipX: 0.50, tipY: 0.52, radius: 0.175, sharpness: 2.1, influence: 0.95 },
      { name: 'spine', parent: 'pelvis', restX: 0.50, restY: 0.52, tipX: 0.495, tipY: 0.295, radius: 0.16, sharpness: 2.2, influence: 1.2 },
      { name: 'head', parent: 'spine', restX: 0.495, restY: 0.295, tipX: 0.495, tipY: 0.05, radius: 0.17, sharpness: 2.4, influence: 1.75 },
      { name: 'arm_l', parent: 'spine', restX: 0.405, restY: 0.350, tipX: 0.376, tipY: 0.485, radius: 0.088, sharpness: 2.7, influence: 1.45 },
      { name: 'forearm_l', parent: 'arm_l', restX: 0.376, restY: 0.485, tipX: 0.382, tipY: 0.680, radius: 0.078, sharpness: 2.7, influence: 1.3 },
      { name: 'arm_r', parent: 'spine', restX: 0.594, restY: 0.355, tipX: 0.615, tipY: 0.480, radius: 0.08, sharpness: 2.8, influence: 1.35 },
      { name: 'forearm_r', parent: 'arm_r', restX: 0.615, restY: 0.480, tipX: 0.616, tipY: 0.645, radius: 0.072, sharpness: 2.8, influence: 1.2 },
      { name: 'skirt', parent: 'pelvis', restX: 0.50, restY: 0.525, tipX: 0.50, tipY: 0.818, radius: 0.18, sharpness: 2.1, influence: 1.0 },
      { name: 'leg_l', parent: 'pelvis', restX: 0.460, restY: 0.630, tipX: 0.460, tipY: 0.822, radius: 0.088, sharpness: 2.6, influence: 1.4 },
      { name: 'shin_l', parent: 'leg_l', restX: 0.460, restY: 0.822, tipX: 0.460, tipY: 0.968, radius: 0.082, sharpness: 2.6, influence: 1.35 },
      { name: 'leg_r', parent: 'pelvis', restX: 0.552, restY: 0.630, tipX: 0.552, tipY: 0.818, radius: 0.088, sharpness: 2.6, influence: 1.4 },
      { name: 'shin_r', parent: 'leg_r', restX: 0.552, restY: 0.818, tipX: 0.552, tipY: 0.945, radius: 0.082, sharpness: 2.6, influence: 1.35 }
    ],
    parts: makeGirlParts({
      neck: [0.495, 0.295],
      headTop: 0.02,
      headL: 0.34,
      headR: 0.63,
      shL: [0.405, 0.350],
      elL: [0.376, 0.485],
      armLInnerTop: [0.448, 0.400],
      armLInnerBot: [0.415, 0.595],
      armLOuterX: 0.335,
      armLHandBot: 0.690,
      shR: [0.594, 0.355],
      elR: [0.615, 0.480],
      armRInnerTop: [0.578, 0.410],
      armRInnerBot: [0.592, 0.580],
      armROuterX: 0.675,
      armRHandBot: 0.655,
      skirtTop: 0.505,
      skirtBot: 0.835,
      skirtL: 0.335,
      skirtR: 0.658,
      hemY: 0.595,
      hipY: 0.630,
      legClipTop: 0.816,
      kneeY: 0.822,
      legLX: 0.460,
      legRX: 0.552,
      legSplitX: 0.512,
      jacSample: [0.465, 0.445],
      panSample: [0.505, 0.675],
      skinSample: [0.505, 0.270],
      armWidthL: 0.027,
      armWidthR: 0.019,
      legHalfW: 0.028
    })
  }
};

function resolveHeroRig(gender: PlayerAppearance['gender'], arch: FaceArchetypeId | undefined): {
  spec: HeroBaseSpec;
  widthScale: number;
} {
  if (gender === 'lány') {
    if (arch === 'round') return { spec: HERO_BASE_SPECS.girl_round, widthScale: 1.0 };
    if (arch === 'square') return { spec: HERO_BASE_SPECS.girl_round, widthScale: 1.04 };
    if (arch === 'classic') return { spec: HERO_BASE_SPECS.girl_round, widthScale: 0.94 };
    return { spec: HERO_BASE_SPECS.girl_slim, widthScale: 1.0 };
  }
  if (arch === 'square') return { spec: HERO_BASE_SPECS.boy_square, widthScale: 1.0 };
  if (arch === 'round') return { spec: HERO_BASE_SPECS.boy_round, widthScale: 1.0 };
  if (arch === 'slim') return { spec: HERO_BASE_SPECS.boy_classic, widthScale: 0.92 };
  return { spec: HERO_BASE_SPECS.boy_classic, widthScale: 1.0 };
}

// ---- Math & Color helpers ----

interface Matrix2D {
  a: number;
  b: number;
  c: number;
  d: number;
  tx: number;
  ty: number;
}

function mulMat(m1: Matrix2D, m2: Matrix2D): Matrix2D {
  return {
    a: m1.a * m2.a + m1.c * m2.b,
    b: m1.b * m2.a + m1.d * m2.b,
    c: m1.a * m2.c + m1.c * m2.d,
    d: m1.b * m2.c + m1.d * m2.d,
    tx: m1.a * m2.tx + m1.c * m2.ty + m1.tx,
    ty: m1.b * m2.tx + m1.d * m2.ty + m1.ty
  };
}

function makePoseMat(tx: number, ty: number, rot: number, sx: number, sy: number): Matrix2D {
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  return { a: cos * sx, b: sin * sx, c: -sin * sy, d: cos * sy, tx, ty };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = (hex || '').replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [128, 128, 128];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(1, s));
  const ln = Math.max(0, Math.min(1, l));
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return [v, v, v];
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hue2rgb = (t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return [
    Math.round(hue2rgb(hn + 1 / 3) * 255),
    Math.round(hue2rgb(hn) * 255),
    Math.round(hue2rgb(hn - 1 / 3) * 255)
  ];
}

function shadeHex(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${c(r * factor)}, ${c(g * factor)}, ${c(b * factor)})`;
}

/** Pulls raw neon UI hex colors gently into dusty Eastern-European atmospheric palette. */
function muteHex(hex: string, satMult = 0.66, brightMult = 0.90): string {
  const [h, s, l] = rgbToHsl(...hexToRgb(hex));
  const [r, g, b] = hslToRgb(h, s * satMult, Math.max(0.10, Math.min(0.82, l * brightMult)));
  return `rgb(${r}, ${g}, ${b})`;
}

// ---- Texture Cache & Semantic Chroma-Key + Recoloring ----

interface DetectedEye {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

interface BuiltHeroPart {
  id: string;
  boneIdx: number;
  z: number;
  canvas: HTMLCanvasElement;
  bx: number;
  by: number;
  bw: number;
  bh: number;
}

interface CachedHeroAppearance {
  tex: HTMLCanvasElement;
  parts: BuiltHeroPart[];
}

interface BuiltHeroBase {
  spec: HeroBaseSpec;
  texSize: number;
  basePixels: Uint8ClampedArray;
  parentIndices: number[];
  invBind: Matrix2D[];
  restLocalPos: Array<{ x: number; y: number }>;
  eyes: DetectedEye[];
}

const baseCache = new Map<HeroRigKey, BuiltHeroBase>();
const basePromises = new Map<HeroRigKey, Promise<BuiltHeroBase | null>>();
const recolorCache = new Map<string, CachedHeroAppearance>();
let heroCompCanvas: HTMLCanvasElement | null = null;
let heroGrainPattern: CanvasPattern | null = null;
const TEX_SIZE = 1024;

function hash2dFast(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function valueNoise2d(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2dFast(xi, yi);
  const b = hash2dFast(xi + 1, yi);
  const c = hash2dFast(xi, yi + 1);
  const d = hash2dFast(xi + 1, yi + 1);
  return (a + (b - a) * u) + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm2d(x: number, y: number): number {
  return (
    valueNoise2d(x, y) * 0.54 +
    valueNoise2d(x * 2.13 + 17.3, y * 2.13 + 9.1) * 0.30 +
    valueNoise2d(x * 4.41 + 3.7, y * 4.41 + 29.4) * 0.16
  );
}

/** Fast separable box blur over a Float32Array grid (used once per recolor for smooth ink-edge AO). */
function blurGrid(src: Float32Array, w: number, h: number, radius: number): Float32Array {
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  const inv = 1 / (radius * 2 + 1);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let k = -radius; k <= radius; k++) {
      sum += src[row + Math.max(0, Math.min(w - 1, k))];
    }
    tmp[row] = sum * inv;
    for (let x = 1; x < w; x++) {
      sum += src[row + Math.min(w - 1, x + radius)];
      sum -= src[row + Math.max(0, x - radius - 1)];
      tmp[row + x] = sum * inv;
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let k = -radius; k <= radius; k++) {
      sum += tmp[Math.max(0, Math.min(h - 1, k)) * w + x];
    }
    dst[x] = sum * inv;
    for (let y = 1; y < h; y++) {
      sum += tmp[Math.min(h - 1, y + radius) * w + x];
      sum -= tmp[Math.max(0, y - radius - 1) * w + x];
      dst[y * w + x] = sum * inv;
    }
  }
  return dst;
}

function getHeroGrainPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (heroGrainPattern) return heroGrainPattern;
  if (typeof document === 'undefined') return null;
  const gCanvas = document.createElement('canvas');
  gCanvas.width = 256;
  gCanvas.height = 256;
  const gCtx = gCanvas.getContext('2d')!;
  const img = gCtx.createImageData(256, 256);
  const d = img.data;
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const r = hash2dFast(x, y);
      const idx = (y * 256 + x) * 4;
      const weave = ((x + y * 2) & 3) === 0 ? -18 : 0;
      const val = r > 0.5 ? 215 : 22;
      d[idx] = val;
      d[idx + 1] = val > 100 ? 206 : 26;
      d[idx + 2] = val > 100 ? 192 : 28;
      d[idx + 3] = Math.max(0, Math.min(255, Math.round(Math.abs(r - 0.5) * 44 + Math.abs(weave) * 0.4)));
    }
  }
  gCtx.putImageData(img, 0, 0);
  heroGrainPattern = ctx.createPattern(gCanvas, 'repeat');
  return heroGrainPattern;
}

function detectEyesInPixels(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  anchors: [EyeAnchor, EyeAnchor]
): DetectedEye[] {
  return anchors.map((anchor) => {
    const x0 = Math.max(0, Math.floor((anchor.cx - anchor.rx * 1.15) * w));
    const x1 = Math.min(w - 1, Math.ceil((anchor.cx + anchor.rx * 1.15) * w));
    const y0 = Math.max(0, Math.floor((anchor.cy - anchor.ry * 1.2) * h));
    const y1 = Math.min(h - 1, Math.ceil((anchor.cy + anchor.ry * 1.2) * h));
    let minX = w;
    let maxX = 0;
    let minY = h;
    let maxY = 0;
    let count = 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = (y * w + x) * 4;
        if (data[i + 3] < 200) continue;
        if (data[i] > 232 && data[i + 1] > 232 && data[i + 2] > 228) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          count++;
        }
      }
    }
    const dw = (maxX - minX) / w;
    const dh = (maxY - minY) / h;
    if (count > 12 && dw <= anchor.rx * 2.5 && dh <= anchor.ry * 2.5) {
      return {
        cx: ((minX + maxX) * 0.5) / w,
        cy: ((minY + maxY) * 0.5) / h,
        rx: ((maxX - minX) * 0.5 + 1.0) / w,
        ry: ((maxY - minY) * 0.5 + 1.0) / h
      };
    }
    return { cx: anchor.cx, cy: anchor.cy, rx: anchor.rx, ry: anchor.ry };
  });
}

function buildHeroBase(spec: HeroBaseSpec, img: HTMLImageElement): BuiltHeroBase {
  const c = document.createElement('canvas');
  c.width = TEX_SIZE;
  c.height = TEX_SIZE;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, TEX_SIZE, TEX_SIZE);

  const imgData = ctx.getImageData(0, 0, TEX_SIZE, TEX_SIZE);
  const data = imgData.data;

  // Cleanly remove BOTH pure neon green (#00FF00) AND warm lime-green (#88FF22) studio backdrops
  // while snapping anti-aliased edge pixels cleanly to the character's dark ink outline (zero gray halo!)
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const gMinusB = g - b;
    const gMinusR = g - r;

    if (g > 135 && gMinusB > 68 && gMinusR > 32) {
      data[i + 3] = 0;
    } else if (g > 78 && gMinusB > 26 && gMinusR > 10) {
      const t = Math.max(0, Math.min(1, Math.min((gMinusB - 26) / 42, (gMinusR - 10) / 22)));
      data[i + 3] = Math.round(255 * (1 - t));
      // Pull edge pixel color smoothly toward warm espresso ink (#1b1411) so outlines stay sharp & clean
      const inkMix = Math.min(1, t * 1.15);
      data[i] = Math.round(r * (1 - inkMix) + 27 * inkMix);
      data[i + 1] = Math.round(g * (1 - inkMix) + 20 * inkMix);
      data[i + 2] = Math.round(b * (1 - inkMix) + 17 * inkMix);
    }
  }

  const bones = spec.bones;
  const boneIndex = new Map<string, number>();
  bones.forEach((b, i) => boneIndex.set(b.name, i));
  const parentIndices = bones.map((b) =>
    b.parent && boneIndex.has(b.parent) ? boneIndex.get(b.parent)! : -1
  );
  const invBind: Matrix2D[] = bones.map((b) => ({ a: 1, b: 0, c: 0, d: 1, tx: -b.restX, ty: -b.restY }));
  const restLocalPos = bones.map((b, i) => {
    const pi = parentIndices[i];
    if (pi < 0) return { x: b.restX, y: b.restY };
    return { x: b.restX - bones[pi].restX, y: b.restY - bones[pi].restY };
  });

  return {
    spec,
    texSize: TEX_SIZE,
    basePixels: new Uint8ClampedArray(data),
    parentIndices,
    invBind,
    restLocalPos,
    eyes: detectEyesInPixels(data, TEX_SIZE, TEX_SIZE, spec.eyes)
  };
}

export function loadHeroBase(key: HeroRigKey): Promise<BuiltHeroBase | null> {
  if (baseCache.has(key)) return Promise.resolve(baseCache.get(key)!);
  if (basePromises.has(key)) return basePromises.get(key)!;
  const spec = HERO_BASE_SPECS[key];
  const p = new Promise<BuiltHeroBase | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const built = buildHeroBase(spec, img);
        baseCache.set(key, built);
        resolve(built);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = spec.imageUrl;
  });
  basePromises.set(key, p);
  return p;
}

/**
 * Generates (and caches) a crisp live-recolored texture swapping:
 *  - Crimson jacket (#dc2626) -> app.jacketColor
 *  - Royal blue pants/skirt (#2563eb) -> app.pantsColor
 *  - Brown hair -> app.hairColor
 *  - Peach skin -> app.skinTone
 * while keeping ink outlines, white t-shirt, white eyes, and white sneakers spotless!
 */
function getRecoloredTexture(base: BuiltHeroBase, app: PlayerAppearance): CachedHeroAppearance {
  const skinHex = app.skinTone || base.spec.skinFallback;
  const hairHex = app.hairColor || '#633f28';
  const jacketHex = app.jacketColor || '#256ba3';
  const pantsHex = app.pantsColor || '#334155';
  const cacheKey = `${base.spec.key}|${skinHex}|${hairHex}|${jacketHex}|${pantsHex}`;
  const hit = recolorCache.get(cacheKey);
  if (hit) return hit;

  const w = base.texSize;
  const h = base.texSize;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const outData = ctx.createImageData(w, h);
  const src = base.basePixels;
  const dst = outData.data;

  const [tSkinH, tSkinS, tSkinL] = rgbToHsl(...hexToRgb(skinHex));
  const [tHairH, tHairS, tHairL] = rgbToHsl(...hexToRgb(hairHex));
  const [tJacH, tJacS, tJacL] = rgbToHsl(...hexToRgb(jacketHex));
  const [tPanH, tPanS, tPanL] = rgbToHsl(...hexToRgb(pantsHex));

  // Reference baseline lightnesses of our studio colors
  const REF_SKIN_L = 0.77;
  const REF_HAIR_L = 0.29;
  const REF_JAC_L = 0.48;
  const REF_PAN_L = 0.52;

  const smoothstep = (e0: number, e1: number, x: number) => {
    const u = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return u * u * (3 - 2 * u);
  };

  // Semantic region map for bone-locked material textures & crevice AO:
  // 0=other, 1=ink, 2=white cloth/shoes, 3=jacket, 4=pants/skirt, 5=hair, 6=skin, 7=eye white
  const regions = new Uint8Array(w * h);

  // Pull colors gently toward dusty hallway slate-umber so clothes feel worn & atmospheric
  const mixDust = (r: number, g: number, b: number, amt: number): [number, number, number] => [
    r * (1 - amt) + 74 * amt,
    g * (1 - amt) + 80 * amt,
    b * (1 - amt) + 78 * amt
  ];

  // Pass 1: Semantic recoloring + dusty atmospheric color grading
  for (let i = 0; i < src.length; i += 4) {
    const pxIdx = i >> 2;
    const a = src[i + 3];
    dst[i + 3] = a;
    if (a < 15) continue;

    const r = src[i];
    const g = src[i + 1];
    const b = src[i + 2];
    const [hue, sat, lit] = rgbToHsl(r, g, b);

    // Soften stark jet-black ink lines into warm dusty charcoal matching hallway outlines
    if (lit < 0.195) {
      regions[pxIdx] = 1;
      dst[i] = Math.min(255, Math.round(r * 0.62 + 34 * 0.38));
      dst[i + 1] = Math.min(255, Math.round(g * 0.62 + 30 * 0.38));
      dst[i + 2] = Math.min(255, Math.round(b * 0.62 + 29 * 0.38));
      continue;
    }

    // Tone blinding pure whites (tee shirt, socks, sneakers) into weathered linen off-white;
    // keep upper face eye sclera slightly clearer so expressions read cleanly!
    if (lit > 0.84 && sat < 0.2) {
      const py = (pxIdx / w) | 0;
      const px = pxIdx - py * w;
      const isEyeZone = py > h * 0.145 && py < h * 0.228 && px > w * 0.44 && px < w * 0.62;
      if (isEyeZone) {
        regions[pxIdx] = 7;
        dst[i] = Math.round(r * 0.90 + 210 * 0.10);
        dst[i + 1] = Math.round(g * 0.89 + 206 * 0.11);
        dst[i + 2] = Math.round(b * 0.86 + 194 * 0.14);
      } else {
        regions[pxIdx] = 2;
        dst[i] = Math.round(r * 0.72 + 178 * 0.28);
        dst[i + 1] = Math.round(g * 0.71 + 174 * 0.29);
        dst[i + 2] = Math.round(b * 0.67 + 162 * 0.33);
      }
      continue;
    }

    // 1) Crimson Jacket -> muted worn cotton/denim garment
    const isRedJacket = (hue >= 336 || hue <= 16) && sat > 0.36 && lit >= 0.21 && lit <= 0.73;
    if (isRedJacket) {
      regions[pxIdx] = 3;
      const inkGuard = smoothstep(0.21, 0.32, lit);
      const shadeRatio = Math.max(0.62, Math.min(1.12, lit / REF_JAC_L));
      const [hr, hg, hb] = hslToRgb(
        tJacH,
        Math.min(0.46, tJacS * 0.50),
        Math.max(0.13, Math.min(0.56, tJacL * shadeRatio * 0.80))
      );
      const [nr, ng, nb] = mixDust(hr, hg, hb, 0.20);
      dst[i] = Math.round(r * (1 - inkGuard) + nr * inkGuard);
      dst[i + 1] = Math.round(g * (1 - inkGuard) + ng * inkGuard);
      dst[i + 2] = Math.round(b * (1 - inkGuard) + nb * inkGuard);
      continue;
    }

    // 2) Royal Blue Pants / Skirt -> muted heavy wool/twill
    const isBlueBottom = hue >= 198 && hue <= 248 && sat > 0.34 && lit >= 0.21 && lit <= 0.77;
    if (isBlueBottom) {
      regions[pxIdx] = 4;
      const inkGuard = smoothstep(0.21, 0.32, lit);
      const shadeRatio = Math.max(0.62, Math.min(1.12, lit / REF_PAN_L));
      const [hr, hg, hb] = hslToRgb(
        tPanH,
        Math.min(0.46, tPanS * 0.56),
        Math.max(0.12, Math.min(0.56, tPanL * shadeRatio * 0.78))
      );
      const [nr, ng, nb] = mixDust(hr, hg, hb, 0.18);
      dst[i] = Math.round(r * (1 - inkGuard) + nr * inkGuard);
      dst[i + 1] = Math.round(g * (1 - inkGuard) + ng * inkGuard);
      dst[i + 2] = Math.round(b * (1 - inkGuard) + nb * inkGuard);
      continue;
    }

    // 3) Warm Brown Hair (ink-guarded so nose/mouth AA stays sharp!)
    const isBrownHair = hue >= 12 && hue <= 42 && sat > 0.26 && lit >= 0.195 && lit <= 0.45;
    if (isBrownHair) {
      regions[pxIdx] = 5;
      const inkGuard = smoothstep(0.195, 0.26, lit) * (1 - smoothstep(0.39, 0.46, lit));
      const shadeRatio = Math.max(0.76, Math.min(1.12, lit / REF_HAIR_L));
      const [hr, hg, hb] = hslToRgb(
        tHairH,
        Math.min(0.52, tHairS * 0.62),
        Math.max(0.11, Math.min(0.62, tHairL * shadeRatio * 0.84))
      );
      const [nr, ng, nb] = mixDust(hr, hg, hb, 0.12);
      dst[i] = Math.round(r * (1 - inkGuard) + nr * inkGuard);
      dst[i + 1] = Math.round(g * (1 - inkGuard) + ng * inkGuard);
      dst[i + 2] = Math.round(b * (1 - inkGuard) + nb * inkGuard);
      continue;
    }

    // 4) Warm Peach Skin (overcast daylight muted tone)
    const isSkin = hue >= 8 && hue <= 36 && sat > 0.28 && lit > 0.56 && lit <= 0.90;
    if (isSkin) {
      regions[pxIdx] = 6;
      const inkGuard = smoothstep(0.56, 0.66, lit);
      const shadeRatio = Math.max(0.80, Math.min(1.05, lit / REF_SKIN_L));
      const [hr, hg, hb] = hslToRgb(
        tSkinH,
        Math.min(0.58, tSkinS * 0.68),
        Math.max(0.22, Math.min(0.72, tSkinL * shadeRatio * 0.87))
      );
      const [nr, ng, nb] = mixDust(hr, hg, hb, 0.08);
      dst[i] = Math.round(r * (1 - inkGuard) + nr * inkGuard);
      dst[i + 1] = Math.round(g * (1 - inkGuard) + ng * inkGuard);
      dst[i + 2] = Math.round(b * (1 - inkGuard) + nb * inkGuard);
      continue;
    }

    dst[i] = r;
    dst[i + 1] = g;
    dst[i + 2] = b;
  }

  // Pass 2: Build 256x256 ink-edge + silhouette-boundary AO maps (fast <3ms, zero banding!)
  const aoSize = 256;
  const step = w / aoSize;
  const inkSeed = new Float32Array(aoSize * aoSize);
  const edgeSeed = new Float32Array(aoSize * aoSize);
  for (let ay = 0; ay < aoSize; ay++) {
    const sy = Math.min(h - 1, Math.floor(ay * step));
    for (let ax = 0; ax < aoSize; ax++) {
      const sx = Math.min(w - 1, Math.floor(ax * step));
      const idx = sy * w + sx;
      const a = src[idx * 4 + 3];
      const reg = regions[idx];
      if (a < 180) {
        edgeSeed[ay * aoSize + ax] = 1;
        inkSeed[ay * aoSize + ax] = 0.55;
      } else if (reg === 1) {
        inkSeed[ay * aoSize + ax] = 1;
      }
    }
  }
  const tightAO = blurGrid(inkSeed, aoSize, aoSize, 2);
  const softAO = blurGrid(inkSeed, aoSize, aoSize, 6);
  const rimEdge = blurGrid(edgeSeed, aoSize, aoSize, 5);

  const sampleBilinear = (grid: Float32Array, px: number, py: number): number => {
    const gx = Math.max(0, Math.min(aoSize - 1.001, px / step));
    const gy = Math.max(0, Math.min(aoSize - 1.001, py / step));
    const x0 = gx | 0;
    const y0 = gy | 0;
    const fx = gx - x0;
    const fy = gy - y0;
    const r0 = y0 * aoSize;
    const r1 = (y0 + 1) * aoSize;
    const v0 = grid[r0 + x0] + (grid[r0 + x0 + 1] - grid[r0 + x0]) * fx;
    const v1 = grid[r1 + x0] + (grid[r1 + x0 + 1] - grid[r1 + x0]) * fx;
    return v0 + (v1 - v0) * fy;
  };

  // Pass 3: Bake bone-locked material textures, weathering, hair strands & crevice/contour AO!
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const pxIdx = y * w + x;
      const reg = regions[pxIdx];
      if (reg === 0 || reg === 1 || reg === 7) continue;
      const i = pxIdx * 4;
      if (dst[i + 3] < 24) continue;

      const nx = x / w;
      let r = dst[i];
      let g = dst[i + 1];
      let b = dst[i + 2];

      // Sample ink AO shifted up-left so line shadows fall down-right;
      // sample silhouette edge down-right (+10,+8) so contour rounding darkens the shadow side!
      const aoTight = sampleBilinear(tightAO, x - 3, y - 4);
      const aoSoft = sampleBilinear(softAO, x - 8, y - 9);
      const edgeDark = sampleBilinear(rimEdge, x + 10, y + 8);
      const edgeLight = sampleBilinear(rimEdge, x - 6, y - 5);
      const mottle = fbm2d(nx * 24, ny * 24) - 0.5;
      const micro = hash2dFast(x >> 1, y >> 1) - 0.5;

      let shade = 1.0 + edgeLight * 0.085;
      let coolShift = 0.0;

      if (reg === 3) {
        // Jacket: diagonal denim/cotton twill weave + soft mottled wear + hem/cuff grime
        const twill = (((x >> 1) + (y >> 1)) & 3) === 0 ? -0.048 : (((x >> 1) + (y >> 1)) & 3) === 2 ? 0.02 : 0;
        const slub = (fbm2d(nx * 14, ny * 46) - 0.5) * 0.085;
        const fold = Math.sin(nx * 46 + mottle * 3.0) * 0.035;
        const cuffDark = smoothstep(0.55, 0.65, ny) * 0.11;
        shade += twill + slub + fold + mottle * 0.18 + micro * 0.048 - cuffDark;
        shade -= aoTight * 0.28 + aoSoft * 0.22 + edgeDark * 0.20;
        coolShift = aoTight * 0.25 + aoSoft * 0.18 + edgeDark * 0.22;
      } else if (reg === 4) {
        // Skirt / pants: coarser wool twill + vertical pleat depth + floor dust near bottom hem
        const weave = ((((x >> 1) & 1) ^ ((y >> 1) & 1)) === 0 ? 0.024 : -0.032);
        const pleat = Math.sin(nx * 62 + Math.sin(ny * 10) * 0.8 + mottle * 1.4) * 0.072;
        const hemWear = smoothstep(0.68, 0.84, ny) * 0.16;
        const waistAO = (1 - smoothstep(0.56, 0.67, ny)) * 0.22;
        shade += weave + pleat + mottle * 0.19 + micro * 0.055 - hemWear - waistAO;
        shade -= aoTight * 0.28 + aoSoft * 0.24 + edgeDark * 0.22;
        coolShift = aoTight * 0.22 + edgeDark * 0.22 + hemWear * 0.35;
      } else if (reg === 5) {
        // Hair: flowing vertical strand shading + subtle crown luster + underside occlusion
        const strandFlow = fbm2d(nx * 28, ny * 7.5);
        const strands = Math.sin(nx * 145 + strandFlow * 9.0) * 0.068;
        const crownSheen = (1 - smoothstep(0.06, 0.16, ny)) * 0.10 * (1 - smoothstep(0.38, 0.56, nx));
        const lowerAO = smoothstep(0.22, 0.42, ny) * 0.16;
        shade += strands + mottle * 0.14 + micro * 0.045 + crownSheen - lowerAO;
        shade -= aoTight * 0.26 + aoSoft * 0.20 + edgeDark * 0.18;
        coolShift = aoSoft * 0.16 + edgeDark * 0.18 + lowerAO * 0.4;
      } else if (reg === 6) {
        // Skin: delicate warm watercolor/paper stipple + soft jawline/contour rounding
        shade += mottle * 0.055 + micro * 0.025;
        shade -= aoTight * 0.19 + aoSoft * 0.12 + edgeDark * 0.15;
        coolShift = aoTight * 0.14 + edgeDark * 0.14;
      } else if (reg === 2) {
        // White shirt, socks & sneakers: soft cotton knit texture + scuffing on lower shoes
        const cotton = ((((x >> 1) & 1) === 0 && ((y >> 1) & 1) === 0) ? -0.036 : 0.012);
        const shoeDirt = smoothstep(0.76, 0.96, ny) * (0.14 + Math.max(0, mottle) * 0.22);
        shade += cotton + mottle * 0.14 + micro * 0.04 - shoeDirt;
        shade -= aoTight * 0.26 + aoSoft * 0.20 + edgeDark * 0.18;
        coolShift = aoTight * 0.20 + shoeDirt * 0.35;
      }

      const clampShade = Math.max(0.42, Math.min(1.16, shade));
      r *= clampShade;
      g *= clampShade;
      b *= clampShade;

      // Subtle cool slate-teal tint inside shadows to match the damp panel hallway walls
      if (coolShift > 0.01) {
        const cAmt = Math.min(0.36, coolShift * 0.85);
        r = r * (1 - cAmt) + 34 * cAmt;
        g = g * (1 - cAmt) + 42 * cAmt;
        b = b * (1 - cAmt) + 48 * cAmt;
      }

      dst[i] = Math.max(0, Math.min(255, Math.round(r)));
      dst[i + 1] = Math.max(0, Math.min(255, Math.round(g)));
      dst[i + 2] = Math.max(0, Math.min(255, Math.round(b)));
    }
  }

  ctx.putImageData(outData, 0, 0);

  // Slice and cache tightly-cropped high-res layered cutout limb canvases with semantic pixel cleanup
  const parts = sliceHeroParts(base.spec, canvas, outData.data, regions, w, h);
  const entry: CachedHeroAppearance = { tex: canvas, parts };

  // Cap cache size so tweaking sliders never leaks memory
  if (recolorCache.size > 10) {
    const firstKey = recolorCache.keys().next().value;
    if (firstKey) recolorCache.delete(firstKey);
  }
  recolorCache.set(cacheKey, entry);
  return entry;
}

function sampleRegionColor(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  nx: number,
  ny: number,
  darken = 1.0
): string {
  const cx = Math.floor(Math.max(0, Math.min(w - 1, nx * w)));
  const cy = Math.floor(Math.max(0, Math.min(h - 1, ny * h)));
  const rHalf = 10;
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let count = 0;
  for (let y = Math.max(0, cy - rHalf); y <= Math.min(h - 1, cy + rHalf); y += 2) {
    for (let x = Math.max(0, cx - rHalf); x <= Math.min(w - 1, cx + rHalf); x += 2) {
      const i = (y * w + x) * 4;
      if (data[i + 3] < 200) continue;
      const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      if (luma < 42) continue; // skip dark ink lines
      sr += data[i];
      sg += data[i + 1];
      sb += data[i + 2];
      count++;
    }
  }
  if (count === 0) return 'rgb(76, 82, 84)';
  const cr = Math.max(0, Math.min(255, Math.round((sr / count) * darken)));
  const cg = Math.max(0, Math.min(255, Math.round((sg / count) * darken)));
  const cb = Math.max(0, Math.min(255, Math.round((sb / count) * darken)));
  return `rgb(${cr}, ${cg}, ${cb})`;
}

function tracePolyPath(ctx: CanvasRenderingContext2D, pts: PolyPt[], ox: number, oy: number, w: number, h: number) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const px = pts[i][0] * w - ox;
    const py = pts[i][1] * h - oy;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/**
 * Removes stray neighboring garment/skin fragments from cutout limb & body layers
 * using the semantic region map (0=other, 1=ink, 2=white, 3=jacket, 4=pants/skirt, 5=hair, 6=skin)
 * and non-ink flood-fill so hands keep crisp ink outlines with ZERO attached jeans/skirt/torso slivers.
 */
function cleanPartArtSemantic(
  partId: string,
  boneName: string,
  actx: CanvasRenderingContext2D,
  cw: number,
  ch: number,
  x0: number,
  y0: number,
  regions: Uint8Array,
  texW: number,
  texH: number,
  spec: HeroBaseSpec
) {
  const isForearm = partId === 'forearm_l' || partId === 'forearm_r';
  const isUpperArm = partId === 'arm_l' || partId === 'arm_r';
  const isSkirt = partId === 'skirt';
  const isTorso = partId === 'torso';
  const isBoyLower =
    spec.key.startsWith('boy_') &&
    (partId === 'pelvis' || partId === 'crotch_back' || partId === 'leg_l' || partId === 'leg_r');

  if (!isForearm && !isUpperArm && !isSkirt && !isTorso && !isBoyLower) return;

  const img = actx.getImageData(0, 0, cw, ch);
  const data = img.data;
  const n = cw * ch;

  const regAt = (lx: number, ly: number) => {
    const gx = x0 + lx;
    const gy = y0 + ly;
    if (gx < 0 || gy < 0 || gx >= texW || gy >= texH) return 0;
    return regions[gy * texW + gx];
  };

  if (isForearm || isUpperArm) {
    const keep = new Uint8Array(n);
    const queue = new Int32Array(n);
    let qHead = 0;
    let qTail = 0;

    const bone = spec.bones.find((b) => b.name === boneName);
    const isRound = spec.key === 'boy_round' || spec.key === 'girl_round';
    const xGuardHalf = Math.round((isRound ? 0.068 : 0.056) * texW);
    const boneCx = bone ? Math.round(((bone.restX + bone.tipX) * 0.5) * texW - x0) : cw >> 1;

    const seedRadius = (sx: number, sy: number, rad: number, targetReg: number) => {
      const cx0 = Math.max(0, Math.floor(sx - rad));
      const cx1 = Math.min(cw - 1, Math.ceil(sx + rad));
      const cy0 = Math.max(0, Math.floor(sy - rad));
      const cy1 = Math.min(ch - 1, Math.ceil(sy + rad));
      for (let y = cy0; y <= cy1; y++) {
        for (let x = cx0; x <= cx1; x++) {
          const idx = y * cw + x;
          if (keep[idx] || data[idx * 4 + 3] < 24) continue;
          if (regAt(x, y) === targetReg) {
            keep[idx] = 1;
            queue[qTail++] = idx;
          }
        }
      }
    };

    const isLeftArm = partId.endsWith('_l');
    // Keep far-arm seed centered on the sleeve so narrow sleeves are never pushed off-edge into green screen
    const seedBiasX = isLeftArm ? -0.008 * texW : 0;
    let handMinY = ch;
    if (isForearm) {
      // 1) Keep ALL genuine hand skin pixels inside the forearm/hand box
      let minSkinY = ch;
      let sumSkinX = 0;
      let skinCount = 0;
      for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
          const idx = y * cw + x;
          if (data[idx * 4 + 3] < 24) continue;
          const rCode = regAt(x, y);
          const pi = idx * 4;
          const isWarmEdge = rCode === 0 && data[pi] >= data[pi + 2] + 12 && data[pi] >= data[pi + 1];
          if (rCode === 6 || isWarmEdge) {
            keep[idx] = 1;
            if (rCode === 6) {
              if (y < minSkinY) minSkinY = y;
              sumSkinX += x;
              skinCount++;
            }
          }
        }
      }
      handMinY = minSkinY;
      // 2) Seed jacket flood-fill strictly inside the forearm sleeve & cuff band
      const wristX = (skinCount > 0 ? sumSkinX / skinCount : boneCx) + seedBiasX * 0.5;
      if (bone) {
        const rx = bone.restX * texW - x0 + seedBiasX;
        const ry = bone.restY * texH - y0;
        const sleeveEnd = skinCount > 0 ? minSkinY : (bone.tipY * texH - y0) * 0.72;
        for (const ox of [-4, 0, 4]) {
          seedRadius(rx + ox, ry + (sleeveEnd - ry) * 0.25, 8, 3);
          seedRadius(rx + ox, Math.max(0, ry + (sleeveEnd - ry) * 0.62), 8, 3);
        }
      }
      if (skinCount > 0) {
        seedRadius(wristX, Math.max(0, minSkinY - 12), 8, 3);
        seedRadius(wristX, Math.max(0, minSkinY - 26), 8, 3);
        seedRadius(wristX, Math.max(0, minSkinY - 40), 8, 3);
      }
    } else if (bone) {
      // Upper arm: seed along the arm centerline with a tiny horizontal sweep to catch narrow far sleeves
      const rx = bone.restX * texW - x0 + seedBiasX;
      const ry = bone.restY * texH - y0;
      const tx = bone.tipX * texW - x0 + seedBiasX;
      const ty = bone.tipY * texH - y0;
      for (const frac of [0.20, 0.44, 0.66, 0.86]) {
        for (const ox of [-4, 0, 4]) {
          seedRadius(rx + (tx - rx) * frac + ox, ry + (ty - ry) * frac, 9, 3);
        }
      }
    }

    // Flood-fill ONLY across jacket (3) pixels, strictly halting at dark ink outlines (1)
    while (qHead < qTail) {
      const cur = queue[qHead++];
      const cy = (cur / cw) | 0;
      const cx = cur - cy * cw;
      const nb = [cur - 1, cur + 1, cur - cw, cur + cw];
      const nxs = [cx - 1, cx + 1, cx, cx];
      const nys = [cy, cy, cy - 1, cy + 1];
      for (let k = 0; k < 4; k++) {
        const nx = nxs[k];
        const ny = nys[k];
        if (nx < 0 || ny < 0 || nx >= cw || ny >= ch) continue;
        if (Math.abs(nx - boneCx) > xGuardHalf) continue;
        const ni = nb[k];
        if (keep[ni] || data[ni * 4 + 3] < 24) continue;
        if (regAt(nx, ny) === 3) {
          keep[ni] = 1;
          queue[qTail++] = ni;
        }
      }
    }

    // Dilate keep by 5px ONLY onto ink (1) and neutral AA edge (0) pixels to preserve crisp cartoon outlines & solid hands
    const finalKeep = new Uint8Array(keep);
    const dilR = 5;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const idx = y * cw + x;
        if (keep[idx] || data[idx * 4 + 3] < 20) continue;
        const rCode = regAt(x, y);
        if (rCode !== 1 && rCode !== 0) continue;
        // Skip strongly bluish anti-aliased edge pixels so zero denim/skirt fringe remains on hands
        if (rCode === 0 && y < handMinY - 4) {
          const pi = idx * 4;
          if (data[pi + 2] - data[pi] > 18 && data[pi + 2] - data[pi + 1] > 6) continue;
        }
        let nearKeep = false;
        const ny0 = Math.max(0, y - dilR);
        const ny1 = Math.min(ch - 1, y + dilR);
        const nx0 = Math.max(0, x - dilR);
        const nx1 = Math.min(cw - 1, x + dilR);
        for (let yy = ny0; yy <= ny1 && !nearKeep; yy++) {
          const row = yy * cw;
          for (let xx = nx0; xx <= nx1; xx++) {
            if (keep[row + xx]) {
              nearKeep = true;
              break;
            }
          }
        }
        if (nearKeep) finalKeep[idx] = 1;
      }
    }

    for (let i = 0; i < n; i++) {
      if (!finalKeep[i]) data[i * 4 + 3] = 0;
    }
    actx.putImageData(img, 0, 0);
    return;
  }

  // Body parts (skirt, torso, boy pelvis/crotch/thighs): strip stray hand skin (6) + orphan ink slivers
  const headBone = spec.bones.find((b) => b.name === 'head');
  const torsoSkinMinY = headBone ? Math.floor((headBone.restY + 0.08) * texH) - y0 : 0;
  const erased = new Uint8Array(n);
  let anyErased = false;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const idx = y * cw + x;
      if (data[idx * 4 + 3] < 20) continue;
      const rCode = regAt(x, y);
      const isStraySkin = rCode === 6 && (!isTorso || y >= torsoSkinMinY);
      const isStrayBoyJacket = isBoyLower && (partId === 'leg_l' || partId === 'leg_r') && rCode === 3 && y0 + y < texH * 0.83;
      if (isStraySkin || isStrayBoyJacket) {
        data[idx * 4 + 3] = 0;
        erased[idx] = 1;
        anyErased = true;
      }
    }
  }
  if (anyErased) {
    // Also clean orphan ink/edge pixels right next to erased skin/jacket with no nearby valid garment pixel
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const idx = y * cw + x;
        if (data[idx * 4 + 3] < 20) continue;
        const rCode = regAt(x, y);
        if (rCode !== 1 && rCode !== 0) continue;
        let nearErased = false;
        let nearGarment = false;
        for (let yy = Math.max(0, y - 4); yy <= Math.min(ch - 1, y + 4); yy++) {
          const row = yy * cw;
          for (let xx = Math.max(0, x - 4); xx <= Math.min(cw - 1, x + 4); xx++) {
            if (erased[row + xx]) nearErased = true;
            else if (data[(row + xx) * 4 + 3] >= 20) {
              const nr = regAt(xx, yy);
              if (nr === 2 || nr === 3 || nr === 4 || nr === 5) nearGarment = true;
            }
          }
        }
        if (nearErased && !nearGarment) data[idx * 4 + 3] = 0;
      }
    }
    actx.putImageData(img, 0, 0);
  }
}

function sliceHeroParts(
  spec: HeroBaseSpec,
  tex: HTMLCanvasElement,
  texData: Uint8ClampedArray,
  regions: Uint8Array,
  w: number,
  h: number
): BuiltHeroPart[] {
  const boneIndex = new Map<string, number>();
  spec.bones.forEach((b, i) => boneIndex.set(b.name, i));

  const built: BuiltHeroPart[] = spec.parts.map((def) => {
    // Compute tight bounding box covering clipPoly + caps with modest padding
    let minX = 1;
    let maxX = 0;
    let minY = 1;
    let maxY = 0;
    const expand = (x: number, y: number) => {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    };
    for (const [px, py] of def.clipPoly) expand(px, py);
    if (def.caps) {
      for (const cap of def.caps) {
        if (cap.type === 'ellipse' && cap.cx !== undefined && cap.cy !== undefined && cap.rx !== undefined && cap.ry !== undefined) {
          expand(cap.cx - cap.rx, cap.cy - cap.ry);
          expand(cap.cx + cap.rx, cap.cy + cap.ry);
        } else if (cap.type === 'capsule' && cap.x0 !== undefined && cap.y0 !== undefined && cap.x1 !== undefined && cap.y1 !== undefined && cap.rx !== undefined) {
          expand(Math.min(cap.x0, cap.x1) - cap.rx, Math.min(cap.y0, cap.y1) - cap.rx);
          expand(Math.max(cap.x0, cap.x1) + cap.rx, Math.max(cap.y0, cap.y1) + cap.rx);
        } else if (cap.points) {
          for (const [px, py] of cap.points) expand(px, py);
        }
      }
    }
    const pad = 0.014;
    const x0 = Math.max(0, Math.floor((minX - pad) * w));
    const y0 = Math.max(0, Math.floor((minY - pad) * h));
    const x1 = Math.min(w, Math.ceil((maxX + pad) * w));
    const y1 = Math.min(h, Math.ceil((maxY + pad) * h));
    const cw = Math.max(2, x1 - x0);
    const ch = Math.max(2, y1 - y0);

    const pc = document.createElement('canvas');
    pc.width = cw;
    pc.height = ch;
    const pctx = pc.getContext('2d')!;
    pctx.imageSmoothingEnabled = true;
    pctx.imageSmoothingQuality = 'high';

    // 1) Paint rounded joint caps & solid sleeve capsules UNDER the clipped art
    if (def.caps) {
      for (const cap of def.caps) {
        pctx.save();
        const fill = sampleRegionColor(texData, w, h, cap.sampleX, cap.sampleY, cap.darken ?? 0.94);
        if (cap.type === 'ellipse' && cap.cx !== undefined && cap.cy !== undefined && cap.rx !== undefined && cap.ry !== undefined) {
          pctx.beginPath();
          pctx.ellipse(cap.cx * w - x0, cap.cy * h - y0, cap.rx * w, cap.ry * h, cap.rot ?? 0, 0, Math.PI * 2);
          pctx.fillStyle = fill;
          pctx.fill();
          if (cap.strokeInk) {
            pctx.strokeStyle = '#241e1d';
            pctx.lineWidth = Math.max(2.2, w * 0.0042);
            pctx.stroke();
          }
        } else if (cap.type === 'capsule' && cap.x0 !== undefined && cap.y0 !== undefined && cap.x1 !== undefined && cap.y1 !== undefined && cap.rx !== undefined) {
          pctx.beginPath();
          pctx.moveTo(cap.x0 * w - x0, cap.y0 * h - y0);
          pctx.lineTo(cap.x1 * w - x0, cap.y1 * h - y0);
          pctx.lineCap = 'round';
          pctx.lineWidth = cap.rx * 2 * w;
          pctx.strokeStyle = fill;
          pctx.stroke();
        } else if (cap.type === 'poly' && cap.points && cap.points.length >= 3) {
          tracePolyPath(pctx, cap.points, x0, y0, w, h);
          pctx.fillStyle = fill;
          pctx.fill();
          if (cap.strokeInk) {
            pctx.strokeStyle = '#241e1d';
            pctx.lineWidth = Math.max(2.0, w * 0.004);
            pctx.lineJoin = 'round';
            pctx.stroke();
          }
        }
        pctx.restore();
      }
    }

    // 2) Draw clipped portion of the recolored & textured hero sprite (on a scratch mask if extraCutouts exist)
    const artCanvas = document.createElement('canvas');
    artCanvas.width = cw;
    artCanvas.height = ch;
    const actx = artCanvas.getContext('2d', { willReadFrequently: true })!;
    actx.save();
    tracePolyPath(actx, def.clipPoly, x0, y0, w, h);
    actx.clip();
    actx.drawImage(tex, x0, y0, cw, ch, 0, 0, cw, ch);
    actx.restore();

    if (def.extraCutouts && def.extraCutouts.length > 0) {
      actx.save();
      actx.globalCompositeOperation = 'destination-out';
      for (const poly of def.extraCutouts) {
        tracePolyPath(actx, poly, x0, y0, w, h);
        actx.fill();
      }
      actx.restore();
    }

    // 3) Pixel-exact semantic cleanup along ink outlines (removes stray jeans/skirt/torso bits on hands & vice versa)
    cleanPartArtSemantic(def.id, def.bone, actx, cw, ch, x0, y0, regions, w, h, spec);

    pctx.drawImage(artCanvas, 0, 0);

    return {
      id: def.id,
      boneIdx: boneIndex.get(def.bone) ?? 0,
      z: def.z,
      canvas: pc,
      bx: x0 / w,
      by: y0 / h,
      bw: cw / w,
      bh: ch / h
    };
  });

  built.sort((a, b) => a.z - b.z);
  return built;
}

function getHatColor(hatStyle: PlayerAppearance['hatStyle'], jacketColor: string): string {
  switch (hatStyle) {
    case 'cap_red': return '#873636';
    case 'cap_black': return '#262b33';
    case 'beanie': return '#2b524e';
    case 'hood': return muteHex(jacketColor || '#256ba3', 0.52, 0.78);
    case 'bow': return '#8d4b5d';
    case 'headband': return '#863b47';
    case 'beret': return '#622839';
    case 'sunhat': return '#a28c62';
    default: return '#353c46';
  }
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number
) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawHeadAccessories(
  ctx: CanvasRenderingContext2D,
  base: BuiltHeroBase,
  headMat: Matrix2D,
  app: PlayerAppearance,
  size: number,
  t: number
) {
  const spec = base.spec;
  const isFemale = app.gender === 'lány';
  const skinCol = muteHex(app.skinTone || spec.skinFallback, 0.76, 0.90);
  const INK = '#241e1d';

  // Transform normalized head coordinate into canvas pixel space
  const tx = (nx: number, ny: number) => ({
    x: (headMat.a * nx + headMat.c * ny + headMat.tx) * size,
    y: (headMat.b * nx + headMat.d * ny + headMat.ty) * size
  });

  const headRot = Math.atan2(headMat.b, headMat.a);
  const lw = Math.max(1.1, size * 0.0068);
  const blinkAmt = (() => {
    const cycle = t % 3.8;
    if (cycle < 3.63) return 0;
    const p = (cycle - 3.63) / 0.17;
    return p < 0.5 ? p * 2 : (1 - p) * 2;
  })();

  const expr = app.expression || 'gentle';

  // 1) Auto-detected eye blink & expression eyelid overlays
  base.eyes.forEach((eye) => {
    const pt = tx(eye.cx, eye.cy);
    const rx = eye.rx * size;
    const ry = eye.ry * size;
    const baseLid = expr === 'sleepy' ? 0.52 : expr === 'smug' ? 0.34 : 0;
    const lid = Math.max(baseLid, blinkAmt);
    if (lid > 0.06) {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(headRot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 1.05, ry * 1.08, 0, 0, Math.PI * 2);
      ctx.clip();
      const cutY = -ry + ry * 2.1 * lid;
      ctx.fillStyle = skinCol;
      ctx.fillRect(-rx * 1.3, -ry * 1.3, rx * 2.6, cutY + ry * 1.3);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(-rx * 1.15, cutY);
      ctx.lineTo(rx * 1.15, cutY);
      ctx.stroke();
      ctx.restore();
    }
  });

  // 2) Makeup blush
  if (app.hasMakeup) {
    const e0 = tx(base.eyes[0].cx - 0.012, base.eyes[0].cy + 0.036);
    const e1 = tx(base.eyes[1].cx + 0.010, base.eyes[1].cy + 0.034);
    ctx.save();
    ctx.fillStyle = 'rgba(251, 113, 133, 0.32)';
    ctx.beginPath();
    ctx.ellipse(e0.x, e0.y, size * 0.018, size * 0.009, headRot, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(e1.x, e1.y, size * 0.014, size * 0.008, headRot, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3) Clean Bob's Burgers Mustache (`hasBeard`)
  if (app.hasBeard) {
    const mPt = tx(spec.mouthPos.x, spec.mouthPos.y - 0.011);
    const mustacheCol = app.hairStyle === 'bald' ? '#3f3f46' : shadeHex(app.hairColor || '#4a2e1d', 0.72);
    ctx.save();
    ctx.translate(mPt.x, mPt.y);
    ctx.rotate(headRot);
    const mw = size * 0.045;
    const mh = size * 0.018;
    ctx.beginPath();
    ctx.moveTo(-mw, mh * 0.35);
    ctx.bezierCurveTo(-mw * 0.65, -mh * 0.9, mw * 0.65, -mh * 0.9, mw, mh * 0.35);
    ctx.quadraticCurveTo(0, mh * 0.55, -mw, mh * 0.35);
    ctx.closePath();
    ctx.fillStyle = mustacheCol;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.78;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // 4) Glasses (Tina/Mort thick black frames OR Linda red cat-eye frames!)
  if (app.hasGlasses) {
    const p0 = tx(base.eyes[0].cx, base.eyes[0].cy);
    const p1 = tx(base.eyes[1].cx, base.eyes[1].cy);
    const frameCol = isFemale ? '#943038' : '#241e1d';
    ctx.save();
    const drawLens = (pt: { x: number; y: number }, eye: DetectedEye) => {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(headRot);
      const gw = eye.rx * size * 2.55;
      const gh = eye.ry * size * 2.25;
      drawRoundedRectPath(ctx, -gw * 0.5, -gh * 0.5, gw, gh, isFemale ? gw * 0.32 : gw * 0.2);
      ctx.fillStyle = 'rgba(204, 218, 224, 0.18)';
      ctx.fill();
      ctx.strokeStyle = frameCol;
      ctx.lineWidth = lw * 1.15;
      ctx.stroke();
      ctx.restore();
    };
    drawLens(p0, base.eyes[0]);
    drawLens(p1, base.eyes[1]);
    // Bridge
    ctx.strokeStyle = frameCol;
    ctx.lineWidth = lw * 1.05;
    ctx.beginPath();
    ctx.moveTo(p0.x + base.eyes[0].rx * size * 1.25, p0.y - size * 0.002);
    ctx.lineTo(p1.x - base.eyes[1].rx * size * 1.25, p1.y - size * 0.002);
    ctx.stroke();
    ctx.restore();
  }

  // 5) Delicate antique-brass earrings (matched to dusty illustration ink & metal!)
  if (app.hasEarrings) {
    const ep = tx(spec.earPos.x, spec.earPos.y + 0.014);
    ctx.save();
    ctx.beginPath();
    ctx.arc(ep.x, ep.y, size * 0.0068, 0, Math.PI * 2);
    ctx.fillStyle = '#c2a04a';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.85;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ep.x - size * 0.002, ep.y - size * 0.002, size * 0.002, 0, Math.PI * 2);
    ctx.fillStyle = '#e6d49e';
    ctx.fill();
    ctx.restore();
  }

  // 6) Headwear (clean thick-inked Bob's Burgers hats anchored to crown!)
  if (app.hatStyle && app.hatStyle !== 'none') {
    const hc = tx(spec.hatCrown.x, spec.hatCrown.y);
    const hw = spec.hatCrown.w * size;
    const hatCol = getHatColor(app.hatStyle, app.jacketColor || '#256ba3');
    const hatSh = shadeHex(hatCol, 0.74);

    ctx.save();
    ctx.translate(hc.x, hc.y);
    ctx.rotate(headRot);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (app.hatStyle === 'cap_red' || app.hatStyle === 'cap_black') {
      ctx.beginPath();
      ctx.moveTo(-hw * 0.56, hw * 0.06);
      ctx.bezierCurveTo(-hw * 0.52, -hw * 0.42, hw * 0.52, -hw * 0.42, hw * 0.56, hw * 0.06);
      ctx.closePath();
      ctx.fillStyle = hatCol;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.stroke();
      // Bill sticking right (matches 3/4 right facing!)
      ctx.beginPath();
      ctx.moveTo(-hw * 0.02, hw * 0.02);
      ctx.quadraticCurveTo(hw * 0.85, -hw * 0.02, hw * 0.86, hw * 0.14);
      ctx.quadraticCurveTo(hw * 0.35, hw * 0.12, -hw * 0.05, hw * 0.09);
      ctx.closePath();
      ctx.fillStyle = hatSh;
      ctx.fill();
      ctx.stroke();
    } else if (app.hatStyle === 'beanie') {
      ctx.beginPath();
      ctx.moveTo(-hw * 0.56, hw * 0.08);
      ctx.bezierCurveTo(-hw * 0.52, -hw * 0.48, hw * 0.52, -hw * 0.48, hw * 0.56, hw * 0.08);
      ctx.closePath();
      ctx.fillStyle = hatCol;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.stroke();
      drawRoundedRectPath(ctx, -hw * 0.58, -hw * 0.04, hw * 1.16, hw * 0.2, hw * 0.08);
      ctx.fillStyle = hatSh;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -hw * 0.36, hw * 0.12, 0, Math.PI * 2);
      ctx.fillStyle = hatCol;
      ctx.fill();
      ctx.stroke();
    } else if (app.hatStyle === 'bow') {
      ctx.translate(hw * 0.24, -hw * 0.14);
      ctx.lineWidth = lw * 0.92;
      ctx.strokeStyle = INK;
      const bowGrad = ctx.createLinearGradient(-hw * 0.28, -hw * 0.16, hw * 0.28, hw * 0.16);
      bowGrad.addColorStop(0, shadeHex(hatCol, 1.08));
      bowGrad.addColorStop(0.55, hatCol);
      bowGrad.addColorStop(1, shadeHex(hatCol, 0.66));
      // Left ribbon loop (tapered hand-inked shape)
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-hw * 0.12, -hw * 0.16, -hw * 0.34, -hw * 0.14, -hw * 0.3, hw * 0.01);
      ctx.bezierCurveTo(-hw * 0.32, hw * 0.14, -hw * 0.12, hw * 0.14, 0, 0);
      ctx.closePath();
      ctx.fillStyle = bowGrad;
      ctx.fill();
      ctx.stroke();
      // Right ribbon loop
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(hw * 0.12, -hw * 0.16, hw * 0.34, -hw * 0.14, hw * 0.3, hw * 0.01);
      ctx.bezierCurveTo(hw * 0.32, hw * 0.14, hw * 0.12, hw * 0.14, 0, 0);
      ctx.closePath();
      ctx.fillStyle = bowGrad;
      ctx.fill();
      ctx.stroke();
      // Subtle ribbon fold crease lines
      ctx.beginPath();
      ctx.moveTo(-hw * 0.08, 0);
      ctx.lineTo(-hw * 0.19, -hw * 0.02);
      ctx.moveTo(hw * 0.08, 0);
      ctx.lineTo(hw * 0.19, -hw * 0.02);
      ctx.strokeStyle = hatSh;
      ctx.lineWidth = lw * 0.65;
      ctx.stroke();
      // Crisp knot center
      drawRoundedRectPath(ctx, -hw * 0.065, -hw * 0.065, hw * 0.13, hw * 0.13, hw * 0.04);
      ctx.fillStyle = shadeHex(hatCol, 1.04);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 0.9;
      ctx.stroke();
    } else if (app.hatStyle === 'headband') {
      ctx.beginPath();
      ctx.ellipse(0, hw * 0.02, hw * 0.54, hw * 0.1, 0, Math.PI, Math.PI * 2);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 2.3;
      ctx.stroke();
      ctx.strokeStyle = hatCol;
      ctx.lineWidth = lw * 1.5;
      ctx.stroke();
    } else if (app.hatStyle === 'beret') {
      ctx.beginPath();
      ctx.ellipse(-hw * 0.06, -hw * 0.18, hw * 0.62, hw * 0.2, -0.15, 0, Math.PI * 2);
      ctx.fillStyle = hatCol;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.stroke();
    } else if (app.hatStyle === 'sunhat') {
      ctx.beginPath();
      ctx.ellipse(0, hw * 0.02, hw * 0.86, hw * 0.16, 0, 0, Math.PI * 2);
      ctx.fillStyle = hatCol;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-hw * 0.52, 0);
      ctx.bezierCurveTo(-hw * 0.48, -hw * 0.44, hw * 0.48, -hw * 0.44, hw * 0.52, 0);
      ctx.closePath();
      ctx.fillStyle = hatCol;
      ctx.fill();
      ctx.stroke();
      drawRoundedRectPath(ctx, -hw * 0.51, -hw * 0.12, hw * 1.02, hw * 0.1, hw * 0.04);
      ctx.fillStyle = '#be123c';
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawBackHairAndBag(
  ctx: CanvasRenderingContext2D,
  spineMat: Matrix2D,
  headMat: Matrix2D,
  app: PlayerAppearance,
  size: number
) {
  const INK = '#1b1411';
  const lw = Math.max(1.2, size * 0.011);
  const tx = (m: Matrix2D, nx: number, ny: number) => ({
    x: (m.a * nx + m.c * ny + m.tx) * size,
    y: (m.b * nx + m.d * ny + m.ty) * size
  });

  // Back of hair covers face when walking strictly north (upward)
  const hCenter = tx(headMat, 0.505, 0.175);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(hCenter.x, hCenter.y, size * 0.108, size * 0.112, 0, 0, Math.PI * 2);
  ctx.fillStyle = app.hairColor || '#633f28';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();

  // Backpack cleanly drawn on back if equipped
  if (app.bagStyle && app.bagStyle !== 'none') {
    const bp = tx(spineMat, 0.50, 0.43);
    const col = app.bagColor || (app.gender === 'lány' ? '#e879a8' : '#3b82f6');
    const bw = size * (app.bagStyle === 'mini_backpack' ? 0.14 : 0.18);
    const bh = size * (app.bagStyle === 'mini_backpack' ? 0.16 : 0.21);
    ctx.save();
    drawRoundedRectPath(ctx, bp.x - bw * 0.5, bp.y - bh * 0.5, bw, bh, size * 0.03);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.stroke();
    drawRoundedRectPath(ctx, bp.x - bw * 0.36, bp.y + bh * 0.05, bw * 0.72, bh * 0.34, size * 0.018);
    ctx.fillStyle = shadeHex(col, 0.76);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Renders 3 distinct layered floor shadows beneath the hero so feet feel physically planted:
 *  1) Wide soft ambient cast shadow stretching gently down-right away from the overhead sconce
 *  2) Mid ambient occlusion pool directly below hem/legs
 *  3) Tight dark contact AO directly under each shoe sole
 */
function drawGroundedHeroShadows(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  groundY: number,
  isMoving: boolean,
  t: number
) {
  const gy = H * (groundY - 0.012);
  const walkShift = isMoving ? Math.sin(t * 10.2) * W * 0.045 : 0;

  // Layer 1: Wide soft directional floor cast shadow (away from top-left wall sconce)
  ctx.save();
  const castGrad = ctx.createRadialGradient(
    W * 0.535, gy + H * 0.006, W * 0.02,
    W * 0.535, gy + H * 0.006, W * 0.22
  );
  castGrad.addColorStop(0, 'rgba(10, 12, 16, 0.34)');
  castGrad.addColorStop(0.58, 'rgba(12, 14, 18, 0.16)');
  castGrad.addColorStop(1, 'rgba(12, 14, 18, 0)');
  ctx.fillStyle = castGrad;
  ctx.beginPath();
  ctx.ellipse(W * 0.535, gy + H * 0.006, W * 0.22, H * 0.036, 0, 0, Math.PI * 2);
  ctx.fill();

  // Layer 2: Medium ambient occlusion pool under legs/skirt
  const aoGrad = ctx.createRadialGradient(
    W * 0.505, gy, W * 0.015,
    W * 0.505, gy, W * 0.135
  );
  aoGrad.addColorStop(0, 'rgba(8, 10, 14, 0.42)');
  aoGrad.addColorStop(0.65, 'rgba(10, 12, 16, 0.18)');
  aoGrad.addColorStop(1, 'rgba(10, 12, 16, 0)');
  ctx.fillStyle = aoGrad;
  ctx.beginPath();
  ctx.ellipse(W * 0.505, gy, W * 0.135, H * 0.022, 0, 0, Math.PI * 2);
  ctx.fill();

  // Layer 3: Tight dark contact AO under left & right shoes
  ctx.fillStyle = 'rgba(6, 8, 12, 0.54)';
  ctx.beginPath();
  ctx.ellipse(W * 0.456 + walkShift, gy - H * 0.002, W * 0.056, H * 0.012, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(W * 0.556 - walkShift, gy - H * 0.006, W * 0.058, H * 0.012, 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Multi-layered atmospheric form shading masked cleanly via source-atop onto the composited hero:
 *  - Cylindrical core shadow (soft right-side turn-away from overhead-left corridor lamp)
 *  - Anatomical ambient occlusion bands (under-chin/neck shadow, under-jacket hem fold shadow, ankle/shoe bounce AO)
 *  - Time-of-day & zone-matched vertical warm-top / cool-bottom lighting + directional rim highlight
 *  - Moody Eastern-European contrast compression + subtle deterministic cloth/plaster grain
 */
function applyHeroWorldShading(
  compCtx: CanvasRenderingContext2D,
  W: number,
  H: number,
  spec: HeroBaseSpec,
  lighting: HeroLightingOptions,
  mode: 'full' | 'bust',
  mirrorX = false
) {
  const apply = lighting.applyWorldLighting !== false && !lighting.silhouette;
  if (!apply) return;

  const strength = mode === 'bust' ? 0.58 : 1.0;
  const theme = lighting.rimTheme ?? 'panel';
  const tod = getTimeOfDayLighting(
    lighting.gameMinutes ?? START_GAME_MINUTES,
    lighting.season ?? DEFAULT_SEASON
  );
  const isNight = tod.exteriorDayMix < 0.35;

  compCtx.save();
  compCtx.globalCompositeOperation = 'source-atop';

  // 1) Two-tier cylindrical form shadow (lit from upper-left -> cool slate shadow along right/back)
  const formGrad = compCtx.createLinearGradient(W * 0.32, H * 0.14, W * 0.67, H * 0.66);
  formGrad.addColorStop(0, `rgba(244, 214, 174, ${(0.09 * strength).toFixed(3)})`);
  formGrad.addColorStop(0.28, 'rgba(0, 0, 0, 0)');
  formGrad.addColorStop(0.54, `rgba(18, 24, 30, ${(0.12 * strength).toFixed(3)})`);
  formGrad.addColorStop(0.76, `rgba(14, 20, 26, ${(0.26 * strength).toFixed(3)})`);
  formGrad.addColorStop(1, `rgba(10, 14, 20, ${(0.40 * strength).toFixed(3)})`);
  compCtx.fillStyle = formGrad;
  compCtx.fillRect(0, 0, W, H);

  // 2) Anatomical Ambient Occlusion shadow bands (neck/under-chin, under-jacket hem, lower legs/shoes)
  if (mode === 'full') {
    // 2A: Under-chin / neck crease AO
    const neckX = mirrorX ? 1 - (spec.mouthPos.x - 0.025) : spec.mouthPos.x - 0.025;
    const neckY = H * (spec.mouthPos.y + 0.056);
    const chinGrad = compCtx.createRadialGradient(
      W * neckX, neckY, W * 0.008,
      W * neckX, neckY, W * 0.095
    );
    chinGrad.addColorStop(0, 'rgba(20, 16, 18, 0.36)');
    chinGrad.addColorStop(0.6, 'rgba(20, 18, 22, 0.16)');
    chinGrad.addColorStop(1, 'rgba(20, 18, 22, 0)');
    compCtx.fillStyle = chinGrad;
    compCtx.fillRect(W * 0.30, neckY - H * 0.06, W * 0.40, H * 0.15);

    // 2B: Cast shadow underneath jacket hem onto top of skirt / pants
    const hemY = H * 0.625;
    const hemGrad = compCtx.createLinearGradient(0, hemY - H * 0.02, 0, hemY + H * 0.11);
    hemGrad.addColorStop(0, 'rgba(12, 16, 20, 0)');
    hemGrad.addColorStop(0.24, 'rgba(12, 16, 20, 0.36)');
    hemGrad.addColorStop(0.62, 'rgba(14, 18, 22, 0.16)');
    hemGrad.addColorStop(1, 'rgba(14, 18, 22, 0)');
    compCtx.fillStyle = hemGrad;
    compCtx.fillRect(W * 0.26, hemY - H * 0.02, W * 0.48, H * 0.13);

    // 2C: Terrazzo floor bounce AO darkening lower skirt/calves/socks/shoes
    const footAO = compCtx.createLinearGradient(0, H * 0.64, 0, H * 0.96);
    footAO.addColorStop(0, 'rgba(16, 20, 24, 0)');
    footAO.addColorStop(0.55, 'rgba(16, 20, 24, 0.20)');
    footAO.addColorStop(1, 'rgba(10, 14, 18, 0.44)');
    compCtx.fillStyle = footAO;
    compCtx.fillRect(0, H * 0.64, W, H * 0.34);
  } else {
    // Bust mode: subtle under-chin AO + warm upper portrait vignette
    const neckY = H * 0.64;
    const bustAO = compCtx.createLinearGradient(0, neckY, 0, H);
    bustAO.addColorStop(0, 'rgba(18, 18, 22, 0)');
    bustAO.addColorStop(1, 'rgba(18, 20, 24, 0.24)');
    compCtx.fillStyle = bustAO;
    compCtx.fillRect(0, neckY, W, H - neckY);
  }

  // 3) Theme-matched atmospheric vertical gradient (matching cool damp panel hallway walls!)
  let topR = 198;
  let topG = 166;
  let topB = 126;
  let topA = 0.14;
  let botR = 38;
  let botG = 48;
  let botB = 48;
  let botA = 0.28;

  if (theme === 'panel') {
    topA = 0.13;
    botA = 0.28;
  } else if (theme === 'urban') {
    topR = tod.beamColor.r;
    topG = tod.beamColor.g;
    topB = tod.beamColor.b;
    topA = isNight ? 0.20 : 0.13;
    botR = tod.extSkyBottom.r;
    botG = tod.extSkyBottom.g;
    botB = tod.extSkyBottom.b;
    botA = isNight ? 0.26 : 0.16;
  } else if (theme === 'industrial') {
    topR = 255;
    topG = 157;
    topB = 84;
    topA = 0.20;
    botR = 46;
    botG = 52;
    botB = 64;
    botA = 0.24;
  } else if (theme === 'steppe') {
    topR = tod.beamColor.r;
    topG = tod.beamColor.g;
    topB = tod.beamColor.b;
    topA = 0.14;
    botR = 68;
    botG = 76;
    botB = 70;
    botA = 0.16;
  } else {
    topR = 110;
    topG = 242;
    topB = 226;
    topA = 0.18;
    botR = 32;
    botG = 40;
    botB = 64;
    botA = 0.26;
  }

  const vGrad = compCtx.createLinearGradient(0, H * 0.06, 0, H * 0.96);
  vGrad.addColorStop(0, `rgba(${topR}, ${topG}, ${topB}, ${(topA * strength).toFixed(3)})`);
  vGrad.addColorStop(0.42, 'rgba(0, 0, 0, 0)');
  vGrad.addColorStop(1, `rgba(${botR}, ${botG}, ${botB}, ${(botA * strength).toFixed(3)})`);
  compCtx.fillStyle = vGrad;
  compCtx.fillRect(0, 0, W, H);

  // 4) Moody Eastern-European contrast veil tying character black-level directly into hallway walls
  const veilAlpha = (theme === 'panel' ? 0.16 : isNight ? 0.20 : 0.07) * strength;
  compCtx.fillStyle = `rgba(22, 28, 30, ${veilAlpha.toFixed(3)})`;
  compCtx.fillRect(0, 0, W, H);

  // 5) Light overlay grain strictly to unify dynamic accessories with baked bone-locked texture (skip on small canvases for GPU speed)
  const grain = W > 420 && mode === 'full' ? getHeroGrainPattern(compCtx) : null;
  if (grain) {
    compCtx.globalAlpha = 0.07 * strength;
    compCtx.fillStyle = grain;
    compCtx.fillRect(0, 0, W, H);
    compCtx.globalAlpha = 1;
  }

  compCtx.restore();
}

export function renderHeroCartoonMesh(
  ctx: CanvasRenderingContext2D,
  app: PlayerAppearance,
  dir8: HeroDir8,
  t: number,
  isMoving: boolean,
  mode: 'full' | 'bust',
  hideGroundShadow = false,
  lighting: HeroLightingOptions = {},
  gripTarget?: HeroGripTarget
): boolean {
  const { spec, widthScale } = resolveHeroRig(app.gender, app.faceArchetype);
  const base = baseCache.get(spec.key);
  if (!base) {
    loadHeroBase(spec.key);
    return false;
  }

  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.clearRect(0, 0, W, H);

  const dir: HeroDir4 = toDir4(dir8);
  const mirrorX = mode === 'full' && dir === 'west';
  const isNorth = mode === 'full' && dir === 'north';

  const cached = getRecoloredTexture(base, app);
  const tex = cached.tex;

  // Prepare reusable offscreen composite canvas so shading & shadows mask uniformly over body + accessories
  if (!heroCompCanvas) {
    heroCompCanvas = document.createElement('canvas');
  }
  if (heroCompCanvas.width !== W || heroCompCanvas.height !== H) {
    heroCompCanvas.width = W;
    heroCompCanvas.height = H;
  }
  const compCtx = heroCompCanvas.getContext('2d')!;
  compCtx.clearRect(0, 0, W, H);
  compCtx.imageSmoothingEnabled = true;
  compCtx.imageSmoothingQuality = 'high';

  // Articulated hierarchical skeletal animation (independent free-moving arms, forearms, legs, shins, skirt, torso & head!)
  const br = Math.sin(t * 2.1);
  const walkP = t * 10.2;
  const sinW = Math.sin(walkP);
  const cosW = Math.cos(walkP);
  const isGirl = spec.key === 'girl_slim' || spec.key === 'girl_round';
  const hipAmp = isGirl ? 0.29 : 0.34;
  const kneeAmp = isGirl ? 0.30 : 0.36;
  const kneeFlexL = Math.pow(Math.max(0, Math.cos(walkP + 0.55)), 1.25) * kneeAmp;
  const kneeFlexR = Math.pow(Math.max(0, -Math.cos(walkP + 0.55)), 1.25) * kneeAmp;
  const poseMap: Record<string, { dx?: number; dy?: number; rot?: number; sx?: number; sy?: number }> = isMoving
    ? {
        pelvis: { dy: Math.abs(sinW) * 0.016 - 0.004, rot: sinW * 0.036 },
        skirt: { rot: -sinW * 0.045, sx: 1 + Math.abs(sinW) * 0.095, sy: 1 - Math.abs(sinW) * 0.015 },
        spine: { rot: -sinW * 0.038, sx: 1 + Math.abs(sinW) * 0.016, sy: 1 - Math.abs(sinW) * 0.014 },
        head: { rot: sinW * 0.028, dy: Math.abs(cosW) * 0.004 },
        // Opposite arm-to-leg stride with realistic forward elbow bend & trailing knee flex
        arm_l: { rot: sinW * 0.30 },
        forearm_l: { rot: -0.06 - Math.max(0, -sinW) * 0.28 + Math.sin(walkP - 0.5) * 0.06 },
        arm_r: { rot: -sinW * 0.28 },
        forearm_r: { rot: -0.06 - Math.max(0, sinW) * 0.26 },
        // Full leg swing from the true hip + delayed knee flexion on push-off & passing phase
        leg_l: { rot: -sinW * hipAmp },
        shin_l: { rot: kneeFlexL },
        leg_r: { rot: sinW * hipAmp },
        shin_r: { rot: kneeFlexR }
      }
    : {
        pelvis: { dy: Math.abs(br) * 0.004, rot: Math.sin(t * 0.95) * 0.010 },
        skirt: { rot: Math.sin(t * 0.95) * 0.012 },
        spine: { rot: Math.sin(t * 0.95) * 0.014, sx: 1 - br * 0.008, sy: 1 + br * 0.014 },
        head: { rot: -Math.sin(t * 0.95) * 0.028 + Math.sin(t * 0.72) * 0.024, dy: -br * 0.004 },
        // Subtle free-hanging shoulder & delayed elbow sway even when standing still!
        arm_l: { rot: 0.025 + Math.sin(t * 1.65) * 0.052 },
        forearm_l: { rot: -0.06 + Math.sin(t * 1.65 - 0.6) * 0.068 },
        arm_r: { rot: -0.02 - Math.sin(t * 1.65 + 0.35) * 0.048 },
        forearm_r: { rot: -0.04 + Math.sin(t * 1.65 - 0.35) * 0.058 },
        leg_l: { rot: 0 },
        shin_l: { rot: 0 },
        leg_r: { rot: 0 },
        shin_r: { rot: 0 }
      };

  // Forward kinematics (parent chain propagates shoulder->elbow, hip->knee, pelvis->spine->head!)
  const worldMats: Matrix2D[] = new Array(spec.bones.length);
  const skinMats: Matrix2D[] = new Array(spec.bones.length);
  for (let i = 0; i < spec.bones.length; i++) {
    const b = spec.bones[i];
    const p = poseMap[b.name];
    const lp = base.restLocalPos[i];
    const local = makePoseMat(lp.x + (p?.dx ?? 0), lp.y + (p?.dy ?? 0), p?.rot ?? 0, p?.sx ?? 1, p?.sy ?? 1);
    const pi = base.parentIndices[i];
    worldMats[i] = pi >= 0 ? mulMat(worldMats[pi], local) : local;
    skinMats[i] = mulMat(worldMats[i], base.invBind[i]);
  }

  // Analytical 2-bone arm IK: keeps the real skeletal hand locked onto a world prop (e.g. night bus grab pole)
  if (mode === 'full' && gripTarget) {
    const armName = gripTarget.arm === 'near' ? 'arm_l' : 'arm_r';
    const forearmName = gripTarget.arm === 'near' ? 'forearm_l' : 'forearm_r';
    const armIdx = spec.bones.findIndex((b) => b.name === armName);
    const forearmIdx = spec.bones.findIndex((b) => b.name === forearmName);
    if (armIdx >= 0 && forearmIdx >= 0) {
      const parentIdx = base.parentIndices[armIdx];
      const spineWorld = parentIdx >= 0 ? worldMats[parentIdx] : { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
      const armBone = spec.bones[armIdx];
      const forearmBone = spec.bones[forearmIdx];
      const lpArm = base.restLocalPos[armIdx];
      const lpFore = base.restLocalPos[forearmIdx];

      // Convert rendered canvas space back into unmirrored rig space
      const signX = mirrorX ? -1 : 1;
      const tx = 0.5 + (gripTarget.x - 0.5) / (signX * widthScale);
      const ty = gripTarget.y;

      // Live shoulder pivot in unmirrored rig space (includes idle breathing & sway)
      const shX = spineWorld.a * lpArm.x + spineWorld.c * lpArm.y + spineWorld.tx;
      const shY = spineWorld.b * lpArm.x + spineWorld.d * lpArm.y + spineWorld.ty;
      const spineAng = Math.atan2(spineWorld.b, spineWorld.a);

      // Rest bone lengths & angles (aim palm center at ~80% down forearm bone rather than fingertip edge)
      const v1x = armBone.tipX - armBone.restX;
      const v1y = armBone.tipY - armBone.restY;
      const L1 = Math.hypot(v1x, v1y);
      const restAng1 = Math.atan2(v1y, v1x);

      const v2x = forearmBone.tipX - forearmBone.restX;
      const v2y = forearmBone.tipY - forearmBone.restY;
      const L2 = Math.hypot(v2x, v2y) * 0.80;
      const restAng2 = Math.atan2(v2y, v2x);

      const dx = tx - shX;
      const dy = ty - shY;
      const dist = Math.max(Math.abs(L1 - L2) + 0.005, Math.min(L1 + L2 - 0.002, Math.hypot(dx, dy)));
      const baseAng = Math.atan2(dy, dx);
      const cosAlpha = (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist);
      const alpha = Math.acos(Math.max(-1, Math.min(1, cosAlpha)));

      // Bend elbow downward (+alpha when reaching right, -alpha when reaching left)
      const bendDir = dx >= 0 ? 1 : -1;
      const worldAng1 = baseAng + bendDir * alpha;
      const localRot1 = worldAng1 - restAng1 - spineAng;

      const localArm = makePoseMat(lpArm.x, lpArm.y, localRot1, 1, 1);
      worldMats[armIdx] = mulMat(spineWorld, localArm);
      skinMats[armIdx] = mulMat(worldMats[armIdx], base.invBind[armIdx]);

      // Exact live elbow pivot after applying IK rotation to upper arm
      const armWorld = worldMats[armIdx];
      const elX = armWorld.a * lpFore.x + armWorld.c * lpFore.y + armWorld.tx;
      const elY = armWorld.b * lpFore.x + armWorld.d * lpFore.y + armWorld.ty;
      const armWorldAng = Math.atan2(armWorld.b, armWorld.a);

      const worldAng2 = Math.atan2(ty - elY, tx - elX);
      const localRot2 = worldAng2 - restAng2 - armWorldAng;

      const localFore = makePoseMat(lpFore.x, lpFore.y, localRot2, 1, 1);
      worldMats[forearmIdx] = mulMat(armWorld, localFore);
      skinMats[forearmIdx] = mulMat(worldMats[forearmIdx], base.invBind[forearmIdx]);
    }
  }

  if (mode === 'bust') {
    // Warm vanity mirror glow behind portrait (drawn straight onto ctx so it stays outside shading mask)
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.06, W * 0.5, H * 0.5, W * 0.48);
    glow.addColorStop(0, 'rgba(255, 224, 170, 0.22)');
    glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Draw crisp texture + accessories onto compCtx, apply gentle portrait shading, then blit
    const breathDy = Math.sin(t * 2.2) * H * 0.008;
    const breathRot = Math.sin(t * 1.1) * 0.014;
    compCtx.save();
    compCtx.translate(W * 0.5, H * 0.52 + breathDy);
    compCtx.rotate(breathRot);
    compCtx.scale(widthScale * 2.15, 2.15);
    compCtx.translate(-W * 0.51, -H * 0.245);
    compCtx.drawImage(tex, 0, 0, W, H);

    const headIdx = spec.bones.findIndex((b) => b.name === 'head');
    const headIdentity: Matrix2D = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
    if (headIdx >= 0) {
      drawHeadAccessories(compCtx, base, headIdentity, app, W, t);
    }
    compCtx.restore();

    applyHeroWorldShading(compCtx, W, H, spec, lighting, 'bust');
    ctx.drawImage(heroCompCanvas, 0, 0);
    return true;
  }

  // 1) Draw triple grounded floor shadows (cast shadow + AO pool + shoe contact shadows)
  if (!hideGroundShadow) {
    drawGroundedHeroShadows(ctx, W, H, spec.groundY, isMoving, t);
  }

  // 2) Render layered articulated cutout parts (BOTH idle and walking!) in depth order on heroCompCanvas
  compCtx.save();
  compCtx.translate(W * 0.5, 0);
  compCtx.scale((mirrorX ? -1 : 1) * widthScale, 1);
  compCtx.translate(-W * 0.5, 0);

  for (let i = 0; i < cached.parts.length; i++) {
    const part = cached.parts[i];
    const m = skinMats[part.boneIdx];
    compCtx.save();
    compCtx.transform(m.a, m.b, m.c, m.d, m.tx * W, m.ty * H);
    compCtx.drawImage(part.canvas, part.bx * W, part.by * H, part.bw * W, part.bh * H);
    compCtx.restore();
  }

  const headIdx = spec.bones.findIndex((b) => b.name === 'head');
  const spineIdx = spec.bones.findIndex((b) => b.name === 'spine');
  const headSkin = skinMats[headIdx >= 0 ? headIdx : 0];
  const spineSkin = skinMats[spineIdx >= 0 ? spineIdx : 0];

  if (isNorth) {
    drawBackHairAndBag(compCtx, spineSkin, headSkin, app, W);
  } else {
    drawHeadAccessories(compCtx, base, headSkin, app, W, t);
  }
  compCtx.restore();

  // 3) Apply unified multi-layered form shadows, AO folds, atmospheric lighting & subtle grain (skipped in silhouette mode)
  applyHeroWorldShading(compCtx, W, H, spec, lighting, 'full', mirrorX);

  // 4) Blit cleanly without expensive per-frame canvas shadowBlur (grounded floor shadows are already drawn beneath feet)
  ctx.drawImage(heroCompCanvas, 0, 0);

  return true;
}
