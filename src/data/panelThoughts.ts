import { ZoneId } from '../types/game';

export type PanelThoughtTopic =
  | 'lockedElevator'
  | 'callingElevator'
  | 'barricade'
  | 'bike'
  | 'door18'
  | 'door13'
  | 'door9'
  | 'noticeBoardF4'
  | 'noticeBoardF3'
  | 'noticeBoardF2'
  | 'noticeBoardLobby'
  | 'radiatorF4'
  | 'radiatorF3'
  | 'radiatorF2'
  | 'f4ArtAndHose'
  | 'f4Electrical'
  | 'f3Window'
  | 'f3Utility'
  | 'f3FireHose'
  | 'f2Clutter'
  | 'f2Utility'
  | 'mailboxesLobby'
  | 'thermosLobby'
  | 'trashLobby'
  // Panelház előtti tér (panel_courtyard)
  | 'courtyardBikeRack'
  | 'courtyardMailboxes'
  | 'courtyardCartBike'
  | 'courtyardBlueBin'
  | 'courtyardNoticeBoard'
  | 'courtyardBench'
  | 'courtyardIntercom'
  | 'courtyardElectricBox'
  | 'courtyardPlanter'
  | 'courtyardDumpster'
  | 'courtyardLockedCabinet'
  | 'courtyardPoster'
  | 'courtyardLeftCorner'
  | 'courtyardRightFence'
  | 'courtyardCone'
  // Szemetes- és értéktároló (panel_storage)
  | 'storageTiresAndBike'
  | 'storageRecycling'
  | 'storageAshtray'
  | 'storageCabinet'
  | 'storagePoster'
  | 'storageGraffiti'
  // Pincei zugkocsma belső tér (panel_zugkocsma)
  | 'zugkocsmaStairs'
  | 'zugkocsmaJukebox'
  | 'zugkocsmaTattooTable'
  | 'zugkocsmaPunkTable'
  | 'zugkocsmaBrawlerTable'
  | 'zugkocsmaBartender'
  | 'zugkocsmaPosters'
  // Lakótelepi parkoló (panel_parking)
  | 'parkingGarages'
  | 'parkingLada'
  | 'parkingSign'
  | 'parkingGolf'
  | 'parkingVan'
  | 'parkingTrafikFacade'
  | 'parkingCourtyardFence'
  // Garázssor (panel_garages)
  | 'garagesOpen4'
  | 'garagesClosed4'
  | 'trafikClosed'
  | 'trafikLunch'
  | 'garagesOilPuddle'
  | 'garagesJunk'
  // Játszótér (panel_playground)
  | 'playgroundSeesaw'
  | 'playgroundClimber'
  | 'playgroundSandpit'
  | 'playgroundSwing'
  | 'playgroundBench'
  | 'playgroundBin'
  | 'playgroundBushes'
  // Trafik belső tér (panel_trafik)
  | 'trafikRegister'
  | 'trafikLottery'
  | 'trafikLighters'
  | 'trafikShelves'
  | 'trafikFridge'
  // Nagyobb külterek (blaha, kobanya, hortobagy, matra_balaton)
  | 'blahaShops'
  | 'blahaShelter'
  | 'blahaFences'
  | 'kobanyaBarrels'
  | 'kobanyaPubWall'
  | 'kobanyaRailings'
  | 'hortobagyCart'
  | 'hortobagyWell'
  | 'hortobagyFence'
  | 'matraRocks'
  | 'matraWaterEdge';

export interface PanelSecretReward {
  flagId: string;
  forint?: number;
  itemId?: string;
  count?: number;
  foundText: string;
}

export interface SecretSpotDef {
  zoneId: ZoneId;
  topic: PanelThoughtTopic;
  x: number;
  y: number;
  /** Subtle offset within the tile (in % of cell size) to land directly on the prop detail. */
  offsetX?: number;
  offsetY?: number;
}

export const PANEL_SECRET_REWARDS: Partial<Record<PanelThoughtTopic, PanelSecretReward>> = {
  courtyardCartBike: {
    flagId: 'secret_courtyard_cart',
    forint: 150,
    itemId: 'apropenz',
    count: 1,
    foundText:
      '„A bevásárlókocsi zárjában egy százas, mellette meg három ép visszaváltós flakon lapult! (+150 Ft, +1 Aprópénz)”'
  },
  courtyardDumpster: {
    flagId: 'secret_courtyard_tv',
    forint: 200,
    itemId: 'toltott_cigi',
    count: 1,
    foundText:
      '„A kidobott Orion tévé hátuljára ragasztva találtál egy vésztartalék 200-ast és egy gyűrött szál cigit!”'
  },
  storageRecycling: {
    flagId: 'secret_storage_recycle',
    forint: 250,
    foundText:
      '„A szelektív zsák alján öt horpadásmentes doboz csörgött — tiszta RePont-haszon! (+250 Ft)”'
  },
  parkingLada: {
    flagId: 'secret_parking_lada',
    itemId: 'apropenz',
    count: 2,
    foundText:
      '„A Lada ablaktörlője alatti ‚Parkolj rendesen!’ cetli mögött valaki két marék aprót felejtett! (+2 Aprópénz)”'
  },
  parkingVan: {
    flagId: 'secret_parking_van',
    itemId: 'langos',
    count: 1,
    foundText:
      '„A fehér furgon lökhárítóján egy fóliázott, még langyos sajtos-tejfölös lángos pihent. Biztos nem csapda! (+1 Lángos)”'
  },
  garagesOpen4: {
    flagId: 'secret_garages_open4',
    forint: 250,
    itemId: 'toltott_cigi',
    count: 1,
    foundText:
      '„A nyitott 4-es garázs polcán egy régi szerszámosláda mellett 250 Ft-ot és egy gyűrött cigit találtál!”'
  },
  playgroundSandpit: {
    flagId: 'secret_playground_sand',
    forint: 200,
    itemId: 'apropenz',
    count: 1,
    foundText:
      '„A leeresztett strandlabda mögött a homokban megcsillant pár elveszett érme! (+200 Ft, +1 Aprópénz)”'
  },
  playgroundBench: {
    flagId: 'secret_playground_bench',
    itemId: 'koccintos',
    count: 1,
    foundText:
      '„A pad alatt egy még hideg, bontatlan Kőbányai & Koccintós szett bujkált. A lakótelep istenei kegyesek!”'
  },
  trafikLottery: {
    flagId: 'secret_trafik_scratch',
    forint: 300,
    foundText:
      '„A sorsjegyállvány alatti résben egy félkész nyerő szelvényt találtál — Pityu röhögve kifizette! (+300 Ft)”'
  },
  kobanyaBarrels: {
    flagId: 'secret_kobanya_barrel',
    itemId: 'futyulos',
    count: 1,
    foundText:
      '„A rozsdás hordók mögött egy bontatlan Fütyülős Mézes Barack rejtőzött! Micsoda kőbányai lelet!”'
  },
  hortobagyCart: {
    flagId: 'secret_hortobagy_cart',
    itemId: 'piros_arany',
    count: 1,
    foundText:
      '„A szekér bakján egy vadonatúj Piros Arany tubus hevert — igazi pusztai elsősegély!”'
  },
  matraWaterEdge: {
    flagId: 'secret_matra_cove',
    forint: 400,
    itemId: 'unicum',
    count: 1,
    foundText:
      '„A nádas szélén egy vízhatlan zacskóban egy kerek Unicumot és 400 Ft-ot sodort partra a Balaton!”'
  }
};

/** Exact positions for subtle twinkling glints hinting at unclaimed hidden stashes. */
export const SECRET_SPOT_COORDS: SecretSpotDef[] = [
  { zoneId: 'panel_courtyard', topic: 'courtyardCartBike', x: 6, y: 7, offsetX: 15, offsetY: -10 },
  { zoneId: 'panel_courtyard', topic: 'courtyardDumpster', x: 19, y: 7, offsetX: 10, offsetY: -18 },
  { zoneId: 'panel_storage', topic: 'storageRecycling', x: 16, y: 7, offsetX: 10, offsetY: -14 },
  { zoneId: 'panel_parking', topic: 'parkingLada', x: 11, y: 7, offsetX: 8, offsetY: -22 },
  { zoneId: 'panel_parking', topic: 'parkingVan', x: 18, y: 7, offsetX: -4, offsetY: -12 },
  { zoneId: 'panel_garages', topic: 'garagesOpen4', x: 12, y: 7, offsetX: -6, offsetY: -10 },
  { zoneId: 'panel_playground', topic: 'playgroundSandpit', x: 11, y: 7, offsetX: 28, offsetY: 16 },
  { zoneId: 'panel_playground', topic: 'playgroundBench', x: 17, y: 7, offsetX: 12, offsetY: 18 },
  { zoneId: 'panel_trafik', topic: 'trafikLottery', x: 6, y: 6, offsetX: 18, offsetY: -22 },
  { zoneId: 'kobanya', topic: 'kobanyaBarrels', x: 1, y: 9, offsetX: 0, offsetY: -8 },
  { zoneId: 'hortobagy', topic: 'hortobagyCart', x: 5, y: 3, offsetX: 8, offsetY: -10 },
  { zoneId: 'matra_balaton', topic: 'matraWaterEdge', x: 11, y: 6, offsetX: -6, offsetY: 6 }
];

export const PANEL_THOUGHT_LINES: Record<PanelThoughtTopic, string[]> = {
  lockedElevator: [
    '„Tipikus panel-lift… 1978 óta ‚ideiglenesen üzemen kívül’.”',
    '„Hiába nyomogatom, mintha ettől nem Pistánál lenne a kulcs…”',
    '„A közös képviselő biztos azt mondja: ‚jövő héten jön a liftes’.”',
    '„Ez a gomb csak dekoráció, mint a postaládán a névtábla.”',
    '„Ha háromszor gyorsan megnyomom, attól még a másodikon marad.”',
    '„Bezzeg a közös költséget minden hónapban pontosan kérik…”'
  ],
  callingElevator: [
    '„Kattog, nyikorog, de jön… mint a havi rezsiszámla.”',
    '„Még mindig gyorsabb, mint a szagokat szívni a lépcsőházban.”',
    '„Csak ne pont két emelet között akadjon el ma este…”',
    '„Olyan hangja van, mintha egy Trabantot húznának fel drótkötélen.”'
  ],
  barricade: [
    '„‚Műszaki okokból lezárva’ — ja, meg három mázsa lommal.”',
    '„Ezek a deszkák többet bírnak, mint a hangszigetelés a negyediken.”',
    '„Tűzvédelmi menekülőútvonal: magyarosan bedeszkázva 2017 óta.”',
    '„A sárga-fekete szalagtól olyan biztonságos, mint egy uniós tábla az üres telken.”'
  ],
  bike: [
    '„Ez a Csepel bicikli még a rendszerváltást is itt látta.”',
    '„Lánccal van kikötve, pedig a kereke már 2012-ben defektet kapott.”',
    '„Minden panelházban van legalább egy ‚majd megjavítom tavasszal’ bringa.”'
  ],

  // 4. emelet (18-as ajtó és propok)
  door18: [
    '„18-as lakás: Kati néni biztos a kukucskálón keresztül figyel most is…”',
    '„A 12 centis vasbetonon át tisztán hallani, ahogy megint a rezsiről vitatkozik a tévével.”',
    '„Ide inkább nem kopogok — két órán át mesélné, hogy 1983-ban mennyivel jobb volt a házmester.”',
    '„Elvileg külön lakás, gyakorlatilag minden reggel együtt kávézom az ő vízforralójával.”'
  ],
  noticeBoardF4: [
    '„‚Panelprogram indul!’ — alatta halvány ceruzával: ‚2009 óta ígérik’.”',
    '„‚Kérjük a negyediken ne fúrjanak vasárnap reggel 6-kor!’ — ja, mert szombat 6 az művészet.”',
    '„A közös költség 18%-kal emelkedett. Ellenszavazat: 112. Mégis elfogadva.”',
    '„‚A liftbe senki ne pisáljon!’ — a papír alatt már gyanúsan hullámosodik a fal.”'
  ],
  radiatorF4: [
    '„Áprilisban 35 fok van a lakásban, decemberben meg egyezkedem a pingvinekkel.”',
    '„A távfűtés csodája: forró a cső a fal mellett, de a sarokban penészedik a tapéta.”',
    '„Éjjel 3-kor úgy kattog, mintha a pártbizottság morzézna át rajta.”'
  ],
  f4ArtAndHose: [
    '„Ez a festmény és a műanyag virág a ‚szocialista wellness’ csúcsa.”',
    '„A tűzcsapszekrényben nincs tömlő, csak két számla, egy hamutartó és egy üres Kőbányai.”',
    '„A locsolatlan futónövény is csak a falból áradó párából él 1994 óta.”'
  ],
  f4Electrical: [
    '„Biztosítékszekrény: ha kinyitom, valószínűleg az egész kerületben elmegy a net.”',
    '„Minden kábel fehérre van festve hat réteg meszeléssel, ‚biztonsági okokból’.”'
  ],

  // 3. emelet (13-as ajtó és propok)
  door13: [
    '„13-as lakás: itt lakik a szomszéd, aki csak vasárnap délután ütvefúrja a tartófalat.”',
    '„Ha szellőztetnek, az egész lépcsőház rántott máj- és kelkáposztafőzelék-szagban úszik.”',
    '„A 13-as számtábla ferdén áll — pont úgy, mint a mennyezet a fürdőszobában.”',
    '„Kopognék, de múltkor is én voltam a hibás, mert ‚hangosan léptem a papucsomban’.”'
  ],
  noticeBoardF3: [
    '„‚KI LOPTA EL A VILLANYKÖRTÉT A HARMADIKRÓL?!’ — és négy felkiáltójel piros filccel.”',
    '„‚Aki a konyhai ablakból dobálja ki a csikket, szégyellje magát!’ (Mindenki tudja, ki az.)”',
    '„Egy megsárgult cetli: ‚Eladó 1988-as Lada alkatrészek, érdeklődni este 6 után a 13-asban’.”',
    '„‚Kérjük a biciklit ne a folyosóra láncolják!’ — aláírás nélkül, tehát hivatalos.”'
  ],
  radiatorF3: [
    '„Tizennégy réteg olajfesték tartja össze ezt az öntöttvas csodát.”',
    '„Nincs rajta tekerő, mert 2003-ban letörték — azóta vagy szauna, vagy Szibéria.”',
    '„Ha itt kopogtatsz, az egész házban visszhangzik, és rögtön csapkodják a csövet.”'
  ],
  f3Window: [
    '„A híres lépcsőházi drótüveg ablak: sem nem záródik, sem nem szigetel 1986 óta.”',
    '„A repedés olyan művészi, hogy akár műemlékké is nyilváníthatnák.”',
    '„Télen befúj rajta a hó, nyáron meg 58 fokos üvegházzá változtatja a fordulót.”'
  ],
  f3Utility: [
    '„‚Érintésvédelmi felülvizsgálat: 1998.’ — na, majd holnap biztos jönnek.”',
    '„Kézzel írt matrica a szekrényen: ‚NE NYÚLJ HOZZÁ, MÉG MŰKÖDIK’.”'
  ],
  f3FireHose: [
    '„A partvist a takarítónő hagyta itt két hete. Elvileg havonta kétszer ‚felmos’.”',
    '„Tűzcsapszekrény üveglapja ragasztószalaggal ‚megerősítve’ — nyugodtan alhatunk.”',
    '„Legalább a tűzvédelmi ábra színes; ennyi dizájn jutott erre az emeletre.”'
  ],

  // 2. emelet (9-es ajtó és propok)
  door9: [
    '„9-es lakás: reggeltől estig dübörög a retro sláger és a híradó a vékony panelon át.”',
    '„Fokhagymás lecsó illata szűrődik ki… meg az örökös ‚én nem írom alá!’ kiabálás.”',
    '„Két éve ‚felújítanak’ — néha csend van, de csak amíg a vésőgép kihűl.”',
    '„Ő az, aki minden lakógyűlésen megkérdezi: ‚és mire megy el a sok pénz?!’, aztán elmegy.”'
  ],
  noticeBoardF2: [
    '„‚A lefelé vezető lépcső műszaki okokból lezárva.’ — vagyis elfogyott a pénz a felújításra.”',
    '„‚Rendkívüli hozzájárulás a tetőszigetelésre!’ — pedig itt a másodikon maximum a szomszéd áztat el.”',
    '„Egy letépett telefonszámos hirdetés: ‚Olcsón vállalok ablakcserét (számla nélkül)’.”',
    '„‚Eltűnt egy szürke cirmos macska’ — a képen igazából egy nagyon mérges mosómedve van.”'
  ],
  radiatorF2: [
    '„Januárban is olyan hideg, mint a közös képviselő tekintete.”',
    '„Csak azért nem fagy meg a cső, mert a felettünk lakó naponta háromszor forrón zuhanyzik.”',
    '„Elvileg fűtéskorszerűsített: most már digitális mérő mutatja, hogy nullán van, mégis fizetsz.”'
  ],
  f2Clutter: [
    '„‚Csak a lomtalanításig rakom ki, két napra!’ — a doboz sarkán 2021-es dátum virít.”',
    '„Egy igazi magyar panelfolyosó nem lehet üres: egy rekesz és egy doboz alapkövetelmény.”',
    '„Két száraz növény, egy ismeretlen festmény és a bűntudat nélküli közterület-foglalás.”'
  ],
  f2Utility: [
    '„Sárga villámmatrica és egy laza fedél: ha hozzáérsz, ingyen dauerolás jár.”',
    '„A szemétledobót már 2005-ben befalazták, a csótányok azóta csak emlékezetből járnak vissza.”'
  ],

  // Földszint
  noticeBoardLobby: [
    '„A földszinti faliújság fele elázott reklámújság, másik fele tartozási lista.”',
    '„‚A kaput kérjük becsukni!’ — miközben az ajtóbehúzó hat éve lóg a levegőben.”',
    '„‚Jövő héten gázóra-leolvasás 8:00 és 17:00 között.’ — vagyis vedd ki a szabadságod!”'
  ],
  mailboxesLobby: [
    '„Háromszáz postaláda, egyiken sincs rendes zár, mindegyikből sárga csekk lóg ki.”',
    '„A ‚NEM KÉREK REKLÁMÚJSÁGOT!’ matrica láthatóan csak kihívás a szórólaposoknak.”',
    '„A 17-es fiók ajtaja két csavarral lóg — de a gázszámla valahogy mindig betalál.”'
  ],
  thermosLobby: [
    '„Valaki itt hagyott egy meleg teával teli termoszt… az életmentő csoda a lépcsőházban.”',
    '„Csipkebogyó, három kanál cukor és pesti túlélőösztön.”'
  ],
  trashLobby: [
    '„Tömve van szórólappal, pedig tíz perce ürítették ki.”',
    '„Minden panelház természetes ökoszisztémája: faliújság → postaláda → szórólapos kuka.”'
  ],

  // === PANELHÁZ ELŐTTI TÉR (panel_courtyard) ===
  courtyardBikeRack: [
    '„Négyes biciklitároló — nulla bicikli, mert mindenki a kádba zárja a bringát éjszakára.”',
    '„A bal szélső ívre egyszer ráakasztottak egy lakatot. A bicikli eltűnt, a lakat műemlék lett.”',
    '„Teljesen üres… még a galambok is kinézték, hogy ide nem érdemes szarni.”'
  ],
  courtyardMailboxes: [
    '„Kültéri zöld postaládák! Az alsó sorból kikandikál egy 2019-es pizzakupon.”',
    '„‚NEM KÉREK REKLÁMOT’ felirat alá valaki ráírta: ‚de ingyen sört igen’.”',
    '„A rozsda már jobban összefogja, mint a ház közösségét a lakógyűlés.”'
  ],
  courtyardCartBike: [
    '„Márkás hipermarket bevásárlókocsi — hivatalosan csak ‚kölcsönvéve’ három utcával arrébból.”',
    '„Kőkemény magyar logisztika: egy üres kocsi, húsz flakon és egy lapos kerekű Csepel bringa.”',
    '„A kocsi egyik kereke ugyanúgy rángat, mint a lakógyűlésen Józsi bácsi szemhéja.”'
  ],
  courtyardBlueBin: [
    '„Szelektív papírgyűjtő kék kuka. A tetején természetesen egy félig megevett gyros és műanyag doboz.”',
    '„Mindenki itt teszi le a kartondobozt — összehajtogatás nélkül, nehogy elférjen másé.”'
  ],
  courtyardNoticeBoard: [
    '„‚LAKÓGYŰLÉS: Téma: miért drága minden.’ — Aláírás: a mindig vidám közös képviselő.”',
    '„‚Eladó 12 darab befőttesüveg és egy félszemű plüsskutya — érdeklődni a 4. emeleten.’”',
    '„Valaki egy nagy sárga cetlire felírta: ‚KI PARKOLT A 3-ASHELYEMRE?’, pedig nincs is számozva.”'
  ],
  courtyardBench: [
    '„A panelház VIP-páholya: virágos kispárna, üres Kőbányai-rekesz és csikkgyűjtemény.”',
    '„Nyári estéken itt dőlnek el az országos politikai és foci-ügyek este 10 és hajnal 2 között.”',
    '„Az a virágos párna régebbi, mint a wifi-jelszavad, mégis puha… ha nem nézed közelről.”'
  ],
  courtyardIntercom: [
    '„Kaputelefon: ha megnyomod a 12-est, öt másodperc múlva egy gyanakvó ‚KIII AZ?!’ zúg vissza.”',
    '„A falon sárga cetli: ‚A csengő néha magától szól. Nem szellem, csak zárlat.’”',
    '„A küszöb melletti műanyag tálban csapvíz — a helyi kóbor macska egész kerületben ezt issza.”'
  ],
  courtyardElectricBox: [
    '„Magasfeszültség! A ráragasztott cetlin: ‚Ha elmegy az áram, rúgd meg balról.’”',
    '„A villámjel olyan kifakult, hogy már inkább csak egy barátságos sárga háromszög.”'
  ],
  courtyardPlanter: [
    '„A ‚Kutyát tilos!’ tábla alatt van a legtöbb eldobott energiaital-doboz a kerületben.”',
    '„Ezek a bokrok kizárólag kólán, szotyihéjon és két évtizedes esővízen nőttek fel.”'
  ],
  courtyardDumpster: [
    '„Lomtalanítás előtti szentély: feltekert perzsaszőnyeg, CRT tévé és három zsák PET-palack.”',
    '„Ha eléggé hunyorítasz, a régi tévé képernyőjén még látszik a kilencvenes évek híradója.”',
    '„Az a perzsaszőnyeg tuti többet látott, mint a helyi történész.”'
  ],
  courtyardLockedCabinet: [
    '„Titokzatos lakatolt fémszekrény. Belül biztos vagy a távfűtés csapja van, vagy a fél ház elveszett zoknijai.”',
    '„Egyetlen kulcs létezik hozzá, és természetesen nyugdíjba ment a gondnok, aki tudta, hol van.”'
  ],
  courtyardPoster: [
    '„Széttépett választási plakát: a politikus bal szeme már csak téglát ábrázol.”',
    '„Valaki egy macskafület rajzolt a plakátra — objektív művészi fejlesztés.”'
  ],
  courtyardCone: [
    '„Ezt a sárga-fekete bóját három éve rakták ki ‚ideiglenesen’ a kátyúra.”',
    '„Már saját neve van: Béla. Télen még hósapkát is kapott a környékbeli gyerekektől.”'
  ],
  courtyardLeftCorner: [
    '„A panelház bal sarka mögött nyílik az átjáró a szemetes- és értéktároló felé.”',
    '„Itt be lehet menni a ház oldala mellé — csak óvatosan a galambokkal.”'
  ],
  courtyardRightFence: [
    '„Vastag rozsdás rácsos kerítés zárja le az épület mögötti utat.”',
    '„Jobbra csak a járda mentén, a parkoló és a trafik felé lehet továbbmenni.”'
  ],

  // === SZEMETES- ÉS ÉRTÉKTÁROLÓ (panel_storage) ===
  storageTiresAndBike: [
    '„Négy kopott téli gumi, egy raklap és egy kerékpár, aminek a lánca külön életet él.”',
    '„‚Jó lesz még ez valamire’ — hangzott el 2014-ben, azóta a pókok vették át a tulajdonjogot.”',
    '„A raklapon biztosan egy hipszter kávézó épülne belőle a VII. kerületben 800 ezerért.”'
  ],
  storageRecycling: [
    '„Fekete szemeteszsákok és a szelektív kuka, ami mindig dugig van.”',
    '„Ha belenézel, látod a lakótelep DNS-ét: pizzásdoboz, sörösdoboz, meg egy fura régi lámpa.”'
  ],
  storageAshtray: [
    '„Még mindig füstöl valami a csikkgyűjtőben — mintha egy örökláng égne a nikotin emlékére.”',
    '„Kézzel írt figyelmeztetés hiányzik, mert a füst már régen szétmarta a matricát.”'
  ],
  storageCabinet: [
    '„Jelöletlen, rozsdás zöld vasajtó — hivatalosan ‚tároló’, a valóságban a környék legkeményebb zugkocsmája.”',
    '„Nyitvatartás: reggel 05:00–10:00 és délután 14:00–24:00. Ha ég bent a lámpa, a lépcsőn le lehet menni egy fröccsre.”',
    '„A rácsozott pinceablakokból állott sör- és bagószag szivárog — cégtábla nem kell, így is mindenki tudja, hol van.”'
  ],
  storagePoster: [
    '„Egy megsárgult hirdetés: ‚Jósda és olcsó klímatisztítás ugyanazon a telefonszámon.’”',
    '„Már félig elázott, de a telefonszámból még két számjegyet le lehetne tippelni.”'
  ],
  storageGraffiti: [
    '„Titkos falirajz: ‚BÉLA + KLÁRI = 2004’. A vakolat már régen elvált, de a felirat maradt.”',
    '„A vízlevezető cső úgy nyöszörög esőben, mint a főbérlőd, amikor két napot késel a lakbérrel.”'
  ],

  // === LAKÓTELEPI PARKOLÓ (panel_parking) ===
  parkingGarages: [
    '„Klasszikus szürke garázssor: belül garantáltan egy Trabant-kipufogó, öt karton befőtt és egy hegesztő.”',
    '„A graffitik alapján itt egy egész művészeti galéria működik éjszakánként.”',
    '„Összesen öt ajtó, mindegyik más árnyalatú rozsdával — igazi panel-szivárvány.”'
  ],
  parkingLada: [
    '„Sárga Lada, kék ajtóval! ‚Kiváló műszaki állapot, első tulajdonos, csak templomba járt.’”',
    '„Az alsó küszöböt már csak a két réteg alvázvédő és a tulajdonos hite tartja egyben.”',
    '„Egy ilyen mellett még a macskák is tiszteletteljesebben sétálnak el.”'
  ],
  parkingSign: [
    '„‚P’ tábla: 2016-ban egy tolató furgon óta 14 fokos szögben bólint minden érkezőnek.”',
    '„Legalább egyértelmű: itt szabad parkolni, ha nem baj, hogy ferdén állsz.”'
  ],
  parkingGolf: [
    '„Zöld kettes Golf, előtte a szent ‚FOGLALT HELY’ tábla. Összevissza csak 22 éve áll itt.”',
    '„Ha rálépsz a ‚Foglalt hely’ táblára, három ablakból egyszerre kiabálják ki: ‚AZ AZ ÉN HELYEM!’”',
    '„A szomszéd szerint ‚teljesen jogszerű’, mert egyszer felmosta alatta az olajfoltot.”'
  ],
  parkingVan: [
    '„Hófehér, rozsdás furgon sötétített ablakkal… felirat nélküli oldalfallal. Teljesen bizalomgerjesztő.”',
    '„Az abroncsai már félig laposak, de a tulaj esküszik rá, hogy ‚holnap elindul vele’.”',
    '„A mellette tornyozódó gumikupac olyan régi, hogy régészek is elvinnék.”'
  ],
  parkingTrafikFacade: [
    '„Nemzeti Dohánybolt: belül sorsjegy, kőbányai és Trafikos Pityu filozófiája vár.”',
    '„A 18+ matrica már jobban csillog, mint a parkolóban bármelyik kocsi karosszériája.”'
  ],
  parkingCourtyardFence: [
    '„Pont látszik innen a 12-es panelház sarka és az udvari kerítés — innen léptünk ki az előbb.”',
    '„A rácsok mögött csendes az udvar, fent pedig már a garázssor útja indul.”'
  ],

  // === GARÁZSSOR (panel_garages) ===
  garagesOpen4: [
    '„A 4-es garázs ajtaját éjjelre résnyire nyitva hagyták… bent régi gumik és poros polcok sorakoznak.”',
    '„Valaki csak két percre ugrott el 2019-ben, azóta is úgy maradt.”'
  ],
  garagesClosed4: [
    '„Nappal nehéz lakat lóg a 4-es garázson — éjjel (22:00–05:00) viszont a zacis kinyitja…”',
    '„Zárva. Gyere vissza éjjel 22:00 után, akkor bent vár Gyula a pult mögött.”'
  ],
  trafikClosed: [
    '„A Nemzeti Dohánybolt zárva van (nyitvatartás: 06:00–12:00 és 13:00–19:00). Pityu napi 12 órát tol!”',
    '„Most zárva — ha éjjel van (22:00–05:00), a 4-es garázszacis viszont nyitva vár!”'
  ],
  trafikLunch: [
    '„‚Ebédszünet 12:00–13:00’ — Pityu most tolja a rántott húsos zsemlét a pult mögött.”',
    '„Zárva ebédszünet miatt! Gyere vissza 13:00-kor.”'
  ],
  garagesOilPuddle: [
    '„Tekintélyes olajtócsa a 4-es előtt — ez már nem hiba, ez hagyomány.”',
    '„Legalább látszik, hogy időnként tényleg járnak ki autóval.”'
  ],
  garagesJunk: [
    '„Raklapok, használt gumik, rozsdás kanna, kék műanyag láda… egy komplett magyar garázskatalógus.”',
    '„Minden garázs előtt van valami, amire ‚majd egyszer még jó lesz’.”'
  ],

  // === JÁTSZÓTÉR (panel_playground) ===
  playgroundSeesaw: [
    '„A libikóka egyik vége kicsit magasabban marad — még a fizika is fáradt itt.”',
    '„Ha ráülnél, olyan hangot adna ki, mint egy rozsdás tengeralattjáró merüléskor.”'
  ],
  playgroundClimber: [
    '„Klasszikus vörös-kék csőmászóka: a 80-as években itt edzettek a magyar űrhajósok.”',
    '„Már háromszor átfestették, de még mindig a rozsda a domináns árnyalat.”'
  ],
  playgroundSandpit: [
    '„Homokozó: hivatalosan gyerekeknek, éjszaka a környékbeli macskák ötcsillagos szállodája.”',
    '„A szélén heverő retro strandlabda pont annyira le van eresztve, mint a kedved hétfő reggel.”'
  ],
  playgroundSwing: [
    '„A jobb oldali hinta fél méterrel feljebb lóg, hogy az igazi művészek kipróbálhassák az egyensúlyt.”',
    '„Ha fúj a szél, úgy nyikorog, mintha egy régi horrorfilmben lennénk — de legalább ingyenes.”'
  ],
  playgroundBench: [
    '„Játszótéri pad: szotyis zacskó, két üres energiaital, és egy rejtélyes fehér műanyag lavór.”',
    '„Ki hagy egy műanyag lavórt a játszótéren? Csak egy igazi pesti zseni.”'
  ],
  playgroundBin: [
    '„A zöld kuka szája úgy tátong, mintha csodálkozna, hogy megint mellé dobtak mindent.”',
    '„Még két sörösdoboz és hivatalosan eléri a közterületi szobor státuszt.”'
  ],
  playgroundBushes: [
    '„A bokrok mögött sötét a panel árnyéka — itt biztos rejtegetnek pár elfeledett focilabdát.”',
    '„A kerítés rácsán keresztül pontosan látni, hogy a szemben lévő házban mit főznek vacsorára.”'
  ],

  // === TRAFIK BELSŐ TÉR (panel_trafik) ===
  trafikRegister: [
    '„A pénztárgépből kilógó blokkszalag hosszabb, mint a magyar egészségügy várólistája.”',
    '„Pityu szerint ‚kártyás terminál néha van, készpénz mindig jobb, tesám’.”'
  ],
  trafikLottery: [
    '„Kaparsz egyet? ‚Most tuti bejön, érzem!’ — mondta mindenki öt perccel ezelőtt.”',
    '„A sárga állvány már számtalan gyors meggazdagodási tervet látott elszállni.”'
  ],
  trafikLighters: [
    '„Szivárványos öngyújtó-parádé. Mindegyik pont addig bírja, amíg először kölcsönadod.”',
    '„‚Nem látod a zöldet? Pedig eskü, az előbb még az asztalon volt!’”'
  ],
  trafikShelves: [
    '„A függesztett táblán csupa titokzatos szám — vagy a lottó, vagy Pityu matek házija.”',
    '„A polcok mögött annyi doboz van, hogy külön kerületet lehetne belőlük építeni.”'
  ],
  trafikFridge: [
    '„Hidegen zúgó italhűtő: a legmegbízhatóbb fényforrás az egész lakótelepen éjfélkor.”',
    '„Kőbányai, kóla és egy gyanúsan régi narancslé — a magyar piramis alapkövei.”'
  ],

  // === PINCEI ZUGKOCSMA (panel_zugkocsma) ===
  zugkocsmaStairs: [
    '„Meredek betonlépcső le a pince mélyére. Fölülről beszűrődik a hűvös utcai levegő — itt lent meg már sűrű a füst.”',
    '„A korlátra nem érdemes teljesen rátámaszkodni, hacsak nem akarsz rozsdát szedni a kezedre.”'
  ],
  zugkocsmaJukebox: [
    '„Még mindig megy benne a klasszikus Omega meg LGT — minden százforintost úgy nyel le, mint a lakbért.”',
    '„A neonfénye erősebb, mint a felette lógó villanykörtéjé, és legalább elfedi a kiszűrődő pohárcsörömpölést.”'
  ],
  zugkocsmaTattooTable: [
    '„Nehéz aranyláncok, vastag karok és kőkemény kártyaparti. Inkább ne nézz bele a lapjaikba!”',
    '„Csöndben méregetik a korsójuk fölött az egész pincét — ide mindenki tiszteletteljesen odébb lép.”'
  ],
  zugkocsmaPunkTable: [
    '„Rózsaszín és kék taraj, szegecses dzseki, két nyitott dobozos sör. ‚Van egy cigid, tesó?’ — hallatszik félpercenként.”',
    '„Ha összenéztek, biztos lehetsz benne, hogy előbb-utóbb egy húszast kérnek a zenegépre.”'
  ],
  zugkocsmaBrawlerTable: [
    '„Két vigyorgó, félig foghíjas arc trikóban, felessel a kézben — a hangerőn alapján már délelőtt öt óta itt ülnek.”',
    '„A röhögésükből ítélve valami eget rengető falusi sztori megy éppen, amitől még a vakolat is pereg.”'
  ],
  zugkocsmaBartender: [
    '„Nagy sörhas, tekintélyes bajusz és kissé foltos fehér kötény. Egyetlen kérdésre válaszol szívesen: ‚Mit kérsz?’”',
    '„Három ‚HITEL NINCS!’ tábla is ki van téve, és valószínűleg még így is próbálkozik vele naponta valaki.”'
  ],
  zugkocsmaPosters: [
    '„Fakó, elsárgult retró autószerelő-naptárak és régi nyári poszterek — még a kilencvenes évekből ragadtak fel.”',
    '„A nikotinfüst már a poszterek színét is bézsre festette, de leszedni senki nem meri őket.”'
  ],

  // === NAGYOBB KÜLTEREK ===
  blahaShops: [
    '„Blahai kirakatok: ‚Minden olcsóbb, mint a múlt héten’ — és közben két hónapja üres a polc.”',
    '„Itt egyszerre lehet venni gyrost, fülhallgatót és egy kis egzisztenciális válságot.”'
  ],
  blahaShelter: [
    '„A 4-6-os megálló: ahol az idő egyszerre áll és rohan, főleg hajnali 3-kor.”',
    '„A menetrend szerint 2 perc múlva jön a villamos — már 8 perce.”'
  ],
  blahaFences: [
    '„A kovácsoltvas kerítés olyan stabil, mint a pesti forgalom esőben.”',
    '„Két galamb vitatkozik a virágláda szélén, kié lesz a fél kifli.”'
  ],
  kobanyaBarrels: [
    '„Rozsdás söröshordók és ládák — minden valódi kőbányai legenda itt születik.”',
    '„Ha megkopogtatod, üres… de az illata 1987 óta megmaradt.”'
  ],
  kobanyaPubWall: [
    '„A talponálló téglafala több sztorit hallott már, mint az összes fővárosi pszichológus együtt.”',
    '„A kint hagyott sárga cetlin: ‚Hitel csak 80 év felettieknek, szülői felügyelettel.’”'
  ],
  kobanyaRailings: [
    '„A gőzölgő csatornarács mellett még télen is szaunázik a környékbeli macskabanda.”',
    '„A korlátot már csak a műemlékvédelem és három réteg zöld festék tartja.”'
  ],
  hortobagyCart: [
    '„Öreg fa szekér — a defekt itt azt jelenti, hogy leesett a kerékpánt.”',
    '„‚Nem kell ide benzinkút, csak egy vödör víz meg két szép szó.’”'
  ],
  hortobagyWell: [
    '„A csárda udvari kútja: a víz olyan hideg, hogy a sör is megköszöni.”',
    '„Dobnál bele egy húszast, de félsz, hogy visszadobná a puszta szelleme.”'
  ],
  hortobagyFence: [
    '„A deszkakerítés túloldalán végtelen róna, szél és gulyás illat keveredik.”',
    '„Békés pusztai csend… egészen addig, amíg egy bográcsfedél el nem kezd csattogni.”'
  ],
  matraRocks: [
    '„Mohos szikla és fenyőgyökér: errefelé még a GPS is csak udvariasan sóhajt egyet.”',
    '„Ha nagyon figyelsz, a távolban mintha farkasvonyítás… vagy egy beragadt kismotor hallatszana.”'
  ],
  matraWaterEdge: [
    '„A Balaton türkiz vize olyan tiszta, hogy látszik a tavalyi elveszett papucs is.”',
    '„Csendes hullámzás… egészen addig, amíg valami bajszos nem rántja meg a horgot.”'
  ]
};

/** Maps decorative blocked prop clicks to satirical comic-bubble topics across panel & outdoor zones. */
export function getPanelPropThought(
  zoneId: ZoneId,
  x: number,
  y: number
): PanelThoughtTopic | null {
  if (zoneId === 'panel') {
    if (x >= 3 && x <= 5 && y >= 6 && y <= 7) return 'radiatorF4';
    if (x >= 4 && x <= 5 && y >= 4 && y <= 5) return 'noticeBoardF4';
    if (x >= 6 && x <= 8 && y >= 3 && y <= 7) return 'door18';
    if (x >= 9 && x <= 13 && y >= 3 && y <= 7) return 'f4ArtAndHose';
    if (x >= 16 && x <= 19 && y >= 3 && y <= 7) return 'lockedElevator';
    if (x >= 20 && x <= 21 && y >= 3 && y <= 5) return 'f4Electrical';
    if (x >= 22 && x <= 23 && y >= 4 && y <= 5) return 'noticeBoardF4';
    if (x >= 22 && x <= 23 && y >= 6 && y <= 7) return 'radiatorF4';
  } else if (zoneId === 'panel_f3') {
    if (x >= 3 && x <= 5 && y >= 6 && y <= 7) return 'radiatorF3';
    if (x >= 4 && x <= 5 && y >= 4 && y <= 5) return 'noticeBoardF3';
    if (x >= 6 && x <= 8 && y >= 3 && y <= 7) return 'door13';
    if (x >= 9 && x <= 13 && y >= 5 && y <= 7) return 'bike';
    if (x >= 10 && x <= 13 && y >= 2 && y <= 4) return 'f3Window';
    if (x >= 16 && x <= 19 && y >= 3 && y <= 7) return 'lockedElevator';
    if (x >= 20 && x <= 21 && y >= 3 && y <= 5) return 'f3Utility';
    if (x >= 22 && x <= 23 && y >= 3 && y <= 5) return 'f3FireHose';
    if (x >= 22 && x <= 23 && y >= 6 && y <= 7) return 'radiatorF3';
  } else if (zoneId === 'panel_lift') {
    if (x >= 3 && x <= 5 && y >= 6 && y <= 7) return 'radiatorF2';
    if (x >= 4 && x <= 5 && y >= 4 && y <= 5) return 'noticeBoardF2';
    if (x >= 6 && x <= 8 && y >= 3 && y <= 7) return 'door9';
    if (x >= 9 && x <= 13 && y >= 3 && y <= 7) return 'f2Clutter';
    if (x >= 16 && x <= 19 && y >= 3 && y <= 7) return 'lockedElevator';
    if (x >= 20 && x <= 21 && y >= 3 && y <= 5) return 'f2Utility';
    if (x >= 22 && x <= 23 && y >= 4 && y <= 5) return 'noticeBoardF2';
    if (x >= 22 && x <= 23 && y >= 6 && y <= 7) return 'radiatorF2';
    if (x >= 20 && x <= 26 && y >= 6 && y <= 8) return 'barricade';
    if (x >= 24 && x <= 26 && y >= 3 && y <= 5) return 'barricade';
  } else if (zoneId === 'panel_lobby') {
    if (x >= 0 && x <= 2 && y >= 2 && y <= 7) return 'barricade';
    if (x >= 3 && x <= 5 && y >= 4 && y <= 5) return 'noticeBoardLobby';
    if (x >= 3 && x <= 5 && y >= 6 && y <= 7) return 'radiatorF2';
    if (x >= 6 && x <= 8 && y >= 3 && y <= 7) return 'mailboxesLobby';
    if (x >= 11 && x <= 13 && y >= 5 && y <= 7) return 'thermosLobby';
    if (x >= 16 && x <= 19 && y >= 3 && y <= 7) return 'lockedElevator';
    if (x >= 20 && x <= 21 && y >= 3 && y <= 5) return 'f2Utility';
    if (x >= 22 && x <= 24 && y >= 5 && y <= 7) return 'trashLobby';
  } else if (zoneId === 'panel_courtyard') {
    if (x >= 0 && x <= 3 && y >= 4 && y <= 7) return 'courtyardLeftCorner';
    if (x >= 4 && x <= 7 && y >= 5 && y <= 7) return 'courtyardCartBike';
    if (x === 8 && y >= 6 && y <= 7) return 'courtyardBlueBin';
    if (x >= 9 && x <= 11 && y >= 4 && y <= 5) return 'courtyardNoticeBoard';
    if (x >= 9 && x <= 11 && y >= 6 && y <= 7) return 'courtyardBench';
    if (x >= 14 && x <= 15 && y >= 5 && y <= 7) return 'courtyardIntercom';
    if (x >= 15 && x <= 16 && y >= 4 && y <= 5) return 'courtyardElectricBox';
    if (x >= 16 && x <= 18 && y >= 6 && y <= 7) return 'courtyardPlanter';
    if (x >= 18 && x <= 20 && y >= 5 && y <= 7) return 'courtyardDumpster';
    if (x >= 22 && x <= 26 && y >= 4 && y <= 7) return 'courtyardRightFence';
  } else if (zoneId === 'panel_storage') {
    if (x >= 0 && x <= 4 && y >= 4 && y <= 7) return 'storageGraffiti';
    if (x >= 5 && x <= 10 && y >= 5 && y <= 7) return 'storageTiresAndBike';
    if (x >= 15 && x <= 17 && y >= 5 && y <= 7) return 'storageRecycling';
    if (x >= 18 && x <= 20 && y >= 5 && y <= 7) return 'storageAshtray';
    if (x >= 21 && x <= 23 && y >= 5 && y <= 7) return 'storageCabinet';
    if (x >= 24 && x <= 25 && y >= 3 && y <= 5) return 'storagePoster';
  } else if (zoneId === 'panel_parking') {
    if (x >= 0 && x <= 4 && y >= 5 && y <= 7) return 'parkingCourtyardFence';
    if (x >= 4 && x <= 6 && y >= 4 && y <= 6) return 'parkingSign';
    if (x >= 9 && x <= 12 && y >= 6 && y <= 7) return 'parkingLada';
    if (x >= 13 && x <= 16 && y >= 6 && y <= 7) return 'parkingGolf';
    if (x >= 17 && x <= 20 && y >= 6 && y <= 7) return 'parkingVan';
    if (x >= 22 && x <= 26 && y >= 4 && y <= 7) return 'parkingTrafikFacade';
  } else if (zoneId === 'panel_garages') {
    if (x >= 11 && x <= 12 && y >= 5 && y <= 7) return 'garagesOpen4';
    if (x >= 9 && x <= 11 && y >= 7 && y <= 8) return 'garagesOilPuddle';
    if (x >= 0 && x <= 4 && y >= 4 && y <= 7) return 'parkingGarages';
    if (x >= 13 && x <= 15 && y >= 5 && y <= 8) return 'garagesJunk';
  } else if (zoneId === 'panel_playground') {
    if (x >= 5 && x <= 8 && y >= 4 && y <= 5) return 'playgroundClimber';
    if (x >= 14 && x <= 18 && y >= 4 && y <= 5) return 'playgroundSwing';
    if (x >= 0 && x <= 4 && y >= 4 && y <= 6) return 'playgroundBushes';
    if (x >= 20 && x <= 26 && y >= 4 && y <= 6) return 'playgroundBushes';
  } else if (zoneId === 'panel_trafik') {
    if (x >= 3 && x <= 5 && y >= 4 && y <= 7) return 'trafikRegister';
    if (x >= 6 && x <= 6 && y >= 4 && y <= 7) return 'trafikLottery';
    if (x >= 7 && x <= 7 && y >= 4 && y <= 7) return 'trafikLighters';
    if (x >= 8 && x <= 12 && y >= 2 && y <= 4) return 'trafikShelves';
    if (x >= 13 && x <= 15 && y >= 2 && y <= 8) return 'trafikFridge';
  } else if (zoneId === 'panel_zugkocsma') {
    if (x >= 0 && x <= 2 && y >= 1 && y <= 7) return 'zugkocsmaStairs';
    if (x >= 3 && x <= 4 && y >= 4 && y <= 7) return 'zugkocsmaJukebox';
    if (x >= 5 && x <= 7 && y >= 4 && y <= 7) return 'zugkocsmaTattooTable';
    if (x >= 8 && x <= 9 && y >= 4 && y <= 7) return 'zugkocsmaPunkTable';
    if (x >= 10 && x <= 13 && y >= 6 && y <= 10) return 'zugkocsmaBrawlerTable';
    if (x >= 13 && x <= 15 && y >= 3 && y <= 7) return 'zugkocsmaBartender';
    if (x >= 9 && x <= 12 && y >= 2 && y <= 5) return 'zugkocsmaPosters';
  } else if (zoneId === 'blaha') {
    if (y === 1) return 'blahaShops';
    if (x >= 9 && x <= 10 && y === 3) return 'blahaShelter';
    if (y >= 7) return 'blahaFences';
  } else if (zoneId === 'kobanya') {
    if ((x <= 2 && y >= 8) || (x === 7 && y === 7)) return 'kobanyaBarrels';
    if (y >= 3 && y <= 4) return 'kobanyaPubWall';
    if (y === 6 || y === 10) return 'kobanyaRailings';
  } else if (zoneId === 'hortobagy') {
    if (x >= 4 && x <= 6 && y === 3) return 'hortobagyCart';
    if (x >= 13 && x <= 15 && y <= 2) return 'hortobagyWell';
    if (y === 3 || y === 0) return 'hortobagyFence';
  } else if (zoneId === 'matra_balaton') {
    if (y >= 3 && y <= 9 && x >= 8 && x <= 14) return 'matraWaterEdge';
    if (y <= 3 || x <= 2 || y >= 8) return 'matraRocks';
  }
  return null;
}
