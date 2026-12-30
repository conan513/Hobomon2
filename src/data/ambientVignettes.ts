import { MapNpc, ZoneId } from '../types/game';
import { SeasonId } from '../utils/timeOfDay';
import { DistrictEventId, TimeBucket } from './worldEncounters';

export interface VignetteActorDef {
  id: string;
  label: string;
  variant: MapNpc['spriteVariant'];
  isPhoneCaller?: boolean;
}

export interface VignetteLine {
  actorIdx: number;
  text: string;
  durationMs?: number;
}

export interface AmbientVignetteScript {
  id: string;
  actors: VignetteActorDef[];
  lines: VignetteLine[];
}

export const SCAVENGER_ACTORS: VignetteActorDef[] = [
  { id: 'scav_1', label: 'Palackgyűjtő', variant: 'villager' },
  { id: 'scav_2', label: 'Éjjeli Kukázó', variant: 'inspector' }
];

export const LITTER_DROP_LINES: string[] = [
  'Áh, ezt már nem cipelem tovább…',
  'Még egy üres doboz, hagyom itt.',
  'Na, ezt itt felejtettem!'
];

export const SCAVENGER_FOUND_LINES: string[] = [
  'Nicsak, 50 Ft a földön!',
  'Szép kis zsákmány, viszem a REpontra!',
  'Pont jó lesz sörrevalónak!'
];

export const SCAVENGER_EMPTY_LINES: string[] = [
  'Ma tiszta az utca, semmi palack.',
  'Más már megelőzött…'
];

const VIGNETTES: AmbientVignetteScript[] = [
  {
    id: 'vig_phone_bill',
    actors: [{ id: 'walker_phone', label: 'Sietős lakó', variant: 'villager', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Igen, már úton vagyok a Blaha felé!' },
      { actorIdx: 0, text: 'A villamos megint késik két percet…' }
    ]
  },
  {
    id: 'vig_two_neighbors',
    actors: [
      { id: 'nb_1', label: 'Szomszéd', variant: 'villager' },
      { id: 'nb_2', label: 'Sarki arc', variant: 'villager' }
    ],
    lines: [
      { actorIdx: 0, text: 'Hallottad? Megint felment a lángos ára!' },
      { actorIdx: 1, text: 'Legalább a REpont még ad 50 forintot.' }
    ]
  },
  {
    id: 'vig_evening_walk',
    actors: [{ id: 'walker_eve', label: 'Járókelő', variant: 'villager' }],
    lines: [{ actorIdx: 0, text: 'Jó hűvös este van ma a lakótelepen.' }]
  },
  {
    id: 'vig_grocery_run',
    actors: [{ id: 'walker_shop', label: 'Bevásárló lakó', variant: 'villager' }],
    lines: [{ actorIdx: 0, text: 'Csak kifliért mentem le, aztán ez lett belőle…' }]
  },
  {
    id: 'vig_courier_rush',
    actors: [{ id: 'walker_courier', label: 'Futár', variant: 'villager', isPhoneCaller: true }],
    lines: [{ actorIdx: 0, text: 'Bocsánat, hol van a kettes lépcsőház?' }]
  },
  {
    id: 'vig_tired_worker',
    actors: [{ id: 'walker_worker', label: 'Műszakos lakó', variant: 'inspector' }],
    lines: [{ actorIdx: 0, text: 'Végre vége a műszaknak, hazaérek lassan.' }]
  },
  {
    id: 'vig_two_friends',
    actors: [
      { id: 'fr_1', label: 'Haver', variant: 'villager' },
      { id: 'fr_2', label: 'Környékbeli', variant: 'villager' }
    ],
    lines: [
      { actorIdx: 0, text: 'Beugrunk egy sörre a sarokra?' },
      { actorIdx: 1, text: 'Csak ha te állod, még nem jött meg a fizu.' }
    ]
  }
];

export function pickAmbientVignette(
  _zoneId: ZoneId,
  _timeBucket: TimeBucket,
  _season: SeasonId,
  _eventId: DistrictEventId,
  recentIds: string[] = []
): AmbientVignetteScript {
  const fresh = VIGNETTES.filter((v) => !recentIds.includes(v.id));
  const pool = fresh.length > 0 ? fresh : VIGNETTES;
  return pool[Math.floor(Math.random() * pool.length)];
}
