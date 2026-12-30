export type CreatureType =
  | 'Átlag'
  | 'Paprika'
  | 'Fröccs'
  | 'Trafó'
  | 'Szotyi'
  | 'Fagyos'
  | 'Kocsmai'
  | 'Dohány'
  | 'Aszfalt'
  | 'Galamb'
  | 'Büro'
  | 'Rágcsáló'
  | 'Tégla'
  | 'Fantom'
  | 'Kriptid'
  | 'Aluljáró'
  | 'Bádog'
  | 'Hungarikum';

export type RarityTier = 'Kezdő' | 'Gyakori' | 'Ritka' | 'Legendás Kriptid';

export type TcgRarityId =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'double_rare'
  | 'ultra_rare'
  | 'illustration_rare'
  | 'special_illustration_rare'
  | 'hyper_rare';

export type MoveCategory = 'physical' | 'special' | 'status';

export type StatusAilmentId =
  | 'none'
  | 'burn'
  | 'poison'
  | 'bad_poison'
  | 'paralysis'
  | 'sleep'
  | 'freeze'
  | 'confusion';

export interface Move {
  id: string;
  name: string;
  type: CreatureType;
  category?: MoveCategory;
  power: number;
  accuracy: number;
  maxPp: number;
  priority?: number;
  healPercent?: number;
  recoilPercent?: number;
  drainPercent?: number;
  atkBoost?: number;
  statStages?: Partial<Record<Gen6BattleStageKey, number>>;
  enemyStatStages?: Partial<Record<Gen6BattleStageKey, number>>;
  statChance?: number;
  armorBreak?: boolean;
  fieldEffect?: string;
  flinchChance?: number;
  cooldownTurns?: number;
  critRate?: number;
  minHits?: number;
  maxHits?: number;
  statusAilment?: StatusAilmentId;
  statusChance?: number;
  oneHitKo?: boolean;
  fixedDamageLevel?: boolean;
  halfCurrentHp?: boolean;
  selfKo?: boolean;
  setsWeather?: 'sun' | 'rain' | 'sand' | 'snow';
  description: string;
  battleFlavor: string;
}

export interface CreatureAbilitySlot {
  id: string;
  isHidden: boolean;
}

export interface BranchEvolutionOption {
  speciesId: string;
  level: number;
  label: string;
}

export type LearnsetSource = 'level' | 'evolution' | 'tm';

export interface LearnsetEntry {
  level: number;
  moveId: string;
  source: LearnsetSource;
  note?: string;
}

export interface PaletteMap {
  [symbol: string]: string;
}

export type VisualArchetype =
  | 'humanoid'
  | 'heavy'
  | 'hooded'
  | 'cryptid_beast'
  | 'avian'
  | 'aquatic'
  | 'phantom'
  | 'golem';

export type VisualHat =
  | 'beanie'
  | 'cap'
  | 'ushanka'
  | 'fedora'
  | 'hood'
  | 'crown'
  | 'flatcap'
  | 'chef'
  | 'helmet'
  | 'horns'
  | 'none';

export type VisualProp =
  | 'pet_bottle'
  | 'demijohn'
  | 'beer_mug'
  | 'cigarette'
  | 'coin_cup'
  | 'shopping_cart'
  | 'bogracs'
  | 'langos'
  | 'chimney_cake'
  | 'accordion'
  | 'checks'
  | 'scepter'
  | 'ikea_bag'
  | 'guitar'
  | 'umbrella'
  | 'broom'
  | 'radio'
  | 'sign'
  | 'lantern'
  | 'none';

export interface CreatureVisualConfig {
  archetype: VisualArchetype;
  hat: VisualHat;
  prop: VisualProp;
  hasBeard?: boolean;
  hasGlasses?: boolean;
  stripes?: boolean;
  scarfColor?: string;
  capeColor?: string;
  auraColor?: string;
  stageScale?: 1 | 2 | 3;
}

export type BstTierId =
  | 'starter_1'
  | 'starter_2'
  | 'starter_3'
  | 'evo3_1'
  | 'evo3_2'
  | 'evo3_3'
  | 'pseudo_1'
  | 'pseudo_2'
  | 'pseudo_3'
  | 'evo2_1'
  | 'evo2_2'
  | 'standalone'
  | 'legendary_minor'
  | 'legendary_cover'
  | 'mythical';

export interface CreatureSpecies {
  id: string;
  dexNumber: number;
  pokemonId?: number;
  name: string;
  title: string;
  type: CreatureType;
  secondaryType?: CreatureType;
  rarity: RarityTier;
  isLegendary?: boolean;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpAtk?: number;
  baseSpDef?: number;
  baseSpd: number;
  baseExperience?: number;
  evYield?: Partial<StatBlock>;
  abilities?: CreatureAbilitySlot[];
  fixedOneHp?: boolean;
  bstTier?: BstTierId;
  bstTargetRange?: [number, number];
  catchRate: number; // 3 (legendary) to 255 (very easy)
  evolvesTo?: string;
  evolvesFrom?: string;
  evolveLevel?: number;
  evolutionStage?: 1 | 2 | 3;
  branchEvolutions?: BranchEvolutionOption[];
  visual?: CreatureVisualConfig;
  moves: string[];
  lore: string;
  favoriteDrink: string;
  normalPalette: PaletteMap;
  shinyPalette: PaletteMap;
  pixelGrid: string[];
}

export interface MoveInstance {
  moveId: string;
  currentPp: number;
}

export interface CreatureInstance {
  uid: string;
  speciesId: string;
  nickname?: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  currentHp: number;
  maxHp: number;
  atk: number;
  def: number;
  spAtk?: number;
  spDef?: number;
  spd: number;
  ivs?: StatBlock;
  hyperTrained?: HyperTrainedBlock;
  evs?: StatBlock;
  nature?: NatureId;
  mintNature?: NatureId;
  isShiny: boolean;
  tcgRarity?: TcgRarityId;
  isReverseHolo?: boolean;
  abilityId?: string;
  isHiddenAbility?: boolean;
  caughtWithItemId: string;
  caughtZone: string;
  moves: MoveInstance[];
  unlockedMoveIds?: string[];
}

export type StatKey = 'hp' | 'atk' | 'def' | 'spAtk' | 'spDef' | 'spd';

export interface StatBlock {
  hp: number;
  atk: number;
  def: number;
  spAtk: number;
  spDef: number;
  spd: number;
}

export type HyperTrainedBlock = Record<StatKey, boolean>;

export type Gen6StatKey = 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe';

export interface Gen6StatBlock {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export type Gen6BattleStageKey = Exclude<Gen6StatKey, 'hp'>;

export interface BattleStatStages {
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export interface Gen6CreatureStatSpec {
  level: number;
  nature: NatureId;
  nature_effect: NatureId;
  base_stats: Gen6StatBlock;
  ivs: Gen6StatBlock;
  hyper_trained: Record<Gen6StatKey, boolean>;
  evs: Gen6StatBlock;
  battle_stages: BattleStatStages;
}

export type NatureId =
  | 'hardy'
  | 'docile'
  | 'serious'
  | 'bashful'
  | 'quirky'
  | 'lonely'
  | 'brave'
  | 'adamant'
  | 'naughty'
  | 'bold'
  | 'relaxed'
  | 'impish'
  | 'lax'
  | 'timid'
  | 'hasty'
  | 'jolly'
  | 'naive'
  | 'modest'
  | 'mild'
  | 'quiet'
  | 'rash'
  | 'calm'
  | 'gentle'
  | 'sassy'
  | 'careful';

export interface NatureDef {
  id: NatureId;
  huName: string;
  enName: string;
  increased: Exclude<StatKey, 'hp'> | null;
  decreased: Exclude<StatKey, 'hp'> | null;
  flavor: string;
}

export type ItemCategory = 'capture' | 'heal' | 'charm' | 'bag' | 'key';

export interface GameItem {
  id: string;
  name: string;
  shortName: string;
  category: ItemCategory;
  price: number;
  catchMultiplier?: number;
  guaranteedCatch?: boolean;
  healAmount?: number;
  revive?: boolean;
  restorePp?: boolean;
  bagMaxWeightG?: number;
  bagStretch?: number;
  bagColor?: string;
  bagStripeColor?: string;
  bagPrintText?: string;
  description: string;
  throwFlavor?: string;
}

export type ZoneId =
  | 'room'
  | 'bathroom'
  | 'panel'
  | 'panel_f3'
  | 'panel_lift'
  | 'panel_lobby'
  | 'panel_courtyard'
  | 'panel_storage'
  | 'panel_zugkocsma'
  | 'panel_parking'
  | 'panel_garages'
  | 'panel_garage4'
  | 'panel_trafik'
  | 'panel_playground'
  | 'blaha'
  | 'kobanya'
  | 'hortobagy'
  | 'matra_balaton';

export interface Checkpoint {
  zoneId: ZoneId;
  x: number;
  y: number;
  label: string;
}

export type TileKind =
  | 'pavement'
  | 'wall'
  | 'ambush' // Aluljáró zug / Magas gaz / Ködös nádas (wild encounters)
  | 'water'
  | 'tram_track'
  | 'heal_stand' // Lángos-Gyógyközpont
  | 'shop_door' // Nemzeti Dohánybolt
  | 'repont' // REpont 50 Ft automata
  | 'portal_north'
  | 'portal_south'
  | 'portal_east'
  | 'portal_west'
  | 'shrine'; // Legendás Kriptid oltár/helyszín

export interface NpcActiveWindow {
  /** Inclusive start hour (0..23) in game time. */
  startHour: number;
  /** Exclusive end hour (0..24) in game time; wraps past midnight when startHour > endHour. */
  endHour: number;
}

export interface MapNpc {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  spriteVariant: 'prof' | 'inspector' | 'shopkeeper' | 'villager' | 'cryptid_shrine' | 'clue_note' | 'pigeon';
  dialogue: string[];
  healsParty?: boolean;
  paidHeal?: { cost: number; label: string; healText: string };
  opensShop?: boolean;
  opensPawnShop?: boolean;
  givesGiftItem?: { itemId: string; count: number; flagId: string };
  trainerTeam?: {
    speciesId: string;
    level: number;
    isShiny?: boolean;
    tcgRarity?: TcgRarityId;
    isReverseHolo?: boolean;
  }[];
  rewardForint?: number;
  cryptidEncounter?: { speciesId: string; level: number };
  /** Optional street presence schedule (morning, noon, afternoon, evening, night). */
  activeWindows?: NpcActiveWindow[];
  /** Optional resting posture for NPCs seated on stools, benches, or chairs. */
  posture?: 'standing' | 'seated';
  /** Fixed body facing direction while seated (head & eyes still track the player). */
  seatFacing?: 'left' | 'right';
  /** Optional scale multiplier to fit specific chairs, stools, or foreground depth. */
  seatScale?: number;
}

export interface ZoneMap {
  id: ZoneId;
  name: string;
  subtitle: string;
  recommendedLevels: string;
  ambientTheme: 'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic';
  grid: string[];
  wildTable: { speciesId: string; weight: number; minLv: number; maxLv: number }[];
  portals: {
    direction: 'north' | 'south' | 'east' | 'west';
    targetZone: ZoneId;
    targetX: number;
    targetY: number;
    label: string;
  }[];
  npcs: MapNpc[];
}

export interface CsovidexRecord {
  seen: boolean;
  caught: boolean;
  shinySeen: boolean;
  shinyCaught: boolean;
  countCaught: number;
  raritiesCaught?: Partial<Record<TcgRarityId, number>>;
  reverseHoloCaught?: boolean;
  highestRarity?: TcgRarityId;
}

export type ActiveTab = 'map' | 'party' | 'bag' | 'shop' | 'dex' | 'guide';

export interface BattleContext {
  kind: 'wild' | 'trainer' | 'cryptid';
  trainerId?: string;
  trainerName?: string;
  rewardForint?: number;
  enemyTeam: CreatureInstance[];
  enemyIndex: number;
  canCatch: boolean;
  canRun: boolean;
}

export interface PendingAmbush {
  tileX: number;
  tileY: number;
  quote: string;
  eventText: string;
  enemyName: string;
  demandLabel: string;
  demandItemId?: string;
  demandForint?: number;
  fallbackForint?: number;
  ownedItemCount: number;
  currentForint: number;
  giveSuccessText: string;
  startedAt: number;
}

export interface PendingBeggarResolution {
  beggarId: string;
  outcome: 'flee' | 'befriend';
  tileX: number;
  tileY: number;
  startedAt: number;
}

export type HairStyleId =
  | 'short'
  | 'messy'
  | 'long'
  | 'bun'
  | 'bald'
  | 'wavy'
  | 'ponytail'
  | 'bob'
  | 'twin_tails';

export type HatStyleId =
  | 'cap_red'
  | 'beanie'
  | 'cap_black'
  | 'hood'
  | 'none'
  | 'bow'
  | 'headband'
  | 'beret'
  | 'sunhat';

export type BagStyleId =
  | 'classic'
  | 'tactical'
  | 'satchel'
  | 'sport'
  | 'none'
  | 'mini_backpack'
  | 'purse'
  | 'tote';

export type BottomStyleId = 'pants' | 'pleated_skirt' | 'skirt' | 'shorts';

export type FaceArchetypeId = 'classic' | 'slim' | 'square' | 'round';

export type HeadShapeId =
  | 'classic'
  | 'slim'
  | 'round'
  | 'square'
  | 'pear'
  | 'heart'
  | 'wide';

export type BodyBuildId =
  | 'skinny'
  | 'normal'
  | 'athletic'
  | 'chubby'
  | 'stocky'
  | 'heavy';

export type BodyShapeId =
  | 'balanced'
  | 'inverted_triangle'
  | 'pear'
  | 'rectangle'
  | 'apple'
  | 'hourglass';

export interface PlayerAppearance {
  name: string;
  gender?: HeroGender;
  faceArchetype?: FaceArchetypeId;
  headShape?: HeadShapeId;
  bodyBuild?: BodyBuildId;
  bodyShape?: BodyShapeId;
  skinTone: string;
  hairStyle: HairStyleId;
  hairColor: string;
  hatStyle: HatStyleId;
  jacketColor: string;
  pantsColor: string;
  bottomStyle?: BottomStyleId;
  bagStyle?: BagStyleId;
  bagColor?: string;
  hasGlasses: boolean;
  hasBeard: boolean;
  hasEarrings?: boolean;
  hasMakeup?: boolean;
  expression?: 'gentle' | 'determined' | 'sleepy' | 'happy' | 'smug' | 'surprised';
}

export const DEFAULT_PLAYER_APPEARANCE: PlayerAppearance = {
  name: 'Hősünk',
  gender: 'fiú',
  faceArchetype: 'classic',
  headShape: 'classic',
  bodyBuild: 'normal',
  bodyShape: 'balanced',
  skinTone: '#f1be9e',
  hairStyle: 'messy',
  hairColor: '#633f28',
  hatStyle: 'cap_black',
  jacketColor: '#256ba3',
  pantsColor: '#496f8c',
  bottomStyle: 'pants',
  bagStyle: 'classic',
  bagColor: '#8b6d4e',
  hasGlasses: false,
  hasBeard: false,
  hasEarrings: false,
  hasMakeup: false,
  expression: 'gentle'
};

export const DEFAULT_FEMALE_APPEARANCE: PlayerAppearance = {
  name: 'Hősnőnk',
  gender: 'lány',
  faceArchetype: 'slim',
  headShape: 'slim',
  bodyBuild: 'normal',
  bodyShape: 'hourglass',
  skinTone: '#f9d5be',
  hairStyle: 'wavy',
  hairColor: '#5c3322',
  hatStyle: 'bow',
  jacketColor: '#be185d',
  pantsColor: '#334155',
  bottomStyle: 'pleated_skirt',
  bagStyle: 'mini_backpack',
  bagColor: '#e879a8',
  hasGlasses: false,
  hasBeard: false,
  hasEarrings: true,
  hasMakeup: true,
  expression: 'gentle'
};

export type HeroGender = 'fiú' | 'lány';

export interface PlayerBackstory {
  birthYear: string;
  gender: HeroGender;
  rivalName: string;
  schoolName: string;
  profession: string;
  worksInField: boolean;
  workplaceName: string;
  jobPosition?: string;
}

export const DEFAULT_PLAYER_BACKSTORY: PlayerBackstory = {
  birthYear: '1998',
  gender: 'fiú',
  rivalName: 'Bence',
  schoolName: 'Petőfi Sándor Technikum',
  profession: 'villanyszerelő',
  worksInField: false,
  workplaceName: 'GyorsLogisztika Kft.',
  jobPosition: 'raktáros'
};

export interface PhoneContact {
  id: string;
  name: string;
  role: string;
  number: string;
  accentHex: string;
}

export interface PhoneSmsReplyOption {
  id: string;
  label: string;
  text: string;
  blocksContact?: boolean;
}

export interface PhoneSmsMessage {
  id: string;
  from: 'them' | 'me';
  text: string;
  timeText: string;
  day: number;
}

export interface PhoneSmsThread {
  id: string;
  contactId: string;
  senderName: string;
  phoneNumber: string;
  messages: PhoneSmsMessage[];
  unread: boolean;
  replyOptions?: PhoneSmsReplyOption[];
  blocked?: boolean;
  closedNotice?: string;
}

export type PhoneCallStatus =
  | 'kicsöngött'
  | 'foglalt'
  | 'letiltva'
  | 'hangposta'
  | 'válaszolt'
  | 'nincs kapcsolat';

export interface PhoneCallLogEntry {
  id: string;
  contactId?: string;
  name: string;
  number: string;
  timeText: string;
  day: number;
  status: PhoneCallStatus;
  transcript?: string;
}

export type RepontContainerKind = 'pet' | 'alu' | 'glass';

export interface RepontBag {
  pet: number;
  alu: number;
  glass: number;
}

export type RepontPayoutMethod = 'voucher' | 'bank_qr' | 'charity';

export interface RepontReceipt {
  id: string;
  voucherCode: string;
  timestamp: string;
  gameDay: number;
  locationLabel: string;
  machineId: string;
  petCount: number;
  aluCount: number;
  glassCount: number;
  totalCount: number;
  totalForint: number;
  payoutMethod: RepontPayoutMethod;
  charityName?: string;
  redeemed: boolean;
}

export type BagItemId = 'szatyor_nejlon' | 'szatyor_eros' | 'szatyor_vaszon';

export type BottleItemId = 'bottle_pet' | 'bottle_alu' | 'bottle_glass';

export interface PlacedGridItem {
  uid: string;
  itemId: string;
  qty: number;
  x: number;
  y: number;
  rotated: boolean;
}

export interface BagPackedItem {
  uid: string;
  itemId: string;
  qty: number;
  /** Tetris grid coordinates inside the carrier bag. */
  x?: number;
  y?: number;
  rotated?: boolean;
  /** Legacy normalized physics coordinates kept optional for backward-compatible saves. */
  nx?: number;
  ny?: number;
  angle?: number;
}

export interface HeldBagState {
  uid: string;
  bagItemId: BagItemId;
  items: BagPackedItem[];
  /** Cumulative plastic fatigue from heavy loads / hard drops (0..1). */
  wear: number;
}

export interface PendingLootEntry {
  uid: string;
  itemId: string;
  qty: number;
}

export type BagHand = 'left' | 'right';

export interface HeroHeldBagVisual {
  bagItemId: BagItemId;
  /** 0..1.25 visual fullness driven by both item count and weight ratio. */
  fillRatio: number;
  itemCount: number;
  weightRatio: number;
}

export interface HeroHeldBagsProp {
  left?: HeroHeldBagVisual | null;
  right?: HeroHeldBagVisual | null;
}

export interface InventoryState {
  gridCols: number;
  gridRows: number;
  gridItems: PlacedGridItem[];
  leftHandBag: HeldBagState | null;
  rightHandBag: HeldBagState | null;
  /** Legacy single-hand save field retained only for backward-compatible migration. */
  heldBag?: HeldBagState | null;
  pendingLoot: PendingLootEntry[];
}

export type LootContainerKind = 'ground' | 'trash' | 'crate' | 'bag' | 'secret';

export interface LootContainerItem {
  uid: string;
  /** Standard item id, or 'cash_forint' for loose coins/banknotes found in containers. */
  itemId: string;
  qty: number;
  x: number;
  y: number;
  rotated: boolean;
  /** Unexamined Tarkov-style `?` item until inspected by the player. */
  revealed: boolean;
  /** Set when itemId === 'cash_forint'. */
  cashAmount?: number;
  /** True if placed/dropped by the player so it persists on the map as a ground trash pile. */
  playerDropped?: boolean;
}

export interface ActiveLootContainer {
  id: string;
  title: string;
  subtitle?: string;
  kind: LootContainerKind;
  cols: number;
  rows: number;
  items: LootContainerItem[];
  sourceKey?: string;
}

export interface DroppedGroundPile {
  id: string;
  zoneId: ZoneId;
  x: number;
  y: number;
  cols: number;
  rows: number;
  items: LootContainerItem[];
  createdAt: number;
  origin?: 'player' | 'npc';
}

export interface QuestProgressState {
  claimedQuestIds: Record<string, boolean>;
  talkedNpcs: Record<string, boolean>;
  visitedZones: Record<string, boolean>;
  trackedQuestId: string | null;
  landlordSmsSent?: boolean;
  rivalLeadsSmsSent?: boolean;
  rivalCliffhangerSmsSent?: boolean;
  act1CompleteNotified?: boolean;
}

export const DEFAULT_QUEST_PROGRESS: QuestProgressState = {
  claimedQuestIds: {},
  talkedNpcs: {},
  visitedZones: { bathroom: true },
  trackedQuestId: 'q1_leave_home'
};

