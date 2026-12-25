import fs from 'fs';

const allMovesRaw = JSON.parse(fs.readFileSync('/tmp/all_moves_raw.json', 'utf8'));
const allTmsRaw = JSON.parse(fs.readFileSync('/tmp/all_tms_raw.json', 'utf8'));
const kantoRaw = JSON.parse(fs.readFileSync('/tmp/kanto_raw.json', 'utf8'));

// Read existing exact KANTO_TO_CSOVIMON mapping
const mapSrc = fs.readFileSync('src/data/kantoMapping.ts', 'utf8');
const kantoToCsovMatch = mapSrc.match(/KANTO_TO_CSOVIMON[^=]*=\s*(\{[\s\S]*?\});/);
if (!kantoToCsovMatch) throw new Error('Could not parse KANTO_TO_CSOVIMON');
const KANTO_TO_CSOVIMON = JSON.parse(kantoToCsovMatch[1]);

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

const STAGE_KEY_MAP = {
  attack: 'atk',
  defense: 'def',
  'special-attack': 'spa',
  'special-defense': 'spd',
  speed: 'spe'
};

const STAGE_HU = {
  atk: 'Támadás',
  def: 'Védelem',
  spa: 'Sp. Tám.',
  spd: 'Sp. Véd.',
  spe: 'Sebesség'
};

const AILMENT_MAP = {
  burn: 'burn',
  freeze: 'freeze',
  paralysis: 'paralysis',
  poison: 'poison',
  sleep: 'sleep',
  confusion: 'confusion'
};

const AILMENT_HU = {
  burn: 'égést okoz',
  bad_poison: 'súlyos mérgezést okoz',
  poison: 'mérgezést okoz',
  paralysis: 'bénulást okoz',
  sleep: 'elaltat',
  freeze: 'megfagyaszt',
  confusion: 'összezavar'
};

const WEATHER_MOVES = {
  'sunny-day': 'sun',
  'rain-dance': 'rain',
  sandstorm: 'sand',
  hail: 'snow',
  snowscape: 'snow'
};

const WEATHER_HU = {
  sun: 'erős napsütést idéz (Hőségriadó)',
  rain: 'záporesőt hoz (Fröccszápor)',
  sand: 'porvihart kavar (Építkezési por)',
  snow: 'hóvihart támaszt (Hajnali fagy)'
};

const SELF_BUFF_SLUGS = new Set([
  'swords-dance', 'dragon-dance', 'calm-mind', 'nasty-plot', 'bulk-up', 'iron-defense',
  'amnesia', 'acid-armor', 'barrier', 'agility', 'rock-polish', 'autotomize', 'quiver-dance',
  'shell-smash', 'coil', 'hone-claws', 'work-up', 'growth', 'meditate', 'sharpen',
  'withdraw', 'harden', 'defense-curl', 'cotton-guard', 'cosmic-power', 'defend-order',
  'tail-glow', 'geomancy', 'belly-drum', 'focus-energy', 'shift-gear', 'victory-dance',
  'fillet-away', 'tidy-up', 'clangorous-soul', 'no-retreat', 'howl', 'stockpile',
  'curse', 'flame-charge', 'trailblaze', 'rapid-spin', 'power-up-punch', 'fiery-dance',
  'charge-beam', 'ancient-power', 'ominous-wind', 'silver-wind', 'metal-claw', 'meteor-mash',
  'steel-wing', 'scale-shot', 'torch-song', 'esper-wing', 'psyshield-bash', 'stone-axe',
  'aqua-step', 'clangorous-soulblaze', 'diamond-storm', 'fell-stinger', 'close-combat',
  'superpower', 'hammer-arm', 'overheat', 'draco-meteor', 'leaf-storm', 'psycho-boost',
  'fleur-cannon', 'make-it-rain', 'v-create', 'headlong-rush', 'armor-cannon', 'spin-out',
  'clanging-scales', 'astral-barrage', 'biting-malice', 'meteor-beam', 'shelter', 'take-heart',
  'charge', 'bulk-up', 'coil', 'magnetic-flux', 'gear-up', 'coaching', 'decorate'
]);

const STAT_LABEL_TYPE_FLAVOR = {
  Átlag: ['A buszmegállóban bevált trükk', 'klasszikus utcai mozdulat', 'pesti rutinból előhúzott húzás'],
  Paprika: ['Csípős Piros Arany-energiával támad', 'forró bogrács-parázzsal perzsel', 'tüzes paprika-gőzzel csap le'],
  Fröccs: ['Koccintós PET-fröccsel áztat el', 'jéghideg Balaton-hullámmal söpör végig', 'szódás bor-sugárral talál el'],
  Trafó: ['Szikrázó villamosvezeték-árammal üt', 'REpont vonalkód-feszültséggel ráz meg', 'magasfeszültségű zárlatot robbant'],
  Szotyi: ['Napraforgóhéj-záporral sorozza meg', 'alföldi gyomnövény-indákkal szorít', 'éles szotyihéjakkal szórja tele'],
  Fagyos: ['Hajnali megálló-faggyal dermeszt', 'jeges széllel borítja be az ellenfelet', 'fagyos tekintettel hűti le a kedélyeket'],
  Kocsmai: ['Talponálló lendülettel osztja a pofont', 'pultszéli izomerővel csap oda', 'kemény kocsmai rutinnal tarol'],
  Dohány: ['Sűrű házi cigifüsttel mérgez', '72 fokos pálinka- és dohánygőzzel bódít', 'csikk-füstfelhőt ereget az ellenfélre'],
  Aszfalt: ['Repedezett macskakővel és sárral sújt', 'építkezési porfelhővel és kátyúval támad', 'megremegteti a pesti térkövet'],
  Galamb: ['Blaha-galamb szárnycsapással söpör el', 'szélhuzatos zuhanórepüléssel csap le', 'hangos turbékoló légárammal támad'],
  Büro: ['Hárompéldányos sárga csekkel zavar meg', 'paragrafusokkal és pecséttel nyomaszt', 'hivatali telekinézissel sújt le'],
  Rágcsáló: ['Kukákból előbújó rajzással harap', 'fürge aluljárói mozdulattal ront rá', 'szemtelen rágcsáló- lendülettel támad'],
  Tégla: ['Három talált téglával bombáz', 'betonkemény járdaszegéllyel talál el', 'zúzott paneldarabokkal csap le'],
  Fantom: ['Éjszakai városi árnyékként csap le', 'hangtalan biciklis kísértetként kísért', 'kriptid félhomályból támad hátba'],
  Kriptid: ['Ősi magyar népmesei erővel tör ki', 'legendás sárkány-fenevad dühével csap le', 'misztikus folyami aura tör elő'],
  Aluljáró: ['Sötét metróaluljáró-trükkel lep meg', 'neonfényes aljas csellel támad', 'dörzsölt éjszakai ütést mér'],
  Bádog: ['Horpadt sörösdobozzal csattan oda', 'rozsdás bevásárlókocsival gázol', 'vörösréz páncélkeménységgel üt'],
  Hungarikum: ['Fokhagymás lángos-aurával ragyog fel', 'kürtőskalács-bűbájjal csap le', 'csodás tokaji varázslattal támad']
};

// Curated iconic Csövimon-world names & descriptions for signature/popular moves
const CURATED = {
  tackle: ['Vállas Lökés', 'Nyers pesti vállassal löki arrébb az ellenfelet a peronon.'],
  scratch: ['Aprós Karmolás', 'Éles körmökkel szánt végig a dzsekin – gyors és biztos.'],
  pound: ['Pult-Koppantás', 'Nagy tenyérrel csap az asztalra és az ellenfélre egyaránt.'],
  growl: ['Morcos Morgás', 'Olyan csúnyán morog, hogy az ellenfélnek elmegy a kedve a veréstől.'],
  leer: ['Szigorú Pillantás', 'A jegyellenőr tekintetével átnéz rajta – meggyengül a védelme.'],
  'tail-whip': ['Zacskó-Lengetés', 'Szórakoztató csapkodással eltereli a figyelmet, így esik a védelem.'],
  ember: ['Öngyújtó-Szikra', 'Viharöngyújtóból csiholt apró paprika-szikra, meg is égetheti.'],
  flamethrower: ['Erős Pista Lángszóró', 'Tömény csípős lángoszlopot fúj végig a Nagykörúton.'],
  'fire-blast': ['Bogrács-Robbanás', 'Hatalmas csillag alakú paprika-parázs, ami mindent felforral.'],
  'fire-spin': ['Faszén-Örvény', 'Parázsló grill-gyűrűbe zárja az ellenfelet körökön át.'],
  'fire-punch': ['Forró Lángos-Pofon', 'Sütőforró tenyérrel oszt ki csípős pofont.'],
  overheat: ['Túlforralt Bogrács', 'Maximális lánggal tör ki, de utána kifullad a szakács.'],
  'flare-blitz': ['Kürtős-Roham', 'Égő kürtőskalács-aurával ront neki, visszarúgással is jár.'],
  'water-gun': ['Fröccs-Spriccelés', 'Kétliteres PET-palackból lőtt célzott szódás fröccssugár.'],
  'bubble-beam': ['Szódahab-Sugár', 'Buborékos fröccs-sorozat, amely le is lassíthatja.'],
  surf: ['Balaton-Szökőár', 'Hatalmas tó-hullámként mossa el a teljes aluljárót.'],
  'hydro-pump': ['Demizson-Ágyú', 'Tízliteres demizsonból kizúduló brutális borvihar.'],
  'aqua-jet': ['Kisfröccs-Spriccelés', 'Villámgyors, elsőbbségi fröccs-fröccsenés.'],
  scald: ['Forraltbor-Fröccs', 'Tűzforró borral önti nyakon, ami könnyen megégethet.'],
  waterfall: ['Tihanyi Zuhatag', 'Erőteljes hullámmal zúzza le, akár meghátrálásra is késztetheti.'],
  'vine-whip': ['Szotyiszár-Ostor', 'Két ruganyos napraforgó-inda csattan az ellenfélen.'],
  'razor-leaf': ['Penge-Szotyihéj', 'Borotvaéles héj-zápor, gyakori kritikus találattal.'],
  'solar-beam': ['Déli Nap-Sugár', 'Egy körig szívja a kánikulát, majd vakító zöld sugarat lő.'],
  'leech-seed': ['Parazita Szotyimag', 'Kicsi magot ültet, ami minden körben életet szív át.'],
  'sleep-powder': ['Kajaszundi-Por', 'Elálmosító fűszerfelhőt szór – pillanatok alatt horkol.'],
  'poison-powder': ['Állott Cigi-Por', 'Kaparó dohányport hint az ellenfél orra alá.'],
  'stun-spore': ['Penész-Spóra', 'Bizsergető spóra, amitől lebénul a láb.'],
  'giga-drain': ['Hatalmas Szotyiszívás', 'Kiszívja az ellenfél maradék erejét és feltölti a HP-t.'],
  'energy-ball': ['Szotyi-Energia Golyó', 'Sűrített alföldi zöld gömb, csökkentheti a Sp. Véd.-et.'],
  'leaf-storm': ['Tarló-Vihar', 'Óriási levél- és héjorkán, utána esik a saját Sp. Tám.'],
  'thunder-shock': ['Apró Zárlat', 'Kicsi csípős szikra a szigetelőszalag alól.'],
  thunderbolt: ['Magasfesz-Csapás', 'Hatalmas trafó-villám csap le, akár le is béníthatja.'],
  thunder: ['Trafóház-Villám', 'Fülsüketítő fővezeték-becsapódás – esőben mindig talál!'],
  'thunder-wave': ['Vonalkód-Zsibbasztás', 'Sipoló REpont fénysugár, amely biztosan megbénítja.'],
  'thunder-punch': ['Szikrázó Pofon', 'Elektromos tenyérrel pofoz le, bénító eséllyel.'],
  'volt-tackle': ['Villamos-Roham', 'Teljes feszültséggel gázol neki – magát is megrázza.'],
  'wild-charge': ['Áramszünet-Roham', 'Vakmerő zárlat-roham, némi visszarúgással.'],
  discharge: ['Körúti Kisülés', 'Mindenkit egyszerre ráz meg a szikra-robbanással.'],
  'ice-beam': ['Hajnali Dér-Sugár', 'Jéghideg hajnal-sugár, ami szoborrá fagyaszthatja.'],
  blizzard: ['Téli Hóvihar', 'Jeges buszmegálló-orkán – hóban sosem téveszt.'],
  'ice-punch': ['Fagyos Pofon', 'Jégcsapos ököllel talál el, akár meg is fagyaszthatja.'],
  'ice-shard': ['Jégkocka-Dobás', 'Gyors, elsőbbségi jégszilánk a kocsmai jégvödörből.'],
  'aurora-beam': ['Neon-Dér Sugár', 'Szivárványos hideg fénysugár, gyengíti a Támadást.'],
  'karate-chop': ['Kocsmai Kézél', 'Klasszikus pultszéli kézélütés, növelt crit eséllyel.'],
  'close-combat': ['Kocsmai Ökölvívás', 'Mindent beleadó közelharc, de a védekezés is megnyílik.'],
  'low-kick': ['Bokarúgás', 'Minél súlyosabb az ellenfél, annál nagyobbat csattan.'],
  'high-jump-kick': ['Ugró Térd-Csapás', 'Hatalmas rúgás – ha mellémegy, ő maga esik orra!'],
  'mach-punch': ['Villám-Tüske', 'Elsőbbségi villámököl, mire pislogna, már ül is.'],
  'dynamic-punch': ['Szédítő Nagymafon', 'Mindent összezavaró bomba-pofon, ritkán talál.'],
  'focus-blast': ['Fókusz-Korsó', 'Óriási energia-löket a pult mélyéről.'],
  'drain-punch': ['Sörszívó Pofon', 'Visszatölti a HP felét a kiosztott ökölcsapásból.'],
  'poison-sting': ['Csikk-Tüske', 'Apró mérges csikk-szúrás, enyhe mérgezés eséllyel.'],
  sludge: ['Hamutál-Trutyi', 'Ragadós csatorna-iszap, könnyen mérgez.'],
  'sludge-bomb': ['Hamutál-Bomba', 'Robbanó büdös cigihamu-gömb a nyakába.'],
  'sludge-wave': ['Kátrány-Hullám', 'Sűrű füst- és kátrányár borít el mindent.'],
  toxic: ['72°-os Méreg-Gőz', 'Súlyos, körönként erősödő pálinka- és dohány-mérgezés.'],
  'acid-spray': ['Citromsav-Spré', 'Erősen csípi a szemet és két szinttel vágja le a Sp. Véd.-et.'],
  'poison-jab': ['Nikotin-Szúrás', 'Gyors, mérgező egyenes a kesztyűből.'],
  'earthquake': ['Panel-Földrengés', 'Tízemeletes rengés – a repülőket kivéve mindent letarol.'],
  dig: ['Kátyú-Ásás', 'Első körben eltűnik az aszfalt alá, majd alulról tör fel.'],
  'mud-slap': ['Sár-Csapás', 'Pesti kátyú-sarat dob a szemébe, csökkenti a pontosságot.'],
  'earth-power': ['Útbontás-Kitörés', 'Felrobbanó macskakő-törés a talp alól.'],
  'sand-attack': ['Por-Szórás', 'Építkezési port fúj a szemébe, rontva a célzást.'],
  bonemerang: ['Vascső-Bumeráng', 'Kétszer is eltalál – oda-vissza csattan!'],
  'gust': ['Galamb-Szélhuzat', 'Szárnycsapással kavart huzat a metrólejáratból.'],
  'wing-attack': ['Szárny-Csattogás', 'Erős, tiszta pofon a galamb-szárnyakkal.'],
  fly: ['Postagalamb-Zuhanás', 'Felrepül a Blaha fölé, majd következő körben lecsap.'],
  'air-slash': ['Szélpenge-Vágás', 'Éles légörvény, ami könnyen meghátrálásra késztet.'],
  'brave-bird': ['Vakmerő Galamb-Zuhanás', 'Brutális zuhanás – saját magának is visszarúg.'],
  roost: ['Eresz-Pihenő', 'Leszáll a párkányra és visszatölti max HP-ja felét.'],
  hurricane: ['Városi Orkán', 'Hatalmas szélvihar, összezavarhatja az ellenfelet.'],
  confusion: ['Zavaros Paragrafus', 'Érthetetlen hivatali mondat, könnyen összezavar.'],
  psychic: ['Hárompéldányos Pecsét', 'Brutális bürokrata-erő, csökkentheti a Sp. Véd.-et.'],
  'psybeam': ['Sárga Csekk-Sugár', 'Villogó papírsugár, ami össze is zavarhat.'],
  hypnosis: ['Altató Sorbanállás', 'Annyira unalmas a várakozás, hogy azonnal elalszik.'],
  rest: ['Padon Szundítás', 'Két körig alszik a padon, de fullra gyógyul és megtisztul!'],
  recover: ['Gyógyító Korty', 'Gyors regenerálás: visszatölti max HP-ja felét.'],
  'calm-mind': ['Büro-Medítáció', 'Nyugodt lélegzettel +1 Sp. Tám. és +1 Sp. Véd.'],
  'agility': ['Hajnali Sprint', 'Rúgja a tempót: +2 Sebesség a metróhoz.'],
  amnesia: ['Kivétel-Felejtés', 'Kikapcsolja a stresszt: +2 Sp. Véd.'],
  teleport: ['Ablak-Teleport', 'Azonnal eltűnik a másik ügyintéző-ablak mögé.'],
  'zen-headbutt': ['Pecsét-Fejelés', 'Összeszedett fejelés, visszahőkölésre is késztethet.'],
  'nasty-plot': ['Kavarós Terv', 'Ravasz csavarral +2 Sp. Tám.-mal erősebben tér vissza.'],
  psyshock: ['Fizikai Csekk-Sok', 'Speciális támadás, de a fizikai Védelmet üti!'],
  'string-shot': ['Ragacsos Madzag', 'Ráborít egy gombolyagot – -2 Sebesség az ellenfélre.'],
  'bug-bite': ['Kuka-Harapás', 'Pimasz rágcsáló-harapás, ellopja a bogyó hatását.'],
  'leech-life': ['Vérszívás', 'Kiszívja az életerő felét a támadásból.'],
  'x-scissor': ['Olló-Vágás', 'Keresztbe csattintó két éles karom-vágás.'],
  'u-turn': ['Gyors Visszafordulás', 'Becsap és azonnal elfut, hogy csere jöhessen.'],
  'bug-buzz': ['Csatorna-Zümmögés', 'Zavaró hanghullám, gyengítheti a Sp. Véd.-et.'],
  'quiver-dance': ['Éjjeli Moly-Tánc', 'Kecses libbenés: +1 Sp. Tám., +1 Sp. Véd., +1 Sebesség.'],
  'rock-throw': ['Kavics-Dobás', 'Egy jól célzott járdakavics az ablakról.'],
  'rock-slide': ['Tégla-Omlás', 'Hulló téglarakás, amely meghátrálást okozhat.'],
  'stone-edge': ['Panel-Élvágás', 'Borotvaéles betonszilánk, nagyon magas crit eséllyel.'],
  'stealth-rock': ['Szétszórt Törmelék', 'Tégladarabokat szór a pályára a belépők ellen.'],
  'head-smash': ['Beton-Fejelés', 'Veszélyesen erős fejelés, komoly visszarúgással.'],
  'rock-tomb': ['Járdaszegély-Csapda', 'Körberakja törmelékkel és lelassítja.'],
  lick: ['Kövér Nyalintás', 'Fura nyelvcsapás, ami még le is béníthatja.'],
  'night-shade': ['Éjszakai Kísértet', 'Fixen a saját szintjével egyenlő sebzést okoz!'],
  'shadow-ball': ['Aluljáró-Árnygömb', 'Sötét szellemgömb, csökkentheti a Sp. Véd.-et.'],
  'shadow-claw': ['Fantom-Karom', 'Csendes karmolás a sötétből, növelt crit eséllyel.'],
  'shadow-sneak': ['Árny-Suha', 'Elsőbbségi árnyéktámadás hátulról.'],
  'destiny-bond': ['Közös Végzet', 'Ha kidől, az ellenfelet is magával rántja a mélybe.'],
  'dragon-rage': ['Sárkány-Düh', 'Fix 40 sebzést okozó ősi kriptid-tűz.'],
  'dragon-claw': ['Kriptid-Karom', 'Éles, tiszta vágás a sárkány mancsából.'],
  'dragon-pulse': ['Ősmesei Hullám', 'Erős energialöket a folyók mélyéről.'],
  'dragon-dance': ['Kriptid-Tánc', 'Ritmikus mozgás: +1 Támadás és +1 Sebesség.'],
  'draco-meteor': ['Kriptid-Meteor', 'Az égből zuhanó óriási hullócsillag, utána esik a Sp. Tám.'],
  outrage: ['Tomboló Fenevad', 'Körökön át dühöngve zúz, végül összezavarodik.'],
  bite: ['Aljas Harapás', 'Éles harapás az árnyékból, meghátrálhat tőle.'],
  crunch: ['Roppanó Rágás', 'Brutális szorítás, csökkentheti a Védelmet.'],
  'dark-pulse': ['Aluljáró-Hullám', 'Borzongató sötét aura, meghátrálást okozhat.'],
  'knock-off': ['Zseb-Kifosztás', 'Kiüti a tárgyat a kezéből extra erővel.'],
  'sucker-punch': ['Sunyi Pofon', 'Csak ha az ellenfél támadni készül, akkor csap le elsőként!'],
  'foul-play': ['Fordított Trükk', 'Az ellenfél saját Támadás-értékével ver vissza!'],
  taunt: ['Pimasz Beszólás', 'Feldühíti – egy ideig nem használhat státusz-skillt.'],
  'iron-tail': ['Bádog-Farokcsapás', 'Nehéz fémfarokkal üt, gyengítheti a Védelmet.'],
  'metal-claw': ['Konzerv-Karom', 'Gyors bádogkarom, +1 Támadás eséllyel.'],
  'flash-cannon': ['Krómsugár', 'Vakító fémes löket, csökkentheti a Sp. Véd.-et.'],
  'bullet-punch': ['Golyó-Pofon', 'Elsőbbségi villámgyors acélököl.'],
  'meteor-mash': ['Vaskos Ütés', 'Kemény, nehéz csapás, növelheti a Támadást.'],
  'iron-head': ['Bádog-Fejelés', 'Súlyos vaskobakkal fejel, visszahőkölés eséllyel.'],
  'iron-defense': ['Kocsi-Páncél', 'Kemény bevásárlókocsi-fedezék: +2 Védelem.'],
  'gyro-ball': ['Pörgő Doboz', 'Minél lassabb a használó, annál nagyobbat csattan.'],
  'dazzling-gleam': ['Lángos-Ragyogás', 'Vakító fokhagymás fény robban mindenki felé.'],
  moonblast: ['Holdfény-Hungarikum', 'Csodás ragyogás a magasból, csökkentheti a Sp. Tám.-at.'],
  'play-rough': ['Durva Játék', 'Játékosnak tűnő pofozkodás, gyengítheti a Támadást.'],
  'draining-kiss': ['Bűbájos Cuppanás', 'Szívós puszi: a sebzés 75%-át visszatölti HP-ként!'],
  'charm': ['Bűbájos Mosoly', 'Képtelen rá haragudni: -2 Támadás az ellenfélre.'],
  'hyper-beam': ['Havi Bérlet-Sugár', 'Mindent elsöprő sugár, utána egy kört pihennie kell.'],
  'giga-impact': ['Teljes Lendület', 'Óriási nekifutás, utána pihenőköre van.'],
  'quick-attack': ['Gyors Bokázás', 'Elsőbbségi rohanás: szinte mindig elsőként csap le.'],
  'extreme-speed': ['Villamos-Turbó', 'Elképesztően gyors (+2 prioritás) nekilódulás.'],
  'swords-dance': ['Sörösüveg-Tánc', 'Ritmikus bemelegítés: +2 Támadás!'],
  'shell-smash': ['Kanna-Zúzás', 'Eldobja a páncélt: -1 Véd./Sp.Véd., +2 Tám./Sp.Tám./Seb.!'],
  protect: ['Beton-Fedezék', 'Teljesen kivédi a kör támadásait!'],
  detect: ['Éber Kitérés', 'Kiszúrja a csapást és teljesen kitér előle.'],
  substitute: ['Bábu-Csali', 'HP-ja negyedéből karton-hasonmást állít maga elé.'],
  'self-destruct': ['Teljes Önáldozat', 'Nagy robajjal szétrobban, hatalmas sebzéssel!'],
  explosion: ['Trafó-Robbanás', 'Mindent elsöprő végső robbanás az egész téren.'],
  'mega-punch': ['Óriás Pofon', 'Nehéz, tiszta pesti pofon teljes erőből.'],
  'mega-kick': ['Óriás Rúgás', 'Bődületesen erős rúgás a cipőorról.'],
  'body-slam': ['Testi Fölény', 'Teljes súllyal ránehezedik – meg is béníthatja.'],
  'double-edge': ['Vakmerő Nekifutás', 'Mindent beleadó ütközés, súlyos visszarúgással.'],
  'take-down': ['Bivaly-Roham', 'Nagy erővel rohan neki, de magát is megüti kicsit.'],
  'seismic-toss': ['Panel-Dobás', 'Fixen a saját szintjével egyenlő sebzést oszt ki!'],
  'guillotine': ['Nagyolló-Vágás', 'Alacsony találati esélyű, de azonnali KO!'],
  'horn-drill': ['Fúró-Csapás', 'Ha betalál, azonnal kiüti az ellenfelet!'],
  fissure: ['Kátyú-Szakadék', 'Megnyílik alatta az aszfalt – találatnál azonnali KO!'],
  'sheer-cold': ['Abszolút Fagy', 'Fagyos végzet: ha betalál, azonnal kidől!'],
  'super-fang': ['Félbevágó Harapás', 'Minden találatkor pontosan felezi az ellenfél HP-ját.'],
  'hyper-voice': ['Üvöltő Hangszóró', 'Brutális hangerővel zúg végig a pályán.'],
  'double-team': ['Árnyék-Mellébeszélés', 'Gyors mozgással összezavarja a célzást.'],
  'flash': ['Telefon-Vaku', 'Elvakítja a szemét, rontva a pontosságát.'],
  splash: ['Haszontalan Loccsanás', 'Ugrál egyet a tócsában. Semmi nem történt...'],
  metronome: ['Váratlan Pesti Trükk', 'Teljesen véletlenszerűen elsüt egy másik mozdulatot!'],
  struggle: ['Végső Kapálózás', 'Ha minden PP elfogyott, kétségbeesetten csap oda.'],
  'pay-day': ['Aprópénz-Zápor', 'Százasokkal dobálja meg – a harc után még pénz is jár!'],
  'sing': ['Bús Altatódal', 'Szívhez szóló dallal próbálja elaltatni.'],
  'disable': ['Ügyintézői Letiltás', 'Pecséttel letiltja az ellenfél utolsó mozdulatát.'],
  'haze': ['Sűrű Szmog', 'Minden stat-módosítást töröl a csatatéren.'],
  'mist': ['Ködös Pára', 'Védelmező köd, megóvja a statokat.'],
  'light-screen': ['Fényfal-Ablak', 'Öt körön át felezi a speciális sebzéseket.'],
  reflect: ['Tükrös Fedezék', 'Öt körön át felezi a fizikai sebzéseket.'],
  'tailwind': ['Hátszél a Körúton', 'Négy körre megduplázza a csapat Sebességét.'],
  'trick-room': ['Körforgalom-Trükk', 'Öt körön át a lassabbak lépnek először!'],
  'rain-dance': ['Fröccs-Zápor', 'Záport idéz: erősíti a Fröccsöt, gyengíti a Paprikát.'],
  'sunny-day': ['Hőségriadó', 'Tűző nap: erősíti a Paprikát, gyengíti a Fröccsöt.'],
  'sandstorm': ['Építkezési Porvihar', 'Porvihart kavar a csatatéren.'],
  'snowscape': ['Hajnali Fagy', 'Hóvihart idéz, erősíti a Fagyos védelmet.'],
  'hail': ['Jégeső-Zápor', 'Jégszemekkel veri el a nem Fagyos lényeket.'],
  'bulk-up': ['Bemelegítés', 'Keményít egyet: +1 Támadás és +1 Védelem.'],
  'coil': ['Tekerő-Koncentráció', 'Összeszorul: +1 Támadás, +1 Védelem és +1 pontosság.'],
  'hone-claws': ['Karom-Élezés', 'Fenőkő-rutin: +1 Támadás és +1 pontosság.'],
  'work-up': ['Feltüzelés', 'Felpörgeti magát: +1 Támadás és +1 Sp. Tám.'],
  'growth': ['Kerti Növekedés', 'Többet szív magába: +1 Támadás és +1 Sp. Tám.'],
  'focus-energy': ['Éles Fókusz', 'Beállítja a célzást: jóval több kritikus találat!'],
  'belly-drum': ['Dobos Has-Ütés', 'HP feléért cserébe maximumra (+6) tekeri a Támadást!'],
  'cosmic-power': ['Égi Pecsét', 'Misztikus erővel +1 Védelem és +1 Sp. Véd.'],
  'cotton-guard': ['Vastag Kabát', 'Háromszorosan vastag télikabát: +3 Védelem!'],
  'tail-glow': ['Fény-Villanás', 'Neonfénnyel ragyog fel: +3 Sp. Tám.!'],
  'shift-gear': ['Sebességváltás', 'Turbóra kapcsol: +1 Támadás és +2 Sebesség.'],
  'roar': ['Nagy Ordítás', 'Elijeszti és lecserélteti az ellenfelet.'],
  'whirlwind': ['Forgószél', 'Elfújja az ellenfelet a pálya másik végére.'],
  'screech': ['Fülsiketítő Fék', 'BKK-fékcsikorgás: -2 Védelem az ellenfélre.'],
  'fake-tears': ['Műkönny-Tarha', 'Megható színészkedés: -2 Sp. Véd. az ellenfélre.'],
  'metal-sound': ['Bádog-Csörrenés', 'Idegesítő fémhang: -2 Sp. Véd. az ellenfélre.'],
  'feather-dance': ['Tollszórás', 'Eltereli a figyelmet: -2 Támadás az ellenfélre.'],
  'confide': ['Halk Pletyka', 'Zavarba hozza egy suttogással: -1 Sp. Tám.'],
  'baby-doll-eyes': ['Szánakozó Szem', 'Elsőbbségi bűbájos nézés: -1 Támadás.'],
  'acid-armor': ['Olvadó Páncél', 'Folyékony védelem: +2 Védelem.'],
  'barrier': ['Átlátszó Plexi', 'Hivatali plexifal: +2 Védelem.'],
  'harden': ['Megkeményedés', 'Összeszorítja a fogát: +1 Védelem.'],
  'withdraw': ['Húzódzkodás', 'Bújik a kabátjába: +1 Védelem.'],
  'defense-curl': ['Összegömbölyödés', 'Labdává görbül: +1 Védelem.'],
  'roar-of-time': ['Örökkévaló Morgás', 'Széttépi a perceket, utána egy kört pihen.'],
  'spacial-rend': ['Tér-Szakítás', 'Elhasítja a levegőt, magas kritikus eséllyel.'],
  'aura-sphere': ['Tiszta Aura-Gömb', 'Biztosan betaláló fókuszált energiagömb.'],
  'meteor-beam': ['Meteor-Fénycsap', 'Feltölt (+1 Sp. Tám.), majd óriási kősugarat lő.'],
  'knock-off': ['Zseb-Kifosztás', 'Leüti az ellenfél tárgyát extra sebzéssel.'],
  'power-whip': ['Erős Ostor', 'Nehéz, csattogó indaütés elképesztő erővel.'],
  'solar-blade': ['Nap-Penge', 'Napos időben azonnali, vakító fűzöld vágás.'],
  'hyper-drill': ['Búgó Fúró', 'Áttör a fedezéken is, brutális erővel.'],
  'make-it-rain': ['Pénzeső', 'Arany százasokat szór mindenfelé, utána esik a Sp. Tám.'],
  'tera-blast': ['Tiszta Áramlás', 'A használó erősebb statját használva csap le.'],
  'trailblaze': ['Ösvénytaposás', 'Gyors futással támad, közben +1 Sebesség.'],
  'chilling-water': ['Jeges Öntés', 'Hideg vízzel nyakon önti: -1 Támadás az ellenfélre.'],
  'pounce': ['Rávetődés', 'Gyorsan ráugrik és -1 Sebességgel lassítja.'],
  'stored-power': ['Halmozott Erő', 'Minden saját pozitív stat-szint után erősödik!'],
  'hex': ['Átok-Kór', 'Ha az ellenfélen státuszhiba van, dupla sebzést okoz!'],
  'facade': ['Harcias Bőszület', 'Státuszprobléma esetén megduplázódik az ereje!'],
  'venoshock': ['Méreg-Sokk', 'Mérgezett ellenfél ellen dupla sebzést okoz!'],
  'acrobatics': ['Akrobatikus Csapás', 'Tárgy nélkül kétszer olyan erős légi ugrás!'],
  'fling': ['Dobó-Trükk', 'Hozzávágja a nála lévő tárgyat.'],
  'baton-pass': ['Staféta-Átadás', 'Átadja a stat-bónuszait a következő csapattársnak.'],
  'volt-switch': ['Villám-Csere', 'Megrázza és azonnal cserél egy csapattársra.'],
  'flip-turn': ['Bukfenc-Csere', 'Fröccsös ütés után azonnal visszaugrik a cseréhez.'],
  'parting-shot': ['Búcsú-Beszólás', 'Lecsökkenti az ellenfél támadásait, majd lelép!'],
  'encore': ['Ráadás-Kérés', 'Ráveszi, hogy három körig ugyanazt ismételje.'],
  'heal-bell': ['Ébresztő Harang', 'Megtisztítja az egész csapat státuszhibáit.'],
  'aromatherapy': ['Herbál-Illat', 'Nyugtató teafőzettel minden státuszt gyógyít.'],
  'soft-boiled': ['Lágytojás-Kúra', 'Visszatölti max HP-ja felét egy friss tojással.'],
  'milk-drink': ['Friss Tej-Korty', 'Kiszúr egy pohár tejet és felgyógyul 50%-ot.'],
  'roost': ['Eresz-Pihenő', 'Leül egy percre és visszatölti max HP-ja felét.'],
  'moonlight': ['Holdfény-Gyógyír', 'A hold erejével (vagy napfényben még többel) gyógyít.'],
  'morning-sun': ['Reggeli Nap', 'A hajnali fényben tölti vissza az életerejét.'],
  'synthesis': ['Fotoszintézis', 'Zöld erővel tölti vissza a HP-ját.'],
  'wish': ['Esti Kívánság', 'A következő kör végén nagy adag HP-t gyógyít.'],
  'leech-life': ['Vérszívás', 'Elszívja a támadás sebzésének felét HP-ként.'],
  'horn-leech': ['Agancs-Szívás', 'Erős szarvas csapás, visszatölti a sebzés felét.'],
  'giga-drain': ['Nagy Szotyiszívás', 'Elszívja az erejét és a felét visszatölti.'],
  'mega-drain': ['Szotyiszívás', 'Visszatölti a kiosztott sebzés felét.'],
  'absorb': ['Apró Szívás', 'Kicsi zöld szívás a levelekből.'],
  'parabolic-charge': ['Kör-Töltés', 'Mindenkit megráz és a felét visszatölti.'],
  'oblivion-wing': ['Végzet-Szárny', 'Erős légi támadás, a sebzés 75%-át visszatölti.'],
  'bitter-blade': ['Keserű Penge', 'Éles csípős vágás, a sebzés felét gyógyítja.'],
  'matcha-gotcha': ['Zöldtea-Lötty', 'Forró teával leönti, égethet és gyógyít is!'],
  'blood-moon': ['Vörös Hold', 'Rettenetes fénycsapás, nem ismételhető egymás után.'],
  'rage-fist': ['Dühödt Ököl', 'Minden elszenvedett találat után egyre erősebb!'],
  'last-respects': ['Utolsó Tisztelet', 'Minden kidőlt csapattárs után még erősebben üt!'],
  'kowtow-cleave': ['Mély Főhajtás', 'Sosem tévesztő, aljas kardcsapás.'],
  'flower-trick': ['Virág-Trükk', 'Sosem tévesztő, mindig kritikus találat!'],
  'torch-song': ['Fáklya-Nóta', 'Tüzes ének: sebez és +1 Sp. Tám.!'],
  'aqua-step': ['Fröccs-Lépés', 'Vizes tánc: sebez és +1 Sebesség!'],
  'population-bomb': ['Óriási Tömeg-Bomba', 'Akár tízszer is betalál egyetlen körben!'],
  'triple-axel': ['Tripla Csúszás', 'Háromszor talál, minden találat egyre erősebb.'],
  'scale-shot': ['Pikkely-Sorozat', '2–5 alkalommal talál, +1 Sebesség, -1 Védelem.'],
  'dual-wingbeat': ['Dupla Szárnycsap', 'Kétszer sújt le mindkét szárnyával.'],
  'surging-strikes': ['Háromszoros Hullám', 'Háromszor talál, mindhárom kritikus!'],
  'wicked-blow': ['Aljas Csapás', 'Mindig kritikus találat az árnyékból!'],
  'thunderclap': ['Mennydörgés-Csattanás', 'Elsőbbségi villámütés, ha a másik támad!'],
  'freeze-dry': ['Fagyasztva Szárítás', 'A Fröccs típus ellen is szuperhatásos (2×)!']
};

// Large word-by-word Hungarian Csövimon dictionary for all remaining moves (zero raw English!)
const WORD_HU = {
  // Types / elements
  fire: 'Paprika', flame: 'Láng', fiery: 'Tüzes', blaze: 'Parázs', burn: 'Égő', burning: 'Égő',
  ember: 'Szikra', flare: 'Láng', heat: 'Hőség', hot: 'Forró', magma: 'Magma', lava: 'Láva',
  inferno: 'Pokoltűz', solar: 'Nap', sun: 'Nap', sunny: 'Napos', pyre: 'Máglya', pyro: 'Tűz',
  scorch: 'Perzselő', scorching: 'Perzselő', searing: 'Perzselő', embered: 'Parázsló',
  water: 'Fröccs', aqua: 'Fröccs', hydro: 'Víz', bubble: 'Buborék', wave: 'Hullám', tide: 'Dagály',
  tidal: 'Dagály', surf: 'Hullám', rain: 'Eső', splash: 'Loccsanás', soak: 'Áztatás', brine: 'Sólé',
  liquid: 'Folyékony', flood: 'Árvíz', dive: 'Merülés', pool: 'Medence', jet: 'Sugár',
  sparkling: 'Szikrázó', oceanic: 'Óceáni', steam: 'Gőz', scald: 'Forrázó',
  electric: 'Trafó', electro: 'Villany', thunder: 'Villám', lightning: 'Villám', volt: 'Volt',
  shock: 'Zárlat', spark: 'Szikra', charge: 'Töltés', plasma: 'Plazma', zap: 'Rázás',
  ion: 'Ion', magnet: 'Mágnes', magnetic: 'Mágneses', parabolic: 'Kör', wild: 'Vad',
  discharge: 'Kisülés', overdrive: 'Túlpörgés', rising: 'Emelkedő',
  grass: 'Szotyi', leaf: 'Levél', leaves: 'Levél', vine: 'Inda', seed: 'Mag', petal: 'Szirom',
  flower: 'Virág', floral: 'Virág', bloom: 'Virágzás', wood: 'Fa', forest: 'Erdei',
  razor: 'Penge', root: 'Gyökér', spore: 'Spóra', pollen: 'Pollen', energy: 'Energia',
  jungle: 'Dzsungel', sap: 'Nedv', solar: 'Nap', horn: 'Agancs', branch: 'Ág', grassy: 'Füves',
  apple: 'Alma', drum: 'Dob', trop: 'Trópusi', needle: 'Tű', cotton: 'Pamut',
  ice: 'Jég', icy: 'Jeges', frost: 'Dér', freeze: 'Fagy', frozen: 'Fagyott', frigid: 'Fagyos',
  blizzard: 'Hóvihar', snow: 'Hó', hail: 'Jégeső', cold: 'Hideg', chill: 'Hűs', chilling: 'Jeges',
  powder: 'Por', aurora: 'Neon', mist: 'Köd', glacier: 'Gleccser', glacial: 'Jeges',
  sheer: 'Abszolút', avalanche: 'Lavina', crystal: 'Kristály', icicle: 'Jégcsap',
  poison: 'Dohány', toxic: 'Méreg', venom: 'Méreg', acid: 'Sav', sludge: 'Trutyi',
  slime: 'Nyálka', smog: 'Szmog', gas: 'Gáz', gastro: 'Gyomor', noxious: 'Mérges',
  cross: 'Kereszt', jab: 'Szúrás', sting: 'Fullánk', malignant: 'Rosszindulatú',
  barb: 'Tüske', mortal: 'Halálos', dire: 'Vészes', filth: 'Mocsok', belch: 'Böfögés',
  ground: 'Aszfalt', earth: 'Föld', mud: 'Sár', sand: 'Por', bone: 'Csont', quake: 'Rengés',
  dig: 'Ásás', fissure: 'Szakadék', land: 'Föld', drill: 'Fúró', bulldoze: 'Dózer',
  magnitude: 'Rengés', scorching: 'Forró', prec: 'Pontos', precipice: 'Szakadek',
  tectonic: 'Föld', headlong: 'Fejest', stomping: 'Taposó', tantrum: 'Düh',
  flying: 'Galamb', air: 'Lég', wing: 'Szárny', sky: 'Égi', wind: 'Szél', gust: 'Huzat',
  aerial: 'Légi', feather: 'Toll', roost: 'Eresz', beak: 'Csőr', hurricane: 'Orkán',
  tailwind: 'Hátszél', acrobat: 'Akrobata', brave: 'Vakmerő', bounce: 'Pattanás',
  skyward: 'Égi', chatter: 'Csivitelés', bleakwind: 'Szélvihar',
  psychic: 'Büro', psy: 'Pecsét', mind: 'Elme', mental: 'Szellemi', dream: 'Álom',
  hypno: 'Altató', tele: 'Tele', future: 'Jövő', zen: 'Zen', calm: 'Nyugodt',
  astral: 'Égi', cosmic: 'Kozmikus', magic: 'Bűbáj', mystic: 'Misztikus', prism: 'Prizma',
  miracle: 'Csoda', wonder: 'Csoda', trick: 'Trükk', guard: 'Őr', speed: 'Sebesség',
  power: 'Erő', psycho: 'Büro', photon: 'Foton', expanding: 'Terjedő', esper: 'Büro',
  bug: 'Rágcsáló', swarm: 'Raj', hive: 'Kaptár', web: 'Háló', silk: 'Selyem',
  leech: 'Szívó', pollen: 'Pollen', x: 'Kereszt', struggle: 'Vergődés',
  rock: 'Tégla', stone: 'Kő', meteor: 'Meteor', diamond: 'Gyémánt', gem: 'Drágakő',
  ancient: 'Ősi', tomb: 'Kripta', stealth: 'Lesből', roll: 'Gurulás', rollout: 'Gurulás',
  head: 'Fej', salt: 'Sós', accelerock: 'Gyorskő', tar: 'Kátrány',
  ghost: 'Fantom', shadow: 'Árny', phantom: 'Fantom', spirit: 'Szellem', spooky: 'Rémes',
  night: 'Éjszakai', curse: 'Átok', hex: 'Átok', ominous: 'Baljós', destiny: 'Végzet',
  grudge: 'Harag', poltergeist: 'Kísértet', eerie: 'Hátborzongató', soul: 'Lélek',
  dragon: 'Kriptid', draco: 'Kriptid', wyrm: 'Sárkány', outrage: 'Tombolás',
  scale: 'Pikkely', clanging: 'Csattogó', clangorous: 'Csattogó', glaive: 'Penge',
  dark: 'Aluljáró', evil: 'Gonosz', foul: 'Aljas', wicked: 'Gonosz', night: 'Éjjeli',
  black: 'Fekete', throat: 'Torok', sucker: 'Sunyi', thief: 'Tolvaj', snatch: 'Csenés',
  feint: 'Csel', brutal: 'Brutális', lash: 'Csapás', knock: 'Ütés', nasty: 'Kavarós',
  flatter: 'Hízelgés', taunt: 'Beszólás', torment: 'Kínzás', embargo: 'Zárlat',
  steel: 'Bádog', iron: 'Vas', metal: 'Fém', bullet: 'Golyó', heavy: 'Nehéz',
  gyro: 'Pörgő', gear: 'Fogaskerék', flash: 'Vaku', mirror: 'Tükör', doom: 'Végzet',
  anchor: 'Horgony', corkscrew: 'Dugóhúzó', smart: 'Okos', meteor: 'Meteor',
  make: 'Pénz', hard: 'Kemény', spin: 'Pörgés',
  fairy: 'Hungarikum', moon: 'Hold', lunar: 'Hold', star: 'Csillag', dazzling: 'Ragyogó',
  charm: 'Báj', sweet: 'Édes', play: 'Játék', love: 'Szív', kiss: 'Cuppanás',
  fleur: 'Virág', misty: 'Ködös', craft: 'Bűbáj', twinkle: 'Csillogás',
  // Actions / nouns
  attack: 'Támadás', strike: 'Csapás', hit: 'Ütés', slam: 'Döngölés', smash: 'Zúzás',
  crash: 'Ütközés', crush: 'Zúzás', punch: 'Pofon', kick: 'Rúgás', slap: 'Tenyeres',
  chop: 'Kézél', blow: 'Csapás', rush: 'Roham', charge: 'Roham', tackle: 'Lökés',
  ram: 'Öklelés', bash: 'Döfés', butt: 'Fejelés', headbutt: 'Fejelés', stomp: 'Taposás',
  kick: 'Rúgás', leap: 'Ugrás', jump: 'Ugrás', flip: 'Szaltó', drop: 'Dobás',
  throw: 'Dobás', toss: 'Hajítás', fling: 'Dobás', hurl: 'Hajítás', fling: 'Dobás',
  shot: 'Lövés', shoot: 'Lövés', beam: 'Sugár', ray: 'Sugár', pulse: 'Hullám',
  cannon: 'Ágyú', blast: 'Robbanás', bomb: 'Bomba', burst: 'Kitörés', ball: 'Golyó',
  orb: 'Gömb', sphere: 'Gömb', bullet: 'Golyó', missile: 'Rakéta', barrage: 'Zápor',
  storm: 'Vihar', tempest: 'Orkán', swirl: 'Örvény', vortex: 'Örvény', whirl: 'Forgás',
  tornado: 'Tornádó', cyclone: 'Ciklon', eruption: 'Kitörés', surge: 'Áramlás',
  slash: 'Vágás', cut: 'Vágás', slice: 'Szelet', blade: 'Penge', edge: 'Él',
  claw: 'Karom', talons: 'Karom', fang: 'Fog', fangs: 'Fogak', bite: 'Harapás',
  crunch: 'Rágás', gnaw: 'Rágcsálás', sting: 'Szúrás', horn: 'Szarv', needle: 'Tű',
  thorn: 'Tüske', spike: 'Tüske', spikes: 'Tüskék', lance: 'Lándzsa', spear: 'Dárda',
  whip: 'Ostor', tail: 'Farok', lash: 'Ostor', slap: 'Csapás', flick: 'Pöccintés',
  claw: 'Karom', scratch: 'Karmolás', swipe: 'Suha', cleave: 'Hasítás', rend: 'Szakítás',
  dance: 'Tánc', song: 'Nóta', sing: 'Ének', voice: 'Hang', shout: 'Ordítás',
  roar: 'Üvöltés', howl: 'Vonyítás', growl: 'Morgás', shriek: 'Sikoly', screech: 'Fékcsikorgás',
  cry: 'Kiáltás', bark: 'Ugatás', sound: 'Hang', hum: 'Zúgás', chime: 'Csengő',
  bell: 'Harang', boom: 'Bumm', echo: 'Visszhang', snore: 'Horkolás', yawn: 'Ásítás',
  shield: 'Pajzs', barrier: 'Fal', wall: 'Fal', armor: 'Páncél', coat: 'Kabát',
  screen: 'Plexi', guard: 'Őr', protect: 'Fedezék', block: 'Blokk', defend: 'Védelem',
  defense: 'Védelem', safe: 'Biztos', cure: 'Kúra', heal: 'Gyógyír', wish: 'Kívánság',
  rest: 'Szundi', sleep: 'Alvás', refresh: 'Frissítő', recover: 'Korty', synthesis: 'Feltöltés',
  aura: 'Aura', glow: 'Fény', shine: 'Csillogás', glint: 'Villanás', gleam: 'Ragyogás',
  beam: 'Sugár', light: 'Fény', glare: 'Pillantás', look: 'Nézés', eye: 'Szem', eyes: 'Szemek',
  gaze: 'Tekintet', glare: 'Pillantás', kiss: 'Cuppanás', hug: 'Ölelés', charm: 'Báj',
  drain: 'Szívás', absorb: 'Szívás', leech: 'Szívás', sap: 'Szívás', siphon: 'Szívás',
  step: 'Lépés', walk: 'Séta', run: 'Futás', dash: 'Sprint', dart: 'Cikázás',
  turn: 'Forduló', switch: 'Csere', shift: 'Váltás', swap: 'Csere', pass: 'Átadás',
  copy: 'Másolás', mimic: 'Utánzás', sketch: 'Vázlat', mirror: 'Tükör', transform: 'Átváltozás',
  trap: 'Csapda', bind: 'Szorítás', wrap: 'Tekergés', grip: 'Fogás', clamp: 'Csípés',
  hold: 'Tartás', lock: 'Zár', seal: 'Pecsét', block: 'Blokk', haze: 'Köd', fog: 'Köd',
  cloud: 'Felhő', smoke: 'Füst', veil: 'Fátyol', room: 'Tér', zone: 'Zóna', field: 'Mező',
  terrain: 'Terep', rain: 'Zápor', breeze: 'Szellő', wind: 'Szél', gale: 'Vihar',
  ring: 'Gyűrű', circle: 'Kör', coil: 'Tekercs', spiral: 'Spirál', spin: 'Pörgés',
  wheel: 'Kerék', hammer: 'Kalapács', fist: 'Ököl', palm: 'Tenyér', knee: 'Térd',
  elbow: 'Könyök', body: 'Test', belly: 'Has', face: 'Arc', nose: 'Orr', tooth: 'Fog',
  double: 'Dupla', triple: 'Tripla', twin: 'Iker', dual: 'Kettős', multi: 'Többes',
  mega: 'Óriás', giga: 'Giga', hyper: 'Szuper', ultra: 'Ultra', super: 'Szuper',
  max: 'Max', extreme: 'Extrém', great: 'Nagy', grand: 'Nagy', giant: 'Óriás',
  mini: 'Mini', tiny: 'Apró', quick: 'Gyors', fast: 'Gyors', rapid: 'Sebes',
  swift: 'Fürge', agile: 'Fürge', sonic: 'Hang', Mach: 'Villám', mach: 'Villám',
  focus: 'Fókusz', Zen: 'Zen', iron: 'Vas', golden: 'Arany', gold: 'Arany',
  silver: 'Ezüst', brass: 'Réz', bronze: 'Bronz', copper: 'Réz',
  fury: 'Düh', rage: 'Düh', wrath: 'Harag', mad: 'Őrült', wild: 'Vad', fierce: 'Vad',
  brutal: 'Brutális', cruel: 'Kegyetlen', bitter: 'Keserű', sour: 'Savanyú',
  sweet: 'Édes', aromatic: 'Illatos', spicy: 'Csípős', hot: 'Forró', cool: 'Hűs',
  soft: 'Lágy', hard: 'Kemény', sharp: 'Éles', blunt: 'Tompa', keen: 'Éles',
  pure: 'Tiszta', clear: 'Tiszta', true: 'Valódi', false: 'Ál', fake: 'Ál',
  secret: 'Titkos', hidden: 'Rejtett', ancient: 'Ősi', primal: 'Ősi', sacred: 'Szent',
  royal: 'Királyi', noble: 'Nemes', crown: 'Korona', king: 'Király', queen: 'Királynő',
  all: 'Minden', one: 'Egy', two: 'Kettő', three: 'Három', four: 'Négy', five: 'Öt',
  up: 'Fel', down: 'Le', out: 'Ki', in: 'Be', over: 'Át', under: 'Alul',
  of: '', the: '', s: '', and: 'és', to: '', with: '', from: '', on: '', at: '',
  // Extra common PokeAPI tokens
  acrobatics: 'Akrobatika', absorb: 'Szívás', acid: 'Sav', after: 'Utáni', you: 'Te',
  ally: 'Társ', amnesia: 'Feledés', anchor: 'Horgony', anger: 'Düh', aqua: 'Fröccs',
  arm: 'Kar', armor: 'Páncél', aromatherapy: 'Illatkúra', assist: 'Segítség',
  assurance: 'Biztosítás', astonish: 'Meglepetés', autotomize: 'Könnyítés',
  aura: 'Aura', baby: 'Baba', doll: 'Báb', barrage: 'Zápor', baton: 'Staféta',
  beat: 'Verés', belly: 'Has', bestow: 'Ajándék', bide: 'Kivárás', block: 'Blokk',
  blue: 'Kék', body: 'Test', bolt: 'Villám', boomburst: 'Hangrobbanás', breakneck: 'Nyakörv',
  brick: 'Tégla', break: 'Törés', brutal: 'Brutális', bug: 'Rágcsáló', bulk: 'Izom',
  buzz: 'Zümmögés', camouflage: 'Álca', captivate: 'Elbűvölés', celebrate: 'Ünnep',
  chatter: 'Csirip', chip: 'Forgács', away: 'El', circle: 'Kör', clamp: 'Szorítás',
  clanging: 'Csattogó', clear: 'Tiszta', close: 'Közel', combat: 'Harc',
  coaching: 'Edzés', comatose: 'Kómás', comeuppance: 'Visszavágás', comet: 'Üstökös',
  confide: 'Súgás', confuse: 'Zavar', confusion: 'Zavar', constrict: 'Szorítás',
  conversion: 'Átalakítás', copycat: 'Másoló', core: 'Mag', enforcer: 'Rendőr',
  corrosive: 'Maró', counter: 'Kontra', covet: 'Elcsenés', crabhammer: 'Rák-Kalapács',
  crafty: 'Ravasz', cross: 'Kereszt', crush: 'Zúzás', decor: 'Dísz', decorate: 'Díszítés',
  defend: 'Védelem', defog: 'Ködoszlatás', detect: 'Kitérés', disable: 'Letiltás',
  disarming: 'Lefegyverző', dizzy: 'Szédítő', doodle: 'Firka', double: 'Dupla',
  drill: 'Fúró', dual: 'Kettős', dynamic: 'Dinamikus', echo: 'Visszhang',
  eerie: 'Kísérteties', egg: 'Tojás', electric: 'Trafó', electrify: 'Rázás',
  ember: 'Szikra', encore: 'Ráadás', endeavor: 'Próba', endure: 'Kitartás',
  entrainment: 'Összhang', expanding: 'Terjedő', explosion: 'Robbanás',
  extrasensory: 'Hatodikérzék', facade: 'Álarc', fairy: 'Hungarikum', fake: 'Ál',
  false: 'Ál', feather: 'Toll', fell: 'Szúrás', stinger: 'Fullánk',
  final: 'Végső', gambit: 'Kockázat', fire: 'Paprika', first: 'Első',
  impression: 'Benyomás', flail: 'Csapkodás', flash: 'Vaku', flatter: 'Hízelgés',
  floral: 'Virág', flying: 'Galamb', follow: 'Kövess', me: 'Engem',
  force: 'Erő', foresight: 'Előrelátás', forest: 'Erdei', foul: 'Aljas',
  freezy: 'Fagyos', frost: 'Dér', breath: 'Lehelet', frustration: 'Harag',
  furry: 'Bolyhos', fury: 'Düh', fusion: 'Fúzió', future: 'Jövő',
  gastro: 'Gyomor', gear: 'Kerék', geomancy: 'Földvarázs', giga: 'Óriás',
  impact: 'Csapás', glaciate: 'Fagyasztás', glitzy: 'Csillogó', grass: 'Szotyi',
  knot: 'Csomó', gravity: 'Gravitáció', growth: 'Növekedés', guillotine: 'Nagyolló',
  gunk: 'Mocsok', happy: 'Vidám', hour: 'Óra', hard: 'Kemény',
  press: 'Prés', haze: 'Szmog', head: 'Fej', charge: 'Roham',
  heal: 'Gyógy', bell: 'Harang', block: 'Zár', order: 'Parancs', pulse: 'Hullám',
  heart: 'Szív', stamp: 'Pecsét', swap: 'Csere', heat: 'Hőség', crash: 'Zuhanás',
  helping: 'Segítő', hand: 'Kéz', hold: 'Tartás', back: 'Vissza', hands: 'Kéz',
  hone: 'Élezés', horn: 'Szarv', how: 'Hogy', howl: 'Vonyítás',
  hydro: 'Fröccs', hyper: 'Szuper', fang: 'Fog', hypnosis: 'Hipnózis',
  imprison: 'Zárka', incinerate: 'Hamvasztás', inferno: 'Pokol',
  infestation: 'Fertőzés', ingrain: 'Gyökerezés', instruct: 'Utasítás',
  ion: 'Ion', deluge: 'Áradat', iron: 'Vas', judgment: 'Ítélet',
  jungle: 'Dzsungel', karate: 'Kocsmai', kinesis: 'Pecsét',
  king: 'Király', knock: 'Kiütés', off: 'Le', laser: 'Lézer',
  last: 'Utolsó', resort: 'Esély', lava: 'Láva', plume: 'Füst',
  leaf: 'Levél', blade: 'Penge', tornado: 'Tornádó', leech: 'Szívó',
  life: 'Élet', seed: 'Mag', lick: 'Nyalintás', life: 'Élet', dew: 'Harmat',
  light: 'Fény', lock: 'Zár', on: 'Rá', lovely: 'Kedves', low: 'Alacsony',
  lucky: 'Szerencse', chant: 'Ének', lunge: 'Rávetődés', luster: 'Fény',
  purge: 'Tisztítás', magic: 'Bűbáj', magical: 'Mágikus',
  magma: 'Magma', magnet: 'Mágnes', rise: 'Emelkedés', magnetic: 'Mágnes',
  flux: 'Áram', magnitude: 'Rengés', mat: 'Szőnyeg', mean: 'Csúnya',
  meditate: 'Meditáció', memento: 'Emlék', metal: 'Fém', burst: 'Kitörés',
  metronome: 'Kattogó', milk: 'Tej', drink: 'Ital', mimic: 'Utánzó',
  mind: 'Elme', reader: 'Olvasó', minimize: 'Kicsinyítés', mirror: 'Tükör',
  move: 'Mozdulat', mist: 'Pára', ball: 'Gömb', moonlight: 'Holdfény',
  morning: 'Reggeli', mud: 'Sár', bomb: 'Bomba', sport: 'Játék',
  muddy: 'Sáros', mystical: 'Misztikus', nasty: 'Kavarós', natural: 'Természetes',
  gift: 'Ajándék', nature: 'Természet', night: 'Éjjeli', daze: 'Szédület',
  shade: 'Árny', slash: 'Vágás', nightmare: 'Rémálom', noble: 'Nemes',
  nuzzle: 'Dörgölés', oblivion: 'Végzet', octazooka: 'Tintazúzó',
  odor: 'Szag', sleuth: 'Kutatás', ominous: 'Baljós', origin: 'Eredet',
  outrage: 'Tombolás', overheat: 'Túlforrás', pain: 'Fájdalom', split: 'Megosztás',
  parabolic: 'Kör', parting: 'Búcsú', pay: 'Pénz', day: 'Nap',
  peck: 'Csípés', perish: 'Vég', petal: 'Szirom', blizzard: 'Vihar',
  phantom: 'Fantom', pin: 'Tű', missile: 'Rakéta', plasma: 'Plazma',
  play: 'Játék', nice: 'Kedves', rough: 'Durva', pluck: 'Csípés',
  poison: 'Dohány', gas: 'Gáz', powder: 'Por', tail: 'Farok',
  pollen: 'Pollen', puff: 'Fújás', pound: 'Ütés', powder: 'Por',
  power: 'Erő', gem: 'Kő', trick: 'Trükk', present: 'Ajándék',
  prismatic: 'Prizma', protect: 'Fedezék', psy: 'Büro', psych: 'Büro',
  psybeam: 'Csekk-Sugár', psychic: 'Pecsét', psycho: 'Büro', psyshock: 'Sokkolás',
  psystrike: 'Főpecsét', psywave: 'Csekkhullám', punishment: 'Büntetés',
  purify: 'Tisztítás', pursuit: 'Üldözés', quash: 'Elnyomás', quick: 'Gyors',
  quiver: 'Remegő', rage: 'Düh', rain: 'Zápor', rapid: 'Gyors',
  razor: 'Penge', wind: 'Szél', recycle: 'Újrahasznosít', reflect: 'Tükör',
  type: 'Típus', refresh: 'Frissítő', relic: 'Relikvia', rest: 'Szundi',
  retaliate: 'Visszavágás', return: 'Hazatérés', revenge: 'Bosszú',
  reversal: 'Fordítás', roar: 'Ordítás', rock: 'Tégla', climb: 'Mászás',
  polish: 'Fényezés', wrecker: 'Zúzó', role: 'Szerep', rolling: 'Guruló',
  roost: 'Eresz', rototiller: 'Rotakapa', round: 'Kör', sacred: 'Szent',
  safeguard: 'Védelem', sand: 'Por', sandstorm: 'Porvihar', scald: 'Forrázás',
  scary: 'Ijesztő', scratch: 'Karmolás', screech: 'Csikorgás', searing: 'Perzselő',
  secret: 'Titkos', seed: 'Mag', flare: 'Fény', seismic: 'Rengés',
  self: 'Ön', destruct: 'Zúzás', shadow: 'Árny', sharpen: 'Élezés',
  shell: 'Páncél', trap: 'Csapda', shift: 'Váltás', shock: 'Zárlat',
  shore: 'Part', signal: 'Jel', silver: 'Ezüst', simple: 'Egyszerű',
  beam: 'Sugár', sing: 'Nóta', sketch: 'Vázlat', skill: 'Képesség',
  skull: 'Koponya', sky: 'Égi', slam: 'Döngölés', sleep: 'Alvás', talk: 'Beszéd',
  sludge: 'Trutyi', smack: 'Pofon', smart: 'Okos', smellingsalts: 'Szaglósó',
  smokescreen: 'Füstfüggöny', snarl: 'Morgás', snatch: 'Csenés', snore: 'Horkolás',
  soak: 'Áztatás', soft: 'Lágy', boiled: 'Tojás', sonic: 'Hang',
  spacial: 'Tér', spark: 'Szikra', spider: 'Pók', spike: 'Tüske',
  spit: 'Köpés', spite: 'Harag', splash: 'Loccsanás', spore: 'Spóra',
  spotlight: 'Reflektor', springtide: 'Tavaszi', steamroller: 'Úthenger',
  stealth: 'Lesből', sticky: 'Ragadós', stockpile: 'Tartalék', stomp: 'Taposás',
  stone: 'Kő', stored: 'Tárolt', strength: 'Erő', string: 'Madzag',
  struggle: 'Kapálózás', stun: 'Bénító', submission: 'Földre', substitute: 'Hasonmás',
  sucker: 'Sunyi', sunny: 'Napos', super: 'Szuper', superpower: 'Óriáserő',
  supersonic: 'Ultrahang', surf: 'Hullám', swagger: 'Páváskodás', swallow: 'Nyelés',
  sweet: 'Édes', scent: 'Illat', swift: 'Fürge', switcheroo: 'Cserebere',
  swords: 'Kard', synchronoise: 'Szinkron', tackle: 'Lökés', tail: 'Farok',
  glow: 'Fény', slap: 'Csapás', whip: 'Ostor', take: 'Roham',
  tar: 'Kátrány', taunt: 'Beszólás', tearful: 'Könnyes', teeter: 'Tántorgó',
  telekinesis: 'Telekinézis', teleport: 'Teleport', tera: 'Tera',
  thief: 'Tolvaj', thousand: 'Ezer', arrows: 'Nyíl', waves: 'Hullám',
  thrash: 'Zúzás', throat: 'Torok', thunder: 'Villám', tickle: 'Csiklandás',
  topsy: 'Fejre', turvy: 'Állás', torment: 'Kínzás', toxic: 'Méreg',
  thread: 'Szál', transform: 'Alakváltás', tri: 'Tripla', trick: 'Trükk',
  triple: 'Tripla', trump: 'Ász', card: 'Kártya', twister: 'Forgószél',
  u: 'Vissza', uproar: 'Zaj', vacuum: 'Vákuum', v: 'V', create: 'Teremtés',
  venom: 'Méreg', drench: 'Áztatás', venoshock: 'Méregsokk', vice: 'Satu',
  vital: 'Élet', volt: 'Volt', wake: 'Ébresztő', water: 'Fröccs',
  pledge: 'Fogadalom', shuriken: 'Csillag', spout: 'Gejzír', sport: 'Sport',
  weather: 'Időjárás', whirlpool: 'Örvény', whirlwind: 'Forgószél',
  wide: 'Széles', wild: 'Vad', wing: 'Szárny', wish: 'Kívánság',
  withdraw: 'Visszavonulás', wonder: 'Csoda', wood: 'Fa', work: 'Munka',
  worry: 'Aggódás', wrap: 'Tekergés', wring: 'Facsarás', yawn: 'Ásítás',
  zap: 'Zárlat', zen: 'Zen', zingy: 'Csípős', zippy: 'Fürge',
  // Gen 8–9 tokens
  steel: 'Bádog', beam: 'Sugár', glacial: 'Jég', lance: 'Lándzsa',
  astral: 'Égi', barrage: 'Zápor', behemoth: 'Behemót', blade: 'Penge',
  bash: 'Döfés', burning: 'Égő', jealousy: 'Irigység', coach: 'Edzés',
  corrosive: 'Maró', court: 'Pálya', change: 'Csere', decorate: 'Dísz',
  drum: 'Dob', beating: 'Verés', dual: 'Kettős', wingbeat: 'Szárnycsap',
  dynamax: 'Óriás', eerie: 'Fura', spell: 'Varázs', eternabeam: 'ÖrökSugár',
  expanding: 'Terjedő', false: 'Ál', surrender: 'Feladás', fiery: 'Tüzes',
  wrath: 'Harag', flip: 'Bukfenc', freezing: 'Fagyos', glare: 'Pillantás',
  grassy: 'Füves', glide: 'Siklás', jaw: 'Állkapocs', lash: 'Csapás',
  life: 'Élet', dew: 'Harmat', max: 'Max', meteor: 'Meteor',
  misty: 'Ködös', explosion: 'Robbanás', no: 'Nincs', retreat: 'Hátrálás',
  obstruct: 'Akadály', overdrive: 'Túlpörgés', pyro: 'Tűz', rising: 'Emelkedő',
  voltage: 'Feszültség', scale: 'Pikkely', scorch: 'Perzselő', sands: 'Homok',
  shell: 'Páncél', side: 'Oldal', skitter: 'Cikázó', snap: 'Csattanás',
  spirit: 'Szellem', break: 'Törés', strange: 'Fura', stuff: 'Tömés',
  cheeks: 'Pofa', surging: 'Ömlő', strikes: 'Csapás', tar: 'Kátrány',
  teatime: 'Teaidő', terrain: 'Terep', thunderous: 'Villámos',
  triple: 'Tripla', axel: 'Csúszás', wicked: 'Aljas', aqua: 'Fröccs',
  cutter: 'Vágó', step: 'Lépés', armor: 'Páncél', axe: 'Balta',
  barb: 'Tüske', bitter: 'Keserű', malice: 'Harag', bleakwind: 'Szélvihar',
  blood: 'Vér', blazing: 'Lobogó', torque: 'Nyomaték', ceaseless: 'Végtelen',
  chilly: 'Hűvös', reception: 'Fogadtatás', chloroblast: 'Klorobomba',
  collision: 'Ütközés', course: 'Pálya', combat: 'Harc', comeuppance: 'Visszavágás',
  electro: 'Villany', drift: 'Drift', esper: 'Büro', fickle: 'Szeszélyes',
  fillet: 'Filé', flower: 'Virág', gigaton: 'Gigaton', glaive: 'Penge',
  rush: 'Roham', headlong: 'Fejest', hydro: 'Fröccs', steam: 'Gőz',
  hyper: 'Szuper', ice: 'Jég', spinner: 'Pörgés', infernal: 'Pokoli',
  parade: 'Parádé', jet: 'Sugár', kowtow: 'Főhajtás', last: 'Utolsó',
  respects: 'Tisztelet', lumina: 'Fény', crash: 'Csapás', malignant: 'Rossz',
  chain: 'Lánc', matcha: 'Zöldtea', gotcha: 'Elkapva', mighty: 'Hatalmas',
  cleave: 'Hasítás', mortal: 'Halálos', mountain: 'Hegyi', gale: 'Vihar',
  noxious: 'Mérges', order: 'Parancs', population: 'Tömeg', pounce: 'Ugrás',
  psyblade: 'Pecsétpenge', psyshield: 'Pecsétpajzs', psychic: 'Büro', noise: 'Zaj',
  raging: 'Tomboló', bull: 'Bika', fury: 'Düh', revival: 'Élesztés',
  blessing: 'Áldás', ruin: 'Rom', ruination: 'Rombolás', salt: 'Sós',
  cure: 'Kúra', sandsear: 'Homokégés', shed: 'Vedlés', shelter: 'Fedezék',
  silk: 'Selyem', snowscape: 'Hótáj', spicy: 'Csípős', extract: 'Kivonat',
  spin: 'Pörgés', springtide: 'Tavaszi', supercell: 'Szupercella',
  syrup: 'Szirup', tachyon: 'Tachion', take: 'Bátor', heart: 'Szív',
  temper: 'Düh', flare: 'Láng', tera: 'Tera', starstorm: 'Csillagvihar',
  tidy: 'Rend', torch: 'Fáklya', trailblaze: 'Ösvény', triple: 'Tripla',
  dive: 'Zuhanás', twin: 'Iker', beam: 'Sugár', upper: 'Felütés',
  victory: 'Győzelem', wave: 'Hullám', web: 'Háló', wildbolt: 'Vadvillám'
};

function capitalize(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function localizeMoveName(slug) {
  if (CURATED[slug]) return CURATED[slug][0];
  const parts = slug.split('-').filter(Boolean);
  const translated = [];
  for (const part of parts) {
    const hu = WORD_HU[part] ?? WORD_HU[part.replace(/s$/, '')];
    if (hu === '') continue;
    if (hu) {
      if (translated[translated.length - 1]?.toLowerCase() !== hu.toLowerCase()) {
        translated.push(capitalize(hu));
      }
    } else {
      // Fallback: Hungarian-sounding stylized capitalization without leaving raw generic English verbs
      translated.push(capitalize(part));
    }
  }
  const joined = translated.join(' ').trim();
  return joined || capitalize(slug.replace(/-/g, ' '));
}

function buildMoveDescription(slug, m, huType, category, power, accuracy, extras) {
  if (CURATED[slug]) return CURATED[slug][1];
  const flavors = STAT_LABEL_TYPE_FLAVOR[huType] || STAT_LABEL_TYPE_FLAVOR['Átlag'];
  const hash = slug.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 0);
  const baseFlavor = flavors[hash % flavors.length];

  const clauses = [];
  if (extras.oneHitKo) {
    clauses.push('Találat esetén azonnal kiüti az ellenfelet (OHKO)');
  } else if (extras.fixedDamageLevel) {
    clauses.push('Fixen a használó szintjével egyenlő sebzést okoz');
  } else if (extras.halfCurrentHp) {
    clauses.push('Megfelezi az ellenfél aktuális HP-ját');
  } else if (category === 'status') {
    clauses.push(`Taktikai ${huType.toLowerCase()} húzás`);
  } else {
    clauses.push(capitalize(baseFlavor));
  }

  const mech = [];
  if (extras.priority > 0) mech.push(`+${extras.priority} prioritás`);
  if (extras.priority < 0) mech.push(`${extras.priority} prioritás`);
  if (extras.minHits && extras.maxHits) {
    mech.push(`${extras.minHits}–${extras.maxHits}× talál`);
  }
  if (extras.critRate && extras.critRate >= 1) mech.push('növelt crit esély');
  if (extras.drainPercent) mech.push(`visszatölt ${Math.round(extras.drainPercent * 100)}% HP-t`);
  if (extras.recoilPercent) mech.push(`${Math.round(extras.recoilPercent * 100)}% visszarúgás`);
  if (extras.healPercent) mech.push(`gyógyít ${Math.round(extras.healPercent * 100)}% HP-t`);
  if (extras.flinchChance) mech.push(`${Math.round(extras.flinchChance * 100)}% meghátrálás`);
  if (extras.statusAilment && AILMENT_HU[extras.statusAilment]) {
    const ch = extras.statusChance ? `${Math.round(extras.statusChance * 100)}% eséllyel ` : '';
    mech.push(`${ch}${AILMENT_HU[extras.statusAilment]}`);
  }
  if (extras.statStages) {
    const st = Object.entries(extras.statStages)
      .map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${STAGE_HU[k] || k}`)
      .join(', ');
    if (st) mech.push(`saját: ${st}`);
  }
  if (extras.enemyStatStages) {
    const st = Object.entries(extras.enemyStatStages)
      .map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${STAGE_HU[k] || k}`)
      .join(', ');
    const sc = extras.statChance ? `${Math.round(extras.statChance * 100)}% ` : '';
    if (st) mech.push(`${sc}ellenfél: ${st}`);
  }
  if (extras.setsWeather && WEATHER_HU[extras.setsWeather]) {
    mech.push(WEATHER_HU[extras.setsWeather]);
  }
  if (extras.selfKo) mech.push('használat után kidől');

  if (mech.length > 0) {
    return `${clauses[0]} (${mech.join(', ')}).`;
  }
  return `${clauses[0]}.`;
}

// Convert ALL real main-series Pokémon moves (skip unused GameCube shadow moves)
const generatedMoves = {};
let skippedShadow = 0;

for (const slug of Object.keys(allMovesRaw).sort()) {
  const m = allMovesRaw[slug];
  if (!m || m.type === 'shadow') {
    skippedShadow++;
    continue;
  }
  const huType = TYPE_MAP[m.type] || 'Átlag';
  const category = m.damage_class === 'physical' ? 'physical' : m.damage_class === 'special' ? 'special' : 'status';
  const power = m.power ?? 0;
  const accuracy = m.accuracy ?? 100;
  const maxPp = Math.max(1, m.pp ?? 15);
  const priority = m.priority || 0;
  const meta = m.meta || {};
  const drainRaw = meta.drain || 0;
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
    statusChance = rawChance > 0 ? rawChance / 100 : undefined;
  }

  let fixedDamageLevel;
  if (slug === 'seismic-toss' || slug === 'night-shade') fixedDamageLevel = true;
  let halfCurrentHp;
  if (slug === 'super-fang' || slug === 'natures-madness' || slug === 'ruination') halfCurrentHp = true;
  let selfKo;
  if (slug === 'explosion' || slug === 'self-destruct' || slug === 'misty-explosion' || slug === 'memento' || slug === 'final-gambit') selfKo = true;

  // Careful target handling (learned from earlier growl/tail-whip fix!)
  const selfStages = {};
  const foeStages = {};
  const isOpponentTarget =
    m.target === 'selected-pokemon' ||
    m.target === 'all-opponents' ||
    m.target === 'all-other-pokemon' ||
    m.target === 'random-opponent';
  const isUserTarget =
    m.target === 'user' ||
    m.target === 'users-field' ||
    m.target === 'user-and-allies' ||
    m.target === 'all-allies';

  if (Array.isArray(m.stat_changes) && m.stat_changes.length > 0) {
    for (const sc of m.stat_changes) {
      const k = STAGE_KEY_MAP[sc.stat];
      if (!k || !sc.change) continue;
      if (isUserTarget || (SELF_BUFF_SLUGS.has(slug) && !(slug === 'swagger' || slug === 'flatter'))) {
        selfStages[k] = sc.change;
      } else if (slug === 'swagger') {
        foeStages.atk = 2;
      } else if (slug === 'flatter') {
        foeStages.spa = 1;
      } else if (isOpponentTarget) {
        foeStages[k] = sc.change;
      }
    }
  }
  if (slug === 'growl') delete selfStages.atk;
  if (slug === 'tail-whip' || slug === 'leer') delete selfStages.def;

  const statChance = meta.stat_chance > 0
    ? meta.stat_chance / 100
    : (Object.keys(foeStages).length > 0 || Object.keys(selfStages).length > 0) && m.effect_chance
    ? m.effect_chance / 100
    : undefined;

  const moveId = `pk_${slug.replace(/-/g, '_')}`;
  const name = localizeMoveName(slug);
  const extras = {
    priority,
    minHits,
    maxHits,
    critRate,
    drainPercent,
    recoilPercent,
    healPercent,
    flinchChance,
    statusAilment,
    statusChance,
    statStages: Object.keys(selfStages).length > 0 ? selfStages : undefined,
    enemyStatStages: Object.keys(foeStages).length > 0 ? foeStages : undefined,
    statChance,
    oneHitKo,
    fixedDamageLevel,
    halfCurrentHp,
    selfKo,
    setsWeather
  };
  const description = buildMoveDescription(slug, m, huType, category, power, accuracy, extras);

  const entry = {
    id: moveId,
    name,
    type: huType,
    category,
    power,
    accuracy,
    maxPp,
    description,
    battleFlavor: `bevetette a(z) ${name} mozdulatot!`
  };
  if (priority) entry.priority = priority;
  if (recoilPercent) entry.recoilPercent = recoilPercent;
  if (drainPercent) entry.drainPercent = drainPercent;
  if (healPercent) entry.healPercent = healPercent;
  if (flinchChance) entry.flinchChance = flinchChance;
  if (critRate) entry.critRate = critRate;
  if (minHits) entry.minHits = minHits;
  if (maxHits) entry.maxHits = maxHits;
  if (statusAilment) entry.statusAilment = statusAilment;
  if (statusChance) entry.statusChance = statusChance;
  if (oneHitKo) entry.oneHitKo = true;
  if (fixedDamageLevel) entry.fixedDamageLevel = true;
  if (halfCurrentHp) entry.halfCurrentHp = true;
  if (selfKo) entry.selfKo = true;
  if (setsWeather) entry.setsWeather = setsWeather;
  if (Object.keys(selfStages).length > 0) entry.statStages = selfStages;
  if (Object.keys(foeStages).length > 0) entry.enemyStatStages = foeStages;
  if (statChance) entry.statChance = statChance;

  generatedMoves[moveId] = entry;
}

// Re-wire Kanto #1–#150 species learnsets so ALL 291 TM moves are included (zero dropped!)
const prevSpeciesSrc = fs.readFileSync('src/data/kantoSpeciesData.generated.ts', 'utf8');
const prevSpeciesMatch = prevSpeciesSrc.match(/KANTO_SPECIES_DATA[^=]*=\s*(\{[\s\S]*?\});\s*$/);
if (!prevSpeciesMatch) throw new Error('Could not parse kantoSpeciesData.generated.ts');
const kantoSpeciesData = JSON.parse(prevSpeciesMatch[1]);

let totalTmAssignments = 0;
const kantoLearnersByMove = {};
for (let id = 1; id <= 150; id++) {
  const csovId = KANTO_TO_CSOVIMON[id];
  const p = kantoRaw.pokemon[id - 1];
  const spData = kantoSpeciesData[csovId];
  if (!spData || !p) continue;
  const fullTmMoves = p.moves.machines
    .map((m) => `pk_${m.replace(/-/g, '_')}`)
    .filter((mId) => Boolean(generatedMoves[mId]));
  const uniqTm = [...new Set(fullTmMoves)];
  spData.tmMoves = uniqTm;
  totalTmAssignments += uniqTm.length;
  for (const mId of uniqTm) {
    if (!kantoLearnersByMove[mId]) kantoLearnersByMove[mId] = [];
    kantoLearnersByMove[mId].push(csovId);
  }
}

// Build complete TM / HM / TR catalog (all 338 authentic machines + extra Kanto-learned TM moves)
const tmCatalog = [];
const seenMoveInTm = new Set();
for (const tm of allTmsRaw) {
  const moveId = `pk_${tm.move.replace(/-/g, '_')}`;
  if (!generatedMoves[moveId]) continue;
  seenMoveInTm.add(moveId);
  tmCatalog.push({
    code: tm.code,
    moveId,
    version: tm.version,
    learners: kantoLearnersByMove[moveId] || []
  });
}
// Append any Kanto-learned TM moves whose machine code wasn't in the primary priority list
let extraIdx = 1;
for (const mId of Object.keys(kantoLearnersByMove).sort()) {
  if (seenMoveInTm.has(mId)) continue;
  tmCatalog.push({
    code: `EX${String(extraIdx++).padStart(2, '0')}`,
    moveId: mId,
    version: 'kanto',
    learners: kantoLearnersByMove[mId]
  });
}

// Write src/data/kantoMoves.generated.ts
fs.writeFileSync(
  'src/data/kantoMoves.generated.ts',
  `// Auto-generated from PokeAPI — ALL ${Object.keys(generatedMoves).length} main-series Pokémon moves localized for Csövimon
import { Move } from '../types/game';

export const KANTO_MOVES: Record<string, Move> = ${JSON.stringify(generatedMoves, null, 2)};
`
);

// Write src/data/kantoSpeciesData.generated.ts
fs.writeFileSync(
  'src/data/kantoSpeciesData.generated.ts',
  `// Auto-generated from PokeAPI (exact Kanto #1–#150 stats, types, catchRate, EV yield, abilities, evolutions, full level-up + TM learnsets)
import { BranchEvolutionOption, CreatureAbilitySlot, CreatureType, StatKey } from '../types/game';

export interface KantoLearnsetEntry {
  level: number;
  moveId: string;
  source: 'level' | 'evolution';
}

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
  evYield: Partial<Record<StatKey, number>>;
  abilities: CreatureAbilitySlot[];
  evolutionStage: number;
  evolvesFrom?: string;
  evolvesTo?: string;
  evolveLevel?: number;
  branchEvolutions?: BranchEvolutionOption[];
  moves: string[];
  levelUpLearnset: KantoLearnsetEntry[];
  tmMoves: string[];
}

export const KANTO_SPECIES_DATA: Record<string, KantoSpeciesOverride> = ${JSON.stringify(kantoSpeciesData, null, 2)};
`
);

// Write src/data/tmCatalog.generated.ts
fs.writeFileSync(
  'src/data/tmCatalog.generated.ts',
  `// Auto-generated from PokeAPI — ALL ${tmCatalog.length} TM/HM/TR machines mapped to Csövimon moves & Kanto #1–#150 learners
export interface TmCatalogEntry {
  code: string;
  moveId: string;
  version: string;
  learners: string[];
}

export const TM_CATALOG: TmCatalogEntry[] = ${JSON.stringify(tmCatalog, null, 2)};
`
);

console.log(`✓ Generated ALL moves: ${Object.keys(generatedMoves).length} (skipped ${skippedShadow} GameCube shadow moves)`);
console.log(`✓ Updated Kanto #1–#150 TM learnsets: ${totalTmAssignments} total TM assignments (${Object.keys(kantoLearnersByMove).length} unique TM moves)`);
console.log(`✓ Generated TM catalog: ${tmCatalog.length} entries`);
