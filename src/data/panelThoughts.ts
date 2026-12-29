import { ZoneId } from '../types/game';

export type PanelThoughtTopic =
  | 'playgroundSeesaw'
  | 'playgroundSandpit'
  | 'playgroundBench'
  | 'playgroundBin'
  | 'garagesOpen4'
  | 'garagesClosed4'
  | 'courtyardBench'
  | 'parkingRepont'
  | 'panelDoor'
  | 'lockedElevator'
  | 'callingElevator';

export interface PanelSecretReward {
  flagId: string;
  label: string;
  foundText: string;
  itemId?: string;
  itemCount?: number;
  count?: number;
  forint?: number;
  bottles?: number;
}

export const PANEL_THOUGHT_LINES: Record<PanelThoughtTopic, string[]> = {
  playgroundSeesaw: [
    'Nyikorog a libikóka, de gyerekkorom óta pont így áll.',
    'Egyik ülésről még mindig látszik a Blaha irányjelzője.'
  ],
  playgroundSandpit: [
    'Tele van homokkal… meg néhány elveszett aprópénzzel.',
    'Itt érdemes néha szétnézni!'
  ],
  playgroundBench: [
    'A pad alatt pár üres doboz csörög.',
    'Esténként itt ülnek a környékbeli arcok.'
  ],
  playgroundBin: [
    'Teli szemetes — talán akad benne egy-két visszaváltható palack.',
    'Csak óvatosan a kupakkal!'
  ],
  garagesOpen4: [
    'A 4-es garázs redőnye felhúzva! Éjjeli fény szűrődik ki.',
    'Gyula bent van.'
  ],
  garagesClosed4: [
    'A 4-es garázs zárva van. Egy cetli lóg rajta: „NYITVA: 22:00–05:00”.'
  ],
  courtyardBench: [
    'Klasszikus paneludvari pad. Innen minden ajtó jól látszik.'
  ],
  parkingRepont: [
    'A REpont automata 50 Ft-ot ad palackonként!'
  ],
  panelDoor: [
    'Kopott fémajtó, a lépcsőház hűvös huzata szűrődik be.'
  ],
  lockedElevator: [
    'A lift zárva van — előbb le kell győznöm Őrmester Pistát a 2. emeleten!'
  ],
  callingElevator: [
    'Megnyomtam a hívógombot… lassan zörögve elindult a lift.'
  ]
};

export const PANEL_SECRET_REWARDS: Partial<Record<PanelThoughtTopic, PanelSecretReward>> = {
  playgroundSandpit: {
    flagId: 'secret_playground_sandpit',
    label: 'Homokozóban talált apró',
    foundText: 'A homokban megcsillant 150 Ft aprópénz!',
    forint: 150,
    itemId: 'apropenz',
    itemCount: 2,
    count: 2
  },
  playgroundBench: {
    flagId: 'secret_playground_bench',
    label: 'Pad alatti palackok',
    foundText: 'Találtál két visszaváltható palackot a pad alatt!',
    bottles: 2
  }
};

export interface SecretSpotCoord {
  zoneId: ZoneId;
  x: number;
  y: number;
  topic: PanelThoughtTopic;
  offsetX?: number;
  offsetY?: number;
}

export const SECRET_SPOT_COORDS: SecretSpotCoord[] = [
  { zoneId: 'panel_playground', x: 11, y: 7.5, topic: 'playgroundSandpit' },
  { zoneId: 'panel_playground', x: 17.5, y: 7.5, topic: 'playgroundBench' }
];

export function getPanelPropThought(
  zoneId: ZoneId,
  tx: number,
  ty: number
): PanelThoughtTopic | null {
  if (zoneId === 'panel_playground') {
    if (tx >= 5 && tx <= 8 && ty >= 6 && ty <= 8) return 'playgroundSeesaw';
    if (tx >= 10 && tx <= 12 && ty >= 6 && ty <= 8) return 'playgroundSandpit';
    if (tx >= 16 && tx <= 18 && ty >= 6 && ty <= 8) return 'playgroundBench';
    if (tx >= 19 && tx <= 21 && ty >= 6 && ty <= 8) return 'playgroundBin';
  }
  if (zoneId === 'panel_garages' && tx >= 10 && tx <= 12 && ty >= 6 && ty <= 8) {
    return 'garagesOpen4';
  }
  if (zoneId === 'panel_parking' && tx >= 20 && tx <= 22 && ty >= 7 && ty <= 9) {
    return 'parkingRepont';
  }
  return null;
}
