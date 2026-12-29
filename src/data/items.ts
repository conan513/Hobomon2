import { GameItem } from '../types/game';

export const ITEMS: Record<string, GameItem> = {
  // Szatyrok (carrier bags)
  szatyor_nejlon: {
    id: 'szatyor_nejlon',
    name: 'Vékony Nejlon Szatyor',
    shortName: 'Nejlon',
    category: 'bag',
    price: 50,
    bagMaxWeightG: 1450,
    bagStretch: 1.0,
    bagColor: '#e2e8f0',
    bagStripeColor: '#3b82f6',
    bagPrintText: 'ABC',
    description: 'Klasszikus vékony bolti szatyor (3×3 rács, max 1,45 kg).'
  },
  szatyor_eros: {
    id: 'szatyor_eros',
    name: 'Erős Reklámszatyor',
    shortName: 'Reklám',
    category: 'bag',
    price: 290,
    bagMaxWeightG: 2650,
    bagStretch: 0.72,
    bagColor: '#fef08a',
    bagStripeColor: '#ca8a04',
    bagPrintText: 'DISZKONT',
    description: 'Vastagabb reklámszatyor sörösdobozokhoz és üvegekhez (4×3 rács, max 2,65 kg).'
  },
  szatyor_vaszon: {
    id: 'szatyor_vaszon',
    name: 'Kockás Vászon Szatyor',
    shortName: 'Kockás',
    category: 'bag',
    price: 890,
    bagMaxWeightG: 4800,
    bagStretch: 0.42,
    bagColor: '#e0f2fe',
    bagStripeColor: '#0284c7',
    bagPrintText: 'PIAC',
    description: 'Örök életű, teherbíró kockás piaci szatyor (5×4 rács, max 4,80 kg).'
  },

  // Befogó csalik
  apropenz: {
    id: 'apropenz',
    name: 'Marék Aprópénz',
    shortName: 'Apró',
    category: 'capture',
    price: 150,
    catchMultiplier: 1.0,
    description: 'Csörgő öt- és tízforintosok. Alap befogó csali minden kezdő útra.',
    throwFlavor: 'Dobott egy marék aprót a földre!'
  },
  toltott_cigi: {
    id: 'toltott_cigi',
    name: 'Házi Töltött Cigi',
    shortName: 'Cigi',
    category: 'capture',
    price: 350,
    catchMultiplier: 1.5,
    description: 'Frissen töltött szál, ami 1,5× jobb eséllyel vonzza magához a Csövimonokat.',
    throwFlavor: 'Oda-dobott egy töltött cigit!'
  },
  koccintos: {
    id: 'koccintos',
    name: 'Kőbányai & Koccintós Szett',
    shortName: 'Koccintós',
    category: 'capture',
    price: 690,
    catchMultiplier: 2.0,
    description: 'Ütős kombináció a Blaha és Kőbánya keményebb alakjaihoz (2× esély).',
    throwFlavor: 'Lepattintotta a Kőbányait és a Koccintóst!'
  },
  futyulos: {
    id: 'futyulos',
    name: 'Fütyülős Mézes Barack',
    shortName: 'Fütyülős',
    category: 'capture',
    price: 1290,
    catchMultiplier: 2.8,
    description: 'Illatos barackos varázsital, ritka lényekhez ajánlott (2,8× esély).',
    throwFlavor: 'Megcsillantotta a Fütyülőst!'
  },
  unicum: {
    id: 'unicum',
    name: 'Zwack Unicum Szilva',
    shortName: 'Unicum',
    category: 'capture',
    price: 2490,
    catchMultiplier: 3.8,
    description: 'Nemzeti kincs a zsebben — hatalmas befogási esély (3,8×).',
    throwFlavor: 'Előhúzta az Unicum Szilvát!'
  },
  tokaji_aszu: {
    id: 'tokaji_aszu',
    name: '6 Puttonyos Tokaji Aszú',
    shortName: 'Tokaji',
    category: 'capture',
    price: 9900,
    catchMultiplier: 99,
    guaranteedCatch: true,
    description: 'Legendás nedű — 100%-os garantált befogás még Kriptidek ellen is!',
    throwFlavor: 'Felszakította a 6 puttonyos Tokaji Aszút!'
  },

  // Gyógyító tárgyak
  langos: {
    id: 'langos',
    name: 'Sajtos-Tejfölös Lángos',
    shortName: 'Lángos',
    category: 'heal',
    price: 280,
    healAmount: 35,
    description: 'Frissen sült fokhagymás lángos. Visszatölt 35 HP-t.',
    throwFlavor: 'Elmajszolt egy meleg lángost!'
  },
  piros_arany: {
    id: 'piros_arany',
    name: 'Piros Arany Tubus',
    shortName: 'Piros Ar.',
    category: 'heal',
    price: 550,
    healAmount: 85,
    description: 'Erős magyar krém, amely 85 HP-t gyógyít.',
    throwFlavor: 'Kinyomott egy csík Piros Aranyat!'
  },
  csabai_kolbasz: {
    id: 'csabai_kolbasz',
    name: 'Csabai Vastagkolbász',
    shortName: 'Kolbász',
    category: 'heal',
    price: 1050,
    healAmount: 9999,
    revive: true,
    description: 'Feltámaszt egy kidőlt Csövimont és teljesen meggyógyítja.'
  },
  tyukhusleves: {
    id: 'tyukhusleves',
    name: 'Vasárnapi Húsleves',
    shortName: 'Húsleves',
    category: 'heal',
    price: 920,
    healAmount: 9999,
    restorePp: true,
    description: 'A nagymama csodaszere: teljes HP és PP visszatöltés!'
  },
  term_menta: {
    id: 'term_menta',
    name: 'Természet Menta',
    shortName: 'Menta',
    category: 'heal',
    price: 1400,
    description: 'Megváltoztatja egy Csövimon természetének stat-módosító hatását.'
  },

  // Talizmán
  kaparos_sorsjegy: {
    id: 'kaparos_sorsjegy',
    name: 'Shiny Sorsjegy',
    shortName: 'Sorsjegy',
    category: 'charm',
    price: 4990,
    description: 'Állandó talizmán: megháromszorozza a csillogó (shiny) találkozások esélyét!'
  },

  // Kulcstárgyak (nyomok)
  k_sorosalatet: {
    id: 'k_sorosalatet',
    name: '„K.” sörösalátét & cédula',
    shortName: '„K.” alátét',
    category: 'key',
    price: 0,
    description: 'A földszinten talált szakadt sörösalátét: „K. — Zugkocsma, pinceajtó.”'
  },
  zalogcedula_garazs4: {
    id: 'zalogcedula_garazs4',
    name: '4-es garázs zálogcédulája',
    shortName: 'Zálogcédula',
    category: 'key',
    price: 0,
    description: 'Zálogcédula Gyula éjjeli üzletébe (22:00–05:00), a garázssor végén.'
  },

  // Visszaváltható palackok (Inventory UI kompatibilitás)
  bottle_pet: {
    id: 'bottle_pet',
    name: 'PET Palack (50 Ft)',
    shortName: 'PET',
    category: 'key',
    price: 50,
    description: 'REpont automatában 50 Ft-ra váltható műanyag palack.'
  },
  bottle_alu: {
    id: 'bottle_alu',
    name: 'Alumínium Doboz (50 Ft)',
    shortName: 'Alu',
    category: 'key',
    price: 50,
    description: 'REpont automatában 50 Ft-ra váltható aludoboz.'
  },
  bottle_glass: {
    id: 'bottle_glass',
    name: 'Üvegpalack (50 Ft)',
    shortName: 'Üveg',
    category: 'key',
    price: 50,
    description: 'REpont automatában 50 Ft-ra váltható visszaváltható üveg.'
  }
};

export const SHOP_ITEM_ORDER: string[] = [
  'szatyor_nejlon',
  'szatyor_eros',
  'szatyor_vaszon',
  'apropenz',
  'toltott_cigi',
  'koccintos',
  'futyulos',
  'unicum',
  'tokaji_aszu',
  'langos',
  'piros_arany',
  'tyukhusleves',
  'csabai_kolbasz',
  'term_menta',
  'kaparos_sorsjegy'
];
