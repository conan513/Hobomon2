// Auto-generated from PokéAPI (authentic Kanto #1–#151 level-up learnsets, stats, types, catchRate, EV yield, abilities, evolutions, TM learnsets)
import { BranchEvolutionOption, CreatureAbilitySlot, CreatureType, StatKey } from '../types/game';

export interface KantoLearnsetEntry {
  level: number;
  moveId: string;
  source: 'level' | 'evolution';
}

export interface KantoSpeciesOverride {
  pokemonId: number;
  dexNumber: number;
  type: CreatureType;
  secondaryType?: CreatureType;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpAtk: number;
  baseSpDef: number;
  baseSpd: number;
  baseExperience: number;
  catchRate: number;
  isLegendary: boolean;
  evYield: Partial<Record<StatKey, number>>;
  abilities: CreatureAbilitySlot[];
  evolutionStage: 1 | 2 | 3;
  evolvesFrom?: string;
  evolvesTo?: string;
  evolveLevel?: number;
  branchEvolutions?: BranchEvolutionOption[];
  moves: string[];
  levelUpLearnset: KantoLearnsetEntry[];
  tmMoves: string[];
}

export const KANTO_SPECIES_DATA: Record<string, KantoSpeciesOverride> = {
  "szotyis_sanyi": {
    "pokemonId": 1,
    "dexNumber": 1,
    "type": "Szotyi",
    "secondaryType": "Dohány",
    "baseHp": 45,
    "baseAtk": 49,
    "baseDef": 49,
    "baseSpAtk": 65,
    "baseSpDef": 65,
    "baseSpd": 45,
    "baseExperience": 121,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1
    },
    "abilities": [
      {
        "id": "overgrow",
        "isHidden": false
      },
      {
        "id": "chlorophyll",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "kukorica_krisz",
    "evolveLevel": 16,
    "moves": [
      "pk_growl",
      "pk_tackle",
      "pk_vine_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 3,
        "moveId": "pk_vine_whip",
        "source": "level"
      },
      {
        "level": 6,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_leech_seed",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_razor_leaf",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_seed_bomb",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_sweet_scent",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_synthesis",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_worry_seed",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_power_whip",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_solar_beam",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_water_gun",
      "pk_pay_day",
      "pk_submission",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_fissure",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_dream_eater",
      "pk_explosion",
      "pk_tri_attack",
      "pk_fly",
      "pk_flash",
      "pk_shadow_ball",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_wood_hammer"
    ]
  },
  "kukorica_krisz": {
    "pokemonId": 2,
    "dexNumber": 2,
    "type": "Szotyi",
    "secondaryType": "Dohány",
    "baseHp": 60,
    "baseAtk": 62,
    "baseDef": 63,
    "baseSpAtk": 80,
    "baseSpDef": 80,
    "baseSpd": 60,
    "baseExperience": 154,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2
    },
    "abilities": [
      {
        "id": "overgrow",
        "isHidden": false
      },
      {
        "id": "chlorophyll",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "szotyis_sanyi",
    "evolvesTo": "puszta_pal",
    "evolveLevel": 32,
    "moves": [
      "pk_growl",
      "pk_growth",
      "pk_tackle",
      "pk_vine_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_vine_whip",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_leech_seed",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_razor_leaf",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_seed_bomb",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_sweet_scent",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_synthesis",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_worry_seed",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_power_whip",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_solar_beam",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_double_edge",
      "pk_ice_beam",
      "pk_pay_day",
      "pk_counter",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_dragon_rage",
      "pk_dig",
      "pk_mimic",
      "pk_reflect",
      "pk_bide",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_surf",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_wood_hammer",
      "pk_knock_off"
    ]
  },
  "puszta_pal": {
    "pokemonId": 3,
    "dexNumber": 3,
    "type": "Szotyi",
    "secondaryType": "Dohány",
    "baseHp": 80,
    "baseAtk": 82,
    "baseDef": 83,
    "baseSpAtk": 100,
    "baseSpDef": 100,
    "baseSpd": 80,
    "baseExperience": 200,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spAtk": 3
    },
    "abilities": [
      {
        "id": "overgrow",
        "isHidden": false
      },
      {
        "id": "chlorophyll",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "kukorica_krisz",
    "moves": [
      "pk_growth",
      "pk_petal_dance",
      "pk_tackle",
      "pk_vine_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_petal_blizzard",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_petal_dance",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_vine_whip",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_leech_seed",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_razor_leaf",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_seed_bomb",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_sweet_scent",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_synthesis",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_worry_seed",
        "source": "level"
      },
      {
        "level": 51,
        "moveId": "pk_power_whip",
        "source": "level"
      },
      {
        "level": 58,
        "moveId": "pk_solar_beam",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_take_down",
      "pk_double_edge",
      "pk_blizzard",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_mimic",
      "pk_bide",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_rest",
      "pk_tri_attack",
      "pk_strength",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_giga_drain",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_wood_hammer",
      "pk_flash_cannon"
    ]
  },
  "aluljaro_arpi": {
    "pokemonId": 4,
    "dexNumber": 4,
    "type": "Paprika",
    "baseHp": 39,
    "baseAtk": 52,
    "baseDef": 43,
    "baseSpAtk": 60,
    "baseSpDef": 50,
    "baseSpd": 65,
    "baseExperience": 117,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "blaze",
        "isHidden": false
      },
      {
        "id": "solar-power",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "pirosarany_pista",
    "evolveLevel": 16,
    "moves": [
      "pk_growl",
      "pk_scratch",
      "pk_ember"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_smokescreen",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_dragon_breath",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_fire_fang",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_flamethrower",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_fire_spin",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_inferno",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_flare_blitz",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_mimic",
      "pk_bide",
      "pk_metronome",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_thunder_wave",
      "pk_tri_attack",
      "pk_substitute",
      "pk_flash",
      "pk_flamethrower",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_flare_blitz",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "pirosarany_pista": {
    "pokemonId": 5,
    "dexNumber": 5,
    "type": "Paprika",
    "baseHp": 58,
    "baseAtk": 64,
    "baseDef": 58,
    "baseSpAtk": 80,
    "baseSpDef": 65,
    "baseSpd": 80,
    "baseExperience": 154,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2
    },
    "abilities": [
      {
        "id": "blaze",
        "isHidden": false
      },
      {
        "id": "solar-power",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "aluljaro_arpi",
    "evolvesTo": "erospista_uralkodo",
    "evolveLevel": 36,
    "moves": [
      "pk_ember",
      "pk_growl",
      "pk_scratch",
      "pk_smokescreen"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smokescreen",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_dragon_breath",
        "source": "level"
      },
      {
        "level": 19,
        "moveId": "pk_fire_fang",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_flamethrower",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_inferno",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_flare_blitz",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_mimic",
      "pk_bide",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_tri_attack",
      "pk_cut",
      "pk_flash",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_flare_blitz",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "erospista_uralkodo": {
    "pokemonId": 6,
    "dexNumber": 6,
    "type": "Paprika",
    "secondaryType": "Galamb",
    "baseHp": 78,
    "baseAtk": 84,
    "baseDef": 78,
    "baseSpAtk": 109,
    "baseSpDef": 85,
    "baseSpd": 100,
    "baseExperience": 203,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spAtk": 3
    },
    "abilities": [
      {
        "id": "blaze",
        "isHidden": false
      },
      {
        "id": "solar-power",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "pirosarany_pista",
    "moves": [
      "pk_growl",
      "pk_heat_wave",
      "pk_scratch",
      "pk_smokescreen"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_air_slash",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_dragon_claw",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_heat_wave",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smokescreen",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_dragon_breath",
        "source": "level"
      },
      {
        "level": 19,
        "moveId": "pk_fire_fang",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_flamethrower",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_fire_spin",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_inferno",
        "source": "level"
      },
      {
        "level": 62,
        "moveId": "pk_flare_blitz",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_water_gun",
      "pk_pay_day",
      "pk_submission",
      "pk_seismic_toss",
      "pk_solar_beam",
      "pk_fissure",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_dream_eater",
      "pk_sky_attack",
      "pk_explosion",
      "pk_tri_attack",
      "pk_fly",
      "pk_flash",
      "pk_flamethrower",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_hurricane",
      "pk_flare_blitz",
      "pk_wood_hammer"
    ]
  },
  "flakonos_feri": {
    "pokemonId": 7,
    "dexNumber": 7,
    "type": "Fröccs",
    "baseHp": 44,
    "baseAtk": 48,
    "baseDef": 65,
    "baseSpAtk": 50,
    "baseSpDef": 64,
    "baseSpd": 43,
    "baseExperience": 119,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "torrent",
        "isHidden": false
      },
      {
        "id": "rain-dish",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "kannas_kazmer",
    "evolveLevel": 16,
    "moves": [
      "pk_tackle",
      "pk_tail_whip",
      "pk_water_gun"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 3,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 6,
        "moveId": "pk_withdraw",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_rapid_spin",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_aqua_tail",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_shell_smash",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_iron_defense",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_wave_crash",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_ice_beam",
      "pk_pay_day",
      "pk_counter",
      "pk_seismic_toss",
      "pk_dragon_rage",
      "pk_dig",
      "pk_mimic",
      "pk_reflect",
      "pk_bide",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_surf",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_aqua_jet",
      "pk_hurricane",
      "pk_hydro_pump",
      "pk_knock_off"
    ]
  },
  "kannas_kazmer": {
    "pokemonId": 8,
    "dexNumber": 8,
    "type": "Fröccs",
    "baseHp": 59,
    "baseAtk": 63,
    "baseDef": 80,
    "baseSpAtk": 65,
    "baseSpDef": 80,
    "baseSpd": 58,
    "baseExperience": 154,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "def": 2
    },
    "abilities": [
      {
        "id": "torrent",
        "isHidden": false
      },
      {
        "id": "rain-dish",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "flakonos_feri",
    "evolvesTo": "demizson_denes",
    "evolveLevel": 36,
    "moves": [
      "pk_tackle",
      "pk_tail_whip",
      "pk_water_gun",
      "pk_withdraw"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_withdraw",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_rapid_spin",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_aqua_tail",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_shell_smash",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_iron_defense",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_wave_crash",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_take_down",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_blizzard",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_mimic",
      "pk_bide",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_rest",
      "pk_tri_attack",
      "pk_surf",
      "pk_strength",
      "pk_flash",
      "pk_protect",
      "pk_draining_kiss",
      "pk_aqua_jet",
      "pk_flare_blitz",
      "pk_hydro_pump",
      "pk_flash_cannon"
    ]
  },
  "demizson_denes": {
    "pokemonId": 9,
    "dexNumber": 9,
    "type": "Fröccs",
    "baseHp": 79,
    "baseAtk": 83,
    "baseDef": 100,
    "baseSpAtk": 85,
    "baseSpDef": 105,
    "baseSpd": 78,
    "baseExperience": 201,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spDef": 3
    },
    "abilities": [
      {
        "id": "torrent",
        "isHidden": false
      },
      {
        "id": "rain-dish",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "kannas_kazmer",
    "moves": [
      "pk_tackle",
      "pk_tail_whip",
      "pk_water_gun",
      "pk_withdraw"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_flash_cannon",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_withdraw",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_rapid_spin",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_aqua_tail",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_shell_smash",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_iron_defense",
        "source": "level"
      },
      {
        "level": 49,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_wave_crash",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_mimic",
      "pk_bide",
      "pk_metronome",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_thunder_wave",
      "pk_tri_attack",
      "pk_substitute",
      "pk_surf",
      "pk_flash",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "kuka_karcsi": {
    "pokemonId": 10,
    "dexNumber": 10,
    "type": "Rágcsáló",
    "baseHp": 45,
    "baseAtk": 30,
    "baseDef": 35,
    "baseSpAtk": 20,
    "baseSpDef": 20,
    "baseSpd": 45,
    "baseExperience": 74,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "shield-dust",
        "isHidden": false
      },
      {
        "id": "run-away",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "patkany_peti",
    "evolveLevel": 7,
    "moves": [
      "pk_string_shot",
      "pk_tackle"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_string_shot",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_bug_bite",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_mimic",
      "pk_bide",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_tri_attack",
      "pk_cut",
      "pk_flash",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_x_scissor",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "patkany_peti": {
    "pokemonId": 11,
    "dexNumber": 11,
    "type": "Rágcsáló",
    "baseHp": 50,
    "baseAtk": 20,
    "baseDef": 55,
    "baseSpAtk": 25,
    "baseSpDef": 25,
    "baseSpd": 30,
    "baseExperience": 78,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "def": 2
    },
    "abilities": [
      {
        "id": "shed-skin",
        "isHidden": false
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "kuka_karcsi",
    "evolvesTo": "szennycsatorna_szabi",
    "evolveLevel": 10,
    "moves": [
      "pk_harden"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_harden",
        "source": "evolution"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_water_gun",
      "pk_pay_day",
      "pk_submission",
      "pk_seismic_toss",
      "pk_solar_beam",
      "pk_fissure",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_dream_eater",
      "pk_explosion",
      "pk_tri_attack",
      "pk_fly",
      "pk_flash",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_wood_hammer"
    ]
  },
  "szennycsatorna_szabi": {
    "pokemonId": 12,
    "dexNumber": 12,
    "type": "Rágcsáló",
    "secondaryType": "Galamb",
    "baseHp": 60,
    "baseAtk": 45,
    "baseDef": 50,
    "baseSpAtk": 90,
    "baseSpDef": 80,
    "baseSpd": 70,
    "baseExperience": 150,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spAtk": 3
    },
    "abilities": [
      {
        "id": "compound-eyes",
        "isHidden": false
      },
      {
        "id": "tinted-lens",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "patkany_peti",
    "moves": [
      "pk_harden",
      "pk_string_shot",
      "pk_tackle",
      "pk_supersonic"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_gust",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_bug_bite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_string_shot",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_psybeam",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_whirlwind",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_air_slash",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_safeguard",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_bug_buzz",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_tailwind",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_rage_powder",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_quiver_dance",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_double_edge",
      "pk_ice_beam",
      "pk_pay_day",
      "pk_counter",
      "pk_seismic_toss",
      "pk_dragon_rage",
      "pk_dig",
      "pk_mimic",
      "pk_reflect",
      "pk_bide",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_fly",
      "pk_surf",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_x_scissor",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "csikk_csaba": {
    "pokemonId": 13,
    "dexNumber": 13,
    "type": "Rágcsáló",
    "secondaryType": "Dohány",
    "baseHp": 40,
    "baseAtk": 35,
    "baseDef": 30,
    "baseSpAtk": 20,
    "baseSpDef": 20,
    "baseSpd": 50,
    "baseExperience": 74,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "shield-dust",
        "isHidden": false
      },
      {
        "id": "run-away",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "sodro_sandor",
    "evolveLevel": 7,
    "moves": [
      "pk_poison_sting",
      "pk_string_shot"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_string_shot",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_bug_bite",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_take_down",
      "pk_double_edge",
      "pk_blizzard",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_mimic",
      "pk_bide",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_rest",
      "pk_tri_attack",
      "pk_strength",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_draining_kiss",
      "pk_x_scissor",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "sodro_sandor": {
    "pokemonId": 14,
    "dexNumber": 14,
    "type": "Rágcsáló",
    "secondaryType": "Dohány",
    "baseHp": 45,
    "baseAtk": 25,
    "baseDef": 50,
    "baseSpAtk": 25,
    "baseSpDef": 25,
    "baseSpd": 35,
    "baseExperience": 78,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "def": 2
    },
    "abilities": [
      {
        "id": "shed-skin",
        "isHidden": false
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "csikk_csaba",
    "evolvesTo": "fustfant_feco",
    "evolveLevel": 10,
    "moves": [
      "pk_harden"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_harden",
        "source": "evolution"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_mimic",
      "pk_bide",
      "pk_metronome",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_thunder_wave",
      "pk_tri_attack",
      "pk_substitute",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_x_scissor",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "fustfant_feco": {
    "pokemonId": 15,
    "dexNumber": 15,
    "type": "Rágcsáló",
    "secondaryType": "Dohány",
    "baseHp": 65,
    "baseAtk": 90,
    "baseDef": 40,
    "baseSpAtk": 45,
    "baseSpDef": 80,
    "baseSpd": 75,
    "baseExperience": 150,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "atk": 3
    },
    "abilities": [
      {
        "id": "swarm",
        "isHidden": false
      },
      {
        "id": "sniper",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "sodro_sandor",
    "moves": [
      "pk_fury_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_twineedle",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_fury_attack",
        "source": "level"
      },
      {
        "level": 14,
        "moveId": "pk_rage",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_pursuit",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 23,
        "moveId": "pk_venoshock",
        "source": "level"
      },
      {
        "level": 26,
        "moveId": "pk_assurance",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_toxic_spikes",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_pin_missile",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_poison_jab",
        "source": "level"
      },
      {
        "level": 38,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_endeavor",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_fell_stinger",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_mimic",
      "pk_bide",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_tri_attack",
      "pk_cut",
      "pk_flash",
      "pk_flamethrower",
      "pk_sludge_bomb",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_x_scissor",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "galamb_geza": {
    "pokemonId": 16,
    "dexNumber": 16,
    "type": "Átlag",
    "secondaryType": "Galamb",
    "baseHp": 40,
    "baseAtk": 45,
    "baseDef": 40,
    "baseSpAtk": 35,
    "baseSpDef": 35,
    "baseSpd": 56,
    "baseExperience": 95,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "keen-eye",
        "isHidden": false
      },
      {
        "id": "tangled-feet",
        "isHidden": false
      },
      {
        "id": "big-pecks",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "postagalamb_pali",
    "evolveLevel": 18,
    "moves": [
      "pk_tackle",
      "pk_sand_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_gust",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_whirlwind",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_twister",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_feather_dance",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_wing_attack",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_roost",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_tailwind",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_mirror_move",
        "source": "level"
      },
      {
        "level": 49,
        "moveId": "pk_air_slash",
        "source": "level"
      },
      {
        "level": 53,
        "moveId": "pk_hurricane",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_take_down",
      "pk_double_edge",
      "pk_water_gun",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_submission",
      "pk_seismic_toss",
      "pk_rage",
      "pk_solar_beam",
      "pk_fissure",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_metronome",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_dream_eater",
      "pk_sky_attack",
      "pk_explosion",
      "pk_tri_attack",
      "pk_substitute",
      "pk_cut",
      "pk_fly",
      "pk_strength",
      "pk_flash",
      "pk_shadow_ball",
      "pk_protect",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_hurricane",
      "pk_wood_hammer"
    ]
  },
  "postagalamb_pali": {
    "pokemonId": 17,
    "dexNumber": 17,
    "type": "Átlag",
    "secondaryType": "Galamb",
    "baseHp": 63,
    "baseAtk": 60,
    "baseDef": 55,
    "baseSpAtk": 50,
    "baseSpDef": 50,
    "baseSpd": 71,
    "baseExperience": 133,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spd": 2
    },
    "abilities": [
      {
        "id": "keen-eye",
        "isHidden": false
      },
      {
        "id": "tangled-feet",
        "isHidden": false
      },
      {
        "id": "big-pecks",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "galamb_geza",
    "evolvesTo": "galambcsaszar_gusztav",
    "evolveLevel": 36,
    "moves": [
      "pk_gust",
      "pk_sand_attack",
      "pk_tackle"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_gust",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_whirlwind",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_twister",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_feather_dance",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_wing_attack",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_roost",
        "source": "level"
      },
      {
        "level": 47,
        "moveId": "pk_tailwind",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_mirror_move",
        "source": "level"
      },
      {
        "level": 57,
        "moveId": "pk_air_slash",
        "source": "level"
      },
      {
        "level": 62,
        "moveId": "pk_hurricane",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_take_down",
      "pk_double_edge",
      "pk_ice_beam",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_counter",
      "pk_seismic_toss",
      "pk_rage",
      "pk_dragon_rage",
      "pk_dig",
      "pk_mimic",
      "pk_double_team",
      "pk_reflect",
      "pk_bide",
      "pk_metronome",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_swift",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_sky_attack",
      "pk_explosion",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_substitute",
      "pk_cut",
      "pk_fly",
      "pk_surf",
      "pk_strength",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "galambcsaszar_gusztav": {
    "pokemonId": 18,
    "dexNumber": 18,
    "type": "Átlag",
    "secondaryType": "Galamb",
    "baseHp": 83,
    "baseAtk": 80,
    "baseDef": 75,
    "baseSpAtk": 70,
    "baseSpDef": 70,
    "baseSpd": 101,
    "baseExperience": 182,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spd": 3
    },
    "abilities": [
      {
        "id": "keen-eye",
        "isHidden": false
      },
      {
        "id": "tangled-feet",
        "isHidden": false
      },
      {
        "id": "big-pecks",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "postagalamb_pali",
    "moves": [
      "pk_hurricane",
      "pk_quick_attack",
      "pk_sand_attack",
      "pk_tackle"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_gust",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hurricane",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_whirlwind",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_twister",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_feather_dance",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 38,
        "moveId": "pk_wing_attack",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_roost",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_tailwind",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_mirror_move",
        "source": "level"
      },
      {
        "level": 62,
        "moveId": "pk_air_slash",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_take_down",
      "pk_double_edge",
      "pk_blizzard",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_metronome",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_sky_attack",
      "pk_rest",
      "pk_explosion",
      "pk_tri_attack",
      "pk_substitute",
      "pk_cut",
      "pk_fly",
      "pk_strength",
      "pk_flash",
      "pk_protect",
      "pk_draining_kiss",
      "pk_hurricane",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "gyufas_gyuri": {
    "pokemonId": 19,
    "dexNumber": 19,
    "type": "Átlag",
    "baseHp": 30,
    "baseAtk": 56,
    "baseDef": 35,
    "baseSpAtk": 25,
    "baseSpDef": 35,
    "baseSpd": 72,
    "baseExperience": 96,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "run-away",
        "isHidden": false
      },
      {
        "id": "guts",
        "isHidden": false
      },
      {
        "id": "hustle",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "ongyujto_odon",
    "evolveLevel": 20,
    "moves": [
      "pk_tackle",
      "pk_tail_whip",
      "pk_quick_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 7,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_pursuit",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_hyper_fang",
        "source": "level"
      },
      {
        "level": 19,
        "moveId": "pk_assurance",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_crunch",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_sucker_punch",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_super_fang",
        "source": "level"
      },
      {
        "level": 31,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_endeavor",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_take_down",
      "pk_double_edge",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_metronome",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_thunder_wave",
      "pk_explosion",
      "pk_tri_attack",
      "pk_substitute",
      "pk_cut",
      "pk_strength",
      "pk_flash",
      "pk_protect",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "ongyujto_odon": {
    "pokemonId": 20,
    "dexNumber": 20,
    "type": "Átlag",
    "baseHp": 55,
    "baseAtk": 81,
    "baseDef": 60,
    "baseSpAtk": 50,
    "baseSpDef": 70,
    "baseSpd": 97,
    "baseExperience": 157,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spd": 2
    },
    "abilities": [
      {
        "id": "run-away",
        "isHidden": false
      },
      {
        "id": "guts",
        "isHidden": false
      },
      {
        "id": "hustle",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "gyufas_gyuri",
    "moves": [
      "pk_quick_attack",
      "pk_swords_dance",
      "pk_tackle",
      "pk_tail_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_scary_face",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swords_dance",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_pursuit",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_hyper_fang",
        "source": "level"
      },
      {
        "level": 19,
        "moveId": "pk_assurance",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_crunch",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_sucker_punch",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_super_fang",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_endeavor",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_toxic",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_take_down",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_metronome",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_explosion",
      "pk_tri_attack",
      "pk_substitute",
      "pk_cut",
      "pk_strength",
      "pk_flash",
      "pk_flamethrower",
      "pk_protect",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "vereb_viki": {
    "pokemonId": 21,
    "dexNumber": 21,
    "type": "Átlag",
    "secondaryType": "Galamb",
    "baseHp": 40,
    "baseAtk": 60,
    "baseDef": 30,
    "baseSpAtk": 31,
    "baseSpDef": 31,
    "baseSpd": 70,
    "baseExperience": 100,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "keen-eye",
        "isHidden": false
      },
      {
        "id": "sniper",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "dron_dénes",
    "evolveLevel": 20,
    "moves": [
      "pk_growl",
      "pk_peck",
      "pk_leer"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_peck",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_pursuit",
        "source": "level"
      },
      {
        "level": 11,
        "moveId": "pk_fury_attack",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_aerial_ace",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_mirror_move",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_assurance",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_roost",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_drill_peck",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_take_down",
      "pk_double_edge",
      "pk_water_gun",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_submission",
      "pk_seismic_toss",
      "pk_rage",
      "pk_solar_beam",
      "pk_fissure",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_metronome",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_dream_eater",
      "pk_sky_attack",
      "pk_explosion",
      "pk_tri_attack",
      "pk_substitute",
      "pk_cut",
      "pk_fly",
      "pk_strength",
      "pk_flash",
      "pk_shadow_ball",
      "pk_protect",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_hurricane",
      "pk_wood_hammer"
    ]
  },
  "dron_dénes": {
    "pokemonId": 22,
    "dexNumber": 22,
    "type": "Átlag",
    "secondaryType": "Galamb",
    "baseHp": 65,
    "baseAtk": 90,
    "baseDef": 65,
    "baseSpAtk": 61,
    "baseSpDef": 61,
    "baseSpd": 100,
    "baseExperience": 168,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spd": 2
    },
    "abilities": [
      {
        "id": "keen-eye",
        "isHidden": false
      },
      {
        "id": "sniper",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "vereb_viki",
    "moves": [
      "pk_leer",
      "pk_peck",
      "pk_pluck",
      "pk_pursuit"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_drill_run",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_peck",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pluck",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pursuit",
        "source": "level"
      },
      {
        "level": 11,
        "moveId": "pk_fury_attack",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_aerial_ace",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_mirror_move",
        "source": "level"
      },
      {
        "level": 23,
        "moveId": "pk_assurance",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_roost",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_drill_peck",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_take_down",
      "pk_double_edge",
      "pk_ice_beam",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_counter",
      "pk_seismic_toss",
      "pk_rage",
      "pk_dragon_rage",
      "pk_dig",
      "pk_mimic",
      "pk_double_team",
      "pk_reflect",
      "pk_bide",
      "pk_metronome",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_swift",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_sky_attack",
      "pk_explosion",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_substitute",
      "pk_cut",
      "pk_fly",
      "pk_surf",
      "pk_strength",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "feles_feri": {
    "pokemonId": 23,
    "dexNumber": 23,
    "type": "Dohány",
    "baseHp": 35,
    "baseAtk": 60,
    "baseDef": 44,
    "baseSpAtk": 40,
    "baseSpDef": 54,
    "baseSpd": 55,
    "baseExperience": 109,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "intimidate",
        "isHidden": false
      },
      {
        "id": "shed-skin",
        "isHidden": false
      },
      {
        "id": "unnerve",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "cefre_cézár",
    "evolveLevel": 22,
    "moves": [
      "pk_leer",
      "pk_wrap",
      "pk_poison_sting"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_glare",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_acid",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_spit_up",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_stockpile",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_swallow",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_acid_spray",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_sludge_bomb",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_gastro_acid",
        "source": "level"
      },
      {
        "level": 38,
        "moveId": "pk_belch",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_haze",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_coil",
        "source": "level"
      },
      {
        "level": 49,
        "moveId": "pk_gunk_shot",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_take_down",
      "pk_double_edge",
      "pk_blizzard",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_mimic",
      "pk_bide",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_rest",
      "pk_tri_attack",
      "pk_strength",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "cefre_cézár": {
    "pokemonId": 24,
    "dexNumber": 24,
    "type": "Dohány",
    "baseHp": 60,
    "baseAtk": 95,
    "baseDef": 69,
    "baseSpAtk": 65,
    "baseSpDef": 79,
    "baseSpd": 80,
    "baseExperience": 170,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "intimidate",
        "isHidden": false
      },
      {
        "id": "shed-skin",
        "isHidden": false
      },
      {
        "id": "unnerve",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "feles_feri",
    "moves": [
      "pk_leer",
      "pk_poison_sting",
      "pk_thunder_fang",
      "pk_wrap"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_crunch",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fire_fang",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ice_fang",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_fang",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_glare",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_acid",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_spit_up",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_stockpile",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_swallow",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_acid_spray",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_sludge_bomb",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_gastro_acid",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_belch",
        "source": "level"
      },
      {
        "level": 51,
        "moveId": "pk_haze",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_coil",
        "source": "level"
      },
      {
        "level": 63,
        "moveId": "pk_gunk_shot",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_mimic",
      "pk_bide",
      "pk_metronome",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_thunder_wave",
      "pk_tri_attack",
      "pk_substitute",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "hangszoro_h": {
    "pokemonId": 25,
    "dexNumber": 25,
    "type": "Trafó",
    "baseHp": 35,
    "baseAtk": 55,
    "baseDef": 40,
    "baseSpAtk": 50,
    "baseSpDef": 50,
    "baseSpd": 90,
    "baseExperience": 122,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "static",
        "isHidden": false
      },
      {
        "id": "lightning-rod",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "diszko_denes",
    "evolveLevel": 16,
    "branchEvolutions": [
      {
        "speciesId": "diszko_denes",
        "level": 25,
        "label": "Magasfesz-Bandi"
      }
    ],
    "moves": [
      "pk_sweet_kiss",
      "pk_tail_whip",
      "pk_thunder_shock",
      "pk_thunder_wave"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_nasty_plot",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_nuzzle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_play_nice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_kiss",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_shock",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_thunder_wave",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_double_team",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_electro_ball",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_feint",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_spark",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_iron_tail",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_discharge",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_thunderbolt",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_thunder",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_thunderbolt",
      "pk_thunder",
      "pk_earthquake",
      "pk_mimic",
      "pk_bide",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_thunder_wave",
      "pk_psywave",
      "pk_tri_attack",
      "pk_cut",
      "pk_flash",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "diszko_denes": {
    "pokemonId": 26,
    "dexNumber": 26,
    "type": "Trafó",
    "baseHp": 60,
    "baseAtk": 90,
    "baseDef": 55,
    "baseSpAtk": 90,
    "baseSpDef": 80,
    "baseSpd": 110,
    "baseExperience": 184,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spd": 2
    },
    "abilities": [
      {
        "id": "static",
        "isHidden": false
      },
      {
        "id": "lightning-rod",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "hangszoro_h",
    "moves": [
      "pk_thunder",
      "pk_thunder_shock",
      "pk_thunder_wave",
      "pk_thunderbolt"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_thunder_punch",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_discharge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_team",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_electro_ball",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_feint",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_iron_tail",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_nasty_plot",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_nuzzle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_play_nice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_spark",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_kiss",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_shock",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_wave",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_thunderbolt",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_water_gun",
      "pk_pay_day",
      "pk_submission",
      "pk_seismic_toss",
      "pk_solar_beam",
      "pk_thunderbolt",
      "pk_thunder",
      "pk_fissure",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_dream_eater",
      "pk_thunder_wave",
      "pk_explosion",
      "pk_tri_attack",
      "pk_fly",
      "pk_flash",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_wood_hammer"
    ]
  },
  "dulo_dori": {
    "pokemonId": 27,
    "dexNumber": 27,
    "type": "Aszfalt",
    "baseHp": 50,
    "baseAtk": 75,
    "baseDef": 85,
    "baseSpAtk": 20,
    "baseSpDef": 30,
    "baseSpd": 40,
    "baseExperience": 114,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "sand-veil",
        "isHidden": false
      },
      {
        "id": "sand-rush",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "csarda_csaba",
    "evolveLevel": 22,
    "moves": [
      "pk_defense_curl",
      "pk_scratch",
      "pk_poison_sting"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 3,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 6,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_rollout",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_fury_cutter",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_rapid_spin",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_bulldoze",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_fury_swipes",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_dig",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_gyro_ball",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_swords_dance",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_sandstorm",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_earthquake",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_double_edge",
      "pk_ice_beam",
      "pk_pay_day",
      "pk_counter",
      "pk_seismic_toss",
      "pk_dragon_rage",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_mimic",
      "pk_reflect",
      "pk_bide",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_surf",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "csarda_csaba": {
    "pokemonId": 28,
    "dexNumber": 28,
    "type": "Aszfalt",
    "baseHp": 75,
    "baseAtk": 100,
    "baseDef": 110,
    "baseSpAtk": 45,
    "baseSpDef": 55,
    "baseSpd": 65,
    "baseExperience": 171,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "def": 2
    },
    "abilities": [
      {
        "id": "sand-veil",
        "isHidden": false
      },
      {
        "id": "sand-rush",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "dulo_dori",
    "moves": [
      "pk_defense_curl",
      "pk_poison_sting",
      "pk_sand_attack",
      "pk_scratch"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_crush_claw",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_rollout",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_fury_cutter",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_rapid_spin",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_bulldoze",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 26,
        "moveId": "pk_fury_swipes",
        "source": "level"
      },
      {
        "level": 31,
        "moveId": "pk_sand_tomb",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_dig",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_gyro_ball",
        "source": "level"
      },
      {
        "level": 51,
        "moveId": "pk_swords_dance",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_sandstorm",
        "source": "level"
      },
      {
        "level": 61,
        "moveId": "pk_earthquake",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_take_down",
      "pk_double_edge",
      "pk_blizzard",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_thunderbolt",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_psychic",
      "pk_mimic",
      "pk_bide",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_rest",
      "pk_tri_attack",
      "pk_strength",
      "pk_flash",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "golya_gabi": {
    "pokemonId": 29,
    "dexNumber": 29,
    "type": "Dohány",
    "baseHp": 55,
    "baseAtk": 47,
    "baseDef": 52,
    "baseSpAtk": 40,
    "baseSpDef": 40,
    "baseSpd": 41,
    "baseExperience": 105,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "poison-point",
        "isHidden": false
      },
      {
        "id": "rivalry",
        "isHidden": false
      },
      {
        "id": "hustle",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "kakas_kálmán",
    "evolveLevel": 16,
    "moves": [
      "pk_growl",
      "pk_poison_sting",
      "pk_scratch"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_fury_swipes",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_toxic_spikes",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_double_kick",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_flatter",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_crunch",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_earth_power",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_mimic",
      "pk_bide",
      "pk_metronome",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_thunder_wave",
      "pk_tri_attack",
      "pk_substitute",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "kakas_kálmán": {
    "pokemonId": 30,
    "dexNumber": 30,
    "type": "Dohány",
    "baseHp": 70,
    "baseAtk": 62,
    "baseDef": 67,
    "baseSpAtk": 55,
    "baseSpDef": 55,
    "baseSpd": 56,
    "baseExperience": 139,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "hp": 2
    },
    "abilities": [
      {
        "id": "poison-point",
        "isHidden": false
      },
      {
        "id": "rivalry",
        "isHidden": false
      },
      {
        "id": "hustle",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "golya_gabi",
    "evolvesTo": "turul_tamas",
    "evolveLevel": 36,
    "moves": [
      "pk_growl",
      "pk_poison_sting",
      "pk_scratch",
      "pk_tail_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_fury_swipes",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_toxic_spikes",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_double_kick",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 43,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 57,
        "moveId": "pk_flatter",
        "source": "level"
      },
      {
        "level": 64,
        "moveId": "pk_crunch",
        "source": "level"
      },
      {
        "level": 71,
        "moveId": "pk_earth_power",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_mimic",
      "pk_bide",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_tri_attack",
      "pk_cut",
      "pk_flash",
      "pk_flamethrower",
      "pk_sludge_bomb",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "turul_tamas": {
    "pokemonId": 31,
    "dexNumber": 31,
    "type": "Dohány",
    "secondaryType": "Aszfalt",
    "baseHp": 90,
    "baseAtk": 92,
    "baseDef": 87,
    "baseSpAtk": 75,
    "baseSpDef": 85,
    "baseSpd": 76,
    "baseExperience": 192,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "atk": 3
    },
    "abilities": [
      {
        "id": "poison-point",
        "isHidden": false
      },
      {
        "id": "rivalry",
        "isHidden": false
      },
      {
        "id": "sheer-force",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "kakas_kálmán",
    "moves": [
      "pk_scratch",
      "pk_tail_whip",
      "pk_toxic",
      "pk_toxic_spikes"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_superpower",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_crunch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_kick",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_earth_power",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_flatter",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fury_swipes",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_toxic_spikes",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_water_gun",
      "pk_pay_day",
      "pk_submission",
      "pk_seismic_toss",
      "pk_solar_beam",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_dream_eater",
      "pk_explosion",
      "pk_tri_attack",
      "pk_fly",
      "pk_flash",
      "pk_shadow_ball",
      "pk_sludge_bomb",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_wood_hammer"
    ]
  },
  "urge_urfi": {
    "pokemonId": 32,
    "dexNumber": 32,
    "type": "Dohány",
    "baseHp": 46,
    "baseAtk": 57,
    "baseDef": 40,
    "baseSpAtk": 40,
    "baseSpDef": 40,
    "baseSpd": 50,
    "baseExperience": 104,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "poison-point",
        "isHidden": false
      },
      {
        "id": "rivalry",
        "isHidden": false
      },
      {
        "id": "hustle",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "vakond_vince",
    "evolveLevel": 16,
    "moves": [
      "pk_leer",
      "pk_poison_sting",
      "pk_peck"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_peck",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_fury_attack",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_toxic_spikes",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_double_kick",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_horn_attack",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_flatter",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_poison_jab",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_earth_power",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_double_edge",
      "pk_ice_beam",
      "pk_pay_day",
      "pk_counter",
      "pk_seismic_toss",
      "pk_dragon_rage",
      "pk_dig",
      "pk_mimic",
      "pk_reflect",
      "pk_bide",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_surf",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "vakond_vince": {
    "pokemonId": 33,
    "dexNumber": 33,
    "type": "Dohány",
    "baseHp": 61,
    "baseAtk": 72,
    "baseDef": 57,
    "baseSpAtk": 55,
    "baseSpDef": 55,
    "baseSpd": 65,
    "baseExperience": 139,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "poison-point",
        "isHidden": false
      },
      {
        "id": "rivalry",
        "isHidden": false
      },
      {
        "id": "hustle",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "urge_urfi",
    "evolvesTo": "bakonyi_vadkan",
    "evolveLevel": 36,
    "moves": [
      "pk_focus_energy",
      "pk_leer",
      "pk_peck",
      "pk_poison_sting"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_peck",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_fury_attack",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_toxic_spikes",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_double_kick",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_horn_attack",
        "source": "level"
      },
      {
        "level": 43,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 57,
        "moveId": "pk_flatter",
        "source": "level"
      },
      {
        "level": 64,
        "moveId": "pk_poison_jab",
        "source": "level"
      },
      {
        "level": 71,
        "moveId": "pk_earth_power",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_take_down",
      "pk_double_edge",
      "pk_blizzard",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_mimic",
      "pk_bide",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_rest",
      "pk_tri_attack",
      "pk_strength",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "bakonyi_vadkan": {
    "pokemonId": 34,
    "dexNumber": 34,
    "type": "Dohány",
    "secondaryType": "Aszfalt",
    "baseHp": 81,
    "baseAtk": 102,
    "baseDef": 77,
    "baseSpAtk": 85,
    "baseSpDef": 75,
    "baseSpd": 85,
    "baseExperience": 192,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "atk": 3
    },
    "abilities": [
      {
        "id": "poison-point",
        "isHidden": false
      },
      {
        "id": "rivalry",
        "isHidden": false
      },
      {
        "id": "sheer-force",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "vakond_vince",
    "moves": [
      "pk_poison_jab",
      "pk_poison_sting",
      "pk_toxic",
      "pk_toxic_spikes"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_megahorn",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_double_kick",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_earth_power",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_flatter",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fury_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_horn_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_peck",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_jab",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_toxic_spikes",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunder",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_teleport",
      "pk_mimic",
      "pk_bide",
      "pk_metronome",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_thunder_wave",
      "pk_tri_attack",
      "pk_substitute",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "pereces_pali": {
    "pokemonId": 35,
    "dexNumber": 35,
    "type": "Hungarikum",
    "baseHp": 70,
    "baseAtk": 45,
    "baseDef": 48,
    "baseSpAtk": 60,
    "baseSpDef": 65,
    "baseSpd": 35,
    "baseExperience": 123,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "cute-charm",
        "isHidden": false
      },
      {
        "id": "magic-guard",
        "isHidden": false
      },
      {
        "id": "friend-guard",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "langoslovag_lajos",
    "evolveLevel": 16,
    "moves": [
      "pk_sing",
      "pk_splash",
      "pk_sweet_kiss",
      "pk_stored_power"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disarming_voice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sing",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_splash",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_kiss",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_stored_power",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_encore",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_after_you",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_life_dew",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_metronome",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_moonlight",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_gravity",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_meteor_mash",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_follow_me",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_cosmic_power",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_moonblast",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_healing_wish",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_mimic",
      "pk_bide",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_tri_attack",
      "pk_cut",
      "pk_flash",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_dazzling_gleam",
      "pk_draining_kiss",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "langoslovag_lajos": {
    "pokemonId": 36,
    "dexNumber": 36,
    "type": "Hungarikum",
    "baseHp": 95,
    "baseAtk": 70,
    "baseDef": 73,
    "baseSpAtk": 95,
    "baseSpDef": 90,
    "baseSpd": 60,
    "baseExperience": 184,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "hp": 2
    },
    "abilities": [
      {
        "id": "cute-charm",
        "isHidden": false
      },
      {
        "id": "magic-guard",
        "isHidden": false
      },
      {
        "id": "unaware",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "pereces_pali",
    "moves": [
      "pk_life_dew",
      "pk_meteor_mash",
      "pk_metronome",
      "pk_moonblast"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_after_you",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_cosmic_power",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disarming_voice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_encore",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_follow_me",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_gravity",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_healing_wish",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_life_dew",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_meteor_mash",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_metronome",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_moonblast",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_moonlight",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sing",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_splash",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_stored_power",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_kiss",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_water_gun",
      "pk_pay_day",
      "pk_submission",
      "pk_seismic_toss",
      "pk_solar_beam",
      "pk_fissure",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_dream_eater",
      "pk_explosion",
      "pk_tri_attack",
      "pk_fly",
      "pk_flash",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_dazzling_gleam",
      "pk_draining_kiss",
      "pk_x_scissor",
      "pk_moonblast",
      "pk_wood_hammer"
    ]
  },
  "parazs_pisti": {
    "pokemonId": 37,
    "dexNumber": 37,
    "type": "Paprika",
    "baseHp": 38,
    "baseAtk": 41,
    "baseDef": 40,
    "baseSpAtk": 50,
    "baseSpDef": 65,
    "baseSpd": 65,
    "baseExperience": 114,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spDef": 1
    },
    "abilities": [
      {
        "id": "flash-fire",
        "isHidden": false
      },
      {
        "id": "drought",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "szalonna_szabi",
    "evolveLevel": 16,
    "moves": [
      "pk_ember",
      "pk_tail_whip",
      "pk_disable"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_spite",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_incinerate",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_confuse_ray",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_will_o_wisp",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_extrasensory",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_flamethrower",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_imprison",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_fire_spin",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_safeguard",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_inferno",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_fire_blast",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_double_edge",
      "pk_ice_beam",
      "pk_pay_day",
      "pk_counter",
      "pk_seismic_toss",
      "pk_dragon_rage",
      "pk_dig",
      "pk_mimic",
      "pk_reflect",
      "pk_bide",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_surf",
      "pk_flash",
      "pk_flamethrower",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_flare_blitz",
      "pk_knock_off"
    ]
  },
  "szalonna_szabi": {
    "pokemonId": 38,
    "dexNumber": 38,
    "type": "Paprika",
    "baseHp": 73,
    "baseAtk": 76,
    "baseDef": 75,
    "baseSpAtk": 81,
    "baseSpDef": 100,
    "baseSpd": 100,
    "baseExperience": 192,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spDef": 2
    },
    "abilities": [
      {
        "id": "flash-fire",
        "isHidden": false
      },
      {
        "id": "drought",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "parazs_pisti",
    "moves": [
      "pk_flamethrower",
      "pk_quick_attack",
      "pk_tail_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_confuse_ray",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_extrasensory",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fire_blast",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fire_spin",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_flamethrower",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_imprison",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_incinerate",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_inferno",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_nasty_plot",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_safeguard",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_spite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_will_o_wisp",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_take_down",
      "pk_double_edge",
      "pk_blizzard",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_mimic",
      "pk_bide",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_swift",
      "pk_skull_bash",
      "pk_rest",
      "pk_tri_attack",
      "pk_strength",
      "pk_flash",
      "pk_flamethrower",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "harmonikas_huba": {
    "pokemonId": 39,
    "dexNumber": 39,
    "type": "Átlag",
    "secondaryType": "Hungarikum",
    "baseHp": 115,
    "baseAtk": 45,
    "baseDef": 20,
    "baseSpAtk": 45,
    "baseSpDef": 25,
    "baseSpd": 20,
    "baseExperience": 103,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "cute-charm",
        "isHidden": false
      },
      {
        "id": "competitive",
        "isHidden": false
      },
      {
        "id": "friend-guard",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "diszno_dénes",
    "evolveLevel": 16,
    "moves": [
      "pk_pound",
      "pk_sing",
      "pk_sweet_kiss",
      "pk_echoed_voice"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disarming_voice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sing",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_kiss",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_echoed_voice",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_spit_up",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_stockpile",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_swallow",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_round",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_rest",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_body_slam",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_mimic",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_gyro_ball",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_hyper_voice",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_double_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_take_down",
      "pk_double_edge",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_metronome",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_thunder_wave",
      "pk_explosion",
      "pk_tri_attack",
      "pk_substitute",
      "pk_cut",
      "pk_strength",
      "pk_flash",
      "pk_protect",
      "pk_giga_drain",
      "pk_dazzling_gleam",
      "pk_draining_kiss",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_moonblast",
      "pk_brick_break"
    ]
  },
  "diszno_dénes": {
    "pokemonId": 40,
    "dexNumber": 40,
    "type": "Átlag",
    "secondaryType": "Hungarikum",
    "baseHp": 140,
    "baseAtk": 70,
    "baseDef": 45,
    "baseSpAtk": 85,
    "baseSpDef": 50,
    "baseSpd": 45,
    "baseExperience": 165,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "hp": 2
    },
    "abilities": [
      {
        "id": "cute-charm",
        "isHidden": false
      },
      {
        "id": "competitive",
        "isHidden": false
      },
      {
        "id": "frisk",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "harmonikas_huba",
    "moves": [
      "pk_stockpile",
      "pk_swallow",
      "pk_sweet_kiss",
      "pk_play_rough"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_body_slam",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disarming_voice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_echoed_voice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_gyro_ball",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hyper_voice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mimic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_rest",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_round",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sing",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_spit_up",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_stockpile",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swallow",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_kiss",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_play_rough",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_toxic",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_take_down",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_metronome",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_explosion",
      "pk_tri_attack",
      "pk_substitute",
      "pk_cut",
      "pk_strength",
      "pk_flash",
      "pk_flamethrower",
      "pk_protect",
      "pk_iron_head",
      "pk_dazzling_gleam",
      "pk_draining_kiss",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "szarka_szilvi": {
    "pokemonId": 41,
    "dexNumber": 41,
    "type": "Dohány",
    "secondaryType": "Galamb",
    "baseHp": 40,
    "baseAtk": 45,
    "baseDef": 35,
    "baseSpAtk": 30,
    "baseSpDef": 40,
    "baseSpd": 55,
    "baseExperience": 93,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "inner-focus",
        "isHidden": false
      },
      {
        "id": "infiltrator",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "hollo_hubert",
    "evolveLevel": 22,
    "moves": [
      "pk_absorb",
      "pk_supersonic",
      "pk_astonish"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_astonish",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_mean_look",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_poison_fang",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_quick_guard",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_air_cutter",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_haze",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_venoshock",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_confuse_ray",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_air_slash",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_leech_life",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_water_gun",
      "pk_pay_day",
      "pk_submission",
      "pk_seismic_toss",
      "pk_solar_beam",
      "pk_fissure",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_dream_eater",
      "pk_sky_attack",
      "pk_explosion",
      "pk_tri_attack",
      "pk_fly",
      "pk_flash",
      "pk_shadow_ball",
      "pk_sludge_bomb",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_hurricane",
      "pk_wood_hammer"
    ]
  },
  "hollo_hubert": {
    "pokemonId": 42,
    "dexNumber": 42,
    "type": "Dohány",
    "secondaryType": "Galamb",
    "baseHp": 75,
    "baseAtk": 80,
    "baseDef": 70,
    "baseSpAtk": 65,
    "baseSpDef": 75,
    "baseSpd": 90,
    "baseExperience": 173,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spd": 2
    },
    "abilities": [
      {
        "id": "inner-focus",
        "isHidden": false
      },
      {
        "id": "infiltrator",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "szarka_szilvi",
    "moves": [
      "pk_astonish",
      "pk_mean_look",
      "pk_screech",
      "pk_supersonic"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_astonish",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mean_look",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_poison_fang",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_quick_guard",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_air_cutter",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_haze",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_venoshock",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_confuse_ray",
        "source": "level"
      },
      {
        "level": 62,
        "moveId": "pk_air_slash",
        "source": "level"
      },
      {
        "level": 69,
        "moveId": "pk_leech_life",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_double_edge",
      "pk_ice_beam",
      "pk_pay_day",
      "pk_counter",
      "pk_seismic_toss",
      "pk_dragon_rage",
      "pk_dig",
      "pk_mimic",
      "pk_reflect",
      "pk_bide",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_fly",
      "pk_surf",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "buksi_bogyo": {
    "pokemonId": 43,
    "dexNumber": 43,
    "type": "Szotyi",
    "secondaryType": "Dohány",
    "baseHp": 45,
    "baseAtk": 50,
    "baseDef": 55,
    "baseSpAtk": 75,
    "baseSpDef": 65,
    "baseSpd": 30,
    "baseExperience": 122,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1
    },
    "abilities": [
      {
        "id": "chlorophyll",
        "isHidden": false
      },
      {
        "id": "run-away",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "szurike_sanyi",
    "evolveLevel": 21,
    "moves": [
      "pk_absorb",
      "pk_growth",
      "pk_acid"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_acid",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_sweet_scent",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_mega_drain",
        "source": "level"
      },
      {
        "level": 14,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_giga_drain",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_moonblast",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_grassy_terrain",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_moonlight",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_petal_dance",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_take_down",
      "pk_double_edge",
      "pk_blizzard",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_mimic",
      "pk_bide",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_rest",
      "pk_tri_attack",
      "pk_strength",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_giga_drain",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_wood_hammer",
      "pk_flash_cannon"
    ]
  },
  "szurike_sanyi": {
    "pokemonId": 44,
    "dexNumber": 44,
    "type": "Szotyi",
    "secondaryType": "Dohány",
    "baseHp": 60,
    "baseAtk": 65,
    "baseDef": 70,
    "baseSpAtk": 85,
    "baseSpDef": 75,
    "baseSpd": 40,
    "baseExperience": 150,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2
    },
    "abilities": [
      {
        "id": "chlorophyll",
        "isHidden": false
      },
      {
        "id": "stench",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "buksi_bogyo",
    "evolvesTo": "hortobagyi_borz",
    "evolveLevel": 36,
    "branchEvolutions": [
      {
        "speciesId": "hortobagyi_borz",
        "level": 25,
        "label": "Bódító-Szotyivirág"
      }
    ],
    "moves": [
      "pk_absorb",
      "pk_acid",
      "pk_growth",
      "pk_sweet_scent"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_acid",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_scent",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_mega_drain",
        "source": "level"
      },
      {
        "level": 14,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_giga_drain",
        "source": "level"
      },
      {
        "level": 26,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_moonblast",
        "source": "level"
      },
      {
        "level": 38,
        "moveId": "pk_grassy_terrain",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_moonlight",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_petal_dance",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_thunder",
      "pk_teleport",
      "pk_mimic",
      "pk_bide",
      "pk_metronome",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_thunder_wave",
      "pk_tri_attack",
      "pk_substitute",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_wood_hammer",
      "pk_brick_break"
    ]
  },
  "hortobagyi_borz": {
    "pokemonId": 45,
    "dexNumber": 45,
    "type": "Szotyi",
    "secondaryType": "Dohány",
    "baseHp": 75,
    "baseAtk": 80,
    "baseDef": 85,
    "baseSpAtk": 110,
    "baseSpDef": 90,
    "baseSpd": 50,
    "baseExperience": 186,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spAtk": 3
    },
    "abilities": [
      {
        "id": "chlorophyll",
        "isHidden": false
      },
      {
        "id": "effect-spore",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "szurike_sanyi",
    "moves": [
      "pk_sleep_powder",
      "pk_stun_spore",
      "pk_sweet_scent",
      "pk_toxic"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_petal_blizzard",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_acid",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_giga_drain",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_grassy_terrain",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mega_drain",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_moonblast",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_moonlight",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_petal_dance",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_scent",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_toxic",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_earthquake",
      "pk_mimic",
      "pk_bide",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_tri_attack",
      "pk_cut",
      "pk_flash",
      "pk_flamethrower",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_wood_hammer",
      "pk_stone_edge"
    ]
  },
  "sasko_samu": {
    "pokemonId": 46,
    "dexNumber": 46,
    "type": "Rágcsáló",
    "secondaryType": "Szotyi",
    "baseHp": 35,
    "baseAtk": 70,
    "baseDef": 55,
    "baseSpAtk": 45,
    "baseSpDef": 55,
    "baseSpd": 25,
    "baseExperience": 108,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "effect-spore",
        "isHidden": false
      },
      {
        "id": "dry-skin",
        "isHidden": false
      },
      {
        "id": "damp",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "tucsok_tibor",
    "evolveLevel": 24,
    "moves": [
      "pk_scratch"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 6,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 6,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 11,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_fury_cutter",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_spore",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 38,
        "moveId": "pk_giga_drain",
        "source": "level"
      },
      {
        "level": 43,
        "moveId": "pk_aromatherapy",
        "source": "level"
      },
      {
        "level": 49,
        "moveId": "pk_rage_powder",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_x_scissor",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_water_gun",
      "pk_pay_day",
      "pk_submission",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_fissure",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_dream_eater",
      "pk_explosion",
      "pk_tri_attack",
      "pk_fly",
      "pk_flash",
      "pk_shadow_ball",
      "pk_giga_drain",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_wood_hammer"
    ]
  },
  "tucsok_tibor": {
    "pokemonId": 47,
    "dexNumber": 47,
    "type": "Rágcsáló",
    "secondaryType": "Szotyi",
    "baseHp": 60,
    "baseAtk": 95,
    "baseDef": 80,
    "baseSpAtk": 60,
    "baseSpDef": 80,
    "baseSpd": 30,
    "baseExperience": 154,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "effect-spore",
        "isHidden": false
      },
      {
        "id": "dry-skin",
        "isHidden": false
      },
      {
        "id": "damp",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "sasko_samu",
    "moves": [
      "pk_cross_poison",
      "pk_poison_powder",
      "pk_scratch",
      "pk_stun_spore"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_cross_poison",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_fury_cutter",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_spore",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_giga_drain",
        "source": "level"
      },
      {
        "level": 51,
        "moveId": "pk_aromatherapy",
        "source": "level"
      },
      {
        "level": 59,
        "moveId": "pk_rage_powder",
        "source": "level"
      },
      {
        "level": 66,
        "moveId": "pk_x_scissor",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_double_edge",
      "pk_ice_beam",
      "pk_pay_day",
      "pk_counter",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_dragon_rage",
      "pk_dig",
      "pk_mimic",
      "pk_reflect",
      "pk_bide",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_surf",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_dazzling_gleam",
      "pk_x_scissor",
      "pk_hurricane",
      "pk_wood_hammer",
      "pk_knock_off"
    ]
  },
  "csotany_csongor": {
    "pokemonId": 48,
    "dexNumber": 48,
    "type": "Rágcsáló",
    "secondaryType": "Dohány",
    "baseHp": 60,
    "baseAtk": 55,
    "baseDef": 50,
    "baseSpAtk": 40,
    "baseSpDef": 55,
    "baseSpd": 45,
    "baseExperience": 116,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "compound-eyes",
        "isHidden": false
      },
      {
        "id": "tinted-lens",
        "isHidden": false
      },
      {
        "id": "run-away",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "pest_pince",
    "evolveLevel": 31,
    "moves": [
      "pk_disable",
      "pk_tackle",
      "pk_supersonic"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 11,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_psybeam",
        "source": "level"
      },
      {
        "level": 23,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_bug_buzz",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_leech_life",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_zen_headbutt",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_poison_fang",
        "source": "level"
      },
      {
        "level": 47,
        "moveId": "pk_psychic",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_take_down",
      "pk_double_edge",
      "pk_blizzard",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_mimic",
      "pk_bide",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_rest",
      "pk_tri_attack",
      "pk_strength",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_draining_kiss",
      "pk_x_scissor",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "pest_pince": {
    "pokemonId": 49,
    "dexNumber": 49,
    "type": "Rágcsáló",
    "secondaryType": "Dohány",
    "baseHp": 70,
    "baseAtk": 65,
    "baseDef": 60,
    "baseSpAtk": 90,
    "baseSpDef": 75,
    "baseSpd": 90,
    "baseExperience": 171,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2
    },
    "abilities": [
      {
        "id": "shield-dust",
        "isHidden": false
      },
      {
        "id": "tinted-lens",
        "isHidden": false
      },
      {
        "id": "wonder-skin",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "csotany_csongor",
    "moves": [
      "pk_disable",
      "pk_quiver_dance",
      "pk_supersonic",
      "pk_tackle"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_air_slash",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quiver_dance",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 11,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_psybeam",
        "source": "level"
      },
      {
        "level": 23,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_bug_buzz",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_leech_life",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_zen_headbutt",
        "source": "level"
      },
      {
        "level": 47,
        "moveId": "pk_poison_fang",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_psychic",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_mimic",
      "pk_bide",
      "pk_metronome",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_thunder_wave",
      "pk_tri_attack",
      "pk_substitute",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_x_scissor",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "sikator_sanyi": {
    "pokemonId": 50,
    "dexNumber": 50,
    "type": "Aszfalt",
    "baseHp": 10,
    "baseAtk": 55,
    "baseDef": 25,
    "baseSpAtk": 35,
    "baseSpDef": 45,
    "baseSpd": 95,
    "baseExperience": 101,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "sand-veil",
        "isHidden": false
      },
      {
        "id": "arena-trap",
        "isHidden": false
      },
      {
        "id": "sand-force",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "alulj_andras",
    "evolveLevel": 26,
    "moves": [
      "pk_sand_attack",
      "pk_scratch",
      "pk_growl"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_astonish",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_mud_slap",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_bulldoze",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_sucker_punch",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_sandstorm",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_dig",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_earth_power",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_earthquake",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_fissure",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_mimic",
      "pk_bide",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_tri_attack",
      "pk_cut",
      "pk_flash",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "alulj_andras": {
    "pokemonId": 51,
    "dexNumber": 51,
    "type": "Aszfalt",
    "baseHp": 35,
    "baseAtk": 100,
    "baseDef": 50,
    "baseSpAtk": 50,
    "baseSpDef": 70,
    "baseSpd": 120,
    "baseExperience": 162,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spd": 2
    },
    "abilities": [
      {
        "id": "sand-veil",
        "isHidden": false
      },
      {
        "id": "arena-trap",
        "isHidden": false
      },
      {
        "id": "sand-force",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "sikator_sanyi",
    "moves": [
      "pk_night_slash",
      "pk_sand_attack",
      "pk_scratch",
      "pk_tri_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_sand_tomb",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_astonish",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_night_slash",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tri_attack",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_mud_slap",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_bulldoze",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_sucker_punch",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_sandstorm",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_dig",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_earth_power",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_earthquake",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_fissure",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_water_gun",
      "pk_pay_day",
      "pk_submission",
      "pk_seismic_toss",
      "pk_solar_beam",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_dream_eater",
      "pk_explosion",
      "pk_tri_attack",
      "pk_fly",
      "pk_flash",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_wood_hammer"
    ]
  },
  "betyar_bandi": {
    "pokemonId": 52,
    "dexNumber": 52,
    "type": "Átlag",
    "baseHp": 40,
    "baseAtk": 45,
    "baseDef": 35,
    "baseSpAtk": 40,
    "baseSpDef": 40,
    "baseSpd": 90,
    "baseExperience": 110,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "pickup",
        "isHidden": false
      },
      {
        "id": "technician",
        "isHidden": false
      },
      {
        "id": "unnerve",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "rozsa_sandor",
    "evolveLevel": 28,
    "moves": [
      "pk_fake_out",
      "pk_growl",
      "pk_feint"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_fake_out",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_feint",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_pay_day",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_taunt",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_assurance",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_fury_swipes",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_nasty_plot",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_play_rough",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_take_down",
      "pk_double_edge",
      "pk_ice_beam",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_counter",
      "pk_seismic_toss",
      "pk_rage",
      "pk_dragon_rage",
      "pk_dig",
      "pk_mimic",
      "pk_double_team",
      "pk_reflect",
      "pk_bide",
      "pk_metronome",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_swift",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_sky_attack",
      "pk_explosion",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_substitute",
      "pk_cut",
      "pk_surf",
      "pk_strength",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "rozsa_sandor": {
    "pokemonId": 53,
    "dexNumber": 53,
    "type": "Átlag",
    "baseHp": 65,
    "baseAtk": 70,
    "baseDef": 60,
    "baseSpAtk": 65,
    "baseSpDef": 65,
    "baseSpd": 115,
    "baseExperience": 167,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spd": 2
    },
    "abilities": [
      {
        "id": "limber",
        "isHidden": false
      },
      {
        "id": "technician",
        "isHidden": false
      },
      {
        "id": "unnerve",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "betyar_bandi",
    "moves": [
      "pk_feint",
      "pk_growl",
      "pk_scratch",
      "pk_switcheroo"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_power_gem",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_fake_out",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_feint",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_switcheroo",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_pay_day",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_taunt",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_assurance",
        "source": "level"
      },
      {
        "level": 31,
        "moveId": "pk_fury_swipes",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_nasty_plot",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_play_rough",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_take_down",
      "pk_double_edge",
      "pk_blizzard",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_metronome",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_swift",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_rest",
      "pk_explosion",
      "pk_tri_attack",
      "pk_substitute",
      "pk_cut",
      "pk_strength",
      "pk_flash",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "hekk_henrik": {
    "pokemonId": 54,
    "dexNumber": 54,
    "type": "Fröccs",
    "baseHp": 50,
    "baseAtk": 52,
    "baseDef": 48,
    "baseSpAtk": 65,
    "baseSpDef": 50,
    "baseSpd": 55,
    "baseExperience": 122,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1
    },
    "abilities": [
      {
        "id": "damp",
        "isHidden": false
      },
      {
        "id": "cloud-nine",
        "isHidden": false
      },
      {
        "id": "swift-swim",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "langos_lali",
    "evolveLevel": 33,
    "moves": [
      "pk_scratch",
      "pk_tail_whip",
      "pk_water_gun"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 3,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 6,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_fury_swipes",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_zen_headbutt",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_aqua_tail",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_soak",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_psych_up",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_amnesia",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_wonder_room",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_mimic",
      "pk_bide",
      "pk_metronome",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_thunder_wave",
      "pk_tri_attack",
      "pk_substitute",
      "pk_surf",
      "pk_flash",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "langos_lali": {
    "pokemonId": 55,
    "dexNumber": 55,
    "type": "Fröccs",
    "baseHp": 80,
    "baseAtk": 82,
    "baseDef": 78,
    "baseSpAtk": 95,
    "baseSpDef": 80,
    "baseSpd": 85,
    "baseExperience": 190,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2
    },
    "abilities": [
      {
        "id": "damp",
        "isHidden": false
      },
      {
        "id": "cloud-nine",
        "isHidden": false
      },
      {
        "id": "swift-swim",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "hekk_henrik",
    "moves": [
      "pk_confusion",
      "pk_scratch",
      "pk_tail_whip",
      "pk_water_gun"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_aqua_jet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_fury_swipes",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_zen_headbutt",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_aqua_tail",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_soak",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_psych_up",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_amnesia",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_wonder_room",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_mimic",
      "pk_bide",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_tri_attack",
      "pk_cut",
      "pk_surf",
      "pk_flash",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_aqua_jet",
      "pk_power_up_punch",
      "pk_hydro_pump",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "tuske_tomi": {
    "pokemonId": 56,
    "dexNumber": 56,
    "type": "Kocsmai",
    "baseHp": 40,
    "baseAtk": 80,
    "baseDef": 35,
    "baseSpAtk": 35,
    "baseSpDef": 45,
    "baseSpd": 70,
    "baseExperience": 116,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "vital-spirit",
        "isHidden": false
      },
      {
        "id": "anger-point",
        "isHidden": false
      },
      {
        "id": "defiant",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "korsos_krisz",
    "evolveLevel": 28,
    "moves": [
      "pk_focus_energy",
      "pk_leer",
      "pk_scratch",
      "pk_fury_swipes"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_fury_swipes",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_low_kick",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_seismic_toss",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_swagger",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_cross_chop",
        "source": "level"
      },
      {
        "level": 26,
        "moveId": "pk_assurance",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_thrash",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_close_combat",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_stomping_tantrum",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_outrage",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_final_gambit",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_water_gun",
      "pk_pay_day",
      "pk_submission",
      "pk_counter",
      "pk_seismic_toss",
      "pk_solar_beam",
      "pk_fissure",
      "pk_mimic",
      "pk_double_team",
      "pk_bide",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_dream_eater",
      "pk_explosion",
      "pk_tri_attack",
      "pk_fly",
      "pk_flash",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_power_up_punch",
      "pk_x_scissor",
      "pk_wood_hammer",
      "pk_brick_break"
    ]
  },
  "korsos_krisz": {
    "pokemonId": 57,
    "dexNumber": 57,
    "type": "Kocsmai",
    "baseHp": 65,
    "baseAtk": 105,
    "baseDef": 60,
    "baseSpAtk": 60,
    "baseSpDef": 70,
    "baseSpd": 95,
    "baseExperience": 173,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "vital-spirit",
        "isHidden": false
      },
      {
        "id": "anger-point",
        "isHidden": false
      },
      {
        "id": "defiant",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "tuske_tomi",
    "moves": [
      "pk_focus_energy",
      "pk_leer",
      "pk_scratch",
      "pk_fury_swipes"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_fling",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_fury_swipes",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_low_kick",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_seismic_toss",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_swagger",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_cross_chop",
        "source": "level"
      },
      {
        "level": 26,
        "moveId": "pk_assurance",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_thrash",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_rage_fist",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_close_combat",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_stomping_tantrum",
        "source": "level"
      },
      {
        "level": 53,
        "moveId": "pk_outrage",
        "source": "level"
      },
      {
        "level": 57,
        "moveId": "pk_final_gambit",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_double_edge",
      "pk_ice_beam",
      "pk_pay_day",
      "pk_submission",
      "pk_counter",
      "pk_seismic_toss",
      "pk_dragon_rage",
      "pk_dig",
      "pk_mimic",
      "pk_reflect",
      "pk_bide",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_surf",
      "pk_flash",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_power_up_punch",
      "pk_hurricane",
      "pk_knock_off",
      "pk_brick_break"
    ]
  },
  "pirospap_peti": {
    "pokemonId": 58,
    "dexNumber": 58,
    "type": "Paprika",
    "baseHp": 55,
    "baseAtk": 70,
    "baseDef": 45,
    "baseSpAtk": 70,
    "baseSpDef": 50,
    "baseSpd": 60,
    "baseExperience": 133,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "intimidate",
        "isHidden": false
      },
      {
        "id": "flash-fire",
        "isHidden": false
      },
      {
        "id": "justified",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "halaszle_hub",
    "evolveLevel": 16,
    "moves": [
      "pk_ember",
      "pk_leer",
      "pk_howl"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_howl",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_flame_wheel",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_fire_fang",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_retaliate",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_crunch",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_flamethrower",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_roar",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_play_rough",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_reversal",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_flare_blitz",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_horn_drill",
      "pk_take_down",
      "pk_double_edge",
      "pk_blizzard",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_mimic",
      "pk_bide",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_swift",
      "pk_skull_bash",
      "pk_rest",
      "pk_tri_attack",
      "pk_strength",
      "pk_flash",
      "pk_flamethrower",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "halaszle_hub": {
    "pokemonId": 59,
    "dexNumber": 59,
    "type": "Paprika",
    "baseHp": 90,
    "baseAtk": 110,
    "baseDef": 80,
    "baseSpAtk": 100,
    "baseSpDef": 80,
    "baseSpd": 95,
    "baseExperience": 211,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "intimidate",
        "isHidden": false
      },
      {
        "id": "flash-fire",
        "isHidden": false
      },
      {
        "id": "justified",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "pirospap_peti",
    "moves": [
      "pk_reversal",
      "pk_roar",
      "pk_take_down",
      "pk_flamethrower"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_extreme_speed",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_crunch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fire_fang",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_flame_wheel",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_flare_blitz",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_howl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_play_rough",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_retaliate",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_reversal",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_roar",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_flamethrower",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_mimic",
      "pk_bide",
      "pk_metronome",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_skull_bash",
      "pk_thunder_wave",
      "pk_tri_attack",
      "pk_substitute",
      "pk_flash",
      "pk_flamethrower",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_flare_blitz",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "hosszulepes_hugi": {
    "pokemonId": 60,
    "dexNumber": 60,
    "type": "Fröccs",
    "baseHp": 40,
    "baseAtk": 50,
    "baseDef": 40,
    "baseSpAtk": 40,
    "baseSpDef": 40,
    "baseSpd": 90,
    "baseExperience": 114,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "water-absorb",
        "isHidden": false
      },
      {
        "id": "damp",
        "isHidden": false
      },
      {
        "id": "swift-swim",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "hazmester_hektor",
    "evolveLevel": 25,
    "moves": [
      "pk_hypnosis",
      "pk_water_gun"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 6,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_mud_shot",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_bubble_beam",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_body_slam",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_earth_power",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_belly_drum",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_double_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_whirlwind",
      "pk_toxic",
      "pk_horn_drill",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_pay_day",
      "pk_seismic_toss",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_mimic",
      "pk_bide",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_tri_attack",
      "pk_cut",
      "pk_surf",
      "pk_flash",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_aqua_jet",
      "pk_power_up_punch",
      "pk_hydro_pump",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "hazmester_hektor": {
    "pokemonId": 61,
    "dexNumber": 61,
    "type": "Fröccs",
    "baseHp": 65,
    "baseAtk": 65,
    "baseDef": 65,
    "baseSpAtk": 50,
    "baseSpDef": 50,
    "baseSpd": 90,
    "baseExperience": 146,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spd": 2
    },
    "abilities": [
      {
        "id": "water-absorb",
        "isHidden": false
      },
      {
        "id": "damp",
        "isHidden": false
      },
      {
        "id": "swift-swim",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "hosszulepes_hugi",
    "evolvesTo": "vicehaz_vince",
    "evolveLevel": 36,
    "branchEvolutions": [
      {
        "speciesId": "vicehaz_vince",
        "level": 25,
        "label": "Kőbányai Béka-Bajnok"
      }
    ],
    "moves": [
      "pk_hypnosis",
      "pk_mud_shot",
      "pk_pound",
      "pk_water_gun"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mud_shot",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_bubble_beam",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_body_slam",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_earth_power",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_belly_drum",
        "source": "level"
      },
      {
        "level": 66,
        "moveId": "pk_double_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_fissure",
      "pk_double_team",
      "pk_dream_eater",
      "pk_explosion",
      "pk_fly",
      "pk_surf",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_aqua_jet",
      "pk_x_scissor",
      "pk_hydro_pump",
      "pk_wood_hammer"
    ]
  },
  "vicehaz_vince": {
    "pokemonId": 62,
    "dexNumber": 62,
    "type": "Fröccs",
    "secondaryType": "Kocsmai",
    "baseHp": 90,
    "baseAtk": 95,
    "baseDef": 95,
    "baseSpAtk": 70,
    "baseSpDef": 90,
    "baseSpd": 70,
    "baseExperience": 194,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "atk": 3
    },
    "abilities": [
      {
        "id": "water-absorb",
        "isHidden": false
      },
      {
        "id": "damp",
        "isHidden": false
      },
      {
        "id": "swift-swim",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "hazmester_hektor",
    "moves": [
      "pk_body_slam",
      "pk_bubble_beam",
      "pk_hypnosis"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_dynamic_punch",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_belly_drum",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_body_slam",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bubble_beam",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_circle_throw",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_earth_power",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mud_shot",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_ice_beam",
      "pk_submission",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_aqua_jet",
      "pk_power_up_punch",
      "pk_hurricane",
      "pk_hydro_pump",
      "pk_knock_off",
      "pk_brick_break"
    ]
  },
  "pecs_pali": {
    "pokemonId": 63,
    "dexNumber": 63,
    "type": "Büro",
    "baseHp": 25,
    "baseAtk": 20,
    "baseDef": 15,
    "baseSpAtk": 105,
    "baseSpDef": 55,
    "baseSpd": 90,
    "baseExperience": 118,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1
    },
    "abilities": [
      {
        "id": "synchronize",
        "isHidden": false
      },
      {
        "id": "inner-focus",
        "isHidden": false
      },
      {
        "id": "magic-guard",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "iktato_imre",
    "evolveLevel": 16,
    "moves": [
      "pk_teleport"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_teleport",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_take_down",
      "pk_blizzard",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_teleport",
      "pk_reflect",
      "pk_swift",
      "pk_dream_eater",
      "pk_rest",
      "pk_psywave",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "iktato_imre": {
    "pokemonId": 64,
    "dexNumber": 64,
    "type": "Büro",
    "baseHp": 40,
    "baseAtk": 35,
    "baseDef": 30,
    "baseSpAtk": 120,
    "baseSpDef": 70,
    "baseSpd": 105,
    "baseExperience": 152,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2
    },
    "abilities": [
      {
        "id": "synchronize",
        "isHidden": false
      },
      {
        "id": "inner-focus",
        "isHidden": false
      },
      {
        "id": "magic-guard",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "pecs_pali",
    "evolvesTo": "blaha_baroja",
    "evolveLevel": 36,
    "moves": [
      "pk_disable",
      "pk_kinesis",
      "pk_teleport",
      "pk_psybeam"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_confusion",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_kinesis",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_teleport",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_psybeam",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_reflect",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_ally_switch",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_psycho_cut",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_recover",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_psyshock",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_psychic",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_role_play",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_future_sight",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_calm_mind",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_psychic",
      "pk_teleport",
      "pk_reflect",
      "pk_metronome",
      "pk_dream_eater",
      "pk_rest",
      "pk_thunder_wave",
      "pk_psywave",
      "pk_substitute",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "blaha_baroja": {
    "pokemonId": 65,
    "dexNumber": 65,
    "type": "Büro",
    "baseHp": 55,
    "baseAtk": 50,
    "baseDef": 45,
    "baseSpAtk": 135,
    "baseSpDef": 95,
    "baseSpd": 120,
    "baseExperience": 190,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spAtk": 3
    },
    "abilities": [
      {
        "id": "synchronize",
        "isHidden": false
      },
      {
        "id": "inner-focus",
        "isHidden": false
      },
      {
        "id": "magic-guard",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "iktato_imre",
    "moves": [
      "pk_disable",
      "pk_kinesis",
      "pk_teleport",
      "pk_psybeam"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_kinesis",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_teleport",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_psybeam",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_reflect",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_ally_switch",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_psycho_cut",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_recover",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_psyshock",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_psychic",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_role_play",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_future_sight",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_calm_mind",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_psychic",
      "pk_teleport",
      "pk_reflect",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_dream_eater",
      "pk_rest",
      "pk_psywave",
      "pk_cut",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "kocsmai_krisz": {
    "pokemonId": 66,
    "dexNumber": 66,
    "type": "Kocsmai",
    "baseHp": 70,
    "baseAtk": 80,
    "baseDef": 50,
    "baseSpAtk": 35,
    "baseSpDef": 35,
    "baseSpd": 35,
    "baseExperience": 116,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "guts",
        "isHidden": false
      },
      {
        "id": "no-guard",
        "isHidden": false
      },
      {
        "id": "steadfast",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "csocso_csabi",
    "evolveLevel": 28,
    "moves": [
      "pk_leer",
      "pk_low_kick",
      "pk_focus_energy"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_low_kick",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_revenge",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_low_sweep",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_knock_off",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_vital_throw",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_strength",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_dual_chop",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_bulk_up",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_seismic_toss",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_dynamic_punch",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_cross_chop",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_double_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_water_gun",
      "pk_submission",
      "pk_counter",
      "pk_solar_beam",
      "pk_fissure",
      "pk_double_team",
      "pk_dream_eater",
      "pk_explosion",
      "pk_fly",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_power_up_punch",
      "pk_x_scissor",
      "pk_wood_hammer",
      "pk_brick_break"
    ]
  },
  "csocso_csabi": {
    "pokemonId": 67,
    "dexNumber": 67,
    "type": "Kocsmai",
    "baseHp": 80,
    "baseAtk": 100,
    "baseDef": 70,
    "baseSpAtk": 50,
    "baseSpDef": 60,
    "baseSpd": 45,
    "baseExperience": 154,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "guts",
        "isHidden": false
      },
      {
        "id": "no-guard",
        "isHidden": false
      },
      {
        "id": "steadfast",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "kocsmai_krisz",
    "evolvesTo": "fanyuvo",
    "evolveLevel": 36,
    "moves": [
      "pk_focus_energy",
      "pk_leer",
      "pk_low_kick",
      "pk_revenge"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_low_kick",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_revenge",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_low_sweep",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_knock_off",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_vital_throw",
        "source": "level"
      },
      {
        "level": 31,
        "moveId": "pk_strength",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_dual_chop",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_bulk_up",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_seismic_toss",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_dynamic_punch",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_cross_chop",
        "source": "level"
      },
      {
        "level": 66,
        "moveId": "pk_double_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_ice_beam",
      "pk_submission",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_power_up_punch",
      "pk_hurricane",
      "pk_knock_off",
      "pk_brick_break"
    ]
  },
  "fanyuvo": {
    "pokemonId": 68,
    "dexNumber": 68,
    "type": "Kocsmai",
    "baseHp": 90,
    "baseAtk": 130,
    "baseDef": 80,
    "baseSpAtk": 65,
    "baseSpDef": 85,
    "baseSpd": 55,
    "baseExperience": 192,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "atk": 3
    },
    "abilities": [
      {
        "id": "guts",
        "isHidden": false
      },
      {
        "id": "no-guard",
        "isHidden": false
      },
      {
        "id": "steadfast",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "csocso_csabi",
    "moves": [
      "pk_leer",
      "pk_low_kick",
      "pk_revenge",
      "pk_wide_guard"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_low_kick",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_revenge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wide_guard",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_low_sweep",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_knock_off",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_vital_throw",
        "source": "level"
      },
      {
        "level": 31,
        "moveId": "pk_strength",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_dual_chop",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_bulk_up",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_seismic_toss",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_dynamic_punch",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_cross_chop",
        "source": "level"
      },
      {
        "level": 66,
        "moveId": "pk_double_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_take_down",
      "pk_blizzard",
      "pk_submission",
      "pk_counter",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_swift",
      "pk_rest",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_power_up_punch",
      "pk_flare_blitz",
      "pk_flash_cannon",
      "pk_brick_break"
    ]
  },
  "aram_anti": {
    "pokemonId": 69,
    "dexNumber": 69,
    "type": "Szotyi",
    "secondaryType": "Dohány",
    "baseHp": 50,
    "baseAtk": 75,
    "baseDef": 35,
    "baseSpAtk": 70,
    "baseSpDef": 30,
    "baseSpd": 40,
    "baseExperience": 114,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "chlorophyll",
        "isHidden": false
      },
      {
        "id": "gluttony",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "zarlatos_zoli",
    "evolveLevel": 21,
    "moves": [
      "pk_vine_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_vine_whip",
        "source": "level"
      },
      {
        "level": 7,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 11,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 23,
        "moveId": "pk_acid",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_knock_off",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_sweet_scent",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_gastro_acid",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_razor_leaf",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_poison_jab",
        "source": "level"
      },
      {
        "level": 47,
        "moveId": "pk_slam",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_power_whip",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_toxic",
      "pk_hyper_beam",
      "pk_rage",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_thunder",
      "pk_teleport",
      "pk_metronome",
      "pk_thunder_wave",
      "pk_substitute",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_wood_hammer",
      "pk_brick_break"
    ]
  },
  "zarlatos_zoli": {
    "pokemonId": 70,
    "dexNumber": 70,
    "type": "Szotyi",
    "secondaryType": "Dohány",
    "baseHp": 65,
    "baseAtk": 90,
    "baseDef": 50,
    "baseSpAtk": 85,
    "baseSpDef": 45,
    "baseSpd": 55,
    "baseExperience": 148,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "chlorophyll",
        "isHidden": false
      },
      {
        "id": "gluttony",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "aram_anti",
    "evolvesTo": "magasfesz_miklos",
    "evolveLevel": 36,
    "moves": [
      "pk_growth",
      "pk_vine_whip",
      "pk_wrap"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_vine_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_acid",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_knock_off",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_sweet_scent",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_gastro_acid",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_razor_leaf",
        "source": "level"
      },
      {
        "level": 47,
        "moveId": "pk_poison_jab",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_slam",
        "source": "level"
      },
      {
        "level": 58,
        "moveId": "pk_power_whip",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_earthquake",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_cut",
      "pk_flamethrower",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_wood_hammer",
      "pk_stone_edge"
    ]
  },
  "magasfesz_miklos": {
    "pokemonId": 71,
    "dexNumber": 71,
    "type": "Szotyi",
    "secondaryType": "Dohány",
    "baseHp": 80,
    "baseAtk": 105,
    "baseDef": 65,
    "baseSpAtk": 100,
    "baseSpDef": 70,
    "baseSpd": 70,
    "baseExperience": 186,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "atk": 3
    },
    "abilities": [
      {
        "id": "chlorophyll",
        "isHidden": false
      },
      {
        "id": "gluttony",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "zarlatos_zoli",
    "moves": [
      "pk_razor_leaf",
      "pk_sleep_powder",
      "pk_sweet_scent",
      "pk_vine_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_leaf_storm",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_gastro_acid",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_power_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_razor_leaf",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_spit_up",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_stockpile",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swallow",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_scent",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_vine_whip",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_leaf_blade",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_toxic",
      "pk_water_gun",
      "pk_submission",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_fissure",
      "pk_double_team",
      "pk_dream_eater",
      "pk_explosion",
      "pk_fly",
      "pk_shadow_ball",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_wood_hammer"
    ]
  },
  "siraly_sanyi": {
    "pokemonId": 72,
    "dexNumber": 72,
    "type": "Fröccs",
    "secondaryType": "Dohány",
    "baseHp": 40,
    "baseAtk": 40,
    "baseDef": 35,
    "baseSpAtk": 50,
    "baseSpDef": 100,
    "baseSpd": 70,
    "baseExperience": 127,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spDef": 1
    },
    "abilities": [
      {
        "id": "clear-body",
        "isHidden": false
      },
      {
        "id": "liquid-ooze",
        "isHidden": false
      },
      {
        "id": "rain-dish",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "hattyu_helen",
    "evolveLevel": 30,
    "moves": [
      "pk_poison_sting",
      "pk_water_gun",
      "pk_acid"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_acid",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_bubble_beam",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_hex",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_acid_armor",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_poison_jab",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_surf",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_sludge_wave",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_hydro_pump",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_toxic",
      "pk_body_slam",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_ice_beam",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_aqua_jet",
      "pk_hurricane",
      "pk_hydro_pump",
      "pk_knock_off"
    ]
  },
  "hattyu_helen": {
    "pokemonId": 73,
    "dexNumber": 73,
    "type": "Fröccs",
    "secondaryType": "Dohány",
    "baseHp": 80,
    "baseAtk": 70,
    "baseDef": 65,
    "baseSpAtk": 80,
    "baseSpDef": 120,
    "baseSpd": 100,
    "baseExperience": 196,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spDef": 2
    },
    "abilities": [
      {
        "id": "clear-body",
        "isHidden": false
      },
      {
        "id": "liquid-ooze",
        "isHidden": false
      },
      {
        "id": "rain-dish",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "siraly_sanyi",
    "moves": [
      "pk_poison_sting",
      "pk_reflect_type",
      "pk_water_gun",
      "pk_wrap"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_acid",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_reflect_type",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_bubble_beam",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_hex",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_acid_armor",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_poison_jab",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_surf",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_sludge_wave",
        "source": "level"
      },
      {
        "level": 58,
        "moveId": "pk_hydro_pump",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_take_down",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_blizzard",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_swift",
      "pk_rest",
      "pk_surf",
      "pk_strength",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_draining_kiss",
      "pk_aqua_jet",
      "pk_flare_blitz",
      "pk_hydro_pump",
      "pk_flash_cannon"
    ]
  },
  "kavics_karol": {
    "pokemonId": 74,
    "dexNumber": 74,
    "type": "Tégla",
    "secondaryType": "Aszfalt",
    "baseHp": 40,
    "baseAtk": 80,
    "baseDef": 100,
    "baseSpAtk": 30,
    "baseSpDef": 30,
    "baseSpd": 20,
    "baseExperience": 114,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "rock-head",
        "isHidden": false
      },
      {
        "id": "sturdy",
        "isHidden": false
      },
      {
        "id": "sand-veil",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "tegla_tibor",
    "evolveLevel": 25,
    "moves": [
      "pk_defense_curl",
      "pk_tackle"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 6,
        "moveId": "pk_rock_polish",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_rollout",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_bulldoze",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_rock_throw",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_smack_down",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_self_destruct",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_stealth_rock",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_rock_blast",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_earthquake",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_explosion",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_stone_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_teleport",
      "pk_metronome",
      "pk_thunder_wave",
      "pk_rock_slide",
      "pk_substitute",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break",
      "pk_stone_edge"
    ]
  },
  "tegla_tibor": {
    "pokemonId": 75,
    "dexNumber": 75,
    "type": "Tégla",
    "secondaryType": "Aszfalt",
    "baseHp": 55,
    "baseAtk": 95,
    "baseDef": 115,
    "baseSpAtk": 45,
    "baseSpDef": 45,
    "baseSpd": 35,
    "baseExperience": 148,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "def": 2
    },
    "abilities": [
      {
        "id": "rock-head",
        "isHidden": false
      },
      {
        "id": "sturdy",
        "isHidden": false
      },
      {
        "id": "sand-veil",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "kavics_karol",
    "evolvesTo": "panel_pisti",
    "evolveLevel": 36,
    "moves": [
      "pk_defense_curl",
      "pk_rock_polish",
      "pk_tackle"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_rock_polish",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_rollout",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_bulldoze",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_rock_throw",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_smack_down",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_self_destruct",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_stealth_rock",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_rock_blast",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_earthquake",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_explosion",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_stone_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_rock_slide",
      "pk_cut",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "panel_pisti": {
    "pokemonId": 76,
    "dexNumber": 76,
    "type": "Tégla",
    "secondaryType": "Aszfalt",
    "baseHp": 80,
    "baseAtk": 120,
    "baseDef": 130,
    "baseSpAtk": 55,
    "baseSpDef": 65,
    "baseSpd": 45,
    "baseExperience": 188,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "def": 3
    },
    "abilities": [
      {
        "id": "rock-head",
        "isHidden": false
      },
      {
        "id": "sturdy",
        "isHidden": false
      },
      {
        "id": "sand-veil",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "tegla_tibor",
    "moves": [
      "pk_defense_curl",
      "pk_heavy_slam",
      "pk_rock_polish",
      "pk_tackle"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_heavy_slam",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_rock_polish",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_rock_throw",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_smack_down",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_bulldoze",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_self_destruct",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_stealth_rock",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_rock_blast",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_earthquake",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_explosion",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_stone_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_double_team",
      "pk_dream_eater",
      "pk_explosion",
      "pk_rock_slide",
      "pk_fly",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_wood_hammer",
      "pk_stone_edge"
    ]
  },
  "bogr_baro": {
    "pokemonId": 77,
    "dexNumber": 77,
    "type": "Paprika",
    "baseHp": 50,
    "baseAtk": 85,
    "baseDef": 55,
    "baseSpAtk": 65,
    "baseSpDef": 65,
    "baseSpd": 90,
    "baseExperience": 156,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "run-away",
        "isHidden": false
      },
      {
        "id": "flash-fire",
        "isHidden": false
      },
      {
        "id": "flame-body",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "husves_huba",
    "evolveLevel": 40,
    "moves": [
      "pk_growl",
      "pk_tackle",
      "pk_tail_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_flame_charge",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_flame_wheel",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_stomp",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_fire_spin",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_inferno",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_fire_blast",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_flare_blitz",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_ice_beam",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_surf",
      "pk_flamethrower",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_flare_blitz",
      "pk_knock_off"
    ]
  },
  "husves_huba": {
    "pokemonId": 78,
    "dexNumber": 78,
    "type": "Paprika",
    "baseHp": 65,
    "baseAtk": 100,
    "baseDef": 70,
    "baseSpAtk": 80,
    "baseSpDef": 80,
    "baseSpd": 105,
    "baseExperience": 190,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spd": 2
    },
    "abilities": [
      {
        "id": "run-away",
        "isHidden": false
      },
      {
        "id": "flash-fire",
        "isHidden": false
      },
      {
        "id": "flame-body",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "bogr_baro",
    "moves": [
      "pk_poison_jab",
      "pk_quick_attack",
      "pk_tackle",
      "pk_tail_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_smart_strike",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_megahorn",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_jab",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_flame_charge",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_flame_wheel",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_stomp",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_fire_spin",
        "source": "level"
      },
      {
        "level": 43,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 49,
        "moveId": "pk_inferno",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_fire_blast",
        "source": "level"
      },
      {
        "level": 63,
        "moveId": "pk_flare_blitz",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_take_down",
      "pk_blizzard",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_fire_blast",
      "pk_swift",
      "pk_rest",
      "pk_strength",
      "pk_flamethrower",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "ellenor_edgar": {
    "pokemonId": 79,
    "dexNumber": 79,
    "type": "Fröccs",
    "secondaryType": "Büro",
    "baseHp": 90,
    "baseAtk": 65,
    "baseDef": 65,
    "baseSpAtk": 40,
    "baseSpDef": 40,
    "baseSpd": 15,
    "baseExperience": 120,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "oblivious",
        "isHidden": false
      },
      {
        "id": "own-tempo",
        "isHidden": false
      },
      {
        "id": "regenerator",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "focheck_ferenc",
    "evolveLevel": 37,
    "branchEvolutions": [
      {
        "speciesId": "focheck_ferenc",
        "level": 37,
        "label": "Főellenőr Ferenc"
      }
    ],
    "moves": [
      "pk_curse",
      "pk_tackle",
      "pk_growl"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_curse",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 3,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 6,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_yawn",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_headbutt",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_zen_headbutt",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_amnesia",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_surf",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_slack_off",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_psychic",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_psych_up",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_heal_pulse",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_psychic",
      "pk_teleport",
      "pk_reflect",
      "pk_metronome",
      "pk_dream_eater",
      "pk_rest",
      "pk_thunder_wave",
      "pk_psywave",
      "pk_substitute",
      "pk_surf",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "focheck_ferenc": {
    "pokemonId": 80,
    "dexNumber": 80,
    "type": "Fröccs",
    "secondaryType": "Büro",
    "baseHp": 95,
    "baseAtk": 75,
    "baseDef": 110,
    "baseSpAtk": 100,
    "baseSpDef": 80,
    "baseSpd": 30,
    "baseExperience": 186,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "def": 2
    },
    "abilities": [
      {
        "id": "oblivious",
        "isHidden": false
      },
      {
        "id": "own-tempo",
        "isHidden": false
      },
      {
        "id": "regenerator",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "ellenor_edgar",
    "moves": [
      "pk_growl",
      "pk_tackle",
      "pk_water_gun",
      "pk_withdraw"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_curse",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_future_sight",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_withdraw",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_yawn",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_headbutt",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_zen_headbutt",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_amnesia",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_surf",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_slack_off",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_psychic",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_psych_up",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 51,
        "moveId": "pk_heal_pulse",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_psychic",
      "pk_teleport",
      "pk_reflect",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_dream_eater",
      "pk_rest",
      "pk_psywave",
      "pk_cut",
      "pk_surf",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_aqua_jet",
      "pk_power_up_punch",
      "pk_hydro_pump",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "palack_palko": {
    "pokemonId": 81,
    "dexNumber": 81,
    "type": "Trafó",
    "secondaryType": "Bádog",
    "baseHp": 25,
    "baseAtk": 35,
    "baseDef": 70,
    "baseSpAtk": 95,
    "baseSpDef": 55,
    "baseSpd": 45,
    "baseExperience": 124,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1
    },
    "abilities": [
      {
        "id": "magnet-pull",
        "isHidden": false
      },
      {
        "id": "sturdy",
        "isHidden": false
      },
      {
        "id": "analytic",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "repont_kiraly",
    "evolveLevel": 30,
    "moves": [
      "pk_tackle",
      "pk_thunder_shock",
      "pk_supersonic"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_shock",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_thunder_wave",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_electro_ball",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_gyro_ball",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_spark",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_magnet_rise",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_flash_cannon",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_discharge",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_metal_sound",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_lock_on",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_zap_cannon",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_thunderbolt",
      "pk_thunder",
      "pk_fissure",
      "pk_double_team",
      "pk_dream_eater",
      "pk_thunder_wave",
      "pk_explosion",
      "pk_fly",
      "pk_shadow_ball",
      "pk_iron_head",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_wood_hammer",
      "pk_flash_cannon"
    ]
  },
  "repont_kiraly": {
    "pokemonId": 82,
    "dexNumber": 82,
    "type": "Trafó",
    "secondaryType": "Bádog",
    "baseHp": 50,
    "baseAtk": 60,
    "baseDef": 95,
    "baseSpAtk": 120,
    "baseSpDef": 70,
    "baseSpd": 70,
    "baseExperience": 177,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2
    },
    "abilities": [
      {
        "id": "magnet-pull",
        "isHidden": false
      },
      {
        "id": "sturdy",
        "isHidden": false
      },
      {
        "id": "analytic",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "palack_palko",
    "moves": [
      "pk_supersonic",
      "pk_tackle",
      "pk_thunder_shock",
      "pk_thunder_wave"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_tri_attack",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_electric_terrain",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_shock",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_wave",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_electro_ball",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_gyro_ball",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_spark",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_magnet_rise",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_flash_cannon",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_discharge",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_metal_sound",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 58,
        "moveId": "pk_lock_on",
        "source": "level"
      },
      {
        "level": 64,
        "moveId": "pk_zap_cannon",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_ice_beam",
      "pk_counter",
      "pk_dragon_rage",
      "pk_thunderbolt",
      "pk_thunder",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_thunder_wave",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_iron_head",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off",
      "pk_flash_cannon"
    ]
  },
  "utcazenész_ur": {
    "pokemonId": 83,
    "dexNumber": 83,
    "type": "Átlag",
    "secondaryType": "Galamb",
    "baseHp": 52,
    "baseAtk": 90,
    "baseDef": 55,
    "baseSpAtk": 58,
    "baseSpDef": 62,
    "baseSpd": 60,
    "baseExperience": 143,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "keen-eye",
        "isHidden": false
      },
      {
        "id": "inner-focus",
        "isHidden": false
      },
      {
        "id": "defiant",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_peck",
      "pk_sand_attack",
      "pk_leer"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_peck",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_fury_cutter",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_cut",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_aerial_ace",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_air_cutter",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_knock_off",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_false_swipe",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_swords_dance",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_air_slash",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_leaf_blade",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 65,
        "moveId": "pk_brave_bird",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_mega_kick",
      "pk_body_slam",
      "pk_take_down",
      "pk_blizzard",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_double_team",
      "pk_metronome",
      "pk_self_destruct",
      "pk_swift",
      "pk_soft_boiled",
      "pk_sky_attack",
      "pk_rest",
      "pk_explosion",
      "pk_substitute",
      "pk_cut",
      "pk_fly",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_hurricane",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "metrog_galamb": {
    "pokemonId": 84,
    "dexNumber": 84,
    "type": "Átlag",
    "secondaryType": "Galamb",
    "baseHp": 35,
    "baseAtk": 85,
    "baseDef": 45,
    "baseSpAtk": 35,
    "baseSpDef": 35,
    "baseSpd": 75,
    "baseExperience": 118,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "run-away",
        "isHidden": false
      },
      {
        "id": "early-bird",
        "isHidden": false
      },
      {
        "id": "tangled-feet",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "ho_bagoly",
    "evolveLevel": 31,
    "moves": [
      "pk_growl",
      "pk_peck",
      "pk_quick_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_peck",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_fury_attack",
        "source": "level"
      },
      {
        "level": 14,
        "moveId": "pk_pluck",
        "source": "level"
      },
      {
        "level": 19,
        "moveId": "pk_double_hit",
        "source": "level"
      },
      {
        "level": 23,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_uproar",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_acupressure",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_swords_dance",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_drill_peck",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_endeavor",
        "source": "level"
      },
      {
        "level": 43,
        "moveId": "pk_thrash",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_mega_kick",
      "pk_body_slam",
      "pk_take_down",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_double_team",
      "pk_metronome",
      "pk_self_destruct",
      "pk_swift",
      "pk_soft_boiled",
      "pk_sky_attack",
      "pk_thunder_wave",
      "pk_explosion",
      "pk_substitute",
      "pk_cut",
      "pk_fly",
      "pk_strength",
      "pk_protect",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hurricane",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "ho_bagoly": {
    "pokemonId": 85,
    "dexNumber": 85,
    "type": "Átlag",
    "secondaryType": "Galamb",
    "baseHp": 60,
    "baseAtk": 110,
    "baseDef": 70,
    "baseSpAtk": 60,
    "baseSpDef": 60,
    "baseSpd": 110,
    "baseExperience": 179,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "run-away",
        "isHidden": false
      },
      {
        "id": "early-bird",
        "isHidden": false
      },
      {
        "id": "tangled-feet",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "metrog_galamb",
    "moves": [
      "pk_growl",
      "pk_peck",
      "pk_quick_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_tri_attack",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_peck",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_fury_attack",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_pluck",
        "source": "level"
      },
      {
        "level": 19,
        "moveId": "pk_double_hit",
        "source": "level"
      },
      {
        "level": 23,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 26,
        "moveId": "pk_uproar",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_acupressure",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_swords_dance",
        "source": "level"
      },
      {
        "level": 38,
        "moveId": "pk_drill_peck",
        "source": "level"
      },
      {
        "level": 43,
        "moveId": "pk_endeavor",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_thrash",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_mega_kick",
      "pk_toxic",
      "pk_body_slam",
      "pk_take_down",
      "pk_bubble_beam",
      "pk_hyper_beam",
      "pk_rage",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_double_team",
      "pk_metronome",
      "pk_self_destruct",
      "pk_swift",
      "pk_soft_boiled",
      "pk_sky_attack",
      "pk_psywave",
      "pk_explosion",
      "pk_substitute",
      "pk_cut",
      "pk_fly",
      "pk_strength",
      "pk_flamethrower",
      "pk_protect",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_hurricane",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "jég_jeno": {
    "pokemonId": 86,
    "dexNumber": 86,
    "type": "Fröccs",
    "baseHp": 65,
    "baseAtk": 45,
    "baseDef": 55,
    "baseSpAtk": 45,
    "baseSpDef": 70,
    "baseSpd": 45,
    "baseExperience": 124,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spDef": 1
    },
    "abilities": [
      {
        "id": "thick-fat",
        "isHidden": false
      },
      {
        "id": "hydration",
        "isHidden": false
      },
      {
        "id": "ice-body",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "bálaton_jég",
    "evolveLevel": 34,
    "moves": [
      "pk_headbutt",
      "pk_growl"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_headbutt",
        "source": "level"
      },
      {
        "level": 3,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 7,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 11,
        "moveId": "pk_icy_wind",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_encore",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_ice_shard",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_rest",
        "source": "level"
      },
      {
        "level": 23,
        "moveId": "pk_aqua_ring",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_aurora_beam",
        "source": "level"
      },
      {
        "level": 31,
        "moveId": "pk_aqua_jet",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_brine",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_dive",
        "source": "level"
      },
      {
        "level": 43,
        "moveId": "pk_aqua_tail",
        "source": "level"
      },
      {
        "level": 47,
        "moveId": "pk_ice_beam",
        "source": "level"
      },
      {
        "level": 51,
        "moveId": "pk_safeguard",
        "source": "level"
      },
      {
        "level": 53,
        "moveId": "pk_snowscape",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_fissure",
      "pk_double_team",
      "pk_dream_eater",
      "pk_explosion",
      "pk_fly",
      "pk_surf",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_aqua_jet",
      "pk_x_scissor",
      "pk_hydro_pump",
      "pk_wood_hammer"
    ]
  },
  "bálaton_jég": {
    "pokemonId": 87,
    "dexNumber": 87,
    "type": "Fröccs",
    "secondaryType": "Fagyos",
    "baseHp": 90,
    "baseAtk": 70,
    "baseDef": 80,
    "baseSpAtk": 70,
    "baseSpDef": 95,
    "baseSpd": 70,
    "baseExperience": 181,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spDef": 2
    },
    "abilities": [
      {
        "id": "thick-fat",
        "isHidden": false
      },
      {
        "id": "hydration",
        "isHidden": false
      },
      {
        "id": "ice-body",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "jég_jeno",
    "moves": [
      "pk_growl",
      "pk_headbutt",
      "pk_icy_wind"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_sheer_cold",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_headbutt",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_icy_wind",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_encore",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_ice_shard",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_rest",
        "source": "level"
      },
      {
        "level": 23,
        "moveId": "pk_aqua_ring",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_aurora_beam",
        "source": "level"
      },
      {
        "level": 31,
        "moveId": "pk_aqua_jet",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_brine",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_dive",
        "source": "level"
      },
      {
        "level": 49,
        "moveId": "pk_aqua_tail",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_ice_beam",
        "source": "level"
      },
      {
        "level": 61,
        "moveId": "pk_safeguard",
        "source": "level"
      },
      {
        "level": 65,
        "moveId": "pk_snowscape",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_ice_beam",
      "pk_blizzard",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_aqua_jet",
      "pk_hurricane",
      "pk_hydro_pump",
      "pk_knock_off"
    ]
  },
  "hamu_huba": {
    "pokemonId": 88,
    "dexNumber": 88,
    "type": "Dohány",
    "baseHp": 80,
    "baseAtk": 80,
    "baseDef": 50,
    "baseSpAtk": 40,
    "baseSpDef": 50,
    "baseSpd": 25,
    "baseExperience": 124,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "stench",
        "isHidden": false
      },
      {
        "id": "sticky-hold",
        "isHidden": false
      },
      {
        "id": "poison-touch",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "pipa_pali",
    "evolveLevel": 38,
    "moves": [
      "pk_poison_gas",
      "pk_pound",
      "pk_harden"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_poison_gas",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 7,
        "moveId": "pk_mud_slap",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_sludge",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_mud_shot",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_minimize",
        "source": "level"
      },
      {
        "level": 26,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_sludge_bomb",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_sludge_wave",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_gunk_shot",
        "source": "level"
      },
      {
        "level": 43,
        "moveId": "pk_acid_armor",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_belch",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_memento",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_take_down",
      "pk_blizzard",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_swift",
      "pk_rest",
      "pk_strength",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "pipa_pali": {
    "pokemonId": 89,
    "dexNumber": 89,
    "type": "Dohány",
    "baseHp": 105,
    "baseAtk": 105,
    "baseDef": 75,
    "baseSpAtk": 65,
    "baseSpDef": 100,
    "baseSpd": 50,
    "baseExperience": 190,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "hp": 2
    },
    "abilities": [
      {
        "id": "stench",
        "isHidden": false
      },
      {
        "id": "sticky-hold",
        "isHidden": false
      },
      {
        "id": "poison-touch",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "hamu_huba",
    "moves": [
      "pk_harden",
      "pk_mud_slap",
      "pk_poison_gas",
      "pk_pound"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mud_slap",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_gas",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_sludge",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_mud_shot",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_minimize",
        "source": "level"
      },
      {
        "level": 26,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_sludge_bomb",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_sludge_wave",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_gunk_shot",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_acid_armor",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_belch",
        "source": "level"
      },
      {
        "level": 57,
        "moveId": "pk_memento",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_toxic",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_metronome",
      "pk_thunder_wave",
      "pk_substitute",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "zuzmara_zsuzsi": {
    "pokemonId": 90,
    "dexNumber": 90,
    "type": "Fröccs",
    "baseHp": 30,
    "baseAtk": 65,
    "baseDef": 100,
    "baseSpAtk": 45,
    "baseSpDef": 25,
    "baseSpd": 40,
    "baseExperience": 116,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "shell-armor",
        "isHidden": false
      },
      {
        "id": "skill-link",
        "isHidden": false
      },
      {
        "id": "overcoat",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "jegcsap_jeno",
    "evolveLevel": 16,
    "moves": [
      "pk_tackle",
      "pk_water_gun",
      "pk_withdraw"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_withdraw",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_ice_shard",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_whirlpool",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_aurora_beam",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_razor_shell",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_iron_defense",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_ice_beam",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_shell_smash",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_hydro_pump",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_cut",
      "pk_surf",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_aqua_jet",
      "pk_power_up_punch",
      "pk_hydro_pump",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "jegcsap_jeno": {
    "pokemonId": 91,
    "dexNumber": 91,
    "type": "Fröccs",
    "secondaryType": "Fagyos",
    "baseHp": 50,
    "baseAtk": 95,
    "baseDef": 180,
    "baseSpAtk": 85,
    "baseSpDef": 45,
    "baseSpd": 70,
    "baseExperience": 200,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "def": 2
    },
    "abilities": [
      {
        "id": "shell-armor",
        "isHidden": false
      },
      {
        "id": "skill-link",
        "isHidden": false
      },
      {
        "id": "overcoat",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "zuzmara_zsuzsi",
    "moves": [
      "pk_water_gun",
      "pk_whirlpool",
      "pk_withdraw",
      "pk_razor_shell"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_icicle_spear",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_aurora_beam",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ice_beam",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ice_shard",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_icicle_crash",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_iron_defense",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_shell_smash",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_spikes",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_toxic_spikes",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_whirlpool",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_withdraw",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_razor_shell",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_ice_beam",
      "pk_blizzard",
      "pk_submission",
      "pk_solar_beam",
      "pk_fissure",
      "pk_double_team",
      "pk_dream_eater",
      "pk_explosion",
      "pk_fly",
      "pk_surf",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_aqua_jet",
      "pk_x_scissor",
      "pk_hydro_pump",
      "pk_wood_hammer"
    ]
  },
  "lidérc_lacika": {
    "pokemonId": 92,
    "dexNumber": 92,
    "type": "Fantom",
    "secondaryType": "Dohány",
    "baseHp": 30,
    "baseAtk": 35,
    "baseDef": 30,
    "baseSpAtk": 100,
    "baseSpDef": 35,
    "baseSpd": 80,
    "baseExperience": 118,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1
    },
    "abilities": [
      {
        "id": "levitate",
        "isHidden": false
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "kísértet_kati",
    "evolveLevel": 25,
    "moves": [
      "pk_confuse_ray",
      "pk_lick",
      "pk_hypnosis"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_confuse_ray",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_lick",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_mean_look",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_payback",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_spite",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_curse",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_hex",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_night_shade",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_sucker_punch",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_dark_pulse",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_shadow_ball",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_destiny_bond",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_dream_eater",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_toxic",
      "pk_body_slam",
      "pk_ice_beam",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_surf",
      "pk_shadow_ball",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "kísértet_kati": {
    "pokemonId": 93,
    "dexNumber": 93,
    "type": "Fantom",
    "secondaryType": "Dohány",
    "baseHp": 45,
    "baseAtk": 50,
    "baseDef": 45,
    "baseSpAtk": 115,
    "baseSpDef": 55,
    "baseSpd": 95,
    "baseExperience": 154,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2
    },
    "abilities": [
      {
        "id": "levitate",
        "isHidden": false
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "lidérc_lacika",
    "evolvesTo": "kobanyai_szopofantom",
    "evolveLevel": 36,
    "moves": [
      "pk_confuse_ray",
      "pk_hypnosis",
      "pk_lick",
      "pk_mean_look"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_shadow_punch",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_confuse_ray",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_lick",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mean_look",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_payback",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_spite",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_curse",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_hex",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_night_shade",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_sucker_punch",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_dark_pulse",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_shadow_ball",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_destiny_bond",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_dream_eater",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_take_down",
      "pk_blizzard",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_swift",
      "pk_rest",
      "pk_strength",
      "pk_shadow_ball",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "kobanyai_szopofantom": {
    "pokemonId": 94,
    "dexNumber": 94,
    "type": "Fantom",
    "secondaryType": "Dohány",
    "baseHp": 60,
    "baseAtk": 65,
    "baseDef": 60,
    "baseSpAtk": 130,
    "baseSpDef": 75,
    "baseSpd": 110,
    "baseExperience": 190,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spAtk": 3
    },
    "abilities": [
      {
        "id": "cursed-body",
        "isHidden": false
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "kísértet_kati",
    "moves": [
      "pk_mean_look",
      "pk_perish_song",
      "pk_reflect_type",
      "pk_shadow_punch"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_confuse_ray",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_lick",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mean_look",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_perish_song",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_reflect_type",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_shadow_punch",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_payback",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_spite",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_curse",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_hex",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_night_shade",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_sucker_punch",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_dark_pulse",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_shadow_ball",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_destiny_bond",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_dream_eater",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_toxic",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_metronome",
      "pk_thunder_wave",
      "pk_substitute",
      "pk_shadow_ball",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "kekes_ko": {
    "pokemonId": 95,
    "dexNumber": 95,
    "type": "Tégla",
    "secondaryType": "Aszfalt",
    "baseHp": 35,
    "baseAtk": 45,
    "baseDef": 160,
    "baseSpAtk": 30,
    "baseSpDef": 45,
    "baseSpd": 70,
    "baseExperience": 146,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "rock-head",
        "isHidden": false
      },
      {
        "id": "sturdy",
        "isHidden": false
      },
      {
        "id": "weak-armor",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_harden",
      "pk_rock_throw",
      "pk_tackle",
      "pk_smack_down"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_bind",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_rock_throw",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_smack_down",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_rock_polish",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_dragon_breath",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_curse",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_rock_slide",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_sand_tomb",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_stealth_rock",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_slam",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_sandstorm",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_dig",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_iron_tail",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_stone_edge",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_double_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_rock_slide",
      "pk_cut",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "postas_palko": {
    "pokemonId": 96,
    "dexNumber": 96,
    "type": "Büro",
    "baseHp": 60,
    "baseAtk": 48,
    "baseDef": 45,
    "baseSpAtk": 43,
    "baseSpDef": 90,
    "baseSpd": 42,
    "baseExperience": 125,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spDef": 1
    },
    "abilities": [
      {
        "id": "insomnia",
        "isHidden": false
      },
      {
        "id": "forewarn",
        "isHidden": false
      },
      {
        "id": "inner-focus",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "hivatal_hub",
    "evolveLevel": 26,
    "moves": [
      "pk_hypnosis",
      "pk_pound",
      "pk_disable"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_headbutt",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_poison_gas",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_psybeam",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_psych_up",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_zen_headbutt",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_swagger",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_psychic",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_nasty_plot",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_psyshock",
        "source": "level"
      },
      {
        "level": 49,
        "moveId": "pk_future_sight",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_fissure",
      "pk_psychic",
      "pk_teleport",
      "pk_double_team",
      "pk_reflect",
      "pk_dream_eater",
      "pk_rest",
      "pk_psywave",
      "pk_explosion",
      "pk_fly",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_wood_hammer"
    ]
  },
  "hivatal_hub": {
    "pokemonId": 97,
    "dexNumber": 97,
    "type": "Büro",
    "baseHp": 85,
    "baseAtk": 73,
    "baseDef": 70,
    "baseSpAtk": 73,
    "baseSpDef": 115,
    "baseSpd": 67,
    "baseExperience": 184,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spDef": 2
    },
    "abilities": [
      {
        "id": "insomnia",
        "isHidden": false
      },
      {
        "id": "forewarn",
        "isHidden": false
      },
      {
        "id": "inner-focus",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "postas_palko",
    "moves": [
      "pk_disable",
      "pk_hypnosis",
      "pk_pound",
      "pk_switcheroo"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_switcheroo",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_headbutt",
        "source": "level"
      },
      {
        "level": 17,
        "moveId": "pk_poison_gas",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_psybeam",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_psych_up",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_zen_headbutt",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_swagger",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_psychic",
        "source": "level"
      },
      {
        "level": 47,
        "moveId": "pk_nasty_plot",
        "source": "level"
      },
      {
        "level": 51,
        "moveId": "pk_psyshock",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_future_sight",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_ice_beam",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_psychic",
      "pk_teleport",
      "pk_reflect",
      "pk_fire_blast",
      "pk_dream_eater",
      "pk_sky_attack",
      "pk_rest",
      "pk_psywave",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "siofok_szilvi": {
    "pokemonId": 98,
    "dexNumber": 98,
    "type": "Fröccs",
    "baseHp": 30,
    "baseAtk": 105,
    "baseDef": 90,
    "baseSpAtk": 25,
    "baseSpDef": 25,
    "baseSpd": 50,
    "baseExperience": 124,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "hyper-cutter",
        "isHidden": false
      },
      {
        "id": "shell-armor",
        "isHidden": false
      },
      {
        "id": "sheer-force",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "balaton_bela",
    "evolveLevel": 28,
    "moves": [
      "pk_leer",
      "pk_water_gun",
      "pk_harden"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_metal_claw",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_mud_shot",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_bubble_beam",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_stomp",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_flail",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_razor_shell",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_slam",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_swords_dance",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_crabhammer",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_guillotine",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_take_down",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_blizzard",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_swift",
      "pk_rest",
      "pk_surf",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_aqua_jet",
      "pk_flare_blitz",
      "pk_hydro_pump",
      "pk_flash_cannon"
    ]
  },
  "balaton_bela": {
    "pokemonId": 99,
    "dexNumber": 99,
    "type": "Fröccs",
    "baseHp": 55,
    "baseAtk": 130,
    "baseDef": 115,
    "baseSpAtk": 50,
    "baseSpDef": 50,
    "baseSpd": 75,
    "baseExperience": 181,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "hyper-cutter",
        "isHidden": false
      },
      {
        "id": "shell-armor",
        "isHidden": false
      },
      {
        "id": "sheer-force",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "siofok_szilvi",
    "moves": [
      "pk_leer",
      "pk_metal_claw",
      "pk_water_gun",
      "pk_wide_guard"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_hammer_arm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_metal_claw",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wide_guard",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_mud_shot",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_bubble_beam",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_stomp",
        "source": "level"
      },
      {
        "level": 31,
        "moveId": "pk_flail",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_razor_shell",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_slam",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_swords_dance",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_crabhammer",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_guillotine",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_metronome",
      "pk_thunder_wave",
      "pk_substitute",
      "pk_surf",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "potlo_peti": {
    "pokemonId": 100,
    "dexNumber": 100,
    "type": "Trafó",
    "baseHp": 40,
    "baseAtk": 30,
    "baseDef": 50,
    "baseSpAtk": 55,
    "baseSpDef": 55,
    "baseSpd": 100,
    "baseExperience": 125,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "soundproof",
        "isHidden": false
      },
      {
        "id": "static",
        "isHidden": false
      },
      {
        "id": "aftermath",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "ejszakai_erwin",
    "evolveLevel": 30,
    "moves": [
      "pk_charge",
      "pk_tackle",
      "pk_thunder_shock"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_charge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_thunder_shock",
        "source": "level"
      },
      {
        "level": 6,
        "moveId": "pk_eerie_impulse",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_spark",
        "source": "level"
      },
      {
        "level": 11,
        "moveId": "pk_rollout",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_charge_beam",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_electro_ball",
        "source": "level"
      },
      {
        "level": 26,
        "moveId": "pk_self_destruct",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_magnet_rise",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_discharge",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_explosion",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_gyro_ball",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_mirror_coat",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_mega_drain",
      "pk_thunderbolt",
      "pk_thunder",
      "pk_earthquake",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_thunder_wave",
      "pk_psywave",
      "pk_cut",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "ejszakai_erwin": {
    "pokemonId": 101,
    "dexNumber": 101,
    "type": "Trafó",
    "baseHp": 60,
    "baseAtk": 50,
    "baseDef": 70,
    "baseSpAtk": 80,
    "baseSpDef": 80,
    "baseSpd": 150,
    "baseExperience": 186,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spd": 2
    },
    "abilities": [
      {
        "id": "soundproof",
        "isHidden": false
      },
      {
        "id": "static",
        "isHidden": false
      },
      {
        "id": "aftermath",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "potlo_peti",
    "moves": [
      "pk_eerie_impulse",
      "pk_magnetic_flux",
      "pk_tackle",
      "pk_thunder_shock"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_charge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_eerie_impulse",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_magnetic_flux",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_shock",
        "source": "level"
      },
      {
        "level": 9,
        "moveId": "pk_spark",
        "source": "level"
      },
      {
        "level": 11,
        "moveId": "pk_rollout",
        "source": "level"
      },
      {
        "level": 13,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_charge_beam",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 22,
        "moveId": "pk_electro_ball",
        "source": "level"
      },
      {
        "level": 26,
        "moveId": "pk_self_destruct",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_magnet_rise",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_discharge",
        "source": "level"
      },
      {
        "level": 47,
        "moveId": "pk_explosion",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_gyro_ball",
        "source": "level"
      },
      {
        "level": 58,
        "moveId": "pk_mirror_coat",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_thunderbolt",
      "pk_thunder",
      "pk_fissure",
      "pk_double_team",
      "pk_dream_eater",
      "pk_thunder_wave",
      "pk_explosion",
      "pk_fly",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_wood_hammer"
    ]
  },
  "kozjegyzo_kálman": {
    "pokemonId": 102,
    "dexNumber": 102,
    "type": "Szotyi",
    "secondaryType": "Büro",
    "baseHp": 60,
    "baseAtk": 40,
    "baseDef": 80,
    "baseSpAtk": 60,
    "baseSpDef": 45,
    "baseSpd": 40,
    "baseExperience": 124,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "chlorophyll",
        "isHidden": false
      },
      {
        "id": "harvest",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "kekes_krisztal",
    "evolveLevel": 16,
    "branchEvolutions": [
      {
        "speciesId": "kekes_krisztal",
        "level": 25,
        "label": "Pálma-Közjegyző Kristóf"
      }
    ],
    "moves": [
      "pk_absorb",
      "pk_hypnosis",
      "pk_reflect"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_reflect",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_leech_seed",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_mega_drain",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_synthesis",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_bullet_seed",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_giga_drain",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_extrasensory",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_uproar",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_worry_seed",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_solar_beam",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_ice_beam",
      "pk_counter",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_dragon_rage",
      "pk_dig",
      "pk_psychic",
      "pk_teleport",
      "pk_reflect",
      "pk_fire_blast",
      "pk_dream_eater",
      "pk_sky_attack",
      "pk_rest",
      "pk_psywave",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_wood_hammer",
      "pk_knock_off"
    ]
  },
  "kekes_krisztal": {
    "pokemonId": 103,
    "dexNumber": 103,
    "type": "Szotyi",
    "secondaryType": "Büro",
    "baseHp": 95,
    "baseAtk": 95,
    "baseDef": 85,
    "baseSpAtk": 125,
    "baseSpDef": 75,
    "baseSpd": 55,
    "baseExperience": 201,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2
    },
    "abilities": [
      {
        "id": "chlorophyll",
        "isHidden": false
      },
      {
        "id": "harvest",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "kozjegyzo_kálman",
    "moves": [
      "pk_synthesis",
      "pk_uproar",
      "pk_wood_hammer",
      "pk_worry_seed"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_stomp",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bullet_seed",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_extrasensory",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_giga_drain",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leaf_storm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leech_seed",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mega_drain",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_psyshock",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_reflect",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_seed_bomb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_solar_beam",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_synthesis",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_uproar",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wood_hammer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_worry_seed",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_take_down",
      "pk_blizzard",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_teleport",
      "pk_reflect",
      "pk_swift",
      "pk_dream_eater",
      "pk_rest",
      "pk_psywave",
      "pk_strength",
      "pk_protect",
      "pk_giga_drain",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_wood_hammer",
      "pk_flash_cannon"
    ]
  },
  "kerek_krisz": {
    "pokemonId": 104,
    "dexNumber": 104,
    "type": "Aszfalt",
    "baseHp": 50,
    "baseAtk": 50,
    "baseDef": 95,
    "baseSpAtk": 40,
    "baseSpDef": 50,
    "baseSpd": 35,
    "baseExperience": 122,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "rock-head",
        "isHidden": false
      },
      {
        "id": "lightning-rod",
        "isHidden": false
      },
      {
        "id": "battle-armor",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "csepel_csoda",
    "evolveLevel": 28,
    "branchEvolutions": [
      {
        "speciesId": "csepel_csoda",
        "level": 28,
        "label": "Macskakő-Harcos Csaba"
      }
    ],
    "moves": [
      "pk_growl",
      "pk_mud_slap",
      "pk_tail_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mud_slap",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_false_swipe",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_headbutt",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_retaliate",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_fling",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_stomping_tantrum",
        "source": "level"
      },
      {
        "level": 29,
        "moveId": "pk_bone_rush",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_endeavor",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_bonemerang",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_thrash",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_double_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_teleport",
      "pk_metronome",
      "pk_thunder_wave",
      "pk_substitute",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "csepel_csoda": {
    "pokemonId": 105,
    "dexNumber": 105,
    "type": "Aszfalt",
    "baseHp": 60,
    "baseAtk": 80,
    "baseDef": 110,
    "baseSpAtk": 50,
    "baseSpDef": 80,
    "baseSpd": 45,
    "baseExperience": 162,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "def": 2
    },
    "abilities": [
      {
        "id": "rock-head",
        "isHidden": false
      },
      {
        "id": "lightning-rod",
        "isHidden": false
      },
      {
        "id": "battle-armor",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "kerek_krisz",
    "moves": [
      "pk_false_swipe",
      "pk_growl",
      "pk_mud_slap",
      "pk_tail_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_false_swipe",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mud_slap",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_headbutt",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_retaliate",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_fling",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_stomping_tantrum",
        "source": "level"
      },
      {
        "level": 31,
        "moveId": "pk_bone_rush",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_endeavor",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_bonemerang",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_thrash",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_double_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_cut",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "kobanyai_karesz": {
    "pokemonId": 106,
    "dexNumber": 106,
    "type": "Kocsmai",
    "baseHp": 50,
    "baseAtk": 120,
    "baseDef": 53,
    "baseSpAtk": 35,
    "baseSpDef": 110,
    "baseSpd": 87,
    "baseExperience": 173,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "limber",
        "isHidden": false
      },
      {
        "id": "reckless",
        "isHidden": false
      },
      {
        "id": "unburden",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_helping_hand",
      "pk_low_sweep",
      "pk_tackle",
      "pk_double_kick"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_brick_break",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_fake_out",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_low_sweep",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_double_kick",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_low_kick",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_endure",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_sucker_punch",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_wide_guard",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_blaze_kick",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_feint",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_mega_kick",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_close_combat",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_reversal",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_high_jump_kick",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_axe_kick",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_water_gun",
      "pk_submission",
      "pk_counter",
      "pk_solar_beam",
      "pk_fissure",
      "pk_double_team",
      "pk_dream_eater",
      "pk_explosion",
      "pk_fly",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_power_up_punch",
      "pk_x_scissor",
      "pk_wood_hammer",
      "pk_brick_break"
    ]
  },
  "bajnok_bela": {
    "pokemonId": 107,
    "dexNumber": 107,
    "type": "Kocsmai",
    "baseHp": 50,
    "baseAtk": 105,
    "baseDef": 79,
    "baseSpAtk": 35,
    "baseSpDef": 110,
    "baseSpd": 76,
    "baseExperience": 173,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "spDef": 1
    },
    "abilities": [
      {
        "id": "keen-eye",
        "isHidden": false
      },
      {
        "id": "iron-fist",
        "isHidden": false
      },
      {
        "id": "inner-focus",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_focus_energy",
      "pk_helping_hand",
      "pk_tackle",
      "pk_mach_punch"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_drain_punch",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_fake_out",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_feint",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_mach_punch",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_vacuum_wave",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_detect",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_bullet_punch",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_quick_guard",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_fire_punch",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_ice_punch",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_thunder_punch",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_mega_punch",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_close_combat",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_counter",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_focus_punch",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_ice_beam",
      "pk_submission",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_power_up_punch",
      "pk_hurricane",
      "pk_knock_off",
      "pk_brick_break"
    ]
  },
  "zsiros_zoli": {
    "pokemonId": 108,
    "dexNumber": 108,
    "type": "Átlag",
    "baseHp": 90,
    "baseAtk": 55,
    "baseDef": 75,
    "baseSpAtk": 60,
    "baseSpDef": 75,
    "baseSpd": 30,
    "baseExperience": 146,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "own-tempo",
        "isHidden": false
      },
      {
        "id": "oblivious",
        "isHidden": false
      },
      {
        "id": "cloud-nine",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_defense_curl",
      "pk_lick"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_lick",
        "source": "level"
      },
      {
        "level": 6,
        "moveId": "pk_rollout",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 18,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_stomp",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_knock_off",
        "source": "level"
      },
      {
        "level": 42,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_slam",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_power_whip",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_belly_drum",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_mega_kick",
      "pk_body_slam",
      "pk_take_down",
      "pk_blizzard",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_double_team",
      "pk_metronome",
      "pk_self_destruct",
      "pk_swift",
      "pk_soft_boiled",
      "pk_rest",
      "pk_explosion",
      "pk_substitute",
      "pk_cut",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "toltottcigis_toni": {
    "pokemonId": 109,
    "dexNumber": 109,
    "type": "Dohány",
    "baseHp": 40,
    "baseAtk": 65,
    "baseDef": 95,
    "baseSpAtk": 60,
    "baseSpDef": 45,
    "baseSpd": 35,
    "baseExperience": 129,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "levitate",
        "isHidden": false
      },
      {
        "id": "neutralizing-gas",
        "isHidden": false
      },
      {
        "id": "stench",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "pipafust_pali",
    "evolveLevel": 35,
    "branchEvolutions": [
      {
        "speciesId": "pipafust_pali",
        "level": 35,
        "label": "Ikercsikis Pipa-Pali"
      }
    ],
    "moves": [
      "pk_poison_gas",
      "pk_tackle",
      "pk_smog"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_poison_gas",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_smog",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_smokescreen",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_clear_smog",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_assurance",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_sludge",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_haze",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_self_destruct",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_sludge_bomb",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_belch",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_explosion",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_memento",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_destiny_bond",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_toxic",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_metronome",
      "pk_thunder_wave",
      "pk_substitute",
      "pk_sludge_bomb",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "pipafust_pali": {
    "pokemonId": 110,
    "dexNumber": 110,
    "type": "Dohány",
    "baseHp": 65,
    "baseAtk": 90,
    "baseDef": 120,
    "baseSpAtk": 85,
    "baseSpDef": 70,
    "baseSpd": 60,
    "baseExperience": 186,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "def": 2
    },
    "abilities": [
      {
        "id": "levitate",
        "isHidden": false
      },
      {
        "id": "neutralizing-gas",
        "isHidden": false
      },
      {
        "id": "stench",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "toltottcigis_toni",
    "moves": [
      "pk_poison_gas",
      "pk_smog",
      "pk_smokescreen",
      "pk_tackle"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_double_hit",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_heat_wave",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_gas",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smog",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smokescreen",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_clear_smog",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_assurance",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_sludge",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_haze",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_self_destruct",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_sludge_bomb",
        "source": "level"
      },
      {
        "level": 38,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_belch",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_explosion",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_memento",
        "source": "level"
      },
      {
        "level": 62,
        "moveId": "pk_destiny_bond",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_cut",
      "pk_flamethrower",
      "pk_sludge_bomb",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "cement_cecil": {
    "pokemonId": 111,
    "dexNumber": 111,
    "type": "Aszfalt",
    "secondaryType": "Tégla",
    "baseHp": 80,
    "baseAtk": 85,
    "baseDef": 95,
    "baseSpAtk": 30,
    "baseSpDef": 30,
    "baseSpd": 25,
    "baseExperience": 131,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "lightning-rod",
        "isHidden": false
      },
      {
        "id": "rock-head",
        "isHidden": false
      },
      {
        "id": "reckless",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "nagykorut_nagyura",
    "evolveLevel": 42,
    "moves": [
      "pk_tackle",
      "pk_tail_whip",
      "pk_smack_down"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_smack_down",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_bulldoze",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_horn_attack",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_stomp",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_rock_blast",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_drill_run",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_earthquake",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_stone_edge",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_megahorn",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_horn_drill",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_double_team",
      "pk_dream_eater",
      "pk_explosion",
      "pk_rock_slide",
      "pk_fly",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_wood_hammer",
      "pk_stone_edge"
    ]
  },
  "nagykorut_nagyura": {
    "pokemonId": 112,
    "dexNumber": 112,
    "type": "Aszfalt",
    "secondaryType": "Tégla",
    "baseHp": 105,
    "baseAtk": 130,
    "baseDef": 120,
    "baseSpAtk": 45,
    "baseSpDef": 45,
    "baseSpd": 40,
    "baseExperience": 184,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "lightning-rod",
        "isHidden": false
      },
      {
        "id": "rock-head",
        "isHidden": false
      },
      {
        "id": "reckless",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "cement_cecil",
    "moves": [
      "pk_bulldoze",
      "pk_smack_down",
      "pk_tackle",
      "pk_tail_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_hammer_arm",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_bulldoze",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smack_down",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_horn_attack",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_stomp",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_rock_blast",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_drill_run",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 47,
        "moveId": "pk_earthquake",
        "source": "level"
      },
      {
        "level": 54,
        "moveId": "pk_stone_edge",
        "source": "level"
      },
      {
        "level": 61,
        "moveId": "pk_megahorn",
        "source": "level"
      },
      {
        "level": 68,
        "moveId": "pk_horn_drill",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_ice_beam",
      "pk_counter",
      "pk_dragon_rage",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off",
      "pk_stone_edge"
    ]
  },
  "kiflis_kálmán": {
    "pokemonId": 113,
    "dexNumber": 113,
    "type": "Átlag",
    "baseHp": 250,
    "baseAtk": 5,
    "baseDef": 5,
    "baseSpAtk": 35,
    "baseSpDef": 105,
    "baseSpd": 50,
    "baseExperience": 171,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "natural-cure",
        "isHidden": false
      },
      {
        "id": "serene-grace",
        "isHidden": false
      },
      {
        "id": "healer",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_disarming_voice",
      "pk_pound",
      "pk_sweet_kiss",
      "pk_tail_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disarming_voice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_kiss",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_echoed_voice",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_life_dew",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_sing",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_fling",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_heal_pulse",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_soft_boiled",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_last_resort",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_healing_wish",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_mega_kick",
      "pk_body_slam",
      "pk_take_down",
      "pk_blizzard",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_double_team",
      "pk_metronome",
      "pk_self_destruct",
      "pk_swift",
      "pk_soft_boiled",
      "pk_rest",
      "pk_explosion",
      "pk_substitute",
      "pk_cut",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "kolbasz_karcsi": {
    "pokemonId": 114,
    "dexNumber": 114,
    "type": "Szotyi",
    "baseHp": 65,
    "baseAtk": 55,
    "baseDef": 115,
    "baseSpAtk": 100,
    "baseSpDef": 40,
    "baseSpd": 60,
    "baseExperience": 165,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "chlorophyll",
        "isHidden": false
      },
      {
        "id": "leaf-guard",
        "isHidden": false
      },
      {
        "id": "regenerator",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_absorb",
      "pk_bind",
      "pk_stun_spore"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bind",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_mega_drain",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_vine_whip",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_ancient_power",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_knock_off",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_giga_drain",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_slam",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_tickle",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_power_whip",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_ingrain",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_grassy_terrain",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_hyper_beam",
      "pk_rage",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_thunder",
      "pk_teleport",
      "pk_metronome",
      "pk_thunder_wave",
      "pk_substitute",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_wood_hammer",
      "pk_brick_break"
    ]
  },
  "beton_barna": {
    "pokemonId": 115,
    "dexNumber": 115,
    "type": "Átlag",
    "baseHp": 105,
    "baseAtk": 95,
    "baseDef": 80,
    "baseSpAtk": 40,
    "baseSpDef": 80,
    "baseSpd": 90,
    "baseExperience": 186,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "early-bird",
        "isHidden": false
      },
      {
        "id": "scrappy",
        "isHidden": false
      },
      {
        "id": "inner-focus",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_pound",
      "pk_tail_whip",
      "pk_growl"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_fake_out",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_stomp",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_headbutt",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_sucker_punch",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_double_hit",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_crunch",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_endure",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_reversal",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_outrage",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_last_resort",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_mega_kick",
      "pk_toxic",
      "pk_body_slam",
      "pk_take_down",
      "pk_bubble_beam",
      "pk_hyper_beam",
      "pk_rage",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_double_team",
      "pk_metronome",
      "pk_self_destruct",
      "pk_swift",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_explosion",
      "pk_substitute",
      "pk_cut",
      "pk_strength",
      "pk_flamethrower",
      "pk_protect",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "stég_sanyi": {
    "pokemonId": 116,
    "dexNumber": 116,
    "type": "Fröccs",
    "baseHp": 30,
    "baseAtk": 40,
    "baseDef": 70,
    "baseSpAtk": 70,
    "baseSpDef": 25,
    "baseSpd": 60,
    "baseExperience": 112,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "swift-swim",
        "isHidden": false
      },
      {
        "id": "sniper",
        "isHidden": false
      },
      {
        "id": "damp",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "éji_harc",
    "evolveLevel": 32,
    "moves": [
      "pk_leer",
      "pk_water_gun",
      "pk_smokescreen"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_smokescreen",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_twister",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_dragon_breath",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_bubble_beam",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_dragon_pulse",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_dragon_dance",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_rain_dance",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_fissure",
      "pk_double_team",
      "pk_dream_eater",
      "pk_explosion",
      "pk_fly",
      "pk_surf",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_aqua_jet",
      "pk_x_scissor",
      "pk_hydro_pump",
      "pk_wood_hammer"
    ]
  },
  "éji_harc": {
    "pokemonId": 117,
    "dexNumber": 117,
    "type": "Fröccs",
    "baseHp": 55,
    "baseAtk": 65,
    "baseDef": 95,
    "baseSpAtk": 95,
    "baseSpDef": 45,
    "baseSpd": 85,
    "baseExperience": 167,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "def": 2
    },
    "abilities": [
      {
        "id": "poison-point",
        "isHidden": false
      },
      {
        "id": "sniper",
        "isHidden": false
      },
      {
        "id": "damp",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "stég_sanyi",
    "moves": [
      "pk_leer",
      "pk_smokescreen",
      "pk_twister",
      "pk_water_gun"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smokescreen",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_twister",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_dragon_breath",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_bubble_beam",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_dragon_pulse",
        "source": "level"
      },
      {
        "level": 51,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 58,
        "moveId": "pk_dragon_dance",
        "source": "level"
      },
      {
        "level": 65,
        "moveId": "pk_rain_dance",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_ice_beam",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_aqua_jet",
      "pk_hurricane",
      "pk_hydro_pump",
      "pk_knock_off"
    ]
  },
  "doboz_dani": {
    "pokemonId": 118,
    "dexNumber": 118,
    "type": "Fröccs",
    "baseHp": 45,
    "baseAtk": 67,
    "baseDef": 60,
    "baseSpAtk": 35,
    "baseSpDef": 50,
    "baseSpd": 63,
    "baseExperience": 122,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "swift-swim",
        "isHidden": false
      },
      {
        "id": "water-veil",
        "isHidden": false
      },
      {
        "id": "lightning-rod",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "femgyujto_ferenc",
    "evolveLevel": 33,
    "moves": [
      "pk_peck",
      "pk_tail_whip",
      "pk_supersonic"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_peck",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_horn_attack",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_aqua_ring",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_flail",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_waterfall",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_soak",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_megahorn",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_horn_drill",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_take_down",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_blizzard",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_swift",
      "pk_rest",
      "pk_surf",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_aqua_jet",
      "pk_flare_blitz",
      "pk_hydro_pump",
      "pk_flash_cannon"
    ]
  },
  "femgyujto_ferenc": {
    "pokemonId": 119,
    "dexNumber": 119,
    "type": "Fröccs",
    "baseHp": 80,
    "baseAtk": 92,
    "baseDef": 65,
    "baseSpAtk": 65,
    "baseSpDef": 80,
    "baseSpd": 68,
    "baseExperience": 171,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "swift-swim",
        "isHidden": false
      },
      {
        "id": "water-veil",
        "isHidden": false
      },
      {
        "id": "lightning-rod",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "doboz_dani",
    "moves": [
      "pk_peck",
      "pk_supersonic",
      "pk_tail_whip",
      "pk_water_pulse"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_peck",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_horn_attack",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_aqua_ring",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_flail",
        "source": "level"
      },
      {
        "level": 37,
        "moveId": "pk_waterfall",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_soak",
        "source": "level"
      },
      {
        "level": 51,
        "moveId": "pk_megahorn",
        "source": "level"
      },
      {
        "level": 58,
        "moveId": "pk_horn_drill",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_metronome",
      "pk_thunder_wave",
      "pk_substitute",
      "pk_surf",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "szanko_szabi": {
    "pokemonId": 120,
    "dexNumber": 120,
    "type": "Fröccs",
    "baseHp": 30,
    "baseAtk": 45,
    "baseDef": 55,
    "baseSpAtk": 70,
    "baseSpDef": 55,
    "baseSpd": 85,
    "baseExperience": 129,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "illuminate",
        "isHidden": false
      },
      {
        "id": "natural-cure",
        "isHidden": false
      },
      {
        "id": "analytic",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "teli_tamas",
    "evolveLevel": 16,
    "moves": [
      "pk_harden",
      "pk_tackle",
      "pk_water_gun"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_confuse_ray",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_rapid_spin",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_minimize",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_psybeam",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_brine",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_power_gem",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_psychic",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_surf",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_recover",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_cosmic_power",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_hydro_pump",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_cut",
      "pk_surf",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_aqua_jet",
      "pk_power_up_punch",
      "pk_hydro_pump",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "teli_tamas": {
    "pokemonId": 121,
    "dexNumber": 121,
    "type": "Fröccs",
    "secondaryType": "Büro",
    "baseHp": 60,
    "baseAtk": 75,
    "baseDef": 85,
    "baseSpAtk": 100,
    "baseSpDef": 85,
    "baseSpd": 115,
    "baseExperience": 198,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spd": 2
    },
    "abilities": [
      {
        "id": "illuminate",
        "isHidden": false
      },
      {
        "id": "natural-cure",
        "isHidden": false
      },
      {
        "id": "analytic",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "szanko_szabi",
    "moves": [
      "pk_surf",
      "pk_swift",
      "pk_tackle",
      "pk_water_gun"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_brine",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_confuse_ray",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_cosmic_power",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_minimize",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_power_gem",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_psybeam",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_psychic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_rapid_spin",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_recover",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_surf",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_fissure",
      "pk_psychic",
      "pk_teleport",
      "pk_double_team",
      "pk_reflect",
      "pk_dream_eater",
      "pk_rest",
      "pk_psywave",
      "pk_explosion",
      "pk_fly",
      "pk_surf",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_aqua_jet",
      "pk_x_scissor",
      "pk_hydro_pump",
      "pk_wood_hammer"
    ]
  },
  "kockasfulu_kalman": {
    "pokemonId": 122,
    "dexNumber": 122,
    "type": "Büro",
    "secondaryType": "Hungarikum",
    "baseHp": 40,
    "baseAtk": 45,
    "baseDef": 65,
    "baseSpAtk": 100,
    "baseSpDef": 120,
    "baseSpd": 90,
    "baseExperience": 175,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "spDef": 1
    },
    "abilities": [
      {
        "id": "soundproof",
        "isHidden": false
      },
      {
        "id": "filter",
        "isHidden": false
      },
      {
        "id": "technician",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_pound",
      "pk_power_swap",
      "pk_quick_guard",
      "pk_wide_guard"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_baton_pass",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_encore",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_guard_swap",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_power_swap",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_guard",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wide_guard",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_role_play",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_recycle",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_psybeam",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_mimic",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_reflect",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_safeguard",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_sucker_punch",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_dazzling_gleam",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_psychic",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_teeter_dance",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_ice_beam",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_psychic",
      "pk_teleport",
      "pk_reflect",
      "pk_fire_blast",
      "pk_dream_eater",
      "pk_sky_attack",
      "pk_rest",
      "pk_psywave",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_draining_kiss",
      "pk_hurricane",
      "pk_moonblast",
      "pk_knock_off"
    ]
  },
  "ejjelőr_edmond": {
    "pokemonId": 123,
    "dexNumber": 123,
    "type": "Rágcsáló",
    "secondaryType": "Galamb",
    "baseHp": 70,
    "baseAtk": 110,
    "baseDef": 80,
    "baseSpAtk": 55,
    "baseSpDef": 80,
    "baseSpd": 105,
    "baseExperience": 190,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "swarm",
        "isHidden": false
      },
      {
        "id": "technician",
        "isHidden": false
      },
      {
        "id": "steadfast",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "branchEvolutions": [],
    "moves": [
      "pk_leer",
      "pk_quick_attack",
      "pk_fury_cutter"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_fury_cutter",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_false_swipe",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_wing_attack",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_double_team",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_double_hit",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_slash",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_air_slash",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_x_scissor",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_swords_dance",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_take_down",
      "pk_blizzard",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_swift",
      "pk_sky_attack",
      "pk_rest",
      "pk_fly",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_x_scissor",
      "pk_hurricane",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "gellert_banya": {
    "pokemonId": 124,
    "dexNumber": 124,
    "type": "Fagyos",
    "secondaryType": "Büro",
    "baseHp": 65,
    "baseAtk": 50,
    "baseDef": 35,
    "baseSpAtk": 115,
    "baseSpDef": 95,
    "baseSpd": 95,
    "baseExperience": 173,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1
    },
    "abilities": [
      {
        "id": "oblivious",
        "isHidden": false
      },
      {
        "id": "forewarn",
        "isHidden": false
      },
      {
        "id": "dry-skin",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_lick",
      "pk_pound",
      "pk_powder_snow",
      "pk_sweet_kiss"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_lick",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_powder_snow",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_kiss",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_sing",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_fake_tears",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_ice_punch",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_psychic",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_lovely_kiss",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_mean_look",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_perish_song",
        "source": "level"
      },
      {
        "level": 58,
        "moveId": "pk_blizzard",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_ice_beam",
      "pk_blizzard",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_psychic",
      "pk_teleport",
      "pk_reflect",
      "pk_metronome",
      "pk_dream_eater",
      "pk_rest",
      "pk_thunder_wave",
      "pk_psywave",
      "pk_substitute",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "repontos_robi": {
    "pokemonId": 125,
    "dexNumber": 125,
    "type": "Trafó",
    "baseHp": 65,
    "baseAtk": 83,
    "baseDef": 57,
    "baseSpAtk": 95,
    "baseSpDef": 85,
    "baseSpd": 105,
    "baseExperience": 186,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "static",
        "isHidden": false
      },
      {
        "id": "vital-spirit",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_charge",
      "pk_leer",
      "pk_quick_attack",
      "pk_thunder_shock"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_charge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_shock",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_shock_wave",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_thunder_wave",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_thunder_punch",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_discharge",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_low_kick",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_thunderbolt",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 58,
        "moveId": "pk_thunder",
        "source": "level"
      },
      {
        "level": 64,
        "moveId": "pk_giga_impact",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_mega_drain",
      "pk_thunderbolt",
      "pk_thunder",
      "pk_earthquake",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_thunder_wave",
      "pk_psywave",
      "pk_cut",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "bogracsos_bela": {
    "pokemonId": 126,
    "dexNumber": 126,
    "type": "Paprika",
    "baseHp": 65,
    "baseAtk": 95,
    "baseDef": 57,
    "baseSpAtk": 100,
    "baseSpDef": 85,
    "baseSpd": 93,
    "baseExperience": 188,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1
    },
    "abilities": [
      {
        "id": "flame-body",
        "isHidden": false
      },
      {
        "id": "vital-spirit",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_ember",
      "pk_leer",
      "pk_smog",
      "pk_smokescreen"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smog",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smokescreen",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_clear_smog",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_flame_wheel",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_confuse_ray",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_fire_punch",
        "source": "level"
      },
      {
        "level": 34,
        "moveId": "pk_lava_plume",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_low_kick",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_flamethrower",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_sunny_day",
        "source": "level"
      },
      {
        "level": 58,
        "moveId": "pk_fire_blast",
        "source": "level"
      },
      {
        "level": 64,
        "moveId": "pk_hyper_beam",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_fissure",
      "pk_double_team",
      "pk_fire_blast",
      "pk_dream_eater",
      "pk_explosion",
      "pk_fly",
      "pk_flamethrower",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_flare_blitz",
      "pk_wood_hammer"
    ]
  },
  "susu_sarkany": {
    "pokemonId": 127,
    "dexNumber": 127,
    "type": "Rágcsáló",
    "baseHp": 65,
    "baseAtk": 125,
    "baseDef": 100,
    "baseSpAtk": 55,
    "baseSpDef": 70,
    "baseSpd": 85,
    "baseExperience": 190,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "hyper-cutter",
        "isHidden": false
      },
      {
        "id": "mold-breaker",
        "isHidden": false
      },
      {
        "id": "moxie",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_harden",
      "pk_vice_grip",
      "pk_focus_energy"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_vice_grip",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_bind",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_seismic_toss",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_bug_bite",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_storm_throw",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_double_hit",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_vital_throw",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_x_scissor",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_strength",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_swords_dance",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_submission",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_guillotine",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_superpower",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_ice_beam",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_x_scissor",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "matrai_farkasember": {
    "pokemonId": 128,
    "dexNumber": 128,
    "type": "Átlag",
    "baseHp": 75,
    "baseAtk": 100,
    "baseDef": 95,
    "baseSpAtk": 40,
    "baseSpDef": 70,
    "baseSpd": 110,
    "baseExperience": 186,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "intimidate",
        "isHidden": false
      },
      {
        "id": "anger-point",
        "isHidden": false
      },
      {
        "id": "sheer-force",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_tackle",
      "pk_tail_whip",
      "pk_work_up"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_work_up",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_payback",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_assurance",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_horn_attack",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_zen_headbutt",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_raging_bull",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_rest",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_swagger",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_thrash",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_giga_impact",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_mega_kick",
      "pk_body_slam",
      "pk_take_down",
      "pk_blizzard",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_double_team",
      "pk_metronome",
      "pk_self_destruct",
      "pk_swift",
      "pk_soft_boiled",
      "pk_rest",
      "pk_explosion",
      "pk_substitute",
      "pk_cut",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "kód_krisz": {
    "pokemonId": 129,
    "dexNumber": 129,
    "type": "Fröccs",
    "baseHp": 20,
    "baseAtk": 10,
    "baseDef": 55,
    "baseSpAtk": 15,
    "baseSpDef": 20,
    "baseSpd": 80,
    "baseExperience": 76,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "swift-swim",
        "isHidden": false
      },
      {
        "id": "rattled",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "balatoni_harcsaszorny",
    "evolveLevel": 20,
    "moves": [
      "pk_splash"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_splash",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_flail",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_metronome",
      "pk_thunder_wave",
      "pk_substitute",
      "pk_surf",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "balatoni_harcsaszorny": {
    "pokemonId": 130,
    "dexNumber": 130,
    "type": "Fröccs",
    "secondaryType": "Galamb",
    "baseHp": 95,
    "baseAtk": 125,
    "baseDef": 79,
    "baseSpAtk": 60,
    "baseSpDef": 100,
    "baseSpd": 81,
    "baseExperience": 205,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "intimidate",
        "isHidden": false
      },
      {
        "id": "moxie",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "kód_krisz",
    "moves": [
      "pk_splash",
      "pk_tackle",
      "pk_twister",
      "pk_whirlpool"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_bite",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_flail",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_splash",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_twister",
        "source": "level"
      },
      {
        "level": 4,
        "moveId": "pk_whirlpool",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_ice_fang",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_brine",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 21,
        "moveId": "pk_waterfall",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_crunch",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_aqua_tail",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_dragon_dance",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_hurricane",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_thrash",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_hyper_beam",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_sky_attack",
      "pk_psywave",
      "pk_cut",
      "pk_fly",
      "pk_surf",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_aqua_jet",
      "pk_power_up_punch",
      "pk_hurricane",
      "pk_hydro_pump",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "hanyistok": {
    "pokemonId": 131,
    "dexNumber": 131,
    "type": "Fröccs",
    "secondaryType": "Fagyos",
    "baseHp": 130,
    "baseAtk": 85,
    "baseDef": 80,
    "baseSpAtk": 85,
    "baseSpDef": 95,
    "baseSpd": 60,
    "baseExperience": 203,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "water-absorb",
        "isHidden": false
      },
      {
        "id": "shell-armor",
        "isHidden": false
      },
      {
        "id": "hydration",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_growl",
      "pk_water_gun",
      "pk_sing"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_sing",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_mist",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_life_dew",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_ice_shard",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_confuse_ray",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_brine",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_body_slam",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_ice_beam",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_perish_song",
        "source": "level"
      },
      {
        "level": 65,
        "moveId": "pk_sheer_cold",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_ice_beam",
      "pk_blizzard",
      "pk_submission",
      "pk_solar_beam",
      "pk_fissure",
      "pk_double_team",
      "pk_dream_eater",
      "pk_explosion",
      "pk_fly",
      "pk_surf",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_aqua_jet",
      "pk_x_scissor",
      "pk_hydro_pump",
      "pk_wood_hammer"
    ]
  },
  "parkolo_pista": {
    "pokemonId": 132,
    "dexNumber": 132,
    "type": "Átlag",
    "baseHp": 48,
    "baseAtk": 48,
    "baseDef": 48,
    "baseSpAtk": 48,
    "baseSpDef": 48,
    "baseSpd": 48,
    "baseExperience": 109,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "limber",
        "isHidden": false
      },
      {
        "id": "imposter",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_transform"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_transform",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_mega_kick",
      "pk_body_slam",
      "pk_take_down",
      "pk_ice_beam",
      "pk_hyper_beam",
      "pk_counter",
      "pk_rage",
      "pk_dragon_rage",
      "pk_dig",
      "pk_double_team",
      "pk_reflect",
      "pk_metronome",
      "pk_self_destruct",
      "pk_fire_blast",
      "pk_swift",
      "pk_soft_boiled",
      "pk_sky_attack",
      "pk_explosion",
      "pk_rock_slide",
      "pk_substitute",
      "pk_cut",
      "pk_surf",
      "pk_strength",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "pad_pali": {
    "pokemonId": 133,
    "dexNumber": 133,
    "type": "Átlag",
    "baseHp": 55,
    "baseAtk": 55,
    "baseDef": 50,
    "baseSpAtk": 45,
    "baseSpDef": 65,
    "baseSpd": 55,
    "baseExperience": 124,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spDef": 1
    },
    "abilities": [
      {
        "id": "run-away",
        "isHidden": false
      },
      {
        "id": "adaptability",
        "isHidden": false
      },
      {
        "id": "anticipation",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "matra_lido",
    "evolveLevel": 16,
    "branchEvolutions": [
      {
        "speciesId": "matra_lido",
        "level": 25,
        "label": "Balatoni Fröccs-Róka"
      },
      {
        "speciesId": "metrogazda_milan",
        "level": 25,
        "label": "Metrógazda Villám-Róka"
      },
      {
        "speciesId": "kurtoskalacsos_kelemen",
        "level": 25,
        "label": "Kürtőskalácsos Parázs-Róka"
      }
    ],
    "moves": [
      "pk_helping_hand",
      "pk_tackle",
      "pk_tail_whip",
      "pk_sand_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_baby_doll_eyes",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_baton_pass",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_last_resort",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_mega_kick",
      "pk_body_slam",
      "pk_take_down",
      "pk_blizzard",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_double_team",
      "pk_metronome",
      "pk_self_destruct",
      "pk_swift",
      "pk_soft_boiled",
      "pk_rest",
      "pk_explosion",
      "pk_substitute",
      "pk_cut",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "matra_lido": {
    "pokemonId": 134,
    "dexNumber": 134,
    "type": "Fröccs",
    "baseHp": 130,
    "baseAtk": 65,
    "baseDef": 60,
    "baseSpAtk": 110,
    "baseSpDef": 95,
    "baseSpd": 65,
    "baseExperience": 200,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "hp": 2
    },
    "abilities": [
      {
        "id": "water-absorb",
        "isHidden": false
      },
      {
        "id": "hydration",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "pad_pali",
    "moves": [
      "pk_tackle",
      "pk_tail_whip",
      "pk_take_down",
      "pk_sand_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_water_gun",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_baton_pass",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_baby_doll_eyes",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_haze",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_water_pulse",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_aurora_beam",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_aqua_ring",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_muddy_water",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_acid_armor",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_last_resort",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_metronome",
      "pk_thunder_wave",
      "pk_substitute",
      "pk_surf",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "metrogazda_milan": {
    "pokemonId": 135,
    "dexNumber": 135,
    "type": "Trafó",
    "baseHp": 65,
    "baseAtk": 65,
    "baseDef": 60,
    "baseSpAtk": 110,
    "baseSpDef": 95,
    "baseSpd": 130,
    "baseExperience": 200,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "spd": 2
    },
    "abilities": [
      {
        "id": "volt-absorb",
        "isHidden": false
      },
      {
        "id": "quick-feet",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "pad_pali",
    "moves": [
      "pk_tackle",
      "pk_tail_whip",
      "pk_take_down",
      "pk_sand_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_thunder_shock",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_baton_pass",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_baby_doll_eyes",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_thunder_wave",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_double_kick",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_thunder_fang",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_pin_missile",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_discharge",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_thunder",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_last_resort",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_mega_drain",
      "pk_thunderbolt",
      "pk_thunder",
      "pk_earthquake",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_thunder_wave",
      "pk_psywave",
      "pk_cut",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "kurtoskalacsos_kelemen": {
    "pokemonId": 136,
    "dexNumber": 136,
    "type": "Paprika",
    "baseHp": 65,
    "baseAtk": 130,
    "baseDef": 60,
    "baseSpAtk": 95,
    "baseSpDef": 110,
    "baseSpd": 65,
    "baseExperience": 200,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "flash-fire",
        "isHidden": false
      },
      {
        "id": "guts",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "pad_pali",
    "moves": [
      "pk_tackle",
      "pk_tail_whip",
      "pk_take_down",
      "pk_sand_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_ember",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_baton_pass",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_baby_doll_eyes",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_smog",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_fire_fang",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_fire_spin",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_lava_plume",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_flare_blitz",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_last_resort",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_fissure",
      "pk_double_team",
      "pk_fire_blast",
      "pk_dream_eater",
      "pk_explosion",
      "pk_fly",
      "pk_flamethrower",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_flare_blitz",
      "pk_wood_hammer"
    ]
  },
  "bevasarlokocsis_bandi": {
    "pokemonId": 137,
    "dexNumber": 137,
    "type": "Átlag",
    "baseHp": 65,
    "baseAtk": 60,
    "baseDef": 70,
    "baseSpAtk": 85,
    "baseSpDef": 75,
    "baseSpd": 40,
    "baseExperience": 150,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1
    },
    "abilities": [
      {
        "id": "trace",
        "isHidden": false
      },
      {
        "id": "download",
        "isHidden": false
      },
      {
        "id": "analytic",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_conversion",
      "pk_tackle",
      "pk_recycle"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_conversion",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_recycle",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_magnet_rise",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_thunder_shock",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_psybeam",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_conversion_2",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_recover",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_discharge",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_tri_attack",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_lock_on",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_zap_cannon",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_mega_kick",
      "pk_body_slam",
      "pk_take_down",
      "pk_ice_beam",
      "pk_hyper_beam",
      "pk_counter",
      "pk_rage",
      "pk_dragon_rage",
      "pk_dig",
      "pk_double_team",
      "pk_reflect",
      "pk_metronome",
      "pk_self_destruct",
      "pk_fire_blast",
      "pk_swift",
      "pk_soft_boiled",
      "pk_sky_attack",
      "pk_explosion",
      "pk_rock_slide",
      "pk_substitute",
      "pk_cut",
      "pk_surf",
      "pk_strength",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "vasgyuro_vikt": {
    "pokemonId": 138,
    "dexNumber": 138,
    "type": "Tégla",
    "secondaryType": "Fröccs",
    "baseHp": 35,
    "baseAtk": 40,
    "baseDef": 100,
    "baseSpAtk": 90,
    "baseSpDef": 55,
    "baseSpd": 35,
    "baseExperience": 135,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "swift-swim",
        "isHidden": false
      },
      {
        "id": "shell-armor",
        "isHidden": false
      },
      {
        "id": "weak-armor",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "fal_ferenc",
    "evolveLevel": 40,
    "moves": [
      "pk_bind",
      "pk_withdraw",
      "pk_rollout"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_bind",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_withdraw",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_rollout",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_mud_shot",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_ancient_power",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_brine",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_rock_blast",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_surf",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_shell_smash",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_hydro_pump",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_take_down",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_blizzard",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_swift",
      "pk_rest",
      "pk_rock_slide",
      "pk_surf",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_aqua_jet",
      "pk_flare_blitz",
      "pk_hydro_pump",
      "pk_flash_cannon",
      "pk_stone_edge"
    ]
  },
  "fal_ferenc": {
    "pokemonId": 139,
    "dexNumber": 139,
    "type": "Tégla",
    "secondaryType": "Fröccs",
    "baseHp": 70,
    "baseAtk": 60,
    "baseDef": 125,
    "baseSpAtk": 115,
    "baseSpDef": 70,
    "baseSpd": 55,
    "baseExperience": 188,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "def": 2
    },
    "abilities": [
      {
        "id": "swift-swim",
        "isHidden": false
      },
      {
        "id": "shell-armor",
        "isHidden": false
      },
      {
        "id": "weak-armor",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "vasgyuro_vikt",
    "moves": [
      "pk_bind",
      "pk_rollout",
      "pk_sand_attack",
      "pk_withdraw"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_crunch",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_bind",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_rollout",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_withdraw",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_mud_shot",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_ancient_power",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_brine",
        "source": "level"
      },
      {
        "level": 43,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 49,
        "moveId": "pk_rock_blast",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_surf",
        "source": "level"
      },
      {
        "level": 63,
        "moveId": "pk_shell_smash",
        "source": "level"
      },
      {
        "level": 70,
        "moveId": "pk_hydro_pump",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_metronome",
      "pk_thunder_wave",
      "pk_rock_slide",
      "pk_substitute",
      "pk_surf",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hydro_pump",
      "pk_brick_break",
      "pk_stone_edge"
    ]
  },
  "gepes_gergo": {
    "pokemonId": 140,
    "dexNumber": 140,
    "type": "Tégla",
    "secondaryType": "Fröccs",
    "baseHp": 30,
    "baseAtk": 80,
    "baseDef": 90,
    "baseSpAtk": 55,
    "baseSpDef": 45,
    "baseSpd": 55,
    "baseExperience": 135,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "def": 1
    },
    "abilities": [
      {
        "id": "swift-swim",
        "isHidden": false
      },
      {
        "id": "battle-armor",
        "isHidden": false
      },
      {
        "id": "weak-armor",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "hordo_henrik",
    "evolveLevel": 40,
    "moves": [
      "pk_absorb",
      "pk_harden",
      "pk_scratch"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_aqua_jet",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_mud_shot",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_ancient_power",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_brine",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_leech_life",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_liquidation",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_metal_sound",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_stone_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_psywave",
      "pk_rock_slide",
      "pk_cut",
      "pk_surf",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_aqua_jet",
      "pk_power_up_punch",
      "pk_hydro_pump",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "hordo_henrik": {
    "pokemonId": 141,
    "dexNumber": 141,
    "type": "Tégla",
    "secondaryType": "Fröccs",
    "baseHp": 60,
    "baseAtk": 115,
    "baseDef": 105,
    "baseSpAtk": 65,
    "baseSpDef": 70,
    "baseSpd": 80,
    "baseExperience": 188,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "swift-swim",
        "isHidden": false
      },
      {
        "id": "battle-armor",
        "isHidden": false
      },
      {
        "id": "weak-armor",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "gepes_gergo",
    "moves": [
      "pk_harden",
      "pk_night_slash",
      "pk_sand_attack",
      "pk_scratch"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_slash",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_feint",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_night_slash",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_aqua_jet",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_mud_shot",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_ancient_power",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_brine",
        "source": "level"
      },
      {
        "level": 43,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 49,
        "moveId": "pk_leech_life",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_liquidation",
        "source": "level"
      },
      {
        "level": 63,
        "moveId": "pk_metal_sound",
        "source": "level"
      },
      {
        "level": 70,
        "moveId": "pk_stone_edge",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_fissure",
      "pk_double_team",
      "pk_dream_eater",
      "pk_explosion",
      "pk_rock_slide",
      "pk_fly",
      "pk_surf",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_aqua_jet",
      "pk_x_scissor",
      "pk_hydro_pump",
      "pk_wood_hammer",
      "pk_stone_edge"
    ]
  },
  "rezfaszu_bagoly": {
    "pokemonId": 142,
    "dexNumber": 142,
    "type": "Tégla",
    "secondaryType": "Galamb",
    "baseHp": 80,
    "baseAtk": 105,
    "baseDef": 65,
    "baseSpAtk": 60,
    "baseSpDef": 75,
    "baseSpd": 130,
    "baseExperience": 196,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "spd": 1
    },
    "abilities": [
      {
        "id": "rock-head",
        "isHidden": false
      },
      {
        "id": "pressure",
        "isHidden": false
      },
      {
        "id": "unnerve",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_ancient_power",
      "pk_bite",
      "pk_supersonic"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_ancient_power",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_wing_attack",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_scary_face",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_rock_slide",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_roar",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_crunch",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_iron_head",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_stone_edge",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_hyper_beam",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_giga_impact",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_ice_beam",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_fly",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off",
      "pk_stone_edge"
    ]
  },
  "markolab": {
    "pokemonId": 143,
    "dexNumber": 143,
    "type": "Átlag",
    "baseHp": 160,
    "baseAtk": 110,
    "baseDef": 65,
    "baseSpAtk": 65,
    "baseSpDef": 110,
    "baseSpd": 30,
    "baseExperience": 205,
    "catchRate": 60,
    "isLegendary": false,
    "evYield": {
      "hp": 1
    },
    "abilities": [
      {
        "id": "immunity",
        "isHidden": false
      },
      {
        "id": "thick-fat",
        "isHidden": false
      },
      {
        "id": "gluttony",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_screech",
      "pk_stockpile",
      "pk_swallow",
      "pk_tackle"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_block",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_flail",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fling",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_last_resort",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_lick",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_metronome",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_recycle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_stockpile",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swallow",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_yawn",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_rest",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_sleep_talk",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_snore",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_crunch",
        "source": "level"
      },
      {
        "level": 28,
        "moveId": "pk_body_slam",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_heavy_slam",
        "source": "level"
      },
      {
        "level": 36,
        "moveId": "pk_amnesia",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_high_horsepower",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_hammer_arm",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_belly_drum",
        "source": "level"
      },
      {
        "level": 52,
        "moveId": "pk_belch",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_giga_impact",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_mega_kick",
      "pk_body_slam",
      "pk_take_down",
      "pk_blizzard",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_double_team",
      "pk_metronome",
      "pk_self_destruct",
      "pk_swift",
      "pk_soft_boiled",
      "pk_rest",
      "pk_explosion",
      "pk_substitute",
      "pk_cut",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "vasorru_baba": {
    "pokemonId": 144,
    "dexNumber": 144,
    "type": "Fagyos",
    "secondaryType": "Galamb",
    "baseHp": 90,
    "baseAtk": 85,
    "baseDef": 100,
    "baseSpAtk": 95,
    "baseSpDef": 125,
    "baseSpd": 85,
    "baseExperience": 220,
    "catchRate": 3,
    "isLegendary": true,
    "evYield": {
      "spDef": 1
    },
    "abilities": [
      {
        "id": "pressure",
        "isHidden": false
      },
      {
        "id": "snow-cloak",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_gust",
      "pk_mist",
      "pk_powder_snow"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_gust",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mist",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_powder_snow",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_reflect",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_ice_shard",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_ancient_power",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_tailwind",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_freeze_dry",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_roost",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_ice_beam",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_snowscape",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_hurricane",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_haze",
        "source": "level"
      },
      {
        "level": 65,
        "moveId": "pk_blizzard",
        "source": "level"
      },
      {
        "level": 70,
        "moveId": "pk_sheer_cold",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_ice_beam",
      "pk_blizzard",
      "pk_hyper_beam",
      "pk_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_metronome",
      "pk_sky_attack",
      "pk_thunder_wave",
      "pk_substitute",
      "pk_fly",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hurricane",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "griffmadar": {
    "pokemonId": 145,
    "dexNumber": 145,
    "type": "Trafó",
    "secondaryType": "Galamb",
    "baseHp": 90,
    "baseAtk": 90,
    "baseDef": 85,
    "baseSpAtk": 125,
    "baseSpDef": 90,
    "baseSpd": 100,
    "baseExperience": 220,
    "catchRate": 3,
    "isLegendary": true,
    "evYield": {
      "spAtk": 1
    },
    "abilities": [
      {
        "id": "pressure",
        "isHidden": false
      },
      {
        "id": "static",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_peck",
      "pk_thunder_wave",
      "pk_thunder_shock"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_peck",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_wave",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_thunder_shock",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_pluck",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_ancient_power",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_charge",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_drill_peck",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_roost",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_discharge",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_thunder",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_detect",
        "source": "level"
      },
      {
        "level": 65,
        "moveId": "pk_magnetic_flux",
        "source": "level"
      },
      {
        "level": 70,
        "moveId": "pk_zap_cannon",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_mega_drain",
      "pk_thunderbolt",
      "pk_thunder",
      "pk_earthquake",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_sky_attack",
      "pk_thunder_wave",
      "pk_psywave",
      "pk_cut",
      "pk_fly",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_hurricane",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "ludverc": {
    "pokemonId": 146,
    "dexNumber": 146,
    "type": "Paprika",
    "secondaryType": "Galamb",
    "baseHp": 90,
    "baseAtk": 100,
    "baseDef": 90,
    "baseSpAtk": 125,
    "baseSpDef": 85,
    "baseSpd": 90,
    "baseExperience": 220,
    "catchRate": 3,
    "isLegendary": true,
    "evYield": {
      "spAtk": 1
    },
    "abilities": [
      {
        "id": "pressure",
        "isHidden": false
      },
      {
        "id": "flame-body",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_gust",
      "pk_leer",
      "pk_ember"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_gust",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_safeguard",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_wing_attack",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_ancient_power",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_incinerate",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_air_slash",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_roost",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_heat_wave",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_sunny_day",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_hurricane",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_endure",
        "source": "level"
      },
      {
        "level": 65,
        "moveId": "pk_overheat",
        "source": "level"
      },
      {
        "level": 70,
        "moveId": "pk_sky_attack",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_razor_wind",
      "pk_water_gun",
      "pk_submission",
      "pk_solar_beam",
      "pk_fissure",
      "pk_double_team",
      "pk_fire_blast",
      "pk_dream_eater",
      "pk_sky_attack",
      "pk_explosion",
      "pk_fly",
      "pk_flamethrower",
      "pk_shadow_ball",
      "pk_dark_pulse",
      "pk_x_scissor",
      "pk_hurricane",
      "pk_flare_blitz",
      "pk_wood_hammer"
    ]
  },
  "gyik_gyuri": {
    "pokemonId": 147,
    "dexNumber": 147,
    "type": "Kriptid",
    "baseHp": 41,
    "baseAtk": 64,
    "baseDef": 45,
    "baseSpAtk": 50,
    "baseSpDef": 50,
    "baseSpd": 50,
    "baseExperience": 114,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "atk": 1
    },
    "abilities": [
      {
        "id": "shed-skin",
        "isHidden": false
      },
      {
        "id": "marvel-scale",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "sarkany_saci",
    "evolveLevel": 30,
    "moves": [
      "pk_leer",
      "pk_wrap",
      "pk_twister"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_twister",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_thunder_wave",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_dragon_tail",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_slam",
        "source": "level"
      },
      {
        "level": 31,
        "moveId": "pk_aqua_tail",
        "source": "level"
      },
      {
        "level": 35,
        "moveId": "pk_dragon_rush",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_safeguard",
        "source": "level"
      },
      {
        "level": 45,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_dragon_dance",
        "source": "level"
      },
      {
        "level": 55,
        "moveId": "pk_outrage",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_hyper_beam",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_swords_dance",
      "pk_body_slam",
      "pk_ice_beam",
      "pk_counter",
      "pk_dragon_rage",
      "pk_dig",
      "pk_reflect",
      "pk_fire_blast",
      "pk_sky_attack",
      "pk_rock_slide",
      "pk_surf",
      "pk_sludge_bomb",
      "pk_dazzling_gleam",
      "pk_hurricane",
      "pk_knock_off"
    ]
  },
  "sarkany_saci": {
    "pokemonId": 148,
    "dexNumber": 148,
    "type": "Kriptid",
    "baseHp": 61,
    "baseAtk": 84,
    "baseDef": 65,
    "baseSpAtk": 70,
    "baseSpDef": 70,
    "baseSpd": 70,
    "baseExperience": 160,
    "catchRate": 90,
    "isLegendary": false,
    "evYield": {
      "atk": 2
    },
    "abilities": [
      {
        "id": "shed-skin",
        "isHidden": false
      },
      {
        "id": "marvel-scale",
        "isHidden": true
      }
    ],
    "evolutionStage": 2,
    "evolvesFrom": "gyik_gyuri",
    "evolvesTo": "csodaszarvas",
    "evolveLevel": 55,
    "moves": [
      "pk_leer",
      "pk_thunder_wave",
      "pk_twister",
      "pk_wrap"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_wave",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_twister",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_dragon_tail",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_slam",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_aqua_tail",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_dragon_rush",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_safeguard",
        "source": "level"
      },
      {
        "level": 53,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_dragon_dance",
        "source": "level"
      },
      {
        "level": 67,
        "moveId": "pk_outrage",
        "source": "level"
      },
      {
        "level": 74,
        "moveId": "pk_hyper_beam",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_take_down",
      "pk_blizzard",
      "pk_dragon_rage",
      "pk_thunderbolt",
      "pk_psychic",
      "pk_swift",
      "pk_rest",
      "pk_strength",
      "pk_protect",
      "pk_draining_kiss",
      "pk_flare_blitz",
      "pk_flash_cannon"
    ]
  },
  "csodaszarvas": {
    "pokemonId": 149,
    "dexNumber": 149,
    "type": "Kriptid",
    "secondaryType": "Galamb",
    "baseHp": 91,
    "baseAtk": 134,
    "baseDef": 95,
    "baseSpAtk": 100,
    "baseSpDef": 100,
    "baseSpd": 80,
    "baseExperience": 228,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "atk": 3
    },
    "abilities": [
      {
        "id": "inner-focus",
        "isHidden": false
      },
      {
        "id": "multiscale",
        "isHidden": true
      }
    ],
    "evolutionStage": 3,
    "evolvesFrom": "sarkany_saci",
    "moves": [
      "pk_thunder_wave",
      "pk_twister",
      "pk_wing_attack",
      "pk_wrap"
    ],
    "levelUpLearnset": [
      {
        "level": 0,
        "moveId": "pk_hurricane",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_extreme_speed",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fire_punch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_roost",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_punch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_wave",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_twister",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wing_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 15,
        "moveId": "pk_dragon_tail",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_slam",
        "source": "level"
      },
      {
        "level": 33,
        "moveId": "pk_aqua_tail",
        "source": "level"
      },
      {
        "level": 39,
        "moveId": "pk_dragon_rush",
        "source": "level"
      },
      {
        "level": 41,
        "moveId": "pk_outrage",
        "source": "level"
      },
      {
        "level": 46,
        "moveId": "pk_safeguard",
        "source": "level"
      },
      {
        "level": 53,
        "moveId": "pk_rain_dance",
        "source": "level"
      },
      {
        "level": 62,
        "moveId": "pk_dragon_dance",
        "source": "level"
      },
      {
        "level": 80,
        "moveId": "pk_hyper_beam",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_kick",
      "pk_hyper_beam",
      "pk_rage",
      "pk_dragon_rage",
      "pk_thunder",
      "pk_teleport",
      "pk_metronome",
      "pk_sky_attack",
      "pk_thunder_wave",
      "pk_substitute",
      "pk_fly",
      "pk_giga_drain",
      "pk_aqua_jet",
      "pk_hurricane",
      "pk_hydro_pump",
      "pk_brick_break"
    ]
  },
  "blaha_csaszar": {
    "pokemonId": 150,
    "dexNumber": 150,
    "type": "Büro",
    "baseHp": 106,
    "baseAtk": 110,
    "baseDef": 90,
    "baseSpAtk": 154,
    "baseSpDef": 90,
    "baseSpd": 130,
    "baseExperience": 258,
    "catchRate": 3,
    "isLegendary": true,
    "evYield": {
      "spAtk": 1
    },
    "abilities": [
      {
        "id": "pressure",
        "isHidden": false
      },
      {
        "id": "unnerve",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_confusion",
      "pk_disable",
      "pk_life_dew",
      "pk_swift"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_life_dew",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 8,
        "moveId": "pk_ancient_power",
        "source": "level"
      },
      {
        "level": 16,
        "moveId": "pk_psycho_cut",
        "source": "level"
      },
      {
        "level": 24,
        "moveId": "pk_safeguard",
        "source": "level"
      },
      {
        "level": 32,
        "moveId": "pk_amnesia",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_aura_sphere",
        "source": "level"
      },
      {
        "level": 48,
        "moveId": "pk_psychic",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_guard_swap",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_power_swap",
        "source": "level"
      },
      {
        "level": 64,
        "moveId": "pk_mist",
        "source": "level"
      },
      {
        "level": 72,
        "moveId": "pk_psystrike",
        "source": "level"
      },
      {
        "level": 80,
        "moveId": "pk_recover",
        "source": "level"
      },
      {
        "level": 88,
        "moveId": "pk_future_sight",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_toxic",
      "pk_bubble_beam",
      "pk_mega_drain",
      "pk_earthquake",
      "pk_psychic",
      "pk_teleport",
      "pk_reflect",
      "pk_self_destruct",
      "pk_soft_boiled",
      "pk_dream_eater",
      "pk_rest",
      "pk_psywave",
      "pk_cut",
      "pk_flamethrower",
      "pk_iron_head",
      "pk_power_up_punch",
      "pk_moonblast",
      "pk_stone_edge"
    ]
  },
  "foldalatti_mici": {
    "pokemonId": 151,
    "dexNumber": 151,
    "type": "Büro",
    "baseHp": 100,
    "baseAtk": 100,
    "baseDef": 100,
    "baseSpAtk": 100,
    "baseSpDef": 100,
    "baseSpd": 100,
    "baseExperience": 300,
    "catchRate": 45,
    "isLegendary": true,
    "evYield": {
      "hp": 3
    },
    "abilities": [
      {
        "id": "synchronize",
        "isHidden": false
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_pound",
      "pk_reflect_type"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_reflect_type",
        "source": "level"
      },
      {
        "level": 10,
        "moveId": "pk_amnesia",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_baton_pass",
        "source": "level"
      },
      {
        "level": 30,
        "moveId": "pk_ancient_power",
        "source": "level"
      },
      {
        "level": 40,
        "moveId": "pk_life_dew",
        "source": "level"
      },
      {
        "level": 50,
        "moveId": "pk_nasty_plot",
        "source": "level"
      },
      {
        "level": 60,
        "moveId": "pk_metronome",
        "source": "level"
      },
      {
        "level": 70,
        "moveId": "pk_imprison",
        "source": "level"
      },
      {
        "level": 80,
        "moveId": "pk_transform",
        "source": "level"
      },
      {
        "level": 90,
        "moveId": "pk_aura_sphere",
        "source": "level"
      },
      {
        "level": 100,
        "moveId": "pk_psychic",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_mega_punch",
      "pk_razor_wind",
      "pk_swords_dance",
      "pk_whirlwind",
      "pk_mega_kick",
      "pk_toxic",
      "pk_horn_drill",
      "pk_body_slam",
      "pk_take_down",
      "pk_double_edge",
      "pk_bubble_beam",
      "pk_water_gun",
      "pk_ice_beam",
      "pk_blizzard",
      "pk_hyper_beam",
      "pk_pay_day",
      "pk_submission",
      "pk_counter",
      "pk_seismic_toss",
      "pk_rage",
      "pk_mega_drain",
      "pk_solar_beam",
      "pk_dragon_rage",
      "pk_thunderbolt",
      "pk_thunder",
      "pk_earthquake",
      "pk_fissure",
      "pk_dig",
      "pk_psychic",
      "pk_teleport",
      "pk_mimic",
      "pk_double_team",
      "pk_reflect",
      "pk_bide",
      "pk_metronome",
      "pk_self_destruct",
      "pk_egg_bomb",
      "pk_fire_blast",
      "pk_swift",
      "pk_skull_bash",
      "pk_soft_boiled",
      "pk_dream_eater",
      "pk_sky_attack",
      "pk_rest",
      "pk_thunder_wave",
      "pk_psywave",
      "pk_explosion",
      "pk_rock_slide",
      "pk_tri_attack",
      "pk_substitute",
      "pk_cut",
      "pk_fly",
      "pk_surf",
      "pk_strength",
      "pk_flash",
      "pk_flamethrower",
      "pk_shadow_ball",
      "pk_sludge_bomb",
      "pk_protect",
      "pk_giga_drain",
      "pk_iron_head",
      "pk_dark_pulse",
      "pk_dazzling_gleam",
      "pk_draining_kiss",
      "pk_aqua_jet",
      "pk_power_up_punch",
      "pk_x_scissor",
      "pk_hurricane",
      "pk_flare_blitz",
      "pk_hydro_pump",
      "pk_moonblast",
      "pk_wood_hammer",
      "pk_knock_off",
      "pk_flash_cannon",
      "pk_brick_break",
      "pk_stone_edge"
    ]
  }
};
