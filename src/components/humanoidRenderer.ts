import {
  ColorRig,
  drawAura,
  drawCrown,
  drawShadow,
  drawSparkle,
  outlineRect,
  px
} from './spritePrimitives';

export type HumanBuild =
  | 'slim'
  | 'stocky'
  | 'broad'
  | 'short'
  | 'tall'
  | 'hunched'
  | 'armored';

export type HumanHair =
  | 'none'
  | 'bald'
  | 'spiky'
  | 'mohawk'
  | 'mullet'
  | 'curly'
  | 'long_grey'
  | 'messy'
  | 'sidepart'
  | 'ponytail';

export type HumanBeard =
  | 'none'
  | 'stubble'
  | 'mustache'
  | 'handlebar'
  | 'full'
  | 'wizard'
  | 'goatee';

export type HumanEyes =
  | 'normal'
  | 'shades'
  | 'glasses'
  | 'monocle'
  | 'visor'
  | 'eyepatch'
  | 'tired';

export type HumanHat =
  | 'none'
  | 'beanie'
  | 'pom_beanie'
  | 'cap_fwd'
  | 'cap_back'
  | 'ushanka'
  | 'fedora'
  | 'flatcap'
  | 'chef'
  | 'hardhat'
  | 'bkk_cap'
  | 'straw_hat'
  | 'traffic_cone'
  | 'tin_foil'
  | 'bucket_hat'
  | 'hood'
  | 'crown'
  | 'aviator'
  | 'bandana'
  | 'pan_helmet';

export type HumanOutfit =
  | 'tracksuit'
  | 'hivis'
  | 'trench'
  | 'apron'
  | 'flannel'
  | 'leather'
  | 'suit_tie'
  | 'overalls'
  | 'fur_coat'
  | 'denim_vest'
  | 'bathrobe'
  | 'puffer';

export type HumanProp =
  | 'none'
  | 'pigeon_pet'
  | 'stork_bird'
  | 'rooster_pet'
  | 'eagle_pet'
  | 'drone'
  | 'magpie_coin'
  | 'crow_pet'
  | 'seagull_langos'
  | 'swan_float'
  | 'snow_owl'
  | 'rat_pet'
  | 'bug_jar'
  | 'grasshopper_jar'
  | 'violin'
  | 'shovel'
  | 'badger_coat'
  | 'meerkat_pet'
  | 'plug_cable'
  | 'neon_tube'
  | 'spark_coil'
  | 'stamp'
  | 'checks'
  | 'folder_stack'
  | 'barcode'
  | 'ticket_punch'
  | 'parking_pouch'
  | 'beer_mug'
  | 'shot_glass'
  | 'beer_keg'
  | 'soda_siphon'
  | 'copper_still'
  | 'pet_bottle'
  | 'demijohn'
  | 'key_ring'
  | 'can_bag'
  | 'scrap_shield'
  | 'repont_bag'
  | 'cigarette'
  | 'pipe'
  | 'lighter'
  | 'matches'
  | 'smoke_orb'
  | 'brick_stack'
  | 'cement_bag'
  | 'panel_box'
  | 'graffiti_can'
  | 'wheat_sheaf'
  | 'corn_cob'
  | 'chili_bundle'
  | 'fish_soup'
  | 'bogracs'
  | 'bacon_stick'
  | 'ember_torch'
  | 'sausage_ring'
  | 'pretzel'
  | 'chimney_cake'
  | 'langos_shield'
  | 'hake_tray'
  | 'surfboard'
  | 'fishing_rod'
  | 'ice_pick'
  | 'crystal_staff'
  | 'sled'
  | 'lantern'
  | 'umbrella'
  | 'dragon_plush'
  | 'bus_sign'
  | 'tram_handle'
  | 'bike_wheel'
  | 'boombox'
  | 'disco_ball'
  | 'guitar'
  | 'whip'
  | 'pitchfork'
  | 'tv_tower_stick'
  | 'bench_plank'
  | 'coin_cup'
  | 'sign'
  | 'broom';

export interface HumanoidSpec {
  build: HumanBuild;
  hat: HumanHat;
  hair: HumanHair;
  beard?: HumanBeard;
  eyes?: HumanEyes;
  outfit: HumanOutfit;
  prop: HumanProp;
  scarf?: string;
  cape?: string;
  skinTone?: string;
  aura?: string;
  leftProp?: 'bag' | 'shield' | 'stick' | 'none';
  hasCrownTop?: boolean;
  pose?: 'normal' | 'swagger' | 'wave' | 'squat';
  hairColor?: string;
  stage?: 1 | 2 | 3;
}

function shade(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
}

export function drawHumanoidCharacter(
  ctx: CanvasRenderingContext2D,
  rig: ColorRig,
  t: number,
  isShiny: boolean,
  spec: HumanoidSpec
) {
  const stage = spec.stage ?? 1;
  const speed = spec.build === 'short' ? 4.2 : spec.build === 'broad' ? 2.6 : 3.2;
  const breathe = Math.round(Math.sin(t * speed) * 0.6);
  const armSway = Math.round(Math.sin(t * (speed - 0.5)) * 0.6);
  const blink = Math.sin(t * 1.55 + spec.hat.length * 1.3) > 0.965;

  // Center slightly left so right-hand signature props have breathing room
  const centerX = spec.prop === 'none' ? 16 : 13;

  const skin = isShiny ? rig.skin : spec.skinTone || rig.skin;
  const skinHi = shade(skin, 1.13);
  const skinSh = shade(skin, 0.78);
  const hairCol = isShiny ? rig.accent : spec.hairColor || '#4b3621';

  // Body geometry based on build
  const bodyW =
    spec.build === 'broad' || spec.build === 'armored'
      ? 12
      : spec.build === 'stocky'
      ? 11
      : spec.build === 'slim'
      ? 8
      : 10;
  const bodyH =
    spec.build === 'tall'
      ? 11
      : spec.build === 'short'
      ? 7
      : spec.build === 'stocky'
      ? 10
      : 9;
  const headW = spec.build === 'short' ? 9 : 8;
  const headH = spec.build === 'short' ? 7 : 7;

  const legTop = spec.pose === 'squat' ? 24 : spec.build === 'short' ? 24 : 23;
  const legH = spec.pose === 'squat' ? 3 : 4;
  const bx = Math.round(centerX - bodyW / 2);
  const by = legTop - bodyH + breathe + (spec.build === 'hunched' ? 1 : 0);
  const hx = Math.round(centerX - headW / 2 + (spec.build === 'hunched' ? 1 : 0));
  const hy = by - headH + 1;

  // Aura for Stage 3 / Shiny
  if (spec.aura || stage === 3) {
    drawAura(
      ctx,
      centerX,
      16,
      15,
      isShiny ? 'rgba(250,204,21,0.28)' : spec.aura || 'rgba(245,158,11,0.22)'
    );
  }

  // Ground shadow
  drawShadow(ctx, bx - 2, 28, bodyW + 4);

  // Flowing cape behind shoulders for evolved bosses
  if (spec.cape) {
    const wave = Math.round(Math.sin(t * 3.5));
    const cc = isShiny ? rig.secondary : spec.cape;
    outlineRect(ctx, bx - 3 + wave, by, bodyW + 4, bodyH + 6, cc, rig.out, shade(cc, 1.25), shade(cc, 0.7));
  }

  // Legs & boots
  const shoeCol = spec.outfit === 'leather' ? '#0f172a' : spec.outfit === 'tracksuit' ? '#f8fafc' : '#292524';
  outlineRect(ctx, bx + 1, legTop, 3, legH, rig.pants, rig.out, undefined, rig.pantsSh);
  outlineRect(ctx, bx + bodyW - 4, legTop, 3, legH, rig.pants, rig.out, undefined, rig.pantsSh);
  outlineRect(ctx, bx, legTop + legH - 1, 4, 2, shoeCol, rig.out, '#64748b');
  outlineRect(ctx, bx + bodyW - 4, legTop + legH - 1, 4, 2, shoeCol, rig.out, '#64748b');

  // Torso jacket with distinct outfit pattern
  outlineRect(ctx, bx, by, bodyW, bodyH, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
  drawOutfitDetails(ctx, rig, bx, by, bodyW, bodyH, spec.outfit);

  // Rim light along shoulder edge
  px(ctx, bx, by, 1, Math.min(5, bodyH), rig.rim);

  // Left arm
  const lArmY = by + 1 + armSway - (spec.pose === 'wave' ? 2 : 0);
  outlineRect(ctx, bx - 3, lArmY, 3, Math.max(4, bodyH - 3), rig.primary, rig.out, rig.primaryHi, rig.primarySh);
  px(ctx, bx - 3, lArmY + Math.max(3, bodyH - 4), 2, 2, skin);

  // Optional left companion bag/shield
  if (spec.leftProp === 'bag') {
    outlineRect(ctx, bx - 5, lArmY + 3, 4, 5, '#1d4ed8', rig.out, '#60a5fa');
    px(ctx, bx - 4, lArmY + 5, 2, 2, '#facc15');
  } else if (spec.leftProp === 'shield') {
    outlineRect(ctx, bx - 5, lArmY + 1, 4, 7, '#64748b', rig.out, '#cbd5e1');
  } else if (spec.leftProp === 'stick') {
    px(ctx, bx - 4, lArmY - 3, 2, 12, '#78350f');
  }

  // Right arm (reaching toward signature prop)
  const rArmY = by + 1 - armSway;
  outlineRect(ctx, bx + bodyW, rArmY, 3, Math.max(4, bodyH - 3), rig.primary, rig.out, rig.primaryHi, rig.primarySh);
  px(ctx, bx + bodyW + 1, rArmY + Math.max(3, bodyH - 4), 2, 2, skin);

  // Scarf
  if (spec.scarf) {
    const sc = isShiny ? rig.accent : spec.scarf;
    outlineRect(ctx, bx + 1, by - 1, bodyW - 2, 2, sc, rig.out, shade(sc, 1.25));
    const sway = Math.round(Math.sin(t * 3.8));
    px(ctx, bx + 1 + sway, by + 1, 2, 4, sc);
  }

  // Head
  outlineRect(ctx, hx, hy, headW, headH, skin, rig.out, skinHi, skinSh);
  // Subtle ear / nose / blush
  px(ctx, hx - 1, hy + 2, 1, 2, skinSh);
  px(ctx, hx + Math.floor(headW / 2), hy + 3, 2, 1, skinSh);
  px(ctx, hx + 1, hy + 4, 1, 1, '#e1957d');
  px(ctx, hx + headW - 2, hy + 4, 1, 1, '#e1957d');

  // Hair underneath hat
  if (spec.hair === 'mullet' || spec.hair === 'long_grey') {
    const hc = spec.hair === 'long_grey' ? '#cbd5e1' : hairCol;
    px(ctx, hx - 1, hy + 2, 2, 5, hc);
    px(ctx, hx + headW - 1, hy + 2, 2, 5, hc);
  } else if (spec.hair === 'ponytail') {
    px(ctx, hx - 2, hy + 2, 2, 4, hairCol);
  } else if (spec.hair === 'curly') {
    px(ctx, hx - 1, hy + 1, 2, 3, hairCol);
    px(ctx, hx + headW - 1, hy + 1, 2, 3, hairCol);
  }

  // Eyes / Eyewear
  drawHumanEyes(ctx, hx, hy, headW, blink, spec.eyes || 'normal');

  // Facial hair
  drawHumanBeard(ctx, hx, hy, headW, spec.beard || 'none', hairCol, rig.out);

  // Hair top (when no hat or partial hat)
  if (spec.hat === 'none' || spec.hat === 'bandana') {
    drawHumanHairTop(ctx, hx, hy, headW, spec.hair, hairCol, rig.out);
  }

  // Hat / Headgear
  drawHumanHat(ctx, rig, hx, hy, headW, spec.hat, t);

  if (spec.hasCrownTop && spec.hat !== 'crown') {
    drawCrown(ctx, hx, hy - 6, headW, rig);
  }

  // Iconic Signature Street Prop!
  if (spec.prop !== 'none') {
    drawHumanProp(ctx, rig, spec.prop, bx + bodyW + 3, by, hy, t, breathe, isShiny);
  }
}

function drawOutfitDetails(
  ctx: CanvasRenderingContext2D,
  rig: ColorRig,
  bx: number,
  by: number,
  w: number,
  h: number,
  outfit: HumanOutfit
) {
  const mid = bx + Math.floor(w / 2);
  switch (outfit) {
    case 'tracksuit':
      px(ctx, mid, by + 1, 1, h - 2, '#f8fafc');
      px(ctx, bx + 1, by + 1, 1, h - 2, '#f8fafc');
      px(ctx, bx + w - 2, by + 1, 1, h - 2, '#f8fafc');
      break;
    case 'hivis':
      px(ctx, bx, by + 1, w, h - 2, '#84cc16');
      px(ctx, bx, by + h - 3, w, 1, '#f8fafc');
      px(ctx, bx, by + 2, w, 1, '#f8fafc');
      break;
    case 'trench':
      px(ctx, mid - 1, by + 1, 2, h - 1, rig.primarySh);
      px(ctx, bx, by + Math.floor(h / 2) + 1, w, 1, '#1e293b');
      px(ctx, mid, by + Math.floor(h / 2) + 1, 1, 1, '#facc15');
      break;
    case 'apron':
      px(ctx, bx + 2, by + 1, w - 4, h - 1, '#f8fafc');
      px(ctx, bx + 1, by + 3, w - 2, h - 3, '#f1f5f9');
      px(ctx, mid - 1, by + 4, 2, 2, '#dc2626');
      break;
    case 'flannel':
      px(ctx, bx + 2, by, 1, h, '#1e293b');
      px(ctx, bx + w - 3, by, 1, h, '#1e293b');
      px(ctx, bx, by + 3, w, 1, '#dc2626');
      px(ctx, bx, by + 6, w, 1, '#1e293b');
      break;
    case 'leather':
      px(ctx, bx, by, w, h, '#1e293b');
      px(ctx, bx + 1, by + 1, 1, h - 3, '#64748b');
      px(ctx, mid + 1, by + 1, 1, h - 2, '#cbd5e1');
      break;
    case 'suit_tie':
      px(ctx, mid - 1, by, 3, 4, '#f8fafc');
      px(ctx, mid, by + 1, 1, Math.max(3, h - 3), '#dc2626');
      px(ctx, bx + 1, by + 2, 2, 1, '#facc15');
      break;
    case 'overalls':
      px(ctx, bx + 1, by + 2, w - 2, h - 2, '#1d4ed8');
      px(ctx, bx + 2, by, 1, 3, '#1d4ed8');
      px(ctx, bx + w - 3, by, 1, 3, '#1d4ed8');
      px(ctx, bx + 2, by + 2, 1, 1, '#facc15');
      px(ctx, bx + w - 3, by + 2, 1, 1, '#facc15');
      break;
    case 'fur_coat':
      px(ctx, bx, by, w, 2, '#e7e5e4');
      px(ctx, bx, by + h - 2, w, 2, '#e7e5e4');
      px(ctx, mid, by + 1, 1, h - 2, '#a8a29e');
      break;
    case 'denim_vest':
      px(ctx, bx + 2, by + 1, w - 4, h - 2, '#94a3b8');
      px(ctx, bx, by + 1, 2, h - 2, '#1d4ed8');
      px(ctx, bx + w - 2, by + 1, 2, h - 2, '#1d4ed8');
      break;
    case 'bathrobe':
      px(ctx, bx, by + Math.floor(h / 2), w, 1, '#f8fafc');
      px(ctx, mid - 1, by + 1, 2, h - 2, rig.secondary);
      break;
    case 'puffer':
      px(ctx, bx, by + 2, w, 1, rig.primarySh);
      px(ctx, bx, by + 5, w, 1, rig.primarySh);
      px(ctx, mid, by + 1, 1, h - 2, '#facc15');
      break;
  }
}

function drawHumanEyes(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  hw: number,
  blink: boolean,
  eyes: HumanEyes
) {
  const rx = hx + hw - 3;
  switch (eyes) {
    case 'shades':
      px(ctx, hx, hy + 2, hw, 1, '#0f172a');
      px(ctx, hx + 1, hy + 2, 2, 2, '#0f172a');
      px(ctx, rx, hy + 2, 2, 2, '#0f172a');
      px(ctx, hx + 1, hy + 2, 1, 1, '#38bdf8');
      px(ctx, rx, hy + 2, 1, 1, '#38bdf8');
      break;
    case 'glasses':
      px(ctx, hx, hy + 2, hw, 1, '#cbd5e1');
      px(ctx, hx + 1, hy + 2, 2, 2, 'rgba(186,230,253,0.7)');
      px(ctx, rx, hy + 2, 2, 2, 'rgba(186,230,253,0.7)');
      px(ctx, hx + 2, hy + 2, 1, 1, '#0f172a');
      px(ctx, rx + 1, hy + 2, 1, 1, '#0f172a');
      break;
    case 'monocle':
      px(ctx, hx + 1, hy + 2, 2, 2, '#ffffff');
      px(ctx, hx + 2, hy + 2, 1, 2, '#0f172a');
      outlineRect(ctx, rx, hy + 2, 2, 2, 'rgba(186,230,253,0.7)', '#facc15');
      px(ctx, rx + 2, hy + 4, 1, 3, '#facc15');
      break;
    case 'visor':
      px(ctx, hx, hy + 2, hw, 2, '#0f172a');
      px(ctx, hx + 1, hy + 2, hw - 2, 1, '#22d3ee');
      break;
    case 'eyepatch':
      px(ctx, hx, hy + 1, hw, 1, '#0f172a');
      px(ctx, hx + 1, hy + 2, 2, 2, '#0f172a');
      px(ctx, rx, hy + 2, 2, 2, '#ffffff');
      px(ctx, rx + 1, hy + 2, 1, 2, '#0f172a');
      break;
    case 'tired':
      px(ctx, hx + 1, hy + 2, 2, 1, '#ffffff');
      px(ctx, hx + 2, hy + 2, 1, 1, '#0f172a');
      px(ctx, hx + 1, hy + 3, 2, 1, '#94a3b8');
      px(ctx, rx, hy + 2, 2, 1, '#ffffff');
      px(ctx, rx + 1, hy + 2, 1, 1, '#0f172a');
      px(ctx, rx, hy + 3, 2, 1, '#94a3b8');
      break;
    default:
      if (blink) {
        px(ctx, hx + 1, hy + 3, 2, 1, '#111622');
        px(ctx, rx, hy + 3, 2, 1, '#111622');
      } else {
        px(ctx, hx + 1, hy + 2, 2, 2, '#ffffff');
        px(ctx, hx + 2, hy + 2, 1, 2, '#111622');
        px(ctx, rx, hy + 2, 2, 2, '#ffffff');
        px(ctx, rx + 1, hy + 2, 1, 2, '#111622');
      }
      break;
  }
}

function drawHumanBeard(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  hw: number,
  beard: HumanBeard,
  col: string,
  out: string
) {
  switch (beard) {
    case 'stubble':
      px(ctx, hx + 1, hy + 5, hw - 2, 1, 'rgba(30,41,59,0.55)');
      break;
    case 'mustache':
      px(ctx, hx + 1, hy + 4, hw - 2, 1, col);
      break;
    case 'handlebar':
      px(ctx, hx, hy + 4, hw, 1, col);
      px(ctx, hx - 1, hy + 5, 2, 2, col);
      px(ctx, hx + hw - 1, hy + 5, 2, 2, col);
      break;
    case 'full':
      outlineRect(ctx, hx + 1, hy + 4, hw - 2, 3, col, out, shade(col, 1.25));
      px(ctx, hx + 3, hy + 5, 2, 1, '#e8b090');
      break;
    case 'wizard':
      outlineRect(ctx, hx + 1, hy + 4, hw - 2, 5, '#e2e8f0', out, '#ffffff', '#94a3b8');
      px(ctx, hx + 2, hy + 8, hw - 4, 2, '#cbd5e1');
      break;
    case 'goatee':
      px(ctx, hx + 2, hy + 5, hw - 4, 2, col);
      break;
    default:
      break;
  }
}

function drawHumanHairTop(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  hw: number,
  hair: HumanHair,
  col: string,
  out: string
) {
  switch (hair) {
    case 'spiky':
      px(ctx, hx, hy - 1, hw, 2, col);
      px(ctx, hx + 1, hy - 3, 2, 2, col);
      px(ctx, hx + 4, hy - 3, 2, 2, col);
      break;
    case 'mohawk':
      outlineRect(ctx, hx + 3, hy - 4, 2, 4, col, out);
      break;
    case 'curly':
      outlineRect(ctx, hx - 1, hy - 2, hw + 2, 3, col, out);
      break;
    case 'messy':
      px(ctx, hx - 1, hy - 1, hw + 2, 2, col);
      px(ctx, hx + 2, hy - 2, 3, 1, col);
      break;
    case 'sidepart':
      px(ctx, hx, hy - 1, hw, 2, col);
      px(ctx, hx, hy, 2, 2, col);
      break;
    case 'mullet':
    case 'long_grey':
    case 'ponytail':
      px(ctx, hx, hy - 1, hw, 2, hair === 'long_grey' ? '#cbd5e1' : col);
      break;
    default:
      break;
  }
}

function drawHumanHat(
  ctx: CanvasRenderingContext2D,
  rig: ColorRig,
  hx: number,
  hy: number,
  hw: number,
  hat: HumanHat,
  t: number
) {
  switch (hat) {
    case 'beanie':
      outlineRect(ctx, hx - 1, hy - 3, hw + 2, 4, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
      px(ctx, hx - 1, hy, hw + 2, 1, rig.secondarySh);
      break;
    case 'pom_beanie':
      outlineRect(ctx, hx - 1, hy - 3, hw + 2, 4, rig.secondary, rig.out, rig.secondaryHi);
      outlineRect(ctx, hx + Math.floor(hw / 2) - 1, hy - 5, 3, 2, '#f8fafc', rig.out);
      break;
    case 'cap_fwd':
      outlineRect(ctx, hx - 1, hy - 2, hw + 2, 3, rig.secondary, rig.out, rig.secondaryHi);
      outlineRect(ctx, hx + hw - 2, hy, 4, 1, rig.secondarySh, rig.out);
      px(ctx, hx + 2, hy - 1, 2, 1, '#f8fafc');
      break;
    case 'cap_back':
      outlineRect(ctx, hx - 1, hy - 2, hw + 2, 3, rig.secondary, rig.out, rig.secondaryHi);
      outlineRect(ctx, hx - 3, hy, 3, 1, rig.secondarySh, rig.out);
      break;
    case 'ushanka':
      outlineRect(ctx, hx - 2, hy - 3, hw + 4, 4, rig.secondary, rig.out, rig.secondaryHi);
      outlineRect(ctx, hx - 2, hy + 1, 2, 4, rig.secondarySh, rig.out);
      outlineRect(ctx, hx + hw, hy + 1, 2, 4, rig.secondarySh, rig.out);
      px(ctx, hx + 3, hy - 2, 2, 1, '#facc15');
      break;
    case 'fedora':
      outlineRect(ctx, hx - 2, hy, hw + 4, 1, rig.secondarySh, rig.out);
      outlineRect(ctx, hx, hy - 3, hw, 3, rig.secondary, rig.out, rig.secondaryHi);
      px(ctx, hx, hy - 1, hw, 1, rig.accent);
      break;
    case 'flatcap':
      outlineRect(ctx, hx - 1, hy - 2, hw + 2, 3, '#475569', rig.out, '#94a3b8');
      px(ctx, hx + hw - 2, hy, 4, 1, '#1e293b');
      break;
    case 'chef':
      outlineRect(ctx, hx - 1, hy - 4, hw + 2, 4, '#f8fafc', rig.out, '#ffffff', '#cbd5e1');
      px(ctx, hx, hy - 5, hw, 2, '#ffffff');
      break;
    case 'hardhat':
      outlineRect(ctx, hx - 1, hy - 3, hw + 2, 4, '#eab308', rig.out, '#fef08a', '#a16207');
      px(ctx, hx + 2, hy - 4, hw - 4, 1, '#fef08a');
      px(ctx, hx - 2, hy, hw + 4, 1, '#ca8a04');
      break;
    case 'bkk_cap':
      outlineRect(ctx, hx - 1, hy - 3, hw + 2, 4, '#1e3a8a', rig.out, '#60a5fa');
      px(ctx, hx + 3, hy - 2, 2, 1, '#facc15');
      outlineRect(ctx, hx + hw - 2, hy, 4, 1, '#0f172a', rig.out);
      break;
    case 'straw_hat':
      outlineRect(ctx, hx - 3, hy, hw + 6, 1, '#eab308', rig.out);
      outlineRect(ctx, hx, hy - 3, hw, 3, '#facc15', rig.out, '#fef08a');
      px(ctx, hx, hy - 1, hw, 1, '#dc2626');
      break;
    case 'traffic_cone':
      outlineRect(ctx, hx - 1, hy - 1, hw + 2, 2, '#ea580c', rig.out);
      outlineRect(ctx, hx + 1, hy - 3, hw - 2, 2, '#f8fafc', rig.out);
      outlineRect(ctx, hx + 2, hy - 5, hw - 4, 2, '#f97316', rig.out);
      break;
    case 'tin_foil':
      outlineRect(ctx, hx - 1, hy - 2, hw + 2, 3, '#cbd5e1', rig.out, '#ffffff');
      px(ctx, hx + 3, hy - 5, 1, 3, '#e2e8f0');
      if (Math.sin(t * 9) > 0) px(ctx, hx + 3, hy - 6, 1, 1, '#22d3ee');
      break;
    case 'bucket_hat':
      outlineRect(ctx, hx - 2, hy - 1, hw + 4, 2, rig.secondary, rig.out);
      outlineRect(ctx, hx, hy - 3, hw, 2, rig.secondary, rig.out, rig.secondaryHi);
      break;
    case 'hood':
      outlineRect(ctx, hx - 2, hy - 2, hw + 4, 3, rig.secondary, rig.out, rig.secondaryHi);
      px(ctx, hx - 2, hy + 1, 2, 5, rig.secondarySh);
      px(ctx, hx + hw, hy + 1, 2, 5, rig.secondarySh);
      break;
    case 'crown':
      drawCrown(ctx, hx, hy - 3, hw, rig);
      break;
    case 'aviator':
      outlineRect(ctx, hx - 1, hy - 2, hw + 2, 3, '#78350f', rig.out, '#b45309');
      px(ctx, hx + 1, hy - 1, 2, 2, '#38bdf8');
      px(ctx, hx + hw - 3, hy - 1, 2, 2, '#38bdf8');
      break;
    case 'bandana':
      px(ctx, hx, hy, hw, 2, rig.secondary);
      px(ctx, hx - 2, hy + 1, 2, 2, rig.secondarySh);
      break;
    case 'pan_helmet':
      outlineRect(ctx, hx - 1, hy - 3, hw + 2, 4, '#64748b', rig.out, '#cbd5e1');
      px(ctx, hx + hw + 1, hy - 2, 4, 1, '#475569');
      break;
    default:
      break;
  }
}

function drawHumanProp(
  ctx: CanvasRenderingContext2D,
  rig: ColorRig,
  prop: HumanProp,
  pxX: number,
  by: number,
  hy: number,
  t: number,
  bob: number,
  isShiny: boolean
) {
  const x = Math.min(24, pxX);
  const y = by + bob;

  switch (prop) {
    // --- PET BIRDS & ANIMALS (Cute tiny shoulder/side companions!) ---
    case 'pigeon_pet': {
      const peck = Math.sin(t * 5) > 0.6 ? 1 : 0;
      outlineRect(ctx, x, y + 1 + peck, 6, 5, '#64748b', rig.out, '#cbd5e1');
      px(ctx, x + 2, y + 1 + peck, 2, 1, '#10b981');
      px(ctx, x + 5, y + 2 + peck, 2, 1, '#f97316');
      px(ctx, x + 4, y + 2 + peck, 1, 1, '#0f172a');
      break;
    }
    case 'stork_bird': {
      outlineRect(ctx, x + 1, y - 4, 5, 5, '#f8fafc', rig.out);
      px(ctx, x + 6, y - 3, 3, 1, '#ef4444');
      px(ctx, x + 2, y + 1, 1, 5, '#ef4444');
      px(ctx, x + 4, y + 1, 1, 5, '#ef4444');
      break;
    }
    case 'rooster_pet': {
      outlineRect(ctx, x, y + 1, 6, 5, '#f59e0b', rig.out, '#fef08a');
      px(ctx, x + 3, y - 1, 3, 2, '#ef4444');
      px(ctx, x - 2, y + 1, 2, 3, '#16a34a');
      break;
    }
    case 'eagle_pet': {
      const flap = Math.round(Math.sin(t * 6));
      outlineRect(ctx, x - 1, y - 2 + flap, 7, 5, '#dc2626', rig.out, '#f8fafc');
      px(ctx, x, y + flap, 5, 1, '#16a34a');
      px(ctx, x + 6, y - 1 + flap, 2, 2, '#facc15');
      break;
    }
    case 'drone': {
      const hov = Math.round(Math.sin(t * 6) * 1.5);
      outlineRect(ctx, x, hy - 2 + hov, 6, 3, '#475569', rig.out, '#cbd5e1');
      px(ctx, x - 1, hy - 4 + hov, 3, 1, '#38bdf8');
      px(ctx, x + 4, hy - 4 + hov, 3, 1, '#38bdf8');
      px(ctx, x + 2, hy - 1 + hov, 2, 1, '#ef4444');
      break;
    }
    case 'magpie_coin': {
      outlineRect(ctx, x, y, 6, 5, '#0f172a', rig.out, '#60a5fa');
      px(ctx, x + 1, y + 2, 3, 2, '#f8fafc');
      px(ctx, x + 5, y + 2, 2, 2, '#facc15');
      break;
    }
    case 'crow_pet': {
      outlineRect(ctx, x, y - 1, 6, 5, '#1e1b4b', rig.out, '#6366f1');
      px(ctx, x + 4, y, 1, 1, '#facc15');
      px(ctx, x + 6, y + 1, 2, 1, '#94a3b8');
      break;
    }
    case 'seagull_langos': {
      outlineRect(ctx, x, hy, 6, 4, '#f8fafc', rig.out);
      px(ctx, x + 1, hy + 4, 5, 3, '#d97706');
      px(ctx, x + 2, hy + 5, 3, 1, '#fef08a');
      break;
    }
    case 'swan_float': {
      outlineRect(ctx, x - 1, y + 3, 8, 5, '#f8fafc', rig.out, '#e2e8f0');
      px(ctx, x + 5, y, 2, 4, '#f8fafc');
      px(ctx, x + 6, y, 2, 1, '#f97316');
      break;
    }
    case 'snow_owl': {
      outlineRect(ctx, x, y - 2, 6, 6, '#f8fafc', rig.out, '#cbd5e1');
      px(ctx, x + 1, y, 1, 1, '#22d3ee');
      px(ctx, x + 4, y, 1, 1, '#22d3ee');
      break;
    }
    case 'rat_pet': {
      outlineRect(ctx, x, y + 3, 6, 4, '#64748b', rig.out, '#cbd5e1');
      px(ctx, x - 2, y + 5, 2, 1, '#f472b6');
      px(ctx, x + 5, y + 4, 1, 1, '#ef4444');
      break;
    }
    case 'bug_jar': {
      outlineRect(ctx, x, y + 1, 5, 6, 'rgba(186,230,253,0.75)', rig.out);
      px(ctx, x + 1, y + 3, 2, 2, '#78350f');
      px(ctx, x, y, 5, 1, '#475569');
      break;
    }
    case 'grasshopper_jar': {
      outlineRect(ctx, x, y + 1, 5, 6, 'rgba(186,230,253,0.75)', rig.out);
      px(ctx, x + 1, y + 3, 3, 2, '#84cc16');
      break;
    }
    case 'violin': {
      const sway = Math.round(Math.sin(t * 6));
      outlineRect(ctx, x - 1, y + 2, 6, 5, '#b45309', rig.out, '#fbbf24', '#78350f');
      px(ctx, x + 1, y - 3, 1, 5, '#92400e');
      px(ctx, x - 2 + sway, y + 4, 9, 1, '#f8fafc');
      const ny = y - 3 - Math.round((t * 6) % 4);
      px(ctx, x + 5, ny, 2, 2, '#facc15');
      px(ctx, x + 6, ny - 2, 1, 3, '#facc15');
      break;
    }
    case 'meerkat_pet': {
      outlineRect(ctx, x + 1, y - 1, 4, 8, '#d97706', rig.out, '#fde047');
      px(ctx, x + 2, y + 1, 2, 1, '#0f172a');
      break;
    }
    case 'badger_coat': {
      outlineRect(ctx, x, y + 2, 6, 5, '#475569', rig.out, '#f8fafc');
      px(ctx, x + 1, y + 3, 4, 1, '#0f172a');
      break;
    }
    case 'dragon_plush': {
      outlineRect(ctx, x, y, 6, 6, '#16a34a', rig.out, '#4ade80');
      px(ctx, x + 1, y + 3, 3, 2, '#facc15');
      if (Math.sin(t * 7) > 0) px(ctx, x + 6, y + 1, 2, 1, '#f97316');
      break;
    }
    // --- ELECTRIC / TECH ---
    case 'plug_cable': {
      outlineRect(ctx, x, y + 2, 5, 5, '#eab308', rig.out, '#fef08a');
      px(ctx, x + 1, y, 1, 2, '#cbd5e1');
      px(ctx, x + 3, y, 1, 2, '#cbd5e1');
      break;
    }
    case 'neon_tube': {
      const fl = Math.sin(t * 16) > 0;
      outlineRect(ctx, x + 1, y - 6, 3, 14, fl ? '#e0f2fe' : '#38bdf8', rig.out, '#ffffff');
      break;
    }
    case 'spark_coil': {
      outlineRect(ctx, x, y - 2, 5, 10, '#475569', rig.out, '#94a3b8');
      if (Math.sin(t * 14) > 0) drawSparkle(ctx, x + 2, y - 4, 2, '#fde047');
      break;
    }
    case 'boombox': {
      const beat = Math.sin(t * 12) > 0 ? 1 : 0;
      outlineRect(ctx, x - 1, y + 2, 8, 6, '#334155', rig.out, '#94a3b8');
      px(ctx, x, y + 4, 2, 2 + beat * 0, '#38bdf8');
      px(ctx, x + 4, y + 4, 2, 2, '#38bdf8');
      break;
    }
    case 'disco_ball': {
      const col = ['#ec4899', '#22d3ee', '#facc15'][Math.floor(t * 7) % 3];
      outlineRect(ctx, x, y - 2, 6, 6, '#e2e8f0', rig.out, '#ffffff');
      px(ctx, x + 2, y, 2, 2, col);
      break;
    }
    // --- BUREAU / STAMPS / PAPERS ---
    case 'stamp': {
      outlineRect(ctx, x + 1, y + 1, 3, 4, '#92400e', rig.out);
      outlineRect(ctx, x, y + 5, 5, 3, '#be185d', rig.out, '#f472b6');
      break;
    }
    case 'checks': {
      outlineRect(ctx, x, y + 1, 6, 5, '#fef08a', rig.out, '#ffffff', '#eab308');
      px(ctx, x + 1, y + 3, 4, 1, '#ef4444');
      break;
    }
    case 'folder_stack': {
      outlineRect(ctx, x, y - 1, 6, 3, '#facc15', rig.out);
      outlineRect(ctx, x, y + 2, 6, 3, '#eab308', rig.out);
      outlineRect(ctx, x, y + 5, 6, 3, '#f59e0b', rig.out);
      break;
    }
    case 'barcode': {
      outlineRect(ctx, x, y + 1, 5, 6, '#1e293b', rig.out, '#64748b');
      px(ctx, x + 5, y + 2, 3, 1, Math.sin(t * 9) > 0 ? '#ef4444' : '#f472b6');
      break;
    }
    case 'ticket_punch': {
      outlineRect(ctx, x, y + 1, 5, 6, '#1d4ed8', rig.out, '#60a5fa');
      px(ctx, x + 1, y + 3, 3, 2, '#dc2626');
      break;
    }
    case 'parking_pouch': {
      outlineRect(ctx, x, y + 1, 5, 7, '#dc2626', rig.out, '#f87171');
      px(ctx, x + 1, y + 3, 3, 2, '#fef08a');
      break;
    }
    // --- DRINKS & PUB ---
    case 'beer_mug': {
      outlineRect(ctx, x, y + 1, 5, 6, '#f59e0b', rig.out, '#fde047');
      px(ctx, x, y, 5, 2, '#f8fafc');
      break;
    }
    case 'shot_glass': {
      outlineRect(ctx, x + 1, y + 3, 4, 4, '#f59e0b', rig.out, '#fef08a');
      px(ctx, x + 1, y + 2, 4, 1, '#e0f2fe');
      break;
    }
    case 'beer_keg': {
      outlineRect(ctx, x - 1, y + 1, 7, 8, '#94a3b8', rig.out, '#e2e8f0');
      px(ctx, x - 1, y + 3, 7, 1, '#1e293b');
      px(ctx, x - 1, y + 6, 7, 1, '#1e293b');
      break;
    }
    case 'soda_siphon': {
      outlineRect(ctx, x, y, 5, 8, '#0ea5e9', rig.out, '#7dd3fc');
      px(ctx, x + 1, y - 2, 3, 2, '#dc2626');
      break;
    }
    case 'copper_still': {
      outlineRect(ctx, x - 1, y + 1, 7, 7, '#b45309', rig.out, '#fbbf24');
      px(ctx, x + 1, y - 2, 3, 3, '#d97706');
      break;
    }
    case 'pet_bottle': {
      outlineRect(ctx, x, y, 5, 8, isShiny ? rig.accent : '#9f1239', rig.out, '#fb7185');
      px(ctx, x + 1, y - 2, 3, 2, '#f8fafc');
      px(ctx, x + 1, y + 3, 3, 2, '#fef08a');
      break;
    }
    case 'demijohn': {
      outlineRect(ctx, x - 1, y, 7, 9, '#b45309', rig.out, '#fbbf24');
      px(ctx, x, y + 1, 5, 3, isShiny ? '#22d3ee' : '#9f1239');
      px(ctx, x + 1, y - 2, 3, 2, '#f59e0b');
      break;
    }
    case 'key_ring': {
      outlineRect(ctx, x, y + 1, 4, 4, '#f59e0b', rig.out, '#fef08a');
      px(ctx, x + 1, y + 5, 2, 5, '#f59e0b');
      px(ctx, x + 3, y + 8, 2, 1, '#f59e0b');
      break;
    }
    case 'can_bag': {
      outlineRect(ctx, x - 1, y + 2, 7, 7, '#1d4ed8', rig.out, '#60a5fa');
      px(ctx, x + 1, y + 4, 3, 2, '#cbd5e1');
      break;
    }
    case 'repont_bag': {
      outlineRect(ctx, x - 1, y + 1, 7, 8, '#0284c7', rig.out, '#38bdf8');
      px(ctx, x + 1, y + 4, 3, 2, '#facc15');
      break;
    }
    case 'scrap_shield': {
      outlineRect(ctx, x - 1, y, 7, 8, '#64748b', rig.out, '#e2e8f0');
      px(ctx, x + 1, y + 2, 3, 4, '#b45309');
      break;
    }
    // --- SMOKE & FIRE ---
    case 'cigarette': {
      px(ctx, x - 1, hy + 4, 5, 1, '#f8fafc');
      px(ctx, x + 4, hy + 4, 1, 1, Math.sin(t * 9) > 0 ? '#ef4444' : '#f97316');
      px(ctx, x + 4, hy + 2 - ((t * 5) % 4), 2, 2, 'rgba(226,232,240,0.7)');
      break;
    }
    case 'pipe': {
      px(ctx, x - 1, hy + 4, 4, 1, '#78350f');
      outlineRect(ctx, x + 2, hy + 2, 3, 4, '#92400e', rig.out);
      px(ctx, x + 3, hy - ((t * 4) % 4), 2, 2, 'rgba(226,232,240,0.7)');
      break;
    }
    case 'lighter': {
      outlineRect(ctx, x, y + 3, 4, 5, '#cbd5e1', rig.out, '#ffffff');
      px(ctx, x + 1, y, 2, 3, Math.sin(t * 10) > 0 ? '#f97316' : '#fef08a');
      break;
    }
    case 'matches': {
      outlineRect(ctx, x, y + 2, 5, 6, '#eab308', rig.out, '#fef08a');
      px(ctx, x + 1, y + 4, 3, 2, '#dc2626');
      break;
    }
    case 'smoke_orb': {
      outlineRect(ctx, x - 1, y, 7, 6, '#6b21a8', rig.out, '#c084fc');
      break;
    }
    // --- BRICK / BUILDING ---
    case 'brick_stack': {
      outlineRect(ctx, x, y + 2, 6, 3, '#b91c1c', rig.out, '#f87171');
      outlineRect(ctx, x, y + 5, 6, 3, '#991b1b', rig.out);
      break;
    }
    case 'cement_bag': {
      outlineRect(ctx, x - 1, y + 2, 7, 7, '#a8a29e', rig.out, '#e7e5e4');
      px(ctx, x, y + 5, 5, 2, '#1d4ed8');
      break;
    }
    case 'panel_box': {
      outlineRect(ctx, x - 1, y - 2, 7, 10, '#78716c', rig.out, '#d6d3d1');
      px(ctx, x + 1, y, 2, 2, '#fde047');
      px(ctx, x + 1, y + 4, 2, 2, '#1e293b');
      break;
    }
    case 'graffiti_can': {
      outlineRect(ctx, x, y + 1, 4, 7, '#ec4899', rig.out, '#f9a8d4');
      px(ctx, x + 1, y - 1, 2, 2, '#f8fafc');
      break;
    }
    // --- FOOD & CROPS ---
    case 'wheat_sheaf': {
      outlineRect(ctx, x, y - 2, 5, 10, '#eab308', rig.out, '#fef08a');
      px(ctx, x, y + 4, 5, 1, '#dc2626');
      break;
    }
    case 'corn_cob': {
      outlineRect(ctx, x, y, 5, 7, '#facc15', rig.out, '#fef08a');
      px(ctx, x, y + 5, 5, 3, '#16a34a');
      break;
    }
    case 'chili_bundle': {
      outlineRect(ctx, x, y + 1, 4, 6, '#dc2626', rig.out, '#f87171');
      px(ctx, x + 1, y - 1, 2, 2, '#16a34a');
      break;
    }
    case 'fish_soup': {
      outlineRect(ctx, x - 1, y + 3, 7, 5, '#b91c1c', rig.out, '#f87171');
      px(ctx, x, y + 2, 5, 2, '#ea580c');
      break;
    }
    case 'bogracs': {
      outlineRect(ctx, x - 1, y + 3, 7, 5, '#dc2626', rig.out, '#f87171');
      px(ctx, x + 2, y - 1, 1, 4, '#f59e0b');
      px(ctx, x, y + 8, 5, 2, Math.sin(t * 10) > 0 ? '#f97316' : '#facc15');
      break;
    }
    case 'bacon_stick': {
      px(ctx, x + 2, y - 3, 1, 12, '#92400e');
      outlineRect(ctx, x, y, 5, 5, '#f8fafc', rig.out, '#be123c');
      break;
    }
    case 'ember_torch': {
      px(ctx, x + 2, y + 2, 2, 7, '#78350f');
      px(ctx, x + 1, y - 2, 4, 4, Math.sin(t * 10) > 0 ? '#f97316' : '#fde047');
      break;
    }
    case 'sausage_ring': {
      outlineRect(ctx, x - 1, y + 1, 7, 6, '#b91c1c', rig.out, '#ea580c');
      px(ctx, x + 1, y + 3, 3, 2, '#0f172a');
      break;
    }
    case 'pretzel': {
      outlineRect(ctx, x - 1, y + 1, 7, 6, '#b45309', rig.out, '#fbbf24');
      px(ctx, x + 1, y + 2, 1, 1, '#ffffff');
      px(ctx, x + 4, y + 5, 1, 1, '#ffffff');
      break;
    }
    case 'chimney_cake': {
      outlineRect(ctx, x, y, 5, 8, '#b45309', rig.out, '#fbbf24');
      px(ctx, x, y + 2, 5, 1, '#fef08a');
      px(ctx, x, y + 5, 5, 1, '#fef08a');
      break;
    }
    case 'langos_shield': {
      outlineRect(ctx, x - 1, y, 7, 8, '#d97706', rig.out, '#fbbf24');
      px(ctx, x + 1, y + 2, 3, 4, '#fef08a');
      px(ctx, x + 2, y + 3, 1, 2, '#ffffff');
      break;
    }
    // --- AQUATIC / WINTER / MISC ---
    case 'hake_tray': {
      outlineRect(ctx, x - 1, y + 4, 7, 3, '#f8fafc', rig.out);
      px(ctx, x, y + 2, 5, 3, '#d97706');
      break;
    }
    case 'surfboard': {
      outlineRect(ctx, x + 1, y - 4, 4, 15, '#0ea5e9', rig.out, '#7dd3fc');
      px(ctx, x + 2, y, 2, 5, '#facc15');
      break;
    }
    case 'fishing_rod': {
      px(ctx, x, y - 3, 2, 12, '#92400e');
      px(ctx, x + 2, y - 3, 4, 1, '#92400e');
      px(ctx, x + 5, y - 2, 1, 8, '#e2e8f0');
      px(ctx, x + 4, y + 6, 3, 2, '#ef4444');
      break;
    }
    case 'ice_pick': {
      px(ctx, x + 2, y, 2, 10, '#78350f');
      px(ctx, x - 1, y - 1, 7, 2, '#67e8f9');
      break;
    }
    case 'crystal_staff': {
      px(ctx, x + 2, y - 1, 2, 12, '#334155');
      outlineRect(ctx, x, y - 5, 6, 5, '#22d3ee', rig.out, '#e0f2fe');
      break;
    }
    case 'sled': {
      outlineRect(ctx, x - 1, y + 2, 7, 6, '#b45309', rig.out, '#fbbf24');
      px(ctx, x - 2, y + 8, 9, 1, '#cbd5e1');
      break;
    }
    case 'lantern': {
      outlineRect(ctx, x, y + 1, 5, 6, '#fde047', rig.out, '#ffffff', '#f59e0b');
      px(ctx, x + 1, y + 2, 3, 4, '#ffffff');
      drawAura(ctx, x + 2.5, y + 4, 7, 'rgba(254,240,138,0.38)');
      break;
    }
    case 'umbrella': {
      px(ctx, x + 2, y + 1, 2, 9, '#cbd5e1');
      outlineRect(ctx, x - 2, y - 3, 9, 4, rig.secondary, rig.out, rig.secondaryHi);
      break;
    }
    case 'bus_sign': {
      px(ctx, x + 2, y + 1, 2, 10, '#64748b');
      outlineRect(ctx, x, y - 3, 6, 5, '#2563eb', rig.out, '#93c5fd');
      px(ctx, x + 2, y - 2, 2, 3, '#facc15');
      break;
    }
    case 'tram_handle': {
      px(ctx, x + 2, y - 3, 2, 14, '#f59e0b');
      outlineRect(ctx, x, y - 5, 6, 3, '#facc15', rig.out, '#ffffff');
      break;
    }
    case 'bike_wheel': {
      outlineRect(ctx, x - 1, y + 1, 7, 7, '#1e293b', rig.out, '#94a3b8');
      px(ctx, x + 1, y + 3, 3, 3, '#0f172a');
      break;
    }
    case 'guitar': {
      outlineRect(ctx, x, y + 2, 5, 6, '#b45309', rig.out, '#fbbf24');
      px(ctx, x + 2, y - 4, 1, 6, '#d97706');
      break;
    }
    case 'whip': {
      px(ctx, x, y + 3, 6, 1, '#92400e');
      px(ctx, x + 5, y + 3, 2, 6, '#78350f');
      break;
    }
    case 'pitchfork': {
      px(ctx, x + 2, y - 2, 1, 12, '#92400e');
      px(ctx, x, y - 4, 5, 2, '#94a3b8');
      break;
    }
    case 'tv_tower_stick': {
      px(ctx, x + 2, y - 5, 2, 15, '#ef4444');
      px(ctx, x + 2, y - 2, 2, 2, '#f8fafc');
      px(ctx, x + 2, y + 3, 2, 2, '#f8fafc');
      break;
    }
    case 'bench_plank': {
      outlineRect(ctx, x - 1, y + 2, 7, 4, '#78350f', rig.out, '#b45309');
      break;
    }
    case 'shovel': {
      px(ctx, x + 2, y - 2, 1, 10, '#92400e');
      outlineRect(ctx, x, y + 6, 5, 4, '#94a3b8', rig.out, '#e2e8f0');
      break;
    }
    case 'coin_cup': {
      outlineRect(ctx, x, y + 2, 4, 5, '#f59e0b', rig.out, '#fde047');
      px(ctx, x + 1, y + 1, 2, 1, '#fef08a');
      break;
    }
    case 'sign': {
      px(ctx, x + 2, y + 1, 2, 10, '#64748b');
      outlineRect(ctx, x - 1, y - 4, 7, 5, '#facc15', rig.out, '#fef08a');
      break;
    }
    case 'broom': {
      px(ctx, x + 2, y - 3, 2, 11, '#92400e');
      outlineRect(ctx, x, y + 7, 6, 4, '#eab308', rig.out, '#fef08a');
      break;
    }
    default:
      break;
  }
}
