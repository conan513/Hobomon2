import fs from 'fs';
import path from 'path';

const raw = JSON.parse(fs.readFileSync('/tmp/kanto_raw.json', 'utf8'));
const validCsovimonIds = new Set(JSON.parse(fs.readFileSync('/tmp/csovimon_ids.json', 'utf8')));

// Exact 1:1 mapping of Kanto Pokémon #1..#150 -> existing Csövimon species ID
// Carefully grouped by evolution chain length, starter triad, legendary Kriptids, and theme!
const KANTO_TO_CSOVIMON = {
  // === 16 × 3-STAGE FAMILIES (48 Pokémon) ===
  // Starters (#1–#9)
  1: 'szotyis_sanyi',        // Bulbasaur (Szotyi/Dohány) — bespoke starter
  2: 'kukorica_krisz',       // Ivysaur (Szotyi/Dohány)
  3: 'puszta_pal',           // Venusaur (Szotyi/Dohány)
  4: 'aluljaro_arpi',        // Charmander (Paprika) — bespoke starter
  5: 'pirosarany_pista',     // Charmeleon (Paprika) — bespoke crimson paprika!
  6: 'erospista_uralkodo',   // Charizard (Paprika/Galamb) — bespoke spicy boss!
  7: 'flakonos_feri',        // Squirtle (Fröccs) — bespoke starter
  8: 'kannas_kazmer',        // Wartortle (Fröccs) — bespoke wine knight
  9: 'demizson_denes',       // Blastoise (Fröccs) — bespoke demijohn boss

  // #10–#12 Caterpie line (Rágcsáló -> Rágcsáló/Galamb)
  10: 'kuka_karcsi',
  11: 'patkany_peti',
  12: 'szennycsatorna_szabi',

  // #13–#15 Weedle line (Rágcsáló/Dohány)
  13: 'csikk_csaba',
  14: 'sodro_sandor',
  15: 'fustfant_feco',

  // #16–#18 Pidgey line (Átlag/Galamb)
  16: 'galamb_geza',
  17: 'postagalamb_pali',
  18: 'galambcsaszar_gusztav',

  // #29–#31 Nidoran♀ line (Dohány -> Dohány/Aszfalt)
  29: 'golya_gabi',
  30: 'kakas_kálmán',
  31: 'turul_tamas',

  // #32–#34 Nidoran♂ line (Dohány -> Dohány/Aszfalt)
  32: 'urge_urfi',
  33: 'vakond_vince',
  34: 'bakonyi_vadkan',      // bespoke massive beast -> Nidoking (Dohány/Aszfalt)!

  // #43–#45 Oddish line (Szotyi/Dohány)
  43: 'buksi_bogyo',
  44: 'szurike_sanyi',
  45: 'hortobagyi_borz',

  // #60–#62 Poliwag line (Fröccs -> Fröccs/Kocsmai)
  60: 'hosszulepes_hugi',
  61: 'hazmester_hektor',
  62: 'vicehaz_vince',

  // #63–#65 Abra line (Büro)
  63: 'pecs_pali',
  64: 'iktato_imre',
  65: 'blaha_baroja',        // bespoke regal scepter boss -> Alakazam (Büro)!

  // #66–#68 Machop line (Kocsmai)
  66: 'kocsmai_krisz',
  67: 'csocso_csabi',
  68: 'fanyuvo',             // bespoke giant muscle beast -> Machamp (Kocsmai)!

  // #69–#71 Bellsprout line (Szotyi/Dohány)
  69: 'aram_anti',
  70: 'zarlatos_zoli',
  71: 'magasfesz_miklos',

  // #74–#76 Geodude line (Tégla/Aszfalt)
  74: 'kavics_karol',
  75: 'tegla_tibor',
  76: 'panel_pisti',

  // #92–#94 Gastly line (Fantom/Dohány)
  92: 'lidérc_lacika',
  93: 'kísértet_kati',
  94: 'kobanyai_szopofantom', // bespoke shadow phantom -> Gengar (Fantom/Dohány)!

  // #147–#149 Dratini line (Kriptid -> Kriptid/Galamb)
  147: 'gyik_gyuri',
  148: 'sarkany_saci',
  149: 'csodaszarvas',       // bespoke mythical legend -> Dragonite (Kriptid/Galamb)!

  // === 37 × 2-STAGE FAMILIES (74 Pokémon) ===
  // #19–#20 Rattata line (Átlag)
  19: 'gyufas_gyuri',
  20: 'ongyujto_odon',
  // #21–#22 Spearow line (Átlag/Galamb)
  21: 'vereb_viki',
  22: 'dron_dénes',
  // #23–#24 Ekans line (Dohány)
  23: 'feles_feri',
  24: 'cefre_cézár',
  // #25–#26 Pikachu line (Trafó)
  25: 'hangszoro_h',
  26: 'diszko_denes',
  // #27–#28 Sandshrew line (Aszfalt)
  27: 'dulo_dori',
  28: 'csarda_csaba',
  // #35–#36 Clefairy line (Hungarikum)
  35: 'pereces_pali',
  36: 'langoslovag_lajos',   // bespoke lángos knight -> Clefable (Hungarikum)!
  // #37–#38 Vulpix line (Paprika)
  37: 'parazs_pisti',
  38: 'szalonna_szabi',
  // #39–#40 Jigglypuff line (Átlag/Hungarikum)
  39: 'harmonikas_huba',     // bespoke accordion singer -> Jigglypuff (Átlag/Hungarikum)!
  40: 'diszno_dénes',
  // #41–#42 Zubat line (Dohány/Galamb)
  41: 'szarka_szilvi',
  42: 'hollo_hubert',
  // #46–#47 Paras line (Rágcsáló/Szotyi)
  46: 'sasko_samu',
  47: 'tucsok_tibor',
  // #48–#49 Venonat line (Rágcsáló/Dohány)
  48: 'csotany_csongor',
  49: 'pest_pince',
  // #50–#51 Diglett line (Aszfalt)
  50: 'sikator_sanyi',
  51: 'alulj_andras',
  // #52–#53 Meowth line (Átlag)
  52: 'betyar_bandi',
  53: 'rozsa_sandor',
  // #54–#55 Psyduck line (Fröccs)
  54: 'hekk_henrik',
  55: 'langos_lali',
  // #56–#57 Mankey line (Kocsmai)
  56: 'tuske_tomi',
  57: 'korsos_krisz',
  // #58–#59 Growlithe line (Paprika)
  58: 'pirospap_peti',
  59: 'halaszle_hub',
  // #72–#73 Tentacool line (Fröccs/Dohány)
  72: 'siraly_sanyi',
  73: 'hattyu_helen',
  // #77–#78 Ponyta line (Paprika)
  77: 'bogr_baro',
  78: 'husves_huba',
  // #79–#80 Slowpoke line (Fröccs/Büro)
  79: 'ellenor_edgar',
  80: 'focheck_ferenc',
  // #81–#82 Magnemite line (Trafó/Bádog)
  81: 'palack_palko',
  82: 'repont_kiraly',
  // #84–#85 Doduo line (Átlag/Galamb)
  84: 'metrog_galamb',
  85: 'ho_bagoly',
  // #86–#87 Seel line (Fröccs -> Fröccs/Fagyos)
  86: 'jég_jeno',
  87: 'bálaton_jég',
  // #88–#89 Grimer line (Dohány)
  88: 'hamu_huba',
  89: 'pipa_pali',
  // #90–#91 Shellder line (Fröccs -> Fröccs/Fagyos)
  90: 'zuzmara_zsuzsi',
  91: 'jegcsap_jeno',
  // #96–#97 Drowzee line (Büro)
  96: 'postas_palko',
  97: 'hivatal_hub',
  // #98–#99 Krabby line (Fröccs)
  98: 'siofok_szilvi',
  99: 'balaton_bela',
  // #100–#101 Voltorb line (Trafó)
  100: 'potlo_peti',
  101: 'ejszakai_erwin',
  // #102–#103 Exeggcute line (Szotyi/Büro)
  102: 'kozjegyzo_kálman',
  103: 'kekes_krisztal',
  // #104–#105 Cubone line (Aszfalt)
  104: 'kerek_krisz',
  105: 'csepel_csoda',
  // #109–#110 Koffing line (Dohány)
  109: 'toltottcigis_toni',  // bespoke cigarette smoker -> Koffing (Dohány)!
  110: 'pipafust_pali',
  // #111–#112 Rhyhorn line (Aszfalt/Tégla)
  111: 'cement_cecil',
  112: 'nagykorut_nagyura',  // bespoke armored giant -> Rhydon (Aszfalt/Tégla)!
  // #116–#117 Horsea line (Fröccs)
  116: 'stég_sanyi',
  117: 'éji_harc',
  // #118–#119 Goldeen line (Fröccs)
  118: 'doboz_dani',
  119: 'femgyujto_ferenc',
  // #120–#121 Staryu line (Fröccs -> Fröccs/Büro)
  120: 'szanko_szabi',
  121: 'teli_tamas',
  // #129–#130 Magikarp line (Fröccs -> Fröccs/Galamb)
  129: 'kód_krisz',
  130: 'balatoni_harcsaszorny', // bespoke colossal catfish -> Gyarados (Fröccs/Galamb)!
  // #138–#139 Omanyte line (Tégla/Fröccs)
  138: 'vasgyuro_vikt',
  139: 'fal_ferenc',
  // #140–#141 Kabuto line (Tégla/Fröccs)
  140: 'gepes_gergo',
  141: 'hordo_henrik',

  // === EEVEE BRANCHING FAMILY (#133–#136) ===
  133: 'pad_pali',           // Eevee (Átlag)
  134: 'matra_lido',         // Vaporeon (Fröccs)
  135: 'metrogazda_milan',   // Jolteon (Trafó)
  136: 'kurtoskalacsos_kelemen', // Flareon (Paprika) — bespoke chimney cake fire!

  // === 24 × 1-STAGE STANDALONES & LEGENDARIES ===
  83: 'utcazenész_ur',       // Farfetch'd (Átlag/Galamb)
  95: 'kekes_ko',            // Onix (Tégla/Aszfalt)
  106: 'kobanyai_karesz',    // Hitmonlee (Kocsmai) — bespoke Kőbányai brawler!
  107: 'bajnok_bela',        // Hitmonchan (Kocsmai)
  108: 'zsiros_zoli',        // Lickitung (Átlag)
  113: 'kiflis_kálmán',      // Chansey (Átlag)
  114: 'kolbasz_karcsi',     // Tangela (Szotyi)
  115: 'beton_barna',        // Kangaskhan (Átlag)
  122: 'kockasfulu_kalman',  // Mr. Mime (Büro/Hungarikum) — bespoke checkered-ear!
  123: 'ejjelőr_edmond',     // Scyther (Rágcsáló/Galamb)
  124: 'gellert_banya',      // Jynx (Fagyos/Büro) — bespoke hill witch!
  125: 'repontos_robi',      // Electabuzz (Trafó) — bespoke REpont scanner!
  126: 'bogracsos_bela',     // Magmar (Paprika) — bespoke bogrács cauldron!
  127: 'susu_sarkany',       // Pinsir (Rágcsáló)
  128: 'matrai_farkasember', // Tauros (Átlag) — bespoke werewolf beast!
  131: 'hanyistok',          // Lapras (Fröccs/Fagyos) — bespoke lake creature!
  132: 'parkolo_pista',      // Ditto (Átlag)
  137: 'bevasarlokocsis_bandi', // Porygon (Átlag) — bespoke shopping cart construct!
  142: 'rezfaszu_bagoly',    // Aerodactyl (Tégla/Galamb) — bespoke bronze owl!
  143: 'markolab',           // Snorlax (Átlag) — bespoke giant devourer!

  // LEGENDARY BIRDS + MEWTWO (#144, #145, #146, #150)
  144: 'vasorru_baba',       // Articuno (Fagyos/Galamb) — bespoke frost witch!
  145: 'griffmadar',         // Zapdos (Trafó/Galamb) — bespoke storm griffin!
  146: 'ludverc',            // Moltres (Paprika/Galamb) — bespoke fire bird!
  150: 'blaha_csaszar'       // Mewtwo (Büro) — bespoke supreme boss!
};

// Verify 1:1 bijection!
const kantoIds = Object.keys(KANTO_TO_CSOVIMON).map(Number).sort((a, b) => a - b);
if (kantoIds.length !== 150) throw new Error(`Expected 150 kanto ids, got ${kantoIds.length}`);
for (let i = 1; i <= 150; i++) {
  if (!KANTO_TO_CSOVIMON[i]) throw new Error(`Missing kanto id ${i}`);
}
const mappedCsovIds = Object.values(KANTO_TO_CSOVIMON);
const mappedSet = new Set(mappedCsovIds);
if (mappedSet.size !== 150) {
  const dupes = mappedCsovIds.filter((x, i) => mappedCsovIds.indexOf(x) !== i);
  throw new Error(`Duplicate csovimon ids: ${dupes.join(', ')}`);
}
for (const cid of mappedCsovIds) {
  if (!validCsovimonIds.has(cid)) throw new Error(`Invalid csovimon id: ${cid}`);
}
for (const cid of validCsovimonIds) {
  if (!mappedSet.has(cid)) throw new Error(`Unmapped csovimon id: ${cid}`);
}
console.log('✓ Verified exact 1:1 bijection between 150 Csövimon IDs and Kanto #1–#150!');

const TYPE_MAP = {
  normal: 'Átlag',
  fire: 'Paprika',
  water: 'Fröccs',
  electric: 'Trafó',
  grass: 'Szotyi',
  ice: 'Fagyos',
  fighting: 'Kocsmai',
  poison: 'Dohány',
  ground: 'Aszfalt',
  flying: 'Galamb',
  psychic: 'Büro',
  bug: 'Rágcsáló',
  rock: 'Tégla',
  ghost: 'Fantom',
  dragon: 'Kriptid',
  dark: 'Aluljáró',
  steel: 'Bádog',
  fairy: 'Hungarikum'
};

// Exact stat key mapping from PokeAPI -> Csövimon StatKey
const STAT_KEY_MAP = {
  hp: 'hp',
  attack: 'atk',
  defense: 'def',
  'special-attack': 'spAtk',
  'special-defense': 'spDef',
  speed: 'spd'
};

const STAGE_KEY_MAP = {
  attack: 'atk',
  defense: 'def',
  'special-attack': 'spa',
  'special-defense': 'spd',
  speed: 'spe'
};

// All 114 unique Kanto #1–#150 abilities localized into Csövimon-world Hungarian!
const ABILITY_HU = {
  adaptability: ['Utcai Alkalmazkodás', 'A saját típusú támadások (STAB) 1,5× helyett 2×-es sebzést okoznak.'],
  aftermath: ['Visszacsapó Szikra', 'Ha érintéses támadás dönti ki, a támadó elveszti max HP-ja 25%-át.'],
  analytic: ['Megfontolt Elemzés', 'Ha utolsóként csap le a körben, a támadásai 1,3× erősebbek.'],
  'anger-point': ['Kocsmai Düh', 'Kritikus találat elszenvedésekor a Támadás azonnal +6 szintre ugrik.'],
  anticipation: ['Megérzés', 'Kiszúrja, ha az ellenfélnek szuperhatásos vagy együtéses KO skillje van.'],
  'arena-trap': ['Aluljáró Csapda', 'Megakadályozza a földön álló ellenfél elmenekülését.'],
  'battle-armor': ['Páncélmellény', 'Védve van a kritikus találatok ellen.'],
  'big-pecks': ['Vastag Mellény', 'A Védelem nem csökkenthető ellenfél támadásokkal.'],
  blaze: ['Parázsló Láng', 'Ha HP ≤ 33%, a Csípős (Paprika) támadások 1,5× erősebbek.'],
  chlorophyll: ['Napsütéses Turbó', 'Napos időben a Sebesség megduplázódik (2×).'],
  'clear-body': ['Tiszta Test', 'Az ellenfél nem csökkentheti a harci stat szinteket.'],
  'cloud-nine': ['Derült Fej', 'Semlegesíti a pályai időjárás hatásait.'],
  competitive: ['Dacos Versenyszellem', 'Ha egy statja csökken, a Sp. Támadás +2 szinttel nő.'],
  'compound-eyes': ['Sas-szemüveg', 'Minden támadás pontossága 1,3×-osára nő.'],
  'cursed-body': ['Elátkozott Aura', '30% eséllyel 4 körre letiltja a támadó legutóbbi skilljét.'],
  'cute-charm': ['Bájos Tekintet', 'Érintéskor 30% eséllyel elvarázsolja a támadót.'],
  damp: ['Vizes Zsebkendő', 'Megakadályozza az önmegsemmisítő robbanásokat.'],
  defiant: ['Keményfejű', 'Ha egy statja csökken, a Támadás +2 szinttel nő.'],
  download: ['Vonalkód Elemzés', 'Belépéskor az ellenfél gyengébb védelme alapján +1 Atk vagy +1 SpA.'],
  drought: ['Hőségriadó', 'Belépéskor erős napsütést idéz elő (5 kör).'],
  'dry-skin': ['Száraz Bőr', 'Fröccs támadás gyógyít (25%), de Paprika 1,25× sebez.'],
  'early-bird': ['Korpáshajnal', 'Kétszer olyan gyorsan ébred fel alvásból.'],
  'effect-spore': ['Penészspóra', 'Érintéskor 30% eséllyel mérgez, bénít vagy altat.'],
  filter: ['Szűrős Pajzs', 'A szuperhatásos találatok 25%-kal kevesebbet sebeznek.'],
  'flame-body': ['Forró Kabát', 'Érintéskor 30% eséllyel megégeti a támadót.'],
  'flash-fire': ['Tűzálló Láng', 'Immunis a Paprika támadásokra; ilyenkor saját Paprika skilljei 1,5× erősek.'],
  forewarn: ['Előrelátás', 'Felfedi az ellenfél legerősebb támadását.'],
  'friend-guard': ['Haveri Fedezék', 'Csökkenti a csapattársak által elszenvedett sebzést.'],
  frisk: ['Zsebkutatás', 'Megérzi az ellenfél felszerelését belépéskor.'],
  gluttony: ['Mohóság', 'Korábban fogyasztja el a bogyókat és italokat.'],
  guts: ['Utcai Kitartás', 'Státuszprobléma esetén a Támadás 1,5×-esére nő.'],
  harvest: ['Utánpótlás', 'Napos időben visszaszerzi az elhasznált bogyót.'],
  healer: ['Gyógyír', 'Kör végén 30% eséllyel gyógyítja a csapattárs státuszát.'],
  hustle: ['Kapodó Iram', 'Fizikai támadások 1,5× erősebbek, de pontosságuk 0,8×.'],
  hydration: ['Fröccs-frissítés', 'Esőben minden kör végén eltűnik a státuszhiba.'],
  'hyper-cutter': ['Éles Karom', 'A Támadás nem csökkenthető ellenfél által.'],
  'ice-body': ['Jégtömb', 'Hóviharban kör végén visszatölt 1/16 max HP-t.'],
  illuminate: ['Neon Fény', 'Növeli a vad találkozások esélyét és a pontosságot.'],
  immunity: ['Vasgyomor', 'Immunis a mérgezésre.'],
  imposter: ['Hasonmás Trükk', 'Belépéskor lemásolja az ellenfél alakját és statjait.'],
  infiltrator: ['Besurranó', 'Áttör az ellenfél pajzsain és fényfalain.'],
  'inner-focus': ['Összeszedettség', 'Nem tud meghátrálni (flinch) és immunis a Megfélemlítésre.'],
  insomnia: ['Alvászavar', 'Soha nem alszik el harc közben.'],
  intimidate: ['Rosszalló Tekintet', 'Belépéskor az ellenfél Támadása -1 szinttel csökken.'],
  'iron-fist': ['Vasközelű', 'Az ütés-alapú támadások 1,2× erősebbek.'],
  justified: ['Igazságérzet', 'Aluljáró találatkor a Támadás +1 szinttel nő.'],
  'keen-eye': ['Éles Szem', 'Nem csökkenthető a pontossága, átnéz a ködön.'],
  'leaf-guard': ['Levélpajzs', 'Napos időben immunis a státuszhibákra.'],
  levitate: ['Lebegés', 'Immunis az Utcai (Aszfalt) támadásokra.'],
  'lightning-rod': ['Villámhárító', 'Magához vonzza a Trafó skillt (0 sebzés, +1 SpA).'],
  limber: ['Hajlékonyság', 'Immunis a bénulásra.'],
  'liquid-ooze': ['Savas Trutyi', 'Az életerő-szívó támadások a támadót sebzik helyette.'],
  'magic-guard': ['Mágikus Védelem', 'Csak közvetlen támadásból kap sebzést (recoil/méreg nem hat).'],
  'magnet-pull': ['Mágneshúzás', 'Megakadályozza a Fémes (Bádog) ellenfél menekülését.'],
  'marvel-scale': ['Pikkelypajzs', 'Státuszhiba esetén a Védelem 1,5×-esére nő.'],
  'mold-breaker': ['Szabálytörő', 'Figyelmen kívül hagyja az ellenfél védelmi képességeit.'],
  moxie: ['Magabiztosság', 'Minden KO után a Támadás +1 szinttel nő.'],
  multiscale: ['Többrétegű Páncél', 'Teljes HP-n fele sebzést szenved el (0,5×).'],
  'natural-cure': ['Természetes Gyógyulás', 'Cserekor elmúlik minden státuszprobléma.'],
  'neutralizing-gas': ['Szaga Semlegesít', 'Kiiktatja az összes többi képesség hatását.'],
  'no-guard': ['Nyílt Sisak', 'Minden támadás (mindkét félnek) biztosan betalál.'],
  oblivious: ['Flegma', 'Immunis a bűbájra, cukkolásra és megfélemlítésre.'],
  overcoat: ['Esőkabát', 'Immunis az időjárás-sebzésre és a porokra.'],
  overgrow: ['Dús Burjánzás', 'Ha HP ≤ 33%, a Szotyis támadások 1,5× erősebbek.'],
  'own-tempo': ['Saját Tempó', 'Immunis a zavarodottságra és a megfélemlítésre.'],
  pickup: ['Kukázás', 'Harc után esélye van tárgyakat összeszedni.'],
  'poison-point': ['Mérgező Tüske', 'Érintéskor 30% eséllyel megmérgezi a támadót.'],
  'poison-touch': ['Dohányos Érintés', 'Saját érintéses támadásai 30% eséllyel mérgeznek.'],
  pressure: ['Tekintélynyomás', 'Az ellenfél támadásai 2 PP-t fogyasztanak.'],
  'quick-feet': ['Fürge Láb', 'Státuszhiba esetén a Sebesség 1,5×-esére nő.'],
  'rain-dish': ['Esővízgyűjtő', 'Esőben kör végén visszatölt 1/16 max HP-t.'],
  rattled: ['Megriadás', 'Rágcsáló/Fantom/Aluljáró találatkor +1 Sebesség.'],
  reckless: ['Megrögzött Vakmerőség', 'A visszarúgós (recoil) támadások 1,2× erősebbek.'],
  regenerator: ['Regeneráció', 'Cserekor visszatölti max HP-ja 33%-át.'],
  rivalry: ['Rivalizálás', 'Ugyanolyan típus/nem esetén +25% sebzés.'],
  'rock-head': ['Betonfej', 'Nem kap visszarúgás (recoil) sebzést.'],
  'run-away': ['Futás!', 'Vad harcokból mindig sikeresen elmenekül.'],
  'sand-force': ['Porvihar Erő', 'Homokviharban a Tégla/Aszfalt/Bádog skill 1,3× erős.'],
  'sand-rush': ['Homokroham', 'Homokviharban a Sebesség megduplázódik (2×).'],
  'sand-veil': ['Porfüggöny', 'Homokviharban +20% kitérés.'],
  scrappy: ['Bátor Pofozkodás', 'Átlag és Kocsmai skilljei a Fantomokat is eltalálják!'],
  'serene-grace': ['Áldott Szerencse', 'A támadások mellékhatási esélye megduplázódik (2×).'],
  'shed-skin': ['Vedlés', 'Kör végén 30% eséllyel meggyógyítja a státuszhibát.'],
  'sheer-force': ['Nyers Erő', 'Mellékhatás helyett a támadás 1,3× erősebb lesz!'],
  'shell-armor': ['Teknőspáncél', 'Immunis a kritikus találatokra.'],
  'shield-dust': ['Védőpor', 'Blokkolja az ellenfél támadásainak mellékhatásait.'],
  'skill-link': ['Sorozatlövő', 'A többszörösen találó támadások mindig max számmal csapnak le.'],
  sniper: ['Mesterlövész', 'Kritikus találat 1,5× helyett 2,25× sebzést okoz.'],
  'snow-cloak': ['Hólepel', 'Hóviharban +20% kitérés.'],
  'solar-power': ['Napelem', 'Napos időben a Sp. Támadás 1,5×, de 1/8 HP-t veszít.'],
  soundproof: ['Füldugó', 'Immunis a hangalapú támadásokra.'],
  static: ['Statikus Feszültség', 'Érintéskor 30% eséllyel megbénítja a támadót.'],
  steadfast: ['Állhatatosság', 'Meghátráláskor (flinch) a Sebesség +1 szinttel nő.'],
  stench: ['Sörszag', 'Támadásai 10% eséllyel meghátráltatják (flinch) az ellenfelet.'],
  'sticky-hold': ['Ragaszkodó Markolat', 'Tárgyait nem lehet elvenni vagy kiütni.'],
  sturdy: ['Kőszilárd', 'Teljes HP-n egyetlen találat sem tudja 1 HP alá ütni!'],
  swarm: ['Rajzás Ösztön', 'Ha HP ≤ 33%, a Rágcsáló támadások 1,5× erősebbek.'],
  'swift-swim': ['Gyorsúszó', 'Esőben a Sebesség megduplázódik (2×).'],
  synchronize: ['Szinkron', 'Égést, mérgezést vagy bénítást visszatükröz a támadóra.'],
  'tangled-feet': ['Kóválygás', 'Zavarodottság esetén könnyebben kitér.'],
  technician: ['Finomtechnika', 'A 60 vagy annál gyengébb támadások 1,5× erősebbek!'],
  'thick-fat': ['Vastag Zsír', 'A Paprika és Fagyos támadások csak fele sebzést okoznak (0,5×).'],
  'tinted-lens': ['Színezett Lencse', 'A nem túl hatásos (½×) találatok dupla sebzést okoznak.'],
  torrent: ['Fröccs-áradat', 'Ha HP ≤ 33%, a Fröccsös támadások 1,5× erősebbek.'],
  trace: ['Másolás', 'Belépéskor lemásolja az ellenfél képességét.'],
  unaware: ['Közönyös', 'Figyelmen kívül hagyja az ellenfél stat-szint módosításait.'],
  unburden: ['Könnyítés', 'Ha elhasználja tárgyát, megduplázza a Sebességét.'],
  unnerve: ['Idegesítés', 'Megakadályozza, hogy az ellenfél bogyót fogyasszon.'],
  'vital-spirit': ['Éber Lélek', 'Soha nem alszik el harc közben.'],
  'volt-absorb': ['Feszültség-nyelő', 'Trafó támadásnál sebzés helyett 25% HP-t gyógyít.'],
  'water-absorb': ['Víznyelő', 'Fröccs támadásnál sebzés helyett 25% HP-t gyógyít.'],
  'water-veil': ['Vízhártya', 'Immunis a megégésre.'],
  'weak-armor': ['Törékeny Páncél', 'Fizikai találatnál -1 Def, +2 Sebesség.'],
  'wonder-skin': ['Csodabőr', 'Az ellenfél státusz-skilljeinek pontossága max 50%.']
};

// Hungarian Csövimon-world names for all 394 moves (exact Pokémon mechanics preserved 100%!)
const MOVE_HU_NAME = {
  absorb: 'Korty-elszívás', acid: 'Savas Fröccs', 'acid-armor': 'Folyékony Pajzs', 'acid-spray': 'Savpermet',
  acupressure: 'Nyomáspont', 'aerial-ace': 'Sas-csapás', 'after-you': 'Előre Engedés', agility: 'Gyorsítás',
  'air-cutter': 'Szélvágás', 'air-slash': 'Léghasítás', 'ally-switch': 'Helycsere', amnesia: 'Rövidzárlat-feledés',
  'ancient-power': 'Őserő', 'aqua-jet': 'Szódasugár', 'aqua-ring': 'Habgyűrű', 'aqua-tail': 'Hordófarok',
  aromatherapy: 'Gyógyfüves Illat', assurance: 'Biztos Pofon', astonish: 'Megijesztés', 'aura-sphere': 'Auragömb',
  'aurora-beam': 'Sarki Sugár', 'axe-kick': 'Bárdrúgás', 'baby-doll-eyes': 'Boci Szemek', 'baton-pass': 'Staféta Csere',
  belch: 'Böfögés-robbanás', 'belly-drum': 'Hasdob', bind: 'Rászorítás', bite: 'Harapás',
  'blaze-kick': 'Lángrúgás', blizzard: 'Hóvihar', block: 'Útzár', 'body-slam': 'Testcsapás',
  'bone-rush': 'Csontroham', bonemerang: 'Bumeráng-csont', 'brave-bird': 'Vakmerő Szárny', 'brick-break': 'Téglatörés',
  brine: 'Sós Lé', 'bubble-beam': 'Buboréksugár', 'bug-bite': 'Csípés', 'bug-buzz': 'Zümmögő Hullám',
  'bulk-up': 'Gyúrás', bulldoze: 'Buldózer', 'bullet-punch': 'Villámököl', 'bullet-seed': 'Szotyisorozat',
  'calm-mind': 'Nyugodt Elme', charge: 'Feltöltés', 'charge-beam': 'Töltő Sugár', charm: 'Bájos Mosoly',
  'clear-smog': 'Füsttisztítás', 'close-combat': 'Közelharc', coil: 'Összegömbölyödés', 'confuse-ray': 'Zavaró Fény',
  confusion: 'Zavarkeltés', conversion: 'Átalakulás', 'conversion-2': 'Átalakulás II', copycat: 'Utánzás',
  'cosmic-power': 'Kozmikus Erő', counter: 'Kontra', covet: 'Cselezős Lopás', crabhammer: 'Rákolló-csapás',
  'cross-chop': 'Keresztvágás', 'cross-poison': 'Keresztméreg', crunch: 'Roppanás', 'crush-claw': 'Zúzó Karom',
  curse: 'Átok', cut: 'Metszés', 'dark-pulse': 'Sötét Pulzus', 'dazzling-gleam': 'Vakító Fény',
  'defense-curl': 'Összehúzódás', 'destiny-bond': 'Sorskötés', detect: 'Kivédés', dig: 'Ásás',
  disable: 'Letiltás', 'disarming-voice': 'Elbűvölő Hang', discharge: 'Kisülés', dive: 'Alámerülés',
  'double-edge': 'Kétélű Roham', 'double-hit': 'Duplacsapás', 'double-kick': 'Duplarúgás', 'double-team': 'Kettős Árnyék',
  'dragon-breath': 'Sárkánylehelet', 'dragon-claw': 'Sárkánykarom', 'dragon-dance': 'Sárkánytánc', 'dragon-pulse': 'Sárkánypulzus',
  'dragon-rush': 'Sárkányroham', 'dragon-tail': 'Sárkányfarok', 'drain-punch': 'Szívó Ököl', 'dream-eater': 'Álomfaló',
  'drill-peck': 'Fúrócsőr', 'drill-run': 'Fúróroham', 'dual-chop': 'Kettős Ütés', 'dynamic-punch': 'Dinamikus Ököl',
  'earth-power': 'Földi Erő', earthquake: 'Földrengés', 'echoed-voice': 'Visszhangzó Hang', 'eerie-impulse': 'Baljós Impulzus',
  'electric-terrain': 'Trafós Talaj', 'electro-ball': 'Villanylabda', ember: 'Parázs', encore: 'Ráadás',
  endeavor: 'Minden Egy Lapon', endure: 'Kitartás', explosion: 'Nagy Robbantás', extrasensory: 'Hatodik Érzék',
  'extreme-speed': 'Szupersebesség', 'fake-out': 'Váratlan Pofon', 'fake-tears': 'Krokodilkönny', 'false-swipe': 'Kímélő Vágás',
  'feather-dance': 'Toll-tánc', feint: 'Cselezés', 'fell-stinger': 'Végzetes Fullánk', 'final-gambit': 'Végső Áldozat',
  'fire-blast': 'Tűzvihar', 'fire-fang': 'Tüzes Agyar', 'fire-punch': 'Lángököl', 'fire-spin': 'Tűzörvény',
  fissure: 'Hasadék', flail: 'Kétségbeesett Csapás', 'flame-charge': 'Lángroham', 'flame-wheel': 'Lángkerék',
  flamethrower: 'Lángszóró', 'flare-blitz': 'Tüzes Villám', 'flash-cannon': 'Fémágyú', flatter: 'Hízelgés',
  fling: 'Eldobás', 'focus-energy': 'Összpontosítás', 'focus-punch': 'Fókusz Ököl', 'follow-me': 'Figyelemfelkeltés',
  'freeze-dry': 'Fagyasztva Szárítás', 'fury-attack': 'Dühös Támadás', 'fury-cutter': 'Dühös Vágás', 'fury-swipes': 'Dühös Karmolás',
  'future-sight': 'Jövőbelátás', 'gastro-acid': 'Gyomorsav', 'giga-drain': 'Nagy Elszívás', 'giga-impact': 'Óriás Becsapódás',
  glare: 'Félelmetes Pillantás', 'grassy-terrain': 'Füves Talaj', gravity: 'Gravitáció', growl: 'Morgás',
  growth: 'Növekedés', 'guard-swap': 'Védelem-csere', guillotine: 'Guillotine', 'gunk-shot': 'Szemétlövés',
  gust: 'Széllökés', 'gyro-ball': 'Pörgő Golyó', 'hammer-arm': 'Kalapácskar', harden: 'Megkeményedés',
  haze: 'Ködösítés', headbutt: 'Fejelés', 'heal-pulse': 'Gyógyító Hullám', 'healing-wish': 'Gyógykívánság',
  'heat-wave': 'Hőhullám', 'heavy-slam': 'Súlyos Csapás', 'helping-hand': 'Segítő Kéz', hex: 'Rontás',
  'high-horsepower': 'Nagy Lóerő', 'high-jump-kick': 'Ugró Térdrúgás', 'horn-attack': 'Szarv-támadás', 'horn-drill': 'Szarvfúró',
  howl: 'Üvöltés', hurricane: 'Hurrikán', 'hydro-pump': 'Vízágyú', 'hyper-beam': 'Hipersugár',
  'hyper-fang': 'Szuper Agyar', 'hyper-voice': 'Hangerőrobbanás', hypnosis: 'Hipnózis', 'ice-beam': 'Jégsugár',
  'ice-fang': 'Jégagyar', 'ice-punch': 'Jégököl', 'ice-shard': 'Jégszilánk', 'icicle-crash': 'Jégcsap-zuhogás',
  'icicle-spear': 'Jégdárda', 'icy-wind': 'Jeges Szél', imprison: 'Lezárás', incinerate: 'Elhamvasztás',
  inferno: 'Pokoltűz', ingrain: 'Gyökeresedés', 'iron-defense': 'Vasvédelem', 'iron-head': 'Vasfej',
  'iron-tail': 'Vasfarok', kinesis: 'Kanálhajlítás', 'knock-off': 'Kiütés', 'last-resort': 'Végső Eszköz',
  'lava-plume': 'Lávacsóva', 'leaf-blade': 'Levélpenge', 'leaf-storm': 'Levélvihar', 'leech-life': 'Életerő-szívás',
  'leech-seed': 'Parazita Mag', leer: 'Méregetés', lick: 'Nyalás', 'life-dew': 'Életcsepp',
  'light-screen': 'Fényfal', liquidation: 'Vízlökés', 'lock-on': 'Ráfixálás', 'lovely-kiss': 'Álompuszi',
  'low-kick': 'Bokarúgás', 'low-sweep': 'Alsó Seprés', 'mach-punch': 'Villámgyors Ököl', 'magnet-rise': 'Mágneses Lebegés',
  'magnetic-flux': 'Mágneses Hullám', 'mean-look': 'Gonosz Tekintet', 'mega-drain': 'Mega Elszívás', 'mega-kick': 'Mega Rúgás',
  'mega-punch': 'Mega Ököl', megahorn: 'Óriásszarv', memento: 'Búcsúajándék', 'metal-claw': 'Fémkarom',
  'metal-sound': 'Fémes Csikorgás', 'meteor-mash': 'Meteorpofon', metronome: 'Metronóm', mimic: 'Majmolás',
  minimize: 'Összemegy', 'mirror-coat': 'Tükörpajzs', 'mirror-move': 'Tükörtámadás', mist: 'Pára',
  moonblast: 'Holdfénycsapás', moonlight: 'Holdfény', 'mud-shot': 'Sárlövés', 'mud-slap': 'Sárpofon',
  'muddy-water': 'Sáros Ár', 'nasty-plot': 'Alattomos Terv', 'night-shade': 'Éjszakai Árny', 'night-slash': 'Éjszakai Vágás',
  nuzzle: 'Dörgölőzés', outrage: 'Őrjöngés', overheat: 'Túlhevülés', 'pay-day': 'Aprópénz-zápor',
  payback: 'Visszavágás', peck: 'Csípés', 'perish-song': 'Végzetdala', 'petal-blizzard': 'Sziromvihar',
  'petal-dance': 'Sziromtánc', 'pin-missile': 'Tűrakéta', 'play-nice': 'Barátságos Szó', 'play-rough': 'Durva Játék',
  pluck: 'Csippentés', 'poison-fang': 'Méregagyar', 'poison-gas': 'Mérgező Gáz', 'poison-jab': 'Méregszúrás',
  'poison-powder': 'Méregpor', 'poison-sting': 'Méregfullánk', pound: 'Csapás', 'powder-snow': 'Porhó',
  'power-gem': 'Kristálysugár', 'power-swap': 'Erőcsere', 'power-whip': 'Erős Ostor', protect: 'Védekezés',
  psybeam: 'Pszisugár', 'psych-up': 'Lelki Átvétel', psychic: 'Pszichózis', 'psycho-cut': 'Pszivágás',
  psyshock: 'Pszisokk', psystrike: 'Pszicsapás', pursuit: 'Üldözés', 'quick-attack': 'Gyors Támadás',
  'quick-guard': 'Gyors Pajzs', 'quiver-dance': 'Szárnytánc', rage: 'Harag', 'rage-fist': 'Dühököl',
  'rage-powder': 'Provokáló Por', 'raging-bull': 'Bősz Bika', 'rain-dance': 'Esőtánc', 'rapid-spin': 'Gyors Pörgés',
  'razor-leaf': 'Pengelevél', 'razor-shell': 'Pengekagyló', recover: 'Felépülés', recycle: 'Újrahasznosítás',
  reflect: 'Visszaverő Fal', 'reflect-type': 'Típus-tükrözés', rest: 'Szunyókálás', retaliate: 'Megtorlás',
  revenge: 'Bosszú', reversal: 'Visszafordítás', roar: 'Ordítás', 'rock-blast': 'Kősorozat',
  'rock-polish': 'Kőcsiszolás', 'rock-slide': 'Kőomlás', 'rock-throw': 'Kődobás', 'role-play': 'Szerepjáték',
  rollout: 'Gurulás', roost: 'Pihenő', round: 'Kórus', safeguard: 'Védőmező',
  'sand-attack': 'Homokdobás', 'sand-tomb': 'Homoksír', sandstorm: 'Homokvihar', 'scary-face': 'Rémisztő Arc',
  scratch: 'Karmolás', screech: 'Sikoly', 'seed-bomb': 'Magbomba', 'seismic-toss': 'Szeizmikus Dobás',
  'self-destruct': 'Önmegsemmisítés', 'shadow-ball': 'Árnyékgömb', 'shadow-punch': 'Árnyékököl', 'sheer-cold': 'Abszolút Fagy',
  'shell-smash': 'Páncéltörés', 'shock-wave': 'Sokkhullám', sing: 'Ének', 'sky-attack': 'Égi Támadás',
  'slack-off': 'Lustálkodás', slam: 'Odasújtás', slash: 'Vágás', 'sleep-powder': 'Altatópor',
  'sleep-talk': 'Alvajárás', sludge: 'Iszap', 'sludge-bomb': 'Iszapbomba', 'sludge-wave': 'Iszaphullám',
  'smack-down': 'Leverés', 'smart-strike': 'Precíz Döfés', smog: 'Szmog', smokescreen: 'Füstfüggöny',
  snore: 'Horkolás', snowscape: 'Havazás', soak: 'Eláztatás', 'soft-boiled': 'Lágytojás',
  'solar-beam': 'Napsugár', spark: 'Szikra', spikes: 'Szögesdrót', 'spit-up': 'Kiköpés',
  spite: 'Rosszindulat', splash: 'Fröccsenés', spore: 'Spóra', 'stealth-rock': 'Rejtett Kavics',
  stockpile: 'Raktározás', stomp: 'Taposás', 'stomping-tantrum': 'Toporzékolás', 'stone-edge': 'Kőperem',
  'stored-power': 'Tárolt Erő', 'storm-throw': 'Vihardobás', strength: 'Nyers Erő', 'string-shot': 'Fonalvetés',
  'stun-spore': 'Bénító Por', submission: 'Leigázás', 'sucker-punch': 'Lesből Ütés', 'sunny-day': 'Napos Idő',
  'super-fang': 'Fél-harapás', superpower: 'Szupererő', supersonic: 'Ultrahang', surf: 'Szörfhullám',
  swagger: 'Képzelgés', swallow: 'Lenyelés', 'sweet-kiss': 'Édes Csók', 'sweet-scent': 'Édes Illat',
  swift: 'Csillagsugár', switcheroo: 'Cserebere', 'swords-dance': 'Kardtánc', synthesis: 'Fotoszintézis',
  tackle: 'Lökés', 'tail-whip': 'Farokcsóválás', tailwind: 'Hátszél', 'take-down': 'Roham',
  taunt: 'Cukkolás', 'teeter-dance': 'Tántorgás', teleport: 'Teleport', thrash: 'Dühöngés',
  thunder: 'Mennydörgés', 'thunder-fang': 'Villámagyar', 'thunder-punch': 'Villámököl', 'thunder-shock': 'Áramütés',
  'thunder-wave': 'Bénító Hullám', thunderbolt: 'Villámcsapás', tickle: 'Csiklandozás', toxic: 'Súlyos Méreg',
  'toxic-spikes': 'Mérgező Szögek', transform: 'Átalakítás', 'tri-attack': 'Tripla Támadás', twineedle: 'Ikerfullánk',
  twister: 'Forgószél', uproar: 'Lárma', 'vacuum-wave': 'Vákuumhullám', venoshock: 'Méregsokk',
  'vice-grip': 'Satu', 'vine-whip': 'Indaostor', 'vital-throw': 'Fordított Dobás', 'water-gun': 'Vízpisztoly',
  'water-pulse': 'Vízpulzus', waterfall: 'Vízesés', 'wave-crash': 'Hullámcsapás', whirlpool: 'Örvény',
  whirlwind: 'Szélvész', 'wide-guard': 'Széles Pajzs', 'will-o-wisp': 'Lidércfény', 'wing-attack': 'Szárnycsapás',
  withdraw: 'Visszahúzódás', 'wonder-room': 'Csodaszoba', 'wood-hammer': 'Fakalapács', 'work-up': 'Bemelegítés',
  'worry-seed': 'Aggódó Mag', wrap: 'Betekerés', 'x-scissor': 'X-Olló', yawn: 'Ásítás',
  'zap-cannon': 'Áramágyú', 'zen-headbutt': 'Zen Fejelés'
};

function prettyMoveName(slug) {
  return MOVE_HU_NAME[slug] || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

const AILMENT_MAP = {
  burn: 'burn',
  poison: 'poison',
  paralysis: 'paralysis',
  sleep: 'sleep',
  freeze: 'freeze',
  confusion: 'confusion',
  'bad-poison': 'bad_poison'
};

const WEATHER_MOVES = {
  'sunny-day': 'sun',
  'rain-dance': 'rain',
  sandstorm: 'sand',
  snowscape: 'snow'
};

const SELF_BUFF_SLUGS = new Set([
  'swords-dance', 'dragon-dance', 'quiver-dance', 'calm-mind', 'nasty-plot', 'bulk-up',
  'coil', 'agility', 'rock-polish', 'amnesia', 'iron-defense', 'acid-armor', 'harden',
  'withdraw', 'defense-curl', 'barrier', 'growth', 'work-up', 'charge', 'shell-smash',
  'curse', 'cosmic-power', 'minimize', 'double-team', 'focus-energy', 'belly-drum',
  'stockpile', 'acupressure', 'close-combat', 'superpower', 'overheat', 'leaf-storm',
  'flare-blitz', 'hammer-arm', 'flame-charge', 'power-up-punch', 'trailblaze', 'ancient-power',
  'charge-beam', 'meteor-mash', 'metal-claw', 'steel-wing'
]);

const FIXED_LEVEL_MOVES = new Set(['seismic-toss', 'night-shade']);
const HALF_HP_MOVES = new Set(['super-fang']);
const SELF_KO_MOVES = new Set(['explosion', 'self-destruct', 'memento', 'healing-wish', 'final-gambit']);

// Build Hungarian descriptions summarizing exact PokeAPI effects
const STAT_HU_SHORT = { atk: 'Támadás', def: 'Védelem', spa: 'Sp. Támadás', spd: 'Sp. Védelem', spe: 'Sebesség' };
const AILMENT_HU = {
  burn: 'égés',
  poison: 'mérgezés',
  bad_poison: 'súlyos mérgezés',
  paralysis: 'bénulás',
  sleep: 'alvás',
  freeze: 'fagyás',
  confusion: 'zavarodottság'
};

const generatedMoves = {};
for (const [slug, m] of Object.entries(raw.moves)) {
  const moveId = `pk_${slug.replace(/-/g, '_')}`;
  const huType = TYPE_MAP[m.type] || 'Átlag';
  const category = m.damage_class === 'physical' ? 'physical' : m.damage_class === 'special' ? 'special' : 'status';
  const power = m.power ?? 0;
  const accuracy = m.accuracy ?? 100;
  const maxPp = m.pp ?? 15;
  const priority = m.priority || 0;
  const meta = m.meta || {};
  const drainRaw = meta.drain || 0; // negative = recoil, positive = drain!
  const recoilPercent = drainRaw < 0 ? Math.abs(drainRaw) / 100 : undefined;
  const drainPercent = drainRaw > 0 ? drainRaw / 100 : undefined;
  const healPercent = meta.healing > 0 ? meta.healing / 100 : undefined;
  const flinchChance = meta.flinch_chance > 0 ? meta.flinch_chance / 100 : undefined;
  const critRate = meta.crit_rate > 0 ? meta.crit_rate : undefined;
  const minHits = meta.min_hits || undefined;
  const maxHits = meta.max_hits || undefined;
  const oneHitKo = meta.category === 'ohko' ? true : undefined;
  const setsWeather = WEATHER_MOVES[slug] || undefined;

  let statusAilment;
  let statusChance;
  if (meta.ailment && AILMENT_MAP[meta.ailment]) {
    statusAilment = AILMENT_MAP[meta.ailment];
    if (slug === 'toxic') statusAilment = 'bad_poison';
    const rawChance = meta.ailment_chance || m.effect_chance || (category === 'status' ? 100 : 0);
    statusChance = rawChance > 0 ? rawChance / 100 : (category === 'status' ? 1 : 0);
  }

  // Stat stage changes (separate self vs enemy accurately!)
  const selfStages = {};
  const enemyStages = {};
  const isOpponentTarget =
    m.target === 'selected-pokemon' ||
    m.target === 'all-opponents' ||
    m.target === 'all-other-pokemon' ||
    m.target === 'random-opponent' ||
    m.target === 'opponents-field';
  const isUserTarget =
    m.target === 'user' ||
    m.target === 'users-field' ||
    m.target === 'user-and-allies' ||
    m.target === 'user-or-ally';
  const isSelfMove = isUserTarget || SELF_BUFF_SLUGS.has(slug);
  const statChance = meta.stat_chance || m.effect_chance || 0;

  if (Array.isArray(m.stat_changes) && m.stat_changes.length > 0) {
    for (const sc of m.stat_changes) {
      const k = STAGE_KEY_MAP[sc.stat];
      if (!k || !sc.change) continue;
      if (isSelfMove) {
        selfStages[k] = sc.change;
      } else if (slug === 'swagger' || slug === 'flatter') {
        enemyStages[k] = sc.change;
      } else if (sc.change < 0 && isOpponentTarget) {
        enemyStages[k] = sc.change;
      } else if (sc.change > 0 && category !== 'status') {
        // Damaging moves with positive stat changes (e.g. Trailblaze, Charge Beam, Ancient Power) buff the user
        selfStages[k] = sc.change;
      } else if (sc.change > 0 && isUserTarget) {
        selfStages[k] = sc.change;
      } else {
        enemyStages[k] = sc.change;
      }
    }
  }
  if (slug === 'growl') { delete selfStages.atk; enemyStages.atk = -1; }
  if (slug === 'tail-whip' || slug === 'leer') { delete selfStages.def; enemyStages.def = -1; }
  if (slug === 'curse' && huType === 'Fantom') {
    // Curse is special for ghosts
  } else if (slug === 'curse') {
    selfStages.atk = 1;
    selfStages.def = 1;
    selfStages.spe = -1;
  }

  // Exact cooldown turns for recharge moves (Hyper Beam / Giga Impact)
  const rechargeMoves = new Set(['hyper-beam', 'giga-impact', 'frenzy-plant', 'blast-burn', 'hydro-cannon']);
  const cooldownTurns = rechargeMoves.has(slug) ? 1 : undefined;

  const huName = prettyMoveName(slug);
  const descParts = [];
  if (category === 'physical' && power > 0) descParts.push(`Fizikai támadás (Erő: ${power}, Pontosság: ${accuracy}%).`);
  else if (category === 'special' && power > 0) descParts.push(`Speciális támadás (Erő: ${power}, Pontosság: ${accuracy}%).`);
  else if (oneHitKo) descParts.push(`Azonnali KO esély (${accuracy}% pontosság).`);
  else if (FIXED_LEVEL_MOVES.has(slug)) descParts.push(`Fix sebzés, amely megegyezik a támadó szintjével.`);
  else if (HALF_HP_MOVES.has(slug)) descParts.push(`Az ellenfél aktuális HP-jának felét veszi el.`);
  else descParts.push(`Státusz/taktikai mozdulat (Pontosság: ${accuracy}%).`);

  if (priority) descParts.push(`Elsőbbség: ${priority > 0 ? '+' : ''}${priority}.`);
  if (minHits && maxHits) descParts.push(`${minHits === maxHits ? minHits : `${minHits}–${maxHits}`}× talál.`);
  if (drainPercent) descParts.push(`A sebzés ${Math.round(drainPercent * 100)}%-át visszagyógyítja.`);
  if (recoilPercent) descParts.push(`${Math.round(recoilPercent * 100)}% visszarúgás (recoil).`);
  if (healPercent) descParts.push(`Visszatölti a max HP ${Math.round(healPercent * 100)}%-át.`);
  if (flinchChance) descParts.push(`${Math.round(flinchChance * 100)}% meghátrálás (flinch) esély.`);
  if (statusAilment && statusChance) {
    descParts.push(`${Math.round(statusChance * 100)}% eséllyel: ${AILMENT_HU[statusAilment] || statusAilment}.`);
  }
  if (critRate) descParts.push(`Növelt kritikus esély.`);
  if (cooldownTurns) descParts.push(`Következő körben pihen.`);
  if (setsWeather) descParts.push(`Időjárást vált (${setsWeather}).`);
  if (SELF_KO_MOVES.has(slug)) descParts.push(`Használat után a támadó kidől.`);

  const selfEntries = Object.entries(selfStages);
  if (selfEntries.length > 0) {
    const label = selfEntries.map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${STAT_HU_SHORT[k === 'spa' ? 'spa' : k === 'spd' ? 'spd' : k === 'spe' ? 'spe' : k]}`).join(', ');
    descParts.push(`Saját: ${label}${statChance && statChance < 100 ? ` (${statChance}%)` : ''}.`);
  }
  const enemyEntries = Object.entries(enemyStages);
  if (enemyEntries.length > 0) {
    const label = enemyEntries.map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${STAT_HU_SHORT[k === 'spa' ? 'spa' : k === 'spd' ? 'spd' : k === 'spe' ? 'spe' : k]}`).join(', ');
    descParts.push(`Ellenfél: ${label}${statChance && statChance < 100 ? ` (${statChance}%)` : ''}.`);
  }

  const entry = {
    id: moveId,
    name: huName,
    type: huType,
    category,
    power,
    accuracy,
    maxPp,
    ...(priority ? { priority } : {}),
    ...(healPercent ? { healPercent } : {}),
    ...(recoilPercent ? { recoilPercent } : {}),
    ...(drainPercent ? { drainPercent } : {}),
    ...(flinchChance ? { flinchChance } : {}),
    ...(cooldownTurns ? { cooldownTurns } : {}),
    ...(critRate ? { critRate } : {}),
    ...(minHits ? { minHits } : {}),
    ...(maxHits ? { maxHits } : {}),
    ...(statusAilment ? { statusAilment, statusChance: statusChance ?? 1 } : {}),
    ...(statChance && statChance < 100 && (selfEntries.length > 0 || enemyEntries.length > 0) ? { statChance: statChance / 100 } : {}),
    ...(selfEntries.length > 0 ? { statStages: selfStages } : {}),
    ...(enemyEntries.length > 0 ? { enemyStatStages: enemyStages } : {}),
    ...(oneHitKo ? { oneHitKo: true } : {}),
    ...(FIXED_LEVEL_MOVES.has(slug) ? { fixedDamageLevel: true } : {}),
    ...(HALF_HP_MOVES.has(slug) ? { halfCurrentHp: true } : {}),
    ...(SELF_KO_MOVES.has(slug) ? { selfKo: true } : {}),
    ...(setsWeather ? { setsWeather } : {}),
    description: descParts.join(' '),
    battleFlavor: `bevetette: ${huName}!`
  };
  generatedMoves[moveId] = entry;
}

// Build evolution map from PokeAPI evolution chains (filtered to Kanto #1–#150)
const pokemonByName = Object.fromEntries(raw.pokemon.map((p) => [p.name, p]));
const speciesById = Object.fromEntries(raw.species.map((s) => [s.id, s]));
const evoEdges = new Map(); // kantoId -> [{ targetId, level, label }]
const evolvesFromMap = new Map(); // kantoId -> prevKantoId

function walkChain(node) {
  const fromPoke = pokemonByName[node.species.name];
  for (const child of node.evolves_to || []) {
    const toPoke = pokemonByName[child.species.name];
    if (fromPoke && toPoke && fromPoke.id <= 150 && toPoke.id <= 150) {
      const det = child.evolution_details?.[0];
      let level = det?.min_level ?? null;
      let label = 'Szintlépéssel';
      if (!level) {
        if (det?.trigger?.name === 'use-item') {
          level = fromPoke.id === 133 ? 22 : fromPoke.id === 25 ? 24 : 28;
          label = 'Kővel / Lv.' + level;
        } else if (det?.trigger?.name === 'trade') {
          level = 32;
          label = 'Csere / Lv. 32';
        } else if (det?.min_happiness) {
          level = 24;
          label = 'Barátság / Lv. 24';
        } else {
          level = 28;
          label = 'Lv. ' + level;
        }
      }
      if (!evoEdges.has(fromPoke.id)) evoEdges.set(fromPoke.id, []);
      evoEdges.get(fromPoke.id).push({ targetId: toPoke.id, level, label });
      evolvesFromMap.set(toPoke.id, fromPoke.id);
    }
    walkChain(child);
  }
}
for (const chain of raw.evoChains) walkChain(chain);

// Build species data indexed by Csövimon ID
const kantoSpeciesData = {};
for (let id = 1; id <= 150; id++) {
  const csovId = KANTO_TO_CSOVIMON[id];
  const p = raw.pokemon[id - 1];
  const sp = speciesById[id];
  const primaryType = TYPE_MAP[p.types[0]] || 'Átlag';
  const secondaryType = p.types[1] ? TYPE_MAP[p.types[1]] : undefined;
  const stats = {
    hp: p.stats.hp,
    atk: p.stats.attack,
    def: p.stats.defense,
    spAtk: p.stats['special-attack'],
    spDef: p.stats['special-defense'],
    spd: p.stats.speed
  };
  const evYield = {};
  for (const [k, v] of Object.entries(p.effort || {})) {
    const mapped = STAT_KEY_MAP[k];
    if (mapped && v > 0) evYield[mapped] = v;
  }

  const abilities = p.abilities.map((a) => ({
    id: a.name,
    isHidden: Boolean(a.isHidden)
  }));

  const prevId = evolvesFromMap.get(id);
  const nextEdges = evoEdges.get(id) || [];
  let evolutionStage = 1;
  if (prevId) {
    evolutionStage = evolvesFromMap.has(prevId) ? 3 : 2;
  }

  const levelUpLearnset = p.moves.levelUp
    .filter((e) => generatedMoves[`pk_${e.move.replace(/-/g, '_')}`])
    .map((e) => ({
      level: Math.max(1, e.level),
      moveId: `pk_${e.move.replace(/-/g, '_')}`,
      source: e.level === 0 ? 'evolution' : 'level'
    }));

  const tmMoves = p.moves.machines
    .map((m) => `pk_${m.replace(/-/g, '_')}`)
    .filter((mId) => Boolean(generatedMoves[mId]));

  // Pick a clean default 4-move list (latest level-up moves up to 4)
  const defaultMoves = levelUpLearnset.slice(0, 4).map((e) => e.moveId);

  kantoSpeciesData[csovId] = {
    pokemonId: id,
    dexNumber: id,
    type: primaryType,
    ...(secondaryType ? { secondaryType } : {}),
    baseHp: stats.hp,
    baseAtk: stats.atk,
    baseDef: stats.def,
    baseSpAtk: stats.spAtk,
    baseSpDef: stats.spDef,
    baseSpd: stats.spd,
    baseExperience: p.base_experience || 64,
    catchRate: sp.capture_rate,
    isLegendary: Boolean(sp.is_legendary || sp.is_mythical),
    evYield,
    abilities,
    evolutionStage,
    ...(prevId ? { evolvesFrom: KANTO_TO_CSOVIMON[prevId] } : {}),
    ...(nextEdges.length === 1
      ? { evolvesTo: KANTO_TO_CSOVIMON[nextEdges[0].targetId], evolveLevel: nextEdges[0].level }
      : {}),
    ...(nextEdges.length > 1
      ? {
          evolvesTo: KANTO_TO_CSOVIMON[nextEdges[0].targetId],
          evolveLevel: nextEdges[0].level,
          branchEvolutions: nextEdges.map((e) => ({
            speciesId: KANTO_TO_CSOVIMON[e.targetId],
            level: e.level,
            label: e.label
          }))
        }
      : {}),
    moves: defaultMoves.length > 0 ? defaultMoves : ['pk_tackle'],
    levelUpLearnset,
    tmMoves
  };
}

// Write src/data/abilities.ts
const abilitiesObj = {};
for (const slug of Object.keys(raw.abilities).sort()) {
  const pair = ABILITY_HU[slug] || [slug.replace(/-/g, ' '), raw.abilities[slug].effect];
  abilitiesObj[slug] = {
    id: slug,
    name: pair[0],
    description: pair[1]
  };
}
fs.writeFileSync(
  'src/data/abilities.ts',
  `// Auto-generated from PokeAPI (Kanto #1–#150 abilities, Hungarian Csövimon-world localization)
export interface AbilityDef {
  id: string;
  name: string;
  description: string;
}

export const ABILITIES: Record<string, AbilityDef> = ${JSON.stringify(abilitiesObj, null, 2)};

export function getAbility(id?: string): AbilityDef | undefined {
  if (!id) return undefined;
  return ABILITIES[id];
}
`
);

// Write src/data/kantoMapping.ts
const csovimonToKanto = Object.fromEntries(
  Object.entries(KANTO_TO_CSOVIMON).map(([k, v]) => [v, Number(k)])
);
fs.writeFileSync(
  'src/data/kantoMapping.ts',
  `// Verified 1:1 bijection between all 150 Csövimon species IDs and Kanto Pokémon #1–#150 (PokeAPI)
export const KANTO_TO_CSOVIMON: Record<number, string> = ${JSON.stringify(KANTO_TO_CSOVIMON, null, 2)};

export const CSOVIMON_TO_KANTO: Record<string, number> = ${JSON.stringify(csovimonToKanto, null, 2)};
`
);

// Write src/data/kantoMoves.generated.ts
fs.writeFileSync(
  'src/data/kantoMoves.generated.ts',
  `// Auto-generated from PokeAPI — exact Kanto #1–#150 move data mapped 1:1 to Csövimon types & Hungarian names
import { Move } from '../types/game';

export const KANTO_MOVES: Record<string, Move> = ${JSON.stringify(generatedMoves, null, 2)};
`
);

// Write src/data/kantoSpeciesData.generated.ts
fs.writeFileSync(
  'src/data/kantoSpeciesData.generated.ts',
  `// Auto-generated from PokeAPI — exact Kanto #1–#150 stats, types, abilities, evolutions, EV yields & learnsets
import { CreatureAbilitySlot, CreatureType, LearnsetEntry, StatBlock } from '../types/game';

export interface KantoSpeciesOverride {
  pokemonId: number;
  dexNumber: number;
  type: CreatureType;
  secondaryType?: CreatureType;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpAtk: number;
  baseSpDef: number;
  baseSpd: number;
  baseExperience: number;
  catchRate: number;
  isLegendary: boolean;
  evYield: Partial<StatBlock>;
  abilities: CreatureAbilitySlot[];
  evolutionStage: 1 | 2 | 3;
  evolvesFrom?: string;
  evolvesTo?: string;
  evolveLevel?: number;
  branchEvolutions?: { speciesId: string; level: number; label: string }[];
  moves: string[];
  levelUpLearnset: LearnsetEntry[];
  tmMoves: string[];
}

export const KANTO_SPECIES_DATA: Record<string, KantoSpeciesOverride> = ${JSON.stringify(kantoSpeciesData, null, 2)};
`
);

console.log('✓ Generated:');
console.log('  - src/data/abilities.ts (' + Object.keys(abilitiesObj).length + ' abilities)');
console.log('  - src/data/kantoMapping.ts (150 pairs)');
console.log('  - src/data/kantoMoves.generated.ts (' + Object.keys(generatedMoves).length + ' moves)');
console.log('  - src/data/kantoSpeciesData.generated.ts (' + Object.keys(kantoSpeciesData).length + ' species)');
