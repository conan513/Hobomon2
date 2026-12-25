import { CreatureInstance, CreatureSpecies, CreatureType, LearnsetEntry, LearnsetSource } from '../types/game';
import { KANTO_SPECIES_DATA } from './kantoSpeciesData.generated';
import { MOVES } from './moves';

/**
 * Compact, human-readable tabular learnset format (zero JSON blobs).
 * Each row: [level, moveId, source, optionalNote]
 */
type LearnRow = readonly [level: number, moveId: string, source: LearnsetSource, note?: string];

function rowsToEntries(rows: readonly LearnRow[]): LearnsetEntry[] {
  return rows
    .filter(([, moveId]) => Boolean(MOVES[moveId]))
    .map(([level, moveId, source, note]) => ({ level, moveId, source, note }));
}

/**
 * Hand-crafted learnset tables for Starters (Lv. 5 kits + Lv. 7–8 early rewards),
 * their evolutions, and the Legendary Cryptids.
 */
const CUSTOM_LEARNSETS: Record<string, readonly LearnRow[]> = {
  // === STARTER 1: Flakonos Feri (Fröccs -> Kannás Kázmér: Fröccs -> Demizson Dénes: Fröccs / Dohány) ===
  flakonos_feri: [
    [1, 'flakon_csapas', 'level', 'Alap STAB'],
    [1, 'fust_pajzs', 'level', 'Setup (+1 SpA, -1 SpD)'],
    [5, 'koccintos_csepp', 'level', 'Biztos chip'],
    [7, 'korty_nyugalom', 'level', 'Első új skill'],
    [10, 'fustfelho', 'level', 'Buff + köd'],
    [13, 'nikotin_hullam', 'level', 'SpD debuff'],
    [18, 'borlovag_roham', 'evolution', 'Fejlődési skill'],
    [24, 'vedono_korty', 'level', 'Erős heal + buff'],
    [32, 'kerites_szaggato', 'level', 'Recoil finisher'],
    [42, 'demizson_ozon', 'level', 'Csúcsmozdulat'],
    [0, 'fokhagyma_pajzs', 'tm', 'Opcionális TM']
  ],
  kannas_kazmer: [
    [1, 'flakon_csapas', 'level'],
    [1, 'fust_pajzs', 'level'],
    [5, 'koccintos_csepp', 'level'],
    [7, 'korty_nyugalom', 'level'],
    [10, 'fustfelho', 'level'],
    [16, 'borlovag_roham', 'evolution', 'Átalakuláskor'],
    [21, 'nikotin_hullam', 'level'],
    [26, 'vedono_korty', 'level'],
    [32, 'kerites_szaggato', 'level'],
    [40, 'demizson_ozon', 'level']
  ],
  demizson_denes: [
    [1, 'flakon_csapas', 'level'],
    [1, 'fustfelho', 'level'],
    [16, 'borlovag_roham', 'evolution'],
    [21, 'nikotin_hullam', 'level'],
    [24, 'vedono_korty', 'level'],
    [32, 'kerites_szaggato', 'evolution', 'Csúcsforma skill'],
    [40, 'demizson_ozon', 'level', 'Signature finisher'],
    [48, 'tihanyi_orveny', 'level', 'Mérföldkő']
  ],

  // === STARTER 2: Szotyis Sanyi (Szotyi -> Pirosarany Pista: Szotyi / Paprika -> Erőspista Uralkodó: Szotyi / Paprika) ===
  szotyis_sanyi: [
    [1, 'szotyi_sorozat', 'level', 'Alap STAB'],
    [1, 'pimasz_vigyor', 'level', 'Debuff + Spe'],
    [5, 'gyors_bokas', 'level', 'Priority +1'],
    [7, 'piros_arany_csepp', 'level', 'Első új skill'],
    [11, 'napraforgo_zapor', 'level', 'STAB + Spe'],
    [16, 'paprika_szoritas', 'evolution', 'Fejlődési skill'],
    [22, 'pacal_rotyogas', 'level', 'Erős elem'],
    [29, 'hejtenger_lavina', 'level', 'STAB finisher'],
    [40, 'erospista_robbanas', 'level', 'Recoil finisher'],
    [0, 'borlovag_roham', 'tm', 'Opcionális TM']
  ],
  pirosarany_pista: [
    [1, 'szotyi_sorozat', 'level'],
    [1, 'pimasz_vigyor', 'level'],
    [5, 'piros_arany_csepp', 'level'],
    [11, 'napraforgo_zapor', 'level'],
    [16, 'paprika_szoritas', 'evolution', 'Átalakuláskor'],
    [21, 'pacal_rotyogas', 'level'],
    [28, 'hejtenger_lavina', 'level'],
    [34, 'kobanyai_tuske', 'level'],
    [42, 'erospista_robbanas', 'level']
  ],
  erospista_uralkodo: [
    [1, 'szotyi_sorozat', 'level'],
    [1, 'piros_arany_csepp', 'level'],
    [11, 'napraforgo_zapor', 'level'],
    [16, 'paprika_szoritas', 'evolution'],
    [24, 'pacal_rotyogas', 'level'],
    [32, 'hejtenger_lavina', 'evolution', 'Csúcsforma skill'],
    [40, 'erospista_robbanas', 'level', 'Signature finisher'],
    [48, 'matrai_uvoltes', 'level', 'Mérföldkő']
  ],

  // === STARTER 3: Aluljáró Árpi (Aluljáró -> Blaha Bárója: Aluljáró / Hungarikum -> Nagykörút Nagyura: Aluljáró / Hungarikum) ===
  aluljaro_arpi: [
    [1, 'neon_villanas', 'level', 'Alap STAB'],
    [1, 'szanalmas_pillantas', 'level', 'Debuff (-1 Atk)'],
    [4, 'vedekezes_allas', 'level', 'Tank buff'],
    [5, 'korty_nyugalom', 'level', 'Support heal'],
    [8, 'fokhagyma_pajzs', 'level', 'Első új skill'],
    [11, 'mozgolepcso_szoritas', 'level', 'STAB + Spe debuff'],
    [14, 'kurtos_spiral', 'level', 'SpA buff'],
    [18, 'aluljaro_kiraly', 'evolution', 'Fejlődési skill'],
    [25, 'potdij_csekk', 'level', 'Coverage'],
    [33, 'vedono_korty', 'level', 'Erős heal'],
    [40, 'tokaji_csoda', 'level', 'Hungarikum csúcs'],
    [42, 'nagykorut_vihar', 'level', 'Signature + pálya'],
    [0, 'rez_huhogas', 'tm', 'Opcionális TM']
  ],
  blaha_baroja: [
    [1, 'neon_villanas', 'level'],
    [1, 'szanalmas_pillantas', 'level'],
    [5, 'vedekezes_allas', 'level'],
    [8, 'fokhagyma_pajzs', 'level'],
    [11, 'mozgolepcso_szoritas', 'level'],
    [14, 'kurtos_spiral', 'level'],
    [18, 'aluljaro_kiraly', 'evolution', 'Átalakuláskor'],
    [24, 'potdij_csekk', 'level'],
    [31, 'vedono_korty', 'level'],
    [38, 'tokaji_csoda', 'level'],
    [42, 'nagykorut_vihar', 'level']
  ],
  nagykorut_nagyura: [
    [1, 'neon_villanas', 'level'],
    [1, 'vedekezes_allas', 'level'],
    [14, 'kurtos_spiral', 'level'],
    [18, 'aluljaro_kiraly', 'evolution'],
    [25, 'mozgolepcso_szoritas', 'level'],
    [33, 'vedono_korty', 'evolution', 'Csúcsforma skill'],
    [38, 'tokaji_csoda', 'level', 'Hungarikum csúcs'],
    [42, 'nagykorut_vihar', 'level', 'Signature finisher'],
    [49, 'kobanyai_arnyek', 'level', 'Mérföldkő']
  ],

  // === LEGENDARY CRYPTIDS (Signature Rule-Breakers aligned with actual types!) ===
  // Mátrai Farkasember: Aluljáró / Kocsmai
  matrai_farkasember: [
    [1, 'neon_villanas', 'level'],
    [1, 'pult_koppantas', 'level'],
    [10, 'kobanyai_tuske', 'level'],
    [18, 'mozgolepcso_szoritas', 'level'],
    [25, 'matrai_uvoltes', 'level', 'Páncéltörés + Köd'],
    [34, 'kocsmai_nagymafon', 'level']
  ],
  // Rézfaszú Bagoly: Bádog / Galamb
  rezfaszu_bagoly: [
    [1, 'doboz_csatt', 'level'],
    [1, 'szarny_csattanas', 'level'],
    [10, 'harmonika_szolo', 'level'],
    [18, 'bevasarlokocsi_roham', 'level'],
    [26, 'rez_huhogas', 'level', 'Páncéltörés + -1 SpD'],
    [36, 'turbekolo_tornados', 'level']
  ],
  // Balatoni Harcsaszörny: Fröccs / Kriptid
  balatoni_harcsaszorny: [
    [1, 'flakon_csapas', 'level'],
    [1, 'korty_nyugalom', 'level'],
    [10, 'osi_morgas', 'level'],
    [20, 'nepmese_villanas', 'level'],
    [28, 'tihanyi_orveny', 'level', 'Drain + Hullám'],
    [38, 'demizson_ozon', 'level']
  ],
  // Kőbányai Szopófantom: Fantom / Aluljáró
  kobanyai_szopofantom: [
    [1, 'suttogo_arny', 'level'],
    [1, 'neon_villanas', 'level'],
    [12, 'ejszakai_dermes', 'level'],
    [20, 'aluljaro_kiraly', 'level'],
    [28, 'kobanyai_arnyek', 'level', 'Priority + Páncéltörés'],
    [38, 'nagykorut_vihar', 'level']
  ]
};

interface TypeMovePool {
  basic: string;
  tactic: string;
  mid: string;
  peak: string;
  support: string;
  coverageType: CreatureType;
}

/** Maps every CreatureType strictly to its own-type basic / mid / peak STAB progression + thematic tactic/support */
const TYPE_MOVE_POOLS: Record<CreatureType, TypeMovePool> = {
  Átlag: { basic: 'buszjegy_tarha', tactic: 'gyors_bokas', mid: 'megallo_konyokles', peak: 'havi_berlet_vihar', support: 'korty_nyugalom', coverageType: 'Kocsmai' },
  Paprika: { basic: 'piros_arany_csepp', tactic: 'pimasz_vigyor', mid: 'paprika_szoritas', peak: 'erospista_robbanas', support: 'fust_pajzs', coverageType: 'Dohány' },
  Fröccs: { basic: 'flakon_csapas', tactic: 'korty_nyugalom', mid: 'borlovag_roham', peak: 'demizson_ozon', support: 'fust_pajzs', coverageType: 'Kocsmai' },
  Trafó: { basic: 'vonalkod_szkenner', tactic: 'gyors_bokas', mid: 'aramszunet_zarlat', peak: 'magasfesz_kisules', support: 'vedekezes_allas', coverageType: 'Bádog' },
  Szotyi: { basic: 'szotyi_sorozat', tactic: 'pimasz_vigyor', mid: 'napraforgo_zapor', peak: 'hejtenger_lavina', support: 'korty_nyugalom', coverageType: 'Átlag' },
  Fagyos: { basic: 'hajnali_dera', tactic: 'vedekezes_allas', mid: 'jegcsap_zaraz', peak: 'ptk_paragrafus', support: 'korty_nyugalom', coverageType: 'Fröccs' },
  Kocsmai: { basic: 'pult_koppantas', tactic: 'korty_nyugalom', mid: 'kobanyai_tuske', peak: 'kocsmai_nagymafon', support: 'pimasz_vigyor', coverageType: 'Fröccs' },
  Dohány: { basic: 'koccintos_csepp', tactic: 'fust_pajzs', mid: 'nikotin_hullam', peak: 'kerites_szaggato', support: 'fustfelho', coverageType: 'Paprika' },
  Aszfalt: { basic: 'macskako_dobas', tactic: 'vedekezes_allas', mid: 'katyu_csapda', peak: 'utbontas_renges', support: 'pimasz_vigyor', coverageType: 'Tégla' },
  Galamb: { basic: 'szarny_csattanas', tactic: 'pimasz_vigyor', mid: 'harmonika_szolo', peak: 'turbekolo_tornados', support: 'gyors_bokas', coverageType: 'Átlag' },
  Büro: { basic: 'sorszam_huzas', tactic: 'szanalmas_pillantas', mid: 'potdij_csekk', peak: 'nav_revizio', support: 'vedekezes_allas', coverageType: 'Fagyos' },
  Rágcsáló: { basic: 'kuka_harapas', tactic: 'pimasz_vigyor', mid: 'rajzas_roham', peak: 'csatorna_invazio', support: 'gyors_bokas', coverageType: 'Aluljáró' },
  Tégla: { basic: 'kavics_zapor', tactic: 'vedekezes_allas', mid: 'panel_omlas', peak: 'haromtegla_csapas', support: 'pimasz_vigyor', coverageType: 'Aszfalt' },
  Fantom: { basic: 'suttogo_arny', tactic: 'szanalmas_pillantas', mid: 'ejszakai_dermes', peak: 'kobanyai_arnyek', support: 'fust_pajzs', coverageType: 'Aluljáró' },
  Kriptid: { basic: 'osi_morgas', tactic: 'szanalmas_pillantas', mid: 'nepmese_villanas', peak: 'tihanyi_orveny', support: 'fust_pajzs', coverageType: 'Fantom' },
  Aluljáró: { basic: 'neon_villanas', tactic: 'szanalmas_pillantas', mid: 'mozgolepcso_szoritas', peak: 'nagykorut_vihar', support: 'fust_pajzs', coverageType: 'Fantom' },
  Bádog: { basic: 'doboz_csatt', tactic: 'vedekezes_allas', mid: 'bevasarlokocsi_roham', peak: 'rez_huhogas', support: 'korty_nyugalom', coverageType: 'Trafó' },
  Hungarikum: { basic: 'fokhagyma_pajzs', tactic: 'korty_nyugalom', mid: 'kurtos_spiral', peak: 'tokaji_csoda', support: 'fust_pajzs', coverageType: 'Paprika' }
};

/** Returns exact PokeAPI Kanto #1–#150 learnset (level-up + evolution + TM) when available */
export function getSpeciesLearnset(species: CreatureSpecies): LearnsetEntry[] {
  const kanto = KANTO_SPECIES_DATA[species.id];
  if (kanto) {
    const seen = new Set<string>();
    const entries: LearnsetEntry[] = [];
    for (const e of kanto.levelUpLearnset) {
      if (!MOVES[e.moveId]) continue;
      if (seen.has(e.moveId)) continue;
      seen.add(e.moveId);
      entries.push({
        level: e.level,
        moveId: e.moveId,
        source: e.source
      });
    }
    for (const tmId of kanto.tmMoves) {
      if (!MOVES[tmId] || seen.has(tmId)) continue;
      seen.add(tmId);
      entries.push({
        level: 0,
        moveId: tmId,
        source: 'tm',
        note: 'TM'
      });
    }
    if (entries.length > 0) return entries;
  }

  const custom = CUSTOM_LEARNSETS[species.id];
  if (custom) {
    return rowsToEntries(custom);
  }

  const primary = TYPE_MOVE_POOLS[species.type] || TYPE_MOVE_POOLS['Átlag'];
  const secondary = species.secondaryType
    ? TYPE_MOVE_POOLS[species.secondaryType]
    : TYPE_MOVE_POOLS[primary.coverageType];
  const isDual = Boolean(species.secondaryType && species.secondaryType !== species.type);

  const dedupe = new Set<string>();
  const rows: LearnRow[] = [];
  const pushRow = (lv: number, mId: string, source: LearnsetSource, note?: string) => {
    if (!MOVES[mId] || dedupe.has(mId)) return;
    dedupe.add(mId);
    rows.push([lv, mId, source, note]);
  };

  // Lv. 1–15 (pacing: 2–3 levels): reliable STAB basic + tactical utility + early reward at Lv. 7
  pushRow(1, primary.basic, 'level', 'Alap STAB');
  pushRow(1, primary.tactic, 'level', 'Taktikai skill');
  pushRow(5, secondary.basic, 'level', isDual ? 'Másodlagos STAB' : 'Coverage');
  pushRow(7, primary.support, 'level', 'Korai tanulás');
  pushRow(10, secondary.tactic, 'level', 'Kiegészítő');
  pushRow(13, secondary.support, 'level', 'Utility');

  // Lv. 16–35 (pacing: 4–6 levels): Stage 2 tactical power curve (Power 62–78)
  pushRow(18, primary.mid, species.evolutionStage && species.evolutionStage >= 2 ? 'evolution' : 'level', 'Köztes STAB');
  pushRow(23, secondary.mid, 'level', isDual ? 'Másodlagos köztes' : 'Elemes fedezet');
  pushRow(29, 'vedono_korty', 'level', 'Setup / heal');

  // Lv. 36+ (pacing: 6–10 levels): Stage 3 finishers / legendary rule-breakers
  pushRow(38, primary.peak, species.evolutionStage === 3 ? 'evolution' : 'level', 'Csúcs STAB');
  if (species.isLegendary) {
    pushRow(45, secondary.peak, 'level', 'Legendás skill');
  } else {
    pushRow(46, secondary.peak, 'level', isDual ? 'Másodlagos csúcs' : 'Signature');
  }

  return rowsToEntries(rows);
}

/**
 * Picks balanced starting moves at creation/capture (always 2–4 active slots):
 *  - Starters at Lv. 5 get their curated role kit (Feri & Sanyi: 3 moves, 1 open slot; Árpi tank/support: 4 moves).
 *  - Early wild creatures get 2–3 reliable moves matching their level.
 */
export function getStarterOrWildMovesAtLevel(species: CreatureSpecies, level: number): string[] {
  const learnset = getSpeciesLearnset(species).filter((e) => e.source !== 'tm' && e.level <= level);
  // Preserve latest distinct moves, keeping initial reliable STAB + utility guaranteed
  const ids: string[] = [];
  for (const entry of learnset) {
    if (!ids.includes(entry.moveId)) {
      ids.push(entry.moveId);
    }
  }
  if (ids.length === 0) {
    return ['pk_tackle'];
  }
  // Keep up to 4 most recent moves while ALWAYS guaranteeing the strongest unlocked primary STAB attack
  if (ids.length <= 4) {
    return ids;
  }
  const latest = ids.slice(ids.length - 4);
  const hasPrimaryStab = latest.some(
    (mId) => MOVES[mId]?.type === species.type && (MOVES[mId]?.power ?? 0) > 0
  );
  if (hasPrimaryStab) {
    return latest;
  }
  const bestPrimaryStab = ids
    .filter((mId) => MOVES[mId]?.type === species.type && (MOVES[mId]?.power ?? 0) > 0)
    .sort((a, b) => (MOVES[b]?.power ?? 0) - (MOVES[a]?.power ?? 0))[0];
  if (!bestPrimaryStab) {
    return latest;
  }
  return [bestPrimaryStab, ...ids.slice(ids.length - 3)];
}

/** Returns newly unlocked moves between prevLevel and nextLevel (and evolution moves if evolved) */
export function getNewlyLearnedMoves(
  species: CreatureSpecies,
  prevLevel: number,
  nextLevel: number,
  evolved: boolean
): LearnsetEntry[] {
  const learnset = getSpeciesLearnset(species);
  return learnset.filter((entry) => {
    if (entry.source === 'tm') return false;
    if (entry.source === 'evolution' && evolved && entry.level <= nextLevel) return true;
    return entry.level > prevLevel && entry.level <= nextLevel;
  });
}

/**
 * Returns every move eligible for the Move Reminder (Újratanuló):
 *  - All level-up moves up to current level
 *  - Any explicitly unlocked evolution/TM moves in `mon.unlockedMoveIds`
 */
export function getRemindableMoves(
  mon: CreatureInstance,
  species: CreatureSpecies
): LearnsetEntry[] {
  const learnset = getSpeciesLearnset(species);
  const unlocked = new Set(mon.unlockedMoveIds || []);
  const currentSet = new Set(mon.moves.map((m) => m.moveId));

  const seen = new Set<string>();
  const eligible: LearnsetEntry[] = [];

  for (const entry of learnset) {
    if (seen.has(entry.moveId)) continue;
    const isEligible =
      entry.source === 'tm'
        ? unlocked.has(entry.moveId)
        : entry.source === 'evolution'
        ? unlocked.has(entry.moveId) || entry.level <= mon.level
        : entry.level <= mon.level;
    if (isEligible || currentSet.has(entry.moveId)) {
      seen.add(entry.moveId);
      eligible.push(entry);
    }
  }

  return eligible;
}
