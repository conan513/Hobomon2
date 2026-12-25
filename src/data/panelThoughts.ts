import { ZoneId } from '../types/game';

export type PanelThoughtTopic =
  | 'lockedElevator'
  | 'callingElevator'
  | 'barricade'
  | 'bike'
  | 'noticeBoard'
  | 'neighborDoor'
  | 'radiator';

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
    '„Valaki egy egész szekrénysort épített ide barikádnak.”'
  ],
  bike: [
    '„Ez a Csepel bicikli még a rendszerváltást is itt látta.”',
    '„Lánccal van kikötve, pedig a kereke már 2012-ben defektet kapott.”'
  ],
  noticeBoard: [
    '„‚Kérjük a lépcsőházban nem dohányozni!’ — persze, majd pont itt.”',
    '„Újabb felhívás: ‚Aki a negyediken fúr szombat 6-kor, gondolkozzon el!’”',
    '„Összes postaláda tele szórólappal és ‚sürgős’ számlalevéllel.”'
  ],
  neighborDoor: [
    '„Kati néni biztos a kukucskálón keresztül figyel most is…”',
    '„Ide inkább nem kopogok be — múltkor is két óráig mesélt a csípőjéről.”'
  ],
  radiator: [
    '„Márciustól jéghideg, télen meg úgy kattog, mint egy írógép.”',
    '„A távfűtés örök misztériuma: forró a cső, de a folyosón fagy van.”'
  ]
};

/** Maps decorative blocked panel-wall clicks to satirical comic-bubble topics. */
export function getPanelPropThought(
  zoneId: ZoneId,
  x: number,
  y: number
): PanelThoughtTopic | null {
  if (zoneId === 'panel') {
    if (x >= 3 && x <= 5 && y >= 6 && y <= 7) return 'radiator';
    if (x >= 4 && x <= 5 && y >= 4 && y <= 5) return 'noticeBoard';
    if (x >= 6 && x <= 8 && y >= 3 && y <= 7) return 'neighborDoor';
    if (x >= 16 && x <= 19 && y >= 3 && y <= 7) return 'lockedElevator';
    if (x >= 22 && x <= 23 && y >= 6 && y <= 7) return 'radiator';
  } else if (zoneId === 'panel_f3') {
    if (x >= 10 && x <= 12 && y === 4) return 'bike';
    if ((x === 1 || x === 2) && y === 4) return 'lockedElevator';
  } else if (zoneId === 'panel_lift') {
    if (x >= 11 && x <= 14 && (y === 3 || y === 4 || y === 5)) return 'barricade';
    if (x >= 8 && x <= 10 && y === 3) return 'noticeBoard';
    if ((x === 4 || x === 5) && y === 4) return 'lockedElevator';
  } else if (zoneId === 'panel_lobby') {
    if (x >= 10 && x <= 12 && (y === 2 || y === 3 || y === 4)) return 'barricade';
    if (x >= 7 && x <= 9 && y === 2) return 'noticeBoard';
    if ((x === 1 || x === 2) && y === 3) return 'lockedElevator';
  }
  return null;
}
