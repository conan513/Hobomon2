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
  },
  szatyor_nejlon: {
    id: 'szatyor_nejlon',
    name: 'Vékony Nejlon Szatyor',
    shortName: 'Nejlon Szatyor',
    category: 'bag',
    price: 40,
    bagMaxWeightG: 1450,
    bagStretch: 1.0,
    bagColor: 'rgba(232, 240, 248, 0.56)',
    bagStripeColor: '#2563eb',
    bagPrintText: 'OLCSÓ ABC',
    description: 'Zörgős, áttetsző bolti nejlon. 3×3 rácsos kézi tároló, legfeljebb 1,45 kg súlyig.'
  },
  szatyor_eros: {
    id: 'szatyor_eros',
    name: 'Erős Reklámszatyor',
    shortName: 'Reklámszatyor',
    category: 'bag',
    price: 120,
    bagMaxWeightG: 3200,
    bagStretch: 0.62,
    bagColor: 'rgba(254, 240, 138, 0.72)',
    bagStripeColor: '#dc2626',
    bagPrintText: 'BLAHA DISZKONT',
    description: 'Vastagabb sárga-piros szupermarket-szatyor. 4×3 rácsos kézi tároló, akár 3,2 kg súlyig.'
  },
  szatyor_vaszon: {
    id: 'szatyor_vaszon',
    name: 'Kockás Vászon Bevásárlószatyor',
    shortName: 'Kockás Szatyor',
    category: 'bag',
    price: 350,
    bagMaxWeightG: 6200,
    bagStretch: 0.28,
    bagColor: 'rgba(226, 232, 240, 0.90)',
    bagStripeColor: '#0284c7',
    bagPrintText: 'PIACI LEGEND',
    description: 'Legendás, sűrűn szőtt piaci bevásárlószatyor. 5×4 rácsos kézi tároló, akár 6,2 kg súlyig.'
  },
  k_sorosalatet: {
    id: 'k_sorosalatet',
    name: '„K.”-pecsétes sörösalátét & cédula',
    shortName: '„K.” sörösalátét',
    category: 'key',
    price: 0,
    description:
      'A földszinti postaládák alól szedted össze: egy ázott „Pincei Zugkocsma” sörösalátét vörös „K.” pecsétfolttal és a rejtélyes üzenettel. Mutasd meg a csaposnak vagy a törzsvendégeknek!'
  },
  zalogcedula_garazs4: {
    id: 'zalogcedula_garazs4',
    name: '4-es garázs zálogcédulája',
    shortName: 'Zálogcédula (4-es)',
    category: 'key',
    price: 0,
    description:
      'A kapucnis futár ejtette el Trafikos Pityu pultjánál. A hátulján „4-ES GARÁZS” pecsét és egy rézsíp-tartozék sorszáma áll — mutasd meg éjjel Zacis Gyulának (22:00–05:00)!'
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
  'kaparos_sorsjegy',
  'szatyor_nejlon',
  'szatyor_eros',
  'szatyor_vaszon'
];
