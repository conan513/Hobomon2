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
  | 'trashLobby';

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
  ]
};

/** Maps decorative blocked panel-wall clicks to floor-specific satirical comic-bubble topics. */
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
  }
  return null;
}
