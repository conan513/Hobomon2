// Auto-generated from PokeAPI (exact Kanto #1–#150 stats, types, catchRate, EV yield, abilities, evolutions, full level-up + TM learnsets)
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
  evolutionStage: number;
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
    "baseExperience": 64,
    "catchRate": 45,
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
      "pk_tackle",
      "pk_growl",
      "pk_vine_whip",
      "pk_growth"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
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
      "pk_acid_spray",
      "pk_amnesia",
      "pk_attract",
      "pk_body_slam",
      "pk_bullet_seed",
      "pk_charm",
      "pk_curse",
      "pk_cut",
      "pk_double_edge",
      "pk_double_team",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_false_swipe",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_grass_knot",
      "pk_grassy_glide",
      "pk_grassy_terrain",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_knock_off",
      "pk_leaf_storm",
      "pk_light_screen",
      "pk_magical_leaf",
      "pk_power_whip",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_snore",
      "pk_solar_beam",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swords_dance",
      "pk_take_down",
      "pk_tera_blast",
      "pk_toxic",
      "pk_trailblaze",
      "pk_venoshock",
      "pk_weather_ball",
      "pk_work_up"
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
    "baseExperience": 142,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1,
      "spDef": 1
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
      "pk_vine_whip",
      "pk_tackle",
      "pk_growl",
      "pk_growth"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_vine_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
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
      "pk_acid_spray",
      "pk_amnesia",
      "pk_attract",
      "pk_body_slam",
      "pk_bullet_seed",
      "pk_charm",
      "pk_curse",
      "pk_cut",
      "pk_double_edge",
      "pk_double_team",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_false_swipe",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_grass_knot",
      "pk_grassy_glide",
      "pk_grassy_terrain",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_knock_off",
      "pk_leaf_storm",
      "pk_light_screen",
      "pk_magical_leaf",
      "pk_power_whip",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_smash",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_snore",
      "pk_solar_beam",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swords_dance",
      "pk_take_down",
      "pk_tera_blast",
      "pk_toxic",
      "pk_trailblaze",
      "pk_venoshock",
      "pk_weather_ball",
      "pk_work_up"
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
    "baseExperience": 236,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2,
      "spDef": 1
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
      "pk_petal_blizzard",
      "pk_vine_whip",
      "pk_tackle",
      "pk_growl"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_petal_blizzard",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_vine_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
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
      "pk_acid_spray",
      "pk_amnesia",
      "pk_attract",
      "pk_body_slam",
      "pk_bulldoze",
      "pk_bullet_seed",
      "pk_charm",
      "pk_curse",
      "pk_cut",
      "pk_double_edge",
      "pk_double_team",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_false_swipe",
      "pk_flash",
      "pk_frenzy_plant",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_grassy_glide",
      "pk_grassy_terrain",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_knock_off",
      "pk_leaf_storm",
      "pk_light_screen",
      "pk_magical_leaf",
      "pk_outrage",
      "pk_petal_blizzard",
      "pk_poison_jab",
      "pk_power_whip",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_smash",
      "pk_round",
      "pk_safeguard",
      "pk_scary_face",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_snore",
      "pk_solar_beam",
      "pk_stomping_tantrum",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swords_dance",
      "pk_take_down",
      "pk_tera_blast",
      "pk_toxic",
      "pk_trailblaze",
      "pk_venoshock",
      "pk_weather_ball",
      "pk_work_up"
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
    "baseExperience": 62,
    "catchRate": 45,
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
      "pk_scratch",
      "pk_growl",
      "pk_ember",
      "pk_smokescreen"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_attract",
      "pk_beat_up",
      "pk_body_slam",
      "pk_breaking_swipe",
      "pk_brick_break",
      "pk_crunch",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_dragon_claw",
      "pk_dragon_dance",
      "pk_dragon_pulse",
      "pk_dragon_tail",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fire_blast",
      "pk_fire_fang",
      "pk_fire_pledge",
      "pk_fire_punch",
      "pk_fire_spin",
      "pk_flame_charge",
      "pk_flamethrower",
      "pk_flare_blitz",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_iron_tail",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metal_claw",
      "pk_outrage",
      "pk_overheat",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scary_face",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_take_down",
      "pk_temper_flare",
      "pk_tera_blast",
      "pk_thunder_punch",
      "pk_toxic",
      "pk_weather_ball",
      "pk_will_o_wisp",
      "pk_work_up"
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
    "baseExperience": 142,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1,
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
    "evolutionStage": 2,
    "evolvesFrom": "aluljaro_arpi",
    "evolvesTo": "erospista_uralkodo",
    "evolveLevel": 36,
    "moves": [
      "pk_scratch",
      "pk_growl",
      "pk_ember",
      "pk_smokescreen"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ember",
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_attract",
      "pk_beat_up",
      "pk_body_slam",
      "pk_breaking_swipe",
      "pk_brick_break",
      "pk_crunch",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_dragon_claw",
      "pk_dragon_dance",
      "pk_dragon_pulse",
      "pk_dragon_tail",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fire_blast",
      "pk_fire_fang",
      "pk_fire_pledge",
      "pk_fire_punch",
      "pk_fire_spin",
      "pk_flame_charge",
      "pk_flamethrower",
      "pk_flare_blitz",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_iron_tail",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_outrage",
      "pk_overheat",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scary_face",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_take_down",
      "pk_temper_flare",
      "pk_tera_blast",
      "pk_thunder_punch",
      "pk_toxic",
      "pk_weather_ball",
      "pk_will_o_wisp",
      "pk_work_up"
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
    "baseExperience": 240,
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
      "pk_air_slash",
      "pk_scratch",
      "pk_growl",
      "pk_ember"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_air_slash",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smokescreen",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_heat_wave",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_dragon_claw",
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_air_cutter",
      "pk_air_slash",
      "pk_attract",
      "pk_beat_up",
      "pk_blast_burn",
      "pk_blaze_kick",
      "pk_body_slam",
      "pk_breaking_swipe",
      "pk_brick_break",
      "pk_brutal_swing",
      "pk_bulldoze",
      "pk_crunch",
      "pk_cut",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_dragon_cheer",
      "pk_dragon_claw",
      "pk_dragon_dance",
      "pk_dragon_pulse",
      "pk_dragon_tail",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fire_blast",
      "pk_fire_fang",
      "pk_fire_pledge",
      "pk_fire_punch",
      "pk_fire_spin",
      "pk_flame_charge",
      "pk_flamethrower",
      "pk_flare_blitz",
      "pk_fling",
      "pk_fly",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_heat_crash",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hurricane",
      "pk_hyper_beam",
      "pk_iron_tail",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_mystical_fire",
      "pk_outrage",
      "pk_overheat",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_scary_face",
      "pk_scorching_sands",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_sleep_talk",
      "pk_snore",
      "pk_solar_beam",
      "pk_steel_wing",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_take_down",
      "pk_temper_flare",
      "pk_tera_blast",
      "pk_thunder_punch",
      "pk_toxic",
      "pk_weather_ball",
      "pk_will_o_wisp",
      "pk_work_up"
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
    "baseExperience": 63,
    "catchRate": 45,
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
      "pk_attract",
      "pk_aura_sphere",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brine",
      "pk_chilling_water",
      "pk_dig",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_dragon_pulse",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fling",
      "pk_flip_turn",
      "pk_focus_punch",
      "pk_frustration",
      "pk_gyro_ball",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_ice_spinner",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_iron_tail",
      "pk_liquidation",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_mud_shot",
      "pk_muddy_water",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scald",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_surf",
      "pk_take_down",
      "pk_tera_blast",
      "pk_toxic",
      "pk_water_pledge",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool",
      "pk_work_up",
      "pk_zen_headbutt"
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
    "baseExperience": 142,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "def": 1,
      "spDef": 1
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
      "pk_attract",
      "pk_aura_sphere",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brine",
      "pk_chilling_water",
      "pk_dig",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_dragon_pulse",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fling",
      "pk_flip_turn",
      "pk_focus_punch",
      "pk_frustration",
      "pk_gyro_ball",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_ice_spinner",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_iron_tail",
      "pk_liquidation",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_mud_shot",
      "pk_muddy_water",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scald",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_surf",
      "pk_take_down",
      "pk_tera_blast",
      "pk_toxic",
      "pk_water_pledge",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool",
      "pk_work_up",
      "pk_zen_headbutt"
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
    "baseExperience": 239,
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
      "pk_flash_cannon",
      "pk_tackle",
      "pk_tail_whip",
      "pk_water_gun"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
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
      "pk_attract",
      "pk_aura_sphere",
      "pk_avalanche",
      "pk_blizzard",
      "pk_body_press",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brine",
      "pk_bulldoze",
      "pk_chilling_water",
      "pk_crunch",
      "pk_dark_pulse",
      "pk_dig",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_dragon_pulse",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_flash_cannon",
      "pk_fling",
      "pk_flip_turn",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_gyro_ball",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_cannon",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_ice_spinner",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_iron_tail",
      "pk_liquidation",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_mud_shot",
      "pk_muddy_water",
      "pk_outrage",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scald",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_smack_down",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_surf",
      "pk_take_down",
      "pk_tera_blast",
      "pk_toxic",
      "pk_water_pledge",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool",
      "pk_work_up",
      "pk_zen_headbutt"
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
    "baseExperience": 39,
    "catchRate": 255,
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
      "pk_tackle",
      "pk_string_shot",
      "pk_bug_bite"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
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
      "pk_electroweb"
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
    "baseExperience": 72,
    "catchRate": 120,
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
        "level": 1,
        "moveId": "pk_harden",
        "source": "evolution"
      }
    ],
    "tmMoves": [
      "pk_electroweb",
      "pk_iron_defense"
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
    "baseExperience": 178,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2,
      "spDef": 1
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
      "pk_gust",
      "pk_tackle",
      "pk_string_shot",
      "pk_harden"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_gust",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_string_shot",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bug_bite",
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
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_sleep_powder",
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_air_slash",
      "pk_attract",
      "pk_baton_pass",
      "pk_bug_buzz",
      "pk_double_team",
      "pk_draining_kiss",
      "pk_electroweb",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_hidden_power",
      "pk_hurricane",
      "pk_hyper_beam",
      "pk_iron_defense",
      "pk_pollen_puff",
      "pk_protect",
      "pk_psychic",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snore",
      "pk_solar_beam",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_thief",
      "pk_toxic",
      "pk_u_turn",
      "pk_venoshock"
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
    "baseExperience": 39,
    "catchRate": 255,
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
      "pk_string_shot",
      "pk_bug_bite"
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
    "tmMoves": []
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
    "baseExperience": 72,
    "catchRate": 120,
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
        "level": 1,
        "moveId": "pk_harden",
        "source": "evolution"
      }
    ],
    "tmMoves": []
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
    "baseExperience": 178,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "atk": 2,
      "spDef": 1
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
      "pk_twineedle",
      "pk_fury_attack",
      "pk_rage",
      "pk_pursuit"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_attract",
      "pk_brick_break",
      "pk_brutal_swing",
      "pk_confide",
      "pk_cut",
      "pk_double_team",
      "pk_facade",
      "pk_false_swipe",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_infestation",
      "pk_payback",
      "pk_poison_jab",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_roost",
      "pk_round",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_solar_beam",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swagger",
      "pk_swords_dance",
      "pk_thief",
      "pk_toxic",
      "pk_u_turn",
      "pk_venoshock",
      "pk_x_scissor"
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
    "baseExperience": 50,
    "catchRate": 255,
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
      "pk_sand_attack",
      "pk_gust",
      "pk_quick_attack"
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_confide",
      "pk_double_team",
      "pk_facade",
      "pk_fly",
      "pk_frustration",
      "pk_hidden_power",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roost",
      "pk_round",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_steel_wing",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swagger",
      "pk_thief",
      "pk_toxic",
      "pk_u_turn",
      "pk_work_up"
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
    "baseExperience": 122,
    "catchRate": 120,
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
      "pk_tackle",
      "pk_quick_attack"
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_confide",
      "pk_double_team",
      "pk_facade",
      "pk_fly",
      "pk_frustration",
      "pk_hidden_power",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roost",
      "pk_round",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_steel_wing",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swagger",
      "pk_thief",
      "pk_toxic",
      "pk_u_turn",
      "pk_work_up"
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
    "baseExperience": 216,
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
      "pk_gust",
      "pk_sand_attack",
      "pk_tackle",
      "pk_quick_attack"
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
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hurricane",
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_confide",
      "pk_double_team",
      "pk_facade",
      "pk_fly",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roost",
      "pk_round",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_steel_wing",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swagger",
      "pk_thief",
      "pk_toxic",
      "pk_u_turn",
      "pk_work_up"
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
    "baseExperience": 51,
    "catchRate": 255,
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
      "pk_quick_attack",
      "pk_focus_energy"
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
      "pk_attract",
      "pk_blizzard",
      "pk_charge_beam",
      "pk_confide",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_facade",
      "pk_frustration",
      "pk_grass_knot",
      "pk_hidden_power",
      "pk_ice_beam",
      "pk_iron_tail",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swagger",
      "pk_taunt",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_u_turn",
      "pk_wild_charge",
      "pk_work_up"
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
    "baseExperience": 145,
    "catchRate": 127,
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
      "pk_scary_face",
      "pk_swords_dance",
      "pk_tackle",
      "pk_tail_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_scary_face",
        "source": "evolution"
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
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 1,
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
      "pk_attract",
      "pk_blizzard",
      "pk_charge_beam",
      "pk_confide",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_facade",
      "pk_frustration",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_iron_tail",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_smash",
      "pk_round",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swagger",
      "pk_swords_dance",
      "pk_taunt",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_u_turn",
      "pk_wild_charge",
      "pk_work_up"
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
    "baseExperience": 52,
    "catchRate": 255,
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
      "pk_leer",
      "pk_pursuit"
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_confide",
      "pk_double_team",
      "pk_echoed_voice",
      "pk_facade",
      "pk_false_swipe",
      "pk_fly",
      "pk_frustration",
      "pk_hidden_power",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roost",
      "pk_round",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_steel_wing",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swagger",
      "pk_thief",
      "pk_toxic",
      "pk_u_turn",
      "pk_work_up"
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
    "baseExperience": 155,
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
      "pk_growl",
      "pk_peck",
      "pk_pursuit"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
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
        "moveId": "pk_pursuit",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_pluck",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_drill_run",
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_confide",
      "pk_double_team",
      "pk_echoed_voice",
      "pk_facade",
      "pk_false_swipe",
      "pk_fly",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roost",
      "pk_round",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_steel_wing",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swagger",
      "pk_thief",
      "pk_toxic",
      "pk_u_turn",
      "pk_work_up"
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
    "baseExperience": 58,
    "catchRate": 255,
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
      "pk_wrap",
      "pk_leer",
      "pk_poison_sting",
      "pk_bite"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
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
        "moveId": "pk_stockpile",
        "source": "level"
      },
      {
        "level": 25,
        "moveId": "pk_spit_up",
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
      "pk_acid_spray",
      "pk_attract",
      "pk_crunch",
      "pk_dark_pulse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_fire_fang",
      "pk_frustration",
      "pk_giga_drain",
      "pk_gunk_shot",
      "pk_haze",
      "pk_hidden_power",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_lash_out",
      "pk_leech_life",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_poison_jab",
      "pk_poison_tail",
      "pk_protect",
      "pk_psychic_fangs",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_tomb",
      "pk_scale_shot",
      "pk_scary_face",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_skitter_smack",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_snarl",
      "pk_snatch",
      "pk_spite",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_torment",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_trailblaze",
      "pk_venoshock"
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
    "baseExperience": 157,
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
      "pk_crunch",
      "pk_wrap",
      "pk_poison_sting",
      "pk_leer"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_crunch",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_fang",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ice_fang",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fire_fang",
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
        "moveId": "pk_stockpile",
        "source": "level"
      },
      {
        "level": 27,
        "moveId": "pk_spit_up",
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
      "pk_acid_spray",
      "pk_attract",
      "pk_body_slam",
      "pk_breaking_swipe",
      "pk_bulldoze",
      "pk_crunch",
      "pk_dark_pulse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_dragon_tail",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_fire_fang",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_gunk_shot",
      "pk_haze",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_ice_fang",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_lash_out",
      "pk_leech_life",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_pain_split",
      "pk_poison_jab",
      "pk_poison_tail",
      "pk_protect",
      "pk_psychic_fangs",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_tomb",
      "pk_scale_shot",
      "pk_scary_face",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_skitter_smack",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_snarl",
      "pk_snatch",
      "pk_spite",
      "pk_stomping_tantrum",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_thunder_fang",
      "pk_torment",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_trailblaze",
      "pk_venoshock"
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
    "baseExperience": 112,
    "catchRate": 190,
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
    "evolutionStage": 1,
    "evolvesTo": "diszko_denes",
    "evolveLevel": 24,
    "moves": [
      "pk_tail_whip",
      "pk_growl",
      "pk_thunder_shock",
      "pk_quick_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_shock",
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
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_nasty_plot",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_play_nice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_nuzzle",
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
      "pk_agility",
      "pk_alluring_voice",
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_charge",
      "pk_charge_beam",
      "pk_charm",
      "pk_dig",
      "pk_disarming_voice",
      "pk_double_team",
      "pk_draining_kiss",
      "pk_eerie_impulse",
      "pk_electric_terrain",
      "pk_electro_ball",
      "pk_electroweb",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fake_tears",
      "pk_flash",
      "pk_fling",
      "pk_focus_punch",
      "pk_frustration",
      "pk_grass_knot",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_light_screen",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_nasty_plot",
      "pk_pay_day",
      "pk_play_rough",
      "pk_protect",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_reversal",
      "pk_rock_smash",
      "pk_round",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_trailblaze",
      "pk_upper_hand",
      "pk_uproar",
      "pk_volt_switch",
      "pk_wild_charge"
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
    "baseExperience": 218,
    "catchRate": 75,
    "isLegendary": false,
    "evYield": {
      "spd": 3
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
      "pk_thunder_punch",
      "pk_tail_whip",
      "pk_growl",
      "pk_thunder_shock"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_thunder_punch",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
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
        "level": 1,
        "moveId": "pk_thunder",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_team",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_kiss",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_spark",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_iron_tail",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_feint",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_nasty_plot",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_discharge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_electro_ball",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_play_nice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_nuzzle",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_thunderbolt",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_agility",
      "pk_alluring_voice",
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brutal_swing",
      "pk_charge",
      "pk_charge_beam",
      "pk_charm",
      "pk_dig",
      "pk_disarming_voice",
      "pk_double_team",
      "pk_draining_kiss",
      "pk_eerie_impulse",
      "pk_electric_terrain",
      "pk_electro_ball",
      "pk_electroweb",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fake_tears",
      "pk_flash",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_light_screen",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_nasty_plot",
      "pk_pay_day",
      "pk_play_rough",
      "pk_protect",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_reversal",
      "pk_rock_smash",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_speed_swap",
      "pk_strength",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_trailblaze",
      "pk_upper_hand",
      "pk_uproar",
      "pk_volt_switch",
      "pk_wild_charge"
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
    "baseExperience": 60,
    "catchRate": 255,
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
      "pk_scratch",
      "pk_defense_curl",
      "pk_poison_sting",
      "pk_sand_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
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
      "pk_aerial_ace",
      "pk_agility",
      "pk_amnesia",
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulldoze",
      "pk_curse",
      "pk_cut",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fling",
      "pk_focus_punch",
      "pk_frustration",
      "pk_gyro_ball",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_leech_life",
      "pk_low_kick",
      "pk_metal_claw",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_poison_jab",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_safeguard",
      "pk_sand_tomb",
      "pk_sandstorm",
      "pk_scorching_sands",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_sleep_talk",
      "pk_smack_down",
      "pk_snore",
      "pk_spikes",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_super_fang",
      "pk_swift",
      "pk_swords_dance",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_toxic",
      "pk_work_up",
      "pk_x_scissor"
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
    "baseExperience": 158,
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
      "pk_scratch",
      "pk_sand_attack",
      "pk_poison_sting",
      "pk_defense_curl"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_crush_claw",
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
      "pk_aerial_ace",
      "pk_agility",
      "pk_amnesia",
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulldoze",
      "pk_curse",
      "pk_cut",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_drill_run",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_gunk_shot",
      "pk_gyro_ball",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hyper_beam",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_leech_life",
      "pk_low_kick",
      "pk_metal_claw",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_pin_missile",
      "pk_poison_jab",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_safeguard",
      "pk_sand_tomb",
      "pk_sandstorm",
      "pk_scorching_sands",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_sleep_talk",
      "pk_smack_down",
      "pk_snore",
      "pk_spikes",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_super_fang",
      "pk_swift",
      "pk_swords_dance",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_toxic",
      "pk_work_up",
      "pk_x_scissor"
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
    "baseExperience": 55,
    "catchRate": 235,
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
      "pk_poison_sting",
      "pk_growl",
      "pk_scratch",
      "pk_tail_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_beat_up",
      "pk_blizzard",
      "pk_body_slam",
      "pk_charm",
      "pk_crunch",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_earth_power",
      "pk_endure",
      "pk_facade",
      "pk_focus_energy",
      "pk_frustration",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_ice_beam",
      "pk_iron_tail",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_thief",
      "pk_thunder",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_venom_drench",
      "pk_venoshock",
      "pk_water_pulse"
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
    "baseExperience": 128,
    "catchRate": 120,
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
    "evolveLevel": 28,
    "moves": [
      "pk_scratch",
      "pk_tail_whip",
      "pk_poison_sting",
      "pk_growl"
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
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_beat_up",
      "pk_blizzard",
      "pk_body_slam",
      "pk_charm",
      "pk_crunch",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_earth_power",
      "pk_endure",
      "pk_facade",
      "pk_focus_energy",
      "pk_frustration",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_ice_beam",
      "pk_iron_tail",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_snore",
      "pk_stomping_tantrum",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_thief",
      "pk_thunder",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_venom_drench",
      "pk_venoshock",
      "pk_water_pulse"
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
    "baseExperience": 227,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "hp": 3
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
      "pk_superpower",
      "pk_scratch",
      "pk_double_kick",
      "pk_tail_whip"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_superpower",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_kick",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fury_swipes",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_crunch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_flatter",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_toxic_spikes",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_earth_power",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_aerial_ace",
      "pk_attract",
      "pk_avalanche",
      "pk_beat_up",
      "pk_blizzard",
      "pk_body_press",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulldoze",
      "pk_charm",
      "pk_crunch",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_dragon_pulse",
      "pk_drill_run",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_energy",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_helping_hand",
      "pk_hex",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_iron_tail",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_mud_shot",
      "pk_outrage",
      "pk_pay_day",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sand_tomb",
      "pk_sandstorm",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shadow_claw",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_snore",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_superpower",
      "pk_surf",
      "pk_taunt",
      "pk_thief",
      "pk_throat_chop",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_uproar",
      "pk_venom_drench",
      "pk_venoshock",
      "pk_water_pulse",
      "pk_whirlpool"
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
    "baseExperience": 55,
    "catchRate": 235,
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
      "pk_poison_sting",
      "pk_leer",
      "pk_peck",
      "pk_focus_energy"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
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
      "pk_amnesia",
      "pk_attract",
      "pk_beat_up",
      "pk_blizzard",
      "pk_body_slam",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_drill_run",
      "pk_earth_power",
      "pk_endure",
      "pk_facade",
      "pk_focus_energy",
      "pk_frustration",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_ice_beam",
      "pk_iron_tail",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_smart_strike",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_thief",
      "pk_thunder",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_venom_drench",
      "pk_venoshock",
      "pk_water_pulse"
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
    "baseExperience": 128,
    "catchRate": 120,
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
    "evolveLevel": 28,
    "moves": [
      "pk_poison_sting",
      "pk_leer",
      "pk_peck",
      "pk_focus_energy"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_poison_sting",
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
        "moveId": "pk_focus_energy",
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
      "pk_amnesia",
      "pk_attract",
      "pk_beat_up",
      "pk_blizzard",
      "pk_body_slam",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_drill_run",
      "pk_earth_power",
      "pk_endure",
      "pk_facade",
      "pk_focus_energy",
      "pk_frustration",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_ice_beam",
      "pk_iron_tail",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_smart_strike",
      "pk_snore",
      "pk_stomping_tantrum",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_thief",
      "pk_thunder",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_venom_drench",
      "pk_venoshock",
      "pk_water_pulse"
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
    "baseExperience": 227,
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
      "pk_megahorn",
      "pk_double_kick",
      "pk_horn_attack",
      "pk_fury_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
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
        "moveId": "pk_horn_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fury_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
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
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_flatter",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_toxic_spikes",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_jab",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_earth_power",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_amnesia",
      "pk_attract",
      "pk_avalanche",
      "pk_beat_up",
      "pk_blizzard",
      "pk_body_press",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulldoze",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_dragon_pulse",
      "pk_drill_run",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_energy",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_helping_hand",
      "pk_hex",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_iron_tail",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_megahorn",
      "pk_mud_shot",
      "pk_outrage",
      "pk_pay_day",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sand_tomb",
      "pk_sandstorm",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shadow_claw",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_smart_strike",
      "pk_snore",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_superpower",
      "pk_surf",
      "pk_taunt",
      "pk_thief",
      "pk_throat_chop",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_uproar",
      "pk_venom_drench",
      "pk_venoshock",
      "pk_water_pulse",
      "pk_whirlpool"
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
    "baseExperience": 113,
    "catchRate": 150,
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
        "id": "friend-guard",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "langoslovag_lajos",
    "evolveLevel": 28,
    "moves": [
      "pk_pound",
      "pk_growl",
      "pk_sing",
      "pk_defense_curl"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sing",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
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
        "moveId": "pk_disarming_voice",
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
      "pk_alluring_voice",
      "pk_ally_switch",
      "pk_amnesia",
      "pk_attract",
      "pk_baton_pass",
      "pk_blizzard",
      "pk_body_slam",
      "pk_bounce",
      "pk_brick_break",
      "pk_calm_mind",
      "pk_charge_beam",
      "pk_charm",
      "pk_chilling_water",
      "pk_cosmic_power",
      "pk_dazzling_gleam",
      "pk_dig",
      "pk_disarming_voice",
      "pk_double_edge",
      "pk_double_team",
      "pk_drain_punch",
      "pk_draining_kiss",
      "pk_dual_wingbeat",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fake_tears",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_flash",
      "pk_fling",
      "pk_focus_punch",
      "pk_frustration",
      "pk_grass_knot",
      "pk_gravity",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_voice",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_imprison",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_light_screen",
      "pk_magical_leaf",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_meteor_beam",
      "pk_metronome",
      "pk_misty_explosion",
      "pk_misty_terrain",
      "pk_mystical_fire",
      "pk_night_shade",
      "pk_play_rough",
      "pk_protect",
      "pk_psybeam",
      "pk_psych_up",
      "pk_psychic",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snatch",
      "pk_snore",
      "pk_solar_beam",
      "pk_stealth_rock",
      "pk_stored_power",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_tri_attack",
      "pk_trick",
      "pk_uproar",
      "pk_water_pulse",
      "pk_wonder_room",
      "pk_work_up",
      "pk_zen_headbutt"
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
    "baseExperience": 217,
    "catchRate": 25,
    "isLegendary": false,
    "evYield": {
      "hp": 3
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
      "pk_metronome",
      "pk_meteor_mash",
      "pk_moonblast",
      "pk_life_dew"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_metronome",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_meteor_mash",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_moonblast",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_life_dew",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_alluring_voice",
      "pk_ally_switch",
      "pk_amnesia",
      "pk_attract",
      "pk_baton_pass",
      "pk_blizzard",
      "pk_body_slam",
      "pk_bounce",
      "pk_brick_break",
      "pk_calm_mind",
      "pk_charge_beam",
      "pk_charm",
      "pk_chilling_water",
      "pk_cosmic_power",
      "pk_dazzling_gleam",
      "pk_dig",
      "pk_disarming_voice",
      "pk_double_edge",
      "pk_double_team",
      "pk_drain_punch",
      "pk_draining_kiss",
      "pk_dual_wingbeat",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fake_tears",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_flash",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_future_sight",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_gravity",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_hyper_voice",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_imprison",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_light_screen",
      "pk_magical_leaf",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_meteor_beam",
      "pk_metronome",
      "pk_misty_explosion",
      "pk_misty_terrain",
      "pk_mystical_fire",
      "pk_night_shade",
      "pk_play_rough",
      "pk_protect",
      "pk_psybeam",
      "pk_psych_up",
      "pk_psychic",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snatch",
      "pk_snore",
      "pk_solar_beam",
      "pk_stealth_rock",
      "pk_stored_power",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_tri_attack",
      "pk_trick",
      "pk_uproar",
      "pk_water_pulse",
      "pk_wonder_room",
      "pk_work_up",
      "pk_zen_headbutt"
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
    "baseExperience": 60,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spd": 1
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
    "evolveLevel": 28,
    "moves": [
      "pk_tail_whip",
      "pk_ember",
      "pk_disable",
      "pk_quick_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ember",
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
      "pk_agility",
      "pk_attract",
      "pk_baton_pass",
      "pk_body_slam",
      "pk_burning_jealousy",
      "pk_charm",
      "pk_confuse_ray",
      "pk_dark_pulse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_encore",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_spin",
      "pk_flame_charge",
      "pk_flamethrower",
      "pk_flare_blitz",
      "pk_foul_play",
      "pk_frustration",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hex",
      "pk_hidden_power",
      "pk_imprison",
      "pk_iron_tail",
      "pk_mystical_fire",
      "pk_nasty_plot",
      "pk_overheat",
      "pk_pain_split",
      "pk_payback",
      "pk_power_swap",
      "pk_protect",
      "pk_psych_up",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snarl",
      "pk_snore",
      "pk_spite",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_tail_slap",
      "pk_take_down",
      "pk_tera_blast",
      "pk_toxic",
      "pk_weather_ball",
      "pk_will_o_wisp",
      "pk_zen_headbutt"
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
    "baseExperience": 177,
    "catchRate": 75,
    "isLegendary": false,
    "evYield": {
      "spDef": 1,
      "spd": 1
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
      "pk_tail_whip",
      "pk_flamethrower",
      "pk_quick_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_flamethrower",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_agility",
      "pk_attract",
      "pk_baton_pass",
      "pk_body_slam",
      "pk_burning_jealousy",
      "pk_calm_mind",
      "pk_charm",
      "pk_confuse_ray",
      "pk_dark_pulse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_encore",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_fake_tears",
      "pk_fire_blast",
      "pk_fire_spin",
      "pk_flame_charge",
      "pk_flamethrower",
      "pk_flare_blitz",
      "pk_foul_play",
      "pk_frustration",
      "pk_giga_impact",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hex",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_imprison",
      "pk_iron_tail",
      "pk_mystical_fire",
      "pk_nasty_plot",
      "pk_night_shade",
      "pk_overheat",
      "pk_pain_split",
      "pk_payback",
      "pk_power_swap",
      "pk_protect",
      "pk_psych_up",
      "pk_psyshock",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_round",
      "pk_safeguard",
      "pk_scorching_sands",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_sleep_talk",
      "pk_snarl",
      "pk_snore",
      "pk_solar_beam",
      "pk_spite",
      "pk_stored_power",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_tail_slap",
      "pk_take_down",
      "pk_tera_blast",
      "pk_toxic",
      "pk_weather_ball",
      "pk_will_o_wisp",
      "pk_zen_headbutt"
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
    "baseExperience": 95,
    "catchRate": 170,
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
        "id": "friend-guard",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "evolvesTo": "diszno_dénes",
    "evolveLevel": 28,
    "moves": [
      "pk_pound",
      "pk_sing",
      "pk_disable",
      "pk_defense_curl"
    ],
    "levelUpLearnset": [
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
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_kiss",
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
        "moveId": "pk_disarming_voice",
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
        "moveId": "pk_stockpile",
        "source": "level"
      },
      {
        "level": 12,
        "moveId": "pk_spit_up",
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
      "pk_alluring_voice",
      "pk_ally_switch",
      "pk_amnesia",
      "pk_attract",
      "pk_baton_pass",
      "pk_blizzard",
      "pk_body_press",
      "pk_body_slam",
      "pk_bounce",
      "pk_brick_break",
      "pk_calm_mind",
      "pk_charm",
      "pk_chilling_water",
      "pk_dark_pulse",
      "pk_dazzling_gleam",
      "pk_dig",
      "pk_disarming_voice",
      "pk_double_edge",
      "pk_double_team",
      "pk_drain_punch",
      "pk_draining_kiss",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_fake_tears",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_flash",
      "pk_fling",
      "pk_focus_punch",
      "pk_frustration",
      "pk_grass_knot",
      "pk_gravity",
      "pk_gyro_ball",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_voice",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_ice_spinner",
      "pk_icy_wind",
      "pk_knock_off",
      "pk_light_screen",
      "pk_magical_leaf",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_misty_explosion",
      "pk_misty_terrain",
      "pk_nasty_plot",
      "pk_pain_split",
      "pk_play_rough",
      "pk_protect",
      "pk_psych_up",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_sandstorm",
      "pk_screech",
      "pk_secret_power",
      "pk_self_destruct",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snatch",
      "pk_snore",
      "pk_solar_beam",
      "pk_stealth_rock",
      "pk_stored_power",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_trailblaze",
      "pk_tri_attack",
      "pk_uproar",
      "pk_water_pulse",
      "pk_wild_charge",
      "pk_work_up",
      "pk_zen_headbutt"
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
    "baseExperience": 196,
    "catchRate": 50,
    "isLegendary": false,
    "evYield": {
      "hp": 3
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
      "pk_pound",
      "pk_body_slam",
      "pk_double_edge",
      "pk_sing"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_body_slam",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sing",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mimic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_rest",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_kiss",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_stockpile",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_spit_up",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swallow",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hyper_voice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_gyro_ball",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_round",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_echoed_voice",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disarming_voice",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_play_rough",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_alluring_voice",
      "pk_ally_switch",
      "pk_amnesia",
      "pk_attract",
      "pk_baton_pass",
      "pk_blizzard",
      "pk_body_press",
      "pk_body_slam",
      "pk_bounce",
      "pk_brick_break",
      "pk_calm_mind",
      "pk_charm",
      "pk_chilling_water",
      "pk_dark_pulse",
      "pk_dazzling_gleam",
      "pk_dig",
      "pk_disarming_voice",
      "pk_double_edge",
      "pk_double_team",
      "pk_drain_punch",
      "pk_draining_kiss",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_energy_ball",
      "pk_expanding_force",
      "pk_facade",
      "pk_fake_tears",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_flash",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_gravity",
      "pk_gyro_ball",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_hyper_voice",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_ice_spinner",
      "pk_icy_wind",
      "pk_knock_off",
      "pk_light_screen",
      "pk_magic_room",
      "pk_magical_leaf",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_misty_explosion",
      "pk_misty_terrain",
      "pk_nasty_plot",
      "pk_pain_split",
      "pk_play_rough",
      "pk_protect",
      "pk_psych_up",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_sandstorm",
      "pk_screech",
      "pk_secret_power",
      "pk_self_destruct",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snatch",
      "pk_snore",
      "pk_solar_beam",
      "pk_stealth_rock",
      "pk_stored_power",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_trailblaze",
      "pk_tri_attack",
      "pk_uproar",
      "pk_water_pulse",
      "pk_wild_charge",
      "pk_work_up",
      "pk_zen_headbutt"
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
    "baseExperience": 49,
    "catchRate": 255,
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
      "pk_supersonic",
      "pk_absorb",
      "pk_astonish",
      "pk_mean_look"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_absorb",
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_agility",
      "pk_air_slash",
      "pk_assurance",
      "pk_attract",
      "pk_brave_bird",
      "pk_crunch",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_fly",
      "pk_frustration",
      "pk_giga_drain",
      "pk_heat_wave",
      "pk_hidden_power",
      "pk_leech_life",
      "pk_nasty_plot",
      "pk_payback",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_snatch",
      "pk_snore",
      "pk_steel_wing",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_taunt",
      "pk_thief",
      "pk_torment",
      "pk_toxic",
      "pk_u_turn",
      "pk_uproar",
      "pk_venom_drench",
      "pk_venoshock",
      "pk_zen_headbutt"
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
    "baseExperience": 159,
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
      "pk_supersonic",
      "pk_absorb",
      "pk_screech",
      "pk_mean_look"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mean_look",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_astonish",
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_agility",
      "pk_air_slash",
      "pk_assurance",
      "pk_attract",
      "pk_brave_bird",
      "pk_crunch",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_fly",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_heat_wave",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_leech_life",
      "pk_nasty_plot",
      "pk_payback",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_screech",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_snatch",
      "pk_snore",
      "pk_steel_wing",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_taunt",
      "pk_thief",
      "pk_torment",
      "pk_toxic",
      "pk_u_turn",
      "pk_uproar",
      "pk_venom_drench",
      "pk_venoshock",
      "pk_zen_headbutt"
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
    "baseExperience": 64,
    "catchRate": 255,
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
      "pk_acid",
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
      "pk_acid_spray",
      "pk_attract",
      "pk_bullet_seed",
      "pk_charm",
      "pk_cut",
      "pk_dazzling_gleam",
      "pk_double_team",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_grass_knot",
      "pk_grassy_glide",
      "pk_grassy_terrain",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_leaf_storm",
      "pk_magical_leaf",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_snore",
      "pk_solar_beam",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swords_dance",
      "pk_tera_blast",
      "pk_toxic",
      "pk_trailblaze",
      "pk_venoshock"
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
    "baseExperience": 138,
    "catchRate": 120,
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
    "evolveLevel": 28,
    "moves": [
      "pk_acid",
      "pk_absorb",
      "pk_growth",
      "pk_sweet_scent"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_acid",
        "source": "level"
      },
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
      "pk_acid_spray",
      "pk_attract",
      "pk_bullet_seed",
      "pk_charm",
      "pk_cut",
      "pk_dazzling_gleam",
      "pk_double_team",
      "pk_drain_punch",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_flash",
      "pk_fling",
      "pk_frustration",
      "pk_giga_drain",
      "pk_grass_knot",
      "pk_grassy_glide",
      "pk_grassy_terrain",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_leaf_storm",
      "pk_magical_leaf",
      "pk_petal_blizzard",
      "pk_pollen_puff",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_snore",
      "pk_solar_beam",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swords_dance",
      "pk_tera_blast",
      "pk_toxic",
      "pk_trailblaze",
      "pk_venoshock"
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
    "baseExperience": 221,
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
      "pk_petal_blizzard",
      "pk_acid",
      "pk_absorb",
      "pk_mega_drain"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_petal_blizzard",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_acid",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mega_drain",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growth",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sleep_powder",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_petal_dance",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_toxic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_giga_drain",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_scent",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_moonlight",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_grassy_terrain",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_moonblast",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_acid_spray",
      "pk_attract",
      "pk_body_slam",
      "pk_bullet_seed",
      "pk_charm",
      "pk_cut",
      "pk_dazzling_gleam",
      "pk_double_team",
      "pk_drain_punch",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_flash",
      "pk_fling",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_grassy_glide",
      "pk_grassy_terrain",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_leaf_storm",
      "pk_magical_leaf",
      "pk_petal_blizzard",
      "pk_pollen_puff",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_snore",
      "pk_solar_beam",
      "pk_solar_blade",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swords_dance",
      "pk_tera_blast",
      "pk_toxic",
      "pk_trailblaze",
      "pk_venoshock",
      "pk_weather_ball"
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
    "baseExperience": 57,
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
      "pk_scratch",
      "pk_poison_powder",
      "pk_stun_spore",
      "pk_absorb"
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_brick_break",
      "pk_bullet_seed",
      "pk_confide",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_energy_ball",
      "pk_facade",
      "pk_false_swipe",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_grass_knot",
      "pk_hidden_power",
      "pk_leech_life",
      "pk_light_screen",
      "pk_nature_power",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_solar_beam",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swagger",
      "pk_swords_dance",
      "pk_thief",
      "pk_toxic",
      "pk_venoshock",
      "pk_x_scissor"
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
    "baseExperience": 142,
    "catchRate": 75,
    "isLegendary": false,
    "evYield": {
      "atk": 2,
      "def": 1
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
      "pk_scratch",
      "pk_absorb",
      "pk_poison_powder",
      "pk_stun_spore"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_absorb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_powder",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_stun_spore",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_cross_poison",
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_brick_break",
      "pk_bullet_seed",
      "pk_confide",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_energy_ball",
      "pk_facade",
      "pk_false_swipe",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_leech_life",
      "pk_light_screen",
      "pk_nature_power",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_solar_beam",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swagger",
      "pk_swords_dance",
      "pk_thief",
      "pk_toxic",
      "pk_venoshock",
      "pk_x_scissor"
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
    "baseExperience": 61,
    "catchRate": 190,
    "isLegendary": false,
    "evYield": {
      "spDef": 1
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
      "pk_tackle",
      "pk_disable",
      "pk_supersonic",
      "pk_confusion"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disable",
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
      "pk_acid_spray",
      "pk_agility",
      "pk_attract",
      "pk_baton_pass",
      "pk_bug_bite",
      "pk_bug_buzz",
      "pk_confuse_ray",
      "pk_double_team",
      "pk_endeavor",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_hidden_power",
      "pk_leech_life",
      "pk_lunge",
      "pk_night_shade",
      "pk_pounce",
      "pk_protect",
      "pk_psybeam",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_rest",
      "pk_return",
      "pk_secret_power",
      "pk_skill_swap",
      "pk_skitter_smack",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_solar_beam",
      "pk_struggle_bug",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_venoshock",
      "pk_zen_headbutt"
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
    "baseExperience": 158,
    "catchRate": 75,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1,
      "spd": 1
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
      "pk_air_slash",
      "pk_tackle",
      "pk_supersonic",
      "pk_disable"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_air_slash",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_supersonic",
        "source": "level"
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
      "pk_acid_spray",
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_agility",
      "pk_air_cutter",
      "pk_air_slash",
      "pk_attract",
      "pk_baton_pass",
      "pk_bug_bite",
      "pk_bug_buzz",
      "pk_confuse_ray",
      "pk_double_edge",
      "pk_double_team",
      "pk_endeavor",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_leech_life",
      "pk_lunge",
      "pk_night_shade",
      "pk_pounce",
      "pk_protect",
      "pk_psybeam",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_rest",
      "pk_return",
      "pk_secret_power",
      "pk_skill_swap",
      "pk_skitter_smack",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_solar_beam",
      "pk_struggle_bug",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_u_turn",
      "pk_venoshock",
      "pk_zen_headbutt"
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
    "baseExperience": 53,
    "catchRate": 255,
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
      "pk_scratch",
      "pk_sand_attack",
      "pk_growl",
      "pk_astonish"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sand_attack",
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
      "pk_aerial_ace",
      "pk_agility",
      "pk_ally_switch",
      "pk_assurance",
      "pk_attract",
      "pk_beat_up",
      "pk_body_slam",
      "pk_bulldoze",
      "pk_charm",
      "pk_curse",
      "pk_cut",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_foul_play",
      "pk_frustration",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_reversal",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sand_tomb",
      "pk_sandstorm",
      "pk_scorching_sands",
      "pk_screech",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_smack_down",
      "pk_snore",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swords_dance",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_toxic",
      "pk_uproar",
      "pk_work_up"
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
    "baseExperience": 149,
    "catchRate": 50,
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
      "pk_sand_tomb",
      "pk_scratch",
      "pk_sand_attack",
      "pk_growl"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_sand_tomb",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tri_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_astonish",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_night_slash",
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
      "pk_aerial_ace",
      "pk_agility",
      "pk_ally_switch",
      "pk_assurance",
      "pk_attract",
      "pk_beat_up",
      "pk_body_slam",
      "pk_bulldoze",
      "pk_charm",
      "pk_curse",
      "pk_cut",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_foul_play",
      "pk_frustration",
      "pk_giga_impact",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hyper_beam",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_reversal",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sand_tomb",
      "pk_sandstorm",
      "pk_scorching_sands",
      "pk_screech",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_smack_down",
      "pk_snore",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swords_dance",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_toxic",
      "pk_tri_attack",
      "pk_uproar",
      "pk_work_up"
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
    "baseExperience": 58,
    "catchRate": 255,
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
      "pk_growl",
      "pk_fake_out",
      "pk_feint",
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
        "moveId": "pk_fake_out",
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
      "pk_aerial_ace",
      "pk_agility",
      "pk_amnesia",
      "pk_assurance",
      "pk_attract",
      "pk_body_slam",
      "pk_charm",
      "pk_chilling_water",
      "pk_cut",
      "pk_dark_pulse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fake_tears",
      "pk_false_swipe",
      "pk_flash",
      "pk_foul_play",
      "pk_frustration",
      "pk_gunk_shot",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_voice",
      "pk_icy_wind",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_lash_out",
      "pk_metal_claw",
      "pk_nasty_plot",
      "pk_pain_split",
      "pk_pay_day",
      "pk_payback",
      "pk_play_rough",
      "pk_power_gem",
      "pk_protect",
      "pk_psych_up",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_round",
      "pk_screech",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_shadow_ball",
      "pk_shadow_claw",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snarl",
      "pk_snatch",
      "pk_snore",
      "pk_spite",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_trailblaze",
      "pk_u_turn",
      "pk_uproar",
      "pk_water_pulse",
      "pk_work_up"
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
    "baseExperience": 154,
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
      "pk_power_gem",
      "pk_scratch",
      "pk_growl",
      "pk_fake_out"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_power_gem",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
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
      "pk_aerial_ace",
      "pk_agility",
      "pk_amnesia",
      "pk_assurance",
      "pk_attract",
      "pk_body_slam",
      "pk_charm",
      "pk_chilling_water",
      "pk_cut",
      "pk_dark_pulse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fake_tears",
      "pk_false_swipe",
      "pk_flash",
      "pk_foul_play",
      "pk_frustration",
      "pk_giga_impact",
      "pk_gunk_shot",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_hyper_voice",
      "pk_icy_wind",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_lash_out",
      "pk_metal_claw",
      "pk_nasty_plot",
      "pk_pain_split",
      "pk_pay_day",
      "pk_payback",
      "pk_play_rough",
      "pk_power_gem",
      "pk_protect",
      "pk_psych_up",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_roar",
      "pk_round",
      "pk_screech",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_shadow_ball",
      "pk_shadow_claw",
      "pk_shock_wave",
      "pk_skitter_smack",
      "pk_sleep_talk",
      "pk_snarl",
      "pk_snatch",
      "pk_snore",
      "pk_spite",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_trailblaze",
      "pk_u_turn",
      "pk_uproar",
      "pk_water_pulse",
      "pk_work_up"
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
    "baseExperience": 64,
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
      "pk_water_gun",
      "pk_confusion"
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
      "pk_aerial_ace",
      "pk_amnesia",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brine",
      "pk_calm_mind",
      "pk_chilling_water",
      "pk_confuse_ray",
      "pk_dig",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_flash",
      "pk_fling",
      "pk_flip_turn",
      "pk_focus_punch",
      "pk_frustration",
      "pk_future_sight",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_light_screen",
      "pk_liquidation",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_mud_shot",
      "pk_muddy_water",
      "pk_nasty_plot",
      "pk_pay_day",
      "pk_protect",
      "pk_psybeam",
      "pk_psych_up",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_scald",
      "pk_screech",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_trailblaze",
      "pk_vacuum_wave",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool",
      "pk_wonder_room",
      "pk_zen_headbutt"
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
    "baseExperience": 175,
    "catchRate": 75,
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
      "pk_scratch",
      "pk_tail_whip",
      "pk_water_gun",
      "pk_confusion"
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
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_aqua_jet",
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
      "pk_aerial_ace",
      "pk_amnesia",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brine",
      "pk_calm_mind",
      "pk_chilling_water",
      "pk_confuse_ray",
      "pk_dig",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_flash",
      "pk_fling",
      "pk_flip_turn",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_future_sight",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_light_screen",
      "pk_liquidation",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_mud_shot",
      "pk_muddy_water",
      "pk_nasty_plot",
      "pk_pay_day",
      "pk_power_gem",
      "pk_protect",
      "pk_psybeam",
      "pk_psych_up",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_scald",
      "pk_screech",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_trailblaze",
      "pk_vacuum_wave",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool",
      "pk_wonder_room",
      "pk_zen_headbutt"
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
    "baseExperience": 61,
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
      "pk_scratch",
      "pk_leer",
      "pk_focus_energy",
      "pk_covet"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_covet",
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulk_up",
      "pk_bulldoze",
      "pk_close_combat",
      "pk_curse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_drain_punch",
      "pk_earthquake",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fire_punch",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_gunk_shot",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_ice_punch",
      "pk_iron_tail",
      "pk_lash_out",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_metronome",
      "pk_outrage",
      "pk_overheat",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_reversal",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_scary_face",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_shadow_claw",
      "pk_sleep_talk",
      "pk_spite",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_u_turn",
      "pk_uproar"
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
    "baseExperience": 159,
    "catchRate": 75,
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
      "pk_scratch",
      "pk_leer",
      "pk_focus_energy",
      "pk_fling"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fling",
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulk_up",
      "pk_bulldoze",
      "pk_close_combat",
      "pk_curse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_drain_punch",
      "pk_earthquake",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fire_punch",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_gunk_shot",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_ice_punch",
      "pk_iron_tail",
      "pk_lash_out",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_metronome",
      "pk_outrage",
      "pk_overheat",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_reversal",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_scary_face",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_shadow_claw",
      "pk_sleep_talk",
      "pk_smack_down",
      "pk_spite",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_u_turn",
      "pk_uproar",
      "pk_vacuum_wave"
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
    "baseExperience": 70,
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
    "evolveLevel": 28,
    "moves": [
      "pk_leer",
      "pk_ember",
      "pk_howl",
      "pk_bite"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ember",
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
      "pk_aerial_ace",
      "pk_agility",
      "pk_attract",
      "pk_body_slam",
      "pk_charm",
      "pk_close_combat",
      "pk_crunch",
      "pk_curse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_fang",
      "pk_fire_spin",
      "pk_flame_charge",
      "pk_flamethrower",
      "pk_flare_blitz",
      "pk_frustration",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_iron_tail",
      "pk_outrage",
      "pk_overheat",
      "pk_play_rough",
      "pk_protect",
      "pk_psychic_fangs",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_reversal",
      "pk_roar",
      "pk_rock_smash",
      "pk_round",
      "pk_safeguard",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snarl",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_temper_flare",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder_fang",
      "pk_toxic",
      "pk_wild_charge",
      "pk_will_o_wisp"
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
    "baseExperience": 194,
    "catchRate": 75,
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
      "pk_extreme_speed",
      "pk_take_down",
      "pk_leer",
      "pk_bite"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_extreme_speed",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_roar",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_agility",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_flame_wheel",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_reversal",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_crunch",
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
        "moveId": "pk_flare_blitz",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fire_fang",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_retaliate",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_play_rough",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_flamethrower",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_aerial_ace",
      "pk_agility",
      "pk_attract",
      "pk_body_slam",
      "pk_bulldoze",
      "pk_charm",
      "pk_close_combat",
      "pk_crunch",
      "pk_curse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_dragon_pulse",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_fang",
      "pk_fire_spin",
      "pk_flame_charge",
      "pk_flamethrower",
      "pk_flare_blitz",
      "pk_frustration",
      "pk_giga_impact",
      "pk_heat_crash",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_hyper_voice",
      "pk_iron_head",
      "pk_iron_tail",
      "pk_outrage",
      "pk_overheat",
      "pk_play_rough",
      "pk_protect",
      "pk_psychic_fangs",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_reversal",
      "pk_roar",
      "pk_rock_smash",
      "pk_round",
      "pk_safeguard",
      "pk_scary_face",
      "pk_scorching_sands",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snarl",
      "pk_snore",
      "pk_solar_beam",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_temper_flare",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder_fang",
      "pk_toxic",
      "pk_wild_charge",
      "pk_will_o_wisp"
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
    "baseExperience": 60,
    "catchRate": 255,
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
      "pk_water_gun",
      "pk_hypnosis",
      "pk_pound",
      "pk_mud_shot"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hypnosis",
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
      "pk_amnesia",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_bulldoze",
      "pk_chilling_water",
      "pk_dig",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_earth_power",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_focus_punch",
      "pk_frustration",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_liquidation",
      "pk_low_kick",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_muddy_water",
      "pk_protect",
      "pk_psychic",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_scald",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool"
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
    "baseExperience": 135,
    "catchRate": 120,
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
    "evolveLevel": 28,
    "moves": [
      "pk_pound",
      "pk_water_gun",
      "pk_hypnosis",
      "pk_mud_shot"
    ],
    "levelUpLearnset": [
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
      "pk_amnesia",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulldoze",
      "pk_chilling_water",
      "pk_dig",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_earth_power",
      "pk_earthquake",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fling",
      "pk_focus_punch",
      "pk_frustration",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_liquidation",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_muddy_water",
      "pk_protect",
      "pk_psych_up",
      "pk_psychic",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_scald",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool"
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
    "baseExperience": 230,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "def": 3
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
      "pk_dynamic_punch",
      "pk_body_slam",
      "pk_bubble_beam",
      "pk_hypnosis"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_dynamic_punch",
        "source": "evolution"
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
        "moveId": "pk_hypnosis",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_amnesia",
      "pk_attract",
      "pk_baton_pass",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulk_up",
      "pk_bulldoze",
      "pk_chilling_water",
      "pk_close_combat",
      "pk_coaching",
      "pk_darkest_lariat",
      "pk_dig",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_drain_punch",
      "pk_earth_power",
      "pk_earthquake",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_knock_off",
      "pk_liquidation",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_muddy_water",
      "pk_payback",
      "pk_poison_jab",
      "pk_protect",
      "pk_psych_up",
      "pk_psychic",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_reversal",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scald",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_superpower",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_toxic",
      "pk_upper_hand",
      "pk_vacuum_wave",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool",
      "pk_work_up"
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
    "baseExperience": 62,
    "catchRate": 200,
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
      "pk_ally_switch",
      "pk_attract",
      "pk_body_slam",
      "pk_calm_mind",
      "pk_dazzling_gleam",
      "pk_double_team",
      "pk_drain_punch",
      "pk_encore",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_fire_punch",
      "pk_flash",
      "pk_fling",
      "pk_focus_punch",
      "pk_foul_play",
      "pk_frustration",
      "pk_grass_knot",
      "pk_guard_swap",
      "pk_hidden_power",
      "pk_ice_punch",
      "pk_iron_tail",
      "pk_light_screen",
      "pk_magic_room",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_power_swap",
      "pk_protect",
      "pk_psychic",
      "pk_psychic_terrain",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snatch",
      "pk_snore",
      "pk_speed_swap",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_taunt",
      "pk_thief",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_torment",
      "pk_toxic",
      "pk_tri_attack",
      "pk_trick",
      "pk_trick_room",
      "pk_wonder_room",
      "pk_zen_headbutt"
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
    "baseExperience": 140,
    "catchRate": 100,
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
    "evolveLevel": 32,
    "moves": [
      "pk_confusion",
      "pk_disable",
      "pk_teleport",
      "pk_kinesis"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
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
        "moveId": "pk_teleport",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_kinesis",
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
      "pk_ally_switch",
      "pk_attract",
      "pk_body_slam",
      "pk_calm_mind",
      "pk_dazzling_gleam",
      "pk_double_team",
      "pk_drain_punch",
      "pk_encore",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_fire_punch",
      "pk_flash",
      "pk_fling",
      "pk_focus_punch",
      "pk_foul_play",
      "pk_frustration",
      "pk_future_sight",
      "pk_grass_knot",
      "pk_guard_swap",
      "pk_hidden_power",
      "pk_ice_punch",
      "pk_iron_tail",
      "pk_light_screen",
      "pk_magic_room",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_power_swap",
      "pk_protect",
      "pk_psychic",
      "pk_psychic_terrain",
      "pk_psycho_cut",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snatch",
      "pk_snore",
      "pk_speed_swap",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_taunt",
      "pk_thief",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_torment",
      "pk_toxic",
      "pk_tri_attack",
      "pk_trick",
      "pk_trick_room",
      "pk_wonder_room",
      "pk_zen_headbutt"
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
    "baseExperience": 225,
    "catchRate": 50,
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
      "pk_confusion",
      "pk_teleport",
      "pk_kinesis"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_teleport",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_kinesis",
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
      "pk_ally_switch",
      "pk_attract",
      "pk_body_slam",
      "pk_calm_mind",
      "pk_dazzling_gleam",
      "pk_double_team",
      "pk_drain_punch",
      "pk_encore",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_fire_punch",
      "pk_flash",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_foul_play",
      "pk_frustration",
      "pk_future_sight",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_guard_swap",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_ice_punch",
      "pk_imprison",
      "pk_iron_tail",
      "pk_light_screen",
      "pk_magic_room",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_nasty_plot",
      "pk_power_swap",
      "pk_protect",
      "pk_psychic",
      "pk_psychic_terrain",
      "pk_psycho_cut",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snatch",
      "pk_snore",
      "pk_speed_swap",
      "pk_stored_power",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_taunt",
      "pk_thief",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_torment",
      "pk_toxic",
      "pk_tri_attack",
      "pk_trick",
      "pk_trick_room",
      "pk_wonder_room",
      "pk_zen_headbutt"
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
    "baseExperience": 61,
    "catchRate": 180,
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
      "pk_focus_energy",
      "pk_revenge"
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
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulk_up",
      "pk_bulldoze",
      "pk_close_combat",
      "pk_dig",
      "pk_double_team",
      "pk_earthquake",
      "pk_encore",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_energy",
      "pk_focus_punch",
      "pk_frustration",
      "pk_heavy_slam",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_ice_punch",
      "pk_light_screen",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_payback",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_revenge",
      "pk_reversal",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_superpower",
      "pk_thief",
      "pk_thunder_punch",
      "pk_toxic",
      "pk_work_up"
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
    "baseExperience": 142,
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
    "evolveLevel": 32,
    "moves": [
      "pk_leer",
      "pk_low_kick",
      "pk_focus_energy",
      "pk_revenge"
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
        "level": 1,
        "moveId": "pk_focus_energy",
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
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulk_up",
      "pk_bulldoze",
      "pk_close_combat",
      "pk_dig",
      "pk_double_team",
      "pk_earthquake",
      "pk_encore",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_energy",
      "pk_focus_punch",
      "pk_frustration",
      "pk_heavy_slam",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_ice_punch",
      "pk_light_screen",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_payback",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_revenge",
      "pk_reversal",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stomping_tantrum",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_superpower",
      "pk_thief",
      "pk_thunder_punch",
      "pk_toxic",
      "pk_work_up"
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
    "baseExperience": 227,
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
      "pk_focus_energy",
      "pk_revenge"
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
        "level": 1,
        "moveId": "pk_focus_energy",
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
      "pk_assurance",
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulk_up",
      "pk_bulldoze",
      "pk_close_combat",
      "pk_cross_poison",
      "pk_darkest_lariat",
      "pk_dig",
      "pk_double_team",
      "pk_earthquake",
      "pk_encore",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_energy",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_heavy_slam",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hyper_beam",
      "pk_ice_punch",
      "pk_light_screen",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_payback",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_revenge",
      "pk_reversal",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_superpower",
      "pk_thief",
      "pk_throat_chop",
      "pk_thunder_punch",
      "pk_toxic",
      "pk_work_up"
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
    "baseExperience": 60,
    "catchRate": 255,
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
      "pk_vine_whip",
      "pk_growth",
      "pk_wrap",
      "pk_sleep_powder"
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
      "pk_acid_spray",
      "pk_attract",
      "pk_bullet_seed",
      "pk_cut",
      "pk_double_team",
      "pk_encore",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_grass_knot",
      "pk_grassy_glide",
      "pk_grassy_terrain",
      "pk_hidden_power",
      "pk_knock_off",
      "pk_leaf_storm",
      "pk_leech_life",
      "pk_lunge",
      "pk_magical_leaf",
      "pk_poison_jab",
      "pk_pounce",
      "pk_protect",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_solar_beam",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swords_dance",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_trailblaze",
      "pk_venoshock",
      "pk_weather_ball"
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
    "baseExperience": 137,
    "catchRate": 120,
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
    "evolveLevel": 28,
    "moves": [
      "pk_vine_whip",
      "pk_wrap",
      "pk_growth",
      "pk_sleep_powder"
    ],
    "levelUpLearnset": [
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
        "level": 1,
        "moveId": "pk_growth",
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
      "pk_acid_spray",
      "pk_attract",
      "pk_body_slam",
      "pk_bug_bite",
      "pk_bullet_seed",
      "pk_cut",
      "pk_double_team",
      "pk_encore",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_grass_knot",
      "pk_grassy_glide",
      "pk_grassy_terrain",
      "pk_hidden_power",
      "pk_knock_off",
      "pk_leaf_storm",
      "pk_leech_life",
      "pk_lunge",
      "pk_magical_leaf",
      "pk_poison_jab",
      "pk_pounce",
      "pk_protect",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_solar_beam",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_trailblaze",
      "pk_venoshock",
      "pk_weather_ball"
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
    "baseExperience": 221,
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
      "pk_leaf_storm",
      "pk_vine_whip",
      "pk_razor_leaf",
      "pk_sleep_powder"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leaf_storm",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_vine_whip",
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
        "moveId": "pk_sweet_scent",
        "source": "level"
      },
      {
        "level": 44,
        "moveId": "pk_leaf_blade",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_acid_spray",
      "pk_attract",
      "pk_body_slam",
      "pk_bug_bite",
      "pk_bullet_seed",
      "pk_cut",
      "pk_double_team",
      "pk_encore",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_grassy_glide",
      "pk_grassy_terrain",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_knock_off",
      "pk_leaf_storm",
      "pk_leech_life",
      "pk_lunge",
      "pk_magical_leaf",
      "pk_poison_jab",
      "pk_pounce",
      "pk_protect",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_scary_face",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_solar_beam",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_trailblaze",
      "pk_venoshock",
      "pk_weather_ball"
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
    "baseExperience": 67,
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
      "pk_acid",
      "pk_wrap"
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
      "pk_acid_spray",
      "pk_attract",
      "pk_blizzard",
      "pk_brine",
      "pk_brutal_swing",
      "pk_chilling_water",
      "pk_confuse_ray",
      "pk_cross_poison",
      "pk_cut",
      "pk_dazzling_gleam",
      "pk_dive",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_flip_turn",
      "pk_frustration",
      "pk_giga_drain",
      "pk_gunk_shot",
      "pk_hail",
      "pk_haze",
      "pk_hex",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_knock_off",
      "pk_liquidation",
      "pk_mud_shot",
      "pk_muddy_water",
      "pk_payback",
      "pk_poison_jab",
      "pk_pounce",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_scald",
      "pk_screech",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_snore",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_swords_dance",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_venoshock",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool"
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
    "baseExperience": 180,
    "catchRate": 60,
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
      "pk_wrap",
      "pk_poison_sting",
      "pk_acid",
      "pk_water_gun"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_sting",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_acid",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_reflect_type",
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
      "pk_acid_spray",
      "pk_attract",
      "pk_blizzard",
      "pk_brine",
      "pk_brutal_swing",
      "pk_chilling_water",
      "pk_confuse_ray",
      "pk_cross_poison",
      "pk_cut",
      "pk_dazzling_gleam",
      "pk_dive",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_flip_turn",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_gunk_shot",
      "pk_hail",
      "pk_haze",
      "pk_hex",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_knock_off",
      "pk_liquidation",
      "pk_mud_shot",
      "pk_muddy_water",
      "pk_payback",
      "pk_poison_jab",
      "pk_pounce",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_scald",
      "pk_scary_face",
      "pk_screech",
      "pk_secret_power",
      "pk_skitter_smack",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_snore",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_swords_dance",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_venom_drench",
      "pk_venoshock",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool"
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
    "baseExperience": 60,
    "catchRate": 255,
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
      "pk_tackle",
      "pk_defense_curl",
      "pk_rock_polish",
      "pk_rollout"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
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
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulldoze",
      "pk_curse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_punch",
      "pk_frustration",
      "pk_gyro_ball",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_iron_defense",
      "pk_metronome",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_sandstorm",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_smack_down",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder_punch",
      "pk_toxic"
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
    "baseExperience": 137,
    "catchRate": 120,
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
    "evolveLevel": 32,
    "moves": [
      "pk_tackle",
      "pk_defense_curl",
      "pk_rock_polish",
      "pk_rollout"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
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
      "pk_attract",
      "pk_body_press",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulldoze",
      "pk_curse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_gyro_ball",
      "pk_hard_press",
      "pk_heavy_slam",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_iron_defense",
      "pk_iron_head",
      "pk_metronome",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_sandstorm",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_smack_down",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder_punch",
      "pk_toxic"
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
    "baseExperience": 223,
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
      "pk_tackle",
      "pk_defense_curl",
      "pk_rock_polish",
      "pk_heavy_slam"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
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
        "moveId": "pk_heavy_slam",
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
      "pk_attract",
      "pk_body_press",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulldoze",
      "pk_curse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_gyro_ball",
      "pk_hard_press",
      "pk_heavy_slam",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hyper_beam",
      "pk_iron_defense",
      "pk_iron_head",
      "pk_metronome",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_sandstorm",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_smack_down",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder_punch",
      "pk_toxic"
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
    "baseExperience": 82,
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
      "pk_tackle",
      "pk_growl",
      "pk_tail_whip",
      "pk_ember"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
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
      "pk_agility",
      "pk_ally_switch",
      "pk_attract",
      "pk_body_slam",
      "pk_bounce",
      "pk_charm",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_spin",
      "pk_flamethrower",
      "pk_flare_blitz",
      "pk_frustration",
      "pk_heat_wave",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_iron_tail",
      "pk_low_kick",
      "pk_mystical_fire",
      "pk_overheat",
      "pk_play_rough",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_solar_beam",
      "pk_solar_blade",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_toxic",
      "pk_wild_charge",
      "pk_will_o_wisp"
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
    "baseExperience": 175,
    "catchRate": 60,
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
      "pk_smart_strike",
      "pk_tackle",
      "pk_tail_whip",
      "pk_growl"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_smart_strike",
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
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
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
      "pk_agility",
      "pk_ally_switch",
      "pk_attract",
      "pk_baton_pass",
      "pk_body_slam",
      "pk_bounce",
      "pk_charm",
      "pk_double_team",
      "pk_drill_run",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_spin",
      "pk_flamethrower",
      "pk_flare_blitz",
      "pk_frustration",
      "pk_giga_impact",
      "pk_heat_wave",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hyper_beam",
      "pk_iron_tail",
      "pk_low_kick",
      "pk_megahorn",
      "pk_mystical_fire",
      "pk_overheat",
      "pk_pay_day",
      "pk_play_rough",
      "pk_poison_jab",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_smart_strike",
      "pk_snore",
      "pk_solar_beam",
      "pk_solar_blade",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_throat_chop",
      "pk_toxic",
      "pk_wild_charge",
      "pk_will_o_wisp"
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
    "baseExperience": 63,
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
    "moves": [
      "pk_tackle",
      "pk_curse",
      "pk_growl",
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
        "moveId": "pk_curse",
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
      "pk_amnesia",
      "pk_attract",
      "pk_avalanche",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brine",
      "pk_bulldoze",
      "pk_calm_mind",
      "pk_chilling_water",
      "pk_curse",
      "pk_dig",
      "pk_dive",
      "pk_double_team",
      "pk_earthquake",
      "pk_endure",
      "pk_expanding_force",
      "pk_facade",
      "pk_fire_blast",
      "pk_flamethrower",
      "pk_flash",
      "pk_foul_play",
      "pk_frustration",
      "pk_future_sight",
      "pk_grass_knot",
      "pk_hail",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_imprison",
      "pk_iron_tail",
      "pk_light_screen",
      "pk_liquidation",
      "pk_mud_shot",
      "pk_pay_day",
      "pk_protect",
      "pk_psybeam",
      "pk_psych_up",
      "pk_psychic",
      "pk_psychic_terrain",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_scald",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snore",
      "pk_snowscape",
      "pk_stored_power",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder_wave",
      "pk_toxic",
      "pk_tri_attack",
      "pk_trick",
      "pk_trick_room",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool",
      "pk_wonder_room",
      "pk_zen_headbutt"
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
    "baseExperience": 172,
    "catchRate": 75,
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
      "pk_tackle",
      "pk_growl",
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
        "moveId": "pk_growl",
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
        "level": 1,
        "moveId": "pk_curse",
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
      "pk_amnesia",
      "pk_attract",
      "pk_avalanche",
      "pk_blizzard",
      "pk_body_press",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brine",
      "pk_bulldoze",
      "pk_calm_mind",
      "pk_chilling_water",
      "pk_curse",
      "pk_dig",
      "pk_dive",
      "pk_double_team",
      "pk_drain_punch",
      "pk_earthquake",
      "pk_endure",
      "pk_expanding_force",
      "pk_facade",
      "pk_fire_blast",
      "pk_flamethrower",
      "pk_flash",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_foul_play",
      "pk_frustration",
      "pk_future_sight",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_hail",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_imprison",
      "pk_iron_defense",
      "pk_iron_tail",
      "pk_light_screen",
      "pk_liquidation",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_mud_shot",
      "pk_muddy_water",
      "pk_nasty_plot",
      "pk_pay_day",
      "pk_protect",
      "pk_psybeam",
      "pk_psych_up",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_psychic_terrain",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_razor_shell",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_safeguard",
      "pk_scald",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snore",
      "pk_snowscape",
      "pk_stored_power",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder_wave",
      "pk_toxic",
      "pk_tri_attack",
      "pk_trick",
      "pk_trick_room",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool",
      "pk_wonder_room",
      "pk_zen_headbutt"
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
    "baseExperience": 65,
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
      "pk_supersonic",
      "pk_thunder_wave"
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
      "pk_charge",
      "pk_charge_beam",
      "pk_confuse_ray",
      "pk_double_team",
      "pk_eerie_impulse",
      "pk_electric_terrain",
      "pk_electro_ball",
      "pk_electroweb",
      "pk_endure",
      "pk_facade",
      "pk_flash",
      "pk_flash_cannon",
      "pk_frustration",
      "pk_gravity",
      "pk_gyro_ball",
      "pk_heavy_slam",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_iron_defense",
      "pk_iron_head",
      "pk_light_screen",
      "pk_metal_sound",
      "pk_protect",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_sandstorm",
      "pk_screech",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_steel_beam",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_volt_switch",
      "pk_wild_charge"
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
    "baseExperience": 163,
    "catchRate": 60,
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
      "pk_tri_attack",
      "pk_tackle",
      "pk_supersonic",
      "pk_thunder_shock"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tri_attack",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_supersonic",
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
        "level": 1,
        "moveId": "pk_electric_terrain",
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
      "pk_charge",
      "pk_charge_beam",
      "pk_confuse_ray",
      "pk_double_team",
      "pk_eerie_impulse",
      "pk_electric_terrain",
      "pk_electro_ball",
      "pk_electroweb",
      "pk_endure",
      "pk_facade",
      "pk_flash",
      "pk_flash_cannon",
      "pk_frustration",
      "pk_giga_impact",
      "pk_gravity",
      "pk_gyro_ball",
      "pk_heavy_slam",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_iron_defense",
      "pk_iron_head",
      "pk_light_screen",
      "pk_metal_sound",
      "pk_protect",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_sandstorm",
      "pk_screech",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_steel_beam",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_tri_attack",
      "pk_volt_switch",
      "pk_wild_charge"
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
    "baseExperience": 132,
    "catchRate": 45,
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
      "pk_sand_attack",
      "pk_peck",
      "pk_leer",
      "pk_fury_cutter"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_peck",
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_agility",
      "pk_air_slash",
      "pk_attract",
      "pk_baton_pass",
      "pk_body_slam",
      "pk_brave_bird",
      "pk_brutal_swing",
      "pk_close_combat",
      "pk_cut",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fly",
      "pk_focus_energy",
      "pk_frustration",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_iron_tail",
      "pk_leaf_blade",
      "pk_poison_jab",
      "pk_protect",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_revenge",
      "pk_round",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_solar_blade",
      "pk_steel_wing",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_thief",
      "pk_throat_chop",
      "pk_toxic",
      "pk_u_turn",
      "pk_uproar",
      "pk_work_up"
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
    "baseExperience": 62,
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
      "pk_quick_attack",
      "pk_fury_attack"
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_agility",
      "pk_attract",
      "pk_baton_pass",
      "pk_body_slam",
      "pk_brave_bird",
      "pk_double_edge",
      "pk_double_team",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_feather_dance",
      "pk_fly",
      "pk_frustration",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_knock_off",
      "pk_low_kick",
      "pk_lunge",
      "pk_mud_slap",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_steel_wing",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_tailwind",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_toxic",
      "pk_uproar"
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
    "baseExperience": 165,
    "catchRate": 45,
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
      "pk_tri_attack",
      "pk_growl",
      "pk_peck",
      "pk_quick_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_agility",
      "pk_attract",
      "pk_baton_pass",
      "pk_body_slam",
      "pk_brave_bird",
      "pk_double_edge",
      "pk_double_team",
      "pk_drill_run",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_feather_dance",
      "pk_fly",
      "pk_frustration",
      "pk_giga_impact",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_knock_off",
      "pk_low_kick",
      "pk_lunge",
      "pk_mud_slap",
      "pk_pounce",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_steel_wing",
      "pk_stomping_tantrum",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_tailwind",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_torment",
      "pk_toxic",
      "pk_trailblaze",
      "pk_uproar"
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
    "baseExperience": 65,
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
      "pk_growl",
      "pk_charm",
      "pk_icy_wind"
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
      "pk_attract",
      "pk_avalanche",
      "pk_blizzard",
      "pk_body_slam",
      "pk_charm",
      "pk_chilling_water",
      "pk_curse",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_drill_run",
      "pk_encore",
      "pk_endure",
      "pk_facade",
      "pk_fling",
      "pk_flip_turn",
      "pk_frustration",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_ice_spinner",
      "pk_icicle_spear",
      "pk_icy_wind",
      "pk_muddy_water",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_safeguard",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_smart_strike",
      "pk_snowscape",
      "pk_substitute",
      "pk_surf",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_triple_axel",
      "pk_uproar",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool"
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
    "baseExperience": 166,
    "catchRate": 75,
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
      "pk_sheer_cold",
      "pk_headbutt",
      "pk_growl",
      "pk_icy_wind"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_sheer_cold",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_headbutt",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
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
      "pk_alluring_voice",
      "pk_attract",
      "pk_avalanche",
      "pk_blizzard",
      "pk_body_slam",
      "pk_charm",
      "pk_chilling_water",
      "pk_curse",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_drill_run",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fling",
      "pk_flip_turn",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_spinner",
      "pk_icicle_spear",
      "pk_icy_wind",
      "pk_knock_off",
      "pk_liquidation",
      "pk_muddy_water",
      "pk_play_rough",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_safeguard",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_smart_strike",
      "pk_snowscape",
      "pk_substitute",
      "pk_surf",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_triple_axel",
      "pk_uproar",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool"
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
    "baseExperience": 65,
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
      "pk_pound",
      "pk_poison_gas",
      "pk_harden",
      "pk_mud_slap"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_gas",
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
      "pk_acid_spray",
      "pk_attract",
      "pk_body_slam",
      "pk_confuse_ray",
      "pk_curse",
      "pk_dig",
      "pk_double_team",
      "pk_drain_punch",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_frustration",
      "pk_giga_drain",
      "pk_gunk_shot",
      "pk_haze",
      "pk_helping_hand",
      "pk_hex",
      "pk_hidden_power",
      "pk_ice_punch",
      "pk_imprison",
      "pk_metronome",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_pain_split",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_tomb",
      "pk_sandstorm",
      "pk_scary_face",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_substitute",
      "pk_sunny_day",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_venoshock",
      "pk_zen_headbutt"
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
    "baseExperience": 175,
    "catchRate": 75,
    "isLegendary": false,
    "evYield": {
      "hp": 1,
      "atk": 1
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
      "pk_pound",
      "pk_harden",
      "pk_poison_gas",
      "pk_mud_slap"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_gas",
        "source": "level"
      },
      {
        "level": 1,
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
      "pk_acid_spray",
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_confuse_ray",
      "pk_curse",
      "pk_dark_pulse",
      "pk_dig",
      "pk_double_team",
      "pk_drain_punch",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_gunk_shot",
      "pk_haze",
      "pk_helping_hand",
      "pk_hex",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_ice_punch",
      "pk_imprison",
      "pk_knock_off",
      "pk_lash_out",
      "pk_lunge",
      "pk_metronome",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_pain_split",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_sandstorm",
      "pk_scary_face",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_spite",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_venoshock",
      "pk_zen_headbutt"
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
    "baseExperience": 61,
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
    "evolveLevel": 28,
    "moves": [
      "pk_tackle",
      "pk_water_gun",
      "pk_withdraw",
      "pk_ice_shard"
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
      "pk_attract",
      "pk_avalanche",
      "pk_blizzard",
      "pk_brine",
      "pk_chilling_water",
      "pk_dive",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_frustration",
      "pk_hail",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_ice_spinner",
      "pk_icicle_spear",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_liquidation",
      "pk_mud_shot",
      "pk_payback",
      "pk_protect",
      "pk_rain_dance",
      "pk_razor_shell",
      "pk_rest",
      "pk_return",
      "pk_rock_blast",
      "pk_round",
      "pk_screech",
      "pk_secret_power",
      "pk_self_destruct",
      "pk_sleep_talk",
      "pk_snore",
      "pk_snowscape",
      "pk_spikes",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_tri_attack",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool"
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
    "baseExperience": 184,
    "catchRate": 60,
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
      "pk_icicle_spear",
      "pk_tackle",
      "pk_leer",
      "pk_supersonic"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_icicle_spear",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_water_gun",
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
        "moveId": "pk_aurora_beam",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_withdraw",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_protect",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_spikes",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_whirlpool",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_iron_defense",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_toxic_spikes",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ice_shard",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_shell_smash",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_icicle_crash",
        "source": "level"
      },
      {
        "level": 5,
        "moveId": "pk_razor_shell",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_attract",
      "pk_avalanche",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brine",
      "pk_chilling_water",
      "pk_dive",
      "pk_double_team",
      "pk_drill_run",
      "pk_endure",
      "pk_facade",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_spinner",
      "pk_icicle_spear",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_light_screen",
      "pk_liquidation",
      "pk_mud_shot",
      "pk_payback",
      "pk_pin_missile",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_razor_shell",
      "pk_rest",
      "pk_return",
      "pk_rock_blast",
      "pk_round",
      "pk_scary_face",
      "pk_screech",
      "pk_secret_power",
      "pk_self_destruct",
      "pk_sleep_talk",
      "pk_smart_strike",
      "pk_snore",
      "pk_snowscape",
      "pk_spikes",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_torment",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_tri_attack",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool"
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
    "baseExperience": 62,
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
      "pk_hypnosis",
      "pk_mean_look"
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
      "pk_acid_spray",
      "pk_ally_switch",
      "pk_attract",
      "pk_confuse_ray",
      "pk_curse",
      "pk_dark_pulse",
      "pk_dazzling_gleam",
      "pk_double_team",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_fire_punch",
      "pk_foul_play",
      "pk_frustration",
      "pk_giga_drain",
      "pk_gunk_shot",
      "pk_haze",
      "pk_hex",
      "pk_hidden_power",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_imprison",
      "pk_nasty_plot",
      "pk_night_shade",
      "pk_pain_split",
      "pk_payback",
      "pk_poison_jab",
      "pk_poltergeist",
      "pk_protect",
      "pk_psych_up",
      "pk_psychic",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_scary_face",
      "pk_secret_power",
      "pk_self_destruct",
      "pk_shadow_ball",
      "pk_skill_swap",
      "pk_skitter_smack",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_snatch",
      "pk_snore",
      "pk_spite",
      "pk_substitute",
      "pk_sunny_day",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_trick",
      "pk_trick_room",
      "pk_uproar",
      "pk_venoshock",
      "pk_will_o_wisp",
      "pk_wonder_room"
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
    "baseExperience": 142,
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
    "evolveLevel": 32,
    "moves": [
      "pk_shadow_punch",
      "pk_hypnosis",
      "pk_confuse_ray",
      "pk_lick"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_shadow_punch",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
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
      "pk_acid_spray",
      "pk_ally_switch",
      "pk_attract",
      "pk_confuse_ray",
      "pk_curse",
      "pk_dark_pulse",
      "pk_dazzling_gleam",
      "pk_double_team",
      "pk_encore",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_fire_punch",
      "pk_fling",
      "pk_focus_blast",
      "pk_foul_play",
      "pk_frustration",
      "pk_giga_drain",
      "pk_gunk_shot",
      "pk_haze",
      "pk_hex",
      "pk_hidden_power",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_imprison",
      "pk_metronome",
      "pk_nasty_plot",
      "pk_night_shade",
      "pk_pain_split",
      "pk_payback",
      "pk_phantom_force",
      "pk_poison_jab",
      "pk_poltergeist",
      "pk_protect",
      "pk_psych_up",
      "pk_psychic",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_scary_face",
      "pk_secret_power",
      "pk_self_destruct",
      "pk_shadow_ball",
      "pk_shadow_claw",
      "pk_skill_swap",
      "pk_skitter_smack",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_snatch",
      "pk_snore",
      "pk_spite",
      "pk_substitute",
      "pk_sunny_day",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_trick",
      "pk_trick_room",
      "pk_uproar",
      "pk_venoshock",
      "pk_will_o_wisp",
      "pk_wonder_room"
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
    "baseExperience": 225,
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
      "pk_hypnosis",
      "pk_confuse_ray",
      "pk_lick",
      "pk_perish_song"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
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
        "level": 1,
        "moveId": "pk_perish_song",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_mean_look",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_shadow_punch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_reflect_type",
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
      "pk_acid_spray",
      "pk_ally_switch",
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_confuse_ray",
      "pk_curse",
      "pk_dark_pulse",
      "pk_dazzling_gleam",
      "pk_double_team",
      "pk_drain_punch",
      "pk_encore",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_fire_punch",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_foul_play",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_gunk_shot",
      "pk_haze",
      "pk_hex",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_imprison",
      "pk_knock_off",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_nasty_plot",
      "pk_night_shade",
      "pk_pain_split",
      "pk_payback",
      "pk_phantom_force",
      "pk_poison_jab",
      "pk_poltergeist",
      "pk_protect",
      "pk_psych_up",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_scary_face",
      "pk_secret_power",
      "pk_self_destruct",
      "pk_shadow_ball",
      "pk_shadow_claw",
      "pk_skill_swap",
      "pk_skitter_smack",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_snatch",
      "pk_snore",
      "pk_spite",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_trick",
      "pk_trick_room",
      "pk_uproar",
      "pk_venoshock",
      "pk_will_o_wisp",
      "pk_wonder_room"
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
    "baseExperience": 77,
    "catchRate": 45,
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
      "pk_bind",
      "pk_tackle",
      "pk_rock_throw",
      "pk_harden"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_bind",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_rock_throw",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_harden",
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
      "pk_attract",
      "pk_body_press",
      "pk_body_slam",
      "pk_breaking_swipe",
      "pk_brutal_swing",
      "pk_bulldoze",
      "pk_dig",
      "pk_double_team",
      "pk_dragon_dance",
      "pk_dragon_pulse",
      "pk_drill_run",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_flash_cannon",
      "pk_frustration",
      "pk_gyro_ball",
      "pk_heavy_slam",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_iron_head",
      "pk_iron_tail",
      "pk_payback",
      "pk_protect",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sand_tomb",
      "pk_sandstorm",
      "pk_scary_face",
      "pk_screech",
      "pk_secret_power",
      "pk_self_destruct",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_taunt",
      "pk_torment",
      "pk_toxic"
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
    "baseExperience": 66,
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
      "pk_pound",
      "pk_hypnosis",
      "pk_disable",
      "pk_confusion"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hypnosis",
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
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_calm_mind",
      "pk_curse",
      "pk_dazzling_gleam",
      "pk_double_edge",
      "pk_double_team",
      "pk_drain_punch",
      "pk_draining_kiss",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_expanding_force",
      "pk_facade",
      "pk_fire_punch",
      "pk_flash",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_foul_play",
      "pk_frustration",
      "pk_future_sight",
      "pk_grass_knot",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_ice_punch",
      "pk_imprison",
      "pk_knock_off",
      "pk_light_screen",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_metronome",
      "pk_nasty_plot",
      "pk_night_shade",
      "pk_protect",
      "pk_psybeam",
      "pk_psych_up",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_psychic_terrain",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_safeguard",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snatch",
      "pk_stored_power",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_torment",
      "pk_toxic",
      "pk_trailblaze",
      "pk_trick",
      "pk_trick_room",
      "pk_zen_headbutt"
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
    "baseExperience": 169,
    "catchRate": 75,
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
      "pk_pound",
      "pk_disable",
      "pk_confusion",
      "pk_hypnosis"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hypnosis",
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
      "pk_attract",
      "pk_baton_pass",
      "pk_body_press",
      "pk_body_slam",
      "pk_brick_break",
      "pk_calm_mind",
      "pk_confuse_ray",
      "pk_curse",
      "pk_dazzling_gleam",
      "pk_double_edge",
      "pk_double_team",
      "pk_drain_punch",
      "pk_draining_kiss",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_expanding_force",
      "pk_facade",
      "pk_fire_punch",
      "pk_flash",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_foul_play",
      "pk_frustration",
      "pk_future_sight",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_haze",
      "pk_helping_hand",
      "pk_hex",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_ice_punch",
      "pk_imprison",
      "pk_knock_off",
      "pk_light_screen",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_metronome",
      "pk_nasty_plot",
      "pk_night_shade",
      "pk_protect",
      "pk_psybeam",
      "pk_psych_up",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_psychic_terrain",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_safeguard",
      "pk_scary_face",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snatch",
      "pk_stored_power",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_torment",
      "pk_toxic",
      "pk_trailblaze",
      "pk_trick",
      "pk_trick_room",
      "pk_zen_headbutt"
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
    "baseExperience": 65,
    "catchRate": 225,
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
      "pk_harden",
      "pk_metal_claw"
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
      "pk_agility",
      "pk_ally_switch",
      "pk_amnesia",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brine",
      "pk_cut",
      "pk_dig",
      "pk_dive",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fling",
      "pk_frustration",
      "pk_hail",
      "pk_hidden_power",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_liquidation",
      "pk_mud_shot",
      "pk_protect",
      "pk_rain_dance",
      "pk_razor_shell",
      "pk_rest",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scald",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_superpower",
      "pk_surf",
      "pk_swords_dance",
      "pk_thief",
      "pk_toxic",
      "pk_water_pulse",
      "pk_whirlpool",
      "pk_x_scissor"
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
    "baseExperience": 166,
    "catchRate": 60,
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
      "pk_water_gun",
      "pk_harden",
      "pk_metal_claw"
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
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_metal_claw",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hammer_arm",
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
      "pk_agility",
      "pk_ally_switch",
      "pk_amnesia",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brine",
      "pk_brutal_swing",
      "pk_cut",
      "pk_dig",
      "pk_dive",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fling",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_liquidation",
      "pk_mud_shot",
      "pk_protect",
      "pk_rain_dance",
      "pk_razor_shell",
      "pk_rest",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scald",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stomping_tantrum",
      "pk_strength",
      "pk_substitute",
      "pk_superpower",
      "pk_surf",
      "pk_swords_dance",
      "pk_thief",
      "pk_toxic",
      "pk_water_pulse",
      "pk_whirlpool",
      "pk_x_scissor"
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
    "baseExperience": 66,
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
      "pk_tackle",
      "pk_charge",
      "pk_thunder_shock",
      "pk_eerie_impulse"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charge",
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
      "pk_agility",
      "pk_charge",
      "pk_charge_beam",
      "pk_double_edge",
      "pk_double_team",
      "pk_eerie_impulse",
      "pk_electric_terrain",
      "pk_electro_ball",
      "pk_electroweb",
      "pk_endure",
      "pk_facade",
      "pk_flash",
      "pk_foul_play",
      "pk_frustration",
      "pk_gyro_ball",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_light_screen",
      "pk_metal_sound",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_substitute",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_volt_switch",
      "pk_wild_charge"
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
    "baseExperience": 172,
    "catchRate": 60,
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
      "pk_tackle",
      "pk_thunder_shock",
      "pk_charge",
      "pk_eerie_impulse"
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
      "pk_agility",
      "pk_charge",
      "pk_charge_beam",
      "pk_curse",
      "pk_double_edge",
      "pk_double_team",
      "pk_eerie_impulse",
      "pk_electric_terrain",
      "pk_electro_ball",
      "pk_electroweb",
      "pk_endure",
      "pk_facade",
      "pk_flash",
      "pk_foul_play",
      "pk_frustration",
      "pk_giga_impact",
      "pk_gyro_ball",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_light_screen",
      "pk_metal_sound",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_scary_face",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_substitute",
      "pk_supercell_slam",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_volt_switch",
      "pk_wild_charge"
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
    "baseExperience": 65,
    "catchRate": 90,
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
    "evolveLevel": 28,
    "moves": [
      "pk_absorb",
      "pk_hypnosis",
      "pk_reflect",
      "pk_leech_seed"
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
      "pk_attract",
      "pk_bullet_seed",
      "pk_curse",
      "pk_double_team",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_grass_knot",
      "pk_grassy_glide",
      "pk_grassy_terrain",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_imprison",
      "pk_leaf_storm",
      "pk_light_screen",
      "pk_power_swap",
      "pk_protect",
      "pk_psybeam",
      "pk_psych_up",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_psyshock",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_self_destruct",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_snore",
      "pk_solar_beam",
      "pk_stored_power",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swords_dance",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_trick",
      "pk_trick_room",
      "pk_uproar",
      "pk_zen_headbutt"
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
    "baseExperience": 186,
    "catchRate": 45,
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
      "pk_stomp",
      "pk_absorb",
      "pk_mega_drain",
      "pk_leech_seed"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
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
        "moveId": "pk_mega_drain",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leech_seed",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_solar_beam",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_hypnosis",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_reflect",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_giga_drain",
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
        "moveId": "pk_extrasensory",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bullet_seed",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_worry_seed",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_seed_bomb",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leaf_storm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wood_hammer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_psyshock",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_attract",
      "pk_body_slam",
      "pk_bulldoze",
      "pk_bullet_seed",
      "pk_calm_mind",
      "pk_curse",
      "pk_double_edge",
      "pk_double_team",
      "pk_earthquake",
      "pk_endure",
      "pk_energy_ball",
      "pk_expanding_force",
      "pk_facade",
      "pk_flash",
      "pk_frustration",
      "pk_future_sight",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_grassy_glide",
      "pk_grassy_terrain",
      "pk_gravity",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_imprison",
      "pk_leaf_storm",
      "pk_light_screen",
      "pk_low_kick",
      "pk_magical_leaf",
      "pk_power_swap",
      "pk_protect",
      "pk_psybeam",
      "pk_psych_up",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_psychic_terrain",
      "pk_psycho_cut",
      "pk_psyshock",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_self_destruct",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_snore",
      "pk_solar_beam",
      "pk_stomping_tantrum",
      "pk_stored_power",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swords_dance",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_trick",
      "pk_trick_room",
      "pk_uproar",
      "pk_zen_headbutt"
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
    "baseExperience": 64,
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
    "moves": [
      "pk_growl",
      "pk_mud_slap",
      "pk_tail_whip",
      "pk_false_swipe"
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brutal_swing",
      "pk_bulldoze",
      "pk_dig",
      "pk_double_team",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_energy",
      "pk_focus_punch",
      "pk_frustration",
      "pk_hidden_power",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_iron_head",
      "pk_iron_tail",
      "pk_low_kick",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_protect",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_screech",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_thief",
      "pk_thunder_punch",
      "pk_toxic",
      "pk_uproar"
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
    "baseExperience": 149,
    "catchRate": 75,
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
      "pk_tail_whip",
      "pk_growl",
      "pk_mud_slap",
      "pk_false_swipe"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tail_whip",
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brutal_swing",
      "pk_bulldoze",
      "pk_dig",
      "pk_double_team",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_energy",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_iron_head",
      "pk_iron_tail",
      "pk_low_kick",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_outrage",
      "pk_protect",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_screech",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_thief",
      "pk_throat_chop",
      "pk_thunder_punch",
      "pk_toxic",
      "pk_uproar"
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
    "baseExperience": 159,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "atk": 2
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
      "pk_brick_break",
      "pk_tackle",
      "pk_focus_energy",
      "pk_fake_out"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_brick_break",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fake_out",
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
      "pk_attract",
      "pk_aura_sphere",
      "pk_baton_pass",
      "pk_blaze_kick",
      "pk_body_slam",
      "pk_bounce",
      "pk_brick_break",
      "pk_bulk_up",
      "pk_bulldoze",
      "pk_close_combat",
      "pk_coaching",
      "pk_double_edge",
      "pk_double_team",
      "pk_earthquake",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_energy",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_knock_off",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_lunge",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_mud_slap",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_revenge",
      "pk_reversal",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_superpower",
      "pk_swift",
      "pk_swords_dance",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_toxic",
      "pk_upper_hand",
      "pk_uproar",
      "pk_vacuum_wave",
      "pk_work_up"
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
    "baseExperience": 159,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spDef": 2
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
      "pk_drain_punch",
      "pk_tackle",
      "pk_focus_energy",
      "pk_fake_out"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_drain_punch",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_focus_energy",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_fake_out",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_feint",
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
      "pk_agility",
      "pk_attract",
      "pk_aura_sphere",
      "pk_baton_pass",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulk_up",
      "pk_bulldoze",
      "pk_close_combat",
      "pk_coaching",
      "pk_double_edge",
      "pk_double_team",
      "pk_drain_punch",
      "pk_earthquake",
      "pk_encore",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fire_punch",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_energy",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_ice_punch",
      "pk_knock_off",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_mud_slap",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_revenge",
      "pk_reversal",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_thunder_punch",
      "pk_toxic",
      "pk_trailblaze",
      "pk_upper_hand",
      "pk_uproar",
      "pk_vacuum_wave",
      "pk_work_up"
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
    "baseExperience": 77,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "hp": 2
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
      "pk_lick",
      "pk_rollout",
      "pk_supersonic"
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
      "pk_amnesia",
      "pk_attract",
      "pk_blizzard",
      "pk_body_press",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brutal_swing",
      "pk_bulldoze",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_iron_tail",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_muddy_water",
      "pk_power_whip",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_screech",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_solar_beam",
      "pk_stomping_tantrum",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_surf",
      "pk_swords_dance",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_water_pulse",
      "pk_whirlpool",
      "pk_work_up",
      "pk_zen_headbutt"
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
    "baseExperience": 68,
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
    "moves": [
      "pk_tackle",
      "pk_poison_gas",
      "pk_smog",
      "pk_smokescreen"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_gas",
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
      "pk_acid_spray",
      "pk_assurance",
      "pk_attract",
      "pk_body_slam",
      "pk_curse",
      "pk_dark_pulse",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_flamethrower",
      "pk_flash",
      "pk_frustration",
      "pk_gunk_shot",
      "pk_gyro_ball",
      "pk_haze",
      "pk_hidden_power",
      "pk_pain_split",
      "pk_payback",
      "pk_protect",
      "pk_psybeam",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_scary_face",
      "pk_screech",
      "pk_secret_power",
      "pk_self_destruct",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_snore",
      "pk_spite",
      "pk_substitute",
      "pk_sunny_day",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_uproar",
      "pk_venom_drench",
      "pk_venoshock",
      "pk_will_o_wisp"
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
    "baseExperience": 172,
    "catchRate": 60,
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
      "pk_double_hit",
      "pk_tackle",
      "pk_smokescreen",
      "pk_smog"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_double_hit",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smokescreen",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smog",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_poison_gas",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_heat_wave",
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
      "pk_acid_spray",
      "pk_assurance",
      "pk_attract",
      "pk_body_slam",
      "pk_curse",
      "pk_dark_pulse",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_flamethrower",
      "pk_flash",
      "pk_frustration",
      "pk_giga_impact",
      "pk_gunk_shot",
      "pk_gyro_ball",
      "pk_haze",
      "pk_heat_wave",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_pain_split",
      "pk_payback",
      "pk_protect",
      "pk_psybeam",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_scary_face",
      "pk_screech",
      "pk_secret_power",
      "pk_self_destruct",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_sludge_wave",
      "pk_snore",
      "pk_spite",
      "pk_substitute",
      "pk_sunny_day",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_uproar",
      "pk_venom_drench",
      "pk_venoshock",
      "pk_will_o_wisp"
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
    "baseExperience": 69,
    "catchRate": 120,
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
      "pk_smack_down",
      "pk_bulldoze"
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
      "pk_attract",
      "pk_blizzard",
      "pk_body_press",
      "pk_body_slam",
      "pk_bulldoze",
      "pk_crunch",
      "pk_curse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_dragon_pulse",
      "pk_drill_run",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_fang",
      "pk_flamethrower",
      "pk_frustration",
      "pk_heavy_slam",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_ice_beam",
      "pk_ice_fang",
      "pk_icy_wind",
      "pk_iron_tail",
      "pk_megahorn",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_payback",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_reversal",
      "pk_roar",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_scary_face",
      "pk_scorching_sands",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_smack_down",
      "pk_smart_strike",
      "pk_snore",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_supercell_slam",
      "pk_superpower",
      "pk_swords_dance",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_fang",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_uproar"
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
    "baseExperience": 170,
    "catchRate": 60,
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
      "pk_hammer_arm",
      "pk_tackle",
      "pk_tail_whip",
      "pk_smack_down"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_hammer_arm",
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
        "moveId": "pk_smack_down",
        "source": "level"
      },
      {
        "level": 1,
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
      "pk_attract",
      "pk_avalanche",
      "pk_blizzard",
      "pk_body_press",
      "pk_body_slam",
      "pk_breaking_swipe",
      "pk_brick_break",
      "pk_brutal_swing",
      "pk_bulldoze",
      "pk_crunch",
      "pk_curse",
      "pk_cut",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_dragon_pulse",
      "pk_drill_run",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_fang",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_heat_crash",
      "pk_heavy_slam",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_fang",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_iron_tail",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_megahorn",
      "pk_meteor_beam",
      "pk_mud_shot",
      "pk_mud_slap",
      "pk_outrage",
      "pk_pay_day",
      "pk_payback",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_reversal",
      "pk_roar",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_scary_face",
      "pk_scorching_sands",
      "pk_secret_power",
      "pk_shadow_claw",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_smack_down",
      "pk_smart_strike",
      "pk_snore",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_supercell_slam",
      "pk_superpower",
      "pk_surf",
      "pk_swords_dance",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_fang",
      "pk_thunder_punch",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_uproar",
      "pk_whirlpool"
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
    "baseExperience": 395,
    "catchRate": 30,
    "isLegendary": false,
    "evYield": {
      "hp": 2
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
      "pk_pound",
      "pk_defense_curl",
      "pk_sweet_kiss",
      "pk_charm"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sweet_kiss",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_disarming_voice",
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
      "pk_ally_switch",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulldoze",
      "pk_calm_mind",
      "pk_charm",
      "pk_chilling_water",
      "pk_dazzling_gleam",
      "pk_disarming_voice",
      "pk_double_edge",
      "pk_double_team",
      "pk_drain_punch",
      "pk_earthquake",
      "pk_electric_terrain",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_flash",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_gravity",
      "pk_hail",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_hyper_voice",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_iron_tail",
      "pk_light_screen",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_protect",
      "pk_psychic",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_safeguard",
      "pk_sandstorm",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snatch",
      "pk_snore",
      "pk_snowscape",
      "pk_solar_beam",
      "pk_stealth_rock",
      "pk_stomping_tantrum",
      "pk_stored_power",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_trailblaze",
      "pk_tri_attack",
      "pk_uproar",
      "pk_water_pulse",
      "pk_wild_charge",
      "pk_work_up",
      "pk_zen_headbutt"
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
    "baseExperience": 87,
    "catchRate": 45,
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
      "pk_bind",
      "pk_absorb",
      "pk_stun_spore",
      "pk_growth"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_bind",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_absorb",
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
      "pk_amnesia",
      "pk_attract",
      "pk_body_slam",
      "pk_bullet_seed",
      "pk_cut",
      "pk_double_team",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_flash",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_grassy_terrain",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_leaf_storm",
      "pk_power_swap",
      "pk_power_whip",
      "pk_protect",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_sleep_talk",
      "pk_sludge_bomb",
      "pk_snore",
      "pk_solar_beam",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swords_dance",
      "pk_thief",
      "pk_toxic"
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
    "baseExperience": 172,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "hp": 2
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
      "pk_growl",
      "pk_fake_out"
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
      "pk_aerial_ace",
      "pk_assurance",
      "pk_attract",
      "pk_avalanche",
      "pk_beat_up",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulldoze",
      "pk_crunch",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_drain_punch",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_energy",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_iron_tail",
      "pk_low_kick",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_outrage",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_reversal",
      "pk_roar",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_safeguard",
      "pk_sandstorm",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shadow_claw",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_solar_beam",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_surf",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_uproar",
      "pk_water_pulse",
      "pk_whirlpool",
      "pk_work_up"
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
    "baseExperience": 59,
    "catchRate": 225,
    "isLegendary": false,
    "evYield": {
      "spAtk": 1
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
      "pk_smokescreen",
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
      "pk_agility",
      "pk_attract",
      "pk_blizzard",
      "pk_bounce",
      "pk_brine",
      "pk_chilling_water",
      "pk_dive",
      "pk_double_team",
      "pk_dragon_dance",
      "pk_dragon_pulse",
      "pk_endure",
      "pk_facade",
      "pk_flash_cannon",
      "pk_flip_turn",
      "pk_focus_energy",
      "pk_frustration",
      "pk_hail",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_liquidation",
      "pk_muddy_water",
      "pk_outrage",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_scald",
      "pk_scale_shot",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_tera_blast",
      "pk_toxic",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool"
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
    "baseExperience": 154,
    "catchRate": 75,
    "isLegendary": false,
    "evYield": {
      "def": 1,
      "spAtk": 1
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
      "pk_water_gun",
      "pk_smokescreen",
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
        "moveId": "pk_water_gun",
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
      "pk_agility",
      "pk_attract",
      "pk_blizzard",
      "pk_bounce",
      "pk_brine",
      "pk_chilling_water",
      "pk_dive",
      "pk_double_team",
      "pk_dragon_dance",
      "pk_dragon_pulse",
      "pk_endure",
      "pk_facade",
      "pk_flash_cannon",
      "pk_flip_turn",
      "pk_focus_energy",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_liquidation",
      "pk_muddy_water",
      "pk_outrage",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_scald",
      "pk_scale_shot",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_snowscape",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_tera_blast",
      "pk_toxic",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool"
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
    "baseExperience": 64,
    "catchRate": 225,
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
      "pk_tail_whip",
      "pk_peck",
      "pk_supersonic",
      "pk_water_pulse"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_peck",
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
      "pk_agility",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_bounce",
      "pk_dive",
      "pk_double_team",
      "pk_drill_run",
      "pk_endure",
      "pk_facade",
      "pk_frustration",
      "pk_hail",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_megahorn",
      "pk_mud_shot",
      "pk_muddy_water",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_scald",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_smart_strike",
      "pk_snore",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_swords_dance",
      "pk_throat_chop",
      "pk_toxic",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool"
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
    "baseExperience": 158,
    "catchRate": 60,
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
      "pk_tail_whip",
      "pk_supersonic",
      "pk_peck",
      "pk_water_pulse"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_supersonic",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_peck",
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
      "pk_agility",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_bounce",
      "pk_dive",
      "pk_double_team",
      "pk_drill_run",
      "pk_endure",
      "pk_facade",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_megahorn",
      "pk_mud_shot",
      "pk_muddy_water",
      "pk_poison_jab",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_scald",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_smart_strike",
      "pk_snore",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_swords_dance",
      "pk_throat_chop",
      "pk_toxic",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool"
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
    "baseExperience": 68,
    "catchRate": 225,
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
    "evolveLevel": 28,
    "moves": [
      "pk_tackle",
      "pk_harden",
      "pk_water_gun",
      "pk_confuse_ray"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_harden",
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
      "pk_blizzard",
      "pk_brine",
      "pk_cosmic_power",
      "pk_dazzling_gleam",
      "pk_dive",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_flash",
      "pk_flash_cannon",
      "pk_frustration",
      "pk_gyro_ball",
      "pk_hail",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_light_screen",
      "pk_power_gem",
      "pk_protect",
      "pk_psychic",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_scald",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_tri_attack",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool"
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
    "baseExperience": 182,
    "catchRate": 60,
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
      "pk_tackle",
      "pk_water_gun",
      "pk_hydro_pump",
      "pk_surf"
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
        "level": 1,
        "moveId": "pk_hydro_pump",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_surf",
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
        "moveId": "pk_recover",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_harden",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_minimize",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_confuse_ray",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_light_screen",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_rapid_spin",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_cosmic_power",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_brine",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_power_gem",
        "source": "level"
      }
    ],
    "tmMoves": [
      "pk_agility",
      "pk_ally_switch",
      "pk_avalanche",
      "pk_blizzard",
      "pk_brine",
      "pk_cosmic_power",
      "pk_dazzling_gleam",
      "pk_dive",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_flash",
      "pk_flash_cannon",
      "pk_frustration",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_gyro_ball",
      "pk_hail",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_light_screen",
      "pk_power_gem",
      "pk_protect",
      "pk_psychic",
      "pk_psycho_cut",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_scald",
      "pk_secret_power",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snore",
      "pk_substitute",
      "pk_surf",
      "pk_swift",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_tri_attack",
      "pk_trick",
      "pk_trick_room",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool",
      "pk_wonder_room"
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
    "baseExperience": 161,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spDef": 2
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
      "pk_baton_pass",
      "pk_encore",
      "pk_copycat"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_baton_pass",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_encore",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_power_swap",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_guard_swap",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_wide_guard",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_guard",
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
      "pk_ally_switch",
      "pk_attract",
      "pk_baton_pass",
      "pk_body_slam",
      "pk_brick_break",
      "pk_calm_mind",
      "pk_charm",
      "pk_dazzling_gleam",
      "pk_double_team",
      "pk_drain_punch",
      "pk_encore",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_fire_punch",
      "pk_flash",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_foul_play",
      "pk_frustration",
      "pk_future_sight",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_guard_swap",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_light_screen",
      "pk_magic_room",
      "pk_magical_leaf",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_misty_terrain",
      "pk_mystical_fire",
      "pk_nasty_plot",
      "pk_payback",
      "pk_power_swap",
      "pk_protect",
      "pk_psychic",
      "pk_psychic_terrain",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snatch",
      "pk_snore",
      "pk_solar_beam",
      "pk_stored_power",
      "pk_substitute",
      "pk_sunny_day",
      "pk_taunt",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_trick",
      "pk_trick_room",
      "pk_uproar",
      "pk_wonder_room",
      "pk_zen_headbutt"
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
    "baseExperience": 100,
    "catchRate": 45,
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
    "moves": [
      "pk_leer",
      "pk_quick_attack",
      "pk_fury_cutter",
      "pk_false_swipe"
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_agility",
      "pk_air_cutter",
      "pk_air_slash",
      "pk_assurance",
      "pk_attract",
      "pk_baton_pass",
      "pk_brick_break",
      "pk_brutal_swing",
      "pk_bug_bite",
      "pk_bug_buzz",
      "pk_close_combat",
      "pk_cross_poison",
      "pk_cut",
      "pk_double_team",
      "pk_dual_wingbeat",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_focus_energy",
      "pk_frustration",
      "pk_giga_impact",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_light_screen",
      "pk_lunge",
      "pk_pounce",
      "pk_protect",
      "pk_psycho_cut",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_reversal",
      "pk_rock_smash",
      "pk_round",
      "pk_safeguard",
      "pk_scary_face",
      "pk_secret_power",
      "pk_skitter_smack",
      "pk_sleep_talk",
      "pk_snore",
      "pk_steel_wing",
      "pk_struggle_bug",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_swords_dance",
      "pk_tailwind",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_toxic",
      "pk_trailblaze",
      "pk_u_turn",
      "pk_vacuum_wave",
      "pk_x_scissor"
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
    "baseExperience": 159,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2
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
      "pk_pound",
      "pk_lick",
      "pk_powder_snow",
      "pk_sweet_kiss"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_pound",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_lick",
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
        "level": 1,
        "moveId": "pk_copycat",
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
      "pk_ally_switch",
      "pk_attract",
      "pk_avalanche",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_calm_mind",
      "pk_charm",
      "pk_double_team",
      "pk_drain_punch",
      "pk_draining_kiss",
      "pk_encore",
      "pk_endure",
      "pk_energy_ball",
      "pk_facade",
      "pk_fake_tears",
      "pk_flash",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_future_sight",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_hail",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_hyper_voice",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icicle_spear",
      "pk_icy_wind",
      "pk_light_screen",
      "pk_magic_room",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_nasty_plot",
      "pk_payback",
      "pk_protect",
      "pk_psychic",
      "pk_psychic_terrain",
      "pk_psycho_cut",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stored_power",
      "pk_substitute",
      "pk_taunt",
      "pk_thief",
      "pk_torment",
      "pk_toxic",
      "pk_trick",
      "pk_trick_room",
      "pk_uproar",
      "pk_water_pulse",
      "pk_wonder_room",
      "pk_zen_headbutt"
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
    "baseExperience": 172,
    "catchRate": 45,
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
        "id": "vital-spirit",
        "isHidden": true
      }
    ],
    "evolutionStage": 1,
    "moves": [
      "pk_leer",
      "pk_thunder_shock",
      "pk_quick_attack",
      "pk_charge"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_shock",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_quick_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charge",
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
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulk_up",
      "pk_charge",
      "pk_charge_beam",
      "pk_double_edge",
      "pk_double_team",
      "pk_eerie_impulse",
      "pk_electric_terrain",
      "pk_electro_ball",
      "pk_electroweb",
      "pk_endure",
      "pk_facade",
      "pk_fire_punch",
      "pk_flash",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_ice_punch",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_light_screen",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metal_sound",
      "pk_metronome",
      "pk_protect",
      "pk_psychic",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_smash",
      "pk_round",
      "pk_screech",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_supercell_slam",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_trailblaze",
      "pk_uproar",
      "pk_volt_switch",
      "pk_wild_charge"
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
    "baseExperience": 173,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spAtk": 2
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
      "pk_leer",
      "pk_ember",
      "pk_smokescreen",
      "pk_smog"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_leer",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smokescreen",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_smog",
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
      "pk_acid_spray",
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_burning_jealousy",
      "pk_confuse_ray",
      "pk_curse",
      "pk_double_edge",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_fire_spin",
      "pk_flame_charge",
      "pk_flamethrower",
      "pk_flare_blitz",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_energy",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_heat_crash",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_overheat",
      "pk_poison_jab",
      "pk_power_swap",
      "pk_protect",
      "pk_psychic",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_smash",
      "pk_round",
      "pk_scary_face",
      "pk_scorching_sands",
      "pk_screech",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_take_down",
      "pk_taunt",
      "pk_temper_flare",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder_punch",
      "pk_toxic",
      "pk_uproar",
      "pk_will_o_wisp"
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
    "baseExperience": 175,
    "catchRate": 45,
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
      "pk_vice_grip",
      "pk_harden",
      "pk_focus_energy",
      "pk_bind"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_vice_grip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_harden",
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
      "pk_attract",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brutal_swing",
      "pk_bulk_up",
      "pk_bulldoze",
      "pk_close_combat",
      "pk_cut",
      "pk_dig",
      "pk_double_team",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_false_swipe",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_energy",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hyper_beam",
      "pk_iron_defense",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_revenge",
      "pk_reversal",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stealth_rock",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_superpower",
      "pk_swords_dance",
      "pk_thief",
      "pk_throat_chop",
      "pk_toxic",
      "pk_x_scissor"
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
    "baseExperience": 172,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "atk": 1,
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
      "pk_work_up",
      "pk_payback"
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
      "pk_assurance",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_bulldoze",
      "pk_close_combat",
      "pk_curse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_earthquake",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_flamethrower",
      "pk_frustration",
      "pk_giga_impact",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_head",
      "pk_iron_tail",
      "pk_lash_out",
      "pk_megahorn",
      "pk_outrage",
      "pk_payback",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_revenge",
      "pk_reversal",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_scary_face",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_smart_strike",
      "pk_snore",
      "pk_solar_beam",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_surf",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_throat_chop",
      "pk_thunder",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_trailblaze",
      "pk_uproar",
      "pk_water_pulse",
      "pk_whirlpool",
      "pk_wild_charge",
      "pk_work_up",
      "pk_zen_headbutt"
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
    "baseExperience": 40,
    "catchRate": 255,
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
      "pk_splash",
      "pk_tackle",
      "pk_flail"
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
      "pk_bounce",
      "pk_hydro_pump"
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
    "baseExperience": 189,
    "catchRate": 45,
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
      "pk_bite",
      "pk_tackle",
      "pk_leer",
      "pk_splash"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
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
        "moveId": "pk_flail",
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
      "pk_attract",
      "pk_avalanche",
      "pk_blizzard",
      "pk_body_slam",
      "pk_bounce",
      "pk_brine",
      "pk_brutal_swing",
      "pk_bulldoze",
      "pk_chilling_water",
      "pk_crunch",
      "pk_dark_pulse",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_dragon_cheer",
      "pk_dragon_dance",
      "pk_dragon_pulse",
      "pk_dragon_tail",
      "pk_earthquake",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_flamethrower",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hurricane",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_fang",
      "pk_icy_wind",
      "pk_iron_head",
      "pk_iron_tail",
      "pk_lash_out",
      "pk_muddy_water",
      "pk_outrage",
      "pk_payback",
      "pk_power_whip",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_smash",
      "pk_round",
      "pk_sandstorm",
      "pk_scald",
      "pk_scale_shot",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_spite",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_surf",
      "pk_take_down",
      "pk_taunt",
      "pk_temper_flare",
      "pk_tera_blast",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_uproar",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool"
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
    "baseExperience": 187,
    "catchRate": 45,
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
      "pk_sing",
      "pk_mist"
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
      "pk_alluring_voice",
      "pk_attract",
      "pk_avalanche",
      "pk_blizzard",
      "pk_body_press",
      "pk_body_slam",
      "pk_brine",
      "pk_bulldoze",
      "pk_charm",
      "pk_chilling_water",
      "pk_confuse_ray",
      "pk_curse",
      "pk_disarming_voice",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_dragon_cheer",
      "pk_dragon_dance",
      "pk_dragon_pulse",
      "pk_drill_run",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_frustration",
      "pk_future_sight",
      "pk_giga_impact",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_hyper_voice",
      "pk_ice_beam",
      "pk_icicle_spear",
      "pk_icy_wind",
      "pk_iron_head",
      "pk_iron_tail",
      "pk_liquidation",
      "pk_megahorn",
      "pk_muddy_water",
      "pk_outrage",
      "pk_protect",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_smash",
      "pk_round",
      "pk_safeguard",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_smart_strike",
      "pk_snore",
      "pk_snowscape",
      "pk_strength",
      "pk_substitute",
      "pk_surf",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool",
      "pk_zen_headbutt"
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
    "baseExperience": 101,
    "catchRate": 35,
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
    "tmMoves": []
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
    "baseExperience": 65,
    "catchRate": 45,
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
    "evolveLevel": 22,
    "branchEvolutions": [
      {
        "speciesId": "matra_lido",
        "level": 22,
        "label": "Kővel / Lv.22"
      },
      {
        "speciesId": "metrogazda_milan",
        "level": 22,
        "label": "Kővel / Lv.22"
      },
      {
        "speciesId": "kurtoskalacsos_kelemen",
        "level": 22,
        "label": "Kővel / Lv.22"
      }
    ],
    "moves": [
      "pk_tackle",
      "pk_tail_whip",
      "pk_growl",
      "pk_helping_hand"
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
        "moveId": "pk_covet",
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
      "pk_alluring_voice",
      "pk_attract",
      "pk_baton_pass",
      "pk_body_slam",
      "pk_calm_mind",
      "pk_charm",
      "pk_curse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_fake_tears",
      "pk_focus_energy",
      "pk_frustration",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_voice",
      "pk_iron_tail",
      "pk_mud_slap",
      "pk_pay_day",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_roar",
      "pk_round",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stored_power",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_toxic",
      "pk_trailblaze",
      "pk_weather_ball",
      "pk_work_up"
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
    "baseExperience": 184,
    "catchRate": 45,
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
      "pk_water_gun",
      "pk_tackle",
      "pk_take_down",
      "pk_double_edge"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_water_gun",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_baton_pass",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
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
      "pk_alluring_voice",
      "pk_attract",
      "pk_baton_pass",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brine",
      "pk_calm_mind",
      "pk_charm",
      "pk_chilling_water",
      "pk_curse",
      "pk_dig",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_endure",
      "pk_facade",
      "pk_fake_tears",
      "pk_flip_turn",
      "pk_focus_energy",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_hyper_voice",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_tail",
      "pk_liquidation",
      "pk_mud_slap",
      "pk_muddy_water",
      "pk_pay_day",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_roar",
      "pk_round",
      "pk_scald",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stored_power",
      "pk_substitute",
      "pk_sunny_day",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_toxic",
      "pk_trailblaze",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool",
      "pk_work_up"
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
    "baseExperience": 184,
    "catchRate": 45,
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
      "pk_thunder_shock",
      "pk_tackle",
      "pk_take_down",
      "pk_double_edge"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_thunder_shock",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_baton_pass",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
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
      "pk_agility",
      "pk_alluring_voice",
      "pk_attract",
      "pk_baton_pass",
      "pk_body_slam",
      "pk_calm_mind",
      "pk_charge",
      "pk_charm",
      "pk_curse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_eerie_impulse",
      "pk_electric_terrain",
      "pk_electro_ball",
      "pk_electroweb",
      "pk_endure",
      "pk_facade",
      "pk_fake_tears",
      "pk_false_swipe",
      "pk_flash",
      "pk_focus_energy",
      "pk_frustration",
      "pk_giga_impact",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_hyper_voice",
      "pk_iron_tail",
      "pk_light_screen",
      "pk_metal_sound",
      "pk_mud_slap",
      "pk_pay_day",
      "pk_pin_missile",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_roar",
      "pk_round",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stored_power",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder",
      "pk_thunder_fang",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_trailblaze",
      "pk_volt_switch",
      "pk_weather_ball",
      "pk_wild_charge",
      "pk_work_up"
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
    "baseExperience": 184,
    "catchRate": 45,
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
      "pk_ember",
      "pk_tackle",
      "pk_take_down",
      "pk_double_edge"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_ember",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_take_down",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_double_edge",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_tail_whip",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_growl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_charm",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_baton_pass",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_helping_hand",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_covet",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_copycat",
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
      "pk_alluring_voice",
      "pk_attract",
      "pk_baton_pass",
      "pk_body_slam",
      "pk_burning_jealousy",
      "pk_calm_mind",
      "pk_charm",
      "pk_curse",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_endeavor",
      "pk_endure",
      "pk_facade",
      "pk_fake_tears",
      "pk_fire_blast",
      "pk_fire_fang",
      "pk_fire_spin",
      "pk_flame_charge",
      "pk_flamethrower",
      "pk_flare_blitz",
      "pk_focus_energy",
      "pk_frustration",
      "pk_giga_impact",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_hyper_voice",
      "pk_iron_tail",
      "pk_mud_slap",
      "pk_mystical_fire",
      "pk_overheat",
      "pk_pay_day",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_roar",
      "pk_round",
      "pk_scary_face",
      "pk_scorching_sands",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stored_power",
      "pk_substitute",
      "pk_sunny_day",
      "pk_superpower",
      "pk_swift",
      "pk_take_down",
      "pk_temper_flare",
      "pk_tera_blast",
      "pk_toxic",
      "pk_trailblaze",
      "pk_weather_ball",
      "pk_will_o_wisp",
      "pk_work_up"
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
    "baseExperience": 79,
    "catchRate": 45,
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
      "pk_tackle",
      "pk_conversion",
      "pk_recycle",
      "pk_magnet_rise"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_conversion",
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
      "pk_aerial_ace",
      "pk_agility",
      "pk_ally_switch",
      "pk_blizzard",
      "pk_charge",
      "pk_charge_beam",
      "pk_double_edge",
      "pk_double_team",
      "pk_eerie_impulse",
      "pk_electroweb",
      "pk_endure",
      "pk_facade",
      "pk_flash",
      "pk_foul_play",
      "pk_frustration",
      "pk_giga_impact",
      "pk_gravity",
      "pk_guard_swap",
      "pk_hidden_power",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_tail",
      "pk_power_swap",
      "pk_protect",
      "pk_psybeam",
      "pk_psychic",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_secret_power",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_solar_beam",
      "pk_speed_swap",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thief",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_tri_attack",
      "pk_trick",
      "pk_trick_room",
      "pk_wonder_room",
      "pk_zen_headbutt"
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
    "baseExperience": 71,
    "catchRate": 45,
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
      "pk_rollout",
      "pk_sand_attack"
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
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brine",
      "pk_dive",
      "pk_double_team",
      "pk_earth_power",
      "pk_endure",
      "pk_facade",
      "pk_frustration",
      "pk_gyro_ball",
      "pk_hail",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_mud_shot",
      "pk_muddy_water",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_scald",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_spikes",
      "pk_stealth_rock",
      "pk_substitute",
      "pk_surf",
      "pk_thief",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool"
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
    "baseExperience": 173,
    "catchRate": 45,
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
      "pk_crunch",
      "pk_bind",
      "pk_sand_attack",
      "pk_withdraw"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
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
        "moveId": "pk_sand_attack",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_withdraw",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_rollout",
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
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brine",
      "pk_crunch",
      "pk_dive",
      "pk_double_team",
      "pk_earth_power",
      "pk_endure",
      "pk_facade",
      "pk_frustration",
      "pk_giga_impact",
      "pk_gyro_ball",
      "pk_hail",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_liquidation",
      "pk_mud_shot",
      "pk_muddy_water",
      "pk_pin_missile",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_scald",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_spikes",
      "pk_stealth_rock",
      "pk_stone_edge",
      "pk_substitute",
      "pk_surf",
      "pk_thief",
      "pk_toxic",
      "pk_toxic_spikes",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool"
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
    "baseExperience": 71,
    "catchRate": 45,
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
      "pk_scratch",
      "pk_sand_attack"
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brine",
      "pk_dig",
      "pk_double_team",
      "pk_earth_power",
      "pk_endure",
      "pk_facade",
      "pk_frustration",
      "pk_giga_drain",
      "pk_hail",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_leech_life",
      "pk_liquidation",
      "pk_mud_shot",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_scald",
      "pk_screech",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stealth_rock",
      "pk_stone_edge",
      "pk_substitute",
      "pk_surf",
      "pk_thief",
      "pk_toxic",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool"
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
    "baseExperience": 173,
    "catchRate": 45,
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
      "pk_slash",
      "pk_scratch",
      "pk_sand_attack",
      "pk_absorb"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_slash",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_scratch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_sand_attack",
        "source": "level"
      },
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
        "level": 1,
        "moveId": "pk_feint",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_night_slash",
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
      "pk_aerial_ace",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brine",
      "pk_cross_poison",
      "pk_cut",
      "pk_dig",
      "pk_dive",
      "pk_double_team",
      "pk_earth_power",
      "pk_endure",
      "pk_facade",
      "pk_frustration",
      "pk_giga_drain",
      "pk_giga_impact",
      "pk_hail",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_defense",
      "pk_leech_life",
      "pk_liquidation",
      "pk_low_kick",
      "pk_mega_kick",
      "pk_mud_shot",
      "pk_protect",
      "pk_psycho_cut",
      "pk_rain_dance",
      "pk_razor_shell",
      "pk_rest",
      "pk_return",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_scald",
      "pk_screech",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stealth_rock",
      "pk_stone_edge",
      "pk_substitute",
      "pk_superpower",
      "pk_surf",
      "pk_swords_dance",
      "pk_thief",
      "pk_toxic",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool",
      "pk_x_scissor"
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
    "baseExperience": 180,
    "catchRate": 45,
    "isLegendary": false,
    "evYield": {
      "spd": 2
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
      "pk_bite",
      "pk_ancient_power",
      "pk_supersonic",
      "pk_wing_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_bite",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_ancient_power",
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
      "pk_aerial_ace",
      "pk_agility",
      "pk_assurance",
      "pk_attract",
      "pk_brutal_swing",
      "pk_bulldoze",
      "pk_crunch",
      "pk_double_team",
      "pk_dragon_claw",
      "pk_dragon_dance",
      "pk_dragon_pulse",
      "pk_earth_power",
      "pk_earthquake",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_fang",
      "pk_flamethrower",
      "pk_fly",
      "pk_frustration",
      "pk_giga_impact",
      "pk_heat_wave",
      "pk_hidden_power",
      "pk_hurricane",
      "pk_hyper_beam",
      "pk_ice_fang",
      "pk_iron_head",
      "pk_iron_tail",
      "pk_payback",
      "pk_protect",
      "pk_psychic_fangs",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_blast",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_scary_face",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_stealth_rock",
      "pk_steel_wing",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_taunt",
      "pk_thief",
      "pk_thunder_fang",
      "pk_torment",
      "pk_toxic"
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
    "baseExperience": 189,
    "catchRate": 25,
    "isLegendary": false,
    "evYield": {
      "hp": 2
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
      "pk_tackle",
      "pk_screech",
      "pk_defense_curl",
      "pk_metronome"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_tackle",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_screech",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_defense_curl",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_metronome",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_lick",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_flail",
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
        "moveId": "pk_recycle",
        "source": "level"
      },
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
        "moveId": "pk_fling",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_last_resort",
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
        "moveId": "pk_snore",
        "source": "level"
      },
      {
        "level": 20,
        "moveId": "pk_sleep_talk",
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
      "pk_amnesia",
      "pk_attract",
      "pk_blizzard",
      "pk_body_press",
      "pk_body_slam",
      "pk_brick_break",
      "pk_bulldoze",
      "pk_charm",
      "pk_chilling_water",
      "pk_crunch",
      "pk_curse",
      "pk_darkest_lariat",
      "pk_dig",
      "pk_double_edge",
      "pk_double_team",
      "pk_earthquake",
      "pk_encore",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_gunk_shot",
      "pk_hard_press",
      "pk_heat_crash",
      "pk_heavy_slam",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_high_horsepower",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_hyper_voice",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_iron_head",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_mud_slap",
      "pk_outrage",
      "pk_pay_day",
      "pk_protect",
      "pk_psychic",
      "pk_rain_dance",
      "pk_rest",
      "pk_retaliate",
      "pk_return",
      "pk_rock_slide",
      "pk_rock_tomb",
      "pk_round",
      "pk_sandstorm",
      "pk_screech",
      "pk_secret_power",
      "pk_seed_bomb",
      "pk_self_destruct",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_smack_down",
      "pk_snore",
      "pk_solar_beam",
      "pk_stomping_tantrum",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_supercell_slam",
      "pk_superpower",
      "pk_surf",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_trailblaze",
      "pk_uproar",
      "pk_water_pulse",
      "pk_whirlpool",
      "pk_wild_charge",
      "pk_work_up",
      "pk_zen_headbutt"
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
    "baseExperience": 261,
    "catchRate": 3,
    "isLegendary": true,
    "evYield": {
      "spDef": 3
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
      "pk_powder_snow",
      "pk_reflect"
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
      "pk_aerial_ace",
      "pk_agility",
      "pk_air_cutter",
      "pk_air_slash",
      "pk_avalanche",
      "pk_blizzard",
      "pk_brave_bird",
      "pk_double_edge",
      "pk_double_team",
      "pk_dual_wingbeat",
      "pk_endure",
      "pk_facade",
      "pk_feather_dance",
      "pk_fly",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hurricane",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_spinner",
      "pk_icicle_spear",
      "pk_icy_wind",
      "pk_light_screen",
      "pk_protect",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_smash",
      "pk_round",
      "pk_sandstorm",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_snowscape",
      "pk_steel_wing",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_tailwind",
      "pk_take_down",
      "pk_tera_blast",
      "pk_toxic",
      "pk_triple_axel",
      "pk_u_turn",
      "pk_water_pulse",
      "pk_weather_ball"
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
    "baseExperience": 261,
    "catchRate": 3,
    "isLegendary": true,
    "evYield": {
      "spAtk": 3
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
      "pk_thunder_shock",
      "pk_light_screen"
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_agility",
      "pk_air_cutter",
      "pk_baton_pass",
      "pk_brave_bird",
      "pk_charge",
      "pk_double_team",
      "pk_dual_wingbeat",
      "pk_eerie_impulse",
      "pk_electric_terrain",
      "pk_electro_ball",
      "pk_endure",
      "pk_facade",
      "pk_flash",
      "pk_fly",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hurricane",
      "pk_hyper_beam",
      "pk_light_screen",
      "pk_metal_sound",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_smash",
      "pk_round",
      "pk_sandstorm",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_steel_wing",
      "pk_substitute",
      "pk_sunny_day",
      "pk_supercell_slam",
      "pk_swift",
      "pk_tailwind",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_u_turn",
      "pk_volt_switch",
      "pk_weather_ball",
      "pk_wild_charge"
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
    "baseExperience": 261,
    "catchRate": 3,
    "isLegendary": true,
    "evYield": {
      "spAtk": 3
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
      "pk_ember",
      "pk_safeguard"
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
      "pk_acrobatics",
      "pk_aerial_ace",
      "pk_agility",
      "pk_air_cutter",
      "pk_air_slash",
      "pk_brave_bird",
      "pk_burning_jealousy",
      "pk_double_edge",
      "pk_double_team",
      "pk_dual_wingbeat",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_spin",
      "pk_flame_charge",
      "pk_flamethrower",
      "pk_flare_blitz",
      "pk_fly",
      "pk_frustration",
      "pk_giga_impact",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hurricane",
      "pk_hyper_beam",
      "pk_mystical_fire",
      "pk_overheat",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_smash",
      "pk_round",
      "pk_safeguard",
      "pk_sandstorm",
      "pk_scorching_sands",
      "pk_secret_power",
      "pk_sleep_talk",
      "pk_snore",
      "pk_solar_beam",
      "pk_steel_wing",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_tailwind",
      "pk_take_down",
      "pk_temper_flare",
      "pk_tera_blast",
      "pk_toxic",
      "pk_u_turn",
      "pk_weather_ball",
      "pk_will_o_wisp"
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
    "baseExperience": 60,
    "catchRate": 45,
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
      "pk_wrap",
      "pk_leer",
      "pk_twister",
      "pk_thunder_wave"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_wrap",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_leer",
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
      "pk_agility",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_breaking_swipe",
      "pk_brutal_swing",
      "pk_chilling_water",
      "pk_double_team",
      "pk_draco_meteor",
      "pk_dragon_cheer",
      "pk_dragon_dance",
      "pk_dragon_pulse",
      "pk_dragon_tail",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_spin",
      "pk_flamethrower",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_head",
      "pk_iron_tail",
      "pk_light_screen",
      "pk_outrage",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_scale_shot",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_substitute",
      "pk_sunny_day",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_whirlpool"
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
    "baseExperience": 147,
    "catchRate": 45,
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
      "pk_wrap",
      "pk_leer",
      "pk_thunder_wave",
      "pk_twister"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_wrap",
        "source": "level"
      },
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
      "pk_agility",
      "pk_attract",
      "pk_blizzard",
      "pk_body_slam",
      "pk_breaking_swipe",
      "pk_brutal_swing",
      "pk_chilling_water",
      "pk_double_team",
      "pk_draco_meteor",
      "pk_dragon_cheer",
      "pk_dragon_dance",
      "pk_dragon_pulse",
      "pk_dragon_tail",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_spin",
      "pk_flamethrower",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_haze",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_icy_wind",
      "pk_iron_head",
      "pk_iron_tail",
      "pk_light_screen",
      "pk_outrage",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_round",
      "pk_safeguard",
      "pk_scale_shot",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_substitute",
      "pk_sunny_day",
      "pk_surf",
      "pk_swift",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool"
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
    "baseExperience": 270,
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
      "pk_hurricane",
      "pk_fire_punch",
      "pk_thunder_punch",
      "pk_wing_attack"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_hurricane",
        "source": "evolution"
      },
      {
        "level": 1,
        "moveId": "pk_fire_punch",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_thunder_punch",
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
        "moveId": "pk_extreme_speed",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_roost",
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
      "pk_aerial_ace",
      "pk_agility",
      "pk_air_cutter",
      "pk_air_slash",
      "pk_attract",
      "pk_blizzard",
      "pk_body_press",
      "pk_body_slam",
      "pk_breaking_swipe",
      "pk_brick_break",
      "pk_brutal_swing",
      "pk_bulldoze",
      "pk_chilling_water",
      "pk_cut",
      "pk_dive",
      "pk_double_team",
      "pk_draco_meteor",
      "pk_dragon_cheer",
      "pk_dragon_claw",
      "pk_dragon_dance",
      "pk_dragon_pulse",
      "pk_dragon_tail",
      "pk_earthquake",
      "pk_encore",
      "pk_endure",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_fire_spin",
      "pk_flamethrower",
      "pk_fling",
      "pk_fly",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_frustration",
      "pk_giga_impact",
      "pk_hail",
      "pk_haze",
      "pk_heat_wave",
      "pk_helping_hand",
      "pk_hidden_power",
      "pk_hurricane",
      "pk_hydro_pump",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_ice_spinner",
      "pk_icy_wind",
      "pk_iron_head",
      "pk_iron_tail",
      "pk_light_screen",
      "pk_low_kick",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_outrage",
      "pk_protect",
      "pk_rain_dance",
      "pk_rest",
      "pk_return",
      "pk_roar",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_safeguard",
      "pk_sandstorm",
      "pk_scale_shot",
      "pk_scary_face",
      "pk_secret_power",
      "pk_shock_wave",
      "pk_sleep_talk",
      "pk_snore",
      "pk_snowscape",
      "pk_steel_wing",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_superpower",
      "pk_surf",
      "pk_swift",
      "pk_tailwind",
      "pk_take_down",
      "pk_tera_blast",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_toxic",
      "pk_water_pulse",
      "pk_waterfall",
      "pk_weather_ball",
      "pk_whirlpool"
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
    "baseExperience": 306,
    "catchRate": 3,
    "isLegendary": true,
    "evYield": {
      "spAtk": 3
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
      "pk_disable",
      "pk_confusion",
      "pk_swift",
      "pk_life_dew"
    ],
    "levelUpLearnset": [
      {
        "level": 1,
        "moveId": "pk_disable",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_confusion",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_swift",
        "source": "level"
      },
      {
        "level": 1,
        "moveId": "pk_life_dew",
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
        "moveId": "pk_power_swap",
        "source": "level"
      },
      {
        "level": 56,
        "moveId": "pk_guard_swap",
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
      "pk_aerial_ace",
      "pk_agility",
      "pk_ally_switch",
      "pk_amnesia",
      "pk_aura_sphere",
      "pk_avalanche",
      "pk_blizzard",
      "pk_body_slam",
      "pk_brick_break",
      "pk_brutal_swing",
      "pk_bulk_up",
      "pk_bulldoze",
      "pk_calm_mind",
      "pk_chilling_water",
      "pk_confuse_ray",
      "pk_curse",
      "pk_dark_pulse",
      "pk_dive",
      "pk_double_edge",
      "pk_double_team",
      "pk_drain_punch",
      "pk_earth_power",
      "pk_earthquake",
      "pk_electro_ball",
      "pk_endure",
      "pk_energy_ball",
      "pk_expanding_force",
      "pk_facade",
      "pk_fire_blast",
      "pk_fire_punch",
      "pk_flamethrower",
      "pk_flash",
      "pk_fling",
      "pk_focus_blast",
      "pk_focus_punch",
      "pk_foul_play",
      "pk_frustration",
      "pk_future_sight",
      "pk_giga_impact",
      "pk_grass_knot",
      "pk_gravity",
      "pk_guard_swap",
      "pk_hail",
      "pk_helping_hand",
      "pk_hex",
      "pk_hidden_power",
      "pk_hurricane",
      "pk_hyper_beam",
      "pk_ice_beam",
      "pk_ice_punch",
      "pk_icy_wind",
      "pk_imprison",
      "pk_iron_tail",
      "pk_knock_off",
      "pk_lash_out",
      "pk_light_screen",
      "pk_low_kick",
      "pk_low_sweep",
      "pk_magic_room",
      "pk_mega_kick",
      "pk_mega_punch",
      "pk_metronome",
      "pk_nasty_plot",
      "pk_night_shade",
      "pk_pay_day",
      "pk_poison_jab",
      "pk_power_gem",
      "pk_power_swap",
      "pk_protect",
      "pk_psybeam",
      "pk_psych_up",
      "pk_psychic",
      "pk_psychic_noise",
      "pk_psychic_terrain",
      "pk_psycho_cut",
      "pk_psyshock",
      "pk_rain_dance",
      "pk_reflect",
      "pk_rest",
      "pk_return",
      "pk_reversal",
      "pk_rock_slide",
      "pk_rock_smash",
      "pk_rock_tomb",
      "pk_round",
      "pk_safeguard",
      "pk_sandstorm",
      "pk_scary_face",
      "pk_secret_power",
      "pk_self_destruct",
      "pk_shadow_ball",
      "pk_shock_wave",
      "pk_skill_swap",
      "pk_sleep_talk",
      "pk_snatch",
      "pk_snore",
      "pk_solar_beam",
      "pk_speed_swap",
      "pk_spite",
      "pk_stomping_tantrum",
      "pk_stone_edge",
      "pk_stored_power",
      "pk_strength",
      "pk_substitute",
      "pk_sunny_day",
      "pk_swift",
      "pk_take_down",
      "pk_taunt",
      "pk_tera_blast",
      "pk_thunder",
      "pk_thunder_punch",
      "pk_thunder_wave",
      "pk_thunderbolt",
      "pk_torment",
      "pk_toxic",
      "pk_trailblaze",
      "pk_tri_attack",
      "pk_trick",
      "pk_trick_room",
      "pk_water_pulse",
      "pk_weather_ball",
      "pk_will_o_wisp",
      "pk_wonder_room",
      "pk_zen_headbutt"
    ]
  }
};
