import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { HEAL_CHECKPOINT_LABELS, ZONE_ORDER, ZONES, charToTile, isTileWalkable } from '../data/maps';
import { Checkpoint, CreatureInstance, DEFAULT_PLAYER_APPEARANCE, MapNpc, PlayerAppearance, TileKind, ZoneId } from '../types/game';
import { OVERWORLD_BACKDROPS } from '../utils/hdAssets';
import {
  MAP_REF_H,
  WORLD_OCCLUDERS,
  polygonToClipPath
} from '../utils/worldOccluders';
import { soundFx } from '../utils/sound';
import { AppearanceCustomizerPanel } from './AppearanceCustomizerPanel';
import { AtmosphericLightingCanvas } from './AtmosphericLightingCanvas';
import { HeroCustomSprite, HeroMirrorPortrait } from './HeroSprites';
import {
  CreatureSprite,
  EncounterPropSprite,
  NpcOverworldSprite,
  PlayerOverworldSprite
} from './PixelSprites';

interface OverworldMapProps {
  zoneId: ZoneId;
  playerX: number;
  playerY: number;
  leadCreature: CreatureInstance;
  leadSpeciesName: string;
  forint: number;
  totalCaught: number;
  totalSpecies: number;
  totalBaits: number;
  defeatedTrainers: Record<string, boolean>;
  caughtCryptidShrines: Record<string, boolean>;
  activeDialogue: {
    speaker: string;
    role: string;
    lines: string[];
    lineIdx: number;
    npc?: MapNpc;
  } | null;
  statusBanner: string;
  hasShinyCharm: boolean;
  playerAppearance?: PlayerAppearance;
  activeCheckpoint: Checkpoint;
  onMovePlayer: (nx: number, ny: number, newZone?: ZoneId) => void;
  onInteractNpc: (npc: MapNpc) => void;
  onAdvanceDialogue: () => void;
  onTriggerHealStand: (zoneId: ZoneId, x: number, y: number, label: string) => void;
  onQuickHeal: () => void;
  onUpdateAppearance: (next: PlayerAppearance) => void;
  onOpenShop: () => void;
  onUseRepont: () => void;
  onQuickWildEncounter: () => void;
}

const GRID_W = 16;
const GRID_H = 11;
const CELL_REF_H = MAP_REF_H / GRID_H;

function rowFootZ(row: number): number {
  return Math.round((row + 1) * CELL_REF_H - 2);
}

const SHORT_ZONE_LABELS: Record<ZoneId, string> = {
  room: 'Szoba',
  bathroom: 'Fürdő',
  panel: 'Panelház',
  blaha: 'Blaha',
  kobanya: 'Kőbánya',
  hortobagy: 'Hortobágy',
  matra_balaton: 'Mátra–Balaton'
};

const SAFE_SPAWN: Record<ZoneId, { x: number; y: number }> = {
  room: { x: 7, y: 8 },
  bathroom: { x: 5, y: 9 },
  panel: { x: 2, y: 2 },
  blaha: { x: 6, y: 5 },
  kobanya: { x: 6, y: 7 },
  hortobagy: { x: 7, y: 4 },
  matra_balaton: { x: 5, y: 5 }
};

export const OverworldMap: React.FC<OverworldMapProps> = ({
  zoneId,
  playerX,
  playerY,
  leadCreature,
  leadSpeciesName,
  forint,
  totalCaught,
  totalSpecies,
  totalBaits,
  defeatedTrainers,
  caughtCryptidShrines,
  activeDialogue,
  statusBanner,
  hasShinyCharm,
  playerAppearance,
  activeCheckpoint,
  onMovePlayer,
  onInteractNpc,
  onAdvanceDialogue,
  onTriggerHealStand,
  onQuickHeal,
  onUpdateAppearance,
  onOpenShop,
  onUseRepont,
  onQuickWildEncounter
}) => {
  const zone = ZONES[zoneId];
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [isMoving, setIsMoving] = useState<boolean>(false);
  const [snapTeleport, setSnapTeleport] = useState<boolean>(false);
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const [showDpad, setShowDpad] = useState<boolean>(false);
  const [showLegend, setShowLegend] = useState<boolean>(false);
  const [showMirrorEditor, setShowMirrorEditor] = useState<boolean>(false);

  const STEP_MS = 230;
  const playerAvatarRef = React.useRef<HTMLDivElement | null>(null);
  const heldStackRef = React.useRef<Array<'up' | 'down' | 'left' | 'right'>>([]);
  const isSteppingRef = React.useRef<boolean>(false);
  const stepTimerRef = React.useRef<number | null>(null);
  const stateRef = React.useRef({
    zone,
    zoneId,
    playerX,
    playerY,
    activeDialogue,
    onMovePlayer,
    onInteractNpc,
    onAdvanceDialogue,
    onTriggerHealStand,
    onOpenShop,
    onUseRepont
  });
  stateRef.current = {
    zone,
    zoneId,
    playerX,
    playerY,
    activeDialogue,
    onMovePlayer,
    onInteractNpc,
    onAdvanceDialogue,
    onTriggerHealStand,
    onOpenShop,
    onUseRepont
  };

  const prevZoneIdRef = React.useRef<ZoneId>(zoneId);
  const isZoneChanging = prevZoneIdRef.current !== zoneId;

  useEffect(() => {
    prevZoneIdRef.current = zoneId;
    heldStackRef.current = [];
    setImgFailed(false);
    if (zoneId !== 'bathroom') {
      setShowMirrorEditor(false);
    } else {
      setFacing('left');
    }
    // Momentarily disable slide transition when changing zones so player doesn't fly across the new map
    setSnapTeleport(true);
    const id = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setSnapTeleport(false));
    });
    return () => window.cancelAnimationFrame(id);
  }, [zoneId]);

  useEffect(() => {
    if (activeDialogue) {
      heldStackRef.current = [];
    }
  }, [activeDialogue]);

  // If an older save left the player standing on a newly blocked wall/fence/water tile, nudge to nearest safe spot
  useEffect(() => {
    const ch = zone.grid[playerY]?.[playerX];
    if (!ch || isTileWalkable(charToTile(ch))) return;
    let best: { x: number; y: number } = SAFE_SPAWN[zoneId];
    let bestDist = Infinity;
    for (let y = 0; y < zone.grid.length; y++) {
      for (let x = 0; x < zone.grid[y].length; x++) {
        if (!isTileWalkable(charToTile(zone.grid[y][x]))) continue;
        if (zone.npcs.some((n) => n.x === x && n.y === y)) continue;
        const d = Math.abs(x - playerX) + Math.abs(y - playerY);
        if (d < bestDist) {
          bestDist = d;
          best = { x, y };
        }
      }
    }
    onMovePlayer(best.x, best.y);
  }, [zone, zoneId, playerX, playerY, onMovePlayer]);

  const stopStepLoop = useCallback(() => {
    if (stepTimerRef.current !== null) {
      window.clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
    isSteppingRef.current = false;
    setIsMoving(false);
  }, []);

  const attemptStepRef = React.useRef<(dx: number, dy: number, fromHold?: boolean) => boolean>(
    () => false
  );

  const runNextHeldStep = useCallback(() => {
    const dir = heldStackRef.current[heldStackRef.current.length - 1];
    if (!dir || stateRef.current.activeDialogue) {
      isSteppingRef.current = false;
      setIsMoving(false);
      return;
    }
    const delta =
      dir === 'up'
        ? [0, -1]
        : dir === 'down'
        ? [0, 1]
        : dir === 'left'
        ? [-1, 0]
        : [1, 0];

    const moved = attemptStepRef.current(delta[0], delta[1], true);
    if (!moved) {
      isSteppingRef.current = false;
      setIsMoving(false);
    }
  }, []);

  const attemptStep = useCallback(
    (dx: number, dy: number, fromHold: boolean = false): boolean => {
      const s = stateRef.current;
      if (s.activeDialogue) {
        if (!fromHold) s.onAdvanceDialogue();
        return false;
      }

      if (dx < 0) setFacing('left');
      if (dx > 0) setFacing('right');

      const tx = s.playerX + dx;
      const ty = s.playerY + dy;

      if (ty < 0 || ty >= s.zone.grid.length || tx < 0 || tx >= s.zone.grid[0].length) {
        return false;
      }

      const blockingNpc = s.zone.npcs.find((n) => n.x === tx && n.y === ty);
      if (blockingNpc) {
        if (!fromHold || !isSteppingRef.current) {
          soundFx.playSelect();
          s.onInteractNpc(blockingNpc);
          heldStackRef.current = [];
        }
        return false;
      }

      const ch = s.zone.grid[ty][tx];
      const tile: TileKind = charToTile(ch);
      if (!isTileWalkable(tile)) return false;

      if (
        tile === 'portal_north' ||
        tile === 'portal_south' ||
        tile === 'portal_east' ||
        tile === 'portal_west'
      ) {
        const dirMap: Record<string, 'north' | 'south' | 'east' | 'west'> = {
          portal_north: 'north',
          portal_south: 'south',
          portal_east: 'east',
          portal_west: 'west'
        };
        const portal = s.zone.portals.find((p) => p.direction === dirMap[tile]);
        if (portal) {
          soundFx.playSelect();
          heldStackRef.current = [];
          stopStepLoop();
          s.onMovePlayer(portal.targetX, portal.targetY, portal.targetZone);
          return false;
        }
      }

      // Lock movement cadence so holding a key glides one tile per STEP_MS
      isSteppingRef.current = true;
      setIsMoving(true);
      soundFx.playStep();
      s.onMovePlayer(tx, ty);

      if (stepTimerRef.current !== null) {
        window.clearTimeout(stepTimerRef.current);
      }

      const triggeredSpecial = tile === 'heal_stand' || tile === 'shop_door' || tile === 'repont';
      if (tile === 'heal_stand') {
        s.onTriggerHealStand(s.zoneId, tx, ty, HEAL_CHECKPOINT_LABELS[s.zoneId]);
      } else if (tile === 'shop_door') {
        heldStackRef.current = [];
        s.onOpenShop();
      } else if (tile === 'repont') {
        s.onUseRepont();
      }

      stepTimerRef.current = window.setTimeout(() => {
        stepTimerRef.current = null;
        if (!triggeredSpecial && heldStackRef.current.length > 0 && !stateRef.current.activeDialogue) {
          runNextHeldStep();
        } else {
          isSteppingRef.current = false;
          setIsMoving(false);
        }
      }, STEP_MS);

      return true;
    },
    [runNextHeldStep, stopStepLoop]
  );

  attemptStepRef.current = attemptStep;

  const pushHeldDir = useCallback(
    (dir: 'up' | 'down' | 'left' | 'right') => {
      if (!heldStackRef.current.includes(dir)) {
        heldStackRef.current.push(dir);
      }
      if (!isSteppingRef.current) {
        runNextHeldStep();
      }
    },
    [runNextHeldStep]
  );

  const releaseHeldDir = useCallback((dir: 'up' | 'down' | 'left' | 'right') => {
    heldStackRef.current = heldStackRef.current.filter((d) => d !== dir);
  }, []);

  const interactAdjacent = useCallback(() => {
    const s = stateRef.current;
    if (s.activeDialogue) {
      s.onAdvanceDialogue();
      return;
    }

    const dirs = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0]
    ];
    for (const [dx, dy] of dirs) {
      const nx = s.playerX + dx;
      const ny = s.playerY + dy;
      const npc = s.zone.npcs.find((n) => n.x === nx && n.y === ny);
      if (npc) {
        soundFx.playSelect();
        s.onInteractNpc(npc);
        return;
      }
    }

    const currentTile = charToTile(s.zone.grid[s.playerY]?.[s.playerX] || '.');
    if (currentTile === 'heal_stand') {
      s.onTriggerHealStand(s.zoneId, s.playerX, s.playerY, HEAL_CHECKPOINT_LABELS[s.zoneId]);
    } else if (currentTile === 'shop_door') s.onOpenShop();
    else if (currentTile === 'repont') s.onUseRepont();
    else if (s.zoneId === 'bathroom' && s.playerX <= 5) {
      soundFx.playSelect();
      setShowMirrorEditor((v) => !v);
    }
  }, []);

  useEffect(() => {
    const mapKeyToDir = (key: string): 'up' | 'down' | 'left' | 'right' | null => {
      if (key === 'ArrowUp' || key === 'w' || key === 'W') return 'up';
      if (key === 'ArrowDown' || key === 's' || key === 'S') return 'down';
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') return 'left';
      if (key === 'ArrowRight' || key === 'd' || key === 'D') return 'right';
      return null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT') return;

      const dir = mapKeyToDir(e.key);
      if (dir) {
        e.preventDefault();
        // Ignore rapid OS key-repeat events; our fixed-cadence loop handles smooth stepping
        if (e.repeat) return;
        pushHeldDir(dir);
        return;
      }

      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) interactAdjacent();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const dir = mapKeyToDir(e.key);
      if (dir) {
        releaseHeldDir(dir);
      }
    };

    const onBlur = () => {
      heldStackRef.current = [];
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      if (stepTimerRef.current !== null) {
        window.clearTimeout(stepTimerRef.current);
      }
    };
  }, [interactAdjacent, pushHeldDir, releaseHeldDir]);

  const dynamicLights = useMemo(() => {
    const lights: {
      xPct: number;
      yPct: number;
      radius: number;
      color: string;
      intensity: number;
    }[] = [];

    zone.grid.forEach((row, y) => {
      row.split('').forEach((ch, x) => {
        const xPct = (x + 0.5) / GRID_W;
        const yPct = (y + 0.5) / GRID_H;
        if (ch === 'H') {
          const isCp =
            activeCheckpoint.zoneId === zoneId &&
            activeCheckpoint.x === x &&
            activeCheckpoint.y === y;
          lights.push({
            xPct,
            yPct,
            radius: isCp ? 160 : 130,
            color: isCp ? '52, 211, 153' : '255, 115, 70',
            intensity: isCp ? 0.5 : 0.42
          });
        } else if (ch === 'S') {
          lights.push({ xPct, yPct, radius: 135, color: '74, 222, 128', intensity: 0.36 });
        } else if (ch === 'R') {
          lights.push({ xPct, yPct, radius: 115, color: '56, 189, 248', intensity: 0.38 });
        }
      });
    });

    zone.npcs.forEach((npc) => {
      if (npc.cryptidEncounter) {
        lights.push({
          xPct: (npc.x + 0.5) / GRID_W,
          yPct: (npc.y + 0.5) / GRID_H,
          radius: 155,
          color: '192, 132, 252',
          intensity: 0.48
        });
      } else if (npc.spriteVariant === 'clue_note') {
        lights.push({
          xPct: (npc.x + 0.5) / GRID_W,
          yPct: (npc.y + 0.5) / GRID_H,
          radius: 120,
          color: '251, 191, 36',
          intensity: 0.36
        });
      } else if (npc.trainerTeam && !defeatedTrainers[npc.id]) {
        lights.push({
          xPct: (npc.x + 0.5) / GRID_W,
          yPct: (npc.y + 0.5) / GRID_H,
          radius: 95,
          color: '248, 113, 113',
          intensity: 0.25
        });
      }
    });

    return lights;
  }, [zone, zoneId, defeatedTrainers, activeCheckpoint]);

  const playerLightPct = {
    x: (playerX + 0.5) / GRID_W,
    y: (playerY + 0.5) / GRID_H
  };

  return (
    <div className="w-full flex flex-col bg-[#0f1521] border border-slate-700/85 shadow-2xl overflow-hidden">
      {/* Main Full-Width HD-2D World Stage locked to exact 1376x768 map aspect ratio so collision matches pixels on every screen */}
      <div className="w-full bg-[#070a11] flex justify-center">
        <div
          className="relative w-full aspect-[1376/768] bg-[#0a0e16] overflow-hidden select-none"
          style={{
            maxWidth:
              zoneId === 'bathroom' && showMirrorEditor
                ? 'calc((100vh - 340px) * 1376 / 768)'
                : 'calc((100vh - 146px) * 1376 / 768)'
          }}
        >
        {/* Top-Down HD-2D Environment Backdrop */}
        {!imgFailed && (
          <img
            src={OVERWORLD_BACKDROPS[zoneId]}
            alt={zone.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-fill pixelated brightness-[0.94] contrast-[1.06]"
          />
        )}

        {/* Clickable Live Mirror Reflection inside the playable Bathroom */}
        {zoneId === 'bathroom' && (
          <>
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                setFacing('left');
                setShowMirrorEditor((v) => !v);
              }}
              aria-label="Külső megváltoztatása a tükörnél"
              className="absolute z-30 overflow-hidden cursor-pointer flex items-end justify-center border border-amber-200/45 hover:border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.3)] hover:shadow-[0_0_28px_rgba(251,191,36,0.6)] transition-shadow"
              style={{
                left: '17.3%',
                top: '25.8%',
                width: '8.7%',
                height: '28.2%',
                transform: 'perspective(320px) rotateY(19deg)',
                background:
                  'linear-gradient(155deg, rgba(255,214,135,0.16) 0%, rgba(15,23,42,0.52) 60%, rgba(30,41,59,0.72) 100%)'
              }}
            >
              <div className="w-[106%] aspect-square translate-y-[4%] pointer-events-none [&_canvas]:!w-full [&_canvas]:!h-full">
                <HeroMirrorPortrait
                  appearance={playerAppearance || DEFAULT_PLAYER_APPEARANCE}
                  size={120}
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(125deg, rgba(255,255,255,0.18) 0%, transparent 32%, transparent 66%, rgba(255,255,255,0.08) 100%)'
                }}
              />
            </button>
            <span
              aria-hidden="true"
              className="absolute z-30 pointer-events-none font-pixel text-[9px] px-1.5 py-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_10px_rgba(251,191,36,0.85)]"
              style={{ left: '19.1%', top: '21.8%' }}
            >
              TÜKÖR
            </span>
          </>
        )}

        {/* Interactive 16x11 World Grid Layer (ground clicks, landmarks & portals) */}
        <div
          className="absolute inset-0 grid z-10"
          style={{ gridTemplateColumns: `repeat(${GRID_W}, minmax(0, 1fr))` }}
        >
          {zone.grid.map((row, y) =>
            row.split('').map((ch, x) => {
              const tile = charToTile(ch);
              const npcHere = zone.npcs.find((n) => n.x === x && n.y === y);
              const isAdjacent = Math.abs(playerX - x) + Math.abs(playerY - y) === 1;
              const walkable = isTileWalkable(tile);

              return (
                <button
                  key={`${x}-${y}`}
                  type="button"
                  onClick={() => {
                    if (isAdjacent) {
                      attemptStep(x - playerX, y - playerY);
                    } else if (npcHere) {
                      soundFx.playSelect();
                      onInteractNpc(npcHere);
                    } else if (walkable) {
                      const dx = x - playerX;
                      const dy = y - playerY;
                      if (Math.abs(dx) >= Math.abs(dy)) {
                        attemptStep(dx > 0 ? 1 : -1, 0);
                      } else {
                        attemptStep(0, dy > 0 ? 1 : -1);
                      }
                    }
                  }}
                  aria-label={`Mező ${x},${y}`}
                  className={`relative flex items-center justify-center p-0 transition-colors duration-150 ${
                    walkable ? 'cursor-pointer' : 'cursor-default'
                  } ${isAdjacent && walkable ? 'hover:bg-amber-200/12' : ''}`}
                >
                  {/* Glowing Landmarks */}
                  {tile === 'heal_stand' && (() => {
                    const isActiveCp =
                      activeCheckpoint.zoneId === zoneId &&
                      activeCheckpoint.x === x &&
                      activeCheckpoint.y === y;
                    const baseLabel = zoneId === 'room' ? 'ÁGY' : 'GYÓGY';
                    return (
                      <div className="flex flex-col items-center pointer-events-none">
                        {isActiveCp && (
                          <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-emerald-400 text-slate-950 font-bold shadow-[0_0_10px_rgba(52,211,153,0.9)]">
                            AKTÍV
                          </span>
                        )}
                        <div
                          className={`px-1.5 py-0.5 border ${
                            isActiveCp
                              ? 'bg-emerald-950/92 border-emerald-300 shadow-[0_0_18px_rgba(52,211,153,0.75)]'
                              : 'bg-red-950/90 border-amber-300/90 shadow-[0_0_16px_rgba(248,113,113,0.65)]'
                          }`}
                        >
                          <span
                            className={`font-pixel text-[10px] sm:text-[11px] font-bold leading-none ${
                              isActiveCp ? 'text-emerald-200' : 'text-amber-200'
                            }`}
                          >
                            {isActiveCp ? `${baseLabel} ★` : baseLabel}
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {tile === 'shop_door' && (
                    <div className="px-1.5 py-0.5 bg-emerald-950/90 border border-emerald-300/90 shadow-[0_0_16px_rgba(52,211,153,0.65)] pointer-events-none">
                      <span className="font-pixel text-[10px] sm:text-[11px] font-bold text-emerald-200 leading-none">
                        [T]
                      </span>
                    </div>
                  )}

                  {tile === 'repont' && (
                    <div className="px-1.5 py-0.5 bg-sky-950/90 border border-sky-300/90 shadow-[0_0_16px_rgba(56,189,248,0.65)] pointer-events-none">
                      <span className="font-pixel text-[10px] sm:text-[11px] font-bold text-sky-200 leading-none">
                        50Ft
                      </span>
                    </div>
                  )}

                  {/* Zone Portals */}
                  {(tile === 'portal_north' ||
                    tile === 'portal_south' ||
                    tile === 'portal_east' ||
                    tile === 'portal_west') && (
                    <div className="flex flex-col items-center pointer-events-none">
                      {zoneId === 'panel' && tile === 'portal_north' && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          SZOBA
                        </span>
                      )}
                      {zoneId === 'room' && tile === 'portal_east' && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          FOLYOSÓ
                        </span>
                      )}
                      {zoneId === 'room' && tile === 'portal_west' && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          FÜRDŐ
                        </span>
                      )}
                      {zoneId === 'bathroom' && tile === 'portal_east' && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          SZOBA
                        </span>
                      )}
                      <div className="w-7 h-7 bg-amber-500/35 border border-amber-300/90 shadow-[0_0_14px_rgba(251,191,36,0.7)] flex items-center justify-center">
                        <span className="font-pixel text-xs text-amber-100 leading-none">
                          {tile === 'portal_north'
                            ? '▲'
                            : tile === 'portal_south'
                            ? '▼'
                            : tile === 'portal_east'
                            ? '▶'
                            : '◀'}
                        </span>
                      </div>
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Y-Sorted Encounter Props Layer */}
        {zone.grid.map((row, y) =>
          row.split('').map((ch, x) => {
            if (charToTile(ch) !== 'ambush') return null;
            return (
              <div
                key={`prop-${x}-${y}`}
                className={`absolute pointer-events-none flex items-end justify-center ${
                  zoneId === 'panel' ? 'pb-2 sm:pb-2.5' : ''
                }`}
                style={{
                  left: `${(x / GRID_W) * 100}%`,
                  top: `${(y / GRID_H) * 100}%`,
                  width: `${100 / GRID_W}%`,
                  height: `${100 / GRID_H}%`,
                  zIndex: rowFootZ(y) - 18
                }}
              >
                <EncounterPropSprite
                  theme={zone.ambientTheme}
                  variantSeed={x * 7 + y * 13}
                  size={48}
                />
              </div>
            );
          })
        )}

        {/* Y-Sorted Animated NPCs & Cryptid Shrines Layer */}
        {zone.npcs.map((npc) => (
          <div
            key={`npc-${npc.id}`}
            className={`absolute pointer-events-none flex flex-col items-center justify-end ${
              zoneId === 'panel' ? 'pb-2 sm:pb-2.5' : 'pb-0.5'
            }`}
            style={{
              left: `${(npc.x / GRID_W) * 100}%`,
              top: `${(npc.y / GRID_H) * 100}%`,
              width: `${100 / GRID_W}%`,
              height: `${100 / GRID_H}%`,
              zIndex: rowFootZ(npc.y)
            }}
          >
            {npc.spriteVariant === 'clue_note' && (
              <span className="font-pixel text-[10px] text-amber-950 bg-amber-300/95 border border-amber-100 px-1 mb-0.5 shadow-[0_0_10px_rgba(251,191,36,0.85)]">
                NYOM ?
              </span>
            )}
            {npc.cryptidEncounter && !caughtCryptidShrines[npc.id] && (
              <span className="font-pixel text-[10px] text-amber-200 bg-purple-950/95 border border-purple-300 px-1 mb-0.5 shadow-[0_0_10px_rgba(192,132,252,0.85)]">
                KRIPTID
              </span>
            )}
            {npc.trainerTeam && !defeatedTrainers[npc.id] && (
              <span className="font-pixel text-[10px] text-white bg-red-700/95 border border-red-300 px-1 mb-0.5 shadow-[0_0_10px_rgba(248,113,113,0.75)]">
                !
              </span>
            )}
            <NpcOverworldSprite variant={npc.spriteVariant} size={46} />
          </div>
        ))}

        {/* Smoothly Animated Player Avatar Layer — Y-sorted with world props & NPCs */}
        <div
          ref={playerAvatarRef}
          className={`absolute pointer-events-none ${
            snapTeleport || isZoneChanging
              ? 'transition-none'
              : 'transition-transform duration-[230ms] ease-linear'
          }`}
          style={{
            width: `${100 / GRID_W}%`,
            height: `${100 / GRID_H}%`,
            transform: `translate(${playerX * 100}%, ${playerY * 100}%)`,
            zIndex: rowFootZ(playerY)
          }}
        >
          <div
            className={`w-full h-full flex items-end justify-center relative ${
              zoneId === 'panel' ? 'pb-2 sm:pb-2.5' : 'pb-0.5'
            }`}
          >
            {zoneId === 'room' || zoneId === 'bathroom' ? (
              <div
                className="pointer-events-none flex items-end justify-center shrink-0"
                style={{ height: zoneId === 'bathroom' ? '590%' : '540%' }}
              >
                <HeroCustomSprite
                  appearance={playerAppearance || DEFAULT_PLAYER_APPEARANCE}
                  facing={facing}
                  isMoving={isMoving}
                  fullHeight
                />
              </div>
            ) : (
              <PlayerOverworldSprite
                size={54}
                isMoving={isMoving}
                facing={facing}
                appearance={playerAppearance}
              />
            )}
          </div>
        </div>

        {/* 2.5D Foreground Occluder Cutouts (reuses exact background image clipped tightly to each tall object) */}
        {!imgFailed &&
          WORLD_OCCLUDERS[zoneId].map((occ) => (
            <div
              key={occ.id}
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none pixelated brightness-[0.94] contrast-[1.06]"
              style={{
                backgroundImage: `url(${OVERWORLD_BACKDROPS[zoneId]})`,
                backgroundSize: '100% 100%',
                clipPath: polygonToClipPath(occ.points),
                opacity: occ.opacity ?? 1,
                zIndex: Math.round(occ.footY)
              }}
            />
          ))}

        {/* Uniform ambient vignette applied above background, entities & occluders for seamless blending */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-transparent to-slate-950/45 pointer-events-none"
          style={{ zIndex: 1100 }}
        />

        {/* Dynamic Volumetric Lighting & Particle Overlay */}
        <AtmosphericLightingCanvas
          theme={zone.ambientTheme}
          playerLightPct={playerLightPct}
          playerTargetRef={playerAvatarRef}
          dynamicLights={dynamicLights}
          className="absolute inset-0 w-full h-full z-[1200]"
        />

        {/* UNIFIED FLOATING TOP HUD INSIDE VIEWPORT (Zero wasted height!) */}
        <div
          className="absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2 pointer-events-none"
          style={{ zIndex: 1500 }}
        >
          {/* Top-Left: Zone Title + Lead Creature Compact Glass Chip */}
          <div className="pointer-events-auto bg-slate-950/78 backdrop-blur-md border border-slate-600/75 px-3 py-2 flex items-center gap-3 shadow-lg">
            <CreatureSprite
              speciesId={leadCreature.speciesId}
              isShiny={leadCreature.isShiny}
              size={34}
              showSparkles={false}
              rimTheme={zone.ambientTheme}
            />
            <div className="leading-tight">
              <div className="font-pixel text-sm sm:text-base text-amber-300">
                {zone.name}
              </div>
              <div className="text-[11px] text-slate-300 font-mono-num">
                {leadCreature.isShiny ? '★ ' : ''}
                {leadSpeciesName} · Lv.{leadCreature.level} · HP {leadCreature.currentHp}/{leadCreature.maxHp}
                {hasShinyCharm ? ' · ★ 25% Shiny' : ''}
              </div>
            </div>
          </div>

          {/* Top-Right: Unified Stats + Quick Battle Trigger */}
          <div className="pointer-events-auto bg-slate-950/78 backdrop-blur-md border border-slate-600/75 px-3 py-2 flex items-center gap-3 shadow-lg text-xs">
            <div className="hidden sm:flex items-center gap-2.5 font-mono-num text-slate-200">
              <span className="text-amber-300 font-bold">{forint.toLocaleString('hu-HU')} Ft</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>
                Dex <strong className="text-emerald-400">{totalCaught}/{totalSpecies}</strong>
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>
                Csali <strong>{totalBaits}</strong>
              </span>
            </div>

            {zoneId === 'room' ? (
              <button
                type="button"
                onClick={() =>
                  onTriggerHealStand('room', 6, 8, HEAL_CHECKPOINT_LABELS.room)
                }
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-pixel text-xs font-bold border border-emerald-300 transition-colors whitespace-nowrap"
              >
                Pihenés (Ágy)
              </button>
            ) : zoneId === 'bathroom' ? (
              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  setFacing('left');
                  setShowMirrorEditor((v) => !v);
                }}
                className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs font-bold border border-amber-200 transition-colors whitespace-nowrap"
              >
                {showMirrorEditor ? 'Tükör bezár' : 'Külső (Tükör)'}
              </button>
            ) : (
              <button
                type="button"
                onClick={onQuickWildEncounter}
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-pixel text-xs font-bold border border-emerald-300 transition-colors whitespace-nowrap"
              >
                Cserkészés
              </button>
            )}
          </div>
        </div>

        {/* Optional Floating Touch D-Pad (Bottom-Left inside viewport, toggled cleanly) */}
        {showDpad && (
          <div className="absolute bottom-3 left-3 z-[1500] bg-slate-950/82 backdrop-blur-md border border-slate-600/80 p-2 shadow-xl">
            <div className="grid grid-cols-3 gap-1 w-28">
              <div />
              <button
                type="button"
                onPointerDown={() => pushHeldDir('up')}
                onPointerUp={() => releaseHeldDir('up')}
                onPointerLeave={() => releaseHeldDir('up')}
                onPointerCancel={() => releaseHeldDir('up')}
                aria-label="Fel"
                className="h-9 bg-slate-800/90 hover:bg-slate-700 active:bg-amber-500 active:text-slate-950 border border-slate-600 font-pixel text-xs flex items-center justify-center touch-none"
              >
                ▲
              </button>
              <div />
              <button
                type="button"
                onPointerDown={() => pushHeldDir('left')}
                onPointerUp={() => releaseHeldDir('left')}
                onPointerLeave={() => releaseHeldDir('left')}
                onPointerCancel={() => releaseHeldDir('left')}
                aria-label="Balra"
                className="h-9 bg-slate-800/90 hover:bg-slate-700 active:bg-amber-500 active:text-slate-950 border border-slate-600 font-pixel text-xs flex items-center justify-center touch-none"
              >
                ◀
              </button>
              <button
                type="button"
                onClick={interactAdjacent}
                aria-label="Interakció"
                className="h-9 bg-amber-500 hover:bg-amber-400 text-slate-950 border border-amber-200 font-pixel text-[11px] font-bold flex items-center justify-center"
              >
                OK
              </button>
              <button
                type="button"
                onPointerDown={() => pushHeldDir('right')}
                onPointerUp={() => releaseHeldDir('right')}
                onPointerLeave={() => releaseHeldDir('right')}
                onPointerCancel={() => releaseHeldDir('right')}
                aria-label="Jobbra"
                className="h-9 bg-slate-800/90 hover:bg-slate-700 active:bg-amber-500 active:text-slate-950 border border-slate-600 font-pixel text-xs flex items-center justify-center touch-none"
              >
                ▶
              </button>
              <div />
              <button
                type="button"
                onPointerDown={() => pushHeldDir('down')}
                onPointerUp={() => releaseHeldDir('down')}
                onPointerLeave={() => releaseHeldDir('down')}
                onPointerCancel={() => releaseHeldDir('down')}
                aria-label="Le"
                className="h-9 bg-slate-800/90 hover:bg-slate-700 active:bg-amber-500 active:text-slate-950 border border-slate-600 font-pixel text-xs flex items-center justify-center touch-none"
              >
                ▼
              </button>
              <div />
            </div>
          </div>
        )}

        {/* Optional Compact Legend Popover (Bottom-Right inside viewport) */}
        {showLegend && (
          <div className="absolute bottom-3 right-3 z-[1500] w-72 bg-slate-950/90 backdrop-blur-md border border-slate-600/85 p-3.5 text-xs text-slate-200 space-y-1.5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-1.5 mb-1">
              <span className="font-pixel text-xs text-amber-300">Világ Jelmagyarázat</span>
              <button
                type="button"
                onClick={() => setShowLegend(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                Bezár
              </button>
            </div>
            <div>
              <span className="font-pixel text-amber-200">
                {zone.ambientTheme === 'panel'
                  ? 'Betévedt doboz / zacskó'
                  : zone.ambientTheme === 'urban'
                  ? 'Szemétkupac / doboz'
                  : zone.ambientTheme === 'industrial'
                  ? 'Sörösrekesz / lom'
                  : 'Magas mozgó fű'}
              </span>{' '}
              · Vad találkozások
            </div>
            <div>
              <span className="font-pixel text-emerald-300">[T]</span> · Nemzeti Dohánybolt
            </div>
            <div>
              <span className="font-pixel text-emerald-300">GYÓGY / ÁGY</span> · Gyógyulás + aktív checkpoint
            </div>
            <div className="text-[11px] text-emerald-200/90 pt-1 border-t border-slate-800">
              Aktív checkpoint: <strong>{activeCheckpoint.label}</strong>
            </div>
            <div>
              <span className="font-pixel text-sky-300">50Ft</span> · REpont visszaváltó
            </div>
            <div>
              <span className="font-pixel text-purple-300">Oltár</span> · Legendás Magyar Kriptid
            </div>
          </div>
        )}

        {/* In-Viewport RPG Dialogue Box */}
        {activeDialogue && (
          <div className="absolute bottom-3 inset-x-3 sm:inset-x-8 z-[2000] bg-[#f6f1e4]/96 text-slate-900 border-2 border-amber-400 p-4 shadow-2xl backdrop-blur-sm">
            <div className="flex items-baseline justify-between gap-2 mb-1">
              <span className="font-pixel text-sm sm:text-base font-bold text-red-800">
                {activeDialogue.speaker}
              </span>
              <span className="text-xs text-slate-600">{activeDialogue.role}</span>
            </div>
            <p className="text-sm sm:text-base font-medium leading-relaxed">
              {activeDialogue.lines[activeDialogue.lineIdx]}
            </p>
            <div className="flex justify-end mt-2.5">
              <button
                type="button"
                onClick={onAdvanceDialogue}
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs transition-colors whitespace-nowrap"
              >
                {activeDialogue.lineIdx < activeDialogue.lines.length - 1
                  ? 'Tovább ▶'
                  : activeDialogue.npc?.trainerTeam &&
                    !defeatedTrainers[activeDialogue.npc.id]
                  ? 'Párbaj Indítása!'
                  : activeDialogue.npc?.cryptidEncounter
                  ? 'Kriptid Megidézése! ★'
                  : 'Bezárás'}
              </button>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Live Appearance Customizer Dock below the Bathroom viewport */}
      {zoneId === 'bathroom' && showMirrorEditor && (
        <div className="bg-[#0b1019] border-t border-slate-700/85 px-3 py-2.5">
          <AppearanceCustomizerPanel
            appearance={playerAppearance || DEFAULT_PLAYER_APPEARANCE}
            onChange={onUpdateAppearance}
            onClose={() => setShowMirrorEditor(false)}
            title="Fürdőszobai Tükör · Megjelenés és Név"
          />
        </div>
      )}

      {/* SINGLE UNIFIED BOTTOM CONSOLE DOCK (Replaces the 3 stacked right sidebar boxes!) */}
      <div className="bg-[#111722] border-t border-slate-700/85 px-3 py-2 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Compact MÁV Zone Travel Segmented Control */}
        <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-[#0b0f17] border border-slate-800">
          {ZONE_ORDER.map((zId) => {
            const active = zId === zoneId;
            const hasCp = activeCheckpoint.zoneId === zId;
            return (
              <button
                key={zId}
                type="button"
                title={hasCp ? `Aktív checkpoint: ${activeCheckpoint.label}` : undefined}
                onClick={() => {
                  if (!active) {
                    soundFx.playSelect();
                    heldStackRef.current = [];
                    stopStepLoop();
                    onMovePlayer(SAFE_SPAWN[zId].x, SAFE_SPAWN[zId].y, zId);
                  }
                }}
                className={`px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-1 ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {hasCp && (
                  <span
                    aria-hidden="true"
                    className={`inline-block w-1.5 h-1.5 rounded-full ${
                      active ? 'bg-slate-950' : 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]'
                    }`}
                  />
                )}
                {SHORT_ZONE_LABELS[zId]}
              </button>
            );
          })}
        </div>

        {/* Center: Quiet Live Status Line */}
        <div className="text-xs text-slate-300 truncate max-w-lg flex-1 min-w-[200px]">
          {statusBanner}
        </div>

        {/* Right: Compact Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            title={`Gyors gyógyítás (a checkpointod marad: ${activeCheckpoint.label})`}
            onClick={onQuickHeal}
            className="px-2.5 py-1 bg-red-900/80 hover:bg-red-800 text-amber-100 border border-red-500/50 text-xs font-semibold whitespace-nowrap transition-colors"
          >
            Lángos
          </button>
          <button
            type="button"
            onClick={onUseRepont}
            className="px-2.5 py-1 bg-sky-900/80 hover:bg-sky-800 text-sky-100 border border-sky-500/50 text-xs font-semibold whitespace-nowrap transition-colors"
          >
            REpont
          </button>
          <button
            type="button"
            onClick={() => setShowDpad((v) => !v)}
            className={`px-2.5 py-1 border text-xs font-semibold whitespace-nowrap transition-colors ${
              showDpad
                ? 'bg-amber-500 text-slate-950 border-amber-200'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
            }`}
          >
            Irányító
          </button>
          <button
            type="button"
            onClick={() => setShowLegend((v) => !v)}
            className={`px-2.5 py-1 border text-xs font-semibold whitespace-nowrap transition-colors ${
              showLegend
                ? 'bg-slate-200 text-slate-950 border-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
            }`}
          >
            Jelmagy.
          </button>
        </div>
      </div>
    </div>
  );
};
