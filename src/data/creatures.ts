import { CreatureInstance, CreatureSpecies } from '../types/game';
import { EXTENDED_CREATURES_LIST } from './extendedCreatures';
import { KANTO_ROSTER_META } from './kantoRosterMeta.generated';
import { KANTO_SPECIES_DATA } from './kantoSpeciesData.generated';
import { getStarterOrWildMovesAtLevel } from './learnsets';
import { MOVES } from './moves';
import {
  calculatePokemonStat,
  computeAllStats,
  getEmptyEvs,
  getEmptyHyperTrained,
  getRandomNatureId,
  rollIvs
} from './statsAndNatures';

// '.' is transparent in all 16x16 pixel grids.
export const CREATURES: Record<string, CreatureSpecies> = {
  flakonos_feri: {
    id: 'flakonos_feri',
    dexNumber: 1,
    name: 'Szifonos Szabi',
    title: 'A Szikvíz-Spriccelő Legény',
    type: 'Fröccs',
    rarity: 'Kezdő',
    baseHp: 56,
    baseAtk: 52,
    baseDef: 48,
    baseSpd: 46,
    catchRate: 170,
    evolvesTo: 'kannas_kazmer',
    evolveLevel: 8,
    evolutionStage: 1,
    moves: ['flakon_csapas', 'buszjegy_tarha', 'kobanyai_tuske', 'vedono_korty'],
    lore: 'Vízhatlan kék esőkabátban, hullámos halászsapkában és gumicsizmában jár. Krómozott szódásszifonjából jéghideg fröccssugárral oltja el a vitát.',
    favoriteDrink: 'Nagyfröccs & Hideg Szikvíz',
    normalPalette: {
      K: '#1a1c2c', // outline
      S: '#f4bfa1', // skin
      H: '#5d275d', // beanie hat
      C: '#3b5dc9', // blue tracksuit jacket
      P: '#29366f', // pants
      B: '#b13e53', // wine bottle
      W: '#f4f4f4'  // label / eyes
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#f4bfa1',
      H: '#f59e0b', // golden beanie!
      C: '#10b981', // emerald shiny tracksuit!
      P: '#065f46',
      B: '#fbbf24', // golden wine bottle!
      W: '#ffffff'
    },
    pixelGrid: [
      '.....KKKKKK.....',
      '....KHHHHHHK....',
      '...KHHHHHHHHK...',
      '...KKKKSSKKKK...',
      '...KSSWSSWSSK...',
      '...KSSSSSSSSK...',
      '....KKSSSSKK....',
      '..KKCCCCCCCCKK..',
      '.KCCKCCCCCCKBBK.',
      '.KSSKCCCCCCKBWBK',
      '..KKCCCCCCCCKBBK',
      '....KCCCCCCK.KK.',
      '....KPPPPPPK....',
      '....KPPKKPPK....',
      '...KPPK..KPPK...',
      '...KKK....KKK...'
    ]
  },

  kannas_kazmer: {
    id: 'kannas_kazmer',
    dexNumber: 2,
    name: 'Kannás Kázmér',
    title: 'A Tablettás Borlovag',
    type: 'Fröccs',
    rarity: 'Ritka',
    baseHp: 84,
    baseAtk: 78,
    baseDef: 72,
    baseSpd: 64,
    catchRate: 85,
    evolvesFrom: 'flakonos_feri',
    evolvesTo: 'demizson_denes',
    evolveLevel: 16,
    evolutionStage: 2,
    moves: ['flakon_csapas', 'kobanyai_tuske', 'kerites_szaggato', 'vedono_korty'],
    lore: 'Szifonos Szabi továbbfejlett alakja. Ötliteres demizson-pajzzsal járja a pesti tereket, lehelete olvasztja a jeges járdát.',
    favoriteDrink: 'Zwack Unicum & Házi Vegyes',
    normalPalette: {
      K: '#181425',
      S: '#e8b090',
      M: '#733e39', // bushy mustache/beard
      H: '#262b44', // ushanka hat
      C: '#3e2731', // heavy coat
      B: '#9e2835', // 5L demijohn
      G: '#f77622', // amber highlight
      W: '#ffffff'
    },
    shinyPalette: {
      K: '#181425',
      S: '#e8b090',
      M: '#f59e0b',
      H: '#7c3aed', // royal purple ushanka
      C: '#fbbf24', // golden coat!
      B: '#06b6d4', // cyan crystal demijohn!
      G: '#fde047',
      W: '#ffffff'
    },
    pixelGrid: [
      '....KKKKKKKK....',
      '...KHHHHHHHHK...',
      '..KHHKHHHHKHHK..',
      '..KHHSSSSSSHHK..',
      '...KSSWSSWSSK...',
      '...KSSMMMMSSK...',
      '..KKMMMMMMMMKK..',
      '.KCCCCCCCCCCCCK.',
      'KCCKCCCCCCCCKBBK',
      'KSSKCCGGGGCCKBGK',
      '.KKKCCCCCCCCKBBK',
      '...KCCCCCCCCKBBK',
      '...KCCKKKKCCKKK.',
      '...KCCK..KCCK...',
      '..KKKK....KKKK..',
      '................'
    ]
  },

  szotyis_sanyi: {
    id: 'szotyis_sanyi',
    dexNumber: 3,
    name: 'Bagós Boti',
    title: 'A Füstölgő Palánta',
    type: 'Szotyi',
    secondaryType: 'Dohány',
    rarity: 'Kezdő',
    baseHp: 54,
    baseAtk: 56,
    baseDef: 45,
    baseSpd: 58,
    catchRate: 170,
    evolvesTo: 'pirosarany_pista',
    evolveLevel: 8,
    evolutionStage: 1,
    moves: ['szotyi_sorozat', 'buszjegy_tarha', 'fokhagyma_pajzs', 'harmonika_szolo'],
    lore: 'Zöld kapucnijából és sapkájából friss napraforgó-csíra sarjad. Pipájából sűrű lila-zöld dohányfüstöt eregetve és szotyimagot osztogatva védi a paneludvart.',
    favoriteDrink: 'Sós Szotyi & Pipadohány',
    normalPalette: {
      K: '#1a1c2c',
      S: '#f4bfa1',
      H: '#d95763', // red baseball cap
      C: '#222034', // black adidas-style jacket
      W: '#ffffff', // white stripes
      Y: '#fbf236', // sunflower seed bag
      P: '#323c39'
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#f4bfa1',
      H: '#06b6d4', // neon cyan cap!
      C: '#f43f5e', // crimson shiny jacket!
      W: '#fde047', // gold stripes!
      Y: '#4ade80',
      P: '#1e1b4b'
    },
    pixelGrid: [
      '....KKKKKKK.....',
      '...KHHHHHHHK....',
      '...KHHHHHHHHKKK.',
      '...KSSSSSSSSKK..',
      '...KSSWSSWSSK...',
      '...KSSSSSSSSK...',
      '....KKSSSSKK....',
      '..KKCWCCCCWCKK..',
      '.KCWCWCCCCWCYYK.',
      '.KSSCCCCCCCCYYK.',
      '..KKCWCCCCWCKK..',
      '...KPPPPPPPPK...',
      '..KPPPKKKKPPPK..',
      '..KPPK....KPPK..',
      '..KKK......KKK..',
      '................'
    ]
  },

  pirosarany_pista: {
    id: 'pirosarany_pista',
    dexNumber: 4,
    name: 'Pirosarany Pista',
    title: 'A Csípős Hungarikum',
    type: 'Szotyi',
    secondaryType: 'Paprika',
    rarity: 'Ritka',
    baseHp: 80,
    baseAtk: 85,
    baseDef: 68,
    baseSpd: 75,
    catchRate: 85,
    evolvesFrom: 'szotyis_sanyi',
    evolvesTo: 'erospista_uralkodo',
    evolveLevel: 16,
    evolutionStage: 2,
    moves: ['szotyi_sorozat', 'fokhagyma_pajzs', 'pacal_rotyogas', 'harmonika_szolo'],
    lore: 'Bagós Boti csúcsformája. Óriási Piros Arany tubust visel hátizsákként, puszta jelenléte megpaprikázza a levegőt.',
    favoriteDrink: 'Fütyülős Mézes Barack',
    normalPalette: {
      K: '#1a1c2c',
      S: '#f0b591',
      H: '#ac3232', // paprika red cap/armor
      R: '#d95763', // bright red tube
      G: '#6abe30', // green paprika cap
      Y: '#fbf236', // gold trim
      W: '#ffffff'
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#f0b591',
      H: '#f59e0b', // pure gold paprika armor!
      R: '#fde047',
      G: '#8b5cf6', // violet cap
      Y: '#22d3ee',
      W: '#ffffff'
    },
    pixelGrid: [
      '.....KKKKKK.....',
      '....KGGGGGGK....',
      '...KHHHHHHHHK...',
      '...KSSWSSWSSK...',
      '...KSSSSSSSSK...',
      '..KKYYHHHHYYKK..',
      '.KRRRRHHHHHRRRK.',
      '.KRWRRHHHHHRWRK.',
      '.KRRRRYYYYYRRRK.',
      '..KKHHHHHHHHKK..',
      '...KHHHHHHHHK...',
      '...KHHKKKKHHK...',
      '..KHHK....KHHK..',
      '..KKK......KKK..',
      '................',
      '................'
    ]
  },

  aluljaro_arpi: {
    id: 'aluljaro_arpi',
    dexNumber: 5,
    name: 'Parázs Pali',
    title: 'A Viharöngyújtós Tűzről Pattant',
    type: 'Paprika',
    rarity: 'Kezdő',
    baseHp: 58,
    baseAtk: 50,
    baseDef: 54,
    baseSpd: 50,
    catchRate: 170,
    evolvesTo: 'blaha_baroja',
    evolveLevel: 8,
    evolutionStage: 1,
    moves: ['neon_villanas', 'mozgolepcso_szoritas', 'szanalmas_pillantas', 'vedekezes_allas'],
    lore: 'Lángvörös pufimellényben, paprika-sapkában és folyton égő réz vihargyújtóval járja a várost. Egy szorítás a csípős szószából, és máris lángra kap az aluljáró!',
    favoriteDrink: 'Erős Pista & Vörösbor',
    normalPalette: {
      K: '#1a1c2c',
      S: '#e8b090',
      H: '#566c86', // grey hood
      C: '#8b5a2b', // worn trenchcoat
      T: '#94b0c2', // hoodie inner
      Y: '#f77622', // coin cup
      W: '#ffffff'
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#e8b090',
      H: '#ec4899', // neon magenta hood!
      C: '#38bdf8', // electric blue coat!
      T: '#fde047',
      Y: '#facc15',
      W: '#ffffff'
    },
    pixelGrid: [
      '....KKKKKKKK....',
      '...KHHHHHHHHK...',
      '..KHHSSSSSSHHK..',
      '..KHSWSSSSWSHK..',
      '..KHSSSSSSSSHK..',
      '...KKHSSSSHHK...',
      '..KCCCTTTTCCCK..',
      '.KCCCCTTTTCCYYK.',
      '.KSSCCCCCCCCYYK.',
      '..KKCCCCCCCCKK..',
      '...KCCCCCCCCK...',
      '...KCCCMMCCCK...',
      '...KCCK..KCCK...',
      '...KKK....KKK...',
      '................',
      '................'
    ].map((r) => r.replace(/M/g, 'K'))
  },

  blaha_baroja: {
    id: 'blaha_baroja',
    dexNumber: 6,
    name: 'Blaha Bárója',
    title: 'A Négyes-Hatos Helytartója',
    type: 'Aluljáró',
    secondaryType: 'Hungarikum',
    rarity: 'Ritka',
    baseHp: 88,
    baseAtk: 76,
    baseDef: 80,
    baseSpd: 68,
    catchRate: 80,
    evolvesFrom: 'aluljaro_arpi',
    evolvesTo: 'nagykorut_nagyura',
    evolveLevel: 16,
    evolutionStage: 2,
    moves: ['aluljaro_kiraly', 'mozgolepcso_szoritas', 'kurtos_spiral', 'fokhagyma_pajzs'],
    lore: 'Parázs Pali fejedelmi formája. Aranyozott villamoskapaszkodó-jogart hord, és a Blaha összes galambja neki jelent.',
    favoriteDrink: '6 Puttonyos Tokaji Aszú',
    normalPalette: {
      K: '#1a1c2c',
      S: '#e8b090',
      G: '#f59e0b', // crown/scepter gold
      C: '#4b2d5c', // baron overcoat
      R: '#b13e53', // velvet scarf
      W: '#ffffff'
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#e8b090',
      G: '#22d3ee', // diamond cyan crown!
      C: '#facc15', // solid gold baron coat!
      R: '#10b981',
      W: '#ffffff'
    },
    pixelGrid: [
      '....K.K..K.K....',
      '...KGGGGGGGGK...',
      '...KKKKKKKKKK...',
      '...KSSWSSWSSK...',
      '...KSSSSSSSSK...',
      '..KKRRRRRRRRKK..',
      '.KCCCCCCCCCCCGK.',
      'KCCKCCCCCCCCKGK.',
      'KSSKCCCCCCCCKGK.',
      '.KKKCCCCCCCCKGK.',
      '...KCCCCCCCCKK..',
      '...KCCCCCCCCK...',
      '...KCCKKKKCCK...',
      '..KCCK....KCCK..',
      '..KKK......KKK..',
      '................'
    ]
  },

  repontos_robi: {
    id: 'repontos_robi',
    dexNumber: 7,
    name: 'REpontos Robi',
    title: 'Az Ötvenforintos Vadász',
    type: 'Trafó',
    secondaryType: 'Bádog',
    rarity: 'Gyakori',
    baseHp: 62,
    baseAtk: 58,
    baseDef: 52,
    baseSpd: 66,
    catchRate: 190,
    evolutionStage: 1,
    moves: ['vonalkod_szkenner', 'buszjegy_tarha', 'flakon_csapas', 'bevasarlokocsi_roham'],
    lore: 'Két embernagyságú kék zsákkal pásztázza a kukákat. Messziről kiszúrja a horpadásmentes 50 forintos visszaváltós logót.',
    favoriteDrink: 'Aprópénz & Töltött Cigi',
    normalPalette: {
      K: '#1a1c2c',
      S: '#f4bfa1',
      B: '#1d4ed8', // huge IKEA blue bags!
      Y: '#facc15', // yellow bag handles & 50Ft logo
      C: '#475569', // vest
      W: '#ffffff'
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#f4bfa1',
      B: '#10b981', // shiny emerald bags!
      Y: '#f43f5e', // ruby handles
      C: '#f59e0b', // gold vest
      W: '#ffffff'
    },
    pixelGrid: [
      '.....KKKKKK.....',
      '....KYYYYYYK....',
      '....KSSWSSWK....',
      '....KSSSSSSK....',
      '.KKK.KKCCKK.KKK.',
      'KBYBKCCCCCCKBYBK',
      'KBBBBKCCCCKBBBBK',
      'KBWWBKCCCCKBWWBK',
      'KBBBBKCCCCKBBBBK',
      'KBBBBKCCCCKBBBBK',
      '.KKKKKCCCCKKKKK.',
      '.....KCKKCK.....',
      '....KCK..KCK....',
      '....KK....KK....',
      '................',
      '................'
    ]
  },

  toltottcigis_toni: {
    id: 'toltottcigis_toni',
    dexNumber: 8,
    name: 'Töltöttcigis Tóni',
    title: 'A Hüvelytöltő Virtuóz',
    type: 'Dohány',
    rarity: 'Gyakori',
    baseHp: 55,
    baseAtk: 64,
    baseDef: 48,
    baseSpd: 64,
    catchRate: 185,
    evolutionStage: 1,
    moves: ['fustfelho', 'buszjegy_tarha', 'kobanyai_tuske', 'szotyi_sorozat'],
    lore: 'Zsebéből sosem fogy ki a vágott dohány és az üres mentolos hüvely. Vakító füstködben tűnik el a közterületesek elől.',
    favoriteDrink: 'Házi Töltött Cigi',
    normalPalette: {
      K: '#1a1c2c',
      S: '#e8b090',
      H: '#374151', // flat cap
      C: '#6b7280', // grey hoodie
      O: '#f97316', // glowing ember!
      W: '#f8fafc', // cigarette & smoke
      G: '#94a3b8'
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#e8b090',
      H: '#9333ea', // purple flat cap
      C: '#22c55e', // lime green hoodie!
      O: '#38bdf8', // blue plasma ember!
      W: '#fef08a',
      G: '#e2e8f0'
    },
    pixelGrid: [
      '..........GG....',
      '....KKKKKK.GG...',
      '...KHHHHHHK..G..',
      '..KHHHHHHHHK....',
      '...KSSWSSWSSK...',
      '...KSSSSSSWWWO..',
      '....KKSSSSKK....',
      '..KKCCCCCCCCKK..',
      '.KCCCCCCCCCCCCK.',
      '.KSSCCCCCCCCSSK.',
      '..KKCCCCCCCCKK..',
      '....KCCCCCCK....',
      '....KCCKKCCK....',
      '...KCCK..KCCK...',
      '...KKK....KKK...',
      '................'
    ]
  },

  harmonikas_huba: {
    id: 'harmonikas_huba',
    dexNumber: 9,
    name: 'Harmonikás Huba',
    title: 'A Villamos Trubadúr',
    type: 'Átlag',
    rarity: 'Gyakori',
    baseHp: 64,
    baseAtk: 60,
    baseDef: 56,
    baseSpd: 52,
    catchRate: 160,
    evolutionStage: 1,
    moves: ['buszjegy_tarha', 'megallo_konyokles', 'harmonika_szolo', 'havi_berlet_vihar'],
    lore: 'Felszáll a Margit hídnál és a Corvin-negyedig megállás nélkül húzza a lakodalmas slágereket. A csend fizetős szolgáltatás nála.',
    favoriteDrink: 'Koccintós & Fütyülős',
    normalPalette: {
      K: '#1a1c2c',
      S: '#f4bfa1',
      H: '#7f1d1d', // fedora hat
      R: '#dc2626', // red accordion casing
      W: '#f8fafc', // accordion keys/bellows
      C: '#1e3a8a'  // vest
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#f4bfa1',
      H: '#eab308', // golden fedora!
      R: '#06b6d4', // turquoise accordion!
      W: '#fef08a',
      C: '#7c3aed'
    },
    pixelGrid: [
      '....KKKKKKKK....',
      '...KHHHHHHHHK...',
      '..KKKKKKKKKKKK..',
      '...KSSWSSWSSK...',
      '...KSSSSSSSSK...',
      '....KKCCCCKK....',
      '.KKKCCCCCCCCKKK.',
      'KSSKRWWWWWWWRSSK',
      'KKKKRWRWRWRWRKKK',
      '...KRWWWWWWWR...',
      '...KKKKKKKKKK...',
      '....KCCCCCCK....',
      '....KCCKKCCK....',
      '...KCCK..KCCK...',
      '...KKK....KKK...',
      '................'
    ]
  },

  kockasfulu_kalman: {
    id: 'kockasfulu_kalman',
    dexNumber: 10,
    name: 'Kockásfülű Kálmán',
    title: 'Az Aluljáró Jogásza',
    type: 'Büro',
    rarity: 'Gyakori',
    baseHp: 65,
    baseAtk: 58,
    baseDef: 68,
    baseSpd: 48,
    catchRate: 150,
    evolutionStage: 1,
    moves: ['potdij_csekk', 'sorszam_huzas', 'nav_revizio', 'ptk_paragrafus'],
    lore: 'Két teszkós szatyornyi 1996-os közüzemi számlával és pecsétes beadvánnyal jár. Bármelyik közterületest leérveli paragrafusokkal.',
    favoriteDrink: 'Fütyülős Barack',
    normalPalette: {
      K: '#1a1c2c',
      S: '#f0b591',
      G: '#cbd5e1', // grey hair & glasses
      C: '#78350f', // corduroy suit
      Y: '#fef08a', // yellow postal checks!
      W: '#ffffff'
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#f0b591',
      G: '#38bdf8',
      C: '#10b981', // emerald suit!
      Y: '#f472b6', // pink checks!
      W: '#ffffff'
    },
    pixelGrid: [
      '....KKKKKKKK....',
      '...KGGGGGGGGK...',
      '...KSSKKKKSSK...',
      '...KSWKSSKWSSK..',
      '...KSSSSSSSSK...',
      '....KKSSSSKK....',
      '..KKCCCCCCCCKK..',
      '.KCCCCCCCCCCYYK.',
      '.KSSCCCCCCCCYYK.',
      '..KKCCCCCCCCKK..',
      '....KCCCCCCK....',
      '....KCCCCCCK....',
      '....KCCKKCCK....',
      '...KCCK..KCCK...',
      '...KKK....KKK...',
      '................'
    ].map((r) => r.slice(0, 16))
  },

  kobanyai_karesz: {
    id: 'kobanyai_karesz',
    dexNumber: 11,
    name: 'Kőbányai Karesz',
    title: 'A Talponálló Veterán',
    type: 'Kocsmai',
    rarity: 'Gyakori',
    baseHp: 72,
    baseAtk: 70,
    baseDef: 62,
    baseSpd: 50,
    catchRate: 135,
    evolutionStage: 1,
    moves: ['kobanyai_tuske', 'flakon_csapas', 'kerites_szaggato', 'vedono_korty'],
    lore: 'Hajnali ötkor már a talponálló könyöklőjénél elemzi a világpolitikát egy tüske és egy alumíniumdoboz társaságában.',
    favoriteDrink: 'Kőbányai & Unicum',
    normalPalette: {
      K: '#1a1c2c',
      S: '#eab090',
      C: '#15803d', // green bomber vest
      B: '#f59e0b', // beer mug gold
      W: '#ffffff', // beer foam
      P: '#334155'
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#eab090',
      C: '#db2777', // hot magenta vest!
      B: '#38bdf8', // blue glowing mug!
      W: '#fef08a',
      P: '#1e1b4b'
    },
    pixelGrid: [
      '.....KKKKKK.....',
      '....KSSSSSSK....',
      '...KSSWSSWSSK...',
      '...KSSSSSSSSK...',
      '...KSSKKKKSSK...',
      '....KKSSSSKK.KKK',
      '..KKCCCCCCCCKWWK',
      '.KCCCCCCCCCCKBBK',
      '.KSSCCCCCCCCKBBK',
      '..KKCCCCCCCCKKKK',
      '...KPPPPPPPPK...',
      '...KPPPPPPPPK...',
      '...KPPKKKKPPK...',
      '..KPPK....KPPK..',
      '..KKK......KKK..',
      '................'
    ]
  },

  bevasarlokocsis_bandi: {
    id: 'bevasarlokocsis_bandi',
    dexNumber: 12,
    name: 'Bevásárlókocsis Bandi',
    title: 'A Négytengelyes Páncélos',
    type: 'Bádog',
    secondaryType: 'Tégla',
    rarity: 'Ritka',
    baseHp: 82,
    baseAtk: 72,
    baseDef: 84,
    baseSpd: 44,
    catchRate: 110,
    evolutionStage: 1,
    moves: ['bevasarlokocsi_roham', 'panel_omlas', 'haromtegla_csapas', 'doboz_csatt'],
    lore: 'Műanyag kupakkal is kioldja a bevásárlókocsi lánczárát. Mobil bázisán mindig balra húz a jobb első kerék.',
    favoriteDrink: 'Fütyülős & Töltött Cigi',
    normalPalette: {
      K: '#1a1c2c',
      S: '#e8b090',
      M: '#94a3b8', // steel cart mesh
      R: '#ef4444', // red cart handle
      C: '#1e293b', // jacket
      W: '#ffffff'
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#e8b090',
      M: '#facc15', // 24k GOLD shopping cart!
      R: '#06b6d4', // cyan handle
      C: '#7c3aed',
      W: '#ffffff'
    },
    pixelGrid: [
      '..KKKKK.........',
      '.KSSSSSK........',
      '.KSWSWSK........',
      '.KSSSSSK.RRRR...',
      '..KCCCK..KMMKKKK',
      '.KCCCCCK.KMKMKMK',
      '.KCCCCCKKKMMMMMK',
      '..KCCCK..KMKMKMK',
      '..KCKCK..KMMMMMK',
      '..KCKCK..KKKKKKK',
      '..KK.KK...KK.KK.',
      '..........KK.KK.',
      '................',
      '................',
      '................',
      '................'
    ]
  },

  bogracsos_bela: {
    id: 'bogracsos_bela',
    dexNumber: 13,
    name: 'Bográcsos Béla',
    title: 'A Pacal-Alkimista',
    type: 'Paprika',
    rarity: 'Ritka',
    baseHp: 86,
    baseAtk: 79,
    baseDef: 74,
    baseSpd: 45,
    catchRate: 100,
    evolutionStage: 1,
    moves: ['pacal_rotyogas', 'fokhagyma_pajzs', 'szotyi_sorozat', 'kerites_szaggato'],
    lore: 'Három talált téglából bárhol tábortüzet rak és zománcozott bográcsban rotyogtatja a csülkös pacalt fakanállal.',
    favoriteDrink: 'Zwack Unicum Szilva',
    normalPalette: {
      K: '#1a1c2c',
      S: '#f0b591',
      R: '#dc2626', // red enamel bogrács & paprika stew
      O: '#f97316', // flames
      Y: '#facc15', // wooden spoon & sparks
      W: '#f8fafc'  // chef apron
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#f0b591',
      R: '#8b5cf6', // mystic purple cauldron!
      O: '#22d3ee', // blue spirit flames!
      Y: '#4ade80',
      W: '#fde047'
    },
    pixelGrid: [
      '....KKKKKK..Y...',
      '...KSSSSSSK.Y...',
      '...KSSWSSWK.Y...',
      '...KSSSSSSK.Y...',
      '..KKWWWWWWKKY...',
      '.KWWWWWWWWWWK...',
      '..KKWWWWWWKK....',
      '...KKKKKKKKKK...',
      '..KRRRRRRRRRRK..',
      '..KRRRRRRRRRRK..',
      '...KRRRRRRRRK...',
      '....KKKKKKKK....',
      '...KOOYOOYOOK...',
      '....KOOOOOOK....',
      '................',
      '................'
    ]
  },

  langoslovag_lajos: {
    id: 'langoslovag_lajos',
    dexNumber: 14,
    name: 'Lángoslovag Lajos',
    title: 'A Fokhagymás Védelmező',
    type: 'Aszfalt',
    rarity: 'Ritka',
    baseHp: 88,
    baseAtk: 74,
    baseDef: 82,
    baseSpd: 52,
    catchRate: 95,
    evolutionStage: 1,
    moves: ['macskako_dobas', 'katyu_csapda', 'utbontas_renges', 'fokhagyma_pajzs'],
    lore: 'Pajzsa egy félméteres sajtos-tejfölös lángos, amelyről lepattan minden helyszíni bírság és rosszindulat.',
    favoriteDrink: 'Fütyülős & Unicum',
    normalPalette: {
      K: '#1a1c2c',
      S: '#f4bfa1',
      L: '#d97706', // fried golden lángos shield
      Y: '#fef08a', // grated trappista cheese
      C: '#475569', // armor coat
      W: '#ffffff'  // sour cream
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#f4bfa1',
      L: '#ec4899', // ruby-berry lángos shield!
      Y: '#22d3ee', // neon cheese
      C: '#eab308', // golden armor
      W: '#ffffff'
    },
    pixelGrid: [
      '....KKKKKK......',
      '...KCCCCCCK.....',
      '...KSSWSSWK.....',
      '...KSSSSSSK.KKKK',
      '..KKCCCCCCKKLLLK',
      '.KCCCCCCCCCKLYWK',
      '.KSSCCCCCCCKLWYK',
      '..KKCCCCCCKKLYWK',
      '...KCCCCCCK.KKKK',
      '...KCCCCCCK.....',
      '...KCCKKCCK.....',
      '..KCCK..KCCK....',
      '..KKK....KKK....',
      '................',
      '................',
      '................'
    ]
  },

  kurtoskalacsos_kelemen: {
    id: 'kurtoskalacsos_kelemen',
    dexNumber: 15,
    name: 'Kürtőskalácsos Kelemen',
    title: 'A Fahéjas Parázsmester',
    type: 'Paprika',
    secondaryType: 'Hungarikum',
    rarity: 'Ritka',
    baseHp: 76,
    baseAtk: 82,
    baseDef: 66,
    baseSpd: 70,
    catchRate: 100,
    evolutionStage: 1,
    moves: ['pacal_rotyogas', 'fustfelho', 'fokhagyma_pajzs', 'szotyi_sorozat'],
    lore: 'Forró faszénparázs felett pörgeti a gőzölgő diós-fahéjas kürtőskalácsot az aluljáró kijáratánál.',
    favoriteDrink: 'Zwack Unicum Szilva',
    normalPalette: {
      K: '#1a1c2c',
      S: '#f0b591',
      B: '#b45309', // caramelized chimney cake
      Y: '#fbbf24', // sugar glaze spirals
      C: '#7c2d12', // apron
      W: '#ffffff'
    },
    shinyPalette: {
      K: '#1a1c2c',
      S: '#f0b591',
      B: '#06b6d4', // crystal cyan chimney cake!
      Y: '#f472b6', // neon pink glaze
      C: '#10b981',
      W: '#ffffff'
    },
    pixelGrid: [
      '....KKKKKK......',
      '...KWWWWWWK.....',
      '...KSSWSSWK..KK.',
      '...KSSSSSSK.KBBK',
      '..KKCCCCCCKKKYYK',
      '.KCCCCCCCCCKKBBK',
      '.KSSCCCCCCCKKYYK',
      '..KKCCCCCCKKKBBK',
      '...KCCCCCCK..KK.',
      '...KCCCCCCK.....',
      '...KCCKKCCK.....',
      '..KCCK..KCCK....',
      '..KKK....KKK....',
      '................',
      '................',
      '................'
    ]
  },

  // =========================================================================
  // MAGYAR KRIPTID LEGENDÁSOK (Legendary Creatures!)
  // =========================================================================

  matrai_farkasember: {
    id: 'matrai_farkasember',
    dexNumber: 16,
    name: 'Mátrai Farkasember',
    title: 'A Kékestető Legendás Kriptidje',
    type: 'Aluljáró',
    secondaryType: 'Kocsmai',
    rarity: 'Legendás Kriptid',
    isLegendary: true,
    baseHp: 112,
    baseAtk: 102,
    baseDef: 88,
    baseSpd: 94,
    catchRate: 30,
    evolutionStage: 1,
    moves: ['matrai_uvoltes', 'kocsmai_nagymafon', 'kobanyai_tuske', 'aluljaro_kiraly'],
    lore: 'A Mátra sűrű bükkerdeiben és a TV-torony ködében kísértő Fanyűvő Farkasember. Csak a legnemesebb Unicum vagy Tokaji Aszú lágyítja meg vad szívét.',
    favoriteDrink: 'Zwack Unicum & Tokaji Aszú',
    normalPalette: {
      K: '#0f172a',
      F: '#334155', // dark slate wolf fur
      L: '#64748b', // silver chest fur
      R: '#ef4444', // glowing red cryptid eyes!
      W: '#f8fafc'  // fangs & claws
    },
    shinyPalette: {
      K: '#0f172a',
      F: '#f59e0b', // GOLDEN-AMBER WEREWOLF!
      L: '#fef08a', // radiant cream chest
      R: '#10b981', // glowing emerald eyes!
      W: '#ffffff'
    },
    pixelGrid: [
      '..KK........KK..',
      '.KFFK......KFFK.',
      '.KFFKKKKKKKKFFK.',
      '..KFFFFFFFFFFK..',
      '..KFFRFFFFRFFK..',
      '..KFFFFFFFFFFK..',
      '...KFFWWWWFFK...',
      '.KKKFFLLLLFFKKK.',
      'KFFFKKKKKKKKFFFK',
      'KFFKFFLLLLFFKFFK',
      'KWWKFFLLLLFFKWWK',
      '.KK.KFFFFFFK.KK.',
      '....KFFKKFFK....',
      '...KFFK..KFFK...',
      '..KWWK....KWWK..',
      '..KKK......KKK..'
    ]
  },

  rezfaszu_bagoly: {
    id: 'rezfaszu_bagoly',
    dexNumber: 17,
    name: 'Rézfaszú Bagoly',
    title: 'Az Éjszaka Fémes Kriptidje',
    type: 'Bádog',
    secondaryType: 'Galamb',
    rarity: 'Legendás Kriptid',
    isLegendary: true,
    baseHp: 106,
    baseAtk: 108,
    baseDef: 92,
    baseSpd: 90,
    catchRate: 28,
    evolutionStage: 1,
    moves: ['rez_huhogas', 'turbekolo_tornados', 'harmonika_szolo', 'bevasarlokocsi_roham'],
    lore: 'A magyar folklór és gyerekkori riogatások legrettegettebb legendás kriptidje. Szárnya vörösrézből kovácsolódott, huhogása mérföldekre elhallatszik.',
    favoriteDrink: '6 Puttonyos Tokaji Aszú',
    normalPalette: {
      K: '#1c1917',
      B: '#b45309', // burnished copper body
      G: '#f59e0b', // bright gleaming brass/copper
      Y: '#fef08a', // hypnotic owl eyes
      D: '#78350f'  // dark bronze feathers
    },
    shinyPalette: {
      K: '#0f172a',
      B: '#7c3aed', // AMETHYST-PLATINUM OWL!
      G: '#22d3ee', // gleaming neon cyan feathers!
      Y: '#f43f5e', // ruby eyes!
      D: '#4c1d95'
    },
    pixelGrid: [
      '..KKK......KKK..',
      '.KGGGK....KGGGK.',
      '..KBBBBBBBBBBK..',
      '..KBYKBBBBKYBK..',
      '..KBYYKGGKYYBK..',
      '..KBBBBGGBBBBK..',
      '.KKDDDDDDDDDDKK.',
      'KGGKBBGGGGGBBKGG',
      'KGGKBGGGGGGGBKGG',
      'KGGKBBGGGGGBBKGG',
      '.KKKDDDDDDDDDKK.',
      '...KBBBBBBBBK...',
      '....KGGKKGGK....',
      '...KGGGKKGGGK...',
      '...KKKK..KKKK...',
      '................'
    ]
  },

  balatoni_harcsaszorny: {
    id: 'balatoni_harcsaszorny',
    dexNumber: 18,
    name: 'Balatoni Harcsaszörny',
    title: 'A Tihanyi-Kút Ősi Kriptidje',
    type: 'Fröccs',
    secondaryType: 'Kriptid',
    rarity: 'Legendás Kriptid',
    isLegendary: true,
    baseHp: 124,
    baseAtk: 96,
    baseDef: 98,
    baseSpd: 76,
    catchRate: 28,
    evolutionStage: 1,
    moves: ['tihanyi_orveny', 'demizson_ozon', 'borlovag_roham', 'nepmese_villanas'],
    lore: 'A Tihanyi-félsziget melletti tizenegy méteres árokban élő, vízibicikli-méretű ősharcsa. Hanyistók távoli unokatestvére, imádja a fokhagymás lángost.',
    favoriteDrink: 'Fütyülős & Tokaji Aszú',
    normalPalette: {
      K: '#0f172a',
      T: '#0f766e', // deep Balaton teal scales
      L: '#2dd4bf', // turquoise belly & fins
      Y: '#facc15', // glowing eyes & whiskers
      W: '#f8fafc'
    },
    shinyPalette: {
      K: '#1e1b4b',
      T: '#e11d48', // RUBY-GOLD LEVIATHAN CATFISH!
      L: '#fbbf24', // golden belly & fins
      Y: '#38bdf8', // electric cyan whiskers
      W: '#ffffff'
    },
    pixelGrid: [
      '......KKKK......',
      '....KKTTTTKK....',
      '...KTTTTTTTTK...',
      '..KTTYTTTTYTTK..',
      'YYKTTTTTTTTTTKYY',
      'Y.KTTWWWWWWTTK.Y',
      '..KTTLLLLLLTTK..',
      '.KLTTTTTTTTTTLK.',
      'KLLTTLLLLLLTTLLK',
      '.KKTTLLLLLLTTKK.',
      '...KTTTTTTTTK...',
      '....KTTTTTTK....',
      '...KLLTTTTLLK...',
      '..KLLK.KK.KLLK..',
      '..KKK......KKK..',
      '................'
    ]
  },

  kobanyai_szopofantom: {
    id: 'kobanyai_szopofantom',
    dexNumber: 19,
    name: 'Kőbányai Szopófantom',
    title: 'A Városi Folklór Árnyékkriptidje',
    type: 'Fantom',
    secondaryType: 'Aluljáró',
    rarity: 'Legendás Kriptid',
    isLegendary: true,
    baseHp: 104,
    baseAtk: 110,
    baseDef: 84,
    baseSpd: 108,
    catchRate: 25,
    evolutionStage: 1,
    moves: ['kobanyai_arnyek', 'aluljaro_kiraly', 'ejszakai_dermes', 'nagykorut_vihar'],
    lore: 'A 2010-es évek legrejtélyesebb budapesti internetes és kőbányai városi kriptidje. Rozsdás Csepel kerékpáron suhan át az éjszakai ködön, mielőtt bárki észrevenné.',
    favoriteDrink: 'Zwack Unicum & Tokaji Aszú',
    normalPalette: {
      K: '#090d16',
      P: '#312e81', // midnight phantom cloak
      V: '#6366f1', // phantom aura trim
      G: '#22d3ee', // glowing cyan goggles/eyes
      M: '#94a3b8'  // Csepel bicycle wheel/handlebars
    },
    shinyPalette: {
      K: '#090d16',
      P: '#065f46', // NEON EMERALD-GOLD PHANTOM!
      V: '#facc15', // golden aura trim!
      G: '#f43f5e', // crimson visor!
      M: '#fde047'  // golden bicycle!
    },
    pixelGrid: [
      '.....KKKKKK.....',
      '....KPPPPPPK....',
      '...KPPVVVVPPK...',
      '...KPPGKKGPPK...',
      '...KPPPPPPPPK...',
      '..KVVPPPPPPVVKK.',
      '.KPPPPPPPPPPPPK.',
      '.KPPVVPPPPVVPPK.',
      '..KKKMMMMMMKKK..',
      '....KMKKKKMK....',
      '..KKMK....KMKK..',
      '.KMMMK....KMMMK.',
      '.KMKMK....KMKMK.',
      '.KMMMK....KMMMK.',
      '..KKK......KKK..',
      '................'
    ]
  },

  ...Object.fromEntries(EXTENDED_CREATURES_LIST.map((c) => [c.id, c]))
};

// Apply exact PokeAPI Kanto #1–#150 data AND cohesive Hungarian Csövimon identity/palettes
// matching each Pokémon's exact type(s) and evolution line!
for (const [id, override] of Object.entries(KANTO_SPECIES_DATA)) {
  const sp = CREATURES[id];
  if (!sp) continue;
  const meta = KANTO_ROSTER_META[id];
  if (meta) {
    sp.dexNumber = meta.dexNumber;
    sp.name = meta.name;
    sp.title = meta.title;
    sp.lore = meta.lore;
    sp.favoriteDrink = meta.favoriteDrink;
    sp.normalPalette = meta.normalPalette;
    sp.shinyPalette = meta.shinyPalette;
  } else {
    sp.dexNumber = override.dexNumber;
  }
  sp.pokemonId = override.pokemonId;
  sp.type = override.type;
  sp.secondaryType = override.secondaryType;
  sp.baseHp = override.baseHp;
  sp.baseAtk = override.baseAtk;
  sp.baseDef = override.baseDef;
  sp.baseSpAtk = override.baseSpAtk;
  sp.baseSpDef = override.baseSpDef;
  sp.baseSpd = override.baseSpd;
  sp.baseExperience = override.baseExperience;
  sp.catchRate = override.catchRate;
  sp.evYield = override.evYield;
  sp.abilities = override.abilities;
  sp.isLegendary = override.isLegendary;
  sp.evolvesFrom = override.evolvesFrom;
  sp.evolvesTo = override.evolvesTo;
  sp.evolveLevel = override.evolveLevel;
  sp.evolutionStage = override.evolutionStage as 1 | 2 | 3;
  sp.branchEvolutions = override.branchEvolutions;
  sp.moves = override.moves;
  sp.bstTier = undefined;
  sp.bstTargetRange = undefined;
  if (override.pokemonId === 1 || override.pokemonId === 4 || override.pokemonId === 7) {
    sp.rarity = 'Kezdő';
  } else if (override.isLegendary) {
    sp.rarity = 'Legendás Kriptid';
  } else if (override.evolutionStage >= 2 || override.baseHp + override.baseAtk + override.baseDef + override.baseSpAtk + override.baseSpDef + override.baseSpd >= 490) {
    sp.rarity = 'Ritka';
  } else {
    sp.rarity = 'Gyakori';
  }
}

export const CREATURE_LIST: CreatureSpecies[] = Object.values(CREATURES).sort(
  (a, b) => a.dexNumber - b.dexNumber
);

export const STARTER_IDS = ['flakonos_feri', 'szotyis_sanyi', 'aluljaro_arpi'] as const;

export function rollSpeciesAbility(
  species: CreatureSpecies,
  options?: { isShiny?: boolean }
): { abilityId?: string; isHiddenAbility?: boolean } {
  const slots = species.abilities;
  if (!slots || slots.length === 0) return {};
  const regular = slots.filter((a) => !a.isHidden);
  const hidden = slots.filter((a) => a.isHidden);
  const hiddenChance = options?.isShiny || species.isLegendary ? 0.25 : 0.08;
  if (hidden.length > 0 && Math.random() < hiddenChance) {
    const pick = hidden[Math.floor(Math.random() * hidden.length)];
    return { abilityId: pick.id, isHiddenAbility: true };
  }
  const pool = regular.length > 0 ? regular : slots;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return { abilityId: pick.id, isHiddenAbility: pick.isHidden };
}

export function calculateStat(
  base: number,
  level: number,
  isHp: boolean = false,
  iv: number = 15,
  ev: number = 0,
  natureMult: number = 1.0
): number {
  return calculatePokemonStat(base, level, isHp, iv, ev, natureMult);
}

export function createCreatureInstance(
  speciesId: string,
  level: number,
  options?: {
    forceShiny?: boolean;
    hasShinyCharm?: boolean;
    caughtWithItemId?: string;
    caughtZone?: string;
  }
): CreatureInstance {
  const species = CREATURES[speciesId] || CREATURES.flakonos_feri;
  // Base shiny chance: 1 in 12 (~8.3%), boosted with Szerencsepatkó Sorsjegy to 1 in 4 (25%)!
  const shinyChance = options?.hasShinyCharm ? 0.25 : 1 / 12;
  const isShiny =
    typeof options?.forceShiny === 'boolean'
      ? options.forceShiny
      : Math.random() < shinyChance;

  const ivs = rollIvs({ boost: isShiny || Boolean(species.isLegendary) });
  const hyperTrained = getEmptyHyperTrained();
  const evs = getEmptyEvs();
  const nature = getRandomNatureId();
  const stats = computeAllStats(species, level, ivs, evs, nature, hyperTrained);

  const startingMoveIds = getStarterOrWildMovesAtLevel(species, level);
  const moves = startingMoveIds.map((mId) => ({
    moveId: mId,
    currentPp: MOVES[mId]?.maxPp ?? 15
  }));

  const { abilityId, isHiddenAbility } = rollSpeciesAbility(species, { isShiny });

  return {
    uid: `${speciesId}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    speciesId: species.id,
    level,
    xp: 0,
    nextLevelXp: level * 30,
    currentHp: stats.hp,
    maxHp: stats.hp,
    atk: stats.atk,
    def: stats.def,
    spAtk: stats.spAtk,
    spDef: stats.spDef,
    spd: stats.spd,
    ivs,
    hyperTrained,
    evs,
    nature,
    isShiny,
    abilityId,
    isHiddenAbility,
    caughtWithItemId: options?.caughtWithItemId || 'apropenz',
    caughtZone: options?.caughtZone || 'Blaha Aluljáró',
    moves,
    unlockedMoveIds: [...startingMoveIds]
  };
}
