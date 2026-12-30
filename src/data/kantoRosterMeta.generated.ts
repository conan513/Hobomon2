// Hungarian Csövimon names, titles, lore & favorite drinks for all 151 species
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
    "name": "Szotyi-Bimbó Sándor",
    "title": "A Napsütéses Palánta",
    "lore": "Ahogy nő a súlyos szotyis batyu a hátán, már alig tud felegyenesedni. Ha végre kiül a napsütötte padra és megérzi a tavasz szagát, egyetlen éjszaka alatt kivirágzik a jókedve.",
    "favoriteDrink": "Sós Szotyilé & Zöld Tea"
  },
  "puszta_pal": {
    "name": "Szotyivirág Uralkodó",
    "title": "A Napfényes Nagy-Planta",
    "lore": "A napfényből nyeri az életkedvét: egy forró délután után egész városrésznyi társaságot lecsendesít a békés sörszaga és a koronája. Ha beköszönt az esős hétfő, csak még hangosabban horkol.",
    "favoriteDrink": "Királyi Szotyilé & Kőbányai"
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
    "lore": "Éjszaka szikrázó hevességgel cirkál a szűk sikátorokban, és sosem fél nagyobb ellenféltől. Ha egy nála is lobbanékonyabb alakkal találkozik, mindkettejüknél kétszer erősebb csípős láz tör ki.",
    "favoriteDrink": "Dupla Erős Pista"
  },
  "erospista_uralkodo": {
    "name": "Erőspista Uralkodó",
    "title": "A Csípős-Sárkány Nagyura",
    "lore": "Büszkeségből sosem pazarolja a legdurvább paprikaszószát gyengébb ellenfélre — kizárólag méltó kihívóval áll ki. Száz méterről látszik, ha forr a vére, mert még a szája szélén is sziporkázik a gőz.",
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
    "lore": "Állítólag tízezer téli éjszakát túlél egyetlen szál kabátban, és a kopott műanyag kannáját már kitüntetésként hordja. Minél sötétebbre fakul a kanna füle, annál több legendás történetet rejt.",
    "favoriteDrink": "5L Kannás Cuvée"
  },
  "demizson_denes": {
    "name": "Demizson Dénes",
    "title": "A Nagy Fröccs-Király",
    "lore": "A hátára szíjazott két nehéz demizsonból olyan nyomással ereszti a spriccet, hogy az a rozsdás buszmegálló oszlopát is lemosná. Mielőtt csapra verné, mindig jól megveti a lábát, nehogy hátralökje a saját löket.",
    "favoriteDrink": "10L Demizson Aszú"
  },
  "kuka_karcsi": {
    "name": "Kukakukac Karcsi",
    "title": "A Kuka-Férgecske",
    "lore": "Lassú és látszólag gyámoltalan, de bármikor képes egy pillanat alatt eltüntetni a bűzét és beásni magát a konténer mélyére. Két centis távolságból kiszúrja a friss sonkás szendvicset a zöld fedél alatt.",
    "favoriteDrink": "Esővíz a Kukatetőről"
  },
  "patkany_peti": {
    "name": "Báb-Bandi",
    "title": "A Kartondoboz Báb",
    "lore": "Bár kívülről kőkemény dobozpáncél védi, belül hihetetlenül érzékeny és sérülékeny marad. Ha valaki erősen rázza a dobozát, pánikba esik, ezért naphosszat mozdulatlanul csak a védekezést gyakorolja.",
    "favoriteDrink": "Állott Bubis Víz"
  },
  "szennycsatorna_szabi": {
    "name": "Műmoly Milán",
    "title": "A Neonszárnyú Pille",
    "lore": "Tíz kilométeres körzetben kiszagolja az édes palacsintát és az olcsó bolti mézet, és azonnal odaviharzik. Ha esik az eső, sem ijed meg: olcsó szatyor- és fóliabevonatával szárazon tartja a hacukáját.",
    "favoriteDrink": "Mézes-Bárányos Tea"
  },
  "csikk_csaba": {
    "name": "Csikk-Kukac Csaba",
    "title": "A Füstös Hernyó",
    "lore": "Saját testtömege többszörösét szedi össze naponta a járda repedéseiből, hihetetlen szaglással találva rá a trafikok körüli zsákmányra. Pici szűrőgyűjteményét éles kis biztosítótűvel védi a tolakodóktól.",
    "favoriteDrink": "Csikk-Áztatta Esővíz"
  },
  "sodro_sandor": {
    "name": "Sodró-Báb Sándor",
    "title": "A Dohánypapír Gubó",
    "lore": "Úgy tűnik, teljesen magába zárkózva alszik a kapualjban, de valójában szédületes tempóban sodor és készülődik belül. Ha valaki óvatlanul hozzányúl, hirtelen kikandikál a keskeny résen a szeme.",
    "favoriteDrink": "Füstös Filteres Kávé"
  },
  "fustfant_feco": {
    "name": "Füstdarázs Fecó",
    "title": "A Nikotin-Fullánkos",
    "lore": "Kiszámíthatatlanul cikázik a trafik környékén, és azonnal csapatban támad, ha valaki túl közel merészkedik a törzspadjához. Elég egyetlen óvatlan tüzet-kérés, és máris három irányból zúgva érkezik.",
    "favoriteDrink": "72°-os Dohánypálinka"
  },
  "galamb_geza": {
    "name": "Galamb Géza",
    "title": "A Blaha Turbékosa",
    "lore": "Meglepően jámbor alak, aki csak akkor csap lármát, ha megszorongatják a sarki helyén: olyankor porfelhőt rúg fel maga körül és menekül. A térkép nélküli tájékozódása legendás — mindig visszatalál ugyanarra a pékségajtóhoz.",
    "favoriteDrink": "Zsemlemorzsa & Szökőkútvíz"
  },
  "postagalamb_pali": {
    "name": "Postagalamb Pali",
    "title": "A Légiposta Bajnoka",
    "lore": "Saját felségterületet tart fent a téren, amelyet féltve őriz minden betolakodótól. Látása olyan éles, hogy száz méterről is kiszúrja a járdára ejtett pogácsamorzsát, majd azonnal lecsap rá.",
    "favoriteDrink": "Hideg Szóda & Lángosszél"
  },
  "galambcsaszar_gusztav": {
    "name": "Galambcsászár Gusztáv",
    "title": "A Nagykörút Szárnyasa",
    "lore": "Amikor lendületből befordul a Blaha sarkán, a nagy kabátja akkora huzatot kavar, hogy lekapja a sapkákat a járókelőkről. Egyetlen ebédszünet alatt akár tizenöt kilométert is bejár a körúton.",
    "favoriteDrink": "Arany Háziszóda"
  },
  "gyufas_gyuri": {
    "name": "Kukapatkány Karcsi",
    "title": "A Metró-Rágcsáló",
    "lore": "Bárhová képes alkalmazkodni, ahol akad egy falat száraz kifli és egy huzatmentes sarok. Metszőfogai állandóan nőnek, ezért kényszeresen rágcsálja még a kiszáradt perecet és a régi újságok szélét is.",
    "favoriteDrink": "Kávézacc & Szóda"
  },
  "ongyujto_odon": {
    "name": "Sarki Patkány Pál",
    "title": "A Nagyvárosi Túlélő",
    "lore": "Ha egyetlen dologra figyel, az a bajusza: ha levágnák, azonnal elveszítené az egyensúlyát és a tájékozódását. Képes akár a Dunát is átúszni gázló nélkül, ha a túlparton friss leértékelést ígérnek.",
    "favoriteDrink": "Háromnapos Tejeskávé"
  },
  "vereb_viki": {
    "name": "Veréb Viki",
    "title": "A Rikácsoló Fióka",
    "lore": "Apró termete miatt rosszul bírja a hosszú távot, ezért egész nap eszeveszett tempóban ugrál a környéken, és közben megállás nélkül csipogva figyelmeztet mindenkit. Még a kétszer nagyobb alakokat is elküldi a padjáról.",
    "favoriteDrink": "Kiflivég & Esővíz"
  },
  "dron_dénes": {
    "name": "Szélvész Veréb Vazul",
    "title": "A Csőrcsattogtató",
    "lore": "Hihetetlen kitartással képes egyetlen délutánon át megállás nélkül körözni a pult és a terasz között anélkül, hogy leülne pihenni. Hosszú, harsány hangja még a villamoscsörömpölésen is áthatol.",
    "favoriteDrink": "Jéghideg Fröccs-Pára"
  },
  "feles_feri": {
    "name": "Tojásnyelő Sikló Béla",
    "title": "A Nesztelen Kígyó",
    "lore": "Csendben, nesztelenül oson a bokor tövében, és képes egy egész főtt tojást egyben lenyelni, mielőtt pislognál. Kívülről mozdulatlannak tűnik, de a nyelve folyton rezeg, hogy bemérje a környező szagokat.",
    "favoriteDrink": "Sima Feles & Tojáslé"
  },
  "cefre_cézár": {
    "name": "Mellénykobra Dávid",
    "title": "A Hatmintás Tekeredő",
    "lore": "Hátborzongató mellénymintája minden kerületben más és más, és egyszerre hat különböző rémisztő ábrát különböztetnek meg rajta. Ha szorít, olyan erősen ragaszkodik a kölcsönpénzhez, hogy még egy olajoshordót is meglapítana.",
    "favoriteDrink": "Erős Házipálinka"
  },
  "hangszoro_h": {
    "name": "Trafóka Tomi",
    "title": "A Kis Zárlatos",
    "lore": "Ha több hasonlóan túlpörgött haver gyűlik össze a megállóban, annyira feltöltik egymást, hogy már a közelükben is csattan a statikus szikra. Üdvözléskor állandóan véletlenül megrázza a kezed.",
    "favoriteDrink": "Energiaital (330ml)"
  },
  "diszko_denes": {
    "name": "Magasfesz-Bandi",
    "title": "A Villanyoszlop Ura",
    "lore": "Ha túl sok energiát gyűjt be estig, ingerlékennyé válik, és azonnal le kell vezetnie valahol — általában a legközelebbi zeneboxnál vagy egy oszlopnak dőlve. Százméteres körzetben még a zsebrádiók is zúgni kezdenek mellette.",
    "favoriteDrink": "Dupla Energiaital & Citrom"
  },
  "dulo_dori": {
    "name": "Sódertúró Samu",
    "title": "A Kavicsos Ásó",
    "lore": "Utálja a nedvességet, ezért a száraz kavicsbányák és repedezett grundok mélyén bújik meg. Ha veszélyt érez, szorosan összegömbölyödik a kabátjában — még akkor is sértetlen marad, ha legurul a töltésről.",
    "favoriteDrink": "Poros Csapi"
  },
  "csarda_csaba": {
    "name": "Kátyú-Armadillo Károly",
    "title": "A Macskakő-Karma",
    "lore": "Úgy ás és gereblyézi a szikkadt betont, hogy néha letörik a szerszáma hegye, de másnapra már újjal tér vissza. Ha valaki megpróbálja kiszabadítani a gödréből, azonnal szúrós sündisznó-tartásba húzódik.",
    "favoriteDrink": "Sűrű Kávé & Víz"
  },
  "golya_gabi": {
    "name": "Tüske-Pocok Piri",
    "title": "A Kis Mérges Tüske",
    "lore": "Bár a természete alapvetően szelíd és utálja a verekedést, ha fenyegetve érzi magát, egyetlen apró csípéssel is napokig tartó kellemetlen vitát indít el. A tüsszentése és a szúró tekintete egyszerre üt.",
    "favoriteDrink": "Mentolos Tea & Citrom"
  },
  "kakas_kálmán": {
    "name": "Tüske-Őrző Hédi",
    "title": "A Gondoskodó Harcos",
    "lore": "Ha táplálékot oszt a barátainak, gondosan elsimít minden éles megjegyzést, nehogy bárkit megbántson. Amikor pihenni tér a sarokboxba, inkább összehúzza magát a kényelem helyett a biztonság kedvéért.",
    "favoriteDrink": "Erős Kávé & Mézes Tea"
  },
  "turul_tamas": {
    "name": "Aszfalt-Királynő",
    "title": "A Panel-Bástya Anyja",
    "lore": "Annyira kemény bőrű, hogy szinte lepereg róla minden szidalom, mégis anyai gondossággal védi a kisebbeket. Ha rálépnek a lábára, egyetlen megindulásával megremegteti a folyosó üvegtábláit.",
    "favoriteDrink": "Sötét Fekete-Elixír"
  },
  "urge_urfi": {
    "name": "Fülelős Ürge Berci",
    "title": "A Szarvas Figyelő",
    "lore": "Hatalmas füleit folyton körbejáratva fülel minden apró neszre, mert retteg, hogy lemarad valami fontos akcióról. Ha gyanús alakot lát, azonnal hevesen előrehajol és mutogatja a leghegyesebb érvét.",
    "favoriteDrink": "Kávészüneti Feles"
  },
  "vakond_vince": {
    "name": "Szerszámos Vakond Vince",
    "title": "A Lobbanékony Ásó",
    "lore": "Folyton feszült és támadásra kész: ha valami meglepi a sötét aluljáróban, ösztönösen rávág a csavarhúzójával, mielőtt egyáltalán megkérdezné, ki jött. Kemény koponyájával állítólag már téglafalat is kirepesztett.",
    "favoriteDrink": "Sörös-Málnás Mix"
  },
  "bakonyi_vadkan": {
    "name": "Bakonyi Vadkan",
    "title": "A Mérges Aszfalt-Király",
    "lore": "Veszély esetén a józan ész helyett a nyers lendületre hagyatkozik: egyetlen elszánt nekirugaszkodással még egy rozsdás villanyoszlopot is elferdít. Ha egyszer összegabalyodnak a szomszédjával, az egész erdőszél hallja.",
    "favoriteDrink": "Erős Pálinka & Kőbányai"
  },
  "pereces_pali": {
    "name": "Lángos-Tündér Lotti",
    "title": "A Fokhagymás Csoda",
    "lore": "Teliholdas éjszakákon gyűlnek össze a bódé körül, és egészen hajnalig különös, vidám körtáncot járnak a friss fokhagymaillatban. Ha reggel ránézel a járdára, csak egy rejtélyes tejfölpötty-kör marad utánuk.",
    "favoriteDrink": "Tejfölös-Sajtos Lángoslé"
  },
  "langoslovag_lajos": {
    "name": "Lángoslovag Lajos",
    "title": "A Fokhagymás Hős",
    "lore": "Annyira félénk és érzékeny a lármára, hogy egy kilométerről is meghallja a legkisebb csörrenést — ilyenkor inkább elvonul a csendes piac hátsó sarkába. Olyan könnyedén lépeget, mintha egyáltalán nem is hagyna nyomot a lisztes padlón.",
    "favoriteDrink": "Királyi Fokhagymás Lángos"
  },
  "parazs_pisti": {
    "name": "Parázs-Róka Pisti",
    "title": "A Hatfarkú Szikra",
    "lore": "Fiatal korában még csak egyetlen kis parázs-sztorija volt, de ahogy idősödik, egyre több ravasz trükkre és mesére tesz szert. Ha egy erősebb alak szorítja sarokba, betegnek tetteti magát és ügyesen kisiklik.",
    "favoriteDrink": "Csípős Tea & Méz"
  },
  "szalonna_szabi": {
    "name": "Kilencfarkú Bogrács-Róka",
    "title": "A Parázs-Varázsló",
    "lore": "A legenda szerint ezer évig él, és aki viccből belekap a kedvenc plédjébe, azt százéves balszerencsével átkozza meg. Különösen bosszúálló, de ha tisztelettel bánsz vele, bármikor megosztja a meleg bográcsot.",
    "favoriteDrink": "Tüzes Unicum & Chili"
  },
  "harmonikas_huba": {
    "name": "Harmonikás Huba",
    "title": "Az Altató Utcazenész",
    "lore": "Ha rákezd a hosszúra nyújtott esti nótájára, mély levegőt vesz, és egyszerre addig húzza, amíg a közönség szemhéja le nem csukódik. A legrosszabb, ami történhet vele: ha elalszol előtte, dühében filctollal összefirkálja az arcod.",
    "favoriteDrink": "Meleg Tejeskakaó"
  },
  "diszno_dénes": {
    "name": "Népdal-Óriás Nándor",
    "title": "A Nagy Csárdás-Bajnok",
    "lore": "Olyan bársonyos és gömbölyded alkatú, hogy ha egyszer megölel, többé nem akarsz kiszállni belőle — még aludni is mellette szeretnek. Ha felbosszantják, azonnal mély levegőt vesz, és kétszer akkorára fújja magát.",
    "favoriteDrink": "Pálinkás Méz & Kalács"
  },
  "szarka_szilvi": {
    "name": "Alagút-Denevér Feri",
    "title": "A Sötét Alagút Lakója",
    "lore": "A sötét metróalagutakban nem a szemére hagyatkozik, hanem éles csettintésekkel és füttyökkel méri fel, merre van a szabad átjáró. Ha túl sokáig áll a déli napon, azonnal rosszul lesz és árnyékba menekül.",
    "favoriteDrink": "Fekete Kávé & Tonik"
  },
  "hollo_hubert": {
    "name": "Éjszakai Vámpír Vendel",
    "title": "A Hangos Szárnyas",
    "lore": "Miután órákon át kényszeresen járja a sötét kerületeket, annyira szomjas lesz, hogy megállás nélkül kortyolgatna hajnalig. Egyetlen pillanatig sem marad csendben, miközben a leghangosabb aluljáróban tájékozódik.",
    "favoriteDrink": "Vörösbor & Szörp"
  },
  "buksi_bogyo": {
    "name": "Gyom-Bogyó Gergő",
    "title": "Az Éjszakai Kóró",
    "lore": "Napközben szinte elássa magát a parki padok alatti bokorba, hogy elkerülje a tűző napot és a kíváncsi tekinteteket. Ahogy beesteledik, váratlanul előbújik, és akár több száz métert is kóborol reggelig.",
    "favoriteDrink": "Locsolóvíz & Gyomtea"
  },
  "szurike_sanyi": {
    "name": "Bűz-Kóró Karesz",
    "title": "A Bódító Csokor",
    "lore": "A belőle áradó erős, szúrós szag egy kilométerről megállítja a járókelőt — bár van ezerből egy ember, akinek kifejezetten tetszik. Kizárólag akkor csorgat békésen egy kis jó szót, ha érzi, hogy igazi veszélyben van.",
    "favoriteDrink": "Erős Zöldfűszer-Főzet"
  },
  "hortobagyi_borz": {
    "name": "Bódító-Szotyivirág",
    "title": "A Szirom-Uralkodó",
    "lore": "Akármerre sétál, minden lépésénél akkora por- és pollenfelhő száll fel utána, hogy sárga lesz a környező utca. Ha erősen tüsszent egyet, még a kutyák is hátrálva vonulnak át a túloldalra.",
    "favoriteDrink": "Királyi Herbál-Limonádé"
  },
  "sasko_samu": {
    "name": "Gombabogár Gabi",
    "title": "A Pincében Növő Apró",
    "lore": "Valami különös gomba-szerű megszállottság irányítja a pince sarkában, amiről egyszerűen nem tud leszokni. Akármennyit eszik a befőttekből, egyre többet és egyre furcsábbakat kell összeválogatnia.",
    "favoriteDrink": "Esős Pince-Leves"
  },
  "tucsok_tibor": {
    "name": "Spórakullancs Samu",
    "title": "A Nagy Gombasapkás",
    "lore": "A régi bölcsesség szerint már nem is ő dönti el, merre sétáljon, hanem a hatalmas spórakalapja, ami a nyakán nő. Minél nyirkosabb a pince, annál lelkesebben szórja a poros ötleteit mindenfelé.",
    "favoriteDrink": "Erdei Gomba-Kivonat"
  },
  "csotany_csongor": {
    "name": "Radar-Atkácska Csongor",
    "title": "A Bolyhos Éjjeli",
    "lore": "Nagy, kerek szemüvege valójában radar: teljes sötétségben is kiszúrja a legapróbb elkallódott csavart vagy morzsát a járdán. Csak éjjel merészkedik elő, mert imádja az elhagyott utcai lámpák körül összegyűlő apró bogarakat.",
    "favoriteDrink": "Meleg Fahéjas Kakaó"
  },
  "pest_pince": {
    "name": "Pormoly Fülöp",
    "title": "A Mérges Por-Szárnyú",
    "lore": "Színes porfelhő kíséri minden suhanását, és mindegyik szín más-más kellemetlen mellékhatással jár: az egyik köhögésre, a másik viszketésre, a harmadik azonnali elalvásra késztet. A legtöbb lakó ezért nem mer közel menni hozzá.",
    "favoriteDrink": "Mérges Citromos Tea"
  },
  "sikator_sanyi": {
    "name": "Kátyú-Vakond Karesz",
    "title": "A Földalatti Ásó",
    "lore": "Annyira a sötét pincékhez és árkokhoz szokott, hogy az erős déli napsütéstől azonnal hunyorogni kezd és visszahúzódik a gödrébe. Ha egyszer felbukkan egy építkezésen, mindig csak a válláig látszik ki.",
    "favoriteDrink": "Ásványvíz & Por"
  },
  "alulj_andras": {
    "name": "Útbontás Trió",
    "title": "A Háromfejes Aszfaltfúró",
    "lore": "Három testvér, akik egyetlen fejben osztoznak a nagy ötleteken: amikor egyikük előre bukkan, a másik kettő hátulról segíti és irányítja. Akár százméteres alagutat is kiásnak, miközben a felettük lévő lakóház enyhén megremeg.",
    "favoriteDrink": "Dupla Fekete Kávé"
  },
  "betyar_bandi": {
    "name": "Aprópénz-Macska Marci",
    "title": "A Pénzes Kandúr",
    "lore": "Bármi, ami fényes és kerek — legyen az régi söröskupak vagy elgurult százforintos —, azonnal hipnotizálja. Nappal lusta és szundikál, sötétedés után viszont végigjárja a fél kerületet csillogó zsákmány után kutatva.",
    "favoriteDrink": "Tejszín & Százforintos"
  },
  "rozsa_sandor": {
    "name": "Sikátor-Párduc Sándor",
    "title": "A Bársonytalpú Betyár",
    "lore": "Kívülről elegáns és nyugodt úriembernek tűnik, de a legkisebb provokációra is villámgyorsan csattan vissza — aztán sértetlen méltósággal sétál tovább. Csak a bajsza enyhe rezgéséből látszik, hogy mindjárt ugrani fog.",
    "favoriteDrink": "Tokaji Macskaszörp"
  },
  "hekk_henrik": {
    "name": "Hosszúlépés Kacsa",
    "title": "A Fejfájós Fröccs-Madár",
    "lore": "Mindig a fejét szorongatja az állandó másnapos migrén miatt, de ha a fájdalom elviselhetetlenné válik, váratlanul olyan zseniális — és teljesen ellenőrizhetetlen — ötlete tör elő, hogy utána maga sem emlékszik semmire.",
    "favoriteDrink": "Hosszúlépés (1+2)"
  },
  "langos_lali": {
    "name": "Nagyfröccs Gácsér",
    "title": "A Balatoni Fürdő-Bajnok",
    "lore": "Kiválóan úszik és hihetetlenül fürge a parton, könnyedén lehagyva még a siető halászokat is. A régi legendák szerint egyszer a Balaton kellős közepén is egyenesben maradt egy viharos délutánon.",
    "favoriteDrink": "Nagyfröccs (2+1) & Jég"
  },
  "tuske_tomi": {
    "name": "Tüske-Majom Tomi",
    "title": "A Mérges Ököl",
    "lore": "Rendkívül lobbanékony: akár jókedvéből, akár unalmából egy szempillantás alatt haragra gerjed, és ilyenkor teljesen magára hagyják a társai. Ha viszont végre kiadta a gőzt, csendben és békésen elalszik a pad végén.",
    "favoriteDrink": "Feles Tüske (5cl)"
  },
  "korsos_krisz": {
    "name": "Korsó-Gorilla Kálmán",
    "title": "A Megfékezhetetlen",
    "lore": "Akkor nyugszik csak meg, ha végre senki sem néz rá a sarki kocsmában — egyetlen félmosoly vagy óvatlan pillantás elég, hogy újra meginduljon a számonkérés. Ilyenkor a fél városrész jobbnak látja csendben elszivárogni.",
    "favoriteDrink": "Három Korsó Kőbányai"
  },
  "pirospap_peti": {
    "name": "Paprika-Kutyus Peti",
    "title": "A Hűséges Parázs-Eb",
    "lore": "Páratlanul hűséges természetű: szó nélkül őrzi a haverja hátizsákját órákon át, és ha valaki közel merészkedik, mérges morgással elriasztja. Szimatával már messziről kiszagolja az őszinte szándékot.",
    "favoriteDrink": "Meleg Paprikaleves"
  },
  "halaszle_hub": {
    "name": "Bogrács-Oroszlán Bence",
    "title": "A Csípős Legendás Eb",
    "lore": "Annyira lenyűgöző és büszke a kiállása, hogy az emberek évszázadok óta csodálják a nagy vágtázását. Egy egész kerületet átszel egyetlen lendülettel, a puszta jelenléte is tiszteletet parancsol.",
    "favoriteDrink": "Lángoló Halászlé-Főzet"
  },
  "hosszulepes_hugi": {
    "name": "Fröccs-Ebihal Félix",
    "title": "A Forgószódás Újonc",
    "lore": "Nem igazán tud biztonságosan járni a száraz járdán, ezért inkább minden tócsát és szökőkutat kihasznál, hogy megpihenjen. A hasán látható vicces örvényminta mindig ugyanabba az irányba forog.",
    "favoriteDrink": "Kisfröccs (1+1)"
  },
  "hazmester_hektor": {
    "name": "Kocsma-Béka Hektor",
    "title": "A Ringatózó Pultos",
    "lore": "A szeme mindig félig álmosan mered a vendégre, miközben a hasán lévő spirál lassan hipnotikus nyugalomba ringatja a pultnál várakozókat. Vészhelyzet esetén viszont villámgyorsan kiugrik a vízből.",
    "favoriteDrink": "Nagyfröccs & Szóda"
  },
  "vicehaz_vince": {
    "name": "Kőbányai Béka-Bajnok",
    "title": "A Fröccs-Ököl Mestere",
    "lore": "Kivételesen kitartó sportember, aki állítólag egy lendülettel átúszta a fél Balatont még a kompot is lehagyva. Az izmai sosem fáradnak el, így ő az utolsó ember a teraszon, akibe bele érdemes kötni.",
    "favoriteDrink": "Korsós Kőbányai & Fröccs"
  },
  "pecs_pali": {
    "name": "Sorszám-Alvó Samu",
    "title": "A Teleporter Ügyintéző",
    "lore": "Napi tizennyolc órát alszik a hivatalos ablaka mögött, mégis azonnal észreveszi a közeledő veszélyt, és csukott szemmel is átteleportál egy másik folyosóra. Egy fél másodperc alatt nyoma vész.",
    "favoriteDrink": "Langyos Hivatal-Kávé"
  },
  "iktato_imre": {
    "name": "Iktató Imre",
    "title": "A Hárompéldányos Zseni",
    "lore": "Annyi furcsa, zavaró kis jelet sugároz magából, hogy a közelében elromlanak a kvarcórák és furcsa árnyékok jelennek meg a TV-képernyőn. Ha egyáltalán elhagyja a pultját, fejfájást kapnak a várakozók.",
    "favoriteDrink": "Dupla Eszpresszó & Pecsét"
  },
  "blaha_baroja": {
    "name": "Blaha Bárója",
    "title": "A Főbürokrata Mágus",
    "lore": "Eszméletlen memóriája állítólag minden egyes eseményt pontosan megőriz, ami valaha a Blaha téren történt — az IQ-ja simán ötezer körül mozog. Fizikailag viszont annyira gyenge, hogy még a saját irattáskáját is alig emeli fel.",
    "favoriteDrink": "Arany Pecsétes Tokaji"
  },
  "kocsmai_krisz": {
    "name": "Kocsmai Kidobó Krisz",
    "title": "A Pultszéli Súlyemelő",
    "lore": "Imádja a nehéz súlyokat: ha nincs más a közelben, egy termetesebb barátját emelgeti bemelegítésképp. Szívós kis bajnok, aki még száz ismétlés után sem izzad meg különösebben.",
    "favoriteDrink": "Fekete Kávé & Szódavíz"
  },
  "csocso_csabi": {
    "name": "Csocsó-Izom Csabi",
    "title": "A Keményöklű Pultbajnok",
    "lore": "Derekán mindig szorosan meghúzott öv feszül, amely nélkül azonnal elszabadulna a túlságosan is veszélyes ereje. Egyedül akkor veszi le egy percre, ha nagyon nehéz bútort kell költöztetni.",
    "favoriteDrink": "Korsós Víz & Citrom"
  },
  "fanyuvo": {
    "name": "Fanyűvő",
    "title": "A Négykarú Kidobó-Óriás",
    "lore": "Képes egy pillanat alatt ezer pofont kiosztani — olyan gyorsan, hogy szinte elmosódik a mozdulat. Egyetlen hátránya, hogy az ujjai túl vastagok a finom munkákhoz, így mindig összegubancolja a cipőfűzőjét.",
    "favoriteDrink": "Tölgyfahordós Kőbányai"
  },
  "aram_anti": {
    "name": "Nádszál Nándi",
    "title": "A Hajlékony Kóró",
    "lore": "Annyira sovány és hajlékony a termete, hogy minden váratlan ütés elől könnyedén elhajlik, mint egy nádszál a szélben. Imádja a napsütötte meleg falakat, ahol gyorsan gyökeret verhet délutánra.",
    "favoriteDrink": "Szotyis Gyógytea"
  },
  "zarlatos_zoli": {
    "name": "Csapda-Kancsó Zoli",
    "title": "A Ragadós Harangvirág",
    "lore": "Előbb édes ígérettel és bájolgó mosollyal magához csalogatja a gyanútlan áldozatot, aztán mire észbe kap az illető, már végképp belegabalyodott egy véget nem érő vitába. Nagyon nehezen ereszti el a zsákmányát.",
    "favoriteDrink": "Édes Menta-Főzet"
  },
  "magasfesz_miklos": {
    "name": "Nyelő-Kóró Dénes",
    "title": "A Nagy Ragadozó Virág",
    "lore": "Állítólag félreeső erdei táborokban él, ahonnan még senki sem tért vissza jóllakottan — mert ő mindent egyben lenyel, amit elé tesznek. Még a csontot és a szalvétát sem rágja meg különösebben.",
    "favoriteDrink": "Sűrű Klorofill-Mix"
  },
  "siraly_sanyi": {
    "name": "Bor-Medúza Bálint",
    "title": "A Lebegő Csápú",
    "lore": "Többnyire céltalanul sodródik a sekély vízben és a strandbüfék között, és alig észrevehető a hullámokban. Csak akkor bánod meg, ha óvatlanul belerúgsz, mert azonnal savanyú meglepetéssel csíp vissza.",
    "favoriteDrink": "Savanyú Fehérfröccs"
  },
  "hattyu_helen": {
    "name": "Csapos-Krakken Csaba",
    "title": "A Nyolckarú Mélységi",
    "lore": "Állítólag nyolcvan különböző fogása és szorítása van, amellyel hálóként fonja körbe a rendbontó vendégeket. Ha rossz kedve van, egyetlen intésével megfagyasztja a beszélgetést a stégen.",
    "favoriteDrink": "Mérges-Szódás Keverék"
  },
  "kavics_karol": {
    "name": "Kavics Karcsi",
    "title": "A Kőkemény Golyó",
    "lore": "Gyakran összekeverik egy közönséges járdaszegéllyel, mert mozdulatlanul kuporog az ösvény szélén. Ha viszont valaki viccből belerúg, azonnal haragosan pattan fel és visszagurul.",
    "favoriteDrink": "Cementporos Szóda"
  },
  "tegla_tibor": {
    "name": "Tégla Tibor",
    "title": "A Guruló Tömb",
    "lore": "Szabad idejében imádja a meredek lejtőket: megállíthatatlanul zúdul lefelé, nem foglalkozva azzal, hány akadály kerül az útjába. A Gellért-hegyen rendszeresen elterelnek előle egy-egy kisebb padot.",
    "favoriteDrink": "Ásványvíz Kőedényben"
  },
  "panel_pisti": {
    "name": "Panel-Óriás Pisti",
    "title": "A Tízemeletes Betonkolosszus",
    "lore": "Évente egyszer leveti a régi, repedezett kabátját és új, keményebb réteget növeszt alá — pontosan úgy, ahogy a szomszéd panelházak hőszigetelése. Megszabadulni tőle még robbantással sem egyszerű.",
    "favoriteDrink": "Betonkemény Feketekávé"
  },
  "bogr_baro": {
    "name": "Parázs-Póni Peti",
    "title": "A Szikrázó Csikó",
    "lore": "Pici korában még ügyetlenül bukdácsol, de hamar megerősödnek a lábai, és egy óra múlva már gond nélkül átugrik egy magas kerítést. A közeléből sütő forró lelkesedés csak azt nem bántja, akiben tényleg megbízik.",
    "favoriteDrink": "Forró Chili-Kakaó"
  },
  "husves_huba": {
    "name": "Lángoló Táltos-Paripa",
    "title": "A Viharos Tűzmén",
    "lore": "Ha igazán elkapja a gépszíj, akár óránként kétszáz kilométeres tempót is álmodik magának, és a patái alig érintik a talajt. Addig hajszolja a versenytársakat, amíg ki nem fogy alóluk a levegő.",
    "favoriteDrink": "Forró Bogrács-Elixír"
  },
  "ellenor_edgar": {
    "name": "Késős Karesz",
    "title": "A Lassú Ellenőr",
    "lore": "Annyira tompák a reflexei, hogy öt teljes másodpercig tart, mire észreveszi, hogy valaki rálépett a cipőjére. Egy napig is elgondolkodik egy egyszerű kérdésen, de a végén valahogy mindig kisüti a választ.",
    "favoriteDrink": "Meleg Fröccs & Sárga Csekk"
  },
  "focheck_ferenc": {
    "name": "Főellenőr Ferenc",
    "title": "A Pecsétes Fröccs-Bajnok",
    "lore": "A hátán lévő fura dolog egyszer csak hirtelen megvilágosította, ám ha véletlenül lecsúszik róla, nyomban elfelejti az összes okos gondolatát és visszavedlik Késős Karesszá.",
    "favoriteDrink": "Főosztályi Fehérfröccs"
  },
  "palack_palko": {
    "name": "Mágnes-Konzerv Marci",
    "title": "A Lebegő Bádog-Trafó",
    "lore": "Gyanúsan közel marad minden elektromos oszlophoz és transzformátorhoz, mintha rejtett vonzás kötné hozzájuk. Ha elfogy a türelme vagy lemerül a kedve, azonnal elveszíti a lebegő könnyedségét és lehuppan.",
    "favoriteDrink": "Sós Elektrolit-Szóda"
  },
  "repont_kiraly": {
    "name": "REpont-Generátor Rex",
    "title": "A Háromfejes Villamos-Gép",
    "lore": "Ha három hasonló figura összeáll a gép előtt, akkora zavaró rádiójelet és mágneses zűrzavart okoznak, hogy megállnak a közeli órák. A napkitörések idején különösen sűrűn bukkannak fel.",
    "favoriteDrink": "REpont Mágnes-Szérum"
  },
  "utcazenész_ur": {
    "name": "Póré-Utcazenész Ubul",
    "title": "A Zöldséges Kardforgató",
    "lore": "A hóna alatt hordott póréhagyma számára a legdrágább kincs: még az életét is odaadná érte, ha valaki el akarná venni. Szükség esetén nem fél fegyverként használni, ha viszont elfogy, újért indul a piacra.",
    "favoriteDrink": "Póré-Leves & Fröccs"
  },
  "metrog_galamb": {
    "name": "Kétfejű Galamb",
    "title": "A Futó Iker-Madár",
    "lore": "Bár sosem bírnak ugyanarra nézni, valahogy mégis úgy egyeztetnek, hogy az egyik mindig ébren őrködik, amíg a másik alszik. Sprintben elképesztő sebességre képesek, még a pótlóbuszt is leelőzik.",
    "favoriteDrink": "Két Pohár Szóda"
  },
  "ho_bagoly": {
    "name": "Háromfejű BKK-Strucc",
    "title": "A Csúcsforgalmi Futó",
    "lore": "Három különálló személyiség — az öröm, a harag és a szomorúság — él ugyanabban a csapatban, és ritkán értenek egyet bármiben. A vicces az, hogy miközben egymást szidják, a három szív pontosan egy ütemre ver.",
    "favoriteDrink": "Háromszoros Jegykontroll-Tea"
  },
  "jég_jeno": {
    "name": "Balaton-Fóka Bálint",
    "title": "A Téli Strandoló",
    "lore": "Minél dermesztőbb a hideg odakinn, annál élénkebb és vidámabb lesz — míg a nyári hőségben szinte megmozdulni sem bír. A jégtáblák közt siklik a legügyesebben, de a parton kicsit ügyetlenül totyog.",
    "favoriteDrink": "Jeges Balaton-Fröccs"
  },
  "bálaton_jég": {
    "name": "Jégcsap-Rozmár Jenő",
    "title": "A Fagyos Hullámtörő",
    "lore": "Téli fehér öltözéke tökéletesen elrejti a havas tájban, ezért még a legfigyelmesebb őr sem szúrja ki könnyen. Órákig alszik békésen a parton, aztán éjjel nyolc csomóval szeli át a hideg hullámokat.",
    "favoriteDrink": "Fagyasztott Tokaji"
  },
  "hamu_huba": {
    "name": "Csatorna-Iszap Huba",
    "title": "A Mocskos Trutyi",
    "lore": "Elképesztő legenda szerint egy mocskos csatornasárból kelt életre, amikor ráesett a telihold fénye. Amerre csak végighalad, semmi sem nő ki utána a járda repedéseiből hónapokig.",
    "favoriteDrink": "Zaccos Pocsolyalé"
  },
  "pipa_pali": {
    "name": "Kátrány-Mocsár Misi",
    "title": "A Sűrű Szurok-Kolosszus",
    "lore": "Annyira tömény és büdös, hogy egyetlen cseppje is kiszárítaná a szökőkutat — ezért sokan esküsznek rá, hogy az ájuláshoz elég közel sétálni hozzá. Saját magának természetesen fogalma sincs, miért ürül ki körötte a tér.",
    "favoriteDrink": "Sötét Kátrány-Elixír"
  },
  "zuzmara_zsuzsi": {
    "name": "Jég-Kagyló Juli",
    "title": "A Zúzmara-Teknős",
    "lore": "Páncélja keményebb a gyémántnál, és ha épp nem feszíti szét a hideg, mindig hátrafelé araszolva menekül. Miközben bezárkózik, csak a szeme villan ki a résből, hogy lássa, elment-e már a zavaró alak.",
    "favoriteDrink": "Jégkásás Fröccs"
  },
  "jegcsap_jeno": {
    "name": "Zúzmara-Osztriga Zsiga",
    "title": "A Tüskés Jégpáncél",
    "lore": "Még egy komoly bombázás sem tudná kinyitni a jól lezárt téli páncélját — csak akkor nyitja ki önként, ha támadni készül. Belsejéről szinte semmit sem tudni, hiszen még a barátai sem látták rendesen.",
    "favoriteDrink": "Fagyott Pezsgő"
  },
  "lidérc_lacika": {
    "name": "Fuvallat-Szellem Laci",
    "title": "A Lebegő Köd",
    "lore": "Olyan vékony és megfoghatatlan, mint a téli lélegzet — bárki bezárhatja a szobájába, a huzat úgyis kihozza a kulcslyukon. Különös tehetsége, hogy egy nagytestű alakot is pillanatok alatt térdre kényszerít egy jó ijesztéssel.",
    "favoriteDrink": "Éjszakai Kávépára"
  },
  "kísértet_kati": {
    "name": "Ködfantom Kati",
    "title": "A Hívatlan Kísértet",
    "lore": "Szeret sötétben osonni a gyanútlan járókelők mögött, és hirtelen megérinteni a vállukat — csak azért, hogy lássa, mekkorát ugranak. Egyetlen hideg érintése után egész nap nem bír felmelegedni a kezed.",
    "favoriteDrink": "Kísérteties Szóda"
  },
  "kobanyai_szopofantom": {
    "name": "Kőbányai Szopófantom",
    "title": "A Városi Legendák Árnyéka",
    "lore": "Ha éjjel hirtelen tíz fokkal hidegebb lesz a lépcsőházban, és kinevet valaki a saját árnyékodból, ő jár arra. A legendák szerint elszívja a környék összes melegségét, hogy aztán biciklicsengővel jelezze az érkezését.",
    "favoriteDrink": "Kőbányai Árnyék-Elixír"
  },
  "kekes_ko": {
    "name": "Kékes Kő-Kígyó",
    "title": "A Szikla-Alagút Ura",
    "lore": "A föld mélyében meglepően gyorsan, nyolcvan kilométer per órával is halad, hatalmas alagutakat hagyva maga után. Egykori hegyi járatokban úgy hallani a morgását, mintha belülről remegne a hegy.",
    "favoriteDrink": "Forrásvíz & Bazaltpor"
  },
  "postas_palko": {
    "name": "Bólogató Postás Palkó",
    "title": "Az Álom-Kézbesítő",
    "lore": "Ha éjjel viszket az orrod, azt mondják, ő járt a közelben, hogy kifürkéssze, mit álmodtál. A rossz álmokat állítólag még ő is gyomorrontással bírja — szerinte csak a vidám, könnyed történetek ízlenek jól.",
    "favoriteDrink": "Állott Postakávé"
  },
  "hivatal_hub": {
    "name": "Hipnotizőr Hivatalnok",
    "title": "A Végtelen Sorbanállás",
    "lore": "Bárhová megy, egy fényes kis ingát lóbál az övében, és ha sikerül három másodpercre elkapnia a tekinteted, azonnal álomba merülsz előtte. Vigyázz, mert állítólag egyszer gyerekeket is elcsábított egy unalmas hivatalba.",
    "favoriteDrink": "Erős Pecsét-Tea"
  },
  "siofok_szilvi": {
    "name": "Siófoki Fröccs-Rák",
    "title": "A Stég-Ollós",
    "lore": "Ha nagy veszélybe kerül, bátran megválik az egyik kedves eszközétől, hogy kereket oldjon — és egy hét múlva már újat szerez helyette. Belső biztonságát két hatalmas fogója garantálja, amellyel minden csibészt elkerget.",
    "favoriteDrink": "Siófoki Szóda-Fröccs"
  },
  "balaton_bela": {
    "name": "Balatoni Olló-Bajnok",
    "title": "A Nagy Csípő-Rák",
    "lore": "A nagyobbik karja állítólag tízezer lóerős szorításra képes, ám olyan esetlenül nehéz, hogy gyakran elveszíti tőle az egyensúlyát. Ha hadonászni kezd vele, még saját magát is oldalra húzza.",
    "favoriteDrink": "Hideg Balaton-Bora"
  },
  "potlo_peti": {
    "name": "Zárlatos Golyó Gabi",
    "title": "A Robbanó Villanygömb",
    "lore": "A legtöbb embert meglepi, milyen ártatlannak látszik — aztán a legkisebb lökésre is óriási dührohammal „felrobban”. Különösen erőművek és buszpályaudvarok környékén okoz rejtélyes áramkimaradásokat.",
    "favoriteDrink": "Pezsgős Energiaital"
  },
  "ejszakai_erwin": {
    "name": "Trafó-Bomba Ervin",
    "title": "A Fordított Túlterhelés",
    "lore": "Csordultig van feszültséggel, és ha unatkozik, kifejezetten keresi az alkalmat, hogy valahol csattanó kíséretében kitörjön belőle. A jellegzetes széles vigyora mindig pont a nagy kalamajka előtt jelenik meg.",
    "favoriteDrink": "Háromszoros Espresso-Sok"
  },
  "kozjegyzo_kálman": {
    "name": "Hat-Tojásos Iktatók",
    "title": "A Telepatikus Család",
    "lore": "E hat testvér annyira szorosan összetart, hogy ha egy eltéved közülük, a többiek azonnal megérzik és megállnak keresni. Telepatikus pontossággal mindig egyszerre jelennek meg a hivatalnál.",
    "favoriteDrink": "Sűrű Tojáslikőr"
  },
  "kekes_krisztal": {
    "name": "Pálma-Közjegyző Kristóf",
    "title": "A Háromfejű Hivatali Pálma",
    "lore": "Egyfajta „sétáló irodának” hívják: három különböző feje egymástól függetlenül gondolkodik és beszél egyszerre. Ha az egyik túlságosan elkalandozik, állítólag simán lepottyan — és új csapatot alapít.",
    "favoriteDrink": "Kókuszos Büro-Kávé"
  },
  "kerek_krisz": {
    "name": "Kátyú-Kölyök Kázmér",
    "title": "A Sisakos Magányos",
    "lore": "Minden egyes este keservesen sírdogál egy régi emlék után, ami miatt sosem veszi le a sisakját a fejéről. Ilyenkor még a legnagyobb viharban is hangosan visszhangzik a sírása az üres építkezésen.",
    "favoriteDrink": "Poros Csővíz"
  },
  "csepel_csoda": {
    "name": "Macskakő-Harcos Csaba",
    "title": "A Keménykoponya",
    "lore": "Miután leküzdötte a gyerekkori szomorúságát, megedződött és rettenthetetlen harcossá vált. Elhajított szerszáma bumerángként tér vissza a kezébe, miközben ügyesen elhajol minden támadás elől.",
    "favoriteDrink": "Erős Aszfalt-Kávé"
  },
  "kobanyai_karesz": {
    "name": "Kőbányai Rúgó-Karesz",
    "title": "A Rugalmas Pultbajnok",
    "lore": "Lábai szabadon összehúzódnak és megnyúlnak, mint egy rugó, ezért még kétszeres távolságból is eléri az ellenfelét. Nem számít, hogyan esik el: a végén mindig egyensúlyba kerül és visszarúg.",
    "favoriteDrink": "Hideg Kőbányai (0,5L)"
  },
  "bajnok_bela": {
    "name": "Bokszoló Béla",
    "title": "A Gyorsöklű Talponálló",
    "lore": "Ütései olyan gyorsan csavarodnak, hogy még a betonfalon is lassan átrágják magukat. Viszont nagyon figyel az órára: három percnyi erőfeszítés után mindig szünetet kér, mert muszáj fújnia egyet.",
    "favoriteDrink": "Tüske & Borsmenta"
  },
  "zsiros_zoli": {
    "name": "Zsírosnyakú Zoli",
    "title": "A Nagy Nyalintó",
    "lore": "Kétméteres nyelvével előbb alaposan körbenyal mindent maga körül, hogy megjegyezze a szagát és az ízét. Bárkit elkap vele, kellemetlen, zsíros érzés marad utána egész délután.",
    "favoriteDrink": "Fokhagymás Zsír-Lé"
  },
  "toltottcigis_toni": {
    "name": "Töltöttcigis Tóni",
    "title": "A Lebegő Füstgömb",
    "lore": "Hatalmas melegségben könnyen túltölti magát és nagyot puffanva kiüríti a készletét. Pöfékelő zsebeit mindenféle fűszerrel és olcsó vágottal tömi tele — ha közel mész, azonnal köhögni kezdesz.",
    "favoriteDrink": "Töltött Cigi & Kávé"
  },
  "pipafust_pali": {
    "name": "Ikercsikis Pipa-Pali",
    "title": "A Dupla Füst-Kémény",
    "lore": "Két különálló pipafej osztozik a készülékén: amíg az egyik mélyet szippant, a másik kifújja, így soha nem szűnik meg a sűrű dohányfelhő körülötte. Imádja a sötét, nyirkos pincehelyiségeket.",
    "favoriteDrink": "Erős Pipadohány & Fekete Tea"
  },
  "cement_cecil": {
    "name": "Cement-Orrszarvú Cecil",
    "title": "A Nyers Beton-Törő",
    "lore": "Erős, mint egy páncélautó, de az esze olyan lassú, hogy egyszerre csak egyetlen dologra képes gondolni. Ha egyszer rohanásba kezd, még saját maga sem tudja, miért indult el — csak az alvás állítja meg.",
    "favoriteDrink": "Beton-Szóda"
  },
  "nagykorut_nagyura": {
    "name": "Nagykörút Nagyura",
    "title": "A Beton-Kolosszus",
    "lore": "Miután végre két lábra állt, az IQ-ja is látványosan nőtt, így már a kilincset is el tudja fordítani. Vastag bőre szinte páncélként védi, még kétezer fokos hőségben is mosolyogva állja a sarat.",
    "favoriteDrink": "Sűrű Beton-Elixír"
  },
  "kiflis_kálmán": {
    "name": "Kiflis Gondoskodó Kálmán",
    "title": "A Szerencsetojás-Őrző",
    "lore": "Ritka, kedves lélek, aki mindenkivel boldogan megosztja az uzsonnáját és a szerencsetojását, ha valaki megfáradt. Azt mondják, elképesztő szerencse ér, ha egyszer egy asztalhoz ülhetsz vele.",
    "favoriteDrink": "Meleg Tej & Vajas Kifli"
  },
  "kolbasz_karcsi": {
    "name": "Inda-Gubanc Gergő",
    "title": "A Szotyibokor-Harcos",
    "lore": "Annyira sűrűn bele van gabalyodva a kék gubancrengetegébe, hogy még senki sem látta rendesen az arcát alatta. Ha kitépsz egy darabot, másnapra azonnal új nő vissza helyette.",
    "favoriteDrink": "Zöld Tea & Szotyi"
  },
  "beton_barna": {
    "name": "Erszényes Kőbánya-Őrző",
    "title": "A Nagytestű Védelmező",
    "lore": "Sosem engedi el messzire a kicsinyét: inkább három évig cipeli a hasára kötött erszényben, mint hogy baja essen. Ha fenyegetve érzi a családot, vakmerő elszántsággal veti rá magát még a nála nagyobbakra is.",
    "favoriteDrink": "Erős Húsleves & Szóda"
  },
  "stég_sanyi": {
    "name": "Stég-Csikóhal Sanyi",
    "title": "A Pici Fröccs-Lövő",
    "lore": "Veszély esetén villámgyorsan fekete tintafelhőt fúj a vízbe, hogy elterelje a figyelmet és eltűnjön a nád közt. Olyan pontosan céloz sugárral, hogy akár száz méterről is eltalálja a csészét.",
    "favoriteDrink": "Kisfröccs (1+1)"
  },
  "éji_harc": {
    "name": "Fröccs-Hippocampus Henrik",
    "title": "A Tüskés Vízharcos",
    "lore": "Ha valaki óvatlanul megérinti a hegyes kis tüskéit, azonnal bénító bizsergést érez, és még őszintén meg is bánja. A kölyöknevelés terhét mindig az apuka vállalja büszkén a stég alatt.",
    "favoriteDrink": "Nagyfröccs & Mentol"
  },
  "doboz_dani": {
    "name": "Arany-Kárász Dani",
    "title": "A Táncos Vízi Újonc",
    "lore": "Kecsesen, mint egy báli táncosnő suhan át a hullámokon, hatalmas uszonyait lebegtetve. Bár ártatlanul gyönyörű, mégis meglepően nagy erő lakozik benne — akár öt csomóval is szeli a vizet.",
    "favoriteDrink": "Könnyű Fehérfröccs"
  },
  "femgyujto_ferenc": {
    "name": "Nagy-Ponty Ferenc",
    "title": "A Folyó-Bajuszos",
    "lore": "Ősz idején egészen élénk színt ölt, és hatalmas lendülettel úszik felfelé a folyón, még a kisebb zúgókat is átugorva. Szarvával úgy fúrja át a kemény sziklát, mintha puha vajból lenne.",
    "favoriteDrink": "Tiszai Halászlé-Fröccs"
  },
  "szanko_szabi": {
    "name": "Balaton-Csillag Szabi",
    "title": "A Fénylő Vízi Csoda",
    "lore": "Amíg a középső kis piros lámpája pislákol, akárhányszor leszakad egy darabja, reggelre teljes egészében visszanő. Éjjel nagy csoportokban sorakoznak fel a parton, hogy együtt pislogjanak a csillagok felé.",
    "favoriteDrink": "Csillagfényes Szóda"
  },
  "teli_tamas": {
    "name": "Pecsétes Tengeri Csillag",
    "title": "A Kozmikus Büro-Víz",
    "lore": "A középpontjában rejtőző mag hét különböző színben villan fel attól függően, milyen üzenetet próbál elküldeni az éjszakai égbolt felé. A helyiek szerint igazából nem is ebből a kerületből származik.",
    "favoriteDrink": "Mágikus Büro-Fröccs"
  },
  "kockasfulu_kalman": {
    "name": "Kockásfülű Pantomim Kálmán",
    "title": "A Láthatatlan Fal Mestere",
    "lore": "Annyira meggyőzően mutogatja a láthatatlan falakat és dobozokat, hogy még a szakértők is nekikoccannak a levegőnek. Vigyázz, ha félbeszakítod az előadását, pofonokkal büntet a színpadon.",
    "favoriteDrink": "Eszpresszó & Túró Rudi"
  },
  "ejjelőr_edmond": {
    "name": "Kasza-Sáska Sándor",
    "title": "A Pengeszárnyú Vadász",
    "lore": "Ninja-sebességgel mozog, és annyira gyorsan ugrik egyik helyről a másikra, hogy úgy tűnik, mintha megszaporodott volna. Szinte lehetetlen nyomon követni, amikor a magas fűben suhan.",
    "favoriteDrink": "Zöld Alma-Fröccs"
  },
  "gellert_banya": {
    "name": "Gellérthegyi Jég-Banya",
    "title": "A Fagyos Jövendőmondó",
    "lore": "Különös, ritmikus ringással járja a lépcsőket, ami annyira ragadós, hogy aki sokáig nézi, önkéntelenül is táncolni kezd vele. A hangja furcsa, szinte emberi dallamokra hasonlít, de senki sem érti a szövegét.",
    "favoriteDrink": "Jeges Gyógytea & Citrom"
  },
  "repontos_robi": {
    "name": "REpont Villany-Robi",
    "title": "A Feszültségszkenner",
    "lore": "Szeret az erőművek és trafóházak közelében csatangolni, s ha nagy áramszünet tör ki, rögtön őt gyanúsítják a környéken. Egyetlen pillanat alatt feltölti a környék összes lemerült akkumulátorát.",
    "favoriteDrink": "Turbó Energiaital"
  },
  "bogracsos_bela": {
    "name": "Bográcsos Parázs-Béla",
    "title": "A Forró Üst Mestere",
    "lore": "A vulkánok helyett a forró pesti üstök mélyén született, és testhőmérséklete ezerkétszáz fokon izzik. Ha alaposan megfárad, egy lángoló gőzfürdőben regenerálódik, miközben a levegő is remeg körülötte.",
    "favoriteDrink": "Tűzforró Bogrács-Pálinka"
  },
  "susu_sarkany": {
    "name": "Szarvasbogár Süsü",
    "title": "A Nagy Csípőfogó",
    "lore": "Ha egyszer megragad valamit a hatalmas csípőfogójával, addig nem ereszti el, amíg ketté nem töri — még egy vastag fagerendát is simán elropogtat. Hideg estéken mélyre bújik a fák alá aludni.",
    "favoriteDrink": "Édes Mézes Szörp"
  },
  "matrai_farkasember": {
    "name": "Mátrai Bika-Farkasember",
    "title": "A Szilaj Vándorló",
    "lore": "Miután kiszemelt egy célpontot, teljes erővel rohamoz anélkül, hogy bármit észrevenne maga körül. Mindaddig meg sem áll, amíg valami kemény akadályba nem ütközik — utána azonnal kezdheti elölről.",
    "favoriteDrink": "Erős Mátrai Pálinka"
  },
  "kód_krisz": {
    "name": "Tócskesseg Krisz",
    "title": "A Reménytelen Fröccs-Hal",
    "lore": "A világ legtehetetlenebb és legnevetségesebb alakja: egész nap csak hasztalanul fröcsköl és ugrál a tócsában, mégis túlél minden szennyezett vizet. A régi mondás szerint ha egyszer átugrik egy hegyet, sárkány válik belőle.",
    "favoriteDrink": "Pocsolyavíz & Morzsa"
  },
  "balatoni_harcsaszorny": {
    "name": "Balatoni Harcsaszörny",
    "title": "A Tihanyi-Kút Ura",
    "lore": "Tócskesseg Krisz tomboló, legendás óriáskriptid-alakja: a krónikák szerint egész falvakat tarolt le haragjában. Ha egyszer elszabadul a Balatonon, egy teljes hónapig nem ül el a dühe.",
    "favoriteDrink": "Mélységi Tokaji-Fröccs"
  },
  "hanyistok": {
    "name": "Hanyistók",
    "title": "A Jégtavi Révész",
    "lore": "Szelíd és értelmes vízi lény, amely még az emberek nyelvét is megérti. Sajnos majdnem a kihalás szélére sodródott, pedig imádja hátán átvinni az utazókat a ködös tavakon, miközben lágyan énekel.",
    "favoriteDrink": "Forralt Fehérbor"
  },
  "parkolo_pista": {
    "name": "Kaméleon Parkolóőr Pista",
    "title": "Az Alakváltó",
    "lore": "Képes tökéletesen átalakulni bármilyen szembejövő alakmásává, egészen a legapróbb szokásáig. Vigyázz, ha elneveti magát átalakulás közben, elcsúszik a forma — és alvás közben egy kis kővé zsugorodik.",
    "favoriteDrink": "Bármi, Amit a Másik Iszik"
  },
  "pad_pali": {
    "name": "Pad-Róka Pali",
    "title": "Az Alkalmazkodó Keverék",
    "lore": "Rendkívül instabil természetű figura: pontosan olyan lesz, mint az a környezet, amelyben épp letelepszik. Ha vízpartra kerül, strandon köt ki; ha a vásárba, azonnal átveszi az ottani hangulatot.",
    "favoriteDrink": "Kevert Szörp & Kávé"
  },
  "matra_lido": {
    "name": "Balatoni Fröccs-Róka",
    "title": "A Hullám-Alak",
    "lore": "Testfelépítése szinte teljesen beleolvad a Balaton vizébe: ha beleereszkedik a hullámokba, percek alatt láthatatlanná válik a fürdőzők között. Ha észreveszi az eső közeledtét, nyugodtan várja a vihar kezdetét.",
    "favoriteDrink": "Hideg Rozéfröccs"
  },
  "metrogazda_milan": {
    "name": "Metrógazda Villám-Róka",
    "title": "A Szikra-Alak",
    "lore": "Ha igazán felbosszantják, minden szála égnek áll, mint a kisütött tűk, és akár tízezer voltos csapással szórja meg a közelieket. Mielőtt lesújtana, hangos, éles sistergés hallatszik.",
    "favoriteDrink": "Feszültséges Tonik"
  },
  "kurtoskalacsos_kelemen": {
    "name": "Kürtőskalácsos Parázs-Róka",
    "title": "A Parázs-Alak",
    "lore": "Belül különös belső lángot őriz, amely akár kilencszáz fokra is felmelegíti a közelében lévő levegőt. Amikor télen felbolyhosodik a sálja, csodálatosan levezeti a felesleges forróságot.",
    "favoriteDrink": "Fahéjas Forralt Bor"
  },
  "bevasarlokocsis_bandi": {
    "name": "Bevásárlókocsis Poligon Bandi",
    "title": "A Digitális Guruló",
    "lore": "Állítólag teljes egészében számítógépes kódból rakták össze, ezért képes szabadon kószálni a virtuális térben és a parkoló sorai közt. Még lélegeznie sem kell — egyszerűen csak fut a programja.",
    "favoriteDrink": "Nullkalóriás Energiaital"
  },
  "vasgyuro_vikt": {
    "name": "Kőcsiga Viktor",
    "title": "Az Ősi Kő-Teknős",
    "lore": "Ősi kőzetből élesztették fel modern technológiával, és egykori csigaháza ma is őrzi az ősi Pannon-tenger ízét. Amikor csúszni próbál, gyakran akad el a saját túlméretezett páncéljában.",
    "favoriteDrink": "Ősi Sós Szóda"
  },
  "fal_ferenc": {
    "name": "Ős-Ammonit Ferenc",
    "title": "A Tüskés Ős-Király",
    "lore": "Túl nehézre és nagyra nőtt a páncélja, ezért egykor éppen ez okozta a vesztét — egyszerűen nem tudott elég gyorsan táplálékhoz jutni. Ha egyszer megkapaszkodik a fogásával, szinte lehetetlen kiszabadulni.",
    "favoriteDrink": "Sós Pálinka-Fröccs"
  },
  "gepes_gergo": {
    "name": "Kőrák Gergő",
    "title": "A Páncélos Ős-Rák",
    "lore": "Háromszázmillió éves fosszíliából hozták vissza, és ha véletlenül hanyatt fordul, képtelen visszafordulni. Kétszer annyi esze van a rejtőzködéshez, mint gondolnád — a háta alatt világító szemekkel figyel.",
    "favoriteDrink": "Ásványvíz Kő-Korsóban"
  },
  "hordo_henrik": {
    "name": "Kaszapáncél Henrik",
    "title": "Az Ős-Vadász",
    "lore": "Vékony, áramvonalas alakja tökéletes az úszáshoz, és éles karmával pillanatok alatt elvágja az áldozatát. Néha még ma is összekeveri a szárazföldet a tengerparttal, és megpróbálja elásni magát a sóderrakásba.",
    "favoriteDrink": "Sötét Kő-Fröccs"
  },
  "rezfaszu_bagoly": {
    "name": "Rézfaszú Kő-Bagoly",
    "title": "Az Ősi Réz-Szárnyas",
    "lore": "Borostyánba zárt ősi maradványból kelt életre, és a dinoszauruszok korának ura volt az égbolton. Fűrészszerű szárnyai és harsány csattogása messziről elárulja, hogy újabb zsákmányt szúrt ki.",
    "favoriteDrink": "Ősi Rézüstös Pálinka"
  },
  "markolab": {
    "name": "Markoláb",
    "title": "A Nagyzabáló Óriás",
    "lore": "Négyszáz kilót kell megennie egyetlen nap alatt, különben nem bír elaludni — miután jóllakott, azonnal elnyúlik az út közepén. Még a gyomra is kibír bármit, akár a kissé penészes maradékot is gond nélkül megemészti.",
    "favoriteDrink": "Öt Liter Kakaó & 12 Lángos"
  },
  "vasorru_baba": {
    "name": "Vasorrú Jég-Bába",
    "title": "A Fagyos Legendás Madár",
    "lore": "Csak az eltévedt, átfagyott vándoroknak jelenik meg a hófödte hegyek közt. Szárnycsapásaival lehűti a környező levegő páráját, így amerre csak átrepül, azonnal sűrű havazás tör ki.",
    "favoriteDrink": "Jéghideg Unicum"
  },
  "griffmadar": {
    "name": "Villám-Griffmadár Gergely",
    "title": "A Viharos Legendás Madár",
    "lore": "Azt tartják róla, hogy a legmélyebb viharfelhőkben lakik, és ha egyszer lecsap, villámcsapások kísérik a röptét. Különösen veszélyes a nyári zivatarok idején, ilyenkor a szárnycsapásától is megremeg az ég.",
    "favoriteDrink": "Elektromos Szóda-Pálinka"
  },
  "ludverc": {
    "name": "Láng-Ludvérc",
    "title": "A Tüzes Legendás Madár",
    "lore": "Az egyik legcsodásabb legendás madár: ahol leszáll, még a legzordabb télben is azonnal kitavaszodik a vidék. Ha megsérül, állítólag egyszerűen megmártózik a forró láva-forrásban és újjászületik.",
    "favoriteDrink": "Tüzes Chili-Tokaji"
  },
  "gyik_gyuri": {
    "name": "Kiskriptid Gyuri",
    "title": "A Népmesei Bébi-Sárkány",
    "lore": "Sokáig puszta mítosznak hitték, mígnem egy halász véletlenül kimentette a ködös folyóból. Ahogy nő, folyamatosan levedli fényes pikkelyeit, és egyre félelmetesebb méretűre nyúlik.",
    "favoriteDrink": "Tiszta Forrásvíz"
  },
  "sarkany_saci": {
    "name": "Tavi Sárkány Saci",
    "title": "A Kristály-Kriptid",
    "lore": "A legendák szerint szinte misztikus erővel bír az időjárás felett: a testét övező fényes kristálygyöngyök segítségével képes tetszés szerint esőt vagy ragyogó napsütést idézni.",
    "favoriteDrink": "Holdfény-Elixír"
  },
  "csodaszarvas": {
    "name": "Csodaszarvas",
    "title": "Az Ősi Kriptid-Király",
    "lore": "Tekintélyes súlya ellenére tizenhat óra alatt képes körberepülni a fél Földet, hogy bajba jutott hajósokat mentsen ki a viharos vízből. Rendkívül értelmes, szelíd őrzője a magyar folklórnak.",
    "favoriteDrink": "6 Puttonyos Arany Aszú"
  },
  "blaha_csaszar": {
    "name": "Blaha Császár",
    "title": "A Legfőbb Főbürokrata",
    "lore": "Titkos laboratóriumi kísérletként hozták létre egy elfelejtett alagút mélyén, hogy a legtökéletesebb elme legyen — ám könyörtelen és kiszámíthatatlan szívvel született. Egyetlen gondolattal elintézi a világot.",
    "favoriteDrink": "Végtelen Pecsétes Aszú"
  },
  "foldalatti_mici": {
    "name": "Földalatti Mici",
    "title": "A 151. Titkos Legenda",
    "lore": "A millenniumi kisföldalatti elfelejtett vakvágányain lebegő, játékos és rejtélyes kriptid. A legenda szerint mind a 151 Csövimon ősi erejét hordozza, és bármilyen mozdulatot képes elsajátítani.",
    "favoriteDrink": "Sárga Vonalas Szörp"
  }
};
