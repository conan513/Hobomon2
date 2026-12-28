import { ZoneId } from '../types/game';

/**
 * Authentic Pokémon FireRed / LeafGreen (Gen 3) 12-slot grass encounter distribution.
 * Total always sums to 100%: [20, 20, 10, 10, 10, 10, 5, 5, 4, 4, 1, 1].
 */
export const FIRERED_SLOT_RATES = [20, 20, 10, 10, 10, 10, 5, 5, 4, 4, 1, 1] as const;

export interface RouteSlot {
  speciesId: string;
  rate: number;
  minLv: number;
  maxLv: number;
}

export interface RouteShrineEncounter {
  speciesId: string;
  level: number;
  label: string;
}

export interface RouteDefinition {
  zoneId: ZoneId;
  /** Short badge code shown in Phone/Dex/HUD (e.g. 'Route 1', 'Viridian', 'Biztonságos'). */
  routeCode: string;
  /** Full Hungarian route label pairing the Csövimon location with its FireRed counterpart. */
  displayLabel: string;
  /** Authentic Kanto/FireRed reference name. */
  kantoRef: string;
  /** Flavor note explaining the habitat. */
  description: string;
  /** Whether this zone is safe (no wild spawns, FireRed town/interior). */
  isSafeZone: boolean;
  /** Whether this zone is part of the upcoming Blaha+ expansion preview. */
  isExpansionPreview?: boolean;
  /** True grass/ambush encounter rate per step trigger (0 for safe zones). */
  encounterRate: number;
  /** Recommended level label matching the route's spawn range. */
  levelRangeLabel: string;
  /** Exact 12-slot FireRed distribution summing to 100% (empty for safe zones). */
  slots: RouteSlot[];
  /** Fixed legendary / shrine encounters present on this route. */
  fixedShrines?: RouteShrineEncounter[];
}

export interface RouteSummaryEntry {
  speciesId: string;
  totalRate: number;
  minLv: number;
  maxLv: number;
  isRare: boolean;
}

export interface RouteRollResult {
  speciesId: string;
  level: number;
  slotIndex: number;
  slotRate: number;
  totalSpeciesRate: number;
  isRare: boolean;
}

export interface SpeciesHabitat {
  zoneId: ZoneId;
  routeCode: string;
  displayLabel: string;
  totalRate: number;
  minLv: number;
  maxLv: number;
  isExpansionPreview: boolean;
  isShrine: boolean;
  shrineLabel?: string;
}

export const STARTER_ONLY_IDS = new Set<string>([
  'flakonos_feri',
  'szotyis_sanyi',
  'aluljaro_arpi'
]);

/**
 * Helper to construct a guaranteed 12-slot FireRed encounter table.
 * Each slot uses FIRERED_SLOT_RATES[i] so probabilities always sum to 100%.
 */
function build12Slots(
  entries: readonly [
    [string, number, number],
    [string, number, number],
    [string, number, number],
    [string, number, number],
    [string, number, number],
    [string, number, number],
    [string, number, number],
    [string, number, number],
    [string, number, number],
    [string, number, number],
    [string, number, number],
    [string, number, number]
  ]
): RouteSlot[] {
  return entries.map(([speciesId, minLv, maxLv], idx) => ({
    speciesId,
    rate: FIRERED_SLOT_RATES[idx],
    minLv,
    maxLv
  }));
}

export const ZONE_ROUTES: Record<ZoneId, RouteDefinition> = {
  // ---------------- SAFE ZONES (FireRed Towns / Interiors) ----------------
  room: {
    zoneId: 'room',
    routeCode: 'Pallet',
    displayLabel: 'Saját Szoba (Pallet)',
    kantoRef: 'Pallet Town · Otthon',
    description: 'Biztonságos menedék — itt nem bukkannak fel vad Csövimonok.',
    isSafeZone: true,
    encounterRate: 0,
    levelRangeLabel: 'Biztonságos',
    slots: []
  },
  bathroom: {
    zoneId: 'bathroom',
    routeCode: 'Pallet',
    displayLabel: 'Fürdőszoba (Pallet)',
    kantoRef: 'Pallet Town · Beltér',
    description: 'Biztonságos beltér — tükör és kezdőtárs kiválasztás.',
    isSafeZone: true,
    encounterRate: 0,
    levelRangeLabel: 'Biztonságos',
    slots: []
  },
  panel_garage4: {
    zoneId: 'panel_garage4',
    routeCode: 'Zacis',
    displayLabel: '4-es Garázs (Beltér)',
    kantoRef: 'Biztonságos beltér',
    description: 'Zacis Gyula éjszakai boltja — nincs vad spawn.',
    isSafeZone: true,
    encounterRate: 0,
    levelRangeLabel: 'Biztonságos',
    slots: []
  },
  panel_zugkocsma: {
    zoneId: 'panel_zugkocsma',
    routeCode: 'Kocsma',
    displayLabel: 'Pincei Zugkocsma (Beltér)',
    kantoRef: 'Pokémon Center / Beltér',
    description: 'Gyógyulási pont és nyomok — itt biztonságban vagy.',
    isSafeZone: true,
    encounterRate: 0,
    levelRangeLabel: 'Biztonságos',
    slots: []
  },
  panel_trafik: {
    zoneId: 'panel_trafik',
    routeCode: 'Trafik',
    displayLabel: 'Nemzeti Dohánybolt (Beltér)',
    kantoRef: 'Poké Mart / Beltér',
    description: 'Csali és felszerelés bolt — nincs vad spawn.',
    isSafeZone: true,
    encounterRate: 0,
    levelRangeLabel: 'Biztonságos',
    slots: []
  },

  // ---------------- ACT I: PANELHÁZ — COMPLETE ROUTE 1 (PLAYABLE NOW) ----------------
  panel: {
    zoneId: 'panel',
    routeCode: 'Route 1',
    displayLabel: 'Route 1 · 4. emelet',
    kantoRef: 'FireRed: Route 1',
    description:
      'A teljes panelház a FireRed Route 1: csak Galamb Géza (Pidgey, 50%) és Kukapatkány Karcsi (Rattata, 50%) fordul elő.',
    isSafeZone: false,
    encounterRate: 0.14,
    levelRangeLabel: 'Lv. 2–4',
    // Exact FireRed Route 1: 50% Pidgey (#16), 50% Rattata (#19)
    slots: build12Slots([
      ['galamb_geza', 2, 3], // 20%
      ['gyufas_gyuri', 2, 3], // 20%
      ['galamb_geza', 2, 3], // 10%
      ['gyufas_gyuri', 2, 3], // 10%
      ['galamb_geza', 3, 4], // 10%
      ['gyufas_gyuri', 3, 3], // 10%
      ['galamb_geza', 3, 4], // 5%
      ['gyufas_gyuri', 3, 4], // 5%
      ['galamb_geza', 4, 4], // 4%
      ['gyufas_gyuri', 3, 4], // 4%
      ['galamb_geza', 4, 4], // 1%
      ['gyufas_gyuri', 4, 4] // 1%
    ])
  },

  panel_f3: {
    zoneId: 'panel_f3',
    routeCode: 'Route 1',
    displayLabel: 'Route 1 · 3. emelet',
    kantoRef: 'FireRed: Route 1',
    description:
      'A teljes panelház a FireRed Route 1: Galamb Géza (Pidgey, 50%) és Kukapatkány Karcsi (Rattata, 50%).',
    isSafeZone: false,
    encounterRate: 0.15,
    levelRangeLabel: 'Lv. 2–4',
    slots: build12Slots([
      ['galamb_geza', 2, 3], // 20%
      ['gyufas_gyuri', 2, 3], // 20%
      ['galamb_geza', 2, 3], // 10%
      ['gyufas_gyuri', 2, 3], // 10%
      ['galamb_geza', 3, 4], // 10%
      ['gyufas_gyuri', 3, 4], // 10%
      ['galamb_geza', 3, 4], // 5%
      ['gyufas_gyuri', 3, 4], // 5%
      ['galamb_geza', 4, 4], // 4%
      ['gyufas_gyuri', 4, 4], // 4%
      ['galamb_geza', 4, 4], // 1%
      ['gyufas_gyuri', 4, 4] // 1%
    ])
  },

  panel_lift: {
    zoneId: 'panel_lift',
    routeCode: 'Route 1',
    displayLabel: 'Route 1 · Lifttér',
    kantoRef: 'FireRed: Route 1',
    description:
      'A teljes panelház a FireRed Route 1: Galamb Géza (Pidgey, 50%) és Kukapatkány Karcsi (Rattata, 50%).',
    isSafeZone: false,
    encounterRate: 0.15,
    levelRangeLabel: 'Lv. 2–4',
    slots: build12Slots([
      ['galamb_geza', 2, 3], // 20%
      ['gyufas_gyuri', 2, 3], // 20%
      ['galamb_geza', 3, 4], // 10%
      ['gyufas_gyuri', 3, 4], // 10%
      ['galamb_geza', 3, 4], // 10%
      ['gyufas_gyuri', 3, 4], // 10%
      ['galamb_geza', 3, 4], // 5%
      ['gyufas_gyuri', 3, 4], // 5%
      ['galamb_geza', 4, 4], // 4%
      ['gyufas_gyuri', 4, 4], // 4%
      ['galamb_geza', 4, 4], // 1%
      ['gyufas_gyuri', 4, 4] // 1%
    ])
  },

  panel_lobby: {
    zoneId: 'panel_lobby',
    routeCode: 'Route 1',
    displayLabel: 'Route 1 · Kapualj',
    kantoRef: 'FireRed: Route 1',
    description:
      'A teljes panelház a FireRed Route 1: Galamb Géza (Pidgey, 50%) és Kukapatkány Karcsi (Rattata, 50%).',
    isSafeZone: false,
    encounterRate: 0.15,
    levelRangeLabel: 'Lv. 2–5',
    slots: build12Slots([
      ['galamb_geza', 2, 3], // 20%
      ['gyufas_gyuri', 2, 3], // 20%
      ['galamb_geza', 3, 4], // 10%
      ['gyufas_gyuri', 3, 4], // 10%
      ['galamb_geza', 3, 4], // 10%
      ['gyufas_gyuri', 3, 4], // 10%
      ['galamb_geza', 3, 5], // 5%
      ['gyufas_gyuri', 3, 5], // 5%
      ['galamb_geza', 4, 5], // 4%
      ['gyufas_gyuri', 4, 5], // 4%
      ['galamb_geza', 5, 5], // 1%
      ['gyufas_gyuri', 5, 5] // 1%
    ])
  },

  // ---------------- ACT I: PANEL KÖRNYÉKE — ROUTE 2 (PLAYABLE NOW) ----------------
  panel_courtyard: {
    zoneId: 'panel_courtyard',
    routeCode: 'Route 2',
    displayLabel: 'Route 2 · Paneludvar',
    kantoRef: 'FireRed: Route 2',
    description:
      'A panel környéke a FireRed Route 2: Galamb Géza (45%), Kukapatkány Karcsi (45%), valamint ritkábban Kukakukac Karcsi (5%) és Csikk-Kukac Csaba (5%).',
    isSafeZone: false,
    encounterRate: 0.16,
    levelRangeLabel: 'Lv. 2–5',
    // Exact FireRed Route 2: 45% Pidgey, 45% Rattata, 5% Caterpie, 5% Weedle
    slots: build12Slots([
      ['galamb_geza', 2, 3], // 20%
      ['gyufas_gyuri', 2, 3], // 20%
      ['galamb_geza', 3, 4], // 10%
      ['gyufas_gyuri', 3, 4], // 10%
      ['galamb_geza', 3, 5], // 10%
      ['gyufas_gyuri', 3, 5], // 10%
      ['galamb_geza', 4, 5], // 5%
      ['gyufas_gyuri', 4, 5], // 5%
      ['kuka_karcsi', 3, 4], // 4%
      ['csikk_csaba', 3, 4], // 4%
      ['kuka_karcsi', 4, 5], // 1%
      ['csikk_csaba', 4, 5] // 1%
    ])
  },

  panel_storage: {
    zoneId: 'panel_storage',
    routeCode: 'Route 2',
    displayLabel: 'Route 2 · Tároló',
    kantoRef: 'FireRed: Route 2',
    description:
      'A panel környéke a FireRed Route 2: Galamb Géza (45%), Kukapatkány Karcsi (45%), Kukakukac Karcsi (5%) és Csikk-Kukac Csaba (5%).',
    isSafeZone: false,
    encounterRate: 0.16,
    levelRangeLabel: 'Lv. 2–5',
    slots: build12Slots([
      ['galamb_geza', 2, 3], // 20%
      ['gyufas_gyuri', 2, 3], // 20%
      ['galamb_geza', 3, 4], // 10%
      ['gyufas_gyuri', 3, 4], // 10%
      ['galamb_geza', 3, 5], // 10%
      ['gyufas_gyuri', 3, 5], // 10%
      ['galamb_geza', 4, 5], // 5%
      ['gyufas_gyuri', 4, 5], // 5%
      ['kuka_karcsi', 3, 4], // 4%
      ['csikk_csaba', 3, 4], // 4%
      ['kuka_karcsi', 4, 5], // 1%
      ['csikk_csaba', 4, 5] // 1%
    ])
  },

  panel_parking: {
    zoneId: 'panel_parking',
    routeCode: 'Route 2',
    displayLabel: 'Route 2 · Parkoló',
    kantoRef: 'FireRed: Route 2',
    description:
      'A panel környéke a FireRed Route 2: Galamb Géza (45%), Kukapatkány Karcsi (45%), Kukakukac Karcsi (5%) és Csikk-Kukac Csaba (5%).',
    isSafeZone: false,
    encounterRate: 0.16,
    levelRangeLabel: 'Lv. 2–5',
    slots: build12Slots([
      ['galamb_geza', 2, 3], // 20%
      ['gyufas_gyuri', 2, 3], // 20%
      ['galamb_geza', 3, 4], // 10%
      ['gyufas_gyuri', 3, 4], // 10%
      ['galamb_geza', 3, 5], // 10%
      ['gyufas_gyuri', 3, 5], // 10%
      ['galamb_geza', 4, 5], // 5%
      ['gyufas_gyuri', 4, 5], // 5%
      ['kuka_karcsi', 3, 4], // 4%
      ['csikk_csaba', 3, 4], // 4%
      ['kuka_karcsi', 4, 5], // 1%
      ['csikk_csaba', 4, 5] // 1%
    ])
  },

  panel_garages: {
    zoneId: 'panel_garages',
    routeCode: 'Route 2',
    displayLabel: 'Route 2 · Garázssor',
    kantoRef: 'FireRed: Route 2',
    description:
      'A panel környéke a FireRed Route 2: Galamb Géza (45%), Kukapatkány Karcsi (45%), Kukakukac Karcsi (5%) és Csikk-Kukac Csaba (5%).',
    isSafeZone: false,
    encounterRate: 0.16,
    levelRangeLabel: 'Lv. 2–5',
    slots: build12Slots([
      ['galamb_geza', 2, 3], // 20%
      ['gyufas_gyuri', 2, 3], // 20%
      ['galamb_geza', 3, 4], // 10%
      ['gyufas_gyuri', 3, 4], // 10%
      ['galamb_geza', 3, 5], // 10%
      ['gyufas_gyuri', 3, 5], // 10%
      ['galamb_geza', 4, 5], // 5%
      ['gyufas_gyuri', 4, 5], // 5%
      ['kuka_karcsi', 3, 4], // 4%
      ['csikk_csaba', 3, 4], // 4%
      ['kuka_karcsi', 4, 5], // 1%
      ['csikk_csaba', 4, 5] // 1%
    ])
  },

  panel_playground: {
    zoneId: 'panel_playground',
    routeCode: 'Route 2',
    displayLabel: 'Route 2 · Játszótér',
    kantoRef: 'FireRed: Route 2',
    description:
      'A panel környéke a FireRed Route 2: Galamb Géza (45%), Kukapatkány Karcsi (45%), Kukakukac Karcsi (5%) és Csikk-Kukac Csaba (5%).',
    isSafeZone: false,
    encounterRate: 0.16,
    levelRangeLabel: 'Lv. 2–5',
    slots: build12Slots([
      ['galamb_geza', 2, 3], // 20%
      ['gyufas_gyuri', 2, 3], // 20%
      ['galamb_geza', 3, 4], // 10%
      ['gyufas_gyuri', 3, 4], // 10%
      ['galamb_geza', 3, 5], // 10%
      ['gyufas_gyuri', 3, 5], // 10%
      ['galamb_geza', 4, 5], // 5%
      ['gyufas_gyuri', 4, 5], // 5%
      ['kuka_karcsi', 3, 4], // 4%
      ['csikk_csaba', 3, 4], // 4%
      ['kuka_karcsi', 4, 5], // 1%
      ['csikk_csaba', 4, 5] // 1%
    ])
  },

  // ---------------- ACT II & III: EXPANSION ROUTES (BLAHA+ PREVIEW) ----------------
  blaha: {
    zoneId: 'blaha',
    routeCode: 'Route 5–8',
    displayLabel: 'Route 5–8 · Blaha',
    kantoRef: 'FireRed: Saffron / Celadon gyűrű',
    description:
      'Nagyvárosi csomópont: Aprópénz-Macska, Paprika-Kutyus, Késős/Kocsmai újoncok, Zárlatos Golyó és a város felett őrködő Postagalamb Pali.',
    isSafeZone: false,
    isExpansionPreview: true,
    encounterRate: 0.16,
    levelRangeLabel: 'Lv. 5–10',
    slots: build12Slots([
      ['betyar_bandi', 5, 7], // 20% (Meowth)
      ['postagalamb_pali', 6, 8], // 20% (Pidgeotto)
      ['pirospap_peti', 5, 8], // 10% (Growlithe)
      ['harmonikas_huba', 5, 8], // 10% (Jigglypuff)
      ['kocsmai_krisz', 6, 8], // 10% (Machop)
      ['postas_palko', 6, 9], // 10% (Drowzee)
      ['pecs_pali', 5, 7], // 5% (Abra)
      ['hekk_henrik', 6, 8], // 5% (Psyduck)
      ['potlo_peti', 7, 9], // 4% (Voltorb)
      ['palack_palko', 7, 9], // 4% (Magnemite)
      ['bevasarlokocsis_bandi', 8, 10], // 1% (Porygon!)
      ['ongyujto_odon', 9, 10] // 1% (Raticate)
    ])
  },

  kobanya: {
    zoneId: 'kobanya',
    routeCode: 'Route 9–10',
    displayLabel: 'Route 9–10 · Kőbánya',
    kantoRef: 'FireRed: Power Plant & Pokémon Tower',
    description:
      'Rozsdás gyárudvar és füstös torony: Töltöttcigis Tóni (Koffing), Hamu-Trutyi Huba (Grimer), Cigifüst-Szellem (Gastly) és az Erőműből REpont Villany-Robi (Electabuzz).',
    isSafeZone: false,
    isExpansionPreview: true,
    encounterRate: 0.17,
    levelRangeLabel: 'Lv. 6–13',
    slots: build12Slots([
      ['toltottcigis_toni', 6, 9], // 20% (Koffing)
      ['hamu_huba', 6, 9], // 20% (Grimer)
      ['lidérc_lacika', 6, 9], // 10% (Gastly)
      ['potlo_peti', 7, 10], // 10% (Voltorb)
      ['palack_palko', 7, 10], // 10% (Magnemite)
      ['kerek_krisz', 7, 10], // 10% (Cubone)
      ['csocso_csabi', 8, 11], // 5% (Machoke)
      ['kísértet_kati', 9, 11], // 5% (Haunter)
      ['repont_kiraly', 9, 12], // 4% (Magneton)
      ['repontos_robi', 9, 12], // 4% (Electabuzz!)
      ['pipafust_pali', 11, 13], // 1% (Weezing)
      ['pipa_pali', 11, 13] // 1% (Muk)
    ]),
    fixedShrines: [
      {
        speciesId: 'kobanyai_szopofantom',
        level: 15,
        label: 'Rozsdás Csepel Bicikli Oltár'
      }
    ]
  },

  hortobagy: {
    zoneId: 'hortobagy',
    routeCode: 'Safari Zone',
    displayLabel: 'Safari / Route 12–15 · Hortobágy',
    kantoRef: 'FireRed: Route 12–15 & Safari Zone',
    description:
      'Végtelen puszta és csárdaudvar: Sódertúró Samu, Gyom-Bogyó, Parázs-Póni (Ponyta), Kétfejű Galamb (Doduo), és ritka szafari-fajok (Scyther, Kangaskhan, Chansey)!',
    isSafeZone: false,
    isExpansionPreview: true,
    encounterRate: 0.17,
    levelRangeLabel: 'Lv. 9–15',
    slots: build12Slots([
      ['dulo_dori', 9, 11], // 20% (Sandshrew)
      ['bogr_baro', 9, 12], // 20% (Ponyta)
      ['szurike_sanyi', 9, 12], // 10% (Gloom)
      ['csotany_csongor', 9, 12], // 10% (Venonat)
      ['metrog_galamb', 10, 13], // 10% (Doduo)
      ['kozjegyzo_kálman', 10, 13], // 10% (Exeggcute)
      ['cement_cecil', 10, 13], // 5% (Rhyhorn)
      ['vakond_vince', 10, 13], // 5% (Nidorino)
      ['kolbasz_karcsi', 11, 14], // 4% (Tangela)
      ['beton_barna', 12, 14], // 4% (Kangaskhan)
      ['ejjelőr_edmond', 12, 15], // 1% (Scyther!)
      ['kiflis_kálmán', 12, 15] // 1% (Chansey!)
    ]),
    fixedShrines: [
      {
        speciesId: 'rezfaszu_bagoly',
        level: 16,
        label: 'Odvas Rézfa Szentély'
      }
    ]
  },

  matra_balaton: {
    zoneId: 'matra_balaton',
    routeCode: 'Seafoam / Victory',
    displayLabel: 'Route 19–21 · Mátra–Balaton',
    kantoRef: 'FireRed: Seafoam, Route 19–21 & Cerulean Cave',
    description:
      'Hegyvidéki fenyves és a Balaton öble: vízi, fagyos és legendás sárkány-sarjadékok — Kiskriptid Gyuri (Dratini), Hanyistók (Lapras) és ritkán Tavi Sárkány Saci (Dragonair)!',
    isSafeZone: false,
    isExpansionPreview: true,
    encounterRate: 0.18,
    levelRangeLabel: 'Lv. 12–18',
    slots: build12Slots([
      ['siraly_sanyi', 12, 14], // 20% (Tentacool)
      ['hosszulepes_hugi', 12, 14], // 20% (Poliwag)
      ['jég_jeno', 12, 15], // 10% (Seel)
      ['zuzmara_zsuzsi', 12, 15], // 10% (Shellder)
      ['siofok_szilvi', 12, 15], // 10% (Krabby)
      ['parazs_pisti', 13, 15], // 10% (Vulpix)
      ['szanko_szabi', 13, 16], // 5% (Staryu)
      ['stég_sanyi', 13, 16], // 5% (Horsea)
      ['kekes_ko', 14, 17], // 4% (Onix)
      ['gellert_banya', 14, 17], // 4% (Jynx)
      ['gyik_gyuri', 14, 17], // 1% (Dratini!)
      ['hanyistok', 15, 18] // 1% (Lapras!)
    ]),
    fixedShrines: [
      {
        speciesId: 'matrai_farkasember',
        level: 17,
        label: 'Fanyűvő Sziklaoltár (Mátra)'
      },
      {
        speciesId: 'balatoni_harcsaszorny',
        level: 18,
        label: 'Tihanyi Nádas Stég'
      }
    ]
  }
};

/**
 * Aggregates duplicate species across the 12 FireRed slots into clean display rows
 * sorted by spawn rate descending (then by minLv ascending).
 */
export function getRouteSummaryEntries(zoneId: ZoneId): RouteSummaryEntry[] {
  const route = ZONE_ROUTES[zoneId];
  if (!route || route.slots.length === 0) return [];
  const map = new Map<string, { totalRate: number; minLv: number; maxLv: number }>();
  for (const s of route.slots) {
    const prev = map.get(s.speciesId);
    if (!prev) {
      map.set(s.speciesId, { totalRate: s.rate, minLv: s.minLv, maxLv: s.maxLv });
    } else {
      prev.totalRate += s.rate;
      prev.minLv = Math.min(prev.minLv, s.minLv);
      prev.maxLv = Math.max(prev.maxLv, s.maxLv);
    }
  }
  return Array.from(map.entries())
    .map(([speciesId, stats]) => ({
      speciesId,
      totalRate: stats.totalRate,
      minLv: stats.minLv,
      maxLv: stats.maxLv,
      isRare: stats.totalRate <= 5
    }))
    .sort((a, b) => b.totalRate - a.totalRate || a.minLv - b.minLv);
}

/**
 * Converts the 12-slot FireRed route definition into the legacy ZoneMap.wildTable shape
 * so ZONES[zoneId].wildTable stays 100% synchronized with kantoRoutes.ts.
 */
export function getRouteWildTable(
  zoneId: ZoneId
): { speciesId: string; weight: number; minLv: number; maxLv: number }[] {
  const route = ZONE_ROUTES[zoneId];
  if (!route || route.slots.length === 0) return [];
  return route.slots.map((s) => ({
    speciesId: s.speciesId,
    weight: s.rate,
    minLv: s.minLv,
    maxLv: s.maxLv
  }));
}

/**
 * Rolls an authentic FireRed 12-slot encounter for a given zone.
 * Uses the provided RNG (defaults to Math.random).
 */
export function rollRouteEncounter(
  zoneId: ZoneId,
  rng: () => number = Math.random
): RouteRollResult | null {
  const route = ZONE_ROUTES[zoneId];
  if (!route || route.slots.length === 0) return null;

  const totalRate = route.slots.reduce((acc, s) => acc + s.rate, 0);
  let roll = rng() * totalRate;
  let pickedIndex = 0;
  for (let i = 0; i < route.slots.length; i++) {
    roll -= route.slots[i].rate;
    if (roll <= 0) {
      pickedIndex = i;
      break;
    }
  }

  const slot = route.slots[pickedIndex];
  const level = slot.minLv + Math.floor(rng() * (slot.maxLv - slot.minLv + 1));
  const totalSpeciesRate = route.slots
    .filter((s) => s.speciesId === slot.speciesId)
    .reduce((acc, s) => acc + s.rate, 0);

  return {
    speciesId: slot.speciesId,
    level,
    slotIndex: pickedIndex,
    slotRate: slot.rate,
    totalSpeciesRate,
    isRare: totalSpeciesRate <= 5
  };
}

/**
 * Returns every route / shrine where the given species spawns across the entire game.
 * Sorted with currently playable Act I routes first, then by spawn chance descending.
 */
export function getSpeciesHabitats(speciesId: string): SpeciesHabitat[] {
  const byRouteKey = new Map<string, SpeciesHabitat>();

  for (const route of Object.values(ZONE_ROUTES)) {
    const summary = getRouteSummaryEntries(route.zoneId).find((e) => e.speciesId === speciesId);
    if (summary) {
      const key = `wild:${route.routeCode}`;
      const existing = byRouteKey.get(key);
      if (!existing) {
        byRouteKey.set(key, {
          zoneId: route.zoneId,
          routeCode: route.routeCode,
          displayLabel:
            route.routeCode === 'Route 1'
              ? 'Route 1 · Panelház'
              : route.routeCode === 'Route 2'
              ? 'Route 2 · Panel környéke'
              : route.displayLabel,
          totalRate: summary.totalRate,
          minLv: summary.minLv,
          maxLv: summary.maxLv,
          isExpansionPreview: Boolean(route.isExpansionPreview),
          isShrine: false
        });
      } else {
        existing.minLv = Math.min(existing.minLv, summary.minLv);
        existing.maxLv = Math.max(existing.maxLv, summary.maxLv);
        existing.totalRate = Math.max(existing.totalRate, summary.totalRate);
      }
    }
    const shrine = route.fixedShrines?.find((sh) => sh.speciesId === speciesId);
    if (shrine) {
      byRouteKey.set(`shrine:${route.zoneId}:${shrine.speciesId}`, {
        zoneId: route.zoneId,
        routeCode: route.routeCode,
        displayLabel: route.displayLabel,
        totalRate: 100,
        minLv: shrine.level,
        maxLv: shrine.level,
        isExpansionPreview: Boolean(route.isExpansionPreview),
        isShrine: true,
        shrineLabel: shrine.label
      });
    }
  }

  return Array.from(byRouteKey.values()).sort((a, b) => {
    if (a.isExpansionPreview !== b.isExpansionPreview) {
      return a.isExpansionPreview ? 1 : -1;
    }
    if (a.isShrine !== b.isShrine) return a.isShrine ? -1 : 1;
    return b.totalRate - a.totalRate;
  });
}
