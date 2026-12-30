import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Backpack, Users, Wifi } from 'lucide-react';
import { BattleArena } from './components/BattleArena';
import { MultiplayerPanel } from './components/MultiplayerPanel';
import { PvpBattleModal } from './components/PvpBattleModal';
import { MultiplayerSocket, SocketStatus, multiplayerApi } from './utils/multiplayerClient';
import type { HeroDir8 } from './components/hero16BitSprite';
import type {
  ChatMessage,
  LeaderboardEntry,
  OnlinePlayerSummary,
  OnlineUser,
  PvpBattleEndResult,
  PvpBattleView,
  PvpInvite,
  ServerWsMessage,
  ZonePlayerPresence
} from './types/multiplayer';
import {
  BattleTransitionOverlay,
  BattleTransitionPhase
} from './components/BattleTransitionOverlay';
import { CsovidexView } from './components/CsovidexView';
import { GamePhoneButton, GamePhoneDrawer, PhoneScreen } from './components/GamePhone';
import {
  GameBootTransitionOverlay,
  GameBootTransitionState
} from './components/GameBootTransitionOverlay';
import { GuideView } from './components/GuideView';
import { InventoryAndBagView } from './components/InventoryAndBagView';
import { IntroStoryScene } from './components/IntroStoryScene';
import { OverworldMap, SAFE_SPAWN } from './components/OverworldMap';
import { PartyAndStorageView } from './components/PartyAndStorageView';
import {
  TitleSaveSummary,
  TitleStarterScreen
} from './components/TitleStarterScreen';
import { TrafikShopView } from './components/TrafikShopView';
import { PawnShopView, getPawnItemName } from './components/PawnShopView';
import { PanelFloorId } from './components/ElevatorSystem';
import { CREATURE_LIST, CREATURES, createCreatureInstance } from './data/creatures';
import { ITEMS } from './data/items';
import { MOVES } from './data/moves';
import { HEAL_CHECKPOINT_LABELS, ZONES, charToTile } from './data/maps';
import { ZONE_ROUTES, rollRouteEncounter } from './data/kantoRoutes';
import { PanelSecretReward } from './data/panelThoughts';
import {
  computeAllStats,
  ensureCreatureStats,
  getNature
} from './data/statsAndNatures';
import {
  ActiveTab,
  BattleContext,
  Checkpoint,
  CreatureInstance,
  CsovidexRecord,
  DEFAULT_PLAYER_APPEARANCE,
  DEFAULT_PLAYER_BACKSTORY,
  DEFAULT_QUEST_PROGRESS,
  MapNpc,
  NatureId,
  PendingAmbush,
  PendingBeggarResolution,
  PhoneCallLogEntry,
  PhoneSmsReplyOption,
  PhoneSmsThread,
  PlayerAppearance,
  PlayerBackstory,
  QuestProgressState,
  TcgRarityId,
  ZoneId
} from './types/game';
import {
  formatRarityAnnouncement,
  getEffectiveTcgRarity,
  pickHigherRarity
} from './data/tcgRarity';
import {
  DialogueChoice,
  KEY_ITEM_IDS,
  QUEST_WITNESS_FLAGS,
  buildSyncedNpcDialogue,
  createLandlordSmsThread,
  createRivalCliffhangerSmsThread,
  createRivalLeadsSmsThread,
  evaluateAllQuests,
  getUnlockedDossierClues,
  pickDefaultTrackedQuestId
} from './data/quests';
import {
  ZoneTransitionOverlay,
  ZoneTransitionPhase
} from './components/ZoneTransitionOverlay';
import {
  ActiveWorldEncounter,
  getDailyDistrictEvent,
  getTimeBucket,
  getTrafikOpenStatus,
  getZugkocsmaOpenStatus
} from './data/worldEncounters';
import {
  mergeAdjacentDroppedPiles,
  seedInitialOffscreenPiles,
  simulateOffscreenZonesTick
} from './utils/offscreenNpcSim';
import {
  DailyPanelBeggar,
  PANEL_SPOT_COOLDOWN_MS
} from './utils/panelBeggars';
import { OVERWORLD_BACKDROPS, PANEL_INTRO_BACKDROPS } from './utils/hdAssets';
import { MusicTrackId, getZoneMusicTrack, musicPlayer } from './utils/music';
import { soundFx } from './utils/sound';
import { getWorldWeather } from './utils/weather';
import {
  getZoneTransitionMeta,
  isZoneCached,
  preloadAdjacentZones,
  preloadImageAssets,
  preloadRemainingZones,
  preloadZone
} from './utils/zoneCache';
import {
  DEFAULT_SEASON,
  MINUTES_PER_DAY,
  SEASONS,
  SEASON_ORDER,
  SeasonId,
  START_GAME_MINUTES,
  formatGameClock,
  normalizeMinutes
} from './utils/timeOfDay';
import {
  HR_REPLY_ID,
  HR_REPLY_LABEL,
  HR_REPLY_TEXT,
  HR_THREAD_ID,
  createHrTerminationThread
} from './utils/phoneLogic';

import {
  DEFAULT_REPONT_BAG,
  formatBagSummary,
  getRepontTotalCount,
  rollBottleLoot
} from './utils/repontLogic';
import { RepontMachineModal } from './components/RepontMachineModal';
import { BaitItemSprite } from './components/PixelSprites';
import { ActiveLootContainer, DroppedGroundPile, InventoryState, LootContainerItem, LootContainerKind, RepontBag, RepontReceipt } from './types/game';
import {
  addItemToInventoryState,
  buildHeroHeldBagsProp,
  buildInitialInventoryState,
  computeDerivedInventoryCounts,
  computeDerivedRepontBag,
  createLootContainer,
  findFreeSlotInLootGrid,
  formatWeightKg,
  getHeldBagMaxWeightG,
  getHeldBagWeightG,
  getItemDims,
  LOOT_CONTAINER_COLS,
  LOOT_CONTAINER_ROWS,
  LootContainerEntryInput,
  nextInvUid,
  normalizeInventoryState,
  removeItemFromInventoryState
} from './utils/inventoryTetris';

const SAVE_STORAGE_KEY = 'csovimon_blaha_save_v1';

interface SavedGameData {
  started: boolean;
  zoneId: ZoneId;
  playerX: number;
  playerY: number;
  forint: number;
  party: CreatureInstance[];
  storage: CreatureInstance[];
  inventory: Record<string, number>;
  csovidex: Record<string, CsovidexRecord>;
  defeatedTrainers: Record<string, boolean>;
  claimedGifts: Record<string, boolean>;
  caughtCryptidShrines: Record<string, boolean>;
  stepsSinceRepont: number;
  repontBag?: RepontBag;
  repontHistory?: RepontReceipt[];
  repontDonatedTotal?: number;
  playerAppearance?: PlayerAppearance;
  playerBackstory?: PlayerBackstory;
  lastCheckpoint?: Checkpoint;
  elevatorFloor?: PanelFloorId;
  gameMinutes?: number;
  gameDay?: number;
  knockedOutBeggars?: Record<string, number>;
  season?: SeasonId;
  pigeonEventDone?: boolean;
  demoEndNoticeSeen?: boolean;
  clearedEncounters?: Record<string, boolean>;
  encounterStreak?: number;
  smsThreads?: PhoneSmsThread[];
  callLog?: PhoneCallLogEntry[];
  hrTerminationSmsSent?: boolean;
  tetrisInventory?: InventoryState;
  droppedPiles?: DroppedGroundPile[];
  questProgress?: QuestProgressState;
}

const PANEL_INDOOR_ZONES: ReadonlySet<ZoneId> = new Set<ZoneId>([
  'room',
  'bathroom',
  'panel',
  'panel_f3',
  'panel_lift',
  'panel_lobby'
]);

const DEFAULT_BEDROOM_CHECKPOINT: Checkpoint = {
  zoneId: 'room',
  x: 7,
  y: 8,
  label: HEAL_CHECKPOINT_LABELS.room
};

const DEFAULT_INVENTORY: Record<string, number> = {
  apropenz: 8,
  toltott_cigi: 4,
  koccintos: 1,
  futyulos: 1,
  langos: 3
};

function loadSavedGame(): SavedGameData | null {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedGameData;
    if (!parsed || !parsed.started || !Array.isArray(parsed.party) || parsed.party.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

const INTRO_SEEN_STORAGE_KEY = 'csovimon_intro_seen_v1';

function loadHasSeenIntro(): boolean {
  try {
    return window.localStorage.getItem(INTRO_SEEN_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function App() {
  const existingSave = loadSavedGame();

  const [screenMode, setScreenMode] = useState<'title' | 'intro' | 'game'>('title');
  const [hasSeenMenuSplash, setHasSeenMenuSplash] = useState<boolean>(() => loadHasSeenIntro());
  const [isTitleIntroPlaying, setIsTitleIntroPlaying] = useState<boolean>(() => !loadHasSeenIntro());

  // ── Full Online Multiplayer State (SQLite + WebSocket + @pkmn/sim PvP) ──
  const [mpOpen, setMpOpen] = useState<boolean>(false);
  const [mpToken, setMpToken] = useState<string | null>(null);
  const [mpUser, setMpUser] = useState<OnlineUser | null>(null);
  const [mpSocketStatus, setMpSocketStatus] = useState<SocketStatus>('disconnected');
  const [mpAuthBusy, setMpAuthBusy] = useState<boolean>(false);
  const [mpAuthError, setMpAuthError] = useState<string | null>(null);
  const [mpRemotePlayers, setMpRemotePlayers] = useState<ZonePlayerPresence[]>([]);
  const [mpOnlinePlayers, setMpOnlinePlayers] = useState<OnlinePlayerSummary[]>([]);
  const [mpChatMessages, setMpChatMessages] = useState<ChatMessage[]>([]);
  const [mpIncomingInvite, setMpIncomingInvite] = useState<PvpInvite | null>(null);
  const [mpPvpView, setMpPvpView] = useState<PvpBattleView | null>(null);
  const [mpPvpEndResult, setMpPvpEndResult] = useState<PvpBattleEndResult | null>(null);
  const [mpLeaderboard, setMpLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [mpCloudStatus, setMpCloudStatus] = useState<string | null>(null);
  const [mpCloudUpdatedAt, setMpCloudUpdatedAt] = useState<number | null>(null);
  const mpSocketRef = useRef<MultiplayerSocket | null>(null);
  const mpPoseRef = useRef<{
    x: number;
    y: number;
    facing: 'left' | 'right';
    dir8: HeroDir8;
    isMoving: boolean;
  }>({ x: 2, y: 8, facing: 'right', dir8: 'south-east', isMoving: false });
  const mpLastMoveSentRef = useRef<number>(0);
  const mpLastCloudSyncRef = useRef<number>(0);
  const [bootTransition, setBootTransition] = useState<GameBootTransitionState | null>(null);
  const bootTransitionActiveRef = useRef<boolean>(false);
  const bootTransitionTokenRef = useRef<number>(0);
  const bootTimersRef = useRef<number[]>([]);
  const [introSessionKey, setIntroSessionKey] = useState<number>(0);
  const [introMusicPhase, setIntroMusicPhase] = useState<'bus' | 'silent'>('bus');
  const [activeTab, setActiveTab] = useState<ActiveTab>('map');
  const [muted, setMuted] = useState<boolean>(false);
  const [bagOpen, setBagOpen] = useState<boolean>(false);
  const [showDpad, setShowDpad] = useState<boolean>(false);
  const [showLegend, setShowLegend] = useState<boolean>(false);
  const [showMirrorEditor, setShowMirrorEditor] = useState<boolean>(false);
  const [showPawnShop, setShowPawnShop] = useState<boolean>(false);
  const [gameMinutes, setGameMinutes] = useState<number>(() =>
    typeof existingSave?.gameMinutes === 'number'
      ? normalizeMinutes(existingSave.gameMinutes)
      : START_GAME_MINUTES
  );
  const [gameDay, setGameDay] = useState<number>(() =>
    typeof existingSave?.gameDay === 'number' && existingSave.gameDay >= 1
      ? Math.floor(existingSave.gameDay)
      : 1
  );
  const [knockedOutBeggars, setKnockedOutBeggars] = useState<Record<string, number>>(
    existingSave?.knockedOutBeggars || {}
  );
  const [clearedEncounters, setClearedEncounters] = useState<Record<string, boolean>>(
    existingSave?.clearedEncounters || {}
  );
  const [panelSpotCooldowns, setPanelSpotCooldowns] = useState<Record<string, number>>({});
  const [panelSpotRollSeeds, setPanelSpotRollSeeds] = useState<Record<string, number>>({});
  const [encounterStreak, setEncounterStreak] = useState<number>(
    existingSave?.encounterStreak || 0
  );
  const [season, setSeason] = useState<SeasonId>(() =>
    existingSave?.season && SEASON_ORDER.includes(existingSave.season)
      ? existingSave.season
      : DEFAULT_SEASON
  );
  const [timePaused, setTimePaused] = useState<boolean>(false);

  const initialZoneId: ZoneId =
    existingSave?.zoneId && ZONES[existingSave.zoneId] ? existingSave.zoneId : 'panel';
  const initialMaxX = Math.max(1, (ZONES[initialZoneId].grid[0]?.length ?? 16) - 2);
  const [zoneId, setZoneId] = useState<ZoneId>(initialZoneId);
  const [playerX, setPlayerX] = useState<number>(() =>
    Math.max(1, Math.min(initialMaxX, existingSave?.playerX ?? 2))
  );
  const [playerY, setPlayerY] = useState<number>(existingSave?.playerY ?? 8);
  const [lastCheckpoint, setLastCheckpoint] = useState<Checkpoint>(() => {
    const saved = existingSave?.lastCheckpoint;
    if (saved && ZONES[saved.zoneId] && typeof saved.x === 'number' && typeof saved.y === 'number') {
      return saved;
    }
    return DEFAULT_BEDROOM_CHECKPOINT;
  });
  const [forint, setForint] = useState<number>(existingSave?.forint ?? 1400);
  const [party, setParty] = useState<CreatureInstance[]>(() =>
    (existingSave?.party || []).map((c) => ensureCreatureStats(c, CREATURES[c.speciesId] || CREATURES.flakonos_feri))
  );
  const [storage, setStorage] = useState<CreatureInstance[]>(() =>
    (existingSave?.storage || []).map((c) => ensureCreatureStats(c, CREATURES[c.speciesId] || CREATURES.flakonos_feri))
  );
  const [inventoryState, setInventoryState] = useState<InventoryState>(() => {
    const saved = existingSave?.tetrisInventory;
    if (
      saved &&
      typeof saved.gridCols === 'number' &&
      typeof saved.gridRows === 'number' &&
      Array.isArray(saved.gridItems)
    ) {
      return normalizeInventoryState(saved);
    }
    const legacyRepont: RepontBag =
      existingSave?.repontBag &&
      typeof existingSave.repontBag.pet === 'number' &&
      typeof existingSave.repontBag.alu === 'number' &&
      typeof existingSave.repontBag.glass === 'number'
        ? existingSave.repontBag
        : { ...DEFAULT_REPONT_BAG };
    return buildInitialInventoryState(existingSave?.inventory || DEFAULT_INVENTORY, legacyRepont);
  });
  const inventory = useMemo(
    () => computeDerivedInventoryCounts(inventoryState),
    [inventoryState]
  );
  const repontBag = useMemo(
    () => computeDerivedRepontBag(inventoryState),
    [inventoryState]
  );
  const heroHeldBags = useMemo(
    () => buildHeroHeldBagsProp(inventoryState),
    [inventoryState]
  );
  const [activeLootContainer, setActiveLootContainer] = useState<ActiveLootContainer | null>(null);
  const [droppedPiles, setDroppedPiles] = useState<DroppedGroundPile[]>(() => {
    const initialBucket = getTimeBucket(existingSave?.gameMinutes ?? START_GAME_MINUTES);
    const initialEvent = getDailyDistrictEvent(existingSave?.gameDay ?? 1).id;
    const saved = Array.isArray(existingSave?.droppedPiles)
      ? mergeAdjacentDroppedPiles(existingSave.droppedPiles)
      : [];
    // If a save has never been populated with off-screen piles yet (e.g. fresh start or older save),
    // seed realistic initial piles so outdoor zones feel lived-in from the first walk outside.
    const hasAnyNpcPile = saved.some((p) => p.origin === 'npc');
    return hasAnyNpcPile ? saved : seedInitialOffscreenPiles(saved, initialBucket, initialEvent);
  });
  const [csovidex, setCsovidex] = useState<Record<string, CsovidexRecord>>(
    existingSave?.csovidex || {}
  );
  const [defeatedTrainers, setDefeatedTrainers] = useState<Record<string, boolean>>(
    existingSave?.defeatedTrainers || {}
  );
  const [claimedGifts, setClaimedGifts] = useState<Record<string, boolean>>(
    existingSave?.claimedGifts || {}
  );
  const [caughtCryptidShrines, setCaughtCryptidShrines] = useState<Record<string, boolean>>(
    existingSave?.caughtCryptidShrines || {}
  );
  const [stepsSinceRepont, setStepsSinceRepont] = useState<number>(
    existingSave?.stepsSinceRepont ?? 10
  );
  const [repontHistory, setRepontHistory] = useState<RepontReceipt[]>(() =>
    Array.isArray(existingSave?.repontHistory) ? existingSave.repontHistory : []
  );
  const [repontDonatedTotal, setRepontDonatedTotal] = useState<number>(
    typeof existingSave?.repontDonatedTotal === 'number' ? existingSave.repontDonatedTotal : 0
  );
  const [repontOpen, setRepontOpen] = useState<boolean>(false);
  const [playerAppearance, setPlayerAppearance] = useState<PlayerAppearance>(() => {
    const savedApp = existingSave?.playerAppearance || DEFAULT_PLAYER_APPEARANCE;
    const savedGender = existingSave?.playerBackstory?.gender ?? savedApp.gender ?? 'fiú';
    return savedGender === 'lány'
      ? { ...savedApp, gender: 'lány', hasBeard: false }
      : { ...savedApp, gender: 'fiú' };
  });
  const [playerBackstory, setPlayerBackstory] = useState<PlayerBackstory>(
    existingSave?.playerBackstory || DEFAULT_PLAYER_BACKSTORY
  );
  const [elevatorFloor, setElevatorFloor] = useState<PanelFloorId>(
    existingSave?.elevatorFloor &&
      ['panel', 'panel_f3', 'panel_lift', 'panel_lobby'].includes(existingSave.elevatorFloor)
      ? existingSave.elevatorFloor
      : 'panel_lift'
  );
  const [pendingPistaExit, setPendingPistaExit] = useState<boolean>(false);
  const [pigeonEventDone, setPigeonEventDone] = useState<boolean>(
    Boolean(existingSave?.pigeonEventDone)
  );
  const [demoEndNoticeSeen, setDemoEndNoticeSeen] = useState<boolean>(
    Boolean(existingSave?.demoEndNoticeSeen)
  );
  const [pigeonIntroPending, setPigeonIntroPending] = useState<boolean>(false);
  const [smsThreads, setSmsThreads] = useState<PhoneSmsThread[]>(() => {
    if (!Array.isArray(existingSave?.smsThreads)) return [];
    return existingSave.smsThreads.map((t) => {
      if (t.id !== HR_THREAD_ID) return t;
      return {
        ...t,
        messages: t.messages.map((m) =>
          m.from === 'me' &&
          (m.text.startsWith('Milyen közös megegyezés?!') ||
            m.text.includes('reggel 8-kor SMS-ben'))
            ? { ...m, text: HR_REPLY_TEXT }
            : m
        ),
        replyOptions: t.replyOptions?.map((opt) =>
          opt.id === HR_REPLY_ID
            ? { ...opt, label: HR_REPLY_LABEL, text: HR_REPLY_TEXT }
            : opt
        )
      };
    });
  });
  const [callLog, setCallLog] = useState<PhoneCallLogEntry[]>(
    Array.isArray(existingSave?.callLog) ? existingSave.callLog : []
  );
  const [hrTerminationSmsSent, setHrTerminationSmsSent] = useState<boolean>(
    Boolean(existingSave?.hrTerminationSmsSent)
  );
  const [questProgress, setQuestProgress] = useState<QuestProgressState>(() => {
    const saved = existingSave?.questProgress;
    if (saved && typeof saved === 'object') {
      return {
        claimedQuestIds: saved.claimedQuestIds || {},
        talkedNpcs: saved.talkedNpcs || {},
        visitedZones: { bathroom: true, ...(saved.visitedZones || {}) },
        trackedQuestId: saved.trackedQuestId ?? 'q1_leave_home',
        landlordSmsSent: Boolean(saved.landlordSmsSent),
        rivalLeadsSmsSent: Boolean(saved.rivalLeadsSmsSent),
        rivalCliffhangerSmsSent: Boolean(saved.rivalCliffhangerSmsSent),
        act1CompleteNotified: Boolean(saved.act1CompleteNotified)
      };
    }
    return {
      ...DEFAULT_QUEST_PROGRESS,
      claimedQuestIds: {},
      talkedNpcs: {},
      visitedZones: { bathroom: true }
    };
  });
  const notifiedCompletedQuestsRef = useRef<Set<string>>(new Set());
  const [phoneInitialScreen, setPhoneInitialScreen] = useState<PhoneScreen | undefined>(undefined);
  const [phoneInitialThreadId, setPhoneInitialThreadId] = useState<string | null>(null);
  const [smsToast, setSmsToast] = useState<{
    threadId: string;
    sender: string;
    preview: string;
    timeText: string;
  } | null>(null);

  const [statusBanner, setStatusBanner] = useState<string>(
    'Sétálj a bokros aluljáró-mezőkre vad Csövimonokért, vagy beszélj Professzor Tibi bácsival!'
  );
  const [activeDialogue, setActiveDialogue] = useState<{
    speaker: string;
    role: string;
    lines: string[];
    lineIdx: number;
    npc?: MapNpc;
    choices?: DialogueChoice[];
    afterAction?: 'shop' | 'pawn' | 'close' | 'battle';
  } | null>(null);
  const [activeBattle, setActiveBattle] = useState<BattleContext | null>(null);
  const [activeShrineId, setActiveShrineId] = useState<string | null>(null);
  const [pendingAmbush, setPendingAmbush] = useState<PendingAmbush | null>(null);
  const pendingAmbushBattleRef = useRef<{
    payload: BattleContext;
    isLegendary: boolean;
    beggarId?: string;
    beggarX?: number;
    beggarY?: number;
  } | null>(null);
  const activeBeggarRef = useRef<{ id: string; x: number; y: number } | null>(null);
  const activeEncounterKeyRef = useRef<string | null>(null);
  const blahaLockToastAtRef = useRef<number>(0);
  const dailyEvent = getDailyDistrictEvent(gameDay);
  const [pendingBeggarResolution, setPendingBeggarResolution] =
    useState<PendingBeggarResolution | null>(null);
  const ambushCooldownRef = useRef<{
    zoneId: ZoneId;
    x: number;
    y: number;
    until: number;
  } | null>(null);
  const [battleTransition, setBattleTransition] = useState<{
    phase: BattleTransitionPhase;
    accent: 'crimson' | 'amber';
  } | null>(null);
  const transitionSwapTimerRef = useRef<number | null>(null);
  const transitionEndTimerRef = useRef<number | null>(null);

  const [zoneTransition, setZoneTransition] = useState<{
    phase: ZoneTransitionPhase;
    targetZone: ZoneId;
    isCached: boolean;
  } | null>(null);
  const zoneTransitionRef = useRef<boolean>(false);
  const zoneTransitionTokenRef = useRef<number>(0);
  const zoneTransitionTimersRef = useRef<number[]>([]);

  const clearZoneTransitionTimers = () => {
    zoneTransitionTimersRef.current.forEach((id) => window.clearTimeout(id));
    zoneTransitionTimersRef.current = [];
  };

  const scheduleZoneTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      zoneTransitionTimersRef.current = zoneTransitionTimersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    zoneTransitionTimersRef.current.push(id);
  };

  const waitFrames = (count: number, cb: () => void, token: number) => {
    if (count <= 0) {
      if (zoneTransitionTokenRef.current === token) cb();
      return;
    }
    window.requestAnimationFrame(() => {
      if (zoneTransitionTokenRef.current !== token) return;
      waitFrames(count - 1, cb, token);
    });
  };

  const transitionToZone = (
    newZone: ZoneId,
    nx: number,
    ny: number,
    options?: {
      statusText?: string;
      pigeonIntro?: boolean;
      demoEndNotice?: boolean;
      skipIfSame?: boolean;
    }
  ) => {
    if (options?.skipIfSame && newZone === zoneId) {
      setPlayerX(nx);
      setPlayerY(ny);
      if (options.statusText) setStatusBanner(options.statusText);
      return;
    }
    if (zoneTransitionRef.current) return;

    const token = zoneTransitionTokenRef.current + 1;
    zoneTransitionTokenRef.current = token;
    zoneTransitionRef.current = true;
    clearZoneTransitionTimers();
    clearPendingAmbush();
    setPendingBeggarResolution(null);
    setBagOpen(false);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const cached = isZoneCached(newZone);
    const loadPromise = Promise.race([
      preloadZone(newZone),
      new Promise<void>((resolve) => scheduleZoneTimer(resolve, 6000))
    ]);

    const swapAndReveal = () => {
      if (zoneTransitionTokenRef.current !== token) return;
      setZoneId(newZone);
      setPlayerX(nx);
      setPlayerY(ny);
      if (options?.pigeonIntro) {
        setPigeonIntroPending(true);
      }
      if (options?.demoEndNotice) {
        setDemoEndNoticeSeen(true);
        setActiveDialogue({
          speaker: 'Demo & Tutorial Vége',
          role: 'Csövimon: Blaha Krónikák',
          lines: [
            'Kijutottál a panelházból! Ez nagyjából a demo és a tutorial vége — köszi, hogy playtest-elted! A környéken még szabadon körülnézhetsz, de a Blaha Lujza tér egyelőre zárva van.'
          ],
          lineIdx: 0
        });
      }
      if (options?.statusText) {
        setStatusBanner(options.statusText);
      }
      preloadAdjacentZones(newZone);

      // Let React commit the new backdrop + canvases and paint 2 frames behind the curtain
      waitFrames(
        2,
        () => {
          const holdMs = prefersReduced ? 0 : cached ? 110 : 190;
          scheduleZoneTimer(() => {
            if (zoneTransitionTokenRef.current !== token) return;
            if (prefersReduced) {
              zoneTransitionRef.current = false;
              setZoneTransition(null);
              return;
            }
            setZoneTransition({ phase: 'opening', targetZone: newZone, isCached: cached });
            scheduleZoneTimer(() => {
              if (zoneTransitionTokenRef.current !== token) return;
              zoneTransitionRef.current = false;
              setZoneTransition(null);
            }, 300);
          }, holdMs);
        },
        token
      );
    };

    if (prefersReduced) {
      setZoneTransition({ phase: 'loading', targetZone: newZone, isCached: cached });
      void loadPromise.then(() => {
        if (zoneTransitionTokenRef.current !== token) return;
        swapAndReveal();
      });
      return;
    }

    setZoneTransition({ phase: 'closing', targetZone: newZone, isCached: cached });
    let closed = false;
    let loaded = false;

    const tryProceed = () => {
      if (zoneTransitionTokenRef.current !== token) return;
      if (closed && loaded) {
        swapAndReveal();
      } else if (closed && !loaded) {
        setZoneTransition({ phase: 'loading', targetZone: newZone, isCached: false });
      }
    };

    scheduleZoneTimer(() => {
      closed = true;
      tryProceed();
    }, 230);

    void loadPromise.then(() => {
      loaded = true;
      tryProceed();
    });
  };

  const clearPendingAmbush = () => {
    pendingAmbushBattleRef.current = null;
    setPendingAmbush(null);
  };

  const clearBattleTransitionTimers = () => {
    if (transitionSwapTimerRef.current !== null) {
      window.clearTimeout(transitionSwapTimerRef.current);
      transitionSwapTimerRef.current = null;
    }
    if (transitionEndTimerRef.current !== null) {
      window.clearTimeout(transitionEndTimerRef.current);
      transitionEndTimerRef.current = null;
    }
  };

  const startBattleWithTransition = (
    payload: BattleContext,
    isLegendary: boolean,
    shrineId: string | null = null
  ) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    clearBattleTransitionTimers();
    soundFx.playEncounter(isLegendary);

    if (prefersReduced) {
      setPendingAmbush(null);
      setActiveShrineId(shrineId);
      setActiveBattle(payload);
      return;
    }

    setBattleTransition({
      phase: 'closing',
      accent: isLegendary ? 'amber' : 'crimson'
    });

    // Swap cleanly to BattleArena right when shutters fully cover the viewport (~700ms)
    transitionSwapTimerRef.current = window.setTimeout(() => {
      transitionSwapTimerRef.current = null;
      setPendingAmbush(null);
      setActiveShrineId(shrineId);
      setActiveBattle(payload);
      setBattleTransition({
        phase: 'opening',
        accent: isLegendary ? 'amber' : 'crimson'
      });

      // Remove overlay once shutters finish opening back apart (~490ms)
      transitionEndTimerRef.current = window.setTimeout(() => {
        transitionEndTimerRef.current = null;
        setBattleTransition(null);
      }, 500);
    }, 700);
  };

  const clearBootTimers = () => {
    bootTimersRef.current.forEach((id) => window.clearTimeout(id));
    bootTimersRef.current = [];
  };

  const scheduleBootTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      bootTimersRef.current = bootTimersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    bootTimersRef.current.push(id);
  };

  const startGameWithBootTransition = (mode: 'new' | 'continue') => {
    if (bootTransitionActiveRef.current) return;

    const token = bootTransitionTokenRef.current + 1;
    bootTransitionTokenRef.current = token;
    bootTransitionActiveRef.current = true;
    clearBootTimers();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    soundFx.playGameStart();

    const zoneMeta = getZoneTransitionMeta(zoneId);
    const title = mode === 'new' ? 'Blaha Krónikák' : zoneMeta.title;
    const subtitle =
      mode === 'new'
        ? 'Az éjszakai busz már a Blaha felé tart…'
        : zoneMeta.subtitle;

    const urlsToPreload =
      mode === 'new'
        ? [
            PANEL_INTRO_BACKDROPS.bus,
            PANEL_INTRO_BACKDROPS.bedroom,
            PANEL_INTRO_BACKDROPS.bathroom,
            PANEL_INTRO_BACKDROPS.entrance,
            OVERWORLD_BACKDROPS.bathroom,
            OVERWORLD_BACKDROPS.room
          ]
        : [OVERWORLD_BACKDROPS[zoneId]];

    setBootTransition({
      phase: 'closing',
      mode,
      title,
      subtitle,
      progress: 0.08
    });

    let loaded = false;
    let minElapsed = false;
    let swapped = false;

    const swapAndReveal = () => {
      if (swapped || bootTransitionTokenRef.current !== token) return;
      swapped = true;

      setBootTransition((cur) => (cur ? { ...cur, progress: 1, phase: 'loading' } : cur));

      if (mode === 'new') {
        resetAllGameState();
        setIntroSessionKey((k) => k + 1);
        setIntroMusicPhase('bus');
        setScreenMode('intro');
      } else {
        setScreenMode('game');
        preloadAdjacentZones(zoneId);
      }

      window.requestAnimationFrame(() => {
        if (bootTransitionTokenRef.current !== token) return;
        window.requestAnimationFrame(() => {
          if (bootTransitionTokenRef.current !== token) return;
          if (prefersReduced) {
            bootTransitionActiveRef.current = false;
            setBootTransition(null);
            return;
          }
          scheduleBootTimer(() => {
            if (bootTransitionTokenRef.current !== token) return;
            setBootTransition((cur) => (cur ? { ...cur, phase: 'opening' } : cur));
            scheduleBootTimer(() => {
              if (bootTransitionTokenRef.current !== token) return;
              bootTransitionActiveRef.current = false;
              setBootTransition(null);
            }, 440);
          }, 160);
        });
      });
    };

    const tryProceed = () => {
      if (loaded && minElapsed) {
        swapAndReveal();
      }
    };

    scheduleBootTimer(() => {
      if (bootTransitionTokenRef.current !== token) return;
      setBootTransition((cur) =>
        cur && cur.phase === 'closing' ? { ...cur, phase: 'loading' } : cur
      );
    }, 280);

    scheduleBootTimer(() => {
      minElapsed = true;
      tryProceed();
    }, prefersReduced ? 120 : 1150);

    scheduleBootTimer(() => {
      loaded = true;
      minElapsed = true;
      swapAndReveal();
    }, 5000);

    const loadTasks: Promise<void>[] = [
      preloadImageAssets(urlsToPreload, (ratio) => {
        if (bootTransitionTokenRef.current !== token) return;
        setBootTransition((cur) =>
          cur ? { ...cur, progress: Math.max(cur.progress, 0.1 + ratio * 0.88) } : cur
        );
      })
    ];
    if (mode === 'continue') {
      loadTasks.push(preloadZone(zoneId));
    }

    void Promise.all(loadTasks).then(() => {
      loaded = true;
      tryProceed();
    });
  };

  useEffect(() => {
    return () => {
      clearBattleTransitionTimers();
      zoneTransitionTokenRef.current += 1;
      clearZoneTransitionTimers();
      zoneTransitionRef.current = false;
      bootTransitionTokenRef.current += 1;
      clearBootTimers();
      bootTransitionActiveRef.current = false;
    };
  }, []);

  // Preload current zone + nearest adjacent rooms into LRU cache on idle (never all maps at once)
  useEffect(() => {
    void preloadZone(zoneId);
    const cancel = preloadAdjacentZones(zoneId);
    return () => cancel();
  }, [zoneId]);

  const hasShinyCharm = (inventory.kaparos_sorsjegy || 0) > 0;

  // Global keyboard shortcuts for the single Phone menu (P / B / I / Tab to toggle, Esc to close)
  useEffect(() => {
    if (screenMode !== 'game' || activeBattle || battleTransition || zoneTransition || pendingAmbush) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (
        e.key === 'p' ||
        e.key === 'P' ||
        e.key === 'b' ||
        e.key === 'B' ||
        e.key === 'i' ||
        e.key === 'I' ||
        e.key === 'Tab'
      ) {
        e.preventDefault();
        soundFx.playSelect();
        setBagOpen((v) => !v);
      } else if (e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        soundFx.playSelect();
        setBagOpen(false);
        if (activeTab === 'bag') {
          closeLootViewAndCommit();
        } else {
          openInventoryWithNearbyGround();
        }
      } else if (e.key === 'Escape' && bagOpen) {
        e.preventDefault();
        soundFx.playSelect();
        setBagOpen(false);
      } else if (e.key === 'Escape' && activeTab === 'bag') {
        e.preventDefault();
        soundFx.playSelect();
        closeLootViewAndCommit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screenMode, activeBattle, bagOpen, activeTab, battleTransition, zoneTransition, pendingAmbush, activeLootContainer, droppedPiles, zoneId, playerX, playerY]);

  // Natural in-game clock progression (starts at 03:33; +1 minute every 2.5s while exploring; rolls gameDay at midnight)
  useEffect(() => {
    if (screenMode !== 'game' || timePaused || activeBattle) return;
    const timer = window.setInterval(() => {
      setGameMinutes((prev) => {
        if (prev + 1 >= MINUTES_PER_DAY) {
          setGameDay((d) => d + 1);
          return 0;
        }
        return prev + 1;
      });
    }, 2500);
    return () => window.clearInterval(timer);
  }, [screenMode, timePaused, activeBattle]);

  // Background off-screen NPC simulation: litterers and scavengers stay active in non-visible zones
  const liveZoneRef = useRef<ZoneId>(zoneId);
  const liveTimeBucketRef = useRef(getTimeBucket(gameMinutes));
  const liveEventIdRef = useRef(dailyEvent.id);
  const droppedPilesRef = useRef<DroppedGroundPile[]>(droppedPiles);
  const lastSimAbsMinRef = useRef<number>(gameDay * MINUTES_PER_DAY + gameMinutes);
  liveZoneRef.current = zoneId;
  liveTimeBucketRef.current = getTimeBucket(gameMinutes);
  liveEventIdRef.current = dailyEvent.id;
  droppedPilesRef.current = droppedPiles;

  useEffect(() => {
    if (screenMode !== 'game' || activeBattle) return;
    const timer = window.setInterval(() => {
      const res = simulateOffscreenZonesTick(
        droppedPilesRef.current,
        liveZoneRef.current,
        liveTimeBucketRef.current,
        liveEventIdRef.current,
        0.72
      );
      if (res.nextPiles !== droppedPilesRef.current) {
        setDroppedPiles(res.nextPiles);
      }
      if (res.playerPileTaken) {
        const zName = ZONES[res.playerPileTaken.zoneId]?.name ?? 'egyik terület';
        setStatusBanner(
          `Egy guberáló (${zName}) felszedett ${res.playerPileTaken.count} tárgyat a lerakott kupacodból.`
        );
      }
    }, 10000);
    return () => window.clearInterval(timer);
  }, [screenMode, activeBattle]);

  // Catch up off-screen NPC activity whenever the player skips time or advances to the next day
  useEffect(() => {
    const absMin = gameDay * MINUTES_PER_DAY + gameMinutes;
    const delta = absMin - lastSimAbsMinRef.current;
    lastSimAbsMinRef.current = absMin;
    if (screenMode !== 'game' || delta < 15) return;
    const steps = Math.min(8, Math.max(1, Math.floor(delta / 25)));
    const bucket = getTimeBucket(gameMinutes);
    const evId = getDailyDistrictEvent(gameDay).id;
    setDroppedPiles((prev) => {
      let list = prev;
      for (let s = 0; s < steps; s++) {
        list = simulateOffscreenZonesTick(list, liveZoneRef.current, bucket, evId, 0.85).nextPiles;
      }
      return list;
    });
  }, [screenMode, gameDay, gameMinutes]);

  // Debounced auto-save so walking/clock ticks never stall the main thread with sync JSON.stringify + localStorage writes
  const pendingSaveRef = useRef<SavedGameData | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const gameMinutesRef = useRef<number>(gameMinutes);
  gameMinutesRef.current = gameMinutes;

  const flushSaveNow = () => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const pending = pendingSaveRef.current;
    if (!pending) return;
    pendingSaveRef.current = null;
    pending.gameMinutes = gameMinutesRef.current;
    try {
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(pending));
    } catch {
      // Ignore storage quota issues
    }
  };

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushSaveNow();
    };
    const onUnload = () => flushSaveNow();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('beforeunload', onUnload);
      flushSaveNow();
    };
  }, []);

  // Keep a calm 20s background snapshot for pure clock progression without stalling every 2.5s tick
  useEffect(() => {
    if (screenMode !== 'game' || party.length === 0) return;
    const id = window.setInterval(() => {
      if (pendingSaveRef.current) flushSaveNow();
    }, 20000);
    return () => window.clearInterval(id);
  }, [screenMode, party.length]);

  useEffect(() => {
    if (party.length === 0) return;
    pendingSaveRef.current = {
      started: true,
      zoneId,
      playerX,
      playerY,
      forint,
      party,
      storage,
      inventory,
      csovidex,
      defeatedTrainers,
      claimedGifts,
      caughtCryptidShrines,
      stepsSinceRepont,
      repontBag,
      repontHistory,
      repontDonatedTotal,
      playerAppearance,
      playerBackstory,
      lastCheckpoint,
      elevatorFloor,
      gameMinutes: gameMinutesRef.current,
      gameDay,
      knockedOutBeggars,
      season,
      pigeonEventDone,
      demoEndNoticeSeen,
      clearedEncounters,
      encounterStreak,
      smsThreads,
      callLog,
      hrTerminationSmsSent,
      tetrisInventory: inventoryState,
      droppedPiles,
      questProgress
    };
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(flushSaveNow, 800);
  }, [
    zoneId,
    playerX,
    playerY,
    forint,
    party,
    storage,
    inventory,
    inventoryState,
    droppedPiles,
    csovidex,
    defeatedTrainers,
    claimedGifts,
    caughtCryptidShrines,
    stepsSinceRepont,
    repontBag,
    repontHistory,
    repontDonatedTotal,
    playerAppearance,
    playerBackstory,
    lastCheckpoint,
    elevatorFloor,
    gameDay,
    knockedOutBeggars,
    season,
    pigeonEventDone,
    demoEndNoticeSeen,
    clearedEncounters,
    encounterStreak,
    smsThreads,
    callLog,
    hrTerminationSmsSent,
    questProgress
  ]);

  // Automatically deliver the satirical HR termination SMS on Day 1 at 08:00 AM
  useEffect(() => {
    if (screenMode !== 'game' || activeBattle || hrTerminationSmsSent) return;
    if (gameDay < 1 || (gameDay === 1 && gameMinutes < 8 * 60)) return;

    const timeText = formatGameClock(gameMinutes);
    const hrThread = createHrTerminationThread(
      playerAppearance.name,
      playerBackstory,
      gameDay,
      timeText
    );
    setHrTerminationSmsSent(true);
    setSmsThreads((prev) =>
      prev.some((t) => t.id === hrThread.id) ? prev : [hrThread, ...prev]
    );
    soundFx.playSmsReceive();
    setSmsToast({
      threadId: hrThread.id,
      sender: hrThread.senderName,
      preview: hrThread.messages[0].text.replace(/\n+/g, ' '),
      timeText
    });
  }, [
    screenMode,
    activeBattle,
    hrTerminationSmsSent,
    gameDay,
    gameMinutes,
    playerAppearance.name,
    playerBackstory
  ]);

  // Evaluate campaign quests dynamically from live game state
  const totalCaughtForQuests = useMemo(
    () => CREATURE_LIST.filter((c) => csovidex[c.id]?.caught).length,
    [csovidex]
  );

  const evaluatedQuests = useMemo(
    () =>
      evaluateAllQuests({
        questProgress,
        defeatedTrainers,
        claimedGifts,
        caughtCryptidShrines,
        smsThreads,
        zoneId,
        partyCount: party.length,
        totalCaught: totalCaughtForQuests
      }),
    [
      questProgress,
      defeatedTrainers,
      claimedGifts,
      caughtCryptidShrines,
      smsThreads,
      zoneId,
      party.length,
      totalCaughtForQuests
    ]
  );

  const dossierClues = useMemo(
    () => getUnlockedDossierClues(evaluatedQuests),
    [evaluatedQuests]
  );

  const effectiveTrackedQuestId = useMemo(
    () => pickDefaultTrackedQuestId(evaluatedQuests, questProgress.trackedQuestId),
    [evaluatedQuests, questProgress.trackedQuestId]
  );

  const trackedQuest = useMemo(
    () => evaluatedQuests.find((q) => q.def.id === effectiveTrackedQuestId) || null,
    [evaluatedQuests, effectiveTrackedQuestId]
  );

  const foundWhistleNote = Boolean(
    evaluatedQuests.find((q) => q.def.id === 'q3_lobby_whistle')?.isComplete
  );
  const act1Complete = Boolean(
    evaluatedQuests.find((q) => q.def.id === 'q7_playground_gate')?.isComplete
  );

  // Track visited zones automatically while playing
  useEffect(() => {
    if (screenMode !== 'game') return;
    setQuestProgress((prev) =>
      prev.visitedZones[zoneId]
        ? prev
        : { ...prev, visitedZones: { ...prev.visitedZones, [zoneId]: true } }
    );
  }, [screenMode, zoneId]);

  // Backward compatibility: ensure saves that already picked up the lobby note
  // or Trafik pawn receipt actually possess the physical evidence key items.
  const backfilledKeyItemsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (screenMode !== 'game') return;
    const hasItemOrPending = (itemId: string) =>
      (inventory[itemId] || 0) > 0 ||
      inventoryState.pendingLoot.some((p) => p.itemId === itemId) ||
      backfilledKeyItemsRef.current.has(itemId);
    const needsCoaster =
      Boolean(questProgress.talkedNpcs.panel_clue_note || claimedGifts.gift_panel_clue) &&
      !hasItemOrPending(KEY_ITEM_IDS.coaster);
    const needsReceipt =
      Boolean(questProgress.talkedNpcs[QUEST_WITNESS_FLAGS.trafik]) &&
      !hasItemOrPending(KEY_ITEM_IDS.pawnReceipt);
    if (!needsCoaster && !needsReceipt) return;
    if (needsCoaster) backfilledKeyItemsRef.current.add(KEY_ITEM_IDS.coaster);
    if (needsReceipt) backfilledKeyItemsRef.current.add(KEY_ITEM_IDS.pawnReceipt);
    setInventoryState((prev) => {
      let next = prev;
      if (needsCoaster) next = addItemToInventoryState(next, KEY_ITEM_IDS.coaster, 1).next;
      if (needsReceipt) next = addItemToInventoryState(next, KEY_ITEM_IDS.pawnReceipt, 1).next;
      return next;
    });
  }, [
    screenMode,
    questProgress.talkedNpcs,
    claimedGifts.gift_panel_clue,
    inventory,
    inventoryState.pendingLoot
  ]);

  // Notify player cleanly when a campaign quest becomes complete (ready to claim)
  const initialQuestSeededRef = useRef<boolean>(false);
  useEffect(() => {
    if (screenMode !== 'game') return;
    if (!initialQuestSeededRef.current) {
      initialQuestSeededRef.current = true;
      evaluatedQuests.forEach((q) => {
        if (q.isComplete) notifiedCompletedQuestsRef.current.add(q.def.id);
      });
      return;
    }
    for (const q of evaluatedQuests) {
      if (q.isComplete && !notifiedCompletedQuestsRef.current.has(q.def.id)) {
        notifiedCompletedQuestsRef.current.add(q.def.id);
        setStatusBanner(q.def.completionToast);
        soundFx.playSelect();
      }
    }
  }, [screenMode, evaluatedQuests]);

  // Story SMS Beat 1: Bözsi néni (Landlord) after stepping out into the courtyard
  useEffect(() => {
    if (screenMode !== 'game' || activeBattle || questProgress.landlordSmsSent) return;
    if (!questProgress.visitedZones.panel_courtyard) return;
    const timeText = formatGameClock(gameMinutes);
    const thread = createLandlordSmsThread(playerAppearance.name, gameDay, timeText);
    setQuestProgress((prev) => ({ ...prev, landlordSmsSent: true }));
    setSmsThreads((prev) => (prev.some((t) => t.id === thread.id) ? prev : [thread, ...prev]));
    soundFx.playSmsReceive();
    setSmsToast((cur) =>
      cur || {
        threadId: thread.id,
        sender: thread.senderName,
        preview: thread.messages[0].text.replace(/\n+/g, ' '),
        timeText
      }
    );
  }, [
    screenMode,
    activeBattle,
    questProgress.landlordSmsSent,
    questProgress.visitedZones.panel_courtyard,
    gameDay,
    gameMinutes,
    playerAppearance.name
  ]);

  // Story SMS Beat 2: Rival sends neighborhood witness leads after reading the whistle note
  useEffect(() => {
    if (screenMode !== 'game' || activeBattle || questProgress.rivalLeadsSmsSent) return;
    if (!foundWhistleNote) return;
    const timeText = formatGameClock(gameMinutes);
    const thread = createRivalLeadsSmsThread(playerBackstory, gameDay, timeText);
    setQuestProgress((prev) => ({ ...prev, rivalLeadsSmsSent: true }));
    setSmsThreads((prev) => (prev.some((t) => t.id === thread.id) ? prev : [thread, ...prev]));
    soundFx.playSmsReceive();
    setSmsToast({
      threadId: thread.id,
      sender: thread.senderName,
      preview: thread.messages[0].text.replace(/\n+/g, ' '),
      timeText
    });
  }, [
    screenMode,
    activeBattle,
    questProgress.rivalLeadsSmsSent,
    foundWhistleNote,
    gameDay,
    gameMinutes,
    playerBackstory
  ]);

  // Story SMS Beat 3: Rival cliffhanger SMS after completing Act I
  useEffect(() => {
    if (screenMode !== 'game' || activeBattle || questProgress.rivalCliffhangerSmsSent) return;
    if (!act1Complete) return;
    const timeText = formatGameClock(gameMinutes);
    const thread = createRivalCliffhangerSmsThread(playerBackstory, gameDay, timeText);
    setQuestProgress((prev) => ({
      ...prev,
      rivalCliffhangerSmsSent: true,
      act1CompleteNotified: true
    }));
    setSmsThreads((prev) => (prev.some((t) => t.id === thread.id) ? prev : [thread, ...prev]));
    soundFx.playSmsReceive();
    setSmsToast({
      threadId: thread.id,
      sender: thread.senderName,
      preview: thread.messages[0].text.replace(/\n+/g, ' '),
      timeText
    });
  }, [
    screenMode,
    activeBattle,
    questProgress.rivalCliffhangerSmsSent,
    act1Complete,
    gameDay,
    gameMinutes,
    playerBackstory
  ]);

  const handleTrackQuest = (questId: string) => {
    setQuestProgress((prev) => ({ ...prev, trackedQuestId: questId }));
  };

  const handleMarkSmsThreadRead = (threadId: string) => {
    setSmsThreads((prev) =>
      prev.map((t) => (t.id === threadId && t.unread ? { ...t, unread: false } : t))
    );
    setSmsToast((prev) => (prev && prev.threadId === threadId ? null : prev));
  };

  const handleSendSmsReply = (threadId: string, option: PhoneSmsReplyOption) => {
    const timeText = formatGameClock(gameMinutes);
    setSmsThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        const safeCompany =
          playerBackstory.workplaceName?.trim() || DEFAULT_PLAYER_BACKSTORY.workplaceName;
        return {
          ...t,
          unread: false,
          replyOptions: [],
          blocked: option.blocksContact ? true : t.blocked,
          closedNotice: option.blocksContact
            ? `A(z) ${safeCompany} HR számát letiltottad — részedről vége a kapcsolattartásnak.`
            : t.closedNotice,
          messages: [
            ...t.messages,
            {
              id: `reply_${Date.now()}`,
              from: 'me',
              day: gameDay,
              timeText,
              text: option.text
            }
          ]
        };
      })
    );
    setSmsToast((prev) => (prev && prev.threadId === threadId ? null : prev));
    if (option.blocksContact) {
      setStatusBanner('Válaszoltál a HR-nek és letiltottad a számukat.');
    }
  };

  const handleRecordCall = (entry: PhoneCallLogEntry) => {
    setCallLog((prev) => [entry, ...prev].slice(0, 30));
  };

  const markDexSeen = (speciesId: string, isShiny: boolean) => {
    setCsovidex((prev) => {
      const curr = prev[speciesId] || {
        seen: false,
        caught: false,
        shinySeen: false,
        shinyCaught: false,
        countCaught: 0
      };
      return {
        ...prev,
        [speciesId]: {
          ...curr,
          seen: true,
          shinySeen: curr.shinySeen || isShiny
        }
      };
    });
  };

  const markDexCaught = (
    speciesId: string,
    isShiny: boolean,
    tcgRarity?: TcgRarityId,
    isReverseHolo?: boolean
  ) => {
    const resolvedRarity: TcgRarityId =
      tcgRarity || (CREATURES[speciesId]?.isLegendary ? 'rare' : 'common');
    setCsovidex((prev) => {
      const curr = prev[speciesId] || {
        seen: true,
        caught: false,
        shinySeen: isShiny,
        shinyCaught: false,
        countCaught: 0,
        raritiesCaught: {}
      };
      const nextRarities: Partial<Record<TcgRarityId, number>> = {
        ...(curr.raritiesCaught || {})
      };
      nextRarities[resolvedRarity] = (nextRarities[resolvedRarity] || 0) + 1;
      return {
        ...prev,
        [speciesId]: {
          seen: true,
          caught: true,
          shinySeen: curr.shinySeen || isShiny,
          shinyCaught: curr.shinyCaught || isShiny,
          countCaught: curr.countCaught + 1,
          raritiesCaught: nextRarities,
          reverseHoloCaught: Boolean(curr.reverseHoloCaught || isReverseHolo),
          highestRarity: pickHigherRarity(curr.highestRarity, resolvedRarity)
        }
      };
    });
  };

  const resetAllGameState = () => {
    try {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }

    clearZoneTransitionTimers();
    if (transitionSwapTimerRef.current !== null) {
      window.clearTimeout(transitionSwapTimerRef.current);
      transitionSwapTimerRef.current = null;
    }
    if (transitionEndTimerRef.current !== null) {
      window.clearTimeout(transitionEndTimerRef.current);
      transitionEndTimerRef.current = null;
    }
    zoneTransitionRef.current = false;
    zoneTransitionTokenRef.current += 1;
    pendingAmbushBattleRef.current = null;
    activeBeggarRef.current = null;
    ambushCooldownRef.current = null;

    setActiveTab('map');
    setBagOpen(false);
    setShowLegend(false);
    setShowMirrorEditor(false);
    setGameMinutes(START_GAME_MINUTES);
    setGameDay(1);
    setKnockedOutBeggars({});
    setSeason(DEFAULT_SEASON);
    setTimePaused(false);
    setZoneId('panel');
    setPlayerX(2);
    setPlayerY(8);
    setLastCheckpoint(DEFAULT_BEDROOM_CHECKPOINT);
    setForint(1400);
    setParty([]);
    setStorage([]);
    setInventoryState(buildInitialInventoryState(DEFAULT_INVENTORY, DEFAULT_REPONT_BAG));
    setCsovidex({});
    setDefeatedTrainers({});
    setClaimedGifts({});
    setCaughtCryptidShrines({});
    setStepsSinceRepont(10);
    setPlayerAppearance({ ...DEFAULT_PLAYER_APPEARANCE });
    setPlayerBackstory({ ...DEFAULT_PLAYER_BACKSTORY });
    setElevatorFloor('panel_lift');
    setPendingPistaExit(false);
    setPigeonEventDone(false);
    setDemoEndNoticeSeen(false);
    setPigeonIntroPending(false);
    setSmsThreads([]);
    setCallLog([]);
    setHrTerminationSmsSent(false);
    setQuestProgress({
      ...DEFAULT_QUEST_PROGRESS,
      claimedQuestIds: {},
      talkedNpcs: {},
      visitedZones: { bathroom: true }
    });
    notifiedCompletedQuestsRef.current.clear();
    initialQuestSeededRef.current = false;
    setPhoneInitialScreen(undefined);
    setPhoneInitialThreadId(null);
    setSmsToast(null);
    setActiveDialogue(null);
    setActiveBattle(null);
    setActiveShrineId(null);
    setPendingAmbush(null);
    setPendingBeggarResolution(null);
    setBattleTransition(null);
    setZoneTransition(null);
    setStatusBanner(
      'Sétálj a bokros aluljáró-mezőkre vad Csövimonokért, vagy beszélj Professzor Tibi bácsival!'
    );
  };

  const handleStartNewGame = (
    starterId: string,
    appearance?: PlayerAppearance,
    backstory?: PlayerBackstory
  ) => {
    resetAllGameState();

    const chosenAppearance = appearance
      ? { ...appearance }
      : { ...DEFAULT_PLAYER_APPEARANCE };
    const chosenBackstory = backstory
      ? { ...backstory }
      : { ...DEFAULT_PLAYER_BACKSTORY };
    setPlayerAppearance(chosenAppearance);
    setPlayerBackstory(chosenBackstory);

    const starter = createCreatureInstance(starterId, 5, {
      caughtWithItemId: 'apropenz',
      caughtZone: 'Panelház Fürdőszoba'
    });
    const starterRarity = getEffectiveTcgRarity(starter, CREATURES[starterId]);
    const initialDex: Record<string, CsovidexRecord> = {
      [starterId]: {
        seen: true,
        caught: true,
        shinySeen: starter.isShiny,
        shinyCaught: starter.isShiny,
        countCaught: 1,
        raritiesCaught: { [starterRarity]: 1 },
        reverseHoloCaught: Boolean(starter.isReverseHolo),
        highestRarity: starterRarity
      }
    };

    // Give player free control right inside the bathroom after recruiting their starter!
    setZoneId('bathroom');
    setPlayerX(4);
    setPlayerY(9);
    setParty([starter]);
    setCsovidex(initialDex);
    setScreenMode('game');
    const rarityLabel = formatRarityAnnouncement(starterRarity, starter.isReverseHolo);
    setStatusBanner(
      starter.isShiny
        ? `SZERENCSÉS KEZDÉS! ${CREATURES[starterId].name} ★ SHINY (${rarityLabel}) csatlakozott! Szabadon mozoghatsz — indulj jobbra vissza a szobádba!`
        : `${CREATURES[starterId].name} (${rarityLabel}) csatlakozott hozzád! Szabadon nézz körül a fürdőben, vagy lépj ki jobbra a szobádba!`
    );
  };

  const handleResetGame = () => {
    resetAllGameState();
    setScreenMode('title');
  };

  const pickAmbushDemand = (
    theme: ZoneId | string
  ): {
    quote: string;
    eventText: string;
    demandLabel: string;
    demandItemId?: string;
    demandForint?: number;
    fallbackForint?: number;
    giveSuccessText: string;
  } => {
    const panelDemands = [
      {
        quote: '„Egy szál cigid nincs, tesó?! Ne nézz félre, add ide, vagy baj lesz!”',
        eventText: 'A csuklyás alak eléd ugrott a fal mellől és követelőzik.',
        demandLabel: '1× Házi Töltött Cigi',
        demandItemId: 'toltott_cigi',
        fallbackForint: 250,
        giveSuccessText: 'Elkapta a cigit, mormogott egy „köszi, tesó”-t, és visszahuppant a kartonra!'
      },
      {
        quote: '„Adjál már kétszáz forintot buszjegyre, öreg! Ne csináld a fesztivált!”',
        eventText: 'Erőszakosan az utadba állt a folyosón.',
        demandLabel: '200 Ft apró',
        demandForint: 200,
        giveSuccessText: 'Zsebre vágta a 200 Ft-ot, bólintott egyet és elengedett!'
      },
      {
        quote: '„Háromszáz forint nem vág földhöz! Nyisd a zsebed, vagy lerendezlek!”',
        eventText: 'Fenyegetően közelebb lépett a félhomályban.',
        demandLabel: '300 Ft apró',
        demandForint: 300,
        giveSuccessText: 'Ráhúzta a zsebére a pénzt és visszabújt a fal tövébe.'
      },
      {
        quote: '„Csak egy marék aprót kérek… na, lesz valami, vagy verekedjünk?!”',
        eventText: 'Kinyújtott kézzel, izzó szemmel elállta az utadat.',
        demandLabel: '1× Marék Aprópénz',
        demandItemId: 'apropenz',
        fallbackForint: 200,
        giveSuccessText: 'Megcsörgette az aprót, vigyorgott egyet és békén hagyott!'
      },
      {
        quote: '„Éhes vagyok, tesó! Add ide azt a lángost, különben itt maradsz!”',
        eventText: 'Korgó gyomorral, dühösen felpattant a kartonról.',
        demandLabel: '1× Lángos',
        demandItemId: 'langos',
        fallbackForint: 300,
        giveSuccessText: 'Rávetette magát a lángosra — most egy darabig nem fog zavarni!'
      }
    ];
    const urbanDemands = [
      {
        quote: '„Tesó, adj már 200 Ft-ot a 4-6-osra, különben balhé lesz!”',
        eventText: 'Felpattant a kartonkupacból és elállta a járdát.',
        demandLabel: '200 Ft apró',
        demandForint: 200,
        giveSuccessText: 'Elvette a kétszázast és eltűnt a tömegben!'
      },
      {
        quote: '„Van egy szál cigid, főnök? Ne hazudj, láttam nálad!”',
        eventText: 'Erőszakosan lehúzni próbál egy szál cigivel.',
        demandLabel: '1× Házi Töltött Cigi',
        demandItemId: 'toltott_cigi',
        fallbackForint: 250,
        giveSuccessText: 'Rágyújtott és vigyorogva elengedett!'
      }
    ];
    const industrialDemands = [
      {
        quote: '„Ide a sörösrekesz mellé gyere! Egy kis apró vagy Koccintós kéne!”',
        eventText: 'Kettéállt előtted a raktár mellett.',
        demandLabel: '1× Kőbányai & Koccintós',
        demandItemId: 'koccintos',
        fallbackForint: 300,
        giveSuccessText: 'Belekortyolt és félreállt az utadból!'
      }
    ];
    const pool =
      theme === 'panel'
        ? panelDemands
        : theme === 'urban'
        ? urbanDemands
        : industrialDemands;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const handleAmbushGive = (kind: 'primary' | 'fallback') => {
    if (!pendingAmbush || battleTransition) return;
    if (kind === 'fallback' && pendingAmbush.fallbackForint) {
      if (forint < pendingAmbush.fallbackForint) return;
      setForint((f) => Math.max(0, f - (pendingAmbush.fallbackForint || 0)));
      soundFx.playCoin();
      setStatusBanner(
        `Lefizetted (${pendingAmbush.fallbackForint} Ft) — morogva zsebre vágta és visszaült a kartonra!`
      );
    } else if (pendingAmbush.demandItemId) {
      const id = pendingAmbush.demandItemId;
      if ((inventory[id] || 0) <= 0) return;
      setInventoryState((prev) => removeItemFromInventoryState(prev, id, 1));
      soundFx.playCoin();
      setStatusBanner(pendingAmbush.giveSuccessText);
    } else if (pendingAmbush.demandForint) {
      if (forint < pendingAmbush.demandForint) return;
      setForint((f) => Math.max(0, f - (pendingAmbush.demandForint || 0)));
      soundFx.playCoin();
      setStatusBanner(pendingAmbush.giveSuccessText);
    } else {
      return;
    }

    ambushCooldownRef.current = {
      zoneId,
      x: pendingAmbush.tileX,
      y: pendingAmbush.tileY,
      until: Date.now() + 6000
    };
    clearPendingAmbush();
  };

  const handleAmbushFight = () => {
    if (!pendingAmbush || battleTransition) return;
    const saved = pendingAmbushBattleRef.current;
    pendingAmbushBattleRef.current = null;
    if (!saved) {
      setPendingAmbush(null);
      return;
    }
    activeBeggarRef.current = saved.beggarId
      ? {
          id: saved.beggarId,
          x: saved.beggarX ?? pendingAmbush.tileX,
          y: saved.beggarY ?? pendingAmbush.tileY
        }
      : null;
    startBattleWithTransition(saved.payload, saved.isLegendary, null);
  };

  const triggerWildBattleInZone = (
    targetZoneId: ZoneId,
    ambushTile?: { x: number; y: number; beggarId?: string }
  ) => {
    const z = ZONES[targetZoneId];
    const route = ZONE_ROUTES[targetZoneId];
    const rolled = rollRouteEncounter(targetZoneId);
    if (!rolled) {
      setStatusBanner('Ez a hely biztonságos menedék — itt nem bukkannak fel vad Csövimonok!');
      return;
    }

    const wildMon = createCreatureInstance(rolled.speciesId, rolled.level, {
      hasShinyCharm,
      caughtZone: `${route.routeCode} · ${z.name}`
    });
    const sp = CREATURES[wildMon.speciesId];
    const battlePayload: BattleContext = {
      kind: sp.isLegendary ? 'cryptid' : 'wild',
      enemyTeam: [wildMon],
      enemyIndex: 0,
      canCatch: true,
      canRun: true
    };

    if (ambushTile && z.ambientTheme !== 'steppe' && z.ambientTheme !== 'mystic') {
      clearPendingAmbush();
      const d = pickAmbushDemand(z.ambientTheme);
      soundFx.playAlert();
      soundFx.playShout();
      pendingAmbushBattleRef.current = {
        payload: battlePayload,
        isLegendary: Boolean(sp.isLegendary),
        beggarId: ambushTile.beggarId,
        beggarX: ambushTile.x,
        beggarY: ambushTile.y
      };
      setPendingAmbush({
        tileX: ambushTile.x,
        tileY: ambushTile.y,
        quote: d.quote,
        eventText: d.eventText,
        enemyName: sp.name,
        demandLabel: d.demandLabel,
        demandItemId: d.demandItemId,
        demandForint: d.demandForint,
        fallbackForint: d.fallbackForint,
        ownedItemCount: d.demandItemId ? inventory[d.demandItemId] || 0 : 0,
        currentForint: forint,
        giveSuccessText: d.giveSuccessText,
        startedAt: Date.now()
      });
      return;
    }

    startBattleWithTransition(battlePayload, Boolean(sp.isLegendary), null);
  };

  const handleMovePlayer = (nx: number, ny: number, newZone?: ZoneId) => {
    if (pendingAmbush || battleTransition || zoneTransitionRef.current) return;
    if (newZone) {
      if (newZone === 'blaha') {
        const garageLeadDone = Boolean(
          evaluatedQuests.find((q) => q.def.id === 'q6_garage4_lead')?.isComplete
        );
        const courierDefeated = Boolean(defeatedTrainers['playground_k_courier']);
        if (garageLeadDone && courierDefeated) {
          setQuestProgress((prev) =>
            prev.talkedNpcs[QUEST_WITNESS_FLAGS.blahaGate]
              ? prev
              : {
                  ...prev,
                  talkedNpcs: { ...prev.talkedNpcs, [QUEST_WITNESS_FLAGS.blahaGate]: true }
                }
          );
        }
        const now = Date.now();
        if (now - blahaLockToastAtRef.current > 1500) {
          blahaLockToastAtRef.current = now;
          soundFx.playMysteryWhistle();
          setStatusBanner(
            garageLeadDone && !courierDefeated
              ? 'A „K.” Maszkos Futár elállja a kaput! Előbb győzd le párbajban, mielőtt megvizsgálod a rácsot!'
              : garageLeadDone
              ? 'A Blaha felé vezető lezárt rács mögül halk rézsípszó hallatszik… (I. Felvonás vége — a II. Felvonás hamarosan nyílik!)'
              : 'A Blaha Lujza tér felé vezető kapu zárva van — előbb kövesd a „K.”-s nyomokat a lakótelepen!'
          );
        }
        return;
      }
      if (newZone === 'panel_garage4' && getTimeBucket(gameMinutes) !== 'ejjel') {
        return;
      }
      if (newZone === 'panel_trafik' && getTrafikOpenStatus(gameMinutes) !== 'open') {
        return;
      }
      if (newZone === 'panel_zugkocsma' && getZugkocsmaOpenStatus(gameMinutes) !== 'open') {
        return;
      }
      const enteringRoomFromBath = zoneId === 'bathroom' && newZone === 'room' && !pigeonEventDone;
      const exitingPanelFirstTime =
        PANEL_INDOOR_ZONES.has(zoneId) && !PANEL_INDOOR_ZONES.has(newZone) && !demoEndNoticeSeen;
      transitionToZone(newZone, nx, ny, {
        pigeonIntro: enteringRoomFromBath,
        demoEndNotice: exitingPanelFirstTime,
        statusText: enteringRoomFromBath
          ? 'Visszaértél a szobádba...'
          : exitingPanelFirstTime
          ? 'Ez nagyjából a demo és a tutorial vége — köszi, hogy playtest-elted!'
          : `Megérkeztél ide: ${ZONES[newZone].name}!`
      });
      return;
    }

    setPlayerX(nx);
    setPlayerY(ny);
    setStepsSinceRepont((s) => s + 1);

    if (zoneId === 'panel' || zoneId === 'panel_f3' || zoneId === 'panel_lift') {
      // Panel hallway piles trigger via step-based rummaging inside OverworldMap (not instant step 1).
      return;
    }

    const tile = charToTile(ZONES[zoneId].grid[ny]?.[nx] || '.');
    if (tile === 'ambush') {
      const cd = ambushCooldownRef.current;
      if (cd && cd.zoneId === zoneId && cd.x === nx && cd.y === ny && Date.now() < cd.until) {
        return;
      }
      const chance = 0.35;
      if (Math.random() < chance) {
        triggerWildBattleInZone(zoneId, { x: nx, y: ny });
      } else {
        const theme = ZONES[zoneId].ambientTheme;
        if (theme !== 'urban' && theme !== 'industrial') {
          setStatusBanner('Susog a magas fű a szélben... sétálj tovább egy újabb bokorhoz!');
        }
      }
    }
  };

  const restorePartyFull = () => {
    soundFx.playHeal();
    setParty((prev) =>
      prev.map((c) => ({
        ...c,
        currentHp: c.maxHp,
        moves: c.moves.map((m) => ({
          ...m,
          currentPp: MOVES[m.moveId]?.maxPp ?? 15
        }))
      }))
    );
  };

  const healEntireParty = () => {
    restorePartyFull();
    setStatusBanner(
      `Gyors lángos-szünet! Csapatod 100% HP-ra és PP-re gyógyult. (Aktív checkpoint változatlan: ${lastCheckpoint.label})`
    );
  };

  const handleInteractHealStand = (
    cpZoneId: ZoneId,
    cpX: number,
    cpY: number,
    cpLabel: string
  ) => {
    restorePartyFull();
    setLastCheckpoint({ zoneId: cpZoneId, x: cpX, y: cpY, label: cpLabel });
    setStatusBanner(
      cpZoneId === 'room'
        ? `Jót pihentél a saját ágyadban! Csapatod 100% HP-ra és PP-re épült fel. Aktív checkpoint: ${cpLabel}.`
        : `Csapatod 100% HP-ra és PP-re gyógyult! Új aktív checkpoint: ${cpLabel}.`
    );
  };

  const handlePaidHeal = (npc: MapNpc) => {
    const svc = npc.paidHeal;
    if (!svc) return;
    const needsHeal = party.some(
      (c) =>
        c.currentHp < c.maxHp ||
        c.moves.some((m) => m.currentPp < (MOVES[m.moveId]?.maxPp ?? 15))
    );
    if (!needsHeal) {
      soundFx.playSelect();
      setActiveDialogue({
        speaker: npc.name,
        role: npc.role,
        lines: [
          '„Mindenki fitt, mint a makk! Ne dobd ki a pénzed feleslegesen — akkor gyere, ha megcsapott a város!”'
        ],
        lineIdx: 0
      });
      return;
    }
    if (forint < svc.cost) {
      soundFx.playSelect();
      setActiveDialogue({
        speaker: npc.name,
        role: npc.role,
        lines: [
          `„Hitel nincs, ott van kiírva háromszor is! Gyere vissza, ha összejön ${svc.cost} Ft.”`
        ],
        lineIdx: 0
      });
      return;
    }
    setForint((f) => f - svc.cost);
    restorePartyFull();
    setStatusBanner(
      `${npc.name}: Csapatod 100% HP-ra és PP-re gyógyult! (-${svc.cost} Ft)`
    );
    setActiveDialogue({
      speaker: npc.name,
      role: npc.role,
      lines: [svc.healText],
      lineIdx: 0
    });
  };

  const handleStartWorldEncounterBattle = (enc: ActiveWorldEncounter) => {
    if (!enc.speciesId || !CREATURES[enc.speciesId]) return;
    const z = ZONES[enc.zoneId];
    const lv = enc.level ?? 3;
    const streakBoost = encounterStreak >= 3;
    const wildMon = createCreatureInstance(enc.speciesId, lv, {
      hasShinyCharm: hasShinyCharm || streakBoost,
      caughtZone: z.name
    });
    const sp = CREATURES[wildMon.speciesId];
    activeEncounterKeyRef.current = enc.key;
    startBattleWithTransition(
      {
        kind: sp.isLegendary ? 'cryptid' : 'wild',
        enemyTeam: [wildMon],
        enemyIndex: 0,
        canCatch: true,
        canRun: true
      },
      Boolean(sp.isLegendary || enc.isRare)
    );
  };

  const commitGroundContainer = (container: ActiveLootContainer | null) => {
    if (!container) return;
    if (container.kind === 'ground') {
      setDroppedPiles((prev) => {
        const idx = prev.findIndex((p) => p.id === container.id);
        if (container.items.length === 0) {
          return idx >= 0 ? prev.filter((p) => p.id !== container.id) : prev;
        }
        const nextList = [...prev];
        if (idx >= 0) {
          nextList[idx] = {
            ...nextList[idx],
            cols: container.cols,
            rows: container.rows,
            items: container.items
          };
        } else {
          nextList.push({
            id: container.id,
            zoneId,
            x: playerX,
            y: playerY,
            cols: container.cols,
            rows: container.rows,
            items: container.items,
            createdAt: Date.now(),
            origin: 'player'
          });
        }
        return mergeAdjacentDroppedPiles(nextList);
      });
      return;
    }

    // If the player dropped their own items while inspecting a non-ground container, persist them as a ground pile at their feet.
    const droppedByPlayer = container.items.filter((it) => it.playerDropped);
    if (droppedByPlayer.length > 0) {
      setDroppedPiles((prev) => {
        const items: LootContainerItem[] = [];
        let rows = LOOT_CONTAINER_ROWS;
        for (const it of droppedByPlayer) {
          let slot = findFreeSlotInLootGrid(LOOT_CONTAINER_COLS, rows, items, it.itemId, it.rotated);
          if (!slot) {
            const d = getItemDims(it.itemId, it.rotated);
            rows += Math.max(d.w, d.h);
            slot = findFreeSlotInLootGrid(LOOT_CONTAINER_COLS, rows, items, it.itemId, false);
          }
          if (!slot) continue;
          items.push({
            ...it,
            uid: nextInvUid('loot'),
            x: slot.x,
            y: slot.y,
            rotated: slot.rotated,
            revealed: true,
            playerDropped: true
          });
        }
        return mergeAdjacentDroppedPiles([
          ...prev,
          {
            id: nextInvUid('ground'),
            zoneId,
            x: playerX,
            y: playerY,
            cols: LOOT_CONTAINER_COLS,
            rows,
            items,
            createdAt: Date.now(),
            origin: 'player'
          }
        ]);
      });
    }
  };

  // Keep open ground container synced immediately with the world pile so emptying deletes it right away
  useEffect(() => {
    if (!activeLootContainer || activeLootContainer.kind !== 'ground') return;
    setDroppedPiles((prev) => {
      const idx = prev.findIndex((p) => p.id === activeLootContainer.id);
      if (activeLootContainer.items.length === 0) {
        return idx >= 0 ? prev.filter((p) => p.id !== activeLootContainer.id) : prev;
      }
      if (idx >= 0) {
        const cur = prev[idx];
        if (
          cur.items === activeLootContainer.items &&
          cur.rows === activeLootContainer.rows &&
          cur.cols === activeLootContainer.cols
        ) {
          return prev;
        }
        const copy = [...prev];
        copy[idx] = {
          ...cur,
          cols: activeLootContainer.cols,
          rows: activeLootContainer.rows,
          items: activeLootContainer.items
        };
        return copy;
      }
      return [
        ...prev,
        {
          id: activeLootContainer.id,
          zoneId,
          x: playerX,
          y: playerY,
          cols: activeLootContainer.cols,
          rows: activeLootContainer.rows,
          items: activeLootContainer.items,
          createdAt: Date.now()
        }
      ];
    });
  }, [activeLootContainer, zoneId, playerX, playerY]);

  const openInventoryWithNearbyGround = () => {
    const nearby = droppedPiles.find(
      (p) => p.zoneId === zoneId && p.items.length > 0 && Math.hypot(p.x - playerX, p.y - playerY) < 1.45
    );
    if (nearby) {
      setActiveLootContainer({
        id: nearby.id,
        title: 'Föld',
        subtitle: nearby.origin === 'npc' ? 'Eldobott szemétkupac' : 'Korábban letett kupac',
        kind: 'ground',
        cols: nearby.cols,
        rows: nearby.rows,
        items: nearby.items
      });
    } else {
      setActiveLootContainer(null);
    }
    setActiveTab('bag');
  };

  const handleOpenDroppedPile = (pile: DroppedGroundPile) => {
    soundFx.playBagRustle(0.45);
    setBagOpen(false);
    setActiveLootContainer({
      id: pile.id,
      title: 'Föld',
      subtitle: pile.origin === 'npc' ? 'Eldobott szemétkupac' : 'Korábban letett kupac',
      kind: 'ground',
      cols: pile.cols,
      rows: pile.rows,
      items: pile.items
    });
    setActiveTab('bag');
  };

  const handleNpcDropLoot = (x: number, y: number, entries: LootContainerEntryInput[]) => {
    if (entries.length === 0) return;
    const lootTemplate = createLootContainer({
      title: 'Föld',
      kind: 'ground',
      entries,
      startRevealed: false
    });
    if (lootTemplate.items.length === 0) return;

    setDroppedPiles((prev) =>
      mergeAdjacentDroppedPiles([
        ...prev,
        {
          id: lootTemplate.id,
          zoneId,
          x: Math.round(x * 100) / 100,
          y: Math.round(y * 100) / 100,
          cols: lootTemplate.cols,
          rows: lootTemplate.rows,
          items: lootTemplate.items,
          createdAt: Date.now(),
          origin: 'npc'
        }
      ])
    );
  };

  const handleNpcScavengePile = (pileId: string, maxItems: number): number => {
    const existing = droppedPiles.find((p) => p.id === pileId);
    if (!existing || existing.items.length === 0) return 0;
    const take = Math.max(1, Math.min(maxItems, existing.items.length));
    setDroppedPiles((prev) => {
      const idx = prev.findIndex((p) => p.id === pileId);
      if (idx < 0) return prev;
      const target = prev[idx];
      if (target.items.length === 0) return prev.filter((p) => p.id !== pileId);
      const actualTake = Math.max(1, Math.min(maxItems, target.items.length));
      const remaining = target.items.slice(0, target.items.length - actualTake);
      if (remaining.length === 0) {
        return prev.filter((p) => p.id !== pileId);
      }
      const copy = [...prev];
      copy[idx] = { ...target, items: remaining };
      return copy;
    });
    if (existing.origin !== 'npc') {
      setStatusBanner(
        `Egy guberáló felszedett ${take} tárgyat az egyik lerakott kupacodból!`
      );
    }
    return take;
  };

  const closeLootViewAndCommit = () => {
    if (activeLootContainer) {
      commitGroundContainer(activeLootContainer);
      if (activeLootContainer.kind === 'ground' && activeLootContainer.items.length > 0) {
        setStatusBanner(`A földön maradt ${activeLootContainer.items.length} tárgy a kupacban.`);
      } else if (activeLootContainer.kind !== 'ground' && activeLootContainer.items.length > 0) {
        const droppedCount = activeLootContainer.items.filter((it) => it.playerDropped).length;
        if (droppedCount > 0) {
          setStatusBanner(`Kidobtál ${droppedCount} tárgyat a földre.`);
        } else {
          setStatusBanner(`Otthagytál ${activeLootContainer.items.length} tárgyat (${activeLootContainer.title}).`);
        }
      }
    }
    setActiveLootContainer(null);
    setActiveTab('map');
  };

  const openLootContainer = (params: {
    title: string;
    subtitle?: string;
    kind: LootContainerKind;
    entries: LootContainerEntryInput[];
    sourceKey?: string;
  }) => {
    const container = createLootContainer({
      title: params.title,
      subtitle: params.subtitle,
      kind: params.kind,
      entries: params.entries,
      sourceKey: params.sourceKey
    });
    setActiveLootContainer(container);
    setBagOpen(false);
    setActiveTab('bag');
    soundFx.playBagRustle(0.5);
  };

  const handleCloseLootView = () => {
    soundFx.playSelect();
    closeLootViewAndCommit();
  };

  const handleClaimWorldEncounterReward = (
    enc: ActiveWorldEncounter,
    payCost = 0,
    customMessage?: string
  ) => {
    if (payCost > 0) {
      if (forint < payCost) {
        soundFx.playSelect();
        setStatusBanner(`Nincs elég forintod (${payCost} Ft kellene)!`);
        return false;
      }
      setForint((f) => f - payCost);
      const rewardItemId = enc.giftItemId;
      const rewardItemCount = enc.giftItemCount ?? 1;
      if (rewardItemId && ITEMS[rewardItemId]) {
        setInventoryState((prev) => addItemToInventoryState(prev, rewardItemId, rewardItemCount).next);
      }
      setClearedEncounters((prev) => ({ ...prev, [enc.key]: true }));
      soundFx.playCoin();
      if (customMessage) setStatusBanner(customMessage);
      return true;
    }

    // Free world loot (bottles, mystery_bag) opens a Tarkov-style container with ? unexamined items!
    setClearedEncounters((prev) => ({ ...prev, [enc.key]: true }));
    const entries: LootContainerEntryInput[] = [];
    let containerKind: LootContainerKind = 'ground';

    if (enc.kind === 'bottles') {
      const approxCount = Math.max(2, Math.min(6, Math.round((enc.forintReward || 150) / 50)));
      for (let i = 0; i < approxCount; i++) {
        const r = Math.random();
        entries.push({
          itemId: r < 0.55 ? 'bottle_pet' : r < 0.85 ? 'bottle_alu' : 'bottle_glass',
          qty: 1
        });
      }
      containerKind = 'trash';
    } else if (enc.kind === 'mystery_bag') {
      if (enc.itemId && ITEMS[enc.itemId]) {
        entries.push({ itemId: enc.itemId, qty: enc.itemCount ?? 1 });
      }
      if (enc.forintReward && enc.forintReward > 0) {
        entries.push({ itemId: 'cash_forint', qty: 1, cashAmount: enc.forintReward });
      }
      containerKind = 'bag';
    }

    if (entries.length > 0) {
      openLootContainer({
        title: enc.propTitle || (enc.kind === 'mystery_bag' ? 'Elhagyott szatyor' : 'Föld / Palackok'),
        subtitle: enc.propHint,
        kind: containerKind,
        entries,
        sourceKey: enc.key
      });
      return true;
    }

    if (customMessage) setStatusBanner(customMessage);
    return true;
  };

  const handleInteractPanelSpot = (spot: DailyPanelBeggar) => {
    const now = Date.now();
    if (
      spot.isKnockedOut ||
      (panelSpotCooldowns[spot.clearKey] ?? 0) > now ||
      pendingAmbush ||
      battleTransition ||
      zoneTransitionRef.current
    ) {
      return;
    }
    const cd = ambushCooldownRef.current;
    if (cd && cd.zoneId === zoneId && cd.x === spot.x && cd.y === spot.y && now < cd.until) {
      return;
    }
    // Exhaust this pile for 1 minute while player searches it, and re-roll its next contents!
    setPanelSpotCooldowns((prev) => ({
      ...prev,
      [spot.clearKey]: now + PANEL_SPOT_COOLDOWN_MS
    }));
    setPanelSpotRollSeeds((prev) => ({
      ...prev,
      [spot.clearKey]: Math.floor(Math.random() * 1_000_000_000) + 1
    }));
    if (spot.outcome === 'bottles') {
      const loot = rollBottleLoot();
      const entries: LootContainerEntryInput[] = [];
      for (let i = 0; i < loot.pet; i++) entries.push({ itemId: 'bottle_pet', qty: 1 });
      for (let i = 0; i < loot.alu; i++) entries.push({ itemId: 'bottle_alu', qty: 1 });
      for (let i = 0; i < loot.glass; i++) entries.push({ itemId: 'bottle_glass', qty: 1 });
      if (spot.bonusItemId && ITEMS[spot.bonusItemId]) {
        entries.push({ itemId: spot.bonusItemId, qty: 1 });
      }
      const kind: LootContainerKind =
        spot.propType === 'trash_bags'
          ? 'trash'
          : spot.propType === 'cardboard_box' || spot.propType === 'box_stack'
          ? 'crate'
          : spot.propType === 'bottle_bag'
          ? 'bag'
          : 'ground';
      openLootContainer({
        title: spot.title,
        subtitle: 'Vizsgáld át a ? mezőket!',
        kind,
        entries,
        sourceKey: spot.clearKey
      });
      return;
    }
    triggerWildBattleInZone(zoneId, { x: spot.x, y: spot.y, beggarId: spot.id });
  };

  const handleUseRepont = () => {
    setRepontOpen(true);
  };

  const handleCompleteRepontSession = (params: {
    returnedPet: number;
    returnedAlu: number;
    returnedGlass: number;
    payoutForint: number;
    payoutMethod: RepontReceipt['payoutMethod'];
    receipt: RepontReceipt;
    charityRewardItemId?: 'langos' | 'apropenz';
    statusText: string;
  }) => {
    setInventoryState((prev) => {
      let next = removeItemFromInventoryState(prev, 'bottle_pet', params.returnedPet, true);
      next = removeItemFromInventoryState(next, 'bottle_alu', params.returnedAlu, true);
      next = removeItemFromInventoryState(next, 'bottle_glass', params.returnedGlass, true);
      if (params.charityRewardItemId) {
        next = addItemToInventoryState(next, params.charityRewardItemId, 1).next;
      }
      return next;
    });
    if (params.payoutForint > 0) {
      setForint((f) => f + params.payoutForint);
    }
    if (params.payoutMethod === 'charity') {
      setRepontDonatedTotal((v) => v + params.receipt.totalForint);
    }
    setRepontHistory((prev) => [params.receipt, ...prev].slice(0, 30));
    setStepsSinceRepont(0);
    setStatusBanner(params.statusText);
  };

  const handleClaimSecret = (reward: PanelSecretReward) => {
    if (claimedGifts[reward.flagId]) return;
    setClaimedGifts((prev) => ({ ...prev, [reward.flagId]: true }));
    const entries: LootContainerEntryInput[] = [];
    if (reward.itemId && ITEMS[reward.itemId]) {
      entries.push({ itemId: reward.itemId, qty: reward.count ?? 1 });
    }
    if (reward.forint && reward.forint > 0) {
      entries.push({ itemId: 'cash_forint', qty: 1, cashAmount: reward.forint });
    }
    if (entries.length > 0) {
      openLootContainer({
        title: 'Rejtekhely / Föld',
        subtitle: reward.foundText.replace(/^[„"]|[”"]$/g, ''),
        kind: 'secret',
        entries,
        sourceKey: reward.flagId
      });
      return;
    }
    soundFx.playCoin();
    setStatusBanner(`Titkos lelet! ${reward.foundText.replace(/^[„"]|[”"]$/g, '')}`);
  };

  const handleInteractNpc = (npc: MapNpc) => {
    const isDefeated = Boolean(npc.trainerTeam && defeatedTrainers[npc.id]);
    const giftAlreadyClaimed = Boolean(
      npc.givesGiftItem && claimedGifts[npc.givesGiftItem.flagId]
    );

    const { lines, extraFlags, extraItems, extraToast, choices, afterAction } = buildSyncedNpcDialogue(
      npc,
      evaluatedQuests,
      {
        defeated: isDefeated,
        giftAlreadyClaimed,
        zoneAmbientTheme: ZONES[zoneId].ambientTheme,
        inventory
      }
    );

    // Record NPC interaction & any active quest-stage witness flags
    setQuestProgress((prev) => {
      const nextFlags = [npc.id, ...extraFlags];
      if (nextFlags.every((f) => prev.talkedNpcs[f])) return prev;
      const updatedTalked = { ...prev.talkedNpcs };
      for (const f of nextFlags) updatedTalked[f] = true;
      return { ...prev, talkedNpcs: updatedTalked };
    });

    // Handle one-time item gift
    if (npc.givesGiftItem && !giftAlreadyClaimed) {
      const { itemId, count, flagId } = npc.givesGiftItem;
      setClaimedGifts((prev) => ({ ...prev, [flagId]: true }));
      setInventoryState((prev) => addItemToInventoryState(prev, itemId, count).next);
      soundFx.playCoin();
    }

    // Grant any physical evidence key items discovered immediately on inspect
    if (extraItems && extraItems.length > 0) {
      setInventoryState((prev) => {
        let next = prev;
        for (const it of extraItems) {
          next = addItemToInventoryState(next, it.itemId, it.count).next;
        }
        return next;
      });
      soundFx.playCoin();
    }
    if (extraToast) {
      setStatusBanner(extraToast);
    }

    if (npc.spriteVariant === 'clue_note' && npc.id !== 'storage_locked_gate') {
      soundFx.playMysteryWhistle();
    }

    if (isDefeated) {
      setActiveDialogue({
        speaker: npc.name,
        role: npc.role,
        lines,
        lineIdx: 0
      });
      return;
    }

    setActiveDialogue({
      speaker: npc.name,
      role: npc.role,
      lines,
      lineIdx: 0,
      npc,
      choices,
      afterAction
    });
  };

  const handleSelectDialogueChoice = (choice: DialogueChoice) => {
    if (!activeDialogue) return;
    soundFx.playSelect();

    if (choice.grantFlags && choice.grantFlags.length > 0) {
      setQuestProgress((prev) => {
        const updatedTalked = { ...prev.talkedNpcs };
        for (const f of choice.grantFlags!) updatedTalked[f] = true;
        return { ...prev, talkedNpcs: updatedTalked };
      });
    }

    if (choice.grantItems && choice.grantItems.length > 0) {
      setInventoryState((prev) => {
        let next = prev;
        for (const it of choice.grantItems!) {
          next = addItemToInventoryState(next, it.itemId, it.count).next;
        }
        return next;
      });
      soundFx.playCoin();
    }

    if (choice.toastText) {
      setStatusBanner(choice.toastText);
    }

    if (choice.responseLines.length === 0) {
      setActiveDialogue(null);
      if (choice.afterAction === 'shop') setActiveTab('shop');
      if (choice.afterAction === 'pawn') setShowPawnShop(true);
      if (choice.afterAction === 'battle' && activeDialogue.npc && !defeatedTrainers[activeDialogue.npc.id]) {
        const npc = activeDialogue.npc;
        if (!npc.trainerTeam) return;
        const enemyTeam = npc.trainerTeam.map((t) =>
          createCreatureInstance(t.speciesId, t.level, {
            forceShiny: Boolean(t.isShiny),
            tcgRarity: t.tcgRarity,
            isReverseHolo: t.isReverseHolo,
            caughtZone: ZONES[zoneId].name
          })
        );
        startBattleWithTransition(
          {
            kind: 'trainer',
            trainerId: npc.id,
            trainerName: npc.name,
            rewardForint: npc.rewardForint || 900,
            enemyTeam,
            enemyIndex: 0,
            canCatch: false,
            canRun: false
          },
          false,
          null
        );
      }
      return;
    }

    setActiveDialogue({
      speaker: activeDialogue.speaker,
      role: activeDialogue.role,
      lines: choice.responseLines,
      lineIdx: 0,
      npc: activeDialogue.npc,
      afterAction: choice.afterAction
    });
  };

  const handleAdvanceDialogue = () => {
    if (!activeDialogue) return;
    soundFx.playSelect();

    const hasChoicesWaiting =
      activeDialogue.lineIdx === activeDialogue.lines.length - 1 &&
      Boolean(activeDialogue.choices && activeDialogue.choices.length > 0);
    if (hasChoicesWaiting) return;

    if (activeDialogue.lineIdx < activeDialogue.lines.length - 1) {
      setActiveDialogue({
        ...activeDialogue,
        lineIdx: activeDialogue.lineIdx + 1
      });
      return;
    }

    const npc = activeDialogue.npc;
    const explicitAction = activeDialogue.afterAction;
    setActiveDialogue(null);

    if (explicitAction === 'close') return;
    if (explicitAction === 'shop') {
      setActiveTab('shop');
      return;
    }
    if (explicitAction === 'pawn') {
      setShowPawnShop(true);
      return;
    }

    if (!npc) return;

    if ((explicitAction === 'battle' || !explicitAction) && npc.trainerTeam && !defeatedTrainers[npc.id]) {
      const enemyTeam = npc.trainerTeam.map((t) =>
        createCreatureInstance(t.speciesId, t.level, {
          forceShiny: Boolean(t.isShiny),
          tcgRarity: t.tcgRarity,
          isReverseHolo: t.isReverseHolo,
          caughtZone: ZONES[zoneId].name
        })
      );
      startBattleWithTransition(
        {
          kind: 'trainer',
          trainerId: npc.id,
          trainerName: npc.name,
          rewardForint: npc.rewardForint || 900,
          enemyTeam,
          enemyIndex: 0,
          canCatch: false,
          canRun: false
        },
        false,
        null
      );
      return;
    }

    if (npc.cryptidEncounter) {
      const cryptid = createCreatureInstance(
        npc.cryptidEncounter.speciesId,
        npc.cryptidEncounter.level,
        {
          hasShinyCharm,
          caughtZone: ZONES[zoneId].name
        }
      );
      startBattleWithTransition(
        {
          kind: 'cryptid',
          enemyTeam: [cryptid],
          enemyIndex: 0,
          canCatch: true,
          canRun: true
        },
        true,
        npc.id
      );
      return;
    }

    if (npc.opensShop) {
      setActiveTab('shop');
    }
    if (npc.opensPawnShop) {
      setShowPawnShop(true);
    }
  };

  const handleConsumeItem = (itemId: string) => {
    setInventoryState((prev) => removeItemFromInventoryState(prev, itemId, 1));
  };

  const handleCatchCreature = (caught: CreatureInstance) => {
    markDexCaught(caught.speciesId, caught.isShiny, caught.tcgRarity, caught.isReverseHolo);
    if (activeShrineId) {
      setCaughtCryptidShrines((prev) => ({ ...prev, [activeShrineId]: true }));
    }

    if (party.length < 6) {
      setParty((prev) => [...prev, caught]);
    } else {
      setStorage((prev) => [caught, ...prev]);
    }
  };

  const handleBattleEnd = (
    result: 'win' | 'lose' | 'run' | 'caught',
    forintEarned: number
  ) => {
    if (forintEarned > 0) {
      setForint((f) => f + forintEarned);
    }

    if (result === 'win' && activeBattle?.trainerId) {
      const tid = activeBattle.trainerId;
      setDefeatedTrainers((prev) => ({
        ...prev,
        [tid]: true
      }));
      if (tid === 'panel_pista') {
        setElevatorFloor('panel_lift');
        setPendingPistaExit(true);
      } else if (tid === 'pub_tattoo') {
        setQuestProgress((prev) => ({
          ...prev,
          talkedNpcs: { ...prev.talkedNpcs, [QUEST_WITNESS_FLAGS.zugkocsma]: true }
        }));
      } else if (tid === 'trafik_shopkeeper') {
        setQuestProgress((prev) => ({
          ...prev,
          talkedNpcs: { ...prev.talkedNpcs, [QUEST_WITNESS_FLAGS.trafik]: true }
        }));
        if ((inventory[KEY_ITEM_IDS.pawnReceipt] || 0) === 0) {
          setInventoryState((prev) => addItemToInventoryState(prev, KEY_ITEM_IDS.pawnReceipt, 1).next);
        }
      } else if (tid === 'garage4_pawnkeeper') {
        setQuestProgress((prev) => ({
          ...prev,
          talkedNpcs: { ...prev.talkedNpcs, [QUEST_WITNESS_FLAGS.garage4]: true }
        }));
      }
    }

    const encounterKey = activeEncounterKeyRef.current;
    activeEncounterKeyRef.current = null;
    let streakBonusFt = 0;
    if (encounterKey) {
      if (result === 'win' || result === 'caught') {
        setClearedEncounters((prev) => ({ ...prev, [encounterKey]: true }));
        const nextStreak = encounterStreak + 1;
        setEncounterStreak(nextStreak);
        if (nextStreak >= 2 || dailyEvent.id === 'nyugdij_akcio') {
          streakBonusFt = (nextStreak >= 2 ? nextStreak * 25 : 0) + (dailyEvent.id === 'nyugdij_akcio' ? 75 : 0);
          setForint((f) => f + streakBonusFt);
        }
      } else if (result === 'lose' || result === 'run') {
        setEncounterStreak(0);
      }
    }
    const beggarInfo = activeBeggarRef.current;
    activeBeggarRef.current = null;
    const koId = beggarInfo?.id ?? null;
    if ((result === 'win' || result === 'caught') && beggarInfo) {
      setKnockedOutBeggars((prev) => ({
        ...prev,
        [beggarInfo.id]: gameDay
      }));
      setPendingBeggarResolution({
        beggarId: beggarInfo.id,
        outcome: result === 'caught' ? 'befriend' : 'flee',
        tileX: beggarInfo.x,
        tileY: beggarInfo.y,
        startedAt: Date.now()
      });
    }

    if (result === 'lose') {
      const targetCp = ZONES[lastCheckpoint.zoneId]
        ? lastCheckpoint
        : DEFAULT_BEDROOM_CHECKPOINT;
      const loseBanner = `Elfogyott az erőd! Visszakerültél az utolsó checkpointodhoz: ${targetCp.label}. Csapatod felépült.`;
      transitionToZone(targetCp.zoneId, targetCp.x, targetCp.y, {
        statusText: loseBanner,
        skipIfSame: true
      });
      setParty((prev) =>
        prev.map((c) => ({
          ...c,
          currentHp: c.maxHp,
          moves: c.moves.map((m) => ({
            ...m,
            currentPp: MOVES[m.moveId]?.maxPp ?? 15
          }))
        }))
      );
    } else if (result === 'caught') {
      setStatusBanner(
        koId
          ? 'Új Csövimon befogva! Pacsi a haverrel — a helyén holnapig csak a szőnyege marad!'
          : party.length >= 6
          ? 'Új Csövimon befogva! Mivel a 6 fős csapatod tele volt, a Postagalamb Raktárba (PC) került.'
          : 'Új Csövimon csatlakozott az aktív csapatodhoz!'
      );
    } else if (result === 'win') {
      setStatusBanner(
        activeBattle?.trainerId === 'panel_pista'
          ? `Győzelem (+${forintEarned} Ft)! Őrmester Pista kinyitja a liftet és elindul felfelé a lépcsőn...`
          : activeBattle?.trainerId === 'pub_tattoo'
          ? `Győzelem (+${forintEarned} Ft)! Aranyláncos Sanyi bevallotta: a futár a parkolón túli Trafikba sietett!`
          : activeBattle?.trainerId === 'trafik_shopkeeper'
          ? `Győzelem (+${forintEarned} Ft)! Pityu átadta a 4-es garázs zálogcéduláját (Táska › K)!`
          : activeBattle?.trainerId === 'garage4_pawnkeeper'
          ? `Győzelem (+${forintEarned} Ft)! Zacis Gyula elárulta: az utolsó átadás a déli játszótéri kapunál lesz!`
          : activeBattle?.trainerId === 'playground_k_courier'
          ? `Győzelem (+${forintEarned} Ft)! A „K.” Maszkos Futár elmenekült — vizsgáld meg a déli Blaha-kaput!`
          : koId
          ? `Győzelem (+${forintEarned} Ft)! A csöves elrohant a kijárat felé — holnapig csak a szőnyege marad ott!`
          : streakBonusFt > 0 ? `Győzelem (+${forintEarned + streakBonusFt} Ft, széria bónusz!)` : `Győzelem! Zsákmányoltál +${forintEarned} forintot!`
      );
    }

    setActiveBattle(null);
    setActiveShrineId(null);
  };

  const handleSellItemToPawn = (itemId: string, quantity: number, unitPrice: number) => {
    const owned = inventory[itemId] || 0;
    const sellQty = Math.min(owned, quantity);
    if (sellQty <= 0) return;
    const payout = sellQty * unitPrice;
    soundFx.playCoin();
    setInventoryState((prev) => removeItemFromInventoryState(prev, itemId, sellQty));
    setForint((f) => f + payout);
    const label = getPawnItemName(itemId);
    setStatusBanner(`Eladtad a zacisnak: ${sellQty}x ${label} (+${payout.toLocaleString('hu-HU')} Ft)!`);
  };

  // Keep pawnshop modal closed outside garage 4 and auto-evict at closing times (05:00 / 12:00 lunch / 19:00).
  useEffect(() => {
    if (zoneId !== 'panel_garage4' && showPawnShop) {
      setShowPawnShop(false);
    }
    if (screenMode !== 'game' || zoneTransitionRef.current) return;
    const bucket = getTimeBucket(gameMinutes);
    if (zoneId === 'panel_garage4' && bucket !== 'ejjel') {
      setShowPawnShop(false);
      transitionToZone('panel_garages', 11, 8, {
        statusText: '05:00 — A zacis lehúzta a rolót és kirakott a 4-es garázs elé!'
      });
    } else if (zoneId === 'panel_trafik') {
      const trafikStatus = getTrafikOpenStatus(gameMinutes);
      if (trafikStatus !== 'open') {
        if (activeTab === 'shop') setActiveTab('map');
        transitionToZone('panel_parking', 24, 8, {
          statusText:
            trafikStatus === 'lunch'
              ? '12:00 — Ebédszünet! Trafikos Pityu kizárt 13:00-ig.'
              : '19:00 — Trafikos Pityu bezárt és kitessékelt a parkolóba!'
        });
      }
    } else if (zoneId === 'panel_zugkocsma') {
      const pubStatus = getZugkocsmaOpenStatus(gameMinutes);
      if (pubStatus !== 'open') {
        transitionToZone('panel_storage', 22, 8, {
          statusText:
            pubStatus === 'midday_closed'
              ? '10:00 — Délelőtti szünet! A csapos 14:00-ig bezárta a pinceajtót.'
              : '00:00 — Záróra! A pincei zugkocsma bezárt reggel 05:00-ig.'
        });
      }
    }
  }, [zoneId, gameMinutes, screenMode, activeTab, showPawnShop]);

  const handleBuyItem = (itemId: string, quantity: number) => {
    const item = ITEMS[itemId];
    if (!item) return;
    const totalCost = item.price * quantity;
    if (forint < totalCost) return;

    soundFx.playCoin();
    setForint((f) => f - totalCost);
    let overflowed = false;
    setInventoryState((prev) => {
      const res = addItemToInventoryState(prev, itemId, quantity);
      if (res.placedInPending > 0) overflowed = true;
      return res.next;
    });
    setStatusBanner(
      `Megvásároltad a Trafikban: ${quantity}x ${item.shortName}!${
        overflowed ? ' (Tele a táska — a várakozó tálcára került! [K])' : ''
      }`
    );
  };

  const handleOutBattleHeal = (itemId: string, partyIdx: number) => {
    const item = ITEMS[itemId];
    const target = party[partyIdx];
    if (!item || !target || (inventory[itemId] || 0) <= 0) return;

    handleConsumeItem(itemId);
    soundFx.playHeal();
    setParty((prev) =>
      prev.map((c, idx) => {
        if (idx !== partyIdx) return c;
        const nextHp = item.revive
          ? c.maxHp
          : Math.min(c.maxHp, c.currentHp + (item.healAmount || 40));
        const nextMoves = item.restorePp
          ? c.moves.map((m) => ({ ...m, currentPp: MOVES[m.moveId]?.maxPp ?? 15 }))
          : c.moves;
        return { ...c, currentHp: nextHp, moves: nextMoves };
      })
    );
  };

  const handleApplyMint = (partyIdx: number, mintNature: NatureId) => {
    const target = party[partyIdx];
    if (!target || (inventory.term_menta || 0) <= 0) return;

    const species = CREATURES[target.speciesId] || CREATURES.flakonos_feri;
    const hydrated = ensureCreatureStats(target, species);
    const recomputed = computeAllStats(
      species,
      hydrated.level,
      hydrated.ivs,
      hydrated.evs,
      mintNature,
      hydrated.hyperTrained
    );

    handleConsumeItem('term_menta');
    soundFx.playShinySparkle();
    setParty((prev) =>
      prev.map((c, idx) =>
        idx !== partyIdx
          ? c
          : {
              ...hydrated,
              mintNature,
              maxHp: recomputed.hp,
              currentHp: Math.min(recomputed.hp, hydrated.currentHp),
              atk: recomputed.atk,
              def: recomputed.def,
              spAtk: recomputed.spAtk,
              spDef: recomputed.spDef,
              spd: recomputed.spd
            }
      )
    );
    const nDef = getNature(mintNature);
    setStatusBanner(
      `${species.name} megkapta a(z) ${nDef.huName} (${nDef.enName}) Mentát! (${nDef.flavor})`
    );
  };

  const handleSetMove = (partyIdx: number, slotIdx: number, newMoveId: string) => {
    const moveDef = MOVES[newMoveId];
    const target = party[partyIdx];
    if (!moveDef || !target) return;

    setParty((prev) =>
      prev.map((c, idx) => {
        if (idx !== partyIdx) return c;
        if (c.moves.some((m) => m.moveId === newMoveId)) return c;
        const nextMoves = [...c.moves];
        const nextInst = { moveId: newMoveId, currentPp: moveDef.maxPp };
        if (slotIdx >= nextMoves.length && nextMoves.length < 4) {
          nextMoves.push(nextInst);
        } else if (slotIdx >= 0 && slotIdx < nextMoves.length) {
          nextMoves[slotIdx] = nextInst;
        }
        const unlocked = new Set(c.unlockedMoveIds || c.moves.map((m) => m.moveId));
        unlocked.add(newMoveId);
        return { ...c, moves: nextMoves, unlockedMoveIds: [...unlocked] };
      })
    );
    soundFx.playSelect();
    setStatusBanner(`${CREATURES[target.speciesId].name} újratanulta: ${moveDef.name}!`);
  };

  const toggleMute = () => {
    const next = !muted;
    soundFx.muted = next;
    musicPlayer.setMuted(next);
    setMuted(next);
    if (!next) soundFx.playSelect();
  };

  const isShowingIntro = screenMode === 'intro';
  const isShowingTitle = screenMode === 'title' || (!isShowingIntro && party.length === 0);
  const activeMusicTrack: MusicTrackId = isShowingTitle
    ? isTitleIntroPlaying
      ? 'none'
      : 'title'
    : isShowingIntro
    ? introMusicPhase === 'bus'
      ? 'intro'
      : 'none'
    : getZoneMusicTrack(zoneId);

  useEffect(() => {
    if (activeMusicTrack === 'intro') {
      musicPlayer.setTrack('intro', { fadeInMs: 850, fadeOutMs: 650, restart: true });
      return;
    }
    if (activeMusicTrack === 'none' && (isShowingIntro || isTitleIntroPlaying)) {
      musicPlayer.setTrack('none', { fadeOutMs: isTitleIntroPlaying ? 250 : 750 });
      return;
    }
    musicPlayer.setTrack(activeMusicTrack, { fadeInMs: 900, fadeOutMs: 800 });
  }, [activeMusicTrack, isShowingIntro, isTitleIntroPlaying]);

  useEffect(() => {
    musicPlayer.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    musicPlayer.setDucked(Boolean(activeBattle));
  }, [activeBattle]);

  const handleMpWsMessage = useCallback((msg: ServerWsMessage) => {
    switch (msg.type) {
      case 'auth:ok':
        setMpUser(msg.user);
        setMpAuthError(null);
        break;
      case 'auth:error':
        setMpAuthError(msg.error);
        setMpToken(null);
        setMpUser(null);
        mpSocketRef.current?.disconnect();
        break;
      case 'world:snapshot':
        setMpRemotePlayers(msg.players);
        setMpOnlinePlayers(msg.onlinePlayers);
        setMpChatMessages(msg.messages);
        break;
      case 'world:player_joined':
        setMpRemotePlayers((prev) => {
          const filtered = prev.filter((p) => p.userId !== msg.player.userId);
          return [...filtered, msg.player];
        });
        break;
      case 'world:player_left':
        setMpRemotePlayers((prev) => prev.filter((p) => p.userId !== msg.userId));
        break;
      case 'world:player_moved':
        setMpRemotePlayers((prev) =>
          prev.map((p) =>
            p.userId === msg.userId
              ? {
                  ...p,
                  x: msg.x,
                  y: msg.y,
                  facing: msg.facing,
                  dir8: msg.dir8,
                  isMoving: msg.isMoving,
                  updatedAt: Date.now()
                }
              : p
          )
        );
        break;
      case 'world:player_appearance':
        setMpRemotePlayers((prev) =>
          prev.map((p) =>
            p.userId === msg.userId ? { ...p, appearance: msg.appearance } : p
          )
        );
        break;
      case 'world:player_battle_state':
        setMpRemotePlayers((prev) =>
          prev.map((p) =>
            p.userId === msg.userId ? { ...p, inBattle: msg.inBattle } : p
          )
        );
        break;
      case 'world:online_list':
        setMpOnlinePlayers(msg.onlinePlayers);
        break;
      case 'chat:message':
        setMpChatMessages((prev) => {
          if (prev.some((m) => m.id === msg.message.id)) return prev;
          return [...prev.slice(-49), msg.message];
        });
        break;
      case 'pvp:invite':
        soundFx.playSelect();
        setMpIncomingInvite(msg.invite);
        setStatusBanner(`${msg.invite.fromUsername} párbajra hívott! (Online menü)`);
        break;
      case 'pvp:invite_sent':
        setStatusBanner(`Kihívás elküldve: ${msg.targetUsername}.`);
        break;
      case 'pvp:invite_declined':
        setStatusBanner(`${msg.byUsername} elutasította a párbaj-kihívást.`);
        break;
      case 'pvp:start':
        setMpIncomingInvite(null);
        setMpPvpEndResult(null);
        setMpPvpView(msg.view);
        setMpOpen(false);
        break;
      case 'pvp:update':
        setMpPvpView(msg.view);
        break;
      case 'pvp:end':
        setMpPvpView(msg.view);
        setMpPvpEndResult(msg.result);
        setMpUser((cur) =>
          cur
            ? {
                ...cur,
                rating: msg.result.newRating,
                wins: msg.result.wins,
                losses: msg.result.losses
              }
            : cur
        );
        break;
      case 'error':
        setStatusBanner(msg.message);
        setMpCloudStatus(msg.message);
        break;
      case 'pong':
        break;
    }
  }, []);

  useEffect(() => {
    const socket = new MultiplayerSocket(handleMpWsMessage, setMpSocketStatus);
    mpSocketRef.current = socket;
    return () => {
      socket.disconnect();
      mpSocketRef.current = null;
    };
  }, [handleMpWsMessage]);

  useEffect(() => {
    if (mpToken) {
      mpSocketRef.current?.connect(mpToken);
    } else {
      mpSocketRef.current?.disconnect();
      setMpRemotePlayers([]);
      setMpOnlinePlayers([]);
      setMpChatMessages([]);
      setMpIncomingInvite(null);
    }
  }, [mpToken]);

  useEffect(() => {
    if (mpSocketStatus === 'connected' && mpUser) {
      mpSocketRef.current?.send({
        type: 'world:join',
        zoneId,
        x: playerX,
        y: playerY,
        facing: mpPoseRef.current.facing,
        dir8: mpPoseRef.current.dir8,
        appearance: playerAppearance
      });
    }
  }, [mpSocketStatus, mpUser?.id, zoneId]);

  useEffect(() => {
    if (mpSocketStatus === 'connected' && mpUser) {
      mpSocketRef.current?.send({
        type: 'player:appearance',
        appearance: playerAppearance
      });
    }
  }, [mpSocketStatus, mpUser?.id, playerAppearance]);

  const handleReportPose = useCallback(
    (x: number, y: number, facing: 'left' | 'right', dir8: HeroDir8, isMoving: boolean) => {
      mpPoseRef.current = { x, y, facing, dir8, isMoving };
      if (!mpUser || mpSocketStatus !== 'connected') return;
      const now = Date.now();
      if (isMoving && now - mpLastMoveSentRef.current < 85) return;
      mpLastMoveSentRef.current = now;
      mpSocketRef.current?.send({ type: 'player:move', x, y, facing, dir8, isMoving });
    },
    [mpUser, mpSocketStatus]
  );

  const handleMpRefreshLeaderboard = useCallback(() => {
    void multiplayerApi
      .leaderboard()
      .then((res) => setMpLeaderboard(res.entries))
      .catch(() => {});
  }, []);

  const handleMpLogin = async (username: string, password: string) => {
    setMpAuthBusy(true);
    setMpAuthError(null);
    try {
      const res = await multiplayerApi.login(username, password);
      setMpToken(res.token);
      setMpUser(res.user);
      setMpCloudStatus('Sikeres bejelentkezés!');
      const saved = await multiplayerApi.loadSave(res.token).catch(() => null);
      if (saved?.updatedAt) setMpCloudUpdatedAt(saved.updatedAt);
    } catch (err) {
      setMpAuthError(err instanceof Error ? err.message : 'Sikertelen bejelentkezés.');
    } finally {
      setMpAuthBusy(false);
    }
  };

  const handleMpRegister = async (username: string, password: string) => {
    setMpAuthBusy(true);
    setMpAuthError(null);
    try {
      const res = await multiplayerApi.register(username, password);
      setMpToken(res.token);
      setMpUser(res.user);
      setMpCloudStatus('Fiók létrehozva!');
    } catch (err) {
      setMpAuthError(err instanceof Error ? err.message : 'Sikertelen regisztráció.');
    } finally {
      setMpAuthBusy(false);
    }
  };

  const handleMpLogout = async () => {
    const t = mpToken;
    setMpToken(null);
    setMpUser(null);
    setMpCloudStatus(null);
    if (t) {
      await multiplayerApi.logout(t).catch(() => {});
    }
  };

  const handleMpUploadSave = useCallback(async () => {
    if (!mpToken || party.length === 0) return;
    flushSaveNow();
    let payload: Record<string, unknown> | null = null;
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (raw) payload = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      payload = null;
    }
    if (!payload) return;
    try {
      const res = await multiplayerApi.uploadSave(mpToken, payload);
      setMpCloudUpdatedAt(res.updatedAt);
      setMpCloudStatus('Mentve a szerver SQLite adatbázisába!');
      mpLastCloudSyncRef.current = Date.now();
    } catch (err) {
      setMpCloudStatus(err instanceof Error ? err.message : 'Nem sikerült a felhőmentés.');
    }
  }, [mpToken, party.length]);

  const handleMpDownloadSave = useCallback(async () => {
    if (!mpToken) return;
    try {
      const res = await multiplayerApi.loadSave(mpToken);
      if (!res.save) {
        setMpCloudStatus('Még nincs felhőmentés ezen a fiókon.');
        return;
      }
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(res.save));
      setMpCloudUpdatedAt(res.updatedAt);
      setMpCloudStatus('Felhőmentés betöltve! Újratöltés…');
      window.setTimeout(() => {
        window.location.reload();
      }, 450);
    } catch (err) {
      setMpCloudStatus(err instanceof Error ? err.message : 'Nem sikerült betölteni.');
    }
  }, [mpToken]);

  // Periodic background cloud sync when logged in and playing
  useEffect(() => {
    if (!mpToken || !mpUser || screenMode !== 'game' || party.length === 0) return;
    const now = Date.now();
    if (now - mpLastCloudSyncRef.current < 25_000) return;
    const timer = window.setTimeout(() => {
      void handleMpUploadSave();
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [mpToken, mpUser, screenMode, party.length, zoneId, forint, handleMpUploadSave]);

  const mpOverlay = (
    <>
      <MultiplayerPanel
        open={mpOpen}
        onClose={() => setMpOpen(false)}
        user={mpUser}
        socketStatus={mpSocketStatus}
        currentZoneId={zoneId}
        onlinePlayers={mpOnlinePlayers}
        chatMessages={mpChatMessages}
        incomingInvite={mpIncomingInvite}
        cloudStatus={mpCloudStatus}
        cloudUpdatedAt={mpCloudUpdatedAt}
        hasLocalSave={party.length > 0}
        leaderboard={mpLeaderboard}
        authBusy={mpAuthBusy}
        authError={mpAuthError}
        onLogin={handleMpLogin}
        onRegister={handleMpRegister}
        onLogout={handleMpLogout}
        onUploadSave={handleMpUploadSave}
        onDownloadSave={handleMpDownloadSave}
        onSendChat={(text) => mpSocketRef.current?.send({ type: 'chat:send', message: text })}
        onChallenge={(targetUserId) =>
          mpSocketRef.current?.send({ type: 'pvp:challenge', targetUserId })
        }
        onRespondInvite={(inviteId, accept) => {
          mpSocketRef.current?.send({ type: 'pvp:respond', inviteId, accept });
          setMpIncomingInvite(null);
        }}
        onRefreshLeaderboard={handleMpRefreshLeaderboard}
      />
      {mpPvpView && mpUser && (
        <PvpBattleModal
          view={mpPvpView}
          endResult={mpPvpEndResult}
          myUserId={mpUser.id}
          myUsername={mpUser.username}
          onAction={(actionType, index) =>
            mpSocketRef.current?.send({
              type: 'pvp:action',
              battleId: mpPvpView.battleId,
              actionType,
              index
            })
          }
          onForfeit={() =>
            mpSocketRef.current?.send({
              type: 'pvp:forfeit',
              battleId: mpPvpView.battleId
            })
          }
          onCloseAfterEnd={() => {
            setMpPvpView(null);
            setMpPvpEndResult(null);
          }}
        />
      )}
    </>
  );

  const bootOverlay = bootTransition ? (
    <GameBootTransitionOverlay state={bootTransition} />
  ) : null;

  if (screenMode === 'intro') {
    return (
      <>
        <IntroStoryScene
          key={introSessionKey}
          initialAppearance={DEFAULT_PLAYER_APPEARANCE}
          initialBackstory={DEFAULT_PLAYER_BACKSTORY}
          onComplete={handleStartNewGame}
          onMusicPhaseChange={setIntroMusicPhase}
          onBackToTitle={() => {
            setHasSeenMenuSplash(true);
            setScreenMode('title');
          }}
        />
        {bootOverlay}
      </>
    );
  }

  if (screenMode === 'title' || party.length === 0) {
    const saveSummary: TitleSaveSummary | null =
      party.length > 0
        ? {
            zoneId,
            zoneTitle: ZONES[zoneId]?.name || getZoneTransitionMeta(zoneId).title,
            gameDay,
            gameMinutes,
            partyCount: party.length
          }
        : null;

    return (
      <>
        <TitleStarterScreen
          hasSavedGame={party.length > 0}
          saveSummary={saveSummary}
          muted={muted}
          skipSplash={hasSeenMenuSplash}
          onToggleMute={toggleMute}
          onSplashComplete={() => {
            try {
              window.localStorage.setItem(INTRO_SEEN_STORAGE_KEY, '1');
            } catch {
              // ignore storage errors
            }
            setHasSeenMenuSplash(true);
            setIsTitleIntroPlaying(false);
          }}
          onIntroVisibilityChange={setIsTitleIntroPlaying}
          onContinueGame={() => startGameWithBootTransition('continue')}
          onStartIntroStory={() => startGameWithBootTransition('new')}
        />
        {!isTitleIntroPlaying && (
          <button
            type="button"
            onClick={() => {
              soundFx.playSelect();
              setMpOpen(true);
            }}
            className="fixed top-6 sm:top-7 right-[92px] sm:right-[116px] lg:right-[132px] z-[150] inline-flex items-center gap-2.5 h-14 px-5 bg-[#1b242e]/95 hover:bg-[#f5b942] text-[#f2e8cf] hover:text-[#11151b] border-[3px] border-[#11151b] text-sm font-extrabold tracking-wide cursor-pointer transition-colors whitespace-nowrap"
            style={{ boxShadow: '4px 4px 0 #11151b' }}
          >
            {mpSocketStatus === 'connected' ? (
              <Wifi className="w-6 h-6 text-emerald-400" />
            ) : (
              <Users className="w-6 h-6" />
            )}
            <span>{mpUser ? mpUser.username : 'Online'}</span>
          </button>
        )}
        {mpOverlay}
        {bootOverlay}
      </>
    );
  }

  const leadCreature = party[0];
  const leadSpecies = CREATURES[leadCreature.speciesId];
  const totalCaughtCount = CREATURE_LIST.filter((c) => csovidex[c.id]?.caught).length;

  const totalBaits =
    (inventory.apropenz || 0) +
    (inventory.toltott_cigi || 0) +
    (inventory.koccintos || 0) +
    (inventory.futyulos || 0) +
    (inventory.unicum || 0) +
    (inventory.tokaji_aszu || 0);

  const isFullMap = activeTab === 'map' && !activeBattle;
  const currentWorldWeather = getWorldWeather(gameDay, gameMinutes, season, zoneId);

  return (
    <div
      className={
        isFullMap
          ? 'h-screen w-screen overflow-hidden bg-[#070a11] text-[#f4f1ea]'
          : 'min-h-screen bg-[#0c111a] text-[#f4f1ea] flex flex-col'
      }
    >
      {/* Main Content Viewport — full viewport for the map, zero permanent top/bottom bars */}
      <main
        className={
          isFullMap
            ? 'w-screen h-screen overflow-hidden'
            : activeBattle
            ? 'min-h-screen w-full max-w-[1600px] mx-auto px-2 sm:px-4 py-2 flex flex-col justify-center'
            : activeTab === 'bag'
            ? 'flex-1 w-full max-w-[1520px] mx-auto px-2 sm:px-4 pt-3 pb-24'
            : 'flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-5 pb-24'
        }
      >
        {activeBattle ? (
          <BattleArena
            battle={activeBattle}
            ambientTheme={ZONES[zoneId].ambientTheme}
            zoneId={zoneId}
            gameMinutes={gameMinutes}
            season={season}
            initialWeather={currentWorldWeather.isOutdoor ? currentWorldWeather.id : null}
            party={party}
            inventory={inventory}
            csovidex={csovidex}
            onUpdateParty={setParty}
            onConsumeItem={handleConsumeItem}
            onCatchCreature={handleCatchCreature}
            onMarkSeen={markDexSeen}
            onBattleEnd={handleBattleEnd}
          />
        ) : (
          <>
            {activeTab === 'map' && (
              <OverworldMap
                zoneId={zoneId}
                playerX={playerX}
                playerY={playerY}
                defeatedTrainers={defeatedTrainers}
                caughtCryptidShrines={caughtCryptidShrines}
                activeDialogue={activeDialogue}
                statusBanner={statusBanner}
                playerAppearance={playerAppearance}
                playerBackstory={playerBackstory}
                activeCheckpoint={lastCheckpoint}
                onMovePlayer={handleMovePlayer}
                onInteractNpc={handleInteractNpc}
                onAdvanceDialogue={handleAdvanceDialogue}
                onSelectDialogueChoice={handleSelectDialogueChoice}
                onTriggerHealStand={handleInteractHealStand}
                onPaidHeal={handlePaidHeal}
                playerForint={forint}
                claimedGifts={claimedGifts}
                onClaimSecret={handleClaimSecret}
                onUpdateAppearance={(next) => {
                  const normalized: PlayerAppearance =
                    playerBackstory.gender === 'lány'
                      ? { ...next, gender: 'lány', hasBeard: false }
                      : { ...next, gender: 'fiú' };
                  setPlayerAppearance(normalized);
                  setStatusBanner(
                    `Megjelenés frissítve a fürdőszobai tükörnél (${normalized.name || (playerBackstory.gender === 'lány' ? 'Hősnőnk' : 'Hősünk')})!`
                  );
                }}
                onOpenShop={() => setActiveTab('shop')}
                onOpenPawnShop={() => setShowPawnShop(true)}
                onUseRepont={handleUseRepont}
                repontBagCount={getRepontTotalCount(repontBag)}
                heldBags={heroHeldBags}
                elevatorFloor={elevatorFloor}
                pendingPistaExit={pendingPistaExit}
                pendingAmbush={pendingAmbush}
                onAmbushGive={handleAmbushGive}
                onAmbushFight={handleAmbushFight}
                onChangeElevatorFloor={setElevatorFloor}
                onPistaExitComplete={() => setPendingPistaExit(false)}
                onStatusMessage={setStatusBanner}
                showDpad={showDpad}
                showLegend={showLegend}
                onCloseLegend={() => setShowLegend(false)}
                showMirrorEditor={showMirrorEditor}
                onSetMirrorEditor={setShowMirrorEditor}
                isBagOpen={bagOpen}
                isZoneTransitioning={Boolean(zoneTransition)}
                gameMinutes={gameMinutes}
                gameDay={gameDay}
                knockedOutBeggars={knockedOutBeggars}
                clearedEncounters={clearedEncounters}
                panelSpotCooldowns={panelSpotCooldowns}
                panelSpotRollSeeds={panelSpotRollSeeds}
                encounterStreak={encounterStreak}
                dailyEvent={dailyEvent}
                onStartWorldEncounterBattle={handleStartWorldEncounterBattle}
                onClaimWorldEncounterReward={handleClaimWorldEncounterReward}
                onInteractPanelSpot={handleInteractPanelSpot}
                droppedPiles={droppedPiles}
                onOpenDroppedPile={handleOpenDroppedPile}
                onNpcDropLoot={handleNpcDropLoot}
                onNpcScavengePile={handleNpcScavengePile}
                pendingBeggarResolution={pendingBeggarResolution}
                onBeggarResolutionComplete={(id) => {
                  setPendingBeggarResolution((cur) => (cur && cur.beggarId === id ? null : cur));
                }}
                onSetGameMinutes={(next) => {
                  const norm = normalizeMinutes(next);
                  setGameMinutes((prev) => {
                    if (prev >= 1080 && norm < 360) {
                      setGameDay((d) => d + 1);
                    }
                    return norm;
                  });
                }}
                onAdvanceDay={() => {
                  soundFx.playSelect();
                  setPendingBeggarResolution(null);
                  setGameDay((d) => d + 1);
                  setStatusBanner(
                    `Új nap (Nap ${gameDay + 1}) · ${getDailyDistrictEvent(gameDay + 1).title}! A környék új találkozásokkal frissült.`
                  );
                }}
                season={season}
                weather={currentWorldWeather}
                onSetSeason={(next) => {
                  setSeason(next);
                  setStatusBanner(`Évszak átállítva: ${SEASONS[next].label} (${SEASONS[next].monthLabel}).`);
                }}
                timePaused={timePaused}
                onToggleTimePaused={() => {
                  soundFx.playSelect();
                  setTimePaused((v) => !v);
                }}
                party={party}
                storage={storage}
                remotePlayers={mpRemotePlayers}
                onChallengeRemotePlayer={(targetUserId) => {
                  if (!mpUser) {
                    setMpOpen(true);
                    return;
                  }
                  mpSocketRef.current?.send({ type: 'pvp:challenge', targetUserId });
                }}
                onReportPose={handleReportPose}
                pigeonEventDone={pigeonEventDone}
                pigeonIntroPending={pigeonIntroPending}
                onPigeonEventComplete={() => {
                  setPigeonIntroPending(false);
                  setPigeonEventDone(true);
                  setStatusBanner(
                    'A postagalamb mától a párkányon ül — kattints rá bármikor a Csövimon Raktár (PC) megnyitásához!'
                  );
                }}
                onSetPartyLead={(idx) => {
                  setParty((prev) => {
                    const copy = [...prev];
                    const [picked] = copy.splice(idx, 1);
                    return [picked, ...copy];
                  });
                }}
                onMoveToStorage={(idx) => {
                  if (party.length <= 1) return;
                  const moving = party[idx];
                  setParty((prev) => prev.filter((_, i) => i !== idx));
                  setStorage((prev) => [moving, ...prev]);
                  setStatusBanner(
                    `${CREATURES[moving.speciesId].name} átrepült a Postagalamb Raktárba!`
                  );
                }}
                onWithdrawFromStorage={(sIdx) => {
                  if (party.length >= 6) return;
                  const moving = storage[sIdx];
                  setStorage((prev) => prev.filter((_, i) => i !== sIdx));
                  setParty((prev) => [...prev, moving]);
                  setStatusBanner(
                    `${CREATURES[moving.speciesId].name} visszatért a csapatodba (${party.length + 1}/6)!`
                  );
                }}
                evaluatedQuests={evaluatedQuests}
                trackedQuest={trackedQuest}
                onOpenQuests={() => {
                  setPhoneInitialScreen('quests');
                  setPhoneInitialThreadId(null);
                  setBagOpen(true);
                }}
              />
            )}

            {activeTab !== 'map' && (
              <div className="flex justify-end mb-4">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setActiveTab('map');
                  }}
                  className="px-3.5 py-1.5 bg-[#121826] hover:bg-[#1e2940] text-amber-300 border border-amber-400/70 font-pixel text-xs transition-colors cursor-pointer"
                >
                  ◀ Térkép
                </button>
              </div>
            )}

            {activeTab === 'party' && (
              <PartyAndStorageView
                party={party}
                storage={storage}
                inventory={inventory}
                onSetLead={(idx) => {
                  setParty((prev) => {
                    const copy = [...prev];
                    const [picked] = copy.splice(idx, 1);
                    return [picked, ...copy];
                  });
                }}
                onMoveToStorage={(idx) => {
                  if (party.length <= 1) return;
                  const moving = party[idx];
                  setParty((prev) => prev.filter((_, i) => i !== idx));
                  setStorage((prev) => [moving, ...prev]);
                }}
                onWithdrawFromStorage={(sIdx) => {
                  if (party.length >= 6) return;
                  const moving = storage[sIdx];
                  setStorage((prev) => prev.filter((_, i) => i !== sIdx));
                  setParty((prev) => [...prev, moving]);
                }}
                onHealAllAtStand={healEntireParty}
                onUseOutBattleHeal={handleOutBattleHeal}
                onApplyMint={handleApplyMint}
                onSetMove={handleSetMove}
              />
            )}

            {activeTab === 'bag' && (
              <InventoryAndBagView
                inventoryState={inventoryState}
                activeLootContainer={activeLootContainer}
                playerAppearance={playerAppearance}
                forint={forint}
                repontCount={getRepontTotalCount(repontBag)}
                gameMinutes={gameMinutes}
                season={season}
                onChangeInventoryState={setInventoryState}
                onChangeLootContainer={setActiveLootContainer}
                onCollectCash={(amount) => {
                  setForint((f) => f + amount);
                  soundFx.playCoin();
                }}
                onCloseLootView={handleCloseLootView}
                onOpenShop={() => {
                  soundFx.playSelect();
                  setActiveTab('shop');
                }}
                onStatusMessage={setStatusBanner}
              />
            )}

            {activeTab === 'shop' && (
              <TrafikShopView
                forint={forint}
                inventory={inventory}
                onBuyItem={handleBuyItem}
              />
            )}

            {showPawnShop && zoneId === 'panel_garage4' && (
              <PawnShopView
                forint={forint}
                inventory={inventory}
                onSellItem={handleSellItemToPawn}
                onClose={() => setShowPawnShop(false)}
              />
            )}

            {activeTab === 'dex' && <CsovidexView csovidex={csovidex} />}

            {activeTab === 'guide' && <GuideView onResetGame={handleResetGame} />}
          </>
        )}
      </main>

      {/* Bottom-right persistent icon pair: Bag [K] + Phone side by side */}
      {!activeBattle && (
        <>
          {smsToast && !bagOpen && (
            <div className="fixed bottom-22 right-4 z-[3190] w-[min(300px,calc(100vw-2rem))] rounded-xl bg-[#0e1422]/95 border border-red-400/75 shadow-[0_14px_40px_rgba(0,0,0,0.8)] backdrop-blur-md p-3 text-left animate-thought-pop">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setPhoneInitialScreen('sms_thread');
                    setPhoneInitialThreadId(smsToast.threadId);
                    setSmsToast(null);
                    setBagOpen(true);
                  }}
                  className="flex-1 min-w-0 text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-red-300 truncate">
                      {smsToast.sender}
                    </span>
                    <span className="font-mono-num text-[12px] text-slate-300 shrink-0">
                      {smsToast.timeText}
                    </span>
                  </div>
                  <p className="text-[13px] text-slate-100/95 leading-snug mt-1 line-clamp-2">
                    {smsToast.preview}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setSmsToast(null)}
                  aria-label="Értesítés bezárása"
                  className="text-slate-400 hover:text-white text-sm font-bold px-1 cursor-pointer"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          <div className="fixed bottom-4 right-4 z-[3200] flex items-center gap-2.5">
            {activeTab === 'map' && !activeDialogue && !bagOpen && (() => {
              const leftBag = inventoryState.leftHandBag;
              const rightBag = inventoryState.rightHandBag;
              const bagCount = (leftBag ? 1 : 0) + (rightBag ? 1 : 0);
              const primaryBag = rightBag || leftBag;
              const heldG = getHeldBagWeightG(inventoryState);
              const maxG = getHeldBagMaxWeightG(inventoryState);
              const ratio = maxG > 0 ? Math.min(1, heldG / maxG) : 0;
              const pendingCount = inventoryState.pendingLoot.length;
              const bottleTotal = getRepontTotalCount(repontBag);
              const bagTooltip = [
                'Táska [K]',
                bagCount === 2
                  ? `2 szatyor · ${formatWeightKg(heldG)}`
                  : primaryBag
                  ? `${formatWeightKg(heldG)} / ${formatWeightKg(maxG)}`
                  : 'Nincs szatyor kézben',
                bottleTotal > 0 ? `${bottleTotal} pal.` : ''
              ]
                .filter(Boolean)
                .join(' · ');

              return (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setBagOpen(false);
                    openInventoryWithNearbyGround();
                  }}
                  aria-label={bagTooltip}
                  title={bagTooltip}
                  className={`relative w-14 h-14 rounded-xl flex items-center justify-center bg-[#0e1422]/88 hover:bg-[#162036]/95 border shadow-[0_8px_24px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    pendingCount > 0 || ratio >= 0.9
                      ? 'border-amber-400/90 text-amber-200'
                      : 'border-slate-600/65 hover:border-amber-400/80 text-amber-300'
                  }`}
                >
                  {primaryBag ? (
                    <div className="flex items-center -space-x-2">
                      {rightBag && <BaitItemSprite itemId={rightBag.bagItemId} size={26} />}
                      {leftBag && <BaitItemSprite itemId={leftBag.bagItemId} size={26} />}
                    </div>
                  ) : (
                    <Backpack className="w-6 h-6" />
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 right-1.5 text-[11px] font-mono-num font-bold leading-none text-slate-300/90"
                  >
                    K
                  </span>
                  {primaryBag && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-2 right-2 h-[3px] rounded-full bg-slate-700/80 overflow-hidden"
                    >
                      <span
                        className={`block h-full transition-transform origin-left ${
                          ratio >= 0.9
                            ? 'bg-red-400'
                            : ratio >= 0.65
                            ? 'bg-amber-400'
                            : 'bg-emerald-400'
                        }`}
                        style={{ transform: `scaleX(${Math.max(0.06, ratio)})` }}
                      />
                    </span>
                  )}
                  {pendingCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[22px] h-[22px] px-1 rounded-full bg-amber-400 border-2 border-[#0e1422] text-slate-950 text-[12px] font-bold font-mono-num leading-none flex items-center justify-center">
                      +{pendingCount}
                    </span>
                  )}
                </button>
              );
            })()}

            <GamePhoneButton
              inline
              open={bagOpen}
              gameMinutes={gameMinutes}
              season={season}
              weather={currentWorldWeather}
              unreadSmsCount={smsThreads.filter((t) => t.unread).length}
              onClick={() => {
                soundFx.playSelect();
                if (!bagOpen) {
                  setPhoneInitialScreen(undefined);
                  setPhoneInitialThreadId(null);
                }
                setBagOpen((v) => !v);
              }}
            />
          </div>
          <GamePhoneDrawer
            open={bagOpen}
            activeTab={activeTab}
            zoneId={zoneId}
            gameMinutes={gameMinutes}
            gameDay={gameDay}
            season={season}
            weather={currentWorldWeather}
            dailyEvent={dailyEvent}
            encounterStreak={encounterStreak}
            timePaused={timePaused}
            leadCreature={leadCreature}
            leadSpeciesName={leadSpecies.name}
            forint={forint}
            totalCaught={totalCaughtCount}
            totalSpecies={CREATURE_LIST.length}
            totalBaits={totalBaits}
            hasShinyCharm={hasShinyCharm}
            activeCheckpoint={lastCheckpoint}
            muted={muted}
            showDpad={showDpad}
            showLegend={showLegend}
            playerName={playerAppearance.name}
            playerBackstory={playerBackstory}
            smsThreads={smsThreads}
            callLog={callLog}
            evaluatedQuests={evaluatedQuests}
            dossierClues={dossierClues}
            trackedQuestId={effectiveTrackedQuestId}
            foundWhistleNote={foundWhistleNote}
            act1Complete={act1Complete}
            onTrackQuest={handleTrackQuest}
            initialScreen={phoneInitialScreen}
            initialThreadId={phoneInitialThreadId}
            onMarkThreadRead={handleMarkSmsThreadRead}
            onSendSmsReply={handleSendSmsReply}
            onRecordCall={handleRecordCall}
            onClose={() => {
              setBagOpen(false);
              setPhoneInitialScreen(undefined);
              setPhoneInitialThreadId(null);
            }}
            onOpenMultiplayer={() => {
              soundFx.playSelect();
              setMpOpen(true);
            }}
            mpConnected={mpSocketStatus === 'connected'}
            hasMpInvite={Boolean(mpIncomingInvite)}
            onSelectTab={(tab) => {
              soundFx.playSelect();
              setActiveTab(tab);
            }}
            onTravelZone={(zId) => {
              soundFx.playSelect();
              const sp = SAFE_SPAWN[zId];
              handleMovePlayer(sp.x, sp.y, zId);
              setActiveTab('map');
            }}
            onSetGameMinutes={(next) => {
              soundFx.playSelect();
              setGameMinutes(normalizeMinutes(next));
            }}
            onSetSeason={(next) => {
              soundFx.playSelect();
              setSeason(next);
              setStatusBanner(`Évszak átállítva: ${SEASONS[next].label} (${SEASONS[next].monthLabel}).`);
            }}
            onToggleTimePaused={() => {
              soundFx.playSelect();
              setTimePaused((v) => !v);
            }}
            onQuickHeal={healEntireParty}
            onUseRepont={handleUseRepont}
            onQuickWildEncounter={() => {
              triggerWildBattleInZone(zoneId);
              setActiveTab('map');
            }}
            onRestInBed={() =>
              handleInteractHealStand('room', 7, 8, HEAL_CHECKPOINT_LABELS.room)
            }
            onToggleMirror={() => {
              setShowMirrorEditor((v) => !v);
              setActiveTab('map');
            }}
            onToggleDpad={() => {
              setShowDpad((v) => !v);
              setActiveTab('map');
            }}
            onToggleLegend={() => {
              setShowLegend((v) => !v);
              setActiveTab('map');
            }}
            onToggleMute={toggleMute}
            onGoToTitle={() => {
              setBagOpen(false);
              setScreenMode('title');
            }}
          />
        </>
      )}
      {/* Full-Screen Retro 16-bit Loading Zone Transition Overlay */}
      {zoneTransition && (
        <ZoneTransitionOverlay
          phase={zoneTransition.phase}
          targetZone={zoneTransition.targetZone}
          isCached={zoneTransition.isCached}
        />
      )}
      {/* Full-Screen Retro Shutter Battle Transition Overlay */}
      {battleTransition && (
        <BattleTransitionOverlay
          phase={battleTransition.phase}
          accent={battleTransition.accent}
          label={battleTransition.accent === 'amber' ? 'KRIPTID!' : 'HARC!'}
        />
      )}
      {repontOpen && (
        <RepontMachineModal
          bag={repontBag}
          history={repontHistory}
          gameDay={gameDay}
          clockText={formatGameClock(gameMinutes)}
          muted={muted}
          onToggleMute={toggleMute}
          onCompleteSession={handleCompleteRepontSession}
          onClose={() => setRepontOpen(false)}
        />
      )}
      {mpOverlay}
      {bootOverlay}
    </div>
  );
}

export default App;
