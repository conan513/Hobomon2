import {
  DEFAULT_PLAYER_BACKSTORY,
  MapNpc,
  PhoneSmsThread,
  PlayerBackstory,
  QuestProgressState,
  ZoneId
} from '../types/game';

export type CampaignActId = 'act1' | 'act2' | 'act3';

export interface QuestEvalContext {
  questProgress: QuestProgressState;
  defeatedTrainers: Record<string, boolean>;
  claimedGifts: Record<string, boolean>;
  caughtCryptidShrines: Record<string, boolean>;
  smsThreads: PhoneSmsThread[];
  zoneId: ZoneId;
  partyCount: number;
  totalCaught: number;
}

export interface QuestObjectiveDef {
  id: string;
  label: string;
  hintZone?: ZoneId;
  targetNpcIds?: string[];
  targetTrainerId?: string;
  targetShrineId?: string;
  check: (ctx: QuestEvalContext) => boolean;
}

export interface QuestDef {
  id: string;
  act: CampaignActId;
  order: number;
  title: string;
  shortTitle: string;
  chapterLabel: string;
  summary: string;
  giver: string;
  /** Playable right now inside the panel district vs upcoming Blaha+ expansion. */
  isExpansionPreview?: boolean;
  /** Unlocked once all prerequisite quest IDs are completed (not necessarily claimed). */
  requires?: string[];
  objectives: QuestObjectiveDef[];
  /** Clue entry unlocked in the "K." dossier once this quest is completed. */
  clueReveal?: {
    id: string;
    title: string;
    source: string;
    text: string;
  };
  /** Banner text shown when all objectives become done. */
  completionToast: string;
}

export interface CampaignActDef {
  id: CampaignActId;
  label: string;
  subtitle: string;
  isPreview?: boolean;
}

export const CAMPAIGN_ACTS: CampaignActDef[] = [
  {
    id: 'act1',
    label: 'I. Panelház',
    subtitle: 'A titokzatos síp és a lakótelepi nyomozás'
  },
  {
    id: 'act2',
    label: 'II. Blaha',
    subtitle: 'Aluljáró & Kőbánya-Alsó (hamarosan)'
  },
  {
    id: 'act3',
    label: 'III. Finálé',
    subtitle: 'A 4 kriptid és „K.” kilétének felfedése'
  }
];

export interface DossierClue {
  id: string;
  title: string;
  source: string;
  text: string;
}

/**
 * Virtual progress flags recorded in questProgress.talkedNpcs when the player
 * talks to a witness while their corresponding investigation quest is unlocked.
 * This prevents accidentally skipping ahead in the story by chatting with a
 * shopkeeper before learning why they matter.
 */
export const QUEST_WITNESS_FLAGS = {
  zugkocsma: '_lead_zugkocsma',
  trafik: '_lead_trafik',
  garage4: '_lead_garage4',
  playground: '_lead_playground',
  blahaGate: '_blaha_gate_checked'
} as const;

export const KEY_ITEM_IDS = {
  coaster: 'k_sorosalatet',
  pawnReceipt: 'zalogcedula_garazs4'
} as const;

export interface DialogueChoice {
  id: string;
  label: string;
  badge?: string;
  responseLines: string[];
  grantFlags?: string[];
  grantItems?: { itemId: string; count: number }[];
  toastText?: string;
  /** Optional action executed right after the choice response finishes (or immediately if responseLines is empty). */
  afterAction?: 'shop' | 'pawn' | 'close' | 'battle';
  /** If true, marks this choice as presenting an investigation clue (highlights button in amber). */
  isClueChoice?: boolean;
}

export const CAMPAIGN_QUESTS: QuestDef[] = [
  // ======================== ACT I — PANELHÁZ (PLAYABLE NOW) ========================
  {
    id: 'q1_leave_home',
    act: 'act1',
    order: 1,
    title: 'Ki a lakásból!',
    shortTitle: 'Ki a 4. emeletre',
    chapterLabel: 'Prológus · 4. emelet',
    summary:
      'A tegnapi rézsípszó óta a kukákból elözönlötték a házat a Csövimonok — a fürdődben is megbújt egy. Lépj ki a folyosóra, és kérdezd meg Lépcsőházi Lacit, miért szelídít mindenki csapatot!',
    giver: 'Lépcsőházi Laci',
    objectives: [
      {
        id: 'q1_visit_f4',
        label: 'Lépj ki a 4. emeleti folyosóra',
        hintZone: 'panel',
        check: (ctx) => Boolean(ctx.questProgress.visitedZones.panel || ctx.zoneId === 'panel')
      },
      {
        id: 'q1_talk_laci',
        label: 'Beszélj Lépcsőházi Lacival a folyosón',
        hintZone: 'panel',
        targetNpcIds: ['panel_laci'],
        check: (ctx) =>
          Boolean(ctx.questProgress.talkedNpcs.panel_laci || ctx.claimedGifts.gift_panel_laci)
      },
      {
        id: 'q1_visit_f3',
        label: 'Menj le Laci tippje alapján a 3. emeletre',
        hintZone: 'panel_f3',
        check: (ctx) =>
          Boolean(ctx.questProgress.visitedZones.panel_f3 || ctx.zoneId === 'panel_f3')
      }
    ],
    completionToast:
      'Következő irány: menj le a 3. emeletre, és keresd meg Bódult Bélát!',
    clueReveal: {
      id: 'clue_panel_commotion',
      title: 'Éjszakai sípszó és a csöves-invázió',
      source: 'Lépcsőházi Laci (4. em.)',
      text: 'A tegnapi éles sípszó felverte a környék összes kukájából a Csövimonokat. Azóta a lakók aprópénzzel és cigivel szelídítenek maguknak társakat önvédelemből — és egyre több emeleten ezzel intézik el a vitákat.'
    }
  },
  {
    id: 'q2_elevator_guard',
    act: 'act1',
    order: 2,
    title: 'A lift kulcsa és a sípszó',
    shortTitle: 'Lift őrei legyőzése',
    chapterLabel: 'I. Fejezet · 3–2. emelet',
    summary:
      'Laci a harmadikra küldött, ahol Bódult Béla őrzi a lejáratot. Beszélj vele, kérdezd ki Kíváncsi Janit a másodikon, és szerezd meg a lift kulcsát Őrmester Pistától!',
    giver: 'Lépcsőházi Laci → Bódult Béla',
    requires: ['q1_leave_home'],
    objectives: [
      {
        id: 'q2_defeat_bela',
        label: 'Győzd le Bódult Bélát a 3. emeleten, hogy valljon',
        hintZone: 'panel_f3',
        targetNpcIds: ['panel_bela'],
        targetTrainerId: 'panel_bela',
        check: (ctx) => Boolean(ctx.defeatedTrainers.panel_bela)
      },
      {
        id: 'q2_talk_jani',
        label: 'Kérdezd ki Kíváncsi Janit a 2. emeleti lifttérben',
        hintZone: 'panel_lift',
        targetNpcIds: ['panel_jani'],
        check: (ctx) =>
          Boolean(ctx.questProgress.talkedNpcs.panel_jani || ctx.claimedGifts.gift_panel_jani)
      },
      {
        id: 'q2_defeat_pista',
        label: 'Győzd le Őrmester Pistát és nyisd ki a liftet',
        hintZone: 'panel_lift',
        targetNpcIds: ['panel_pista'],
        targetTrainerId: 'panel_pista',
        check: (ctx) => Boolean(ctx.defeatedTrainers.panel_pista)
      }
    ],
    clueReveal: {
      id: 'clue_pista_whistle',
      title: 'A kapucnis alak és a síp',
      source: 'Béla, Jani & Pista (3–2. em.)',
      text: 'Mindhárman megerősítették: egy éles sípszó húzta ide őket, Pista pedig látott egy kapucnis alakot, aki menekülés közben elejtett valamit a földszinti postaládák alatt.'
    },
    completionToast: 'A lift kinyílt! Irány le a földszinti postaládákhoz.'
  },
  {
    id: 'q3_lobby_whistle',
    act: 'act1',
    order: 3,
    title: 'A „K.” pecsétje',
    shortTitle: 'Földszinti cédula',
    chapterLabel: 'I. Fejezet · Földszint',
    summary:
      'Jani és Pista szerint a kapucnis alak valami gyanúsat hagyott a földszinti postaládák alatt. Liftezz le a kapualjba, vizsgáld meg, és kövesd a nyomot ki a térre!',
    giver: 'Őrmester Pista',
    requires: ['q2_elevator_guard'],
    objectives: [
      {
        id: 'q3_visit_lobby',
        label: 'Érj le lifttel a földszinti kapualjba',
        hintZone: 'panel_lobby',
        check: (ctx) =>
          Boolean(ctx.questProgress.visitedZones.panel_lobby || ctx.zoneId === 'panel_lobby')
      },
      {
        id: 'q3_read_note',
        label: 'Vizsgáld meg a Gyűrött Szórólap & Síp nyomot',
        hintZone: 'panel_lobby',
        targetNpcIds: ['panel_clue_note'],
        check: (ctx) =>
          Boolean(ctx.questProgress.talkedNpcs.panel_clue_note || ctx.claimedGifts.gift_panel_clue)
      },
      {
        id: 'q3_exit_courtyard',
        label: 'Kövesd a kiszórt borszemet ki a panel előtti térre',
        hintZone: 'panel_courtyard',
        check: (ctx) =>
          Boolean(
            ctx.questProgress.visitedZones.panel_courtyard || ctx.zoneId === 'panel_courtyard'
          )
      }
    ],
    clueReveal: {
      id: 'clue_k_note',
      title: 'A cédula és a sörösalátét',
      source: 'Postaládák (Földszint)',
      text: '„Szállítsd őket a Blaha alá még ma éjjel. A síp és az édes csalétek mindent elintéz. — K.” Alatta egy nedves „Pincei Zugkocsma” sörösalátét hevert, vörös „K.” ujjlenyomattal.'
    },
    completionToast: 'Új nyom: a nedves sörösalátét a Pincei Zugkocsmába mutat!'
  },
  {
    id: 'q4_zugkocsma_lead',
    act: 'act1',
    order: 4,
    title: 'A sörösalátét nyoma',
    shortTitle: 'Pincei Zugkocsma',
    chapterLabel: 'II. Fejezet · Tároló & Pince',
    summary:
      'A postaládák alatt talált sörösalátét a Pincei Zugkocsmából való, és a kiszórt borcseppek is balra, a tároló felé vezetnek. Menj le a pincébe (05–10 / 14–24), és mutasd meg az alátétet Béci bácsinak vagy Sanyinak!',
    giver: 'Sörösalátét (Kapualj)',
    requires: ['q3_lobby_whistle'],
    objectives: [
      {
        id: 'q4_visit_storage',
        label: 'Menj balra a térről a Szemetes- és Értéktárolóhoz',
        hintZone: 'panel_storage',
        check: (ctx) =>
          Boolean(ctx.questProgress.visitedZones.panel_storage || ctx.zoneId === 'panel_storage')
      },
      {
        id: 'q4_visit_pub',
        label: 'Lépj le a Pincei Zugkocsmába (nyitva: 05–10, 14–24)',
        hintZone: 'panel_zugkocsma',
        check: (ctx) =>
          Boolean(
            ctx.questProgress.visitedZones.panel_zugkocsma || ctx.zoneId === 'panel_zugkocsma'
          )
      },
      {
        id: 'q4_defeat_sanyi',
        label: 'Mutasd meg az alátétet Aranyláncos Sanyinak, és győzd le párbajban',
        hintZone: 'panel_zugkocsma',
        targetNpcIds: ['pub_tattoo'],
        targetTrainerId: 'pub_tattoo',
        check: (ctx) => Boolean(ctx.defeatedTrainers.pub_tattoo)
      }
    ],
    clueReveal: {
      id: 'clue_pub_witness',
      title: 'A kapucnis futár útja',
      source: 'Aranyláncos Sanyi (Zugkocsma)',
      text: 'Miután legyőzted Sanyi csapatát, kibökte: egy ideges futár ugyanolyan „K.”-pecsétes számlával kérdezte, merre van a Nemzeti Dohánybolt — két egész karton Koccintóst akart venni még zárás előtt.'
    },
    completionToast: 'Sanyi bevallotta: a futár a parkolón túli Trafikba sietett!'
  },
  {
    id: 'q5_trafik_lead',
    act: 'act1',
    order: 5,
    title: 'A dohánybolti számla',
    shortTitle: 'Nemzeti Dohánybolt',
    chapterLabel: 'II. Fejezet · Parkoló & Trafik',
    summary:
      'A Zugkocsmában kiderült, hogy a „K.”-s futár két karton Koccintósért átment a parkolón túli Nemzeti Dohányboltba. Keress rá Trafikos Pityura (06–12 / 13–19), hátha maradt nála valami a fickóról!',
    giver: 'Bajszos Béci / Aranyláncos Sanyi',
    requires: ['q4_zugkocsma_lead'],
    objectives: [
      {
        id: 'q5_visit_parking',
        label: 'Vágj át keletre a Lakótelepi Parkolón',
        hintZone: 'panel_parking',
        check: (ctx) =>
          Boolean(ctx.questProgress.visitedZones.panel_parking || ctx.zoneId === 'panel_parking')
      },
      {
        id: 'q5_defeat_pityu',
        label: 'Győzd le Trafikos Pityut (06–12, 13–19) a zálogcéduláért',
        hintZone: 'panel_trafik',
        targetNpcIds: ['trafik_shopkeeper'],
        targetTrainerId: 'trafik_shopkeeper',
        check: (ctx) => Boolean(ctx.defeatedTrainers.trafik_shopkeeper)
      }
    ],
    clueReveal: {
      id: 'clue_trafik_receipt',
      title: 'A 4-es garázs zálogcédulája',
      source: 'Trafikos Pityu (Nemzeti Dohánybolt)',
      text: 'Miután bizonyítottad egy párbajban, hogy nem rendőr vagy, Pityu átadta a futár elejtett zálogcéduláját: a hátulján „4-ES GARÁZS” pecsét virított, egy összekarcolt rézsíp-tartozék sorszámával.'
    },
    completionToast: 'Új nyom: megszerezted a 4-es garázs zálogcéduláját Pityutól!'
  },
  {
    id: 'q6_garage4_lead',
    act: 'act1',
    order: 6,
    title: 'A 4-es garázs nyugtája',
    shortTitle: 'Éjszakai Zacis',
    chapterLabel: 'II. Fejezet · Garázssor',
    summary:
      'Trafikos Pityu egy elejtett zálogcédulát adott, amin a 4-es garázs pecsétje áll. Menj fel a parkolóból a Garázssorba, és várd meg az estét (22:00–05:00), hogy megmutasd Zacis Gyulának!',
    giver: 'Trafikos Pityu',
    requires: ['q5_trafik_lead'],
    objectives: [
      {
        id: 'q6_visit_garages',
        label: 'Menj fel a parkolóból a Garázssorba',
        hintZone: 'panel_garages',
        check: (ctx) =>
          Boolean(ctx.questProgress.visitedZones.panel_garages || ctx.zoneId === 'panel_garages')
      },
      {
        id: 'q6_defeat_gyula',
        label: 'Győzd le Zacis Gyulát (nyitva: 22–05), hogy valljon',
        hintZone: 'panel_garage4',
        targetNpcIds: ['garage4_pawnkeeper'],
        targetTrainerId: 'garage4_pawnkeeper',
        check: (ctx) => Boolean(ctx.defeatedTrainers.garage4_pawnkeeper)
      }
    ],
    clueReveal: {
      id: 'clue_garage_whistle',
      title: 'A rézsípok titkos megrendelése',
      source: 'Zacis Gyula (4-es garázs)',
      text: 'A párbaj után Gyula bevallotta: a nyugta egy láda egyedi rézsíphoz tartozik, amit készpénzben fizettek ki „K.” aláírással. A mai utolsó átadás a déli játszótéri kapunál lesz.'
    },
    completionToast: 'Gyula elárulta: az utolsó átadás a déli játszótéri kapunál történik!'
  },
  {
    id: 'q7_playground_gate',
    act: 'act1',
    order: 7,
    title: 'A déli kapu',
    shortTitle: 'Blaha-kijárat nyomozása',
    chapterLabel: 'I. Felvonás Finálé · Játszótér',
    summary:
      'Gyula szerint az egész szállítmány a déli játszótéri kapun át megy a Blaha irányába. Hallgasd ki Marika nénit (13–19) vagy Deszkás Dominikot (15–22), majd ellenőrizd a lezárt rácsot!',
    giver: 'Zacis Gyula',
    requires: ['q6_garage4_lead'],
    objectives: [
      {
        id: 'q7_visit_playground',
        label: 'Érj le a térről a Panel Előtti Játszótérre',
        hintZone: 'panel_playground',
        check: (ctx) =>
          Boolean(
            ctx.questProgress.visitedZones.panel_playground || ctx.zoneId === 'panel_playground'
          )
      },
      {
        id: 'q7_talk_witness',
        label: 'Kérdezd ki Marika nénit (13–19) vagy Deszkás Dominikot (15–22)',
        hintZone: 'panel_playground',
        targetNpcIds: ['playground_granny_marika', 'playground_skater_dominik'],
        check: (ctx) => Boolean(ctx.questProgress.talkedNpcs[QUEST_WITNESS_FLAGS.playground])
      },
      {
        id: 'q7_defeat_courier',
        label: 'Győzd le a „K.” Maszkos Futárt a déli kapunál',
        hintZone: 'panel_playground',
        targetNpcIds: ['playground_k_courier'],
        targetTrainerId: 'playground_k_courier',
        check: (ctx) => Boolean(ctx.defeatedTrainers.playground_k_courier)
      },
      {
        id: 'q7_check_blaha_gate',
        label: 'Ellenőrizd a lezárt déli Blaha-kijáratot',
        hintZone: 'panel_playground',
        check: (ctx) => Boolean(ctx.questProgress.talkedNpcs[QUEST_WITNESS_FLAGS.blahaGate])
      }
    ],
    clueReveal: {
      id: 'clue_k_hint',
      title: 'A „K.” terv és a Blaha-kapu',
      source: '„K.” Maszkos Futár & tanúk',
      text: 'Kiderült, miért van mindenkinél Csövimon: a rézsíp szándékosan zúdította rá őket a lakótelepre, hogy káosz legyen, miközben „K.” emberei a legerősebbeket összegyűjtik a Blaha aluljáróba. A futár kívülről rázárta a kaput.'
    },
    completionToast: 'I. Felvonás vége — a II. Felvonás a Blahán folytatódik! (Nézd meg a telefonodat.)'
  },

  // ======================== ACT II — BLAHA & KŐBÁNYA (ROADMAP / PREVIEW) ========================
  {
    id: 'q8_blaha_contact',
    act: 'act2',
    order: 8,
    title: 'Találkozás a 4-6-os síneknél',
    shortTitle: 'Blaha Lujza Tér',
    chapterLabel: 'II. Felvonás · Blaha (hamarosan)',
    summary:
      'Ha megnyílik a déli kapu, lépj ki a Blaha Lujza Térre! Professzor Tibi bácsi ismeri a rézsíp frekvenciáját — de előbb túl kell jutnod BKK Ellenőr Zsoltin.',
    giver: 'Professzor Tibi bácsi',
    isExpansionPreview: true,
    requires: ['q7_playground_gate'],
    objectives: [
      {
        id: 'q8_visit_blaha',
        label: 'Érj el a Blaha Lujza Térre',
        hintZone: 'blaha',
        check: (ctx) => Boolean(ctx.questProgress.visitedZones.blaha)
      },
      {
        id: 'q8_talk_tibi',
        label: 'Beszélj Professzor Tibi bácsival',
        hintZone: 'blaha',
        targetNpcIds: ['prof_tibi'],
        check: (ctx) => Boolean(ctx.questProgress.talkedNpcs.prof_tibi || ctx.claimedGifts.gift_prof_tibi)
      },
      {
        id: 'q8_defeat_zsolti',
        label: 'Győzd le BKK Ellenőr Zsoltit',
        hintZone: 'blaha',
        targetNpcIds: ['bkk_zsolti'],
        targetTrainerId: 'bkk_zsolti',
        check: (ctx) => Boolean(ctx.defeatedTrainers.bkk_zsolti)
      }
    ],
    clueReveal: {
      id: 'clue_blaha_hub',
      title: 'A Blaha alatti elosztóközpont',
      source: 'Professzor Tibi bácsi',
      text: 'A rézsípok hangját egy ismeretlen, kelet felől érkező jelforrás erősíti fel az aluljáróban.'
    },
    completionToast: 'Küldetés kész: „Találkozás a 4-6-os síneknél”!'
  },
  {
    id: 'q9_kobanya_syndicate',
    act: 'act2',
    order: 9,
    title: 'Kőbánya-Alsó és a Szopófantom',
    shortTitle: 'Talponálló & 1. Kriptid',
    chapterLabel: 'II. Felvonás · Kőbánya (hamarosan)',
    summary:
      'Kelet felé Kőbánya-Alsó udvarán tűntek fel a „K.”-pecsétes ládák. Győzd le Közterületes Gézát, és nézz szembe az első nagy kriptiddel a rozsdás Csepel oltárnál!',
    giver: 'Közterületes Géza',
    isExpansionPreview: true,
    requires: ['q8_blaha_contact'],
    objectives: [
      {
        id: 'q9_defeat_geza',
        label: 'Győzd le Közterületes Gézát',
        hintZone: 'kobanya',
        targetNpcIds: ['kozter_geza'],
        targetTrainerId: 'kozter_geza',
        check: (ctx) => Boolean(ctx.defeatedTrainers.kozter_geza)
      },
      {
        id: 'q9_shrine_szopofantom',
        label: 'Szállj szembe a Kőbányai Szopófantommal',
        hintZone: 'kobanya',
        targetNpcIds: ['shrine_szopofantom'],
        targetShrineId: 'shrine_szopofantom',
        check: (ctx) => Boolean(ctx.caughtCryptidShrines.shrine_szopofantom)
      }
    ],
    clueReveal: {
      id: 'clue_kobanya_factory',
      title: 'A kőbányai átjátszó',
      source: 'Kőbánya-Alsó Oltár',
      text: 'A sípok mögött valami sokkal nagyobb áll — az első pecsétet megtörve a jel észak felé, a puszta irányába ugrik.'
    },
    completionToast: 'Küldetés kész: „Kőbánya-Alsó és a Szopófantom”!'
  },

  // ======================== ACT III — HORTOBÁGY & MÁTRA–BALATON (FINALE PREVIEW) ========================
  {
    id: 'q10_hortobagy_owl',
    act: 'act3',
    order: 10,
    title: 'A pusztai rézcsengés',
    shortTitle: 'Hortobágy & Bagoly',
    chapterLabel: 'III. Felvonás · Hortobágy (hamarosan)',
    summary:
      'A Blaha északi alagútján túl a Hortobágyi Csárda udvara őrzi a második kriptidet. Bizonyíts Csárdás Icuka néninek, majd kutasd fel az Odvas Rézfa Szentélyt!',
    giver: 'Csárdás Icuka néni',
    isExpansionPreview: true,
    requires: ['q9_kobanya_syndicate'],
    objectives: [
      {
        id: 'q10_defeat_icuka',
        label: 'Győzd le Csárdás Icuka néni bográcsbrigádját',
        hintZone: 'hortobagy',
        targetNpcIds: ['csardas_icuka'],
        targetTrainerId: 'csardas_icuka',
        check: (ctx) => Boolean(ctx.defeatedTrainers.csardas_icuka)
      },
      {
        id: 'q10_shrine_bagoly',
        label: 'Fogd be a Rézfaszú Baglyot',
        hintZone: 'hortobagy',
        targetNpcIds: ['shrine_bagoly'],
        targetShrineId: 'shrine_bagoly',
        check: (ctx) => Boolean(ctx.caughtCryptidShrines.shrine_bagoly)
      }
    ],
    clueReveal: {
      id: 'clue_hortobagy_seal',
      title: 'A második pecsét',
      source: 'Odvas Rézfa Szentély',
      text: 'A rézcsengés frekvenciája elárulja a végső gyülekezőhelyet — minden szál a Mátra és a Balaton között ér össze.'
    },
    completionToast: 'Küldetés kész: „A pusztai rézcsengés”!'
  },
  {
    id: 'q11_matra_finale',
    act: 'act3',
    order: 11,
    title: 'A végső pecsét: Ki az a „K.”?',
    shortTitle: 'Mátra & Balaton Finálé',
    chapterLabel: 'Finálé · Mátra–Balaton (hamarosan)',
    summary:
      'Állítsd meg a két legnagyobb legendás kriptidet — a Mátrai Farkasembert és a Balatoni Harcsaszörnyet —, és végre lehull a lepel arról, ki mozgatta a szálakat a sípszó és a „K.” pecsét mögött!',
    giver: 'Saját nyomozás',
    isExpansionPreview: true,
    requires: ['q10_hortobagy_owl'],
    objectives: [
      {
        id: 'q11_shrine_farkasember',
        label: 'Fogd be a Mátrai Farkasembert',
        hintZone: 'matra_balaton',
        targetNpcIds: ['shrine_farkasember'],
        targetShrineId: 'shrine_farkasember',
        check: (ctx) => Boolean(ctx.caughtCryptidShrines.shrine_farkasember)
      },
      {
        id: 'q11_shrine_harcsaszorny',
        label: 'Fogd be a Balatoni Harcsaszörnyet',
        hintZone: 'matra_balaton',
        targetNpcIds: ['shrine_harcsaszorny'],
        targetShrineId: 'shrine_harcsaszorny',
        check: (ctx) => Boolean(ctx.caughtCryptidShrines.shrine_harcsaszorny)
      }
    ],
    clueReveal: {
      id: 'clue_k_identity',
      title: 'A „K.” rejtély lezárva',
      source: 'Kampány Finálé',
      text: 'A titkos pecsét és a sípszó ügyének valódi felelőse végre lelepleződik — részletek a teljes játékban!'
    },
    completionToast: 'Gratulálunk! Teljesítetted a Blaha Krónikák teljes kampányát!'
  }
];

export interface EvaluatedObjective extends QuestObjectiveDef {
  done: boolean;
}

export interface EvaluatedQuest {
  def: QuestDef;
  objectives: EvaluatedObjective[];
  doneCount: number;
  totalCount: number;
  isUnlocked: boolean;
  isComplete: boolean;
}

export function evaluateAllQuests(ctx: QuestEvalContext): EvaluatedQuest[] {
  const doneById = new Map<string, boolean>();
  const prelim = CAMPAIGN_QUESTS.map((def) => {
    const objectives = def.objectives.map((o) => ({
      ...o,
      done: o.check(ctx)
    }));
    const doneCount = objectives.filter((o) => o.done).length;
    const isComplete = doneCount === objectives.length;
    doneById.set(def.id, isComplete);
    return { def, objectives, doneCount, totalCount: objectives.length, isComplete };
  });

  return prelim.map((entry) => {
    const requires = entry.def.requires || [];
    const isUnlocked = requires.every((rid) => Boolean(doneById.get(rid)));
    return {
      ...entry,
      isUnlocked
    };
  });
}

export function getUnlockedDossierClues(evaluated: EvaluatedQuest[]): DossierClue[] {
  return evaluated
    .filter((q) => q.isComplete && q.def.clueReveal)
    .map((q) => q.def.clueReveal!);
}

export function pickDefaultTrackedQuestId(
  evaluated: EvaluatedQuest[],
  _currentTrackedId?: string | null
): string | null {
  const activeAct1 = evaluated.find(
    (q) => q.isUnlocked && !q.isComplete && !q.def.isExpansionPreview
  );
  if (activeAct1) return activeAct1.def.id;
  return null;
}

export interface SyncedNpcDialogueResult {
  lines: string[];
  extraFlags: string[];
  extraItems?: { itemId: string; count: number }[];
  extraToast?: string;
  choices?: DialogueChoice[];
  afterAction?: 'shop' | 'pawn' | 'close' | 'battle';
}

/**
 * Builds context-aware Hungarian dialogue that stays strictly synchronized with
 * the player's current investigation step, explicitly explaining WHY each NPC
 * sends the player to the next specific person or location, and letting the
 * player actively present collected evidence via dialogue choices.
 */
export function buildSyncedNpcDialogue(
  npc: MapNpc,
  evaluated: EvaluatedQuest[],
  opts: {
    defeated: boolean;
    giftAlreadyClaimed: boolean;
    zoneAmbientTheme: string;
    inventory?: Record<string, number>;
  }
): SyncedNpcDialogueResult {
  const qById = Object.fromEntries(evaluated.map((q) => [q.def.id, q]));
  const isDone = (id: string) => Boolean(qById[id]?.isComplete);
  const isUnlocked = (id: string) => Boolean(qById[id]?.isUnlocked);
  const inv = opts.inventory || {};
  const hasCoaster = (inv[KEY_ITEM_IDS.coaster] || 0) > 0;
  const hasPawnReceipt = (inv[KEY_ITEM_IDS.pawnReceipt] || 0) > 0;

  const q1Done = isDone('q1_leave_home');
  const q2Done = isDone('q2_elevator_guard');
  const q3NoteFound = Boolean(qById.q3_lobby_whistle?.objectives.find((o) => o.id === 'q3_read_note')?.done);
  const q3Done = isDone('q3_lobby_whistle');
  const q4Unlocked = isUnlocked('q4_zugkocsma_lead');
  const q4Done = isDone('q4_zugkocsma_lead');
  const q5Unlocked = isUnlocked('q5_trafik_lead');
  const q5Done = isDone('q5_trafik_lead');
  const q6Unlocked = isUnlocked('q6_garage4_lead');
  const q6Done = isDone('q6_garage4_lead');
  const q7Unlocked = isUnlocked('q7_playground_gate');
  const q7Done = isDone('q7_playground_gate');

  const extraFlags: string[] = [];

  // ---------------- FLOOR 4: LÉPCSŐHÁZI LACI ----------------
  if (npc.id === 'panel_laci') {
    if (!q1Done) {
      return {
        extraFlags,
        lines: [
          '„Szervusz, szomszéd! Neked is bemászott egy a fürdődbe? Mióta tegnap éjjel megszólalt az a rohadt rézsíp, a környék összes kukájából elözönlötték a lépcsőházat a Csövimonok!”',
          '„Korábban mindenki békén hagyta őket az utcán, de azóta a fél ház aprópénzzel meg cigivel szelídít magának párat — önvédelemből, meg mert itt már ezzel intéznek el minden vitát a folyosón.”',
          '„Hajnalban léptek dübörögtek le a jobb oldali lépcsőn Bódult Béla ajtajáig. ' +
            (opts.giftAlreadyClaimed
              ? 'Menj le a harmadikra és kérdezd ki Bélát, mit látott!”'
              : 'Fogadd el ezt a 2 Marék Aprópénzt új társak befogására — aztán irány le a harmadikra Bélához!”')
        ]
      };
    }
    return {
      extraFlags,
      lines: [
        '„Már visszajöttél? Ha tényleg kiderül, ki fütyörészett itt éjszaka, nekem szólj elsőnek!”',
        '„A lift még lent van, én addig figyelem a folyosót.”'
      ]
    };
  }

  // ---------------- FLOOR 3: BÓDULT BÉLA ----------------
  if (npc.id === 'panel_bela') {
    if (opts.defeated) {
      return {
        extraFlags,
        lines: [
          '„Jó, jó, békén hagylak… Esküszöm, én se önszántamból állok itt a sötétben!”',
          '„Hajnalban arra riadtam, hogy valami fura sípszó húzta fel a csöveseket a másodikról. Kíváncsi Jani ott szokott lógni a lifttérben — menj le hozzá a jobb oldali lépcsőn, ő állítólag látta, ki zárta le a liftet!”'
        ]
      };
    }
    return {
      extraFlags,
      lines: [
        '„Hé, te vagy a negyedikről?! Hajnalban a kukámból mászott ki ez a két jószág — két ötvenesért azóta velem őrzik a harmadik emeletet!”',
        '„Ebben a bolondériában nem bízom senkiben — mutasd egy párbajban, hogy te sem a sípos bandával vagy, aztán elmondom, mit láttam itt éjjel!”'
      ]
    };
  }

  // ---------------- FLOOR 2: KÍVÁNCSI JANI ----------------
  if (npc.id === 'panel_jani') {
    if (q2Done) {
      return {
        extraFlags,
        lines: [
          '„Szép volt, hogy átjutottál Pistán! Ahogy mondtam, ha leérsz a földszintre, nézd meg a postaládák alatt, mit hagyott ott az a kapucnis alak.”'
        ]
      };
    }
    return {
      extraFlags,
      lines: [
        '„Pszt! Régen is kóboroltak itt Csövimonok, de a tegnapi sípszó óta teljesen elszabadultak — most már mindenki falkát nevel, mint valami biztonsági szolgálatot.”',
        '„Egy kapucnis fazon szaladt le az éjjel egy síppal a kezében. Őrmester Pista is összeszedett hármat a lift elé, és idegességében lezárta a kaput! Csak úgy enged le, ha legyőzöd.”',
        opts.giftAlreadyClaimed
          ? '„Amint kinyílik a lift, a földszinten feltétlen nézd meg a postaládák alját — mintha a kapucnis elejtett volna ott egy nedves cédulát!”'
          : '„Tessék, fogd ezt a 2 szál Töltött Cigit — jól jön, ha gyengítés után új társat fognál be (★ Csillogót ne engedj el!). Győzd le Pistát, aztán irány a földszinti postaládák!”'
      ]
    };
  }

  // ---------------- FLOOR 2: ŐRMESTER PISTA ----------------
  if (npc.id === 'panel_pista') {
    if (opts.defeated) {
      return {
        extraFlags,
        lines: [
          '„Fúj, rendben, igazad volt… Én tényleg azért zártam le a liftet, mert berezeltem.”',
          '„Láttam azt a kapucnis figurát lerohanni a kapualjba! Mielőtt kiszökött a térre, bedugott egy ázott, pecsétes cédulát a földszinti postaládák alá. Menj le lifttel és nézd meg — itt valami bűzlik!”'
        ]
      };
    }
    return {
      extraFlags,
      lines: [
        '„Állj meg! Az éjszakai balhé után én szedtem össze ezt a három jószágot a folyosóról egy doboz cigiért — amíg nem jön erősítés, ők a szolgálati osztagom!”',
        '„A sípszó meg az olcsó bor szaga rántott össze minket a Blaha felől. Amíg nem bizonyítod egy párbajban, hogy bírod a kiképzést, nem engedek le a földszintre!”'
      ]
    };
  }

  // ---------------- GROUND FLOOR: CLUE NOTE ----------------
  if (npc.id === 'panel_clue_note') {
    const extraItems = !hasCoaster ? [{ itemId: KEY_ITEM_IDS.coaster, count: 1 }] : undefined;
    return {
      extraFlags,
      extraItems,
      extraToast: !hasCoaster
        ? 'Eltetted a bizonyítékot: „K.”-pecsétes sörösalátét & cédula (Táska › K)!'
        : undefined,
      lines: [
        'A postaládák alá egy ázott, vörös pecsétes cédula szorult: „Szállítsd őket a Blaha alá még ma éjjel. A síp és az édes csalétek mindent elintéz. — K.”',
        'Alatta egy rozsdamentes síp, egy bontatlan Koccintós… és egy nedves sörösalátét fekszik a „Pincei Zugkocsma” logójával! A sarka csupa vörös pecsétfolt.',
        !hasCoaster
          ? 'Elraktad a táskádba a „K.”-pecsétes sörösalátétet és cédulát! A kiömlött borcseppek kifelé vezetnek a térre — érdemes a bal oldali Pincei Zugkocsmában megmutatni a csaposnak.'
          : 'Már elraktad a táskádba a „K.”-pecsétes sörösalátétet és cédulát. Vidd el a bal oldali Pincei Zugkocsmába, és kérdezd meg a csapost, felismeri-e a jelet!'
      ]
    };
  }

  // ---------------- COURTYARD AMBIENT WITNESSES ----------------
  if (
    q3NoteFound &&
    !q4Done &&
    (npc.id === 'courtyard_jogger_attila' ||
      npc.id === 'courtyard_dog_gizi' ||
      npc.id === 'courtyard_night_karcsi' ||
      npc.id.startsWith('courtyard_pigeon_'))
  ) {
    const leadLine =
      npc.id === 'courtyard_jogger_attila'
        ? '„Hajnalban kardió közben láttam egy kapucnis arcot egy ládával balra, a tároló mellé suhanni — szerintem lement a Pincei Zugkocsmába!”'
        : npc.id === 'courtyard_dog_gizi'
        ? '„Csipetke is megugatta hajnalban! Egy sietős alak csörömpölt el balra, a szeméttároló melletti pincelejáró felé, és dőlt belőle a Koccintós szaga.”'
        : npc.id === 'courtyard_night_karcsi'
        ? '„Pszt… ott balra a tárolónál megy le a lépcső a Pincei Zugkocsmába. Hajnalban hallottam, hogy valaki nagy sietve ládákat pakolt odalent.”'
        : '„Gúú! A kapualjból kiszaladó árny balra, a tárolónál lévő pinceajtó felé tűnt el — egy boros szagú ládát cipelt!”';
    return {
      extraFlags,
      lines: [npc.dialogue[0], leadLine]
    };
  }

  // ---------------- STORAGE: LOMIZÓS FERKÓ ----------------
  if (npc.id === 'storage_lomizo_ferko') {
    if (q3NoteFound && !q4Done) {
      return {
        extraFlags,
        lines: [
          ...npc.dialogue.slice(0, 1),
          '„Egyébként fura éjszaka volt: pont itt mellettem szaladt le egy kapucnis alak a lépcsőn a Pincei Zugkocsmába, egy vörös pecsétes kartondobozzal a hóna alatt.”',
          '„A pince lent 05–10 és 14–24 között van nyitva — Bajszos Béci és a kártyás Sanyi biztos látták, ki volt az!”'
        ]
      };
    }
    if (!q3Done) {
      return {
        extraFlags,
        lines: [
          ...npc.dialogue,
          '„Ja, hajnalban fura sípszót hallottam a lépcsőház felől, de sötét volt. Nézz szét bent a panelben, mi történt!”'
        ]
      };
    }
    return { extraFlags, lines: npc.dialogue };
  }

  // ---------------- ZUGKOCSMA: BAJSZOS BÉCI ----------------
  if (npc.id === 'pub_bartender') {
    if (q4Unlocked && !q4Done && hasCoaster) {
      return {
        extraFlags,
        lines: [
          '„Szervusz, öregem! Fröccs, sör vagy kis feles? Hitel nincs — oda van írva háromszor is!”'
        ],
        choices: [
          {
            id: 'show_coaster_beci',
            label: 'Nem ismered ezt a „K.” szimbólumot a sörösalátéten?',
            badge: 'Alátét',
            isClueChoice: true,
            afterAction: 'close',
            responseLines: [
              '*leteszed a nedves „K.”-pecsétes sörösalátétet a pultra* „…Halkabban, öregem! Én csak a fröccsöt csapoltam — Aranyláncos Sanyi a bal asztalnál beszélt közelről azzal a kapucnis futárral!”',
              '„Menj oda Sanyihoz, de készülj fel: ő nem beszél ingyen, előbb egy rendes Csövimon-párbajban kell bizonyítanod! (Ha elfáradt a csapatod, 300 Ft-ért helyreraklak titeket.)”'
            ]
          },
          {
            id: 'casual_drink_beci',
            label: 'Csak benéztem egy italra.',
            afterAction: 'close',
            responseLines: [
              '„Reggel öttől tízig toljuk, aztán négy óra pihenés, kettőtől éjfélig megint ég a lámpa. Egy fröccs-kör 300 Ft, és mindannyian helyrejöttök!”'
            ]
          }
        ]
      };
    }
    if (q4Done && !q5Done) {
      return {
        extraFlags,
        lines: [
          '„Ahogy Sanyi is megmondta: a ‚K.’-s futár innen egyenesen a parkolón túli Nemzeti Dohányboltba sietett két karton Koccintósért.”',
          '„Beszélj Trafikos Pityuval (06–12 / 13–19 között van nyitva) — de jól szereld fel a csapatodat előtte!”'
        ]
      };
    }
    return { extraFlags, lines: npc.dialogue };
  }

  // ---------------- ZUGKOCSMA: ARANYLÁNCOS SANYI ----------------
  if (npc.id === 'pub_tattoo') {
    if (opts.defeated) {
      return {
        extraFlags,
        afterAction: 'close',
        lines: [
          '„*szipog* Rendben, rendben, keményebb a csapatod, mint gondoltam… Ne verd szét a kártyaasztalt!”',
          '„A ‚K.’-pecsétes srác két karton Koccintóst akart szerezni még zárás előtt — innen egyenesen Trafikos Pityuhoz rohant a parkolón túli Nemzeti Dohányboltba!”'
        ]
      };
    }
    if (q4Unlocked && !q4Done && hasCoaster) {
      return {
        extraFlags,
        lines: [
          '„Ne lesd a lapjaimat, tesó! Ha nem akarsz bajt, maradj a pultnál és igyál egy sört.”'
        ],
        choices: [
          {
            id: 'show_coaster_sanyi',
            label: 'Ismerős ez a „K.”-pecsétes alátét? Nyomozok!',
            badge: 'Párbaj',
            isClueChoice: true,
            afterAction: 'battle',
            responseLines: [
              '*ránéz az elé rakott alátétre és feláll* „…Túl sokat kérdezősködsz a ‚K.’-s ügyről, kölyök! Mióta elszabadultak a pincéből a Csövimonok, itt az asztalnál már azokkal tartjuk a tétet — és ők tartják távol a spicliket is.”',
              '„Ezt a hármat én neveltem a pincelejáróból (Lv 4–5). Előbb győzz le, aztán beszélhetünk!”'
            ]
          },
          {
            id: 'casual_sanyi',
            label: 'Semmi, még felkészülök.',
            afterAction: 'close',
            responseLines: [
              '„Okos döntés. Erősítsd meg a csapatodat — Béci 300 Ft-ért felgyógyít a pultnál.”'
            ]
          }
        ]
      };
    }
    return { extraFlags, afterAction: 'close', lines: npc.dialogue };
  }

  // ---------------- ZUGKOCSMA: OTHER PATRONS ----------------
  if (
    q4Unlocked &&
    !q4Done &&
    (npc.id === 'pub_tattoo2' ||
      npc.id === 'pub_punk' ||
      npc.id === 'pub_punk2' ||
      npc.id === 'pub_brawler')
  ) {
    return {
      extraFlags,
      lines: [
        npc.dialogue[0],
        '„Ha a tegnap éjszakai fura vendégre vagy kíváncsi, kérdezd meg inkább Bajszos Bécit a pultnál vagy Sanyit a bal asztalnál — ők látták közelről!”'
      ]
    };
  }

  // ---------------- PARKING WITNESSES ----------------
  if (
    q4Done &&
    !q5Done &&
    (npc.id === 'parking_mechanic_joci' ||
      npc.id === 'parking_pigeon_1' ||
      npc.id === 'parking_pigeon_2')
  ) {
    return {
      extraFlags,
      lines: [
        npc.dialogue[0],
        '„Ja, és képzeld: nemrég egy sietős, kapucnis alak rohant át itt a parkolón kelet felé, egyenesen be a Nemzeti Dohányboltba! Ki tudja, mit vett ennyire loholva.”'
      ]
    };
  }
  if (
    q5Done &&
    !q6Done &&
    (npc.id === 'parking_mechanic_joci' ||
      npc.id === 'parking_pigeon_1' ||
      npc.id === 'parking_pigeon_2')
  ) {
    return {
      extraFlags,
      lines: [
        npc.dialogue[0],
        '„Felfelé a Garázssorba nappal csendes minden — de a 4-es garázs éjjel 22:00 és 05:00 között mindig kinyit.”'
      ]
    };
  }

  // ---------------- TRAFIK: TRAFIKOS PITYU ----------------
  if (npc.id === 'trafik_shopkeeper') {
    if (q5Unlocked && !q5Done && !opts.defeated) {
      return {
        extraFlags,
        lines: [
          '„Csáó tesám! Megjött az áru, csak ne vedd észre a lejárati dátumot. Miben segíthetek?”'
        ],
        choices: [
          {
            id: 'ask_pityu_courier',
            label: 'Sanyi küldött — add át a „K.”-s futár céduláját!',
            badge: 'Párbaj',
            isClueChoice: true,
            afterAction: 'battle',
            responseLines: [
              '*megdermed* „…Sanyi küldött? Mióta beköltöztek a parkolóba a Csövimonok, a riasztó szart se ér — szotyival meg csikkel fogtam be ezt a hármat őrnek (Lv 5–6), és a ‚K.’-s futár is jól fizetett, hogy tartsam a számat!”',
              '„Honnan tudjam, hogy nem a NAV-tól jöttél?! Győzd le a biztonsági őreimet, és odaadom a 4-es garázs zálogcéduláját!”'
            ]
          },
          {
            id: 'shop_pityu',
            label: 'Előbb vásárolnék valamit a boltban.',
            afterAction: 'shop',
            responseLines: []
          }
        ]
      };
    }
    if (q5Done && !q6Done) {
      return {
        extraFlags,
        afterAction: 'shop',
        lines: [
          '„Szép meccs volt, tesám! A zálogcédulát ugye nem hagytad el? Irány észak felé a Garázssorba, éjjel 22:00 után Zacis Gyula átveszi!”',
          '„Addig nézz szét a pultnál, mit szeretnél.”'
        ]
      };
    }
    if (!q5Unlocked) {
      return {
        extraFlags,
        afterAction: 'shop',
        lines: [
          ...npc.dialogue,
          '„Mostanában fura figurák járnak errefelé… de ha konkrét nevet vagy nyomot keresel, előbb derítsd ki a Zugkocsmában, honnan jön a sípszó!”'
        ]
      };
    }
    return { extraFlags, afterAction: 'shop', lines: npc.dialogue };
  }

  // ---------------- GARAGES: TAXIS SANYI & PIGEON ----------------
  if (
    q5Done &&
    !q6Done &&
    (npc.id === 'parking_taxi_sanyi' || npc.id === 'garages_pigeon_1')
  ) {
    return {
      extraFlags,
      lines: [
        npc.id === 'parking_taxi_sanyi'
          ? '„Tudod mi volt fura tegnap éjjel? Lámpa nélkül beállt ide egy sötét furgon pont a 4-es garázs elé, és gyorsan bepakoltak valamit.”'
          : '„Gúú! A 4-es garázs előtt éjszaka nagy volt a nyüzsgés — sötétedés után (22:00–05:00) Gyula felhúzza a rolót!”',
        npc.id === 'parking_taxi_sanyi'
          ? '„Gyula csak éjjel 22:00 és 05:00 között nyit ki. Ha arra van dolgod, éjszaka kopogj be hozzá.”'
          : '„Éjszaka egész biztosan láttam ládákat becipelni oda!”'
      ]
    };
  }

  // ---------------- GARAGE 4: ZACIS GYULA ----------------
  if (npc.id === 'garage4_pawnkeeper') {
    if (q6Unlocked && !q6Done && !opts.defeated && hasPawnReceipt) {
      return {
        extraFlags,
        lines: [
          '„*köhög* Pszt, tesó! Nem kérdezem honnan van — bármit átveszek kp-ban, csak áron alul.”'
        ],
        choices: [
          {
            id: 'show_receipt_gyula',
            label: 'Nézd ezt a zálogcédulát — ki rendelte a rézsípot?',
            badge: 'Párbaj',
            isClueChoice: true,
            afterAction: 'battle',
            responseLines: [
              '*átveszi a cédulát és elkomorul* „…Ezt Pityutól szerezted?! Szerinted miért nem raboltak még ki hajnali háromkor a garázssorban? Ezek a dögök a zálogba adott roncsokból bújtak elő — ‚K.’ meg külön hagyott itt egy ütősebbet, hogy elhallgattassam a kíváncsiskodókat!”',
              '„Mutasd meg a garázsőreim ellen (3 Csövimon, Lv 6–7), hogy nem csak a szád jár!”'
            ]
          },
          {
            id: 'pawn_gyula',
            label: 'Előbb eladnék pár cuccot.',
            afterAction: 'pawn',
            responseLines: []
          }
        ]
      };
    }
    if (q6Done && !q7Done) {
      return {
        extraFlags,
        afterAction: 'pawn',
        lines: [
          '„Én szóltam, öcsém: ‚K.’ szállítmánya a déli játszótéri kapunál megy át a Blaha felé! Kérdezd ki Marika nénit (13–19) vagy Dominikot (15–22), aztán számolj le a kapunál álló futárral.”',
          '„Addig mutasd, mit szeretnél eladni.”'
        ]
      };
    }
    if (!q6Unlocked) {
      return {
        extraFlags,
        afterAction: 'pawn',
        lines: [
          ...npc.dialogue,
          '„Ha papír nélkül kérdezősködsz furcsa vevőkről, rossz ajtón kopogtatsz. Gyere vissza, ha már nyugtád is van!”'
        ]
      };
    }
    return { extraFlags, afterAction: 'pawn', lines: npc.dialogue };
  }

  // ---------------- PLAYGROUND: MARIKA NÉNI ----------------
  if (npc.id === 'playground_granny_marika') {
    if (q7Unlocked && !q7Done) {
      return {
        extraFlags,
        lines: [
          '„Na végre valaki köszön is! A harmadikról pontosan látom ám, ki szemetel a bokor mellé.”'
        ],
        choices: [
          {
            id: 'ask_marika_gate',
            label: 'Láttál itt éjjel valakit rézsíppal a déli kapunál?',
            badge: 'Nyomozás',
            isClueChoice: true,
            grantFlags: [QUEST_WITNESS_FLAGS.playground],
            responseLines: [
              '„Jaj, aranyom, nekem mondod?! Éjjel kettőkor láttam a harmadikról, ahogy valaki sötét kabátban egy hatalmas kulcscsomót csörgetett a déli rácsnál!”',
              '„Kétszer belefújt abba a fém sípba, aztán kisurrant a Blaha sárga lámpái felé — kívülről meg rázárta a kaput!”',
              opts.giftAlreadyClaimed
                ? '„Menj oda óvatosan a déli rácshoz, hátha ott maradt még valami nyom!”'
                : '„Olyan soványka vagy, aranyom! Tessék egy sajtos-tejfölös lángos — edd meg, aztán nézd meg óvatosan azt a lezárt déli Blaha-kaput!”'
            ]
          },
          {
            id: 'casual_marika',
            label: 'Csak sétálok errefelé, szép napot!',
            responseLines: [
              '„Bezzeg az én időmben ez a mászóka még ragyogott — tessék, azért egy kis lángosra mindig visszavárlak!”'
            ]
          }
        ]
      };
    }
    return { extraFlags, lines: npc.dialogue };
  }

  // ---------------- PLAYGROUND: DESZKÁS DOMINIK ----------------
  if (npc.id === 'playground_skater_dominik') {
    if (q7Unlocked && !q7Done) {
      return {
        extraFlags,
        lines: [
          '„Ja, megy a kickflip… vagyis menne, ha nem állna ki minden második betonlap öt centit.”'
        ],
        choices: [
          {
            id: 'ask_dominik_gate',
            label: 'Hallottál itt tegnap este valami fura rézsípot a kapunál?',
            badge: 'Nyomozás',
            isClueChoice: true,
            grantFlags: [QUEST_WITNESS_FLAGS.playground],
            responseLines: [
              '„Yo, bró! Hogyne hallottam volna! Tegnap este deszkázás közben pont itt a kerítésnél szólt az a durva rézsíp!”',
              '„A kapu túloldalán villogott egy fekete kocsi, valaki rádión azt mondta ‚K. már bent van az aluljáróban’, aztán kívülről bezárták a rácsot. Egy leszakadt cédulát is fújt be a szél: ‚Blaha Lujza Tér — aluljáró’.”',
              '„Nézz oda a déli rácsra! Most sajnos még zárva van, de onnan jön az egész balhé.”'
            ]
          },
          {
            id: 'casual_dominik',
            label: 'Jó gurulást!',
            responseLines: [
              '„Köszi, tesó! Marika néni úgyis mindjárt szól, hogy hangos a kerék.”'
            ]
          }
        ]
      };
    }
    return { extraFlags, lines: npc.dialogue };
  }

  // ---------------- PLAYGROUND: „K.” MASZKOS FUTÁR (ACT I FINAL BOSS) ----------------
  if (npc.id === 'playground_k_courier') {
    if (opts.defeated) {
      return {
        extraFlags,
        afterAction: 'close',
        lines: [
          '„…Ezt nem úszod meg szárazon! ‚K.’ már rég bent van a Blaha aluljáróban — a kapu zárva marad!”',
          '„*elejt egy leszakadt szállítólevelet és eltűnik a sötétben* Nézd meg a déli rácsot — ott vár a következő fejezet.”'
        ]
      };
    }
    if (!q7Unlocked) {
      return {
        extraFlags,
        afterAction: 'close',
        lines: npc.dialogue
      };
    }
    return {
      extraFlags,
      lines: [
        '„Tehát eljutottál idáig… Sanyi, Pityu és Gyula is elárulta a szállítmányt.”',
        '„Előbb eddz rá a csapatodra — itt állok a Blaha kapuja előtt, és nem engedlek tovább könnyedén!”'
      ],
      choices: [
        {
          id: 'challenge_k_courier',
          label: 'Állj félre! Megküzdök veled!',
          badge: 'Főellenfél',
          isClueChoice: true,
          afterAction: 'battle',
          responseLines: [
            '„Most már érted, miért szelídít mindenki Csövimont a lakótelepen? ‚K.’ rézsípja szándékosan verte fel az egész várost, hogy káosz legyen — míg mi a legerősebbeket összegyűjtjük a Blaha aluljáróba!”',
            '„Ez a négy példány már az ő elit szállítmányából való (Lv 7–9) — mutasd, mit építettél a lakótelepen!”'
          ]
        },
        {
          id: 'retreat_k_courier',
          label: 'Még fejlődök és visszajövök.',
          afterAction: 'close',
          responseLines: [
            '„Bölcs döntés. Fogj be új Csövimonokat, tápolj — itt várlak a rácsnál!”'
          ]
        }
      ]
    };
  }

  // ---------------- PLAYGROUND PIGEONS ----------------
  if (
    q7Unlocked &&
    (npc.id === 'playground_pigeon_1' || npc.id === 'playground_pigeon_2')
  ) {
    return {
      extraFlags,
      lines: [
        npc.dialogue[0],
        '„Gúú! A déli rácsnál egy maszkos futár strázsál! Győzd le, aztán lesd meg a lezárt kaput!”'
      ]
    };
  }

  // Fallback for defeated generic trainers or unrelated NPCs
  if (opts.defeated && npc.trainerTeam) {
    return {
      extraFlags,
      lines: [
        opts.zoneAmbientTheme === 'panel'
          ? '„Meggyőztél, mehetsz lefelé! Valaki viszont tényleg furcsa síppal csalta ide a csapatot...”'
          : '„Rendben van, ma már igazoltattalak, mehetsz tovább békében!”'
      ]
    };
  }

  return { extraFlags, lines: npc.dialogue };
}

/**
 * Checks whether an NPC currently represents an uncompleted step of an unlocked quest.
 * Returns the badge type ('clue' = golden NYOM, 'battle' = red !, null = none).
 */
export function getNpcQuestMarker(
  npcId: string,
  evaluated: EvaluatedQuest[]
): 'clue' | 'battle' | null {
  for (const q of evaluated) {
    if (!q.isUnlocked || q.isComplete || q.def.isExpansionPreview) continue;
    for (const obj of q.objectives) {
      if (obj.done) continue;
      if (obj.targetNpcIds?.includes(npcId)) {
        if (obj.targetTrainerId) return 'battle';
        return 'clue';
      }
    }
  }
  return null;
}

// ======================== STORY SMS BUILDERS ========================

export const LANDLORD_THREAD_ID = 'landlord_common_cost_day1';
export const RIVAL_LEADS_THREAD_ID = 'rival_whistle_leads';
export const RIVAL_CLIFFHANGER_THREAD_ID = 'rival_act1_cliffhanger';

export function createLandlordSmsThread(
  playerName: string | undefined,
  day: number,
  timeText: string
): PhoneSmsThread {
  const safeName = playerName?.trim() || 'Kedves Lakó';
  return {
    id: LANDLORD_THREAD_ID,
    contactId: 'landlord',
    senderName: 'Bözsi néni (Főbérlő)',
    phoneNumber: '+36 20 555 0123',
    unread: true,
    messages: [
      {
        id: 'landlord_msg_1',
        from: 'them',
        day,
        timeText,
        text:
          `Szervusz, ${safeName}!\n\n` +
          `Csak emlékeztetlek, hogy péntekig várom a közös költséget. Egyébként teljesen megőrült a ház: a tegnap éjszakai éles sípszó óta a kukákból minden emeletre beköltöztek a Csövimonok!\n\n` +
          `A lakók már aprópénzzel meg cigivel szelídítik őket, hogy egyáltalán ki merjenek lépni a lakásból — ha lent jársz a téren, vigyázz magadra!`
      }
    ]
  };
}

export function createRivalLeadsSmsThread(
  backstory: PlayerBackstory | undefined,
  day: number,
  timeText: string
): PhoneSmsThread {
  const safeRival = backstory?.rivalName?.trim() || DEFAULT_PLAYER_BACKSTORY.rivalName;
  return {
    id: RIVAL_LEADS_THREAD_ID,
    contactId: 'rival',
    senderName: safeRival,
    phoneNumber: '+36 30 555 0198',
    unread: true,
    messages: [
      {
        id: 'rival_leads_1',
        from: 'them',
        day,
        timeText,
        text:
          `Hali! Régen beszéltünk, de muszáj írnom.\n\n` +
          `Lent jártam a belvárosban a Blaha környékén, és valami nagyon fura történik: éjszaka éles rézsípszót hallani, meg találtam egy ázott szórólapot az aluljáróban valami vörös ‚K.’ pecséttel!\n\n` +
          `Arrafelé a ti lakótelepeteken minden rendben? Ha valami gyanúsat látsz vagy hallasz, írj nyugodtan!`
      }
    ]
  };
}

export function createRivalCliffhangerSmsThread(
  backstory: PlayerBackstory | undefined,
  day: number,
  timeText: string
): PhoneSmsThread {
  const safeRival = backstory?.rivalName?.trim() || DEFAULT_PLAYER_BACKSTORY.rivalName;
  return {
    id: RIVAL_CLIFFHANGER_THREAD_ID,
    contactId: 'rival',
    senderName: safeRival,
    phoneNumber: '+36 30 555 0198',
    unread: true,
    messages: [
      {
        id: 'rival_cliff_1',
        from: 'them',
        day,
        timeText,
        text:
          `TESÓ, EZT NEM HISZED EL!\n\n` +
          `Itt a Blaha aluljáró lépcsőjén elcsíptem egy leszakadt szállítólevelet — rajta egy nagy vörös ‚K.’ pecsét, pont olyan, mint amit tegnap az aluljáróban láttam!\n\n` +
          `Éjszakánként megint rézsíp visszhangzik a metró irányából, és senki nem tudja, ki fújja… Ha arrafelé a lakótelepen is feltűnt ez a jel, írj — amint megnyílik a kapu, találkozunk a Blahán!\n\n` +
          `(I. Felvonás vége — köszi a nyomozást! A Történet appban megnézheted a II–III. Felvonás terveit.)`
      }
    ]
  };
}
