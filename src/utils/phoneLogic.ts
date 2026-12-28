import {
  DEFAULT_PLAYER_BACKSTORY,
  PhoneCallStatus,
  PhoneContact,
  PhoneSmsThread,
  PlayerBackstory
} from '../types/game';

export const HR_THREAD_ID = 'hr_termination_day1';
export const HR_CONTACT_ID = 'hr_company';
export const HR_PHONE_NUMBER = '+36 1 555 0142';
export const HR_REPLY_ID = 'hr_reply_cut_off';
export const HR_REPLY_LABEL = 'Idegből válaszol és letilt';
export const HR_REPLY_TEXT =
  'milyen közös megegyezés??? hülyének néztek?? senki nem beszélt velem semmiről nem hogy megegyeztünk volna!! SMS-ben rúgtok ki aztán még a végkielégítésemet is lenyúljátok?? a belépőkártyát meg a munkaruhát meg várhatjátok, nem érdekel. ennyi volt részemről, többet ne írjatok meg ne is hívjatok, tiltalak titeket!';

export function buildPhoneContacts(backstory?: PlayerBackstory): PhoneContact[] {
  const safeCompany =
    backstory?.workplaceName?.trim() || DEFAULT_PLAYER_BACKSTORY.workplaceName;
  const safeRival =
    backstory?.rivalName?.trim() || DEFAULT_PLAYER_BACKSTORY.rivalName;

  return [
    {
      id: HR_CONTACT_ID,
      name: `${safeCompany} – HR`,
      role: 'Volt munkahely · Humánpolitika',
      number: HR_PHONE_NUMBER,
      accentHex: '#ef4444'
    },
    {
      id: 'rival',
      name: safeRival,
      role: 'Régi ismerős / rivális',
      number: '+36 30 555 0198',
      accentHex: '#f59e0b'
    },
    {
      id: 'landlord',
      name: 'Bözsi néni (Főbérlő)',
      role: 'IV. emelet, közös képviselő',
      number: '+36 20 555 0123',
      accentHex: '#10b981'
    },
    {
      id: 'gyros',
      name: 'Blaha Gyorsbüfé',
      role: 'Éjjel-nappali lángos & gyros',
      number: '+36 1 555 0177',
      accentHex: '#f97316'
    },
    {
      id: 'emergency',
      name: 'Segélyhívó / Info',
      role: 'Általános vonal',
      number: '112',
      accentHex: '#38bdf8'
    }
  ];
}

export function createHrTerminationThread(
  playerName: string | undefined,
  backstory: PlayerBackstory | undefined,
  day: number,
  timeText: string
): PhoneSmsThread {
  const safeCompany =
    backstory?.workplaceName?.trim() || DEFAULT_PLAYER_BACKSTORY.workplaceName;
  const safeName = playerName?.trim() || 'Munkavállaló';
  const safeRole = backstory?.worksInField
    ? backstory.profession?.trim() || DEFAULT_PLAYER_BACKSTORY.profession
    : backstory?.jobPosition?.trim() ||
      backstory?.profession?.trim() ||
      DEFAULT_PLAYER_BACKSTORY.jobPosition ||
      'munkatárs';

  return {
    id: HR_THREAD_ID,
    contactId: HR_CONTACT_ID,
    senderName: `${safeCompany} – HR`,
    phoneNumber: HR_PHONE_NUMBER,
    unread: true,
    blocked: false,
    messages: [
      {
        id: 'hr_msg_1',
        from: 'them',
        day,
        timeText,
        text:
          `Tisztelt ${safeName}!\n\n` +
          `A(z) ${safeCompany} HR osztálya nevében ezúton udvariasan tájékoztatjuk, hogy munkaviszonya (${safeRole}) a mai naptól megszűnt.\n\n` +
          `Nyilvántartásunk szerint a munkaviszony közös megegyezéssel került lezárásra, ezért végkielégítésre sajnos nem jogosult. Belépőkártyáját és munkaruháját kérjük 3 munkanapon belül leadni szíveskedjen.\n\n` +
          `További sok sikert kívánunk!\nÜdvözlettel: HR Osztály · ${safeCompany}`
      }
    ],
    replyOptions: [
      {
        id: HR_REPLY_ID,
        label: HR_REPLY_LABEL,
        text: HR_REPLY_TEXT,
        blocksContact: true
      }
    ]
  };
}

export interface CallResolution {
  status: PhoneCallStatus;
  transcript: string;
}

export interface CallStoryContext {
  foundWhistleNote?: boolean;
  act1Complete?: boolean;
}

export function resolvePhoneCall(
  number: string,
  contact: PhoneContact | undefined,
  hrBlocked: boolean,
  backstory?: PlayerBackstory,
  storyContext?: CallStoryContext
): CallResolution {
  const digits = number.replace(/[^\d+]/g, '');
  const safeCompany =
    backstory?.workplaceName?.trim() || DEFAULT_PLAYER_BACKSTORY.workplaceName;

  if (contact?.id === HR_CONTACT_ID || digits === HR_PHONE_NUMBER.replace(/[^\d+]/g, '')) {
    if (hrBlocked) {
      return {
        status: 'letiltva',
        transcript: `Ezt a számot (${safeCompany} – HR) már letiltottad. Részemről lezárva!`
      };
    }
    return {
      status: 'hangposta',
      transcript: `„Ön a(z) ${safeCompany} HR osztályát hívta. Minden munkatársunk fontos csapatépítőn van. Ha közös megegyezéssel kapcsolatban érdeklődik, kérjük várjon a sor végén...” *katt*`
    };
  }

  if (contact?.id === 'rival') {
    if (storyContext?.act1Complete) {
      return {
        status: 'válaszolt',
        transcript:
          '„Tesó, már itt vagyok a Blaha aluljáró szélén! Egyre több ilyen vörös ‚K.’-pecsétes cédula sodródik fel a lépcsőn, és megint hallani a rézsípot. Amint megnyílik a kapu, gyere át!”'
      };
    }
    if (storyContext?.foundWhistleNote) {
      return {
        status: 'válaszolt',
        transcript:
          '„Hali! Én most a Blaha környékén vagyok — errefelé is egy furcsa vörös ‚K.’ pecsétet láttam az aluljáróban. Nálatok a lakótelepen is feltűnt valami fura? Nézz szét, én meg figyelem itt a teret!”'
      };
    }
    return {
      status: 'hangposta',
      transcript:
        '„Hali, most épp nem tudom felvenni, lent vagyok a városban. Hagyj üzenetet vagy keress később!” *sípszó*'
    };
  }

  if (contact?.id === 'landlord') {
    if (storyContext?.foundWhistleNote) {
      return {
        status: 'válaszolt',
        transcript:
          '„Jaj, nekem csak annyit mondj, mi volt az a fura sípszó az éjjel! Mindenesetre a közös költséget hozd péntekig, és vigyázz lent a sötétben!”'
      };
    }
    return {
      status: 'válaszolt',
      transcript:
        '„Halló? Te vagy az, szomszéd? Ha a közös költség miatt hívsz, már péntekig várom. Ja, és a lépcsőházban ne dobáljátok a szotyit!”'
    };
  }

  if (contact?.id === 'gyros') {
    return {
      status: 'foglalt',
      transcript:
        '„Pillanat, főnök, most sül a fokhagymás lángos, öt perc múlva hívjál vissza!” *tú-tú-tú*'
    };
  }

  if (digits === '112' || contact?.id === 'emergency') {
    return {
      status: 'válaszolt',
      transcript:
        '„Automata tájékoztató: kirúgás, eltűnt végkielégítés és elszabadult városi galambok ügyében sajnos a Trafik vagy a Munkaügyi Bíróság illetékes.”'
    };
  }

  if (digits.length < 3) {
    return {
      status: 'nincs kapcsolat',
      transcript: 'A hívott szám nem értelmezhető. Próbálj hosszabb számot tárcsázni.'
    };
  }

  return {
    status: 'kicsöngött',
    transcript: 'A szám hosszan kicsöngött, de senki nem vette fel.'
  };
}
