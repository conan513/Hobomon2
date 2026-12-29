import { ZoneId } from '../types/game';
import { LootContainerEntryInput } from '../utils/inventoryTetris';

export type TimeBucket = 'reggel' | 'nappal' | 'este' | 'ejjel';

export type DistrictEventId = 'normal' | 'lomtalanitas' | 'nyugdij_akcio' | 'esos_nap';

export interface DailyDistrictEvent {
  id: DistrictEventId;
  title: string;
  description: string;
  accentHex: string;
}

const DISTRICT_EVENTS: DailyDistrictEvent[] = [
  { id: 'normal', title: 'Átlagos hétköznap', description: 'Nyugodt forgalom a panelház és a Blaha között.', accentHex: '#94a3b8' },
  { id: 'lomtalanitas', title: 'Lomtalanítás', description: 'Több elhagyott szatyor és palack bukkan fel az utcán.', accentHex: '#f59e0b' },
  { id: 'nyugdij_akcio', title: 'Bónusz nap', description: '+75 Ft extra jutalom minden győztes találkozás után.', accentHex: '#10b981' },
  { id: 'esos_nap', title: 'Záporos nap', description: 'Több Fröccs és Rágcsáló faj bukkan elő.', accentHex: '#38bdf8' }
];

export const NPC_LOOT_ZONES: ReadonlySet<ZoneId> = new Set<ZoneId>([
  'panel_courtyard',
  'panel_storage',
  'panel_parking',
  'panel_garages',
  'panel_playground'
]);

export function getTimeBucket(gameMinutes: number): TimeBucket {
  const mins = ((gameMinutes % 1440) + 1440) % 1440;
  const hour = Math.floor(mins / 60);
  if (hour >= 5 && hour < 10) return 'reggel';
  if (hour >= 10 && hour < 18) return 'nappal';
  if (hour >= 18 && hour < 22) return 'este';
  return 'ejjel';
}

export function getTrafikOpenStatus(gameMinutes: number): 'open' | 'lunch' | 'closed' {
  const mins = ((gameMinutes % 1440) + 1440) % 1440;
  const hour = Math.floor(mins / 60);
  if (hour >= 6 && hour < 12) return 'open';
  if (hour >= 12 && hour < 13) return 'lunch';
  if (hour >= 13 && hour < 19) return 'open';
  return 'closed';
}

export function getZugkocsmaOpenStatus(gameMinutes: number): 'open' | 'midday_closed' | 'closed' {
  const mins = ((gameMinutes % 1440) + 1440) % 1440;
  const hour = Math.floor(mins / 60);
  if ((hour >= 5 && hour < 10) || (hour >= 14 && hour < 24)) return 'open';
  if (hour >= 10 && hour < 14) return 'midday_closed';
  return 'closed';
}

export function getDailyDistrictEvent(gameDay: number): DailyDistrictEvent {
  const idx = Math.abs(Math.floor(gameDay - 1)) % DISTRICT_EVENTS.length;
  return DISTRICT_EVENTS[idx];
}

export interface ActiveWorldEncounter {
  key: string;
  zoneId: ZoneId;
  x: number;
  y: number;
  kind: 'battle' | 'bottles' | 'mystery_bag' | 'beggar_tip';
  accent: 'amber' | 'violet' | 'sky' | 'emerald';
  title?: string;
  label?: string;
  cueLabel?: string;
  propTitle?: string;
  propHint?: string;
  passerbyQuote?: string;
  costForint?: number;
  giftTip?: string;
  speciesId?: string;
  level?: number;
  isRare?: boolean;
  forintReward?: number;
  itemId?: string;
  itemCount?: number;
  giftItemId?: string;
  giftItemCount?: number;
}

export function getActiveWorldEncounters(
  _zoneId: ZoneId,
  _gameDay: number,
  _timeBucket: TimeBucket,
  _seasonOrCleared?: string | Record<string, boolean>,
  _clearedEncounters: Record<string, boolean> = {},
  _encounterStreak = 0
): ActiveWorldEncounter[] {
  return [];
}

export function rollNpcDroppedLoot(
  timeBucket: TimeBucket,
  eventId: DistrictEventId
): LootContainerEntryInput[] {
  const entries: LootContainerEntryInput[] = [];
  const r = Math.random();
  if (r < 0.45) {
    entries.push({ itemId: 'bottle_pet', qty: 1 + (eventId === 'lomtalanitas' ? 1 : 0) });
  } else if (r < 0.78) {
    entries.push({ itemId: 'bottle_alu', qty: 1 + (timeBucket === 'este' ? 1 : 0) });
  } else {
    entries.push({ itemId: 'bottle_glass', qty: 1 });
  }
  if (Math.random() < 0.3) {
    entries.push({ itemId: 'cash_forint', qty: 1, cashAmount: 50 + Math.floor(Math.random() * 120) });
  }
  if (Math.random() < 0.14) {
    entries.push({ itemId: Math.random() < 0.6 ? 'apropenz' : 'toltott_cigi', qty: 1 });
  }
  return entries;
}
