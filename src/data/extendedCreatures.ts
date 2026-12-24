import {
  CreatureSpecies,
  CreatureType,
  CreatureVisualConfig,
  RarityTier,
  VisualArchetype,
  VisualHat,
  VisualProp
} from '../types/game';
import { MOVES } from './moves';
import { TYPE_META } from './types';

// Compact spec for generating distinct, handcrafted satirical Hungarian Csövimons (#020-#150)
interface FamilyStageSpec {
  id: string;
  name: string;
  title: string;
  lore: string;
  hat?: VisualHat;
  prop?: VisualProp;
  hasBeard?: boolean;
  hasGlasses?: boolean;
  stripes?: boolean;
  scarfColor?: string;
  capeColor?: string;
  auraColor?: string;
  archetype?: VisualArchetype;
  secondaryType?: CreatureType;
  rarity?: RarityTier;
  evolveLevel?: number;
}

interface ExtendedBaseSpec {
  zone: 'blaha' | 'kobanya' | 'hortobagy' | 'matra_balaton';
  type: CreatureType;
  secondaryType?: CreatureType;
  archetype: VisualArchetype;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  shinyPrimaryHex: string;
  shinySecondaryHex: string;
  shinyAccentHex: string;
  favoriteDrink: string;
  isLegendary?: boolean;
  moves: [string, string, string, string];
  stages: FamilyStageSpec[];
}

const DEFAULT_GRID = [
  '.....KKKKKK.....',
  '....KHHHHHHK....',
  '...KSSSSSSSSK...',
  '...KSSWSSWSSK...',
  '..KKCCCCCCCCKK..',
  '.KCCKCCCCCCKBBK.',
  '....KPPPPPPK....',
  '...KPPK..KPPK...'
];

const TYPE_MOVES: Record<CreatureType, string[]> = {
  Átlag: ['buszjegy_tarha', 'megallo_konyokles', 'havi_berlet_vihar', 'gyors_bokas'],
  Paprika: ['pacal_rotyogas', 'paprika_szoritas', 'erospista_robbanas', 'piros_arany_csepp'],
  Fröccs: ['flakon_csapas', 'borlovag_roham', 'demizson_ozon', 'vedono_korty'],
  Trafó: ['vonalkod_szkenner', 'aramszunet_zarlat', 'magasfesz_kisules', 'gyors_bokas'],
  Szotyi: ['szotyi_sorozat', 'napraforgo_zapor', 'hejtenger_lavina', 'pimasz_vigyor'],
  Fagyos: ['hajnali_dera', 'jegcsap_zaraz', 'ptk_paragrafus', 'vedekezes_allas'],
  Kocsmai: ['pult_koppantas', 'kobanyai_tuske', 'kocsmai_nagymafon', 'korty_nyugalom'],
  Dohány: ['koccintos_csepp', 'fustfelho', 'nikotin_hullam', 'kerites_szaggato'],
  Aszfalt: ['macskako_dobas', 'katyu_csapda', 'utbontas_renges', 'vedekezes_allas'],
  Galamb: ['szarny_csattanas', 'harmonika_szolo', 'turbekolo_tornados', 'pimasz_vigyor'],
  Büro: ['sorszam_huzas', 'potdij_csekk', 'nav_revizio', 'szanalmas_pillantas'],
  Rágcsáló: ['kuka_harapas', 'rajzas_roham', 'csatorna_invazio', 'pimasz_vigyor'],
  Tégla: ['kavics_zapor', 'panel_omlas', 'haromtegla_csapas', 'vedekezes_allas'],
  Fantom: ['suttogo_arny', 'ejszakai_dermes', 'kobanyai_arnyek', 'szanalmas_pillantas'],
  Kriptid: ['osi_morgas', 'nepmese_villanas', 'tihanyi_orveny', 'szanalmas_pillantas'],
  Aluljáró: ['neon_villanas', 'mozgolepcso_szoritas', 'aluljaro_kiraly', 'nagykorut_vihar'],
  Bádog: ['doboz_csatt', 'bevasarlokocsi_roham', 'rez_huhogas', 'vedekezes_allas'],
  Hungarikum: ['fokhagyma_pajzs', 'kurtos_spiral', 'tokaji_csoda', 'vedono_korty']
};

function pickMoves(
  primary: CreatureType,
  secondary: CreatureType | undefined,
  baseMoves: [string, string, string, string]
): string[] {
  const unique: string[] = [];
  const add = (m: string | undefined) => {
    if (!m || !MOVES[m] || unique.includes(m) || unique.length >= 4) return;
    unique.push(m);
  };

  const candidates = [
    ...baseMoves,
    ...TYPE_MOVES[primary],
    ...(secondary && secondary !== primary ? TYPE_MOVES[secondary] : [])
  ];

  // Guarantee first move is a damaging primary STAB move
  add(
    candidates.find((m) => MOVES[m]?.type === primary && (MOVES[m]?.power ?? 0) > 0) ||
      TYPE_MOVES[primary][0]
  );

  // Guarantee a damaging secondary STAB move for dual-type creatures
  if (secondary && secondary !== primary) {
    add(
      candidates.find((m) => MOVES[m]?.type === secondary && (MOVES[m]?.power ?? 0) > 0) ||
        TYPE_MOVES[secondary][0]
    );
  }

  // Fill remaining slots with thematic / base moves, then primary/secondary STAB
  for (const m of candidates) {
    add(m);
    if (unique.length === 4) break;
  }
  return unique;
}

const STARTER_STAGE3_SPECS: CreatureSpecies[] = [
  {
    id: 'demizson_denes',
    dexNumber: 20,
    name: 'Demizson Dénes',
    title: 'A Nagykorsó Fejedelme',
    type: 'Fröccs',
    secondaryType: 'Dohány',
    rarity: 'Ritka',
    baseHp: 108,
    baseAtk: 104,
    baseDef: 94,
    baseSpd: 82,
    catchRate: 45,
    evolvesFrom: 'kannas_kazmer',
    evolutionStage: 3,
    moves: ['demizson_ozon', 'borlovag_roham', 'kerites_szaggato', 'nikotin_hullam'],
    lore: 'Flakonos Feri végső legendás alakja. Hátán egy huszonöt literes fonott demizsont hordoz, amelyből sosem fogy ki a szürkebarát.',
    favoriteDrink: '6 Puttonyos Tokaji Aszú',
    normalPalette: {
      K: '#181425',
      S: '#e8b090',
      H: '#581c87',
      C: '#1e3a8a',
      P: '#1e293b',
      G: '#f59e0b',
      B: '#9f1239',
      W: '#ffffff'
    },
    shinyPalette: {
      K: '#181425',
      S: '#e8b090',
      H: '#facc15',
      C: '#0f766e',
      P: '#022c22',
      G: '#22d3ee',
      B: '#fbbf24',
      W: '#ffffff'
    },
    visual: {
      archetype: 'heavy',
      hat: 'crown',
      prop: 'demijohn',
      hasBeard: true,
      scarfColor: '#9f1239',
      capeColor: '#4c1d95',
      auraColor: 'rgba(59,130,246,0.34)',
      stageScale: 3
    },
    pixelGrid: DEFAULT_GRID
  },
  {
    id: 'erospista_uralkodo',
    dexNumber: 21,
    name: 'Erőspista Uralkodó',
    title: 'A Karolina Reaper Császára',
    type: 'Szotyi',
    secondaryType: 'Paprika',
    rarity: 'Ritka',
    baseHp: 102,
    baseAtk: 114,
    baseDef: 88,
    baseSpd: 96,
    catchRate: 45,
    evolvesFrom: 'pirosarany_pista',
    evolutionStage: 3,
    moves: ['hejtenger_lavina', 'napraforgo_zapor', 'erospista_robbanas', 'paprika_szoritas'],
    lore: 'Szotyis Sanyi csúcsformája. Ha egyet tüsszent a Keleti pályaudvarnál, még Győrben is csípős lesz a halászlé.',
    favoriteDrink: 'Házi Erőspaprikás Pálinka',
    normalPalette: {
      K: '#1a1c2c',
      S: '#f0b591',
      H: '#991b1b',
      C: '#dc2626',
      P: '#14532d',
      G: '#facc15',
      B: '#16a34a',
      W: '#ffffff'
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#f0b591',
      H: '#f59e0b',
      C: '#eab308',
      P: '#4c1d95',
      G: '#22d3ee',
      B: '#7c3aed',
      W: '#ffffff'
    },
    visual: {
      archetype: 'heavy',
      hat: 'crown',
      prop: 'bogracs',
      hasBeard: true,
      scarfColor: '#16a34a',
      capeColor: '#991b1b',
      auraColor: 'rgba(249,115,22,0.36)',
      stageScale: 3
    },
    pixelGrid: DEFAULT_GRID
  },
  {
    id: 'nagykorut_nagyura',
    dexNumber: 22,
    name: 'Nagykörút Nagyura',
    title: 'A 4-6-os Örök Uralkodója',
    type: 'Aluljáró',
    secondaryType: 'Hungarikum',
    rarity: 'Ritka',
    baseHp: 112,
    baseAtk: 102,
    baseDef: 102,
    baseSpd: 90,
    catchRate: 40,
    evolvesFrom: 'blaha_baroja',
    evolutionStage: 3,
    moves: ['nagykorut_vihar', 'aluljaro_kiraly', 'tokaji_csoda', 'kurtos_spiral'],
    lore: 'Aluljáró Árpi koronás végformája. Egyetlen csettintéssel késlelteti a villamost és zöldre váltja az összes zebrát.',
    favoriteDrink: 'Zwack Unicum & Tokaji Aszú',
    normalPalette: {
      K: '#111827',
      S: '#e8b090',
      H: '#f59e0b',
      C: '#3b0764',
      P: '#1e1b4b',
      G: '#fde047',
      B: '#ec4899',
      W: '#ffffff'
    },
    shinyPalette: {
      K: '#111827',
      S: '#e8b090',
      H: '#22d3ee',
      C: '#facc15',
      P: '#065f46',
      G: '#f43f5e',
      B: '#10b981',
      W: '#ffffff'
    },
    visual: {
      archetype: 'heavy',
      hat: 'crown',
      prop: 'scepter',
      hasBeard: true,
      hasGlasses: true,
      scarfColor: '#f59e0b',
      capeColor: '#581c87',
      auraColor: 'rgba(192,132,252,0.36)',
      stageScale: 3
    },
    pixelGrid: DEFAULT_GRID
  }
];

// =========================================================================
// 18 NEW 3-STAGE FAMILIES (54 species: #023 – #076)
// =========================================================================
const THREE_STAGE_FAMILIES: ExtendedBaseSpec[] = [
  {
    zone: 'blaha',
    type: 'Galamb',
    secondaryType: 'Átlag',
    archetype: 'avian',
    primaryHex: '#64748b',
    secondaryHex: '#cbd5e1',
    accentHex: '#fbbf24',
    shinyPrimaryHex: '#ec4899',
    shinySecondaryHex: '#fef08a',
    shinyAccentHex: '#22d3ee',
    favoriteDrink: 'Szotyihéj & Morzsa',
    moves: ['harmonika_szolo', 'buszjegy_tarha', 'szotyi_sorozat', 'rez_huhogas'],
    stages: [
      { id: 'galamb_geza', name: 'Galamb Géza', title: 'A Morzsacsipegető', lore: 'Bármilyen félszemű kiflit kiszúr a Corvin elől.', hat: 'none', prop: 'none' },
      { id: 'postagalamb_pali', name: 'Postagalamb Pali', title: 'A Villamos-Felfedező', lore: 'A felsővezetéken ücsörögve jelenti a közterületesek mozgását.', hat: 'cap', prop: 'sign', evolveLevel: 9 },
      { id: 'galambcsaszar_gusztav', name: 'Galambcsászár Gusztáv', title: 'A Blaha Légiereje', lore: 'Háromszáz pesti galamb engedelmeskedik egyetlen turbékolásának.', hat: 'crown', prop: 'scepter', capeColor: '#475569', auraColor: 'rgba(129,140,248,0.32)', evolveLevel: 16 }
    ]
  },
  {
    zone: 'blaha',
    type: 'Rágcsáló',
    secondaryType: 'Aluljáró',
    archetype: 'cryptid_beast',
    primaryHex: '#65a30d',
    secondaryHex: '#3f6212',
    accentHex: '#facc15',
    shinyPrimaryHex: '#a855f7',
    shinySecondaryHex: '#4c1d95',
    shinyAccentHex: '#22d3ee',
    favoriteDrink: 'Kidobott Lángos-Szél',
    moves: ['szotyi_sorozat', 'buszjegy_tarha', 'fustfelho', 'kobanyai_arnyek'],
    stages: [
      { id: 'kuka_karcsi', name: 'Kuka Karcsi', title: 'A Peremszörnyecske', lore: 'A szelektív kukák hangtalan, fürge lakója.', hat: 'none', prop: 'none' },
      { id: 'patkany_peti', name: 'Patkány Peti', title: 'A Metróalagút Futárja', lore: 'Kettős bérlet nélkül is bejárja az M2 teljes vonalát.', hat: 'beanie', prop: 'ikea_bag', evolveLevel: 9 },
      { id: 'szennycsatorna_szabi', name: 'Csatorna Szabi', title: 'A Mélyváros Királya', lore: 'Főnöke az összes éjszakai pesti csatornafedélnek.', hat: 'crown', prop: 'lantern', capeColor: '#365314', auraColor: 'rgba(132,204,22,0.3)', evolveLevel: 16 }
    ]
  },
  {
    zone: 'blaha',
    type: 'Trafó',
    secondaryType: 'Bádog',
    archetype: 'golem',
    primaryHex: '#ca8a04',
    secondaryHex: '#475569',
    accentHex: '#fde047',
    shinyPrimaryHex: '#06b6d4',
    shinySecondaryHex: '#1e293b',
    shinyAccentHex: '#f472b6',
    favoriteDrink: 'Energiaital (300 Ft)',
    moves: ['vonalkod_szkenner', 'potdij_csekk', 'bevasarlokocsi_roham', 'rez_huhogas'],
    stages: [
      { id: 'aram_anti', name: 'Áram Anti', title: 'A Konnektor-Kereső', lore: 'Ingyen tölti a tízéves gombos telefonját a plázák sarkán.', hat: 'cap', prop: 'radio' },
      { id: 'zarlatos_zoli', name: 'Zárlatos Zoli', title: 'A Neoncső Bűvölője', lore: 'Szemöldökével is villogtatja az aluljáró fénycsöveit.', hat: 'helmet', prop: 'lantern', evolveLevel: 10 },
      { id: 'magasfesz_miklos', name: 'Magasfesz Miklós', title: 'A Pesti Trafóház', lore: 'Egyetlen érintése három órára leállítja a trolihálózatot.', hat: 'horns', prop: 'scepter', auraColor: 'rgba(250,204,21,0.38)', evolveLevel: 17 }
    ]
  },
  {
    zone: 'blaha',
    type: 'Büro',
    secondaryType: 'Átlag',
    archetype: 'humanoid',
    primaryHex: '#be185d',
    secondaryHex: '#cbd5e1',
    accentHex: '#fde047',
    shinyPrimaryHex: '#0d9488',
    shinySecondaryHex: '#fef08a',
    shinyAccentHex: '#f43f5e',
    favoriteDrink: 'Gépi Kávé (120 Ft)',
    moves: ['potdij_csekk', 'ptk_paragrafus', 'buszjegy_tarha', 'vonalkod_szkenner'],
    stages: [
      { id: 'pecs_pali', name: 'Pecsétes Pali', title: 'Az Ügyfélkapu-Kezdő', lore: 'Mindig csak egy sorszám hiányzik neki az élethez.', hat: 'flatcap', prop: 'checks' },
      { id: 'iktato_imre', name: 'Iktató Imre', title: 'A Formanyomtatvány Örököse', lore: 'Öt példányban küldi vissza a saját létezését is.', hat: 'fedora', prop: 'checks', hasGlasses: true, evolveLevel: 10 },
      { id: 'kozjegyzo_kálman', name: 'Közjegyző Kornél', title: 'A Sárga Csekk Főura', lore: 'Pecsétnyomója dörgésétől még a NAV-ablak is megremeg.', hat: 'crown', prop: 'scepter', hasBeard: true, hasGlasses: true, capeColor: '#831843', auraColor: 'rgba(236,72,153,0.3)', evolveLevel: 17 }
    ]
  },
  {
    zone: 'kobanya',
    type: 'Kocsmai',
    secondaryType: 'Tégla',
    archetype: 'heavy',
    primaryHex: '#991b1b',
    secondaryHex: '#57534e',
    accentHex: '#f59e0b',
    shinyPrimaryHex: '#0ea5e9',
    shinySecondaryHex: '#facc15',
    shinyAccentHex: '#ffffff',
    favoriteDrink: 'Kőbányai Dobozos',
    moves: ['kobanyai_tuske', 'bevasarlokocsi_roham', 'kerites_szaggato', 'pacal_rotyogas'],
    stages: [
      { id: 'kocsmai_krisz', name: 'Kocsmai Krisz', title: 'A Csocsó-Újonc', lore: 'Egy tízessel mindig eljátszik fél órát a sarokban.', hat: 'beanie', prop: 'beer_mug' },
      { id: 'csocso_csabi', name: 'Csocsó Csabi', title: 'A Pult Támasza', lore: 'Bármilyen törött karú csatárral lő egy duplagólt.', hat: 'cap', prop: 'beer_mug', hasBeard: true, evolveLevel: 10 },
      { id: 'bajnok_bela', name: 'Bárpult Béla', title: 'A Talponálló Bajnoka', lore: 'Puszta kézzel nyitja az összes üveget, kupakot és vitát.', hat: 'crown', prop: 'demijohn', hasBeard: true, capeColor: '#7f1d1d', auraColor: 'rgba(220,38,38,0.32)', evolveLevel: 17 }
    ]
  },
  {
    zone: 'kobanya',
    type: 'Bádog',
    secondaryType: 'Kocsmai',
    archetype: 'golem',
    primaryHex: '#475569',
    secondaryHex: '#94a3b8',
    accentHex: '#ef4444',
    shinyPrimaryHex: '#d97706',
    shinySecondaryHex: '#fef08a',
    shinyAccentHex: '#06b6d4',
    favoriteDrink: 'Alumínium Dobozos Sör',
    moves: ['bevasarlokocsi_roham', 'vonalkod_szkenner', 'kobanyai_tuske', 'rez_huhogas'],
    stages: [
      { id: 'doboz_dani', name: 'Dobozos Dani', title: 'A Százforintos Lovag', lore: 'Minden horpadt dobozt kiegyenget az ujjával.', hat: 'helmet', prop: 'ikea_bag' },
      { id: 'femgyujto_ferenc', name: 'Fémgyűjtő Feri', title: 'A MÉH-telep Vitéze', lore: 'A hátán fél biciklivázat és két hűtőrácsot visel.', hat: 'helmet', prop: 'shopping_cart', evolveLevel: 10 },
      { id: 'vasgyuro_vikt', name: 'Vasgyúró Viktor', title: 'A Kőbányai Acélkolosszus', lore: 'Egy rozsdás traverzből kovácsolta a bajuszát is.', hat: 'horns', prop: 'sign', capeColor: '#334155', auraColor: 'rgba(148,163,184,0.36)', evolveLevel: 18 }
    ]
  },
  {
    zone: 'kobanya',
    type: 'Dohány',
    secondaryType: 'Fantom',
    archetype: 'hooded',
    primaryHex: '#6b21a8',
    secondaryHex: '#334155',
    accentHex: '#f97316',
    shinyPrimaryHex: '#10b981',
    shinySecondaryHex: '#fef08a',
    shinyAccentHex: '#38bdf8',
    favoriteDrink: 'Kék Multifilter',
    moves: ['fustfelho', 'kobanyai_arnyek', 'kerites_szaggato', 'aluljaro_kiraly'],
    stages: [
      { id: 'csikk_csaba', name: 'Csikkes Csaba', title: 'A Füstölgő Inas', lore: 'Mindig akad nála egy kis tűz a viharban is.', hat: 'hood', prop: 'cigarette' },
      { id: 'sodro_sandor', name: 'Sodró Sándor', title: 'A Hüvelytöltő Árny', lore: 'Becsukott szemmel, szélben is öt másodperc alatt sodor.', hat: 'flatcap', prop: 'cigarette', evolveLevel: 9 },
      { id: 'fustfant_feco', name: 'Füstfantom Fecó', title: 'A Ködös Sikátor Réme', lore: 'Ha köhög egyet, egész Kőbányán lecsökken a látótáv.', hat: 'hood', prop: 'lantern', capeColor: '#581c87', auraColor: 'rgba(168,85,247,0.36)', evolveLevel: 16 }
    ]
  },
  {
    zone: 'kobanya',
    type: 'Tégla',
    secondaryType: 'Aszfalt',
    archetype: 'golem',
    primaryHex: '#78716c',
    secondaryHex: '#9a3412',
    accentHex: '#fbbf24',
    shinyPrimaryHex: '#2563eb',
    shinySecondaryHex: '#38bdf8',
    shinyAccentHex: '#fde047',
    favoriteDrink: 'Mészporos Kőbányai',
    moves: ['bevasarlokocsi_roham', 'pacal_rotyogas', 'kobanyai_tuske', 'ptk_paragrafus'],
    stages: [
      { id: 'kavics_karol', name: 'Kavics Karcsi', title: 'A Törmelék-Törpe', lore: 'A felbontott járda széléről figyel minden gyalogost.', hat: 'helmet', prop: 'none' },
      { id: 'tegla_tibor', name: 'Téglás Tibor', title: 'A Háromtégla-Tűzmester', lore: 'Bármilyen kiskocsmában azonnal felhúz egy falat.', hat: 'helmet', prop: 'broom', evolveLevel: 10 },
      { id: 'panel_pisti', name: 'Panelház Pisti', title: 'A Tízemeletes Titán', lore: 'A szomszédja szerint éjjelente ő fúrja a vasbetont.', hat: 'crown', prop: 'sign', auraColor: 'rgba(168,162,158,0.32)', evolveLevel: 18 }
    ]
  },
  {
    zone: 'hortobagy',
    type: 'Szotyi',
    secondaryType: 'Hungarikum',
    archetype: 'humanoid',
    primaryHex: '#15803d',
    secondaryHex: '#ca8a04',
    accentHex: '#fef08a',
    shinyPrimaryHex: '#e11d48',
    shinySecondaryHex: '#f59e0b',
    shinyAccentHex: '#22d3ee',
    favoriteDrink: 'Frissen Pörkölt Szotyi',
    moves: ['szotyi_sorozat', 'fokhagyma_pajzs', 'harmonika_szolo', 'pacal_rotyogas'],
    stages: [
      { id: 'buksi_bogyo', name: 'Búza Bence', title: 'A Tarló-Kószáló', lore: 'Minden zsebéből kilóg két aranyló búzakalász.', hat: 'cap', prop: 'none' },
      { id: 'kukorica_krisz', name: 'Kukorica Kristóf', title: 'A Csárdakert Őre', lore: 'Három méterről eltalál bárkit főtt csővel.', hat: 'fedora', prop: 'broom', evolveLevel: 9 },
      { id: 'puszta_pal', name: 'Puszta Pál', title: 'A Kilenclyukú Gazda', lore: 'A délibáb őt ábrázolja, amikor meleg a nyár.', hat: 'crown', prop: 'scepter', hasBeard: true, capeColor: '#166534', auraColor: 'rgba(34,197,94,0.32)', evolveLevel: 16 }
    ]
  },
  {
    zone: 'hortobagy',
    type: 'Paprika',
    secondaryType: 'Kocsmai',
    archetype: 'heavy',
    primaryHex: '#ea580c',
    secondaryHex: '#7f1d1d',
    accentHex: '#fde047',
    shinyPrimaryHex: '#7c3aed',
    shinySecondaryHex: '#06b6d4',
    shinyAccentHex: '#f472b6',
    favoriteDrink: 'Házi Szilvapálinka',
    moves: ['pacal_rotyogas', 'kerites_szaggato', 'kobanyai_tuske', 'fustfelho'],
    stages: [
      { id: 'pirospap_peti', name: 'Piroska Peti', title: 'A Csípős Apród', lore: 'Zsebe tele van szegedi fűszerpaprikával.', hat: 'beanie', prop: 'bogracs' },
      { id: 'halaszle_hub', name: 'Halászlé Huba', title: 'A Bajai-Szegedi Békebíró', lore: 'Kettős bográcsban főzi egyszerre a passzírozottat.', hat: 'chef', prop: 'bogracs', hasBeard: true, evolveLevel: 10 },
      { id: 'bogr_baro', name: 'Bogrács Báró', title: 'A Pörkölt Nagymestere', lore: 'Csak megjelenik a réten, és máris rotyog a csülkös pacal.', hat: 'crown', prop: 'bogracs', hasBeard: true, capeColor: '#9a3412', auraColor: 'rgba(249,115,22,0.36)', evolveLevel: 17 }
    ]
  },
  {
    zone: 'hortobagy',
    type: 'Aszfalt',
    secondaryType: 'Rágcsáló',
    archetype: 'cryptid_beast',
    primaryHex: '#a16207',
    secondaryHex: '#451a03',
    accentHex: '#facc15',
    shinyPrimaryHex: '#0284c7',
    shinySecondaryHex: '#1e3a8a',
    shinyAccentHex: '#fef08a',
    favoriteDrink: 'Kútvíz & Kolbász',
    moves: ['szotyi_sorozat', 'bevasarlokocsi_roham', 'fustfelho', 'pacal_rotyogas'],
    stages: [
      { id: 'urge_urfi', name: 'Ürge Úrfi', title: 'A Puszta Ásómestere', lore: 'Tíz másodperc alatt eltűnik a földútról.', hat: 'none', prop: 'none' },
      { id: 'vakond_vince', name: 'Vakond Vince', title: 'A Dűlőút Alagutas', lore: 'Neki nem kell térkép, szimatra járja a rétet.', hat: 'helmet', prop: 'lantern', evolveLevel: 9 },
      { id: 'hortobagyi_borz', name: 'Betyár Borz', title: 'A Szikespuszta Árnya', lore: 'Bármilyen szekeret aláás, mielőtt odaér a csárdához.', hat: 'fedora', prop: 'sign', capeColor: '#78350f', auraColor: 'rgba(180,83,9,0.3)', evolveLevel: 16 }
    ]
  },
  {
    zone: 'hortobagy',
    type: 'Hungarikum',
    secondaryType: 'Galamb',
    archetype: 'avian',
    primaryHex: '#e11d48',
    secondaryHex: '#fef08a',
    accentHex: '#22c55e',
    shinyPrimaryHex: '#2563eb',
    shinySecondaryHex: '#facc15',
    shinyAccentHex: '#f472b6',
    favoriteDrink: 'Mézes Barackpálinka',
    moves: ['fokhagyma_pajzs', 'harmonika_szolo', 'pacal_rotyogas', 'vedono_korty'],
    stages: [
      { id: 'golya_gabi', name: 'Gólya Gabi', title: 'A Kémény-Kukkoló', lore: 'Csárdakémények tetején hallgatja a mulatós zenét.', hat: 'none', prop: 'none' },
      { id: 'kakas_kálmán', name: 'Kakas Kálmán', title: 'A Hajnalébresztő', lore: 'Ötkor ébreszti a falut, még vasárnap is.', hat: 'crown', prop: 'guitar', evolveLevel: 10 },
      { id: 'turul_tamas', name: 'Turul Tamás', title: 'A Legendás Pusztaőr', lore: 'Szárnycsapása magyar zászló színű szelet kavar.', hat: 'crown', prop: 'scepter', capeColor: '#be123c', auraColor: 'rgba(244,114,182,0.36)', evolveLevel: 17 }
    ]
  },
  {
    zone: 'matra_balaton',
    type: 'Fröccs',
    secondaryType: 'Aszfalt',
    archetype: 'aquatic',
    primaryHex: '#0284c7',
    secondaryHex: '#0f766e',
    accentHex: '#99f6e4',
    shinyPrimaryHex: '#e11d48',
    shinySecondaryHex: '#fbbf24',
    shinyAccentHex: '#ffffff',
    favoriteDrink: 'Kisfröccs & Lángos',
    moves: ['flakon_csapas', 'vedono_korty', 'tihanyi_orveny', 'fokhagyma_pajzs'],
    stages: [
      { id: 'hekk_henrik', name: 'Hekk Henrik', title: 'A Balaton-Parti Büfés', lore: 'Úgy süti a hekket, hogy a csontja is zenél.', hat: 'cap', prop: 'langos' },
      { id: 'langos_lali', name: 'Strandlángos Lali', title: 'A Vízibicikli Admirális', lore: 'Sajtos-tejfölös lángosból készült vitorlája van.', hat: 'chef', prop: 'langos', evolveLevel: 9 },
      { id: 'balaton_bela', name: 'Balatoni Béla', title: 'A Tihanyi Komp Kapitánya', lore: 'Egyetlen lapátcsapással átszeli az északi partot.', hat: 'crown', prop: 'umbrella', hasBeard: true, capeColor: '#0369a1', auraColor: 'rgba(56,189,248,0.35)', evolveLevel: 16 }
    ]
  },
  {
    zone: 'matra_balaton',
    type: 'Fagyos',
    secondaryType: 'Büro',
    archetype: 'phantom',
    primaryHex: '#0891b2',
    secondaryHex: '#cbd5e1',
    accentHex: '#e0f2fe',
    shinyPrimaryHex: '#f59e0b',
    shinySecondaryHex: '#fef08a',
    shinyAccentHex: '#f43f5e',
    favoriteDrink: 'Forralt Bor (Hidegen)',
    moves: ['ptk_paragrafus', 'potdij_csekk', 'flakon_csapas', 'kobanyai_arnyek'],
    stages: [
      { id: 'zuzmara_zsuzsi', name: 'Zúzmara Zsiga', title: 'A Hókotrós Apród', lore: 'Már novemberben sózza a megálló padját.', hat: 'ushanka', prop: 'broom' },
      { id: 'jegcsap_jeno', name: 'Jégcsap Jenő', title: 'A Hűvös Hivatalnok', lore: 'Egy sóhajával befagyasztja a csapvizet.', hat: 'fedora', prop: 'checks', hasGlasses: true, evolveLevel: 10 },
      { id: 'kekes_krisztal', name: 'Kékes Kristály', title: 'A Jégkorszak Ellenőre', lore: 'A TV-torony tetején fagyos pecsétet osztogat.', hat: 'crown', prop: 'scepter', capeColor: '#155e75', auraColor: 'rgba(34,211,238,0.4)', evolveLevel: 17 }
    ]
  },
  {
    zone: 'matra_balaton',
    type: 'Fantom',
    secondaryType: 'Hungarikum',
    archetype: 'phantom',
    primaryHex: '#5b21b6',
    secondaryHex: '#1e1b4b',
    accentHex: '#c084fc',
    shinyPrimaryHex: '#10b981',
    shinySecondaryHex: '#fde047',
    shinyAccentHex: '#ffffff',
    favoriteDrink: 'Éjszakai Koccintós',
    moves: ['kobanyai_arnyek', 'fokhagyma_pajzs', 'aluljaro_kiraly', 'ptk_paragrafus'],
    stages: [
      { id: 'lidérc_lacika', name: 'Lidérc Lacika', title: 'A Suttogó Sétáló', lore: 'A ködös erdőszélen mindig kér egy szál tüzet.', hat: 'hood', prop: 'lantern' },
      { id: 'kísértet_kati', name: 'Ködfantom Kati', title: 'A Holdfényes Útmutató', lore: 'Visszhangot hagy minden lépése a Mátrában.', hat: 'hood', prop: 'umbrella', evolveLevel: 10 },
      { id: 'ejjelőr_edmond', name: 'Éjjeliőr Elemér', title: 'A Csillagfényes Kísértet', lore: 'Lámpájának fénye még a régi bányákat is bevilágítja.', hat: 'crown', prop: 'lantern', capeColor: '#4c1d95', auraColor: 'rgba(192,132,252,0.42)', evolveLevel: 18 }
    ]
  },
  {
    zone: 'matra_balaton',
    type: 'Kriptid',
    secondaryType: 'Paprika',
    archetype: 'cryptid_beast',
    primaryHex: '#3730a3',
    secondaryHex: '#b91c1c',
    accentHex: '#facc15',
    shinyPrimaryHex: '#059669',
    shinySecondaryHex: '#facc15',
    shinyAccentHex: '#38bdf8',
    favoriteDrink: 'Tüzes Unicum',
    moves: ['tihanyi_orveny', 'pacal_rotyogas', 'matrai_uvoltes', 'rez_huhogas'],
    stages: [
      { id: 'gyik_gyuri', name: 'Zseb-Sárkány Gyuri', title: 'A Parázsfújó Bébi', lore: 'Picit köhint és máris meggyúl a kürtőskalács-sütő.', hat: 'horns', prop: 'none' },
      { id: 'sarkany_saci', name: 'Bakonyi Sárkány', title: 'A Ködös Völgy Őre', lore: 'Minden gombász hallotta már éjjeli morgását.', hat: 'horns', prop: 'bogracs', evolveLevel: 11 },
      { id: 'susu_sarkany', name: 'Süsü Nagypapa', title: 'A Magyar Őssárkány', lore: 'Egyetlen jószívű, de félelmetes legendás lény.', hat: 'crown', prop: 'scepter', capeColor: '#312e81', auraColor: 'rgba(99,102,241,0.42)', evolveLevel: 18 }
    ]
  },
  {
    zone: 'kobanya',
    type: 'Fröccs',
    secondaryType: 'Kocsmai',
    archetype: 'humanoid',
    primaryHex: '#1d4ed8',
    secondaryHex: '#7f1d1d',
    accentHex: '#fde047',
    shinyPrimaryHex: '#be185d',
    shinySecondaryHex: '#f59e0b',
    shinyAccentHex: '#22d3ee',
    favoriteDrink: 'Nagyfröccs',
    moves: ['flakon_csapas', 'kobanyai_tuske', 'vedono_korty', 'kerites_szaggato'],
    stages: [
      { id: 'hosszulepes_hugi', name: 'Hosszúlépés Huba', title: 'A Szódás Apród', lore: 'Kettő szódát és egy bort mindig precízen mér.', hat: 'cap', prop: 'pet_bottle' },
      { id: 'hazmester_hektor', name: 'Házmester Hektor', title: 'A Lépcsőház Kapitánya', lore: 'Tudja, ki hagyta a biciklit a kukatárolóban.', hat: 'ushanka', prop: 'pet_bottle', hasBeard: true, evolveLevel: 9 },
      { id: 'vicehaz_vince', name: 'Viceházmester Vince', title: 'A Szikvíz Legenda', lore: 'A szódásszifonja olyan erővel fúj, mint a tűzoltótömlő.', hat: 'fedora', prop: 'demijohn', hasBeard: true, capeColor: '#1e3a8a', auraColor: 'rgba(59,130,246,0.34)', evolveLevel: 16 }
    ]
  },
  {
    zone: 'blaha',
    type: 'Aluljáró',
    secondaryType: 'Trafó',
    archetype: 'hooded',
    primaryHex: '#1e293b',
    secondaryHex: '#f59e0b',
    accentHex: '#38bdf8',
    shinyPrimaryHex: '#4c1d95',
    shinySecondaryHex: '#22d3ee',
    shinyAccentHex: '#f472b6',
    favoriteDrink: 'Éjszakai Kávé & Cigi',
    moves: ['aluljaro_kiraly', 'vonalkod_szkenner', 'fustfelho', 'potdij_csekk'],
    stages: [
      { id: 'potlo_peti', name: 'Pótlóbusz Peti', title: 'A Megálló-Kereső', lore: 'Félszemmel mindig látja a közeledő kék Volvo buszt.', hat: 'beanie', prop: 'radio' },
      { id: 'ejszakai_erwin', name: 'Éjszakai Ervin', title: 'A 906-os Utazó', lore: 'Kívülről fújja az összes hajnali csatlakozást.', hat: 'hood', prop: 'lantern', evolveLevel: 10 },
      { id: 'metrogazda_milan', name: 'Metrógazda Milán', title: 'A Mozgólépcső Mágusa', lore: 'Az aluljáró összes órája az ő kedvéhez igazodik.', hat: 'crown', prop: 'scepter', hasGlasses: true, capeColor: '#0f172a', auraColor: 'rgba(56,189,248,0.36)', evolveLevel: 17 }
    ]
  }
];

// =========================================================================
// 25 NEW 2-STAGE FAMILIES (50 species: #077 – #126)
// =========================================================================
const TWO_STAGE_FAMILIES: ExtendedBaseSpec[] = [
  {
    zone: 'blaha', type: 'Átlag', secondaryType: 'Dohány', archetype: 'humanoid',
    primaryHex: '#52525b', secondaryHex: '#7e22ce', accentHex: '#f97316',
    shinyPrimaryHex: '#0f766e', shinySecondaryHex: '#facc15', shinyAccentHex: '#f43f5e',
    favoriteDrink: 'Töltött Cigi', moves: ['buszjegy_tarha', 'fustfelho', 'kobanyai_tuske', 'szotyi_sorozat'],
    stages: [
      { id: 'gyufas_gyuri', name: 'Gyufás Gyuri', title: 'A Szálas Kérdező', lore: '„Bocs, csak egy szál tüzet!” — tíz éve ez a mottója.', hat: 'cap', prop: 'cigarette' },
      { id: 'ongyujto_odon', name: 'Öngyújtós Ödön', title: 'A Benzines Zseni', lore: 'Minden zsebében hét kifogyott és egy működő öngyújtó lapul.', hat: 'fedora', prop: 'lantern', hasBeard: true, evolveLevel: 10 }
    ]
  },
  {
    zone: 'blaha', type: 'Büro', secondaryType: 'Trafó', archetype: 'humanoid',
    primaryHex: '#9d174d', secondaryHex: '#eab308', accentHex: '#38bdf8',
    shinyPrimaryHex: '#15803d', shinySecondaryHex: '#f472b6', shinyAccentHex: '#fef08a',
    favoriteDrink: 'Bélyegzős Kávé', moves: ['potdij_csekk', 'vonalkod_szkenner', 'ptk_paragrafus', 'buszjegy_tarha'],
    stages: [
      { id: 'ellenor_edgar', name: 'Karszalagos Karesz', title: 'A Jegylyukasztó', lore: 'Hirtelen bukkan fel a hármas metró ajtajából.', hat: 'flatcap', prop: 'checks', hasGlasses: true },
      { id: 'focheck_ferenc', name: 'Főellenőr Ferenc', title: 'A Pótdíj Fantomja', lore: 'A vonalkód-olvasója sötétben is észreveszi a lejárt bérletet.', hat: 'fedora', prop: 'checks', hasGlasses: true, capeColor: '#831843', evolveLevel: 12 }
    ]
  },
  {
    zone: 'blaha', type: 'Hungarikum', secondaryType: 'Átlag', archetype: 'humanoid',
    primaryHex: '#db2777', secondaryHex: '#fbbf24', accentHex: '#ffffff',
    shinyPrimaryHex: '#2563eb', shinySecondaryHex: '#4ade80', shinyAccentHex: '#fde047',
    favoriteDrink: 'Fokhagymás Lángos', moves: ['fokhagyma_pajzs', 'harmonika_szolo', 'buszjegy_tarha', 'pacal_rotyogas'],
    stages: [
      { id: 'pereces_pali', name: 'Pereces Pali', title: 'A Sós Pékség-Inas', lore: 'Nagy sótörmelékekkel dobálózik a csúcsforgalomban.', hat: 'chef', prop: 'langos' },
      { id: 'kiflis_kálmán', name: 'Kürtős Karoly', title: 'A Fahéj-Lovag', lore: 'Finom vaníliaillatával még a közterületest is megállítja.', hat: 'chef', prop: 'chimney_cake', scarfColor: '#f59e0b', evolveLevel: 11 }
    ]
  },
  {
    zone: 'blaha', type: 'Galamb', secondaryType: 'Bádog', archetype: 'avian',
    primaryHex: '#4f46e5', secondaryHex: '#94a3b8', accentHex: '#facc15',
    shinyPrimaryHex: '#f43f5e', shinySecondaryHex: '#fde047', shinyAccentHex: '#22d3ee',
    favoriteDrink: 'Sós Mogyoró', moves: ['harmonika_szolo', 'rez_huhogas', 'vonalkod_szkenner', 'bevasarlokocsi_roham'],
    stages: [
      { id: 'vereb_viki', name: 'Veréb Vilmos', title: 'A Szemetes-Kém', lore: 'Kettős antennaként figyeli a pizzaszállítókat.', hat: 'none', prop: 'none' },
      { id: 'dron_dénes', name: 'Dron-Galamb Dénes', title: 'A Kiber-Madár', lore: 'Rézdrótból és régi rádióból épített páncélban repül.', hat: 'helmet', prop: 'radio', auraColor: 'rgba(129,140,248,0.3)', evolveLevel: 11 }
    ]
  },
  {
    zone: 'blaha', type: 'Rágcsáló', secondaryType: 'Dohány', archetype: 'cryptid_beast',
    primaryHex: '#4d7c0f', secondaryHex: '#6b21a8', accentHex: '#fde047',
    shinyPrimaryHex: '#0284c7', shinySecondaryHex: '#f43f5e', shinyAccentHex: '#4ade80',
    favoriteDrink: 'Szikkadt Sajtos Pogácsa', moves: ['szotyi_sorozat', 'fustfelho', 'kerites_szaggato', 'kobanyai_arnyek'],
    stages: [
      { id: 'csotany_csongor', name: 'Kuka-Bogarás', title: 'Az Örök Túlélő', lore: 'Bármilyen metrófelújítást sértetlenül átvészel.', hat: 'none', prop: 'none' },
      { id: 'pest_pince', name: 'Aluljáró Pásztor', title: 'A Szag-Mágus', lore: 'Előre megérzi, mikor zár be a pékség este nyolckor.', hat: 'hood', prop: 'ikea_bag', evolveLevel: 10 }
    ]
  },
  {
    zone: 'kobanya', type: 'Bádog', secondaryType: 'Trafó', archetype: 'golem',
    primaryHex: '#64748b', secondaryHex: '#eab308', accentHex: '#22d3ee',
    shinyPrimaryHex: '#e11d48', shinySecondaryHex: '#facc15', shinyAccentHex: '#a855f7',
    favoriteDrink: '50 Ft-os Palack', moves: ['vonalkod_szkenner', 'bevasarlokocsi_roham', 'rez_huhogas', 'potdij_csekk'],
    stages: [
      { id: 'palack_palko', name: 'Palack Palkó', title: 'A Roppanós Bádogos', lore: 'Horpadásmentesen tartja az összes aludobozt.', hat: 'cap', prop: 'ikea_bag' },
      { id: 'repont_kiraly', name: 'REpont Rex', title: 'A Vonalkód-Gólem', lore: 'Automatikusan köpi ki az ötvenforintos blokkot.', hat: 'crown', prop: 'shopping_cart', auraColor: 'rgba(234,179,8,0.32)', evolveLevel: 12 }
    ]
  },
  {
    zone: 'kobanya', type: 'Kocsmai', secondaryType: 'Fröccs', archetype: 'heavy',
    primaryHex: '#b91c1c', secondaryHex: '#1d4ed8', accentHex: '#fbbf24',
    shinyPrimaryHex: '#059669', shinySecondaryHex: '#f472b6', shinyAccentHex: '#fde047',
    favoriteDrink: 'Koccintós & Sör', moves: ['kobanyai_tuske', 'flakon_csapas', 'vedono_korty', 'kerites_szaggato'],
    stages: [
      { id: 'tuske_tomi', name: 'Tüskés Tomi', title: 'A Feles-Mester', lore: 'Reggelire két feles szilvát és egy kőbányait rendel.', hat: 'beanie', prop: 'beer_mug' },
      { id: 'korsos_krisz', name: 'Korsós Kálmán', title: 'A Pult-Hős', lore: 'Egyszerre hat teli korsót egyensúlyoz a tenyerén.', hat: 'ushanka', prop: 'beer_mug', hasBeard: true, evolveLevel: 11 }
    ]
  },
  {
    zone: 'kobanya', type: 'Dohány', secondaryType: 'Aszfalt', archetype: 'humanoid',
    primaryHex: '#7c3aed', secondaryHex: '#78350f', accentHex: '#fb923c',
    shinyPrimaryHex: '#0d9488', shinySecondaryHex: '#facc15', shinyAccentHex: '#f43f5e',
    favoriteDrink: 'Vágott Dohány', moves: ['fustfelho', 'kerites_szaggato', 'pacal_rotyogas', 'buszjegy_tarha'],
    stages: [
      { id: 'hamu_huba', name: 'Hamu Huba', title: 'A Perzselő Sétáló', lore: 'Nyomában mindig marad egy kis hamu a járdán.', hat: 'flatcap', prop: 'cigarette' },
      { id: 'pipa_pali', name: 'Pipás Pali', title: 'A Gőzölgő Öreg', lore: 'Füstkarikái egész Kőbánya felett lebegnek.', hat: 'fedora', prop: 'cigarette', hasBeard: true, evolveLevel: 11 }
    ]
  },
  {
    zone: 'kobanya', type: 'Tégla', secondaryType: 'Bádog', archetype: 'golem',
    primaryHex: '#57534e', secondaryHex: '#475569', accentHex: '#f97316',
    shinyPrimaryHex: '#0ea5e9', shinySecondaryHex: '#fde047', shinyAccentHex: '#ec4899',
    favoriteDrink: 'Betonporos Kőbányai', moves: ['bevasarlokocsi_roham', 'rez_huhogas', 'kobanyai_tuske', 'pacal_rotyogas'],
    stages: [
      { id: 'cement_cecil', name: 'Cement Cecil', title: 'A Zsákos Erőmű', lore: 'Két kézzel emeli a negyvenkilós zsákot.', hat: 'helmet', prop: 'broom' },
      { id: 'beton_barna', name: 'Beton Barna', title: 'A Viadukt Őre', lore: 'Olyan kemény a feje, mint a kőbányai vasúti híd.', hat: 'crown', prop: 'sign', auraColor: 'rgba(168,162,158,0.32)', evolveLevel: 12 }
    ]
  },
  {
    zone: 'kobanya', type: 'Fantom', secondaryType: 'Bádog', archetype: 'phantom',
    primaryHex: '#4c1d95', secondaryHex: '#64748b', accentHex: '#22d3ee',
    shinyPrimaryHex: '#15803d', shinySecondaryHex: '#fde047', shinyAccentHex: '#f43f5e',
    favoriteDrink: 'Lánczsír & Sör', moves: ['kobanyai_arnyek', 'rez_huhogas', 'bevasarlokocsi_roham', 'fustfelho'],
    stages: [
      { id: 'kerek_krisz', name: 'Rozsdás Bringa', title: 'A Defekt-Kísértet', lore: 'Csak a lánc csörgését hallod a sötétből.', hat: 'none', prop: 'lantern' },
      { id: 'csepel_csoda', name: 'Csepel Fantom', title: 'A Kőbányai Árnybicikli', lore: 'Pedálozás nélkül is suhan az éjszakai sikátorban.', hat: 'hood', prop: 'sign', auraColor: 'rgba(34,211,238,0.35)', evolveLevel: 13 }
    ]
  },
  {
    zone: 'kobanya', type: 'Aluljáró', secondaryType: 'Kocsmai', archetype: 'hooded',
    primaryHex: '#334155', secondaryHex: '#991b1b', accentHex: '#fbbf24',
    shinyPrimaryHex: '#c026d3', shinySecondaryHex: '#facc15', shinyAccentHex: '#38bdf8',
    favoriteDrink: 'Kevert (2 dl)', moves: ['aluljaro_kiraly', 'kobanyai_tuske', 'buszjegy_tarha', 'kerites_szaggato'],
    stages: [
      { id: 'sikator_sanyi', name: 'Sikátor Sanyi', title: 'A Kapualj-Figyelő', lore: 'Pontosan tudja, melyik lépcsőfok nyikorog.', hat: 'hood', prop: 'pet_bottle' },
      { id: 'alulj_andras', name: 'Éjfél András', title: 'A Hátsó Kijárat Főnöke', lore: 'Sose hagyja el a posztját záróra előtt.', hat: 'fedora', prop: 'lantern', scarfColor: '#dc2626', evolveLevel: 11 }
    ]
  },
  {
    zone: 'hortobagy', type: 'Szotyi', secondaryType: 'Aszfalt', archetype: 'humanoid',
    primaryHex: '#16a34a', secondaryHex: '#a16207', accentHex: '#fef08a',
    shinyPrimaryHex: '#7c3aed', shinySecondaryHex: '#22d3ee', shinyAccentHex: '#f43f5e',
    favoriteDrink: 'Főtt Kukorica', moves: ['szotyi_sorozat', 'pacal_rotyogas', 'fokhagyma_pajzs', 'bevasarlokocsi_roham'],
    stages: [
      { id: 'dulo_dori', name: 'Dűlő Dani', title: 'A Kapa-Vándor', lore: 'Mezítláb is legyalogolja a fél Alföldet.', hat: 'cap', prop: 'broom' },
      { id: 'csarda_csaba', name: 'Csárda Csaba', title: 'A Betyár-Kocsmáros', lore: 'A délibáb mellé mindig hoz egy tál pörköltet.', hat: 'fedora', prop: 'bogracs', hasBeard: true, evolveLevel: 11 }
    ]
  },
  {
    zone: 'hortobagy', type: 'Paprika', secondaryType: 'Aszfalt', archetype: 'heavy',
    primaryHex: '#ea580c', secondaryHex: '#b45309', accentHex: '#fde047',
    shinyPrimaryHex: '#0284c7', shinySecondaryHex: '#facc15', shinyAccentHex: '#ec4899',
    favoriteDrink: 'Csípős Gulyásleves', moves: ['pacal_rotyogas', 'szotyi_sorozat', 'kerites_szaggato', 'fokhagyma_pajzs'],
    stages: [
      { id: 'parazs_pisti', name: 'Parázs Pisti', title: 'A Tábortűz-Gyújtó', lore: 'Három száraz gallyból is lángot csihol.', hat: 'beanie', prop: 'bogracs' },
      { id: 'szalonna_szabi', name: 'Szalonnás Szabi', title: 'A Nyársaló Mester', lore: 'Nyársáról csak úgy csepeg a tiszta magyar zsír.', hat: 'chef', prop: 'bogracs', hasBeard: true, evolveLevel: 11 }
    ]
  },
  {
    zone: 'hortobagy', type: 'Rágcsáló', secondaryType: 'Szotyi', archetype: 'cryptid_beast',
    primaryHex: '#84cc16', secondaryHex: '#15803d', accentHex: '#fde047',
    shinyPrimaryHex: '#ec4899', shinySecondaryHex: '#6366f1', shinyAccentHex: '#22d3ee',
    favoriteDrink: 'Görögdinnye-Héj', moves: ['szotyi_sorozat', 'harmonika_szolo', 'buszjegy_tarha', 'fustfelho'],
    stages: [
      { id: 'sasko_samu', name: 'Sáska Samu', title: 'A Nádas-Ugráló', lore: 'Négy méter magasra is felpattan a fűből.', hat: 'none', prop: 'none' },
      { id: 'tucsok_tibor', name: 'Tücsök Tibor', title: 'A Mulatós Zenész', lore: 'Hajnalig húzza a nótát a csárda ablakában.', hat: 'fedora', prop: 'guitar', evolveLevel: 10 }
    ]
  },
  {
    zone: 'hortobagy', type: 'Hungarikum', secondaryType: 'Paprika', archetype: 'humanoid',
    primaryHex: '#f43f5e', secondaryHex: '#f97316', accentHex: '#fef08a',
    shinyPrimaryHex: '#14b8a6', shinySecondaryHex: '#a855f7', shinyAccentHex: '#facc15',
    favoriteDrink: 'Csabai Kolbász & Bor', moves: ['fokhagyma_pajzs', 'pacal_rotyogas', 'harmonika_szolo', 'vedono_korty'],
    stages: [
      { id: 'kolbasz_karcsi', name: 'Kolbász Karcsi', title: 'A Füstölő-Inas', lore: 'Nyakában mindig lóg egy szál gyulai száraz.', hat: 'chef', prop: 'langos' },
      { id: 'diszno_dénes', name: 'Disznótoros Dénes', title: 'A Tepertő Fejedelme', lore: 'Egy egész disznótor energiájával rázza a földet.', hat: 'crown', prop: 'bogracs', hasBeard: true, capeColor: '#be123c', evolveLevel: 12 }
    ]
  },
  {
    zone: 'hortobagy', type: 'Tégla', secondaryType: 'Galamb', archetype: 'avian',
    primaryHex: '#a8a29e', secondaryHex: '#6366f1', accentHex: '#facc15',
    shinyPrimaryHex: '#e11d48', shinySecondaryHex: '#22d3ee', shinyAccentHex: '#fef08a',
    favoriteDrink: 'Kútvíz & Morzsa', moves: ['harmonika_szolo', 'bevasarlokocsi_roham', 'rez_huhogas', 'szotyi_sorozat'],
    stages: [
      { id: 'szarka_szilvi', name: 'Szarka Szilárd', title: 'Az Aprópénz-Rabló', lore: 'Mindent elvisz, ami csillog — főleg a százasokat.', hat: 'none', prop: 'coin_cup' },
      { id: 'hollo_hubert', name: 'Holló Hubert', title: 'A Kőhíd-Vigyázó', lore: 'A Kilenclyukú híd minden legendáját ismeri.', hat: 'crown', prop: 'scepter', evolveLevel: 11 }
    ]
  },
  {
    zone: 'hortobagy', type: 'Átlag', secondaryType: 'Kocsmai', archetype: 'humanoid',
    primaryHex: '#71717a', secondaryHex: '#b91c1c', accentHex: '#fbbf24',
    shinyPrimaryHex: '#0284c7', shinySecondaryHex: '#facc15', shinyAccentHex: '#4ade80',
    favoriteDrink: 'Fütyülős Barack', moves: ['buszjegy_tarha', 'kobanyai_tuske', 'harmonika_szolo', 'kerites_szaggato'],
    stages: [
      { id: 'betyar_bandi', name: 'Betyár Bandi', title: 'A Csikós-Újonc', lore: 'Ostorpattintással jelzi, ha üres a flaskája.', hat: 'fedora', prop: 'guitar' },
      { id: 'rozsa_sandor', name: 'Puszta Sándor', title: 'A Nyeregben Alvó', lore: 'Még álmában is elkapja a repülő pálinkásüveget.', hat: 'fedora', prop: 'demijohn', hasBeard: true, scarfColor: '#dc2626', evolveLevel: 12 }
    ]
  },
  {
    zone: 'matra_balaton', type: 'Fröccs', secondaryType: 'Galamb', archetype: 'aquatic',
    primaryHex: '#2563eb', secondaryHex: '#6366f1', accentHex: '#99f6e4',
    shinyPrimaryHex: '#f59e0b', shinySecondaryHex: '#ec4899', shinyAccentHex: '#ffffff',
    favoriteDrink: 'Balatoni Rozéfröccs', moves: ['flakon_csapas', 'harmonika_szolo', 'vedono_korty', 'tihanyi_orveny'],
    stages: [
      { id: 'siraly_sanyi', name: 'Sirály Sanyi', title: 'A Lángostolvaj', lore: 'Zuhanórepülésben is elkapja a sajtos szélét.', hat: 'none', prop: 'langos' },
      { id: 'hattyu_helen', name: 'Hattyú Henrik', title: 'A Tihanyi Vitorlás', lore: 'Méltósággal úszik el a vízibiciklik között.', hat: 'crown', prop: 'umbrella', evolveLevel: 11 }
    ]
  },
  {
    zone: 'matra_balaton', type: 'Fagyos', secondaryType: 'Fröccs', archetype: 'aquatic',
    primaryHex: '#06b6d4', secondaryHex: '#1d4ed8', accentHex: '#ffffff',
    shinyPrimaryHex: '#e11d48', shinySecondaryHex: '#fde047', shinyAccentHex: '#22d3ee',
    favoriteDrink: 'Jéghideg Kőbányai', moves: ['ptk_paragrafus', 'flakon_csapas', 'vedono_korty', 'tihanyi_orveny'],
    stages: [
      { id: 'jég_jeno', name: 'Jéghal Jenő', title: 'A Téli Horgász', lore: 'Lékben ülve is koccint a szomszéd horgásszal.', hat: 'ushanka', prop: 'pet_bottle' },
      { id: 'bálaton_jég', name: 'Fagyos Harcsa', title: 'A Téli Balaton Ura', lore: 'Bajsza csillogó jégcsapokból áll.', hat: 'crown', prop: 'scepter', auraColor: 'rgba(103,232,249,0.4)', evolveLevel: 13 }
    ]
  },
  {
    zone: 'matra_balaton', type: 'Kriptid', secondaryType: 'Fantom', archetype: 'phantom',
    primaryHex: '#4338ca', secondaryHex: '#6d28d9', accentHex: '#fde047',
    shinyPrimaryHex: '#059669', shinySecondaryHex: '#facc15', shinyAccentHex: '#f43f5e',
    favoriteDrink: 'Titkos Mátrai Bor', moves: ['tihanyi_orveny', 'kobanyai_arnyek', 'matrai_uvoltes', 'rez_huhogas'],
    stages: [
      { id: 'kód_krisz', name: 'Ködbuborék', title: 'Az Eltévedt Szikra', lore: 'Csak holdtöltekor jelenik meg a fenyők között.', hat: 'none', prop: 'lantern' },
      { id: 'matra_lido', name: 'Mátrai Lidérc', title: 'A Kilátó Kísértete', lore: 'Az éjszakai turistákat csalogatja meleg teával.', hat: 'hood', prop: 'lantern', auraColor: 'rgba(129,140,248,0.42)', evolveLevel: 14 }
    ]
  },
  {
    zone: 'matra_balaton', type: 'Hungarikum', secondaryType: 'Fagyos', archetype: 'humanoid',
    primaryHex: '#f472b6', secondaryHex: '#22d3ee', accentHex: '#fef08a',
    shinyPrimaryHex: '#f59e0b', shinySecondaryHex: '#7c3aed', shinyAccentHex: '#ffffff',
    favoriteDrink: 'Tokaji Aszú', moves: ['fokhagyma_pajzs', 'ptk_paragrafus', 'harmonika_szolo', 'vedono_korty'],
    stages: [
      { id: 'szanko_szabi', name: 'Szánkós Szabi', title: 'A Mátrai Sikló', lore: 'Egy lyukas lavórral is legurul a Kékestetőről.', hat: 'ushanka', prop: 'chimney_cake' },
      { id: 'teli_tamas', name: 'Téli Táltos', title: 'A Forralt Bor Varázsló', lore: 'Sáljából fahéj- és szegfűszeg-illat száll.', hat: 'crown', prop: 'demijohn', hasBeard: true, capeColor: '#0e7490', evolveLevel: 12 }
    ]
  },
  {
    zone: 'matra_balaton', type: 'Aluljáró', secondaryType: 'Fantom', archetype: 'hooded',
    primaryHex: '#1e293b', secondaryHex: '#5b21b6', accentHex: '#a855f7',
    shinyPrimaryHex: '#eab308', shinySecondaryHex: '#0f766e', shinyAccentHex: '#22d3ee',
    favoriteDrink: 'Zwack Unicum', moves: ['aluljaro_kiraly', 'kobanyai_arnyek', 'matrai_uvoltes', 'fustfelho'],
    stages: [
      { id: 'stég_sanyi', name: 'Stég-Árnyék', title: 'A Nádas-Leső', lore: 'A sötét deszkák alól figyeli a pecásokat.', hat: 'hood', prop: 'none' },
      { id: 'éji_harc', name: 'Éjjeli Horgász', title: 'A Feneketlen Tó Ura', lore: 'Egyetlen dobással kifogja a biciklit és a legendát is.', hat: 'hood', prop: 'lantern', capeColor: '#312e81', evolveLevel: 13 }
    ]
  },
  {
    zone: 'blaha', type: 'Trafó', secondaryType: 'Átlag', archetype: 'humanoid',
    primaryHex: '#eab308', secondaryHex: '#3f3f46', accentHex: '#38bdf8',
    shinyPrimaryHex: '#ec4899', shinySecondaryHex: '#1e1b4b', shinyAccentHex: '#4ade80',
    favoriteDrink: 'Fekete Kávé', moves: ['vonalkod_szkenner', 'buszjegy_tarha', 'harmonika_szolo', 'potdij_csekk'],
    stages: [
      { id: 'hangszoro_h', name: 'Boombox Bandi', title: 'A Hordozható DJ', lore: 'Nincs olyan tér, ahol ne szólna a hangszórója.', hat: 'cap', prop: 'radio' },
      { id: 'diszko_denes', name: 'Diszkó Dénes', title: 'A Nagykörút Rave-Királya', lore: 'Fényei messziről elnyomják a villamos fényszóróját.', hat: 'fedora', prop: 'radio', hasGlasses: true, auraColor: 'rgba(234,179,8,0.34)', evolveLevel: 11 }
    ]
  },
  {
    zone: 'kobanya', type: 'Dohány', secondaryType: 'Kocsmai', archetype: 'heavy',
    primaryHex: '#9333ea', secondaryHex: '#991b1b', accentHex: '#fbbf24',
    shinyPrimaryHex: '#0ea5e9', shinySecondaryHex: '#f59e0b', shinyAccentHex: '#ffffff',
    favoriteDrink: 'Házi Vegyespálinka', moves: ['fustfelho', 'kerites_szaggato', 'kobanyai_tuske', 'pacal_rotyogas'],
    stages: [
      { id: 'feles_feri', name: 'Feles Feri', title: 'A Hajnalcsillag', lore: 'Már pirkadatkor megissza a reggeli kortyot.', hat: 'beanie', prop: 'pet_bottle' },
      { id: 'cefre_cézár', name: 'Cefre Cézár', title: 'A Pálinkafőző Bajnoka', lore: 'Zsebében mindig lapul egy kis üveg nagyapáti vegyes.', hat: 'ushanka', prop: 'demijohn', hasBeard: true, evolveLevel: 12 }
    ]
  },
  {
    zone: 'hortobagy', type: 'Büro', secondaryType: 'Tégla', archetype: 'golem',
    primaryHex: '#be185d', secondaryHex: '#78716c', accentHex: '#fef08a',
    shinyPrimaryHex: '#15803d', shinySecondaryHex: '#facc15', shinyAccentHex: '#22d3ee',
    favoriteDrink: 'Visszatért Ajánlott Levél', moves: ['potdij_csekk', 'ptk_paragrafus', 'bevasarlokocsi_roham', 'buszjegy_tarha'],
    stages: [
      { id: 'postas_palko', name: 'Postás Palkó', title: 'A Sárga Csekk Futár', lore: 'Kutyák sem tudják megállítani a kézbesítést.', hat: 'cap', prop: 'checks' },
      { id: 'hivatal_hub', name: 'Hivatal Huba', title: 'A Pecsétes Bástya', lore: 'Még a délibábnak is ügyfélszámot kell húznia.', hat: 'helmet', prop: 'checks', hasGlasses: true, evolveLevel: 12 }
    ]
  }
];

// =========================================================================
// 24 NEW 1-STAGE STANDALONES & LEGENDARY HUNGARIAN CRYPTIDS (#127 – #150)
// =========================================================================
const STANDALONE_SPECS: ExtendedBaseSpec[] = [
  // Singletons (14)
  { zone: 'blaha', type: 'Átlag', archetype: 'humanoid', primaryHex: '#64748b', secondaryHex: '#334155', accentHex: '#f59e0b', shinyPrimaryHex: '#f59e0b', shinySecondaryHex: '#7c3aed', shinyAccentHex: '#22d3ee', favoriteDrink: 'Aprópénz', moves: ['buszjegy_tarha', 'harmonika_szolo', 'szotyi_sorozat', 'flakon_csapas'], stages: [{ id: 'pad_pali', name: 'Pad Pali', title: 'A Megálló Filozófusa', lore: 'Mindennap ugyanazon a deszkán elmélkedik a világ dolgairól.', hat: 'beanie', prop: 'umbrella', hasBeard: true }] },
  { zone: 'blaha', type: 'Hungarikum', secondaryType: 'Trafó', archetype: 'humanoid', primaryHex: '#f472b6', secondaryHex: '#facc15', accentHex: '#38bdf8', shinyPrimaryHex: '#10b981', shinySecondaryHex: '#f43f5e', shinyAccentHex: '#fde047', favoriteDrink: 'Unicum', moves: ['harmonika_szolo', 'vonalkod_szkenner', 'fokhagyma_pajzs', 'buszjegy_tarha'], stages: [{ id: 'utcazenész_ur', name: 'Utcazenész Ubul', title: 'A Gitáros Vándor', lore: 'Öt akkordból eljátssza a magyar könnyűzene teljes történetét.', hat: 'fedora', prop: 'guitar', hasGlasses: true }] },
  { zone: 'blaha', type: 'Büro', archetype: 'humanoid', primaryHex: '#db2777', secondaryHex: '#475569', accentHex: '#fde047', shinyPrimaryHex: '#0284c7', shinySecondaryHex: '#facc15', shinyAccentHex: '#f43f5e', favoriteDrink: 'Kávé Automatából', moves: ['potdij_csekk', 'ptk_paragrafus', 'buszjegy_tarha', 'vonalkod_szkenner'], stages: [{ id: 'parkolo_pista', name: 'Parkolóőr Pali', title: 'A Mikuláscsomag Királya', lore: 'Két másodperc alatt ráteszi a piros zacskót bármelyik autóra.', hat: 'flatcap', prop: 'checks', hasGlasses: true }] },
  { zone: 'blaha', type: 'Aluljáró', secondaryType: 'Galamb', archetype: 'avian', primaryHex: '#334155', secondaryHex: '#6366f1', accentHex: '#fbbf24', shinyPrimaryHex: '#f59e0b', shinySecondaryHex: '#ec4899', shinyAccentHex: '#22d3ee', favoriteDrink: 'Zsemlemorzsa', moves: ['aluljaro_kiraly', 'harmonika_szolo', 'buszjegy_tarha', 'kobanyai_arnyek'], stages: [{ id: 'metrog_galamb', name: 'BKK Galamb', title: 'A Pótló-Felügyelő', lore: 'Ingyen utazik, de mindenki előre köszön neki.', hat: 'cap', prop: 'sign' }] },
  { zone: 'kobanya', type: 'Kocsmai', secondaryType: 'Paprika', archetype: 'heavy', primaryHex: '#dc2626', secondaryHex: '#b45309', accentHex: '#fde047', shinyPrimaryHex: '#7c3aed', shinySecondaryHex: '#22d3ee', shinyAccentHex: '#4ade80', favoriteDrink: 'Csípős Pacal & Sör', moves: ['kobanyai_tuske', 'pacal_rotyogas', 'kerites_szaggato', 'vedono_korty'], stages: [{ id: 'zsiros_zoli', name: 'Zsíros Zoli', title: 'A Lángos-Zsonglőr', lore: 'Egy csapásra szétkeni a fokhagymát két méteren.', hat: 'chef', prop: 'langos', hasBeard: true }] },
  { zone: 'kobanya', type: 'Bádog', archetype: 'golem', primaryHex: '#64748b', secondaryHex: '#1e293b', accentHex: '#f97316', shinyPrimaryHex: '#eab308', shinySecondaryHex: '#0f766e', shinyAccentHex: '#f43f5e', favoriteDrink: 'Üres Söröshordó', moves: ['bevasarlokocsi_roham', 'rez_huhogas', 'vonalkod_szkenner', 'kobanyai_tuske'], stages: [{ id: 'hordo_henrik', name: 'Hordó Henrik', title: 'A Sörgyári Vasember', lore: 'Egy üres fémhordóban alszik télen-nyáron.', hat: 'helmet', prop: 'beer_mug' }] },
  { zone: 'kobanya', type: 'Dohány', archetype: 'hooded', primaryHex: '#7e22ce', secondaryHex: '#1f2937', accentHex: '#f97316', shinyPrimaryHex: '#10b981', shinySecondaryHex: '#0f172a', shinyAccentHex: '#38bdf8', favoriteDrink: 'Házi Szofi', moves: ['fustfelho', 'kerites_szaggato', 'kobanyai_arnyek', 'buszjegy_tarha'], stages: [{ id: 'pipafust_pali', name: 'Bagó Barnabás', title: 'A Trafik-Őrszem', lore: 'Zárás előtt öt perccel mindig ott terem az ajtóban.', hat: 'hood', prop: 'cigarette' }] },
  { zone: 'kobanya', type: 'Tégla', secondaryType: 'Kocsmai', archetype: 'golem', primaryHex: '#78716c', secondaryHex: '#7f1d1d', accentHex: '#f59e0b', shinyPrimaryHex: '#2563eb', shinySecondaryHex: '#facc15', shinyAccentHex: '#ffffff', favoriteDrink: 'Kőbányai', moves: ['bevasarlokocsi_roham', 'kobanyai_tuske', 'pacal_rotyogas', 'potdij_csekk'], stages: [{ id: 'fal_ferenc', name: 'Fal Ferenc', title: 'A Tűzfal Bástyája', lore: 'Graffitivel díszített páncélját semmi nem üti át.', hat: 'helmet', prop: 'sign' }] },
  { zone: 'hortobagy', type: 'Szotyi', secondaryType: 'Rágcsáló', archetype: 'cryptid_beast', primaryHex: '#22c55e', secondaryHex: '#84cc16', accentHex: '#fde047', shinyPrimaryHex: '#a855f7', shinySecondaryHex: '#ec4899', shinyAccentHex: '#22d3ee', favoriteDrink: 'Napraforgómag', moves: ['szotyi_sorozat', 'fokhagyma_pajzs', 'buszjegy_tarha', 'harmonika_szolo'], stages: [{ id: 'szurike_sanyi', name: 'Szurikáta Sanyi', title: 'A Tarló-Figyelő', lore: 'Ágaskodva lesi, jön-e valaki egy zacskó szotyival.', hat: 'none', prop: 'none' }] },
  { zone: 'hortobagy', type: 'Aszfalt', secondaryType: 'Tégla', archetype: 'heavy', primaryHex: '#a16207', secondaryHex: '#57534e', accentHex: '#facc15', shinyPrimaryHex: '#0ea5e9', shinySecondaryHex: '#f472b6', shinyAccentHex: '#fef08a', favoriteDrink: 'Kútvíz & Unicum', moves: ['bevasarlokocsi_roham', 'pacal_rotyogas', 'szotyi_sorozat', 'kobanyai_tuske'], stages: [{ id: 'gepes_gergo', name: 'Traktoros Tibi', title: 'A Dűlő-Legenda', lore: 'Egy tizenöt éves MTZ-vel is megnyeri a gyorsulást.', hat: 'cap', prop: 'sign', hasBeard: true }] },
  { zone: 'hortobagy', type: 'Paprika', secondaryType: 'Hungarikum', archetype: 'humanoid', primaryHex: '#ea580c', secondaryHex: '#f43f5e', accentHex: '#fef08a', shinyPrimaryHex: '#06b6d4', shinySecondaryHex: '#7c3aed', shinyAccentHex: '#facc15', favoriteDrink: 'Halászlé', moves: ['pacal_rotyogas', 'fokhagyma_pajzs', 'kerites_szaggato', 'harmonika_szolo'], stages: [{ id: 'husves_huba', name: 'Sütőmester Sebő', title: 'A Kürtős-Zsonglőr', lore: 'Fahéjfelhővel és arany cukorral bénítja az ellenfelet.', hat: 'chef', prop: 'chimney_cake' }] },
  { zone: 'matra_balaton', type: 'Fröccs', secondaryType: 'Hungarikum', archetype: 'aquatic', primaryHex: '#0ea5e9', secondaryHex: '#f472b6', accentHex: '#fef08a', shinyPrimaryHex: '#f59e0b', shinySecondaryHex: '#4ade80', shinyAccentHex: '#22d3ee', favoriteDrink: 'Badacsonyi Szürkebarát', moves: ['flakon_csapas', 'fokhagyma_pajzs', 'vedono_korty', 'tihanyi_orveny'], stages: [{ id: 'siofok_szilvi', name: 'Siófoki Szabi', title: 'A Vízi-Mester', lore: 'Télen-nyáron gumimatraccal járja a partot.', hat: 'cap', prop: 'umbrella' }] },
  { zone: 'matra_balaton', type: 'Fagyos', secondaryType: 'Tégla', archetype: 'golem', primaryHex: '#22d3ee', secondaryHex: '#64748b', accentHex: '#ffffff', shinyPrimaryHex: '#f43f5e', shinySecondaryHex: '#fde047', shinyAccentHex: '#a855f7', favoriteDrink: 'Jeges Pálinka', moves: ['ptk_paragrafus', 'bevasarlokocsi_roham', 'flakon_csapas', 'rez_huhogas'], stages: [{ id: 'kekes_ko', name: 'Kékes Kőszikla', title: 'A Fagyos Bérc', lore: 'A hóhatár felett pihen, néha lecsúszik sörért.', hat: 'helmet', prop: 'lantern' }] },
  { zone: 'matra_balaton', type: 'Galamb', secondaryType: 'Fagyos', archetype: 'avian', primaryHex: '#6366f1', secondaryHex: '#67e8f9', accentHex: '#ffffff', shinyPrimaryHex: '#f59e0b', shinySecondaryHex: '#ec4899', shinyAccentHex: '#4ade80', favoriteDrink: 'Hókása', moves: ['harmonika_szolo', 'ptk_paragrafus', 'rez_huhogas', 'tihanyi_orveny'], stages: [{ id: 'ho_bagoly', name: 'Hóbagoly Hugó', title: 'A Csúcsok Őre', lore: 'Hangtalanul repül a sípályák fölött.', hat: 'ushanka', prop: 'none' }] },

  // 10 EXTRA LEGENDARY HUNGARIAN FOLKLORE CRYPTIDS (#141 – #150)!
  { zone: 'matra_balaton', type: 'Kriptid', secondaryType: 'Fröccs', archetype: 'cryptid_beast', isLegendary: true, primaryHex: '#0f766e', secondaryHex: '#15803d', accentHex: '#fde047', shinyPrimaryHex: '#e11d48', shinySecondaryHex: '#fbbf24', shinyAccentHex: '#38bdf8', favoriteDrink: 'Tokaji Aszú', moves: ['tihanyi_orveny', 'fokhagyma_pajzs', 'matrai_uvoltes', 'vedono_korty'], stages: [{ id: 'hanyistok', name: 'Hanyistók', title: 'A Hansági Lápi Kriptid', lore: 'A mocsarak legendás félig ember, félig vízi szörnyetege.', hat: 'horns', prop: 'lantern', auraColor: 'rgba(20,184,166,0.45)', rarity: 'Legendás Kriptid' }] },
  { zone: 'hortobagy', type: 'Kriptid', secondaryType: 'Aluljáró', archetype: 'cryptid_beast', isLegendary: true, primaryHex: '#1e1b4b', secondaryHex: '#4c1d95', accentHex: '#facc15', shinyPrimaryHex: '#f59e0b', shinySecondaryHex: '#06b6d4', shinyAccentHex: '#ffffff', favoriteDrink: 'Zwack Unicum', moves: ['matrai_uvoltes', 'aluljaro_kiraly', 'kobanyai_arnyek', 'tihanyi_orveny'], stages: [{ id: 'markolab', name: 'Markoláb', title: 'A Holdfaló Magyar Kriptid', lore: 'A régi krónikák szerint ő rágcsálja meg a holdfogyatkozást.', hat: 'horns', prop: 'scepter', capeColor: '#1e1b4b', auraColor: 'rgba(139,92,246,0.45)', rarity: 'Legendás Kriptid' }] },
  { zone: 'kobanya', type: 'Fantom', secondaryType: 'Paprika', archetype: 'phantom', isLegendary: true, primaryHex: '#b91c1c', secondaryHex: '#4c1d95', accentHex: '#fde047', shinyPrimaryHex: '#0ea5e9', shinySecondaryHex: '#facc15', shinyAccentHex: '#f43f5e', favoriteDrink: 'Tüzes Vegyespálinka', moves: ['kobanyai_arnyek', 'pacal_rotyogas', 'kerites_szaggato', 'matrai_uvoltes'], stages: [{ id: 'ludverc', name: 'Ludvérc', title: 'A Tüzes Lidérc-Kriptid', lore: 'Lángoló madárként suhan át éjjelente a tetők fölött.', hat: 'horns', prop: 'lantern', auraColor: 'rgba(249,115,22,0.46)', rarity: 'Legendás Kriptid' }] },
  { zone: 'hortobagy', type: 'Hungarikum', secondaryType: 'Galamb', archetype: 'avian', isLegendary: true, primaryHex: '#f59e0b', secondaryHex: '#dc2626', accentHex: '#fef08a', shinyPrimaryHex: '#22d3ee', shinySecondaryHex: '#7c3aed', shinyAccentHex: '#ffffff', favoriteDrink: '6 Puttonyos Aszú', moves: ['harmonika_szolo', 'fokhagyma_pajzs', 'rez_huhogas', 'tihanyi_orveny'], stages: [{ id: 'csodaszarvas', name: 'Csodaszarvas', title: 'A Csillagösvény Kriptidje', lore: 'Agancsain csillagok ragyognak — a legnagyobb magyar legenda.', hat: 'horns', prop: 'scepter', capeColor: '#b45309', auraColor: 'rgba(250,204,21,0.48)', rarity: 'Legendás Kriptid' }] },
  { zone: 'matra_balaton', type: 'Kocsmai', secondaryType: 'Aszfalt', archetype: 'heavy', isLegendary: true, primaryHex: '#78350f', secondaryHex: '#451a03', accentHex: '#f59e0b', shinyPrimaryHex: '#0f766e', shinySecondaryHex: '#facc15', shinyAccentHex: '#f43f5e', favoriteDrink: 'Házi Pálinka & Unicum', moves: ['kobanyai_tuske', 'matrai_uvoltes', 'bevasarlokocsi_roham', 'pacal_rotyogas'], stages: [{ id: 'fanyuvo', name: 'Fanyűvő Óriás', title: 'A Bükk Legendás Erőműve', lore: 'Puszta kézzel csavarja ki a százéves tölgyeket.', hat: 'crown', prop: 'broom', hasBeard: true, auraColor: 'rgba(217,119,6,0.42)', rarity: 'Legendás Kriptid' }] },
  { zone: 'blaha', type: 'Büro', secondaryType: 'Fantom', archetype: 'phantom', isLegendary: true, primaryHex: '#9d174d', secondaryHex: '#1e1b4b', accentHex: '#fde047', shinyPrimaryHex: '#10b981', shinySecondaryHex: '#22d3ee', shinyAccentHex: '#f472b6', favoriteDrink: 'Tokaji Aszú', moves: ['potdij_csekk', 'kobanyai_arnyek', 'ptk_paragrafus', 'aluljaro_kiraly'], stages: [{ id: 'gellert_banya', name: 'Gellérthegyi Banya', title: 'A Boszorkányhegy Kriptidje', lore: 'A Citadella fölött seprű helyett 4-6-os ülésen köröz.', hat: 'hood', prop: 'broom', auraColor: 'rgba(236,72,153,0.44)', rarity: 'Legendás Kriptid' }] },
  { zone: 'matra_balaton', type: 'Tégla', secondaryType: 'Kriptid', archetype: 'cryptid_beast', isLegendary: true, primaryHex: '#44403c', secondaryHex: '#b91c1c', accentHex: '#facc15', shinyPrimaryHex: '#2563eb', shinySecondaryHex: '#22d3ee', shinyAccentHex: '#fde047', favoriteDrink: 'Unicum Szilva', moves: ['bevasarlokocsi_roham', 'tihanyi_orveny', 'matrai_uvoltes', 'pacal_rotyogas'], stages: [{ id: 'bakonyi_vadkan', name: 'Bakonyi Ősvadkan', title: 'Az Agyaras Legendás', lore: 'A Bakony sűrűjében csak a legbátrabb betyárok látták.', hat: 'horns', prop: 'none', auraColor: 'rgba(168,162,158,0.42)', rarity: 'Legendás Kriptid' }] },
  { zone: 'hortobagy', type: 'Trafó', secondaryType: 'Kriptid', archetype: 'avian', isLegendary: true, primaryHex: '#eab308', secondaryHex: '#1e3a8a', accentHex: '#38bdf8', shinyPrimaryHex: '#e11d48', shinySecondaryHex: '#facc15', shinyAccentHex: '#4ade80', favoriteDrink: 'Fütyülős & Aszú', moves: ['vonalkod_szkenner', 'tihanyi_orveny', 'rez_huhogas', 'harmonika_szolo'], stages: [{ id: 'griffmadar', name: 'Griffmadár Gergely', title: 'A Villámos Népmesehős', lore: 'Szárnyával viharfelhőket, karmaival ócskavasat szállít.', hat: 'crown', prop: 'scepter', auraColor: 'rgba(56,189,248,0.45)', rarity: 'Legendás Kriptid' }] },
  { zone: 'kobanya', type: 'Bádog', secondaryType: 'Fagyos', archetype: 'golem', isLegendary: true, primaryHex: '#64748b', secondaryHex: '#0891b2', accentHex: '#e0f2fe', shinyPrimaryHex: '#f59e0b', shinySecondaryHex: '#7c3aed', shinyAccentHex: '#fef08a', favoriteDrink: 'Jéghideg Unicum', moves: ['rez_huhogas', 'ptk_paragrafus', 'bevasarlokocsi_roham', 'kobanyai_arnyek'], stages: [{ id: 'vasorru_baba', name: 'Vasorrú Bába', title: 'A Bádog-Kriptid', lore: 'Vasorra olyan éles, hogy bontóvasként is működik.', hat: 'hood', prop: 'broom', auraColor: 'rgba(34,211,238,0.44)', rarity: 'Legendás Kriptid' }] },
  { zone: 'blaha', type: 'Aluljáró', secondaryType: 'Hungarikum', archetype: 'cryptid_beast', isLegendary: true, primaryHex: '#0f172a', secondaryHex: '#f59e0b', accentHex: '#22d3ee', shinyPrimaryHex: '#f43f5e', shinySecondaryHex: '#fde047', shinyAccentHex: '#4ade80', favoriteDrink: '6 Puttonyos Tokaji Aszú', moves: ['aluljaro_kiraly', 'fokhagyma_pajzs', 'matrai_uvoltes', 'tihanyi_orveny'], stages: [{ id: 'blaha_csaszar', name: 'Arany Blaha-Sárkány', title: 'A Pest Alatti Főkriptid', lore: 'A legendák szerint az M2 alagútjaiban alszik egy aranyozott tram-koronával.', hat: 'crown', prop: 'scepter', capeColor: '#3b0764', auraColor: 'rgba(250,204,21,0.52)', rarity: 'Legendás Kriptid' }] }
];

// Authentic Pokémon-style type diversity: ~48% pure single-type, ~52% dual-type.
// Many Stage 1 forms stay pure and gain a secondary type only when evolving, while classic lines remain pure.
const PURE_SINGLE_TYPE_IDS = new Set<string>([
  // 3-Stage lines — pure across all 3 stages (6 families = 18 species)
  'pecs_pali', 'iktato_imre', 'kozjegyzo_kálman',
  'kocsmai_krisz', 'csocso_csabi', 'bajnok_bela',
  'csikk_csaba', 'sodro_sandor', 'fustfant_feco',
  'kavics_karol', 'tegla_tibor', 'panel_pisti',
  'buksi_bogyo', 'kukorica_krisz', 'puszta_pal',
  'pirospap_peti', 'halaszle_hub', 'bogr_baro',
  // 3-Stage lines — pure Stage 1, gain secondary type upon evolving (6 species)
  'galamb_geza',
  'kuka_karcsi',
  'aram_anti',
  'urge_urfi',
  'hekk_henrik',
  'zuzmara_zsuzsi',
  // 3-Stage lines — pure Stage 1 & 2, gain secondary type on final form (2 extra)
  'lidérc_lacika', 'hosszulepes_hugi',

  // 2-Stage lines — pure across both stages (10 families = 20 species)
  'gyufas_gyuri', 'ongyujto_odon',
  'pereces_pali', 'kiflis_kálmán',
  'tuske_tomi', 'korsos_krisz',
  'hamu_huba', 'pipa_pali',
  'cement_cecil', 'beton_barna',
  'dulo_dori', 'csarda_csaba',
  'parazs_pisti', 'szalonna_szabi',
  'betyar_bandi', 'rozsa_sandor',
  'jég_jeno', 'bálaton_jég',
  'feles_feri', 'cefre_cézár',
  // 2-Stage lines — pure Stage 1, gain secondary type at Stage 2 (7 species)
  'vereb_viki',
  'csotany_csongor',
  'palack_palko',
  'kerek_krisz',
  'sikator_sanyi',
  'siraly_sanyi',
  'hangszoro_h',

  // Standalones (keep Pad Pali, Parkolóőr Pali, Hordó Henrik, Bagó Barnabás + 4 more pure = 8/14 pure)
  'szurike_sanyi',
  'gepes_gergo',
  'siofok_szilvi',
  'kekes_ko',

  // Select single-type legendary cryptids (3/10 extra legendaries pure, rest dual)
  'markolab',
  'fanyuvo',
  'bakonyi_vadkan'
]);

function buildSpeciesFromFamilies(): {
  species: CreatureSpecies[];
  wildByZone: Record<'blaha' | 'kobanya' | 'hortobagy' | 'matra_balaton', { speciesId: string; weight: number; minLv: number; maxLv: number }[]>;
} {
  const species: CreatureSpecies[] = [...STARTER_STAGE3_SPECS];
  const wildByZone: Record<'blaha' | 'kobanya' | 'hortobagy' | 'matra_balaton', { speciesId: string; weight: number; minLv: number; maxLv: number }[]> = {
    blaha: [],
    kobanya: [],
    hortobagy: [],
    matra_balaton: []
  };

  let nextDex = 23;
  const allFamilies = [...THREE_STAGE_FAMILIES, ...TWO_STAGE_FAMILIES, ...STANDALONE_SPECS];

  for (const fam of allFamilies) {
    const totalStages = fam.stages.length;
    for (let sIdx = 0; sIdx < totalStages; sIdx++) {
      const st = fam.stages[sIdx];
      const stageNum = (sIdx + 1) as 1 | 2 | 3;
      const isFinal = sIdx === totalStages - 1;
      const prevStage = sIdx > 0 ? fam.stages[sIdx - 1] : undefined;
      const nextStage = sIdx < totalStages - 1 ? fam.stages[sIdx + 1] : undefined;

      // Balanced stat progression across 1-, 2-, and 3-stage lines
      const baseMult = fam.isLegendary ? 1.55 : stageNum === 1 ? 0.85 : stageNum === 2 ? 1.15 : 1.45;
      const secType = PURE_SINGLE_TYPE_IDS.has(st.id)
        ? undefined
        : st.secondaryType ?? fam.secondaryType;
      const hp = Math.round((56 + ((nextDex * 7) % 18)) * baseMult);
      const atk = Math.round((54 + ((nextDex * 11) % 20)) * baseMult);
      const def = Math.round((50 + ((nextDex * 13) % 20)) * baseMult);
      const spd = Math.round((50 + ((nextDex * 5) % 22)) * baseMult);

      const rarity: RarityTier =
        st.rarity ||
        (fam.isLegendary
          ? 'Legendás Kriptid'
          : totalStages === 3 && stageNum === 3
          ? 'Ritka'
          : stageNum === 1
          ? 'Gyakori'
          : 'Ritka');

      const catchRate = fam.isLegendary
        ? 24 + (nextDex % 8)
        : stageNum === 1
        ? 175
        : stageNum === 2
        ? 105
        : 55;

      const visual: CreatureVisualConfig = {
        archetype: st.archetype || fam.archetype,
        hat: st.hat ?? (stageNum === 3 ? 'crown' : stageNum === 2 ? 'fedora' : 'cap'),
        prop: st.prop ?? 'none',
        hasBeard: st.hasBeard,
        hasGlasses: st.hasGlasses,
        stripes: st.stripes ?? stageNum === 2,
        scarfColor: st.scarfColor ?? (stageNum >= 2 ? fam.accentHex : undefined),
        capeColor: st.capeColor ?? (stageNum === 3 || fam.isLegendary ? fam.secondaryHex : undefined),
        auraColor: st.auraColor ?? (fam.isLegendary ? `${TYPE_META[fam.type].accentHex}66` : undefined),
        stageScale: fam.isLegendary ? 3 : totalStages === 1 ? 2 : stageNum
      };

      const item: CreatureSpecies = {
        id: st.id,
        dexNumber: nextDex,
        name: st.name,
        title: st.title,
        type: fam.type,
        secondaryType: secType,
        rarity,
        isLegendary: Boolean(fam.isLegendary),
        baseHp: hp,
        baseAtk: atk,
        baseDef: def,
        baseSpd: spd,
        catchRate,
        evolvesTo: nextStage?.id,
        evolvesFrom: prevStage?.id,
        evolveLevel: nextStage?.evolveLevel,
        evolutionStage: totalStages === 1 ? 1 : stageNum,
        visual,
        moves: pickMoves(fam.type, secType, fam.moves),
        lore: st.lore,
        favoriteDrink: fam.favoriteDrink,
        normalPalette: {
          K: '#121726',
          S: '#f0b898',
          C: fam.primaryHex,
          H: fam.secondaryHex,
          P: '#1f2937',
          G: fam.accentHex,
          B: fam.secondaryHex,
          W: '#ffffff',
          R: fam.isLegendary ? '#ef4444' : '#111622'
        },
        shinyPalette: {
          K: '#121726',
          S: '#f0b898',
          C: fam.shinyPrimaryHex,
          H: fam.shinySecondaryHex,
          P: '#1e1b4b',
          G: fam.shinyAccentHex,
          B: fam.shinySecondaryHex,
          W: '#ffffff',
          R: '#22d3ee'
        },
        pixelGrid: DEFAULT_GRID
      };

      species.push(item);
      nextDex += 1;

      // Register encounters so every family is catchable in the wild (base + rare evolved forms!)
      const minBase =
        fam.zone === 'blaha' ? 2 : fam.zone === 'kobanya' ? 5 : fam.zone === 'hortobagy' ? 8 : 11;
      if (fam.isLegendary) {
        wildByZone[fam.zone].push({
          speciesId: st.id,
          weight: 1,
          minLv: Math.max(14, minBase + 4),
          maxLv: Math.max(18, minBase + 7)
        });
      } else if (stageNum === 1) {
        wildByZone[fam.zone].push({
          speciesId: st.id,
          weight: 12,
          minLv: minBase,
          maxLv: minBase + 4
        });
      } else if (stageNum === 2) {
        wildByZone[fam.zone].push({
          speciesId: st.id,
          weight: 4,
          minLv: minBase + 5,
          maxLv: minBase + 8
        });
      } else if (isFinal) {
        wildByZone[fam.zone].push({
          speciesId: st.id,
          weight: 1,
          minLv: minBase + 10,
          maxLv: minBase + 13
        });
      }
    }
  }

  return { species, wildByZone };
}

const BUILT = buildSpeciesFromFamilies();
export const EXTENDED_CREATURES_LIST: CreatureSpecies[] = BUILT.species;
export const EXTENDED_WILD_TABLES = BUILT.wildByZone;
