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
  actorIdx: 0 | 1;
  text: string;
  /** How long this bubble stays visible (ms). */
  durationMs?: number;
}

export interface AmbientVignetteScript {
  id: string;
  zones?: ZoneId[];
  times?: TimeBucket[];
  seasons?: SeasonId[];
  events?: DistrictEventId[];
  /** Solo walker / phone caller (1 actor) or 2-person conversation (2 actors). */
  actors: [VignetteActorDef] | [VignetteActorDef, VignetteActorDef];
  lines: VignetteLine[];
  /** Subtle hint flag for balancing (never displayed to user). */
  isHint?: boolean;
}

export const AMBIENT_VIGNETTES: AmbientVignetteScript[] = [
  // === SOLO PHONE CALLERS (EGYEDÜL TELEFONÁLÓ) ===
  {
    id: 'phone_mom_milk',
    actors: [{ id: 'v_phone_1', label: 'Telefonáló', variant: 'villager', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Szia anyu, nem, még nem vettem tejet.' },
      { actorIdx: 0, text: 'Igen, tudom, hogy fél nyolckor bezár a kisbolt...' },
      { actorIdx: 0, text: 'Jó, na, mindjárt felviszem, csak ne sikíts.' }
    ]
  },
  {
    id: 'phone_lift_broken',
    actors: [{ id: 'v_phone_2', label: 'Lakó', variant: 'inspector', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Halló, közös képviselet? A lift megint a hármason áll.' },
      { actorIdx: 0, text: 'Hogy „majd kedden”? De péntek van!' },
      { actorIdx: 0, text: 'Esküszöm, felgyalogolok a negyedikre...' }
    ]
  },
  {
    id: 'phone_parking_fight',
    zones: ['panel_courtyard', 'panel_parking'],
    actors: [{ id: 'v_phone_3', label: 'Autós', variant: 'shopkeeper', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Jani, figyu már, megint beálltak a helyemre!' },
      { actorIdx: 0, text: 'Hiába tettem ki a „Foglalt hely” táblát, leszarják.' },
      { actorIdx: 0, text: 'Most a trafiknál állok, hívjál vissza.' }
    ]
  },
  {
    id: 'phone_night_playground_hint',
    isHint: true,
    times: ['este', 'ejjel', 'nappal'],
    actors: [{ id: 'v_phone_4', label: 'Telefonáló', variant: 'villager', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Nem, sötétedés után én már nem megyek át a játszótérre.' },
      { actorIdx: 0, text: 'Tegnap is lengtek a hinták, pedig szél se volt...' },
      { actorIdx: 0, text: 'Csak valami furcsa árnyakat láttam ott, hagyjuk.' }
    ]
  },
  {
    id: 'phone_storage_hint',
    isHint: true,
    zones: ['panel_courtyard', 'panel_storage'],
    actors: [{ id: 'v_phone_5', label: 'Szomszéd', variant: 'inspector', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Kati, a tárolóra akkora lakatot raktak, hogy a flex is elsírja magát.' },
      { actorIdx: 0, text: 'De kint a zsákok közt még egy csomó ép palack hever.' },
      { actorIdx: 0, text: 'Hétvégén lemegyek visszaváltani mindent.' }
    ]
  },
  {
    id: 'phone_fence_hint',
    isHint: true,
    zones: ['panel_courtyard'],
    actors: [{ id: 'v_phone_6', label: 'Futár', variant: 'villager', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Bocs, nem találok hátra, a jobb oldalon lezárták ráccsal a sarkot.' },
      { actorIdx: 0, text: 'Ja, csak a parkoló felé lehet továbbmenni? Köszi, máris fordulok.' }
    ]
  },
  {
    id: 'phone_winter_hint',
    isHint: true,
    seasons: ['winter'],
    actors: [{ id: 'v_phone_7', label: 'Fázós lakó', variant: 'villager', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Hát ma aztán lefagy a fülem, nem is sózták le a járdát.' },
      { actorIdx: 0, text: 'Mondtam a gyereknek, ne turkáljon a hókupacban, ki tudja, mi bújt alá.' },
      { actorIdx: 0, text: 'Na megyek be melegedni.' }
    ]
  },
  {
    id: 'phone_summer_heat',
    seasons: ['summer'],
    actors: [{ id: 'v_phone_8', label: 'Telefonáló', variant: 'shopkeeper', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'A panelban harminchárom fok van, a beton meg süt, mint a serpenyő.' },
      { actorIdx: 0, text: 'Majd este jövünk ki a padra szotyizni, most ki se lehet bírni.' }
    ]
  },
  {
    id: 'phone_autumn_leaves',
    seasons: ['autumn'],
    actors: [{ id: 'v_phone_9', label: 'Szomszéd', variant: 'villager', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Ebben az avarban nem látod, mire lépsz, komolyan mondom.' },
      { actorIdx: 0, text: 'Megint valami zörgött a bokorban, tuti sün... vagy rosszabb.' }
    ]
  },
  {
    id: 'phone_spring_allergy',
    seasons: ['spring'],
    actors: [{ id: 'v_phone_10', label: 'Allergiás', variant: 'prof', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Hapci! Igen, tavasz van, látom a szirmokat...' },
      { actorIdx: 0, text: 'Legalább a verebek örülnek, egész reggel csiripelnek az ablakom alatt.' }
    ]
  },
  {
    id: 'phone_drilling',
    times: ['reggel', 'nappal'],
    actors: [{ id: 'v_phone_11', label: 'Álmos lakó', variant: 'villager', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Esküszöm, a felettünk lakó ütvefúróval szeleteli a kenyeret.' },
      { actorIdx: 0, text: 'Fél nyolckor kezdte, vasárnap! Elképesztő.' }
    ]
  },
  {
    id: 'phone_late_night_bus',
    times: ['ejjel'],
    actors: [{ id: 'v_phone_12', label: 'Éjszakázó', variant: 'villager', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Most ment el előttem az éjszakai... tíz méteren múlt.' },
      { actorIdx: 0, text: 'Jól van, sétálok, csak ne ugasson rám semmi a sötétben.' }
    ]
  },
  {
    id: 'phone_repont_hint',
    isHint: true,
    actors: [{ id: 'v_phone_13', label: 'Spórolós', variant: 'shopkeeper', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Összegyűjtöttem két nagy szatyor flakont, ötven forint darabja!' },
      { actorIdx: 0, text: 'Csak össze ne nyomjad őket, mert a gép visszadobja.' }
    ]
  },
  {
    id: 'phone_parcel_locker',
    actors: [{ id: 'v_phone_14', label: 'Vásárló', variant: 'villager', isPhoneCaller: true }],
    lines: [
      { actorIdx: 0, text: 'Azt írta az SMS, hogy átvehető a csomag... persze a másik kerületben.' },
      { actorIdx: 0, text: 'Nem baj, majd holnap elugrok érte, ha eszembe jut.' }
    ]
  },

  // === TWO-NPC CONVERSATIONS (KÉT SZOMSZÉD / JÁRÓKELŐ) ===
  {
    id: 'chat_bread_prices',
    actors: [
      { id: 'c1a', label: 'Marika néni', variant: 'villager' },
      { id: 'c1b', label: 'Bözsi néni', variant: 'inspector' }
    ],
    lines: [
      { actorIdx: 0, text: 'Képzeld, ma nyolcszáz volt egy kiló kenyér!' },
      { actorIdx: 1, text: 'Ne mondd! Én már lassan magam sütöm a sütőben.' },
      { actorIdx: 0, text: 'Ha így megy tovább, a galambok se kapnak morzsát.' },
      { actorIdx: 1, text: 'De azok úgyis ellopják a szotyit a pad alól!' }
    ]
  },
  {
    id: 'chat_common_rep',
    actors: [
      { id: 'c2a', label: 'Szomszéd', variant: 'shopkeeper' },
      { id: 'c2b', label: 'Béla', variant: 'villager' }
    ],
    lines: [
      { actorIdx: 0, text: 'Hallottad? Megint emelik a közös költséget.' },
      { actorIdx: 1, text: 'Minek? A kapucsengő még mindig zárlatos.' },
      { actorIdx: 0, text: 'Állítólag a lépcsőházat festik... tíz éve hallgatom.' }
    ]
  },
  {
    id: 'chat_time_hint_bench',
    isHint: true,
    actors: [
      { id: 'c3a', label: 'Laci', variant: 'villager' },
      { id: 'c3b', label: 'Gábor', variant: 'shopkeeper' }
    ],
    lines: [
      { actorIdx: 0, text: 'Észrevetted, hogy reggel meg este teljesen más alakok jönnek ide?' },
      { actorIdx: 1, text: 'Aha, délben csak a szotyis bandák vannak a padnál.' },
      { actorIdx: 0, text: 'Éjjel meg inkább ki se nézek az ablakon.' }
    ]
  },
  {
    id: 'chat_streak_hint',
    isHint: true,
    actors: [
      { id: 'c4a', label: 'Fiatal', variant: 'villager' },
      { id: 'c4b', label: 'Haver', variant: 'prof' }
    ],
    lines: [
      { actorIdx: 0, text: 'Az unokatesóm állítólag valami csillogót látott a kukák mellett.' },
      { actorIdx: 1, text: 'Ja, persze, miután öt perce kergette a galambokat.' },
      { actorIdx: 0, text: 'Esküszik rá, hogy minél nagyobb a felhajtás, annál furábbak jönnek elő!' }
    ]
  },
  {
    id: 'chat_trafik_closed',
    zones: ['panel_parking', 'panel_courtyard'],
    actors: [
      { id: 'c5a', label: 'Pali', variant: 'shopkeeper' },
      { id: 'c5b', label: 'Zoli', variant: 'villager' }
    ],
    lines: [
      { actorIdx: 0, text: 'Átugrasz a trafikba egy kávéért?' },
      { actorIdx: 1, text: 'Kártyát elfogadnak végre?' },
      { actorIdx: 0, text: 'Attól függ, milyen napja van a terminálnak. Vigyél százast!' }
    ]
  },
  {
    id: 'chat_sunday_soup',
    times: ['reggel', 'nappal'],
    actors: [
      { id: 'c6a', label: 'Apuka', variant: 'inspector' },
      { id: 'c6b', label: 'Szomszéd', variant: 'villager' }
    ],
    lines: [
      { actorIdx: 0, text: 'Már az egész lépcsőházban húsleves-szag van.' },
      { actorIdx: 1, text: 'A harmadikon már biztos klopfolják a csirkemellet.' },
      { actorIdx: 0, text: 'Na igen, nálunk is ez az igazi hétvégi ébresztő.' }
    ]
  },
  {
    id: 'chat_dumpster_tv',
    zones: ['panel_courtyard', 'panel_storage'],
    actors: [
      { id: 'c7a', label: 'Józsi', variant: 'villager' },
      { id: 'c7b', label: 'Tibi', variant: 'shopkeeper' }
    ],
    lines: [
      { actorIdx: 0, text: 'Láttad azt a régi tévét a zöld konténernél?' },
      { actorIdx: 1, text: 'Ja, szerintem azon néztük a kilencvenes években a híradót.' },
      { actorIdx: 0, text: 'Ne piszkáld, mintha zörögne mögötte valami.' }
    ]
  },
  {
    id: 'chat_winter_heating',
    seasons: ['winter'],
    actors: [
      { id: 'c8a', label: 'Szomszédnő', variant: 'villager' },
      { id: 'c8b', label: 'Lépcsőházi úr', variant: 'inspector' }
    ],
    lines: [
      { actorIdx: 0, text: 'Nálatok is úgy fűtenek, hogy ablakot kell nyitni?' },
      { actorIdx: 1, text: 'Igen, kint mínusz öt, bent meg szauna.' },
      { actorIdx: 0, text: 'De a pincében meg a hókupacnál azért összegyűlik minden hideg lény.' }
    ]
  },
  {
    id: 'chat_parking_lada',
    zones: ['panel_parking'],
    actors: [
      { id: 'c9a', label: 'Szerelő', variant: 'prof' },
      { id: 'c9b', label: 'Tulaj', variant: 'shopkeeper' }
    ],
    lines: [
      { actorIdx: 0, text: 'Figyu, ez a sárga Lada már két éve nem mozdult.' },
      { actorIdx: 1, text: 'Az csak azért van ott, hogy télen is maradjon helyem!' },
      { actorIdx: 0, text: 'Aztán csodálkozol, hogy a motorháztető alatt tanyázik valami...' }
    ]
  },
  {
    id: 'chat_playground_noise',
    zones: ['panel_playground', 'panel_courtyard'],
    actors: [
      { id: 'c10a', label: 'Lakó', variant: 'inspector' },
      { id: 'c10b', label: 'Másik lakó', variant: 'villager' }
    ],
    lines: [
      { actorIdx: 0, text: 'Régen este kilencig tele volt a homokozó.' },
      { actorIdx: 1, text: 'Most meg inkább a verebek meg a furcsa figurák járnak oda.' },
      { actorIdx: 0, text: 'Főleg sötétedés után.' }
    ]
  },
  {
    id: 'chat_event_lomtalanitas',
    isHint: true,
    events: ['lomtalanitas'],
    actors: [
      { id: 'e1a', label: 'Gyűjtő', variant: 'shopkeeper' },
      { id: 'e1b', label: 'Haver', variant: 'villager' }
    ],
    lines: [
      { actorIdx: 0, text: 'Hallottad? Ma lomtalanítás van a kerületben!' },
      { actorIdx: 1, text: 'Tényleg? A kukák meg a tároló tele lesz minden kincses zacskóval!' },
      { actorIdx: 0, text: 'Megyek is, mielőtt elviszik a legjobb palackokat.' }
    ]
  },
  {
    id: 'chat_event_galamb',
    isHint: true,
    events: ['galambinvazio'],
    actors: [
      { id: 'e2a', label: 'Állatbarát', variant: 'villager' },
      { id: 'e2b', label: 'Lakó', variant: 'inspector' }
    ],
    lines: [
      { actorIdx: 0, text: 'Úristen, ennyi galambot még életemben nem láttam a téren!' },
      { actorIdx: 1, text: 'Valaki biztos kiborított két kiló szotyit hajnalban.' },
      { actorIdx: 0, text: 'Esküszöm, volt köztük egy egész fura, királyi kinézetű is.' }
    ]
  },
  {
    id: 'chat_event_nyugdij',
    isHint: true,
    events: ['nyugdij_akcio'],
    actors: [
      { id: 'e3a', label: 'Nyugdíjas', variant: 'inspector' },
      { id: 'e3b', label: 'Szomszéd', variant: 'shopkeeper' }
    ],
    lines: [
      { actorIdx: 0, text: 'Ma nyugdíjnap van, a trafiknál akkora sor áll, mint régen a banánért.' },
      { actorIdx: 1, text: 'Ja, meg mindenki apróval zörög a zsebében.' },
      { actorIdx: 0, text: 'Ma érdemes benézni a parkolóba is!' }
    ]
  },
  {
    id: 'chat_event_kodos',
    isHint: true,
    events: ['kodos_ejjel'],
    actors: [
      { id: 'e4a', label: 'Éjjeliőr', variant: 'prof' },
      { id: 'e4b', label: 'Szomszéd', variant: 'villager' }
    ],
    lines: [
      { actorIdx: 0, text: 'Nézd ezt a ködöt, az orrodig se látsz el ma este.' },
      { actorIdx: 1, text: 'Ilyenkor mindig előmásznak a legfurább jószágok a játszótér felől...' },
      { actorIdx: 0, text: 'Nem szívesen sétálok itt sokáig.' }
    ]
  },
  {
    id: 'chat_passing_gossip',
    actors: [
      { id: 'c11a', label: 'Klári', variant: 'villager' },
      { id: 'c11b', label: 'Éva', variant: 'villager' }
    ],
    lines: [
      { actorIdx: 0, text: 'Állítólag a második emeleten új kutya van.' },
      { actorIdx: 1, text: 'Nem kutya az, hanem porszívó, én is hallottam!' },
      { actorIdx: 0, text: 'Hát akárhogy is, nagyon hangos.' }
    ]
  },
  {
    id: 'chat_wifi_password',
    actors: [
      { id: 'c12a', label: 'Srác', variant: 'prof' },
      { id: 'c12b', label: 'Haver', variant: 'villager' }
    ],
    lines: [
      { actorIdx: 0, text: 'Megint leszakadt a wifi pont meccs közben.' },
      { actorIdx: 1, text: 'Csatlakozz a szomszédéra, csak ki van írva a router hátuljára.' },
      { actorIdx: 0, text: 'Aha, „Nagyika1954”... működik!' }
    ]
  }
];

export function pickAmbientVignette(
  zoneId: ZoneId,
  timeBucket: TimeBucket,
  season: SeasonId,
  eventId: DistrictEventId,
  recentIds: string[]
): AmbientVignetteScript | null {
  const eligible = AMBIENT_VIGNETTES.filter((sc) => {
    if (sc.zones && !sc.zones.includes(zoneId)) return false;
    if (sc.times && !sc.times.includes(timeBucket)) return false;
    if (sc.seasons && !sc.seasons.includes(season)) return false;
    if (sc.events && !sc.events.includes(eventId)) return false;
    return true;
  });

  if (eligible.length === 0) return null;

  // Prefer scripts not recently shown, boost active daily-event scripts slightly
  const fresh = eligible.filter((sc) => !recentIds.includes(sc.id));
  const pool = fresh.length > 0 ? fresh : eligible;

  const weighted = pool.map((sc) => ({
    sc,
    w: sc.events?.includes(eventId) ? 3.2 : sc.seasons?.includes(season) ? 1.6 : 1.0
  }));

  const total = weighted.reduce((acc, x) => acc + x.w, 0);
  let r = Math.random() * total;
  for (const item of weighted) {
    r -= item.w;
    if (r <= 0) return item.sc;
  }
  return weighted[0].sc;
}

export const LITTER_DROP_LINES: readonly string[] = [
  'Na mindegy, itt marad...',
  'Hopp, ezt itt hagyom.',
  'Majd a guberálók felszedik.',
  'Nem cipelem haza ezt a cuccot.',
  'Ehh, kicsúszott a zsebemből.',
  'Na jó, innen már nem viszem tovább.',
  'Úgyis mindenki idedobja.'
];

export const SCAVENGER_ACTORS: readonly VignetteActorDef[] = [
  { id: 'scav_1', label: 'Guberáló', variant: 'inspector' },
  { id: 'scav_2', label: 'Flakonvadász', variant: 'villager' },
  { id: 'scav_3', label: 'Éjjeli gyűjtő', variant: 'prof' },
  { id: 'scav_4', label: 'Palackozó', variant: 'shopkeeper' }
];

export const SCAVENGER_FOUND_LINES: readonly string[] = [
  'Na nézzük, mit hagytak itt...!',
  'Szép kis fogás, jön velem!',
  'Köszi az 50 forintot, szomszéd!',
  'Ezt még lazán visszaváltom.',
  'Tiszta lesz a tér reggelre.',
  'Egy kis zsebpénz sose árt!'
];

export const SCAVENGER_EMPTY_LINES: readonly string[] = [
  'Ma már mindenki összeszedte...',
  'Semmi sincs a földön, kár.',
  'Majd holnap visszanézek.',
  'Elég tiszta ma a környék.'
];

