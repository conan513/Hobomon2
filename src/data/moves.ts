import { Move } from '../types/game';
import { KANTO_MOVES } from './kantoMoves.generated';
export { ALL_TYPES, TYPE_CHART, TYPE_META, getTypeEffectiveness } from './types';

export const MOVES: Record<string, Move> = {
  ...KANTO_MOVES,
  // === LEGACY MOVES (preserved for existing saves) ===
  buszjegy_tarha: {
    id: 'buszjegy_tarha',
    name: 'Buszjegy Tarha',
    type: 'Átlag',
    category: 'physical',
    power: 40,
    accuracy: 100,
    maxPp: 25,
    description: '"Tesa, Csepelre kéne még 190 forint!" Megbízható, mindig találó alap csapás.',
    battleFlavor: 'bevetette a szívszorító Buszjegy Tarhát!'
  },
  szotyi_sorozat: {
    id: 'szotyi_sorozat',
    name: 'Szotyihéj Sorozat',
    type: 'Szotyi',
    category: 'physical',
    power: 42,
    accuracy: 95,
    maxPp: 25,
    description: 'Gyors, precíz napraforgóhéj-sorozat megbízható pontossággal.',
    battleFlavor: 'precíziós Szotyihéj Sorozatot zúdított az ellenfélre!'
  },
  flakon_csapas: {
    id: 'flakon_csapas',
    name: 'Koccintós Fröccs',
    type: 'Fröccs',
    category: 'special',
    power: 44,
    accuracy: 100,
    maxPp: 20,
    description: 'Savas, szénsavas tablettásbor-sugár 2 literes műanyag palackból.',
    battleFlavor: 'meglocsolta a terepet egy Koccintós Fröccsel!'
  },
  gyors_bokas: {
    id: 'gyors_bokas',
    name: 'Fürge Kihúzás',
    type: 'Átlag',
    category: 'physical',
    power: 38,
    accuracy: 100,
    maxPp: 25,
    priority: 1,
    description: 'Elsőbbségi (+1 Priority) villámtámadás — szinte mindig először csap le.',
    battleFlavor: 'villámgyorsan előreugrott egy Fürge Kihúzással!'
  },
  koccintos_csepp: {
    id: 'koccintos_csepp',
    name: 'Dohányos Szikra',
    type: 'Dohány',
    category: 'special',
    power: 36,
    accuracy: 100,
    maxPp: 24,
    description: 'Alacsony költségű, biztos találatú távolsági chip-támadás.',
    battleFlavor: 'elpattintott egy parázsló Dohányos Szikrát!'
  },
  pimasz_vigyor: {
    id: 'pimasz_vigyor',
    name: 'Pimasz Vigyor',
    type: 'Rágcsáló',
    category: 'status',
    power: 0,
    accuracy: 100,
    maxPp: 20,
    enemyStatStages: { def: -1 },
    statStages: { spe: 1 },
    description: 'Megzavarja az ellenfelet (-1 Def), miközben felpörgeti a saját sebességet (+1 Spe).',
    battleFlavor: 'pimaszul elvigyorodott — megingatta az ellenfél védelmét!'
  },
  szanalmas_pillantas: {
    id: 'szanalmas_pillantas',
    name: 'Szánalmas Pillantás',
    type: 'Aluljáró',
    category: 'status',
    power: 0,
    accuracy: 100,
    maxPp: 20,
    enemyStatStages: { atk: -1 },
    description: 'Lelkiismeret-furdalást kelt: csökkenti az ellenfél fizikai támadását (-1 Atk).',
    battleFlavor: 'nagy boci szemekkel pislogott — az ellenfél elbizonytalanodott!'
  },
  fust_pajzs: {
    id: 'fust_pajzs',
    name: 'Szűrős Köd',
    type: 'Dohány',
    category: 'status',
    power: 0,
    accuracy: 100,
    maxPp: 18,
    statStages: { spa: 1 },
    enemyStatStages: { spd: -1 },
    description: 'Sűrű füstfelhő: emeli a saját Sp. Atk-ot (+1 SpA) és gyengíti az ellenfél Sp. Def-jét (-1 SpD).',
    battleFlavor: 'szűrős ködbe burkolta a küzdőteret!'
  },
  vedekezes_allas: {
    id: 'vedekezes_allas',
    name: 'Kartonpajzs Állás',
    type: 'Tégla',
    category: 'status',
    power: 0,
    accuracy: 100,
    maxPp: 15,
    statStages: { def: 1, spd: 1 },
    description: 'Hullámkartonnal erősíti a védekezést (+1 Def, +1 SpD).',
    battleFlavor: 'maga elé húzta a megerősített kartonpajzsot!'
  },
  korty_nyugalom: {
    id: 'korty_nyugalom',
    name: 'Korty Szódavíz',
    type: 'Fröccs',
    category: 'status',
    power: 0,
    accuracy: 100,
    maxPp: 12,
    healPercent: 0.25,
    description: 'Gyors, biztonságos frissülés: visszatölti a max HP 25%-át.',
    battleFlavor: 'belekortyolt egy hideg szódavízbe és kicsit feltöltődött!'
  },
  vonalkod_szkenner: {
    id: 'vonalkod_szkenner',
    name: 'REpont Ostor',
    type: 'Trafó',
    category: 'special',
    power: 52,
    accuracy: 95,
    maxPp: 18,
    description: 'Két teli Ikeás szatyornyi 50 forintos palackkal és vonalkód-szkennerrel mért csapás.',
    battleFlavor: 'meglendítette a zörgő, szikrázó REpontos zsákokat!'
  },
  fustfelho: {
    id: 'fustfelho',
    name: 'Szofi Füstköd',
    type: 'Dohány',
    category: 'special',
    power: 50,
    accuracy: 95,
    maxPp: 18,
    statStages: { spa: 1 },
    description: 'Sűrű házi töltött dohányfüst, ami közben növeli a speciális támadást (+1 SpA).',
    battleFlavor: 'gomolygó Szofi Füstködbe burkolta az aluljárót!'
  },
  fokhagyma_pajzs: {
    id: 'fokhagyma_pajzs',
    name: 'Fokhagymás Kenés',
    type: 'Hungarikum',
    category: 'special',
    power: 35,
    accuracy: 100,
    maxPp: 12,
    healPercent: 0.3,
    description: 'Varázslatos fokhagymás lángos-aurás támadás, ami közben 30% HP-t gyógyít.',
    battleFlavor: 'bekente magát gyógyító fokhagymás olajjal és támadott!'
  },
  piros_arany_csepp: {
    id: 'piros_arany_csepp',
    name: 'Piros Arany Csepp',
    type: 'Paprika',
    category: 'special',
    power: 44,
    accuracy: 100,
    maxPp: 22,
    description: 'Gyors, csípős csepp a legendás tubusból — biztos találatú alap támadás.',
    battleFlavor: 'ráspriccentett egy csípős Piros Arany Cseppet!'
  },
  hajnali_dera: {
    id: 'hajnali_dera',
    name: 'Hajnali Dér',
    type: 'Fagyos',
    category: 'special',
    power: 44,
    accuracy: 100,
    maxPp: 22,
    description: 'Csípős hajnali hideg a buszmegállóból, megbízható alap sebzéssel.',
    battleFlavor: 'rálehelt egy fagyos Hajnali Deret!'
  },
  pult_koppantas: {
    id: 'pult_koppantas',
    name: 'Pultkoppantás',
    type: 'Kocsmai',
    category: 'physical',
    power: 45,
    accuracy: 100,
    maxPp: 22,
    description: 'Egy határozott ökölsújtás a talponálló könyöklőjéről.',
    battleFlavor: 'egy nagy Pultkoppantással indított!'
  },
  macskako_dobas: {
    id: 'macskako_dobas',
    name: 'Macskakő Dobás',
    type: 'Aszfalt',
    category: 'physical',
    power: 44,
    accuracy: 100,
    maxPp: 22,
    description: 'Pesti járdáról felszedett megbízható utcai alaptámadás.',
    battleFlavor: 'elrúgott egy laza Macskakő Dobást!'
  },
  szarny_csattanas: {
    id: 'szarny_csattanas',
    name: 'Szárnycsattantás',
    type: 'Galamb',
    category: 'physical',
    power: 42,
    accuracy: 100,
    maxPp: 24,
    priority: 1,
    description: 'Elsőbbségi (+1 Priority) szárnycsapás — gyorsan felreppen és lecsap.',
    battleFlavor: 'hangos Szárnycsattantással csapott le először!'
  },
  sorszam_huzas: {
    id: 'sorszam_huzas',
    name: 'Sorszámhúzás',
    type: 'Büro',
    category: 'special',
    power: 42,
    accuracy: 100,
    maxPp: 24,
    description: 'Lelombozó ügyfélkapus sorszám: biztos, fárasztó találat.',
    battleFlavor: 'nyomott egy kötelező Sorszámhúzást!'
  },
  kuka_harapas: {
    id: 'kuka_harapas',
    name: 'Kukaharapás',
    type: 'Rágcsáló',
    category: 'physical',
    power: 44,
    accuracy: 100,
    maxPp: 22,
    description: 'Fürge, szemtelen kis csapás egyenesen a szelektív mellől.',
    battleFlavor: 'fürgén előreszökött egy Kukaharapással!'
  },
  kavics_zapor: {
    id: 'kavics_zapor',
    name: 'Kavicszápor',
    type: 'Tégla',
    category: 'physical',
    power: 44,
    accuracy: 100,
    maxPp: 22,
    description: 'Kemény építkezési törmelék-szórás megbízható pontossággal.',
    battleFlavor: 'megszórta a terepet egy Kavicszáporral!'
  },
  suttogo_arny: {
    id: 'suttogo_arny',
    name: 'Suttogó Árny',
    type: 'Fantom',
    category: 'special',
    power: 44,
    accuracy: 100,
    maxPp: 22,
    description: 'Hátborzongató, halk városi legenda-suhanás a sötétből.',
    battleFlavor: 'megidézett egy fagyos Suttogó Árnyat!'
  },
  osi_morgas: {
    id: 'osi_morgas',
    name: 'Ősi Morgás',
    type: 'Kriptid',
    category: 'special',
    power: 48,
    accuracy: 100,
    maxPp: 20,
    description: 'Mély, népmesei morajlás, amitől megremeg a talaj.',
    battleFlavor: 'elengedett egy sötét Ősi Morgást!'
  },
  neon_villanas: {
    id: 'neon_villanas',
    name: 'Neon Villódzás',
    type: 'Aluljáró',
    category: 'special',
    power: 44,
    accuracy: 100,
    maxPp: 22,
    description: 'Zúgó aluljárói neoncső-villanás, biztos alap csapással.',
    battleFlavor: 'megvakította az ellenfelet egy Neon Villódzással!'
  },
  doboz_csatt: {
    id: 'doboz_csatt',
    name: 'Dobozcsatt',
    type: 'Bádog',
    category: 'physical',
    power: 44,
    accuracy: 100,
    maxPp: 22,
    description: 'Élesen csattanó, összenyomott alumínium sörösdoboz-csapás.',
    battleFlavor: 'lesújtott egy fémes Dobozcsattal!'
  },

  // === TIER 2: Stage 2 Tactical & Setup Moves (Power 60–80) ===
  potdij_csekk: {
    id: 'potdij_csekk',
    name: 'Helyszíni Pótdíj',
    type: 'Büro',
    category: 'special',
    power: 62,
    accuracy: 95,
    maxPp: 15,
    flinchChance: 0.25,
    description: '12 000 forintos sárga csekk — 25% eséllyel meghátrálásra (flinch) kényszerít.',
    battleFlavor: 'kiállított egy könyörtelen Helyszíni Pótdíjat!'
  },
  bevasarlokocsi_roham: {
    id: 'bevasarlokocsi_roham',
    name: 'Teszkós Kocsi Roham',
    type: 'Bádog',
    category: 'physical',
    power: 70,
    accuracy: 95,
    maxPp: 15,
    flinchChance: 0.2,
    description: 'Ferde kerekű fém bevásárlókocsival végrehajtott roham (20% flinch).',
    battleFlavor: 'csikorgó kerekű Teszkós Kocsi Rohamot indított!'
  },
  harmonika_szolo: {
    id: 'harmonika_szolo',
    name: 'Nézését Járását',
    type: 'Galamb',
    category: 'special',
    power: 65,
    accuracy: 95,
    maxPp: 15,
    enemyStatStages: { spe: -1 },
    description: 'Végtelenített harmonikaszóló, ami lassítja az ellenfelet (-1 Spe).',
    battleFlavor: 'teljes hangerőn rázendített a Nézését meg a járására!'
  },
  pacal_rotyogas: {
    id: 'pacal_rotyogas',
    name: 'Csülkös Pacal Ágyú',
    type: 'Paprika',
    category: 'special',
    power: 78,
    accuracy: 95,
    maxPp: 12,
    description: 'Forró bográcsos hungarikum csapás tűzforró pirospaprikás szafttal.',
    battleFlavor: 'forró Csülkös Pacal Ágyút zúdított a célpontra!'
  },
  kobanyai_tuske: {
    id: 'kobanyai_tuske',
    name: 'Tüskés Koccintás',
    type: 'Kocsmai',
    category: 'physical',
    power: 64,
    accuracy: 95,
    maxPp: 15,
    statStages: { atk: 1 },
    description: 'Kocsmai pofon és tüske kombinációja: sebez és megemeli a támadóerőt (+1 Atk).',
    battleFlavor: 'lehúzott egy tüskét és lendületből támadott!'
  },
  borlovag_roham: {
    id: 'borlovag_roham',
    name: 'Tablettás Vágta',
    type: 'Fröccs',
    category: 'special',
    power: 72,
    accuracy: 95,
    maxPp: 12,
    priority: 1,
    description: 'Habzó, elsőbbségi (+1 Priority) borhullám a kannából.',
    battleFlavor: 'elsőbbségi Tablettás Vágtával borította el a terepet!'
  },
  paprika_szoritas: {
    id: 'paprika_szoritas',
    name: 'Csípős Lövés',
    type: 'Paprika',
    category: 'physical',
    power: 74,
    accuracy: 95,
    maxPp: 12,
    enemyStatStages: { def: -1 },
    description: 'Még a legerősebb páncélt is csípi — csökkenti az ellenfél védelmét (-1 Def).',
    battleFlavor: 'tűzforró Csípős Lövést adott le!'
  },
  vedono_korty: {
    id: 'vedono_korty',
    name: 'Gyógyító Kortyolás',
    type: 'Fröccs',
    category: 'status',
    power: 0,
    accuracy: 100,
    maxPp: 10,
    healPercent: 0.45,
    statStages: { atk: 1, spa: 1 },
    description: 'Visszatölti a max HP 45%-át és növeli a támadóerőt (+1 Atk, +1 SpA).',
    battleFlavor: 'tartott egy rövid pihenőt és visszanyerte az erejét!'
  },
  megallo_konyokles: {
    id: 'megallo_konyokles',
    name: 'Megálló Könyöklés',
    type: 'Átlag',
    category: 'physical',
    power: 66,
    accuracy: 95,
    maxPp: 15,
    enemyStatStages: { def: -1 },
    description: 'Rutinos csúcsidős tolakodás: sebez és bontja a védelmet (-1 Def).',
    battleFlavor: 'előrenyomult egy rutinos Megálló Könyökléssel!'
  },
  aramszunet_zarlat: {
    id: 'aramszunet_zarlat',
    name: 'Áramszünet Zárlat',
    type: 'Trafó',
    category: 'special',
    power: 70,
    accuracy: 95,
    maxPp: 14,
    flinchChance: 0.2,
    description: 'Villogó trolifeszültség-kisülés, 20% eséllyel meghátráltat (flinch).',
    battleFlavor: 'ráküldött egy szikrázó Áramszünet Zárlatot!'
  },
  napraforgo_zapor: {
    id: 'napraforgo_zapor',
    name: 'Napraforgó Zápor',
    type: 'Szotyi',
    category: 'physical',
    power: 68,
    accuracy: 95,
    maxPp: 15,
    statStages: { spe: 1 },
    description: 'Tempós szotyihéj-vihar, ami közben felpörgeti a sebességet (+1 Spe).',
    battleFlavor: 'lendületes Napraforgó Záport lőtt ki!'
  },
  jegcsap_zaraz: {
    id: 'jegcsap_zaraz',
    name: 'Jégcsap Zár',
    type: 'Fagyos',
    category: 'special',
    power: 68,
    accuracy: 95,
    maxPp: 14,
    enemyStatStages: { spe: -1 },
    description: 'Fagyos találat a téli megállóból — lelassítja az ellenfelet (-1 Spe).',
    battleFlavor: 'befagyasztotta a terepet egy Jégcsap Zárral!'
  },
  nikotin_hullam: {
    id: 'nikotin_hullam',
    name: 'Nikotin Hullám',
    type: 'Dohány',
    category: 'special',
    power: 70,
    accuracy: 95,
    maxPp: 14,
    enemyStatStages: { spd: -1 },
    description: 'Sűrű füsthullám, ami gyengíti az ellenfél speciális védelmét (-1 SpD).',
    battleFlavor: 'rádöntött egy maró Nikotin Hullámot!'
  },
  katyu_csapda: {
    id: 'katyu_csapda',
    name: 'Kátyúcsapda',
    type: 'Aszfalt',
    category: 'physical',
    power: 72,
    accuracy: 95,
    maxPp: 14,
    enemyStatStages: { spe: -1 },
    description: 'Mély pesti úthiba: nagyot üt és visszafogja a sebességet (-1 Spe).',
    battleFlavor: 'belerántotta az ellenfelet egy mély Kátyúcsapdába!'
  },
  rajzas_roham: {
    id: 'rajzas_roham',
    name: 'Rajzás Roham',
    type: 'Rágcsáló',
    category: 'physical',
    power: 68,
    accuracy: 95,
    maxPp: 15,
    flinchChance: 0.2,
    description: 'Fürge rágcsálóroham 20% meghátrálási (flinch) eséllyel.',
    battleFlavor: 'megindította a féktelen Rajzás Rohamot!'
  },
  panel_omlas: {
    id: 'panel_omlas',
    name: 'Panel Omlás',
    type: 'Tégla',
    category: 'physical',
    power: 72,
    accuracy: 95,
    maxPp: 14,
    flinchChance: 0.2,
    description: 'Nehéz vasbeton-csapás 20% flinch eséllyel.',
    battleFlavor: 'megeresztett egy súlyos Panel Omlást!'
  },
  ejszakai_dermes: {
    id: 'ejszakai_dermes',
    name: 'Éjszakai Dermesztés',
    type: 'Fantom',
    category: 'special',
    power: 68,
    accuracy: 95,
    maxPp: 14,
    enemyStatStages: { spd: -1 },
    description: 'Kísérteties fuvallat, amely rontja a speciális védelmet (-1 SpD).',
    battleFlavor: 'rálehelte az Éjszakai Dermesztést!'
  },
  nepmese_villanas: {
    id: 'nepmese_villanas',
    name: 'Népmese Villanás',
    type: 'Kriptid',
    category: 'special',
    power: 74,
    accuracy: 95,
    maxPp: 12,
    statStages: { spa: 1 },
    description: 'Ősi varázsvillanás: sebez és feltölti a speciális erőt (+1 SpA).',
    battleFlavor: 'felragyogott egy misztikus Népmese Villanással!'
  },
  mozgolepcso_szoritas: {
    id: 'mozgolepcso_szoritas',
    name: 'Mozgólépcső Szorítás',
    type: 'Aluljáró',
    category: 'special',
    power: 68,
    accuracy: 95,
    maxPp: 15,
    enemyStatStages: { spe: -1 },
    description: 'Fékezett aluljárói nyomás — lelassítja az ellenfelet (-1 Spe).',
    battleFlavor: 'beszorította ellenfelét a Mozgólépcső Szorításba!'
  },
  kurtos_spiral: {
    id: 'kurtos_spiral',
    name: 'Kürtős Spirál',
    type: 'Hungarikum',
    category: 'special',
    power: 68,
    accuracy: 95,
    maxPp: 14,
    statStages: { spa: 1 },
    description: 'Illatos fahéj-örvény, ami megemeli a speciális támadást (+1 SpA).',
    battleFlavor: 'megpörgetett egy aranyló Kürtős Spirált!'
  },

  // === TIER 3: Stage 3 / Peak Finishers (Power 85–120 with Recoil / Cooldown / Stat Drop) ===
  kerites_szaggato: {
    id: 'kerites_szaggato',
    name: 'Házi Vegyespálinka',
    type: 'Dohány',
    category: 'special',
    power: 95,
    accuracy: 90,
    maxPp: 8,
    recoilPercent: 0.2,
    description: '72 fokos maró pálinka-robbanás: hatalmas sebzés, de 20% visszarúgás (recoil).',
    battleFlavor: 'bevetette a 72 fokos Házi Vegyespálinkát!'
  },
  aluljaro_kiraly: {
    id: 'aluljaro_kiraly',
    name: 'Blaha Császára',
    type: 'Aluljáró',
    category: 'special',
    power: 96,
    accuracy: 90,
    maxPp: 8,
    statStages: { def: -1, spd: -1 },
    description: 'Az éjszakai Blaha minden neoncsöve lesújt, de utána gyengül a védelem (-1 Def/SpD).',
    battleFlavor: 'megidézte a Blaha Lujza tér sötét erejét!'
  },
  ptk_paragrafus: {
    id: 'ptk_paragrafus',
    name: 'Illetékbélyeg Vihar',
    type: 'Fagyos',
    category: 'special',
    power: 88,
    accuracy: 95,
    maxPp: 10,
    enemyStatStages: { spe: -1 },
    description: 'Jéghideg hárompéldányos idézés, ami lassítja az ellenfelet (-1 Spe).',
    battleFlavor: 'elszabadította a fagyos Illetékbélyeg Vihart!'
  },
  demizson_ozon: {
    id: 'demizson_ozon',
    name: 'Demizson Özönvíz',
    type: 'Fröccs',
    category: 'special',
    power: 112,
    accuracy: 85,
    maxPp: 5,
    cooldownTurns: 1,
    description: '10 literes csúcsmozdulat! Hatalmas erő, de a következő körben pihennie kell.',
    battleFlavor: 'megnyitotta a 10 literes Demizson Özönvizet!'
  },
  erospista_robbanas: {
    id: 'erospista_robbanas',
    name: 'Páros Lángcsapás',
    type: 'Paprika',
    category: 'physical',
    power: 115,
    accuracy: 90,
    maxPp: 5,
    recoilPercent: 0.25,
    description: 'Bajnoki csúcsmozdulat! Brutális sebzés, 25% önsebző recoil árán.',
    battleFlavor: 'elemi erővel robbantotta be a Páros Lángcsapást!'
  },
  nagykorut_vihar: {
    id: 'nagykorut_vihar',
    name: '4-6-os Villámvihar',
    type: 'Aluljáró',
    category: 'special',
    power: 108,
    accuracy: 90,
    maxPp: 5,
    cooldownTurns: 1,
    fieldEffect: 'Neon Zárlat',
    description: 'Módosítja a pályát (Neon Zárlat) és brutális sebzést mér — 1 kör töltéssel.',
    battleFlavor: 'teljes áramellátást szabadított rá a Nagykörútra!'
  },
  havi_berlet_vihar: {
    id: 'havi_berlet_vihar',
    name: 'Havi Bérlet Vihar',
    type: 'Átlag',
    category: 'physical',
    power: 96,
    accuracy: 92,
    maxPp: 8,
    recoilPercent: 0.2,
    description: 'Mindent elsöprő rutinroham — erős sebzés, 20% visszarúgással (recoil).',
    battleFlavor: 'elszabadította a könyörtelen Havi Bérlet Vihart!'
  },
  magasfesz_kisules: {
    id: 'magasfesz_kisules',
    name: 'Magasfeszültségű Kisülés',
    type: 'Trafó',
    category: 'special',
    power: 102,
    accuracy: 90,
    maxPp: 6,
    cooldownTurns: 1,
    fieldEffect: 'Neon Zárlat',
    description: 'Óriási trafó-kisülés, Neon Zárlatot idéz elő — 1 kör töltéssel.',
    battleFlavor: 'robbantott egy Magasfeszültségű Kisülést!'
  },
  hejtenger_lavina: {
    id: 'hejtenger_lavina',
    name: 'Héjtenger Lavina',
    type: 'Szotyi',
    category: 'physical',
    power: 94,
    accuracy: 92,
    maxPp: 8,
    enemyStatStages: { def: -1 },
    description: 'Hatalmas szotyihéj-hullám, ami megtöri a védelmet (-1 Def).',
    battleFlavor: 'elárasztotta a küzdőteret egy Héjtenger Lavinával!'
  },
  kocsmai_nagymafon: {
    id: 'kocsmai_nagymafon',
    name: 'Kocsmai Nagypofon',
    type: 'Kocsmai',
    category: 'physical',
    power: 98,
    accuracy: 90,
    maxPp: 8,
    recoilPercent: 0.2,
    description: 'Legendás zárórás nagy pofon — óriási erő, 20% recoil árán.',
    battleFlavor: 'kiosztott egy visszhangzó Kocsmai Nagypofont!'
  },
  utbontas_renges: {
    id: 'utbontas_renges',
    name: 'Útbontás Rengés',
    type: 'Aszfalt',
    category: 'physical',
    power: 100,
    accuracy: 90,
    maxPp: 6,
    recoilPercent: 0.2,
    description: 'Légkalapács-erejű talajrengés a Nagykörúton (20% recoil).',
    battleFlavor: 'felszakította a járdát egy Útbontás Rengéssel!'
  },
  turbekolo_tornados: {
    id: 'turbekolo_tornados',
    name: 'Turbékoló Tornádó',
    type: 'Galamb',
    category: 'special',
    power: 96,
    accuracy: 92,
    maxPp: 8,
    enemyStatStages: { spe: -1 },
    description: 'Több száz szárnyas forgószele, amely visszavet (-1 Spe).',
    battleFlavor: 'felkavart egy szélsebes Turbékoló Tornádót!'
  },
  nav_revizio: {
    id: 'nav_revizio',
    name: 'Végleges Határozat',
    type: 'Büro',
    category: 'special',
    power: 98,
    accuracy: 92,
    maxPp: 6,
    armorBreak: true,
    description: 'Pecsétes páncéltörő határozat: figyelmen kívül hagyja a védelmi buffokat!',
    battleFlavor: 'kihirdette a megfellebbezhetetlen Végleges Határozatot!'
  },
  csatorna_invazio: {
    id: 'csatorna_invazio',
    name: 'Csatorna Invázió',
    type: 'Rágcsáló',
    category: 'physical',
    power: 95,
    accuracy: 92,
    maxPp: 8,
    enemyStatStages: { def: -1 },
    description: 'Féktelen mélyvárosi roham, amely széttöri a védelmet (-1 Def).',
    battleFlavor: 'bevetette a hatalmas Csatorna Inváziót!'
  },
  haromtegla_csapas: {
    id: 'haromtegla_csapas',
    name: 'Háromtégla Csapás',
    type: 'Tégla',
    category: 'physical',
    power: 100,
    accuracy: 90,
    maxPp: 6,
    recoilPercent: 0.2,
    description: 'Törhetetlen vasbeton-csúcsmozdulat, 20% önsebzéssel (recoil).',
    battleFlavor: 'sziklaszilárd Háromtégla Csapást zúdított le!'
  },
  tokaji_csoda: {
    id: 'tokaji_csoda',
    name: 'Tokaji Csoda',
    type: 'Hungarikum',
    category: 'special',
    power: 98,
    accuracy: 95,
    maxPp: 6,
    healPercent: 0.2,
    description: 'Aranyló hungarikum-csapás: nagy erő és 20% HP visszatöltés.',
    battleFlavor: 'megáldotta a harcot egy ragyogó Tokaji Csodával!'
  },

  // === LEGENDARY CRYPTID RULE-BREAKERS (armorBreak, fieldEffect, unique status) ===
  matrai_uvoltes: {
    id: 'matrai_uvoltes',
    name: 'Fanyűvő Üvöltés',
    type: 'Aluljáró',
    category: 'physical',
    power: 95,
    accuracy: 95,
    maxPp: 8,
    armorBreak: true,
    fieldEffect: 'Mátrai Köd',
    description: 'Páncéltörő ordítás (áttöri a Def-bónuszokat) és Mátrai Ködbe borítja a pályát.',
    battleFlavor: 'felüvöltött a Kékestető ködös éjszakájába!'
  },
  rez_huhogas: {
    id: 'rez_huhogas',
    name: 'Rézcsengő Huhogás',
    type: 'Bádog',
    category: 'special',
    power: 98,
    accuracy: 92,
    maxPp: 8,
    armorBreak: true,
    enemyStatStages: { spd: -1 },
    description: 'Szabálytörő fémes visszhang: áttöri a pajzsokat és gyengíti a Sp. Def-et (-1 SpD).',
    battleFlavor: 'fémesen kongó Rézcsengő Huhogással bénította a levegőt!'
  },
  tihanyi_orveny: {
    id: 'tihanyi_orveny',
    name: 'Tihanyi Mélységörvény',
    type: 'Kriptid',
    category: 'special',
    power: 94,
    accuracy: 95,
    maxPp: 8,
    healPercent: 0.25,
    fieldEffect: 'Tihanyi Hullám',
    description: 'Balatoni örvény: életerőt szív (25%) és megváltoztatja a pálya időjárását.',
    battleFlavor: 'felkavarta a Tihanyi-kút feneketlen örvényét!'
  },
  kobanyai_arnyek: {
    id: 'kobanyai_arnyek',
    name: 'Biciklis Fantomsuhanás',
    type: 'Fantom',
    category: 'special',
    power: 96,
    accuracy: 95,
    maxPp: 8,
    priority: 1,
    armorBreak: true,
    description: 'Elsőbbségi (+1 Priority) páncéltörő árnycsapás — figyelmen kívül hagyja a védelmi buffokat!',
    battleFlavor: 'átsuhant a ködön a legendás Csepel kerékpárral!'
  }
};

const STAGE_LABELS: Record<string, string> = {
  atk: 'Atk',
  def: 'Def',
  spa: 'SpA',
  spd: 'SpD',
  spe: 'Spe'
};

const AILMENT_TAG: Record<string, string> = {
  burn: 'Égés',
  poison: 'Méreg',
  bad_poison: 'Súlyos méreg',
  paralysis: 'Bénulás',
  sleep: 'Alvás',
  freeze: 'Fagyás',
  confusion: 'Zavar'
};

export function getMoveEffectTags(move: Move): string[] {
  const tags: string[] = [];
  if (move.priority) tags.push(`Prio ${move.priority > 0 ? '+' : ''}${move.priority}`);
  if (move.armorBreak) tags.push('Páncéltörő');
  if (move.oneHitKo) tags.push('OHKO');
  if (move.fixedDamageLevel) tags.push('Fix = Szint');
  if (move.halfCurrentHp) tags.push('Felezi a HP-t');
  if (move.selfKo) tags.push('Önáldozat');
  if (move.minHits && move.maxHits) {
    tags.push(move.minHits === move.maxHits ? `${move.minHits}× ütés` : `${move.minHits}–${move.maxHits}× ütés`);
  }
  if (move.critRate) tags.push('Növelt crit');
  if (move.drainPercent) tags.push(`Elszív ${Math.round(move.drainPercent * 100)}%`);
  if (move.healPercent) tags.push(`Gyógyít ${Math.round(move.healPercent * 100)}%`);
  if (move.recoilPercent) tags.push(`Recoil ${Math.round(move.recoilPercent * 100)}%`);
  if (move.flinchChance) tags.push(`Flinch ${Math.round(move.flinchChance * 100)}%`);
  if (move.statusAilment && move.statusAilment !== 'none') {
    const label = AILMENT_TAG[move.statusAilment] || move.statusAilment;
    const pct = Math.round((move.statusChance ?? 1) * 100);
    tags.push(pct < 100 ? `${label} ${pct}%` : label);
  }
  if (move.cooldownTurns) tags.push(`${move.cooldownTurns} kör töltés`);
  if (move.setsWeather) tags.push(`Időjárás: ${move.setsWeather}`);
  if (move.fieldEffect) tags.push(move.fieldEffect);
  if (move.statStages) {
    const parts = Object.entries(move.statStages)
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => `${(v as number) > 0 ? '+' : ''}${v} ${STAGE_LABELS[k] || k}`);
    if (parts.length > 0) tags.push(`Saját: ${parts.join(', ')}`);
  }
  if (move.enemyStatStages) {
    const parts = Object.entries(move.enemyStatStages)
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => `${(v as number) > 0 ? '+' : ''}${v} ${STAGE_LABELS[k] || k}`);
    if (parts.length > 0) tags.push(`Ellenfél: ${parts.join(', ')}`);
  }
  return tags;
}
