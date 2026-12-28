import { RepontBag, RepontContainerKind, RepontPayoutMethod, RepontReceipt } from '../types/game';

export type RepontLang = 'hu' | 'en' | 'de';

export type RepontItemQuirk = 'normal' | 'dented' | 'foggy' | 'non_drs';

export type RepontOrientation = 'bottom_first' | 'cap_first' | 'sideways';

export interface RepontProductSpec {
  id: string;
  kind: RepontContainerKind;
  brand: string;
  flavor: string;
  volume: string;
  ean13: string;
  bodyColor: string;
  bodyTint: string;
  labelColor: string;
  labelAccent: string;
  capColor: string;
  textColor: string;
}

export interface RepontQueueItem {
  uid: string;
  product: RepontProductSpec;
  quirk: RepontItemQuirk;
  initialAngleDeg: number;
  initialOrientation: RepontOrientation;
  fixedDent: boolean;
  wipedFog: boolean;
}

export interface RepontCharityOption {
  id: string;
  name: Record<RepontLang, string>;
  desc: Record<RepontLang, string>;
  bonusText: Record<RepontLang, string>;
  rewardItemId?: 'langos' | 'apropenz';
}

export const DEFAULT_REPONT_BAG: RepontBag = {
  pet: 3,
  alu: 2,
  glass: 1
};

export const REPONT_MACHINE_ID = 'HU-BP10-TRAFIK-042';
export const REPONT_STORE_LABEL = 'Nemzeti Dohánybolt · Garázssor';
export const REPONT_DEPOSIT_FT = 50;

export function getRepontTotalCount(bag: RepontBag): number {
  return Math.max(0, bag.pet) + Math.max(0, bag.alu) + Math.max(0, bag.glass);
}

/** Valid Hungarian 599... EAN-13 check digit generator. */
function makeEan13(prefix12: string): string {
  const digits = prefix12.slice(0, 12).padEnd(12, '0').split('').map(Number);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += digits[i] * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return `${digits.join('')}${check}`;
}

export const REPONT_PRODUCTS: RepontProductSpec[] = [
  {
    id: 'pet_viz',
    kind: 'pet',
    brand: 'ALFÖLDI',
    flavor: 'Buborékos Víz',
    volume: '1,5 L',
    ean13: makeEan13('599123400101'),
    bodyColor: '#d4eef7',
    bodyTint: 'rgba(186, 230, 253, 0.58)',
    labelColor: '#0284c7',
    labelAccent: '#e0f2fe',
    capColor: '#0369a1',
    textColor: '#ffffff'
  },
  {
    id: 'pet_kola',
    kind: 'pet',
    brand: 'CSEPEL',
    flavor: 'Kóla Zero',
    volume: '0,5 L',
    ean13: makeEan13('599123400102'),
    bodyColor: '#3b1d14',
    bodyTint: 'rgba(72, 30, 18, 0.85)',
    labelColor: '#dc2626',
    labelAccent: '#fef08a',
    capColor: '#111827',
    textColor: '#ffffff'
  },
  {
    id: 'pet_meggy',
    kind: 'pet',
    brand: 'MÁRKA-SZERŰ',
    flavor: 'Meggy Üdítő',
    volume: '2,0 L',
    ean13: makeEan13('599123400103'),
    bodyColor: '#7f1d1d',
    bodyTint: 'rgba(153, 27, 27, 0.72)',
    labelColor: '#9f1239',
    labelAccent: '#fda4af',
    capColor: '#be123c',
    textColor: '#ffffff'
  },
  {
    id: 'pet_narancs',
    kind: 'pet',
    brand: 'BALATON',
    flavor: 'Narancs Friss',
    volume: '1,5 L',
    ean13: makeEan13('599123400104'),
    bodyColor: '#f97316',
    bodyTint: 'rgba(251, 146, 60, 0.74)',
    labelColor: '#ea580c',
    labelAccent: '#fef3c7',
    capColor: '#c2410c',
    textColor: '#ffffff'
  },
  {
    id: 'alu_sor',
    kind: 'alu',
    brand: 'KŐBÁNYAI',
    flavor: 'Világos Doboz',
    volume: '0,5 L',
    ean13: makeEan13('599223400201'),
    bodyColor: '#d97706',
    bodyTint: '#b45309',
    labelColor: '#f59e0b',
    labelAccent: '#fef3c7',
    capColor: '#cbd5e1',
    textColor: '#1e1b18'
  },
  {
    id: 'alu_energia',
    kind: 'alu',
    brand: 'VILLÁM',
    flavor: 'Tutti-Frutti',
    volume: '0,25 L',
    ean13: makeEan13('599223400202'),
    bodyColor: '#1e293b',
    bodyTint: '#0f172a',
    labelColor: '#111827',
    labelAccent: '#22c55e',
    capColor: '#94a3b8',
    textColor: '#ecfdf5'
  },
  {
    id: 'alu_citrom',
    kind: 'alu',
    brand: 'BORSOD FRISS',
    flavor: 'Citrom Radler',
    volume: '0,5 L',
    ean13: makeEan13('599223400203'),
    bodyColor: '#eab308',
    bodyTint: '#ca8a04',
    labelColor: '#fde047',
    labelAccent: '#166534',
    capColor: '#d4d4d8',
    textColor: '#14532d'
  },
  {
    id: 'glass_sor',
    kind: 'glass',
    brand: 'PANNON',
    flavor: 'Barna Üveg',
    volume: '0,5 L',
    ean13: makeEan13('599323400301'),
    bodyColor: '#78350f',
    bodyTint: 'rgba(120, 53, 15, 0.88)',
    labelColor: '#14532d',
    labelAccent: '#fde68a',
    capColor: '#b45309',
    textColor: '#fef9c3'
  },
  {
    id: 'glass_szorpi',
    kind: 'glass',
    brand: 'TISZAI',
    flavor: 'Üveges Szörp',
    volume: '0,33 L',
    ean13: makeEan13('599323400302'),
    bodyColor: '#166534',
    bodyTint: 'rgba(22, 101, 52, 0.78)',
    labelColor: '#f8fafc',
    labelAccent: '#047857',
    capColor: '#e2e8f0',
    textColor: '#0f172a'
  }
];

export const REPONT_CHARITIES: RepontCharityOption[] = [
  {
    id: 'galambvedo',
    name: {
      hu: 'Panelházi Galambvédő Alapítvány',
      en: 'Panel Pigeon Rescue Foundation',
      de: 'Taubenschutz-Stiftung Plattenbau'
    },
    desc: {
      hu: 'Téli szotyi- és morzsatámogatás a garázssor környékén.',
      en: 'Winter seed support around the parking garage.',
      de: 'Winterfutterhilfe rund um die Garagenreihe.'
    },
    bonusText: {
      hu: 'Hálából +1 Aprópénz (karma!)',
      en: 'Thank-you gift: +1 Coin!',
      de: 'Dankeschön: +1 Münze!'
    },
    rewardItemId: 'apropenz'
  },
  {
    id: 'jatszoter',
    name: {
      hu: 'Játszótér Hintafelújító Egyesület',
      en: 'Playground Swing Restoration',
      de: 'Spielplatz-Schaukel-Initiative'
    },
    desc: {
      hu: 'Olajozás a nyikorgó libikókára és friss homok a homokozóba.',
      en: 'Oil for the squeaky seesaw and fresh sand.',
      de: 'Öl für die quietschende Wippe und frischer Sand.'
    },
    bonusText: {
      hu: 'Marika néni küld +1 meleg Lángost!',
      en: 'Granny Marika sends +1 Lángos!',
      de: 'Oma Marika schickt +1 Lángos!'
    },
    rewardItemId: 'langos'
  },
  {
    id: 'macska',
    name: {
      hu: 'Blahai Kóbormacska Menhely',
      en: 'Blaha Stray Cat Shelter',
      de: 'Katzenheim am Blaha-Platz'
    },
    desc: {
      hu: 'Meleg kosarak és konzerv az aluljáró őreinek.',
      en: 'Warm baskets and food for the underpass guardians.',
      de: 'Warme Körbe und Futter für die Unterführung.'
    },
    bonusText: {
      hu: 'Hálából +1 Aprópénz a csörgéshez!',
      en: 'Thank-you gift: +1 Coin!',
      de: 'Dankeschön: +1 Münze!'
    },
    rewardItemId: 'apropenz'
  }
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Generate looted returnable containers from street piles/garbage bags. */
export function rollBottleLoot(): RepontBag {
  const total = 2 + Math.floor(Math.random() * 4); // 2..5 containers
  const loot: RepontBag = { pet: 0, alu: 0, glass: 0 };
  for (let i = 0; i < total; i++) {
    const r = Math.random();
    if (r < 0.5) loot.pet++;
    else if (r < 0.82) loot.alu++;
    else loot.glass++;
  }
  return loot;
}

export function formatBagSummary(bag: RepontBag): string {
  const parts: string[] = [];
  if (bag.pet > 0) parts.push(`${bag.pet} PET palack`);
  if (bag.alu > 0) parts.push(`${bag.alu} fémdoboz`);
  if (bag.glass > 0) parts.push(`${bag.glass} üvegpalack`);
  return parts.length > 0 ? parts.join(', ') : 'üres szatyor';
}

export function generateRepontSessionQueue(bag: RepontBag): RepontQueueItem[] {
  const items: RepontQueueItem[] = [];
  const totalBag = getRepontTotalCount(bag);

  const pushKind = (kind: RepontContainerKind, count: number) => {
    const pool = REPONT_PRODUCTS.filter((p) => p.kind === kind);
    for (let i = 0; i < count; i++) {
      const product = pickRandom(pool);
      let quirk: RepontItemQuirk = 'normal';
      const qr = Math.random();
      if (kind === 'pet' && qr < 0.34) quirk = 'dented';
      else if (qr > 0.62 && qr < 0.88) quirk = 'foggy';

      // Always start angled AWAY from the scanner beam (0 deg) so the player genuinely rotates it!
      const sign = Math.random() < 0.5 ? 1 : -1;
      const initialAngleDeg = sign * (75 + Math.floor(Math.random() * 105));
      // Occasionally start sideways or cap-first for authentic REpont realism
      const orientRoll = Math.random();
      const initialOrientation: RepontOrientation =
        orientRoll < 0.45 ? 'sideways' : orientRoll < 0.72 ? 'cap_first' : 'bottom_first';

      items.push({
        uid: `${kind}-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        product,
        quirk,
        initialAngleDeg,
        initialOrientation,
        fixedDent: false,
        wipedFog: false
      });
    }
  };

  pushKind('pet', bag.pet);
  pushKind('alu', bag.alu);
  pushKind('glass', bag.glass);

  // Shuffle so PET, alu, and glass alternate realistically
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }

  // Add one comedic non-DRS old bottle if player brought at least 4 containers
  if (totalBag >= 4 && Math.random() < 0.55) {
    const oldBottle: RepontQueueItem = {
      uid: `nondrs-${Date.now()}`,
      product: {
        id: 'old_nondrs',
        kind: 'pet',
        brand: 'RÉGI 2023',
        flavor: 'Nem DRS palack',
        volume: '1,5 L',
        ean13: makeEan13('599999900001'),
        bodyColor: '#9ca3af',
        bodyTint: 'rgba(156, 163, 175, 0.55)',
        labelColor: '#475569',
        labelAccent: '#cbd5e1',
        capColor: '#64748b',
        textColor: '#f8fafc'
      },
      quirk: 'non_drs',
      initialAngleDeg: 115,
      initialOrientation: 'bottom_first',
      fixedDent: false,
      wipedFog: false
    };
    const pos = Math.min(items.length, 1 + Math.floor(Math.random() * Math.max(1, items.length - 1)));
    items.splice(pos, 0, oldBottle);
  }

  return items;
}

export function createRepontReceipt(
  petCount: number,
  aluCount: number,
  glassCount: number,
  payoutMethod: RepontPayoutMethod,
  gameDay: number,
  clockText: string,
  charityName?: string
): RepontReceipt {
  const totalCount = petCount + aluCount + glassCount;
  const totalForint = totalCount * REPONT_DEPOSIT_FT;
  const suffix = Math.floor(100000 + Math.random() * 899999);
  const voucherCode = `599850${String(totalForint).padStart(5, '0')}${suffix}`;
  return {
    id: `rp-${Date.now()}-${suffix}`,
    voucherCode,
    timestamp: `${gameDay}. nap · ${clockText}`,
    gameDay,
    locationLabel: REPONT_STORE_LABEL,
    machineId: REPONT_MACHINE_ID,
    petCount,
    aluCount,
    glassCount,
    totalCount,
    totalForint,
    payoutMethod,
    charityName,
    redeemed: true
  };
}

export function getShortestAngleDiffDeg(a: number, b: number): number {
  const diff = (((a - b) % 360) + 540) % 360 - 180;
  return diff;
}

export interface RepontStrings {
  welcomeTitle: string;
  welcomeSub: string;
  startBtn: string;
  acceptedTitle: string;
  petLabel: string;
  aluLabel: string;
  glassLabel: string;
  bagEmpty: string;
  bagReady: string;
  helpBtn: string;
  historyBtn: string;
  closeBtn: string;
  contrastBtn: string;
  scanHeader: string;
  scanHintDrag: string;
  rotateLeft: string;
  rotateRight: string;
  flipBtn: string;
  orientBottom: string;
  orientCap: string;
  orientSideways: string;
  pushBtn: string;
  fixDentBtn: string;
  wipeBtn: string;
  discardBtn: string;
  finishBtn: string;
  cancelBtn: string;
  liveTotal: string;
  liveCount: string;
  lastScanned: string;
  statusReady: string;
  statusAligning: string;
  statusReading: string;
  statusAccepted: string;
  errBarcode: string;
  errSideways: string;
  errDented: string;
  errFoggy: string;
  errNonDrs: string;
  payoutTitle: string;
  payoutSub: string;
  voucherTitle: string;
  voucherDesc: string;
  bankTitle: string;
  bankDesc: string;
  charityTitle: string;
  charityDesc: string;
  qrTitle: string;
  qrDesc: string;
  qrConfirmBtn: string;
  backBtn: string;
  doneTitle: string;
  doneThanks: string;
  doneExpiry: string;
  newSessionBtn: string;
  historyEmpty: string;
  helpTitle: string;
  helpRule1: string;
  helpRule2: string;
  helpRule3: string;
  helpRule4: string;
}

export const REPONT_TEXT: Record<RepontLang, RepontStrings> = {
  hu: {
    welcomeTitle: 'Üdvözöljük a REponton!',
    welcomeSub: 'Helyezze be egyenként a 50 Ft-os visszaváltható italcsomagolásokat.',
    startBtn: 'Visszaváltás indítása',
    acceptedTitle: 'Elfogadott csomagolások',
    petLabel: 'PET palack',
    aluLabel: 'Fémdoboz',
    glassLabel: 'Üvegpalack',
    bagEmpty: 'Üres a szatyrod — gyűjts palackot, dobozt vagy üveget az utcán!',
    bagReady: 'A szatyrodban visszaváltásra váró italcsomagolások vannak.',
    helpBtn: 'Információ',
    historyBtn: 'Előzmények',
    closeBtn: 'Kilépés',
    contrastBtn: 'Kontraszt',
    scanHeader: 'Helyezze be a palackot!',
    scanHintDrag: 'Húzd a palackot oldalra vagy forgasd a gombokkal, hogy a vonalkód a lézer alá kerüljön!',
    rotateLeft: 'Balra forgat',
    rotateRight: 'Jobbra forgat',
    flipBtn: 'Elfordít / Állít',
    orientBottom: 'Aljával előre',
    orientCap: 'Kupakkal előre',
    orientSideways: 'Keresztben (rossz!)',
    pushBtn: 'Betolás a garatba',
    fixDentBtn: 'Kifújás / Kiegyengetés',
    wipeBtn: 'Vonalkód letörlése',
    discardBtn: 'Kidobás (Kuka)',
    finishBtn: 'Kifizetés kiválasztása',
    cancelBtn: 'Mégse',
    liveTotal: 'Aktuális összeg',
    liveCount: 'Visszaváltott db',
    lastScanned: 'Utolsó beolvasás',
    statusReady: 'Várakozás beolvasásra…',
    statusAligning: 'Forgasd a vonalkódot a zöld sávba!',
    statusReading: 'Vonalkód olvasása… tartsd stabilan!',
    statusAccepted: 'Elfogadva! +50 Ft',
    errBarcode: 'A vonalkód nem olvasható! Forgassa el a palackot.',
    errSideways: 'Rossz irány! Aljával vagy kupakkal előre helyezze be.',
    errDented: 'Deformált csomagolás! Egyengesse ki a palackot.',
    errFoggy: 'Párás/sérült vonalkód! Törölje le a címkét.',
    errNonDrs: 'Nem visszaváltható termék! Nincs rajta 50 Ft DRS logó.',
    payoutTitle: 'Válasszon kifizetési módot!',
    payoutSub: 'Minden visszaváltás után 50 Ft jár.',
    voucherTitle: 'Papír utalvány',
    voucherDesc: 'Nyomtatott blokk vonalkóddal (helyben beváltható, 6 hónapig érvényes).',
    bankTitle: 'Azonnali banki átutalás',
    bankDesc: 'Olvassa be a QR-kódot a BLAHADROID REpont appal — azonnal jóváírjuk!',
    charityTitle: 'Jótékony célra adományozás',
    charityDesc: 'Támogasson egy helyi panelházi kezdeményezést a visszaváltás összegével.',
    qrTitle: 'REpont mobil azonosítás',
    qrDesc: 'Tartsa a BLAHADROID telefonja képernyőjét az automata QR-olvasója elé.',
    qrConfirmBtn: 'QR beolvasva · Átutalás indítása',
    backBtn: 'Vissza',
    doneTitle: 'Köszönjük, hogy visszaváltott!',
    doneThanks: 'Tranzakció sikeresen rögzítve.',
    doneExpiry: 'Az utalvány kiállítástól számított 6 hónapig váltható be az üzletben.',
    newSessionBtn: 'Bezárás',
    historyEmpty: 'Még nincs korábbi REpont visszaváltási bizonylat.',
    helpTitle: 'Hogyan működik a visszaváltás?',
    helpRule1: 'Csak sértetlen, kiürített, 50 Ft-os logóval ellátott PET palack, fémdoboz és üveg váltható vissza.',
    helpRule2: 'A palackot ne nyomja össze! Ha behorpadt, fújja ki, mielőtt a garatba teszi.',
    helpRule3: 'Mindig aljával vagy kupakkal előre, a vonalkóddal a kamera felé helyezze be.',
    helpRule4: 'Három kifizetési mód érhető el: papír utalvány, banki QR-átutalás vagy adományozás.'
  },
  en: {
    welcomeTitle: 'Welcome to REpont!',
    welcomeSub: 'Insert 50 Ft deposit-return beverage containers one by one.',
    startBtn: 'Start return',
    acceptedTitle: 'Accepted containers',
    petLabel: 'PET bottle',
    aluLabel: 'Metal can',
    glassLabel: 'Glass bottle',
    bagEmpty: 'Your bag is empty — collect bottles or cans on the street!',
    bagReady: 'Containers ready for deposit return in your bag.',
    helpBtn: 'Information',
    historyBtn: 'History',
    closeBtn: 'Exit',
    contrastBtn: 'Contrast',
    scanHeader: 'Insert the container!',
    scanHintDrag: 'Drag the container left/right or use the buttons to face the barcode toward the laser!',
    rotateLeft: 'Rotate left',
    rotateRight: 'Rotate right',
    flipBtn: 'Flip orientation',
    orientBottom: 'Bottom first',
    orientCap: 'Cap first',
    orientSideways: 'Sideways (invalid!)',
    pushBtn: 'Insert into chute',
    fixDentBtn: 'Un-dent / blow air',
    wipeBtn: 'Wipe barcode',
    discardBtn: 'Discard (Bin)',
    finishBtn: 'Select payout',
    cancelBtn: 'Cancel',
    liveTotal: 'Current total',
    liveCount: 'Returned items',
    lastScanned: 'Last scanned',
    statusReady: 'Waiting for barcode…',
    statusAligning: 'Turn the barcode into the green zone!',
    statusReading: 'Scanning barcode… hold steady!',
    statusAccepted: 'Accepted! +50 Ft',
    errBarcode: 'Barcode not readable! Please rotate the container.',
    errSideways: 'Wrong orientation! Insert bottom or cap first.',
    errDented: 'Deformed container! Straighten the bottle first.',
    errFoggy: 'Foggy/wet barcode! Wipe the label clean.',
    errNonDrs: 'Non-returnable item! Missing 50 Ft DRS symbol.',
    payoutTitle: 'Choose payout method!',
    payoutSub: '50 Ft deposit refunded per valid container.',
    voucherTitle: 'Paper voucher',
    voucherDesc: 'Printed thermal receipt with barcode (valid for 6 months).',
    bankTitle: 'Instant bank transfer',
    bankDesc: 'Scan QR code with your BLAHADROID REpont app for instant payout.',
    charityTitle: 'Donate to charity',
    charityDesc: 'Support a local neighborhood initiative with your deposit.',
    qrTitle: 'REpont mobile identification',
    qrDesc: 'Hold your BLAHADROID phone screen up to the QR reader.',
    qrConfirmBtn: 'QR scanned · Transfer now',
    backBtn: 'Back',
    doneTitle: 'Thank you for recycling!',
    doneThanks: 'Transaction completed.',
    doneExpiry: 'Paper vouchers are valid for 6 months at this store.',
    newSessionBtn: 'Close',
    historyEmpty: 'No past REpont receipts yet.',
    helpTitle: 'How does deposit return work?',
    helpRule1: 'Only intact, empty PET bottles, cans, and glass marked with 50 Ft are accepted.',
    helpRule2: 'Do not crush bottles! Straighten dents before inserting.',
    helpRule3: 'Insert bottom or cap first with the barcode facing the scanner.',
    helpRule4: 'Choose paper voucher, instant QR bank transfer, or local charity donation.'
  },
  de: {
    welcomeTitle: 'Willkommen bei REpont!',
    welcomeSub: 'Bitte werfen Sie 50-Ft-Pfandgebinde einzeln ein.',
    startBtn: 'Rückgabe starten',
    acceptedTitle: 'Akzeptierte Gebinde',
    petLabel: 'PET-Flasche',
    aluLabel: 'Dose',
    glassLabel: 'Glasflasche',
    bagEmpty: 'Ihre Tasche ist leer — sammeln Sie Flaschen oder Dosen!',
    bagReady: 'Pfandgebinde warten in Ihrer Tasche.',
    helpBtn: 'Information',
    historyBtn: 'Verlauf',
    closeBtn: 'Beenden',
    contrastBtn: 'Kontrast',
    scanHeader: 'Bitte Gebinde einwerfen!',
    scanHintDrag: 'Drehen Sie das Gebinde mit Maus oder Tasten, bis der Barcode im Laser liegt!',
    rotateLeft: 'Links drehen',
    rotateRight: 'Rechts drehen',
    flipBtn: 'Ausrichtung drehen',
    orientBottom: 'Boden zuerst',
    orientCap: 'Deckel zuerst',
    orientSideways: 'Quer (ungültig!)',
    pushBtn: 'Einwerfen',
    fixDentBtn: 'Ausbeulen / aufblasen',
    wipeBtn: 'Barcode abwischen',
    discardBtn: 'Entsorgen (Müll)',
    finishBtn: 'Auszahlung wählen',
    cancelBtn: 'Abbrechen',
    liveTotal: 'Aktueller Betrag',
    liveCount: 'Rückgaben',
    lastScanned: 'Zuletzt gescannt',
    statusReady: 'Warte auf Barcode…',
    statusAligning: 'Barcode in den grünen Bereich drehen!',
    statusReading: 'Barcode wird gelesen… ruhig halten!',
    statusAccepted: 'Akzeptiert! +50 Ft',
    errBarcode: 'Barcode nicht lesbar! Bitte Flasche drehen.',
    errSideways: 'Falsche Richtung! Boden oder Deckel zuerst.',
    errDented: 'Verformtes Gebinde! Bitte ausbeulen.',
    errFoggy: 'Beschlagener Barcode! Bitte abwischen.',
    errNonDrs: 'Kein Pfandgebinde! 50-Ft-DRS-Logo fehlt.',
    payoutTitle: 'Auszahlungsart wählen!',
    payoutSub: '50 Ft Pfand pro gültigem Gebinde.',
    voucherTitle: 'Papier-Bon',
    voucherDesc: 'Gedruckter Gutschein mit Barcode (6 Monate gültig).',
    bankTitle: 'Sofortüberweisung',
    bankDesc: 'QR-Code mit der BLAHADROID REpont App scannen.',
    charityTitle: 'Spenden',
    charityDesc: 'Unterstützen Sie ein lokales Projekt.',
    qrTitle: 'REpont Mobile-Identifikation',
    qrDesc: 'Halten Sie Ihr BLAHADROID vor den QR-Scanner.',
    qrConfirmBtn: 'QR gescannt · Auszahlen',
    backBtn: 'Zurück',
    doneTitle: 'Vielen Dank für Ihr Recycling!',
    doneThanks: 'Transaktion abgeschlossen.',
    doneExpiry: 'Der Bon ist 6 Monate im Geschäft einlösbar.',
    newSessionBtn: 'Schließen',
    historyEmpty: 'Noch keine REpont-Belege vorhanden.',
    helpTitle: 'Wie funktioniert die Rückgabe?',
    helpRule1: 'Nur unbeschädigte, leere Gebinde mit 50-Ft-Logo.',
    helpRule2: 'Flaschen nicht zerdrücken! Dellen vorher ausbeulen.',
    helpRule3: 'Boden oder Deckel zuerst mit Barcode nach oben einlegen.',
    helpRule4: 'Bon, QR-Überweisung oder Spende wählen.'
  }
};
