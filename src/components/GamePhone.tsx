import React, { useEffect, useState } from 'react';
import {
  Ban,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Circle,
  Clock,
  CloudRain,
  CloudSun,
  Compass,
  Delete,
  FileSearch,
  Flower2,
  Gamepad2,
  HeartPulse,
  HelpCircle,
  Home,
  IdCard,
  Leaf,
  Lock,
  Map as MapIcon,
  MessageSquare,
  Moon,
  Package,
  Pause,
  Phone,
  PhoneCall,
  PhoneOff,
  Play,
  Recycle,
  ScrollText,
  Send,
  ShoppingBag,
  Signal,
  Smartphone,
  Snowflake,
  Sparkles,
  Square,
  Sun,
  Sunrise,
  Sunset,
  Train,
  Users,
  Volume2,
  VolumeX,
  Wifi,
  Wind,
  X
} from 'lucide-react';
import { ZONE_ORDER, ZONES } from '../data/maps';
import { CREATURES } from '../data/creatures';
import { ZONE_ROUTES, getRouteSummaryEntries } from '../data/kantoRoutes';
import {
  CAMPAIGN_ACTS,
  CampaignActId,
  DossierClue,
  EvaluatedQuest
} from '../data/quests';
import {
  ActiveTab,
  Checkpoint,
  CreatureInstance,
  PhoneCallLogEntry,
  PhoneContact,
  PhoneSmsReplyOption,
  PhoneSmsThread,
  PlayerBackstory,
  ZoneId
} from '../types/game';
import { DailyDistrictEvent } from '../data/worldEncounters';
import {
  DEFAULT_SEASON,
  SEASONS,
  SEASON_ORDER,
  SeasonId,
  formatGameClock,
  getSeasonPhaseJumps,
  getTimeOfDayLighting
} from '../utils/timeOfDay';
import {
  WEATHER_META_MAP,
  getThreeDayForecast,
  getTodayWeatherBlocks,
  type BattleWeatherId,
  type WeatherIconKey,
  type WorldWeatherState
} from '../utils/weather';
import {
  HR_CONTACT_ID,
  buildPhoneContacts,
  resolvePhoneCall
} from '../utils/phoneLogic';
import { soundFx } from '../utils/sound';
import { CreatureSprite } from './PixelSprites';

const SHORT_ZONE_LABELS: Record<ZoneId, string> = {
  room: 'Szoba',
  bathroom: 'Fürdő',
  panel: '4. em',
  panel_f3: '3. em',
  panel_lift: '2. em · Lift',
  panel_lobby: 'Földszint',
  panel_courtyard: 'Udvar',
  panel_storage: 'Tároló',
  panel_zugkocsma: 'Zugkocsma',
  panel_parking: 'Parkoló',
  panel_garages: 'Garázsok',
  panel_garage4: 'Zacis',
  panel_trafik: 'Trafik',
  panel_playground: 'Játszótér',
  blaha: 'Blaha',
  kobanya: 'Kőbánya',
  hortobagy: 'Hortobágy',
  matra_balaton: 'Mátra–Balaton'
};

export type PhoneScreen =
  | 'home'
  | 'travel'
  | 'clock'
  | 'weather'
  | 'profile'
  | 'quests'
  | 'sms'
  | 'sms_thread'
  | 'calls'
  | 'calling';

type CallsTab = 'contacts' | 'dialpad' | 'log';

const DIALPAD_KEYS: { digit: string; letters: string }[] = [
  { digit: '1', letters: '∞' },
  { digit: '2', letters: 'ABC' },
  { digit: '3', letters: 'DEF' },
  { digit: '4', letters: 'GHI' },
  { digit: '5', letters: 'JKL' },
  { digit: '6', letters: 'MNO' },
  { digit: '7', letters: 'PQRS' },
  { digit: '8', letters: 'TUV' },
  { digit: '9', letters: 'WXYZ' },
  { digit: '*', letters: '' },
  { digit: '0', letters: '+' },
  { digit: '#', letters: '' }
];

interface GamePhoneDrawerProps {
  open: boolean;
  activeTab: ActiveTab;
  zoneId: ZoneId;
  gameMinutes: number;
  gameDay?: number;
  season?: SeasonId;
  weather?: WorldWeatherState;
  timePaused: boolean;
  dailyEvent?: DailyDistrictEvent;
  encounterStreak?: number;
  leadCreature: CreatureInstance;
  leadSpeciesName: string;
  forint: number;
  totalCaught: number;
  totalSpecies: number;
  totalBaits: number;
  hasShinyCharm: boolean;
  activeCheckpoint: Checkpoint;
  muted: boolean;
  showDpad: boolean;
  showLegend: boolean;
  playerName?: string;
  playerBackstory?: PlayerBackstory;
  smsThreads?: PhoneSmsThread[];
  callLog?: PhoneCallLogEntry[];
  evaluatedQuests?: EvaluatedQuest[];
  dossierClues?: DossierClue[];
  trackedQuestId?: string | null;
  foundWhistleNote?: boolean;
  act1Complete?: boolean;
  onTrackQuest?: (questId: string) => void;
  initialScreen?: PhoneScreen;
  initialThreadId?: string | null;
  onMarkThreadRead?: (threadId: string) => void;
  onSendSmsReply?: (threadId: string, option: PhoneSmsReplyOption) => void;
  onRecordCall?: (entry: PhoneCallLogEntry) => void;
  onClose: () => void;
  onSelectTab: (tab: ActiveTab) => void;
  onTravelZone: (zId: ZoneId) => void;
  onSetGameMinutes: (next: number) => void;
  onSetSeason?: (next: SeasonId) => void;
  onToggleTimePaused: () => void;
  onQuickHeal: () => void;
  onUseRepont: () => void;
  onQuickWildEncounter: () => void;
  onRestInBed: () => void;
  onToggleMirror: () => void;
  onToggleDpad: () => void;
  onToggleLegend: () => void;
  onToggleMute: () => void;
  onGoToTitle: () => void;
  onOpenMultiplayer?: () => void;
  mpConnected?: boolean;
  hasMpInvite?: boolean;
}

const PhaseIcon: React.FC<{ phaseId: string; className?: string }> = ({
  phaseId,
  className = 'w-4 h-4'
}) => {
  if (phaseId === 'dawn') return <Sunrise className={className} />;
  if (phaseId === 'golden' || phaseId === 'dusk') return <Sunset className={className} />;
  if (phaseId === 'morning' || phaseId === 'day') return <Sun className={className} />;
  return <Moon className={className} />;
};

const SeasonIcon: React.FC<{ season: SeasonId; className?: string }> = ({
  season,
  className = 'w-3.5 h-3.5'
}) => {
  if (season === 'spring') return <Flower2 className={className} />;
  if (season === 'summer') return <Sun className={className} />;
  if (season === 'autumn') return <Leaf className={className} />;
  return <Snowflake className={className} />;
};

const WeatherBadgeIcon: React.FC<{ icon: WeatherIconKey; className?: string }> = ({
  icon,
  className = 'w-4 h-4'
}) => {
  if (icon === 'sun') return <Sun className={`${className} text-amber-300`} />;
  if (icon === 'rain') return <CloudRain className={`${className} text-sky-300`} />;
  if (icon === 'sand') return <Wind className={`${className} text-yellow-300`} />;
  if (icon === 'snow') return <Snowflake className={`${className} text-cyan-200`} />;
  return null;
};

/** Classic mid-range Android horizontal battery icon with charge fill. */
const AndroidBatteryIcon: React.FC<{ pct?: number }> = ({ pct = 68 }) => (
  <span className="inline-flex items-center gap-0.5 text-[9.5px] font-mono-num text-white/90 leading-none">
    <span>{pct}%</span>
    <span className="relative inline-flex items-center w-[18px] h-[9.5px] rounded-[2px] border border-white/75 p-[1px]">
      <span
        className="block h-full rounded-[1px] bg-white/90"
        style={{ width: `${Math.max(10, Math.min(100, pct))}%` }}
      />
      <span
        aria-hidden="true"
        className="absolute -right-[2.5px] top-1/2 -translate-y-1/2 w-[2px] h-[4px] rounded-r-[1px] bg-white/70"
      />
    </span>
  </span>
);

export const GamePhoneButton: React.FC<{
  open: boolean;
  gameMinutes: number;
  season?: SeasonId;
  weather?: WorldWeatherState;
  unreadSmsCount?: number;
  inline?: boolean;
  onClick: () => void;
}> = ({
  open,
  gameMinutes,
  season = DEFAULT_SEASON,
  weather,
  unreadSmsCount = 0,
  inline = false,
  onClick
}) => {
  const tod = getTimeOfDayLighting(gameMinutes, season);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        open
          ? 'Telefon elrakása'
          : `Telefon megnyitása (${tod.clockText})${
              unreadSmsCount > 0 ? ` — ${unreadSmsCount} új SMS` : ''
            }`
      }
      title={open ? 'Bezárás (Esc / P)' : `Telefon · ${tod.clockText} (P / B / Tab)`}
      className={`${inline ? 'relative' : 'fixed bottom-4 right-4 z-[3200]'} h-14 rounded-xl border flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
        open
          ? 'w-14 bg-amber-400 text-slate-950 border-amber-200'
          : 'pl-3 pr-2 gap-2.5 bg-[#0e1422]/88 hover:bg-[#162036]/95 text-slate-100 border-amber-400/50 hover:border-amber-300/90'
      }`}
    >
      {!open && unreadSmsCount > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[22px] h-[22px] px-1 rounded-full border-2 border-[#0e1422] bg-red-600 text-white font-mono-num text-[12px] font-bold leading-none flex items-center justify-center">
          {unreadSmsCount}
        </span>
      )}
      {open ? (
        <X className="w-6 h-6 stroke-[2.5]" />
      ) : (
        <>
          <span className="flex items-center gap-1.5 font-mono-num text-[14px] font-semibold leading-none text-slate-100">
            {weather && weather.outsideId !== 'clear' && (
              <WeatherBadgeIcon icon={weather.outsideMeta.icon} className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{tod.clockText}</span>
          </span>
          <span
            className="w-9 h-9 rounded-lg border border-white/20 flex items-center justify-center shadow-inner"
            style={{
              background: `linear-gradient(155deg, ${tod.phoneSkyFrom}, ${tod.phoneSkyTo})`
            }}
          >
            <Smartphone className="w-5 h-5 text-white drop-shadow" />
          </span>
        </>
      )}
    </button>
  );
};

export const GamePhoneDrawer: React.FC<GamePhoneDrawerProps> = ({
  open,
  activeTab,
  zoneId,
  gameMinutes,
  gameDay = 1,
  season = DEFAULT_SEASON,
  weather,
  timePaused,
  dailyEvent,
  encounterStreak = 0,
  leadCreature,
  leadSpeciesName,
  forint,
  totalCaught,
  totalSpecies,
  totalBaits,
  hasShinyCharm,
  activeCheckpoint,
  muted,
  showDpad,
  showLegend,
  playerName,
  playerBackstory,
  smsThreads = [],
  callLog = [],
  evaluatedQuests = [],
  dossierClues = [],
  trackedQuestId = null,
  foundWhistleNote = false,
  act1Complete = false,
  onTrackQuest,
  initialScreen,
  initialThreadId = null,
  onMarkThreadRead,
  onSendSmsReply,
  onRecordCall,
  onClose,
  onSelectTab,
  onTravelZone,
  onSetGameMinutes,
  onSetSeason,
  onToggleTimePaused,
  onQuickHeal,
  onUseRepont,
  onQuickWildEncounter,
  onRestInBed,
  onToggleMirror,
  onToggleDpad,
  onToggleLegend,
  onToggleMute,
  onGoToTitle,
  onOpenMultiplayer,
  mpConnected = false,
  hasMpInvite = false
}) => {
  const [screen, setScreen] = useState<PhoneScreen>('home');
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [callsTab, setCallsTab] = useState<CallsTab>('contacts');
  const [questActTab, setQuestActTab] = useState<CampaignActId>('act1');
  const [questViewMode, setQuestViewMode] = useState<'list' | 'dossier'>('list');
  const [travelViewMode, setTravelViewMode] = useState<'travel' | 'routes'>('travel');
  const [inspectedRouteZone, setInspectedRouteZone] = useState<ZoneId>(zoneId);
  const [selectedWeatherGuide, setSelectedWeatherGuide] = useState<BattleWeatherId>('sunnyday');
  const [dialValue, setDialValue] = useState<string>('');
  const [activeCall, setActiveCall] = useState<{
    name: string;
    number: string;
    contact?: PhoneContact;
    phase: 'ringing' | 'ended';
    result?: { status: PhoneCallLogEntry['status']; transcript: string };
  } | null>(null);
  const callTimerRef = React.useRef<number | null>(null);

  const clearCallTimer = () => {
    if (callTimerRef.current !== null) {
      window.clearTimeout(callTimerRef.current);
      callTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) {
      clearCallTimer();
      setActiveCall(null);
      setScreen('home');
      return;
    }
    if (initialScreen === 'sms_thread' && initialThreadId) {
      setActiveThreadId(initialThreadId);
      setScreen('sms_thread');
      onMarkThreadRead?.(initialThreadId);
    } else if (initialScreen) {
      setScreen(initialScreen);
    }
    setInspectedRouteZone(zoneId);
  }, [open, initialScreen, initialThreadId, zoneId]);

  useEffect(() => {
    return () => clearCallTimer();
  }, []);

  if (!open) return null;

  const contacts = buildPhoneContacts(playerBackstory);
  const unreadThreads = smsThreads.filter((t) => t.unread);
  const unreadSmsCount = unreadThreads.length;
  const activeThread = smsThreads.find((t) => t.id === activeThreadId) || null;
  const hrThread = smsThreads.find((t) => t.contactId === HR_CONTACT_ID);
  const hrBlocked = Boolean(hrThread?.blocked);

  const startCall = (targetNumber: string, matchedContact?: PhoneContact) => {
    const cleanNum = targetNumber.trim();
    if (!cleanNum) return;
    clearCallTimer();
    const digits = cleanNum.replace(/[^\d+]/g, '');
    const contact =
      matchedContact ??
      contacts.find((c) => c.number.replace(/[^\d+]/g, '') === digits);
    const displayName = contact ? contact.name : cleanNum;
    const displayNumber = contact ? contact.number : cleanNum;

    setActiveCall({
      name: displayName,
      number: displayNumber,
      contact,
      phase: 'ringing'
    });
    setScreen('calling');

    const resolution = resolvePhoneCall(displayNumber, contact, hrBlocked, playerBackstory, {
      foundWhistleNote,
      act1Complete
    });
    if (resolution.status === 'letiltva' || resolution.status === 'nincs kapcsolat') {
      soundFx.playPhoneBusy();
      setActiveCall({
        name: displayName,
        number: displayNumber,
        contact,
        phase: 'ended',
        result: resolution
      });
      onRecordCall?.({
        id: `call_${Date.now()}`,
        contactId: contact?.id,
        name: displayName,
        number: displayNumber,
        timeText: formatGameClock(gameMinutes),
        day: gameDay,
        status: resolution.status,
        transcript: resolution.transcript
      });
      return;
    }

    soundFx.playPhoneRing();
    callTimerRef.current = window.setTimeout(() => {
      if (resolution.status === 'foglalt') soundFx.playPhoneBusy();
      else soundFx.playSelect();
      setActiveCall({
        name: displayName,
        number: displayNumber,
        contact,
        phase: 'ended',
        result: resolution
      });
      onRecordCall?.({
        id: `call_${Date.now()}`,
        contactId: contact?.id,
        name: displayName,
        number: displayNumber,
        timeText: formatGameClock(gameMinutes),
        day: gameDay,
        status: resolution.status,
        transcript: resolution.transcript
      });
    }, 1500);
  };

  const openSmsThread = (threadId: string) => {
    setActiveThreadId(threadId);
    setScreen('sms_thread');
    onMarkThreadRead?.(threadId);
  };

  const handleNavBack = () => {
    soundFx.playMenuMove();
    if (screen === 'calling') {
      clearCallTimer();
      setActiveCall(null);
      setScreen('calls');
    } else if (screen === 'sms_thread') {
      setScreen('sms');
    } else if (screen !== 'home') {
      setScreen('home');
    } else {
      onClose();
    }
  };

  const zone = ZONES[zoneId];
  const tod = getTimeOfDayLighting(gameMinutes, season);
  const seasonCfg = SEASONS[season];
  const seasonJumps = getSeasonPhaseJumps(season);
  const hpPct = Math.max(0, Math.min(100, (leadCreature.currentHp / leadCreature.maxHp) * 100));

  const contextAction =
    zoneId === 'room'
      ? {
          label: 'Ágy',
          bg: 'from-emerald-500 to-teal-600',
          icon: <HeartPulse className="w-[21px] h-[21px]" />,
          onClick: () => {
            onRestInBed();
            onClose();
          }
        }
      : zoneId === 'bathroom'
      ? {
          label: 'Tükör',
          bg: 'from-amber-400 to-orange-500',
          icon: <Sparkles className="w-[21px] h-[21px]" />,
          onClick: () => {
            onToggleMirror();
            onClose();
          }
        }
      : {
          label: 'Cserkész',
          bg: 'from-emerald-500 to-green-700',
          icon: <Compass className="w-[21px] h-[21px]" />,
          onClick: () => {
            onQuickWildEncounter();
            onClose();
          }
        };

  // Main Android home launcher grid (secondary utilities; core apps live in the bottom dock!)
  const launcherIcons: {
    id: string;
    label: string;
    icon: React.ReactNode;
    gradient: string;
    badge?: number;
    active?: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'quests',
      label: 'Történet',
      icon: <ScrollText className="w-[21px] h-[21px]" />,
      gradient: 'from-amber-400 to-orange-600',
      onClick: () => {
        soundFx.playSelect();
        setScreen('quests');
      }
    },
    {
      id: 'bag',
      label: 'Táska',
      icon: <Package className="w-[21px] h-[21px]" />,
      gradient: 'from-amber-400 to-yellow-600',
      active: activeTab === 'bag',
      onClick: () => {
        onSelectTab('bag');
        onClose();
      }
    },
    {
      id: 'shop',
      label: 'Trafik',
      icon: <ShoppingBag className="w-[21px] h-[21px]" />,
      gradient: 'from-orange-400 to-red-600',
      active: activeTab === 'shop',
      onClick: () => {
        onSelectTab('shop');
        onClose();
      }
    },
    {
      id: 'dex',
      label: 'Csövidex',
      icon: <BookOpen className="w-[21px] h-[21px]" />,
      gradient: 'from-sky-400 to-blue-600',
      active: activeTab === 'dex',
      onClick: () => {
        onSelectTab('dex');
        onClose();
      }
    },
    {
      id: 'travel',
      label: 'MÁV',
      icon: <Train className="w-[21px] h-[21px]" />,
      gradient: 'from-indigo-400 to-indigo-700',
      onClick: () => setScreen('travel')
    },
    {
      id: 'clock',
      label: 'Óra',
      icon: <Clock className="w-[21px] h-[21px]" />,
      gradient: 'from-violet-400 to-purple-700',
      onClick: () => setScreen('clock')
    },
    {
      id: 'weather',
      label: 'Időjárás',
      icon: <CloudSun className="w-[21px] h-[21px]" />,
      gradient: 'from-sky-400 to-cyan-700',
      onClick: () => {
        if (weather && weather.outsideId !== 'clear') {
          setSelectedWeatherGuide(weather.outsideId);
        }
        setScreen('weather');
      }
    },
    {
      id: 'ctx',
      label: contextAction.label,
      icon: contextAction.icon,
      gradient: contextAction.bg,
      onClick: contextAction.onClick
    },
    {
      id: 'langos',
      label: 'Lángos',
      icon: <HeartPulse className="w-[21px] h-[21px]" />,
      gradient: 'from-rose-400 to-red-600',
      onClick: () => {
        onQuickHeal();
        onClose();
      }
    },
    {
      id: 'repont',
      label: 'REpont',
      icon: <Recycle className="w-[21px] h-[21px]" />,
      gradient: 'from-cyan-400 to-teal-600',
      onClick: () => {
        onUseRepont();
        onClose();
      }
    },
    ...(onOpenMultiplayer
      ? [
          {
            id: 'online',
            label: 'Online',
            icon: mpConnected ? (
              <Wifi className="w-[21px] h-[21px]" />
            ) : (
              <Users className="w-[21px] h-[21px]" />
            ),
            gradient: mpConnected
              ? 'from-emerald-400 to-teal-700'
              : 'from-sky-500 to-indigo-700',
            badge: hasMpInvite ? 1 : undefined,
            onClick: () => {
              onClose();
              onOpenMultiplayer();
            }
          }
        ]
      : []),
    {
      id: 'guide',
      label: 'Súgó',
      icon: <HelpCircle className="w-[21px] h-[21px]" />,
      gradient: 'from-teal-400 to-emerald-700',
      active: activeTab === 'guide',
      onClick: () => {
        onSelectTab('guide');
        onClose();
      }
    },
    {
      id: 'dpad',
      label: showDpad ? 'Pad: Be' : 'Irányító',
      icon: <Gamepad2 className="w-[21px] h-[21px]" />,
      gradient: showDpad ? 'from-amber-400 to-amber-600' : 'from-slate-500 to-slate-700',
      active: showDpad,
      onClick: () => {
        onToggleDpad();
        onClose();
      }
    },
    {
      id: 'legend',
      label: 'Jelmagy.',
      icon: <MapIcon className="w-[21px] h-[21px]" />,
      gradient: showLegend ? 'from-slate-200 to-slate-400 text-slate-950' : 'from-slate-500 to-slate-700',
      active: showLegend,
      onClick: () => {
        onToggleLegend();
        onClose();
      }
    },
    {
      id: 'sound',
      label: muted ? 'Néma' : '8-bit',
      icon: muted ? <VolumeX className="w-[21px] h-[21px]" /> : <Volume2 className="w-[21px] h-[21px]" />,
      gradient: muted ? 'from-slate-600 to-slate-800' : 'from-fuchsia-500 to-purple-700',
      onClick: () => onToggleMute()
    },
    {
      id: 'menu',
      label: 'Főmenü',
      icon: <Home className="w-[21px] h-[21px]" />,
      gradient: 'from-amber-500 to-orange-700',
      onClick: () => {
        onClose();
        onGoToTitle();
      }
    }
  ];

  // Authentic Android 4-icon pinned bottom dock
  const dockIcons: {
    id: string;
    label: string;
    icon: React.ReactNode;
    gradient: string;
    badge?: number;
    active?: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'calls',
      label: 'Hívás',
      icon: <Phone className="w-5 h-5" />,
      gradient: 'from-emerald-400 to-green-600',
      onClick: () => {
        soundFx.playSelect();
        setScreen('calls');
      }
    },
    {
      id: 'sms',
      label: 'Üzenetek',
      icon: <MessageSquare className="w-5 h-5" />,
      gradient: 'from-sky-400 to-blue-600',
      badge: unreadSmsCount > 0 ? unreadSmsCount : undefined,
      onClick: () => {
        soundFx.playSelect();
        if (unreadThreads.length === 1 && smsThreads.length === 1) {
          openSmsThread(unreadThreads[0].id);
        } else {
          setScreen('sms');
        }
      }
    },
    {
      id: 'map',
      label: 'Térkép',
      icon: <MapIcon className="w-5 h-5" />,
      gradient: 'from-amber-400 to-orange-600',
      active: activeTab === 'map',
      onClick: () => {
        onSelectTab('map');
        onClose();
      }
    },
    {
      id: 'party',
      label: 'Csapat',
      icon: <Users className="w-5 h-5" />,
      gradient: 'from-teal-400 to-emerald-600',
      active: activeTab === 'party',
      onClick: () => {
        onSelectTab('party');
        onClose();
      }
    }
  ];

  const isHome = screen === 'home';

  return (
    <div
      className="fixed inset-0 z-[3100] bg-slate-950/75 flex items-end justify-end p-3 sm:p-5 pb-22"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Mid-range Android Smartphone Chassis (matte graphite frame, side buttons, subtle bottom chin) */}
      <div className="relative flex items-center animate-thought-pop">
        <div
          className="relative w-[min(94vw,460px)] h-[min(84vh,780px)] rounded-[36px] p-[6px] pb-[5px] flex flex-col select-none"
          style={{
            background: 'linear-gradient(155deg, #4b5463 0%, #2a303b 32%, #1b2029 100%)',
            boxShadow:
              '0 28px 70px rgba(0,0,0,0.92), inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.65)'
          }}
        >
          {/* Side physical hardware buttons (volume rocker + power button) */}
          <div
            aria-hidden="true"
            className="absolute -right-[3px] top-[108px] w-[3px] h-[54px] rounded-r bg-[#3b4351] shadow"
          />
          <div
            aria-hidden="true"
            className="absolute -right-[3px] top-[182px] w-[3px] h-[30px] rounded-r bg-[#3b4351] shadow"
          />

          {/* Subtle top earpiece slit in bezel */}
          <div
            aria-hidden="true"
            className="absolute top-[2px] left-1/2 -translate-x-1/2 w-12 h-[2px] rounded-full bg-black/75 z-20"
          />

          {/* Inner OLED/LCD Display Screen */}
          <div className="relative flex-1 rounded-[26px] overflow-hidden flex flex-col bg-[#0d111a] border border-black/80">
            {/* Android Punch-Hole Status Bar */}
            <div
              className="relative z-10 h-7 px-3.5 flex items-center justify-between text-[10.5px] font-sans text-white/95 shrink-0"
              style={{
                background: isHome
                  ? 'linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 100%)'
                  : '#111622'
              }}
            >
              {/* Left: Time + tiny notification icon */}
              <div className="flex items-center gap-1.5 font-mono-num font-semibold tracking-tight">
                <span>{tod.clockText}</span>
                {unreadSmsCount > 0 && (
                  <MessageSquare className="w-3 h-3 text-sky-300 fill-sky-300/25" />
                )}
              </div>

              {/* Center: Classic mid-range Android punch-hole selfie camera */}
              <div
                aria-hidden="true"
                className="w-[10px] h-[10px] rounded-full bg-[#020305] ring-1 ring-slate-600/80 shadow-[inset_0_0_2px_rgba(96,165,250,0.55)]"
              />

              {/* Right: Wi-Fi, 4G signal, Battery % */}
              <div className="flex items-center gap-1 text-white/90">
                <Wifi className="w-3 h-3" />
                <span className="text-[8.5px] font-bold tracking-tighter leading-none">4G</span>
                <Signal className="w-3 h-3" />
                <AndroidBatteryIcon pct={74} />
              </div>
            </div>

            {/* Active Screen Surface */}
            <div
              className="flex-1 overflow-y-auto flex flex-col text-[#f1f3f6] -mt-7 pt-7"
              style={{
                background: isHome
                  ? `radial-gradient(circle at 82% 20%, rgba(251,191,36,0.20) 0%, transparent 48%), radial-gradient(circle at 18% 72%, rgba(56,189,248,0.16) 0%, transparent 52%), linear-gradient(170deg, ${tod.phoneSkyFrom} 0%, ${tod.phoneSkyTo} 38%, #101624 72%, #0c101a 100%)`
                  : '#111622'
              }}
            >
              {screen === 'home' && (
                <div className="flex-1 flex flex-col justify-between px-3.5 pt-2 pb-2 gap-2">
                  {/* Top Widget Area: One UI / Pixel At-a-Glance Digital Clock */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setScreen('clock')}
                      className="w-full px-1 pt-2 pb-1 text-left cursor-pointer group"
                    >
                      <div className="flex items-end justify-between gap-2">
                        <div className="font-sans text-[44px] font-light leading-none tracking-tight text-white drop-shadow-md">
                          {tod.clockText}
                        </div>
                        <div className="text-right pb-1">
                          <div className="text-[10.5px] font-semibold text-amber-200 flex items-center justify-end gap-1">
                            <PhaseIcon phaseId={tod.phaseId} className="w-3.5 h-3.5" />
                            <span>{SHORT_ZONE_LABELS[zoneId]}</span>
                          </div>
                          <div className="text-[9.5px] text-white/70">
                            {gameDay}. nap · {seasonCfg.label}
                          </div>
                        </div>
                      </div>
                      <div className="text-[10.5px] text-white/80 mt-1 flex items-center gap-1.5">
                        <span>{tod.phaseLabel}</span>
                        {timePaused && (
                          <span className="px-1.5 py-0.5 rounded bg-black/35 text-[9px] text-amber-200">
                            Szünet
                          </span>
                        )}
                        <span className="text-white/45 group-hover:text-amber-200 transition-colors text-[9.5px]">
                          · Óra ›
                        </span>
                      </div>
                    </button>

                    {weather && (
                      <button
                        type="button"
                        onClick={() => {
                          if (weather.outsideId !== 'clear') {
                            setSelectedWeatherGuide(weather.outsideId);
                          }
                          setScreen('weather');
                        }}
                        className="w-full px-3 py-1.5 rounded-2xl bg-black/28 hover:bg-black/42 border border-white/12 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          {weather.outsideId !== 'clear' ? (
                            <WeatherBadgeIcon icon={weather.outsideMeta.icon} className="w-4 h-4 shrink-0" />
                          ) : (
                            <CloudSun className="w-4 h-4 shrink-0 text-slate-300" />
                          )}
                          <span className="text-[11px] font-medium text-white truncate">
                            {weather.outsideMeta.label}
                          </span>
                          <span className="text-[10px] text-white/55 shrink-0">
                            · ~{weather.nextShiftHours}ó
                          </span>
                        </div>
                        <span className="text-[10px] text-sky-200/90 shrink-0">
                          Időjárás ›
                        </span>
                      </button>
                    )}

                    {/* Android-style Notification Card for unread SMS */}
                    {unreadThreads.length > 0 && (
                      <button
                        type="button"
                        onClick={() => openSmsThread(unreadThreads[0].id)}
                        className="w-full px-3 py-2.5 rounded-[18px] bg-[#1a2232]/90 hover:bg-[#222c40]/95 border border-red-400/55 text-left transition-colors cursor-pointer shadow-lg backdrop-blur-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-sky-500/90 flex items-center justify-center shrink-0">
                            <MessageSquare className="w-3.5 h-3.5 text-white" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10.5px] font-bold text-white truncate">
                                {unreadThreads[0].senderName}
                              </span>
                              <span className="font-mono-num text-[9px] text-sky-300 shrink-0">
                                {unreadThreads[0].messages[0]?.timeText}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-200/90 truncate">
                              {unreadThreads[0].messages[unreadThreads[0].messages.length - 1]?.text.replace(/\n+/g, ' ')}
                            </div>
                          </div>
                        </div>
                      </button>
                    )}

                    {/* Material You Companion + Status Pill Widget */}
                    <div className="px-2.5 py-2 rounded-[20px] bg-[#151c2b]/72 border border-white/10 backdrop-blur-sm space-y-1.5">
                      <div className="flex items-center gap-2">
                        <div className="shrink-0 rounded-xl bg-black/45 border border-white/10 p-0.5">
                          <CreatureSprite
                            speciesId={leadCreature.speciesId}
                            isShiny={leadCreature.isShiny}
                            size={34}
                            showSparkles={false}
                            rimTheme={zone.ambientTheme}
                          />
                        </div>
                        <div className="min-w-0 flex-1 leading-tight">
                          <div className="flex items-baseline justify-between gap-1">
                            <span className="text-[11px] font-semibold text-white truncate">
                              {leadCreature.isShiny ? '★ ' : ''}
                              {leadSpeciesName} Lv.{leadCreature.level}
                            </span>
                            <span className="font-mono-num text-[11px] font-bold text-amber-300 shrink-0">
                              {forint.toLocaleString('hu-HU')} Ft
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-1">
                            <div className="flex-1 h-1.5 rounded-full bg-black/45 overflow-hidden">
                              <div
                                className={`h-full transition-all ${
                                  hpPct > 50 ? 'bg-emerald-400' : hpPct > 25 ? 'bg-amber-400' : 'bg-red-500'
                                }`}
                                style={{ width: `${hpPct}%` }}
                              />
                            </div>
                            <span className="font-mono-num text-[9px] text-slate-300 shrink-0">
                              {leadCreature.currentHp}/{leadCreature.maxHp}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-1 text-[9.5px] font-mono-num text-slate-300">
                            <div className="flex items-center gap-2">
                              <span>
                                Dex <strong className="text-emerald-300">{totalCaught}/{totalSpecies}</strong>
                              </span>
                              <span>
                                Csali <strong className="text-white">{totalBaits}</strong>
                              </span>
                              {hasShinyCharm && <span className="text-amber-300">★</span>}
                            </div>
                            {playerBackstory && (
                              <button
                                type="button"
                                onClick={() => setScreen('profile')}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white/10 hover:bg-amber-400/25 border border-white/15 text-[9px] font-semibold text-amber-200 cursor-pointer shrink-0"
                              >
                                <IdCard className="w-2.5 h-2.5" />
                                Személyi
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      {dailyEvent && (
                        <div className="pt-1 border-t border-white/8 flex items-center justify-between gap-2 text-[9.5px]">
                          <span className="font-semibold truncate" style={{ color: dailyEvent.accentHex }}>
                            {dailyEvent.title}
                          </span>
                          {encounterStreak > 0 && (
                            <span className="font-mono-num text-amber-300 shrink-0">
                              ×{encounterStreak}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Android 4-column Squircle App Grid */}
                  <div className="grid grid-cols-4 gap-x-2 gap-y-2.5 pt-1">
                    {launcherIcons.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={app.onClick}
                        className="flex flex-col items-center gap-1 group cursor-pointer"
                      >
                        <div
                          className={`relative w-[46px] h-[46px] rounded-[15px] bg-gradient-to-br ${app.gradient} flex items-center justify-center shadow-md transition-transform group-hover:scale-105 group-active:scale-95 ${
                            app.active ? 'ring-2 ring-amber-300 ring-offset-1 ring-offset-slate-950' : ''
                          }`}
                        >
                          {app.icon}
                          {app.badge && app.badge > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 border-2 border-[#161c28] text-white font-mono-num text-[9px] font-bold flex items-center justify-center shadow animate-pulse">
                              {app.badge}
                            </span>
                          )}
                        </div>
                        <span className="text-[9.5px] font-medium text-white/90 leading-none truncate max-w-full drop-shadow">
                          {app.label}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Android Pinned 4-Icon Favorites Dock */}
                  <div className="mt-1 px-2.5 py-2 rounded-[22px] bg-[#161c28]/72 border border-white/10 backdrop-blur-md grid grid-cols-4 gap-1.5">
                    {dockIcons.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={app.onClick}
                        title={app.label}
                        aria-label={app.label}
                        className="flex flex-col items-center gap-1 group cursor-pointer"
                      >
                        <div
                          className={`relative w-[46px] h-[46px] rounded-[15px] bg-gradient-to-br ${app.gradient} flex items-center justify-center shadow-md transition-transform group-hover:scale-105 group-active:scale-95 ${
                            app.active ? 'ring-2 ring-white/80' : ''
                          }`}
                        >
                          {app.icon}
                          {app.badge && app.badge > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 border-2 border-[#161c28] text-white font-mono-num text-[9px] font-bold flex items-center justify-center shadow">
                              {app.badge}
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {screen === 'travel' && (() => {
                const inspectedRoute = ZONE_ROUTES[inspectedRouteZone];
                const inspectedSummary = getRouteSummaryEntries(inspectedRouteZone);
                return (
                  <div className="p-3 space-y-2.5">
                    <div className="flex items-center gap-2 pb-1.5 border-b border-white/10">
                      <button
                        type="button"
                        onClick={() => setScreen('home')}
                        className="p-1 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer"
                        aria-label="Vissza"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <Train className="w-4 h-4 text-indigo-300" />
                      <span className="text-sm font-semibold text-white">MÁV & Route-ok</span>
                    </div>

                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0d121d] border border-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          soundFx.playMenuMove();
                          setTravelViewMode('travel');
                        }}
                        className={`py-1.5 rounded-lg text-[10.5px] font-semibold cursor-pointer transition-colors ${
                          travelViewMode === 'travel'
                            ? 'bg-indigo-500 text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Utazás
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundFx.playMenuMove();
                          setInspectedRouteZone(zoneId);
                          setTravelViewMode('routes');
                        }}
                        className={`py-1.5 rounded-lg text-[10.5px] font-semibold cursor-pointer transition-colors ${
                          travelViewMode === 'routes'
                            ? 'bg-amber-400 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Route-spawnok
                      </button>
                    </div>

                    {travelViewMode === 'travel' ? (
                      <>
                        <div className="px-3 py-2 rounded-2xl bg-emerald-950/55 border border-emerald-500/35 text-[10.5px] text-emerald-200 truncate">
                          Checkpoint: {activeCheckpoint.label}
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          {ZONE_ORDER.map((zId) => {
                            const active = zId === zoneId && activeTab === 'map';
                            const hasCp = activeCheckpoint.zoneId === zId;
                            const demoLocked = zId === 'blaha';
                            const route = ZONE_ROUTES[zId];
                            return (
                              <button
                                key={zId}
                                type="button"
                                onClick={() => {
                                  onTravelZone(zId);
                                  onClose();
                                }}
                                className={`px-2.5 py-2 rounded-2xl border text-left transition-colors cursor-pointer flex items-center gap-1.5 ${
                                  active
                                    ? 'bg-indigo-500 text-white border-indigo-300 font-bold'
                                    : demoLocked
                                    ? 'bg-[#181e2c] text-slate-400 border-red-500/30 hover:bg-[#1f2738]'
                                    : 'bg-[#181e2c] hover:bg-[#212a3d] text-slate-100 border-white/8'
                                }`}
                              >
                                {hasCp && (
                                  <span
                                    aria-hidden="true"
                                    className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                                      active ? 'bg-white' : 'bg-emerald-400'
                                    }`}
                                  />
                                )}
                                <div className="min-w-0 leading-tight">
                                  <div className="text-[11px] font-semibold truncate">
                                    {SHORT_ZONE_LABELS[zId]}
                                    {demoLocked ? ' · Zárva' : ''}
                                  </div>
                                  <div
                                    className={`text-[9px] truncate ${
                                      active ? 'text-indigo-100' : 'text-amber-300/85'
                                    }`}
                                  >
                                    {route.routeCode}
                                    {!route.isSafeZone ? ` · ${route.levelRangeLabel}` : ''}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-1">
                          {ZONE_ORDER.filter((z) => !ZONE_ROUTES[z].isSafeZone).map((zId) => {
                            const r = ZONE_ROUTES[zId];
                            const selected = zId === inspectedRouteZone;
                            const isHere = zId === zoneId;
                            return (
                              <button
                                key={zId}
                                type="button"
                                onClick={() => {
                                  soundFx.playMenuMove();
                                  setInspectedRouteZone(zId);
                                }}
                                className={`px-2 py-1 rounded-lg border text-[9.5px] font-semibold cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                                    : r.isExpansionPreview
                                    ? 'bg-[#141a26] text-slate-400 border-white/8 hover:text-slate-200'
                                    : 'bg-[#181f2e] text-slate-200 border-white/10 hover:border-amber-400/40'
                                }`}
                              >
                                {isHere ? '● ' : ''}
                                {SHORT_ZONE_LABELS[zId]}
                              </button>
                            );
                          })}
                        </div>

                        <div className="p-2.5 rounded-[18px] bg-[#181f2e] border border-amber-400/30 space-y-2">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11.5px] font-bold text-amber-200 truncate">
                                {inspectedRoute.displayLabel}
                              </span>
                              <span className="font-mono-num text-[9.5px] text-emerald-300 shrink-0">
                                {inspectedRoute.levelRangeLabel}
                              </span>
                            </div>
                            <div className="text-[9px] text-slate-400">
                              {inspectedRoute.kantoRef}
                              {inspectedRoute.isExpansionPreview ? ' · Hamarosan' : ''}
                            </div>
                            <p className="text-[9.5px] text-slate-300 leading-snug mt-1">
                              {inspectedRoute.description}
                            </p>
                          </div>

                          {inspectedSummary.length === 0 ? (
                            <div className="py-2 text-[10px] text-emerald-300">
                              Biztonságos zóna — itt nem spawnol vad Csövimon.
                            </div>
                          ) : (
                            <div className="space-y-1">
                              {inspectedSummary.map((entry) => {
                                const sp = CREATURES[entry.speciesId];
                                if (!sp) return null;
                                return (
                                  <div
                                    key={entry.speciesId}
                                    className={`flex items-center justify-between gap-2 px-2 py-1 rounded-xl border ${
                                      entry.isRare
                                        ? 'bg-amber-950/35 border-amber-400/45'
                                        : 'bg-black/30 border-white/6'
                                    }`}
                                  >
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <CreatureSprite
                                        speciesId={sp.id}
                                        size={24}
                                        showSparkles={false}
                                        staticFrame={true}
                                      />
                                      <div className="min-w-0 leading-tight">
                                        <div className="text-[10px] font-semibold text-white truncate">
                                          {sp.name}
                                        </div>
                                        <div className="text-[8.5px] font-mono-num text-slate-400">
                                          Lv.{entry.minLv === entry.maxLv ? entry.minLv : `${entry.minLv}–${entry.maxLv}`}
                                        </div>
                                      </div>
                                    </div>
                                    <span
                                      className={`font-mono-num text-[10px] font-bold shrink-0 ${
                                        entry.isRare ? 'text-amber-300' : 'text-sky-300'
                                      }`}
                                    >
                                      {entry.totalRate}%
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {inspectedRoute.fixedShrines && inspectedRoute.fixedShrines.length > 0 && (
                            <div className="pt-1.5 border-t border-white/10 space-y-1">
                              <div className="text-[9px] font-semibold uppercase tracking-wide text-purple-300">
                                Fix oltár (Kriptid)
                              </div>
                              {inspectedRoute.fixedShrines.map((sh) => {
                                const sp = CREATURES[sh.speciesId];
                                return (
                                  <div
                                    key={sh.speciesId}
                                    className="flex items-center justify-between gap-2 text-[9.5px] text-purple-200"
                                  >
                                    <span className="truncate">{sp?.name || sh.speciesId}</span>
                                    <span className="font-mono-num shrink-0">Lv.{sh.level}</span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {screen === 'clock' && (
                <div className="p-3.5 space-y-3">
                  <div className="flex items-center gap-2 pb-1.5 border-b border-white/10">
                    <button
                      type="button"
                      onClick={() => setScreen('home')}
                      className="p-1 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer"
                      aria-label="Vissza"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <Clock className="w-4 h-4 text-violet-300" />
                    <span className="text-sm font-semibold text-white">Óra & Napszak</span>
                  </div>

                  {/* Sun/Moon Arc Readout */}
                  <div className="p-3 rounded-[22px] bg-[#181f2e] border border-white/10 text-center">
                    <div className="font-sans text-[42px] font-light text-white leading-none tracking-tight">
                      {tod.clockText}
                    </div>
                    <div className="text-xs font-medium text-amber-200 mt-1 flex items-center justify-center gap-1.5">
                      <PhaseIcon phaseId={tod.phaseId} className="w-4 h-4" />
                      <span>
                        {tod.phaseLabel} · {seasonCfg.label}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono-num text-slate-400 mt-0.5">
                      Nap: {tod.sunriseText} – {tod.sunsetText}
                    </div>
                    <svg viewBox="0 0 220 74" className="w-full h-16 mt-1.5" aria-hidden="true">
                      <line
                        x1="12"
                        y1="62"
                        x2="208"
                        y2="62"
                        stroke="rgba(255,255,255,0.22)"
                        strokeDasharray="3 3"
                      />
                      {(() => {
                        const arcPeak =
                          tod.skyProgress >= 0 ? seasonCfg.maxSunElev : seasonCfg.maxMoonElev;
                        const peakH = 14 + arcPeak * 42;
                        return (
                          <path
                            d={`M 22 62 A 88 ${peakH.toFixed(1)} 0 0 1 198 62`}
                            fill="none"
                            stroke="rgba(255,255,255,0.28)"
                            strokeWidth="2"
                          />
                        );
                      })()}
                      {(() => {
                        const p = tod.skyProgress >= 0 ? tod.skyProgress : tod.moonProgress;
                        const arcPeak =
                          tod.skyProgress >= 0 ? seasonCfg.maxSunElev : seasonCfg.maxMoonElev;
                        const peakH = 14 + arcPeak * 42;
                        const angle = Math.PI * (1 - Math.max(0, Math.min(1, p)));
                        const cx = 110 + Math.cos(angle) * 88;
                        const cy = 62 - Math.sin(angle) * peakH;
                        return (
                          <>
                            <circle
                              cx={cx}
                              cy={cy}
                              r={11}
                              fill={tod.isNight ? 'rgba(148,184,255,0.28)' : 'rgba(255,214,102,0.34)'}
                            />
                            <circle
                              cx={cx}
                              cy={cy}
                              r={6.5}
                              fill={tod.isNight ? '#c8dbff' : '#fde047'}
                            />
                          </>
                        );
                      })()}
                    </svg>
                    <p className="text-[10.5px] text-slate-300 leading-snug mt-0.5">
                      {tod.phaseDescription}
                    </p>
                  </div>

                  {weather && (
                    <button
                      type="button"
                      onClick={() => {
                        if (weather.outsideId !== 'clear') {
                          setSelectedWeatherGuide(weather.outsideId);
                        }
                        setScreen('weather');
                      }}
                      className="w-full px-3 py-2.5 rounded-[18px] bg-[#181f2e] hover:bg-[#1f293d] border border-white/10 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {weather.outsideId !== 'clear' ? (
                          <WeatherBadgeIcon icon={weather.outsideMeta.icon} className="w-4 h-4 shrink-0" />
                        ) : (
                          <CloudSun className="w-4 h-4 shrink-0 text-sky-300" />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {weather.outsideMeta.label} · {weather.isOutdoor ? 'Kültér' : 'Beltér'}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            Következő: {weather.nextLabel} (~{weather.nextShiftHours}ó)
                          </div>
                        </div>
                      </div>
                      <span className="text-[10.5px] font-semibold text-sky-300 shrink-0">
                        Megnyit ›
                      </span>
                    </button>
                  )}

                  {onSetSeason && (
                    <div className="grid grid-cols-4 gap-1.5">
                      {SEASON_ORDER.map((sid) => {
                        const sc = SEASONS[sid];
                        const active = sid === season;
                        return (
                          <button
                            key={sid}
                            type="button"
                            onClick={() => onSetSeason(sid)}
                            className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-2xl border text-center transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#232c40] text-white'
                                : 'bg-[#181f2e] hover:bg-[#1f2739] border-white/8 text-slate-300'
                            }`}
                            style={active ? { borderColor: sc.accentHex } : undefined}
                          >
                            <span style={{ color: active ? sc.accentHex : '#94a3b8' }}>
                              <SeasonIcon season={sid} className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-[10px] font-semibold leading-none">
                              {sc.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={onToggleTimePaused}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#1f2739] hover:bg-[#28324a] border border-white/10 text-xs font-semibold cursor-pointer"
                    >
                      {timePaused ? (
                        <Play className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Pause className="w-3.5 h-3.5 text-amber-300" />
                      )}
                      {timePaused ? 'Idő indítása' : 'Idő szünet'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetGameMinutes((gameMinutes + 60) % 1440)}
                      className="py-2.5 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      +1 óra
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {seasonJumps.map((pj) => (
                      <button
                        key={pj.label}
                        type="button"
                        onClick={() => onSetGameMinutes(pj.minutes)}
                        className="py-2 px-1 rounded-2xl bg-[#181f2e] hover:bg-[#232c42] border border-white/8 text-center transition-colors cursor-pointer"
                      >
                        <div className="font-mono-num text-[11px] font-bold text-amber-200">
                          {pj.short}
                        </div>
                        <div className="text-[9px] text-slate-300 truncate">{pj.label}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {screen === 'weather' && weather && (() => {
                const todayBlocks = getTodayWeatherBlocks(gameDay, gameMinutes, season, zoneId);
                const forecast3d = getThreeDayForecast(gameDay, season, zoneId);
                const guideIds: BattleWeatherId[] = ['sunnyday', 'raindance', 'sandstorm', 'snowscape'];
                const guideMeta = WEATHER_META_MAP[selectedWeatherGuide] || WEATHER_META_MAP.sunnyday;
                const heroGradient =
                  weather.outsideId === 'sunnyday'
                    ? 'linear-gradient(155deg, #4b2d0c 0%, #2a1f16 60%, #151b28 100%)'
                    : weather.outsideId === 'raindance'
                    ? 'linear-gradient(155deg, #0d2b45 0%, #132238 60%, #121724 100%)'
                    : weather.outsideId === 'sandstorm'
                    ? 'linear-gradient(155deg, #423112 0%, #2a2118 60%, #161822 100%)'
                    : weather.outsideId === 'snowscape'
                    ? 'linear-gradient(155deg, #16334a 0%, #1b283a 60%, #121724 100%)'
                    : 'linear-gradient(155deg, #1a243d 0%, #151c2e 60%, #101420 100%)';

                return (
                  <div className="p-3.5 space-y-3">
                    <div className="flex items-center gap-2 pb-1.5 border-b border-white/10">
                      <button
                        type="button"
                        onClick={() => setScreen('home')}
                        className="p-1 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer"
                        aria-label="Vissza"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <CloudSun className="w-4 h-4 text-sky-300" />
                      <span className="text-sm font-semibold text-white">Időjárás</span>
                      <span className="ml-auto text-[10px] font-mono-num text-slate-400">
                        {SHORT_ZONE_LABELS[zoneId]}
                      </span>
                    </div>

                    {/* Hero Current Conditions */}
                    <div
                      className="p-3.5 rounded-[22px] border border-white/12 space-y-2 shadow-lg"
                      style={{ background: heroGradient }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-white/65">
                            {weather.isOutdoor ? 'Kültéri állapot' : 'Beltéri zóna (kinti idő)'}
                          </div>
                          <div className="text-xl font-bold text-white leading-tight mt-0.5">
                            {weather.outsideMeta.label}
                          </div>
                          <div className="text-[10.5px] text-white/75 mt-0.5">
                            {gameDay}. nap · {tod.clockText} · {seasonCfg.label}
                          </div>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-black/25 border border-white/15 flex items-center justify-center shrink-0">
                          {weather.outsideId !== 'clear' ? (
                            <WeatherBadgeIcon icon={weather.outsideMeta.icon} className="w-7 h-7" />
                          ) : (
                            <CloudSun className="w-7 h-7 text-slate-200" />
                          )}
                        </div>
                      </div>
                      <div className="text-[10.5px] text-white/85 pt-2 border-t border-white/12 flex items-center justify-between gap-2">
                        <span>Következő váltás: ~{weather.nextShiftHours} óra</span>
                        <span className="font-semibold text-amber-200">{weather.nextLabel}</span>
                      </div>
                      {!weather.isOutdoor && (
                        <div className="text-[10px] text-slate-300/90 bg-black/25 rounded-lg px-2 py-1">
                          Beltéren a harcban tiszta idő van — kilépve érvényesül a kinti időjárás.
                        </div>
                      )}
                    </div>

                    {/* Today's 24h (6 x 4h) Timeline */}
                    <div className="p-3 rounded-[20px] bg-[#181f2e] border border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Mai 24 órás idősáv
                        </span>
                        <span className="text-[9.5px] text-slate-500">4–24 órás frontok</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {todayBlocks.map((b) => (
                          <div
                            key={b.blockIndex}
                            className={`px-2 py-1.5 rounded-xl border text-center transition-colors ${
                              b.isCurrent
                                ? 'bg-sky-500/18 border-sky-400/75 text-white'
                                : 'bg-black/20 border-white/6 text-slate-300'
                            }`}
                          >
                            <div className="text-[9.5px] font-mono-num text-slate-400 leading-none">
                              {b.label}
                            </div>
                            <div className="flex items-center justify-center gap-1 mt-1">
                              {b.weatherId !== 'clear' ? (
                                <WeatherBadgeIcon icon={b.meta.icon} className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <Sun className="w-3 h-3 shrink-0 text-slate-500" />
                              )}
                              <span className="text-[10px] font-semibold truncate">
                                {b.meta.shortLabel}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 3-Day Forecast */}
                    <div className="p-3 rounded-[20px] bg-[#181f2e] border border-white/10 space-y-2">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        3 napos előrejelzés
                      </div>
                      <div className="space-y-1.5">
                        {forecast3d.map((day) => {
                          const totalHours = day.windows.reduce(
                            (sum, w) => sum + (w.toHour - w.fromHour),
                            0
                          );
                          return (
                            <div
                              key={day.gameDay}
                              className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-black/22 border border-white/6"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                                  {day.hasWeather ? (
                                    <WeatherBadgeIcon
                                      icon={day.dominantMeta.icon}
                                      className="w-4 h-4"
                                    />
                                  ) : (
                                    <Sun className="w-4 h-4 text-slate-500" />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <div className="text-[11.5px] font-semibold text-white leading-tight">
                                    {day.label}
                                  </div>
                                  <div className="text-[10px] text-slate-400 truncate leading-tight mt-0.5">
                                    {day.hasWeather
                                      ? `${day.windowSummary} (${totalHours} óra)`
                                      : 'Egész nap tiszta'}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`text-[10px] font-semibold shrink-0 px-2 py-0.5 rounded-md border ${
                                  day.hasWeather
                                    ? day.dominantMeta.badgeClass
                                    : 'border-slate-600/60 bg-slate-900/70 text-slate-400'
                                }`}
                              >
                                {day.hasWeather ? 'Várható' : 'Nem várható'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interactive Gen 9 Battle Effects Reference */}
                    <div className="p-3 rounded-[20px] bg-[#181f2e] border border-white/10 space-y-2">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Gen 9 harci hatások
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {guideIds.map((gid) => {
                          const gm = WEATHER_META_MAP[gid];
                          const active = selectedWeatherGuide === gid;
                          return (
                            <button
                              key={gid}
                              type="button"
                              onClick={() => setSelectedWeatherGuide(gid)}
                              className={`py-1.5 px-1 rounded-xl border flex flex-col items-center gap-0.5 text-[9.5px] font-semibold transition-colors cursor-pointer ${
                                active
                                  ? gm.badgeClass
                                  : 'bg-black/20 border-white/8 text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              <WeatherBadgeIcon icon={gm.icon} className="w-3.5 h-3.5" />
                              <span className="truncate w-full text-center">{gm.shortLabel}</span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-[10.5px] text-slate-300 leading-snug bg-black/20 rounded-xl p-2.5 border border-white/6">
                        {guideMeta.description}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {screen === 'profile' && playerBackstory && (
                <div className="p-3.5 space-y-3">
                  <div className="flex items-center gap-2 pb-1.5 border-b border-white/10">
                    <button
                      type="button"
                      onClick={() => setScreen('home')}
                      className="p-1 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer"
                      aria-label="Vissza"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <IdCard className="w-4 h-4 text-amber-300" />
                    <span className="text-sm font-semibold text-white">Személyi & Múlt</span>
                  </div>

                  <div className="p-3.5 rounded-[22px] bg-[#181f2e] border border-white/10 space-y-2.5 text-xs">
                    <div className="flex items-baseline justify-between border-b border-white/10 pb-2">
                      <span className="text-base font-bold text-amber-300">
                        {playerName || 'Hősünk'}
                      </span>
                      <span className="text-[10px] font-mono-num text-slate-300 capitalize">
                        {playerBackstory.gender} · szül. {playerBackstory.birthYear}
                      </span>
                    </div>
                    <div className="space-y-1.5 text-[11.5px] leading-snug">
                      <div>
                        <span className="text-slate-400">Régi barát / rivális: </span>
                        <strong className="text-white">{playerBackstory.rivalName}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Iskola: </span>
                        <strong className="text-white">{playerBackstory.schoolName}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Tanult szakma: </span>
                        <strong className="text-white">{playerBackstory.profession}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Szakmában dolgozik: </span>
                        <strong
                          className={
                            playerBackstory.worksInField ? 'text-emerald-300' : 'text-amber-200'
                          }
                        >
                          {playerBackstory.worksInField ? 'Igen' : 'Nem'}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Munkahely: </span>
                        <strong className="text-white">{playerBackstory.workplaceName}</strong>
                      </div>
                      {!playerBackstory.worksInField && playerBackstory.jobPosition && (
                        <div>
                          <span className="text-slate-400">Pozíció: </span>
                          <strong className="text-white">{playerBackstory.jobPosition}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {screen === 'quests' && (() => {
                const actQuests = evaluatedQuests.filter((q) => q.def.act === questActTab);
                const act1Quests = evaluatedQuests.filter((q) => q.def.act === 'act1');
                const act1Done = act1Quests.filter((q) => q.isComplete).length;
                const act1Pct = act1Quests.length > 0 ? Math.round((act1Done / act1Quests.length) * 100) : 0;

                return (
                  <div className="p-3 space-y-2.5 flex-1">
                    <div className="flex items-center gap-2 pb-1.5 border-b border-white/10">
                      <button
                        type="button"
                        onClick={() => setScreen('home')}
                        className="p-1 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer"
                        aria-label="Vissza"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <ScrollText className="w-4 h-4 text-amber-300" />
                      <span className="text-sm font-semibold text-white flex-1">Történet</span>
                    </div>

                    {/* I. Felvonás Progress Header */}
                    <div className="p-2.5 rounded-[18px] bg-[#181f2e] border border-amber-400/25 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-amber-200">A Blahai Síp Ügye</span>
                        <span className="font-mono-num text-slate-300">
                          I. felv.: {act1Done}/{act1Quests.length}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-black/50 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all"
                          style={{ width: `${act1Pct}%` }}
                        />
                      </div>
                      {/* Toggle Guide vs Dossier */}
                      <div className="grid grid-cols-2 gap-1 pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            soundFx.playMenuMove();
                            setQuestViewMode('list');
                          }}
                          className={`py-1 rounded-lg text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                            questViewMode === 'list'
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-white/6 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <Compass className="w-3 h-3" />
                          Útvonal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundFx.playMenuMove();
                            setQuestViewMode('dossier');
                          }}
                          className={`py-1 rounded-lg text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                            questViewMode === 'dossier'
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-white/6 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <FileSearch className="w-3 h-3" />
                          Nyomok ({dossierClues.length})
                        </button>
                      </div>
                    </div>

                    {questViewMode === 'list' ? (
                      <>
                        {/* Act Selector Tabs */}
                        <div className="grid grid-cols-3 gap-1">
                          {CAMPAIGN_ACTS.map((act) => {
                            const qs = evaluatedQuests.filter((q) => q.def.act === act.id);
                            const done = qs.filter((q) => q.isComplete).length;
                            const active = questActTab === act.id;
                            return (
                              <button
                                key={act.id}
                                type="button"
                                onClick={() => {
                                  soundFx.playMenuMove();
                                  setQuestActTab(act.id);
                                }}
                                className={`py-1.5 px-1 rounded-xl border text-center cursor-pointer transition-colors ${
                                  active
                                    ? 'bg-[#253048] border-amber-400/70 text-amber-200'
                                    : 'bg-[#151c2a] border-white/8 text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                <div className="text-[10px] font-bold leading-tight truncate">
                                  {act.label}
                                </div>
                                <div className="text-[8.5px] font-mono-num text-slate-400">
                                  {done}/{qs.length}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Quest Cards */}
                        <div className="space-y-2">
                          {actQuests.map((q) => {
                            const isCurrent = trackedQuestId === q.def.id && !q.isComplete;
                            const lockedPreview = Boolean(q.def.isExpansionPreview && !q.isComplete);
                            return (
                              <div
                                key={q.def.id}
                                className={`p-2.5 rounded-[18px] border space-y-2 transition-colors ${
                                  q.isComplete
                                    ? 'bg-[#141a26]/80 border-emerald-500/30 opacity-85'
                                    : isCurrent
                                    ? 'bg-[#1c263b] border-amber-400/70 shadow-[0_0_14px_rgba(251,191,36,0.12)]'
                                    : 'bg-[#181f2e] border-white/8'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="text-[8.5px] font-semibold uppercase tracking-wide text-amber-300/85">
                                      {q.def.chapterLabel}
                                    </div>
                                    <div className="text-[12px] font-bold text-white leading-snug">
                                      {q.def.title}
                                    </div>
                                  </div>
                                  {q.isComplete ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                  ) : !q.isUnlocked || lockedPreview ? (
                                    <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-1" />
                                  ) : (
                                    <span className="px-1.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/45 text-amber-200 text-[8.5px] font-bold shrink-0">
                                      Most
                                    </span>
                                  )}
                                </div>

                                {!q.isUnlocked && !q.def.isExpansionPreview ? (
                                  <p className="text-[10px] text-slate-400 italic leading-snug">
                                    Előbb kövesd az aktuális nyomot, hogy kiderüljön, merre vezet tovább a szál.
                                  </p>
                                ) : (
                                  <>
                                    <p className="text-[10px] text-slate-300 leading-snug">
                                      {q.def.summary}
                                    </p>

                                    {/* Guide checkpoints */}
                                    <div className="space-y-1 pt-0.5">
                                      {q.objectives.map((obj) => (
                                        <div
                                          key={obj.id}
                                          className={`flex items-start gap-1.5 text-[10px] leading-snug ${
                                            obj.done ? 'text-emerald-300/90 line-through' : 'text-slate-100'
                                          }`}
                                        >
                                          {obj.done ? (
                                            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                                          ) : (
                                            <Circle className="w-3 h-3 text-amber-400/80 shrink-0 mt-0.5" />
                                          )}
                                          <span>{obj.label}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </>
                    ) : (
                      /* Dossier: Collected clues about "K." */
                      <div className="space-y-2">
                        {dossierClues.length === 0 ? (
                          <div className="p-4 rounded-[20px] bg-[#181f2e] border border-white/8 text-center space-y-1.5">
                            <FileSearch className="w-7 h-7 text-slate-500 mx-auto" />
                            <div className="text-xs font-semibold text-slate-200">
                              Üres „K.” dosszié
                            </div>
                            <p className="text-[10px] text-slate-400 leading-snug">
                              Teljesíts küldetéseket, és minden feltárt bizonyíték bekerül ide!
                            </p>
                          </div>
                        ) : (
                          dossierClues.map((clue) => (
                            <div
                              key={clue.id}
                              className="p-3 rounded-[18px] bg-[#181f2e] border border-amber-400/30 space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-amber-200">
                                  {clue.title}
                                </span>
                              </div>
                              <div className="text-[9px] font-semibold text-sky-300/90">
                                Forrás: {clue.source}
                              </div>
                              <p className="text-[10.5px] text-slate-200 leading-snug">
                                {clue.text}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {screen === 'sms' && (
                <div className="p-3 space-y-2.5 flex-1">
                  <div className="flex items-center gap-2 pb-1.5 border-b border-white/10">
                    <button
                      type="button"
                      onClick={() => setScreen('home')}
                      className="p-1 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer"
                      aria-label="Vissza"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <span className="text-sm font-semibold text-white flex-1">Üzenetek</span>
                    {unreadSmsCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10px] font-semibold">
                        {unreadSmsCount} új
                      </span>
                    )}
                  </div>

                  {smsThreads.length === 0 ? (
                    <div className="mt-10 p-5 rounded-[22px] bg-[#181f2e] border border-white/8 text-center space-y-2">
                      <MessageSquare className="w-8 h-8 text-slate-500 mx-auto" />
                      <div className="text-xs font-semibold text-slate-200">Nincs beszélgetés</div>
                      <p className="text-[10.5px] text-slate-400 leading-snug">
                        Még nem érkezett SMS. Nézz rá a telefonodra később (pl. reggel 08:00-kor).
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {smsThreads.map((th) => {
                        const lastMsg = th.messages[th.messages.length - 1];
                        return (
                          <button
                            key={th.id}
                            type="button"
                            onClick={() => openSmsThread(th.id)}
                            className={`w-full p-2.5 rounded-[18px] border text-left transition-colors cursor-pointer flex items-start gap-2.5 ${
                              th.unread
                                ? 'bg-[#1c283d] hover:bg-[#23324d] border-sky-400/50'
                                : 'bg-[#181f2e] hover:bg-[#20293d] border-white/8'
                            }`}
                          >
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-500 to-red-700 flex items-center justify-center font-bold text-xs text-white shrink-0">
                              {th.senderName.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`text-xs truncate ${
                                    th.unread ? 'font-bold text-white' : 'font-semibold text-slate-100'
                                  }`}
                                >
                                  {th.senderName}
                                </span>
                                <span className="font-mono-num text-[9px] text-slate-400 shrink-0">
                                  {lastMsg?.timeText}
                                </span>
                              </div>
                              <div className="text-[10.5px] text-slate-300 line-clamp-2 mt-0.5 leading-snug">
                                {lastMsg?.from === 'me' ? 'Te: ' : ''}
                                {lastMsg?.text.replace(/\n+/g, ' ')}
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                {th.unread && (
                                  <span className="inline-flex items-center gap-1 text-[9px] font-bold text-sky-300">
                                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                                    Olvasatlan
                                  </span>
                                )}
                                {th.blocked && (
                                  <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-red-300">
                                    <Ban className="w-2.5 h-2.5" />
                                    Letiltva
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {screen === 'sms_thread' && activeThread && (
                <div className="flex-1 flex flex-col min-h-0">
                  {/* Android Messages Chat App Bar */}
                  <div className="px-2.5 py-2 flex items-center gap-2 border-b border-white/10 bg-[#141926] shrink-0">
                    <button
                      type="button"
                      onClick={() => setScreen('sms')}
                      className="p-1 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer shrink-0"
                      aria-label="Vissza"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500 to-red-700 flex items-center justify-center font-bold text-[10px] text-white shrink-0">
                      {activeThread.senderName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="text-[11.5px] font-bold text-white truncate">
                        {activeThread.senderName}
                      </div>
                      <div className="font-mono-num text-[9px] text-slate-400 truncate">
                        {activeThread.phoneNumber}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => startCall(activeThread.phoneNumber)}
                      title="Hívás"
                      className="p-2 rounded-full hover:bg-white/10 text-emerald-400 cursor-pointer shrink-0"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Message bubbles */}
                  <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                    {activeThread.messages.map((msg) => {
                      const isMe = msg.from === 'me';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[90%] px-3 py-2 text-[11px] leading-relaxed whitespace-pre-line ${
                              isMe
                                ? 'bg-sky-500 text-white rounded-[18px] rounded-br-[6px]'
                                : 'bg-[#202736] text-slate-100 rounded-[18px] rounded-bl-[6px]'
                            }`}
                          >
                            {msg.text}
                          </div>
                          <span className="font-mono-num text-[9px] text-slate-400 mt-1 px-1">
                            {msg.day}. nap · {msg.timeText}
                          </span>
                        </div>
                      );
                    })}

                    {activeThread.blocked && (
                      <div className="mt-2 px-3 py-2 rounded-2xl bg-red-950/55 border border-red-500/35 text-[10px] text-red-200 flex items-center gap-2">
                        <Ban className="w-3.5 h-3.5 shrink-0 text-red-300" />
                        <span>
                          {activeThread.closedNotice ||
                            'A beszélgetést lezártad és letiltottad ezt a számot.'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Android Quick Reply Action Bar */}
                  {!activeThread.blocked &&
                    activeThread.replyOptions &&
                    activeThread.replyOptions.length > 0 && (
                      <div className="p-2.5 border-t border-white/10 bg-[#141926] space-y-1.5 shrink-0">
                        {activeThread.replyOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              soundFx.playSmsSend();
                              onSendSmsReply?.(activeThread.id, opt);
                            }}
                            className="w-full p-2.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white text-left transition-colors cursor-pointer space-y-1 shadow-md"
                          >
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span>{opt.label}</span>
                              <Send className="w-3.5 h-3.5 shrink-0" />
                            </div>
                            <div className="text-[9.5px] text-red-100/90 line-clamp-2 leading-snug">
                              „{opt.text}”
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              )}

              {screen === 'calls' && (
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="px-3 pt-2.5 pb-2 flex items-center gap-2 border-b border-white/10 shrink-0">
                    <button
                      type="button"
                      onClick={() => setScreen('home')}
                      className="p-1 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer"
                      aria-label="Vissza"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <span className="text-sm font-semibold text-white">Telefon</span>
                  </div>

                  {/* Android Calls Content */}
                  <div className="flex-1 overflow-y-auto p-3">
                    {callsTab === 'contacts' && (
                      <div className="space-y-1.5">
                        {contacts.map((c) => {
                          const isBlocked = c.id === HR_CONTACT_ID && hrBlocked;
                          return (
                            <div
                              key={c.id}
                              className="p-2.5 rounded-[18px] bg-[#181f2e] border border-white/6 flex items-center gap-2.5"
                            >
                              <div
                                className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-slate-950 shrink-0"
                                style={{ backgroundColor: c.accentHex }}
                              >
                                {c.name.slice(0, 2).toUpperCase()}
                              </div>
                              <div className="min-w-0 flex-1 leading-tight">
                                <div className="text-[11.5px] font-semibold text-white truncate flex items-center gap-1">
                                  {c.name}
                                  {isBlocked && (
                                    <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-red-600/80 text-white">
                                      TILTOTT
                                    </span>
                                  )}
                                </div>
                                <div className="text-[9.5px] text-slate-400 truncate">{c.role}</div>
                                <div className="font-mono-num text-[9.5px] text-slate-300">
                                  {c.number}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => startCall(c.number, c)}
                                aria-label={`${c.name} hívása`}
                                className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                                  isBlocked
                                    ? 'bg-slate-700 text-red-300 hover:bg-slate-600'
                                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                                }`}
                              >
                                <PhoneCall className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {callsTab === 'dialpad' && (
                      <div className="flex flex-col items-center justify-end gap-3 pt-2">
                        <div className="w-full px-3 py-2 flex items-center justify-between gap-2 min-h-[46px] border-b border-white/10">
                          <span className="flex-1 text-center font-mono-num text-xl font-semibold text-white tracking-wider truncate">
                            {dialValue || (
                              <span className="text-slate-500 text-xs font-normal">
                                Szám tárcsázása
                              </span>
                            )}
                          </span>
                          {dialValue && (
                            <button
                              type="button"
                              onClick={() => setDialValue((v) => v.slice(0, -1))}
                              aria-label="Törlés"
                              className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 cursor-pointer shrink-0"
                            >
                              <Delete className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-x-5 gap-y-2.5">
                          {DIALPAD_KEYS.map((k) => (
                            <button
                              key={k.digit}
                              type="button"
                              onClick={() => {
                                soundFx.playMenuMove();
                                setDialValue((v) => (v.length < 15 ? v + k.digit : v));
                              }}
                              className="w-[62px] h-[52px] rounded-full bg-[#1b2232] hover:bg-[#263047] flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform"
                            >
                              <span className="font-sans text-lg font-medium text-white leading-none">
                                {k.digit}
                              </span>
                              <span className="text-[7.5px] font-semibold tracking-widest text-slate-400 leading-none mt-0.5 min-h-[8px]">
                                {k.letters}
                              </span>
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          disabled={!dialValue.trim()}
                          onClick={() => startCall(dialValue)}
                          aria-label="Hívás indítása"
                          className="mt-1 w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-white flex items-center justify-center shadow-lg cursor-pointer disabled:cursor-not-allowed transition-transform active:scale-95"
                        >
                          <PhoneCall className="w-6 h-6" />
                        </button>
                      </div>
                    )}

                    {callsTab === 'log' && (
                      <div className="space-y-1.5">
                        {callLog.length === 0 ? (
                          <div className="mt-8 p-4 rounded-[20px] bg-[#181f2e] text-center text-[11px] text-slate-400">
                            Még nem volt hívásod.
                          </div>
                        ) : (
                          callLog.map((entry) => (
                            <div
                              key={entry.id}
                              className="p-2.5 rounded-[18px] bg-[#181f2e] border border-white/6 space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11.5px] font-semibold text-white truncate">
                                  {entry.name}
                                </span>
                                <span className="font-mono-num text-[9px] text-slate-400 shrink-0">
                                  {entry.day}. nap · {entry.timeText}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono-num text-[9.5px] text-slate-300">
                                  {entry.number}
                                </span>
                                <span
                                  className={`text-[9px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                                    entry.status === 'letiltva' || entry.status === 'foglalt'
                                      ? 'bg-red-900/70 text-red-200'
                                      : entry.status === 'válaszolt'
                                      ? 'bg-emerald-900/70 text-emerald-200'
                                      : 'bg-slate-800 text-slate-300'
                                  }`}
                                >
                                  {entry.status}
                                </span>
                              </div>
                              {entry.transcript && (
                                <div className="text-[9.5px] text-slate-300/85 italic leading-snug">
                                  {entry.transcript}
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  {/* Classic Android Material Bottom Tab Bar for Phone app */}
                  <div className="px-2 py-1.5 bg-[#141926] border-t border-white/8 grid grid-cols-3 gap-1 shrink-0">
                    {(
                      [
                        { id: 'log', label: `Lista (${callLog.length})` },
                        { id: 'contacts', label: 'Névjegyek' },
                        { id: 'dialpad', label: 'Tárcsázó' }
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          soundFx.playMenuMove();
                          setCallsTab(t.id);
                        }}
                        className={`py-1.5 rounded-full text-[10px] font-semibold transition-colors cursor-pointer ${
                          callsTab === t.id
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {screen === 'calling' && activeCall && (
                <div
                  className="p-6 flex-1 flex flex-col items-center justify-between text-center"
                  style={{
                    background:
                      'linear-gradient(180deg, #162332 0%, #0f1622 55%, #0c1018 100%)'
                  }}
                >
                  <div className="mt-4 space-y-2.5">
                    <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
                      {activeCall.phase === 'ringing' && (
                        <>
                          <span className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping" />
                          <span className="absolute -inset-2 rounded-full border border-emerald-400/30 animate-pulse" />
                        </>
                      )}
                      <div
                        className="relative w-20 h-20 rounded-full flex items-center justify-center text-2xl text-slate-950 font-bold shadow-2xl"
                        style={{
                          backgroundColor: activeCall.contact?.accentHex || '#10b981'
                        }}
                      >
                        {activeCall.name.slice(0, 2).toUpperCase()}
                      </div>
                    </div>
                    <div className="text-base font-semibold text-white">{activeCall.name}</div>
                    <div className="font-mono-num text-[11px] text-slate-300">
                      {activeCall.number}
                    </div>
                    <div
                      className={`text-xs font-medium capitalize ${
                        activeCall.phase === 'ringing'
                          ? 'text-emerald-300 animate-pulse'
                          : activeCall.result?.status === 'letiltva' ||
                            activeCall.result?.status === 'foglalt'
                          ? 'text-red-300'
                          : 'text-amber-200'
                      }`}
                    >
                      {activeCall.phase === 'ringing'
                        ? 'Hívás...'
                        : activeCall.result?.status || 'Hívás vége'}
                    </div>
                  </div>

                  {activeCall.phase === 'ended' && activeCall.result?.transcript && (
                    <div className="my-4 p-3.5 rounded-[20px] bg-white/8 border border-white/10 text-[11px] text-slate-100 leading-relaxed italic">
                      {activeCall.result.transcript}
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-6 mb-2">
                    {activeCall.phase === 'ended' && (
                      <button
                        type="button"
                        onClick={() => startCall(activeCall.number, activeCall.contact)}
                        aria-label="Újrahívás"
                        className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-lg cursor-pointer"
                      >
                        <PhoneCall className="w-6 h-6" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        clearCallTimer();
                        setActiveCall(null);
                        setScreen('calls');
                      }}
                      aria-label={activeCall.phase === 'ringing' ? 'Hívás megszakítása' : 'Bezárás'}
                      className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg cursor-pointer"
                    >
                      <PhoneOff className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Iconic Android 3-Button Navigation Bar (Recents/Close · Home · Back) */}
            <div className="h-10 bg-[#0b0e16] border-t border-white/8 grid grid-cols-3 items-center shrink-0">
              <button
                type="button"
                onClick={onClose}
                title="Telefon bezárása"
                aria-label="Bezárás"
                className="h-full flex items-center justify-center text-white/65 hover:text-white hover:bg-white/6 transition-colors cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 stroke-[2]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.playMenuMove();
                  clearCallTimer();
                  setActiveCall(null);
                  setScreen('home');
                }}
                title="Kezdőképernyő"
                aria-label="Kezdőképernyő"
                className="h-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/6 transition-colors cursor-pointer"
              >
                <span className="w-4 h-4 rounded-full border-2 border-current" />
              </button>
              <button
                type="button"
                onClick={handleNavBack}
                title="Vissza"
                aria-label="Vissza"
                className="h-full flex items-center justify-center text-white/65 hover:text-white hover:bg-white/6 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 stroke-[2]" />
              </button>
            </div>
          </div>

          {/* Subtle thicker mid-range bottom bezel chin with copyright-free parody brand mark */}
          <div
            aria-hidden="true"
            className="h-4 flex items-center justify-center shrink-0"
          >
            <span className="font-sans text-[8px] font-semibold tracking-[0.28em] text-white/35 uppercase">
              BLAHADROID
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
