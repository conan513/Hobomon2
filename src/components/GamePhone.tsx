import React, { useEffect, useState } from 'react';
import {
  BatteryMedium,
  BookOpen,
  ChevronLeft,
  Clock,
  Compass,
  Flower2,
  Gamepad2,
  HeartPulse,
  HelpCircle,
  Home,
  IdCard,
  Leaf,
  Map as MapIcon,
  Moon,
  Pause,
  Play,
  Recycle,
  ShoppingBag,
  Signal,
  Smartphone,
  Snowflake,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Train,
  Users,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { ZONE_ORDER, ZONES } from '../data/maps';
import { ActiveTab, Checkpoint, CreatureInstance, PlayerBackstory, ZoneId } from '../types/game';
import { DailyDistrictEvent } from '../data/worldEncounters';
import {
  DEFAULT_SEASON,
  SEASONS,
  SEASON_ORDER,
  SeasonId,
  getSeasonPhaseJumps,
  getTimeOfDayLighting
} from '../utils/timeOfDay';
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
  panel_parking: 'Parkoló',
  panel_trafik: 'Trafik',
  panel_playground: 'Játszótér',
  blaha: 'Blaha',
  kobanya: 'Kőbánya',
  hortobagy: 'Hortobágy',
  matra_balaton: 'Mátra–Balaton'
};

type PhoneScreen = 'home' | 'travel' | 'clock' | 'profile';

interface GamePhoneDrawerProps {
  open: boolean;
  activeTab: ActiveTab;
  zoneId: ZoneId;
  gameMinutes: number;
  season?: SeasonId;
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

export const GamePhoneButton: React.FC<{
  open: boolean;
  gameMinutes: number;
  season?: SeasonId;
  onClick: () => void;
}> = ({ open, gameMinutes, season = DEFAULT_SEASON, onClick }) => {
  const tod = getTimeOfDayLighting(gameMinutes, season);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={open ? 'Telefon elrakása' : `Telefon megnyitása (${tod.clockText})`}
      title={open ? 'Bezárás (Esc / P)' : `Telefon · ${tod.clockText} (P / B / Tab)`}
      className={`fixed bottom-4 right-4 z-[3200] w-14 h-16 flex flex-col items-center justify-center rounded-xl border-2 transition-all cursor-pointer select-none ${
        open
          ? 'bg-amber-400 text-slate-950 border-amber-100 shadow-[0_0_26px_rgba(251,191,36,0.65)] scale-95'
          : 'bg-[#0e1422]/92 hover:bg-[#172136]/95 text-slate-100 border-amber-400/85 hover:border-amber-200 shadow-[0_10px_30px_rgba(0,0,0,0.8)] hover:scale-105'
      }`}
    >
      {open ? (
        <X className="w-6 h-6 stroke-[2.5]" />
      ) : (
        <>
          <div className="w-9 h-10 rounded-md border border-slate-600/90 flex flex-col items-center justify-between py-1 px-0.5 shadow-inner"
            style={{
              background: `linear-gradient(160deg, ${tod.phoneSkyFrom}, ${tod.phoneSkyTo})`
            }}
          >
            <Smartphone className="w-3.5 h-3.5 text-amber-200 opacity-90" />
            <span className="font-mono-num text-[9px] font-bold leading-none text-white drop-shadow">
              {tod.clockText}
            </span>
          </div>
          <span className="font-pixel text-[7px] leading-none mt-1 tracking-wider text-amber-300">
            TELO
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
  season = DEFAULT_SEASON,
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
  onGoToTitle
}) => {
  const [screen, setScreen] = useState<PhoneScreen>('home');

  // Always reset to home screen whenever phone closes
  useEffect(() => {
    if (!open) setScreen('home');
  }, [open]);

  if (!open) return null;

  const zone = ZONES[zoneId];
  const tod = getTimeOfDayLighting(gameMinutes, season);
  const seasonCfg = SEASONS[season];
  const seasonJumps = getSeasonPhaseJumps(season);
  const hpPct = Math.max(0, Math.min(100, (leadCreature.currentHp / leadCreature.maxHp) * 100));

  const contextAction =
    zoneId === 'room'
      ? {
          label: 'Ágy',
          bg: 'from-emerald-500 to-teal-700 border-emerald-300/70',
          icon: <HeartPulse className="w-5 h-5" />,
          onClick: () => {
            onRestInBed();
            onClose();
          }
        }
      : zoneId === 'bathroom'
      ? {
          label: 'Tükör',
          bg: 'from-amber-400 to-orange-600 border-amber-200/80',
          icon: <Sparkles className="w-5 h-5" />,
          onClick: () => {
            onToggleMirror();
            onClose();
          }
        }
      : {
          label: 'Cserkész',
          bg: 'from-emerald-500 to-green-700 border-emerald-300/70',
          icon: <Compass className="w-5 h-5" />,
          onClick: () => {
            onQuickWildEncounter();
            onClose();
          }
        };

  const appIcons: {
    id: string;
    label: string;
    icon: React.ReactNode;
    gradient: string;
    active?: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'map',
      label: 'Térkép',
      icon: <MapIcon className="w-5 h-5" />,
      gradient: 'from-amber-500 to-amber-700 border-amber-200/70',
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
      gradient: 'from-emerald-500 to-emerald-700 border-emerald-200/70',
      active: activeTab === 'party',
      onClick: () => {
        onSelectTab('party');
        onClose();
      }
    },
    {
      id: 'shop',
      label: 'Trafik',
      icon: <ShoppingBag className="w-5 h-5" />,
      gradient: 'from-orange-500 to-red-700 border-orange-200/70',
      active: activeTab === 'shop',
      onClick: () => {
        onSelectTab('shop');
        onClose();
      }
    },
    {
      id: 'dex',
      label: 'Csövidex',
      icon: <BookOpen className="w-5 h-5" />,
      gradient: 'from-sky-500 to-blue-700 border-sky-200/70',
      active: activeTab === 'dex',
      onClick: () => {
        onSelectTab('dex');
        onClose();
      }
    },
    {
      id: 'travel',
      label: 'MÁV',
      icon: <Train className="w-5 h-5" />,
      gradient: 'from-indigo-500 to-indigo-800 border-indigo-300/70',
      onClick: () => setScreen('travel')
    },
    {
      id: 'clock',
      label: 'Óra',
      icon: <Clock className="w-5 h-5" />,
      gradient: 'from-violet-500 to-purple-800 border-violet-300/70',
      onClick: () => setScreen('clock')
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
      icon: <HeartPulse className="w-5 h-5" />,
      gradient: 'from-rose-500 to-red-800 border-rose-300/70',
      onClick: () => {
        onQuickHeal();
        onClose();
      }
    },
    {
      id: 'repont',
      label: 'REpont',
      icon: <Recycle className="w-5 h-5" />,
      gradient: 'from-cyan-500 to-sky-800 border-cyan-300/70',
      onClick: () => {
        onUseRepont();
        onClose();
      }
    },
    {
      id: 'dpad',
      label: showDpad ? 'Pad: Be' : 'Irányító',
      icon: <Gamepad2 className="w-5 h-5" />,
      gradient: showDpad
        ? 'from-amber-400 to-amber-600 border-amber-100'
        : 'from-slate-600 to-slate-800 border-slate-400/50',
      active: showDpad,
      onClick: () => {
        onToggleDpad();
        onClose();
      }
    },
    {
      id: 'legend',
      label: 'Jelmagy.',
      icon: <MapIcon className="w-5 h-5" />,
      gradient: showLegend
        ? 'from-slate-200 to-slate-400 border-white text-slate-950'
        : 'from-slate-600 to-slate-800 border-slate-400/50',
      active: showLegend,
      onClick: () => {
        onToggleLegend();
        onClose();
      }
    },
    {
      id: 'guide',
      label: 'Súgó',
      icon: <HelpCircle className="w-5 h-5" />,
      gradient: 'from-teal-500 to-teal-800 border-teal-300/60',
      active: activeTab === 'guide',
      onClick: () => {
        onSelectTab('guide');
        onClose();
      }
    }
  ];

  return (
    <div
      className="fixed inset-0 z-[3100] bg-slate-950/55 backdrop-blur-[3px] flex items-end justify-end p-3 sm:p-5 pb-22"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Smartphone Chassis */}
      <div
        className="w-full max-w-[330px] max-h-[calc(100vh-108px)] rounded-[28px] border-[3px] border-slate-500/80 bg-[#080c14] shadow-[0_24px_64px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col animate-thought-pop"
        style={{
          boxShadow: '0 24px 64px rgba(0,0,0,0.9), inset 0 0 0 1px rgba(255,255,255,0.08)'
        }}
      >
        {/* Top Phone Status Bar */}
        <div
          className="px-4 pt-2 pb-1.5 flex items-center justify-between text-[11px] font-mono-num text-white/95 relative select-none"
          style={{
            background: `linear-gradient(120deg, ${tod.phoneSkyFrom}, ${tod.phoneSkyTo})`
          }}
        >
          <div className="flex items-center gap-1.5 font-bold">
            <span>{tod.clockText}</span>
            <PhaseIcon phaseId={tod.phaseId} className="w-3.5 h-3.5 text-amber-200" />
          </div>
          {/* Mini speaker pill */}
          <div
            aria-hidden="true"
            className="w-12 h-1.5 rounded-full bg-slate-950/75 border border-white/10"
          />
          <div className="flex items-center gap-1 text-white/85">
            <Signal className="w-3.5 h-3.5" />
            <BatteryMedium className="w-4 h-4" />
          </div>
        </div>

        {/* Scrollable Phone Display Content */}
        <div
          className="flex-1 overflow-y-auto flex flex-col text-[#f4f1ea]"
          style={{
            background: `linear-gradient(175deg, ${tod.phoneSkyFrom} 0%, ${tod.phoneSkyTo} 34%, #0d1320 68%, #0a0f1a 100%)`
          }}
        >
          {screen === 'home' && (
            <>
              {/* Lock/Time Widget (tappable -> opens Óra app) */}
              <button
                type="button"
                onClick={() => setScreen('clock')}
                className="mx-3 mt-2.5 p-3 rounded-2xl bg-slate-950/35 hover:bg-slate-950/50 border border-white/12 transition-colors flex items-center justify-between text-left cursor-pointer"
              >
                <div>
                  <div className="font-mono-num text-3xl font-bold leading-none tracking-tight text-white drop-shadow">
                    {tod.clockText}
                  </div>
                  <div className="text-[11px] text-amber-200/95 font-medium mt-1 flex items-center gap-1">
                    <PhaseIcon phaseId={tod.phaseId} className="w-3.5 h-3.5" />
                    <span>{tod.phaseLabel}</span>
                    <span className="text-slate-300/90 text-[10px]">· {seasonCfg.label}</span>
                    {timePaused && <span className="text-slate-300 text-[10px]">· Szünet</span>}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-pixel text-[11px] text-amber-300 max-w-[120px] truncate">
                    {SHORT_ZONE_LABELS[zoneId]}
                  </div>
                  <div className="text-[10px] text-white/65 mt-0.5">
                    Időbeállítás ›
                  </div>
                </div>
              </button>

              {/* Daily District Event Widget */}
              {dailyEvent && (
                <div className="mx-3 mt-2 px-2.5 py-2 rounded-xl bg-slate-950/50 border border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-pixel text-[10px] leading-none truncate"
                      style={{ color: dailyEvent.accentHex }}
                    >
                      {dailyEvent.title}
                    </span>
                    {encounterStreak > 0 && (
                      <span className="font-mono-num text-[10px] font-bold text-amber-300 shrink-0">
                        ×{encounterStreak} széria
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-300/85 leading-snug mt-0.5">
                    {dailyEvent.description}
                  </div>
                </div>
              )}

              {/* Lead Creature + Wallet Widget */}
              <div className="mx-3 mt-2 p-2.5 rounded-2xl bg-slate-950/48 border border-white/10 flex items-center gap-2.5">
                <div className="shrink-0 rounded-xl bg-slate-950/80 border border-white/10 p-1">
                  <CreatureSprite
                    speciesId={leadCreature.speciesId}
                    isShiny={leadCreature.isShiny}
                    size={38}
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
                    <div className="flex-1 h-1.5 rounded-full bg-slate-900 overflow-hidden">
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
                  <div className="flex items-center justify-between gap-2 mt-1 text-[10px] font-mono-num text-slate-300">
                    <div className="flex items-center gap-2.5">
                      <span>
                        Dex <strong className="text-emerald-400">{totalCaught}/{totalSpecies}</strong>
                      </span>
                      <span>
                        Csali <strong className="text-white">{totalBaits}</strong>
                      </span>
                      {hasShinyCharm && <span className="text-amber-300">★ 25%</span>}
                    </div>
                    {playerBackstory && (
                      <button
                        type="button"
                        onClick={() => setScreen('profile')}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/20 hover:bg-amber-400/35 border border-amber-400/45 text-[9px] font-semibold text-amber-200 cursor-pointer shrink-0"
                      >
                        <IdCard className="w-3 h-3" />
                        Személyi
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 4x3 Phone App Icon Grid */}
              <div className="px-3.5 pt-3.5 pb-2 grid grid-cols-4 gap-x-2 gap-y-3">
                {appIcons.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={app.onClick}
                    className="flex flex-col items-center gap-1 group cursor-pointer"
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${app.gradient} border flex items-center justify-center shadow-lg transition-transform group-hover:scale-105 group-active:scale-95 ${
                        app.active ? 'ring-2 ring-amber-300 ring-offset-1 ring-offset-slate-950' : ''
                      }`}
                    >
                      {app.icon}
                    </div>
                    <span className="text-[10px] font-medium text-slate-100 leading-none truncate max-w-full drop-shadow">
                      {app.label}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {screen === 'travel' && (
            <div className="p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setScreen('home')}
                  className="flex items-center gap-0.5 text-xs font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Főképernyő
                </button>
                <span className="font-pixel text-xs text-white flex items-center gap-1">
                  <Train className="w-3.5 h-3.5 text-indigo-300" />
                  MÁV Utazás
                </span>
              </div>

              <div className="px-2.5 py-1.5 rounded-xl bg-emerald-950/55 border border-emerald-500/40 text-[10px] text-emerald-200 truncate">
                Checkpoint: {activeCheckpoint.label}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {ZONE_ORDER.map((zId) => {
                  const active = zId === zoneId && activeTab === 'map';
                  const hasCp = activeCheckpoint.zoneId === zId;
                  const demoLocked = zId === 'blaha';
                  return (
                    <button
                      key={zId}
                      type="button"
                      onClick={() => {
                        onTravelZone(zId);
                        onClose();
                      }}
                      className={`px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-1.5 ${
                        active
                          ? 'bg-amber-400 text-slate-950 border-amber-100 font-bold'
                          : demoLocked
                          ? 'bg-slate-950/40 text-slate-400 border-red-500/35 hover:bg-slate-900/60'
                          : 'bg-slate-950/55 hover:bg-slate-800/80 text-slate-100 border-white/10'
                      }`}
                    >
                      {hasCp && (
                        <span
                          aria-hidden="true"
                          className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                            active ? 'bg-slate-950' : 'bg-emerald-400'
                          }`}
                        />
                      )}
                      <div className="min-w-0 leading-tight">
                        <div className="text-[11px] font-semibold truncate">
                          {SHORT_ZONE_LABELS[zId]}{demoLocked ? ' · Zárva' : ''}
                        </div>
                        <div
                          className={`text-[9px] truncate ${
                            active ? 'text-slate-800' : 'text-slate-400'
                          }`}
                        >
                          {ZONES[zId].name.split('·')[0].trim()}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {screen === 'clock' && (
            <div className="p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setScreen('home')}
                  className="flex items-center gap-0.5 text-xs font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Főképernyő
                </button>
                <span className="font-pixel text-xs text-white">Óra & Napszak</span>
              </div>

              {/* Sun/Moon Arc Readout */}
              <div className="p-3 rounded-2xl bg-slate-950/55 border border-white/12 text-center">
                <div className="font-mono-num text-4xl font-bold text-white leading-none">
                  {tod.clockText}
                </div>
                <div className="text-xs font-semibold text-amber-200 mt-1 flex items-center justify-center gap-1.5">
                  <PhaseIcon phaseId={tod.phaseId} className="w-4 h-4" />
                  <span>{tod.phaseLabel} · {seasonCfg.label}</span>
                </div>
                <div className="text-[10px] font-mono-num text-slate-300/80 mt-0.5">
                  Nap: {tod.sunriseText} – {tod.sunsetText}
                </div>
                <svg
                  viewBox="0 0 220 74"
                  className="w-full h-16 mt-1.5"
                  aria-hidden="true"
                >
                  <line
                    x1="12"
                    y1="62"
                    x2="208"
                    y2="62"
                    stroke="rgba(255,255,255,0.22)"
                    strokeDasharray="3 3"
                  />
                  {/* Seasonal max arc guide */}
                  {(() => {
                    const arcPeak = tod.skyProgress >= 0 ? seasonCfg.maxSunElev : seasonCfg.maxMoonElev;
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
                    const arcPeak = tod.skyProgress >= 0 ? seasonCfg.maxSunElev : seasonCfg.maxMoonElev;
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
                <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                  {tod.phaseDescription}
                </p>
              </div>

              {/* Season Switcher */}
              {onSetSeason && (
                <div className="grid grid-cols-4 gap-1">
                  {SEASON_ORDER.map((sid) => {
                    const sc = SEASONS[sid];
                    const active = sid === season;
                    return (
                      <button
                        key={sid}
                        type="button"
                        onClick={() => onSetSeason(sid)}
                        className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl border text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-slate-900/95 text-white'
                            : 'bg-slate-950/60 hover:bg-slate-900/80 border-white/10 text-slate-300'
                        }`}
                        style={active ? { borderColor: sc.accentHex } : undefined}
                      >
                        <span style={{ color: active ? sc.accentHex : '#94a3b8' }}>
                          <SeasonIcon season={sid} className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-[10px] font-semibold leading-none">{sc.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Pause / +1h Controls */}
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={onToggleTimePaused}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/15 text-xs font-semibold cursor-pointer"
                >
                  {timePaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5 text-amber-300" />}
                  {timePaused ? 'Idő indítása' : 'Idő szünet'}
                </button>
                <button
                  type="button"
                  onClick={() => onSetGameMinutes((gameMinutes + 60) % 1440)}
                  className="py-2 rounded-xl bg-violet-600/85 hover:bg-violet-500 border border-violet-300/60 text-xs font-semibold cursor-pointer"
                >
                  +1 óra
                </button>
              </div>

              {/* Direct Napszak Jumps (season-adjusted) */}
              <div className="grid grid-cols-3 gap-1.5">
                {seasonJumps.map((pj) => (
                  <button
                    key={pj.label}
                    type="button"
                    onClick={() => onSetGameMinutes(pj.minutes)}
                    className="py-1.5 px-1 rounded-xl bg-slate-950/65 hover:bg-amber-400/20 border border-white/12 text-center transition-colors cursor-pointer"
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

          {screen === 'profile' && playerBackstory && (
            <div className="p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setScreen('home')}
                  className="flex items-center gap-0.5 text-xs font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Főképernyő
                </button>
                <span className="font-pixel text-xs text-white flex items-center gap-1">
                  <IdCard className="w-3.5 h-3.5 text-amber-300" />
                  Személyi & Múlt
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950/58 border border-amber-400/35 space-y-2 text-xs">
                <div className="flex items-baseline justify-between border-b border-white/10 pb-1.5">
                  <span className="font-pixel text-sm text-amber-300">
                    {playerName || 'Hősünk'}
                  </span>
                  <span className="text-[10px] font-mono-num text-slate-300 capitalize">
                    {playerBackstory.gender} · szül. {playerBackstory.birthYear}
                  </span>
                </div>
                <div className="space-y-1.5 text-[11px] leading-snug">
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
                    <strong className={playerBackstory.worksInField ? 'text-emerald-300' : 'text-amber-200'}>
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
        </div>

        {/* Bottom Phone Dock */}
        <div className="px-3 py-2 bg-[#090d16] border-t border-white/10 flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={onToggleMute}
            className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 border border-white/10 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            {muted ? 'Néma' : '8-bit'}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToTitle();
            }}
            className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-[11px] font-semibold text-amber-200 border border-white/10 transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            Főmenü
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-1.5 rounded-xl bg-amber-500/90 hover:bg-amber-400 text-[11px] font-bold text-slate-950 transition-colors cursor-pointer"
          >
            Bezár
          </button>
        </div>

        {/* Subtle Home Bar Indicator */}
        <div className="bg-[#090d16] pb-1.5 flex justify-center">
          <div aria-hidden="true" className="w-24 h-1 rounded-full bg-white/25" />
        </div>
      </div>
    </div>
  );
};
