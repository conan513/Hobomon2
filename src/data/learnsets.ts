import { CreatureInstance, CreatureSpecies, LearnsetEntry } from '../types/game';
import { KANTO_SPECIES_DATA } from './kantoSpeciesData.generated';
import { MOVES } from './moves';

export function getSpeciesLearnset(species: CreatureSpecies): LearnsetEntry[] {
  const kanto = KANTO_SPECIES_DATA[species.id];
  const entries: LearnsetEntry[] = [];
  if (kanto?.levelUpLearnset?.length) {
    entries.push(...kanto.levelUpLearnset);
  } else {
    species.moves.forEach((m, i) => {
      entries.push({ level: i === 0 ? 1 : i * 6, moveId: m, source: 'level' });
    });
  }
  if (kanto?.tmMoves?.length) {
    const seen = new Set(entries.map((e) => e.moveId));
    for (const moveId of kanto.tmMoves) {
      if (!seen.has(moveId) && MOVES[moveId]) {
        seen.add(moveId);
        entries.push({ level: 0, moveId, source: 'tm' });
      }
    }
  }
  return entries;
}

export function getStarterOrWildMovesAtLevel(
  species: CreatureSpecies,
  level: number
): string[] {
  const learnset = getSpeciesLearnset(species)
    .filter((e) => e.source === 'level' && e.level <= level && MOVES[e.moveId])
    .sort((a, b) => a.level - b.level);

  const chosen: string[] = [];
  for (const entry of learnset) {
    if (!chosen.includes(entry.moveId)) {
      chosen.push(entry.moveId);
    }
  }
  const latest = chosen.slice(-4);
  if (latest.length === 0) {
    for (const m of species.moves) {
      if (MOVES[m] && !latest.includes(m)) latest.push(m);
      if (latest.length >= 4) break;
    }
  }
  if (latest.length === 0) latest.push('pk_tackle');
  return latest;
}

export function getNewlyLearnedMoves(
  species: CreatureSpecies,
  prevLevel: number,
  newLevel: number,
  didEvolve = false
): LearnsetEntry[] {
  const learnset = getSpeciesLearnset(species);
  const result: LearnsetEntry[] = [];
  const seen = new Set<string>();
  for (const e of learnset) {
    if (!MOVES[e.moveId] || seen.has(e.moveId)) continue;
    const isLevelUnlock = e.source === 'level' && e.level > prevLevel && e.level <= newLevel;
    const isEvoUnlock = didEvolve && e.source === 'evolution';
    if (isLevelUnlock || isEvoUnlock) {
      seen.add(e.moveId);
      result.push(e);
    }
  }
  return result;
}

export function getRemindableMoves(
  mon: CreatureInstance,
  species: CreatureSpecies
): LearnsetEntry[] {
  const currentSet = new Set(mon.moves.map((m) => m.moveId));
  const unlocked = new Set(mon.unlockedMoveIds || []);
  const learnset = getSpeciesLearnset(species);
  const out: LearnsetEntry[] = [];
  const seen = new Set<string>();
  for (const e of learnset) {
    if (!MOVES[e.moveId] || seen.has(e.moveId) || currentSet.has(e.moveId)) continue;
    if (
      (e.source === 'level' && e.level <= mon.level) ||
      e.source === 'tm' ||
      unlocked.has(e.moveId)
    ) {
      seen.add(e.moveId);
      out.push(e);
    }
  }
  return out;
}
