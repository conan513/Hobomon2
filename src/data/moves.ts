import { Move } from '../types/game';
import { KANTO_MOVES } from './kantoMoves.generated';
import { TYPE_META, getTypeEffectiveness } from './types';

export { TYPE_META, getTypeEffectiveness };

const FALLBACK_MOVES: Record<string, Move> = {
  koldus_csapas: {
    id: 'koldus_csapas',
    name: 'Aprópénz Csapás',
    type: 'Átlag',
    category: 'physical',
    power: 40,
    accuracy: 100,
    maxPp: 35,
    description: 'Gyors alapütés, amely sosem hagy cserben a Blahán.',
    battleFlavor: 'Aprópénz Csapás!'
  },
  buszjegy_tarha: {
    id: 'buszjegy_tarha',
    name: 'Buszjegy Tarha',
    type: 'Átlag',
    category: 'physical',
    power: 40,
    accuracy: 100,
    maxPp: 35,
    description: 'Klasszikus nyitótámadás a villamosmegállóban.',
    battleFlavor: 'Van egy buszjegyed?'
  }
};

export const MOVES: Record<string, Move> = {
  ...FALLBACK_MOVES,
  ...KANTO_MOVES
};

const AILMENT_LABELS: Record<string, string> = {
  burn: 'Égés',
  poison: 'Mérgezés',
  bad_poison: 'Súlyos méreg',
  paralysis: 'Bénítás',
  sleep: 'Altatás',
  freeze: 'Fagyasztás',
  confusion: 'Zavartság'
};

export function getMoveEffectTags(move: Move): string[] {
  const tags: string[] = [];
  if (move.priority && move.priority > 0) tags.push(`+${move.priority} elsőbbség`);
  if (move.priority && move.priority < 0) tags.push(`${move.priority} lassú`);
  if (move.healPercent) tags.push(`Gyógyít ${move.healPercent}%`);
  if (move.drainPercent) tags.push(`Elszív ${move.drainPercent}%`);
  if (move.recoilPercent) tags.push(`Visszarúgás ${move.recoilPercent}%`);
  if (move.statusAilment && move.statusAilment !== 'none') {
    const lbl = AILMENT_LABELS[move.statusAilment] || move.statusAilment;
    tags.push(move.statusChance && move.statusChance < 100 ? `${move.statusChance}% ${lbl}` : lbl);
  }
  if (move.flinchChance) tags.push(`${move.flinchChance}% Megrettent`);
  if (move.critRate && move.critRate > 1) tags.push('Magas krit');
  if (move.minHits && move.maxHits) {
    tags.push(move.minHits === move.maxHits ? `${move.minHits}× találat` : `${move.minHits}–${move.maxHits}× találat`);
  }
  if (move.statStages) {
    for (const [k, v] of Object.entries(move.statStages)) {
      if (v) tags.push(`${k.toUpperCase()} ${v > 0 ? `+${v}` : v}`);
    }
  }
  if (move.enemyStatStages) {
    for (const [k, v] of Object.entries(move.enemyStatStages)) {
      if (v) tags.push(`Ellenfél ${k.toUpperCase()} ${v > 0 ? `+${v}` : v}`);
    }
  }
  if (move.setsWeather) tags.push(`Időjárás: ${move.setsWeather}`);
  if (move.oneHitKo) tags.push('OHKO');
  if (move.selfKo) tags.push('Önfeláldozó');
  return tags;
}
