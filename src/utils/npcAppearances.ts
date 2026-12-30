import { MapNpc, PlayerAppearance } from '../types/game';

const DEFAULT_SKIN_TONES = ['#f1be9e', '#e9b28f', '#f4c7a8', '#dc9f7a', '#f0c0a0', '#e3a682'];

function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const NAMED_PRESETS: Record<string, PlayerAppearance> = {
  // === Story / Named Map NPCs (Bob's Burgers × Budapest neighborhood designs) ===
  panel_pista: {
    name: 'Őrmester Pista',
    gender: 'fiú',
    headShape: 'square',
    bodyBuild: 'stocky',
    bodyShape: 'inverted_triangle',
    skinTone: '#e8b18c',
    hairStyle: 'short',
    hairColor: '#4b433c',
    hatStyle: 'cap_black',
    jacketColor: '#213554',
    pantsColor: '#1f2937',
    bottomStyle: 'pants',
    bagStyle: 'none',
    hasGlasses: false,
    hasBeard: true,
    expression: 'determined'
  },
  parking_mechanic_joci: {
    name: 'Bütykölős Joci bá',
    gender: 'fiú',
    headShape: 'square',
    bodyBuild: 'stocky',
    bodyShape: 'apple',
    skinTone: '#e4a782',
    hairStyle: 'bald',
    hairColor: '#6f6a64',
    hatStyle: 'beanie',
    jacketColor: '#2f5678',
    pantsColor: '#28313e',
    bottomStyle: 'pants',
    bagStyle: 'satchel',
    bagColor: '#5c422c',
    hasGlasses: false,
    hasBeard: true,
    expression: 'smug'
  },
  trafik_shopkeeper: {
    name: 'Trafikos Pityu',
    gender: 'fiú',
    headShape: 'round',
    bodyBuild: 'chubby',
    bodyShape: 'apple',
    skinTone: '#f1be9e',
    hairStyle: 'short',
    hairColor: '#5c3d28',
    hatStyle: 'none',
    jacketColor: '#7f242c',
    pantsColor: '#334155',
    bottomStyle: 'pants',
    bagStyle: 'none',
    hasGlasses: true,
    hasBeard: true,
    expression: 'smug'
  },
  playground_granny_marika: {
    name: 'Marika néni',
    gender: 'lány',
    headShape: 'round',
    bodyBuild: 'chubby',
    bodyShape: 'pear',
    skinTone: '#f0c4aa',
    hairStyle: 'bun',
    hairColor: '#a8afb8',
    hatStyle: 'beret',
    jacketColor: '#7c3f63',
    pantsColor: '#3d414e',
    bottomStyle: 'pleated_skirt',
    bagStyle: 'purse',
    bagColor: '#5e3424',
    hasGlasses: true,
    hasBeard: false,
    hasEarrings: true,
    hasMakeup: true,
    expression: 'gentle'
  },
  prof_tibi: {
    name: 'Professzor Tibi bácsi',
    gender: 'fiú',
    headShape: 'classic',
    bodyBuild: 'skinny',
    bodyShape: 'rectangle',
    skinTone: '#edc0a2',
    hairStyle: 'wavy',
    hairColor: '#98a0a8',
    hatStyle: 'beret',
    jacketColor: '#3d584f',
    pantsColor: '#3d3932',
    bottomStyle: 'pants',
    bagStyle: 'satchel',
    bagColor: '#69472b',
    hasGlasses: true,
    hasBeard: true,
    expression: 'happy'
  },
  bkk_zsolti: {
    name: 'BKK Ellenőr Zsolti',
    gender: 'fiú',
    headShape: 'square',
    bodyBuild: 'athletic',
    bodyShape: 'inverted_triangle',
    skinTone: '#e6ad89',
    hairStyle: 'short',
    hairColor: '#362a22',
    hatStyle: 'cap_black',
    jacketColor: '#253966',
    pantsColor: '#1e2533',
    bottomStyle: 'pants',
    bagStyle: 'tactical',
    bagColor: '#2b3444',
    hasGlasses: true,
    hasBeard: true,
    expression: 'determined'
  },
  lottozo_jolika: {
    name: 'Sorsjegyes Jolika',
    gender: 'lány',
    headShape: 'heart',
    bodyBuild: 'normal',
    bodyShape: 'hourglass',
    skinTone: '#f3c6a8',
    hairStyle: 'bob',
    hairColor: '#8d4830',
    hatStyle: 'headband',
    jacketColor: '#2f6d6c',
    pantsColor: '#3c3947',
    bottomStyle: 'skirt',
    bagStyle: 'purse',
    bagColor: '#8f4739',
    hasGlasses: false,
    hasBeard: false,
    hasEarrings: true,
    hasMakeup: true,
    expression: 'happy'
  },
  kozter_geza: {
    name: 'Közterületes Géza',
    gender: 'fiú',
    headShape: 'wide',
    bodyBuild: 'heavy',
    bodyShape: 'apple',
    skinTone: '#df9f7a',
    hairStyle: 'bald',
    hairColor: '#56524e',
    hatStyle: 'cap_black',
    jacketColor: '#2d3f36',
    pantsColor: '#20262b',
    bottomStyle: 'pants',
    bagStyle: 'none',
    hasGlasses: false,
    hasBeard: true,
    expression: 'determined'
  },
  csardas_icuka: {
    name: 'Csárdás Icuka néni',
    gender: 'lány',
    headShape: 'round',
    bodyBuild: 'chubby',
    bodyShape: 'pear',
    skinTone: '#efb996',
    hairStyle: 'bun',
    hairColor: '#6f4c36',
    hatStyle: 'none',
    jacketColor: '#9c2d37',
    pantsColor: '#3a3234',
    bottomStyle: 'pleated_skirt',
    bagStyle: 'tote',
    bagColor: '#8a6642',
    hasGlasses: false,
    hasBeard: false,
    hasEarrings: true,
    hasMakeup: true,
    expression: 'happy'
  },
  // === Ambient Vignette Named Characters ===
  c1a: {
    name: 'Marika néni',
    gender: 'lány',
    headShape: 'round',
    bodyBuild: 'chubby',
    bodyShape: 'pear',
    skinTone: '#f0c4aa',
    hairStyle: 'bun',
    hairColor: '#a8afb8',
    hatStyle: 'beret',
    jacketColor: '#6d3f5e',
    pantsColor: '#3c414d',
    bottomStyle: 'skirt',
    bagStyle: 'purse',
    bagColor: '#5e3424',
    hasGlasses: true,
    hasBeard: false,
    hasEarrings: true,
    expression: 'gentle'
  },
  c1b: {
    name: 'Bözsi néni',
    gender: 'lány',
    headShape: 'pear',
    bodyBuild: 'stocky',
    bodyShape: 'apple',
    skinTone: '#ebbba0',
    hairStyle: 'bob',
    hairColor: '#98a0ab',
    hatStyle: 'none',
    jacketColor: '#3f5f58',
    pantsColor: '#353d47',
    bottomStyle: 'pants',
    bagStyle: 'tote',
    bagColor: '#8d6e48',
    hasGlasses: false,
    hasBeard: false,
    hasEarrings: true,
    expression: 'surprised'
  },
  c8a: {
    name: 'Szomszédnő',
    gender: 'lány',
    headShape: 'heart',
    bodyBuild: 'normal',
    bodyShape: 'balanced',
    skinTone: '#f3c5a6',
    hairStyle: 'wavy',
    hairColor: '#684430',
    hatStyle: 'beanie',
    jacketColor: '#7a4b5d',
    pantsColor: '#2f3542',
    bottomStyle: 'pants',
    bagStyle: 'tote',
    bagColor: '#6b5340',
    hasGlasses: true,
    hasBeard: false,
    hasEarrings: true,
    expression: 'sleepy'
  },
  c11a: {
    name: 'Klári',
    gender: 'lány',
    headShape: 'slim',
    bodyBuild: 'skinny',
    bodyShape: 'hourglass',
    skinTone: '#f4c8aa',
    hairStyle: 'ponytail',
    hairColor: '#9a6838',
    hatStyle: 'none',
    jacketColor: '#486a85',
    pantsColor: '#2e3442',
    bottomStyle: 'skirt',
    bagStyle: 'purse',
    bagColor: '#4a312c',
    hasGlasses: false,
    hasBeard: false,
    hasEarrings: true,
    hasMakeup: true,
    expression: 'smug'
  },
  c11b: {
    name: 'Éva',
    gender: 'lány',
    headShape: 'round',
    bodyBuild: 'normal',
    bodyShape: 'pear',
    skinTone: '#ecc0a2',
    hairStyle: 'bob',
    hairColor: '#3a2b22',
    hatStyle: 'beret',
    jacketColor: '#80523c',
    pantsColor: '#353844',
    bottomStyle: 'pants',
    bagStyle: 'mini_backpack',
    bagColor: '#563c30',
    hasGlasses: true,
    hasBeard: false,
    hasEarrings: true,
    expression: 'surprised'
  },
  v_phone_1: {
    name: 'Telefonáló',
    gender: 'lány',
    headShape: 'heart',
    bodyBuild: 'skinny',
    bodyShape: 'balanced',
    skinTone: '#f1be9e',
    hairStyle: 'ponytail',
    hairColor: '#6b4226',
    hatStyle: 'beanie',
    jacketColor: '#2f657d',
    pantsColor: '#313946',
    bottomStyle: 'pants',
    bagStyle: 'tote',
    bagColor: '#4c5b6e',
    hasGlasses: false,
    hasBeard: false,
    hasEarrings: true,
    expression: 'sleepy'
  },
  v_phone_2: {
    name: 'Lakó',
    gender: 'fiú',
    headShape: 'square',
    bodyBuild: 'normal',
    bodyShape: 'rectangle',
    skinTone: '#e8b08e',
    hairStyle: 'short',
    hairColor: '#3d332c',
    hatStyle: 'none',
    jacketColor: '#4c525e',
    pantsColor: '#2d3440',
    bottomStyle: 'pants',
    bagStyle: 'satchel',
    bagColor: '#5a402c',
    hasGlasses: true,
    hasBeard: true,
    expression: 'determined'
  },
  v_phone_6: {
    name: 'Futár',
    gender: 'fiú',
    headShape: 'slim',
    bodyBuild: 'skinny',
    bodyShape: 'inverted_triangle',
    skinTone: '#f1be9e',
    hairStyle: 'messy',
    hairColor: '#3b2b20',
    hatStyle: 'cap_red',
    jacketColor: '#b4482a',
    pantsColor: '#2c3543',
    bottomStyle: 'pants',
    bagStyle: 'tactical',
    bagColor: '#3b424f',
    hasGlasses: false,
    hasBeard: false,
    expression: 'surprised'
  },
  v_phone_7: {
    name: 'Fázós lakó',
    gender: 'lány',
    headShape: 'round',
    bodyBuild: 'normal',
    bodyShape: 'pear',
    skinTone: '#f4c7ab',
    hairStyle: 'long',
    hairColor: '#8d5b34',
    hatStyle: 'beanie',
    jacketColor: '#3c4c6e',
    pantsColor: '#2d3138',
    bottomStyle: 'pants',
    bagStyle: 'mini_backpack',
    bagColor: '#6b3b3c',
    hasGlasses: false,
    hasBeard: false,
    expression: 'sleepy'
  },
  e2a: {
    name: 'Állatbarát',
    gender: 'lány',
    headShape: 'heart',
    bodyBuild: 'skinny',
    bodyShape: 'balanced',
    skinTone: '#f2c1a2',
    hairStyle: 'wavy',
    hairColor: '#7a4d2c',
    hatStyle: 'headband',
    jacketColor: '#4f7348',
    pantsColor: '#3d4f60',
    bottomStyle: 'pants',
    bagStyle: 'satchel',
    bagColor: '#7c5c3e',
    hasGlasses: false,
    hasBeard: false,
    hasEarrings: true,
    expression: 'happy'
  },
  e2b: {
    name: 'Lakó',
    gender: 'fiú',
    headShape: 'wide',
    bodyBuild: 'stocky',
    bodyShape: 'apple',
    skinTone: '#e6ae8c',
    hairStyle: 'bald',
    hairColor: '#6d6b68',
    hatStyle: 'cap_black',
    jacketColor: '#364459',
    pantsColor: '#2b323d',
    bottomStyle: 'pants',
    bagStyle: 'none',
    hasGlasses: false,
    hasBeard: true,
    expression: 'determined'
  },
  e4a: {
    name: 'Éjjeliőr',
    gender: 'fiú',
    headShape: 'square',
    bodyBuild: 'heavy',
    bodyShape: 'rectangle',
    skinTone: '#e5ad89',
    hairStyle: 'short',
    hairColor: '#47433f',
    hatStyle: 'cap_black',
    jacketColor: '#1f2d42',
    pantsColor: '#1d2430',
    bottomStyle: 'pants',
    bagStyle: 'none',
    hasGlasses: false,
    hasBeard: true,
    expression: 'determined'
  },
  c9a: {
    name: 'Szerelő',
    gender: 'fiú',
    headShape: 'square',
    bodyBuild: 'stocky',
    bodyShape: 'inverted_triangle',
    skinTone: '#e7af8b',
    hairStyle: 'short',
    hairColor: '#3d2a1c',
    hatStyle: 'beanie',
    jacketColor: '#33597a',
    pantsColor: '#2e3845',
    bottomStyle: 'pants',
    bagStyle: 'classic',
    bagColor: '#5c4b37',
    hasGlasses: false,
    hasBeard: true,
    expression: 'smug'
  }
};

const VARIANT_JACKETS: Record<string, string[]> = {
  prof: ['#364d6b', '#4d5c6e', '#584863', '#2e5152', '#5b4b38'],
  inspector: ['#26374f', '#363d4a', '#2d4548', '#423931', '#2f3e52', '#3c4943'],
  shopkeeper: ['#7a342c', '#5e4b2c', '#3d5c3e', '#633d54', '#854e32'],
  villager: [
    '#4f6948',
    '#6b4e38',
    '#3e5d75',
    '#6e424c',
    '#555b66',
    '#8a5d36',
    '#4c5f6e',
    '#754e60',
    '#2f5d5a',
    '#7a3e38',
    '#4b4f73',
    '#636a46',
    '#8c6a4a',
    '#394c61',
    '#915238',
    '#5d435f'
  ]
};

const VARIANT_PANTS = [
  '#2f3846',
  '#3d3935',
  '#2a333f',
  '#424b57',
  '#353e38',
  '#3c3442',
  '#4a4339',
  '#26323c'
];
const HAIR_COLORS = [
  '#2e241d',
  '#543825',
  '#785032',
  '#3f3d3b',
  '#9ea5ae',
  '#6e4a2a',
  '#8c4930',
  '#a6834e',
  '#302c2f'
];
const MALE_HAIRS: PlayerAppearance['hairStyle'][] = ['short', 'messy', 'bald', 'wavy'];
const FEMALE_HAIRS: PlayerAppearance['hairStyle'][] = ['long', 'ponytail', 'bob', 'bun', 'wavy'];
const MALE_HATS: PlayerAppearance['hatStyle'][] = ['none', 'cap_black', 'beanie', 'hood', 'cap_red'];
const FEMALE_HATS: PlayerAppearance['hatStyle'][] = ['none', 'beanie', 'beret', 'headband', 'sunhat'];
const HEAD_SHAPES: NonNullable<PlayerAppearance['headShape']>[] = [
  'classic',
  'slim',
  'round',
  'square',
  'pear',
  'heart',
  'wide'
];
const BODY_BUILDS: NonNullable<PlayerAppearance['bodyBuild']>[] = [
  'skinny',
  'normal',
  'athletic',
  'chubby',
  'stocky',
  'heavy'
];
const BODY_SHAPES: NonNullable<PlayerAppearance['bodyShape']>[] = [
  'balanced',
  'inverted_triangle',
  'pear',
  'rectangle',
  'apple',
  'hourglass'
];

/**
 * Maps any humanoid NPC (variant + npcId) to a distinctive Bob's Burgers-style
 * high-resolution character appearance matching the player character.
 */
export function getNpcAppearance(
  variant: MapNpc['spriteVariant'],
  npcId?: string
): PlayerAppearance {
  if (npcId && NAMED_PRESETS[npcId]) {
    return NAMED_PRESETS[npcId];
  }

  const h = hashStr(`${variant}:${npcId ?? 'default'}`);
  const isFemale =
    variant === 'villager' ? (h % 10) < 5 : variant === 'inspector' ? (h % 10) < 3 : (h % 10) < 2;
  const jackets = VARIANT_JACKETS[variant] || VARIANT_JACKETS.villager;
  const skirtRoll = (h >>> 18) % 4;
  const bottomStyle: PlayerAppearance['bottomStyle'] = isFemale
    ? skirtRoll === 0
      ? 'pleated_skirt'
      : skirtRoll === 1
      ? 'skirt'
      : 'pants'
    : 'pants';

  return {
    name: npcId ?? variant,
    gender: isFemale ? 'lány' : 'fiú',
    headShape: HEAD_SHAPES[(h >>> 1) % HEAD_SHAPES.length],
    bodyBuild:
      variant === 'inspector'
        ? (['athletic', 'stocky', 'heavy'] as const)[(h >>> 4) % 3]
        : variant === 'prof'
        ? (['skinny', 'normal', 'chubby'] as const)[(h >>> 4) % 3]
        : BODY_BUILDS[(h >>> 4) % BODY_BUILDS.length],
    bodyShape: BODY_SHAPES[(h >>> 7) % BODY_SHAPES.length],
    skinTone: DEFAULT_SKIN_TONES[h % DEFAULT_SKIN_TONES.length],
    hairStyle: isFemale
      ? FEMALE_HAIRS[(h >>> 3) % FEMALE_HAIRS.length]
      : MALE_HAIRS[(h >>> 3) % MALE_HAIRS.length],
    hairColor: HAIR_COLORS[(h >>> 6) % HAIR_COLORS.length],
    hatStyle:
      variant === 'inspector'
        ? 'cap_black'
        : variant === 'prof'
        ? ((h >>> 9) % 2 === 0 ? 'none' : 'beret')
        : isFemale
        ? FEMALE_HATS[(h >>> 9) % FEMALE_HATS.length]
        : MALE_HATS[(h >>> 9) % MALE_HATS.length],
    jacketColor: jackets[(h >>> 12) % jackets.length],
    pantsColor: VARIANT_PANTS[(h >>> 15) % VARIANT_PANTS.length],
    bottomStyle,
    bagStyle:
      (h >>> 20) % 3 === 0
        ? isFemale
          ? 'tote'
          : 'satchel'
        : (h >>> 20) % 5 === 0
        ? 'purse'
        : 'none',
    bagColor: '#4c3f34',
    hasGlasses: variant === 'prof' ? true : (h >>> 22) % 4 === 0,
    hasBeard: !isFemale && (variant === 'inspector' ? (h >>> 24) % 2 === 0 : (h >>> 24) % 4 === 0),
    hasEarrings: isFemale && (h >>> 25) % 2 === 0,
    hasMakeup: isFemale && (h >>> 27) % 3 === 0,
    expression:
      variant === 'inspector'
        ? 'determined'
        : variant === 'shopkeeper'
        ? 'smug'
        : (h >>> 26) % 3 === 0
        ? 'gentle'
        : (h >>> 26) % 3 === 1
        ? 'happy'
        : 'sleepy'
  };
}

/**
 * Returns true if two NPC appearances look like "twins" (same jacket color + gender,
 * or same face shape + hair style + hair color + gender).
 */
export function isTooSimilarAppearance(a: PlayerAppearance, b: PlayerAppearance): boolean {
  if (a.gender !== b.gender) return false;
  if (a.jacketColor.toLowerCase() === b.jacketColor.toLowerCase()) return true;
  if (
    a.headShape === b.headShape &&
    a.hairStyle === b.hairStyle &&
    a.hairColor.toLowerCase() === b.hairColor.toLowerCase()
  ) {
    return true;
  }
  if (a.hatStyle === b.hatStyle && a.hatStyle !== 'none' && a.pantsColor.toLowerCase() === b.pantsColor.toLowerCase()) {
    return true;
  }
  return false;
}

/**
 * Generates a unique humanoid NPC appearance guaranteed (across up to 64 attempts)
 * not to look like any NPC in `avoidList` (static zone NPCs, currently walking NPCs, or recent spawns).
 */
export function getUniqueNpcAppearance(
  variant: MapNpc['spriteVariant'],
  uniqueSeed: string,
  avoidList: PlayerAppearance[] = []
): PlayerAppearance {
  let fallback: PlayerAppearance | null = null;
  for (let attempt = 0; attempt < 64; attempt++) {
    const candidate = getNpcAppearance(variant, `${uniqueSeed}_v${attempt}`);
    if (!fallback) fallback = candidate;
    const collides = avoidList.some((other) => isTooSimilarAppearance(candidate, other));
    if (!collides) {
      return candidate;
    }
  }
  // Strict fallback: pick the jacket color least used among avoidList so outfits still differ
  const base = fallback ?? getNpcAppearance(variant, uniqueSeed);
  const jackets = VARIANT_JACKETS[variant] || VARIANT_JACKETS.villager;
  const unusedJacket = jackets.find(
    (col) => !avoidList.some((o) => o.jacketColor.toLowerCase() === col.toLowerCase())
  );
  if (unusedJacket) {
    return { ...base, jacketColor: unusedJacket };
  }
  return base;
}
