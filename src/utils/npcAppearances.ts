import { MapNpc, PlayerAppearance } from '../types/game';

const DEFAULT_SKIN_TONES = ['#f1be9e', '#e9b28f', '#f4c7a8', '#dc9f7a', '#f0c0a0'];

function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const NAMED_PRESETS: Record<string, PlayerAppearance> = {
  // === Story / Named Map NPCs ===
  panel_pista: {
    name: 'Őrmester Pista',
    gender: 'fiú',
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
  trafik_shopkeeper: {
    name: 'Trafikos',
    gender: 'fiú',
    skinTone: '#f1be9e',
    hairStyle: 'short',
    hairColor: '#5c3d28',
    hatStyle: 'none',
    jacketColor: '#7f242c',
    pantsColor: '#334155',
    bottomStyle: 'pants',
    bagStyle: 'none',
    hasGlasses: true,
    hasBeard: false,
    expression: 'smug'
  },
  // === Ambient Vignette Named Characters ===
  c1a: {
    name: 'Marika néni',
    gender: 'lány',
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
    expression: 'gentle'
  },
  c1b: {
    name: 'Bözsi néni',
    gender: 'lány',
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
    expression: 'surprised'
  },
  v_phone_1: {
    name: 'Telefonáló',
    gender: 'lány',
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
    expression: 'sleepy'
  },
  v_phone_2: {
    name: 'Lakó',
    gender: 'fiú',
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
    expression: 'happy'
  },
  e2b: {
    name: 'Lakó',
    gender: 'fiú',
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
  prof: ['#364d6b', '#4d5c6e', '#584863', '#2e5152'],
  inspector: ['#26374f', '#363d4a', '#2d4548', '#423931'],
  shopkeeper: ['#7a342c', '#5e4b2c', '#3d5c3e', '#633d54'],
  villager: ['#4f6948', '#6b4e38', '#3e5d75', '#6e424c', '#555b66', '#8a5d36']
};

const VARIANT_PANTS = ['#2f3846', '#3d3935', '#2a333f', '#424b57', '#353e38'];
const HAIR_COLORS = ['#2e241d', '#543825', '#785032', '#3f3d3b', '#9ea5ae', '#6e4a2a'];
const MALE_HAIRS: PlayerAppearance['hairStyle'][] = ['short', 'messy', 'bald', 'wavy'];
const FEMALE_HAIRS: PlayerAppearance['hairStyle'][] = ['long', 'ponytail', 'bob', 'bun', 'wavy'];
const MALE_HATS: PlayerAppearance['hatStyle'][] = ['none', 'cap_black', 'beanie', 'hood', 'cap_red'];
const FEMALE_HATS: PlayerAppearance['hatStyle'][] = ['none', 'beanie', 'beret', 'headband', 'hood'];

/**
 * Maps any old static/ambient NPC (variant + npcId) to a tall, crisp 16-bit
 * appearance matching the hero & floor characters.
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

  return {
    name: npcId ?? variant,
    gender: isFemale ? 'lány' : 'fiú',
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
    bottomStyle: isFemale && (h >>> 18) % 3 === 0 ? 'skirt' : 'pants',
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
    expression:
      variant === 'inspector'
        ? 'determined'
        : variant === 'shopkeeper'
        ? 'smug'
        : (h >>> 26) % 2 === 0
        ? 'gentle'
        : 'happy'
  };
}
