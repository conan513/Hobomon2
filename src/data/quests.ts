import { MapNpc, PhoneSmsThread, PlayerBackstory, QuestProgressState, ZoneId } from '../types/game';

export type CampaignActId = 'act1' | 'act2';

export interface CampaignActMeta {
  id: CampaignActId;
  label: string;
}

export const CAMPAIGN_ACTS: CampaignActMeta[] = [
  { id: 'act1', label: 'I. Fejezet · Panel' },
  { id: 'act2', label: 'II. Fejezet · Blaha' }
];

export const KEY_ITEM_IDS = {
  coaster: 'k_sorosalatet',
  pawnReceipt: 'zalogcedula_garazs4'
} as const;

export const QUEST_WITNESS_FLAGS = {
  zugkocsma: 'witness_zugkocsma_done',
  trafik: 'witness_trafik_done',
  garage4: 'witness_garage4_done',
  blahaGate: 'witness_blaha_gate_open'
} as const;

export interface DialogueChoice {
  id: string;
  label: string;
  grantFlags?: string[];
  grantItems?: { itemId: string; count: number }[];
  toastText?: string;
  responseLines: string[];
  afterAction?: 'shop' | 'pawn' | 'battle' | 'close';
  isClueChoice?: boolean;
  badge?: string;
}

export interface QuestObjectiveState {
  id: string;
  label: string;
  done: boolean;
}

export interface QuestDef {
  id: string;
  act: CampaignActId;
  chapterLabel: string;
  title: string;
  shortTitle: string;
  hudHint: string;
  summary: string;
  completionToast: string;
  isExpansionPreview?: boolean;
}

export interface EvaluatedQuest {
  def: QuestDef;
  isUnlocked: boolean;
  isComplete: boolean;
  objectives: QuestObjectiveState[];
  doneCount: number;
  totalCount: number;
}

export interface DossierClue {
  id: string;
  title: string;
  source: string;
  text: string;
}

export interface EvaluateQuestsContext {
  questProgress: QuestProgressState;
  defeatedTrainers: Record<string, boolean>;
  claimedGifts: Record<string, boolean>;
  caughtCryptidShrines?: Record<string, boolean>;
  smsThreads?: PhoneSmsThread[];
  zoneId?: ZoneId;
  partyCount?: number;
  totalCaught?: number;
  inventory?: Record<string, number>;
}

const QUEST_DEFS: QuestDef[] = [
  {
    id: 'q1_leave_home',
    act: 'act1',
    chapterLabel: '1. feladat',
    title: 'Indulás a panelből',
    shortTitle: 'Indulás',
    hudHint: 'Lépj ki a folyosóra a jobb oldali ajtón',
    summary: 'Lépj ki a saját szobádból a 4. emeleti folyosóra!',
    completionToast: 'Küldetés teljesítve: Indulás a panelből!'
  },
  {
    id: 'q2_pista_lift',
    act: 'act1',
    chapterLabel: '2. feladat',
    title: 'Őrmester Pista a 2.-on',
    shortTitle: 'Pista (2. em.)',
    hudHint: 'Győzd le Őrmester Pistát a 2. emeleten',
    summary: 'Győzd le Őrmester Pistát a 2. emeleti lifttérben, hogy lemehess a földszintre.',
    completionToast: 'Küldetés teljesítve: A lift most már szabad!'
  },
  {
    id: 'q3_lobby_whistle',
    act: 'act1',
    chapterLabel: '3. feladat',
    title: 'A „K.” sörösalátét',
    shortTitle: '„K.” nyom',
    hudHint: 'Vedd fel a „K.” alátétet a földszinten',
    summary: 'Vizsgáld meg a földszinten talált szakadt sörösalátétet a postaládák mellett.',
    completionToast: 'Új nyom került a dossziédba: „K.” sörösalátét!'
  },
  {
    id: 'q4_zugkocsma_lead',
    act: 'act1',
    chapterLabel: '4. feladat',
    title: 'Pincei Zugkocsma',
    shortTitle: 'Zugkocsma',
    hudHint: 'Keresd Tetkós Karcsit a Zugkocsmában',
    summary: 'Keress információt Tetkós Karcsinál a tároló alatti Zugkocsmában (05–10, 14–24).',
    completionToast: 'Megtudtad, hogy a Trafikos tudja a következő nyomot!'
  },
  {
    id: 'q5_trafik_receipt',
    act: 'act1',
    chapterLabel: '5. feladat',
    title: 'Zálogcédula a Trafikból',
    shortTitle: 'Trafik',
    hudHint: 'Szerezd meg a cédulát Trafikos Pityutól',
    summary: 'Beszélj és küzdj meg Trafikos Pityuval (06–12, 13–19) a 4-es garázs cédulájáért.',
    completionToast: 'Megszerezted a 4-es garázs zálogcéduláját!'
  },
  {
    id: 'q6_garage4_lead',
    act: 'act1',
    chapterLabel: '6. feladat',
    title: 'Éjszakai látogatás',
    shortTitle: '4-es garázs',
    hudHint: 'Menj a 4-es garázsba éjjel (22–05)',
    summary: 'Lépj be a 4-es garázsba éjjel (22:00–05:00) és válts szót Zacis Gyulával!',
    completionToast: 'Gyula elárulta, hogy „K.” futárja a játszótéren vár!'
  },
  {
    id: 'q7_playground_gate',
    act: 'act1',
    chapterLabel: '7. feladat',
    title: 'Átjáró a Blahára',
    shortTitle: 'Játszótér',
    hudHint: 'Győzd le „K.” futárját a játszótéren',
    summary: 'Győzd le „K.” futárját a játszótéren és nyisd meg a VIII. kerületi kaput!',
    completionToast: 'I. Fejezet kész! Megnyílt az út a Blaha Lujza térre!'
  },
  {
    id: 'q8_blaha_horizon',
    act: 'act2',
    chapterLabel: 'II. Fejezet',
    title: 'Blaha Lujza tér',
    shortTitle: 'Blaha tér',
    hudHint: 'Fedezd fel a Blaha Lujza teret',
    summary: 'Fedezd fel a Blaha Lujza teret, Kőbányát, a Hortobágyot és a Mátrát!',
    completionToast: 'Megérkeztél a Blaha Lujza térre!',
    isExpansionPreview: true
  }
];

export function evaluateAllQuests(ctx: EvaluateQuestsContext): EvaluatedQuest[] {
  const { questProgress, defeatedTrainers, claimedGifts } = ctx;
  const inv = ctx.inventory ?? {};
  const q1Done = Boolean(questProgress.visitedZones.panel || questProgress.visitedZones.panel_courtyard);
  const q2Done = Boolean(defeatedTrainers.panel_pista);
  const q3Done = Boolean(
    questProgress.talkedNpcs.panel_clue_note ||
      claimedGifts.gift_panel_clue ||
      (inv[KEY_ITEM_IDS.coaster] || 0) > 0
  );
  const q4Done = Boolean(
    questProgress.talkedNpcs[QUEST_WITNESS_FLAGS.zugkocsma] || defeatedTrainers.pub_tattoo
  );
  const q5Done = Boolean(
    questProgress.talkedNpcs[QUEST_WITNESS_FLAGS.trafik] ||
      defeatedTrainers.trafik_shopkeeper ||
      (inv[KEY_ITEM_IDS.pawnReceipt] || 0) > 0
  );
  const q6Done = Boolean(
    questProgress.talkedNpcs[QUEST_WITNESS_FLAGS.garage4] || defeatedTrainers.garage4_pawnkeeper
  );
  const q7Done = Boolean(defeatedTrainers.playground_k_courier && q6Done);
  const q8Done = Boolean(questProgress.visitedZones.blaha);

  const states: Array<[boolean, boolean, QuestObjectiveState[]]> = [
    [true, q1Done, [{ id: 'o1', label: 'Lépj ki a 4. emeleti folyosóra', done: q1Done }]],
    [q1Done, q2Done, [{ id: 'o2', label: 'Győzd le Őrmester Pistát (2. em.)', done: q2Done }]],
    [q2Done, q3Done, [{ id: 'o3', label: 'Vedd fel a „K.” sörösalátétet a földszinten', done: q3Done }]],
    [q3Done, q4Done, [{ id: 'o4', label: 'Győzd le Tetkós Karcsit a Zugkocsmában', done: q4Done }]],
    [q4Done, q5Done, [{ id: 'o5', label: 'Szerezd meg a zálogcédulát Trafikos Pityutól', done: q5Done }]],
    [q5Done, q6Done, [{ id: 'o6', label: 'Beszélj Zacis Gyulával éjjel (22–05)', done: q6Done }]],
    [q6Done, q7Done, [{ id: 'o7', label: 'Győzd le „K.” futárját a játszótéren', done: q7Done }]],
    [q7Done, q8Done, [{ id: 'o8', label: 'Lépj be a Blaha Lujza térre', done: q8Done }]]
  ];

  return QUEST_DEFS.map((def, i) => {
    const objectives = states[i][2];
    const doneCount = objectives.filter((o) => o.done).length;
    return {
      def,
      isUnlocked: states[i][0],
      isComplete: states[i][1],
      objectives,
      doneCount,
      totalCount: objectives.length
    };
  });
}

export function pickDefaultTrackedQuestId(
  evaluated: EvaluatedQuest[],
  currentId: string | null
): string | null {
  if (currentId) {
    const found = evaluated.find((q) => q.def.id === currentId);
    if (found && !found.isComplete) return currentId;
  }
  const firstOpen = evaluated.find((q) => q.isUnlocked && !q.isComplete);
  return firstOpen?.def.id ?? evaluated[evaluated.length - 1]?.def.id ?? null;
}

export function getUnlockedDossierClues(
  input: EvaluateQuestsContext | EvaluatedQuest[]
): DossierClue[] {
  const clues: DossierClue[] = [];
  if (Array.isArray(input)) {
    const q3 = input.find((q) => q.def.id === 'q3_lobby_whistle')?.isComplete;
    const q5 = input.find((q) => q.def.id === 'q5_trafik_receipt')?.isComplete;
    const q6 = input.find((q) => q.def.id === 'q6_garage4_lead')?.isComplete;
    if (q3) {
      clues.push({
        id: 'clue_coaster',
        title: '„K.” monogramos sörösalátét',
        source: 'Panel előtér',
        text: 'Zugkocsma, pinceajtó — valaki sietve hagyta hátra a postaládák mellett.'
      });
    }
    if (q5) {
      clues.push({
        id: 'clue_receipt',
        title: '4-es garázs zálogcédulája',
        source: 'Nemzeti Dohánybolt',
        text: 'Gyula csak éjjel (22:00–05:00) nyitja ki a 4-es garázst a garázssor végén.'
      });
    }
    if (q6) {
      clues.push({
        id: 'clue_courier',
        title: '„K.” futárja',
        source: '4-es garázs',
        text: 'Gyula szerint „K.” futárja a lakótelepi játszótéren őrzi a Blahára vezető kaput.'
      });
    }
    return clues;
  }

  const inv = input.inventory ?? {};
  if (
    input.questProgress.talkedNpcs.panel_clue_note ||
    input.claimedGifts.gift_panel_clue ||
    (inv[KEY_ITEM_IDS.coaster] || 0) > 0
  ) {
    clues.push({
      id: 'clue_coaster',
      title: '„K.” monogramos sörösalátét',
      source: 'Panel előtér',
      text: 'Zugkocsma, pinceajtó — valaki sietve hagyta hátra a postaládák mellett.'
    });
  }
  if (
    input.questProgress.talkedNpcs[QUEST_WITNESS_FLAGS.trafik] ||
    (inv[KEY_ITEM_IDS.pawnReceipt] || 0) > 0
  ) {
    clues.push({
      id: 'clue_receipt',
      title: '4-es garázs zálogcédulája',
      source: 'Nemzeti Dohánybolt',
      text: 'Gyula csak éjjel (22:00–05:00) nyitja ki a 4-es garázst a garázssor végén.'
    });
  }
  return clues;
}

export function getNpcQuestMarker(
  npcOrId: MapNpc | string,
  evaluatedQuests: EvaluatedQuest[]
): 'battle' | 'clue' | '!' | '?' | null {
  const npcId = typeof npcOrId === 'string' ? npcOrId : npcOrId.id;
  const map: Record<string, { qid: string; marker: 'battle' | 'clue' | '!' }> = {
    panel_pista: { qid: 'q2_pista_lift', marker: 'battle' },
    panel_clue_note: { qid: 'q3_lobby_whistle', marker: 'clue' },
    pub_tattoo: { qid: 'q4_zugkocsma_lead', marker: 'battle' },
    trafik_shopkeeper: { qid: 'q5_trafik_receipt', marker: 'battle' },
    garage4_pawnkeeper: { qid: 'q6_garage4_lead', marker: 'battle' },
    playground_k_courier: { qid: 'q7_playground_gate', marker: 'battle' }
  };
  const entry = map[npcId];
  if (!entry) return null;
  const q = evaluatedQuests.find((e) => e.def.id === entry.qid);
  if (!q || !q.isUnlocked || q.isComplete) return null;
  return entry.marker;
}

export interface SyncedNpcDialogueResult {
  lines: string[];
  extraFlags: string[];
  extraItems?: { itemId: string; count: number }[];
  extraToast?: string;
  choices?: DialogueChoice[];
  afterAction?: 'shop' | 'pawn' | 'battle' | 'close';
}

export function buildSyncedNpcDialogue(
  npc: MapNpc,
  _evaluatedQuests: EvaluatedQuest[],
  opts?: {
    defeated?: boolean;
    giftAlreadyClaimed?: boolean;
    zoneAmbientTheme?: string;
    inventory?: Record<string, number>;
  }
): SyncedNpcDialogueResult {
  const defeated = Boolean(opts?.defeated);
  const baseLines = defeated
    ? ['Már legyőztél korábban — szabad az út!']
    : npc.dialogue;
  const extraFlags: string[] = [];
  const extraItems: { itemId: string; count: number }[] = [];
  let extraToast: string | undefined;
  let afterAction: 'shop' | 'pawn' | 'battle' | 'close' = 'close';

  if (npc.id === 'panel_clue_note') {
    if (!opts?.inventory?.[KEY_ITEM_IDS.coaster]) {
      extraItems.push({ itemId: KEY_ITEM_IDS.coaster, count: 1 });
      extraToast = 'Megszerezted: „K.” monogramos sörösalátét!';
    }
  } else if (npc.id === 'pub_tattoo') {
    extraFlags.push(QUEST_WITNESS_FLAGS.zugkocsma);
  } else if (npc.id === 'trafik_shopkeeper') {
    extraFlags.push(QUEST_WITNESS_FLAGS.trafik);
    if (!opts?.inventory?.[KEY_ITEM_IDS.pawnReceipt]) {
      extraItems.push({ itemId: KEY_ITEM_IDS.pawnReceipt, count: 1 });
    }
  } else if (npc.id === 'garage4_pawnkeeper') {
    extraFlags.push(QUEST_WITNESS_FLAGS.garage4);
  } else if (npc.id === 'playground_k_courier' && defeated) {
    extraFlags.push(QUEST_WITNESS_FLAGS.blahaGate);
  }

  if (!defeated && npc.trainerTeam) {
    afterAction = 'battle';
  } else if (npc.opensShop) {
    afterAction = 'shop';
  } else if (npc.opensPawnShop) {
    afterAction = 'pawn';
  }

  return {
    lines: baseLines,
    extraFlags,
    extraItems: extraItems.length > 0 ? extraItems : undefined,
    extraToast,
    afterAction
  };
}

export function createLandlordSmsThread(
  playerName: string,
  day: number,
  timeText: string
): PhoneSmsThread {
  return {
    id: 'sms_landlord_bözsi',
    contactId: 'landlord',
    senderName: 'Bözsi néni (Főbérlő)',
    phoneNumber: '+36 30 555 0142',
    unread: true,
    messages: [
      {
        id: `m_landlord_${day}`,
        from: 'them',
        text: `Szia ${playerName}! Emlékeztető: a lakbér határideje hamarosan lejár. Ha üveget váltasz be a REponton, legalább a rezsi egy része meglesz!`,
        timeText,
        day
      }
    ]
  };
}

export function createRivalLeadsSmsThread(
  rivalOrBackstory: string | PlayerBackstory,
  day: number,
  timeText: string
): PhoneSmsThread {
  const rivalName =
    typeof rivalOrBackstory === 'string' ? rivalOrBackstory : rivalOrBackstory.rivalName;
  return {
    id: 'sms_rival_leads',
    contactId: 'rival',
    senderName: rivalName,
    phoneNumber: '+36 20 555 0199',
    unread: true,
    messages: [
      {
        id: `m_rival_leads_${day}`,
        from: 'them',
        text: `Figyelj, ha a „K.” alátét nyomán jársz, nézz be a pincei Zugkocsmába, aztán a Trafikba!`,
        timeText,
        day
      }
    ]
  };
}

export function createRivalCliffhangerSmsThread(
  rivalOrBackstory: string | PlayerBackstory,
  day: number,
  timeText: string
): PhoneSmsThread {
  const rivalName =
    typeof rivalOrBackstory === 'string' ? rivalOrBackstory : rivalOrBackstory.rivalName;
  return {
    id: 'sms_rival_cliffhanger',
    contactId: 'rival',
    senderName: rivalName,
    phoneNumber: '+36 20 555 0199',
    unread: true,
    messages: [
      {
        id: 'm_rival_cliff_' + day,
        from: 'them',
        text: `Szép munka, megnyitottad a játszótéri kaput! A Blahán találkozunk!`,
        timeText,
        day
      }
    ]
  };
}
