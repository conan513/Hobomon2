import fs from 'fs';

// Load freshly generated mapping & PokeAPI species data
const raw = JSON.parse(fs.readFileSync('/tmp/kanto_raw.json', 'utf8'));
const mapSrc = fs.readFileSync('src/data/kantoMapping.ts', 'utf8');
const kantoToCsovMatch = mapSrc.match(/KANTO_TO_CSOVIMON[^=]*=\s*(\{[\s\S]*?\});/);
if (!kantoToCsovMatch) throw new Error('Could not parse KANTO_TO_CSOVIMON from src/data/kantoMapping.ts');
const KANTO_TO_CSOVIMON = JSON.parse(kantoToCsovMatch[1]);

const speciesSrc = fs.readFileSync('src/data/kantoSpeciesData.generated.ts', 'utf8');
const speciesMatch = speciesSrc.match(/KANTO_SPECIES_DATA[^=]*=\s*(\{[\s\S]*?\});\s*$/);
if (!speciesMatch) throw new Error('Could not parse KANTO_SPECIES_DATA');
const KANTO_SPECIES_DATA = JSON.parse(speciesMatch[1]);

// Cohesive Hungarian Csövimon identities for ALL 150 Kanto Pokémon (#1..#150)
// Every entry matches its exact Kanto type(s), theme, ability flavor, and evolution line!
// Format: [name, title, lore, favoriteDrink, visualOverride?]
const ROSTER = {
  // === #001–#003 Bulbasaur line (Szotyi / Dohány) ===
  1: ['Szotyis Sanyi', 'A Csírázó Szotyi-Újonc', 'Hátán friss napraforgó-csíra és dohányfű bújik ki. Szotyihéjat köpködve és enyhe füstöt eregetve edzi a paneludvart.', 'Sós Szotyi & Kőbányai'],
  2: ['Dohánybimbó Sándor', 'A Füstölgő Palánta', 'Szotyis Sanyi továbbfejlett alakja. A bimbójából már édeskés, csípős dohányfüst és szotyihéj-felhő száll minden tüsszentésre.', 'Töltött Cigi & Zöld Tea', { hat: 'bucket_hat', outfit: 'overalls', prop: 'wheat_sheaf', beard: 'stubble', stage: 2 }],
  3: ['Szotyivirág Uralkodó', 'A Nagy Dohány-Planta', 'Dohánybimbó Sándor végső alakja. Hatalmas napraforgó-koronája és fűrészpor-sűrű füstfelhője egy egész aluljárót beborít.', 'Királyi Szotyilé & Pipadohány', { hat: 'crown', outfit: 'fur_coat', prop: 'pitchfork', beard: 'full', stage: 3 }],

  // === #004–#006 Charmander line (Paprika -> Paprika/Galamb) ===
  4: ['Aluljáró Árpi', 'A Parázsló Csípős-Gyík', 'Zsebében mindig ég egy viharöngyújtó és lapul egy csöpp Piros Arany. Ha dühbe gurul, paprika-lángot fúj az aluljáróba.', 'Erős Pista & Vörösbor'],
  5: ['Pirosarany Pista', 'A Csípős Tűslovag', 'Aluljáró Árpi lobbanékony fejlődése. Vörös dzsekijéből és paprikatubusából szikrázó parázs csap ki minden kanyarban.', 'Dupla Erős Pista', { stage: 2 }],
  6: ['Erőspista Uralkodó', 'A Csípős-Sárkány Nagyura', 'Pirosarany Pista csúcsformája. Fűszeres lángszárnyakon szárnyal a Nagykörút felett, és egy tüsszentéssel felforral egy bográcsot.', 'Tűzoszlop Pálinka & Chili', { stage: 3 }],

  // === #007–#009 Squirtle line (Fröccs) ===
  7: ['Flakonos Feri', 'A Koccintós Apród', 'Hóna alatt mindig ott lapul egy kétliteres bordó műanyagflakon. Esőben is szárazon tartja a dugót, sugárban lövelli a fröccsöt.', 'Koccintós Vörös (2L PET)'],
  8: ['Kannás Kázmér', 'A Tablettás Borlovag', 'Flakonos Feri továbbfejlett alakja. Ötliteres kanna-pajzzsal járja a pesti tereket, erős fröccssugara elmossa a jeges járdát.', '5L Kannás Cuvée'],
  9: ['Demizson Dénes', 'A Nagy Fröccs-Király', 'Kannás Kázmér végső formája. Két válláról tízliteres demizson-ágyúk zúdítanak szódás borvihart az ellenfélre.', '10L Demizson Aszú'],

  // === #010–#012 Caterpie line (Rágcsáló -> Rágcsáló/Galamb) ===
  10: ['Kukakukac Karcsi', 'A Kuka-Férgecske', 'Zöldessárga aluljárói kukac, amely a legmélyebb szemetesből is kiszagolja a szalonnás zsemlét.', 'Esővíz a Kukatetőről', { hat: 'cap_back', outfit: 'puffer', prop: 'rat_pet', stage: 1 }],
  11: ['Báb-Bandi', 'A Kartondoboz Báb', 'Kukakukac Karcsi összegömbölyödött, kemény kartondoboz-páncélban pihen, és csak a védekezést növeli naphosszat.', 'Állott Bubis Víz', { hat: 'hardhat', outfit: 'hivis', prop: 'scrap_shield', beard: 'stubble', stage: 2 }],
  12: ['Műmoly Milán', 'A Neonszárnyú Pille', 'Báb-Bandi gyönyörű szárnyas éjjeli mollyá változott; csillogó port szórva altatja el a késői járókelőket.', 'Mézes-Bárányos Tea', { hat: 'crown', outfit: 'trench', prop: 'lantern', stage: 3 }],

  // === #013–#015 Weedle line (Rágcsáló/Dohány) ===
  13: ['Csikk-Kukac Csaba', 'A Füstös Hernyó', 'Csikkes járdaszegélyek aprósága, apró tüskéje egy csepp nikotint fecskendez a gyanútlan támadóba.', 'Csikk-Áztatta Esővíz', { hat: 'hood', outfit: 'puffer', prop: 'cigarette', stage: 1 }],
  14: ['Sodró-Báb Sándor', 'A Dohánypapír Gubó', 'Csikk-Kukac Csaba vastag dohánypapír-gubóba tekeredett; szagától még a bűzös csatorna is hátrál.', 'Füstös Filteres Kávé', { hat: 'flatcap', outfit: 'leather', prop: 'cigarette', beard: 'goatee', stage: 2 }],
  15: ['Füstdarázs Fecó', 'A Nikotin-Fullánkos', 'Sodró-Báb Sándor két tűhegyes csikk-lándzsával zúg a levegőben. Csak a leggyorsabb újoncok menekülnek el tőle.', '72°-os Dohánypálinka', { hat: 'hood', outfit: 'trench', prop: 'smoke_orb', beard: 'wizard', stage: 3 }],

  // === #016–#018 Pidgey line (Átlag/Galamb) ===
  16: ['Galamb Géza', 'A Blaha Turbékosa', 'A metrólejárat egyik legkitartóbb galambja. Pékáru-morzsáért cserébe szél vihart kavar szárnyaival.', 'Zsemlemorzsa & Szökőkútvíz', { hat: 'beanie', outfit: 'tracksuit', prop: 'pigeon_pet', stage: 1 }],
  17: ['Postagalamb Pali', 'A Légiposta Bajnoka', 'Galamb Géza megizmosodott, gyors futárrá érett. Élesen csap le minden szabadtéri lángosra.', 'Hideg Szóda & Lángosszél', { hat: 'aviator', outfit: 'trench', prop: 'pigeon_pet', beard: 'stubble', leftProp: 'bag', stage: 2 }],
  18: ['Galambcsászár Gusztáv', 'A Nagykörút Szárnyasa', 'Postagalamb Pali királyi formája. Szárnycsapása lesöpri a kalapokat a Keletitől a Nyugatiig.', 'Arany Háziszóda', { hat: 'crown', outfit: 'fur_coat', prop: 'eagle_pet', beard: 'full', stage: 3 }],

  // === #019–#020 Rattata line (Átlag) ===
  19: ['Kukapatkány Karcsi', 'A Metró-Rágcsáló', 'Villámgyorsan cikázik a peron szélén. Elülső fogaival akár egy kemény száraz kiflit is félbeharp.', 'Kávézacc & Szóda', { hat: 'cap_fwd', outfit: 'tracksuit', prop: 'rat_pet', stage: 1 }],
  20: ['Sarki Patkány Pál', 'A Nagyvárosi Túlélő', 'Kukapatkány Karcsi megtermett, bajuszos felnőtt alakja. Még a régi betonpadlót is átmarja.', 'Háromnapos Tejeskávé', { hat: 'bandana', outfit: 'leather', prop: 'rat_pet', beard: 'mustache', stage: 2 }],

  // === #021–#022 Spearow line (Átlag/Galamb) ===
  21: ['Veréb Viki', 'A Rikácsoló Fióka', 'Kicsi, de rettenthetetlen szárnyas. Hangos csiripeléssel elijeszti a nála kétszer nagyobb békákat is.', 'Kiflivég & Esővíz', { hat: 'cap_back', outfit: 'denim_vest', prop: 'stork_bird', stage: 1 }],
  22: ['Szélvész Veréb Vazul', 'A Csőrcsattogtató', 'Veréb Viki hosszabb csőrű, fürge ragadozóvá nőtt. Órákon át képes körözni egyetlen pult felett.', 'Jéghideg Fröccs-Pára', { hat: 'aviator', outfit: 'leather', prop: 'eagle_pet', beard: 'goatee', stage: 2 }],

  // === #023–#024 Ekans line (Dohány) ===
  23: ['Bagó-Sikló Béla', 'A Füstölgő Kígyó', 'Nesztelenül kúszik a bokrok alatt, és egyetlen harapással elkábulasztó nikotingőzt hagy maga után.', 'Füstös Feles', { hat: 'bandana', outfit: 'leather', prop: 'cigarette', stage: 1 }],
  24: ['Dohánykobra Dávid', 'A Mérges Tekeredő', 'Bagó-Sikló Béla szétnyitja füstszínű gallérját; tekintete megbénítja az óvatlan tarhálókat.', 'Erős Dohánypálinka', { hat: 'fedora', outfit: 'trench', prop: 'smoke_orb', beard: 'goatee', stage: 2 }],

  // === #025–#026 Pikachu line (Trafó) ===
  25: ['Trafóka Tomi', 'A Kis Zárlatos', 'Pofazacskóiban állandóan vibrál a villamosfeszültség. Ha megijed, egy komplett lámpasor felvillan körülötte.', 'Energiaital (330ml)', { hat: 'tin_foil', outfit: 'tracksuit', prop: 'plug_cable', stage: 1 }],
  26: ['Magasfesz-Bandi', 'A Villanyoszlop Ura', 'Trafóka Tomi megerősödött formája. Farkával vezeti el a felesleges áramot, és diszkógömbként szikrázik.', 'Dupla Energiaital & Citrom', { hat: 'hardhat', outfit: 'hivis', prop: 'spark_coil', beard: 'stubble', stage: 2 }],

  // === #027–#028 Sandshrew line (Aszfalt) ===
  27: ['Sódertúró Samu', 'A Kavicsos Ásó', 'Sárga porban és repedezett aszfalton érzi magát otthon. Veszély esetén kemény görgőlabdává gömbölyödik.', 'Poros Csapi', { hat: 'bucket_hat', outfit: 'overalls', prop: 'shovel', stage: 1 }],
  28: ['Kátyú-Armadillo Károly', 'A Macskakő-Karma', 'Sódertúró Samu éles karmaival és kemény hátpáncéljával pillanatok alatt felássa a régi kerékpárutat.', 'Sűrű Kávé & Víz', { hat: 'hardhat', outfit: 'denim_vest', prop: 'shovel', beard: 'full', leftProp: 'shield', stage: 2 }],

  // === #029–#031 Nidoran♀ line (Dohány -> Dohány/Aszfalt) ===
  29: ['Füst-Pocok Piri', 'A Kis Mérges Tüske', 'Apró, de mérgező tüskéi révén még a legnagyobb sörösüveg-gyűjtők sem mernek hozzányúlni.', 'Mentolos Cigi & Tea', { hat: 'beanie', outfit: 'puffer', prop: 'cigarette', stage: 1 }],
  30: ['Hamutál Hédi', 'A Sűrűfüstű Harcos', 'Füst-Pocok Piri megerősödve tüzes tüskéket és mérges hamufelhőt fúj minden útját álló ellenfélre.', 'Kávé & Töltött', { hat: 'flatcap', outfit: 'denim_vest', prop: 'smoke_orb', stage: 2 }],
  31: ['Aszfalt-Füstkirálynő', 'A Panel-Bástya Anyja', 'Hamutál Hédi súlyos, aszfaltkemény páncélba öltözött. Egyetlen dobbantása megremegteti a körút köveit.', 'Sötét Dohány-Elixír', { hat: 'crown', outfit: 'leather', prop: 'scrap_shield', stage: 3 }],

  // === #032–#034 Nidoran♂ line (Dohány -> Dohány/Aszfalt) ===
  32: ['Bagó-Ürge Berci', 'A Szarvas Füstkölyök', 'Füleivel minden füstös szellőt kiszűr, homlokán lévő apró szarva pedig nikotinos csapásra kész.', 'Kávészüneti Feles', { hat: 'cap_back', outfit: 'tracksuit', prop: 'cigarette', stage: 1 }],
  33: ['Cigaretta-Vakond Vince', 'A Mérges Bányász', 'Bagó-Ürge Berci erőteljesebb alakja; kemény aszfaltot és rozsdás csöveket is átüt mérges szarvával.', 'Sörös-Füstös Mix', { hat: 'hardhat', outfit: 'hivis', prop: 'shovel', beard: 'stubble', stage: 2 }],
  34: ['Bakonyi Füstvadkan', 'A Mérges Aszfalt-Király', 'Cigaretta-Vakond Vince hatalmas, vadkan-szerű kriptiddé érett. Minden lépése füstöt és sziklákat szór.', 'Erős Pálinka & Kőbányai'],

  // === #035–#036 Clefairy line (Hungarikum) ===
  35: ['Lángos-Tündér Lotti', 'A Fokhagymás Csoda', 'Teliholdkor édes lángos- és kürtőskalács-illatot áraszt, varázsereje békét hoz a zajos térre.', 'Tejfölös-Sajtos Lángoslé', { hat: 'pom_beanie', outfit: 'apron', prop: 'langos_shield', stage: 1 }],
  36: ['Lángoslovag Lajos', 'A Fokhagymás Hős', 'Lángos-Tündér Lotti továbbfejlődött legendás lovagja. Sütőolaj-fényű pajzsával minden rosszkedvet elűz.', 'Királyi Fokhagymás Lángos'],

  // === #037–#038 Vulpix line (Paprika) ===
  37: ['Parázs-Róka Pisti', 'A Hatfarkú Szikra', 'Bundája olyan meleg, mint a frissen sült paprika. Kicsi lánggolyókat pörget a mancsával.', 'Csípős Tea & Méz', { hat: 'beanie', outfit: 'flannel', prop: 'chili_bundle', stage: 1 }],
  38: ['Kilencfarkú Bogrács-Róka', 'A Parázs-Varázsló', 'Parázs-Róka Pisti ragyogó aranybundája izzik, kilenc farka pedig forró paprikás szeleket kavar.', 'Tüzes Unicum & Chili', { hat: 'crown', outfit: 'fur_coat', prop: 'bogracs', beard: 'wizard', stage: 2 }],

  // === #039–#040 Jigglypuff line (Átlag/Hungarikum) ===
  39: ['Harmonikás Huba', 'Az Altató Utcazenész', 'Bájos nótájára még a legéberebb éjszakai őr is elalszik. Akkordjai tiszta hungarikum-varázslatot hordoznak.', 'Meleg Tejeskakaó'],
  40: ['Népdal-Óriás Nándor', 'A Nagy Csárdás-Bajnok', 'Harmonikás Huba megduzzadt, puha, mégis rettentően hangos dalnokká változott.', 'Pálinkás Méz & Kalács', { hat: 'fedora', outfit: 'fur_coat', prop: 'guitar', beard: 'mustache', stage: 2 }],

  // === #041–#042 Zubat line (Dohány/Galamb) ===
  41: ['Füstdenevér Feri', 'A Sötét Alagút Lakója', 'Füstös metróalagutakból repül ki alkonyatkor. Szem nélküli navigációja sosem téved el.', 'Fekete Kávé & Szivarfüst', { hat: 'hood', outfit: 'trench', prop: 'cigarette', stage: 1 }],
  42: ['Dohány-Vámpír Vendel', 'A Nikotin-Szárnyú', 'Füstdenevér Feri hatalmas szárnyakkal és éles fogakkal suhan a neonfényben, sűrű füstcsíkot húzva.', 'Vörösbor & Füst-Esszencia', { hat: 'aviator', outfit: 'leather', prop: 'smoke_orb', beard: 'goatee', stage: 2 }],

  // === #043–#045 Oddish line (Szotyi/Dohány) ===
  43: ['Gyom-Bogyó Gergő', 'Az Éjszakai Kóró', 'Nappal a virágládában alszik, éjjel viszont kisétál szotyihéjat szórni a járdára.', 'Locsolóvíz & Gyomtea', { hat: 'straw_hat', outfit: 'overalls', prop: 'wheat_sheaf', stage: 1 }],
  44: ['Dohány-Kóró Karesz', 'A Bódító Csokor', 'Gyom-Bogyó Gergő erős aromájú leveleket növesztett; egy szippantás és forog az egész park.', 'Erős Zöldfűszer-Főzet', { hat: 'bucket_hat', outfit: 'flannel', prop: 'corn_cob', beard: 'stubble', stage: 2 }],
  45: ['Bódító-Szotyivirág', 'A Szirom-Uralkodó', 'Dohány-Kóró Karesz hatalmas virágkoronája bódító pollen- és dohányfelhőt szór minden körben.', 'Királyi Herbál-Limonádé', { hat: 'crown', outfit: 'fur_coat', prop: 'pitchfork', beard: 'full', stage: 3 }],

  // === #046–#047 Paras line (Rágcsáló/Szotyi) ===
  46: ['Gombabogár Gabi', 'A Pincében Növő Apró', 'Hátán apró szotyigombák nőnek, amelyek minden ütésnél spórákat puffognak a levegőbe.', 'Esős Pince-Leves', { hat: 'bucket_hat', outfit: 'overalls', prop: 'rat_pet', stage: 1 }],
  47: ['Spórakullancs Samu', 'A Nagy Gombasapkás', 'Gombabogár Gabi hátán hatalmas vörös gomba burjánzott ki; egész csapata bódultan alszik tőle.', 'Erdei Gomba-Kivonat', { hat: 'chef', outfit: 'puffer', prop: 'wheat_sheaf', beard: 'full', stage: 2 }],

  // === #048–#049 Venonat line (Rágcsáló/Dohány) ===
  48: ['Csikk-Atkácska Csongor', 'A Bolyhos Éjjeli', 'Nagy szemeivel sötétben is kiszúrja a legkisebb morzsát; szőrszálai enyhe dohányport szórnak.', 'Meleg Füstös Kakaó', { hat: 'beanie', outfit: 'puffer', prop: 'cigarette', stage: 1 }],
  49: ['Füstmoly Fülöp', 'A Mérges Por-Szárnyú', 'Csikk-Atkácska Csongor finom, ám mérgező pormintás szárnyakkal szeli át a késő esti utcát.', 'Mérges Citromos Tea', { hat: 'aviator', outfit: 'trench', prop: 'smoke_orb', stage: 2 }],

  // === #050–#051 Diglett line (Aszfalt) ===
  50: ['Kátyú-Vakond Karesz', 'A Földalatti Ásó', 'Csak a feje bújik ki a járdaszegély repedéséből, de pillanatok alatt felborítja a térkövet.', 'Ásványvíz & Por', { hat: 'hardhat', outfit: 'overalls', prop: 'shovel', stage: 1 }],
  51: ['Útbontás Trió', 'A Háromfejes Aszfaltfúró', 'Három Kátyú-Vakond Karesz összefogva egész mély aluljárót fúr a talp alá.', 'Dupla Fekete Kávé', { hat: 'traffic_cone', outfit: 'hivis', prop: 'shovel', beard: 'mustache', stage: 2 }],

  // === #052–#053 Meowth line (Átlag) ===
  52: ['Aprópénz-Macska Marci', 'A Pénzes Kandúr', 'Szereti a fényes százasokat és kétszázasokat. Egyetlen karmolása után mindig csörren egy kis apró.', 'Tejszín & Százforintos', { hat: 'cap_fwd', outfit: 'tracksuit', prop: 'coin_cup', stage: 1 }],
  53: ['Sikátor-Párduc Sándor', 'A Bársonytalpú Betyár', 'Aprópénz-Macska Marci elegáns, ravasz felnőtt alakja. Nesztelenül csap le, s mindig megőrzi a méltóságát.', 'Tokaji Macskaszörp', { hat: 'fedora', outfit: 'trench', prop: 'coin_cup', beard: 'stubble', stage: 2 }],

  // === #054–#055 Psyduck line (Fröccs) ===
  54: ['Hosszúlépés Kacsa', 'A Fejfájós Fröccs-Madár', 'Mindig a fejét fogja a másnapos fejfájástól, de ha nagyon megijed, erős fröccshullámot és gondolatsugarat lő.', 'Hosszúlépés (1+2)', { hat: 'beanie', outfit: 'bathrobe', prop: 'pet_bottle', stage: 1 }],
  55: ['Nagyfröccs Gácsér', 'A Balatoni Fürdő-Bajnok', 'Hosszúlépés Kacsa lehiggadt, gyors úszómesterré fejlődött. A legzordabb hullámokban is egyenesben marad.', 'Nagyfröccs (2+1) & Jég', { hat: 'aviator', outfit: 'bathrobe', prop: 'surfboard', beard: 'goatee', stage: 2 }],

  // === #056–#057 Mankey line (Kocsmai) ===
  56: ['Tüske-Majom Tomi', 'A Mérges Ököl', 'A legkisebb csörrenésre felkapja a vizet. Talponállótól talponállóig ugrik nagyokat ütve.', 'Feles Tüske (5cl)', { hat: 'bandana', outfit: 'tracksuit', prop: 'shot_glass', stage: 1 }],
  57: ['Korsó-Gorilla Kálmán', 'A Megfékezhetetlen', 'Tüske-Majom Tomi addig edzett a pultnál, míg puszta kézzel szétnyomta a sörösdobozt.', 'Három Korsó Kőbányai', { hat: 'cap_back', outfit: 'denim_vest', prop: 'beer_mug', beard: 'full', stage: 2 }],

  // === #058–#059 Growlithe line (Paprika) ===
  58: ['Paprika-Kutyus Peti', 'A Hűséges Parázs-Eb', 'Bátor és hűséges házőrző, csípős paprikalehelete elijeszti a tolvajokat a kapuból.', 'Meleg Paprikaleves', { hat: 'cap_fwd', outfit: 'flannel', prop: 'chili_bundle', stage: 1 }],
  59: ['Bogrács-Oroszlán Bence', 'A Csípős Legendás Eb', 'Paprika-Kutyus Peti büszke, hatalmas parázs-ebként száguld. Lobogó sörénye olyan forró, mint a parázsló bogrács.', 'Lángoló Halászlé-Főzet', { hat: 'crown', outfit: 'fur_coat', prop: 'bogracs', beard: 'full', stage: 2 }],

  // === #060–#062 Poliwag line (Fröccs -> Fröccs/Kocsmai) ===
  60: ['Fröccs-Ebihal Félix', 'A Forgószódás Újonc', 'Hasa alatt örvénylik a buborékos szóda. Nem szeret szárazföldön sétálni, inkább lubickol a fröccsben.', 'Kisfröccs (1+1)', { hat: 'bucket_hat', outfit: 'tracksuit', prop: 'pet_bottle', stage: 1 }],
  61: ['Kocsma-Béka Hektor', 'A Ringatózó Pultos', 'Fröccs-Ebihal Félix erős öklöket növesztett, és két lábon egyensúlyozva keveri a tökéletes nagyfröccsöt.', 'Nagyfröccs & Szóda', { hat: 'bkk_cap', outfit: 'apron', prop: 'demijohn', beard: 'mustache', stage: 2 }],
  62: ['Kőbányai Béka-Bajnok', 'A Fröccs-Ököl Mestere', 'Kocsma-Béka Hektor hatalmas, vízből és sörhabból kovácsolt izomzattal vágja le a legerősebb ütést.', 'Korsós Kőbányai & Fröccs', { hat: 'crown', outfit: 'leather', prop: 'beer_keg', beard: 'full', stage: 3 }],

  // === #063–#065 Abra line (Büro) ===
  63: ['Sorszám-Alvó Samu', 'A Teleporter Ügyintéző', 'Napi tizennyolc órát szundít az ablak mögött, de ha szólsz neki, azonnal egy másik ablakhoz teleportál.', 'Langyos Hivatal-Kávé', { hat: 'none', outfit: 'suit_tie', prop: 'stamp', stage: 1 }],
  64: ['Iktató Imre', 'A Hárompéldányos Zseni', 'Sorszám-Alvó Samu hárompéldányos nyomtatványokkal és telekinetikus pecséttel bénítja le az ellenfelet.', 'Dupla Eszpresszó & Pecsét', { hat: 'flatcap', outfit: 'suit_tie', prop: 'folder_stack', beard: 'mustache', stage: 2 }],
  65: ['Blaha Bárója', 'A Főbürokrata Mágus', 'Iktató Imre csúcsformája. Fényes jogarral, neonkoronával és hibátlan paragrafus-ismerettel uralja a szellemi harcot.', 'Arany Pecsétes Tokaji'],

  // === #066–#068 Machop line (Kocsmai) ===
  66: ['Kocsmai Kidobó Krisz', 'A Pultszéli Súlyemelő', 'Reggelente két láda üres söröshordót emelget bemelegítésként. Sosem fárad el.', 'Fekete Kávé & Szódavíz', { hat: 'cap_fwd', outfit: 'tracksuit', prop: 'shot_glass', stage: 1 }],
  67: ['Csocsó-Izom Csabi', 'A Keményöklű Pultbajnok', 'Kocsmai Kidobó Krisz már egy öves bajnok; a szoros pólója majdnem szétreped az izmaitól.', 'Korsós Víz & Citrom', { hat: 'bandana', outfit: 'denim_vest', prop: 'beer_mug', beard: 'handlebar', stage: 2 }],
  68: ['Fanyűvő', 'A Négykarú Kidobó-Óriás', 'Csocsó-Izom Csabi legendás csúcsformája. Négy erős karjával egyszerre emel fel egy tölgyfát és két hordót.', 'Tölgyfahordós Kőbányai'],

  // === #069–#071 Bellsprout line (Szotyi/Dohány) ===
  69: ['Nikotin-Csíra Nándi', 'A Hajlékony Dohányszál', 'Vékony szála olyan rugalmas, hogy minden ütés elől elhajlik, majd szotyi- és füstköpettel vág vissza.', 'Szotyis Gyógytea', { hat: 'straw_hat', outfit: 'overalls', prop: 'wheat_sheaf', stage: 1 }],
  70: ['Dohány-Kancsókóró Zoli', 'A Füstös Harangvirág', 'Nikotin-Csíra Nándi széles kancsós szájjal és bódító sav-füsttel csapdába ejti a gyanútlan rovarokat.', 'Füstös Menta-Főzet', { hat: 'bucket_hat', outfit: 'flannel', prop: 'corn_cob', beard: 'goatee', stage: 2 }],
  71: ['Dohányevő Dénes', 'A Nagy Ragadozó Virág', 'Dohány-Kancsókóró Zoli hatalmas szirmú szörnyvirág; egyben elnyel egy szotyizacskót sőt még a papírt is.', 'Töltött-Klorofill Mix', { hat: 'crown', outfit: 'trench', prop: 'smoke_orb', beard: 'wizard', stage: 3 }],

  // === #072–#073 Tentacool line (Fröccs/Dohány) ===
  72: ['Bor-Medúza Bálint', 'A Lebegő Csápú', 'Áttetsző, bordós teste a Balaton mélyén lebeg; csápjaiból csípős bor-sav spriccel.', 'Savanyú Fehérfröccs', { hat: 'beanie', outfit: 'bathrobe', prop: 'pet_bottle', stage: 1 }],
  73: ['Csapos-Krakken Csaba', 'A Nyolckarú Mélységi', 'Bor-Medúza Bálint hatalmas vörös kupolával és hosszú mérges csápokkal őrzi a mélyvízi csapot.', 'Mérges-Szódás Keverék', { hat: 'fedora', outfit: 'trench', prop: 'demijohn', beard: 'wizard', stage: 2 }],

  // === #074–#076 Geodude line (Tégla/Aszfalt) ===
  74: ['Kavics Karcsi', 'A Kőkemény Golyó', 'A járdaszegély mellett úgy alszik, mint egy közönséges szikla. Ha rálépsz, mérgesen felgurul.', 'Cementporos Szóda', { hat: 'hardhat', outfit: 'overalls', prop: 'brick_stack', stage: 1 }],
  75: ['Tégla Tibor', 'A Guruló Tömb', 'Kavics Karcsi háromemeletes téglarakássá duzzadt; imád a domboldalról legurulva zúzni.', 'Ásványvíz Kőedényben', { hat: 'traffic_cone', outfit: 'hivis', prop: 'brick_stack', beard: 'full', leftProp: 'shield', stage: 2 }],
  76: ['Panel-Óriás Pisti', 'A Tízemeletes Betonkolosszus', 'Tégla Tibor tízemeletes panelpáncélt növesztett; még a földrengés is csak megkarcolja a vakolatát.', 'Betonkemény Feketekávé', { hat: 'crown', outfit: 'puffer', prop: 'panel_box', beard: 'handlebar', stage: 3 }],

  // === #077–#078 Ponyta line (Paprika) ===
  77: ['Parázs-Póni Peti', 'A Szikrázó Csikó', 'Patája szikrát vet az aszfalton; paprika-sörénye csak annak nem égeti meg a kezét, akiben megbízik.', 'Forró Chili-Kakaó', { hat: 'cap_fwd', outfit: 'flannel', prop: 'chili_bundle', stage: 1 }],
  78: ['Lángoló Táltos-Paripa', 'A Viharos Tűzmén', 'Parázs-Póni Peti olyan gyorsan vágtázik, hogy sörénye vörös paprikaláng-csóvát húz az égen.', 'Forró Bogrács-Elixír', { hat: 'crown', outfit: 'leather', prop: 'bogracs', beard: 'handlebar', stage: 2 }],

  // === #079–#080 Slowpoke line (Fröccs/Büro) ===
  79: ['Késős Karesz', 'A Lassú Ellenőr', 'Öt percig tart, mire észreveszi, hogy megrúgták. Lassan, de biztosan kiírja a sárga csekket a fröccs mellé.', 'Meleg Fröccs & Sárga Csekk', { hat: 'bkk_cap', outfit: 'suit_tie', prop: 'checks', stage: 1 }],
  80: ['Főellenőr Ferenc', 'A Pecsétes Fröccs-Bajnok', 'Késős Karesz egy hatalmas sárga csekk-kagylót kapott a hátára, amitől hirtelen megvilágosodott.', 'Főosztályi Fehérfröccs', { hat: 'fedora', outfit: 'suit_tie', prop: 'folder_stack', beard: 'mustache', stage: 2 }],

  // === #081–#082 Magnemite line (Trafó/Bádog) ===
  81: ['Mágnes-Konzerv Marci', 'A Lebegő Bádog-Trafó', 'Két mágnespatkóval és egy bádogtesttel lebeg; minden aprópénzt magához ránt az utcáról.', 'Sós Elektrolit-Szóda', { hat: 'tin_foil', outfit: 'overalls', prop: 'can_bag', stage: 1 }],
  82: ['REpont-Generátor Rex', 'A Háromfejes Villamos-Gép', 'Három Mágnes-Konzerv Marci összeolvadva óriási áramot és visszaváltható palack-energiát gerjeszt.', 'REpont Mágnes-Szérum', { hat: 'pan_helmet', outfit: 'hivis', prop: 'spark_coil', beard: 'stubble', stage: 2 }],

  // === #083 Farfetch'd (Átlag/Galamb) ===
  83: ['Póré-Utcazenész Ubul', 'A Zöldséges Kardforgató', 'A hóna alatt mindig egy friss szál póréhagymát tart, amivel meglepően pontos vágásokat oszt ki.', 'Póré-Leves & Fröccs', { hat: 'flatcap', outfit: 'flannel', prop: 'guitar', stage: 1 }],

  // === #084–#085 Doduo line (Átlag/Galamb) ===
  84: ['Kétfejű Galamb', 'A Futó Iker-Madár', 'Két feje egyszerre veszekszik a zsemlemorzsán, miközben villámgyorsan szalad a villamossín mellett.', 'Két Pohár Szóda', { hat: 'beanie', outfit: 'tracksuit', prop: 'pigeon_pet', stage: 1 }],
  85: ['Háromfejű BKK-Strucc', 'A Csúcsforgalmi Futó', 'Kétfejű Galamb harmadik fejet is növesztett: egyik figyel, másik navigál, a harmadik meg csak csipog.', 'Háromszoros Jegykontroll-Tea', { hat: 'bkk_cap', outfit: 'trench', prop: 'eagle_pet', beard: 'stubble', stage: 2 }],

  // === #086–#087 Seel line (Fröccs -> Fröccs/Fagyos) ===
  86: ['Balaton-Fóka Bálint', 'A Téli Strandoló', 'Jéghideg vízben is lubickol, vastag bundája és fröccskedve véd a hajnali fagy ellen.', 'Jeges Balaton-Fröccs', { hat: 'ushanka', outfit: 'bathrobe', prop: 'pet_bottle', stage: 1 }],
  87: ['Jégcsap-Rozmár Jenő', 'A Fagyos Hullámtörő', 'Balaton-Fóka Bálint hófehérre fagyott; elegánsan siklik a téli Balaton jeges táblái közt.', 'Fagyasztott Tokaji', { hat: 'fedora', outfit: 'fur_coat', prop: 'ice_pick', beard: 'mustache', stage: 2 }],

  // === #088–#089 Grimer line (Dohány) ===
  88: ['Hamu-Trutyi Huba', 'A Csatorna-Iszap', 'Minden eldobott cigarettacsikkből és kávézaccból áll össze; szagától kinyílik a szellőző.', 'Zaccos Hamuvíz', { hat: 'hood', outfit: 'puffer', prop: 'cigarette', stage: 1 }],
  89: ['Kátrány-Mocsár Misi', 'A Sűrű Füst-Kolosszus', 'Hamu-Trutyi Huba még nagyobb és kátrányosabb lett; amerre csúszik, egy hétig hamuszag marad.', 'Sötét Kátrány-Elixír', { hat: 'beanie', outfit: 'trench', prop: 'smoke_orb', beard: 'full', stage: 2 }],

  // === #090–#091 Shellder line (Fröccs -> Fröccs/Fagyos) ===
  90: ['Jég-Kagyló Juli', 'A Zúzmara-Teknős', 'Kemény páncélja szorosan zár, csak azért nyit ki néha, hogy fröccsöt és jeget fújjon ki.', 'Jégkásás Fröccs', { hat: 'ushanka', outfit: 'puffer', prop: 'broom', stage: 1 }],
  91: ['Zúzmara-Osztriga Zsiga', 'A Tüskés Jégpáncél', 'Jég-Kagyló Juli acélkemény tüskés jégpáncélt növesztett; belsejéből szinte semmi sem áthatolható.', 'Fagyott Pezsgő', { hat: 'crown', outfit: 'fur_coat', prop: 'crystal_staff', beard: 'full', stage: 2 }],

  // === #092–#094 Gastly line (Fantom/Dohány) ===
  92: ['Cigifüst-Szellem Laci', 'A Lebegő Füstköd', 'Puszta dohányszínű gáz és árnyék. A szellővel beoson a kulcslyukon, majd hangosan kuncog.', 'Éjszakai Füstfelhő', { hat: 'hood', outfit: 'trench', prop: 'smoke_orb', stage: 1 }],
  93: ['Ködfantom Kati', 'A Hívatlan Kísértet', 'Cigifüst-Szellem Laci karmai átjárnak a falon; hűvös lehelete az egész lépcsőházat megdermeszti.', 'Kísérteties Szóda', { hat: 'hood', outfit: 'trench', prop: 'lantern', stage: 2 }],
  94: ['Kőbányai Szopófantom', 'A Városi Legendák Árnyéka', 'Ködfantom Kati végső, rettegett kriptid-formája. Egy biciklicsengő hangjával jelzi, hogy ott lapul mögötted.', 'Kőbányai Árnyék-Elixír'],

  // === #095 Onix (Tégla/Aszfalt) ===
  95: ['Kékes Kő-Kígyó', 'A Szikla-Alagút Ura', 'Összekapcsolódó mátrai sziklákból épül fel. Föld alatti járatokban nyolcvan km/órával csúszik.', 'Forrásvíz & Bazaltpor', { hat: 'hardhat', outfit: 'puffer', prop: 'brick_stack', beard: 'full', stage: 3 }],

  // === #096–#097 Drowzee line (Büro) ===
  96: ['Bólogató Postás Palkó', 'Az Álom-Kézbesítő', 'Egy kis sárga csekket lobogtatva olyan mély unalomba altatja az ellenfelet, hogy álmait is átírja.', 'Állott Postakávé', { hat: 'bkk_cap', outfit: 'suit_tie', prop: 'checks', stage: 1 }],
  97: ['Hipnotizőr Hivatalnok', 'A Végtelen Sorbanállás', 'Bólogató Postás Palkó inga helyett pecsétet lenget; aki belenéz, örökre az ablak előtt ragad.', 'Erős Pecsét-Tea', { hat: 'fedora', outfit: 'suit_tie', prop: 'folder_stack', beard: 'wizard', stage: 2 }],

  // === #098–#099 Krabby line (Fröccs) ===
  98: ['Siófoki Fröccs-Rák', 'A Stég-Ollós', 'Kis vörös ollóival csattogtatva őrzi a műanyagfröccsöt a napágy mellett.', 'Siófoki Szóda-Fröccs', { hat: 'cap_back', outfit: 'bathrobe', prop: 'hake_tray', stage: 1 }],
  99: ['Balatoni Olló-Bajnok', 'A Nagy Csípő-Rák', 'Siófoki Fröccs-Rák egyik ollója hatalmasra nőtt; egyetlen csattintása két méterről is hallatszik.', 'Hideg Balaton-Bora', { hat: 'crown', outfit: 'apron', prop: 'demijohn', beard: 'handlebar', stage: 2 }],

  // === #100–#101 Voltorb line (Trafó) ===
  100: ['Zárlatos Golyó Gabi', 'A Robbanó Villanygömb', 'Olyan, mint egy ártatlan félgömb — egészen addig, amíg szikrát nem vet és fel nem robban.', 'Pezsgős Energiaital', { hat: 'tin_foil', outfit: 'tracksuit', prop: 'neon_tube', stage: 1 }],
  101: ['Trafó-Bomba Ervin', 'A Fordított Túlterhelés', 'Zárlatos Golyó Gabi túl sok áramot nyelt be; vigyorogva gurul, mielőtt villámgyorsan kisül.', 'Háromszoros Espresso-Sok', { hat: 'hardhat', outfit: 'leather', prop: 'spark_coil', beard: 'goatee', stage: 2 }],

  // === #102–#103 Exeggcute line (Szotyi/Büro) ===
  102: ['Hat-Tojásos Iktatók', 'A Telepatikus Család', 'Hat szotyis tojás, amely telepatikus bélyeggel egyetlen közös aktát vezet. Sosem válnak szét.', 'Sűrű Tojáslikőr', { hat: 'flatcap', outfit: 'suit_tie', prop: 'folder_stack', stage: 1 }],
  103: ['Pálma-Közjegyző Kristóf', 'A Háromfejű Hivatali Pálma', 'Hat-Tojásos Iktatók háromgondolkodó, hatalmas szotyipálmává nőttek. Minden feje külön törvényt idéz.', 'Kókuszos Büro-Kávé', { hat: 'crown', outfit: 'fur_coat', prop: 'checks', beard: 'mustache', stage: 2 }],

  // === #104–#105 Cubone line (Aszfalt) ===
  104: ['Kátyú-Kölyök Kázmér', 'A Sisakos Magányos', 'Repedt bukósisakot hord a fején, kezében rozsdás vascsővel járja az építkezési port.', 'Poros Csővíz', { hat: 'pan_helmet', outfit: 'overalls', prop: 'shovel', stage: 1 }],
  105: ['Macskakő-Harcos Csaba', 'A Keménykoponya', 'Kátyú-Kölyök Kázmér bumerángként dobálja súlyos szerszámát; sosem téveszt célt a sikátorban.', 'Erős Aszfalt-Kávé', { hat: 'hardhat', outfit: 'leather', prop: 'brick_stack', beard: 'full', leftProp: 'shield', stage: 2 }],

  // === #106–#107 Hitmonlee & Hitmonchan (Kocsmai) ===
  106: ['Kőbányai Rúgó-Karesz', 'A Rugalmas Pultbajnok', 'Lábai rugóként nyúlnak meg egyetlen rúgásnál; legendás kocsmai formája a pult széléről csap le.', 'Hideg Kőbányai (0,5L)'],
  107: ['Bokszoló Béla', 'A Gyorsöklű Talponálló', 'Kesztyűi gyorsabban suhannak, mint a pult alatti tüske. Jég-, tűz- és villámütésekkel is támad.', 'Tüske & Borsmenta', { hat: 'bandana', outfit: 'leather', prop: 'beer_mug', beard: 'handlebar', stage: 2 }],

  // === #108 Lickitung (Átlag) ===
  108: ['Zsírosnyakú Zoli', 'A Nagy Nyalintó', 'Kétméteres nyelvével egyetlen mozdulattal letisztítja a zsíroskenyeret és a tányért is.', 'Fokhagymás Zsír-Lé', { hat: 'cap_back', outfit: 'apron', prop: 'langos_shield', beard: 'stubble', stage: 1 }],

  // === #109–#110 Koffing line (Dohány) ===
  109: ['Töltöttcigis Tóni', 'A Lebegő Füstgömb', 'Vékony, szivarfű-illatú füsttel teli teste könnyedén lebeg; ha köhög, lila felhő gomolyog körülötte.', 'Töltött Cigi & Kávé'],
  110: ['Ikercsikis Pipa-Pali', 'A Dupla Füst-Kémény', 'Töltöttcigis Tóni két füstölgő fejjel egyesült; ketten kétszer olyan sűrű nikotinködöt okádnak.', 'Erős Pipadohány & Fekete Tea', { hat: 'hood', outfit: 'trench', prop: 'smoke_orb', beard: 'full', stage: 2 }],

  // === #111–#112 Rhyhorn line (Aszfalt/Tégla) ===
  111: ['Cement-Orrszarvú Cecil', 'A Nyers Beton-Törő', 'Átláthatatlan cementpáncéljával egyenesen rohan — a falat csak akkor veszi észre, ha már áttörte.', 'Beton-Szóda', { hat: 'hardhat', outfit: 'overalls', prop: 'brick_stack', stage: 1 }],
  112: ['Nagykörút Nagyura', 'A Beton-Kolosszus', 'Cement-Orrszarvú Cecil fenséges, páncélos városi óriássá nőtt. Még a villamosvágányt is elhajlítja.', 'Sűrű Beton-Elixír'],

  // === #113 Chansey (Átlag) ===
  113: ['Kiflis Gondoskodó Kálmán', 'A Szerencsetojás-Őrző', 'Zsebében mindig meleg vajas kiflit és friss erőt adó tojást hord; szelíden gyógyítja a megfáradt csapatot.', 'Meleg Tej & Vajas Kifli', { hat: 'chef', outfit: 'apron', prop: 'langos_shield', stage: 2 }],

  // === #114 Tangela (Szotyi) ===
  114: ['Inda-Gubanc Gergő', 'A Szotyibokor-Harcos', 'Kék, sűrű indák és napraforgó-szárak takarják el arcát; aki megragadja, azonnal belegabalyodik.', 'Zöld Tea & Szotyi', { hat: 'straw_hat', outfit: 'overalls', prop: 'wheat_sheaf', beard: 'full', stage: 1 }],

  // === #115 Kangaskhan (Átlag) ===
  115: ['Erszényes Kőbánya-Őrző', 'A Nagytestű Védelmező', 'Mindig gondoskodik a kicsinyéről, és minden betolakodót hatalmas ütésekkel kerget ki a parkból.', 'Erős Húsleves & Szóda', { hat: 'bandana', outfit: 'fur_coat', prop: 'can_bag', beard: 'stubble', stage: 2 }],

  // === #116–#117 Horsea line (Fröccs) ===
  116: ['Stég-Csikóhal Sanyi', 'A Pici Fröccs-Lövő', 'A nádas rejtekében bujkál; ha veszélyt érez, pontos tintasugárral és fröccsel célozza meg a szemet.', 'Kisfröccs (1+1)', { hat: 'beanie', outfit: 'bathrobe', prop: 'pet_bottle', stage: 1 }],
  117: ['Fröccs-Hippocampus Henrik', 'A Tüskés Vízharcos', 'Stég-Csikóhal Sanyi erős úszószárnyakat és hegyes tüskéket növesztett; viharos örvényeket kavargat.', 'Nagyfröccs & Mentol', { hat: 'aviator', outfit: 'trench', prop: 'demijohn', beard: 'goatee', stage: 2 }],

  // === #118–#119 Goldeen line (Fröccs) ===
  118: ['Arany-Kárász Dani', 'A Táncos Vízi Újonc', 'Hosszú, lobogó uszonyai mint menyasszonyi ruha lebbennek a Balaton vizében.', 'Könnyű Fehérfröccs', { hat: 'bucket_hat', outfit: 'bathrobe', prop: 'pet_bottle', stage: 1 }],
  119: ['Nagy-Ponty Ferenc', 'A Folyó-Bajuszos', 'Arany-Kárász Dani éles homlokszarvval fúrja át a vízinövényeket, vörös-arany pikkelye csillog.', 'Tiszai Halászlé-Fröccs', { hat: 'crown', outfit: 'apron', prop: 'hake_tray', beard: 'mustache', stage: 2 }],

  // === #120–#121 Staryu line (Fröccs -> Fröccs/Büro) ===
  120: ['Balaton-Csillag Szabi', 'A Fénylő Vízi Csoda', 'Közepén vörös pecsétként pulzál egy mag; ha leszakad egy ága, reggelre visszanő.', 'Csillagfényes Szóda', { hat: 'none', outfit: 'tracksuit', prop: 'neon_tube', stage: 1 }],
  121: ['Pecsétes Tengeri Csillag', 'A Kozmikus Büro-Víz', 'Balaton-Csillag Szabi kétcsillagos, sugárzó lila-kék formává érett; furcsa rádiójeleket sugároz.', 'Mágikus Büro-Fröccs', { hat: 'crown', outfit: 'suit_tie', prop: 'stamp', stage: 2 }],

  // === #122 Mr. Mime (Büro/Hungarikum) ===
  122: ['Kockásfülű Pantomim Kálmán', 'A Láthatatlan Fal Mestere', 'Hatalmas füleivel minden suttogást meghall, s kézmozdulataival láthatatlan hivatali falakat emel.', 'Eszpresszó & Túró Rudi'],

  // === #123 Scyther (Rágcsáló/Galamb) ===
  123: ['Kasza-Sáska Sándor', 'A Pengeszárnyú Vadász', 'Két borotvaéles kaszakarmával villámsebesen suhan a nádasban; még az árnyékát is nehéz követni.', 'Zöld Alma-Fröccs', { hat: 'bandana', outfit: 'leather', prop: 'shovel', beard: 'goatee', stage: 2 }],

  // === #124 Jynx (Fagyos/Büro) ===
  124: ['Gellérthegyi Jég-Banya', 'A Fagyos Jövendőmondó', 'Fagyos tekintete és hipnotikus éneke egy pillanat alatt jégtömbbé dermeszti a hivatalos ügyfeleket.', 'Jeges Gyógytea & Citrom'],

  // === #125 Electabuzz (Trafó) ===
  125: ['REpont Villany-Robi', 'A Feszültségszkenner', 'Vonalkód-leolvasója tízezer voltot ad ki. Áramszünet idején egyedül képes megvilágítani a boltot.', 'Turbó Energiaital'],

  // === #126 Magmar (Paprika) ===
  126: ['Bográcsos Parázs-Béla', 'A Forró Üst Mestere', 'Egyetlen fújásával olyan forró paprikaparázs tör elő, hogy még a vasbogrács is vörösen izzik.', 'Tűzforró Bogrács-Pálinka'],

  // === #127 Pinsir (Rágcsáló) ===
  127: ['Szarvasbogár Süsü', 'A Nagy Csípőfogó', 'Hatalmas szarvasbogár-rágóival kettéhasít egy vastag deszkát. Csak a legerősebb hősök merik megfogni.', 'Édes Mézes Szörp', { hat: 'pan_helmet', outfit: 'leather', prop: 'scrap_shield', beard: 'full', stage: 2 }],

  // === #128 Tauros (Átlag) ===
  128: ['Mátrai Bika-Farkasember', 'A Szilaj Vándorló', 'Ha egyszer nekifut, addig meg sem áll, amíg le nem dönt egy fát vagy egy kerítést. A Mátra rettegett vadja.', 'Erős Mátrai Pálinka'],

  // === #129–#130 Magikarp line (Fröccs -> Fröccs/Galamb) ===
  129: ['Tócskesseg Krisz', 'A Reménytelen Fröccs-Hal', 'Csak lubickol és ugrál hasztalanul a tócsában — de a legendák szerint egyszer hatalmas szörnyé válik.', 'Pocsolyavíz & Morzsa', { hat: 'bucket_hat', outfit: 'tracksuit', prop: 'pet_bottle', stage: 1 }],
  130: ['Balatoni Harcsaszörny', 'A Tihanyi-Kút Ura', 'Tócskesseg Krisz végső, tomboló alakja. Hatalmas bajszaival és dühös üvöltésével vihart kavar a Balatonon.', 'Mélységi Tokaji-Fröccs'],

  // === #131 Lapras (Fröccs/Fagyos) ===
  131: ['Hanyistók', 'A Jégtavi Révész', 'A mocsarak és jeges vizek szelíd legendája. Hátán biztonságosan átviszi az utazókat a ködös tavon.', 'Forralt Fehérbor'],

  // === #132 Ditto (Átlag) ===
  132: ['Kaméleon Parkolóőr Pista', 'Az Alakváltó', 'Bármilyen Csövimon alakját képes felvenni — még a mellénye színét és a poénjait is lemásolja.', 'Bármi, Amit a Másik Iszik', { hat: 'bkk_cap', outfit: 'hivis', prop: 'sign', stage: 1 }],

  // === #133–#136 Eevee branching family ===
  133: ['Pad-Róka Pali', 'Az Alkalmazkodó Keverék', 'Állandóan változik benne a lehetőség: környezettől függően fröccsös, villanyos vagy paprikás alakot ölthet.', 'Kevert Szörp & Kávé', { hat: 'beanie', outfit: 'tracksuit', prop: 'coin_cup', stage: 1 }],
  134: ['Balatoni Fröccs-Róka', 'A Hullám-Alak', 'Pad-Róka Pali fröccsös fejlődése. A sejtjei annyira közel állnak a vízhez, hogy beleolvad a Balatonba.', 'Hideg Rozéfröccs', { hat: 'aviator', outfit: 'bathrobe', prop: 'demijohn', stage: 2 }],
  135: ['Metrógazda Villám-Róka', 'A Szikra-Alak', 'Pad-Róka Pali villanyos fejlődése. Tüskéi feltöltődnek a metrósínek szikrájával, mint a villám.', 'Feszültséges Tonik', { hat: 'tin_foil', outfit: 'hivis', prop: 'spark_coil', stage: 2 }],
  136: ['Kürtőskalácsos Parázs-Róka', 'A Parázs-Alak', 'Pad-Róka Pali paprikás fejlődése. Testében faszén-parázs lobog, és mindig friss fahéjas kürtőskalács-illata van.', 'Fahéjas Forralt Bor'],

  // === #137 Porygon (Átlag) ===
  137: ['Bevásárlókocsis Poligon Bandi', 'A Digitális Guruló', 'Elsőként számítógép-programból és egy bevásárlókocsiból építették össze. Gurulva járja a virtuális áruházat.', 'Nullkalóriás Energiaital'],

  // === #138–#139 Omanyte line (Tégla/Fröccs) ===
  138: ['Kőcsiga Viktor', 'Az Ősi Kő-Teknős', 'Régi kőzetrétegekből élesztették fel; spirálos páncéljában őrzi a Pannon-tenger sós vizét.', 'Ősi Sós Szóda', { hat: 'pan_helmet', outfit: 'overalls', prop: 'brick_stack', stage: 1 }],
  139: ['Ős-Ammonit Ferenc', 'A Tüskés Ős-Király', 'Kőcsiga Viktor vastag csápjai és kőkemény csigaháza még a legnagyobb viharban is szilárdan tart.', 'Sós Pálinka-Fröccs', { hat: 'crown', outfit: 'leather', prop: 'demijohn', beard: 'full', stage: 2 }],

  // === #140–#141 Kabuto line (Tégla/Fröccs) ===
  140: ['Kőrák Gergő', 'A Páncélos Ős-Rák', 'Több millió éves kőzetből bukkant elő; lapos páncélja alatt világító szemekkel figyel.', 'Ásványvíz Kő-Korsóban', { hat: 'hardhat', outfit: 'overalls', prop: 'scrap_shield', stage: 1 }],
  141: ['Kaszapáncél Henrik', 'Az Ős-Vadász', 'Kőrák Gergő pengeszerű kő-karmokkal és áramvonalas páncéllal száguld a víz alatt.', 'Sötét Kő-Fröccs', { hat: 'pan_helmet', outfit: 'leather', prop: 'ice_pick', beard: 'goatee', stage: 2 }],

  // === #142 Aerodactyl (Tégla/Galamb) ===
  142: ['Rézfaszú Kő-Bagoly', 'Az Ősi Réz-Szárnyas', 'A Hortobágy ősi fáiról csap le vörösréz- és bazaltszárnyakon; csattogása messziről visszhangzik.', 'Ősi Rézüstös Pálinka'],

  // === #143 Snorlax (Átlag) ===
  143: ['Markoláb', 'A Nagyzabáló Óriás', 'Csak eszik és alszik. Egy egész büfékocsi lángost képes egyszerre befalni, majd elzárja a teljes járdát.', 'Öt Liter Kakaó & 12 Lángos'],

  // === #144–#146 Legendary Birds ===
  144: ['Vasorrú Jég-Bába', 'A Fagyos Legendás Madár', 'Szárnycsapásával havazást hoz a fagyos téli éjszakába; jégvarázsa megfagyasztja a levegőt is.', 'Jéghideg Unicum'],
  145: ['Villám-Griffmadár Gergely', 'A Viharos Legendás Madár', 'Viharfelhőkből bukkan elő, szárnyai közé zárt villámok csapnak le a rézvezetékekre.', 'Elektromos Szóda-Pálinka'],
  146: ['Láng-Ludvérc', 'A Tüzes Legendás Madár', 'Szárnyaló parázs-szellem; ahol leszáll, a legmélyebb télben is kitör a nyári bogrács-meleg.', 'Tüzes Chili-Tokaji'],

  // === #147–#149 Dratini line (Kriptid -> Kriptid/Galamb) ===
  147: ['Kiskriptid Gyuri', 'A Népmesei Bébi-Sárkány', 'Ritka, félénk kriptid a ködös folyók mélyéről. Ahogy nő, levedli fényes pikkelyeit.', 'Tiszta Forrásvíz', { hat: 'hood', outfit: 'tracksuit', prop: 'lantern', stage: 1 }],
  148: ['Tavi Sárkány Saci', 'A Kristály-Kriptid', 'Kiskriptid Gyuri kecses, misztikus kígyósárkánnyá nőtt; égi gyöngyei megváltoztatják az időjárást.', 'Holdfény-Elixír', { hat: 'crown', outfit: 'trench', prop: 'crystal_staff', stage: 2 }],
  149: ['Csodaszarvas', 'Az Ősi Kriptid-Király', 'Tavi Sárkány Saci legmagasabb, arany agancsú kriptid-formája. Csillagszárnyakon őrzi a magyar folklór titkait.', '6 Puttonyos Arany Aszú'],

  // === #150 Mewtwo (Büro) ===
  150: ['Blaha Császár', 'A Legfőbb Főbürokrata', 'Az M2 aluljáró mélyén megalkotott tökéletes bürokrata-kriptid. Egyetlen gondolatával átírja a valóságot és a törvényt.', 'Végtelen Pecsétes Aszú']
};

// Verify all 150 defined!
for (let i = 1; i <= 150; i++) {
  if (!ROSTER[i]) throw new Error(`Missing ROSTER entry for Kanto #${i}`);
}

// Type-coordinated palette table (primary, secondary, accent) + shiny counterparts
const TYPE_PALETTES = {
  Átlag:      { n: ['#a1a1aa', '#52525b', '#e4e4e7'], s: ['#eab308', '#78350f', '#fef08a'] },
  Paprika:    { n: ['#ea580c', '#991b1b', '#fde047'], s: ['#3b82f6', '#1e3a8a', '#bae6fd'] },
  Fröccs:     { n: ['#2563eb', '#1e3a8a', '#bae6fd'], s: ['#9333ea', '#581c87', '#f0abfc'] },
  Trafó:      { n: ['#eab308', '#854d0e', '#fef08a'], s: ['#f97316', '#7c2d12', '#fde68a'] },
  Szotyi:     { n: ['#16a34a', '#14532d', '#bef264'], s: ['#d97706', '#78350f', '#fde047'] },
  Fagyos:     { n: ['#06b6d4', '#164e63', '#e0f2fe'], s: ['#a855f7', '#581c87', '#f3e8ff'] },
  Kocsmai:    { n: ['#dc2626', '#7f1d1d', '#fca5a5'], s: ['#10b981', '#064e3b', '#6ee7b7'] },
  Dohány:     { n: ['#9333ea', '#581c87', '#e9d5ff'], s: ['#65a30d', '#365314', '#d9f99d'] },
  Aszfalt:    { n: ['#b45309', '#451a03', '#fde68a'], s: ['#0ea5e9', '#0c4a6e', '#bae6fd'] },
  Galamb:     { n: ['#6366f1', '#312e81', '#e0e7ff'], s: ['#ec4899', '#831843', '#fbcfe8'] },
  Büro:       { n: ['#ec4899', '#831843', '#fbcfe8'], s: ['#14b8a6', '#134e4a', '#99f6e4'] },
  Rágcsáló:   { n: ['#65a30d', '#365314', '#d9f99d'], s: ['#f43f5e', '#881337', '#fecdd3'] },
  Tégla:      { n: ['#78716c', '#44403c', '#e7e5e4'], s: ['#d97706', '#78350f', '#fef3c7'] },
  Fantom:     { n: ['#6d28d9', '#2e1065', '#ddd6fe'], s: ['#06b6d4', '#164e63', '#cffafe'] },
  Kriptid:    { n: ['#4f46e5', '#1e1b4b', '#facc15'], s: ['#10b981', '#064e3b', '#fde047'] },
  Aluljáró:   { n: ['#334155', '#0f172a', '#22d3ee'], s: ['#e11d48', '#4c0519', '#fde047'] },
  Bádog:      { n: ['#94a3b8', '#334155', '#f1f5f9'], s: ['#f59e0b', '#78350f', '#fef08a'] },
  Hungarikum: { n: ['#f472b6', '#be185d', '#fef08a'], s: ['#38bdf8', '#0369a1', '#fef9c3'] }
};

function makePalette(primaryType, secondaryType, isShiny) {
  const p = TYPE_PALETTES[primaryType] || TYPE_PALETTES['Átlag'];
  const s = (secondaryType && TYPE_PALETTES[secondaryType]) || p;
  const pn = isShiny ? p.s : p.n;
  const sn = isShiny ? s.s : s.n;
  return {
    K: '#141722',
    S: isShiny ? '#f3c6a5' : '#f1bfa0',
    H: sn[0],
    C: pn[0],
    P: pn[1],
    B: sn[1],
    M: '#6d4c41',
    G: pn[2],
    W: '#f8fafc'
  };
}

function buildFromStage(stage) {
  if (stage === 3) return 'broad';
  if (stage === 2) return 'stocky';
  return 'short';
}

const rosterMeta = {};
const humanoidOverrides = {};

for (let pid = 1; pid <= 150; pid++) {
  const id = KANTO_TO_CSOVIMON[pid];
  const spData = KANTO_SPECIES_DATA[id];
  const [name, title, lore, favoriteDrink, vis] = ROSTER[pid];
  const primaryType = spData.type;
  const secondaryType = spData.secondaryType;
  const stage = spData.evolutionStage || 1;
  const accentHex = (TYPE_PALETTES[primaryType] || TYPE_PALETTES['Átlag']).n[0];

  rosterMeta[id] = {
    dexNumber: pid,
    name,
    title,
    lore,
    favoriteDrink,
    normalPalette: makePalette(primaryType, secondaryType, false),
    shinyPalette: makePalette(primaryType, secondaryType, true)
  };

  if (vis) {
    humanoidOverrides[id] = {
      build: vis.build || buildFromStage(vis.stage || stage),
      hat: vis.hat || 'beanie',
      hair: vis.hair || (stage === 3 ? 'long_grey' : stage === 2 ? 'sidepart' : 'messy'),
      eyes: vis.eyes || (stage === 3 ? 'shades' : stage === 2 ? 'glasses' : 'normal'),
      outfit: vis.outfit || (stage === 3 ? 'fur_coat' : stage === 2 ? 'trench' : 'tracksuit'),
      prop: vis.prop || 'none',
      ...(vis.beard ? { beard: vis.beard } : {}),
      ...(vis.leftProp ? { leftProp: vis.leftProp } : {}),
      ...(secondaryType ? { scarf: (TYPE_PALETTES[secondaryType] || TYPE_PALETTES['Átlag']).n[0] } : {}),
      ...(stage === 3 ? { cape: (TYPE_PALETTES[primaryType] || TYPE_PALETTES['Átlag']).n[1], aura: `${accentHex}52` } : {}),
      stage: vis.stage || stage
    };
  }
}

fs.writeFileSync(
  'src/data/kantoRosterMeta.generated.ts',
  `// Auto-generated cohesive Hungarian Csövimon roster #001–#150 matching Kanto types & evolution lines
export interface RosterMetaEntry {
  dexNumber: number;
  name: string;
  title: string;
  lore: string;
  favoriteDrink: string;
  normalPalette: Record<string, string>;
  shinyPalette: Record<string, string>;
}

export const KANTO_ROSTER_META: Record<string, RosterMetaEntry> = ${JSON.stringify(rosterMeta, null, 2)};
`
);

fs.writeFileSync(
  'src/components/humanoidSpecsOverrides.generated.ts',
  `// Auto-generated type- & evolution-aligned HumanoidSpec overrides for Kanto #001–#150
import type { HumanoidSpec } from './humanoidRenderer';

export const HUMANOID_SPEC_OVERRIDES: Record<string, HumanoidSpec> = ${JSON.stringify(humanoidOverrides, null, 2)};
`
);

console.log('Generated roster entries:', Object.keys(rosterMeta).length);
console.log('Generated humanoid overrides:', Object.keys(humanoidOverrides).length);
