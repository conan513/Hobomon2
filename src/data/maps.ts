import { TileKind, ZoneId, ZoneMap } from '../types/game';
import { EXTENDED_WILD_TABLES } from './extendedCreatures';

// Legend for 16x11 top-down map collision & interaction strings:
// '#' = wall / building facade / fence / dense pine trees
// '.' = walkable solid ground (cobblestone / dirt / pier / terrace)
// 'G' = organic animated encounter node (blends into background, NO green box!)
// 'W' = water (non-walkable pond / cove)
// 'T' = yellow tram track (walkable)
// 'H' = Lángos-Gyógyközpont (full party heal!)
// 'S' = Nemzeti Dohánybolt / Trafik (opens shop!)
// 'R' = REpont Automata (gives 50-150 Ft bottle deposit!)
// 'N' = North portal
// 'D' = South (Down) portal
// 'E' = East portal
// 'A' = West (Left) portal

export function charToTile(ch: string): TileKind {
  switch (ch) {
    case '#':
      return 'wall';
    case 'G':
      return 'ambush';
    case 'W':
      return 'water';
    case 'T':
      return 'tram_track';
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
    case 'A':
      return 'portal_west';
    default:
      return 'pavement';
  }
}

export function isTileWalkable(tile: TileKind): boolean {
  return tile !== 'wall' && tile !== 'water';
}

export const ZONES: Record<ZoneId, ZoneMap> = {
  room: {
    id: 'room',
    name: 'Saját Szoba (Lakás)',
    subtitle: 'Éjszakai menedék, utcai lámpafény és a puha ágy — alapértelmezett checkpoint',
    recommendedLevels: 'Biztonságos Zóna',
    ambientTheme: 'panel',
    // Pixel-aligned with panel_bedroom_clean_1798152240670.jpg (1376x768, 16x11):
    // Exact angled walls, bed footboard, and nightstand bounds are enforced by ROOM_FLOOR_POLY in OverworldMap.tsx
    // Row 8: Bed-side heal checkpoint H at (7,8), open floor (8..13,8), right door E at (14,8)
    // Row 9: Rug in front of bed (2..9,9) and open parquet (10..15,9)
    // Row 10: Foreground rug & parquet (1..15,10), bathroom portal D at (12,10) centered under the right window pane
    grid: [
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '#######H......E#',
      '#...............',
      '#...........D...'
    ],
    portals: [
      {
        direction: 'south',
        targetZone: 'bathroom',
        targetX: 10,
        targetY: 9,
        label: 'Belépés a fürdőszobába (Tükör)'
      },
      {
        direction: 'east',
        targetZone: 'panel',
        targetX: 2,
        targetY: 8,
        label: 'Kilépés a 4. emeleti folyosóra'
      }
    ],
    wildTable: [],
    npcs: []
  },

  bathroom: {
    id: 'bathroom',
    name: 'Fürdőszoba (Tükör)',
    subtitle: 'Nézz a tükörbe és változtasd meg a nevedet vagy a megjelenésedet bármikor',
    recommendedLevels: 'Biztonságos Zóna',
    ambientTheme: 'panel',
    // Pixel-aligned with panel_bathroom_wc_1798197375439.jpg (1376x768, 16x11):
    // Exact angled side walls, tub/back baseboard, and right-wall toilet/brush are enforced by BATHROOM_FLOOR_POLY in OverworldMap.tsx
    // Row 9: green tiled floor & bathmat (2..10,9), doorway E back to room at (11,9), right floor (12..13,9)
    // Row 10: foreground diamond-tiled floor (1..14,10)
    grid: [
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '#..........E...#',
      '................'
    ],
    portals: [
      {
        direction: 'east',
        targetZone: 'room',
        targetX: 12,
        targetY: 9,
        label: 'Vissza a szobába'
      }
    ],
    wildTable: [],
    npcs: []
  },

  panel: {
    id: 'panel',
    name: 'Panelház · 4. Emelet (Folyosó)',
    subtitle: 'Ablaktalan panelfolyosó: lakásod balra, postaládák, lift és lefelé vezető lépcsőház jobbra',
    recommendedLevels: 'Lv. 2 (Bevezető)',
    ambientTheme: 'panel',
    // Seamless 27x11 side-scrolling corridor (2296x768, panel_f4_panorama_hd2d):
    // West: hero door A (1,8), radiator & notice board (3-5), neighbor door / Laci (7,8), mailboxes & fire-hose (9-13)
    // East: pillar (14), elevator (16-19), fuse cabinet & notice board & radiator (20-23), stairwell E to f3 (25,8)
    grid: [
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '#A.......................E#',
      '#.........................#',
      '#.........................#'
    ],
    portals: [
      {
        direction: 'west',
        targetZone: 'room',
        targetX: 13,
        targetY: 8,
        label: 'Vissza a saját szobádba (Ágy)'
      },
      {
        direction: 'east',
        targetZone: 'panel_f3',
        targetX: 2,
        targetY: 8,
        label: 'Lépcsőn le a 3. emeletre'
      }
    ],
    wildTable: [
      { speciesId: 'repontos_robi', weight: 50, minLv: 2, maxLv: 2 },
      { speciesId: 'szotyis_sanyi', weight: 30, minLv: 2, maxLv: 2 },
      { speciesId: 'toltottcigis_toni', weight: 20, minLv: 2, maxLv: 2 }
    ],
    npcs: [
      {
        id: 'panel_laci',
        name: 'Lépcsőházi Laci',
        role: 'Szomszéd · Alapok',
        x: 7,
        y: 8,
        spriteVariant: 'villager',
        dialogue: [
          '„Szervusz, szomszéd! A lift sajnos fent nem jár — menj le a jobb oldali lépcsőn a harmadikra!”',
          '„Bőven van hely a folyosón: szabadon kikerülheted a kupacokat, vagy átvághatsz közöttük új Csövimonokért!”',
          '„Fogadd el ezt a 2 Marék Aprópénzt! Harcban előbb gyengítsd le őket, aztán válaszd a Csali menüt a befogáshoz!”'
        ],
        givesGiftItem: {
          itemId: 'apropenz',
          count: 2,
          flagId: 'gift_panel_laci'
        }
      }
    ]
  },

  panel_f3: {
    id: 'panel_f3',
    name: 'Panelház · 3. Emelet (Lépcsőház)',
    subtitle: 'Lépcső fel a 4. emeletre balra, Csepel bicikli a tejüveg ablaknál, lift és lépcső le jobbra',
    recommendedLevels: 'Lv. 2–3 (1. Párbaj)',
    ambientTheme: 'panel',
    // Seamless 27x11 side-scrolling corridor (2307x768, panel_f3_panorama_new.jpg):
    // West: UP stairwell A (1,8), radiator & notice board (3-5), door #13 (6-8), frosted window & Csepel bike (9-13)
    // Center: III.EM. pillar / Bódult Béla (14,8)
    // East: elevator (16-19), electrical box, broom, radiator & fire hose (20-23), DOWN stairwell E to f2 (25,8)
    grid: [
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '#A.......................E#',
      '#.........................#',
      '#.........................#'
    ],
    portals: [
      {
        direction: 'west',
        targetZone: 'panel',
        targetX: 24,
        targetY: 8,
        label: 'Fel a 4. emeletre'
      },
      {
        direction: 'east',
        targetZone: 'panel_lift',
        targetX: 2,
        targetY: 8,
        label: 'Le a 2. emeleti lifttérbe'
      }
    ],
    wildTable: [
      { speciesId: 'repontos_robi', weight: 40, minLv: 2, maxLv: 3 },
      { speciesId: 'toltottcigis_toni', weight: 35, minLv: 2, maxLv: 3 },
      { speciesId: 'szotyis_sanyi', weight: 25, minLv: 2, maxLv: 3 }
    ],
    npcs: [
      {
        id: 'panel_bela',
        name: 'Bódult Béla',
        role: 'Betévedt · 1. Gyakorló Párbaj',
        x: 14,
        y: 8,
        spriteVariant: 'villager',
        dialogue: [
          '„Hé, te vagy a negyedikről?! Itt a jobb oldali lépcsőn tudsz lemenni a másodikra — de előbb játsszunk le egy párbajt a lámpa fényében!”',
          '„Itt megtanulod a támadást, a PP-t, a típus-előnyöket és a Forint zsákmányolást. Mutasd, mit tud az új társad!”'
        ],
        trainerTeam: [{ speciesId: 'repontos_robi', level: 2 }],
        rewardForint: 350
      }
    ]
  },

  panel_lift: {
    id: 'panel_lift',
    name: 'Panelház · 2. Emelet (Lifttér)',
    subtitle: 'Balra a 3. emeleti lépcső, középen őrzött lift — jobbra deszkával eltorlaszolt lépcsőház',
    recommendedLevels: 'Lv. 2–3 (2. Párbaj)',
    ambientTheme: 'panel',
    // Seamless 27x11 side-scrolling corridor (2307x768, panel_f2_panorama_new.jpg):
    // West: UP stairwell A (1,8), radiator & notice board (3-5), door #9 (6-8), plant shelf + crates (11-13)
    // Center: II.EM. pillar / Kíváncsi Jani (14,8)
    // East: elevator / Őrmester Pista (17,8), warning electrical box & stacked crates (20-23), barricaded right stairs (24-26 blocked)
    grid: [
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '#A......................###',
      '#........................##',
      '#.........................#'
    ],
    portals: [
      {
        direction: 'west',
        targetZone: 'panel_f3',
        targetX: 24,
        targetY: 8,
        label: 'Fel a 3. emeleti lépcsőházba'
      },
      {
        direction: 'east',
        targetZone: 'panel_lobby',
        targetX: 17,
        targetY: 8,
        label: 'Lifttel le a földszintre'
      }
    ],
    wildTable: [
      { speciesId: 'toltottcigis_toni', weight: 40, minLv: 2, maxLv: 3 },
      { speciesId: 'repontos_robi', weight: 35, minLv: 2, maxLv: 3 },
      { speciesId: 'szotyis_sanyi', weight: 25, minLv: 2, maxLv: 3 }
    ],
    npcs: [
      {
        id: 'panel_jani',
        name: 'Kíváncsi Jani',
        role: 'Lifttér · Befogási Tipp',
        x: 14,
        y: 8,
        spriteVariant: 'prof',
        dialogue: [
          '„Szerencse, hogy itt a lift! A jobb oldali lépcsőt deszkákkal és ládákkal eltorlaszolták.”',
          '„Minél kevesebb a vad csöves HP-ja, annál nagyobb eséllyel áll melléd egy Aprópénzért vagy Töltött Cigiért. Ha ★ Csillogó (Shiny) egyedet látsz, ne engedd el!”',
          '„Tessék, itt van még 2 szál Töltött Cigi! Ha már lent jársz a földszinten, nézd meg a faliújság alatti furcsa cédulát is...”'
        ],
        givesGiftItem: {
          itemId: 'toltott_cigi',
          count: 2,
          flagId: 'gift_panel_jani'
        }
      },
      {
        id: 'panel_pista',
        name: 'Őrmester Pista',
        role: 'Liftőr · 2. Gyakorló Párbaj',
        x: 17,
        y: 8,
        spriteVariant: 'inspector',
        dialogue: [
          '„Állj meg! A lépcsőt eltorlaszoltuk, a lift kulcsát pedig nálam zártam le — amíg nem győzöl le, senki nem megy sehova!”',
          '„...De őszintén szólva én sem értem, mit keresünk itt ennyien. Valami furcsa sípszót hallottunk a Blaha felől, meg olcsó bor szagát, és idehúzott minket a lábunk!”'
        ],
        trainerTeam: [
          { speciesId: 'toltottcigis_toni', level: 3 },
          { speciesId: 'szotyis_sanyi', level: 3 }
        ],
        rewardForint: 550
      }
    ]
  },

  panel_lobby: {
    id: 'panel_lobby',
    name: 'Panelház · Földszint (Kapualj)',
    subtitle: 'Eldeszkázott lépcsőház balra, postaládák, termoszos asztal, lift és kijárat az udvarra',
    recommendedLevels: 'Lv. 2–3 (Kijárat)',
    ambientTheme: 'panel',
    // Seamless 27x11 side-scrolling corridor (2307x768, panel_lobby_panorama_new.jpg):
    // West: barricaded UP stairwell (0-2), radiator & notice board (3-5), steel mailboxes (6-8)
    // Center: wooden concierge desk with steaming thermos H (12,8), FSZT. pillar (14)
    // East: elevator (16-19), electrical box & flyer bin & plant (20-24), open street entrance door E to panel_courtyard (25,8)
    grid: [
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###.........H............E#',
      '##........................#',
      '#.........................#'
    ],
    portals: [
      {
        direction: 'east',
        targetZone: 'panel_courtyard',
        targetX: 12,
        targetY: 8,
        label: 'Kilépés a panel előtti térre'
      }
    ],
    wildTable: [
      { speciesId: 'repontos_robi', weight: 40, minLv: 2, maxLv: 3 },
      { speciesId: 'toltottcigis_toni', weight: 35, minLv: 2, maxLv: 3 },
      { speciesId: 'szotyis_sanyi', weight: 25, minLv: 2, maxLv: 3 }
    ],
    npcs: [
      {
        id: 'panel_clue_note',
        name: 'Gyűrött Szórólap & Síp',
        role: 'Gyanús Nyom · Kapualj',
        x: 7,
        y: 8,
        spriteVariant: 'clue_note',
        dialogue: [
          'A postaládák alá egy ázott, ismeretlen pecsétes cédula szorult: „Szállítsd őket a Blaha alá még ma éjjel. A síp és az édes csalétek mindent elintéz. — K.”',
          'Mellette egy rozsdamentes, furcsa síp hever és egy bontatlan Koccintós palack...',
          'Valaki tudatosan ide csalta a csöveseket a környékre! Gyógyulj meg a meleg termoszasztalnál [GYÓGY], majd lépj ki a nyitott ajtón a panel előtti térre!'
        ],
        givesGiftItem: {
          itemId: 'koccintos',
          count: 1,
          flagId: 'gift_panel_clue'
        }
      }
    ]
  },

  panel_courtyard: {
    id: 'panel_courtyard',
    name: 'Panelház Előtti Tér',
    subtitle: 'Kapualj, járdák a tárolóhoz és parkolóhoz, lent a játszótér és galambbanda',
    recommendedLevels: 'Lv. 2–4',
    ambientTheme: 'urban',
    // Seamless 27x11 side-scrolling courtyard (2307x768, panel_courtyard_wide.jpg):
    // Rows 0-6: compact panelház #12 facade framed by open left corner passage (cols 0-3) & right barred iron fence (cols 22-26)
    // Row 7: open left corner alley AAAA (0-3,7) -> panel_storage, doorway NN (12-13,7) -> panel_lobby, barred fence # (22-26,7)
    // Rows 8-9: open cracked square concrete slab plaza with west exit A (0) -> panel_storage & east exit E (26) -> panel_parking
    // Row 10: foreground pointed iron fence blocking left (0-11) & right (14-26), central open gate DD (12-13) -> panel_playground
    grid: [
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      'AAAA########NN#############',
      'A.........................E',
      'A.........................E',
      '############DD#############'
    ],
    portals: [
      {
        direction: 'north',
        targetZone: 'panel_lobby',
        targetX: 24,
        targetY: 8,
        label: 'Vissza a földszinti kapualjba'
      },
      {
        direction: 'west',
        targetZone: 'panel_storage',
        targetX: 24,
        targetY: 9,
        label: 'Balra: Szemetes- és értéktároló'
      },
      {
        direction: 'east',
        targetZone: 'panel_parking',
        targetX: 2,
        targetY: 9,
        label: 'Jobbra: Lakótelepi parkoló'
      },
      {
        direction: 'south',
        targetZone: 'panel_playground',
        targetX: 13,
        targetY: 6,
        label: 'Lefele: Panel előtti játszótér'
      }
    ],
    wildTable: [
      { speciesId: 'repontos_robi', weight: 38, minLv: 2, maxLv: 3 },
      { speciesId: 'toltottcigis_toni', weight: 32, minLv: 2, maxLv: 4 },
      { speciesId: 'szotyis_sanyi', weight: 20, minLv: 2, maxLv: 3 },
      { speciesId: 'harmonikas_huba', weight: 10, minLv: 3, maxLv: 4 }
    ],
    npcs: [
      {
        id: 'courtyard_pigeon_1',
        name: 'Szotyifaló Béla',
        role: 'Törzsvendég · Pad előtt',
        x: 9,
        y: 8,
        spriteVariant: 'pigeon',
        activeWindows: [{ startHour: 6, endHour: 12 }],
        dialogue: [
          '„Gúú-gúú! Mi van, haver, csak nem száraz kiflicsücsök nélkül léptél ki a kapun?”',
          '„Itt ez a pad a mi teraszunk: reggel szotyi, délben morzsa, este meg figyeljük, ki dob ki üres sörösdobozt.”'
        ]
      },
      {
        id: 'courtyard_pigeon_2',
        name: 'Közös Képviselő Galamb',
        role: 'Főellenőr · Betonlapok',
        x: 3,
        y: 9,
        spriteVariant: 'pigeon',
        activeWindows: [{ startHour: 10, endHour: 16 }],
        dialogue: [
          '„A bal oldali tárolót lakatra vágták, a jobb oldali parkolóban meg mindenki két helyen áll!”',
          '„De nyugi, a ház előtti rendet én tartom fenn — némi napraforgómag ellenében.”'
        ]
      },
      {
        id: 'courtyard_pigeon_3',
        name: 'RePont-figyelő Pisti',
        role: 'Szelektáló · Kuka mellett',
        x: 18,
        y: 8,
        spriteVariant: 'pigeon',
        activeWindows: [{ startHour: 14, endHour: 21 }],
        dialogue: [
          '„Gúú! A zöld konténer mellé letették az egész tévégyűjteményt meg a visszaváltós zsákot.”',
          '„Ha nem figyelsz, egy perc múlva már a parkolóba görög a flakon!”'
        ]
      },
      {
        id: 'courtyard_pigeon_4',
        name: 'Bójás Pipi',
        role: 'Útfelügyelő · Kátyú',
        x: 15,
        y: 9,
        spriteVariant: 'pigeon',
        activeWindows: [{ startHour: 19, endHour: 5 }],
        dialogue: [
          '„Már három éve ez a sárga bója jelzi a kátyút. Hivatalosan ideiglenes.”',
          '„Ha továbbmész lefele, a játszótéren keresztül kijutsz a Blahára!”'
        ]
      },
      {
        id: 'courtyard_jogger_attila',
        name: 'Gyúrós Attila',
        role: 'Magyar Edző · Reggeli kardió',
        x: 6,
        y: 8,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 6, endHour: 11 }],
        dialogue: [
          '„Tesó, a láb-nap az egy mítosz, az igazából csak a liftről szól!”',
          '„Reggel hatkor már lemegy két csirkemell-turmix, aztán jöhet a fekvenyomás a szárítókötélen.”',
          '„Ha nem nézed a vádlit, eskü olyan vagyok, mint egy kigyúrt panelház.”'
        ]
      },
      {
        id: 'courtyard_dog_gizi',
        name: 'Csivavás Gizi néni',
        role: 'VIP Kutyasétáltató · Térköz',
        x: 16,
        y: 8,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 10, endHour: 16 }],
        dialogue: [
          '„Ne merj ránézni Csipetkére, még a végén megsértődik és leharapja a bokádat!”',
          '„A négyesből valaki megint hagyma-szagot engedett a lépcsőházba, majd a közös képviselőnél felel érte.”',
          '„És igen, ez valódi műleopárd mellény, nem a kínai piacról — jó, ott vettem, de akciós volt.”'
        ]
      },
      {
        id: 'courtyard_night_karcsi',
        name: 'Későesti Karcsi',
        role: 'Kocsma-hazatérő · Éjszakai őrjárat',
        x: 7,
        y: 9,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 21, endHour: 5 }],
        dialogue: [
          '„Pszt, csendben… az asszony azt hiszi, csak lementem egy sötét kenyérért az éjjelnappaliba.”',
          '„Ez a gyros már a harmadik lépcsőfordulóban is melegen fogja tartani a lelkemet!”',
          '„A lépcsőházak éjjel élnek igazán — különösen akkor, ha a lift is elromlik.”'
        ]
      }
    ]
  },
  panel_storage: {
    id: 'panel_storage',
    name: 'Szemetes- és Értéktároló',
    subtitle: 'Vaskos lakattal lezárt rácsos ajtó, gumiabroncsok és elfeledett biciklik',
    recommendedLevels: 'Lv. 2–3',
    ambientTheme: 'urban',
    // Seamless 27x11 side-scrolling annex (2307x768, panel_storage_wide.jpg):
    // Left wall closed, heavy locked wire-mesh storage gate centered at col 12,
    // open sidewalk exit E (26,8-9) returning to panel_courtyard
    grid: [
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '############.#########N####',
      '##........................E',
      '##........................E',
      '##.......................##'
    ],
    portals: [
      {
        direction: 'east',
        targetZone: 'panel_courtyard',
        targetX: 1,
        targetY: 9,
        label: 'Vissza a panel előtti térre'
      },
      {
        direction: 'north',
        targetZone: 'panel_zugkocsma',
        targetX: 2,
        targetY: 9,
        label: 'Lemész a zugkocsmába'
      }
    ],
    wildTable: [
      { speciesId: 'repontos_robi', weight: 45, minLv: 2, maxLv: 3 },
      { speciesId: 'szotyis_sanyi', weight: 35, minLv: 2, maxLv: 3 },
      { speciesId: 'toltottcigis_toni', weight: 20, minLv: 2, maxLv: 4 }
    ],
    npcs: [
      {
        id: 'storage_locked_gate',
        name: 'Lezárt Tárolókapu',
        role: 'Szemetes & Értéktároló · Zárva',
        x: 12,
        y: 7,
        spriteVariant: 'clue_note',
        dialogue: [
          'Egy rozsdás, láncra vert hatalmas rézlakat fityeg a dróthálós ajtón. Hiába rángatod, meg se moccan!',
          'A rácson egy kifakult cetli virít: „KULCS A KÖZÖS KÉPVISELŐNÉL! (Csak páratlan csütörtökön 14:00–14:15 között.)”',
          'Mögötte homályosan látszik néhány kukásedény, dobozkupac és egy ősi, poros bicikli — most ide biztosan nem jutsz be.'
        ]
      },
      {
        id: 'storage_pigeon_1',
        name: 'Bagós Pisti-Galamb',
        role: 'Csikkfigyelő · Hamutartó mellett',
        x: 19,
        y: 8,
        spriteVariant: 'pigeon',
        activeWindows: [{ startHour: 20, endHour: 6 }],
        dialogue: [
          '„Gúú! Szerintem a szelektív zsák aljában hagytak valami csillogót — nézz bele nyugodtan!”',
          '„A lakatos rácsra ne is várj: a közös képviselő utoljára 2016-ban találta meg a saját kulcscsomóját.”'
        ]
      },
      {
        id: 'storage_lomizo_ferko',
        name: 'Lomizós Ferkó',
        role: 'Kincskereső · Lomtalanítási szakértő',
        x: 7,
        y: 8,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 13, endHour: 20 }],
        dialogue: [
          '„Nézd ezt a retró asztali lámpát! Csak a kapcsolója hiányzik, a vezetéke meg kicsit szikrázik — szinte új!”',
          '„Ami az egyik panelben szemét, az a másikban egy fél berendezett nappali!”',
          '„Ha találsz egy jó Videoton tévét törött képernyővel, szóljál, Ferkó átveszi.”'
        ]
      }
    ]
  },
  panel_parking: {
    id: 'panel_parking',
    name: 'Lakótelepi Parkoló',
    subtitle: 'Udvari vaskerítés balra, út fel a garázsközbe, Lada, Golf, furgon és trafik',
    recommendedLevels: 'Lv. 2–4',
    ambientTheme: 'urban',
    // 27x11 wide scrolling panorama (2307x768, panel_parking_wide_new.jpg):
    // Left (cols 0-4): panelház #12 corner & barred iron courtyard fence returning west A (0,8-9) -> panel_courtyard
    // Left-mid (cols 5-7): open asphalt road leading UP/NORTH to panel_garages (NNN at row 6)
    // Mid-right (cols 8-20): rusty Lada, P sign, green Golf, white van, bollard, tires & REpont kiosk gap
    // Right (cols 22-26): Nemzeti Dohánybolt doorway E (25,8 & 26,8) -> panel_trafik
    grid: [
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '#####NNN###################',
      '#####...###################',
      'A........................EE',
      'A..........................',
      '##.......................##'
    ],
    portals: [
      {
        direction: 'west',
        targetZone: 'panel_courtyard',
        targetX: 25,
        targetY: 9,
        label: 'Vissza a panel előtti térre'
      },
      {
        direction: 'north',
        targetZone: 'panel_garages',
        targetX: 8,
        targetY: 9,
        label: 'Fel: Garázssor (kétoldali köz)'
      },
      {
        direction: 'east',
        targetZone: 'panel_trafik',
        targetX: 2,
        targetY: 9,
        label: 'Belépés a Nemzeti Dohányboltba'
      }
    ],
    wildTable: [
      { speciesId: 'toltottcigis_toni', weight: 38, minLv: 2, maxLv: 4 },
      { speciesId: 'repontos_robi', weight: 35, minLv: 2, maxLv: 3 },
      { speciesId: 'harmonikas_huba', weight: 17, minLv: 3, maxLv: 4 },
      { speciesId: 'szotyis_sanyi', weight: 10, minLv: 2, maxLv: 3 }
    ],
    npcs: [
      {
        id: 'parking_pigeon_1',
        name: 'Parkolóőr Laci-Galamb',
        role: 'Térfelügyelő · Foglalt hely',
        x: 15,
        y: 9,
        spriteVariant: 'pigeon',
        activeWindows: [{ startHour: 6, endHour: 14 }],
        dialogue: [
          '„Gúú! Látod azt a zöld kocsit a ‘Foglalt hely’ tábla mögött? Reggel óta ferdén áll.”',
          '„A garázsokat most fent találod — csak kövesd az utat felfele a GARÁZSOK tábla mellett!”'
        ]
      },
      {
        id: 'parking_mechanic_joci',
        name: 'Bütykölős Joci bá',
        role: 'Lada-suttogó · Parkoló',
        x: 11,
        y: 8,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 7, endHour: 15 }],
        dialogue: [
          '„Csáó fiatal! Ez a sárga-szürke csoda ’82-es, az alváza már főként hitből és bitumenből áll!”',
          '„Ha a garázsokat keresed, menj fel a bal-közép úton a GARÁZSOK tábla mellett — a négyes ajtót megint nyitva hagyták!”',
          '„Nesze, fogadd el ezt a kis aprót, vegyél valami hideget a trafikban, ne nézegesd éhesen a rozsdát!”'
        ],
        givesGiftItem: {
          itemId: 'apropenz',
          count: 2,
          flagId: 'gift_parking_joci'
        }
      },
      {
        id: 'parking_pigeon_2',
        name: 'Furgonos Feri-Galamb',
        role: 'Törzsvendég · Fehér furgon',
        x: 19,
        y: 9,
        spriteVariant: 'pigeon',
        activeWindows: [{ startHour: 16, endHour: 4 }],
        dialogue: [
          '„Gúú… suttogva mondom: a fehér furgon lökhárítóján néha megjelenik egy meleg lángos!”',
          '„Én nem nyúlnék hozzá csőrrel, de te úgyis mindent megkóstolsz…”'
        ]
      }
    ]
  },
  panel_garages: {
    id: 'panel_garages',
    name: 'Garázssor',
    subtitle: 'Kétoldali garázs köz felfele, nyitott 4-es ajtó és olajtócsa',
    recommendedLevels: 'Lv. 2–4',
    ambientTheme: 'urban',
    // 16x11 static 1-point perspective alley (1376x768, panel_garages_alley_1376.jpg):
    // Central road flanked on BOTH left and right by receding garage rows up to the back chain-link fence.
    // Row 10: foreground sidewalk with centered south exit DDDDDD (cols 5-10) -> panel_parking (6,8).
    grid: [
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '######....######',
      '#####......E####',
      '####........####',
      '##............##',
      '#....DDDDDD....#'
    ],
    portals: [
      {
        direction: 'south',
        targetZone: 'panel_parking',
        targetX: 6,
        targetY: 8,
        label: 'Le: Vissza a parkolóba'
      },
      {
        direction: 'east',
        targetZone: 'panel_garage4',
        targetX: 2,
        targetY: 9,
        label: 'Belépés: Éjszakai Zacis (4-es garázs)'
      }
    ],
    wildTable: [
      { speciesId: 'toltottcigis_toni', weight: 32, minLv: 2, maxLv: 4 },
      { speciesId: 'repontos_robi', weight: 30, minLv: 2, maxLv: 3 },
      { speciesId: 'harmonikas_huba', weight: 20, minLv: 3, maxLv: 4 },
      { speciesId: 'szotyis_sanyi', weight: 18, minLv: 2, maxLv: 3 }
    ],
    npcs: [
      {
        id: 'parking_taxi_sanyi',
        name: 'Taxis Sanyi',
        role: 'Éjszakai fuvaros · Garázsköz',
        x: 6,
        y: 8,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 16, endHour: 23 }],
        dialogue: [
          '„Blahára viszlek? Ott most akkora a dugó, hogy már az óra is sóhajtozik.”',
          '„Tíz éve nem változott a tarifa… csak a szorzóm, he-he.”',
          '„Ha látod Joci bát lent a parkolóban, mondd meg neki, hogy a műszerfalamon megint kigyulladt az a karácsonyfa.”'
        ]
      },
      {
        id: 'garages_pigeon_1',
        name: 'Aknás Árpi-Galamb',
        role: 'Őrszem · Nyitott 4-es garázs',
        x: 10,
        y: 8,
        spriteVariant: 'pigeon',
        activeWindows: [{ startHour: 6, endHour: 22 }],
        dialogue: [
          '„Gúú! A jobb oldali négyes garázs nappal le van lakatolva, de éjjel (22:00–05:00) kinyit a zacis!”',
          '„Gyula mindent megvesz áron alul — ha bent maradsz reggel ötkor, kirak az ajtó elé!”'
        ]
      }
    ]
  },
  panel_garage4: {
    id: 'panel_garage4',
    name: '4-es Garázs · Éjszakai Zacis',
    subtitle: 'Csak éjjel nyitva (22:00–05:00) · Gyula mindent megvesz áron alul',
    recommendedLevels: 'Zacis',
    ambientTheme: 'panel',
    // 16x11 interior (1376x768, garage4_popculture_bg_1798437463660.jpg):
    // Left open metal garage door A (0,8-9) returning to panel_garages (11,8);
    // Pawn counter sits on the right (cols 9-12), with live animated dealer Gyula behind it.
    grid: [
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      'A.......########',
      'A........#######',
      '#........#######'
    ],
    portals: [
      {
        direction: 'west',
        targetZone: 'panel_garages',
        targetX: 11,
        targetY: 8,
        label: 'Vissza a garázsközbe'
      }
    ],
    wildTable: [],
    npcs: [
      {
        id: 'garage4_pawnkeeper',
        name: 'Zacis Gyula',
        role: 'Éjszakai felvásárló · 4-es garázs',
        x: 10.35,
        y: 8.02,
        spriteVariant: 'shopkeeper',
        opensPawnShop: true,
        dialogue: [
          '„*köhög* Pszt, tesó! Nem kérdezem honnan van — bármit átveszek kp-ban, csak áron alul.”',
          '„Csukd be gyorsan vagy gyere beljebb, hadd maradjon bent a füst… ötkor meg húzom a rolót!”'
        ]
      }
    ]
  },
  panel_zugkocsma: {
    id: 'panel_zugkocsma',
    name: 'Pincei Zugkocsma',
    subtitle: 'Cigifüst, zenegép és csapolt fröccs · Nyitva: 05:00–10:00, 14:00–24:00',
    recommendedLevels: 'Kocsma',
    ambientTheme: 'panel',
    // 16x11 basement interior (1376x768, zugkocsma_interior_1798446203958.jpg):
    // Steep concrete cellar stairs on the left exit A (1,8-9) back up to panel_storage (22,8);
    // Walkable concrete floor across cols 2..9 (rows 8..10) in front of the jukebox, tattooed table & punk table,
    // plus open corridor along row 8 (cols 10..11) leading right up to the wooden bar counter & bartender.
    grid: [
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '#A..........####',
      '#A........######',
      '##........######'
    ],
    portals: [
      {
        direction: 'west',
        targetZone: 'panel_storage',
        targetX: 22,
        targetY: 8,
        label: 'Fel a tároló elé'
      }
    ],
    wildTable: [],
    npcs: [
      {
        id: 'pub_bartender',
        name: 'Bajszos Béci',
        role: 'Csapos · Pincei Zugkocsma',
        x: 13.34,
        y: 7.38,
        posture: 'standing',
        spriteVariant: 'shopkeeper',
        paidHeal: {
          cost: 300,
          label: 'Gyógyítás (Fröccs-kör)',
          healText: '„Egészségedre, öregem! Egy jó fröccs, sör meg két ropi — az egész csapat talpra állt!”'
        },
        dialogue: [
          '„Szervusz, öregem! Fröccs, sör vagy kis feles? Hitel nincs — oda van írva háromszor is!”',
          '„Reggel öttől tízig toljuk, aztán négy óra pihenés, kettőtől éjfélig megint ég a lámpa. Egy kör 300 Ft, és mindannyian helyrejöttök!”'
        ]
      },
      {
        id: 'pub_tattoo',
        name: 'Aranyláncos Sanyi',
        role: 'Kártyás törzsvendég',
        x: 4.86,
        y: 7.56,
        posture: 'seated',
        seatFacing: 'right',
        seatScale: 0.90,
        spriteVariant: 'villager',
        dialogue: [
          '„Ne lesd a lapjaimat, tesó! Ha nem akarsz bajt, maradj a pultnál és igyál egy sört.”',
          '„Évek óta itt kártyázunk minden délután, a zöld ajtó meg mindig csak akkor nyílik, ha meg kell.”'
        ]
      },
      {
        id: 'pub_tattoo2',
        name: 'Pecsétgyűrűs Robi',
        role: 'Kártyás törzsvendég · Bal asztal',
        x: 7.22,
        y: 7.58,
        posture: 'seated',
        seatFacing: 'left',
        seatScale: 0.90,
        spriteVariant: 'villager',
        dialogue: [
          '„Adjál már egy lapot, Sanyi, ma már a harmadik söröm fogy el, amíg kevered!”',
          '„Itt a pincében senki nem kérdezi, honnan jöttél — csak az számít, ki fizeti a következő kört.”'
        ]
      },
      {
        id: 'pub_punk',
        name: 'Tarajos Gabi',
        role: 'Tarháló punk · Középső asztal',
        x: 8.24,
        y: 7.31,
        posture: 'seated',
        seatFacing: 'right',
        seatScale: 0.92,
        spriteVariant: 'villager',
        dialogue: [
          '„Csá, haver! Nincs egy cigid vagy egy százasod a zenegépre? Nyomni kéne egy Omegát!”',
          '„Egész nap itt ülünk, mert itt olcsóbb a fűtés, mint az albérletben.”'
        ]
      },
      {
        id: 'pub_punk2',
        name: 'Kék Tarajú Dani',
        role: 'Zenegép-szakértő',
        x: 10.26,
        y: 7.31,
        posture: 'seated',
        seatFacing: 'left',
        seatScale: 0.92,
        spriteVariant: 'villager',
        dialogue: [
          '„Háromszáz forint ment már a gépbe ma, mégis mindig ugyanazt a számot adja be!”',
          '„Ha felébred a csapos délután kettőkor, akkor lehet megint kérni a legolcsóbb fröccsöt.”'
        ]
      },
      {
        id: 'pub_brawler',
        name: 'Foghíjas Bandi',
        role: 'Hangos törzsvendég · Jobb asztal',
        x: 9.75,
        y: 9.88,
        posture: 'seated',
        seatFacing: 'right',
        seatScale: 0.96,
        spriteVariant: 'villager',
        dialogue: [
          '„*hahotázik* Egészségedre, öcsém! Három fogam maradt, de a sörön úgysem kell rágni!”',
          '„Ilyen jó kis hely sehol nincs a városban — nézd meg azokat a szép retró naptárakat a falon!”'
        ]
      }
    ]
  },
  panel_trafik: {
    id: 'panel_trafik',
    name: 'Nemzeti Dohánybolt',
    subtitle: 'Kaparsz egy sorsjegyet, vagy hozol csukát a Blahára? · 18+',
    recommendedLevels: 'Bolt',
    ambientTheme: 'panel',
    // 16x11 interior (1376x768, panel_trafik_interior_1798208803874.jpg):
    // Left glass door A (0,8-9) returning to panel_parking (24,8);
    // Checkout counter spans cols 3-11 (row 7 wall), right beverage cooler fridge cols 13-15
    grid: [
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      '################',
      'A............###',
      'A.............##',
      '##............##'
    ],
    portals: [
      {
        direction: 'west',
        targetZone: 'panel_parking',
        targetX: 24,
        targetY: 8,
        label: 'Vissza a parkolóba'
      }
    ],
    wildTable: [],
    npcs: [
      {
        id: 'trafik_shopkeeper',
        name: 'Trafikos Pityu',
        role: 'Eladó · Nemzeti Dohánybolt',
        x: 9,
        y: 7,
        spriteVariant: 'shopkeeper',
        opensShop: true,
        dialogue: [
          '„Csáó tesám! Megjött az áru, csak ne vedd észre a lejárati dátumot.”',
          '„Sorsjegy, kőbányai, szotyi vagy extra bogyó? Mutatom a készletet!”'
        ]
      }
    ]
  },
  panel_playground: {
    id: 'panel_playground',
    name: 'Panel Előtti Játszótér',
    subtitle: 'Rozsdás mászóka, félrecsúszott hinta, homokozó és kijárat a Blaha Lujza Térre',
    recommendedLevels: 'Lv. 2–4',
    ambientTheme: 'urban',
    // Seamless 27x11 side-scrolling playground (2307x768, panel_playground_wide.jpg):
    // Row 5: central fence gap NN (12-13,5) -> panel_courtyard (tucked deeper into gate to prevent accidental exits)
    // Rows 6-9: yard & concrete sidewalk (sub-tile solid collision for wall/fence, bushes, seesaw, climber, sandpit+ball, swing, bucket, bench, bin & lamp base in OverworldMap)
    // Row 10: south exit D (2-24,10) -> blaha
    grid: [
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '###########################',
      '############NN#############',
      '##.......................##',
      '##.......................##',
      '##.......................##',
      '...........................',
      '##DDDDDDDDDDDDDDDDDDDDDDD##'
    ],
    portals: [
      {
        direction: 'north',
        targetZone: 'panel_courtyard',
        targetX: 12,
        targetY: 9,
        label: 'Vissza a panel előtti térre'
      },
      {
        direction: 'south',
        targetZone: 'blaha',
        targetX: 1,
        targetY: 6,
        label: 'Blaha Lujza Tér (a demo még nem tartalmazza)'
      }
    ],
    wildTable: [
      { speciesId: 'szotyis_sanyi', weight: 35, minLv: 2, maxLv: 3 },
      { speciesId: 'repontos_robi', weight: 32, minLv: 2, maxLv: 3 },
      { speciesId: 'toltottcigis_toni', weight: 23, minLv: 2, maxLv: 4 },
      { speciesId: 'harmonikas_huba', weight: 10, minLv: 3, maxLv: 4 }
    ],
    npcs: [
      {
        id: 'playground_pigeon_1',
        name: 'Homokozós Misi',
        role: 'Játszótéri őr · Homokozó',
        x: 10,
        y: 8,
        spriteVariant: 'pigeon',
        activeWindows: [{ startHour: 7, endHour: 13 }],
        dialogue: [
          '„Gúú! Ide lent még a hinta is úgy nyikorog, mint a hármas lépcsőház ajtaja.”',
          '„Menj nyugodtan tovább délre — ott már a Blaha Lujza Tér és a 4-6-os sínek várnak!”'
        ]
      },
      {
        id: 'playground_granny_marika',
        name: 'Marika néni',
        role: 'Ablakos Figyelő · Játszótéri pad',
        x: 18,
        y: 8,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 13, endHour: 19 }],
        dialogue: [
          '„Na végre valaki köszön is! A harmadikról pontosan látom ám, ki szemetel a bokor mellé.”',
          '„Bezzeg az én időmben ez a mászóka még ragyogott — most meg jó, ha a galambok rá mernek szállni.”',
          '„Olyan soványka vagy, aranyom! Tessék, egy sajtos-tejfölös lángos, edd meg, amíg el nem hűl!”'
        ],
        givesGiftItem: {
          itemId: 'langos',
          count: 1,
          flagId: 'gift_playground_marika'
        }
      },
      {
        id: 'playground_pigeon_2',
        name: 'Libikóka-mester Csőri',
        role: 'Fizikus · Libikóka',
        x: 6,
        y: 8,
        spriteVariant: 'pigeon',
        activeWindows: [{ startHour: 19, endHour: 5 }],
        dialogue: [
          '„Gúú! Három éve számolom a nyomatékot, de ez a libikóka még mindig ferde marad.”',
          '„Viszont a homokozóban meg a pad alatt néha nagyon értékes apróságok csillognak!”'
        ]
      },
      {
        id: 'playground_skater_dominik',
        name: 'Deszkás Dominik',
        role: 'Játszótéri krúzer · Pad mögött',
        x: 14,
        y: 8,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 15, endHour: 22 }],
        dialogue: [
          '„Ja, megy a kickflip… vagyis menne, ha nem állna ki minden második betonlap öt centit.”',
          '„A Marika néni mindig kiabál, hogy hangos a kerék, pedig ez egy csendes, rozsdás csapágy.”',
          '„Van egy cigid vagy egy húszasod energiaitalra? Oké, akkor semmi.”'
        ]
      }
    ]
  },

  blaha: {
    id: 'blaha',
    name: 'Blaha Lujza Tér & Aluljáró',
    subtitle: 'Felülnézetes pesti macskakő, 4-6-os sínek és alkonyati fények',
    recommendedLevels: 'Lv. 2–6',
    ambientTheme: 'urban',
    // Pixel-aligned with topdown_blaha_map_1798121213066.jpg (1376x768, 16x11):
    // Row 0: building roofs, awnings & park trees
    // Row 1: storefront facades blocked, arched tunnel doorway at (7,1) = North portal
    // Row 2: sidewalk in front of shops (H=4,2, S=6,2, R=10,2)
    // Row 3: side benches/fences, planter box (5,3), tram shelter & bench (9-10,3)
    // Rows 4-5: horizontal yellow tram tracks, East portal at (15,5)
    // Row 6: West return portal A at (0,6) -> panel_courtyard, planter boxes (4-5,6), open south cobblestone plaza
    // Rows 7-9: diagonal wrought-iron fences, park benches & bushes
    grid: [
      '################',
      '##..###N####.###',
      '##..H.S...R.G.##',
      '#...G#...##.G..#',
      'TTTTTTTTTTTTTTTT',
      'TTTTTTTTTTTTTTTE',
      'A..G##...G..G...',
      '##.G....G..G..##',
      '####.G...G...###',
      '####..G..G..####',
      '################'
    ],
    portals: [
      {
        direction: 'west',
        targetZone: 'panel_playground',
        targetX: 12,
        targetY: 9,
        label: 'Vissza a panel előtti játszótérre'
      },
      {
        direction: 'north',
        targetZone: 'hortobagy',
        targetX: 7,
        targetY: 8,
        label: 'Hortobágy felé'
      },
      {
        direction: 'east',
        targetZone: 'kobanya',
        targetX: 2,
        targetY: 6,
        label: 'Kőbánya-Alsó felé'
      }
    ],
    wildTable: [
      { speciesId: 'repontos_robi', weight: 30, minLv: 2, maxLv: 5 },
      { speciesId: 'toltottcigis_toni', weight: 28, minLv: 2, maxLv: 5 },
      { speciesId: 'harmonikas_huba', weight: 20, minLv: 3, maxLv: 5 },
      { speciesId: 'aluljaro_arpi', weight: 10, minLv: 3, maxLv: 5 },
      { speciesId: 'szotyis_sanyi', weight: 10, minLv: 3, maxLv: 5 },
      { speciesId: 'flakonos_feri', weight: 10, minLv: 3, maxLv: 5 },
      ...EXTENDED_WILD_TABLES.blaha
    ],
    npcs: [
      {
        id: 'prof_tibi',
        name: 'Professzor Tibi bácsi',
        role: 'Hungarikum-kutató',
        x: 3,
        y: 3,
        spriteVariant: 'prof',
        activeWindows: [{ startHour: 6, endHour: 14 }],
        dialogue: [
          'Üdv a Blahán, ifjú Csövimon-mester! A macskakövön mozgó apró szélörvényes és füstös csomópontokra lépve vad utcai legendák bukkannak fel.',
          'Gyengítsd le őket harcban, majd kínáld meg őket Marék Aprópénzzel, Házi Töltött Cigivel vagy minőségi nevesített alkohollal!',
          'Fogadd el tőlem útravalónak ezt a 3 szál Házi Töltött Cigit! És figyeld a ritka, eltérő színű ★ Csillogó (Shiny) egyedeket is!'
        ],
        givesGiftItem: {
          itemId: 'toltott_cigi',
          count: 3,
          flagId: 'gift_prof_tibi'
        }
      },
      {
        id: 'bkk_zsolti',
        name: 'BKK Ellenőr Zsolti',
        role: 'Karszalagos Párbajozó',
        x: 10,
        y: 6,
        spriteVariant: 'inspector',
        activeWindows: [{ startHour: 14, endHour: 22 }],
        dialogue: [
          'Jó napot, jegyeket, bérleteket, Csövimon-igazolványokat kérném felmutatni!',
          'Nincs lyukasztva a szakaszjegy?! Akkor bizony helyszíni párbaj következik!'
        ],
        trainerTeam: [
          { speciesId: 'kockasfulu_kalman', level: 4 },
          { speciesId: 'harmonikas_huba', level: 5 }
        ],
        rewardForint: 850
      },
      {
        id: 'lottozo_jolika',
        name: 'Sorsjegyes Jolika',
        role: 'Szerencse-szakértő',
        x: 6,
        y: 8,
        spriteVariant: 'villager',
        activeWindows: [{ startHour: 10, endHour: 18 }],
        dialogue: [
          'Hallottad már? Minden fajnak létezik egy ritka, teljesen más színű ★ Csillogó (Shiny) változata!',
          'Alapból is egész jó eséllyel (~8%) bukkanhat fel Shiny lény, de ha veszel a Trafikban egy Szerencsepatkó Sorsjegyet, 25%-ra ugrik az esély!'
        ]
      }
    ]
  },

  kobanya: {
    id: 'kobanya',
    name: 'Kőbánya-Alsó & Talponálló Udvar',
    subtitle: 'Téglafalas udvar, gőzölgő csatornarácsok és éjszakai lámpafény',
    recommendedLevels: 'Lv. 5–10 (+ Kriptid Lv. 15)',
    ambientTheme: 'industrial',
    // Pixel-aligned with topdown_kobanya_map_1798121215758.jpg (1376x768, 16x11):
    // Rows 0-3: corrugated roof, brick warehouse facade & upper walkway railing
    // Row 4: crates/barrels/spool/bar counter blocked, wooden ladder (4,4) = North portal, dark pub door (9,4)
    // Row 5: left barrels (0-1,5), pub tables (7-8,5 & 13-15,5), bar counter landmarks (S=10,5, H=11,5, R=12,5)
    // Row 6: West exit (0,6), wooden terrace railing (7-9,6 & 12-15,6) with real open entry at cols 10-11
    // Rows 7-9: courtyard floor, standalone barrel (7,7), left brick wall & barrels (1,9), right stairs (14-15,8-9)
    // Row 10: crates, barrels, rope coil & lower iron railing
    grid: [
      '################',
      '################',
      '################',
      '################',
      '####N####.######',
      '##..G..##.SHR###',
      'A..G...###..####',
      '#..G...#..G....#',
      '#.G...G....G..##',
      '##...G.....G..##',
      '################'
    ],
    portals: [
      {
        direction: 'west',
        targetZone: 'blaha',
        targetX: 13,
        targetY: 5,
        label: 'Vissza a Blahára'
      },
      {
        direction: 'north',
        targetZone: 'matra_balaton',
        targetX: 7,
        targetY: 9,
        label: 'Mátra & Tihany felé'
      }
    ],
    wildTable: [
      { speciesId: 'kobanyai_karesz', weight: 28, minLv: 5, maxLv: 8 },
      { speciesId: 'kockasfulu_kalman', weight: 24, minLv: 5, maxLv: 8 },
      { speciesId: 'bevasarlokocsis_bandi', weight: 20, minLv: 6, maxLv: 9 },
      { speciesId: 'toltottcigis_toni', weight: 15, minLv: 5, maxLv: 8 },
      { speciesId: 'repontos_robi', weight: 13, minLv: 5, maxLv: 8 },
      { speciesId: 'kobanyai_szopofantom', weight: 3, minLv: 14, maxLv: 16 },
      ...EXTENDED_WILD_TABLES.kobanya
    ],
    npcs: [
      {
        id: 'kozter_geza',
        name: 'Közterületes Géza',
        role: 'Szigorú Járőr',
        x: 6,
        y: 6,
        spriteVariant: 'inspector',
        activeWindows: [{ startHour: 18, endHour: 4 }],
        dialogue: [
          'Állj! Közterületen történő engedély nélküli Koccintós-fogyasztás gyanúja miatt intézkedem!',
          'Lássuk, mit tud a csapatod az én hivatali egységem ellen!'
        ],
        trainerTeam: [
          { speciesId: 'bevasarlokocsis_bandi', level: 7 },
          { speciesId: 'kobanyai_karesz', level: 8 }
        ],
        rewardForint: 1350
      },
      {
        id: 'shrine_szopofantom',
        name: 'Rozsdás Csepel Bicikli Oltár',
        role: 'Legendás Kriptid Helyszín',
        x: 14,
        y: 7,
        spriteVariant: 'cryptid_shrine',
        dialogue: [
          'A gőzölgő kőbányai udvar szélén egy magányos Csepel kerékpár csengője megszólal a félhomályban...',
          'Előlépett a városi legendák árnyéka: A KŐBÁNYAI SZOPÓFANTOM! Készítsd az Unicumot vagy a Tokaji Aszút!'
        ],
        cryptidEncounter: {
          speciesId: 'kobanyai_szopofantom',
          level: 15
        }
      }
    ]
  },

  hortobagy: {
    id: 'hortobagy',
    name: 'Hortobágyi Csárda Udvar & Rét',
    subtitle: 'Döngölt földút, aranyló pusztai fű és esti lámpás fénye',
    recommendedLevels: 'Lv. 8–13 (+ Kriptid Lv. 16)',
    ambientTheme: 'steppe',
    // Pixel-aligned with topdown_hortobagy_map_1798121216675.jpg (1376x768, 16x11):
    // Row 0: tall back wooden fence & thatched csárda roof
    // Row 1: left tree (0,1), bushes/vertical fence/cart/barrels/firewood/well (14,1), csárda door H (8,1)
    // Row 2: cobbled csárda courtyard separated from meadow by vertical fence (5,2), S=11,2, R=12,2
    // Row 3: picket fence, carts, lanterns & wood piles — real gateways ONLY at (8,3) & wooden arch (13,3)
    // Row 4: grass verge, bushes (5,4), lantern (10,4), bench/barrel (11-12,4)
    // Row 5: wide east-west dirt crossroads, East portal at (15,5)
    // Rows 6-9: pond water (W) bottom-left, boulder (6,6), lantern (9,7), bushes/right fence
    // Row 10: wooden bridge at (7-8,10) = South portal
    grid: [
      '################',
      '#...####H####.##',
      '##G..#....GSR..#',
      '##..####.####.##',
      '...G.#....###..#',
      '#..G.......G...E',
      '#.G...#...G.G..#',
      '#.WWWW...#G.G..#',
      '#.WWWWW..G.G...#',
      '#.WWWWW...#G..##',
      '#######DD#######'
    ],
    portals: [
      {
        direction: 'south',
        targetZone: 'blaha',
        targetX: 7,
        targetY: 2,
        label: 'Blaha Lujza Tér felé'
      },
      {
        direction: 'east',
        targetZone: 'matra_balaton',
        targetX: 2,
        targetY: 5,
        label: 'Mátra & Tihany felé'
      }
    ],
    wildTable: [
      { speciesId: 'bogracsos_bela', weight: 26, minLv: 8, maxLv: 11 },
      { speciesId: 'langoslovag_lajos', weight: 24, minLv: 8, maxLv: 12 },
      { speciesId: 'kurtoskalacsos_kelemen', weight: 22, minLv: 8, maxLv: 11 },
      { speciesId: 'pirosarany_pista', weight: 14, minLv: 9, maxLv: 12 },
      { speciesId: 'kannas_kazmer', weight: 11, minLv: 9, maxLv: 12 },
      { speciesId: 'rezfaszu_bagoly', weight: 3, minLv: 15, maxLv: 17 },
      ...EXTENDED_WILD_TABLES.hortobagy
    ],
    npcs: [
      {
        id: 'csardas_icuka',
        name: 'Csárdás Icuka néni',
        role: 'Bográcsbajnok',
        x: 9,
        y: 5,
        spriteVariant: 'shopkeeper',
        activeWindows: [{ startHour: 11, endHour: 21 }],
        dialogue: [
          'Kóstoltad már a hortobágyi dupla fokhagymás pacalt, aranyom?',
          'Ha legyőzöd a konyhai brigádomat, fizetek egy tisztességes Fütyülősre valót!'
        ],
        trainerTeam: [
          { speciesId: 'bogracsos_bela', level: 10 },
          { speciesId: 'langoslovag_lajos', level: 11 },
          { speciesId: 'pirosarany_pista', level: 11, isShiny: true }
        ],
        rewardForint: 2100
      },
      {
        id: 'shrine_bagoly',
        name: 'Odvas Rézfa Szentély',
        role: 'Legendás Kriptid Helyszín',
        x: 3,
        y: 3,
        spriteVariant: 'cryptid_shrine',
        dialogue: [
          'A pusztai tölgy és a lámpások között fémes, rézcsengésű huhogás rázza meg az alkonyt...',
          'Leszállt eléd a magyar folklór rettegett kriptidje: A RÉZFASZÚ BAGOLY!'
        ],
        cryptidEncounter: {
          speciesId: 'rezfaszu_bagoly',
          level: 16
        }
      }
    ]
  },

  matra_balaton: {
    id: 'matra_balaton',
    name: 'Mátrai Fenyves & Tihanyi Stég',
    subtitle: 'Mohos erdei ösvény, holdfényes tisztás és türkiz Balaton-öböl',
    recommendedLevels: 'Lv. 11–18 (Kriptid Paradicsom)',
    ambientTheme: 'mystic',
    // Pixel-aligned with topdown_matra_balaton_map_1798121215896.jpg (1376x768, 16x11):
    // Dense pine forest, twisted roots, boulders & glowing stone lanterns (#)
    // Misty NW stone trail leads to Farkasember shrine (1,1) & H heal (3,2)
    // Pale sunlit stone clearing (cols 2-7, rows 4-6) connects to West portal (0,5) & wooden pier (8-10,5)
    // Turquoise Balaton water cove (W) surrounding pier; south stone trail leads to South portal (7-8,10)
    grid: [
      '################',
      '#..#############',
      '##.H############',
      '###.#####WW###W#',
      '##.S.G.#WWWWWWW#',
      'A...G......WWWW#',
      '###..GR.WWWWWWW#',
      '#####G..WWWWWWW#',
      '######..#W#WWW##',
      '#######..##WW###',
      '#######DD#######'
    ],
    portals: [
      {
        direction: 'west',
        targetZone: 'hortobagy',
        targetX: 13,
        targetY: 5,
        label: 'Hortobágy felé'
      },
      {
        direction: 'south',
        targetZone: 'kobanya',
        targetX: 4,
        targetY: 5,
        label: 'Kőbánya-Alsó felé'
      }
    ],
    wildTable: [
      { speciesId: 'blaha_baroja', weight: 22, minLv: 11, maxLv: 15 },
      { speciesId: 'kannas_kazmer', weight: 22, minLv: 11, maxLv: 15 },
      { speciesId: 'pirosarany_pista', weight: 20, minLv: 11, maxLv: 15 },
      { speciesId: 'langoslovag_lajos', weight: 16, minLv: 11, maxLv: 14 },
      { speciesId: 'kurtoskalacsos_kelemen', weight: 12, minLv: 11, maxLv: 14 },
      { speciesId: 'matrai_farkasember', weight: 4, minLv: 16, maxLv: 18 },
      { speciesId: 'balatoni_harcsaszorny', weight: 4, minLv: 16, maxLv: 18 },
      ...EXTENDED_WILD_TABLES.matra_balaton
    ],
    npcs: [
      {
        id: 'shrine_farkasember',
        name: 'Fanyűvő Sziklaoltár (Mátra)',
        role: 'Legendás Kriptid Helyszín',
        x: 1,
        y: 1,
        spriteVariant: 'cryptid_shrine',
        dialogue: [
          'A mohos fenyőgyökerek között kettétört fatörzsek és izzó vörös szempár jelzi a fenevad útját...',
          'Előugrott az árnyékból a legendás magyar kriptid: A MÁTRAI FARKASEMBER!'
        ],
        cryptidEncounter: {
          speciesId: 'matrai_farkasember',
          level: 17
        }
      },
      {
        id: 'shrine_harcsaszorny',
        name: 'Tihanyi Nádas Stég',
        role: 'Legendás Kriptid Helyszín',
        x: 10,
        y: 5,
        spriteVariant: 'cryptid_shrine',
        dialogue: [
          'A Balaton türkiz vize hirtelen felhabzik a fa stég mellett, és két méteres bajszok csapnak ki a hullámokból...',
          'Felbukkant a Tihanyi-kút ősi ura: A BALATONI HARCSASZÖRNY!'
        ],
        cryptidEncounter: {
          speciesId: 'balatoni_harcsaszorny',
          level: 18
        }
      }
    ]
  }
};

export const HEAL_CHECKPOINT_LABELS: Record<ZoneId, string> = {
  room: 'Saját szoba (Ágy)',
  bathroom: 'Fürdőszoba (Tükör)',
  panel: 'Panelház 4. emelet (Folyosó)',
  panel_f3: 'Panelház 3. emelet (Lépcsőház)',
  panel_lift: 'Panelház 2. emelet (Lifttér)',
  panel_lobby: 'Panelház földszint (Termosz)',
  panel_courtyard: 'Panelház előtti tér',
  panel_storage: 'Szemetes- és értéktároló',
  panel_zugkocsma: 'Pincei zugkocsma',
  panel_parking: 'Lakótelepi parkoló',
  panel_garages: 'Garázssor',
  panel_garage4: '4-es garázs (Éjszakai Zacis)',
  panel_trafik: 'Nemzeti Dohánybolt (Trafik)',
  panel_playground: 'Panel előtti játszótér',
  blaha: 'Blaha Lujza Tér (Lángos-Gyógyközpont)',
  kobanya: 'Kőbánya-Alsó (Talponálló Pult)',
  hortobagy: 'Hortobágyi Csárda',
  matra_balaton: 'Mátrai Fenyves (Erdei Pihenő)'
};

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
