import { BstTierId, CreatureSpecies } from '../types/game';
import { getSpeciesBaseStats, getTotalStats } from './statsAndNatures';

export interface BstTierMeta {
  id: BstTierId;
  label: string;
  range: [number, number];
}

const BST_TIERS: Record<BstTierId, BstTierMeta> = {
  starter_1: { id: 'starter_1', label: 'Kezdő (I. fázis)', range: [305, 320] },
  starter_2: { id: 'starter_2', label: 'Kezdő (II. fázis)', range: [405, 420] },
  starter_3: { id: 'starter_3', label: 'Kezdő (III. fázis)', range: [525, 535] },
  evo3_1: { id: 'evo3_1', label: 'Alap fázis (3-as lánc)', range: [195, 325] },
  evo3_2: { id: 'evo3_2', label: 'Középső fázis', range: [205, 420] },
  evo3_3: { id: 'evo3_3', label: 'Végső fázis', range: [385, 535] },
  pseudo_1: { id: 'pseudo_1', label: 'Pszeudo-legendás I.', range: [300, 300] },
  pseudo_2: { id: 'pseudo_2', label: 'Pszeudo-legendás II.', range: [420, 420] },
  pseudo_3: { id: 'pseudo_3', label: 'Pszeudo-legendás III.', range: [600, 600] },
  evo2_1: { id: 'evo2_1', label: 'Alap fázis (2-es lánc)', range: [250, 360] },
  evo2_2: { id: 'evo2_2', label: 'Fejlett fázis', range: [410, 525] },
  standalone: { id: 'standalone', label: 'Önálló faj', range: [385, 540] },
  legendary_minor: { id: 'legendary_minor', label: 'Legendás Kriptid', range: [580, 580] },
  legendary_cover: { id: 'legendary_cover', label: 'Főlegendás Kriptid', range: [680, 680] },
  mythical: { id: 'mythical', label: 'Mítikus Kriptid', range: [600, 600] }
};

export function getBstTierMeta(species: CreatureSpecies): BstTierMeta {
  if (species.bstTier && BST_TIERS[species.bstTier]) {
    return BST_TIERS[species.bstTier];
  }
  const bst = getTotalStats(getSpeciesBaseStats(species));
  if (species.isLegendary) {
    return bst >= 640 ? BST_TIERS.legendary_cover : BST_TIERS.legendary_minor;
  }
  if (bst >= 580) return BST_TIERS.pseudo_3;
  if (species.evolutionStage === 3) return BST_TIERS.evo3_3;
  if (species.evolutionStage === 2) return BST_TIERS.evo2_2;
  if (species.evolvesTo) return BST_TIERS.evo2_1;
  return BST_TIERS.standalone;
}
