// Restored Kanto abilities with Hungarian localization
export interface AbilityDef {
  id: string;
  name: string;
  description: string;
}

export const ABILITIES: Record<string, AbilityDef> = {
  "no-ability": {
    "id": "no-ability",
    "name": "No Ability",
    "description": "Does nothing."
  },
  "adaptability": {
    "id": "adaptability",
    "name": "Utcai Alkalmazkodás",
    "description": "A saját típusú támadások (STAB) 1,5× helyett 2×-es sebzést okoznak."
  },
  "aftermath": {
    "id": "aftermath",
    "name": "Visszacsapó Szikra",
    "description": "Ha érintéses támadás dönti ki, a támadó elveszti max HP-ja 25%-át."
  },
  "air-lock": {
    "id": "air-lock",
    "name": "Air Lock",
    "description": "While this Pokemon is active, the effects of weather conditions are disabled."
  },
  "analytic": {
    "id": "analytic",
    "name": "Megfontolt Elemzés",
    "description": "Ha utolsóként csap le a körben, a támadásai 1,3× erősebbek."
  },
  "anger-point": {
    "id": "anger-point",
    "name": "Kocsmai Düh",
    "description": "Kritikus találat elszenvedésekor a Támadás azonnal +6 szintre ugrik."
  },
  "angerpoint": {
    "id": "anger-point",
    "name": "Kocsmai Düh",
    "description": "Kritikus találat elszenvedésekor a Támadás azonnal +6 szintre ugrik."
  },
  "anticipation": {
    "id": "anticipation",
    "name": "Megérzés",
    "description": "Kiszúrja, ha az ellenfélnek szuperhatásos vagy együtéses KO skillje van."
  },
  "arena-trap": {
    "id": "arena-trap",
    "name": "Aluljáró Csapda",
    "description": "Megakadályozza a földön álló ellenfél elmenekülését."
  },
  "arenatrap": {
    "id": "arena-trap",
    "name": "Aluljáró Csapda",
    "description": "Megakadályozza a földön álló ellenfél elmenekülését."
  },
  "battle-armor": {
    "id": "battle-armor",
    "name": "Páncélmellény",
    "description": "Védve van a kritikus találatok ellen."
  },
  "battlearmor": {
    "id": "battle-armor",
    "name": "Páncélmellény",
    "description": "Védve van a kritikus találatok ellen."
  },
  "big-pecks": {
    "id": "big-pecks",
    "name": "Vastag Mellény",
    "description": "A Védelem nem csökkenthető ellenfél támadásokkal."
  },
  "bigpecks": {
    "id": "big-pecks",
    "name": "Vastag Mellény",
    "description": "A Védelem nem csökkenthető ellenfél támadásokkal."
  },
  "blaze": {
    "id": "blaze",
    "name": "Parázsló Láng",
    "description": "Ha HP ≤ 33%, a Csípős (Paprika) támadások 1,5× erősebbek."
  },
  "chlorophyll": {
    "id": "chlorophyll",
    "name": "Napsütéses Turbó",
    "description": "Napos időben a Sebesség megduplázódik (2×)."
  },
  "clear-body": {
    "id": "clear-body",
    "name": "Tiszta Test",
    "description": "Az ellenfél nem csökkentheti a harci stat szinteket."
  },
  "clearbody": {
    "id": "clear-body",
    "name": "Tiszta Test",
    "description": "Az ellenfél nem csökkentheti a harci stat szinteket."
  },
  "cloud-nine": {
    "id": "cloud-nine",
    "name": "Derült Fej",
    "description": "Semlegesíti a pályai időjárás hatásait."
  },
  "cloudnine": {
    "id": "cloud-nine",
    "name": "Derült Fej",
    "description": "Semlegesíti a pályai időjárás hatásait."
  },
  "color-change": {
    "id": "color-change",
    "name": "Color Change",
    "description": "This Pokemon's type changes to the type of a move it's hit by, unless it has the type."
  },
  "competitive": {
    "id": "competitive",
    "name": "Dacos Versenyszellem",
    "description": "Ha egy statja csökken, a Sp. Támadás +2 szinttel nő."
  },
  "compound-eyes": {
    "id": "compound-eyes",
    "name": "Sas-szemüveg",
    "description": "Minden támadás pontossága 1,3×-osára nő."
  },
  "compoundeyes": {
    "id": "compound-eyes",
    "name": "Sas-szemüveg",
    "description": "Minden támadás pontossága 1,3×-osára nő."
  },
  "cursed-body": {
    "id": "cursed-body",
    "name": "Elátkozott Aura",
    "description": "30% eséllyel 4 körre letiltja a támadó legutóbbi skilljét."
  },
  "cursedbody": {
    "id": "cursed-body",
    "name": "Elátkozott Aura",
    "description": "30% eséllyel 4 körre letiltja a támadó legutóbbi skilljét."
  },
  "cute-charm": {
    "id": "cute-charm",
    "name": "Bájos Tekintet",
    "description": "Érintéskor 30% eséllyel elvarázsolja a támadót."
  },
  "cutecharm": {
    "id": "cute-charm",
    "name": "Bájos Tekintet",
    "description": "Érintéskor 30% eséllyel elvarázsolja a támadót."
  },
  "damp": {
    "id": "damp",
    "name": "Vizes Zsebkendő",
    "description": "Megakadályozza az önmegsemmisítő robbanásokat."
  },
  "defiant": {
    "id": "defiant",
    "name": "Keményfejű",
    "description": "Ha egy statja csökken, a Támadás +2 szinttel nő."
  },
  "download": {
    "id": "download",
    "name": "Vonalkód Elemzés",
    "description": "Belépéskor az ellenfél gyengébb védelme alapján +1 Atk vagy +1 SpA."
  },
  "drizzle": {
    "id": "drizzle",
    "name": "Drizzle",
    "description": "On switch-in, this Pokemon summons Rain."
  },
  "drought": {
    "id": "drought",
    "name": "Hőségriadó",
    "description": "Belépéskor erős napsütést idéz elő (5 kör)."
  },
  "dry-skin": {
    "id": "dry-skin",
    "name": "Száraz Bőr",
    "description": "Fröccs támadás gyógyít (25%), de Paprika 1,25× sebez."
  },
  "dryskin": {
    "id": "dry-skin",
    "name": "Száraz Bőr",
    "description": "Fröccs támadás gyógyít (25%), de Paprika 1,25× sebez."
  },
  "early-bird": {
    "id": "early-bird",
    "name": "Korpáshajnal",
    "description": "Kétszer olyan gyorsan ébred fel alvásból."
  },
  "earlybird": {
    "id": "early-bird",
    "name": "Korpáshajnal",
    "description": "Kétszer olyan gyorsan ébred fel alvásból."
  },
  "effect-spore": {
    "id": "effect-spore",
    "name": "Penészspóra",
    "description": "Érintéskor 30% eséllyel mérgez, bénít vagy altat."
  },
  "effectspore": {
    "id": "effect-spore",
    "name": "Penészspóra",
    "description": "Érintéskor 30% eséllyel mérgez, bénít vagy altat."
  },
  "filter": {
    "id": "filter",
    "name": "Szűrős Pajzs",
    "description": "A szuperhatásos találatok 25%-kal kevesebbet sebeznek."
  },
  "flame-body": {
    "id": "flame-body",
    "name": "Forró Kabát",
    "description": "Érintéskor 30% eséllyel megégeti a támadót."
  },
  "flamebody": {
    "id": "flame-body",
    "name": "Forró Kabát",
    "description": "Érintéskor 30% eséllyel megégeti a támadót."
  },
  "flash-fire": {
    "id": "flash-fire",
    "name": "Tűzálló Láng",
    "description": "Immunis a Paprika támadásokra; ilyenkor saját Paprika skilljei 1,5× erősek."
  },
  "flashfire": {
    "id": "flash-fire",
    "name": "Tűzálló Láng",
    "description": "Immunis a Paprika támadásokra; ilyenkor saját Paprika skilljei 1,5× erősek."
  },
  "forecast": {
    "id": "forecast",
    "name": "Forecast",
    "description": "Castform's type changes to the current weather condition's type, except Sandstorm."
  },
  "forewarn": {
    "id": "forewarn",
    "name": "Előrelátás",
    "description": "Felfedi az ellenfél legerősebb támadását."
  },
  "friend-guard": {
    "id": "friend-guard",
    "name": "Haveri Fedezék",
    "description": "Csökkenti a csapattársak által elszenvedett sebzést."
  },
  "friendguard": {
    "id": "friend-guard",
    "name": "Haveri Fedezék",
    "description": "Csökkenti a csapattársak által elszenvedett sebzést."
  },
  "frisk": {
    "id": "frisk",
    "name": "Zsebkutatás",
    "description": "Megérzi az ellenfél felszerelését belépéskor."
  },
  "gluttony": {
    "id": "gluttony",
    "name": "Mohóság",
    "description": "Korábban fogyasztja el a bogyókat és italokat."
  },
  "guts": {
    "id": "guts",
    "name": "Utcai Kitartás",
    "description": "Státuszprobléma esetén a Támadás 1,5×-esére nő."
  },
  "harvest": {
    "id": "harvest",
    "name": "Utánpótlás",
    "description": "Napos időben visszaszerzi az elhasznált bogyót."
  },
  "healer": {
    "id": "healer",
    "name": "Gyógyír",
    "description": "Kör végén 30% eséllyel gyógyítja a csapattárs státuszát."
  },
  "huge-power": {
    "id": "huge-power",
    "name": "Huge Power",
    "description": "This Pokemon's Attack is doubled."
  },
  "hustle": {
    "id": "hustle",
    "name": "Kapodó Iram",
    "description": "Fizikai támadások 1,5× erősebbek, de pontosságuk 0,8×."
  },
  "hydration": {
    "id": "hydration",
    "name": "Fröccs-frissítés",
    "description": "Esőben minden kör végén eltűnik a státuszhiba."
  },
  "hyper-cutter": {
    "id": "hyper-cutter",
    "name": "Éles Karom",
    "description": "A Támadás nem csökkenthető ellenfél által."
  },
  "hypercutter": {
    "id": "hyper-cutter",
    "name": "Éles Karom",
    "description": "A Támadás nem csökkenthető ellenfél által."
  },
  "ice-body": {
    "id": "ice-body",
    "name": "Jégtömb",
    "description": "Hóviharban kör végén visszatölt 1/16 max HP-t."
  },
  "icebody": {
    "id": "ice-body",
    "name": "Jégtömb",
    "description": "Hóviharban kör végén visszatölt 1/16 max HP-t."
  },
  "illuminate": {
    "id": "illuminate",
    "name": "Neon Fény",
    "description": "Növeli a vad találkozások esélyét és a pontosságot."
  },
  "immunity": {
    "id": "immunity",
    "name": "Vasgyomor",
    "description": "Immunis a mérgezésre."
  },
  "imposter": {
    "id": "imposter",
    "name": "Hasonmás Trükk",
    "description": "Belépéskor lemásolja az ellenfél alakját és statjait."
  },
  "infiltrator": {
    "id": "infiltrator",
    "name": "Besurranó",
    "description": "Áttör az ellenfél pajzsain és fényfalain."
  },
  "inner-focus": {
    "id": "inner-focus",
    "name": "Összeszedettség",
    "description": "Nem tud meghátrálni (flinch) és immunis a Megfélemlítésre."
  },
  "innerfocus": {
    "id": "inner-focus",
    "name": "Összeszedettség",
    "description": "Nem tud meghátrálni (flinch) és immunis a Megfélemlítésre."
  },
  "insomnia": {
    "id": "insomnia",
    "name": "Alvászavar",
    "description": "Soha nem alszik el harc közben."
  },
  "intimidate": {
    "id": "intimidate",
    "name": "Rosszalló Tekintet",
    "description": "Belépéskor az ellenfél Támadása -1 szinttel csökken."
  },
  "iron-fist": {
    "id": "iron-fist",
    "name": "Vasközelű",
    "description": "Az ütés-alapú támadások 1,2× erősebbek."
  },
  "ironfist": {
    "id": "iron-fist",
    "name": "Vasközelű",
    "description": "Az ütés-alapú támadások 1,2× erősebbek."
  },
  "justified": {
    "id": "justified",
    "name": "Igazságérzet",
    "description": "Aluljáró találatkor a Támadás +1 szinttel nő."
  },
  "keen-eye": {
    "id": "keen-eye",
    "name": "Éles Szem",
    "description": "Nem csökkenthető a pontossága, átnéz a ködön."
  },
  "keeneye": {
    "id": "keen-eye",
    "name": "Éles Szem",
    "description": "Nem csökkenthető a pontossága, átnéz a ködön."
  },
  "leaf-guard": {
    "id": "leaf-guard",
    "name": "Levélpajzs",
    "description": "Napos időben immunis a státuszhibákra."
  },
  "leafguard": {
    "id": "leaf-guard",
    "name": "Levélpajzs",
    "description": "Napos időben immunis a státuszhibákra."
  },
  "levitate": {
    "id": "levitate",
    "name": "Lebegés",
    "description": "Immunis az Utcai (Aszfalt) támadásokra."
  },
  "lightning-rod": {
    "id": "lightning-rod",
    "name": "Villámhárító",
    "description": "Magához vonzza a Trafó skillt (0 sebzés, +1 SpA)."
  },
  "lightningrod": {
    "id": "lightning-rod",
    "name": "Villámhárító",
    "description": "Magához vonzza a Trafó skillt (0 sebzés, +1 SpA)."
  },
  "limber": {
    "id": "limber",
    "name": "Hajlékonyság",
    "description": "Immunis a bénulásra."
  },
  "liquid-ooze": {
    "id": "liquid-ooze",
    "name": "Savas Trutyi",
    "description": "Az életerő-szívó támadások a támadót sebzik helyette."
  },
  "liquidooze": {
    "id": "liquid-ooze",
    "name": "Savas Trutyi",
    "description": "Az életerő-szívó támadások a támadót sebzik helyette."
  },
  "magic-guard": {
    "id": "magic-guard",
    "name": "Mágikus Védelem",
    "description": "Csak közvetlen támadásból kap sebzést (recoil/méreg nem hat)."
  },
  "magicguard": {
    "id": "magic-guard",
    "name": "Mágikus Védelem",
    "description": "Csak közvetlen támadásból kap sebzést (recoil/méreg nem hat)."
  },
  "magma-armor": {
    "id": "magma-armor",
    "name": "Magma Armor",
    "description": "This Pokemon cannot be frozen. Gaining this Ability while frozen cures it."
  },
  "magnet-pull": {
    "id": "magnet-pull",
    "name": "Mágneshúzás",
    "description": "Megakadályozza a Fémes (Bádog) ellenfél menekülését."
  },
  "magnetpull": {
    "id": "magnet-pull",
    "name": "Mágneshúzás",
    "description": "Megakadályozza a Fémes (Bádog) ellenfél menekülését."
  },
  "marvel-scale": {
    "id": "marvel-scale",
    "name": "Pikkelypajzs",
    "description": "Státuszhiba esetén a Védelem 1,5×-esére nő."
  },
  "marvelscale": {
    "id": "marvel-scale",
    "name": "Pikkelypajzs",
    "description": "Státuszhiba esetén a Védelem 1,5×-esére nő."
  },
  "minus": {
    "id": "minus",
    "name": "Minus",
    "description": "If an active ally has this Ability or the Plus Ability, this Pokemon's Sp. Atk is 1.5×."
  },
  "mold-breaker": {
    "id": "mold-breaker",
    "name": "Szabálytörő",
    "description": "Figyelmen kívül hagyja az ellenfél védelmi képességeit."
  },
  "moldbreaker": {
    "id": "mold-breaker",
    "name": "Szabálytörő",
    "description": "Figyelmen kívül hagyja az ellenfél védelmi képességeit."
  },
  "moxie": {
    "id": "moxie",
    "name": "Magabiztosság",
    "description": "Minden KO után a Támadás +1 szinttel nő."
  },
  "multiscale": {
    "id": "multiscale",
    "name": "Többrétegű Páncél",
    "description": "Teljes HP-n fele sebzést szenved el (0,5×)."
  },
  "natural-cure": {
    "id": "natural-cure",
    "name": "Természetes Gyógyulás",
    "description": "Cserekor elmúlik minden státuszprobléma."
  },
  "naturalcure": {
    "id": "natural-cure",
    "name": "Természetes Gyógyulás",
    "description": "Cserekor elmúlik minden státuszprobléma."
  },
  "neutralizing-gas": {
    "id": "neutralizing-gas",
    "name": "Szaga Semlegesít",
    "description": "Kiiktatja az összes többi képesség hatását."
  },
  "neutralizinggas": {
    "id": "neutralizing-gas",
    "name": "Szaga Semlegesít",
    "description": "Kiiktatja az összes többi képesség hatását."
  },
  "no-guard": {
    "id": "no-guard",
    "name": "Nyílt Sisak",
    "description": "Minden támadás (mindkét félnek) biztosan betalál."
  },
  "noguard": {
    "id": "no-guard",
    "name": "Nyílt Sisak",
    "description": "Minden támadás (mindkét félnek) biztosan betalál."
  },
  "oblivious": {
    "id": "oblivious",
    "name": "Flegma",
    "description": "Immunis a bűbájra, cukkolásra és megfélemlítésre."
  },
  "overcoat": {
    "id": "overcoat",
    "name": "Esőkabát",
    "description": "Immunis az időjárás-sebzésre és a porokra."
  },
  "overgrow": {
    "id": "overgrow",
    "name": "Dús Burjánzás",
    "description": "Ha HP ≤ 33%, a Szotyis támadások 1,5× erősebbek."
  },
  "own-tempo": {
    "id": "own-tempo",
    "name": "Saját Tempó",
    "description": "Immunis a zavarodottságra és a megfélemlítésre."
  },
  "owntempo": {
    "id": "own-tempo",
    "name": "Saját Tempó",
    "description": "Immunis a zavarodottságra és a megfélemlítésre."
  },
  "pickup": {
    "id": "pickup",
    "name": "Kukázás",
    "description": "Harc után esélye van tárgyakat összeszedni."
  },
  "plus": {
    "id": "plus",
    "name": "Plus",
    "description": "If an active ally has this Ability or the Minus Ability, this Pokemon's Sp. Atk is 1.5×."
  },
  "poison-point": {
    "id": "poison-point",
    "name": "Mérgező Tüske",
    "description": "Érintéskor 30% eséllyel megmérgezi a támadót."
  },
  "poisonpoint": {
    "id": "poison-point",
    "name": "Mérgező Tüske",
    "description": "Érintéskor 30% eséllyel megmérgezi a támadót."
  },
  "poison-touch": {
    "id": "poison-touch",
    "name": "Dohányos Érintés",
    "description": "Saját érintéses támadásai 30% eséllyel mérgeznek."
  },
  "poisontouch": {
    "id": "poison-touch",
    "name": "Dohányos Érintés",
    "description": "Saját érintéses támadásai 30% eséllyel mérgeznek."
  },
  "pressure": {
    "id": "pressure",
    "name": "Tekintélynyomás",
    "description": "Az ellenfél támadásai 2 PP-t fogyasztanak."
  },
  "pure-power": {
    "id": "pure-power",
    "name": "Pure Power",
    "description": "This Pokemon's Attack is doubled."
  },
  "quick-feet": {
    "id": "quick-feet",
    "name": "Fürge Láb",
    "description": "Státuszhiba esetén a Sebesség 1,5×-esére nő."
  },
  "quickfeet": {
    "id": "quick-feet",
    "name": "Fürge Láb",
    "description": "Státuszhiba esetén a Sebesség 1,5×-esére nő."
  },
  "rain-dish": {
    "id": "rain-dish",
    "name": "Esővízgyűjtő",
    "description": "Esőben kör végén visszatölt 1/16 max HP-t."
  },
  "raindish": {
    "id": "rain-dish",
    "name": "Esővízgyűjtő",
    "description": "Esőben kör végén visszatölt 1/16 max HP-t."
  },
  "rattled": {
    "id": "rattled",
    "name": "Megriadás",
    "description": "Rágcsáló/Fantom/Aluljáró találatkor +1 Sebesség."
  },
  "reckless": {
    "id": "reckless",
    "name": "Megrögzött Vakmerőség",
    "description": "A visszarúgós (recoil) támadások 1,2× erősebbek."
  },
  "regenerator": {
    "id": "regenerator",
    "name": "Regeneráció",
    "description": "Cserekor visszatölti max HP-ja 33%-át."
  },
  "rivalry": {
    "id": "rivalry",
    "name": "Rivalizálás",
    "description": "Ugyanolyan típus/nem esetén +25% sebzés."
  },
  "rock-head": {
    "id": "rock-head",
    "name": "Betonfej",
    "description": "Nem kap visszarúgás (recoil) sebzést."
  },
  "rockhead": {
    "id": "rock-head",
    "name": "Betonfej",
    "description": "Nem kap visszarúgás (recoil) sebzést."
  },
  "rough-skin": {
    "id": "rough-skin",
    "name": "Rough Skin",
    "description": "Pokemon making contact with this Pokemon lose 1/8 of their max HP."
  },
  "run-away": {
    "id": "run-away",
    "name": "Futás!",
    "description": "Vad harcokból mindig sikeresen elmenekül."
  },
  "runaway": {
    "id": "run-away",
    "name": "Futás!",
    "description": "Vad harcokból mindig sikeresen elmenekül."
  },
  "sand-force": {
    "id": "sand-force",
    "name": "Porvihar Erő",
    "description": "Homokviharban a Tégla/Aszfalt/Bádog skill 1,3× erős."
  },
  "sandforce": {
    "id": "sand-force",
    "name": "Porvihar Erő",
    "description": "Homokviharban a Tégla/Aszfalt/Bádog skill 1,3× erős."
  },
  "sand-rush": {
    "id": "sand-rush",
    "name": "Homokroham",
    "description": "Homokviharban a Sebesség megduplázódik (2×)."
  },
  "sandrush": {
    "id": "sand-rush",
    "name": "Homokroham",
    "description": "Homokviharban a Sebesség megduplázódik (2×)."
  },
  "sand-stream": {
    "id": "sand-stream",
    "name": "Sand Stream",
    "description": "On switch-in, this Pokemon summons Sandstorm."
  },
  "sand-veil": {
    "id": "sand-veil",
    "name": "Porfüggöny",
    "description": "Homokviharban +20% kitérés."
  },
  "sandveil": {
    "id": "sand-veil",
    "name": "Porfüggöny",
    "description": "Homokviharban +20% kitérés."
  },
  "scrappy": {
    "id": "scrappy",
    "name": "Bátor Pofozkodás",
    "description": "Átlag és Kocsmai skilljei a Fantomokat is eltalálják!"
  },
  "serene-grace": {
    "id": "serene-grace",
    "name": "Áldott Szerencse",
    "description": "A támadások mellékhatási esélye megduplázódik (2×)."
  },
  "serenegrace": {
    "id": "serene-grace",
    "name": "Áldott Szerencse",
    "description": "A támadások mellékhatási esélye megduplázódik (2×)."
  },
  "shadow-tag": {
    "id": "shadow-tag",
    "name": "Shadow Tag",
    "description": "Prevents foes from choosing to switch unless they also have this Ability."
  },
  "shed-skin": {
    "id": "shed-skin",
    "name": "Vedlés",
    "description": "Kör végén 30% eséllyel meggyógyítja a státuszhibát."
  },
  "shedskin": {
    "id": "shed-skin",
    "name": "Vedlés",
    "description": "Kör végén 30% eséllyel meggyógyítja a státuszhibát."
  },
  "sheer-force": {
    "id": "sheer-force",
    "name": "Nyers Erő",
    "description": "Mellékhatás helyett a támadás 1,3× erősebb lesz!"
  },
  "sheerforce": {
    "id": "sheer-force",
    "name": "Nyers Erő",
    "description": "Mellékhatás helyett a támadás 1,3× erősebb lesz!"
  },
  "shell-armor": {
    "id": "shell-armor",
    "name": "Teknőspáncél",
    "description": "Immunis a kritikus találatokra."
  },
  "shellarmor": {
    "id": "shell-armor",
    "name": "Teknőspáncél",
    "description": "Immunis a kritikus találatokra."
  },
  "shield-dust": {
    "id": "shield-dust",
    "name": "Védőpor",
    "description": "Blokkolja az ellenfél támadásainak mellékhatásait."
  },
  "shielddust": {
    "id": "shield-dust",
    "name": "Védőpor",
    "description": "Blokkolja az ellenfél támadásainak mellékhatásait."
  },
  "skill-link": {
    "id": "skill-link",
    "name": "Sorozatlövő",
    "description": "A többszörösen találó támadások mindig max számmal csapnak le."
  },
  "skilllink": {
    "id": "skill-link",
    "name": "Sorozatlövő",
    "description": "A többszörösen találó támadások mindig max számmal csapnak le."
  },
  "sniper": {
    "id": "sniper",
    "name": "Mesterlövész",
    "description": "Kritikus találat 1,5× helyett 2,25× sebzést okoz."
  },
  "snow-cloak": {
    "id": "snow-cloak",
    "name": "Hólepel",
    "description": "Hóviharban +20% kitérés."
  },
  "snowcloak": {
    "id": "snow-cloak",
    "name": "Hólepel",
    "description": "Hóviharban +20% kitérés."
  },
  "solar-power": {
    "id": "solar-power",
    "name": "Napelem",
    "description": "Napos időben a Sp. Támadás 1,5×, de 1/8 HP-t veszít."
  },
  "solarpower": {
    "id": "solar-power",
    "name": "Napelem",
    "description": "Napos időben a Sp. Támadás 1,5×, de 1/8 HP-t veszít."
  },
  "soundproof": {
    "id": "soundproof",
    "name": "Füldugó",
    "description": "Immunis a hangalapú támadásokra."
  },
  "speed-boost": {
    "id": "speed-boost",
    "name": "Speed Boost",
    "description": "This Pokemon's Speed is raised 1 stage at the end of each full turn on the field."
  },
  "static": {
    "id": "static",
    "name": "Statikus Feszültség",
    "description": "Érintéskor 30% eséllyel megbénítja a támadót."
  },
  "steadfast": {
    "id": "steadfast",
    "name": "Állhatatosság",
    "description": "Meghátráláskor (flinch) a Sebesség +1 szinttel nő."
  },
  "stench": {
    "id": "stench",
    "name": "Sörszag",
    "description": "Támadásai 10% eséllyel meghátráltatják (flinch) az ellenfelet."
  },
  "sticky-hold": {
    "id": "sticky-hold",
    "name": "Ragaszkodó Markolat",
    "description": "Tárgyait nem lehet elvenni vagy kiütni."
  },
  "stickyhold": {
    "id": "sticky-hold",
    "name": "Ragaszkodó Markolat",
    "description": "Tárgyait nem lehet elvenni vagy kiütni."
  },
  "sturdy": {
    "id": "sturdy",
    "name": "Kőszilárd",
    "description": "Teljes HP-n egyetlen találat sem tudja 1 HP alá ütni!"
  },
  "suction-cups": {
    "id": "suction-cups",
    "name": "Suction Cups",
    "description": "This Pokemon cannot be forced to switch out by another Pokemon's attack or item."
  },
  "swarm": {
    "id": "swarm",
    "name": "Rajzás Ösztön",
    "description": "Ha HP ≤ 33%, a Rágcsáló támadások 1,5× erősebbek."
  },
  "swift-swim": {
    "id": "swift-swim",
    "name": "Gyorsúszó",
    "description": "Esőben a Sebesség megduplázódik (2×)."
  },
  "swiftswim": {
    "id": "swift-swim",
    "name": "Gyorsúszó",
    "description": "Esőben a Sebesség megduplázódik (2×)."
  },
  "synchronize": {
    "id": "synchronize",
    "name": "Szinkron",
    "description": "Égést, mérgezést vagy bénítást visszatükröz a támadóra."
  },
  "tangled-feet": {
    "id": "tangled-feet",
    "name": "Kóválygás",
    "description": "Zavarodottság esetén könnyebben kitér."
  },
  "tangledfeet": {
    "id": "tangled-feet",
    "name": "Kóválygás",
    "description": "Zavarodottság esetén könnyebben kitér."
  },
  "technician": {
    "id": "technician",
    "name": "Finomtechnika",
    "description": "A 60 vagy annál gyengébb támadások 1,5× erősebbek!"
  },
  "thick-fat": {
    "id": "thick-fat",
    "name": "Vastag Zsír",
    "description": "A Paprika és Fagyos támadások csak fele sebzést okoznak (0,5×)."
  },
  "thickfat": {
    "id": "thick-fat",
    "name": "Vastag Zsír",
    "description": "A Paprika és Fagyos támadások csak fele sebzést okoznak (0,5×)."
  },
  "tinted-lens": {
    "id": "tinted-lens",
    "name": "Színezett Lencse",
    "description": "A nem túl hatásos (½×) találatok dupla sebzést okoznak."
  },
  "tintedlens": {
    "id": "tinted-lens",
    "name": "Színezett Lencse",
    "description": "A nem túl hatásos (½×) találatok dupla sebzést okoznak."
  },
  "torrent": {
    "id": "torrent",
    "name": "Fröccs-áradat",
    "description": "Ha HP ≤ 33%, a Fröccsös támadások 1,5× erősebbek."
  },
  "trace": {
    "id": "trace",
    "name": "Másolás",
    "description": "Belépéskor lemásolja az ellenfél képességét."
  },
  "truant": {
    "id": "truant",
    "name": "Truant",
    "description": "This Pokemon skips every other turn instead of using a move."
  },
  "unaware": {
    "id": "unaware",
    "name": "Közönyös",
    "description": "Figyelmen kívül hagyja az ellenfél stat-szint módosításait."
  },
  "unburden": {
    "id": "unburden",
    "name": "Könnyítés",
    "description": "Ha elhasználja tárgyát, megduplázza a Sebességét."
  },
  "unnerve": {
    "id": "unnerve",
    "name": "Idegesítés",
    "description": "Megakadályozza, hogy az ellenfél bogyót fogyasszon."
  },
  "vital-spirit": {
    "id": "vital-spirit",
    "name": "Éber Lélek",
    "description": "Soha nem alszik el harc közben."
  },
  "vitalspirit": {
    "id": "vital-spirit",
    "name": "Éber Lélek",
    "description": "Soha nem alszik el harc közben."
  },
  "volt-absorb": {
    "id": "volt-absorb",
    "name": "Feszültség-nyelő",
    "description": "Trafó támadásnál sebzés helyett 25% HP-t gyógyít."
  },
  "voltabsorb": {
    "id": "volt-absorb",
    "name": "Feszültség-nyelő",
    "description": "Trafó támadásnál sebzés helyett 25% HP-t gyógyít."
  },
  "water-absorb": {
    "id": "water-absorb",
    "name": "Víznyelő",
    "description": "Fröccs támadásnál sebzés helyett 25% HP-t gyógyít."
  },
  "waterabsorb": {
    "id": "water-absorb",
    "name": "Víznyelő",
    "description": "Fröccs támadásnál sebzés helyett 25% HP-t gyógyít."
  },
  "water-veil": {
    "id": "water-veil",
    "name": "Vízhártya",
    "description": "Immunis a megégésre."
  },
  "waterveil": {
    "id": "water-veil",
    "name": "Vízhártya",
    "description": "Immunis a megégésre."
  },
  "weak-armor": {
    "id": "weak-armor",
    "name": "Törékeny Páncél",
    "description": "Fizikai találatnál -1 Def, +2 Sebesség."
  },
  "weakarmor": {
    "id": "weak-armor",
    "name": "Törékeny Páncél",
    "description": "Fizikai találatnál -1 Def, +2 Sebesség."
  },
  "white-smoke": {
    "id": "white-smoke",
    "name": "White Smoke",
    "description": "Prevents other Pokemon from lowering this Pokemon's stat stages."
  },
  "wonder-guard": {
    "id": "wonder-guard",
    "name": "Wonder Guard",
    "description": "This Pokemon can only be damaged by supereffective moves and indirect damage."
  },
  "wonder-skin": {
    "id": "wonder-skin",
    "name": "Csodabőr",
    "description": "Az ellenfél státusz-skilljeinek pontossága max 50%."
  },
  "wonderskin": {
    "id": "wonder-skin",
    "name": "Csodabőr",
    "description": "Az ellenfél státusz-skilljeinek pontossága max 50%."
  },
  "mountaineer": {
    "id": "mountaineer",
    "name": "Mountaineer",
    "description": "On switch-in, this Pokemon avoids all Rock-type attacks and Stealth Rock."
  },
  "rebound": {
    "id": "rebound",
    "name": "Rebound",
    "description": "On switch-in, blocks certain status moves and bounces them back to the user."
  },
  "persistent": {
    "id": "persistent",
    "name": "Persistent",
    "description": "When used, Gravity/Heal Block/Safeguard/Tailwind/Room effects last 2 more turns."
  }
};

export function getAbility(id?: string): AbilityDef | undefined {
  if (!id) return undefined;
  const key = id.toLowerCase().replace(/\s+/g, '-');
  return ABILITIES[id] || ABILITIES[key] || ABILITIES[id.toLowerCase().replace(/[^a-z0-9]/g, '')];
}
