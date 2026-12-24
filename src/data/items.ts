import { GameItem } from '../types/game';

export const ITEMS: Record<string, GameItem> = {
  apropenz: {
    id: 'apropenz',
    name: 'Marék Aprópénz (5-10-20 Ft)',
    shortName: 'Aprópénz',
    category: 'capture',
    price: 100,
    catchMultiplier: 1.0,
    description: 'Csörgő 5 és 20 forintosok. Alapszintű csali: "Tesa, buszjegyre kéne még egy kevés!"',
    throwFlavor: 'Odacsörgettél egy marék aprópénzt a betonra!'
  },
  toltott_cigi: {
    id: 'toltott_cigi',
    name: 'Házi Töltött Cigi',
    shortName: 'Töltött Cigi',
    category: 'capture',
    price: 250,
    catchMultiplier: 1.65,
    description: 'Frissen géppel töltött mentolos hüvelyes szál. A buszmegállók kemény valutája (1.65x esély).',
    throwFlavor: 'Elegáns mozdulattal odapöcköltél egy friss Házi Töltött Cigit!'
  },
  koccintos: {
    id: 'koccintos',
    name: 'Kőbányai & Koccintós Szett',
    shortName: 'Koccintós Szett',
    category: 'capture',
    price: 520,
    catchMultiplier: 2.35,
    description: 'Kétliteres műanyagflakonos vörös és egy hideg dobozos sör. Komoly tiszteletet ébreszt (2.35x esély).',
    throwFlavor: 'Felbontottad a szisszenő Kőbányai & Koccintós Szettet!'
  },
  futyulos: {
    id: 'futyulos',
    name: 'Fütyülős Mézes Barack',
    shortName: 'Fütyülős Barack',
    category: 'capture',
    price: 980,
    catchMultiplier: 3.4,
    description: 'Minőségi nevesített hungarikum pálinkakülönlegesség. Veterán utcai legendák ellen is kiváló (3.4x esély).',
    throwFlavor: 'Megcsillant a napfény a Fütyülős Mézes Barack üvegén!'
  },
  unicum: {
    id: 'unicum',
    name: 'Zwack Unicum Szilva',
    shortName: 'Zwack Unicum',
    category: 'capture',
    price: 1850,
    catchMultiplier: 4.8,
    description: '40-féle titkos gyógynövény ereje ikonikus gömbölyű palackban. Még a kriptideket is megszelídíti (4.8x esély).',
    throwFlavor: 'Elgurítottad a legendás gömbölyű Zwack Unicumot!'
  },
  tokaji_aszu: {
    id: 'tokaji_aszu',
    name: '6 Puttonyos Tokaji Aszú',
    shortName: 'Tokaji Aszú',
    category: 'capture',
    price: 6500,
    catchMultiplier: 100,
    guaranteedCatch: true,
    description: 'Folyékony magyar arany (Mester-palack). 100% garantált befogás bármely lény vagy Legendás Kriptid ellen!',
    throwFlavor: 'Felnyitottad az aranyló 6 Puttonyos Tokaji Aszút — a levegő is megállt!'
  },
  langos: {
    id: 'langos',
    name: 'Sajtos-Tejfölös Lángos',
    shortName: 'Lángos (+40 HP)',
    category: 'heal',
    price: 160,
    healAmount: 40,
    description: 'Bőséges fokhagymavíz és reszelt trappista. Visszaállít 40 HP életerőt.'
  },
  piros_arany: {
    id: 'piros_arany',
    name: 'Piros Arany Csemege Tubus',
    shortName: 'Piros Arany (+90 HP)',
    category: 'heal',
    price: 380,
    healAmount: 90,
    description: 'Tiszta hungarikum paprika-esszencia közvetlenül a tubusból. Visszaállít 90 HP életerőt.'
  },
  csabai_kolbasz: {
    id: 'csabai_kolbasz',
    name: 'Csabai Vastagkolbász',
    shortName: 'Csabai Kolbász (+180 HP & PP)',
    category: 'heal',
    price: 780,
    healAmount: 180,
    restorePp: true,
    description: 'Füstölt hungarikum mestermű. 180 HP gyógyítás és az összes támadás PP-jét újratölti!'
  },
  tyukhusleves: {
    id: 'tyukhusleves',
    name: 'Vasárnapi Újházi Húsleves',
    shortName: 'Húsleves (Feléleszt)',
    category: 'heal',
    price: 1150,
    healAmount: 999,
    revive: true,
    description: 'Forró cérnametéltes életelixír. Feléleszti a kidőlt csapattársat 100% HP-ra!'
  },
  term_menta: {
    id: 'term_menta',
    name: 'Frissítő Természet Menta',
    shortName: 'Természet Menta',
    category: 'heal',
    price: 950,
    description: 'Felülírja a Csövimon +10% / -10% Nature stat-módosítóját a Csapat nézetben (a névleges természet megmarad!).'
  },
  kaparos_sorsjegy: {
    id: 'kaparos_sorsjegy',
    name: 'Szerencsepatkó Sorsjegy (Shiny Talizmán)',
    shortName: 'Shiny Sorsjegy',
    category: 'charm',
    price: 2400,
    description: 'Állandó kabala a szatyorban: megnégyszerezi a ritka, eltérő színű ★ Csillogó (Shiny) lények esélyét (25%)!'
  }
};

export const SHOP_ITEM_ORDER: string[] = [
  'apropenz',
  'toltott_cigi',
  'koccintos',
  'futyulos',
  'unicum',
  'tokaji_aszu',
  'langos',
  'piros_arany',
  'csabai_kolbasz',
  'tyukhusleves',
  'term_menta',
  'kaparos_sorsjegy'
];
