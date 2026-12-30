import { CreatureType } from '../types/game';

export interface FieldEffectMeta {
  id: string;
  label: string;
  shortLabel: string;
  shortEffects: string;
  description: string;
  badgeClass: string;
  accentHex: string;
  /** Optional subtle ground/arena tint for BattleArena canvas/CSS layer. */
  arenaTint?: string;
}

export interface MoveFieldImpact {
  shortTag: string;
  tooltip: string;
  tone: 'buff' | 'nerf' | 'info' | 'setter';
  dynamicType?: CreatureType;
  dynamicPower?: number;
}

export const TERRAIN_META_MAP: Record<string, FieldEffectMeta> = {
  electricterrain: {
    id: 'electricterrain',
    label: 'Elektromos terep',
    shortLabel: 'Elektromos',
    shortEffects: 'Trafó ×1.3 · Földön nem alszik el',
    description:
      'Gen 9 Elektromos terep: a földön álló lények nem alhatnak el, a Trafó támadások ×1.3 erősek, a Rising Voltage duplázódik.',
    badgeClass: 'border-yellow-400/80 bg-yellow-950/85 text-yellow-100',
    accentHex: '#facc15',
    arenaTint: 'linear-gradient(0deg, rgba(250,204,21,0.22) 0%, rgba(250,204,21,0.06) 36%, transparent 65%)'
  },
  grassyterrain: {
    id: 'grassyterrain',
    label: 'Füves terep',
    shortLabel: 'Füves',
    shortEffects: 'Szotyi ×1.3 · +1/16 HP/kör · Földrengés ×0.5',
    description:
      'Gen 9 Füves terep: a földön állók körönként 1/16 HP-t gyógyulnak, Szotyi ×1.3 erő, Földrengés/Bulldoze/Magnitude ×0.5.',
    badgeClass: 'border-emerald-400/80 bg-emerald-950/85 text-emerald-100',
    accentHex: '#34d399',
    arenaTint: 'linear-gradient(0deg, rgba(52,211,153,0.24) 0%, rgba(52,211,153,0.06) 36%, transparent 65%)'
  },
  mistyterrain: {
    id: 'mistyterrain',
    label: 'Ködös terep',
    shortLabel: 'Ködös',
    shortEffects: 'Kriptid ×0.5 · Nincs státuszhiba (földön)',
    description:
      'Gen 9 Ködös terep: a földön álló lények védettek a státuszhibák ellen (mérgezés, bénulás, égés, alvás, fagyás), a Kriptid támadások ×0.5 erősek.',
    badgeClass: 'border-pink-300/80 bg-fuchsia-950/85 text-pink-100',
    accentHex: '#f472b6',
    arenaTint: 'linear-gradient(0deg, rgba(244,114,182,0.22) 0%, rgba(244,114,182,0.07) 40%, transparent 68%)'
  },
  psychicterrain: {
    id: 'psychicterrain',
    label: 'Pszichikus terep',
    shortLabel: 'Pszichikus',
    shortEffects: 'Büro ×1.3 · Prioritás támadás blokkolva',
    description:
      'Gen 9 Pszichikus terep: a földön álló lények védettek az ellenfél prioritásos mozdulatai ellen, a Büro támadások ×1.3 erősek.',
    badgeClass: 'border-purple-400/80 bg-purple-950/85 text-purple-100',
    accentHex: '#c084fc',
    arenaTint: 'linear-gradient(0deg, rgba(192,132,252,0.22) 0%, rgba(192,132,252,0.06) 38%, transparent 66%)'
  }
};

export const PSEUDO_WEATHER_META_MAP: Record<string, FieldEffectMeta> = {
  trickroom: {
    id: 'trickroom',
    label: 'Csavaros Tér',
    shortLabel: 'Csavaros Tér',
    shortEffects: 'Lassabb lény lép először!',
    description: 'A fordulási sorrend megfordul: a lassabb Csövimonok támadnak hamarabb (5 kör).',
    badgeClass: 'border-purple-400/80 bg-purple-950/88 text-purple-100',
    accentHex: '#a855f7'
  },
  magicroom: {
    id: 'magicroom',
    label: 'Varázstér',
    shortLabel: 'Varázstér',
    shortEffects: 'Tárgyhatások kikapcsolva',
    description: 'Minden tartott tárgy hatása felfüggesztésre kerül a pálya közepén (5 kör).',
    badgeClass: 'border-indigo-400/80 bg-indigo-950/88 text-indigo-100',
    accentHex: '#818cf8'
  },
  wonderroom: {
    id: 'wonderroom',
    label: 'Csodatér',
    shortLabel: 'Csodatér',
    shortEffects: 'Védelem ↔ Sp. Védelem felcserélve',
    description: 'Minden harcoló lény Védelem és Sp. Védelem értéke felcserélődik (5 kör).',
    badgeClass: 'border-violet-400/80 bg-violet-950/88 text-violet-100',
    accentHex: '#a78bfa'
  },
  gravity: {
    id: 'gravity',
    label: 'Gravitáció',
    shortLabel: 'Gravitáció',
    shortEffects: 'Mindenki földön · Pontosság ×5/3',
    description:
      'A repülő és lebegő lények is földet érnek, a pontosság megnő, a Repülés/Ugrás mozdulatok letiltva (5 kör).',
    badgeClass: 'border-amber-300/75 bg-slate-900/90 text-amber-100',
    accentHex: '#fcd34d'
  },
  mudsport: {
    id: 'mudsport',
    label: 'Sárfröccs',
    shortLabel: 'Sárfröccs',
    shortEffects: 'Trafó támadások ×0.33 erő',
    description: 'A sárral borított pályán minden Trafó támadás ereje harmadára esik (5 kör).',
    badgeClass: 'border-amber-600/80 bg-stone-900/90 text-amber-200',
    accentHex: '#d97706'
  },
  watersport: {
    id: 'watersport',
    label: 'Vízzóna',
    shortLabel: 'Vízzóna',
    shortEffects: 'Paprika támadások ×0.33 erő',
    description: 'A vizes pályán minden Paprika támadás ereje harmadára esik (5 kör).',
    badgeClass: 'border-sky-400/80 bg-sky-950/88 text-sky-100',
    accentHex: '#38bdf8'
  },
  iondeluge: {
    id: 'iondeluge',
    label: 'Ion-zápor',
    shortLabel: 'Ion-zápor',
    shortEffects: 'Átlag mozdulatok → Trafó típus',
    description: 'Ebben a körben minden Átlag típusú támadás Trafó típusúvá alakul.',
    badgeClass: 'border-yellow-300/80 bg-yellow-950/88 text-yellow-100',
    accentHex: '#fde047'
  },
  fairylock: {
    id: 'fairylock',
    label: 'Tündérzár',
    shortLabel: 'Tündérzár',
    shortEffects: 'Csere és futás letiltva',
    description: 'A következő kör végéig egyik fél sem cserélhet vagy menekülhet.',
    badgeClass: 'border-pink-400/80 bg-pink-950/88 text-pink-100',
    accentHex: '#f472b6'
  }
};

export const SIDE_CONDITION_META_MAP: Record<string, { label: string; description: string }> = {
  reflect: { label: 'Védőfal', description: 'Felezi a beérkező fizikai sebzést.' },
  lightscreen: { label: 'Fényfal', description: 'Felezi a beérkező speciális sebzést.' },
  auroraveil: {
    label: 'Sarki Fátyol',
    description: 'Felezi a fizikai és speciális sebzést is (csak Hóesés/Jégeső alatt idézhető).'
  },
  tailwind: { label: 'Hátszél', description: 'Megduplázza a csapat Sebesség értékét (4 kör).' },
  safeguard: { label: 'Védelmi zóna', description: 'Megakadályozza a státuszhibákat (5 kör).' },
  mist: { label: 'Köd', description: 'Megakadályozza a statisztika-csökkentést (5 kör).' },
  luckychant: { label: 'Szerencse-ének', description: 'Megakadályozza a kritikus találatokat (5 kör).' },
  stealthrock: { label: 'Szikla-csapda', description: 'Belépéskor Tégla típusú sebzés az ellenfélnek.' },
  spikes: { label: 'Tüskék', description: 'Földet érő belépőknek rétegenként növekvő sebzés (max 3).' },
  toxicspikes: {
    label: 'Mérges tüske',
    description: '1 réteg mérgezést, 2 réteg súlyos mérgezést okoz belépéskor.'
  },
  stickyweb: { label: 'Ragadós háló', description: 'Belépéskor −1 Sebesség a földet érőknek.' },
  quickguard: { label: 'Gyors véd', description: 'Kivédi a prioritásos támadásokat ebben a körben.' },
  wideguard: { label: 'Széles véd', description: 'Kivédi a több célpontot érő támadásokat.' },
  matblock: { label: 'Szőnyeg-blokk', description: 'Kivédi a sebző mozdulatokat az első körben.' },
  craftyshield: { label: 'Ravasz pajzs', description: 'Kivédi a státusz támadásokat ebben a körben.' }
};

export function getTerrainMeta(raw?: string | null): FieldEffectMeta | null {
  const id = (raw || '').toLowerCase().replace(/[^a-z]/g, '');
  return TERRAIN_META_MAP[id] || null;
}

export function getPseudoWeatherMeta(raw?: string | null): FieldEffectMeta | null {
  const id = (raw || '').toLowerCase().replace(/[^a-z]/g, '');
  return PSEUDO_WEATHER_META_MAP[id] || null;
}

export function getSideConditionMeta(raw?: string | null): { label: string; description: string } | null {
  const id = (raw || '').toLowerCase().replace(/[^a-z]/g, '');
  return SIDE_CONDITION_META_MAP[id] || null;
}

/**
 * Returns live Gen 9 move interaction info for active Terrain, Rooms, Gravity, Sports,
 * and field/side-condition setter or remover moves.
 */
export function getMoveFieldEffectImpact(
  sdMoveId: string,
  activeTerrainRaw: string | null | undefined,
  activePseudoWeatherIds: string[],
  moveType: CreatureType,
  moveCategory: 'physical' | 'special' | 'status',
  movePower: number
): MoveFieldImpact | null {
  const id = (sdMoveId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const terrain = (activeTerrainRaw || '').toLowerCase().replace(/[^a-z]/g, '');
  const hasGravity = activePseudoWeatherIds.includes('gravity');
  const hasMudSport = activePseudoWeatherIds.includes('mudsport');
  const hasWaterSport = activePseudoWeatherIds.includes('watersport');
  const hasIonDeluge = activePseudoWeatherIds.includes('iondeluge');

  // Terrain Pulse dynamically matches active terrain and doubles to 100 BP
  if (id === 'terrainpulse') {
    if (terrain === 'electricterrain') {
      return {
        shortTag: 'Trafó · 100 erő!',
        tooltip: 'Elektromos terepen Trafó típusú és 100-as erejű!',
        tone: 'buff',
        dynamicType: 'Trafó',
        dynamicPower: 100
      };
    }
    if (terrain === 'grassyterrain') {
      return {
        shortTag: 'Szotyi · 100 erő!',
        tooltip: 'Füves terepen Szotyi típusú és 100-as erejű!',
        tone: 'buff',
        dynamicType: 'Szotyi',
        dynamicPower: 100
      };
    }
    if (terrain === 'mistyterrain') {
      return {
        shortTag: 'Hungarikum · 100 erő!',
        tooltip: 'Ködös terepen Hungarikum típusú és 100-as erejű!',
        tone: 'buff',
        dynamicType: 'Hungarikum',
        dynamicPower: 100
      };
    }
    if (terrain === 'psychicterrain') {
      return {
        shortTag: 'Büro · 100 erő!',
        tooltip: 'Pszichikus terepen Büro típusú és 100-as erejű!',
        tone: 'buff',
        dynamicType: 'Büro',
        dynamicPower: 100
      };
    }
    return {
      shortTag: 'Terep-függő típus',
      tooltip: 'Aktív terepen duplázódik (100 erő) és típust vált!',
      tone: 'info'
    };
  }

  // Terrain setters
  if (id === 'electricterrain') {
    return {
      shortTag: 'Elektromos terep (5 kör)',
      tooltip: TERRAIN_META_MAP.electricterrain.description,
      tone: 'setter'
    };
  }
  if (id === 'grassyterrain') {
    return {
      shortTag: 'Füves terep (5 kör)',
      tooltip: TERRAIN_META_MAP.grassyterrain.description,
      tone: 'setter'
    };
  }
  if (id === 'mistyterrain') {
    return {
      shortTag: 'Ködös terep (5 kör)',
      tooltip: TERRAIN_META_MAP.mistyterrain.description,
      tone: 'setter'
    };
  }
  if (id === 'psychicterrain') {
    return {
      shortTag: 'Pszichikus terep (5 kör)',
      tooltip: TERRAIN_META_MAP.psychicterrain.description,
      tone: 'setter'
    };
  }

  // Room / Global field setters
  if (id === 'trickroom') {
    return { shortTag: 'Csavaros Tér (5 kör)', tooltip: PSEUDO_WEATHER_META_MAP.trickroom.description, tone: 'setter' };
  }
  if (id === 'magicroom') {
    return { shortTag: 'Varázstér (5 kör)', tooltip: PSEUDO_WEATHER_META_MAP.magicroom.description, tone: 'setter' };
  }
  if (id === 'wonderroom') {
    return { shortTag: 'Csodatér (5 kör)', tooltip: PSEUDO_WEATHER_META_MAP.wonderroom.description, tone: 'setter' };
  }
  if (id === 'gravity') {
    return { shortTag: 'Gravitáció (5 kör)', tooltip: PSEUDO_WEATHER_META_MAP.gravity.description, tone: 'setter' };
  }
  if (id === 'mudsport') {
    return { shortTag: 'Sárfröccs (5 kör)', tooltip: PSEUDO_WEATHER_META_MAP.mudsport.description, tone: 'setter' };
  }
  if (id === 'watersport') {
    return { shortTag: 'Vízzóna (5 kör)', tooltip: PSEUDO_WEATHER_META_MAP.watersport.description, tone: 'setter' };
  }
  if (id === 'iondeluge') {
    return { shortTag: 'Ion-zápor (1 kör)', tooltip: PSEUDO_WEATHER_META_MAP.iondeluge.description, tone: 'setter' };
  }
  if (id === 'fairylock') {
    return { shortTag: 'Tündérzár', tooltip: PSEUDO_WEATHER_META_MAP.fairylock.description, tone: 'setter' };
  }

  // Side condition setters / removers
  if (id === 'reflect') {
    return { shortTag: 'Védőfal (5 kör)', tooltip: SIDE_CONDITION_META_MAP.reflect.description, tone: 'setter' };
  }
  if (id === 'lightscreen') {
    return { shortTag: 'Fényfal (5 kör)', tooltip: SIDE_CONDITION_META_MAP.lightscreen.description, tone: 'setter' };
  }
  if (id === 'tailwind') {
    return { shortTag: 'Hátszél (4 kör)', tooltip: SIDE_CONDITION_META_MAP.tailwind.description, tone: 'setter' };
  }
  if (id === 'safeguard') {
    return { shortTag: 'Védelmi zóna (5 kör)', tooltip: SIDE_CONDITION_META_MAP.safeguard.description, tone: 'setter' };
  }
  if (id === 'mist') {
    return { shortTag: 'Köd (5 kör)', tooltip: SIDE_CONDITION_META_MAP.mist.description, tone: 'setter' };
  }
  if (id === 'luckychant') {
    return { shortTag: 'Szerencse-ének (5 kör)', tooltip: SIDE_CONDITION_META_MAP.luckychant.description, tone: 'setter' };
  }
  if (id === 'stealthrock') {
    return { shortTag: 'Szikla-csapda', tooltip: SIDE_CONDITION_META_MAP.stealthrock.description, tone: 'setter' };
  }
  if (id === 'spikes') {
    return { shortTag: 'Tüskék (max 3)', tooltip: SIDE_CONDITION_META_MAP.spikes.description, tone: 'setter' };
  }
  if (id === 'toxicspikes') {
    return { shortTag: 'Mérges tüske (max 2)', tooltip: SIDE_CONDITION_META_MAP.toxicspikes.description, tone: 'setter' };
  }
  if (id === 'stickyweb') {
    return { shortTag: 'Ragadós háló', tooltip: SIDE_CONDITION_META_MAP.stickyweb.description, tone: 'setter' };
  }
  if (id === 'defog' || id === 'rapidspin') {
    return {
      shortTag: id === 'defog' ? 'Törli a falakat/csapdákat' : 'Törli a csapdákat (+Seb)',
      tooltip: 'Eltávolítja a veszélyes oldal-effekteket a pályáról.',
      tone: 'info'
    };
  }
  if (id === 'brickbreak' || id === 'psychicfangs') {
    return {
      shortTag: 'Áttöri a falakat!',
      tooltip: 'Lerombolja az ellenfél Védőfal, Fényfal és Sarki Fátyol védelmét.',
      tone: 'info'
    };
  }
  if (id === 'courtchange') {
    return {
      shortTag: 'Oldal-effektek cseréje',
      tooltip: 'Felcseréli a két oldal falait, hátszelét és csapdáit.',
      tone: 'info'
    };
  }

  // Gravity blocks airborne moves
  if (hasGravity && ['fly', 'bounce', 'highjumpkick', 'jumpkick', 'skyattack', 'skydrop', 'telekinesis', 'magnetrise', 'splash'].includes(id)) {
    return {
      shortTag: 'Gravitáció: letiltva!',
      tooltip: 'Aktív Gravitáció alatt ez a mozdulat nem használható.',
      tone: 'nerf'
    };
  }

  // Terrain-specific special interactions
  if (terrain === 'electricterrain' && id === 'risingvoltage') {
    return { shortTag: 'Terep: ×2 erő!', tooltip: 'Elektromos terepen duplázódik a sebzése.', tone: 'buff' };
  }
  if (terrain === 'grassyterrain' && ['earthquake', 'bulldoze', 'magnitude'].includes(id)) {
    return { shortTag: 'Füves terep: ×0.5 erő', tooltip: 'Füves terepen megfeleződik a sebzése.', tone: 'nerf' };
  }
  if (terrain === 'grassyterrain' && id === 'grassyglide') {
    return { shortTag: 'Füves terep: Prioritás!', tooltip: 'Füves terepen mindig előnyt élvez!', tone: 'buff' };
  }
  if (terrain === 'mistyterrain' && id === 'mistyexplosion') {
    return { shortTag: 'Ködös terep: ×1.5 erő!', tooltip: 'Ködös terepen ×1.5-szeresre nő.', tone: 'buff' };
  }
  if (terrain === 'psychicterrain' && id === 'expandingforce') {
    return { shortTag: 'Pszichikus terep: ×1.5!', tooltip: 'Pszichikus terepen ×1.5 erő.', tone: 'buff' };
  }

  // Ion Deluge turns Normal moves into Electric
  if (hasIonDeluge && moveType === 'Átlag' && moveCategory !== 'status') {
    return {
      shortTag: 'Ion-zápor → Trafó',
      tooltip: 'Ion-zápor miatt Trafó típusúvá alakul.',
      tone: 'info',
      dynamicType: 'Trafó'
    };
  }

  // Active terrain / sport power modifiers
  if (moveCategory !== 'status' && movePower > 0) {
    if (terrain === 'electricterrain' && moveType === 'Trafó') {
      return { shortTag: 'Elektromos terep: ×1.3', tooltip: 'Felerősíti a Trafó támadásokat.', tone: 'buff' };
    }
    if (terrain === 'grassyterrain' && moveType === 'Szotyi') {
      return { shortTag: 'Füves terep: ×1.3', tooltip: 'Felerősíti a Szotyi támadásokat.', tone: 'buff' };
    }
    if (terrain === 'mistyterrain' && moveType === 'Kriptid') {
      return { shortTag: 'Ködös terep: ×0.5', tooltip: 'Megfelezi a Kriptid támadásokat.', tone: 'nerf' };
    }
    if (terrain === 'psychicterrain' && moveType === 'Büro') {
      return { shortTag: 'Pszichikus terep: ×1.3', tooltip: 'Felerősíti a Büro támadásokat.', tone: 'buff' };
    }
    if (hasMudSport && moveType === 'Trafó') {
      return { shortTag: 'Sárfröccs: ×0.33', tooltip: 'Drasztikusan gyengíti a Trafó támadásokat.', tone: 'nerf' };
    }
    if (hasWaterSport && moveType === 'Paprika') {
      return { shortTag: 'Vízzóna: ×0.33', tooltip: 'Drasztikusan gyengíti a Paprika támadásokat.', tone: 'nerf' };
    }
  }

  return null;
}
