import { TileKind, ZoneId, ZoneMap } from '../types/game';

export const ZONE_ORDER: ZoneId[] = [
  'room',
  'bathroom',
  'panel',
  'panel_f3',
  'panel_lift',
  'panel_lobby',
  'panel_courtyard',
  'panel_storage',
  'panel_zugkocsma',
  'panel_parking',
  'panel_garages',
  'panel_garage4',
  'panel_trafik',
  'panel_playground',
  'blaha',
  'kobanya',
  'hortobagy',
  'matra_balaton'
];

export const HEAL_CHECKPOINT_LABELS: Record<ZoneId, string> = {
  room: 'Saját szoba (4. em.)',
  bathroom: 'Fürdőszoba (4. em.)',
  panel: '4. emeleti folyosó',
  panel_f3: '3. emeleti folyosó',
  panel_lift: '2. emeleti lifttér',
  panel_lobby: 'Panel előtér',
  panel_courtyard: 'Paneludvar',
  panel_storage: 'Tároló & pinceajtó',
  panel_zugkocsma: 'Zugkocsma',
  panel_parking: 'Lakótelepi parkoló',
  panel_garages: 'Garázssor',
  panel_garage4: '4-es garázs · Zacis',
  panel_trafik: 'Nemzeti Dohánybolt',
  panel_playground: 'Játszótér',
  blaha: 'Blaha Lujza tér',
  kobanya: 'Kőbánya-Alsó',
  hortobagy: 'Hortobágy',
  matra_balaton: 'Mátra & Balaton'
};

export function charToTile(ch: string): TileKind {
  switch (ch) {
    case '#':
      return 'wall';
    case '~':
      return 'water';
    case '=':
      return 'tram_track';
    case 'G':
      return 'ambush';
    case 'H':
      return 'heal_stand';
    case 'S':
      return 'shop_door';
    case 'R':
      return 'repont';
    case 'N':
      return 'portal_north';
    case 'D':
      return 'portal_south';
    case 'E':
      return 'portal_east';
    case 'W':
      return 'portal_west';
    case 'C':
      return 'shrine';
    default:
      return 'pavement';
  }
}

export function isTileWalkable(tile: TileKind): boolean {
  return tile !== 'wall' && tile !== 'water';
}

function makeWideCorridor(rowsOverrides: Record<number, string>): string[] {
  const rows: string[] = [];
  for (let y = 0; y < 11; y++) {
    if (rowsOverrides[y]) {
      rows.push(rowsOverrides[y]);
    } else if (y < 8) {
      rows.push('###########################');
    } else {
      rows.push('...........................');
    }
  }
  return rows;
}

export const ZONES: Record<ZoneId, ZoneMap> = {
  room: {
    id: 'room',
    name: 'Saját szoba',
    subtitle: '4. emelet · Lakás 17',
    recommendedLevels: 'Biztonságos',
    ambientTheme: 'panel',
    grid: [
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '......H.........',
      '...............E',
      '............D...'
    ],
    wildTable: [],
    portals: [
      { direction: 'south', targetZone: 'bathroom', targetX: 10, targetY: 9, label: 'Fürdőszoba' },
      { direction: 'east', targetZone: 'panel', targetX: 2, targetY: 9, label: '4. emelet' }
    ],
    npcs: [
      {
        id: 'storage_lomizo_ferko',
        name: 'Lomizó Ferkó',
        role: 'Éjjeli kincskereső (18:00–08:00)',
        x: 13,
        y: 8.3,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 18, endHour: 8 }],
        dialogue: [
          'Ne nézd le a kukamelléki zsákokat — ma találtam egy szinte új retró kazettát!',
          'Estétől hajnalig átfésülöm a tárolót, aztán megyek aludni.'
        ]
      }
    ]
  },
  bathroom: {
    id: 'bathroom',
    name: 'Fürdőszoba',
    subtitle: 'Tükör és kijárat a szobába',
    recommendedLevels: 'Biztonságos',
    ambientTheme: 'panel',
    grid: [
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '####.......E....',
      '................',
      '................'
    ],
    wildTable: [],
    portals: [
      { direction: 'east', targetZone: 'room', targetX: 12, targetY: 9, label: 'Saját szoba' }
    ],
    npcs: []
  },
  panel: {
    id: 'panel',
    name: '4. emeleti folyosó',
    subtitle: 'Panelház · 17–18-as ajtók',
    recommendedLevels: 'Lv. 2–5',
    ambientTheme: 'panel',
    grid: makeWideCorridor({
      8: '.W......................E..'
    }),
    wildTable: [
      { speciesId: 'galamb_geza', weight: 35, minLv: 2, maxLv: 4 },
      { speciesId: 'kuka_karcsi', weight: 35, minLv: 2, maxLv: 4 },
      { speciesId: 'kuka_karcsi', weight: 30, minLv: 2, maxLv: 5 }
    ],
    portals: [
      { direction: 'west', targetZone: 'room', targetX: 13, targetY: 9, label: 'Lakás 17' },
      { direction: 'east', targetZone: 'panel_f3', targetX: 2, targetY: 9, label: '3. emelet' }
    ],
    npcs: [
      {
        id: 'panel_laci',
        name: 'Laci bácsi',
        role: '4. emeleti szomszéd',
        x: 7,
        y: 8,
        spriteVariant: 'villager',
        dialogue: [
          'Hallod, gyerek, lent a 2.-on Őrmester Pista lezárta a liftet!',
          'Vigyetek magatokkal aprópénzt meg palackot, odakint drága az élet.'
        ],
        givesGiftItem: { itemId: 'apropenz', count: 5, flagId: 'gift_laci_coins' }
      }
    ]
  },
  panel_f3: {
    id: 'panel_f3',
    name: '3. emeleti folyosó',
    subtitle: 'Lépcsőházi pihenő',
    recommendedLevels: 'Lv. 3–6',
    ambientTheme: 'panel',
    grid: makeWideCorridor({
      8: '.W......................E..'
    }),
    wildTable: [
      { speciesId: 'csikk_csaba', weight: 35, minLv: 3, maxLv: 5 },
      { speciesId: 'galamb_geza', weight: 35, minLv: 3, maxLv: 6 },
      { speciesId: 'kuka_karcsi', weight: 30, minLv: 3, maxLv: 5 }
    ],
    portals: [
      { direction: 'west', targetZone: 'panel', targetX: 23, targetY: 9, label: '4. emelet' },
      { direction: 'east', targetZone: 'panel_lift', targetX: 2, targetY: 9, label: '2. emelet' }
    ],
    npcs: [
      {
        id: 'panel_bela',
        name: 'Béla',
        role: '3. emeleti ezermester',
        x: 15,
        y: 8,
        spriteVariant: 'villager',
        dialogue: [
          'Lent a játszótérnél valami furcsa „K.” monogramos fazon ólálkodik.',
          'Ha elfogyott az erőd, itt gyorsan szusszanhatsz!'
        ],
        paidHeal: {
          cost: 100,
          label: 'Kotyvasztott tea (100 Ft)',
          healText: 'Friss meleg tea! A csapatod teljesen felépült.'
        }
      }
    ]
  },
  panel_lift: {
    id: 'panel_lift',
    name: '2. emeleti lifttér',
    subtitle: 'Eltorlaszolt lépcsőház',
    recommendedLevels: 'Lv. 4–7',
    ambientTheme: 'panel',
    grid: makeWideCorridor({
      8: '.W.............E...........'
    }),
    wildTable: [
      { speciesId: 'kuka_karcsi', weight: 35, minLv: 4, maxLv: 6 },
      { speciesId: 'csikk_csaba', weight: 35, minLv: 4, maxLv: 6 },
      { speciesId: 'vereb_viki', weight: 30, minLv: 4, maxLv: 7 }
    ],
    portals: [
      { direction: 'west', targetZone: 'panel_f3', targetX: 23, targetY: 9, label: '3. emelet' },
      { direction: 'east', targetZone: 'panel_lobby', targetX: 17, targetY: 9, label: 'Földszint' }
    ],
    npcs: [
      {
        id: 'panel_pista',
        name: 'Őrmester Pista',
        role: 'Lépcsőházi Ellenőr',
        x: 17,
        y: 8,
        spriteVariant: 'inspector',
        dialogue: [
          'Állj meg! Liftkártya nélkül senki nem megy le a földszintre!',
          'Bizonyítsd egy Csövimon-párbajban, hogy nem csak a szád jár!'
        ],
        trainerTeam: [
          { speciesId: 'galamb_geza', level: 5 },
          { speciesId: 'kuka_karcsi', level: 6 }
        ],
        rewardForint: 350
      }
    ]
  },
  panel_lobby: {
    id: 'panel_lobby',
    name: 'Panel előtér',
    subtitle: 'Kapualj és postaládák',
    recommendedLevels: 'Lv. 4–7',
    ambientTheme: 'panel',
    grid: makeWideCorridor({
      8: '............D...N..........'
    }),
    wildTable: [
      { speciesId: 'galamb_geza', weight: 40, minLv: 3, maxLv: 6 },
      { speciesId: 'kuka_karcsi', weight: 30, minLv: 3, maxLv: 6 },
      { speciesId: 'vereb_viki', weight: 30, minLv: 4, maxLv: 7 }
    ],
    portals: [
      { direction: 'north', targetZone: 'panel_lift', targetX: 14, targetY: 9, label: '2. emelet' },
      { direction: 'south', targetZone: 'panel_courtyard', targetX: 12, targetY: 9, label: 'Udvar' }
    ],
    npcs: [
      {
        id: 'panel_clue_note',
        name: 'Szakadt sörösalátét',
        role: 'Nyom a postaládák mellett',
        x: 11,
        y: 8,
        spriteVariant: 'clue_note',
        dialogue: [
          'Egy elázott sörösalátét hever a földön: „K. — Zugkocsma, pinceajtó.”',
          'A hátoldalán egy síp-ábra és egy régi garázskulcs rajza látható.'
        ],
        givesGiftItem: { itemId: 'k_sorosalatet', count: 1, flagId: 'gift_panel_clue' }
      },
      {
        id: 'panel_jani',
        name: 'Jani',
        role: 'Házmester',
        x: 19,
        y: 8,
        spriteVariant: 'villager',
        dialogue: [
          'Odakint a tároló alatt nyílik a Zugkocsma — ott mindent hallanak.',
          'És ne felejtsd: a palackokat a parkoló melletti REponton válthatod be!'
        ]
      }
    ]
  },
  panel_courtyard: {
    id: 'panel_courtyard',
    name: 'Panelház előtti tér',
    subtitle: 'Kapualj, járdák és út a játszótérre',
    recommendedLevels: 'Lv. 5–9',
    ambientTheme: 'panel',
    grid: [
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '..W.........N...........E..',
      '...........................',
      '...........................',
      '............D..............'
    ],
    wildTable: [
      { speciesId: 'galamb_geza', weight: 30, minLv: 5, maxLv: 8 },
      { speciesId: 'vereb_viki', weight: 30, minLv: 5, maxLv: 8 },
      { speciesId: 'kuka_karcsi', weight: 25, minLv: 5, maxLv: 9 },
      { speciesId: 'csikk_csaba', weight: 15, minLv: 6, maxLv: 9 }
    ],
    portals: [
      { direction: 'north', targetZone: 'panel_lobby', targetX: 12, targetY: 9, label: 'Kapualj' },
      { direction: 'west', targetZone: 'panel_storage', targetX: 24, targetY: 9, label: 'Tároló' },
      { direction: 'east', targetZone: 'panel_parking', targetX: 2, targetY: 9, label: 'Parkoló' },
      { direction: 'south', targetZone: 'panel_playground', targetX: 13, targetY: 6, label: 'Játszótér' }
    ],
    npcs: [
      {
        id: 'courtyard_marika',
        name: 'Marika néni',
        role: 'Törzsvendég a padon',
        x: 8,
        y: 8,
        spriteVariant: 'villager',
        dialogue: [
          'Reggel óta járkálnak a gyanús alakok a tároló és a trafik között.',
          'Balra a pincei Zugkocsma, jobbra a parkoló és a REpont!'
        ]
      },
      {
        id: 'courtyard_jogger_attila',
        name: 'Kondis Attila',
        role: 'Reggeli futó (05:30–10:30)',
        x: 14,
        y: 8.6,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 5.5, endHour: 10.5 }],
        dialogue: [
          'Húsz perc kardió a panel körül, aztán egy jó kávé!',
          'Reggel még üres a járda — ilyenkor bukkannak elő a friss csikkseregletek.'
        ]
      },
      {
        id: 'courtyard_dog_gizi',
        name: 'Gizi néni & Csipetke',
        role: 'Kutyasétáltató (09–13, 15–19)',
        x: 3.4,
        y: 8.6,
        spriteVariant: 'villager',
        activeWindows: [
          { startHour: 9, endHour: 13 },
          { startHour: 15, endHour: 19 }
        ],
        dialogue: [
          'Csipetke ma megint megugatta a kukák mögött motozó alakot!',
          'Ha délelőtt vagy délután erre jársz, mindig tudok egy jó kis panelpletykát.'
        ]
      },
      {
        id: 'courtyard_night_karcsi',
        name: 'Éjjeli Karcsi',
        role: 'Éjszakai kóborló (19:00–05:00)',
        x: 22.3,
        y: 8.6,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 19, endHour: 5 }],
        dialogue: [
          'A Zugkocsma és a 4-es garázs éjjel kel igazán életre...',
          'Csak vigyázz a sötétben — esőben duplán csúszik a járdalap!'
        ]
      }
    ]
  },
  panel_storage: {
    id: 'panel_storage',
    name: 'Szemetes & Értéktároló',
    subtitle: 'Tároló és a pincei Zugkocsma ajtaja',
    recommendedLevels: 'Lv. 6–10',
    ambientTheme: 'panel',
    grid: [
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '######################N####',
      '..........................E',
      '...........................',
      '...........................'
    ],
    wildTable: [
      { speciesId: 'kuka_karcsi', weight: 30, minLv: 6, maxLv: 9 },
      { speciesId: 'kuka_karcsi', weight: 30, minLv: 6, maxLv: 9 },
      { speciesId: 'csikk_csaba', weight: 25, minLv: 6, maxLv: 10 },
      { speciesId: 'kavics_karol', weight: 15, minLv: 7, maxLv: 10 }
    ],
    portals: [
      { direction: 'east', targetZone: 'panel_courtyard', targetX: 3, targetY: 9, label: 'Udvar' },
      { direction: 'north', targetZone: 'panel_zugkocsma', targetX: 2, targetY: 9, label: 'Zugkocsma' }
    ],
    npcs: []
  },
  panel_zugkocsma: {
    id: 'panel_zugkocsma',
    name: 'Zugkocsma',
    subtitle: 'Pincei törzshely (05–10, 14–24)',
    recommendedLevels: 'Lv. 7–11',
    ambientTheme: 'industrial',
    grid: [
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      'W...............',
      '................',
      '................',
      '................'
    ],
    wildTable: [],
    portals: [
      { direction: 'west', targetZone: 'panel_storage', targetX: 22, targetY: 9, label: 'Tároló' }
    ],
    npcs: [
      {
        id: 'pub_bartender',
        name: 'Kocsmáros Bandi',
        role: 'Csapos',
        x: 13,
        y: 7,
        spriteVariant: 'shopkeeper',
        dialogue: [
          'Kérsz egy fröccsöt, vagy inkább a „K.” jelzésű alak után szimatolsz?',
          'Beszélj a tetovált fazonnal ott bent, ő tudja, mi került a Trafikoshoz!'
        ],
        paidHeal: {
          cost: 150,
          label: 'Házi szódás fröccs (150 Ft)',
          healText: 'Jéghideg fröccs! A csapatod erőre kapott.'
        }
      },
      {
        id: 'pub_tattoo',
        name: 'Tetkós Karcsi',
        role: 'Zugkocsmai Informátor',
        x: 7,
        y: 8,
        spriteVariant: 'inspector',
        posture: 'seated',
        seatFacing: 'right',
        dialogue: [
          'Nem adok ki ingyen infót senkinek a környéken!',
          'Ha megversz, elárulom, merre ment „K.” embere!'
        ],
        trainerTeam: [
          { speciesId: 'csikk_csaba', level: 8 },
          { speciesId: 'kuka_karcsi', level: 9 }
        ],
        rewardForint: 650
      }
    ]
  },
  panel_parking: {
    id: 'panel_parking',
    name: 'Lakótelepi parkoló',
    subtitle: 'REpont, garázsbejáró és Trafik',
    recommendedLevels: 'Lv. 6–11',
    ambientTheme: 'panel',
    grid: [
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###N.......................',
      'W....................R....E',
      '...........................',
      '...........................'
    ],
    wildTable: [
      { speciesId: 'aram_anti', weight: 25, minLv: 6, maxLv: 10 },
      { speciesId: 'kavics_karol', weight: 25, minLv: 6, maxLv: 10 },
      { speciesId: 'galamb_geza', weight: 25, minLv: 6, maxLv: 9 },
      { speciesId: 'vereb_viki', weight: 25, minLv: 6, maxLv: 9 }
    ],
    portals: [
      { direction: 'west', targetZone: 'panel_courtyard', targetX: 23, targetY: 9, label: 'Udvar' },
      { direction: 'north', targetZone: 'panel_garages', targetX: 8, targetY: 9, label: 'Garázssor' },
      { direction: 'east', targetZone: 'panel_trafik', targetX: 2, targetY: 9, label: 'Trafik' }
    ],
    npcs: [
      {
        id: 'parking_ferko',
        name: 'Ferkó',
        role: 'Autómosó & REpont-figyelő',
        x: 16,
        y: 8,
        spriteVariant: 'villager',
        dialogue: [
          'Az új REpont automata 50 Ft-ot ad minden üvegért, dobozért és palackért!',
          'A garázssor végén a 4-es garázs csak éjszaka (22:00–05:00) van nyitva!'
        ]
      },
      {
        id: 'parking_mechanic_joci',
        name: 'Bütykölős Joci bá',
        role: 'Autószerelő (07:00–17:00)',
        x: 10.6,
        y: 8.65,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 7, endHour: 17 }],
        dialogue: [
          'Ez az ezerkettes Lada több csövimont látott már, mint én!',
          'Nappal itt szerelek, ha elakadna valami, nyugodtan szólj.'
        ]
      },
      {
        id: 'parking_taxi_sanyi',
        name: 'Taxis Sanyi',
        role: 'Fuvaros (14:00–02:00)',
        x: 17.8,
        y: 8.75,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 14, endHour: 2 }],
        dialogue: [
          'Délután óta várom a fuvart, de ez a parkoló tele van furcsa arcokkal.',
          'Éjjel kettő után már csak a garázssor lámpái égnek.'
        ]
      },
      {
        id: 'lottozo_jolika',
        name: 'Sorsjegyes Jolika',
        role: 'Lottózó törzsvendég (08–12, 13–18:30)',
        x: 22.8,
        y: 8.8,
        spriteVariant: 'villager',
        activeWindows: [
          { startHour: 8, endHour: 12 },
          { startHour: 13, endHour: 18.5 }
        ],
        dialogue: [
          'A Trafikból ma biztos kijön a nagy nyeremény, érzem a kaparón!',
          'Ebédszünetben (12–13) én is hazaugrom, de délután visszajövök.'
        ]
      }
    ]
  },
  panel_garages: {
    id: 'panel_garages',
    name: 'Garázssor',
    subtitle: '4-es garázs (csak éjjel 22:00–05:00)',
    recommendedLevels: 'Lv. 8–12',
    ambientTheme: 'industrial',
    grid: [
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '...........E....',
      '................',
      '................',
      '.....DDDDDD.....'
    ],
    wildTable: [
      { speciesId: 'kavics_karol', weight: 30, minLv: 8, maxLv: 11 },
      { speciesId: 'csikk_csaba', weight: 30, minLv: 8, maxLv: 11 },
      { speciesId: 'aram_anti', weight: 20, minLv: 8, maxLv: 12 },
      { speciesId: 'csikk_csaba', weight: 20, minLv: 8, maxLv: 12 }
    ],
    portals: [
      { direction: 'south', targetZone: 'panel_parking', targetX: 4, targetY: 9, label: 'Parkoló' },
      { direction: 'east', targetZone: 'panel_garage4', targetX: 2, targetY: 9, label: '4-es garázs' }
    ],
    npcs: []
  },
  panel_garage4: {
    id: 'panel_garage4',
    name: '4-es garázs · Zacis',
    subtitle: 'Éjszakai zálogház (22:00–05:00)',
    recommendedLevels: 'Lv. 9–13',
    ambientTheme: 'industrial',
    grid: [
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      'W...............',
      '................',
      '................',
      '................'
    ],
    wildTable: [],
    portals: [
      { direction: 'west', targetZone: 'panel_garages', targetX: 9, targetY: 9, label: 'Garázssor' }
    ],
    npcs: [
      {
        id: 'garage4_pawnkeeper',
        name: 'Zacis Gyula',
        role: 'Éjjeli Zálogos & Informátor',
        x: 11,
        y: 8,
        spriteVariant: 'shopkeeper',
        opensPawnShop: true,
        dialogue: [
          'Jól látod, itt minden gyanús cucc gazdát cserél áron alul.',
          '„K.” futárja a játszótéren vár — ha elég erős vagy, ott megtalálod a Blaha kulcsát!'
        ],
        trainerTeam: [
          { speciesId: 'aram_anti', level: 10 },
          { speciesId: 'kavics_karol', level: 11 }
        ],
        rewardForint: 900
      }
    ]
  },
  panel_trafik: {
    id: 'panel_trafik',
    name: 'Nemzeti Dohánybolt',
    subtitle: 'Pult, italok és sorsjegyek (06–12, 13–19)',
    recommendedLevels: 'Biztonságos',
    ambientTheme: 'panel',
    grid: [
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      'W.......S.......',
      '................',
      '................',
      '................'
    ],
    wildTable: [],
    portals: [
      { direction: 'west', targetZone: 'panel_parking', targetX: 24, targetY: 9, label: 'Parkoló' }
    ],
    npcs: [
      {
        id: 'trafik_shopkeeper',
        name: 'Trafikos Pityu',
        role: 'Dohánybolt-vezető',
        x: 8,
        y: 7,
        spriteVariant: 'shopkeeper',
        opensShop: true,
        dialogue: [
          'Üdv a Nemzeti Dohányboltban! Csalik, lángos és Shiny Sorsjegy mindig van.',
          'Ha a 4-es garázs zálogcéduláját keresed, bizonyítsd, hogy bírja a csapatod!'
        ],
        trainerTeam: [
          { speciesId: 'csikk_csaba', level: 9 },
          { speciesId: 'csikk_csaba', level: 10 }
        ],
        rewardForint: 750
      }
    ]
  },
  panel_playground: {
    id: 'panel_playground',
    name: 'Panel előtti játszótér',
    subtitle: 'Mászóka, hinta és kijárat a Blahára',
    recommendedLevels: 'Lv. 9–14',
    ambientTheme: 'panel',
    grid: [
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '............NN.............',
      '...........................',
      '...........................',
      '...........................',
      '...........................',
      '..DDDDDDDDDDDDDDDDDDDDDDD..'
    ],
    wildTable: [
      { speciesId: 'galamb_geza', weight: 25, minLv: 8, maxLv: 11 },
      { speciesId: 'aram_anti', weight: 25, minLv: 8, maxLv: 12 },
      { speciesId: 'kavics_karol', weight: 25, minLv: 8, maxLv: 12 },
      { speciesId: 'vereb_viki', weight: 25, minLv: 9, maxLv: 12 }
    ],
    portals: [
      { direction: 'north', targetZone: 'panel_courtyard', targetX: 12, targetY: 9, label: 'Paneludvar' },
      { direction: 'south', targetZone: 'blaha', targetX: 6, targetY: 2, label: 'Blaha Lujza tér' }
    ],
    npcs: [
      {
        id: 'playground_k_courier',
        name: '„K.” Futárja Dominik',
        role: 'Aluljáró Összekötő',
        x: 13,
        y: 8,
        spriteVariant: 'inspector',
        dialogue: [
          'Későn jöttél — a Blahára már senki sem jut le ingyen!',
          'Ha legyőzöl, megmutatom az átjárót a VIII. kerületbe!'
        ],
        trainerTeam: [
          { speciesId: 'patkany_peti', level: 11 },
          { speciesId: 'urge_urfi', level: 12 },
          { speciesId: 'postagalamb_pali', level: 13 }
        ],
        rewardForint: 1200
      },
      {
        id: 'playground_granny_marika',
        name: 'Lángosos Marika néni',
        role: 'Játszótéri lángosos (07:00–14:00)',
        x: 18.2,
        y: 8.7,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 7, endHour: 14 }],
        dialogue: [
          'Fokhagymás-tejfölös-sajtos még melegen! Reggeltől délutánig itt vagyok.',
          'Erősödnek a Csövimonok, ha rendesen megreggeliztek!'
        ]
      },
      {
        id: 'playground_skater_dominik',
        name: 'Gördeszkás Dominik',
        role: 'Délutáni deszkás (13:00–21:00)',
        x: 6.8,
        y: 8.7,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 13, endHour: 21 }],
        dialogue: [
          'Egy korty energiaital, aztán jöhet a kickflip a pad mellett!',
          'Este kilenc után hazahúzok, mielőtt a nyugdíjasok kiszólnak az ablakból.'
        ]
      },
      {
        id: 'prof_tibi',
        name: 'Professzor Tibi bácsi',
        role: 'Csövimon-kutató (10:00–16:00)',
        x: 22,
        y: 8.1,
        spriteVariant: 'prof',
        activeWindows: [{ startHour: 10, endHour: 16 }],
        dialogue: [
          'Lám csak! A homokozó és a bokrok között különleges áram- és kavicsnyomokat mértem.',
          'A különböző napszakokban és időjárásban más-más fajok és lakók bukkannak elő!'
        ]
      }
    ]
  },
  blaha: {
    id: 'blaha',
    name: 'Blaha Lujza tér',
    subtitle: 'Aluljáró, villamos és éjszakai fény',
    recommendedLevels: 'Lv. 12–22',
    ambientTheme: 'urban',
    grid: [
      '#####NNNN#######',
      '................',
      '..GGGG...GGGG...',
      '..GGGG...GGGG...',
      '===H===S===R====',
      '................',
      '................',
      '..GGGG...GGGG...',
      'E.GGGG...GGGG..W',
      '................',
      '#####DDDD#######'
    ],
    wildTable: [
      { speciesId: 'postagalamb_pali', weight: 25, minLv: 12, maxLv: 18 },
      { speciesId: 'szennycsatorna_szabi', weight: 25, minLv: 12, maxLv: 18 },
      { speciesId: 'sodro_sandor', weight: 20, minLv: 14, maxLv: 20 },
      { speciesId: 'magasfesz_miklos', weight: 15, minLv: 15, maxLv: 21 },
      { speciesId: 'langos_lali', weight: 15, minLv: 14, maxLv: 20 }
    ],
    portals: [
      { direction: 'north', targetZone: 'panel_playground', targetX: 13, targetY: 9, label: 'Játszótér' },
      { direction: 'east', targetZone: 'kobanya', targetX: 2, targetY: 5, label: 'Kőbánya-Alsó' },
      { direction: 'south', targetZone: 'hortobagy', targetX: 7, targetY: 2, label: 'Hortobágy' },
      { direction: 'west', targetZone: 'matra_balaton', targetX: 13, targetY: 5, label: 'Mátra & Balaton' }
    ],
    npcs: [
      {
        id: 'blaha_inspector',
        name: 'Főellenőr Sanyi',
        role: 'Blaha Vezér',
        x: 9,
        y: 5,
        spriteVariant: 'inspector',
        dialogue: [
          'Bérletet, jegyet, vagy Csövimon-csapatot kérek ellenőrzésre!',
          'A Blaha közepén csak a legkeményebbek maradnak talpon!'
        ],
        trainerTeam: [
          { speciesId: 'vereb_viki', level: 18 },
          { speciesId: 'magasfesz_miklos', level: 20 }
        ],
        rewardForint: 2200
      }
    ]
  },
  kobanya: {
    id: 'kobanya',
    name: 'Kőbánya-Alsó',
    subtitle: 'Ipari övezet és raktárudvar',
    recommendedLevels: 'Lv. 20–32',
    ambientTheme: 'industrial',
    grid: [
      '################',
      '................',
      '..GGGG...GGGG...',
      '..GGGG...GGGG...',
      'W...H.....S....C',
      '................',
      '..GGGG...GGGG...',
      '..GGGG...GGGG...',
      '................',
      '................',
      '################'
    ],
    wildTable: [
      { speciesId: 'cement_cecil', weight: 30, minLv: 20, maxLv: 28 },
      { speciesId: 'hamu_huba', weight: 25, minLv: 21, maxLv: 29 },
      { speciesId: 'vakond_vince', weight: 25, minLv: 22, maxLv: 30 },
      { speciesId: 'tucsok_tibor', weight: 20, minLv: 23, maxLv: 31 }
    ],
    portals: [
      { direction: 'west', targetZone: 'blaha', targetX: 13, targetY: 8, label: 'Blaha Lujza tér' }
    ],
    npcs: [
      {
        id: 'kobanya_shrine',
        name: 'Vihar-Feszültség Oltár',
        role: 'Legendás Kriptid',
        x: 14,
        y: 4,
        spriteVariant: 'cryptid_shrine',
        dialogue: ['A régi trafóházból hatalmas villámcsapás hallatszik!'],
        cryptidEncounter: { speciesId: 'kobanyai_szopofantom', level: 40 }
      }
    ]
  },
  hortobagy: {
    id: 'hortobagy',
    name: 'Hortobágy',
    subtitle: 'Végtelen puszta és naplemente',
    recommendedLevels: 'Lv. 26–38',
    ambientTheme: 'steppe',
    grid: [
      '######NNNN######',
      '................',
      '..GGGG...GGGG...',
      '..GGGG...GGGG...',
      '....H......C....',
      '..GGGG...GGGG...',
      '..GGGG...GGGG...',
      '................',
      '....~~~~~~......',
      '................',
      '################'
    ],
    wildTable: [
      { speciesId: 'csotany_csongor', weight: 30, minLv: 26, maxLv: 34 },
      { speciesId: 'galambcsaszar_gusztav', weight: 25, minLv: 28, maxLv: 36 },
      { speciesId: 'pipafust_pali', weight: 25, minLv: 30, maxLv: 37 },
      { speciesId: 'bakonyi_vadkan', weight: 20, minLv: 30, maxLv: 38 }
    ],
    portals: [
      { direction: 'north', targetZone: 'blaha', targetX: 7, targetY: 9, label: 'Blaha Lujza tér' }
    ],
    npcs: []
  },
  matra_balaton: {
    id: 'matra_balaton',
    name: 'Mátra & Balaton',
    subtitle: 'Ködös bércek és víztükör',
    recommendedLevels: 'Lv. 34–48',
    ambientTheme: 'mystic',
    grid: [
      '################',
      '................',
      '..GGGG...~~~~...',
      '..GGGG...~~~~...',
      '....H..........E',
      '..GGGG...GGGG...',
      '..GGGG...GGGG...',
      '....C...........',
      '................',
      '................',
      '################'
    ],
    wildTable: [
      { speciesId: 'demizson_denes', weight: 25, minLv: 35, maxLv: 45 },
      { speciesId: 'erospista_uralkodo', weight: 25, minLv: 35, maxLv: 45 },
      { speciesId: 'puszta_pal', weight: 25, minLv: 35, maxLv: 45 },
      { speciesId: 'galambcsaszar_gusztav', weight: 25, minLv: 36, maxLv: 46 }
    ],
    portals: [
      { direction: 'east', targetZone: 'blaha', targetX: 2, targetY: 8, label: 'Blaha Lujza tér' }
    ],
    npcs: []
  }
};
