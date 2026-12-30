// Restored Hungarian Csövimon names, titles, lore & favorite drinks for all 150 species
export interface RosterMetaEntry {
  name: string;
  title: string;
  lore: string;
  favoriteDrink: string;
}

export const KANTO_ROSTER_META: Record<string, RosterMetaEntry> = {
  "szotyis_sanyi": {
    "name": "Szotyis Sanyi",
    "title": "A Csírázó Szotyi-Újonc",
    "lore": "Hátán friss napraforgó-csíra és dohányfű bújik ki. Szotyihéjat köpködve és enyhe füstöt eregetve edzi a paneludvart.",
    "favoriteDrink": "Sós Szotyi & Kőbányai"
  },
  "kukorica_krisz": {
    "name": "Dohánybimbó Sándor",
    "title": "A Füstölgő Palánta",
    "lore": "Szotyis Sanyi továbbfejlett alakja. A bimbójából már édeskés, csípős dohányfüst és szotyihéj-felhő száll minden tüsszentésre.",
    "favoriteDrink": "Töltött Cigi & Zöld Tea"
  },
  "puszta_pal": {
    "name": "Szotyivirág Uralkodó",
    "title": "A Nagy Dohány-Planta",
    "lore": "Dohánybimbó Sándor végső alakja. Hatalmas napraforgó-koronája és fűrészpor-sűrű füstfelhője egy egész aluljárót beborít.",
    "favoriteDrink": "Királyi Szotyilé & Pipadohány"
  },
  "aluljaro_arpi": {
    "name": "Aluljáró Árpi",
    "title": "A Parázsló Csípős-Gyík",
    "lore": "Zsebében mindig ég egy viharöngyújtó és lapul egy csöpp Piros Arany. Ha dühbe gurul, paprika-lángot fúj az aluljáróba.",
    "favoriteDrink": "Erős Pista & Vörösbor"
  },
  "pirosarany_pista": {
    "name": "Pirosarany Pista",
    "title": "A Csípős Tűslovag",
    "lore": "Aluljáró Árpi lobbanékony fejlődése. Vörös dzsekijéből és paprikatubusából szikrázó parázs csap ki minden kanyarban.",
    "favoriteDrink": "Dupla Erős Pista"
  },
  "erospista_uralkodo": {
    "name": "Erőspista Uralkodó",
    "title": "A Csípős-Sárkány Nagyura",
    "lore": "Pirosarany Pista csúcsformája. Fűszeres lángszárnyakon szárnyal a Nagykörút felett, és egy tüsszentéssel felforral egy bográcsot.",
    "favoriteDrink": "Tűzoszlop Pálinka & Chili"
  },
  "flakonos_feri": {
    "name": "Flakonos Feri",
    "title": "A Koccintós Apród",
    "lore": "Hóna alatt mindig ott lapul egy kétliteres bordó műanyagflakon. Esőben is szárazon tartja a dugót, sugárban lövelli a fröccsöt.",
    "favoriteDrink": "Koccintós Vörös (2L PET)"
  },
  "kannas_kazmer": {
    "name": "Kannás Kázmér",
    "title": "A Tablettás Borlovag",
    "lore": "Flakonos Feri továbbfejlett alakja. Ötliteres kanna-pajzzsal járja a pesti tereket, erős fröccssugara elmossa a jeges járdát.",
    "favoriteDrink": "5L Kannás Cuvée"
  },
  "demizson_denes": {
    "name": "Demizson Dénes",
    "title": "A Nagy Fröccs-Király",
    "lore": "Kannás Kázmér végső formája. Két válláról tízliteres demizson-ágyúk zúdítanak szódás borvihart az ellenfélre.",
    "favoriteDrink": "10L Demizson Aszú"
  },
  "kuka_karcsi": {
    "name": "Kukakukac Karcsi",
    "title": "A Kuka-Férgecske",
    "lore": "Zöldessárga aluljárói kukac, amely a legmélyebb szemetesből is kiszagolja a szalonnás zsemlét.",
    "favoriteDrink": "Esővíz a Kukatetőről"
  },
  "patkany_peti": {
    "name": "Báb-Bandi",
    "title": "A Kartondoboz Báb",
    "lore": "Kukakukac Karcsi összegömbölyödött, kemény kartondoboz-páncélban pihen, és csak a védekezést növeli naphosszat.",
    "favoriteDrink": "Állott Bubis Víz"
  },
  "szennycsatorna_szabi": {
    "name": "Műmoly Milán",
    "title": "A Neonszárnyú Pille",
    "lore": "Báb-Bandi gyönyörű szárnyas éjjeli mollyá változott; csillogó port szórva altatja el a késői járókelőket.",
    "favoriteDrink": "Mézes-Bárányos Tea"
  },
  "csikk_csaba": {
    "name": "Csikk-Kukac Csaba",
    "title": "A Füstös Hernyó",
    "lore": "Csikkes járdaszegélyek aprósága, apró tüskéje egy csepp nikotint fecskendez a gyanútlan támadóba.",
    "favoriteDrink": "Csikk-Áztatta Esővíz"
  },
  "sodro_sandor": {
    "name": "Sodró-Báb Sándor",
    "title": "A Dohánypapír Gubó",
    "lore": "Csikk-Kukac Csaba vastag dohánypapír-gubóba tekeredett; szagától még a bűzös csatorna is hátrál.",
    "favoriteDrink": "Füstös Filteres Kávé"
  },
  "fustfant_feco": {
    "name": "Füstdarázs Fecó",
    "title": "A Nikotin-Fullánkos",
    "lore": "Sodró-Báb Sándor két tűhegyes csikk-lándzsával zúg a levegőben. Csak a leggyorsabb újoncok menekülnek el tőle.",
    "favoriteDrink": "72°-os Dohánypálinka"
  },
  "galamb_geza": {
    "name": "Galamb Géza",
    "title": "A Blaha Turbékosa",
    "lore": "A metrólejárat egyik legkitartóbb galambja. Pékáru-morzsáért cserébe szél vihart kavar szárnyaival.",
    "favoriteDrink": "Zsemlemorzsa & Szökőkútvíz"
  },
  "postagalamb_pali": {
    "name": "Postagalamb Pali",
    "title": "A Légiposta Bajnoka",
    "lore": "Galamb Géza megizmosodott, gyors futárrá érett. Élesen csap le minden szabadtéri lángosra.",
    "favoriteDrink": "Hideg Szóda & Lángosszél"
  },
  "galambcsaszar_gusztav": {
    "name": "Galambcsászár Gusztáv",
    "title": "A Nagykörút Szárnyasa",
    "lore": "Postagalamb Pali királyi formája. Szárnycsapása lesöpri a kalapokat a Keletitől a Nyugatiig.",
    "favoriteDrink": "Arany Háziszóda"
  },
  "gyufas_gyuri": {
    "name": "Kukapatkány Karcsi",
    "title": "A Metró-Rágcsáló",
    "lore": "Villámgyorsan cikázik a peron szélén. Elülső fogaival akár egy kemény száraz kiflit is félbeharp.",
    "favoriteDrink": "Kávézacc & Szóda"
  },
  "ongyujto_odon": {
    "name": "Sarki Patkány Pál",
    "title": "A Nagyvárosi Túlélő",
    "lore": "Kukapatkány Karcsi megtermett, bajuszos felnőtt alakja. Még a régi betonpadlót is átmarja.",
    "favoriteDrink": "Háromnapos Tejeskávé"
  },
  "vereb_viki": {
    "name": "Veréb Viki",
    "title": "A Rikácsoló Fióka",
    "lore": "Kicsi, de rettenthetetlen szárnyas. Hangos csiripeléssel elijeszti a nála kétszer nagyobb békákat is.",
    "favoriteDrink": "Kiflivég & Esővíz"
  },
  "dron_dénes": {
    "name": "Szélvész Veréb Vazul",
    "title": "A Csőrcsattogtató",
    "lore": "Veréb Viki hosszabb csőrű, fürge ragadozóvá nőtt. Órákon át képes körözni egyetlen pult felett.",
    "favoriteDrink": "Jéghideg Fröccs-Pára"
  },
  "feles_feri": {
    "name": "Bagó-Sikló Béla",
    "title": "A Füstölgő Kígyó",
    "lore": "Nesztelenül kúszik a bokrok alatt, és egyetlen harapással elkábulasztó nikotingőzt hagy maga után.",
    "favoriteDrink": "Füstös Feles"
  },
  "cefre_cézár": {
    "name": "Dohánykobra Dávid",
    "title": "A Mérges Tekeredő",
    "lore": "Bagó-Sikló Béla szétnyitja füstszínű gallérját; tekintete megbénítja az óvatlan tarhálókat.",
    "favoriteDrink": "Erős Dohánypálinka"
  },
  "hangszoro_h": {
    "name": "Trafóka Tomi",
    "title": "A Kis Zárlatos",
    "lore": "Pofazacskóiban állandóan vibrál a villamosfeszültség. Ha megijed, egy komplett lámpasor felvillan körülötte.",
    "favoriteDrink": "Energiaital (330ml)"
  },
  "diszko_denes": {
    "name": "Magasfesz-Bandi",
    "title": "A Villanyoszlop Ura",
    "lore": "Trafóka Tomi megerősödött formája. Farkával vezeti el a felesleges áramot, és diszkógömbként szikrázik.",
    "favoriteDrink": "Dupla Energiaital & Citrom"
  },
  "dulo_dori": {
    "name": "Sódertúró Samu",
    "title": "A Kavicsos Ásó",
    "lore": "Sárga porban és repedezett aszfalton érzi magát otthon. Veszély esetén kemény görgőlabdává gömbölyödik.",
    "favoriteDrink": "Poros Csapi"
  },
  "csarda_csaba": {
    "name": "Kátyú-Armadillo Károly",
    "title": "A Macskakő-Karma",
    "lore": "Sódertúró Samu éles karmaival és kemény hátpáncéljával pillanatok alatt felássa a régi kerékpárutat.",
    "favoriteDrink": "Sűrű Kávé & Víz"
  },
  "golya_gabi": {
    "name": "Füst-Pocok Piri",
    "title": "A Kis Mérges Tüske",
    "lore": "Apró, de mérgező tüskéi révén még a legnagyobb sörösüveg-gyűjtők sem mernek hozzányúlni.",
    "favoriteDrink": "Mentolos Cigi & Tea"
  },
  "kakas_kálmán": {
    "name": "Hamutál Hédi",
    "title": "A Sűrűfüstű Harcos",
    "lore": "Füst-Pocok Piri megerősödve tüzes tüskéket és mérges hamufelhőt fúj minden útját álló ellenfélre.",
    "favoriteDrink": "Kávé & Töltött"
  },
  "turul_tamas": {
    "name": "Aszfalt-Füstkirálynő",
    "title": "A Panel-Bástya Anyja",
    "lore": "Hamutál Hédi súlyos, aszfaltkemény páncélba öltözött. Egyetlen dobbantása megremegteti a körút köveit.",
    "favoriteDrink": "Sötét Dohány-Elixír"
  },
  "urge_urfi": {
    "name": "Bagó-Ürge Berci",
    "title": "A Szarvas Füstkölyök",
    "lore": "Füleivel minden füstös szellőt kiszűr, homlokán lévő apró szarva pedig nikotinos csapásra kész.",
    "favoriteDrink": "Kávészüneti Feles"
  },
  "vakond_vince": {
    "name": "Cigaretta-Vakond Vince",
    "title": "A Mérges Bányász",
    "lore": "Bagó-Ürge Berci erőteljesebb alakja; kemény aszfaltot és rozsdás csöveket is átüt mérges szarvával.",
    "favoriteDrink": "Sörös-Füstös Mix"
  },
  "bakonyi_vadkan": {
    "name": "Bakonyi Füstvadkan",
    "title": "A Mérges Aszfalt-Király",
    "lore": "Cigaretta-Vakond Vince hatalmas, vadkan-szerű kriptiddé érett. Minden lépése füstöt és sziklákat szór.",
    "favoriteDrink": "Erős Pálinka & Kőbányai"
  },
  "pereces_pali": {
    "name": "Lángos-Tündér Lotti",
    "title": "A Fokhagymás Csoda",
    "lore": "Teliholdkor édes lángos- és kürtőskalács-illatot áraszt, varázsereje békét hoz a zajos térre.",
    "favoriteDrink": "Tejfölös-Sajtos Lángoslé"
  },
  "langoslovag_lajos": {
    "name": "Lángoslovag Lajos",
    "title": "A Fokhagymás Hős",
    "lore": "Lángos-Tündér Lotti továbbfejlődött legendás lovagja. Sütőolaj-fényű pajzsával minden rosszkedvet elűz.",
    "favoriteDrink": "Királyi Fokhagymás Lángos"
  },
  "parazs_pisti": {
    "name": "Parázs-Róka Pisti",
    "title": "A Hatfarkú Szikra",
    "lore": "Bundája olyan meleg, mint a frissen sült paprika. Kicsi lánggolyókat pörget a mancsával.",
    "favoriteDrink": "Csípős Tea & Méz"
  },
  "szalonna_szabi": {
    "name": "Kilencfarkú Bogrács-Róka",
    "title": "A Parázs-Varázsló",
    "lore": "Parázs-Róka Pisti ragyogó aranybundája izzik, kilenc farka pedig forró paprikás szeleket kavar.",
    "favoriteDrink": "Tüzes Unicum & Chili"
  },
  "harmonikas_huba": {
    "name": "Harmonikás Huba",
    "title": "Az Altató Utcazenész",
    "lore": "Bájos nótájára még a legéberebb éjszakai őr is elalszik. Akkordjai tiszta hungarikum-varázslatot hordoznak.",
    "favoriteDrink": "Meleg Tejeskakaó"
  },
  "diszno_dénes": {
    "name": "Népdal-Óriás Nándor",
    "title": "A Nagy Csárdás-Bajnok",
    "lore": "Harmonikás Huba megduzzadt, puha, mégis rettentően hangos dalnokká változott.",
    "favoriteDrink": "Pálinkás Méz & Kalács"
  },
  "szarka_szilvi": {
    "name": "Füstdenevér Feri",
    "title": "A Sötét Alagút Lakója",
    "lore": "Füstös metróalagutakból repül ki alkonyatkor. Szem nélküli navigációja sosem téved el.",
    "favoriteDrink": "Fekete Kávé & Szivarfüst"
  },
  "hollo_hubert": {
    "name": "Dohány-Vámpír Vendel",
    "title": "A Nikotin-Szárnyú",
    "lore": "Füstdenevér Feri hatalmas szárnyakkal és éles fogakkal suhan a neonfényben, sűrű füstcsíkot húzva.",
    "favoriteDrink": "Vörösbor & Füst-Esszencia"
  },
  "buksi_bogyo": {
    "name": "Gyom-Bogyó Gergő",
    "title": "Az Éjszakai Kóró",
    "lore": "Nappal a virágládában alszik, éjjel viszont kisétál szotyihéjat szórni a járdára.",
    "favoriteDrink": "Locsolóvíz & Gyomtea"
  },
  "szurike_sanyi": {
    "name": "Dohány-Kóró Karesz",
    "title": "A Bódító Csokor",
    "lore": "Gyom-Bogyó Gergő erős aromájú leveleket növesztett; egy szippantás és forog az egész park.",
    "favoriteDrink": "Erős Zöldfűszer-Főzet"
  },
  "hortobagyi_borz": {
    "name": "Bódító-Szotyivirág",
    "title": "A Szirom-Uralkodó",
    "lore": "Dohány-Kóró Karesz hatalmas virágkoronája bódító pollen- és dohányfelhőt szór minden körben.",
    "favoriteDrink": "Királyi Herbál-Limonádé"
  },
  "sasko_samu": {
    "name": "Gombabogár Gabi",
    "title": "A Pincében Növő Apró",
    "lore": "Hátán apró szotyigombák nőnek, amelyek minden ütésnél spórákat puffognak a levegőbe.",
    "favoriteDrink": "Esős Pince-Leves"
  },
  "tucsok_tibor": {
    "name": "Spórakullancs Samu",
    "title": "A Nagy Gombasapkás",
    "lore": "Gombabogár Gabi hátán hatalmas vörös gomba burjánzott ki; egész csapata bódultan alszik tőle.",
    "favoriteDrink": "Erdei Gomba-Kivonat"
  },
  "csotany_csongor": {
    "name": "Csikk-Atkácska Csongor",
    "title": "A Bolyhos Éjjeli",
    "lore": "Nagy szemeivel sötétben is kiszúrja a legkisebb morzsát; szőrszálai enyhe dohányport szórnak.",
    "favoriteDrink": "Meleg Füstös Kakaó"
  },
  "pest_pince": {
    "name": "Füstmoly Fülöp",
    "title": "A Mérges Por-Szárnyú",
    "lore": "Csikk-Atkácska Csongor finom, ám mérgező pormintás szárnyakkal szeli át a késő esti utcát.",
    "favoriteDrink": "Mérges Citromos Tea"
  },
  "sikator_sanyi": {
    "name": "Kátyú-Vakond Karesz",
    "title": "A Földalatti Ásó",
    "lore": "Csak a feje bújik ki a járdaszegély repedéséből, de pillanatok alatt felborítja a térkövet.",
    "favoriteDrink": "Ásványvíz & Por"
  },
  "alulj_andras": {
    "name": "Útbontás Trió",
    "title": "A Háromfejes Aszfaltfúró",
    "lore": "Három Kátyú-Vakond Karesz összefogva egész mély aluljárót fúr a talp alá.",
    "favoriteDrink": "Dupla Fekete Kávé"
  },
  "betyar_bandi": {
    "name": "Aprópénz-Macska Marci",
    "title": "A Pénzes Kandúr",
    "lore": "Szereti a fényes százasokat és kétszázasokat. Egyetlen karmolása után mindig csörren egy kis apró.",
    "favoriteDrink": "Tejszín & Százforintos"
  },
  "rozsa_sandor": {
    "name": "Sikátor-Párduc Sándor",
    "title": "A Bársonytalpú Betyár",
    "lore": "Aprópénz-Macska Marci elegáns, ravasz felnőtt alakja. Nesztelenül csap le, s mindig megőrzi a méltóságát.",
    "favoriteDrink": "Tokaji Macskaszörp"
  },
  "hekk_henrik": {
    "name": "Hosszúlépés Kacsa",
    "title": "A Fejfájós Fröccs-Madár",
    "lore": "Mindig a fejét fogja a másnapos fejfájástól, de ha nagyon megijed, erős fröccshullámot és gondolatsugarat lő.",
    "favoriteDrink": "Hosszúlépés (1+2)"
  },
  "langos_lali": {
    "name": "Nagyfröccs Gácsér",
    "title": "A Balatoni Fürdő-Bajnok",
    "lore": "Hosszúlépés Kacsa lehiggadt, gyors úszómesterré fejlődött. A legzordabb hullámokban is egyenesben marad.",
    "favoriteDrink": "Nagyfröccs (2+1) & Jég"
  },
  "tuske_tomi": {
    "name": "Tüske-Majom Tomi",
    "title": "A Mérges Ököl",
    "lore": "A legkisebb csörrenésre felkapja a vizet. Talponállótól talponállóig ugrik nagyokat ütve.",
    "favoriteDrink": "Feles Tüske (5cl)"
  },
  "korsos_krisz": {
    "name": "Korsó-Gorilla Kálmán",
    "title": "A Megfékezhetetlen",
    "lore": "Tüske-Majom Tomi addig edzett a pultnál, míg puszta kézzel szétnyomta a sörösdobozt.",
    "favoriteDrink": "Három Korsó Kőbányai"
  },
  "pirospap_peti": {
    "name": "Paprika-Kutyus Peti",
    "title": "A Hűséges Parázs-Eb",
    "lore": "Bátor és hűséges házőrző, csípős paprikalehelete elijeszti a tolvajokat a kapuból.",
    "favoriteDrink": "Meleg Paprikaleves"
  },
  "halaszle_hub": {
    "name": "Bogrács-Oroszlán Bence",
    "title": "A Csípős Legendás Eb",
    "lore": "Paprika-Kutyus Peti büszke, hatalmas parázs-ebként száguld. Lobogó sörénye olyan forró, mint a parázsló bogrács.",
    "favoriteDrink": "Lángoló Halászlé-Főzet"
  },
  "hosszulepes_hugi": {
    "name": "Fröccs-Ebihal Félix",
    "title": "A Forgószódás Újonc",
    "lore": "Hasa alatt örvénylik a buborékos szóda. Nem szeret szárazföldön sétálni, inkább lubickol a fröccsben.",
    "favoriteDrink": "Kisfröccs (1+1)"
  },
  "hazmester_hektor": {
    "name": "Kocsma-Béka Hektor",
    "title": "A Ringatózó Pultos",
    "lore": "Fröccs-Ebihal Félix erős öklöket növesztett, és két lábon egyensúlyozva keveri a tökéletes nagyfröccsöt.",
    "favoriteDrink": "Nagyfröccs & Szóda"
  },
  "vicehaz_vince": {
    "name": "Kőbányai Béka-Bajnok",
    "title": "A Fröccs-Ököl Mestere",
    "lore": "Kocsma-Béka Hektor hatalmas, vízből és sörhabból kovácsolt izomzattal vágja le a legerősebb ütést.",
    "favoriteDrink": "Korsós Kőbányai & Fröccs"
  },
  "pecs_pali": {
    "name": "Sorszám-Alvó Samu",
    "title": "A Teleporter Ügyintéző",
    "lore": "Napi tizennyolc órát szundít az ablak mögött, de ha szólsz neki, azonnal egy másik ablakhoz teleportál.",
    "favoriteDrink": "Langyos Hivatal-Kávé"
  },
  "iktato_imre": {
    "name": "Iktató Imre",
    "title": "A Hárompéldányos Zseni",
    "lore": "Sorszám-Alvó Samu hárompéldányos nyomtatványokkal és telekinetikus pecséttel bénítja le az ellenfelet.",
    "favoriteDrink": "Dupla Eszpresszó & Pecsét"
  },
  "blaha_baroja": {
    "name": "Blaha Bárója",
    "title": "A Főbürokrata Mágus",
    "lore": "Iktató Imre csúcsformája. Fényes jogarral, neonkoronával és hibátlan paragrafus-ismerettel uralja a szellemi harcot.",
    "favoriteDrink": "Arany Pecsétes Tokaji"
  },
  "kocsmai_krisz": {
    "name": "Kocsmai Kidobó Krisz",
    "title": "A Pultszéli Súlyemelő",
    "lore": "Reggelente két láda üres söröshordót emelget bemelegítésként. Sosem fárad el.",
    "favoriteDrink": "Fekete Kávé & Szódavíz"
  },
  "csocso_csabi": {
    "name": "Csocsó-Izom Csabi",
    "title": "A Keményöklű Pultbajnok",
    "lore": "Kocsmai Kidobó Krisz már egy öves bajnok; a szoros pólója majdnem szétreped az izmaitól.",
    "favoriteDrink": "Korsós Víz & Citrom"
  },
  "fanyuvo": {
    "name": "Fanyűvő",
    "title": "A Négykarú Kidobó-Óriás",
    "lore": "Csocsó-Izom Csabi legendás csúcsformája. Négy erős karjával egyszerre emel fel egy tölgyfát és két hordót.",
    "favoriteDrink": "Tölgyfahordós Kőbányai"
  },
  "aram_anti": {
    "name": "Nikotin-Csíra Nándi",
    "title": "A Hajlékony Dohányszál",
    "lore": "Vékony szála olyan rugalmas, hogy minden ütés elől elhajlik, majd szotyi- és füstköpettel vág vissza.",
    "favoriteDrink": "Szotyis Gyógytea"
  },
  "zarlatos_zoli": {
    "name": "Dohány-Kancsókóró Zoli",
    "title": "A Füstös Harangvirág",
    "lore": "Nikotin-Csíra Nándi széles kancsós szájjal és bódító sav-füsttel csapdába ejti a gyanútlan rovarokat.",
    "favoriteDrink": "Füstös Menta-Főzet"
  },
  "magasfesz_miklos": {
    "name": "Dohányevő Dénes",
    "title": "A Nagy Ragadozó Virág",
    "lore": "Dohány-Kancsókóró Zoli hatalmas szirmú szörnyvirág; egyben elnyel egy szotyizacskót sőt még a papírt is.",
    "favoriteDrink": "Töltött-Klorofill Mix"
  },
  "siraly_sanyi": {
    "name": "Bor-Medúza Bálint",
    "title": "A Lebegő Csápú",
    "lore": "Áttetsző, bordós teste a Balaton mélyén lebeg; csápjaiból csípős bor-sav spriccel.",
    "favoriteDrink": "Savanyú Fehérfröccs"
  },
  "hattyu_helen": {
    "name": "Csapos-Krakken Csaba",
    "title": "A Nyolckarú Mélységi",
    "lore": "Bor-Medúza Bálint hatalmas vörös kupolával és hosszú mérges csápokkal őrzi a mélyvízi csapot.",
    "favoriteDrink": "Mérges-Szódás Keverék"
  },
  "kavics_karol": {
    "name": "Kavics Karcsi",
    "title": "A Kőkemény Golyó",
    "lore": "A járdaszegély mellett úgy alszik, mint egy közönséges szikla. Ha rálépsz, mérgesen felgurul.",
    "favoriteDrink": "Cementporos Szóda"
  },
  "tegla_tibor": {
    "name": "Tégla Tibor",
    "title": "A Guruló Tömb",
    "lore": "Kavics Karcsi háromemeletes téglarakássá duzzadt; imád a domboldalról legurulva zúzni.",
    "favoriteDrink": "Ásványvíz Kőedényben"
  },
  "panel_pisti": {
    "name": "Panel-Óriás Pisti",
    "title": "A Tízemeletes Betonkolosszus",
    "lore": "Tégla Tibor tízemeletes panelpáncélt növesztett; még a földrengés is csak megkarcolja a vakolatát.",
    "favoriteDrink": "Betonkemény Feketekávé"
  },
  "bogr_baro": {
    "name": "Parázs-Póni Peti",
    "title": "A Szikrázó Csikó",
    "lore": "Patája szikrát vet az aszfalton; paprika-sörénye csak annak nem égeti meg a kezét, akiben megbízik.",
    "favoriteDrink": "Forró Chili-Kakaó"
  },
  "husves_huba": {
    "name": "Lángoló Táltos-Paripa",
    "title": "A Viharos Tűzmén",
    "lore": "Parázs-Póni Peti olyan gyorsan vágtázik, hogy sörénye vörös paprikaláng-csóvát húz az égen.",
    "favoriteDrink": "Forró Bogrács-Elixír"
  },
  "ellenor_edgar": {
    "name": "Késős Karesz",
    "title": "A Lassú Ellenőr",
    "lore": "Öt percig tart, mire észreveszi, hogy megrúgták. Lassan, de biztosan kiírja a sárga csekket a fröccs mellé.",
    "favoriteDrink": "Meleg Fröccs & Sárga Csekk"
  },
  "focheck_ferenc": {
    "name": "Főellenőr Ferenc",
    "title": "A Pecsétes Fröccs-Bajnok",
    "lore": "Késős Karesz egy hatalmas sárga csekk-kagylót kapott a hátára, amitől hirtelen megvilágosodott.",
    "favoriteDrink": "Főosztályi Fehérfröccs"
  },
  "palack_palko": {
    "name": "Mágnes-Konzerv Marci",
    "title": "A Lebegő Bádog-Trafó",
    "lore": "Két mágnespatkóval és egy bádogtesttel lebeg; minden aprópénzt magához ránt az utcáról.",
    "favoriteDrink": "Sós Elektrolit-Szóda"
  },
  "repont_kiraly": {
    "name": "REpont-Generátor Rex",
    "title": "A Háromfejes Villamos-Gép",
    "lore": "Három Mágnes-Konzerv Marci összeolvadva óriási áramot és visszaváltható palack-energiát gerjeszt.",
    "favoriteDrink": "REpont Mágnes-Szérum"
  },
  "utcazenész_ur": {
    "name": "Póré-Utcazenész Ubul",
    "title": "A Zöldséges Kardforgató",
    "lore": "A hóna alatt mindig egy friss szál póréhagymát tart, amivel meglepően pontos vágásokat oszt ki.",
    "favoriteDrink": "Póré-Leves & Fröccs"
  },
  "metrog_galamb": {
    "name": "Kétfejű Galamb",
    "title": "A Futó Iker-Madár",
    "lore": "Két feje egyszerre veszekszik a zsemlemorzsán, miközben villámgyorsan szalad a villamossín mellett.",
    "favoriteDrink": "Két Pohár Szóda"
  },
  "ho_bagoly": {
    "name": "Háromfejű BKK-Strucc",
    "title": "A Csúcsforgalmi Futó",
    "lore": "Kétfejű Galamb harmadik fejet is növesztett: egyik figyel, másik navigál, a harmadik meg csak csipog.",
    "favoriteDrink": "Háromszoros Jegykontroll-Tea"
  },
  "jég_jeno": {
    "name": "Balaton-Fóka Bálint",
    "title": "A Téli Strandoló",
    "lore": "Jéghideg vízben is lubickol, vastag bundája és fröccskedve véd a hajnali fagy ellen.",
    "favoriteDrink": "Jeges Balaton-Fröccs"
  },
  "bálaton_jég": {
    "name": "Jégcsap-Rozmár Jenő",
    "title": "A Fagyos Hullámtörő",
    "lore": "Balaton-Fóka Bálint hófehérre fagyott; elegánsan siklik a téli Balaton jeges táblái közt.",
    "favoriteDrink": "Fagyasztott Tokaji"
  },
  "hamu_huba": {
    "name": "Hamu-Trutyi Huba",
    "title": "A Csatorna-Iszap",
    "lore": "Minden eldobott cigarettacsikkből és kávézaccból áll össze; szagától kinyílik a szellőző.",
    "favoriteDrink": "Zaccos Hamuvíz"
  },
  "pipa_pali": {
    "name": "Kátrány-Mocsár Misi",
    "title": "A Sűrű Füst-Kolosszus",
    "lore": "Hamu-Trutyi Huba még nagyobb és kátrányosabb lett; amerre csúszik, egy hétig hamuszag marad.",
    "favoriteDrink": "Sötét Kátrány-Elixír"
  },
  "zuzmara_zsuzsi": {
    "name": "Jég-Kagyló Juli",
    "title": "A Zúzmara-Teknős",
    "lore": "Kemény páncélja szorosan zár, csak azért nyit ki néha, hogy fröccsöt és jeget fújjon ki.",
    "favoriteDrink": "Jégkásás Fröccs"
  },
  "jegcsap_jeno": {
    "name": "Zúzmara-Osztriga Zsiga",
    "title": "A Tüskés Jégpáncél",
    "lore": "Jég-Kagyló Juli acélkemény tüskés jégpáncélt növesztett; belsejéből szinte semmi sem áthatolható.",
    "favoriteDrink": "Fagyott Pezsgő"
  },
  "lidérc_lacika": {
    "name": "Cigifüst-Szellem Laci",
    "title": "A Lebegő Füstköd",
    "lore": "Puszta dohányszínű gáz és árnyék. A szellővel beoson a kulcslyukon, majd hangosan kuncog.",
    "favoriteDrink": "Éjszakai Füstfelhő"
  },
  "kísértet_kati": {
    "name": "Ködfantom Kati",
    "title": "A Hívatlan Kísértet",
    "lore": "Cigifüst-Szellem Laci karmai átjárnak a falon; hűvös lehelete az egész lépcsőházat megdermeszti.",
    "favoriteDrink": "Kísérteties Szóda"
  },
  "kobanyai_szopofantom": {
    "name": "Kőbányai Szopófantom",
    "title": "A Városi Legendák Árnyéka",
    "lore": "Ködfantom Kati végső, rettegett kriptid-formája. Egy biciklicsengő hangjával jelzi, hogy ott lapul mögötted.",
    "favoriteDrink": "Kőbányai Árnyék-Elixír"
  },
  "kekes_ko": {
    "name": "Kékes Kő-Kígyó",
    "title": "A Szikla-Alagút Ura",
    "lore": "Összekapcsolódó mátrai sziklákból épül fel. Föld alatti járatokban nyolcvan km/órával csúszik.",
    "favoriteDrink": "Forrásvíz & Bazaltpor"
  },
  "postas_palko": {
    "name": "Bólogató Postás Palkó",
    "title": "Az Álom-Kézbesítő",
    "lore": "Egy kis sárga csekket lobogtatva olyan mély unalomba altatja az ellenfelet, hogy álmait is átírja.",
    "favoriteDrink": "Állott Postakávé"
  },
  "hivatal_hub": {
    "name": "Hipnotizőr Hivatalnok",
    "title": "A Végtelen Sorbanállás",
    "lore": "Bólogató Postás Palkó inga helyett pecsétet lenget; aki belenéz, örökre az ablak előtt ragad.",
    "favoriteDrink": "Erős Pecsét-Tea"
  },
  "siofok_szilvi": {
    "name": "Siófoki Fröccs-Rák",
    "title": "A Stég-Ollós",
    "lore": "Kis vörös ollóival csattogtatva őrzi a műanyagfröccsöt a napágy mellett.",
    "favoriteDrink": "Siófoki Szóda-Fröccs"
  },
  "balaton_bela": {
    "name": "Balatoni Olló-Bajnok",
    "title": "A Nagy Csípő-Rák",
    "lore": "Siófoki Fröccs-Rák egyik ollója hatalmasra nőtt; egyetlen csattintása két méterről is hallatszik.",
    "favoriteDrink": "Hideg Balaton-Bora"
  },
  "potlo_peti": {
    "name": "Zárlatos Golyó Gabi",
    "title": "A Robbanó Villanygömb",
    "lore": "Olyan, mint egy ártatlan félgömb — egészen addig, amíg szikrát nem vet és fel nem robban.",
    "favoriteDrink": "Pezsgős Energiaital"
  },
  "ejszakai_erwin": {
    "name": "Trafó-Bomba Ervin",
    "title": "A Fordított Túlterhelés",
    "lore": "Zárlatos Golyó Gabi túl sok áramot nyelt be; vigyorogva gurul, mielőtt villámgyorsan kisül.",
    "favoriteDrink": "Háromszoros Espresso-Sok"
  },
  "kozjegyzo_kálman": {
    "name": "Hat-Tojásos Iktatók",
    "title": "A Telepatikus Család",
    "lore": "Hat szotyis tojás, amely telepatikus bélyeggel egyetlen közös aktát vezet. Sosem válnak szét.",
    "favoriteDrink": "Sűrű Tojáslikőr"
  },
  "kekes_krisztal": {
    "name": "Pálma-Közjegyző Kristóf",
    "title": "A Háromfejű Hivatali Pálma",
    "lore": "Hat-Tojásos Iktatók háromgondolkodó, hatalmas szotyipálmává nőttek. Minden feje külön törvényt idéz.",
    "favoriteDrink": "Kókuszos Büro-Kávé"
  },
  "kerek_krisz": {
    "name": "Kátyú-Kölyök Kázmér",
    "title": "A Sisakos Magányos",
    "lore": "Repedt bukósisakot hord a fején, kezében rozsdás vascsővel járja az építkezési port.",
    "favoriteDrink": "Poros Csővíz"
  },
  "csepel_csoda": {
    "name": "Macskakő-Harcos Csaba",
    "title": "A Keménykoponya",
    "lore": "Kátyú-Kölyök Kázmér bumerángként dobálja súlyos szerszámát; sosem téveszt célt a sikátorban.",
    "favoriteDrink": "Erős Aszfalt-Kávé"
  },
  "kobanyai_karesz": {
    "name": "Kőbányai Rúgó-Karesz",
    "title": "A Rugalmas Pultbajnok",
    "lore": "Lábai rugóként nyúlnak meg egyetlen rúgásnál; legendás kocsmai formája a pult széléről csap le.",
    "favoriteDrink": "Hideg Kőbányai (0,5L)"
  },
  "bajnok_bela": {
    "name": "Bokszoló Béla",
    "title": "A Gyorsöklű Talponálló",
    "lore": "Kesztyűi gyorsabban suhannak, mint a pult alatti tüske. Jég-, tűz- és villámütésekkel is támad.",
    "favoriteDrink": "Tüske & Borsmenta"
  },
  "zsiros_zoli": {
    "name": "Zsírosnyakú Zoli",
    "title": "A Nagy Nyalintó",
    "lore": "Kétméteres nyelvével egyetlen mozdulattal letisztítja a zsíroskenyeret és a tányért is.",
    "favoriteDrink": "Fokhagymás Zsír-Lé"
  },
  "toltottcigis_toni": {
    "name": "Töltöttcigis Tóni",
    "title": "A Lebegő Füstgömb",
    "lore": "Vékony, szivarfű-illatú füsttel teli teste könnyedén lebeg; ha köhög, lila felhő gomolyog körülötte.",
    "favoriteDrink": "Töltött Cigi & Kávé"
  },
  "pipafust_pali": {
    "name": "Ikercsikis Pipa-Pali",
    "title": "A Dupla Füst-Kémény",
    "lore": "Töltöttcigis Tóni két füstölgő fejjel egyesült; ketten kétszer olyan sűrű nikotinködöt okádnak.",
    "favoriteDrink": "Erős Pipadohány & Fekete Tea"
  },
  "cement_cecil": {
    "name": "Cement-Orrszarvú Cecil",
    "title": "A Nyers Beton-Törő",
    "lore": "Átláthatatlan cementpáncéljával egyenesen rohan — a falat csak akkor veszi észre, ha már áttörte.",
    "favoriteDrink": "Beton-Szóda"
  },
  "nagykorut_nagyura": {
    "name": "Nagykörút Nagyura",
    "title": "A Beton-Kolosszus",
    "lore": "Cement-Orrszarvú Cecil fenséges, páncélos városi óriássá nőtt. Még a villamosvágányt is elhajlítja.",
    "favoriteDrink": "Sűrű Beton-Elixír"
  },
  "kiflis_kálmán": {
    "name": "Kiflis Gondoskodó Kálmán",
    "title": "A Szerencsetojás-Őrző",
    "lore": "Zsebében mindig meleg vajas kiflit és friss erőt adó tojást hord; szelíden gyógyítja a megfáradt csapatot.",
    "favoriteDrink": "Meleg Tej & Vajas Kifli"
  },
  "kolbasz_karcsi": {
    "name": "Inda-Gubanc Gergő",
    "title": "A Szotyibokor-Harcos",
    "lore": "Kék, sűrű indák és napraforgó-szárak takarják el arcát; aki megragadja, azonnal belegabalyodik.",
    "favoriteDrink": "Zöld Tea & Szotyi"
  },
  "beton_barna": {
    "name": "Erszényes Kőbánya-Őrző",
    "title": "A Nagytestű Védelmező",
    "lore": "Mindig gondoskodik a kicsinyéről, és minden betolakodót hatalmas ütésekkel kerget ki a parkból.",
    "favoriteDrink": "Erős Húsleves & Szóda"
  },
  "stég_sanyi": {
    "name": "Stég-Csikóhal Sanyi",
    "title": "A Pici Fröccs-Lövő",
    "lore": "A nádas rejtekében bujkál; ha veszélyt érez, pontos tintasugárral és fröccsel célozza meg a szemet.",
    "favoriteDrink": "Kisfröccs (1+1)"
  },
  "éji_harc": {
    "name": "Fröccs-Hippocampus Henrik",
    "title": "A Tüskés Vízharcos",
    "lore": "Stég-Csikóhal Sanyi erős úszószárnyakat és hegyes tüskéket növesztett; viharos örvényeket kavargat.",
    "favoriteDrink": "Nagyfröccs & Mentol"
  },
  "doboz_dani": {
    "name": "Arany-Kárász Dani",
    "title": "A Táncos Vízi Újonc",
    "lore": "Hosszú, lobogó uszonyai mint menyasszonyi ruha lebbennek a Balaton vizében.",
    "favoriteDrink": "Könnyű Fehérfröccs"
  },
  "femgyujto_ferenc": {
    "name": "Nagy-Ponty Ferenc",
    "title": "A Folyó-Bajuszos",
    "lore": "Arany-Kárász Dani éles homlokszarvval fúrja át a vízinövényeket, vörös-arany pikkelye csillog.",
    "favoriteDrink": "Tiszai Halászlé-Fröccs"
  },
  "szanko_szabi": {
    "name": "Balaton-Csillag Szabi",
    "title": "A Fénylő Vízi Csoda",
    "lore": "Közepén vörös pecsétként pulzál egy mag; ha leszakad egy ága, reggelre visszanő.",
    "favoriteDrink": "Csillagfényes Szóda"
  },
  "teli_tamas": {
    "name": "Pecsétes Tengeri Csillag",
    "title": "A Kozmikus Büro-Víz",
    "lore": "Balaton-Csillag Szabi kétcsillagos, sugárzó lila-kék formává érett; furcsa rádiójeleket sugároz.",
    "favoriteDrink": "Mágikus Büro-Fröccs"
  },
  "kockasfulu_kalman": {
    "name": "Kockásfülű Pantomim Kálmán",
    "title": "A Láthatatlan Fal Mestere",
    "lore": "Hatalmas füleivel minden suttogást meghall, s kézmozdulataival láthatatlan hivatali falakat emel.",
    "favoriteDrink": "Eszpresszó & Túró Rudi"
  },
  "ejjelőr_edmond": {
    "name": "Kasza-Sáska Sándor",
    "title": "A Pengeszárnyú Vadász",
    "lore": "Két borotvaéles kaszakarmával villámsebesen suhan a nádasban; még az árnyékát is nehéz követni.",
    "favoriteDrink": "Zöld Alma-Fröccs"
  },
  "gellert_banya": {
    "name": "Gellérthegyi Jég-Banya",
    "title": "A Fagyos Jövendőmondó",
    "lore": "Fagyos tekintete és hipnotikus éneke egy pillanat alatt jégtömbbé dermeszti a hivatalos ügyfeleket.",
    "favoriteDrink": "Jeges Gyógytea & Citrom"
  },
  "repontos_robi": {
    "name": "REpont Villany-Robi",
    "title": "A Feszültségszkenner",
    "lore": "Vonalkód-leolvasója tízezer voltot ad ki. Áramszünet idején egyedül képes megvilágítani a boltot.",
    "favoriteDrink": "Turbó Energiaital"
  },
  "bogracsos_bela": {
    "name": "Bográcsos Parázs-Béla",
    "title": "A Forró Üst Mestere",
    "lore": "Egyetlen fújásával olyan forró paprikaparázs tör elő, hogy még a vasbogrács is vörösen izzik.",
    "favoriteDrink": "Tűzforró Bogrács-Pálinka"
  },
  "susu_sarkany": {
    "name": "Szarvasbogár Süsü",
    "title": "A Nagy Csípőfogó",
    "lore": "Hatalmas szarvasbogár-rágóival kettéhasít egy vastag deszkát. Csak a legerősebb hősök merik megfogni.",
    "favoriteDrink": "Édes Mézes Szörp"
  },
  "matrai_farkasember": {
    "name": "Mátrai Bika-Farkasember",
    "title": "A Szilaj Vándorló",
    "lore": "Ha egyszer nekifut, addig meg sem áll, amíg le nem dönt egy fát vagy egy kerítést. A Mátra rettegett vadja.",
    "favoriteDrink": "Erős Mátrai Pálinka"
  },
  "kód_krisz": {
    "name": "Tócskesseg Krisz",
    "title": "A Reménytelen Fröccs-Hal",
    "lore": "Csak lubickol és ugrál hasztalanul a tócsában — de a legendák szerint egyszer hatalmas szörnyé válik.",
    "favoriteDrink": "Pocsolyavíz & Morzsa"
  },
  "balatoni_harcsaszorny": {
    "name": "Balatoni Harcsaszörny",
    "title": "A Tihanyi-Kút Ura",
    "lore": "Tócskesseg Krisz végső, tomboló alakja. Hatalmas bajszaival és dühös üvöltésével vihart kavar a Balatonon.",
    "favoriteDrink": "Mélységi Tokaji-Fröccs"
  },
  "hanyistok": {
    "name": "Hanyistók",
    "title": "A Jégtavi Révész",
    "lore": "A mocsarak és jeges vizek szelíd legendája. Hátán biztonságosan átviszi az utazókat a ködös tavon.",
    "favoriteDrink": "Forralt Fehérbor"
  },
  "parkolo_pista": {
    "name": "Kaméleon Parkolóőr Pista",
    "title": "Az Alakváltó",
    "lore": "Bármilyen Csövimon alakját képes felvenni — még a mellénye színét és a poénjait is lemásolja.",
    "favoriteDrink": "Bármi, Amit a Másik Iszik"
  },
  "pad_pali": {
    "name": "Pad-Róka Pali",
    "title": "Az Alkalmazkodó Keverék",
    "lore": "Állandóan változik benne a lehetőség: környezettől függően fröccsös, villanyos vagy paprikás alakot ölthet.",
    "favoriteDrink": "Kevert Szörp & Kávé"
  },
  "matra_lido": {
    "name": "Balatoni Fröccs-Róka",
    "title": "A Hullám-Alak",
    "lore": "Pad-Róka Pali fröccsös fejlődése. A sejtjei annyira közel állnak a vízhez, hogy beleolvad a Balatonba.",
    "favoriteDrink": "Hideg Rozéfröccs"
  },
  "metrogazda_milan": {
    "name": "Metrógazda Villám-Róka",
    "title": "A Szikra-Alak",
    "lore": "Pad-Róka Pali villanyos fejlődése. Tüskéi feltöltődnek a metrósínek szikrájával, mint a villám.",
    "favoriteDrink": "Feszültséges Tonik"
  },
  "kurtoskalacsos_kelemen": {
    "name": "Kürtőskalácsos Parázs-Róka",
    "title": "A Parázs-Alak",
    "lore": "Pad-Róka Pali paprikás fejlődése. Testében faszén-parázs lobog, és mindig friss fahéjas kürtőskalács-illata van.",
    "favoriteDrink": "Fahéjas Forralt Bor"
  },
  "bevasarlokocsis_bandi": {
    "name": "Bevásárlókocsis Poligon Bandi",
    "title": "A Digitális Guruló",
    "lore": "Elsőként számítógép-programból és egy bevásárlókocsiból építették össze. Gurulva járja a virtuális áruházat.",
    "favoriteDrink": "Nullkalóriás Energiaital"
  },
  "vasgyuro_vikt": {
    "name": "Kőcsiga Viktor",
    "title": "Az Ősi Kő-Teknős",
    "lore": "Régi kőzetrétegekből élesztették fel; spirálos páncéljában őrzi a Pannon-tenger sós vizét.",
    "favoriteDrink": "Ősi Sós Szóda"
  },
  "fal_ferenc": {
    "name": "Ős-Ammonit Ferenc",
    "title": "A Tüskés Ős-Király",
    "lore": "Kőcsiga Viktor vastag csápjai és kőkemény csigaháza még a legnagyobb viharban is szilárdan tart.",
    "favoriteDrink": "Sós Pálinka-Fröccs"
  },
  "gepes_gergo": {
    "name": "Kőrák Gergő",
    "title": "A Páncélos Ős-Rák",
    "lore": "Több millió éves kőzetből bukkant elő; lapos páncélja alatt világító szemekkel figyel.",
    "favoriteDrink": "Ásványvíz Kő-Korsóban"
  },
  "hordo_henrik": {
    "name": "Kaszapáncél Henrik",
    "title": "Az Ős-Vadász",
    "lore": "Kőrák Gergő pengeszerű kő-karmokkal és áramvonalas páncéllal száguld a víz alatt.",
    "favoriteDrink": "Sötét Kő-Fröccs"
  },
  "rezfaszu_bagoly": {
    "name": "Rézfaszú Kő-Bagoly",
    "title": "Az Ősi Réz-Szárnyas",
    "lore": "A Hortobágy ősi fáiról csap le vörösréz- és bazaltszárnyakon; csattogása messziről visszhangzik.",
    "favoriteDrink": "Ősi Rézüstös Pálinka"
  },
  "markolab": {
    "name": "Markoláb",
    "title": "A Nagyzabáló Óriás",
    "lore": "Csak eszik és alszik. Egy egész büfékocsi lángost képes egyszerre befalni, majd elzárja a teljes járdát.",
    "favoriteDrink": "Öt Liter Kakaó & 12 Lángos"
  },
  "vasorru_baba": {
    "name": "Vasorrú Jég-Bába",
    "title": "A Fagyos Legendás Madár",
    "lore": "Szárnycsapásával havazást hoz a fagyos téli éjszakába; jégvarázsa megfagyasztja a levegőt is.",
    "favoriteDrink": "Jéghideg Unicum"
  },
  "griffmadar": {
    "name": "Villám-Griffmadár Gergely",
    "title": "A Viharos Legendás Madár",
    "lore": "Viharfelhőkből bukkan elő, szárnyai közé zárt villámok csapnak le a rézvezetékekre.",
    "favoriteDrink": "Elektromos Szóda-Pálinka"
  },
  "ludverc": {
    "name": "Láng-Ludvérc",
    "title": "A Tüzes Legendás Madár",
    "lore": "Szárnyaló parázs-szellem; ahol leszáll, a legmélyebb télben is kitör a nyári bogrács-meleg.",
    "favoriteDrink": "Tüzes Chili-Tokaji"
  },
  "gyik_gyuri": {
    "name": "Kiskriptid Gyuri",
    "title": "A Népmesei Bébi-Sárkány",
    "lore": "Ritka, félénk kriptid a ködös folyók mélyéről. Ahogy nő, levedli fényes pikkelyeit.",
    "favoriteDrink": "Tiszta Forrásvíz"
  },
  "sarkany_saci": {
    "name": "Tavi Sárkány Saci",
    "title": "A Kristály-Kriptid",
    "lore": "Kiskriptid Gyuri kecses, misztikus kígyósárkánnyá nőtt; égi gyöngyei megváltoztatják az időjárást.",
    "favoriteDrink": "Holdfény-Elixír"
  },
  "csodaszarvas": {
    "name": "Csodaszarvas",
    "title": "Az Ősi Kriptid-Király",
    "lore": "Tavi Sárkány Saci legmagasabb, arany agancsú kriptid-formája. Csillagszárnyakon őrzi a magyar folklór titkait.",
    "favoriteDrink": "6 Puttonyos Arany Aszú"
  },
  "blaha_csaszar": {
    "name": "Blaha Császár",
    "title": "A Legfőbb Főbürokrata",
    "lore": "Az M2 aluljáró mélyén megalkotott tökéletes bürokrata-kriptid. Egyetlen gondolatával átírja a valóságot és a törvényt.",
    "favoriteDrink": "Végtelen Pecsétes Aszú"
  },
  "foldalatti_mici": {
    "name": "Földalatti Mici",
    "title": "A 151. Titkos Legenda",
    "lore": "A millenniumi kisföldalatti elfelejtett vakvágányain lebegő, játékos és rejtélyes kriptid. A legenda szerint mind a 151 Csövimon ősi erejét hordozza, és bármilyen mozdulatot képes elsajátítani.",
    "favoriteDrink": "Sárga Vonalas Szörp"
  }
};
