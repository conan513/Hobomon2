import React, { useEffect, useRef, useState } from 'react';
import { BattleArena } from './components/BattleArena';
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
import { IntroStoryScene } from './components/IntroStoryScene';
import { OverworldMap, SAFE_SPAWN } from './components/OverworldMap';
import { PartyAndStorageView } from './components/PartyAndStorageView';
import {
  TitleSaveSummary,
  TitleStarterScreen
} from './components/TitleStarterScreen';
import { TrafikShopView } from './components/TrafikShopView';
import { PanelFloorId } from './components/ElevatorSystem';
import { CREATURE_LIST, CREATURES, createCreatureInstance } from './data/creatures';
import { ITEMS } from './data/items';
import { MOVES } from './data/moves';
import { HEAL_CHECKPOINT_LABELS, ZONES, charToTile } from './data/maps';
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
  MapNpc,
  NatureId,
  PendingAmbush,
  PendingBeggarResolution,
  PhoneCallLogEntry,
  PhoneSmsReplyOption,
  PhoneSmsThread,
  PlayerAppearance,
  PlayerBackstory,
  ZoneId
} from './types/game';
import {
  ZoneTransitionOverlay,
  ZoneTransitionPhase
} from './components/ZoneTransitionOverlay';
import {
  ActiveWorldEncounter,
  getDailyDistrictEvent
} from './data/worldEncounters';
import {
  DailyPanelBeggar,
  PANEL_SPOT_COOLDOWN_MS
} from './utils/panelBeggars';
import { OVERWORLD_BACKDROPS, PANEL_INTRO_BACKDROPS } from './utils/hdAssets';
import { MusicTrackId, getZoneMusicTrack, musicPlayer } from './utils/music';
import { soundFx } from './utils/sound';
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
import { RepontBag, RepontReceipt } from './types/game';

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

export function App() {
  const existingSave = loadSavedGame();

  const [screenMode, setScreenMode] = useState<'title' | 'intro' | 'game'>('title');
  const [hasSeenMenuSplash, setHasSeenMenuSplash] = useState<boolean>(false);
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
  const [inventory, setInventory] = useState<Record<string, number>>(
    existingSave?.inventory || DEFAULT_INVENTORY
  );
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
  const [repontBag, setRepontBag] = useState<RepontBag>(() => {
    const sb = existingSave?.repontBag;
    if (sb && typeof sb.pet === 'number' && typeof sb.alu === 'number' && typeof sb.glass === 'number') {
      return sb;
    }
    return { ...DEFAULT_REPONT_BAG };
  });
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

  // Preload current zone + adjacent rooms into memory immediately, then warm remaining maps on idle
  useEffect(() => {
    void preloadZone(zoneId);
    const cancel = preloadRemainingZones(zoneId);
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
      } else if (e.key === 'Escape' && bagOpen) {
        e.preventDefault();
        soundFx.playSelect();
        setBagOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screenMode, activeBattle, bagOpen, battleTransition, zoneTransition, pendingAmbush]);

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

  // Auto-save whenever state changes after starting
  useEffect(() => {
    if (party.length === 0) return;
    const payload: SavedGameData = {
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
      gameMinutes,
      gameDay,
      knockedOutBeggars,
      season,
      pigeonEventDone,
      demoEndNoticeSeen,
      clearedEncounters,
      encounterStreak,
      smsThreads,
      callLog,
      hrTerminationSmsSent
    };
    try {
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [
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
    gameMinutes,
    gameDay,
    knockedOutBeggars,
    season,
    pigeonEventDone,
    demoEndNoticeSeen,
    clearedEncounters,
    encounterStreak,
    smsThreads,
    callLog,
    hrTerminationSmsSent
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

  const markDexCaught = (speciesId: string, isShiny: boolean) => {
    setCsovidex((prev) => {
      const curr = prev[speciesId] || {
        seen: true,
        caught: false,
        shinySeen: isShiny,
        shinyCaught: false,
        countCaught: 0
      };
      return {
        ...prev,
        [speciesId]: {
          seen: true,
          caught: true,
          shinySeen: curr.shinySeen || isShiny,
          shinyCaught: curr.shinyCaught || isShiny,
          countCaught: curr.countCaught + 1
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
    setInventory({ ...DEFAULT_INVENTORY });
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
    const initialDex: Record<string, CsovidexRecord> = {
      [starterId]: {
        seen: true,
        caught: true,
        shinySeen: starter.isShiny,
        shinyCaught: starter.isShiny,
        countCaught: 1
      }
    };

    // Give player free control right inside the bathroom after recruiting their starter!
    setZoneId('bathroom');
    setPlayerX(4);
    setPlayerY(9);
    setParty([starter]);
    setCsovidex(initialDex);
    setScreenMode('game');
    setStatusBanner(
      starter.isShiny
        ? `SZERENCSÉS KEZDÉS! ${CREATURES[starterId].name} ★ SHINY csatlakozott! Szabadon mozoghatsz — indulj jobbra vissza a szobádba!`
        : `${CREATURES[starterId].name} csatlakozott hozzád! Szabadon nézz körül a fürdőben, vagy lépj ki jobbra a szobádba!`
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
      setInventory((prev) => ({
        ...prev,
        [id]: Math.max(0, (prev[id] || 0) - 1)
      }));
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
    if (!z.wildTable || z.wildTable.length === 0) {
      setStatusBanner('Ez a hely biztonságos menedék — itt nem bukkannak fel vad Csövimonok!');
      return;
    }
    const totalWeight = z.wildTable.reduce((acc, row) => acc + row.weight, 0);
    let roll = Math.random() * totalWeight;
    let picked = z.wildTable[0];
    for (const entry of z.wildTable) {
      roll -= entry.weight;
      if (roll <= 0) {
        picked = entry;
        break;
      }
    }

    const lv =
      picked.minLv + Math.floor(Math.random() * (picked.maxLv - picked.minLv + 1));
    const wildMon = createCreatureInstance(picked.speciesId, lv, {
      hasShinyCharm,
      caughtZone: z.name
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
        const now = Date.now();
        if (now - blahaLockToastAtRef.current > 1500) {
          blahaLockToastAtRef.current = now;
          soundFx.playSelect();
          setStatusBanner('A Blaha Lujza tér felé vezető út egyelőre le van zárva — a demo még nem tartalmazza.');
        }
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
    }
    if (enc.forintReward && enc.forintReward > 0 && payCost === 0) {
      setForint((f) => f + enc.forintReward!);
    }
    const rewardItemId = payCost > 0 ? enc.giftItemId : enc.itemId;
    const rewardItemCount = payCost > 0 ? enc.giftItemCount ?? 1 : enc.itemCount ?? 1;
    if (rewardItemId && ITEMS[rewardItemId]) {
      setInventory((prev) => ({
        ...prev,
        [rewardItemId]: (prev[rewardItemId] || 0) + rewardItemCount
      }));
    }
    setClearedEncounters((prev) => ({ ...prev, [enc.key]: true }));
    soundFx.playCoin();
    if (customMessage) {
      setStatusBanner(customMessage);
    } else if (enc.flavorText) {
      setStatusBanner(enc.flavorText);
    }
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
    // Exhaust this pile for exactly 1 minute (full opacity, motionless)
    setPanelSpotCooldowns((prev) => ({
      ...prev,
      [spot.clearKey]: now + PANEL_SPOT_COOLDOWN_MS
    }));
    if (spot.outcome === 'bottles') {
      const loot = rollBottleLoot();
      setRepontBag((prev) => ({
        pet: prev.pet + loot.pet,
        alu: prev.alu + loot.alu,
        glass: prev.glass + loot.glass
      }));
      let bonusText = '';
      if (spot.bonusItemId && ITEMS[spot.bonusItemId]) {
        const bId = spot.bonusItemId;
        setInventory((prev) => ({
          ...prev,
          [bId]: (prev[bId] || 0) + 1
        }));
        bonusText = ` + 1x ${ITEMS[bId].shortName}`;
      }
      soundFx.playCoin();
      setStatusBanner(
        `Találtál: ${formatBagSummary(loot)}${bonusText}! Vidd el a REpont automatához (parkoló, trafik mellett balra)!`
      );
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
    setRepontBag((prev) => ({
      pet: Math.max(0, prev.pet - params.returnedPet),
      alu: Math.max(0, prev.alu - params.returnedAlu),
      glass: Math.max(0, prev.glass - params.returnedGlass)
    }));
    if (params.payoutForint > 0) {
      setForint((f) => f + params.payoutForint);
    }
    if (params.payoutMethod === 'charity') {
      setRepontDonatedTotal((v) => v + params.receipt.totalForint);
    }
    if (params.charityRewardItemId) {
      const rId = params.charityRewardItemId;
      setInventory((prev) => ({
        ...prev,
        [rId]: (prev[rId] || 0) + 1
      }));
    }
    setRepontHistory((prev) => [params.receipt, ...prev].slice(0, 30));
    setStepsSinceRepont(0);
    setStatusBanner(params.statusText);
  };

  const handleClaimSecret = (reward: PanelSecretReward) => {
    if (claimedGifts[reward.flagId]) return;
    setClaimedGifts((prev) => ({ ...prev, [reward.flagId]: true }));
    if (reward.forint) {
      setForint((f) => f + reward.forint!);
    }
    if (reward.itemId) {
      const addCount = reward.count ?? 1;
      setInventory((prev) => ({
        ...prev,
        [reward.itemId!]: (prev[reward.itemId!] || 0) + addCount
      }));
    }
    soundFx.playCoin();
    setStatusBanner(`Titkos lelet! ${reward.foundText.replace(/^[„"]|[”"]$/g, '')}`);
  };

  const handleInteractNpc = (npc: MapNpc) => {
    // Handle one-time item gift
    if (npc.givesGiftItem && !claimedGifts[npc.givesGiftItem.flagId]) {
      const { itemId, count, flagId } = npc.givesGiftItem;
      setClaimedGifts((prev) => ({ ...prev, [flagId]: true }));
      setInventory((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + count }));
      soundFx.playCoin();
    }

    if (npc.spriteVariant === 'clue_note' && npc.id !== 'storage_locked_gate') {
      soundFx.playMysteryWhistle();
    }

    if (npc.trainerTeam && defeatedTrainers[npc.id]) {
      setActiveDialogue({
        speaker: npc.name,
        role: npc.role,
        lines: [
          ZONES[zoneId].ambientTheme === 'panel'
            ? '„Meggyőztél, mehetsz lefelé! Valaki viszont tényleg furcsa síppal csalta ide a csapatot...”'
            : '„Rendben van, ma már igazoltattalak, mehetsz tovább békében!”'
        ],
        lineIdx: 0
      });
      return;
    }

    setActiveDialogue({
      speaker: npc.name,
      role: npc.role,
      lines: npc.dialogue,
      lineIdx: 0,
      npc
    });
  };

  const handleAdvanceDialogue = () => {
    if (!activeDialogue) return;
    soundFx.playSelect();

    if (activeDialogue.lineIdx < activeDialogue.lines.length - 1) {
      setActiveDialogue({
        ...activeDialogue,
        lineIdx: activeDialogue.lineIdx + 1
      });
      return;
    }

    const npc = activeDialogue.npc;
    setActiveDialogue(null);

    if (!npc) return;

    if (npc.trainerTeam && !defeatedTrainers[npc.id]) {
      const enemyTeam = npc.trainerTeam.map((t) =>
        createCreatureInstance(t.speciesId, t.level, {
          forceShiny: Boolean(t.isShiny),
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
  };

  const handleConsumeItem = (itemId: string) => {
    setInventory((prev) => ({
      ...prev,
      [itemId]: Math.max(0, (prev[itemId] || 0) - 1)
    }));
  };

  const handleCatchCreature = (caught: CreatureInstance) => {
    markDexCaught(caught.speciesId, caught.isShiny);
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
          : koId
          ? `Győzelem (+${forintEarned} Ft)! A csöves elrohant a kijárat felé — holnapig csak a szőnyege marad ott!`
          : streakBonusFt > 0 ? `Győzelem (+${forintEarned + streakBonusFt} Ft, széria bónusz!)` : `Győzelem! Zsákmányoltál +${forintEarned} forintot!`
      );
    }

    setActiveBattle(null);
    setActiveShrineId(null);
  };

  const handleBuyItem = (itemId: string, quantity: number) => {
    const item = ITEMS[itemId];
    if (!item) return;
    const totalCost = item.price * quantity;
    if (forint < totalCost) return;

    soundFx.playCoin();
    setForint((f) => f - totalCost);
    setInventory((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + quantity
    }));
    setStatusBanner(`Megvásároltad a Trafikban: ${quantity}x ${item.shortName}!`);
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
    ? 'title'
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
    if (activeMusicTrack === 'none' && isShowingIntro) {
      // Fade out completely when the key-jingle starts and stay silent until starter selection
      musicPlayer.setTrack('none', { fadeOutMs: 750 });
      return;
    }
    musicPlayer.setTrack(activeMusicTrack, { fadeInMs: 900, fadeOutMs: 800 });
  }, [activeMusicTrack, isShowingIntro]);

  useEffect(() => {
    musicPlayer.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    musicPlayer.setDucked(Boolean(activeBattle));
  }, [activeBattle]);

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
          onSplashComplete={() => setHasSeenMenuSplash(true)}
          onContinueGame={() => startGameWithBootTransition('continue')}
          onStartIntroStory={() => startGameWithBootTransition('new')}
        />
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
            : 'flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-5 pb-24'
        }
      >
        {activeBattle ? (
          <BattleArena
            battle={activeBattle}
            ambientTheme={ZONES[zoneId].ambientTheme}
            gameMinutes={gameMinutes}
            season={season}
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
                onTriggerHealStand={handleInteractHealStand}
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
                onUseRepont={handleUseRepont}
                repontBagCount={getRepontTotalCount(repontBag)}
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
                encounterStreak={encounterStreak}
                dailyEvent={dailyEvent}
                onStartWorldEncounterBattle={handleStartWorldEncounterBattle}
                onClaimWorldEncounterReward={handleClaimWorldEncounterReward}
                onInteractPanelSpot={handleInteractPanelSpot}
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

            {activeTab === 'shop' && (
              <TrafikShopView
                forint={forint}
                inventory={inventory}
                onBuyItem={handleBuyItem}
              />
            )}

            {activeTab === 'dex' && <CsovidexView csovidex={csovidex} />}

            {activeTab === 'guide' && <GuideView onResetGame={handleResetGame} />}
          </>
        )}
      </main>

      {/* Single persistent UI element: bottom-right Phone button + smartphone app launcher */}
      {!activeBattle && (
        <>
          {smsToast && !bagOpen && (
            <div className="fixed bottom-23 right-4 z-[3190] w-[min(300px,calc(100vw-2rem))] rounded-2xl bg-[#0e1422]/96 border-2 border-red-400/80 shadow-[0_14px_40px_rgba(0,0,0,0.88),0_0_20px_rgba(239,68,68,0.28)] p-3 text-left animate-thought-pop">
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
                    <span className="font-pixel text-[11px] text-red-300 truncate">
                      Új SMS · {smsToast.sender}
                    </span>
                    <span className="font-mono-num text-[9px] text-slate-300 shrink-0">
                      {smsToast.timeText}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-100/95 leading-snug mt-1 line-clamp-2">
                    {smsToast.preview}
                  </p>
                  <span className="inline-block text-[10px] font-semibold text-amber-300 mt-1">
                    Megnyitás ›
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSmsToast(null)}
                  aria-label="Értesítés bezárása"
                  className="text-slate-400 hover:text-white text-xs font-bold px-1 cursor-pointer"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          <GamePhoneButton
            open={bagOpen}
            gameMinutes={gameMinutes}
            season={season}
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
          <GamePhoneDrawer
            open={bagOpen}
            activeTab={activeTab}
            zoneId={zoneId}
            gameMinutes={gameMinutes}
            gameDay={gameDay}
            season={season}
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
      {bootOverlay}
    </div>
  );
}

export default App;
