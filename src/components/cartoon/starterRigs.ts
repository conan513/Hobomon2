import {
  BonePoseDelta,
  CartoonAnimState,
  CartoonArmatureSpec
} from '../../utils/dragonBonesMesh';

// Brand-new type-accurate cartoon starter illustrations matching Kanto #1 / #4 / #7 assignments:
// - szotyis_sanyi (#1, Szotyi + Dohány) -> Bagós Boti
// - aluljaro_arpi (#4, Paprika)         -> Parázs Pali
// - flakonos_feri (#7, Fröccs)          -> Szifonos Szabi
const BOTI_IMAGE_URL = '/src/assets/images/starter_boti_csoves_v3_1798263270000.jpg';
const PALI_IMAGE_URL = '/src/assets/images/starter_pali_csoves_v3_1798263271639.jpg';
const SZABI_IMAGE_URL = '/src/assets/images/starter_szabi_csoves_v3_1798263272276.jpg';

function makeStarterAnim(
  style: 'boti' | 'pali' | 'szabi',
  state: CartoonAnimState,
  t: number,
  phase: number
): Record<string, BonePoseDelta> {
  const s = t + phase * 1.1;

  if (state === 'lunge') {
    const thrust = Math.sin(s * 14);
    const push = Math.max(0, thrust);
    const lean = 0.08 + push * 0.14;
    return {
      pelvis: { dx: 0.02 + push * 0.026, dy: 0.012, rot: lean * 0.42 },
      spine: { rot: lean * 0.78, sx: 1.03, sy: 0.97 },
      head: { rot: -lean * 0.4 + thrust * 0.05, dy: 0.004 },
      arm_l: { rot: 0.28 + thrust * 0.16 },
      forearm_l: { rot: -0.22 - thrust * 0.14 },
      arm_r: { rot: -0.24 - push * 0.18, dx: 0.012 },
      forearm_r: { rot: 0.16 + push * 0.28 },
      leg_l: { rot: -0.14 - push * 0.08 },
      leg_r: { rot: 0.16 + push * 0.08 }
    };
  }

  if (state === 'hit') {
    const shake = Math.sin(s * 28);
    return {
      pelvis: { dx: -0.024 + shake * 0.012, dy: 0.018, rot: -0.1 },
      spine: { rot: -0.16 + shake * 0.045, sx: 0.95, sy: 1.05 },
      head: { rot: -0.18 - shake * 0.08, dy: -0.006 },
      arm_l: { rot: 0.46 + shake * 0.12 },
      forearm_l: { rot: 0.24 - shake * 0.14 },
      arm_r: { rot: 0.34 - shake * 0.12 },
      forearm_r: { rot: -0.35 + shake * 0.14 },
      leg_l: { rot: 0.12 },
      leg_r: { rot: -0.08 }
    };
  }

  if (state === 'happy') {
    const hop = Math.abs(Math.sin(s * 6.2));
    const sway = Math.sin(s * 3.1);
    const wave = Math.sin(s * 6.2);
    return {
      pelvis: { dy: -hop * 0.038, dx: sway * 0.012, rot: sway * 0.045 },
      spine: { rot: sway * 0.06, sx: 1 + (1 - hop) * 0.032, sy: 1 - (1 - hop) * 0.028 },
      head: { rot: -sway * 0.11, dy: -hop * 0.008 },
      arm_l: { rot: 0.32 + wave * 0.22 },
      forearm_l: { rot: 0.18 + Math.sin(s * 6.2 + 0.6) * 0.22 },
      arm_r: { rot: -0.22 - wave * 0.18 },
      forearm_r: { rot: -0.18 - Math.sin(s * 6.2 + 0.5) * 0.22 },
      leg_l: { rot: hop * 0.14 },
      leg_r: { rot: -hop * 0.14 }
    };
  }

  // Default: lively multi-part DragonBones-style cutout idle with independent elbow & leg motion!
  if (style === 'boti') {
    // Tired park-bench veteran: slouchy sway, lifts pipe to puff periodically, swings szotyi pouch loosely
    const br = Math.sin(s * 1.9);
    const sway = Math.sin(s * 1.15);
    const puff = Math.max(0, Math.sin(s * 1.55 + 0.4));
    const bagSwing = Math.sin(s * 1.9 + 0.7);
    return {
      pelvis: { dx: sway * 0.005, dy: Math.abs(br) * 0.006, rot: sway * 0.018 },
      spine: { rot: sway * 0.028, sx: 1 - br * 0.012, sy: 1 + br * 0.014 },
      head: { rot: -sway * 0.055 - puff * 0.06 + Math.sin(s * 0.9) * 0.032, dy: -br * 0.004 },
      arm_l: { rot: 0.06 + sway * 0.11 + bagSwing * 0.06 },
      forearm_l: { rot: -0.04 + bagSwing * 0.12 },
      arm_r: { rot: -0.04 - puff * 0.12 + sway * 0.04 },
      forearm_r: { rot: -0.08 - puff * 0.24 + Math.sin(s * 2.4) * 0.05 },
      leg_l: { rot: -sway * 0.035 },
      leg_r: { rot: -sway * 0.025 + Math.sin(s * 1.15 + 1.0) * 0.02 }
    };
  }

  if (style === 'pali') {
    // Twitchy manic underpass pyromaniac: bouncy knees, shakes chili sauce bottle, flicks lighter high
    const bounce = Math.sin(s * 4.4);
    const sway = Math.sin(s * 2.2);
    const twitch = Math.sin(s * 9.5) * (Math.sin(s * 1.9) > 0.45 ? 0.05 : 0.012);
    const shakeBottle = Math.sin(s * 5.2);
    return {
      pelvis: { dx: sway * 0.008, dy: (bounce * 0.5 + 0.5) * 0.015, rot: sway * 0.028 },
      spine: { rot: sway * 0.035 + bounce * 0.018, sx: 1 + bounce * 0.02, sy: 1 - bounce * 0.018 },
      head: { rot: -sway * 0.055 + twitch + Math.sin(s * 2.9) * 0.03, dy: bounce * 0.004 },
      arm_l: { rot: 0.10 + bounce * 0.11 + sway * 0.07 },
      forearm_l: { rot: -0.08 + shakeBottle * 0.18 },
      arm_r: { rot: -0.08 + bounce * 0.09 + twitch * 0.8 },
      forearm_r: { rot: -0.10 - Math.max(0, bounce) * 0.14 + twitch * 1.4 },
      leg_l: { rot: bounce * 0.065 },
      leg_r: { rot: -bounce * 0.065 }
    };
  }

  // Szifonos Szabi: jovial wobbly cellar-uncle sway, waves hanging hand, pumps & tilts glass soda siphon
  const breath = Math.sin(s * 2.35);
  const sway = Math.sin(s * 1.4);
  const spritzWave = Math.sin(s * 2.8);
  const spritzJolt = Math.sin(s * 6.2) * (Math.sin(s * 1.7) > 0.25 ? 0.08 : 0.02);
  return {
    pelvis: { dx: sway * 0.009, dy: Math.abs(breath) * 0.007, rot: sway * 0.028 },
    spine: { rot: sway * 0.034, sx: 1 - breath * 0.015, sy: 1 + breath * 0.018 },
    head: { rot: -sway * 0.065 + Math.sin(s * 1.25) * 0.035, dy: -breath * 0.003 },
    arm_l: { rot: 0.09 + sway * 0.13 + breath * 0.05 },
    forearm_l: { rot: 0.04 + Math.sin(s * 2.35 + 0.8) * 0.14 },
    arm_r: { rot: -0.06 + spritzWave * 0.08 },
    forearm_r: { rot: -0.05 + spritzWave * 0.12 - spritzJolt },
    leg_l: { rot: -sway * 0.042 },
    leg_r: { rot: -sway * 0.03 + Math.sin(s * 1.4 + 0.9) * 0.024 }
  };
}

export const CARTOON_STARTER_RIGS: Record<string, CartoonArmatureSpec> = {
  // Dex #1 · Szotyi + Dohány -> Bagós Boti (gaunt scruffy park-bench veteran)
  szotyis_sanyi: {
    id: 'szotyis_sanyi',
    imageUrl: BOTI_IMAGE_URL,
    chromaKey: 'blue',
    groundY: 0.96,
    shinyMode: 'autumn_toxic',
    eyes: [
      { cx: 0.562, cy: 0.194, rx: 0.022, ry: 0.013, skinColor: '#e8b896' },
      { cx: 0.621, cy: 0.189, rx: 0.019, ry: 0.012, skinColor: '#e8b896' }
    ],
    bones: [
      { name: 'root', parent: null, restX: 0.48, restY: 0.96, tipX: 0.48, tipY: 0.96, radius: 0.1 },
      { name: 'pelvis', parent: 'root', restX: 0.485, restY: 0.62, tipX: 0.485, tipY: 0.56, radius: 0.14 },
      { name: 'spine', parent: 'pelvis', restX: 0.485, restY: 0.55, tipX: 0.495, tipY: 0.31, radius: 0.13 },
      { name: 'head', parent: 'spine', restX: 0.525, restY: 0.295, tipX: 0.525, tipY: 0.06, radius: 0.16 },
      { name: 'arm_l', parent: 'spine', restX: 0.392, restY: 0.348, tipX: 0.358, tipY: 0.485, radius: 0.08 },
      { name: 'forearm_l', parent: 'arm_l', restX: 0.358, restY: 0.485, tipX: 0.368, tipY: 0.675, radius: 0.09 },
      { name: 'arm_r', parent: 'spine', restX: 0.578, restY: 0.378, tipX: 0.608, tipY: 0.468, radius: 0.08 },
      { name: 'forearm_r', parent: 'arm_r', restX: 0.608, restY: 0.468, tipX: 0.72, tipY: 0.34, radius: 0.11 },
      { name: 'leg_l', parent: 'pelvis', restX: 0.448, restY: 0.625, tipX: 0.448, tipY: 0.96, radius: 0.085 },
      { name: 'leg_r', parent: 'pelvis', restX: 0.548, restY: 0.625, tipX: 0.568, tipY: 0.94, radius: 0.085 }
    ],
    // True DragonBones-style layered cutout skeleton: independent legs, 2-segment arms, torso, head
    parts: [
      {
        name: 'leg_r',
        boneName: 'leg_r',
        zOrder: 10,
        polygon: [
          [0.495, 0.592],
          [0.598, 0.592],
          [0.620, 0.76],
          [0.618, 0.89],
          [0.676, 0.915],
          [0.676, 0.968],
          [0.500, 0.968],
          [0.500, 0.885],
          [0.515, 0.745],
          [0.495, 0.675]
        ],
        fillPatches: [
          { x: 0.546, y: 0.622, r: 0.048, sampleX: 0.548, sampleY: 0.695 }
        ]
      },
      {
        name: 'leg_l',
        boneName: 'leg_l',
        zOrder: 14,
        polygon: [
          [0.378, 0.592],
          [0.506, 0.592],
          [0.506, 0.72],
          [0.482, 0.895],
          [0.546, 0.942],
          [0.546, 0.988],
          [0.372, 0.988],
          [0.372, 0.915],
          [0.392, 0.735]
        ],
        fillPatches: [
          { x: 0.445, y: 0.622, r: 0.052, sampleX: 0.448, sampleY: 0.695 }
        ]
      },
      {
        name: 'arm_r',
        boneName: 'arm_r',
        zOrder: 18,
        // Tucked behind right edge of torso so shoulder pivots seamlessly inside the quilted jacket
        polygon: [
          [0.556, 0.325],
          [0.608, 0.342],
          [0.630, 0.468],
          [0.618, 0.516],
          [0.562, 0.512],
          [0.556, 0.415]
        ],
        fillPatches: [
          { x: 0.578, y: 0.378, r: 0.045, sampleX: 0.592, sampleY: 0.425, stroke: true }
        ]
      },
      {
        name: 'torso',
        boneName: 'spine',
        zOrder: 20,
        polygon: [
          [0.382, 0.285],
          [0.435, 0.245],
          [0.565, 0.255],
          [0.585, 0.345],
          [0.592, 0.475],
          [0.592, 0.612],
          [0.542, 0.648],
          [0.488, 0.668],
          [0.405, 0.638],
          [0.382, 0.585],
          [0.388, 0.415]
        ],
        fillPatches: [
          // Backing side-jacket fills so swinging arm_l outward never leaves a hollow torso
          { x: 0.405, y: 0.355, r: 0.048, ry: 0.062, sampleX: 0.445, sampleY: 0.455 },
          { x: 0.402, y: 0.485, r: 0.040, ry: 0.068, sampleX: 0.445, sampleY: 0.455 },
          // Backing trousers pelvis patch beneath rope belt so stepping wide never splits the crotch
          { x: 0.495, y: 0.635, r: 0.062, ry: 0.036, sampleX: 0.495, sampleY: 0.645 },
          // Neck stub behind tilted jaw
          { x: 0.515, y: 0.285, r: 0.034, sampleX: 0.525, sampleY: 0.285 }
        ]
      },
      {
        name: 'head',
        boneName: 'head',
        zOrder: 30,
        polygon: [
          [0.422, 0.015],
          [0.642, 0.015],
          [0.666, 0.19],
          [0.656, 0.28],
          [0.602, 0.332],
          [0.544, 0.326],
          [0.496, 0.295],
          [0.450, 0.276],
          [0.428, 0.202]
        ],
        fillPatches: [
          { x: 0.530, y: 0.286, r: 0.032, sampleX: 0.535, sampleY: 0.258 }
        ]
      },
      {
        name: 'arm_l',
        boneName: 'arm_l',
        zOrder: 34,
        polygon: [
          [0.295, 0.285],
          [0.422, 0.275],
          [0.404, 0.398],
          [0.398, 0.492],
          [0.295, 0.498]
        ],
        fillPatches: [
          { x: 0.388, y: 0.348, r: 0.044, ry: 0.048, sampleX: 0.362, sampleY: 0.398, stroke: true },
          { x: 0.358, y: 0.485, r: 0.036, sampleX: 0.356, sampleY: 0.455 }
        ]
      },
      {
        name: 'forearm_l',
        boneName: 'forearm_l',
        zOrder: 38,
        polygon: [
          [0.305, 0.472],
          [0.402, 0.472],
          [0.406, 0.585],
          [0.442, 0.615],
          [0.442, 0.728],
          [0.296, 0.738],
          [0.300, 0.632],
          [0.316, 0.582]
        ],
        fillPatches: [
          { x: 0.358, y: 0.485, r: 0.036, sampleX: 0.358, sampleY: 0.535, stroke: true }
        ]
      },
      {
        name: 'forearm_r',
        boneName: 'forearm_r',
        zOrder: 40,
        polygon: [
          [0.588, 0.438],
          [0.634, 0.388],
          [0.630, 0.275],
          [0.688, 0.268],
          [0.692, 0.082],
          [0.778, 0.082],
          [0.770, 0.392],
          [0.716, 0.440],
          [0.668, 0.514],
          [0.588, 0.516]
        ],
        fillPatches: [
          { x: 0.608, y: 0.468, r: 0.035, sampleX: 0.616, sampleY: 0.455, stroke: true }
        ]
      }
    ],
    samplePose: (state, t, phase) => makeStarterAnim('boti', state, t, phase),
    drawPropsOverlay(ctx, bones, size, t, isShiny, state) {
      // Rising translucent smoke puff drifting up from the battered wooden pipe bowl
      const propBone = bones.get('forearm_r') ?? bones.get('arm_r');
      if (!propBone) return;
      const count = state === 'lunge' ? 4 : 2;
      for (let i = 0; i < count; i++) {
        const p = (t * 0.55 + i / count) % 1;
        const bx = 0.722 + Math.sin(p * Math.PI * 2 + i) * 0.022;
        const by = 0.305 - p * 0.19;
        const px = (propBone.a * bx + propBone.c * by + propBone.tx) * size;
        const py = (propBone.b * bx + propBone.d * by + propBone.ty) * size;
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.42;
        ctx.fillStyle = isShiny ? '#bef264' : '#d8b4fe';
        ctx.beginPath();
        ctx.arc(px, py, size * (0.011 + p * 0.018), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  },

  // Dex #4 · Paprika -> Parázs Pali (manic stocky underpass pyromaniac)
  aluljaro_arpi: {
    id: 'aluljaro_arpi',
    imageUrl: PALI_IMAGE_URL,
    chromaKey: 'green',
    groundY: 0.96,
    shinyMode: 'blue_flame',
    eyes: [
      { cx: 0.506, cy: 0.214, rx: 0.023, ry: 0.019, skinColor: '#f0b38e' },
      { cx: 0.587, cy: 0.205, rx: 0.020, ry: 0.017, skinColor: '#f0b38e' }
    ],
    bones: [
      { name: 'root', parent: null, restX: 0.49, restY: 0.96, tipX: 0.49, tipY: 0.96, radius: 0.1 },
      { name: 'pelvis', parent: 'root', restX: 0.495, restY: 0.66, tipX: 0.495, tipY: 0.58, radius: 0.145 },
      { name: 'spine', parent: 'pelvis', restX: 0.495, restY: 0.58, tipX: 0.495, tipY: 0.33, radius: 0.135 },
      { name: 'head', parent: 'spine', restX: 0.498, restY: 0.305, tipX: 0.498, tipY: 0.06, radius: 0.165 },
      { name: 'arm_l', parent: 'spine', restX: 0.345, restY: 0.388, tipX: 0.278, tipY: 0.525, radius: 0.085 },
      { name: 'forearm_l', parent: 'arm_l', restX: 0.278, restY: 0.525, tipX: 0.295, tipY: 0.655, radius: 0.095 },
      { name: 'arm_r', parent: 'spine', restX: 0.625, restY: 0.415, tipX: 0.682, tipY: 0.488, radius: 0.085 },
      { name: 'forearm_r', parent: 'arm_r', restX: 0.682, restY: 0.488, tipX: 0.775, tipY: 0.34, radius: 0.11 },
      { name: 'leg_l', parent: 'pelvis', restX: 0.425, restY: 0.66, tipX: 0.39, tipY: 0.95, radius: 0.09 },
      { name: 'leg_r', parent: 'pelvis', restX: 0.582, restY: 0.66, tipX: 0.62, tipY: 0.94, radius: 0.09 }
    ],
    parts: [
      {
        name: 'leg_r',
        boneName: 'leg_r',
        zOrder: 10,
        polygon: [
          [0.495, 0.612],
          [0.646, 0.612],
          [0.674, 0.755],
          [0.668, 0.875],
          [0.730, 0.915],
          [0.724, 0.968],
          [0.532, 0.968],
          [0.540, 0.892],
          [0.576, 0.778],
          [0.512, 0.685]
        ],
        fillPatches: [
          { x: 0.572, y: 0.648, r: 0.064, sampleX: 0.582, sampleY: 0.725 }
        ]
      },
      {
        name: 'leg_l',
        boneName: 'leg_l',
        zOrder: 14,
        polygon: [
          [0.352, 0.612],
          [0.518, 0.612],
          [0.496, 0.752],
          [0.466, 0.898],
          [0.488, 0.988],
          [0.292, 0.988],
          [0.312, 0.888],
          [0.342, 0.728]
        ],
        fillPatches: [
          { x: 0.432, y: 0.648, r: 0.066, sampleX: 0.422, sampleY: 0.725 }
        ]
      },
      {
        // Both maroon hoodie upper arms tuck right behind Pali's frayed sleeveless orange puffer vest!
        name: 'arm_r',
        boneName: 'arm_r',
        zOrder: 18,
        polygon: [
          [0.602, 0.382],
          [0.692, 0.412],
          [0.720, 0.518],
          [0.652, 0.548],
          [0.610, 0.482]
        ],
        fillPatches: [
          { x: 0.625, y: 0.425, r: 0.046, sampleX: 0.665, sampleY: 0.468, stroke: true }
        ]
      },
      {
        name: 'arm_l',
        boneName: 'arm_l',
        zOrder: 19,
        polygon: [
          [0.222, 0.352],
          [0.368, 0.342],
          [0.346, 0.492],
          [0.316, 0.548],
          [0.222, 0.538]
        ],
        fillPatches: [
          { x: 0.338, y: 0.392, r: 0.048, sampleX: 0.295, sampleY: 0.445, stroke: true },
          { x: 0.278, y: 0.525, r: 0.042, sampleX: 0.285, sampleY: 0.495 }
        ]
      },
      {
        name: 'torso',
        boneName: 'spine',
        zOrder: 20,
        polygon: [
          [0.330, 0.268],
          [0.614, 0.268],
          [0.638, 0.428],
          [0.650, 0.562],
          [0.636, 0.662],
          [0.506, 0.698],
          [0.364, 0.668],
          [0.346, 0.548],
          [0.340, 0.362]
        ],
        fillPatches: [
          { x: 0.498, y: 0.662, r: 0.068, ry: 0.036, sampleX: 0.502, sampleY: 0.682 },
          { x: 0.498, y: 0.345, r: 0.042, sampleX: 0.505, sampleY: 0.345 }
        ]
      },
      {
        name: 'head',
        boneName: 'head',
        zOrder: 30,
        polygon: [
          [0.322, 0.015],
          [0.670, 0.015],
          [0.674, 0.255],
          [0.628, 0.376],
          [0.534, 0.384],
          [0.460, 0.366],
          [0.442, 0.312],
          [0.390, 0.286],
          [0.324, 0.232]
        ],
        fillPatches: [
          { x: 0.498, y: 0.348, r: 0.038, sampleX: 0.508, sampleY: 0.325 }
        ]
      },
      {
        name: 'forearm_l',
        boneName: 'forearm_l',
        zOrder: 38,
        polygon: [
          [0.222, 0.512],
          [0.320, 0.512],
          [0.330, 0.622],
          [0.404, 0.646],
          [0.404, 0.722],
          [0.210, 0.734],
          [0.210, 0.620],
          [0.236, 0.592]
        ],
        fillPatches: [
          { x: 0.278, y: 0.525, r: 0.042, sampleX: 0.282, sampleY: 0.558, stroke: true }
        ]
      },
      {
        name: 'forearm_r',
        boneName: 'forearm_r',
        zOrder: 40,
        polygon: [
          [0.652, 0.462],
          [0.702, 0.388],
          [0.704, 0.218],
          [0.838, 0.218],
          [0.838, 0.398],
          [0.792, 0.452],
          [0.730, 0.540],
          [0.658, 0.540]
        ],
        fillPatches: [
          { x: 0.682, y: 0.488, r: 0.040, sampleX: 0.695, sampleY: 0.478, stroke: true }
        ]
      }
    ],
    samplePose: (state, t, phase) => makeStarterAnim('pali', state, t, phase),
    drawPropsOverlay(ctx, bones, size, t, isShiny, state) {
      // Warm animated flame glow halo pulsing around the brass storm lighter flame
      const propBone = bones.get('forearm_r') ?? bones.get('arm_r');
      if (!propBone) return;
      const fx = (propBone.a * 0.782 + propBone.c * 0.258 + propBone.tx) * size;
      const fy = (propBone.b * 0.782 + propBone.d * 0.258 + propBone.ty) * size;
      const flick = 0.75 + 0.25 * Math.sin(t * 16 + Math.sin(t * 7));
      const radius = size * (state === 'lunge' ? 0.12 : 0.088) * flick;
      ctx.save();
      const grad = ctx.createRadialGradient(fx, fy, size * 0.008, fx, fy, radius);
      if (isShiny) {
        grad.addColorStop(0, 'rgba(186, 230, 253, 0.72)');
        grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.34)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      } else {
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
        grad.addColorStop(0.5, 'rgba(249, 115, 22, 0.34)');
        grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(fx, fy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  },

  // Dex #7 · Fröccs -> Szifonos Szabi (pot-bellied walrus-mustachioed old street-wino)
  flakonos_feri: {
    id: 'flakonos_feri',
    imageUrl: SZABI_IMAGE_URL,
    chromaKey: 'green',
    groundY: 0.95,
    shinyMode: 'royal_violet',
    eyes: [
      { cx: 0.515, cy: 0.193, rx: 0.021, ry: 0.012, skinColor: '#eeb79b' },
      { cx: 0.594, cy: 0.187, rx: 0.019, ry: 0.012, skinColor: '#eeb79b' }
    ],
    bones: [
      { name: 'root', parent: null, restX: 0.49, restY: 0.95, tipX: 0.49, tipY: 0.95, radius: 0.1 },
      { name: 'pelvis', parent: 'root', restX: 0.495, restY: 0.65, tipX: 0.495, tipY: 0.58, radius: 0.155 },
      { name: 'spine', parent: 'pelvis', restX: 0.495, restY: 0.57, tipX: 0.495, tipY: 0.34, radius: 0.145 },
      { name: 'head', parent: 'spine', restX: 0.508, restY: 0.305, tipX: 0.508, tipY: 0.06, radius: 0.17 },
      { name: 'arm_l', parent: 'spine', restX: 0.352, restY: 0.365, tipX: 0.278, tipY: 0.515, radius: 0.088 },
      { name: 'forearm_l', parent: 'arm_l', restX: 0.278, restY: 0.515, tipX: 0.292, tipY: 0.665, radius: 0.095 },
      { name: 'arm_r', parent: 'spine', restX: 0.628, restY: 0.368, tipX: 0.712, tipY: 0.455, radius: 0.09 },
      { name: 'forearm_r', parent: 'arm_r', restX: 0.712, restY: 0.455, tipX: 0.805, tipY: 0.33, radius: 0.12 },
      { name: 'leg_l', parent: 'pelvis', restX: 0.415, restY: 0.66, tipX: 0.41, tipY: 0.94, radius: 0.09 },
      { name: 'leg_r', parent: 'pelvis', restX: 0.582, restY: 0.66, tipX: 0.60, tipY: 0.94, radius: 0.09 }
    ],
    parts: [
      {
        name: 'leg_r',
        boneName: 'leg_r',
        zOrder: 10,
        polygon: [
          [0.502, 0.612],
          [0.672, 0.612],
          [0.672, 0.755],
          [0.650, 0.855],
          [0.714, 0.900],
          [0.714, 0.958],
          [0.532, 0.958],
          [0.532, 0.835],
          [0.562, 0.755],
          [0.502, 0.678]
        ],
        fillPatches: [
          { x: 0.585, y: 0.648, r: 0.068, sampleX: 0.592, sampleY: 0.725 }
        ]
      },
      {
        name: 'leg_l',
        boneName: 'leg_l',
        zOrder: 14,
        polygon: [
          [0.310, 0.612],
          [0.518, 0.612],
          [0.480, 0.785],
          [0.470, 0.875],
          [0.498, 0.925],
          [0.498, 0.980],
          [0.336, 0.980],
          [0.336, 0.818],
          [0.310, 0.708]
        ],
        fillPatches: [
          { x: 0.415, y: 0.648, r: 0.070, sampleX: 0.402, sampleY: 0.725 }
        ]
      },
      {
        name: 'arm_r',
        boneName: 'arm_r',
        zOrder: 18,
        // Tucked right behind Szabi's blue jacket edge so raised siphon arm swings cleanly
        polygon: [
          [0.612, 0.308],
          [0.708, 0.332],
          [0.745, 0.455],
          [0.688, 0.498],
          [0.622, 0.460]
        ],
        fillPatches: [
          { x: 0.635, y: 0.375, r: 0.052, sampleX: 0.665, sampleY: 0.392, stroke: true }
        ]
      },
      {
        name: 'torso',
        boneName: 'spine',
        zOrder: 20,
        polygon: [
          [0.328, 0.252],
          [0.638, 0.252],
          [0.662, 0.440],
          [0.664, 0.616],
          [0.595, 0.668],
          [0.490, 0.706],
          [0.364, 0.676],
          [0.320, 0.616],
          [0.320, 0.430]
        ],
        fillPatches: [
          // Blue jacket backing behind left arm shoulder socket
          { x: 0.368, y: 0.375, r: 0.052, ry: 0.068, sampleX: 0.392, sampleY: 0.455 },
          { x: 0.358, y: 0.485, r: 0.044, ry: 0.072, sampleX: 0.392, sampleY: 0.455 },
          // Dark trouser pelvis backing behind rope belt
          { x: 0.495, y: 0.665, r: 0.072, ry: 0.036, sampleX: 0.485, sampleY: 0.675 },
          // Neck/collar backing
          { x: 0.515, y: 0.325, r: 0.046, sampleX: 0.525, sampleY: 0.325 }
        ]
      },
      {
        name: 'head',
        boneName: 'head',
        zOrder: 30,
        polygon: [
          [0.332, 0.022],
          [0.664, 0.022],
          [0.664, 0.230],
          [0.636, 0.346],
          [0.560, 0.366],
          [0.468, 0.354],
          [0.414, 0.306],
          [0.340, 0.280]
        ],
        fillPatches: [
          { x: 0.515, y: 0.326, r: 0.042, sampleX: 0.525, sampleY: 0.305 }
        ]
      },
      {
        name: 'arm_l',
        boneName: 'arm_l',
        zOrder: 34,
        polygon: [
          [0.220, 0.328],
          [0.376, 0.295],
          [0.346, 0.455],
          [0.318, 0.528],
          [0.220, 0.522]
        ],
        fillPatches: [
          { x: 0.338, y: 0.355, r: 0.054, ry: 0.056, sampleX: 0.315, sampleY: 0.422, stroke: true },
          { x: 0.278, y: 0.515, r: 0.045, sampleX: 0.278, sampleY: 0.465 }
        ]
      },
      {
        name: 'forearm_l',
        boneName: 'forearm_l',
        zOrder: 38,
        polygon: [
          [0.225, 0.498],
          [0.330, 0.498],
          [0.334, 0.692],
          [0.296, 0.718],
          [0.236, 0.708],
          [0.236, 0.610]
        ],
        fillPatches: [
          { x: 0.278, y: 0.515, r: 0.045, sampleX: 0.278, sampleY: 0.548, stroke: true }
        ]
      },
      {
        name: 'forearm_r',
        boneName: 'forearm_r',
        zOrder: 40,
        polygon: [
          [0.684, 0.422],
          [0.732, 0.342],
          [0.738, 0.182],
          [0.922, 0.182],
          [0.922, 0.448],
          [0.816, 0.468],
          [0.746, 0.500],
          [0.688, 0.498]
        ],
        fillPatches: [
          { x: 0.712, y: 0.455, r: 0.042, sampleX: 0.720, sampleY: 0.445, stroke: true }
        ]
      }
    ],
    samplePose: (state, t, phase) => makeStarterAnim('szabi', state, t, phase),
    drawPropsOverlay(ctx, bones, size, t, isShiny, state) {
      // Animated fizzy spritz droplets popping off the szódásszifon nozzle
      const propBone = bones.get('forearm_r') ?? bones.get('arm_r');
      if (!propBone) return;
      const count = state === 'lunge' ? 4 : 2;
      for (let i = 0; i < count; i++) {
        const p = (t * (state === 'lunge' ? 2.4 : 0.95) + i / count) % 1;
        const bx = 0.812 + p * 0.08;
        const by = 0.245 - Math.sin(p * Math.PI) * 0.028 + p * 0.068;
        const px = (propBone.a * bx + propBone.c * by + propBone.tx) * size;
        const py = (propBone.b * bx + propBone.d * by + propBone.ty) * size;
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.85;
        ctx.fillStyle = isShiny ? '#f0abfc' : '#e0f2fe';
        ctx.strokeStyle = '#1f1612';
        ctx.lineWidth = Math.max(0.8, size * 0.005);
        ctx.beginPath();
        ctx.arc(px, py, size * (0.011 - p * 0.003), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }
};

export function hasCartoonStarterRig(speciesId: string): boolean {
  return Boolean(CARTOON_STARTER_RIGS[speciesId]);
}
