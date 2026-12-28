import { MapNpc } from '../types/game';
import { MINUTES_PER_DAY } from './timeOfDay';

/**
 * Returns whether a static NPC is currently present according to its daily schedule.
 * NPCs without `activeWindows` (e.g., indoor residents, shopkeepers, shrines, clues)
 * remain present around the clock.
 */
export function isNpcActiveAtMinutes(npc: Pick<MapNpc, 'activeWindows'>, gameMinutes: number): boolean {
  const windows = npc.activeWindows;
  if (!windows || windows.length === 0) return true;

  const normalized = ((gameMinutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hour = normalized / 60;

  for (const win of windows) {
    const start = ((win.startHour % 24) + 24) % 24;
    const end = win.endHour === 24 ? 24 : ((win.endHour % 24) + 24) % 24;
    if (start === end) return true;
    if (start < end) {
      if (hour >= start && hour < end) return true;
    } else {
      // Overnight shift (e.g., 19 -> 5)
      if (hour >= start || hour < end) return true;
    }
  }
  return false;
}
