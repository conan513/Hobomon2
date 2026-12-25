import { HumanoidSpec } from './humanoidRenderer';
import { HUMANOID_SPEC_OVERRIDES } from './humanoidSpecsOverrides.generated';

// =========================================================================
// ALL 118 REGULAR NEW CSÖVIMONS (#023 – #140)
// STRICT ART RULE: Every non-cryptid Csövimon is a distinct, expressive
// HUMANOID street character! Only the 14 Legendary Cryptids are monsters.
// =========================================================================

export const HUMANOID_SPECS: Record<string, HumanoidSpec> = {
  // --- 3-STAGE: GALAMB FAMILY (#023-#025) ---
  galamb_geza: { build: 'short', hat: 'beanie', hair: 'messy', eyes: 'normal', outfit: 'tracksuit', prop: 'pigeon_pet', stage: 1 },
  postagalamb_pali: { build: 'slim', hat: 'aviator', hair: 'sidepart', eyes: 'glasses', beard: 'stubble', outfit: 'trench', prop: 'pigeon_pet', scarf: '#f59e0b', leftProp: 'bag', stage: 2 },
  galambcsaszar_gusztav: { build: 'broad', hat: 'crown', hair: 'long_grey', eyes: 'monocle', beard: 'full', outfit: 'fur_coat', prop: 'eagle_pet', scarf: '#b13e53', cape: '#475569', aura: 'rgba(129,140,248,0.3)', stage: 3 },

  // --- 3-STAGE: PATKÁNY / CSATORNA (#026-#028) ---
  kuka_karcsi: { build: 'short', hat: 'cap_back', hair: 'spiky', eyes: 'tired', outfit: 'puffer', prop: 'rat_pet', stage: 1 },
  patkany_peti: { build: 'hunched', hat: 'hardhat', hair: 'mullet', eyes: 'visor', beard: 'stubble', outfit: 'hivis', prop: 'rat_pet', leftProp: 'bag', stage: 2 },
  szennycsatorna_szabi: { build: 'broad', hat: 'crown', hair: 'curly', eyes: 'shades', beard: 'wizard', outfit: 'trench', prop: 'lantern', scarf: '#65a30d', cape: '#365314', aura: 'rgba(132,204,22,0.3)', stage: 3 },

  // --- 3-STAGE: ÁRAM / TRAFÓ (#029-#031) ---
  aram_anti: { build: 'slim', hat: 'tin_foil', hair: 'spiky', eyes: 'glasses', outfit: 'denim_vest', prop: 'plug_cable', stage: 1 },
  zarlatos_zoli: { build: 'tall', hat: 'hardhat', hair: 'mohawk', eyes: 'visor', beard: 'goatee', outfit: 'hivis', prop: 'neon_tube', scarf: '#38bdf8', stage: 2 },
  magasfesz_miklos: { build: 'armored', hat: 'tin_foil', hair: 'spiky', eyes: 'shades', beard: 'full', outfit: 'leather', prop: 'spark_coil', cape: '#1e293b', aura: 'rgba(250,204,21,0.38)', hasCrownTop: true, stage: 3 },

  // --- 3-STAGE: BÜRO / PECSÉT (#032-#034) ---
  pecs_pali: { build: 'slim', hat: 'none', hair: 'sidepart', eyes: 'glasses', outfit: 'suit_tie', prop: 'stamp', stage: 1 },
  iktato_imre: { build: 'stocky', hat: 'flatcap', hair: 'bald', eyes: 'glasses', beard: 'mustache', outfit: 'suit_tie', prop: 'folder_stack', leftProp: 'bag', stage: 2 },
  kozjegyzo_kálman: { build: 'broad', hat: 'crown', hair: 'long_grey', eyes: 'monocle', beard: 'wizard', outfit: 'suit_tie', prop: 'checks', scarf: '#be185d', cape: '#831843', aura: 'rgba(236,72,153,0.3)', stage: 3 },

  // --- 3-STAGE: KOCSMA / CSOCSÓ (#035-#037) ---
  kocsmai_krisz: { build: 'short', hat: 'cap_fwd', hair: 'messy', eyes: 'normal', outfit: 'tracksuit', prop: 'shot_glass', stage: 1 },
  csocso_csabi: { build: 'stocky', hat: 'bandana', hair: 'mullet', eyes: 'shades', beard: 'handlebar', outfit: 'denim_vest', prop: 'beer_mug', scarf: '#dc2626', stage: 2 },
  bajnok_bela: { build: 'broad', hat: 'crown', hair: 'bald', eyes: 'tired', beard: 'full', outfit: 'leather', prop: 'beer_keg', cape: '#7f1d1d', aura: 'rgba(220,38,38,0.32)', stage: 3 },

  // --- 3-STAGE: BÁDOG / FÉM (#038-#040) ---
  doboz_dani: { build: 'slim', hat: 'bucket_hat', hair: 'curly', eyes: 'normal', outfit: 'overalls', prop: 'can_bag', stage: 1 },
  femgyujto_ferenc: { build: 'stocky', hat: 'pan_helmet', hair: 'messy', eyes: 'visor', beard: 'stubble', outfit: 'hivis', prop: 'scrap_shield', leftProp: 'bag', stage: 2 },
  vasgyuro_vikt: { build: 'armored', hat: 'hardhat', hair: 'mohawk', eyes: 'shades', beard: 'handlebar', outfit: 'leather', prop: 'beer_keg', leftProp: 'shield', cape: '#334155', aura: 'rgba(148,163,184,0.34)', hasCrownTop: true, stage: 3 },

  // --- 3-STAGE: DOHÁNY / FÜST (#041-#043) ---
  csikk_csaba: { build: 'hunched', hat: 'hood', hair: 'messy', eyes: 'tired', outfit: 'puffer', prop: 'cigarette', stage: 1 },
  sodro_sandor: { build: 'slim', hat: 'flatcap', hair: 'ponytail', eyes: 'eyepatch', beard: 'goatee', outfit: 'leather', prop: 'cigarette', scarf: '#f97316', stage: 2 },
  fustfant_feco: { build: 'tall', hat: 'hood', hair: 'long_grey', eyes: 'visor', beard: 'wizard', outfit: 'trench', prop: 'smoke_orb', cape: '#581c87', aura: 'rgba(168,85,247,0.36)', hasCrownTop: true, stage: 3 },

  // --- 3-STAGE: TÉGLA / PANEL (#044-#046) ---
  kavics_karol: { build: 'short', hat: 'hardhat', hair: 'bald', eyes: 'normal', outfit: 'overalls', prop: 'brick_stack', stage: 1 },
  tegla_tibor: { build: 'broad', hat: 'traffic_cone', hair: 'spiky', eyes: 'shades', beard: 'full', outfit: 'hivis', prop: 'brick_stack', leftProp: 'shield', stage: 2 },
  panel_pisti: { build: 'armored', hat: 'crown', hair: 'bald', eyes: 'visor', beard: 'handlebar', outfit: 'puffer', prop: 'panel_box', cape: '#57534e', aura: 'rgba(168,162,158,0.32)', stage: 3 },

  // --- 3-STAGE: SZOTYI / PUSZTA (#047-#049) ---
  buksi_bogyo: { build: 'short', hat: 'straw_hat', hair: 'curly', eyes: 'normal', outfit: 'overalls', prop: 'wheat_sheaf', stage: 1 },
  kukorica_krisz: { build: 'tall', hat: 'straw_hat', hair: 'mullet', eyes: 'normal', beard: 'mustache', outfit: 'flannel', prop: 'corn_cob', scarf: '#eab308', stage: 2 },
  puszta_pal: { build: 'broad', hat: 'crown', hair: 'long_grey', eyes: 'monocle', beard: 'handlebar', outfit: 'fur_coat', prop: 'pitchfork', scarf: '#16a34a', cape: '#166534', aura: 'rgba(34,197,94,0.32)', stage: 3 },

  // --- 3-STAGE: PAPRIKA / BOGRÁCS (#050-#052) ---
  pirospap_peti: { build: 'short', hat: 'pom_beanie', hair: 'messy', eyes: 'normal', outfit: 'apron', prop: 'chili_bundle', stage: 1 },
  halaszle_hub: { build: 'stocky', hat: 'chef', hair: 'bald', eyes: 'glasses', beard: 'mustache', outfit: 'apron', prop: 'fish_soup', scarf: '#dc2626', stage: 2 },
  bogr_baro: { build: 'broad', hat: 'crown', hair: 'curly', eyes: 'shades', beard: 'full', outfit: 'apron', prop: 'bogracs', cape: '#9a3412', aura: 'rgba(249,115,22,0.36)', stage: 3 },

  // --- 3-STAGE: ÜRGE / VAKOND / BORZ (#053-#055) ---
  urge_urfi: { build: 'short', hat: 'bucket_hat', hair: 'spiky', eyes: 'tired', outfit: 'overalls', prop: 'shovel', stage: 1 },
  vakond_vince: { build: 'hunched', hat: 'hardhat', hair: 'none', eyes: 'glasses', beard: 'stubble', outfit: 'denim_vest', prop: 'shovel', leftProp: 'bag', stage: 2 },
  hortobagyi_borz: { build: 'broad', hat: 'bandana', hair: 'mohawk', eyes: 'eyepatch', beard: 'full', outfit: 'fur_coat', prop: 'badger_coat', cape: '#78350f', aura: 'rgba(180,83,9,0.3)', stage: 3 },

  // --- 3-STAGE: GÓLYA / KAKAS / TURUL (#056-#058) ---
  golya_gabi: { build: 'tall', hat: 'none', hair: 'sidepart', eyes: 'normal', outfit: 'tracksuit', prop: 'stork_bird', stage: 1 },
  kakas_kálmán: { build: 'slim', hat: 'cap_fwd', hair: 'mohawk', eyes: 'shades', beard: 'goatee', outfit: 'flannel', prop: 'rooster_pet', scarf: '#dc2626', stage: 2 },
  turul_tamas: { build: 'broad', hat: 'crown', hair: 'long_grey', eyes: 'shades', beard: 'handlebar', outfit: 'fur_coat', prop: 'eagle_pet', scarf: '#16a34a', cape: '#be123c', aura: 'rgba(244,114,182,0.36)', stage: 3 },

  // --- 3-STAGE: BALATON / HEKK (#059-#061) ---
  hekk_henrik: { build: 'short', hat: 'cap_back', hair: 'curly', eyes: 'normal', outfit: 'apron', prop: 'hake_tray', stage: 1 },
  langos_lali: { build: 'stocky', hat: 'bucket_hat', hair: 'mullet', eyes: 'shades', beard: 'stubble', outfit: 'bathrobe', prop: 'surfboard', scarf: '#0ea5e9', stage: 2 },
  balaton_bela: { build: 'broad', hat: 'bkk_cap', hair: 'bald', eyes: 'monocle', beard: 'full', outfit: 'suit_tie', prop: 'umbrella', leftProp: 'shield', cape: '#0369a1', aura: 'rgba(56,189,248,0.35)', hasCrownTop: true, stage: 3 },

  // --- 3-STAGE: FAGYOS / JÉG (#062-#064) ---
  zuzmara_zsuzsi: { build: 'slim', hat: 'ushanka', hair: 'ponytail', eyes: 'tired', outfit: 'puffer', prop: 'broom', stage: 1 },
  jegcsap_jeno: { build: 'tall', hat: 'fedora', hair: 'sidepart', eyes: 'glasses', beard: 'mustache', outfit: 'suit_tie', prop: 'ice_pick', scarf: '#67e8f9', stage: 2 },
  kekes_krisztal: { build: 'tall', hat: 'crown', hair: 'long_grey', eyes: 'visor', beard: 'wizard', outfit: 'fur_coat', prop: 'crystal_staff', cape: '#155e75', aura: 'rgba(34,211,238,0.4)', stage: 3 },

  // --- 3-STAGE: LIDÉRC / ÉJJELIŐR (#065-#067) ---
  lidérc_lacika: { build: 'hunched', hat: 'hood', hair: 'messy', eyes: 'tired', outfit: 'trench', prop: 'lantern', stage: 1 },
  kísértet_kati: { build: 'slim', hat: 'bucket_hat', hair: 'long_grey', eyes: 'glasses', outfit: 'bathrobe', prop: 'umbrella', scarf: '#c084fc', stage: 2 },
  ejjelőr_edmond: { build: 'tall', hat: 'bkk_cap', hair: 'bald', eyes: 'monocle', beard: 'full', outfit: 'trench', prop: 'lantern', cape: '#4c1d95', aura: 'rgba(192,132,252,0.4)', hasCrownTop: true, stage: 3 },

  // --- 3-STAGE: SÁRKÁNYOS / SÜSÜ (#068-#070) ---
  gyik_gyuri: { build: 'short', hat: 'pom_beanie', hair: 'spiky', eyes: 'normal', outfit: 'tracksuit', prop: 'dragon_plush', stage: 1 },
  sarkany_saci: { build: 'stocky', hat: 'bandana', hair: 'ponytail', eyes: 'shades', outfit: 'leather', prop: 'dragon_plush', scarf: '#dc2626', stage: 2 },
  susu_sarkany: { build: 'broad', hat: 'crown', hair: 'long_grey', eyes: 'glasses', beard: 'wizard', outfit: 'fur_coat', prop: 'dragon_plush', cape: '#312e81', aura: 'rgba(99,102,241,0.4)', stage: 3 },

  // --- 3-STAGE: SZÓDÁS / HÁZMESTER (#071-#073) ---
  hosszulepes_hugi: { build: 'slim', hat: 'cap_fwd', hair: 'sidepart', eyes: 'normal', outfit: 'apron', prop: 'soda_siphon', stage: 1 },
  hazmester_hektor: { build: 'stocky', hat: 'ushanka', hair: 'bald', eyes: 'tired', beard: 'handlebar', outfit: 'bathrobe', prop: 'key_ring', scarf: '#1d4ed8', stage: 2 },
  vicehaz_vince: { build: 'broad', hat: 'fedora', hair: 'long_grey', eyes: 'monocle', beard: 'full', outfit: 'trench', prop: 'soda_siphon', leftProp: 'stick', cape: '#1e3a8a', aura: 'rgba(59,130,246,0.34)', hasCrownTop: true, stage: 3 },

  // --- 3-STAGE: PÓTLÓBUSZ / METRÓ (#074-#076) ---
  potlo_peti: { build: 'short', hat: 'pom_beanie', hair: 'messy', eyes: 'tired', outfit: 'puffer', prop: 'bus_sign', stage: 1 },
  ejszakai_erwin: { build: 'hunched', hat: 'hood', hair: 'spiky', eyes: 'visor', beard: 'stubble', outfit: 'trench', prop: 'lantern', scarf: '#38bdf8', stage: 2 },
  metrogazda_milan: { build: 'tall', hat: 'crown', hair: 'sidepart', eyes: 'shades', beard: 'goatee', outfit: 'suit_tie', prop: 'tram_handle', cape: '#0f172a', aura: 'rgba(56,189,248,0.36)', stage: 3 },

  // --- 2-STAGE FAMILIES (#077 – #126) ---
  gyufas_gyuri: { build: 'slim', hat: 'cap_back', hair: 'messy', eyes: 'tired', outfit: 'tracksuit', prop: 'matches', stage: 1 },
  ongyujto_odon: { build: 'stocky', hat: 'fedora', hair: 'sidepart', eyes: 'shades', beard: 'mustache', outfit: 'leather', prop: 'lighter', scarf: '#f97316', stage: 2 },

  ellenor_edgar: { build: 'tall', hat: 'bkk_cap', hair: 'sidepart', eyes: 'glasses', outfit: 'suit_tie', prop: 'ticket_punch', stage: 1 },
  focheck_ferenc: { build: 'broad', hat: 'bkk_cap', hair: 'bald', eyes: 'visor', beard: 'handlebar', outfit: 'trench', prop: 'barcode', cape: '#831843', stage: 2 },

  pereces_pali: { build: 'short', hat: 'chef', hair: 'curly', eyes: 'normal', outfit: 'apron', prop: 'pretzel', stage: 1 },
  kiflis_kálmán: { build: 'stocky', hat: 'chef', hair: 'messy', eyes: 'glasses', beard: 'mustache', outfit: 'apron', prop: 'chimney_cake', scarf: '#f59e0b', stage: 2 },

  vereb_viki: { build: 'short', hat: 'bucket_hat', hair: 'spiky', eyes: 'normal', outfit: 'tracksuit', prop: 'pigeon_pet', stage: 1 },
  dron_dénes: { build: 'slim', hat: 'tin_foil', hair: 'mohawk', eyes: 'visor', beard: 'goatee', outfit: 'denim_vest', prop: 'drone', aura: 'rgba(129,140,248,0.28)', stage: 2 },

  csotany_csongor: { build: 'hunched', hat: 'bandana', hair: 'messy', eyes: 'tired', outfit: 'puffer', prop: 'bug_jar', stage: 1 },
  pest_pince: { build: 'broad', hat: 'hood', hair: 'bald', eyes: 'eyepatch', beard: 'full', outfit: 'trench', prop: 'bug_jar', leftProp: 'bag', stage: 2 },

  palack_palko: { build: 'slim', hat: 'cap_fwd', hair: 'curly', eyes: 'normal', outfit: 'hivis', prop: 'repont_bag', stage: 1 },
  repont_kiraly: { build: 'armored', hat: 'crown', hair: 'bald', eyes: 'visor', beard: 'full', outfit: 'hivis', prop: 'repont_bag', leftProp: 'bag', aura: 'rgba(234,179,8,0.32)', stage: 2 },

  tuske_tomi: { build: 'short', hat: 'beanie', hair: 'spiky', eyes: 'tired', outfit: 'flannel', prop: 'shot_glass', stage: 1 },
  korsos_krisz: { build: 'broad', hat: 'ushanka', hair: 'mullet', eyes: 'normal', beard: 'handlebar', outfit: 'denim_vest', prop: 'beer_mug', scarf: '#b91c1c', stage: 2 },

  hamu_huba: { build: 'slim', hat: 'flatcap', hair: 'messy', eyes: 'tired', outfit: 'bathrobe', prop: 'cigarette', stage: 1 },
  pipa_pali: { build: 'stocky', hat: 'fedora', hair: 'long_grey', eyes: 'glasses', beard: 'wizard', outfit: 'trench', prop: 'pipe', stage: 2 },

  cement_cecil: { build: 'broad', hat: 'hardhat', hair: 'bald', eyes: 'normal', outfit: 'overalls', prop: 'cement_bag', stage: 1 },
  beton_barna: { build: 'armored', hat: 'traffic_cone', hair: 'bald', eyes: 'shades', beard: 'stubble', outfit: 'hivis', prop: 'brick_stack', leftProp: 'shield', stage: 2 },

  kerek_krisz: { build: 'slim', hat: 'cap_back', hair: 'mohawk', eyes: 'shades', outfit: 'denim_vest', prop: 'bike_wheel', stage: 1 },
  csepel_csoda: { build: 'hunched', hat: 'hood', hair: 'messy', eyes: 'visor', outfit: 'leather', prop: 'bike_wheel', cape: '#312e81', aura: 'rgba(34,211,238,0.3)', stage: 2 },

  sikator_sanyi: { build: 'hunched', hat: 'hood', hair: 'messy', eyes: 'tired', outfit: 'trench', prop: 'pet_bottle', stage: 1 },
  alulj_andras: { build: 'tall', hat: 'fedora', hair: 'sidepart', eyes: 'shades', beard: 'goatee', outfit: 'trench', prop: 'lantern', scarf: '#dc2626', stage: 2 },

  dulo_dori: { build: 'slim', hat: 'straw_hat', hair: 'mullet', eyes: 'normal', outfit: 'overalls', prop: 'pitchfork', stage: 1 },
  csarda_csaba: { build: 'stocky', hat: 'fedora', hair: 'curly', eyes: 'normal', beard: 'handlebar', outfit: 'flannel', prop: 'bogracs', scarf: '#16a34a', stage: 2 },

  parazs_pisti: { build: 'short', hat: 'pom_beanie', hair: 'spiky', eyes: 'normal', outfit: 'puffer', prop: 'ember_torch', stage: 1 },
  szalonna_szabi: { build: 'broad', hat: 'chef', hair: 'bald', eyes: 'shades', beard: 'full', outfit: 'apron', prop: 'bacon_stick', stage: 2 },

  sasko_samu: { build: 'slim', hat: 'cap_fwd', hair: 'spiky', eyes: 'glasses', outfit: 'tracksuit', prop: 'grasshopper_jar', stage: 1 },
  tucsok_tibor: { build: 'slim', hat: 'fedora', hair: 'curly', eyes: 'monocle', beard: 'mustache', outfit: 'suit_tie', prop: 'violin', stage: 2 },

  kolbasz_karcsi: { build: 'stocky', hat: 'chef', hair: 'sidepart', eyes: 'normal', outfit: 'apron', prop: 'sausage_ring', stage: 1 },
  diszno_dénes: { build: 'broad', hat: 'crown', hair: 'bald', eyes: 'normal', beard: 'handlebar', outfit: 'fur_coat', prop: 'sausage_ring', cape: '#be123c', stage: 2 },

  szarka_szilvi: { build: 'slim', hat: 'bandana', hair: 'ponytail', eyes: 'shades', outfit: 'leather', prop: 'magpie_coin', stage: 1 },
  hollo_hubert: { build: 'tall', hat: 'crown', hair: 'long_grey', eyes: 'monocle', beard: 'goatee', outfit: 'trench', prop: 'crow_pet', cape: '#1e1b4b', stage: 2 },

  betyar_bandi: { build: 'tall', hat: 'fedora', hair: 'mullet', eyes: 'normal', beard: 'mustache', outfit: 'flannel', prop: 'whip', stage: 1 },
  rozsa_sandor: { build: 'broad', hat: 'fedora', hair: 'long_grey', eyes: 'eyepatch', beard: 'handlebar', outfit: 'fur_coat', prop: 'demijohn', scarf: '#dc2626', stage: 2 },

  siraly_sanyi: { build: 'slim', hat: 'bucket_hat', hair: 'messy', eyes: 'shades', outfit: 'bathrobe', prop: 'seagull_langos', stage: 1 },
  hattyu_helen: { build: 'tall', hat: 'crown', hair: 'ponytail', eyes: 'glasses', outfit: 'fur_coat', prop: 'swan_float', stage: 2 },

  jég_jeno: { build: 'stocky', hat: 'ushanka', hair: 'bald', eyes: 'tired', beard: 'stubble', outfit: 'puffer', prop: 'fishing_rod', stage: 1 },
  bálaton_jég: { build: 'broad', hat: 'crown', hair: 'long_grey', eyes: 'visor', beard: 'wizard', outfit: 'fur_coat', prop: 'ice_pick', aura: 'rgba(103,232,249,0.38)', stage: 2 },

  kód_krisz: { build: 'hunched', hat: 'hood', hair: 'messy', eyes: 'glasses', outfit: 'bathrobe', prop: 'lantern', stage: 1 },
  matra_lido: { build: 'tall', hat: 'hood', hair: 'long_grey', eyes: 'visor', beard: 'wizard', outfit: 'trench', prop: 'crystal_staff', cape: '#312e81', aura: 'rgba(129,140,248,0.38)', stage: 2 },

  szanko_szabi: { build: 'short', hat: 'pom_beanie', hair: 'curly', eyes: 'normal', outfit: 'puffer', prop: 'sled', stage: 1 },
  teli_tamas: { build: 'broad', hat: 'ushanka', hair: 'long_grey', eyes: 'glasses', beard: 'wizard', outfit: 'fur_coat', prop: 'demijohn', cape: '#0e7490', hasCrownTop: true, stage: 2 },

  stég_sanyi: { build: 'hunched', hat: 'bucket_hat', hair: 'mullet', eyes: 'tired', outfit: 'overalls', prop: 'fishing_rod', stage: 1 },
  éji_harc: { build: 'tall', hat: 'hood', hair: 'bald', eyes: 'visor', beard: 'full', outfit: 'trench', prop: 'fishing_rod', leftProp: 'bag', cape: '#1e1b4b', stage: 2 },

  hangszoro_h: { build: 'slim', hat: 'cap_back', hair: 'mohawk', eyes: 'shades', outfit: 'tracksuit', prop: 'boombox', stage: 1 },
  diszko_denes: { build: 'tall', hat: 'fedora', hair: 'curly', eyes: 'shades', beard: 'goatee', outfit: 'suit_tie', prop: 'disco_ball', aura: 'rgba(234,179,8,0.34)', stage: 2 },

  feles_feri: { build: 'short', hat: 'beanie', hair: 'bald', eyes: 'tired', beard: 'stubble', outfit: 'flannel', prop: 'shot_glass', stage: 1 },
  cefre_cézár: { build: 'stocky', hat: 'ushanka', hair: 'messy', eyes: 'normal', beard: 'handlebar', outfit: 'overalls', prop: 'copper_still', stage: 2 },

  postas_palko: { build: 'slim', hat: 'bkk_cap', hair: 'sidepart', eyes: 'glasses', outfit: 'hivis', prop: 'checks', leftProp: 'bag', stage: 1 },
  hivatal_hub: { build: 'broad', hat: 'hardhat', hair: 'bald', eyes: 'monocle', beard: 'mustache', outfit: 'suit_tie', prop: 'folder_stack', stage: 2 },

  // --- 14 STANDALONE REGULAR HUMANOIDS (#127 – #140) ---
  pad_pali: { build: 'stocky', hat: 'flatcap', hair: 'long_grey', eyes: 'tired', beard: 'full', outfit: 'bathrobe', prop: 'bench_plank', leftProp: 'stick', stage: 1 },
  utcazenész_ur: { build: 'slim', hat: 'fedora', hair: 'ponytail', eyes: 'shades', beard: 'goatee', outfit: 'denim_vest', prop: 'guitar', stage: 1 },
  parkolo_pista: { build: 'tall', hat: 'bkk_cap', hair: 'sidepart', eyes: 'glasses', beard: 'mustache', outfit: 'hivis', prop: 'parking_pouch', stage: 1 },
  metrog_galamb: { build: 'short', hat: 'bkk_cap', hair: 'bald', eyes: 'monocle', outfit: 'suit_tie', prop: 'pigeon_pet', stage: 1 },
  zsiros_zoli: { build: 'stocky', hat: 'chef', hair: 'curly', eyes: 'normal', beard: 'handlebar', outfit: 'apron', prop: 'langos_shield', stage: 1 },
  hordo_henrik: { build: 'broad', hat: 'pan_helmet', hair: 'bald', eyes: 'eyepatch', beard: 'full', outfit: 'leather', prop: 'beer_keg', stage: 1 },
  pipafust_pali: { build: 'hunched', hat: 'hood', hair: 'messy', eyes: 'tired', beard: 'stubble', outfit: 'puffer', prop: 'pipe', stage: 1 },
  fal_ferenc: { build: 'armored', hat: 'bandana', hair: 'mohawk', eyes: 'shades', beard: 'goatee', outfit: 'denim_vest', prop: 'graffiti_can', leftProp: 'shield', stage: 1 },
  szurike_sanyi: { build: 'slim', hat: 'bucket_hat', hair: 'spiky', eyes: 'glasses', outfit: 'tracksuit', prop: 'meerkat_pet', stage: 1 },
  gepes_gergo: { build: 'broad', hat: 'cap_fwd', hair: 'mullet', eyes: 'normal', beard: 'handlebar', outfit: 'overalls', prop: 'sign', stage: 1 },
  husves_huba: { build: 'stocky', hat: 'chef', hair: 'sidepart', eyes: 'normal', beard: 'mustache', outfit: 'apron', prop: 'chimney_cake', stage: 1 },
  siofok_szilvi: { build: 'slim', hat: 'straw_hat', hair: 'ponytail', eyes: 'shades', outfit: 'bathrobe', prop: 'umbrella', stage: 1 },
  kekes_ko: { build: 'armored', hat: 'ushanka', hair: 'bald', eyes: 'visor', beard: 'full', outfit: 'fur_coat', prop: 'tv_tower_stick', stage: 1 },
  ho_bagoly: { build: 'tall', hat: 'ushanka', hair: 'long_grey', eyes: 'glasses', beard: 'wizard', outfit: 'puffer', prop: 'snow_owl', stage: 1 },
  ...HUMANOID_SPEC_OVERRIDES
};
