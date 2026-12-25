import React from 'react';
import { ZoneId } from '../types/game';

export type PanelFloorId = 'panel' | 'panel_f3' | 'panel_lift' | 'panel_lobby';

export interface ElevatorFloorConfig {
  zoneId: PanelFloorId;
  floorIndex: number; // 0=F, 1=2., 2=3., 3=4.
  shortCode: string; // '4' | '3' | '2' | 'F'
  label: string;
  subtitle: string;
  spawnX: number;
  spawnY: number;
  /** Door opening rect in % of the 1376x768 backdrop image */
  door: { left: number; top: number; width: number; height: number };
  /** Overhead digital floor LED rect in % */
  indicator: { left: number; top: number; width: number; height: number };
  /** Call button position in % (center point) */
  button: { left: number; top: number };
  /** Approximate tile center for proximity interaction checks */
  interactX: number;
  interactY: number;
}

export const PANEL_FLOOR_IDS: PanelFloorId[] = ['panel', 'panel_f3', 'panel_lift', 'panel_lobby'];

export function isPanelFloorId(z: ZoneId): z is PanelFloorId {
  return z === 'panel' || z === 'panel_f3' || z === 'panel_lift' || z === 'panel_lobby';
}

export const ELEVATOR_CONFIGS: Record<PanelFloorId, ElevatorFloorConfig> = {
  panel: {
    zoneId: 'panel',
    floorIndex: 3,
    shortCode: '4',
    label: '4. emelet',
    subtitle: 'Saját lakás & folyosó',
    spawnX: 17,
    spawnY: 8,
    door: { left: 62.6, top: 32.0, width: 7.05, height: 44.1 },
    indicator: { left: 64.7, top: 22.8, width: 2.86, height: 3.6 },
    button: { left: 71.97, top: 51.8 },
    interactX: 17.85,
    interactY: 8.2
  },
  panel_f3: {
    zoneId: 'panel_f3',
    floorIndex: 2,
    shortCode: '3',
    label: '3. emelet',
    subtitle: 'Lépcsőházi forduló',
    spawnX: 17,
    spawnY: 8,
    door: { left: 62.6, top: 32.0, width: 7.05, height: 44.1 },
    indicator: { left: 64.7, top: 22.8, width: 2.86, height: 3.6 },
    button: { left: 71.97, top: 51.8 },
    interactX: 17.85,
    interactY: 8.2
  },
  panel_lift: {
    zoneId: 'panel_lift',
    floorIndex: 1,
    shortCode: '2',
    label: '2. emelet',
    subtitle: 'Lifttér (eltorlaszolt lépcső)',
    spawnX: 17,
    spawnY: 8,
    door: { left: 62.6, top: 32.0, width: 7.05, height: 44.1 },
    indicator: { left: 64.7, top: 22.8, width: 2.86, height: 3.6 },
    button: { left: 71.97, top: 51.8 },
    interactX: 17.85,
    interactY: 8.2
  },
  panel_lobby: {
    zoneId: 'panel_lobby',
    floorIndex: 0,
    shortCode: 'F',
    label: 'Földszint',
    subtitle: 'Kapualj & kijárat az udvarra',
    spawnX: 17,
    spawnY: 8,
    door: { left: 62.6, top: 32.0, width: 7.05, height: 44.1 },
    indicator: { left: 64.7, top: 22.8, width: 2.86, height: 3.6 },
    button: { left: 71.97, top: 51.8 },
    interactX: 17.85,
    interactY: 8.2
  }
};

export function floorIndexToShort(idx: number): string {
  switch (idx) {
    case 3:
      return '4';
    case 2:
      return '3';
    case 1:
      return '2';
    default:
      return 'F';
  }
}

interface ElevatorDoorOverlayProps {
  zoneId: PanelFloorId;
  displayedFloor: PanelFloorId;
  doorsOpen: boolean;
  isUnlocked: boolean;
  isMoving: boolean;
  isPlayerNear: boolean;
  onClickDoor?: () => void;
  onClickCallButton: () => void;
}

export const ElevatorDoorOverlay: React.FC<ElevatorDoorOverlayProps> = ({
  zoneId,
  displayedFloor,
  doorsOpen,
  isUnlocked,
  isMoving,
  isPlayerNear,
  onClickDoor,
  onClickCallButton
}) => {
  const cfg = ELEVATOR_CONFIGS[zoneId];
  const displayCfg = ELEVATOR_CONFIGS[displayedFloor];
  const isHere = displayedFloor === zoneId && !isMoving;
  const openHere = isHere && doorsOpen && isUnlocked;

  return (
    <>
      {/* Animated Elevator Cabin Interior + Sliding Metallic Double Doors */}
      <button
        type="button"
        disabled={openHere}
        onClick={openHere ? undefined : onClickCallButton}
        aria-label={
          openHere
            ? 'Nyitott liftajtó — sétálj be!'
            : isUnlocked
            ? 'Lift hívása erre az emeletre'
            : 'Lezárt lift'
        }
        className={`absolute overflow-hidden p-0 border-0 bg-transparent focus:outline-none group ${
          openHere ? 'pointer-events-none cursor-default' : 'cursor-pointer'
        }`}
        style={{
          left: `${cfg.door.left}%`,
          top: `${cfg.door.top}%`,
          width: `${cfg.door.width}%`,
          height: `${cfg.door.height}%`,
          zIndex: 18
        }}
      >
        {/* Warm amber-lit retro panel cabin interior */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #ffbe5c 0%, #f0953c 42%, #b56022 86%, #6e3512 100%)'
          }}
        >
          {/* Back wall handrail & wood-panel seams */}
          <div className="absolute inset-x-[12%] top-[10%] bottom-[16%] border border-amber-950/35 bg-gradient-to-b from-amber-200/20 to-amber-950/20" />
          <div className="absolute inset-x-[8%] top-[62%] h-[6%] bg-gradient-to-b from-slate-200/90 to-slate-500/80 border-y border-slate-900/50 shadow-sm" />
          <div className="absolute inset-x-0 bottom-0 h-[14%] bg-gradient-to-t from-slate-950/65 to-amber-950/30" />
          {/* Overhead cabin lamp glow */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[3%] w-[52%] h-[8%] bg-amber-100 shadow-[0_0_16px_6px_rgba(254,243,199,0.85)]" />
        </div>

        {/* Left sliding steel door */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1/2 border-r border-slate-950/90 transition-transform ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transitionDuration: '680ms',
            transform: openHere ? 'translate3d(-92%, 0, 0)' : 'translate3d(0%, 0, 0)',
            background:
              'linear-gradient(90deg, #4b5563 0%, #64748b 38%, #525e6d 82%, #334155 100%)',
            boxShadow: 'inset 2px 0 0 rgba(255,255,255,0.14), inset -2px 0 0 rgba(0,0,0,0.4)'
          }}
        >
          <div className="absolute inset-y-0 right-[3px] w-[1px] bg-slate-900/60" />
          <div className="absolute inset-x-[18%] top-[12%] h-[76%] bg-gradient-to-b from-white/[0.06] via-transparent to-black/[0.12]" />
        </div>

        {/* Right sliding steel door */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-1/2 border-l border-slate-950/90 transition-transform ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transitionDuration: '680ms',
            transform: openHere ? 'translate3d(92%, 0, 0)' : 'translate3d(0%, 0, 0)',
            background:
              'linear-gradient(90deg, #334155 0%, #525e6d 18%, #64748b 62%, #475569 100%)',
            boxShadow: 'inset 2px 0 0 rgba(0,0,0,0.4), inset -2px 0 0 rgba(255,255,255,0.12)'
          }}
        >
          <div className="absolute inset-y-0 left-[3px] w-[1px] bg-slate-900/60" />
          <div className="absolute inset-x-[18%] top-[12%] h-[76%] bg-gradient-to-b from-white/[0.06] via-transparent to-black/[0.12]" />
        </div>

        {/* Subtle warm light spill when open & player hovers */}
        {openHere && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none border-2 border-amber-300/0 group-hover:border-amber-200/80 transition-colors"
          />
        )}
      </button>

      {/* Warm light spill onto terrazzo threshold directly below open doors */}
      <div
        aria-hidden="true"
        className="absolute pointer-events-none transition-opacity duration-500"
        style={{
          left: `${cfg.door.left - 1.4}%`,
          top: `${cfg.door.top + cfg.door.height}%`,
          width: `${cfg.door.width + 2.8}%`,
          height: '9.5%',
          opacity: openHere ? 0.85 : 0,
          background:
            'radial-gradient(ellipse 60% 100% at 50% 0%, rgba(255,190,92,0.52) 0%, rgba(255,165,64,0.18) 55%, rgba(255,165,64,0) 100%)',
          zIndex: 8
        }}
      />

      {/* Overhead Retro Amber/Red Digital Floor Indicator */}
      <div
        aria-hidden="true"
        className="absolute flex items-center justify-center bg-[#120f0d] border border-slate-700/90 shadow-[inset_0_0_6px_rgba(0,0,0,0.9)] pointer-events-none"
        style={{
          left: `${cfg.indicator.left}%`,
          top: `${cfg.indicator.top}%`,
          width: `${cfg.indicator.width}%`,
          height: `${cfg.indicator.height}%`,
          zIndex: 25
        }}
      >
        <span
          className={`font-pixel text-[10px] sm:text-[11px] font-bold leading-none tracking-wider ${
            !isUnlocked
              ? 'text-red-400 drop-shadow-[0_0_6px_rgba(248,113,113,0.9)]'
              : isMoving
              ? 'text-amber-300 animate-pulse drop-shadow-[0_0_6px_rgba(251,191,36,0.95)]'
              : isHere
              ? 'text-emerald-300 drop-shadow-[0_0_6px_rgba(52,211,153,0.9)]'
              : 'text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.85)]'
          }`}
        >
          {displayCfg.shortCode}
          {isMoving ? (cfg.floorIndex > displayCfg.floorIndex ? '▲' : '▼') : ''}
        </span>
      </div>

      {/* Interactive Wall Call Button (when closed/away) or non-clickable Open indicator */}
      {openHere ? (
        <span
          title="Sétálj be a nyitott liftbe a vezérlőpanelhez!"
          className={`absolute -translate-x-1/2 -translate-y-1/2 font-pixel text-[8px] sm:text-[9px] font-bold px-1.5 py-0.5 border transition-all whitespace-nowrap pointer-events-none select-none bg-emerald-400 text-slate-950 border-emerald-100 shadow-[0_0_14px_rgba(52,211,153,0.95)] ${
            isPlayerNear ? 'scale-110' : ''
          }`}
          style={{
            left: `${cfg.button.left}%`,
            top: `${cfg.button.top}%`,
            zIndex: 35
          }}
        >
          LIFT
        </span>
      ) : (
        <button
          type="button"
          onClick={onClickCallButton}
          title={
            !isUnlocked
              ? 'A lift zárva van (győzd le Őrmester Pistát!)'
              : `Lift hívása (jelenleg: ${displayCfg.label})`
          }
          className={`absolute -translate-x-1/2 -translate-y-1/2 font-pixel text-[8px] sm:text-[9px] font-bold px-1.5 py-0.5 border transition-all cursor-pointer whitespace-nowrap ${
            !isUnlocked
              ? 'bg-red-950/92 text-red-200 border-red-400/90 shadow-[0_0_10px_rgba(248,113,113,0.65)]'
              : isMoving
              ? 'bg-amber-950/92 text-amber-200 border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.85)] animate-pulse'
              : `bg-amber-400 text-slate-950 border-amber-100 hover:bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.85)] ${
                  isPlayerNear ? 'scale-110' : ''
                }`
          }`}
          style={{
            left: `${cfg.button.left}%`,
            top: `${cfg.button.top}%`,
            zIndex: 35
          }}
        >
          {!isUnlocked ? 'ZÁRVA' : isMoving ? '...' : 'HÍVÁS'}
        </button>
      )}
    </>
  );
};

interface ElevatorPanelModalProps {
  currentZone: PanelFloorId;
  activeFloor: PanelFloorId;
  isTravelling: boolean;
  onSelectFloor: (target: PanelFloorId) => void;
  onClose: () => void;
}

export const ElevatorPanelModal: React.FC<ElevatorPanelModalProps> = ({
  currentZone,
  activeFloor,
  isTravelling,
  onSelectFloor,
  onClose
}) => {
  const displayCfg = ELEVATOR_CONFIGS[activeFloor];
  const floorOrder: PanelFloorId[] = ['panel', 'panel_f3', 'panel_lift', 'panel_lobby'];

  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
      style={{ zIndex: 2200 }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isTravelling) onClose();
      }}
    >
      <div className="w-full max-w-[270px] bg-gradient-to-b from-[#2f353f] via-[#232830] to-[#1a1e24] border-2 border-[#6e7785] shadow-[0_18px_48px_rgba(0,0,0,0.85)] p-4 text-slate-100">
        {/* Top screw accents & title */}
        <div className="flex items-center justify-between border-b border-slate-600/80 pb-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-slate-400 border border-slate-900" aria-hidden="true" />
            <span className="font-pixel text-xs text-amber-300 tracking-wide">
              LIFT VEZÉRLŐPANEL
            </span>
          </div>
          <span className="w-2 h-2 rounded-full bg-slate-400 border border-slate-900" aria-hidden="true" />
        </div>

        {/* Retro LED floor display */}
        <div className="bg-[#0d0a09] border-2 border-slate-700 px-3 py-2 mb-3 flex items-center justify-between shadow-[inset_0_2px_10px_rgba(0,0,0,0.95)]">
          <div className="leading-tight">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              {isTravelling ? 'Közlekedik...' : 'Jelenlegi szint'}
            </div>
            <div className="font-pixel text-xs text-amber-200">{displayCfg.label}</div>
          </div>
          <div
            className={`font-pixel text-3xl leading-none font-bold px-2 ${
              isTravelling
                ? 'text-amber-300 animate-pulse drop-shadow-[0_0_10px_rgba(251,191,36,0.9)]'
                : 'text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.85)]'
            }`}
          >
            {displayCfg.shortCode}
          </div>
        </div>

        {/* Classic vertical stack of brushed-metal floor buttons */}
        <div className="flex flex-col gap-2">
          {floorOrder.map((fid) => {
            const cfg = ELEVATOR_CONFIGS[fid];
            const isCurrent = fid === currentZone && !isTravelling;
            const isTarget = fid === activeFloor && isTravelling;
            return (
              <button
                key={fid}
                type="button"
                disabled={isTravelling}
                onClick={() => {
                  if (isCurrent) {
                    onClose();
                  } else {
                    onSelectFloor(fid);
                  }
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 border transition-all text-left cursor-pointer disabled:cursor-wait ${
                  isTarget
                    ? 'bg-amber-500/25 border-amber-300 text-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.5)]'
                    : isCurrent
                    ? 'bg-emerald-950/75 border-emerald-400/90 text-emerald-100'
                    : 'bg-[#171b22] hover:bg-[#242b36] border-slate-500/80 hover:border-amber-300/90 text-slate-100'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-pixel text-base font-bold border-2 shrink-0 ${
                    isTarget
                      ? 'bg-amber-400 text-slate-950 border-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.9)]'
                      : isCurrent
                      ? 'bg-emerald-400 text-slate-950 border-emerald-100'
                      : 'bg-gradient-to-b from-slate-300 to-slate-500 text-slate-950 border-slate-200'
                  }`}
                >
                  {cfg.shortCode}
                </span>
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="font-pixel text-xs">
                    {cfg.label}
                    {isCurrent && (
                      <span className="ml-1.5 text-[10px] text-emerald-300">(Itt vagy)</span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{cfg.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Exit button */}
        <button
          type="button"
          disabled={isTravelling}
          onClick={onClose}
          className="mt-3 w-full py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-500 text-xs font-pixel text-amber-200 transition-colors cursor-pointer"
        >
          ◀ Kilépés a folyosóra
        </button>
      </div>
    </div>
  );
};
