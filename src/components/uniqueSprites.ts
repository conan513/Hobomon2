import { ColorRig, UniqueSpriteDrawer } from './spritePrimitives';
import { UNIQUE_SPRITES_A } from './uniqueSpritesA';
import { drawHumanoidCharacter } from './humanoidRenderer';
import { HUMANOID_SPECS } from './humanoidSpecs';

// Humanoid Starter Stage 3 Bosses (#020–#022) kept as bespoke armored leaders
export const STARTER_BOSS_IDS = [
  'demizson_denes',
  'erospista_uralkodo',
  'nagykorut_nagyura'
] as const;

// Non-humanoid Legendary Hungarian Folklore Cryptids (#141–#151)
export const CRYPTID_MONSTER_IDS = [
  'hanyistok',
  'markolab',
  'ludverc',
  'csodaszarvas',
  'fanyuvo',
  'gellert_banya',
  'bakonyi_vadkan',
  'griffmadar',
  'vasorru_baba',
  'blaha_csaszar',
  'foldalatti_mici'
] as const;

const BESPOKE_A_IDS = new Set<string>([...STARTER_BOSS_IDS, ...CRYPTID_MONSTER_IDS]);

export const UNIQUE_SPRITES: Record<string, UniqueSpriteDrawer> = {};
for (const id of BESPOKE_A_IDS) {
  const drawer = UNIQUE_SPRITES_A[id];
  if (drawer) UNIQUE_SPRITES[id] = drawer;
}

export { HUMANOID_SPECS };

// Deterministic per-species Shiny hue rotation for bespoke non-humanoid cryptids & starter bosses
function shinyHueForId(speciesId: string): number {
  let hash = 0;
  for (let i = 0; i < speciesId.length; i++) {
    hash = (hash * 31 + speciesId.charCodeAt(i)) >>> 0;
  }
  return 75 + (hash % 210);
}

let offscreenCanvas: HTMLCanvasElement | null = null;

export function drawUniqueSpecies(
  ctx: CanvasRenderingContext2D,
  speciesId: string,
  rig: ColorRig,
  t: number,
  isShiny: boolean
): boolean {
  // 1) All 118 regular new Csövimons (#023–#140) use the expressive HUMANOID engine
  //    with native normalPalette/shinyPalette colors for razor-sharp pixel art!
  const humanSpec = HUMANOID_SPECS[speciesId];
  if (humanSpec) {
    drawHumanoidCharacter(ctx, rig, t, isShiny, humanSpec);
    return true;
  }

  // 2) Starter Stage 3 humanoid bosses (#020–#022) & 10 mythic Cryptids (#141–#150)
  const drawer = UNIQUE_SPRITES[speciesId];
  if (!drawer) return false;

  if (!isShiny || typeof document === 'undefined') {
    drawer(ctx, rig, t, isShiny);
    return true;
  }

  if (!offscreenCanvas) {
    offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = 32;
    offscreenCanvas.height = 32;
  }
  const octx = offscreenCanvas.getContext('2d');
  if (!octx) {
    drawer(ctx, rig, t, true);
    return true;
  }
  octx.imageSmoothingEnabled = false;
  octx.clearRect(0, 0, 32, 32);
  drawer(octx, rig, t, true);

  ctx.save();
  try {
    const hue = shinyHueForId(speciesId);
    ctx.filter = `hue-rotate(${hue}deg) saturate(1.22) brightness(1.08)`;
  } catch {
    // Fallback cleanly if engine does not support ctx.filter
  }
  ctx.drawImage(offscreenCanvas, 0, 0);
  ctx.restore();
  return true;
}
