import { ZoneId } from '../types/game';
import { CREATURES, STARTER_IDS } from './creatures';
import { ZONES } from './maps';

export const STARTER_ONLY_IDS: ReadonlySet<string> = new Set<string>(STARTER_IDS);

export interface ZoneRouteInfo {
  zoneId: ZoneId;
  routeCode: string;
  label: string;
  displayLabel: string;
  kantoRef: string;
  description: string;
  isSafeZone: boolean;
  isExpansionPreview?: boolean;
  levelRangeLabel: string;
  minLv: number;
  maxLv: number;
  fixedShrines?: { speciesId: string; level: number; label: string }[];
}

export const ZONE_ROUTES: Record<ZoneId, ZoneRouteInfo> = {
  room: { zoneId: 'room', routeCode: 'OTTHON', label: 'Lakás 17 · Saját szoba', displayLabel: 'Lakás 17 · Saját szoba', kantoRef: 'Pallet Town (Otthon)', description: 'Kezdőszoba, pihenő és Galamb-PC.', isSafeZone: true, levelRangeLabel: 'Biztonságos', minLv: 0, maxLv: 0 },
  bathroom: { zoneId: 'bathroom', routeCode: 'OTTHON', label: 'Lakás 17 · Fürdőszoba', displayLabel: 'Lakás 17 · Fürdőszoba', kantoRef: 'Pallet Town', description: 'Tükör és gyors gyógyulás.', isSafeZone: true, levelRangeLabel: 'Biztonságos', minLv: 0, maxLv: 0 },
  panel: { zoneId: 'panel', routeCode: 'ÚT 1', label: '4. emeleti folyosó', displayLabel: '4. emeleti folyosó', kantoRef: 'Route 1 (Felső szint)', description: 'A panelház felső folyosója.', isSafeZone: false, levelRangeLabel: 'Lv. 2–5', minLv: 2, maxLv: 5 },
  panel_f3: { zoneId: 'panel_f3', routeCode: 'ÚT 1', label: '3. emeleti folyosó', displayLabel: '3. emeleti folyosó', kantoRef: 'Route 1', description: 'Kopott linóleum és szomszédok.', isSafeZone: false, levelRangeLabel: 'Lv. 3–6', minLv: 3, maxLv: 6 },
  panel_lift: { zoneId: 'panel_lift', routeCode: 'ÚT 1', label: '2. emeleti lifttér', displayLabel: '2. emeleti lifttér', kantoRef: 'Route 1 (Lift)', description: 'Őrmester Pista őrzi a lift kulcsát.', isSafeZone: false, levelRangeLabel: 'Lv. 4–7', minLv: 4, maxLv: 7 },
  panel_lobby: { zoneId: 'panel_lobby', routeCode: 'ÚT 1', label: 'Panel előtér', displayLabel: 'Panel előtér', kantoRef: 'Route 1 (Földszint)', description: 'Postaládák és a bejárati kapu.', isSafeZone: false, levelRangeLabel: 'Lv. 3–7', minLv: 3, maxLv: 7 },
  panel_courtyard: { zoneId: 'panel_courtyard', routeCode: 'ÚT 2', label: 'Paneludvar', displayLabel: 'Paneludvar', kantoRef: 'Route 2', description: 'Központi udvar, átjáró a tárolókhoz és a játszótérhez.', isSafeZone: false, levelRangeLabel: 'Lv. 5–9', minLv: 5, maxLv: 9 },
  panel_storage: { zoneId: 'panel_storage', routeCode: 'ÚT 2', label: 'Tároló & pinceajtó', displayLabel: 'Tároló & pinceajtó', kantoRef: 'Route 2 (Pince)', description: 'A pincelejáró vezet a Zugkocsmába.', isSafeZone: false, levelRangeLabel: 'Lv. 6–10', minLv: 6, maxLv: 10 },
  panel_zugkocsma: { zoneId: 'panel_zugkocsma', routeCode: 'PINCE', label: 'Zugkocsma', displayLabel: 'Pincei Zugkocsma', kantoRef: 'Viridian Pub', description: 'Nyitva 05:00–10:00 és 14:00–24:00.', isSafeZone: true, levelRangeLabel: 'Biztonságos', minLv: 0, maxLv: 0 },
  panel_parking: { zoneId: 'panel_parking', routeCode: 'ÚT 2', label: 'Lakótelepi parkoló', displayLabel: 'Lakótelepi parkoló', kantoRef: 'Route 2 (Parkoló)', description: 'REpont automata és a Trafik bejárata.', isSafeZone: false, levelRangeLabel: 'Lv. 6–10', minLv: 6, maxLv: 10 },
  panel_garages: { zoneId: 'panel_garages', routeCode: 'ÚT 2', label: 'Garázssor', displayLabel: 'Garázssor', kantoRef: 'Route 2 (Garázsok)', description: 'A 4-es garázs csak éjjel (22:00–05:00) nyílik.', isSafeZone: false, levelRangeLabel: 'Lv. 8–12', minLv: 8, maxLv: 12 },
  panel_garage4: { zoneId: 'panel_garage4', routeCode: 'ZACIS', label: '4-es garázs', displayLabel: '4-es garázs (Zacis)', kantoRef: 'Secret Shop', description: 'Zacis Gyula éjszakai zálogháza.', isSafeZone: true, levelRangeLabel: 'Biztonságos', minLv: 0, maxLv: 0 },
  panel_trafik: { zoneId: 'panel_trafik', routeCode: 'TRAFIK', label: 'Nemzeti Dohánybolt', displayLabel: 'Nemzeti Dohánybolt', kantoRef: 'Poké Mart', description: 'Nyitva 06:00–12:00 és 13:00–19:00.', isSafeZone: true, levelRangeLabel: 'Biztonságos', minLv: 0, maxLv: 0 },
  panel_playground: { zoneId: 'panel_playground', routeCode: 'ÚT 2', label: 'Játszótér', displayLabel: 'Játszótér', kantoRef: 'Route 2 (Kapu)', description: 'Innen nyílik a kapu a Blaha Lujza tér felé.', isSafeZone: false, levelRangeLabel: 'Lv. 8–12', minLv: 8, maxLv: 12 },
  blaha: { zoneId: 'blaha', routeCode: 'ÚT 3', label: 'Blaha Lujza tér', displayLabel: 'Blaha Lujza tér', kantoRef: 'Cerulean / Saffron', description: 'A VIII. kerület központi csomópontja.', isSafeZone: false, isExpansionPreview: true, levelRangeLabel: 'Lv. 12–21', minLv: 12, maxLv: 21 },
  kobanya: { zoneId: 'kobanya', routeCode: 'ÚT 4', label: 'Kőbánya-Alsó', displayLabel: 'Kőbánya-Alsó', kantoRef: 'Lavender / Celadon', description: 'Sörgyár, aluljáró és földalatti aréna.', isSafeZone: false, isExpansionPreview: true, levelRangeLabel: 'Lv. 20–31', minLv: 20, maxLv: 31 },
  hortobagy: { zoneId: 'hortobagy', routeCode: 'ÚT 5', label: 'Hortobágy', displayLabel: 'Hortobágy', kantoRef: 'Fuchsia / Safari', description: 'Végtelen puszta és ritka vándorfajok.', isSafeZone: false, isExpansionPreview: true, levelRangeLabel: 'Lv. 26–38', minLv: 26, maxLv: 38 },
  matra_balaton: { zoneId: 'matra_balaton', routeCode: 'ÚT 6', label: 'Mátra & Balaton', displayLabel: 'Mátra & Balaton', kantoRef: 'Victory Road', description: 'A végső megmérettetések vidéke.', isSafeZone: false, isExpansionPreview: true, levelRangeLabel: 'Lv. 35–46', minLv: 35, maxLv: 46 }
};

export interface RouteSummaryEntry {
  speciesId: string;
  name: string;
  ratePct: number;
  totalRate: number;
  isRare?: boolean;
  minLv: number;
  maxLv: number;
}

export function getRouteSummaryEntries(zoneId: ZoneId): RouteSummaryEntry[] {
  const z = ZONES[zoneId];
  if (!z || !z.wildTable.length) return [];
  const totalWeight = z.wildTable.reduce((s, e) => s + e.weight, 0) || 1;
  return z.wildTable
    .filter((e) => CREATURES[e.speciesId])
    .map((e) => {
      const rate = Math.round((e.weight / totalWeight) * 100);
      return {
        speciesId: e.speciesId,
        name: CREATURES[e.speciesId].name,
        ratePct: rate,
        totalRate: rate,
        isRare: rate <= 10,
        minLv: e.minLv,
        maxLv: e.maxLv
      };
    });
}

export interface SpeciesHabitatEntry {
  zoneId: ZoneId;
  zoneName: string;
  displayLabel: string;
  routeCode: string;
  totalRate: number;
  minLv: number;
  maxLv: number;
  isShrine?: boolean;
  isExpansionPreview?: boolean;
}

export function getSpeciesHabitats(speciesId: string): SpeciesHabitatEntry[] {
  const out: SpeciesHabitatEntry[] = [];
  for (const [zId, z] of Object.entries(ZONES) as Array<[ZoneId, (typeof ZONES)[ZoneId]]>) {
    const route = ZONE_ROUTES[zId];
    const totalWeight = z.wildTable.reduce((s, e) => s + e.weight, 0) || 1;
    const match = z.wildTable.find((e) => e.speciesId === speciesId);
    if (match) {
      out.push({
        zoneId: zId,
        zoneName: z.name,
        displayLabel: route.displayLabel,
        routeCode: route.routeCode,
        totalRate: Math.round((match.weight / totalWeight) * 100),
        minLv: match.minLv,
        maxLv: match.maxLv,
        isExpansionPreview: route.isExpansionPreview
      });
    }
    const shrine = z.npcs.find((n) => n.cryptidEncounter?.speciesId === speciesId);
    if (shrine && shrine.cryptidEncounter) {
      out.push({
        zoneId: zId,
        zoneName: z.name,
        displayLabel: route.displayLabel,
        routeCode: 'OLTÁR',
        totalRate: 100,
        minLv: shrine.cryptidEncounter.level,
        maxLv: shrine.cryptidEncounter.level,
        isShrine: true,
        isExpansionPreview: route.isExpansionPreview
      });
    }
  }
  return out;
}

export function rollRouteEncounter(
  zoneId: ZoneId
): { speciesId: string; level: number } | null {
  const z = ZONES[zoneId];
  if (!z || !z.wildTable.length) return null;
  const valid = z.wildTable.filter((e) => CREATURES[e.speciesId]);
  if (!valid.length) return null;
  const totalWeight = valid.reduce((s, e) => s + e.weight, 0);
  let roll = Math.random() * totalWeight;
  let chosen = valid[0];
  for (const entry of valid) {
    roll -= entry.weight;
    if (roll <= 0) {
      chosen = entry;
      break;
    }
  }
  const level =
    chosen.minLv + Math.floor(Math.random() * (Math.max(chosen.minLv, chosen.maxLv) - chosen.minLv + 1));
  return { speciesId: chosen.speciesId, level };
}
