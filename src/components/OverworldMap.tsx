import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronRight, Compass, Flower2, Leaf, Snowflake, Sun } from 'lucide-react';
import { HEAL_CHECKPOINT_LABELS, ZONES, charToTile, isTileWalkable } from '../data/maps';
import {
  PANEL_SECRET_REWARDS,
  PANEL_THOUGHT_LINES,
  PanelSecretReward,
  PanelThoughtTopic,
  SECRET_SPOT_COORDS,
  getPanelPropThought
} from '../data/panelThoughts';
import { Checkpoint, CreatureInstance, DEFAULT_FEMALE_APPEARANCE, DEFAULT_PLAYER_APPEARANCE, DroppedGroundPile, HeroHeldBagsProp, MapNpc, PendingAmbush, PendingBeggarResolution, PlayerAppearance, PlayerBackstory, TileKind, ZoneId, ZoneMap } from '../types/game';
import { LootContainerEntryInput } from '../utils/inventoryTetris';
import { PANEL_F4_WORLD_RATIO, getOverworldBackdrop } from '../utils/hdAssets';
import {
  MAP_REF_W,
  MAP_REF_H,
  WORLD_OCCLUDERS,
  getCroppedOccluderStyle
} from '../utils/worldOccluders';
import {
  ZONE_CHARACTER_SCALE,
  getDepthScale,
  getNpcHeightPct
} from '../utils/depthPerspective';
import { isNpcActiveAtMinutes } from '../utils/npcSchedule';
import { getNpcAppearance } from '../utils/npcAppearances';
import {
  ActiveWorldEncounter,
  DailyDistrictEvent,
  getActiveWorldEncounters,
  getDailyDistrictEvent,
  getTimeBucket,
  getTrafikOpenStatus,
  getZugkocsmaOpenStatus
} from '../data/worldEncounters';
import { DailyPanelBeggar, getDailyPanelBeggars, isPanelSpotZone } from '../utils/panelBeggars';
import { PanelSpotSprite } from './PanelSpotSprite';
import { PanelSpotForeground } from './PanelSpotForeground';
import {
  GroundTrashPileSprite,
  getLootGridCells,
  getTrashPileHeightRatio,
  getTrashPileTier
} from './GroundTrashPileSprite';
import {
  TrashRummageHandle,
  TrashRummageParticles
} from './TrashRummageParticles';
import { AmbientVignetteLayer } from './AmbientVignetteLayer';
import { ThoughtBubble, TypewriterText } from './ThoughtBubble';
import {
  COURTYARD_GATE_CENTER_X,
  COURTYARD_WORLD_W,
  CourtyardSouthFence,
  CourtyardSouthFenceHandle
} from './CourtyardSouthFence';
import {
  ParkingForegroundLamps,
  ParkingForegroundLampsHandle
} from './ParkingForegroundLamps';
import {
  OutdoorParallaxSky,
  OutdoorParallaxSkyHandle,
  SKY_PARALLAX_ZONES
} from './OutdoorParallaxSky';
import { RepontKioskSprite } from './RepontKioskSprite';
import { soundFx } from '../utils/sound';
import {
  DEFAULT_SEASON,
  MINUTES_PER_DAY,
  SEASONS,
  SEASON_ORDER,
  SeasonId,
  formatGameClock,
  getOutdoorBackdropFilter,
  getSeasonPhaseJumps,
  getTimeOfDayLighting,
  normalizeMinutes
} from '../utils/timeOfDay';
import { MirrorCustomizerModal } from './AppearanceCustomizerPanel';
import {
  BrokenWindowPaneOverlay,
  GlassShatterBurst,
  PigeonPcModal,
  PigeonPixelSprite
} from './PigeonPc';
import { AtmosphericLightingCanvas, flushCharacterLighting } from './AtmosphericLightingCanvas';
import { AshtraySmokeCanvas } from './AshtraySmokeCanvas';
import { OccluderSeasonLayer, OutdoorSeasonCanvas } from './OutdoorSeasonCanvas';
import { WeatherOverlay } from './WeatherOverlay';
import { RainGroundOverlay } from './RainGroundOverlay';
import { getWeatherCelestialLightScale, type WorldWeatherState } from '../utils/weather';
import {
  ELEVATOR_CONFIGS,
  ElevatorDoorOverlay,
  ElevatorPanelModal,
  PanelFloorId,
  isPanelFloorId
} from './ElevatorSystem';
import { HdNpcSprite } from './HdNpcSprites';
import { CartoonNpcId, getCartoonNpcNativeFacing, isCartoonNpcId } from './cartoon/npcCartoonRenderer';
import { HeroCustomSprite, HeroMirrorPortrait } from './HeroSprites';
import { HeroDir8, dir8FromVector } from './hero16BitSprite';
import { EncounterPropSprite } from './PixelSprites';
import { EvaluatedQuest, DialogueChoice, getNpcQuestMarker } from '../data/quests';
import type { ZonePlayerPresence } from '../types/multiplayer';

interface OverworldMapProps {
  zoneId: ZoneId;
  playerX: number;
  playerY: number;
  defeatedTrainers: Record<string, boolean>;
  caughtCryptidShrines: Record<string, boolean>;
  activeDialogue: {
    speaker: string;
    role: string;
    lines: string[];
    lineIdx: number;
    npc?: MapNpc;
    choices?: DialogueChoice[];
    afterAction?: 'shop' | 'pawn' | 'close' | 'battle';
  } | null;
  statusBanner: string;
  playerAppearance?: PlayerAppearance;
  playerBackstory?: PlayerBackstory;
  activeCheckpoint: Checkpoint;
  onMovePlayer: (nx: number, ny: number, newZone?: ZoneId) => void;
  onInteractNpc: (npc: MapNpc) => void;
  onAdvanceDialogue: () => void;
  onSelectDialogueChoice?: (choice: DialogueChoice) => void;
  onTriggerHealStand: (zoneId: ZoneId, x: number, y: number, label: string) => void;
  onPaidHeal?: (npc: MapNpc) => void;
  playerForint?: number;
  claimedGifts?: Record<string, boolean>;
  onClaimSecret?: (reward: PanelSecretReward) => void;
  onUpdateAppearance: (next: PlayerAppearance) => void;
  onOpenShop: () => void;
  onOpenPawnShop?: () => void;
  onUseRepont: () => void;
  repontBagCount?: number;
  heldBags?: HeroHeldBagsProp;
  elevatorFloor?: PanelFloorId;
  pendingPistaExit?: boolean;
  pendingAmbush?: PendingAmbush | null;
  onAmbushGive?: (kind: 'primary' | 'fallback') => void;
  onAmbushFight?: () => void;
  onChangeElevatorFloor?: (next: PanelFloorId) => void;
  onPistaExitComplete?: () => void;
  onStatusMessage?: (msg: string) => void;
  showDpad?: boolean;
  showLegend?: boolean;
  onCloseLegend?: () => void;
  showMirrorEditor?: boolean;
  onSetMirrorEditor?: (open: boolean) => void;
  isBagOpen?: boolean;
  isZoneTransitioning?: boolean;
  gameMinutes?: number;
  gameDay?: number;
  knockedOutBeggars?: Record<string, number>;
  clearedEncounters?: Record<string, boolean>;
  panelSpotCooldowns?: Record<string, number>;
  panelSpotRollSeeds?: Record<string, number>;
  encounterStreak?: number;
  dailyEvent?: DailyDistrictEvent;
  onStartWorldEncounterBattle?: (enc: ActiveWorldEncounter) => void;
  onClaimWorldEncounterReward?: (
    enc: ActiveWorldEncounter,
    payCost?: number,
    customMessage?: string
  ) => boolean;
  onInteractPanelSpot?: (spot: DailyPanelBeggar) => void;
  droppedPiles?: DroppedGroundPile[];
  onOpenDroppedPile?: (pile: DroppedGroundPile) => void;
  onNpcDropLoot?: (x: number, y: number, entries: LootContainerEntryInput[]) => void;
  onNpcScavengePile?: (pileId: string, maxItems: number) => number;
  pendingBeggarResolution?: PendingBeggarResolution | null;
  onBeggarResolutionComplete?: (beggarId: string) => void;
  onSetGameMinutes?: (next: number) => void;
  onAdvanceDay?: () => void;
  season?: SeasonId;
  weather?: WorldWeatherState;
  onSetSeason?: (next: SeasonId) => void;
  timePaused?: boolean;
  onToggleTimePaused?: () => void;
  party?: CreatureInstance[];
  storage?: CreatureInstance[];
  remotePlayers?: ZonePlayerPresence[];
  onChallengeRemotePlayer?: (userId: string) => void;
  onReportPose?: (
    x: number,
    y: number,
    facing: 'left' | 'right',
    dir8: HeroDir8,
    isMoving: boolean
  ) => void;
  pigeonEventDone?: boolean;
  pigeonIntroPending?: boolean;
  onPigeonEventComplete?: () => void;
  onSetPartyLead?: (partyIndex: number) => void;
  onMoveToStorage?: (partyIndex: number) => void;
  onWithdrawFromStorage?: (storageIndex: number) => void;
  evaluatedQuests?: EvaluatedQuest[];
  trackedQuest?: EvaluatedQuest | null;
  onOpenQuests?: () => void;
}

const GRID_W = 16;
const GRID_H = 11;
const CELL_REF_H = MAP_REF_H / GRID_H;

function rowFootZ(row: number): number {
  return Math.round((row + 1) * CELL_REF_H - 2);
}

function isPanelFloorZone(z: ZoneId): boolean {
  return z === 'panel' || z === 'panel_f3' || z === 'panel_lift' || z === 'panel_lobby';
}

function isWidePanelFloor(z: ZoneId): boolean {
  return z === 'panel' || z === 'panel_f3' || z === 'panel_lift' || z === 'panel_lobby';
}

function isPanelExteriorZone(z: ZoneId): boolean {
  return (
    z === 'panel_courtyard' ||
    z === 'panel_storage' ||
    z === 'panel_parking' ||
    z === 'panel_playground'
  );
}

function isInteriorZone(z: ZoneId): boolean {
  return (
    z === 'room' ||
    z === 'bathroom' ||
    z === 'panel_trafik' ||
    z === 'panel_garage4' ||
    z === 'panel_zugkocsma'
  );
}

function isWideScrollingZone(z: ZoneId): boolean {
  return isWidePanelFloor(z) || isPanelExteriorZone(z);
}

function isZoomedPanelCam(_z: ZoneId): boolean {
  return false;
}

function findNearestExitPortal(
  zone: ZoneMap,
  fromX: number,
  fromY: number
): { x: number; y: number } {
  let bestX = 1;
  let bestY = fromY;
  let bestDist = Infinity;
  for (let py = 0; py < zone.grid.length; py++) {
    const row = zone.grid[py];
    for (let px = 0; px < row.length; px++) {
      const t = charToTile(row[px]);
      if (
        t === 'portal_west' ||
        t === 'portal_east' ||
        t === 'portal_north' ||
        t === 'portal_south'
      ) {
        const d = Math.hypot(px - fromX, py - fromY);
        if (d < bestDist) {
          bestDist = d;
          bestX = px;
          bestY = py;
        }
      }
    }
  }
  return { x: bestX, y: bestY };
}

const INTERIOR_FEET_OFFSET_Y = 0.96;
const INTERIOR_FOOT_HALF_W = 0.18;

// Pixel-aligned walkable feet polygons (16x11 grid coords) for perspective rooms
const ROOM_FLOOR_POLY: [number, number][] = [
  [7.18, 8.05], // Bed footboard back-right edge at baseboard
  [14.52, 8.05], // Back-right baseboard / left edge of right door
  [15.52, 9.65], // Bottom edge of right doorway threshold
  [15.92, 10.68], // Foreground right floor edge
  [0.82, 10.68], // Foreground left floor edge
  [1.98, 9.65], // Front-right corner clearing nightstand
  [7.18, 9.65] // Front-right corner clearing bed footboard
];

const BATHROOM_FLOOR_POLY: [number, number][] = [
  [3.1, 9.0], // Back-left baseboard corner
  [10.95, 9.0], // Left jamb of bathroom doorway
  [11.02, 8.78], // Inside doorway threshold left
  [12.02, 8.78], // Inside doorway threshold right (clears toilet)
  [12.02, 9.15], // Right doorway corner just left of toilet
  [11.95, 9.55], // Left side of toilet rim
  [11.95, 10.3], // Front-left corner clearing toilet base
  [14.72, 10.52], // Front edge clearing WC brush holder
  [15.32, 10.82], // Foreground right angled wall
  [0.68, 10.82] // Foreground left angled wall
];

function pointInPolygon(px: number, py: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersects = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function getInteriorFloorPoly(zoneId: ZoneId): [number, number][] | null {
  if (zoneId === 'room') return ROOM_FLOOR_POLY;
  if (zoneId === 'bathroom') return BATHROOM_FLOOR_POLY;
  return null;
}

function isInsideInteriorFeetPoly(zoneId: ZoneId, fx: number, fy: number): boolean {
  const poly = getInteriorFloorPoly(zoneId);
  if (!poly) return true;
  const cx = fx + 0.5;
  const cy = fy + INTERIOR_FEET_OFFSET_Y;
  return (
    pointInPolygon(cx - INTERIOR_FOOT_HALF_W, cy, poly) &&
    pointInPolygon(cx + INTERIOR_FOOT_HALF_W, cy, poly)
  );
}

interface SolidRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

// Pixel-aligned solid footprints in grid coordinates (27x11 for 2307x768 panoramas, 16x11 for 1376x768 interiors)
// so players cannot walk through furniture, counters, crates, dumpsters, parked cars, cones, bikes, or playground equipment.
const ZONE_SOLID_RECTS: Partial<Record<ZoneId, SolidRect[]>> = {
  // 2nd floor hallway (panel_f2_panorama_new.jpg): crates by wall & foreground crate blocking barricaded stairs
  panel_lift: [
    { x0: 11.15, y0: 7.9, x1: 13.45, y1: 8.84 }, // Wood crate & cardboard box left of pillar
    { x0: 20.18, y0: 7.85, x1: 22.8, y1: 8.84 }, // Stacked crates right of elevator
    { x0: 23.72, y0: 9.18, x1: 25.55, y1: 10.02 } // Foreground crate in front of barricaded stairs
  ],
  // Ground floor lobby (panel_lobby_panorama_new.jpg): concierge thermos desk (keeps cy <= 8.95 -> still triggers 'H' at row 8!)
  panel_lobby: [
    { x0: 11.15, y0: 7.9, x1: 13.65, y1: 8.76 }
  ],
  // Courtyard (panel_courtyard_wide.jpg): cart+bike, blue bin+bench, planter+CRT TV+dumpster+bottle bag, traffic cone
  panel_courtyard: [
    { x0: 4.82, y0: 8.0, x1: 7.95, y1: 9.02 }, // Shopping cart & chained bicycle
    { x0: 8.48, y0: 7.85, x1: 11.55, y1: 8.68 }, // Blue recycling bin & park bench
    { x0: 15.72, y0: 7.85, x1: 18.0, y1: 8.64 }, // Concrete planter & broken chair
    { x0: 18.78, y0: 7.85, x1: 21.15, y1: 8.92 }, // CRT TV, green dumpster & bottle bag
    { x0: 15.88, y0: 9.48, x1: 16.82, y1: 10.08 } // Yellow pothole traffic cone
  ],
  // Storage annex (panel_storage_zugkocsma_open.jpg): bike rack+pallet+tires, trash bags+recycling bin, ashtray
  panel_storage: [
    { x0: 5.65, y0: 7.8, x1: 11.45, y1: 8.85 }, // Bike rack, pallet, bottle bag & tire stack
    { x0: 14.7, y0: 7.8, x1: 17.35, y1: 8.72 }, // Black trash bags & gray recycling bin
    { x0: 19.65, y0: 7.85, x1: 20.52, y1: 8.62 } // Standing metal ashtray
  ],
  // Parking lot (panel_parking_pest_wide.jpg): exact pixel-aligned hitboxes for every drawn obstacle.
  // Walkable: foreground sidewalk (y >= 8.48), garage driveway (x = 5..8 up to row 6), asphalt strip in front of Lada,
  // and the recessed Nemzeti Dohánybolt glass doorway gap (x = 24.18..25.45).
  panel_parking: [
    { x0: 0.0, y0: 7.4, x1: 4.30, y1: 8.46 }, // Panelház #12 brick corner wall & barred iron courtyard fence base
    { x0: 4.30, y0: 7.4, x1: 5.05, y1: 8.15 }, // GARÁZSOK ↑ signpost & bushes edge left of driveway
    { x0: 9.25, y0: 7.4, x1: 12.68, y1: 8.12 }, // Rusty yellow Lada (parked further back than Golf/van)
    { x0: 13.48, y0: 7.55, x1: 16.65, y1: 8.44 }, // Green VW Golf & yellow "Foglalt hely" A-frame sign
    { x0: 17.00, y0: 7.55, x1: 20.38, y1: 8.26 }, // White utility van
    { x0: 19.15, y0: 8.26, x1: 19.92, y1: 8.92 }, // Leaning yellow/black striped bollard on curb edge
    { x0: 19.92, y0: 7.80, x1: 21.05, y1: 8.50 }, // Stacked rubber tires beside bollard
    { x0: 20.55, y0: 7.40, x1: 21.98, y1: 8.38 }, // REpont bottle-return kiosk base
    { x0: 21.85, y0: 7.40, x1: 24.18, y1: 8.48 }, // Nemzeti Dohánybolt left corner wall & 18+ window
    { x0: 25.45, y0: 7.40, x1: 27.00, y1: 8.56 } // Nemzeti Dohánybolt right window, trash bin & far-right concrete pillar
  ],
  // Garage #4 pawnshop interior (garage4_v3_clean_door.jpg): left shelves+phone box, VHS milk crate, Gyula's desk
  panel_garage4: [
    { x0: 3.72, y0: 0, x1: 7.12, y1: 8.55 }, // Left display shelf & telephone box
    { x0: 7.45, y0: 9.48, x1: 9.35, y1: 10.85 }, // Foreground VHS milk crate
    { x0: 8.92, y0: 0, x1: 12.25, y1: 10.65 } // Pawn desk & stool
  ],
  // Basement zugkocsma interior (zugkocsma_windows_bg_1798448099901.jpg): jukebox, foreground table & right bar counter
  panel_zugkocsma: [
    { x0: 3.05, y0: 0, x1: 4.92, y1: 8.52 }, // Jukebox & bottle bin
    { x0: 10.05, y0: 9.15, x1: 13.85, y1: 11.0 }, // Foreground right table & stools
    { x0: 11.45, y0: 0, x1: 16.0, y1: 9.45 } // Right bar counter
  ],
  // Nemzeti Dohánybolt interior (panel_trafik_interior_1798208803874.jpg): checkout counter & beverage cooler fridge
  panel_trafik: [
    { x0: 2.9, y0: 0, x1: 11.9, y1: 8.48 }, // Checkout counter
    { x0: 13.75, y0: 0, x1: 16.0, y1: 9.8 } // Beverage cooler fridge
  ],
  // Playground (27x11 grid coords, 2307x768 panel_playground_wide_v3.jpg)
  panel_playground: [
    // Back concrete base wall & iron fence (central gate open at x=12.15..13.95)
    { x0: 0, y0: 0, x1: 12.15, y1: 6.26 },
    { x0: 13.95, y0: 0, x1: 27, y1: 6.26 },
    // Perimeter & fence-line bushes
    { x0: 0, y0: 6.0, x1: 0.95, y1: 7.45 },
    { x0: 5.25, y0: 6.0, x1: 7.65, y1: 7.12 },
    { x0: 19.1, y0: 6.0, x1: 21.3, y1: 7.42 },
    { x0: 24.65, y0: 6.0, x1: 27, y1: 7.55 },
    // Rusted climbing frame (mászóka: 660..898, footY 500)
    { x0: 7.72, y0: 6.0, x1: 10.5, y1: 7.18 },
    // Wooden sandpit (homokozó: 832..1096, y 504..574) + beach ball on right corner
    { x0: 9.72, y0: 7.18, x1: 12.83, y1: 8.22 },
    { x0: 12.8, y0: 7.82, x1: 13.2, y1: 8.2 },
    // Steel A-frame swing set (hinta: 1256..1542, footY 516)
    { x0: 14.68, y0: 6.0, x1: 18.08, y1: 7.42 },
    // White bucket in front-left of bench
    { x0: 15.52, y0: 7.66, x1: 16.22, y1: 8.32 },
    // Weathered wooden park bench (pad: 1394..1652, footY 586)
    { x0: 16.31, y0: 7.4, x1: 19.33, y1: 8.36 },
    // Green municipal trash bin (kuka: 1654..1750, footY 590)
    { x0: 19.36, y0: 7.4, x1: 20.48, y1: 8.42 },
    // Far-right lamp post base
    { x0: 24.22, y0: 6.2, x1: 24.72, y1: 6.85 }
  ]
};

const ZONE_SOLID_POLYS: Partial<Record<ZoneId, [number, number][][]>> = {
  // Angled seesaw (libikóka) beam + central fulcrum base footprint
  panel_playground: [
    [
      [5.82, 6.98],
      [6.18, 6.82],
      [9.15, 7.98],
      [9.1, 8.24],
      [7.02, 8.02],
      [5.82, 7.22]
    ]
  ]
};

function hitsZoneSolidObstacle(
  zoneId: ZoneId,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
): boolean {
  const rects = ZONE_SOLID_RECTS[zoneId];
  if (rects) {
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (maxX > r.x0 && minX < r.x1 && maxY > r.y0 && minY < r.y1) return true;
    }
  }
  const polys = ZONE_SOLID_POLYS[zoneId];
  if (polys) {
    const corners: [number, number][] = [
      [minX, minY],
      [maxX, minY],
      [maxX, maxY],
      [minX, maxY]
    ];
    for (let p = 0; p < polys.length; p++) {
      const poly = polys[p];
      for (let c = 0; c < 4; c++) {
        if (pointInPolygon(corners[c][0], corners[c][1], poly)) return true;
      }
      for (let v = 0; v < poly.length; v++) {
        const [vx, vy] = poly[v];
        if (vx >= minX && vx <= maxX && vy >= minY && vy <= maxY) return true;
      }
    }
  }
  return false;
}

export const SAFE_SPAWN: Record<ZoneId, { x: number; y: number }> = {
  room: { x: 8, y: 8 },
  bathroom: { x: 4, y: 9 },
  panel: { x: 2, y: 8 },
  panel_f3: { x: 2, y: 8 },
  panel_lift: { x: 2, y: 8 },
  panel_lobby: { x: 17, y: 8 },
  panel_courtyard: { x: 12, y: 8 },
  panel_storage: { x: 24, y: 9 },
  panel_zugkocsma: { x: 2, y: 9 },
  panel_parking: { x: 2, y: 9 },
  panel_garages: { x: 8, y: 9 },
  panel_garage4: { x: 2, y: 9 },
  panel_trafik: { x: 2, y: 9 },
  panel_playground: { x: 13, y: 6 },
  blaha: { x: 6, y: 5 },
  kobanya: { x: 6, y: 7 },
  hortobagy: { x: 7, y: 4 },
  matra_balaton: { x: 5, y: 5 }
};

export const OverworldMap: React.FC<OverworldMapProps> = ({
  zoneId,
  playerX,
  playerY,
  defeatedTrainers,
  caughtCryptidShrines,
  activeDialogue,
  statusBanner,
  playerAppearance,
  playerBackstory,
  activeCheckpoint,
  onMovePlayer,
  onInteractNpc,
  onAdvanceDialogue,
  onSelectDialogueChoice,
  onTriggerHealStand,
  onPaidHeal,
  playerForint = 0,
  claimedGifts = {},
  onClaimSecret,
  onUpdateAppearance,
  onOpenShop,
  onOpenPawnShop,
  onUseRepont,
  repontBagCount = 0,
  heldBags,
  elevatorFloor = 'panel_lift',
  pendingPistaExit = false,
  pendingAmbush = null,
  onAmbushGive,
  onAmbushFight,
  onChangeElevatorFloor,
  onPistaExitComplete,
  onStatusMessage,
  showDpad = false,
  showLegend = false,
  onCloseLegend,
  showMirrorEditor: controlledMirrorEditor,
  onSetMirrorEditor,
  isBagOpen = false,
  isZoneTransitioning = false,
  gameMinutes = 213,
  gameDay = 1,
  knockedOutBeggars = {},
  clearedEncounters = {},
  panelSpotCooldowns = {},
  panelSpotRollSeeds = {},
  encounterStreak = 0,
  dailyEvent,
  onStartWorldEncounterBattle,
  onClaimWorldEncounterReward,
  onInteractPanelSpot,
  droppedPiles = [],
  onOpenDroppedPile,
  onNpcDropLoot,
  onNpcScavengePile,
  pendingBeggarResolution = null,
  onBeggarResolutionComplete,
  onSetGameMinutes,
  onAdvanceDay,
  season = DEFAULT_SEASON,
  weather,
  onSetSeason,
  timePaused = false,
  onToggleTimePaused,
  party = [],
  storage = [],
  pigeonEventDone = false,
  pigeonIntroPending = false,
  onPigeonEventComplete,
  onSetPartyLead,
  onMoveToStorage,
  onWithdrawFromStorage,
  evaluatedQuests = [],
  trackedQuest = null,
  onOpenQuests,
  remotePlayers = [],
  onChallengeRemotePlayer,
  onReportPose
}) => {
  const zone = ZONES[zoneId];
  const staticNpcAppearances = useMemo(
    () =>
      zone.npcs
        .filter(
          (n) =>
            n.spriteVariant === 'prof' ||
            n.spriteVariant === 'inspector' ||
            n.spriteVariant === 'shopkeeper' ||
            n.spriteVariant === 'villager'
        )
        .map((n) => getNpcAppearance(n.spriteVariant, n.id)),
    [zone.npcs]
  );
  const heroGender = playerBackstory?.gender ?? playerAppearance?.gender ?? 'fiú';
  const effectiveAppearance: PlayerAppearance = useMemo(() => {
    const base =
      playerAppearance ||
      (heroGender === 'lány' ? DEFAULT_FEMALE_APPEARANCE : DEFAULT_PLAYER_APPEARANCE);
    if (heroGender === 'lány') {
      return { ...base, gender: 'lány', hasBeard: false };
    }
    return { ...base, gender: 'fiú' };
  }, [playerAppearance, heroGender]);
  const gridW = zone.grid[0]?.length ?? GRID_W;
  const isWidePanel = isWidePanelFloor(zoneId);
  const hasRouteTrashSpots = isPanelSpotZone(zoneId);
  const isWideScroll = isWideScrollingZone(zoneId);
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [dir8, setDir8] = useState<HeroDir8>('south-east');
  const [isMoving, setIsMoving] = useState<boolean>(false);

  useEffect(() => {
    onReportPose?.(playerX, playerY, facing, dir8, isMoving);
  }, [playerX, playerY, facing, dir8, isMoving, onReportPose]);
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const [internalMirrorEditor, setInternalMirrorEditor] = useState<boolean>(false);
  const [showPigeonPc, setShowPigeonPc] = useState<boolean>(false);
  const [activeMicroEvent, setActiveMicroEvent] = useState<ActiveWorldEncounter | null>(null);
  const timeBucket = getTimeBucket(gameMinutes);
  const isGarage4Open = timeBucket === 'ejjel';
  const isTrafikOpen = getTrafikOpenStatus(gameMinutes) === 'open';
  const isZugkocsmaOpen = getZugkocsmaOpenStatus(gameMinutes) === 'open';
  const effectiveDailyEvent = dailyEvent ?? getDailyDistrictEvent(gameDay);
  const activeWorldEncounters = useMemo(
    () =>
      getActiveWorldEncounters(
        zoneId,
        gameDay,
        timeBucket,
        season,
        clearedEncounters,
        encounterStreak
      ),
    [zoneId, gameDay, timeBucket, season, clearedEncounters, encounterStreak]
  );
  const worldEncRef = React.useRef<{
    list: ActiveWorldEncounter[];
    trigger: (enc: ActiveWorldEncounter) => void;
  }>({ list: [], trigger: () => {} });
  const handleTriggerWorldEncounter = useCallback(
    (enc: ActiveWorldEncounter) => {
      soundFx.playSelect();
      if (enc.kind === 'battle') {
        onStartWorldEncounterBattle?.(enc);
      } else if (enc.kind === 'beggar_tip') {
        setActiveMicroEvent(enc);
      } else {
        onClaimWorldEncounterReward?.(enc, 0);
      }
    },
    [onStartWorldEncounterBattle, onClaimWorldEncounterReward]
  );
  worldEncRef.current = {
    list: activeWorldEncounters,
    trigger: handleTriggerWorldEncounter
  };
  const [spotCooldownTick, setSpotCooldownTick] = useState(0);
  const [rummagingSpotId, setRummagingSpotId] = useState<string | null>(null);
  const trashParticlesRef = React.useRef<TrashRummageHandle | null>(null);
  const rummageAccumRef = React.useRef(0);
  const rummageStepsRef = React.useRef<Record<string, number>>({});
  const rummageThresholdsRef = React.useRef<Record<string, number>>({});
  const rummagingClearTimerRef = React.useRef<number | null>(null);

  useEffect(() => {
    const now = Date.now();
    let soonest = Infinity;
    for (const until of Object.values(panelSpotCooldowns)) {
      if (until > now && until < soonest) {
        soonest = until;
      }
    }
    if (!Number.isFinite(soonest)) return;
    const delay = Math.max(80, soonest - now + 60);
    const timer = window.setTimeout(() => setSpotCooldownTick((n) => n + 1), delay);
    return () => window.clearTimeout(timer);
  }, [panelSpotCooldowns, spotCooldownTick]);

  useEffect(() => {
    return () => {
      if (rummagingClearTimerRef.current) {
        window.clearTimeout(rummagingClearTimerRef.current);
      }
    };
  }, []);

  const panelSpots = useMemo(
    () =>
      hasRouteTrashSpots
        ? getDailyPanelBeggars(
            gameDay,
            zone,
            knockedOutBeggars,
            clearedEncounters,
            panelSpotCooldowns,
            Date.now(),
            0,
            panelSpotRollSeeds
          )
        : [],
    [
      hasRouteTrashSpots,
      gameDay,
      zone,
      knockedOutBeggars,
      clearedEncounters,
      panelSpotCooldowns,
      panelSpotRollSeeds,
      spotCooldownTick
    ]
  );
  const panelSpotsRef = React.useRef<{
    list: DailyPanelBeggar[];
    trigger?: (spot: DailyPanelBeggar) => void;
  }>({ list: [] });
  panelSpotsRef.current = {
    list: panelSpots,
    trigger: onInteractPanelSpot
  };
  const droppedPilesRef = React.useRef<{
    list: DroppedGroundPile[];
    open?: (pile: DroppedGroundPile) => void;
  }>({ list: [] });
  droppedPilesRef.current = {
    list: droppedPiles,
    open: onOpenDroppedPile
  };
  const isWalkableNpcPoint = useCallback(
    (px: number, py: number): boolean => {
      const tx = Math.floor(px);
      const ty = Math.floor(py + 0.85);
      if (tx < 0 || tx >= gridW || ty < 0 || ty >= GRID_H) return false;
      const ch = zone.grid[ty]?.[tx];
      if (!ch || !isTileWalkable(charToTile(ch))) return false;
      if (hitsZoneSolidObstacle(zoneId, px - 0.25, py + 0.55, px + 0.25, py + 0.92)) {
        return false;
      }
      return true;
    },
    [zone, zoneId, gridW]
  );
  const [pigeonPhase, setPigeonPhase] = useState<
    'idle' | 'flying_in' | 'shatter' | 'landed' | 'dialogue'
  >('idle');
  const [pigeonLineIdx, setPigeonLineIdx] = useState<number>(0);
  const pigeonCutsceneActive = pigeonPhase !== 'idle';
  const showMirrorEditor = controlledMirrorEditor ?? internalMirrorEditor;
  const setShowMirrorEditor = useCallback(
    (next: boolean | ((v: boolean) => boolean)) => {
      const resolved = typeof next === 'function' ? next(showMirrorEditor) : next;
      if (onSetMirrorEditor) onSetMirrorEditor(resolved);
      else setInternalMirrorEditor(resolved);
    },
    [onSetMirrorEditor, showMirrorEditor]
  );

  // Transient auto-hiding toast for status updates (keeps viewport 100% clean)
  const [toastText, setToastText] = useState<string | null>(null);
  const toastInitRef = React.useRef<boolean>(false);
  useEffect(() => {
    if (!toastInitRef.current) {
      toastInitRef.current = true;
      return;
    }
    if (!statusBanner) return;
    setToastText(statusBanner);
    const t = window.setTimeout(() => setToastText(null), 3200);
    return () => window.clearTimeout(t);
  }, [statusBanner]);

  const isElevatorUnlocked = Boolean(defeatedTrainers['panel_pista']);
  const [displayedElevatorFloor, setDisplayedElevatorFloor] = useState<PanelFloorId>(elevatorFloor);
  const [elevatorMoving, setElevatorMoving] = useState<boolean>(false);
  const [elevatorDoorsOpen, setElevatorDoorsOpen] = useState<boolean>(
    isElevatorUnlocked && isPanelFloorId(zoneId) && elevatorFloor === zoneId
  );
  const [showElevatorPanel, setShowElevatorPanel] = useState<boolean>(false);
  const [showClockModal, setShowClockModal] = useState<boolean>(false);
  const [thoughtBubble, setThoughtBubble] = useState<{ id: number; text: string } | null>(null);
  const thoughtActiveRef = React.useRef<boolean>(false);
  const thoughtShownAtRef = React.useRef<number>(0);
  const thoughtDurationRef = React.useRef<number>(4000);
  const dialogueSkipRef = React.useRef<(() => boolean) | null>(null);
  const [completedDialogueKey, setCompletedDialogueKey] = useState<string | null>(null);
  const thoughtIdxRef = React.useRef<Partial<Record<PanelThoughtTopic, number>>>({});
  const thoughtAnchorRef = React.useRef<HTMLDivElement | null>(null);
  const thoughtTailRef = React.useRef<HTMLDivElement | null>(null);
  const [pistaPhase, setPistaPhase] = useState<
    'idle' | 'unlocking' | 'walking_down' | 'walking_left' | 'walking_up' | 'done'
  >(isElevatorUnlocked && !pendingPistaExit ? 'done' : 'idle');

  // Smooth walk-in / walk-out shift transitions for time-of-day scheduled street NPCs
  type NpcShiftPhase = 'present' | 'entering' | 'exiting' | 'absent';
  interface NpcShiftState {
    phase: NpcShiftPhase;
    x: number;
    edgeSide: 'left' | 'right';
    facing: 'left' | 'right';
    durationMs: number;
  }
  const [npcShiftStates, setNpcShiftStates] = useState<Record<string, NpcShiftState>>({});
  const npcShiftStatesRef = React.useRef<Record<string, NpcShiftState>>({});
  npcShiftStatesRef.current = npcShiftStates;
  const prevShiftZoneRef = React.useRef<ZoneId | null>(null);
  const npcShiftTimersRef = React.useRef<Record<string, number>>({});
  const npcShiftRafsRef = React.useRef<Record<string, number>>({});
  const npcShiftPrevActiveRef = React.useRef<Record<string, boolean>>({});

  useEffect(() => {
    const clearNpcAnim = (id: string) => {
      if (npcShiftTimersRef.current[id] !== undefined) {
        window.clearTimeout(npcShiftTimersRef.current[id]);
        delete npcShiftTimersRef.current[id];
      }
      if (npcShiftRafsRef.current[id] !== undefined) {
        window.cancelAnimationFrame(npcShiftRafsRef.current[id]);
        delete npcShiftRafsRef.current[id];
      }
    };

    // On zone switch, snap immediately to present/absent so NPCs don't swarm in every reload
    if (prevShiftZoneRef.current !== zoneId) {
      Object.keys(npcShiftTimersRef.current).forEach(clearNpcAnim);
      Object.keys(npcShiftRafsRef.current).forEach(clearNpcAnim);
      prevShiftZoneRef.current = zoneId;
      const initial: Record<string, NpcShiftState> = {};
      const activeSnap: Record<string, boolean> = {};
      for (const npc of zone.npcs) {
        if (!npc.activeWindows || npc.activeWindows.length === 0) continue;
        const active = isNpcActiveAtMinutes(npc, gameMinutes);
        const edgeSide: 'left' | 'right' = npc.x < gridW / 2 ? 'left' : 'right';
        activeSnap[npc.id] = active;
        initial[npc.id] = {
          phase: active ? 'present' : 'absent',
          x: active ? npc.x : edgeSide === 'left' ? -2.2 : gridW + 2.2,
          edgeSide,
          facing: edgeSide === 'left' ? 'right' : 'left',
          durationMs: 0
        };
      }
      npcShiftPrevActiveRef.current = activeSnap;
      setNpcShiftStates(initial);
      return;
    }

    const WALK_SPEED = 2.4; // tiles/sec (matches AmbientVignetteLayer pace)
    for (const npc of zone.npcs) {
      if (!npc.activeWindows || npc.activeWindows.length === 0) continue;
      const active = isNpcActiveAtMinutes(npc, gameMinutes);
      const prevActive = npcShiftPrevActiveRef.current[npc.id];
      if (prevActive === undefined || prevActive === active) {
        npcShiftPrevActiveRef.current[npc.id] = active;
        continue;
      }
      npcShiftPrevActiveRef.current[npc.id] = active;
      clearNpcAnim(npc.id);

      const edgeSide: 'left' | 'right' = npc.x < gridW / 2 ? 'left' : 'right';
      const edgeX = edgeSide === 'left' ? -2.2 : gridW + 2.2;
      const dist = Math.max(1, Math.abs(npc.x - edgeX));
      const durationMs = Math.max(1000, Math.min(4800, Math.round((dist / WALK_SPEED) * 1000)));

      if (active) {
        // Walk IN smoothly from the nearest off-screen side to npc.x
        const enterFacing: 'left' | 'right' = edgeSide === 'left' ? 'right' : 'left';
        setNpcShiftStates((prev) => ({
          ...prev,
          [npc.id]: { phase: 'entering', x: edgeX, edgeSide, facing: enterFacing, durationMs: 0 }
        }));
        npcShiftRafsRef.current[npc.id] = window.requestAnimationFrame(() => {
          npcShiftRafsRef.current[npc.id] = window.requestAnimationFrame(() => {
            delete npcShiftRafsRef.current[npc.id];
            setNpcShiftStates((prev) => ({
              ...prev,
              [npc.id]: { phase: 'entering', x: npc.x, edgeSide, facing: enterFacing, durationMs }
            }));
            npcShiftTimersRef.current[npc.id] = window.setTimeout(() => {
              delete npcShiftTimersRef.current[npc.id];
              setNpcShiftStates((prev) => ({
                ...prev,
                [npc.id]: { phase: 'present', x: npc.x, edgeSide, facing: enterFacing, durationMs: 0 }
              }));
            }, durationMs + 40);
          });
        });
      } else {
        // Walk OUT smoothly from npc.x toward the nearest off-screen side
        const exitFacing: 'left' | 'right' = edgeSide === 'left' ? 'left' : 'right';
        setNpcShiftStates((prev) => ({
          ...prev,
          [npc.id]: { phase: 'exiting', x: edgeX, edgeSide, facing: exitFacing, durationMs }
        }));
        npcShiftTimersRef.current[npc.id] = window.setTimeout(() => {
          delete npcShiftTimersRef.current[npc.id];
          setNpcShiftStates((prev) => ({
            ...prev,
            [npc.id]: { phase: 'absent', x: edgeX, edgeSide, facing: exitFacing, durationMs: 0 }
          }));
        }, durationMs + 40);
      }
    }
  }, [zoneId, zone.npcs, gridW, gameMinutes]);

  useEffect(() => {
    return () => {
      Object.values(npcShiftTimersRef.current).forEach((id) => window.clearTimeout(id));
      Object.values(npcShiftRafsRef.current).forEach((id) => window.cancelAnimationFrame(id));
    };
  }, []);
  const [beggarAnim, setBeggarAnim] = useState<{
    beggarId: string;
    phase:
      | 'startled'
      | 'running'
      | 'vanish'
      | 'befriend_raise'
      | 'befriend_dap'
      | 'befriend_wave'
      | 'befriend_exit';
    exitX: number;
    exitY: number;
    runDir: 'left' | 'right';
    runDurationMs: number;
    heroOnLeft: boolean;
    heroX: number;
    heroY: number;
  } | null>(null);
  const beggarLockMovement = Boolean(
    beggarAnim &&
      (beggarAnim.phase === 'befriend_raise' ||
        beggarAnim.phase === 'befriend_dap' ||
        beggarAnim.phase === 'befriend_wave')
  );
  const elevatorTimersRef = React.useRef<number[]>([]);

  const clearElevatorTimers = useCallback(() => {
    elevatorTimersRef.current.forEach((id) => window.clearTimeout(id));
    elevatorTimersRef.current = [];
  }, []);

  const showThought = useCallback((topic: PanelThoughtTopic, overrideText?: string) => {
    const lines = PANEL_THOUGHT_LINES[topic];
    const idx = (thoughtIdxRef.current[topic] ?? 0) % lines.length;
    const text = overrideText ?? lines[idx];
    if (!overrideText) {
      thoughtIdxRef.current[topic] = idx + 1;
    }
    thoughtActiveRef.current = true;
    thoughtShownAtRef.current = performance.now();
    thoughtDurationRef.current = Math.max(4000, 2600 + text.length * 32);
    setThoughtBubble({ id: Date.now() + Math.random(), text });
  }, []);

  useEffect(() => {
    return () => {
      clearElevatorTimers();
    };
  }, [clearElevatorTimers]);

  useEffect(() => {
    if (!activeDialogue) {
      setCompletedDialogueKey(null);
    }
  }, [activeDialogue]);

  useEffect(() => {
    if (!elevatorMoving) {
      setDisplayedElevatorFloor(elevatorFloor);
    }
  }, [elevatorFloor, elevatorMoving]);

  useEffect(() => {
    if (zoneId !== 'room') {
      setShowClockModal(false);
    }
  }, [zoneId]);

  // Open doors smoothly when arriving on the floor where the elevator is parked (if unlocked)
  useEffect(() => {
    if (pendingPistaExit && zoneId === 'panel_lift') return;
    if (isPanelFloorId(zoneId) && isElevatorUnlocked && elevatorFloor === zoneId && !elevatorMoving) {
      setElevatorDoorsOpen(false);
      const t = window.setTimeout(() => {
        setElevatorDoorsOpen(true);
      }, 140);
      return () => window.clearTimeout(t);
    } else {
      setElevatorDoorsOpen(false);
    }
  }, [zoneId, elevatorFloor, isElevatorUnlocked, elevatorMoving, pendingPistaExit]);

  const MOVE_SPEED = 4.6; // tiles per second (smooth continuous free movement)
  const FOOT_OFFSET_Y = 0.72;
  const HALF_W = 0.22;
  const HALF_H = 0.14;

  const cameraStageRef = React.useRef<HTMLDivElement | null>(null);
  const courtyardFenceRef = React.useRef<CourtyardSouthFenceHandle | null>(null);
  const parkingLampsRef = React.useRef<ParkingForegroundLampsHandle | null>(null);
  const outdoorSkyRef = React.useRef<OutdoorParallaxSkyHandle | null>(null);
  const playerAvatarRef = React.useRef<HTMLDivElement | null>(null);
  const playerScaleRef = React.useRef<HTMLDivElement | null>(null);
  const npcTargetsRef = React.useRef<Record<string, HTMLElement | null>>({});
  const posRef = React.useRef<{ x: number; y: number }>({ x: playerX, y: playerY });
  const camPosRef = React.useRef<{ x: number; y: number }>({ x: playerX, y: playerY });
  const lastReportedTileRef = React.useRef<{ x: number; y: number }>({ x: playerX, y: playerY });
  const lastSyncedZoneRef = React.useRef<ZoneId>(zoneId);
  const clickTargetRef = React.useRef<{ x: number; y: number } | null>(null);
  const stepSfxAccRef = React.useRef<number>(0);
  const isMovingRef = React.useRef<boolean>(false);
  const facingRef = React.useRef<'left' | 'right'>(facing);
  const dir8Ref = React.useRef<HeroDir8>(dir8);
  const heldStackRef = React.useRef<Array<'up' | 'down' | 'left' | 'right'>>([]);
  const portalLockRef = React.useRef<boolean>(false);
  const stateRef = React.useRef({
    zone,
    zoneId,
    gameMinutes,
    playerX,
    playerY,
    activeDialogue,
    defeatedTrainers,
    isElevatorUnlocked,
    elevatorFloor,
    elevatorMoving,
    elevatorDoorsOpen,
    showElevatorPanel,
    showClockModal,
    showMirrorEditor,
    showPigeonPc,
    pigeonEventDone,
    pigeonCutsceneActive,
    isBagOpen,
    isZoneTransitioning,
    pendingAmbush,
    beggarLockMovement,
    onMovePlayer,
    onInteractNpc,
    onAdvanceDialogue,
    onTriggerHealStand,
    onOpenShop,
    onOpenPawnShop,
    onUseRepont,
    onChangeElevatorFloor,
    onPistaExitComplete,
    onBeggarResolutionComplete,
    onStatusMessage,
    claimedGifts,
    onClaimSecret
  });
  stateRef.current = {
    zone,
    zoneId,
    gameMinutes,
    playerX,
    playerY,
    activeDialogue,
    defeatedTrainers,
    isElevatorUnlocked,
    elevatorFloor,
    elevatorMoving,
    elevatorDoorsOpen,
    showElevatorPanel,
    showClockModal,
    showMirrorEditor,
    showPigeonPc,
    pigeonEventDone,
    pigeonCutsceneActive,
    isBagOpen,
    isZoneTransitioning,
    pendingAmbush,
    beggarLockMovement,
    onMovePlayer,
    onInteractNpc,
    onAdvanceDialogue,
    onTriggerHealStand,
    onOpenShop,
    onOpenPawnShop,
    onUseRepont,
    onChangeElevatorFloor,
    onPistaExitComplete,
    onBeggarResolutionComplete,
    onStatusMessage,
    claimedGifts,
    onClaimSecret
  };

  const triggerTopicInteraction = useCallback(
    (topic: PanelThoughtTopic) => {
      const s = stateRef.current;
      if (topic === 'garagesOpen4' && getTimeBucket(s.gameMinutes) !== 'ejjel') {
        soundFx.playSelect();
        showThought('garagesClosed4');
        return;
      }
      const reward = PANEL_SECRET_REWARDS[topic];
      if (reward && s.onClaimSecret && !s.claimedGifts[reward.flagId]) {
        s.onClaimSecret(reward);
        showThought(topic, reward.foundText);
        return;
      }
      soundFx.playSelect();
      showThought(topic);
    },
    [showThought]
  );

  const applyVisualTransforms = useCallback(
    (fx: number, fy: number, zId: ZoneId, camX: number = fx, camY: number = fy, now?: number) => {
      const depthScale = getDepthScale(zId, fy + 1);
      const avatar = playerAvatarRef.current;
      if (avatar) {
        avatar.style.transform = `translate3d(${fx * 100}%, ${fy * 100}%, 0)`;
        avatar.style.zIndex = String(Math.round((fy + 1) * CELL_REF_H - 2));
      }
      const scaleNode = playerScaleRef.current;
      if (scaleNode) {
        scaleNode.style.transformOrigin = 'center bottom';
        scaleNode.style.transform = `scale(${depthScale.toFixed(4)})`;
      }
      const gw = stateRef.current.zoneId === zId ? stateRef.current.zone.grid[0]?.length ?? GRID_W : ZONES[zId].grid[0]?.length ?? GRID_W;
      const stage = cameraStageRef.current;
      let sxPct = ((fx + 0.5) / gw) * 100;
      const baseBubbleLift = ZONE_CHARACTER_SCALE[zId].bubbleLiftRows;
      let syPct = ((fy - baseBubbleLift * depthScale) / GRID_H) * 100;
      if (stage) {
        if (isZoomedPanelCam(zId)) {
          const camScale = 1.48;
          const minShiftPct = 100 / camScale - 100;
          const pxPct = ((fx + 0.5) / gw) * 100;
          const camPxPct = ((camX + 0.5) / gw) * 100;
          const camPyPct = ((camY + 0.5) / GRID_H) * 100;
          const tx = Math.max(minShiftPct, Math.min(0, 50 / camScale - camPxPct));
          const ty = Math.max(minShiftPct, Math.min(0, 50 / camScale - camPyPct));
          stage.style.transform = `scale(${camScale}) translate3d(${tx}%, ${ty}%, 0)`;
          sxPct = camScale * (pxPct + tx);
          syPct = camScale * (((fy - 1.15) / GRID_H) * 100 + ty);
        } else if (isWideScrollingZone(zId)) {
          const ratio = PANEL_F4_WORLD_RATIO;
          const viewWInStage = 100 / ratio;
          const minShiftPct = viewWInStage - 100;
          const pxPct = ((fx + 0.5) / gw) * 100;
          const camPxPct = ((camX + 0.5) / gw) * 100;
          const tx = Math.max(minShiftPct, Math.min(0, viewWInStage * 0.5 - camPxPct));
          stage.style.transform = `translate3d(${tx}%, 0, 0)`;
          sxPct = ratio * (pxPct + tx);
          const txCenter = minShiftPct * 0.5;
          if (outdoorSkyRef.current && SKY_PARALLAX_ZONES.has(zId)) {
            outdoorSkyRef.current.setParallax(tx - txCenter);
          }
          if (zId === 'panel_courtyard' && courtyardFenceRef.current) {
            const gateCenterPct = (COURTYARD_GATE_CENTER_X / COURTYARD_WORLD_W) * 100;
            const txAtGate = viewWInStage * 0.5 - gateCenterPct;
            courtyardFenceRef.current.setParallax(tx - txAtGate);
          } else if (zId === 'panel_parking' && parkingLampsRef.current) {
            parkingLampsRef.current.setParallax(tx - txCenter);
          }
        } else {
          stage.style.transform = 'none';
        }
      }
      if (thoughtActiveRef.current) {
        const anchor = thoughtAnchorRef.current;
        if (anchor) {
          const clampedX = Math.max(17, Math.min(83, sxPct));
          const clampedY = Math.max(12, Math.min(84, syPct));
          anchor.style.left = `${clampedX}%`;
          anchor.style.top = `${clampedY}%`;
          if (thoughtTailRef.current) {
            const tailOffsetPct = Math.max(-36, Math.min(36, (sxPct - clampedX) * 2.2));
            thoughtTailRef.current.style.transform = `translateX(${tailOffsetPct}%)`;
          }
        }
      }
      flushCharacterLighting(now);
    },
    []
  );

  React.useLayoutEffect(() => {
    lastSyncedZoneRef.current = zoneId;
    posRef.current = { x: playerX, y: playerY };
    camPosRef.current = { x: playerX, y: playerY };
    lastReportedTileRef.current = { x: playerX, y: playerY };
    clickTargetRef.current = null;
    heldStackRef.current = [];
    portalLockRef.current = false;
    isMovingRef.current = false;
    setIsMoving(false);
    setImgFailed(false);
    setShowElevatorPanel(false);
    setThoughtBubble(null);
    if (zoneId !== 'bathroom') {
      setShowMirrorEditor(false);
    } else {
      facingRef.current = 'left';
      setFacing('left');
      dir8Ref.current = 'west';
      setDir8('west');
    }
    applyVisualTransforms(playerX, playerY, zoneId, playerX, playerY);
  }, [zoneId, applyVisualTransforms]);

  // Pista defeat cutscene: unlock & open 2nd-floor elevator doors, then walk left up the stairs & despawn
  useEffect(() => {
    if (!pendingPistaExit || zoneId !== 'panel_lift') return;

    // Ensure player is never overlapping Pista during the cutscene
    if (posRef.current.y < 8.85 && Math.abs(posRef.current.x - 17.35) < 1.3) {
      const safeX = Math.max(15.6, Math.min(18.8, posRef.current.x));
      posRef.current = { x: safeX, y: 9.0 };
      camPosRef.current = { x: safeX, y: 9.0 };
      applyVisualTransforms(safeX, 9.0, 'panel_lift', safeX, 9.0);
    }
    heldStackRef.current = [];
    clickTargetRef.current = null;
    setElevatorDoorsOpen(false);
    setPistaPhase('unlocking');

    const t1 = window.setTimeout(() => {
      soundFx.playElevatorDing();
      soundFx.playElevatorDoors();
      setElevatorDoorsOpen(true);
    }, 650);

    const t2 = window.setTimeout(() => {
      setPistaPhase('walking_down');
    }, 1250);

    const t3 = window.setTimeout(() => {
      setPistaPhase('walking_left');
    }, 1650);

    const t4 = window.setTimeout(() => {
      setPistaPhase('walking_up');
    }, 3450);

    const t5 = window.setTimeout(() => {
      setPistaPhase('done');
      stateRef.current.onPistaExitComplete?.();
      stateRef.current.onStatusMessage?.(
        'A lift megnyílt! Lépj be a vezérlőpanelhez, vagy hívd le bármelyik emeletről!'
      );
    }, 4000);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, [pendingPistaExit, zoneId, applyVisualTransforms]);

  // On panel floors, hallway encounter spots switch directly to their opened/empty cartoon state after battle.
  useEffect(() => {
    if (!pendingBeggarResolution) {
      setBeggarAnim(null);
      return;
    }
    setBeggarAnim(null);
    stateRef.current.onBeggarResolutionComplete?.(pendingBeggarResolution.beggarId);
  }, [pendingBeggarResolution]);

  // Sync Pista idle/done state when entering or reloading panel_lift
  useEffect(() => {
    if (pendingPistaExit && zoneId === 'panel_lift') return;
    if (isElevatorUnlocked) {
      setPistaPhase('done');
    } else {
      setPistaPhase('idle');
    }
  }, [isElevatorUnlocked, pendingPistaExit, zoneId]);

  // Sync float position if parent teleports player externally (e.g. respawn at checkpoint)
  useEffect(() => {
    if (lastSyncedZoneRef.current !== zoneId) return;
    const dist = Math.hypot(playerX - posRef.current.x, playerY - posRef.current.y);
    if (dist > 1.55) {
      posRef.current = { x: playerX, y: playerY };
      camPosRef.current = { x: playerX, y: playerY };
      lastReportedTileRef.current = { x: playerX, y: playerY };
      clickTargetRef.current = null;
      applyVisualTransforms(playerX, playerY, zoneId, playerX, playerY);
    }
  }, [playerX, playerY, zoneId, applyVisualTransforms]);

  useEffect(() => {
    if (
      activeDialogue ||
      pendingAmbush ||
      pigeonCutsceneActive ||
      showPigeonPc ||
      showMirrorEditor ||
      isZoneTransitioning
    ) {
      heldStackRef.current = [];
      clickTargetRef.current = null;
    }
  }, [
    activeDialogue,
    pendingAmbush,
    pigeonCutsceneActive,
    showPigeonPc,
    showMirrorEditor,
    isZoneTransitioning
  ]);

  // Close Pigeon PC when leaving the bedroom
  useEffect(() => {
    if (zoneId !== 'room') {
      setShowPigeonPc(false);
    }
  }, [zoneId]);

  // Carrier pigeon crashes through the middle bedroom window when returning from the bathroom!
  const pigeonDialogueLines = useMemo(
    () => [
      {
        speaker: playerAppearance?.name?.trim() || 'Hősünk',
        role: 'Saját szoba · Betört ablak',
        text: '„Mi a fasz?! A rohadt életbe, épp most fizettem be a közös költséget, erre egy kurva galamb betöri az ablakomat!!”'
      },
      {
        speaker: playerAppearance?.name?.trim() || 'Hősünk',
        role: 'Dühroham',
        text: '„Na jó, ebből elég — megfogom és kibaszom ezt a dögöt vissza az ablakon!”'
      },
      {
        speaker: 'Postagalamb',
        role: 'Ablakpárkány',
        text: '„Bruuu… kruu…” (Fémesen megcsillan a piros-arany üzenetgyűrű a lábán!)'
      },
      {
        speaker: playerAppearance?.name?.trim() || 'Hősünk',
        role: 'Felismerés',
        text: '„Várj csak… ez egy postagalamb? Gyűrű van a lábán! Basszus, az elcsalt csövimonokkal való kapcsolattartáshoz pont jól fog jönni!”'
      },
      {
        speaker: playerAppearance?.name?.trim() || 'Hősünk',
        role: 'Új szövetséges · PC',
        text: '„Nem dobom ki — mától te vagy a hírvivőm! A 6 fős csapatomba már nem férő Csövimonokat nálad tárolom el!”'
      }
    ],
    [playerAppearance?.name]
  );

  const pigeonTimersRef = React.useRef<number[]>([]);
  const pigeonStartedRef = React.useRef<boolean>(false);

  useEffect(() => {
    if (zoneId !== 'room') {
      pigeonTimersRef.current.forEach((id) => window.clearTimeout(id));
      pigeonTimersRef.current = [];
      pigeonStartedRef.current = false;
      setPigeonPhase('idle');
      return;
    }
    if (!pigeonIntroPending || pigeonEventDone || pigeonStartedRef.current || isZoneTransitioning) return;

    pigeonStartedRef.current = true;
    setPigeonPhase('flying_in');
    setPigeonLineIdx(0);
    setFacing('right');
    setDir8('north');
    heldStackRef.current = [];
    clickTargetRef.current = null;

    const t1 = window.setTimeout(() => {
      setPigeonPhase('shatter');
      soundFx.playGlassShatter();
    }, 380);

    const t2 = window.setTimeout(() => {
      setPigeonPhase('landed');
      soundFx.playPigeonCoo();
    }, 960);

    const t3 = window.setTimeout(() => {
      setPigeonPhase('dialogue');
      setPigeonLineIdx(0);
    }, 1420);

    pigeonTimersRef.current = [t1, t2, t3];
  }, [zoneId, pigeonIntroPending, pigeonEventDone, isZoneTransitioning]);

  useEffect(() => {
    return () => {
      pigeonTimersRef.current.forEach((id) => window.clearTimeout(id));
      pigeonTimersRef.current = [];
    };
  }, []);

  const handleAdvancePigeonDialogue = useCallback(() => {
    if (pigeonPhase !== 'dialogue') return;
    soundFx.playSelect();
    if (pigeonLineIdx < pigeonDialogueLines.length - 1) {
      setPigeonLineIdx((i) => i + 1);
      if (pigeonLineIdx === 1) {
        soundFx.playPigeonCoo();
      }
      return;
    }
    setPigeonPhase('idle');
    onPigeonEventComplete?.();
  }, [pigeonPhase, pigeonLineIdx, pigeonDialogueLines.length, onPigeonEventComplete]);

  useEffect(() => {
    if (pigeonPhase !== 'dialogue') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleAdvancePigeonDialogue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pigeonPhase, handleAdvancePigeonDialogue]);

  useEffect(() => {
    if (!showPigeonPc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundFx.playSelect();
        setShowPigeonPc(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showPigeonPc]);

  // Quick keyboard shortcuts during aggressive begging confrontation (1 = give, 2 = fallback bribe, Enter/H = fight)
  useEffect(() => {
    if (!pendingAmbush) return;
    const onKey = (e: KeyboardEvent) => {
      const canPrimary = pendingAmbush.demandItemId
        ? pendingAmbush.ownedItemCount > 0
        : pendingAmbush.currentForint >= (pendingAmbush.demandForint || 0);
      const canFallback = Boolean(
        pendingAmbush.fallbackForint &&
          pendingAmbush.demandItemId &&
          pendingAmbush.currentForint >= pendingAmbush.fallbackForint
      );
      if (e.key === '1' && canPrimary) {
        e.preventDefault();
        onAmbushGive?.('primary');
      } else if (e.key === '2' && canFallback) {
        e.preventDefault();
        onAmbushGive?.('fallback');
      } else if (e.key === 'Enter' || e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        onAmbushFight?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pendingAmbush, onAmbushGive, onAmbushFight]);

  // If an older save left the player standing on a newly blocked wall/fence/water tile or out-of-band panel row, nudge to nearest safe spot
  useEffect(() => {
    if (
      getInteriorFloorPoly(zoneId) &&
      isInsideInteriorFeetPoly(zoneId, posRef.current.x, posRef.current.y)
    ) {
      return;
    }
    const ch = zone.grid[playerY]?.[playerX];
    const outOfPanelBand = isWidePanelFloor(zoneId) && (playerY < 8 || playerY > 10);
    if (!outOfPanelBand && ch && isTileWalkable(charToTile(ch))) return;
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
    heldStackRef.current = [];
    clickTargetRef.current = null;
    isMovingRef.current = false;
    setIsMoving(false);
  }, []);

  const animateElevatorSteps = useCallback(
    (from: PanelFloorId, to: PanelFloorId, onArrive: () => void) => {
      clearElevatorTimers();
      const fromIdx = ELEVATOR_CONFIGS[from].floorIndex;
      const toIdx = ELEVATOR_CONFIGS[to].floorIndex;
      if (fromIdx === toIdx) {
        onArrive();
        return;
      }

      setElevatorMoving(true);
      const stepDir = toIdx > fromIdx ? 1 : -1;
      const steps: PanelFloorId[] = [];
      let cur = fromIdx;
      while (cur !== toIdx) {
        cur += stepDir;
        const found = (Object.keys(ELEVATOR_CONFIGS) as PanelFloorId[]).find(
          (k) => ELEVATOR_CONFIGS[k].floorIndex === cur
        );
        if (found) steps.push(found);
      }

      steps.forEach((floorId, i) => {
        const tid = window.setTimeout(() => {
          setDisplayedElevatorFloor(floorId);
          soundFx.playElevatorMove();
          if (i === steps.length - 1) {
            const doneId = window.setTimeout(() => {
              setElevatorMoving(false);
              soundFx.playElevatorDing();
              onArrive();
            }, 340);
            elevatorTimersRef.current.push(doneId);
          }
        }, (i + 1) * 480);
        elevatorTimersRef.current.push(tid);
      });
    },
    [clearElevatorTimers]
  );

  const handleCallElevator = useCallback(() => {
    const s = stateRef.current;
    if (!isPanelFloorId(s.zoneId)) return;
    if (s.elevatorMoving) return;

    if (!s.isElevatorUnlocked) {
      if (s.zoneId === 'panel_lift') {
        const pista = s.zone.npcs.find((n) => n.id === 'panel_pista');
        if (pista) {
          soundFx.playSelect();
          showThought('lockedElevator');
          s.onInteractNpc(pista);
          return;
        }
      }
      soundFx.playAlert();
      showThought('lockedElevator');
      s.onStatusMessage?.(
        'A lift a 2. emeleten le van zárva — győzd le Őrmester Pistát a kulcsért!'
      );
      return;
    }

    if (s.elevatorFloor === s.zoneId) {
      if (!s.elevatorDoorsOpen) {
        soundFx.playElevatorBeep();
        soundFx.playElevatorDoors();
        setElevatorDoorsOpen(true);
      } else {
        s.onStatusMessage?.('Sétálj be a nyitott liftbe a vezérlőpanelhez!');
      }
      return;
    }

    soundFx.playElevatorBeep();
    showThought('callingElevator');
    s.onStatusMessage?.(
      `A lift elindult a(z) ${ELEVATOR_CONFIGS[s.elevatorFloor].label} szintről...`
    );
    const targetZone = s.zoneId;
    animateElevatorSteps(s.elevatorFloor, targetZone, () => {
      s.onChangeElevatorFloor?.(targetZone);
      soundFx.playElevatorDoors();
      setElevatorDoorsOpen(true);
      s.onStatusMessage?.(
        `A lift megérkezett: ${ELEVATOR_CONFIGS[targetZone].label}! Sétálj be a nyitott ajtón!`
      );
    });
  }, [animateElevatorSteps, showThought]);

  const handleCloseElevatorPanel = useCallback(() => {
    setShowElevatorPanel(false);
    const s = stateRef.current;
    if (isPanelFloorId(s.zoneId) && posRef.current.y < 8.0) {
      const safeX = posRef.current.x;
      posRef.current = { x: safeX, y: 8.0 };
      camPosRef.current = { x: safeX, y: 8.0 };
      applyVisualTransforms(safeX, 8.0, s.zoneId, safeX, 8.0);
    }
  }, [applyVisualTransforms]);

  const handleSelectElevatorFloor = useCallback(
    (target: PanelFloorId) => {
      const s = stateRef.current;
      if (s.elevatorMoving) return;
      if (target === s.zoneId) {
        handleCloseElevatorPanel();
        return;
      }
      soundFx.playElevatorBeep();
      soundFx.playElevatorDoors();
      setElevatorDoorsOpen(false);
      animateElevatorSteps(s.elevatorFloor, target, () => {
        s.onChangeElevatorFloor?.(target);
        setShowElevatorPanel(false);
        const cfg = ELEVATOR_CONFIGS[target];
        s.onMovePlayer(cfg.spawnX, cfg.spawnY, target);
      });
    },
    [animateElevatorSteps, handleCloseElevatorPanel]
  );

  const canOccupy = useCallback(
    (
      fx: number,
      fy: number,
      targetZone: typeof zone,
      curX?: number,
      curY?: number
    ): { ok: boolean; hitNpc?: MapNpc } => {
      const s = stateRef.current;
      const isElevatorOpenHere =
        isPanelFloorId(targetZone.id) &&
        s.isElevatorUnlocked &&
        s.elevatorFloor === targetZone.id &&
        s.elevatorDoorsOpen &&
        !s.elevatorMoving;
      const inOpenElevatorDoorway =
        isElevatorOpenHere && fx >= 16.55 && fx <= 18.15 && fy >= 7.25 && fy <= 8.15;

      if (getInteriorFloorPoly(targetZone.id)) {
        if (!isInsideInteriorFeetPoly(targetZone.id, fx, fy)) {
          // Never trap the player if an edge/legacy position starts outside the floor polygon
          if (curX !== undefined && curY !== undefined && !isInsideInteriorFeetPoly(targetZone.id, curX, curY)) {
            const safe = SAFE_SPAWN[targetZone.id];
            const curD = Math.hypot(curX - safe.x, curY - safe.y);
            const nextD = Math.hypot(fx - safe.x, fy - safe.y);
            if (nextD < curD) return { ok: true };
          }
          return { ok: false };
        }
      } else if (!inOpenElevatorDoorway) {
        const cx = fx + 0.5;
        const cy = fy + FOOT_OFFSET_Y;
        const corners: [number, number][] = [
          [cx - HALF_W, cy - HALF_H],
          [cx + HALF_W, cy - HALF_H],
          [cx - HALF_W, cy + HALF_H],
          [cx + HALF_W, cy + HALF_H]
        ];
        for (const [px, py] of corners) {
          const tx = Math.floor(px);
          const ty = Math.floor(py);
          if (ty < 0 || ty >= targetZone.grid.length || tx < 0 || tx >= targetZone.grid[0].length) {
            return { ok: false };
          }
          const ch = targetZone.grid[ty][tx];
          if (!isTileWalkable(charToTile(ch))) {
            return { ok: false };
          }
        }
        if (
          hitsZoneSolidObstacle(
            targetZone.id,
            cx - HALF_W,
            cy - HALF_H,
            cx + HALF_W,
            cy + HALF_H
          )
        ) {
          // Never trap the player if a legacy save starts overlapping a solid prop
          if (curX !== undefined && curY !== undefined) {
            const curCx = curX + 0.5;
            const curCy = curY + FOOT_OFFSET_Y;
            if (
              hitsZoneSolidObstacle(
                targetZone.id,
                curCx - HALF_W,
                curCy - HALF_H,
                curCx + HALF_W,
                curCy + HALF_H
              )
            ) {
              const safe = SAFE_SPAWN[targetZone.id];
              const curD = Math.hypot(curX - safe.x, curY - safe.y);
              const nextD = Math.hypot(fx - safe.x, fy - safe.y);
              if (nextD < curD) return { ok: true };
            }
          }
          return { ok: false };
        }
      }

      if (isWidePanelFloor(targetZone.id)) {
        const minY = inOpenElevatorDoorway ? 7.25 : 8.0;
        if (fy < minY && (curY === undefined || fy < curY)) return { ok: false };
        if (fy > 9.96 && (curY === undefined || fy > curY)) return { ok: false };
      }

      const unlocked = Boolean(stateRef.current.defeatedTrainers['panel_pista']);

      // Unbypassable guard zone across the entire 2nd-floor elevator doorway until Pista is defeated
      if (targetZone.id === 'panel_lift' && !unlocked) {
        if (fx >= 16.05 && fx <= 18.65 && fy <= 8.42) {
          const pista = targetZone.npcs.find((n) => n.id === 'panel_pista');
          return { ok: false, hitNpc: pista };
        }
      }

      for (const npc of targetZone.npcs) {
        // Pista leaves after defeat
        if (npc.id === 'panel_pista' && unlocked) continue;
        // Scheduled NPCs must not leave an invisible collision box when absent or walking in/out
        if (!isNpcActiveAtMinutes(npc, stateRef.current.gameMinutes)) continue;
        const shift = npcShiftStatesRef.current[npc.id];
        if (shift && shift.phase !== 'present') continue;

        const npcX = npc.id === 'panel_pista' ? 17.35 : npc.x;
        const npcY = npc.id === 'panel_pista' ? 8.05 : npc.y;
        const hitX =
          npc.id === 'panel_pista'
            ? 0.95
            : npc.id === 'trafik_shopkeeper'
            ? 0.92
            : npc.spriteVariant === 'pigeon'
            ? 0.34
            : 0.56;
        const hitY =
          npc.id === 'panel_pista'
            ? 0.58
            : npc.id === 'trafik_shopkeeper'
            ? 0.92
            : npc.spriteVariant === 'pigeon'
            ? 0.28
            : 0.42;

        if (Math.abs(fx - npcX) < hitX && Math.abs(fy - npcY) < hitY) {
          // NEVER trap the player inside an NPC: allow moving away if already overlapping!
          if (curX !== undefined && curY !== undefined) {
            const alreadyInside =
              Math.abs(curX - npcX) < hitX && Math.abs(curY - npcY) < hitY;
            if (alreadyInside) {
              const curD = Math.hypot(curX - npcX, curY - npcY);
              const nextD = Math.hypot(fx - npcX, fy - npcY);
              if (nextD >= curD) {
                continue;
              }
            }
          }
          return { ok: false, hitNpc: npc };
        }
      }
      return { ok: true };
    },
    []
  );

  const pushHeldDir = useCallback((dir: 'up' | 'down' | 'left' | 'right') => {
    clickTargetRef.current = null;
    if (!heldStackRef.current.includes(dir)) {
      heldStackRef.current.push(dir);
    }
  }, []);

  const releaseHeldDir = useCallback((dir: 'up' | 'down' | 'left' | 'right') => {
    heldStackRef.current = heldStackRef.current.filter((d) => d !== dir);
  }, []);

  const interactAdjacent = useCallback(() => {
    const s = stateRef.current;
    if (s.showElevatorPanel) {
      if (!s.elevatorMoving) setShowElevatorPanel(false);
      return;
    }
    if (s.activeDialogue) {
      if (dialogueSkipRef.current?.()) return;
      const hasActiveChoices =
        s.activeDialogue.lineIdx === s.activeDialogue.lines.length - 1 &&
        Boolean(s.activeDialogue.choices && s.activeDialogue.choices.length > 0);
      if (hasActiveChoices) return;
      s.onAdvanceDialogue();
      return;
    }
    if (s.pigeonCutsceneActive || s.showPigeonPc) return;

    const fx = posRef.current.x;
    const fy = posRef.current.y;
    let nearestNpc: MapNpc | null = null;
    let bestDist = 1.45;
    for (const npc of s.zone.npcs) {
      if (!isNpcActiveAtMinutes(npc, s.gameMinutes)) continue;
      const sh = npcShiftStatesRef.current[npc.id];
      if (sh && sh.phase !== 'present') continue;
      if (npc.id === 'panel_pista' && s.isElevatorUnlocked) continue;
      const nx = npc.id === 'panel_pista' ? 17.35 : npc.x;
      const ny = npc.id === 'panel_pista' ? 8.05 : npc.y;
      const d = Math.hypot(nx - fx, ny - fy);
      if (d < bestDist) {
        bestDist = d;
        nearestNpc = npc;
      }
    }
    if (nearestNpc) {
      soundFx.playSelect();
      s.onInteractNpc(nearestNpc);
      return;
    }

    if (isPanelFloorId(s.zoneId)) {
      const cfg = ELEVATOR_CONFIGS[s.zoneId];
      if (Math.hypot(fx - cfg.interactX, fy - cfg.interactY) < 1.55) {
        handleCallElevator();
        return;
      }
    }
    let nearestEnc: ActiveWorldEncounter | null = null;
    let bestEncDist = 1.65;
    for (const enc of worldEncRef.current.list) {
      const d = Math.hypot(enc.x - fx, enc.y - fy);
      if (d < bestEncDist) {
        bestEncDist = d;
        nearestEnc = enc;
      }
    }
    if (nearestEnc) {
      worldEncRef.current.trigger(nearestEnc);
      return;
    }
    let nearestSpot: DailyPanelBeggar | null = null;
    let bestSpotDist = 1.95;
    for (const sp of panelSpotsRef.current.list) {
      if (sp.isKnockedOut) continue;
      const d = Math.hypot(sp.x - fx, sp.y - fy);
      if (d < bestSpotDist) {
        bestSpotDist = d;
        nearestSpot = sp;
      }
    }
    if (nearestSpot && panelSpotsRef.current.trigger) {
      panelSpotsRef.current.trigger(nearestSpot);
      return;
    }
    let nearestPile: DroppedGroundPile | null = null;
    let bestPileDist = 1.65;
    for (const pile of droppedPilesRef.current.list) {
      if (pile.zoneId !== s.zoneId || pile.items.length === 0) continue;
      const d = Math.hypot(pile.x - fx, pile.y - fy);
      if (d < bestPileDist) {
        bestPileDist = d;
        nearestPile = pile;
      }
    }
    if (nearestPile && droppedPilesRef.current.open) {
      droppedPilesRef.current.open(nearestPile);
      return;
    }

    const gw = s.zone.grid[0]?.length ?? GRID_W;
    const footYOffset = getInteriorFloorPoly(s.zoneId) ? INTERIOR_FEET_OFFSET_Y : FOOT_OFFSET_Y;
    const tx = Math.max(0, Math.min(gw - 1, Math.floor(fx + 0.5)));
    const ty = Math.max(0, Math.min(GRID_H - 1, Math.floor(fy + footYOffset)));
    const currentTile = charToTile(s.zone.grid[ty]?.[tx] || '.');
    if (
      currentTile === 'heal_stand' ||
      (s.zoneId === 'room' && fx <= 8.1 && fy >= 6.8 && fy <= 9.2)
    ) {
      s.onTriggerHealStand(
        s.zoneId,
        s.zoneId === 'room' ? 7 : tx,
        s.zoneId === 'room' ? 8 : ty,
        HEAL_CHECKPOINT_LABELS[s.zoneId]
      );
    } else if (currentTile === 'shop_door') s.onOpenShop();
    else if (currentTile === 'repont') s.onUseRepont();
    else if (
      s.zoneId === 'room' &&
      s.pigeonEventDone &&
      fx >= 9.5 &&
      fx <= 10.95 &&
      fy <= 8.3
    ) {
      soundFx.playPigeonCoo();
      setShowPigeonPc(true);
    } else if (s.zoneId === 'bathroom' && fx <= 4.0) {
      soundFx.playSelect();
      setShowMirrorEditor((v) => !v);
    } else if (
      s.zoneId === 'bathroom' &&
      fx + 0.5 >= 10.6 &&
      fx + 0.5 <= 12.8 &&
      fy + INTERIOR_FEET_OFFSET_Y <= 9.85
    ) {
      const roomPortal = s.zone.portals.find((p) => p.targetZone === 'room');
      if (roomPortal) {
        soundFx.playDoorOpen();
        s.onMovePlayer(roomPortal.targetX, roomPortal.targetY, roomPortal.targetZone);
      }
    } else if (
      s.zoneId === 'room' &&
      fx + 0.5 >= 13.7 &&
      fy + INTERIOR_FEET_OFFSET_Y <= 9.95
    ) {
      const hallPortal = s.zone.portals.find((p) => p.targetZone === 'panel');
      if (hallPortal) {
        soundFx.playDoorOpen();
        s.onMovePlayer(hallPortal.targetX, hallPortal.targetY, hallPortal.targetZone);
      }
    } else if (
      s.zoneId === 'room' &&
      fx + 0.5 >= 10.8 &&
      fx + 0.5 <= 13.8 &&
      fy + INTERIOR_FEET_OFFSET_Y >= 10.05
    ) {
      const bathPortal = s.zone.portals.find((p) => p.targetZone === 'bathroom');
      if (bathPortal) {
        soundFx.playDoorOpen();
        s.onMovePlayer(bathPortal.targetX, bathPortal.targetY, bathPortal.targetZone);
      }
    } else if (s.zoneId === 'panel_trafik' && fx >= 7.2 && fx <= 10.8 && fy <= 8.95) {
      const trafikos = s.zone.npcs.find((n) => n.id === 'trafik_shopkeeper');
      if (trafikos) {
        soundFx.playSelect();
        s.onInteractNpc(trafikos);
      }
    } else if (s.zoneId === 'panel_garage4' && fx >= 5.2 && fx <= 9.5) {
      const gyula = s.zone.npcs.find((n) => n.id === 'garage4_pawnkeeper');
      if (gyula) {
        soundFx.playSelect();
        s.onInteractNpc(gyula);
      } else if (s.onOpenPawnShop) {
        soundFx.playSelect();
        s.onOpenPawnShop();
      }
    } else if (
      s.zoneId === 'panel_zugkocsma' &&
      fx >= 9.4 &&
      fx <= 12.2 &&
      fy >= 7.2 &&
      fy <= 8.8
    ) {
      const bartender = s.zone.npcs.find((n) => n.id === 'pub_bartender');
      if (bartender) {
        soundFx.playSelect();
        s.onInteractNpc(bartender);
      }
    } else if (s.zoneId === 'panel_parking' && fx >= 19.3 && fx <= 22.8 && fy <= 9.6) {
      soundFx.playSelect();
      s.onUseRepont();
    } else {
      // Check nearby unclaimed secret spot first (including walkable props like playground sandpit/bench)
      const nearSecret = SECRET_SPOT_COORDS.find(
        (sp) =>
          sp.zoneId === s.zoneId &&
          !(sp.topic === 'garagesOpen4' && getTimeBucket(s.gameMinutes) !== 'ejjel') &&
          PANEL_SECRET_REWARDS[sp.topic] &&
          !s.claimedGifts[PANEL_SECRET_REWARDS[sp.topic]!.flagId] &&
          Math.hypot(sp.x - fx, sp.y - fy) <= 2.1
      );
      if (nearSecret) {
        triggerTopicInteraction(nearSecret.topic);
        return;
      }
      // Check adjacent decorative props (up/left/right/down/current) so E/Space/Enter inspects them too
      const offsets: [number, number][] = [
        [0, -1],
        [-1, 0],
        [1, 0],
        [0, 1],
        [0, -2],
        [0, 0]
      ];
      for (const [ox, oy] of offsets) {
        const topic = getPanelPropThought(s.zoneId, tx + ox, ty + oy);
        if (topic) {
          triggerTopicInteraction(topic);
          return;
        }
      }
      if (s.zoneId === 'panel_playground') {
        if (fx >= 5 && fx <= 8.2 && fy <= 8.5) triggerTopicInteraction('playgroundSeesaw');
        else if (fx >= 9.5 && fx <= 13.0 && fy <= 8.6) triggerTopicInteraction('playgroundSandpit');
        else if (fx >= 16.0 && fx <= 18.8 && fy <= 8.6) triggerTopicInteraction('playgroundBench');
        else if (fx >= 18.9 && fx <= 21.0 && fy <= 8.6) triggerTopicInteraction('playgroundBin');
      }
    }
  }, [handleCallElevator, triggerTopicInteraction]);

  // Continuous 60fps free-movement rAF loop with smooth diagonal normalization & wall sliding
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      if (document.hidden) {
        lastTs = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const s = stateRef.current;

      let mx = 0;
      let my = 0;

      if (!s.activeDialogue && !s.pendingAmbush && !s.beggarLockMovement && !s.showElevatorPanel && !s.showMirrorEditor && !s.showPigeonPc && !s.pigeonCutsceneActive && !s.isBagOpen && !s.isZoneTransitioning && !portalLockRef.current && !(pendingPistaExit && s.zoneId === 'panel_lift')) {
        const held = heldStackRef.current;
        if (held.includes('left')) mx -= 1;
        if (held.includes('right')) mx += 1;
        if (held.includes('up')) my -= 1;
        if (held.includes('down')) my += 1;

        const zoneMoveSpeed = isInteriorZone(s.zoneId)
          ? 3.1
          : isWidePanelFloor(s.zoneId)
          ? 3.35
          : isPanelExteriorZone(s.zoneId) || s.zoneId === 'panel_garages'
          ? 3.4
          : MOVE_SPEED;

        if (mx !== 0 || my !== 0) {
          const len = Math.hypot(mx, my);
          mx = (mx / len) * zoneMoveSpeed * dt;
          my = (my / len) * zoneMoveSpeed * dt;
        } else if (clickTargetRef.current) {
          const dx = clickTargetRef.current.x - posRef.current.x;
          const dy = clickTargetRef.current.y - posRef.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.08) {
            clickTargetRef.current = null;
          } else {
            const step = Math.min(dist, zoneMoveSpeed * dt);
            mx = (dx / dist) * step;
            my = (dy / dist) * step;
          }
        }
      }

      const movingNow = mx !== 0 || my !== 0;
      let playerMovedThisFrame = false;
      if (movingNow) {
        if (mx < -0.001 && facingRef.current !== 'left') {
          facingRef.current = 'left';
          setFacing('left');
        } else if (mx > 0.001 && facingRef.current !== 'right') {
          facingRef.current = 'right';
          setFacing('right');
        }
        const nextDir8 = dir8FromVector(mx, my, dir8Ref.current);
        if (nextDir8 !== dir8Ref.current) {
          dir8Ref.current = nextDir8;
          setDir8(nextDir8);
        }

        let nx = posRef.current.x;
        let ny = posRef.current.y;

        if (mx !== 0) {
          const resX = canOccupy(nx + mx, ny, s.zone, nx, ny);
          if (resX.ok) nx += mx;
        }
        if (my !== 0) {
          const resY = canOccupy(nx, ny + my, s.zone, nx, ny);
          if (resY.ok) ny += my;
        }

        const actuallyMoved =
          Math.abs(nx - posRef.current.x) > 0.0005 || Math.abs(ny - posRef.current.y) > 0.0005;

        if (actuallyMoved) {
          const movedDist = Math.hypot(nx - posRef.current.x, ny - posRef.current.y);
          playerMovedThisFrame = true;
          posRef.current = { x: nx, y: ny };
          if (thoughtActiveRef.current && now - thoughtShownAtRef.current >= thoughtDurationRef.current) {
            thoughtActiveRef.current = false;
            setThoughtBubble(null);
          }

          const stepInterval =
            isInteriorZone(s.zoneId) ||
            isWidePanelFloor(s.zoneId) ||
            isPanelExteriorZone(s.zoneId) ||
            s.zoneId === 'panel_garages'
              ? 0.34
              : 0.3;
          stepSfxAccRef.current += dt;
          if (stepSfxAccRef.current >= stepInterval) {
            stepSfxAccRef.current = 0;
            soundFx.playStep();
          }

          // Trash-rummaging particles & hidden random X-step trigger when walking inside piles
          const gwMove = s.zone.grid[0]?.length ?? GRID_W;
          let insidePile: DailyPanelBeggar | null = null;
          if (isPanelSpotZone(s.zoneId)) {
            const halfW = isWidePanelFloor(s.zoneId) ? 1.58 : 0.92;
            for (const sp of panelSpotsRef.current.list) {
              if (sp.isKnockedOut) continue;
              // Tight edge-pile hitbox around each pile's own (x, y) so adjacent bypass lanes stay 100% clear!
              if (Math.abs(nx - sp.x) < halfW && Math.abs(ny - sp.y) < 0.62) {
                insidePile = sp;
                break;
              }
            }
          }
          const footTileX = Math.max(0, Math.min(gwMove - 1, Math.floor(nx + 0.5)));
          const footTileY = Math.max(0, Math.min(GRID_H - 1, Math.floor(ny + FOOT_OFFSET_Y)));
          const inUrbanTrash =
            !insidePile &&
            s.zone.ambientTheme === 'urban' &&
            charToTile(s.zone.grid[footTileY]?.[footTileX] || '.') === 'ambush';

          if (insidePile || inUrbanTrash) {
            rummageAccumRef.current += movedDist;
            if (rummageAccumRef.current >= 0.42) {
              rummageAccumRef.current = 0;
              const emitNx = (nx + 0.5) / gwMove;
              const emitNy = (ny + 0.58) / GRID_H;
              const propKind = insidePile
                ? insidePile.propType
                : (['lomtalanitas_pile', 'box_stack', 'trash_bags', 'bottle_bag', 'cardboard_box'] as const)[
                    (footTileX * 7 + footTileY * 13) % 5
                  ];
              trashParticlesRef.current?.emit(emitNx, emitNy, propKind);
              soundFx.playTrashRustle();

              if (insidePile) {
                const spotId = insidePile.id;
                setRummagingSpotId(spotId);
                if (rummagingClearTimerRef.current) {
                  window.clearTimeout(rummagingClearTimerRef.current);
                }
                rummagingClearTimerRef.current = window.setTimeout(() => {
                  setRummagingSpotId((cur) => (cur === spotId ? null : cur));
                }, 280);

                const key = insidePile.clearKey;
                if (!rummageThresholdsRef.current[key]) {
                  // Hidden random trigger threshold: 2 to 5 rummage steps inside the pile
                  rummageThresholdsRef.current[key] = 2 + Math.floor(Math.random() * 4);
                }
                const nextSteps = (rummageStepsRef.current[key] ?? 0) + 1;
                if (nextSteps >= rummageThresholdsRef.current[key]) {
                  rummageStepsRef.current[key] = 0;
                  rummageThresholdsRef.current[key] = 2 + Math.floor(Math.random() * 4);
                  clickTargetRef.current = null;
                  heldStackRef.current = [];
                  panelSpotsRef.current.trigger?.(insidePile);
                } else {
                  rummageStepsRef.current[key] = nextSteps;
                }
              }
            }
          } else {
            rummageAccumRef.current = Math.min(rummageAccumRef.current, 0.25);
          }

          // Walk directly into an open elevator cabin on any panel floor to activate the control panel
          const isElevatorOpenHere =
            isPanelFloorId(s.zoneId) &&
            s.isElevatorUnlocked &&
            s.elevatorFloor === s.zoneId &&
            s.elevatorDoorsOpen &&
            !s.elevatorMoving;
          if (isElevatorOpenHere && nx >= 16.55 && nx <= 18.15 && ny <= 7.55) {
            clickTargetRef.current = null;
            heldStackRef.current = [];
            isMovingRef.current = false;
            setIsMoving(false);
            applyVisualTransforms(nx, ny, s.zoneId, camPosRef.current.x, camPosRef.current.y, now);
            soundFx.playElevatorBeep();
            setShowElevatorPanel(true);
            rafId = window.requestAnimationFrame(tick);
            return;
          }

          // Walk straight into the real right bedroom door to enter the 4th-floor hallway
          if (
            s.zoneId === 'room' &&
            !portalLockRef.current &&
            nx + 0.5 >= 14.52 &&
            ny + INTERIOR_FEET_OFFSET_Y <= 9.65
          ) {
            const hallPortal = s.zone.portals.find((p) => p.targetZone === 'panel');
            if (hallPortal) {
              portalLockRef.current = true;
              clickTargetRef.current = null;
              heldStackRef.current = [];
              isMovingRef.current = false;
              setIsMoving(false);
              soundFx.playDoorOpen();
              s.onMovePlayer(hallPortal.targetX, hallPortal.targetY, hallPortal.targetZone);
              rafId = window.requestAnimationFrame(tick);
              return;
            }
          }

          // Walk down to the bottom-edge bathroom exit in the bedroom (matches IntroStoryScene)
          if (
            s.zoneId === 'room' &&
            !portalLockRef.current &&
            nx + 0.5 >= 11.15 &&
            nx + 0.5 <= 13.75 &&
            ny + INTERIOR_FEET_OFFSET_Y >= 10.42
          ) {
            const bathPortal = s.zone.portals.find((p) => p.targetZone === 'bathroom');
            if (bathPortal) {
              portalLockRef.current = true;
              clickTargetRef.current = null;
              heldStackRef.current = [];
              isMovingRef.current = false;
              setIsMoving(false);
              soundFx.playDoorOpen();
              s.onMovePlayer(bathPortal.targetX, bathPortal.targetY, bathPortal.targetZone);
              rafId = window.requestAnimationFrame(tick);
              return;
            }
          }

          // Walk straight into the real brown bathroom doorway to return to the bedroom
          if (
            s.zoneId === 'bathroom' &&
            !portalLockRef.current &&
            nx + 0.5 >= 11.02 &&
            nx + 0.5 <= 12.18 &&
            ny + INTERIOR_FEET_OFFSET_Y <= 9.02
          ) {
            const roomPortal = s.zone.portals.find((p) => p.targetZone === 'room');
            if (roomPortal) {
              portalLockRef.current = true;
              clickTargetRef.current = null;
              heldStackRef.current = [];
              isMovingRef.current = false;
              setIsMoving(false);
              soundFx.playDoorOpen();
              s.onMovePlayer(roomPortal.targetX, roomPortal.targetY, roomPortal.targetZone);
              rafId = window.requestAnimationFrame(tick);
              return;
            }
          }

          const gw = s.zone.grid[0]?.length ?? GRID_W;
          const footYOffset = getInteriorFloorPoly(s.zoneId) ? INTERIOR_FEET_OFFSET_Y : FOOT_OFFSET_Y;
          const tileX = Math.max(0, Math.min(gw - 1, Math.floor(nx + 0.5)));
          const tileY = Math.max(0, Math.min(GRID_H - 1, Math.floor(ny + footYOffset)));
          if (
            tileX !== lastReportedTileRef.current.x ||
            tileY !== lastReportedTileRef.current.y
          ) {
            lastReportedTileRef.current = { x: tileX, y: tileY };
            const ch = s.zone.grid[tileY]?.[tileX] || '.';
            const tile: TileKind = charToTile(ch);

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
                if (portal.targetZone === 'blaha') {
                  posRef.current.y = Math.min(posRef.current.y, 9.15);
                  clickTargetRef.current = null;
                  lastReportedTileRef.current = {
                    x: Math.round(posRef.current.x),
                    y: Math.round(posRef.current.y)
                  };
                  s.onMovePlayer(portal.targetX, portal.targetY, 'blaha');
                  rafId = window.requestAnimationFrame(tick);
                  return;
                }
                const isPortalDisabled =
                  (portal.targetZone === 'panel_garage4' && getTimeBucket(s.gameMinutes) !== 'ejjel') ||
                  (portal.targetZone === 'panel_trafik' && getTrafikOpenStatus(s.gameMinutes) !== 'open') ||
                  (portal.targetZone === 'panel_zugkocsma' && getZugkocsmaOpenStatus(s.gameMinutes) !== 'open');
                if (!isPortalDisabled) {
                  portalLockRef.current = true;
                  clickTargetRef.current = null;
                  heldStackRef.current = [];
                  isMovingRef.current = false;
                  setIsMoving(false);
                  soundFx.playSelect();
                  s.onMovePlayer(portal.targetX, portal.targetY, portal.targetZone);
                  rafId = window.requestAnimationFrame(tick);
                  return;
                }
              }
            }

            s.onMovePlayer(tileX, tileY);

            if (tile === 'heal_stand') {
              clickTargetRef.current = null;
              s.onTriggerHealStand(s.zoneId, tileX, tileY, HEAL_CHECKPOINT_LABELS[s.zoneId]);
            } else if (tile === 'shop_door') {
              clickTargetRef.current = null;
              heldStackRef.current = [];
              s.onOpenShop();
            } else if (tile === 'repont') {
              clickTargetRef.current = null;
              s.onUseRepont();
            }
          }
        } else if (clickTargetRef.current) {
          // Stop auto-walk when blocked by a wall or NPC
          clickTargetRef.current = null;
        }

        if (actuallyMoved && !isMovingRef.current) {
          isMovingRef.current = true;
          setIsMoving(true);
        } else if (!actuallyMoved && isMovingRef.current) {
          isMovingRef.current = false;
          setIsMoving(false);
        }
      } else if (isMovingRef.current) {
        isMovingRef.current = false;
        setIsMoving(false);
      }

      // Smooth exponential camera damping (eliminates jitter & snap-jumps completely)
      const dxCam = posRef.current.x - camPosRef.current.x;
      const dyCam = posRef.current.y - camPosRef.current.y;
      const camDist = Math.hypot(dxCam, dyCam);
      let cameraMovedThisFrame = false;
      if (camDist > 0.0015) {
        cameraMovedThisFrame = true;
        const alpha = 1 - Math.exp(-11 * dt);
        camPosRef.current = {
          x: camPosRef.current.x + dxCam * alpha,
          y: camPosRef.current.y + dyCam * alpha
        };
      } else if (camDist > 0) {
        cameraMovedThisFrame = true;
        camPosRef.current = { x: posRef.current.x, y: posRef.current.y };
      }
      // Only update DOM transforms & force immediate lighting flush when player or camera actually moves
      if (playerMovedThisFrame || cameraMovedThisFrame) {
        applyVisualTransforms(
          posRef.current.x,
          posRef.current.y,
          s.zoneId,
          camPosRef.current.x,
          camPosRef.current.y,
          now
        );
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [canOccupy, applyVisualTransforms, pendingPistaExit]);

  useEffect(() => {
    const mapKeyToDir = (key: string): 'up' | 'down' | 'left' | 'right' | null => {
      if (key === 'ArrowUp' || key === 'w' || key === 'W') return 'up';
      if (key === 'ArrowDown' || key === 's' || key === 'S') return 'down';
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') return 'left';
      if (key === 'ArrowRight' || key === 'd' || key === 'D') return 'right';
      return null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && stateRef.current.showClockModal) {
        e.preventDefault();
        setShowClockModal(false);
        return;
      }
      if (document.activeElement?.tagName === 'INPUT') return;
      if (stateRef.current.isBagOpen || stateRef.current.isZoneTransitioning) return;

      const dir = mapKeyToDir(e.key);
      if (dir) {
        e.preventDefault();
        if (e.repeat) return;
        pushHeldDir(dir);
        return;
      }

      if (e.key === 'Escape' && stateRef.current.showElevatorPanel && !stateRef.current.elevatorMoving) {
        e.preventDefault();
        handleCloseElevatorPanel();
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
      clickTargetRef.current = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [interactAdjacent, pushHeldDir, releaseHeldDir, handleCloseElevatorPanel]);

  const dynamicLights = useMemo(() => {
    const lights: {
      xPct: number;
      yPct: number;
      radius: number;
      color: string;
      intensity: number;
    }[] = [];

    const gw = zone.grid[0]?.length ?? GRID_W;
    zone.grid.forEach((row, y) => {
      row.split('').forEach((ch, x) => {
        const xPct = (x + 0.5) / gw;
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

    const hourMinutes = Math.floor((((gameMinutes % 1440) + 1440) % 1440) / 60) * 60;
    zone.npcs.forEach((npc) => {
      if (!isNpcActiveAtMinutes(npc, hourMinutes)) return;
      if (npc.cryptidEncounter) {
        lights.push({
          xPct: (npc.x + 0.5) / gw,
          yPct: (npc.y + 0.5) / GRID_H,
          radius: 155,
          color: '192, 132, 252',
          intensity: 0.48
        });
      } else if (npc.spriteVariant === 'clue_note') {
        lights.push({
          xPct: (npc.x + 0.5) / gw,
          yPct: (npc.y + 0.5) / GRID_H,
          radius: 120,
          color: '251, 191, 36',
          intensity: 0.36
        });
      } else if (npc.trainerTeam && !defeatedTrainers[npc.id]) {
        lights.push({
          xPct: (npc.x + 0.5) / gw,
          yPct: (npc.y + 0.5) / GRID_H,
          radius: 95,
          color: '248, 113, 113',
          intensity: 0.25
        });
      }
    });

    return lights;
  }, [zone, zoneId, defeatedTrainers, activeCheckpoint, Math.floor((((gameMinutes % 1440) + 1440) % 1440) / 60)]);

  const useClosePanelCam = isZoomedPanelCam(zoneId);

  return (
    <div className="w-screen h-screen bg-[#070a11] flex items-center justify-center overflow-hidden">
      {/* Full-Viewport HD-2D World Stage locked to exact 1376x768 map aspect ratio so collision matches pixels on every screen */}
      <div
        className={`relative aspect-[1376/768] w-full max-w-[calc(100vh*1376/768)] max-h-screen bg-[#0a0e16] overflow-hidden select-none ${
          pendingAmbush || pigeonPhase === 'shatter' ? 'animate-intro-shake' : ''
        }`}
      >
        {/* Camera-Transformed Inner World Stage (driven exclusively via rAF + useLayoutEffect — never overwritten by React re-renders!) */}
        <div
          ref={cameraStageRef}
          className="absolute inset-y-0 left-0 origin-top-left transition-none isolate"
          style={{
            width: isWideScroll ? `${(PANEL_F4_WORLD_RATIO * 100).toFixed(4)}%` : '100%',
            willChange: useClosePanelCam || isWideScroll ? 'transform' : 'auto',
            contain: 'layout paint'
          }}
        >
        {/* Multi-plane parallax weather-reactive sky & distant Budapest skyline behind skycut outdoor backdrops */}
        {SKY_PARALLAX_ZONES.has(zoneId) && (
          <OutdoorParallaxSky
            ref={outdoorSkyRef}
            zoneId={zoneId}
            gameMinutes={gameMinutes}
            season={season}
            weatherId={weather?.id ?? 'clear'}
          />
        )}
        {/* Top-Down / Side-Scrolling HD-2D Environment Backdrop (single seamless image — pre-blended panorama for F4!) */}
        {!imgFailed && (() => {
          const backdropSrc = getOverworldBackdrop(zoneId, season, isGarage4Open, isZugkocsmaOpen);
          const isOutdoorBackdrop = !isPanelFloorZone(zoneId) && !isInteriorZone(zoneId);
          const backdropFilter = isOutdoorBackdrop
            ? getOutdoorBackdropFilter(getTimeOfDayLighting(gameMinutes, season), weather?.id)
            : undefined;
          return (
            <>
              <img
                src={backdropSrc}
                alt={zone.name}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                style={backdropFilter ? { filter: backdropFilter } : undefined}
                className={`absolute z-[1] inset-0 w-full h-full object-fill pixelated ${
                  !isOutdoorBackdrop ? 'brightness-[0.94] contrast-[1.06]' : ''
                }`}
              />
            </>
          );
        })()}

        {/* Window exterior sky & glass overlays behind characters indoors; full-scene twilight/night wash above occluders outdoors */}
        <AtmosphericLightingCanvas
          theme={zone.ambientTheme}
          zoneId={zoneId}
          gameMinutes={gameMinutes}
          season={season}
          weatherId={weather?.id ?? 'clear'}
          layer="backdrop"
          className={`absolute inset-0 w-full h-full ${
            isPanelFloorZone(zoneId) || isInteriorZone(zoneId) ? 'z-[3]' : 'z-[1095]'
          }`}
        />
        {/* True GPU-composited outdoor daylight backdrop grading (soft-light sky-to-ground + warm sunlit clarity) */}
        {!isPanelFloorZone(zoneId) && !isInteriorZone(zoneId) && (() => {
          const celestialScale = getWeatherCelestialLightScale(weather?.id);
          if (celestialScale <= 0.12) return null;
          const dTod = getTimeOfDayLighting(gameMinutes, season);
          const day = Math.max(0, Math.min(1, dTod.exteriorDayMix)) * celestialScale;
          if (day <= 0.05) return null;
          const isSummer = season === 'summer';
          const isSpring = season === 'spring';
          const isAutumn = season === 'autumn';
          const isGolden = (dTod.phaseId === 'golden' || dTod.phaseId === 'dawn') && celestialScale >= 0.5;
          const skyTopA = (day * (isSummer ? 0.56 : isSpring ? 0.44 : isAutumn ? 0.40 : 0.38)).toFixed(3);
          const skyMidA = (day * (isSummer ? 0.30 : 0.22)).toFixed(3);
          const groundA = (day * (isSummer ? 0.40 : isSpring ? 0.24 : isAutumn ? 0.32 : 0.14)).toFixed(3);
          const overlayA = (day * (isSummer ? 0.22 : isSpring ? 0.12 : isAutumn ? 0.16 : 0.07) + (isGolden ? 0.08 * celestialScale : 0)).toFixed(3);
          const sunWarm = isSummer ? '255, 240, 178' : isAutumn ? '255, 214, 140' : isSpring ? '255, 248, 218' : '232, 244, 255';
          const sunEdge = isSummer ? '255, 224, 142' : isAutumn ? '255, 176, 98' : isSpring ? '255, 238, 198' : '196, 226, 255';
          return (
            <>
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none z-[1096]"
                style={{
                  mixBlendMode: 'soft-light',
                  background: `linear-gradient(180deg, rgba(${dTod.extSkyTop.r},${dTod.extSkyTop.g},${dTod.extSkyTop.b},${skyTopA}) 0%, rgba(${dTod.extSkyBottom.r},${dTod.extSkyBottom.g},${dTod.extSkyBottom.b},${skyMidA}) 38%, rgba(${sunWarm},${groundA}) 72%, rgba(${sunEdge},${(Number(groundA) * 0.68).toFixed(3)}) 100%)`
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none z-[1096]"
                style={{
                  mixBlendMode: 'overlay',
                  backgroundColor: `rgba(${sunWarm},${overlayA})`
                }}
              />
            </>
          );
        })()}
        {/* Outdoor procedural seasons: spring petals, summer heat haze, autumn leaves, winter snow (strictly BEHIND characters!) */}
        {!isPanelFloorZone(zoneId) && !isInteriorZone(zoneId) && (
          <OutdoorSeasonCanvas
            zoneId={zoneId}
            season={season}
            gameMinutes={gameMinutes}
            className="absolute inset-0 w-full h-full z-[4]"
          />
        )}
        {/* Outdoor wet pavement, puddles & raindrop ground impact ripples (strictly BELOW characters & props!) */}
        {weather && weather.isOutdoor && (weather.id === 'raindance' || weather.id === 'primordialsea' as string) && (
          <RainGroundOverlay
            zoneId={zoneId}
            weatherId={weather.id}
            gameMinutes={gameMinutes}
            season={season}
            className="absolute inset-0 w-full h-full z-[5]"
          />
        )}
        {/* Outdoor Pokémon Gen 9 weather visual layer (rain, sandstorm, snowscape, sun glare) */}
        {weather && weather.isOutdoor && weather.id !== 'clear' && (
          <WeatherOverlay
            weather={weather.id}
            className="absolute inset-0 w-full h-full z-[1195]"
          />
        )}

        {/* 3D Back Volumetric Light Shafts, Perspective Floor Patches & Carved Cast Shadows (indoor zones only!) */}
        {(isPanelFloorZone(zoneId) || isInteriorZone(zoneId)) && (
          <AtmosphericLightingCanvas
            theme={zone.ambientTheme}
            zoneId={zoneId}
            gameMinutes={gameMinutes}
            season={season}
            playerTargetRef={playerAvatarRef}
            npcTargetsRef={npcTargetsRef}
            layer="beams_back"
            className="absolute inset-0 w-full h-full"
          />
        )}

        {/* Live Digital Nightstand Alarm Clock: visual face sits INSIDE world lighting (z-5) so GI, shadows & shafts affect it naturally! */}
        {zoneId === 'room' && (() => {
          const clockTod = getTimeOfDayLighting(gameMinutes, season);
          const seasonCfg = SEASONS[season];
          const ledGlow = Math.max(0.28, 1 - clockTod.exteriorDayMix * 0.65);
          return (
            <>
              <div
                aria-hidden="true"
                className={`absolute z-[5] pointer-events-none flex items-center justify-center rounded-[2px] border transition-transform duration-150 ${
                  showClockModal
                    ? 'border-red-400 ring-1 ring-red-400/80 scale-110'
                    : 'border-[#2a1214]/90'
                }`}
                style={{
                  left: '8.25%',
                  top: '68.85%',
                  width: '3.65%',
                  height: '2.95%',
                  transform: 'skewY(-7deg) rotate(-1deg)',
                  backgroundColor: '#120809',
                  boxShadow: showClockModal
                    ? `0 0 18px rgba(255, 56, 46, ${(0.85 * ledGlow).toFixed(2)}), inset 0 0 4px rgba(0,0,0,0.9)`
                    : `0 0 10px rgba(255, 48, 38, ${(0.42 * ledGlow).toFixed(2)}), inset 0 0 4px rgba(0,0,0,0.9)`
                }}
              >
                <span
                  aria-hidden="true"
                  className="absolute right-[3px] top-[3px] rounded-full"
                  style={{
                    width: '3px',
                    height: '3px',
                    backgroundColor: seasonCfg.accentHex,
                    boxShadow: `0 0 4px ${seasonCfg.accentHex}`
                  }}
                />
                <span
                  className="font-mono-num font-bold leading-none tracking-[0.04em] select-none flex items-center justify-center w-full h-full"
                  style={{
                    fontSize: 'clamp(6px, 0.85vw, 13px)',
                    color: '#ff3b30',
                    textShadow: `0 0 5px rgba(255, 59, 48, ${(0.95 * ledGlow).toFixed(2)}), 0 0 10px rgba(255, 40, 30, ${(0.55 * ledGlow).toFixed(2)})`
                  }}
                >
                  {formatGameClock(gameMinutes)}
                </span>
              </div>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  soundFx.playSelect();
                  setShowClockModal((v) => !v);
                }}
                title={`Idő és évszak beállítása (${seasonCfg.label})`}
                aria-label={`Ébresztőóra: ${formatGameClock(gameMinutes)}, ${seasonCfg.label} – kattints a beállításhoz`}
                aria-expanded={showClockModal}
                className="absolute z-[1300] pointer-events-auto cursor-pointer rounded-[2px] bg-transparent border border-transparent hover:border-red-400/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 transition-colors"
                style={{
                  left: '8.25%',
                  top: '68.85%',
                  width: '3.65%',
                  height: '2.95%',
                  transform: 'skewY(-7deg) rotate(-1deg)'
                }}
              />
            </>
          );
        })()}

        {/* Broken middle bedroom windowpane & Postagalamb (PC storage) */}
        {zoneId === 'room' && (
          <>
            {(pigeonEventDone ||
              pigeonPhase === 'shatter' ||
              pigeonPhase === 'landed' ||
              pigeonPhase === 'dialogue') && <BrokenWindowPaneOverlay />}

            {pigeonPhase === 'flying_in' && (
              <div
                ref={(el) => {
                  if (el) npcTargetsRef.current['__pigeon_fly__'] = el;
                  else delete npcTargetsRef.current['__pigeon_fly__'];
                }}
                aria-hidden="true"
                className="absolute pointer-events-none"
                style={{
                  left: '67.1%',
                  top: '33%',
                  transform: 'translate(-50%, -50%)',
                  animation: 'pigeon-crash-in 380ms cubic-bezier(0.22, 0.9, 0.32, 1) forwards',
                  zIndex: 20
                }}
              >
                <PigeonPixelSprite mode="flying" size={76} flipX />
              </div>
            )}

            {pigeonPhase === 'shatter' && <GlassShatterBurst />}

            {pigeonPhase === 'shatter' && (
              <div
                ref={(el) => {
                  if (el) npcTargetsRef.current['__pigeon_shatter__'] = el;
                  else delete npcTargetsRef.current['__pigeon_shatter__'];
                }}
                aria-hidden="true"
                className="absolute pointer-events-none"
                style={{
                  left: '67.1%',
                  top: '41%',
                  transform: 'translate(-50%, -50%)',
                  zIndex: 20
                }}
              >
                <PigeonPixelSprite mode="startled" size={62} />
              </div>
            )}

            {(pigeonEventDone ||
              pigeonPhase === 'landed' ||
              pigeonPhase === 'dialogue') && (
              <>
                <button
                  ref={(el) => {
                    if (el) npcTargetsRef.current['__pigeon__'] = el;
                    else delete npcTargetsRef.current['__pigeon__'];
                  }}
                  type="button"
                  disabled={pigeonCutsceneActive}
                  onPointerDown={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (pigeonCutsceneActive) return;
                    soundFx.playPigeonCoo();
                    setShowPigeonPc(true);
                  }}
                  aria-label="Postagalamb PC Raktár megnyitása"
                  title="Postagalamb PC · Csövimon Raktár"
                  className={`absolute flex items-center justify-center transition-transform ${
                    pigeonCutsceneActive
                      ? 'pointer-events-none'
                      : 'cursor-pointer hover:scale-110'
                  }`}
                  style={{
                    left: '67.1%',
                    top: '49.6%',
                    transform: 'translate(-50%, -86%)',
                    zIndex: 20
                  }}
                >
                  <PigeonPixelSprite
                    mode={
                      pigeonPhase === 'dialogue' && pigeonLineIdx <= 1
                        ? 'startled'
                        : 'perched'
                    }
                    size={68}
                  />
                </button>
              </>
            )}
          </>
        )}

        {/* Accurate Clickable Bedroom Exits: right door to Hallway & bottom-edge path to Bathroom */}
        {zoneId === 'room' && (
          <>
            {/* Right wooden hallway door (FOLYOSÓ ▶) */}
            <button
              type="button"
              onClick={() => {
                if (activeDialogue) {
                  onAdvanceDialogue();
                  return;
                }
                const fx = posRef.current.x + 0.5;
                const fy = posRef.current.y + INTERIOR_FEET_OFFSET_Y;
                if (fx >= 13.5 && fy <= 9.95) {
                  const hallPortal = zone.portals.find((p) => p.targetZone === 'panel');
                  if (hallPortal) {
                    soundFx.playDoorOpen();
                    onMovePlayer(hallPortal.targetX, hallPortal.targetY, hallPortal.targetZone);
                  }
                } else {
                  soundFx.playSelect();
                  clickTargetRef.current = { x: 14.1, y: 8.1 };
                }
              }}
              aria-label="Kilépés a 4. emeleti folyosóra"
              className="group absolute z-30 cursor-pointer flex flex-col items-center justify-end pb-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              style={{
                left: '91.0%',
                top: '21.5%',
                width: '7.5%',
                height: '62%'
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 transition-opacity duration-200 opacity-50 group-hover:opacity-100 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(270deg, rgba(251,191,36,0.28) 0%, rgba(251,191,36,0.08) 70%, transparent 100%)',
                  borderRight: '2px solid rgba(252,211,77,0.85)'
                }}
              />
              <span className="relative z-10 font-pixel text-[10px] sm:text-xs leading-none px-1.5 py-1 bg-amber-300 group-hover:bg-amber-200 text-slate-950 font-bold border border-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.85)] whitespace-nowrap transition-transform group-hover:translate-x-0.5">
                FOLYOSÓ ▶
              </span>
            </button>

            {/* Bottom-edge exit path to Bathroom (matches IntroStoryScene position!) */}
            <button
              type="button"
              onClick={() => {
                if (activeDialogue) {
                  onAdvanceDialogue();
                  return;
                }
                const fx = posRef.current.x + 0.5;
                const fy = posRef.current.y + INTERIOR_FEET_OFFSET_Y;
                if (fx >= 10.6 && fx <= 13.8 && fy >= 9.9) {
                  const bathPortal = zone.portals.find((p) => p.targetZone === 'bathroom');
                  if (bathPortal) {
                    soundFx.playDoorOpen();
                    onMovePlayer(bathPortal.targetX, bathPortal.targetY, bathPortal.targetZone);
                  }
                } else {
                  soundFx.playSelect();
                  clickTargetRef.current = { x: 12.0, y: 9.6 };
                }
              }}
              aria-label="Belépés a fürdőszobába"
              className="group absolute z-30 cursor-pointer flex flex-col items-center justify-end pb-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              style={{
                left: '78.1%',
                bottom: '0%',
                width: '15%',
                height: '9%',
                transform: 'translateX(-50%)'
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-full transition-opacity duration-200 opacity-55 group-hover:opacity-100 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(0deg, rgba(251,191,36,0.34) 0%, rgba(251,191,36,0.08) 70%, transparent 100%)',
                  borderBottom: '3px solid rgba(252,211,77,0.9)'
                }}
              />
              <span className="relative z-10 font-pixel text-[10px] sm:text-xs leading-none px-2 py-1 bg-amber-300 group-hover:bg-amber-200 text-slate-950 font-bold border border-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.85)] whitespace-nowrap transition-transform group-hover:translate-y-0.5">
                FÜRDŐ ▼
              </span>
            </button>
          </>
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
              className="group absolute z-30 overflow-hidden cursor-pointer flex items-end justify-center transition-all"
              style={{
                left: '13.52%',
                top: '36.46%',
                width: '4.51%',
                height: '17.71%',
                clipPath: 'polygon(0% 0%, 100% 7.4%, 100% 96.3%, 0% 100%)',
                filter: 'drop-shadow(0 0 12px rgba(251,191,36,0.3))',
                background:
                  'linear-gradient(155deg, rgba(255,214,135,0.16) 0%, rgba(15,23,42,0.52) 60%, rgba(30,41,59,0.76) 100%)'
              }}
            >
              <div className="w-[116%] shrink-0 aspect-square translate-y-[4%] pointer-events-none [&_canvas]:!w-full [&_canvas]:!h-full">
                <HeroMirrorPortrait
                  appearance={effectiveAppearance}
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
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <polygon
                  points="1,1 99,8.1 99,95.6 1,99"
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                  className="stroke-amber-200/55 group-hover:stroke-amber-300 stroke-[1.5] transition-colors"
                />
              </svg>
            </button>
            <span
              aria-hidden="true"
              className="absolute z-30 pointer-events-none font-pixel text-[9px] px-1.5 py-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_10px_rgba(251,191,36,0.85)]"
              style={{ left: '13.3%', top: '31.5%' }}
            >
              TÜKÖR
            </span>

            {/* Clickable Exit Doorway back to the Bedroom aligned to the real wooden frame */}
            <button
              type="button"
              onClick={() => {
                if (activeDialogue) {
                  onAdvanceDialogue();
                  return;
                }
                const fx = posRef.current.x + 0.5;
                const fy = posRef.current.y + INTERIOR_FEET_OFFSET_Y;
                if (fx >= 10.3 && fx <= 13.0 && fy <= 9.95) {
                  const roomPortal = zone.portals.find((p) => p.targetZone === 'room');
                  if (roomPortal) {
                    soundFx.playDoorOpen();
                    onMovePlayer(roomPortal.targetX, roomPortal.targetY, roomPortal.targetZone);
                  }
                } else {
                  soundFx.playSelect();
                  clickTargetRef.current = { x: 11.0, y: 7.95 };
                }
              }}
              aria-label="Kilépés a saját szobába"
              className="group absolute z-30 cursor-pointer flex flex-col items-center justify-end pb-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              style={{
                left: '69.3%',
                top: '29.2%',
                width: '9.4%',
                height: '52.6%'
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 transition-opacity duration-200 opacity-55 group-hover:opacity-100 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(251,191,36,0.04) 0%, rgba(251,191,36,0.14) 72%, rgba(251,191,36,0.34) 100%)',
                  borderBottom: '2px solid rgba(252,211,77,0.85)'
                }}
              />
              <span className="relative z-10 font-pixel text-[10px] sm:text-xs leading-none px-2 py-1 mb-1 bg-amber-300 group-hover:bg-amber-200 text-slate-950 font-bold border border-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.85)] whitespace-nowrap transition-transform group-hover:-translate-y-0.5">
                SZOBA ▲
              </span>
            </button>
          </>
        )}

        {/* Interactive 16x11 World Grid Layer (ground clicks, landmarks & portals) */}
        <div
          className="absolute inset-0 grid z-10"
          style={{ gridTemplateColumns: `repeat(${gridW}, minmax(0, 1fr))` }}
        >
          {zone.grid.map((row, y) =>
            row.split('').map((ch, x) => {
              const tile = charToTile(ch);
              const npcHere = zone.npcs.find((n) => {
                if (n.x !== x || n.y !== y) return false;
                if (!isNpcActiveAtMinutes(n, gameMinutes)) return false;
                const sh = npcShiftStates[n.id];
                return !sh || sh.phase === 'present';
              });
              const isAdjacent = Math.abs(playerX - x) + Math.abs(playerY - y) === 1;
              const isClosedLockedPortal =
                (zoneId === 'panel_garages' && tile === 'portal_east' && !isGarage4Open) ||
                (zoneId === 'panel_parking' && tile === 'portal_east' && !isTrafikOpen) ||
                (zoneId === 'panel_storage' && tile === 'portal_north' && !isZugkocsmaOpen);
              const walkable = isTileWalkable(tile) && !isClosedLockedPortal;

              return (
                <button
                  key={`${x}-${y}`}
                  type="button"
                  onClick={() => {
                    if (activeDialogue) {
                      onAdvanceDialogue();
                      return;
                    }
                    if (npcHere && !(npcHere.id === 'panel_pista' && isElevatorUnlocked)) {
                      const nx = npcHere.id === 'panel_pista' ? 17.35 : npcHere.x;
                      const ny = npcHere.id === 'panel_pista' ? 8.05 : npcHere.y;
                      const d = Math.hypot(nx - posRef.current.x, ny - posRef.current.y);
                      if (d <= 1.8) {
                        soundFx.playSelect();
                        onInteractNpc(npcHere);
                      } else {
                        clickTargetRef.current = { x: nx, y: Math.min(ny + 0.85, GRID_H - 1) };
                      }
                    } else if (zoneId === 'room' && x >= 1 && x <= 6 && y >= 5 && y <= 8) {
                      if (posRef.current.x <= 8.2) {
                        soundFx.playSelect();
                        onTriggerHealStand('room', 7, 8, HEAL_CHECKPOINT_LABELS.room);
                      } else {
                        clickTargetRef.current = { x: 7, y: 8 };
                      }
                    } else if (
                      zoneId === 'panel_trafik' &&
                      x >= 8 &&
                      x <= 10 &&
                      y >= 5 &&
                      y <= 8
                    ) {
                      const trafikos = zone.npcs.find((n) => n.id === 'trafik_shopkeeper');
                      if (trafikos && Math.hypot(posRef.current.x - 9, posRef.current.y - 8) <= 2.4) {
                        soundFx.playSelect();
                        onInteractNpc(trafikos);
                      } else {
                        clickTargetRef.current = { x: 9, y: 8 };
                      }
                    } else if (
                      zoneId === 'panel_garage4' &&
                      x >= 9 &&
                      x <= 12 &&
                      y >= 4 &&
                      y <= 9
                    ) {
                      const gyula = zone.npcs.find((n) => n.id === 'garage4_pawnkeeper');
                      if (gyula && Math.hypot(posRef.current.x - 8, posRef.current.y - 9) <= 2.6) {
                        soundFx.playSelect();
                        onInteractNpc(gyula);
                      } else {
                        clickTargetRef.current = { x: 8, y: 9 };
                      }
                    } else if (
                      zoneId === 'panel_zugkocsma' &&
                      x >= 12 &&
                      x <= 15 &&
                      y >= 3 &&
                      y <= 8
                    ) {
                      const bartender = zone.npcs.find((n) => n.id === 'pub_bartender');
                      if (bartender && posRef.current.x >= 9.4) {
                        soundFx.playSelect();
                        onInteractNpc(bartender);
                      } else {
                        clickTargetRef.current = { x: 11, y: 8 };
                      }
                    } else if (
                      zoneId === 'panel_zugkocsma' &&
                      x >= 10 &&
                      x <= 12 &&
                      y >= 5 &&
                      y <= 9
                    ) {
                      const brawler = zone.npcs.find((n) => n.id === 'pub_brawler');
                      if (brawler && posRef.current.x >= 7.5) {
                        soundFx.playSelect();
                        onInteractNpc(brawler);
                      } else {
                        clickTargetRef.current = { x: 9, y: 8 };
                      }
                    } else if (walkable) {
                      clickTargetRef.current = { x, y };
                    } else {
                      const topic = getPanelPropThought(zoneId, x, y);
                      if (topic) {
                        triggerTopicInteraction(topic);
                      }
                    }
                  }}
                  aria-label={`Mező ${x},${y}`}
                  className={`relative flex items-center justify-center p-0 transition-colors duration-150 ${
                    walkable ||
                    getPanelPropThought(zoneId, x, y) ||
                    (zoneId === 'room' && x >= 1 && x <= 6 && y >= 5 && y <= 8) ||
                    (zoneId === 'panel_trafik' && x >= 8 && x <= 10 && y >= 5 && y <= 8) ||
                    (zoneId === 'panel_garage4' && x >= 9 && x <= 12 && y >= 4 && y <= 9) ||
                    (zoneId === 'panel_zugkocsma' && x >= 10 && x <= 15 && y >= 3 && y <= 9)
                      ? 'cursor-pointer'
                      : 'cursor-default'
                  } ${isAdjacent && walkable ? 'hover:bg-amber-200/12' : ''}`}
                >
                  {/* Glowing Landmarks (bedroom bed stays clean with no floating sign) */}
                  {tile === 'heal_stand' && zoneId !== 'room' && (() => {
                    const isActiveCp =
                      activeCheckpoint.zoneId === zoneId &&
                      activeCheckpoint.x === x &&
                      activeCheckpoint.y === y;
                    const baseLabel = 'GYÓGY';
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

                  {/* Zone Portals (hide legacy static LIFT badge now replaced by animated elevator doors) */}
                  {(tile === 'portal_north' ||
                    tile === 'portal_south' ||
                    tile === 'portal_east' ||
                    tile === 'portal_west') &&
                    !(zoneId === 'panel_lift' && tile === 'portal_east') &&
                    !(zoneId === 'bathroom' && tile === 'portal_east') &&
                    !(
                      zoneId === 'room' &&
                      (tile === 'portal_east' || tile === 'portal_south' || tile === 'portal_west')
                    ) &&
                    !(zoneId === 'panel_courtyard' && y === 7 && tile === 'portal_west' && x !== 2) &&
                    !(zoneId === 'panel_garages' && tile === 'portal_east' && !isGarage4Open) &&
                    !(zoneId === 'panel_parking' && tile === 'portal_east' && !isTrafikOpen) &&
                    !(zoneId === 'panel_storage' && tile === 'portal_north' && !isZugkocsmaOpen) && (
                    <div className="flex flex-col items-center pointer-events-none">
                      {zoneId === 'panel' && tile === 'portal_west' && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          SZOBA
                        </span>
                      )}
                      {zoneId === 'panel' && tile === 'portal_east' && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          3. EM
                        </span>
                      )}
                      {zoneId === 'panel_f3' && tile === 'portal_west' && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          4. EM
                        </span>
                      )}
                      {zoneId === 'panel_f3' && tile === 'portal_east' && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          2. EM
                        </span>
                      )}
                      {zoneId === 'panel_lift' && tile === 'portal_west' && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          3. EM
                        </span>
                      )}
                      {zoneId === 'panel_lobby' && tile === 'portal_east' && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          UDVAR
                        </span>
                      )}
                      {zoneId === 'panel_courtyard' && tile === 'portal_north' && x === 12 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          KAPUALJ
                        </span>
                      )}
                      {zoneId === 'panel_courtyard' && tile === 'portal_west' && (y === 9 || (y === 7 && x === 2)) && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          TÁROLÓ
                        </span>
                      )}
                      {zoneId === 'panel_courtyard' && tile === 'portal_east' && y === 9 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          PARKOLÓ
                        </span>
                      )}
                      {zoneId === 'panel_courtyard' && tile === 'portal_south' && x === 12 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          JÁTSZÓTÉR
                        </span>
                      )}
                      {zoneId === 'panel_storage' && tile === 'portal_east' && y === 9 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          UDVAR
                        </span>
                      )}
                      {zoneId === 'panel_storage' && tile === 'portal_north' && isZugkocsmaOpen && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.85)] whitespace-nowrap">
                          ZUGKOCSMA
                        </span>
                      )}
                      {zoneId === 'panel_zugkocsma' && tile === 'portal_west' && y === 9 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)] whitespace-nowrap">
                          TÁROLÓ
                        </span>
                      )}
                      {zoneId === 'panel_parking' && tile === 'portal_west' && y === 9 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          UDVAR
                        </span>
                      )}
                      {zoneId === 'panel_parking' && tile === 'portal_north' && x === 6 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)] whitespace-nowrap">
                          GARÁZSOK
                        </span>
                      )}
                      {zoneId === 'panel_parking' && tile === 'portal_east' && x === 24 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)] whitespace-nowrap">
                          TRAFIK
                        </span>
                      )}
                      {zoneId === 'panel_garages' && tile === 'portal_south' && x === 8 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          PARKOLÓ
                        </span>
                      )}
                      {zoneId === 'panel_garages' && tile === 'portal_east' && isGarage4Open && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.85)] whitespace-nowrap">
                          ZACIS
                        </span>
                      )}
                      {zoneId === 'panel_garage4' && tile === 'portal_west' && y === 9 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)] whitespace-nowrap">
                          GARÁZSKÖZ
                        </span>
                      )}
                      {zoneId === 'panel_trafik' && tile === 'portal_west' && y === 9 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          PARKOLÓ
                        </span>
                      )}
                      {zoneId === 'panel_playground' && tile === 'portal_north' && x === 12 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          UDVAR
                        </span>
                      )}
                      {zoneId === 'panel_playground' && tile === 'portal_south' && x === 12 && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1.5 py-0.5 mb-0.5 bg-red-600/95 border border-red-200 text-white font-bold shadow-[0_0_10px_rgba(220,38,38,0.75)] whitespace-nowrap">
                          BLAHA · DEMO: ZÁRVA
                        </span>
                      )}
                      {zoneId === 'blaha' && tile === 'portal_west' && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          JÁTSZÓTÉR
                        </span>
                      )}
                      {zoneId === 'room' && tile === 'portal_east' && (
                        <span className="font-pixel text-[8px] sm:text-[9px] leading-none px-1 py-0.5 mb-0.5 bg-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.8)]">
                          FOLYOSÓ
                        </span>
                      )}
                      {zoneId === 'room' && tile === 'portal_south' && (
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
                          {(useClosePanelCam || zoneId === 'panel_f3' || zoneId === 'panel_lift' || (zoneId === 'panel_courtyard' && y === 7)) && tile === 'portal_west'
                            ? '▲'
                            : (useClosePanelCam || isWidePanel) && zoneId !== 'panel_lobby' && tile === 'portal_east'
                            ? '▼'
                            : tile === 'portal_north'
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

        {/* Y-Sorted Avoidable Randomized Edge Trash/Encounter Piles (Route 1 panel corridors + Route 2 outdoor panel district) */}
        {hasRouteTrashSpots &&
          panelSpots.map((b) => {
            const isAmbushingHere = Boolean(
              pendingAmbush && pendingAmbush.tileX === b.x && pendingAmbush.tileY === b.y
            );
            const distToHero = Math.hypot(playerX - b.x, playerY - b.y);
            const isNear = !b.isKnockedOut && distToHero < (isWidePanel ? 2.05 : 1.75);
            const isRummaging = !b.isKnockedOut && rummagingSpotId === b.id;
            const zoneScale = isWidePanel
              ? 1
              : (ZONE_CHARACTER_SCALE[zoneId].heroHeightPct / 505) *
                (zoneId === 'panel_garages' ? getDepthScale(zoneId, b.y + 0.88) : 1) *
                0.76;
            const baseSpotHeightRows =
              b.propType === 'box_stack'
                ? 3.70
                : b.propType === 'cardboard_box'
                ? 3.78
                : b.propType === 'lomtalanitas_pile'
                ? 3.45
                : b.propType === 'trash_bags'
                ? 3.22
                : 3.05;
            const baseFgHeightRows =
              b.propType === 'bottle_bag'
                ? 1.58
                : b.propType === 'cardboard_box' || b.propType === 'box_stack'
                ? 1.68
                : 1.56;
            const spotHeightRows = baseSpotHeightRows * zoneScale;
            const fgHeightRows = baseFgHeightRows * zoneScale;
            const spotSurfaceTheme = isWidePanel ? 'panel' : 'urban';
            const fgFootOffset = isWidePanel ? 1.24 : 1.08;

            return (
              <React.Fragment key={`panel-spot-${b.id}-${gameDay}`}>
                {/* Back tall pile (behind hero even when wading through its edge tile) */}
                <div
                  className={`absolute flex flex-col items-center justify-end ${
                    b.isKnockedOut ? 'pointer-events-none' : 'pointer-events-auto cursor-pointer'
                  }`}
                  style={{
                    left: `${((b.x + 0.5) / gridW) * 100}%`,
                    top: `${((b.y + 0.88 - spotHeightRows) / GRID_H) * 100}%`,
                    height: `${(spotHeightRows / GRID_H) * 100}%`,
                    transform: 'translateX(-50%)',
                    zIndex: isAmbushingHere ? rowFootZ(10) + 25 : rowFootZ(b.y) - 18
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!b.isKnockedOut) {
                      trashParticlesRef.current?.emit((b.x + 0.5) / gridW, (b.y + 0.45) / GRID_H, b.propType);
                      soundFx.playTrashRustle();
                      onInteractPanelSpot?.(b);
                    }
                  }}
                >
                  {!b.isKnockedOut && isAmbushingHere && (
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 font-pixel text-[10px] font-bold px-1.5 py-0.5 border leading-none whitespace-nowrap shadow-lg pointer-events-none bg-red-600 text-amber-100 border-amber-200 animate-ambush-bang">
                      !
                    </span>
                  )}
                  <div className="h-full flex items-end justify-center">
                    <PanelSpotSprite
                      propType={b.propType}
                      seed={b.variantSeed}
                      alert={isNear || isAmbushingHere}
                      rummaging={isRummaging}
                      cleared={b.isKnockedOut}
                      showEyes={b.outcome === 'battle'}
                      surfaceTheme={spotSurfaceTheme}
                      gameMinutes={gameMinutes}
                      season={season}
                    />
                  </div>
                </div>

                {/* Spatial foreground debris extension: covers hero's legs up to knee–waist height on the pile tile, while staying BEHIND hero walking on bypass lanes! */}
                <div
                  className="absolute pointer-events-none flex items-end justify-center"
                  style={{
                    left: `${((b.x + 0.5) / gridW) * 100}%`,
                    top: `${((b.y + fgFootOffset - fgHeightRows) / GRID_H) * 100}%`,
                    height: `${(fgHeightRows / GRID_H) * 100}%`,
                    transform: 'translateX(-50%)',
                    zIndex: rowFootZ(b.y + (isWidePanel ? 0.65 : 0.48))
                  }}
                >
                  <PanelSpotForeground
                    propType={b.propType}
                    seed={b.variantSeed}
                    rummaging={isRummaging}
                    cleared={b.isKnockedOut}
                    surfaceTheme={spotSurfaceTheme}
                    gameMinutes={gameMinutes}
                    season={season}
                  />
                </div>
              </React.Fragment>
            );
          })}
        <TrashRummageParticles ref={trashParticlesRef} />
        {zone.grid.map((row, y) =>
          row.split('').map((ch, x) => {
            if (hasRouteTrashSpots || charToTile(ch) !== 'ambush') return null;
            const isUrban = zone.ambientTheme === 'urban';
            const urbanTypes = [
              'lomtalanitas_pile',
              'box_stack',
              'trash_bags',
              'bottle_bag',
              'cardboard_box'
            ] as const;
            const seed = x * 7 + y * 13;
            const urbanProp = urbanTypes[seed % urbanTypes.length];
            const distToHero = Math.hypot(playerX - x, playerY - y);
            const isUrbanRummaging = distToHero < 0.85 && isMoving;

            if (isUrban) {
              return (
                <React.Fragment key={`prop-${x}-${y}`}>
                  <div
                    className="absolute pointer-events-none flex items-end justify-center"
                    style={{
                      left: `${((x + 0.5) / gridW) * 100}%`,
                      top: `${((y + 0.94 - 1.42) / GRID_H) * 100}%`,
                      height: `${(1.42 / GRID_H) * 100}%`,
                      transform: 'translateX(-50%)',
                      zIndex: rowFootZ(y) - 18
                    }}
                  >
                    <PanelSpotSprite
                      propType={urbanProp}
                      seed={seed}
                      alert={distToHero < 1.6}
                      rummaging={isUrbanRummaging}
                      showEyes={seed % 3 !== 0}
                      surfaceTheme="urban"
                      gameMinutes={gameMinutes}
                      season={season}
                    />
                  </div>
                  <div
                    className="absolute pointer-events-none flex items-end justify-center"
                    style={{
                      left: `${((x + 0.5) / gridW) * 100}%`,
                      top: `${((y + 1.12 - 0.72) / GRID_H) * 100}%`,
                      height: `${(0.72 / GRID_H) * 100}%`,
                      transform: 'translateX(-50%)',
                      zIndex: rowFootZ(y + 0.42)
                    }}
                  >
                    <PanelSpotForeground
                      propType={urbanProp}
                      seed={seed}
                      rummaging={isUrbanRummaging}
                      surfaceTheme="urban"
                      gameMinutes={gameMinutes}
                      season={season}
                    />
                  </div>
                </React.Fragment>
              );
            }

            return (
              <div
                key={`prop-${x}-${y}`}
                className={`absolute pointer-events-none flex items-end justify-center ${
                  useClosePanelCam ? 'pb-1' : ''
                }`}
                style={{
                  left: `${(x / gridW) * 100}%`,
                  top: `${(y / GRID_H) * 100}%`,
                  width: `${100 / gridW}%`,
                  height: `${100 / GRID_H}%`,
                  zIndex: rowFootZ(y) - 18
                }}
              >
                <EncounterPropSprite
                  theme={zone.ambientTheme}
                  variantSeed={seed}
                  size={useClosePanelCam ? 58 : 48}
                />
              </div>
            );
          })
        )}

        {/* Animated Elevator Doors, Floor LED Indicator & Wall Call Button (all 4 panel floors) */}
        {isPanelFloorId(zoneId) && (
          <ElevatorDoorOverlay
            zoneId={zoneId}
            displayedFloor={displayedElevatorFloor}
            doorsOpen={elevatorDoorsOpen}
            isUnlocked={isElevatorUnlocked}
            isMoving={elevatorMoving}
            isPlayerNear={
              Math.hypot(
                playerX - ELEVATOR_CONFIGS[zoneId].interactX,
                playerY - ELEVATOR_CONFIGS[zoneId].interactY
              ) < 1.55
            }
            onClickCallButton={handleCallElevator}
          />
        )}

        {/* Y-Sorted Animated NPCs & Cryptid Shrines Layer */}
        {zone.npcs.map((npc) => {
          const shiftState = npc.activeWindows?.length ? npcShiftStates[npc.id] : undefined;
          const isScheduledActive = isNpcActiveAtMinutes(npc, gameMinutes);
          const isShiftMoving = shiftState?.phase === 'entering' || shiftState?.phase === 'exiting';
          if (shiftState) {
            if (shiftState.phase === 'absent') return null;
          } else if (!isScheduledActive) {
            return null;
          }
          const isPista = npc.id === 'panel_pista';
          if (isPista && pistaPhase === 'done') return null;

          let leftPct = ((shiftState ? shiftState.x : npc.x) / gridW) * 100;
          let topPct = (npc.y / GRID_H) * 100;
          let widthPct = 100 / gridW;
          let opacity = 1;
          const isCartoon = isCartoonNpcId(npc.id);
          const isSeated = npc.posture === 'seated';
          let npcFacing: 'left' | 'right' = isShiftMoving && shiftState
            ? shiftState.facing
            : isSeated && npc.seatFacing
            ? npc.seatFacing
            : isCartoon
            ? getCartoonNpcNativeFacing(npc.id as CartoonNpcId)
            : playerX < npc.x
            ? 'left'
            : 'right';
          let transMs = isShiftMoving && shiftState ? shiftState.durationMs : 0;

          if (isPista) {
            widthPct = (1 / gridW) * 100;
            // Stand squarely centered over the 2nd-floor elevator doorway opening (x=17.35 -> center 17.85, y=8.05)
            leftPct = (17.35 / gridW) * 100;
            topPct = (8.05 / GRID_H) * 100;
            if (pistaPhase === 'walking_down') {
              topPct = (8.9 / GRID_H) * 100;
              transMs = 380;
            } else if (pistaPhase === 'walking_left') {
              leftPct = (1.5 / gridW) * 100;
              topPct = (8.9 / GRID_H) * 100;
              npcFacing = 'left';
              transMs = 1750;
            } else if (pistaPhase === 'walking_up') {
              leftPct = (1.5 / gridW) * 100;
              topPct = (7.45 / GRID_H) * 100;
              npcFacing = 'left';
              opacity = 0;
              transMs = 520;
            }
          }

          return (
            <div
              key={`npc-${npc.id}`}
              ref={(el) => {
                if (el) npcTargetsRef.current[npc.id] = el;
                else delete npcTargetsRef.current[npc.id];
              }}
              className="absolute pointer-events-none flex flex-col items-center justify-end pb-0.5"
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                width: `${widthPct}%`,
                height: `${100 / GRID_H}%`,
                opacity,
                transformOrigin: 'center bottom',
                transform: `scale(${getDepthScale(zoneId, npc.y + 1).toFixed(4)})`,
                transition: transMs
                  ? `left ${transMs}ms linear, top ${transMs}ms linear, opacity ${transMs}ms ease-out`
                  : undefined,
                zIndex: isPista
                  ? rowFootZ(pistaPhase === 'walking_down' || pistaPhase === 'walking_left' ? 9 : 8.2)
                  : rowFootZ(npc.y)
              }}
            >
              {isPista && pistaPhase === 'unlocking' && (
                <span className="font-pixel text-[9px] text-emerald-100 bg-slate-950/95 border border-emerald-400 px-1.5 py-0.5 mb-0.5 shadow-lg whitespace-nowrap">
                  Kinyitom a liftet!
                </span>
              )}
              {npc.spriteVariant === 'clue_note' && (
                <span
                  className={`font-pixel text-[10px] border px-1 mb-0.5 whitespace-nowrap ${
                    npc.id === 'storage_locked_gate'
                      ? 'text-amber-100 bg-red-950/95 border-red-300 shadow-[0_0_10px_rgba(248,113,113,0.75)]'
                      : 'text-amber-950 bg-amber-300/95 border-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.85)]'
                  }`}
                >
                  {npc.id === 'storage_locked_gate' ? 'ZÁRVA' : 'NYOM ?'}
                </span>
              )}
              {!isShiftMoving && npc.cryptidEncounter && !caughtCryptidShrines[npc.id] && (
                <span className="font-pixel text-[10px] text-amber-200 bg-purple-950/95 border border-purple-300 px-1 mb-0.5 shadow-[0_0_10px_rgba(192,132,252,0.85)] whitespace-nowrap">
                  KRIPTID
                </span>
              )}
              {!isShiftMoving &&
                npc.trainerTeam &&
                !defeatedTrainers[npc.id] &&
                (npc.id !== 'pub_tattoo' &&
                npc.id !== 'trafik_shopkeeper' &&
                npc.id !== 'garage4_pawnkeeper' &&
                npc.id !== 'playground_k_courier'
                  ? true
                  : getNpcQuestMarker(npc.id, evaluatedQuests) === 'battle') && (
                  <span className="font-pixel text-[10px] text-white bg-red-700/95 border border-red-300 px-1 mb-0.5 shadow-[0_0_10px_rgba(248,113,113,0.75)] whitespace-nowrap">
                    !
                  </span>
                )}
              {!isShiftMoving && npc.opensShop && (
                <span className="font-pixel text-[10px] text-emerald-100 bg-emerald-950/95 border border-emerald-300 px-1 mb-0.5 shadow-[0_0_10px_rgba(52,211,153,0.75)] whitespace-nowrap">
                  BOLT
                </span>
              )}
              {!isShiftMoving && npc.opensPawnShop && (
                <span className="font-pixel text-[10px] text-amber-100 bg-amber-950/95 border border-amber-300 px-1 mb-0.5 shadow-[0_0_10px_rgba(251,191,36,0.8)] whitespace-nowrap">
                  ZACIS
                </span>
              )}
              {!isShiftMoving &&
                npc.spriteVariant !== 'clue_note' &&
                !npc.cryptidEncounter &&
                !(
                  npc.trainerTeam &&
                  !defeatedTrainers[npc.id] &&
                  (npc.id !== 'pub_tattoo' &&
                  npc.id !== 'trafik_shopkeeper' &&
                  npc.id !== 'garage4_pawnkeeper' &&
                  npc.id !== 'playground_k_courier'
                    ? true
                    : getNpcQuestMarker(npc.id, evaluatedQuests) === 'battle')
                ) &&
                getNpcQuestMarker(npc.id, evaluatedQuests) === 'clue' && (
                  <span className="font-pixel text-[9px] text-amber-950 bg-amber-300/95 border border-amber-100 px-1.5 mb-0.5 shadow-[0_0_10px_rgba(251,191,36,0.85)] whitespace-nowrap animate-pulse">
                    NYOM ?
                  </span>
                )}
              {(() => {
                const isHumanoidNpc =
                  !isCartoonNpcId(npc.id) &&
                  (npc.spriteVariant === 'prof' ||
                    npc.spriteVariant === 'inspector' ||
                    npc.spriteVariant === 'shopkeeper' ||
                    npc.spriteVariant === 'villager');
                const npcDir = isHumanoidNpc
                  ? isShiftMoving
                    ? npcFacing === 'right'
                      ? ('east' as const)
                      : ('west' as const)
                    : npc.id === 'trafik_shopkeeper' ||
                      (Math.abs(playerX - npc.x) < 1.35 && playerY > npc.y)
                    ? ('south' as const)
                    : undefined
                  : undefined;
                const useZoneShadowless =
                  useClosePanelCam ||
                  isWidePanel ||
                  isPanelExteriorZone(zoneId) ||
                  zoneId === 'panel_garages' ||
                  zoneId === 'panel_garage4' ||
                  zoneId === 'panel_trafik' ||
                  zoneId === 'panel_zugkocsma';
                const seatScale = npc.seatScale ?? 1;
                return (
                  <div
                    className="pointer-events-none flex items-end justify-center shrink-0"
                    style={{
                      height: `${getNpcHeightPct(zoneId, npc) * seatScale}%`
                    }}
                  >
                    <HdNpcSprite
                      variant={npc.spriteVariant}
                      npcId={npc.id}
                      facing={npcFacing}
                      dir={npcDir}
                      isMoving={isSeated ? false : isShiftMoving}
                      posture={npc.posture}
                      fullHeight
                      disableDropShadow={useZoneShadowless}
                      npcTileX={isPista ? 17.85 : npc.x}
                      npcTileY={npc.y}
                      playerPosRef={posRef}
                      trackPlayer={
                        !isShiftMoving &&
                        !(isPista && (pistaPhase === 'walking_left' || pistaPhase === 'walking_up'))
                      }
                      rimTheme={zone.ambientTheme}
                      gameMinutes={gameMinutes}
                      season={season}
                    />
                  </div>
                );
              })()}
            </div>
          );
        })}

        {/* Smoothly Animated Free-Movement Player Avatar Layer — driven exclusively via rAF + useLayoutEffect */}
        <div
          ref={playerAvatarRef}
          className="absolute pointer-events-none transition-none"
          style={{
            width: `${100 / gridW}%`,
            height: `${100 / GRID_H}%`
          }}
        >
          <div
            ref={playerScaleRef}
            className="w-full h-full flex items-end justify-center relative pb-0.5 origin-bottom transition-none"
          >
            <div
              className="pointer-events-none flex items-end justify-center shrink-0"
              style={{
                height: `${ZONE_CHARACTER_SCALE[zoneId].heroHeightPct}%`,
                transform:
                  beggarAnim?.phase === 'befriend_dap'
                    ? `translateX(${beggarAnim.heroOnLeft ? '10%' : '-10%'}) translateY(-3%)`
                    : undefined,
                transition:
                  beggarAnim?.phase === 'befriend_dap'
                    ? 'transform 160ms cubic-bezier(0.22, 1.4, 0.36, 1)'
                    : 'transform 180ms ease-out'
              }}
            >
              <HeroCustomSprite
                appearance={effectiveAppearance}
                facing={facing}
                dir8={dir8}
                isMoving={isMoving}
                fullHeight
                disableDropShadow={
                  isInteriorZone(zoneId) ||
                  isPanelExteriorZone(zoneId) ||
                  zoneId === 'panel_garages' ||
                  isWidePanel ||
                  useClosePanelCam
                }
                rimTheme={zone.ambientTheme}
                gameMinutes={gameMinutes}
                season={season}
                heldBags={heldBags}
              />
            </div>
          </div>
        </div>

        {/* Live Remote Online Players in the same zone */}
        {remotePlayers.map((rp) => {
          const leftPct = (rp.x / gridW) * 100;
          const topPct = (rp.y / GRID_H) * 100;
          return (
            <button
              key={rp.userId}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChallengeRemotePlayer?.(rp.userId);
              }}
              title={`${rp.username} (Elo ${rp.rating}) — kattints a párbajhoz`}
              className="absolute cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-none"
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                width: `${100 / gridW}%`,
                height: `${100 / GRID_H}%`,
                zIndex: Math.max(10, Math.round(rp.y * 10) + 15),
                transition: 'left 110ms linear, top 110ms linear'
              }}
            >
              <div className="w-full h-full flex items-end justify-center relative pb-0.5 origin-bottom">
                <div
                  className="pointer-events-none flex flex-col items-center justify-end shrink-0"
                  style={{ height: `${ZONE_CHARACTER_SCALE[zoneId].heroHeightPct}%` }}
                >
                  <div
                    className="mb-1 px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap border border-[#11151b] flex items-center gap-1"
                    style={{
                      backgroundColor: rp.inBattle ? '#b53e32' : '#f2e8cf',
                      color: rp.inBattle ? '#f5ecd6' : '#141920',
                      boxShadow: '2px 2px 0 #11151b'
                    }}
                  >
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    <span>{rp.username}</span>
                    {rp.inBattle && <span>⚔</span>}
                  </div>
                  <div className="h-full flex items-end justify-center">
                    <HeroCustomSprite
                      appearance={rp.appearance}
                      facing={rp.facing}
                      dir8={rp.dir8}
                      isMoving={rp.isMoving}
                      fullHeight
                      disableDropShadow={
                        isInteriorZone(zoneId) ||
                        isPanelExteriorZone(zoneId) ||
                        zoneId === 'panel_garages' ||
                        isWidePanel ||
                        useClosePanelCam
                      }
                      rimTheme={zone.ambientTheme}
                      gameMinutes={gameMinutes}
                      season={season}
                    />
                  </div>
                </div>
              </div>
            </button>
          );
        })}

        {/* Live Nemzeti Dohánybolt facade signage: opening-hours window sticker, door flip sign, and glowing NYITVA/EBÉDSZÜNET/ZÁRVA neon */}
        {zoneId === 'panel_parking' && (() => {
          const trafikStatus = getTrafikOpenStatus(gameMinutes);
          const isOpen = trafikStatus === 'open';
          const isLunch = trafikStatus === 'lunch';
          const doorLabel = isOpen ? 'NYITVA' : isLunch ? 'EBÉD' : 'ZÁRVA';
          const neonLabel = isOpen ? 'NYITVA' : isLunch ? 'EBÉDSZÜNET' : 'ZÁRVA';
          const neonHex = isOpen ? '#6ee7b7' : isLunch ? '#fcd34d' : '#f87171';
          const neonBg = isOpen ? '#0b1f17' : isLunch ? '#261708' : '#240b0b';
          const neonGlow = isOpen
            ? 'rgba(52,211,153,0.92)'
            : isLunch
            ? 'rgba(251,191,36,0.92)'
            : 'rgba(248,113,113,0.92)';
          return (
            <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 120 }}>
              {/* Left 18+ window: crisp white-on-dark printed opening-hours vinyl decal */}
              <svg
                viewBox="0 0 110 74"
                preserveAspectRatio="xMidYMid meet"
                className="absolute drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]"
                style={{
                  left: '83.52%',
                  top: '61.2%',
                  width: '4.28%',
                  height: '8.3%'
                }}
              >
                <rect x="2" y="2" width="106" height="70" rx="3" fill="rgba(22,29,34,0.90)" stroke="rgba(235,240,245,0.78)" strokeWidth="2.5" />
                <text x="55" y="17" textAnchor="middle" fill="#fcd34d" fontSize="11.5" fontWeight="800" fontFamily="monospace" letterSpacing="0.4">
                  NYITVATARTÁS
                </text>
                <line x1="12" y1="22" x2="98" y2="22" stroke="rgba(252,211,77,0.45)" strokeWidth="1.2" />
                <text x="55" y="38" textAnchor="middle" fill="#f8fafc" fontSize="13.5" fontWeight="700" fontFamily="monospace">
                  06:00–12:00
                </text>
                <text x="55" y="53" textAnchor="middle" fill="#f8fafc" fontSize="13.5" fontWeight="700" fontFamily="monospace">
                  13:00–19:00
                </text>
                <text x="55" y="66" textAnchor="middle" fill="#fdba74" fontSize="10.2" fontWeight="700" fontFamily="monospace">
                  EBÉD: 12:00–13:00
                </text>
              </svg>

              {/* Glass door hanging flip placard */}
              <svg
                viewBox="0 0 64 36"
                preserveAspectRatio="xMidYMid meet"
                className="absolute drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]"
                style={{
                  left: '91.15%',
                  top: '58.6%',
                  width: '1.78%',
                  height: '3.2%'
                }}
              >
                <polyline points="20,7 32,1 44,7" fill="none" stroke="rgba(226,232,240,0.85)" strokeWidth="1.8" />
                <rect
                  x="2"
                  y="7"
                  width="60"
                  height="27"
                  rx="2.5"
                  fill={isOpen ? '#047857' : isLunch ? '#f59e0b' : '#b91c1c'}
                  stroke={isOpen ? '#a7f3d0' : isLunch ? '#fef3c7' : '#fecaca'}
                  strokeWidth="2.2"
                />
                <text
                  x="32"
                  y="25.5"
                  textAnchor="middle"
                  fill={isLunch ? '#0f172a' : '#ffffff'}
                  fontSize="13"
                  fontWeight="800"
                  fontFamily="monospace"
                >
                  {doorLabel}
                </text>
              </svg>

              {/* Right window glowing neon sign covering baked typo */}
              <svg
                viewBox="0 0 112 42"
                preserveAspectRatio="xMidYMid meet"
                className="absolute"
                style={{
                  left: '94.38%',
                  top: '57.3%',
                  width: '2.68%',
                  height: '4.1%',
                  filter: `drop-shadow(0 0 6px ${neonGlow})`
                }}
              >
                <rect
                  x="2.5"
                  y="2.5"
                  width="107"
                  height="37"
                  rx="4"
                  fill={neonBg}
                  stroke={neonHex}
                  strokeWidth="3.2"
                />
                <text
                  x="56"
                  y="27"
                  textAnchor="middle"
                  fill={neonHex}
                  fontSize={isLunch ? '15.5' : '21'}
                  fontWeight="800"
                  fontFamily="monospace"
                  letterSpacing={isLunch ? '0.2' : '1.4'}
                >
                  {neonLabel}
                </text>
              </svg>
            </div>
          );
        })()}

        {/* Authentic 2.5D REpont kiosk seated in the curb gap between stacked tires and Nemzeti Dohánybolt */}
        {zoneId === 'panel_parking' && (
          <div
            className="absolute"
            style={{
              left: '76.1%',
              top: '47.5%',
              width: '5.3%',
              height: '27.0%',
              zIndex: 550
            }}
          >
            <RepontKioskSprite
              onClick={() => {
                soundFx.playSelect();
                onUseRepont();
              }}
              bagCount={repontBagCount}
              isNearPlayer={playerX >= 19.3 && playerX <= 22.8 && playerY <= 9.6}
              gameMinutes={gameMinutes}
              season={season}
            />
          </div>
        )}

        {/* 2.5D Foreground Occluder Cutouts (cropped tightly to each object's bounding box so GPU filters cover minimal area) */}
        {!imgFailed &&
          (() => {
            const isOutdoor = !isPanelFloorZone(zoneId) && !isInteriorZone(zoneId);
            const refW = isPanelExteriorZone(zoneId) ? 2307 : MAP_REF_W;
            const occFilter = isOutdoor ? SEASONS[season].outdoorCssFilter : undefined;
            const bgUrl = `url(${getOverworldBackdrop(zoneId, season, isGarage4Open, isZugkocsmaOpen)})`;
            return WORLD_OCCLUDERS[zoneId].map((occ) => {
              const occZ = Math.round(occ.footY);
              const crop = getCroppedOccluderStyle(occ.points, refW);
              return (
                <React.Fragment key={occ.id}>
                  <div
                    aria-hidden="true"
                    className="absolute pointer-events-none pixelated brightness-[0.94] contrast-[1.06]"
                    style={{
                      left: crop.left,
                      top: crop.top,
                      width: crop.width,
                      height: crop.height,
                      backgroundImage: bgUrl,
                      backgroundSize: crop.backgroundSize,
                      backgroundPosition: crop.backgroundPosition,
                      backgroundRepeat: 'no-repeat',
                      clipPath: crop.clipPath,
                      opacity: occ.opacity ?? 1,
                      filter: occFilter,
                      zIndex: occZ
                    }}
                  />
                  {isOutdoor && (
                    <OccluderSeasonLayer
                      zoneId={zoneId}
                      occluderId={occ.id}
                      season={season}
                      gameMinutes={gameMinutes}
                      zIndex={occZ}
                    />
                  )}
                </React.Fragment>
              );
            });
          })()}

        {/* Active Time-of-Day + Season Prop Encounters */}
        {activeWorldEncounters.map((enc) => {
          const leftPct = ((enc.x + 0.5) / gridW) * 100;
          const topPct = ((enc.y + 0.35) / GRID_H) * 100;
          const colorCls =
            enc.accent === 'violet'
              ? 'bg-violet-600/92 border-violet-200 text-violet-50 shadow-[0_0_14px_rgba(167,139,250,0.85)]'
              : enc.accent === 'sky'
              ? 'bg-sky-600/92 border-sky-200 text-sky-50 shadow-[0_0_12px_rgba(56,189,248,0.75)]'
              : enc.accent === 'emerald'
              ? 'bg-emerald-600/92 border-emerald-200 text-emerald-50 shadow-[0_0_12px_rgba(52,211,153,0.75)]'
              : 'bg-amber-500/92 border-amber-100 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.8)]';
          const dotCls =
            enc.accent === 'violet'
              ? 'bg-violet-300'
              : enc.accent === 'sky'
              ? 'bg-sky-300'
              : enc.accent === 'emerald'
              ? 'bg-emerald-300'
              : 'bg-amber-300';
          return (
            <button
              key={enc.key}
              type="button"
              title={`${enc.propTitle} — ${enc.propHint}`}
              onClick={(e) => {
                e.stopPropagation();
                handleTriggerWorldEncounter(enc);
              }}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                zIndex: Math.round((enc.y + 0.9) * CELL_REF_H) + 5
              }}
              className="group absolute -translate-x-1/2 -translate-y-full flex flex-col items-center cursor-pointer animate-prop-shake focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <span
                className={`font-pixel text-[9px] sm:text-[10px] leading-none px-1.5 py-0.5 border font-bold whitespace-nowrap transition-transform group-hover:scale-110 ${colorCls}`}
              >
                {enc.cueLabel}
              </span>
              <span className={`w-2 h-2 rotate-45 -mt-1 border-r border-b border-slate-950/50 ${dotCls}`} />
              <span className="mt-0.5 w-3 h-1 rounded-full bg-black/45 blur-[1px]" />
            </button>
          );
        })}

        {/* Player-dropped ground trash piles — 5 distinct visual sizes driven by occupied Tetris grid cells, capped at knee height */}
        {droppedPiles
          .filter((pile) => pile.zoneId === zoneId && pile.items.length > 0)
          .map((pile) => {
            const cells = getLootGridCells(pile.items);
            const tier = getTrashPileTier(cells);
            const depthScale = getDepthScale(zoneId, pile.y + 0.96);
            const heroRows = (ZONE_CHARACTER_SCALE[zoneId].heroHeightPct / 100) * depthScale;
            const pileHeightRows = heroRows * getTrashPileHeightRatio(tier);
            const distToHero = Math.hypot(playerX - pile.x, playerY - pile.y);
            const isNear = distToHero < 1.55;
            const flipX = (pile.id.charCodeAt(pile.id.length - 1) || 0) % 2 === 1;
            return (
              <button
                key={`dropped-pile-${pile.id}`}
                type="button"
                title={`Szemétkupac (${pile.items.length} db · ${cells} rács) — Kattints az átnézéshez!`}
                onClick={(e) => {
                  e.stopPropagation();
                  soundFx.playTrashRustle();
                  onOpenDroppedPile?.(pile);
                }}
                style={{
                  left: `${((pile.x + 0.5) / gridW) * 100}%`,
                  top: `${((pile.y + 0.96 - pileHeightRows) / GRID_H) * 100}%`,
                  height: `${(pileHeightRows / GRID_H) * 100}%`,
                  transform: 'translateX(-50%)',
                  zIndex: rowFootZ(pile.y + 0.96)
                }}
                className="group absolute flex flex-col items-center justify-end cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <span
                  className={`absolute -top-6 left-1/2 -translate-x-1/2 font-pixel text-[9px] leading-none px-1.5 py-0.5 border font-bold whitespace-nowrap pointer-events-none transition-opacity duration-150 bg-[#14171c]/92 border-amber-400/70 text-amber-200 shadow-md ${
                    isNear ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {pile.items.length} db · {cells} rács
                </span>
                <GroundTrashPileSprite
                  tier={tier}
                  variantSeed={pile.id}
                  flipX={flipX}
                  highlighted={isNear}
                  surfaceTheme={zone.ambientTheme}
                  gameMinutes={gameMinutes}
                  season={season}
                />
              </button>
            );
          })}

        {/* Foreground pointed-picket iron fence tops framing bottom of panel_courtyard (central gate open to playground) */}
        {zoneId === 'panel_courtyard' && (
          <CourtyardSouthFence ref={courtyardFenceRef} season={season} />
        )}

        {/* Foreground off-screen streetlamp shafts with parallax & night sidewalk pools in panel_parking */}
        {zoneId === 'panel_parking' && (
          <ParkingForegroundLamps
            ref={parkingLampsRef}
            gameMinutes={gameMinutes}
            season={season}
            weatherId={weather?.id ?? 'clear'}
            playerTargetRef={playerAvatarRef}
          />
        )}

        {/* Roaming NPCs: day-heavy litterers drop unexamined random loot; night-heavy scavengers clean up piles */}
        <AmbientVignetteLayer
          zoneId={zoneId}
          gridW={gridW}
          timeBucket={timeBucket}
          season={season}
          eventId={effectiveDailyEvent.id}
          droppedPiles={droppedPiles}
          isWalkablePoint={isWalkableNpcPoint}
          onNpcDropLoot={(x, y, entries) => onNpcDropLoot?.(x, y, entries)}
          onNpcScavengePile={(pileId, maxItems) => (onNpcScavengePile ? onNpcScavengePile(pileId, maxItems) : 0)}
          paused={Boolean(activeDialogue || pendingAmbush || activeMicroEvent || showClockModal || isBagOpen || showPigeonPc)}
          staticNpcAppearances={staticNpcAppearances}
        />

        {/* Subtle twinkling golden pixel glints hinting at unclaimed hidden outdoor/interior secrets */}
        {SECRET_SPOT_COORDS.filter((sp) => {
          if (sp.zoneId !== zoneId) return false;
          if (sp.topic === 'garagesOpen4' && !isGarage4Open) return false;
          const rew = PANEL_SECRET_REWARDS[sp.topic];
          return Boolean(rew && !claimedGifts[rew.flagId]);
        }).map((sp) => (
          <button
            key={`secret-${sp.topic}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (activeDialogue) {
                onAdvanceDialogue();
                return;
              }
              triggerTopicInteraction(sp.topic);
            }}
            aria-label="Titkos csillogás"
            className="absolute flex items-center justify-center cursor-pointer group focus:outline-none"
            style={{
              left: `${((sp.x + 0.5) / gridW) * 100}%`,
              top: `${((sp.y + 0.5) / GRID_H) * 100}%`,
              width: '26px',
              height: '26px',
              transform: `translate(calc(-50% + ${sp.offsetX ?? 0}px), calc(-50% + ${sp.offsetY ?? 0}px))`,
              zIndex: 1090
            }}
          >
            <span className="relative flex items-center justify-center w-3 h-3 animate-pulse">
              <span className="w-2.5 h-0.5 bg-amber-200/90 shadow-[0_0_8px_rgba(253,224,71,0.95)] group-hover:scale-125 transition-transform" />
              <span className="w-0.5 h-2.5 bg-amber-100/95 absolute shadow-[0_0_8px_rgba(253,224,71,0.95)] group-hover:scale-125 transition-transform" />
              <span className="w-1 h-1 bg-white absolute" />
            </span>
          </button>
        ))}

        {/* Uniform ambient vignette applied above background, entities & occluders for seamless blending */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-transparent to-slate-950/45 pointer-events-none"
          style={{ zIndex: 1100 }}
        />

        {/* Dynamic rising smoke & lit ember above Zacis Gyula's overflowing desk ashtray */}
        {zoneId === 'panel_garage4' && <AshtraySmokeCanvas />}

        {/* Dynamic Lamps, Soft Cast Floor Shadows & Edge Vignette */}
        <AtmosphericLightingCanvas
          theme={zone.ambientTheme}
          zoneId={zoneId}
          gameMinutes={gameMinutes}
          season={season}
          weatherId={weather?.id ?? 'clear'}
          playerTargetRef={playerAvatarRef}
          npcTargetsRef={npcTargetsRef}
          dynamicLights={dynamicLights}
          layer="foreground"
          className="absolute inset-0 w-full h-full z-[1200]"
        />

        {/* Dedicated Screen-Blended Luminous Volumetric Window Shafts (indoor zones only!) */}
        {(isPanelFloorZone(zoneId) || isInteriorZone(zoneId)) && (
          <AtmosphericLightingCanvas
            theme={zone.ambientTheme}
            zoneId={zoneId}
            gameMinutes={gameMinutes}
            season={season}
            playerTargetRef={playerAvatarRef}
            npcTargetsRef={npcTargetsRef}
            layer="beams"
            className="absolute inset-0 w-full h-full"
          />
        )}

        {/* Full-Scene Global Illumination: chromatic color grade + sky/window bounce across walls, exterior street, clock, props, NPCs & player! */}
        <AtmosphericLightingCanvas
          theme={zone.ambientTheme}
          zoneId={zoneId}
          gameMinutes={gameMinutes}
          season={season}
          weatherId={weather?.id ?? 'clear'}
          layer="gi_color"
          className="absolute inset-0 w-full h-full"
        />
        <AtmosphericLightingCanvas
          theme={zone.ambientTheme}
          zoneId={zoneId}
          gameMinutes={gameMinutes}
          season={season}
          weatherId={weather?.id ?? 'clear'}
          layer="gi_bounce"
          className="absolute inset-0 w-full h-full"
        />
        </div>

        {/* Viewport-anchored huge off-screen circular sun shining into the outdoor scene (true 1:1 circles, never stretched ovals or polygon rays) */}
        {!isPanelFloorZone(zoneId) && !isInteriorZone(zoneId) && (() => {
          const celestialScale = getWeatherCelestialLightScale(weather?.id);
          if (celestialScale <= 0.12) return null;
          const sTod = getTimeOfDayLighting(gameMinutes, season);
          const day = Math.max(0, Math.min(1, sTod.exteriorDayMix)) * celestialScale;
          if (day <= 0.04) return null;
          const isSummer = season === 'summer';
          const isSpring = season === 'spring';
          const isAutumn = season === 'autumn';
          const isGolden = (sTod.phaseId === 'golden' || sTod.phaseId === 'dawn') && celestialScale >= 0.5;
          // Sweep from beyond left/right edges across the upper sky, staying clearly outside the top edge
          const sunX = 50 + (sTod.bodyAzimuthX - 0.5) * 145;
          const sunY = -4 - sTod.bodyElevation * 34;
          const seasonPower = isSummer ? 1.15 : isSpring ? 0.92 : isAutumn ? 0.88 : 0.65;
          const coreColor = isSummer ? '255, 252, 230' : isAutumn ? '255, 236, 186' : isSpring ? '255, 253, 240' : '244, 250, 255';
          const warmColor = isSummer ? '255, 232, 152' : isAutumn ? '255, 198, 114' : isSpring ? '255, 242, 198' : '216, 236, 255';
          const outerColor = isSummer ? '255, 206, 108' : isAutumn ? '255, 162, 82' : isSpring ? '255, 228, 168' : '184, 218, 255';
          const coronaAlpha = Math.min(0.82, day * (0.58 * seasonPower + (isGolden ? 0.14 : 0)));
          const washAlpha = Math.min(0.56, day * (0.38 * seasonPower + (isGolden ? 0.08 : 0)));
          const rimAlpha = Math.min(0.92, day * (0.68 * seasonPower + (isGolden ? 0.12 : 0)));
          return (
            <>
              {/* Huge outer atmospheric sunlight circle (soft-light warmth & crisp directional contrast) */}
              <div
                aria-hidden="true"
                className="pointer-events-none z-[19]"
                style={{
                  position: 'absolute',
                  left: `${sunX}%`,
                  top: `${sunY}%`,
                  width: '195%',
                  aspectRatio: '1 / 1',
                  borderRadius: '9999px',
                  transform: 'translate(-50%, -50%)',
                  mixBlendMode: 'soft-light',
                  background: `radial-gradient(circle closest-side, rgba(${coreColor}, ${coronaAlpha.toFixed(3)}) 0%, rgba(${warmColor}, ${(coronaAlpha * 0.72).toFixed(3)}) 38%, rgba(${outerColor}, ${(coronaAlpha * 0.34).toFixed(3)}) 68%, rgba(${outerColor}, 0) 100%)`
                }}
              />
              {/* Giant radiating sun sphere (screen blend illuminating sky, roofs, trees, cars & street) */}
              <div
                aria-hidden="true"
                className="pointer-events-none z-[20]"
                style={{
                  position: 'absolute',
                  left: `${sunX}%`,
                  top: `${sunY}%`,
                  width: '155%',
                  aspectRatio: '1 / 1',
                  borderRadius: '9999px',
                  transform: 'translate(-50%, -50%)',
                  mixBlendMode: 'screen',
                  background: `radial-gradient(circle closest-side, rgba(${coreColor}, ${washAlpha.toFixed(3)}) 0%, rgba(${warmColor}, ${(washAlpha * 0.52).toFixed(3)}) 30%, rgba(${outerColor}, ${(washAlpha * 0.20).toFixed(3)}) 58%, rgba(${outerColor}, 0) 92%)`
                }}
              />
              {/* Blazing off-screen solar corona rim peeking across the upper/side frame edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none z-[20]"
                style={{
                  position: 'absolute',
                  left: `${sunX}%`,
                  top: `${sunY}%`,
                  width: '82%',
                  aspectRatio: '1 / 1',
                  borderRadius: '9999px',
                  transform: 'translate(-50%, -50%)',
                  mixBlendMode: 'screen',
                  background: `radial-gradient(circle closest-side, rgba(255, 255, 246, ${rimAlpha.toFixed(3)}) 0%, rgba(${coreColor}, ${(rimAlpha * 0.78).toFixed(3)}) 38%, rgba(${warmColor}, ${(rimAlpha * 0.34).toFixed(3)}) 64%, rgba(${outerColor}, 0) 100%)`
                }}
              />
            </>
          );
        })()}

        {/* Interactive Aggressive Begging Confrontation Overlay */}
        {pendingAmbush && (() => {
          const isItemDemand = Boolean(pendingAmbush.demandItemId);
          const canPrimary = isItemDemand
            ? pendingAmbush.ownedItemCount > 0
            : pendingAmbush.currentForint >= (pendingAmbush.demandForint || 0);
          const showFallback = Boolean(
            isItemDemand && pendingAmbush.fallbackForint
          );
          const canFallback = Boolean(
            showFallback && pendingAmbush.currentForint >= (pendingAmbush.fallbackForint || 0)
          );

          return (
            <>
              <div
                aria-hidden="true"
                className="absolute inset-0 z-[1550] pointer-events-none animate-ambush-flash"
                style={{
                  background:
                    'radial-gradient(circle at center, rgba(0,0,0,0) 40%, rgba(185,28,28,0.58) 100%)'
                }}
              />
              <div
                role="dialog"
                aria-label="Kéregető konfrontáció"
                className="absolute top-4 sm:top-6 left-1/2 -translate-x-1/2 z-[1650] pointer-events-auto w-[min(94vw,580px)] bg-slate-950/96 border-2 border-red-500 px-4 py-3.5 shadow-[0_14px_45px_rgba(0,0,0,0.9),0_0_28px_rgba(239,68,68,0.45)] animate-thought-pop"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-pixel text-[11px] uppercase tracking-wider text-red-400">
                    Erőszakos kéregető · Követelés
                  </span>
                  <span className="font-mono-num text-[11px] text-amber-200 bg-slate-900 border border-slate-700 px-2 py-0.5">
                    {pendingAmbush.currentForint} Ft
                  </span>
                </div>
                <p className="font-pixel text-base sm:text-lg text-amber-100 leading-snug">
                  {pendingAmbush.quote}
                </p>
                <p className="text-xs text-rose-200/90 mt-1 mb-3">
                  {pendingAmbush.eventText} Mit teszel?
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!canPrimary}
                    onClick={() => onAmbushGive?.('primary')}
                    className={`flex-1 min-w-[155px] px-3 py-2 font-pixel text-xs sm:text-sm border transition-colors cursor-pointer ${
                      canPrimary
                        ? 'bg-emerald-700/90 hover:bg-emerald-600 text-emerald-50 border-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                        : 'bg-slate-900/80 text-slate-500 border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    [1] Adok: {pendingAmbush.demandLabel}
                    {isItemDemand && (
                      <span className="block font-sans text-[10px] opacity-85">
                        {canPrimary
                          ? `Nálad: ${pendingAmbush.ownedItemCount} db`
                          : 'Nincs nálad (0 db)'}
                      </span>
                    )}
                  </button>

                  {showFallback && (
                    <button
                      type="button"
                      disabled={!canFallback}
                      onClick={() => onAmbushGive?.('fallback')}
                      className={`px-3 py-2 font-pixel text-xs sm:text-sm border transition-colors cursor-pointer ${
                        canFallback
                          ? 'bg-amber-700/90 hover:bg-amber-600 text-amber-50 border-amber-300'
                          : 'bg-slate-900/80 text-slate-500 border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      [2] {pendingAmbush.fallbackForint} Ft
                      <span className="block font-sans text-[10px] opacity-85">
                        Helyette apró
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onAmbushFight?.()}
                    className="flex-1 min-w-[140px] px-3 py-2 font-pixel text-xs sm:text-sm bg-red-700 hover:bg-red-600 active:bg-red-500 text-white border border-red-300 shadow-[0_0_14px_rgba(239,68,68,0.45)] transition-colors cursor-pointer"
                  >
                    [Enter] Nem adok!
                    <span className="block font-sans text-[10px] text-red-100/90">
                      HARC!
                    </span>
                  </button>
                </div>
              </div>
            </>
          );
        })()}

        {/* Quick Non-Combat Passerby Micro-Event Modal */}
        {activeMicroEvent && (
          <div className="fixed inset-0 z-[1700] bg-black/75 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-slate-950/96 border-2 border-emerald-400/80 shadow-2xl p-4 text-left animate-thought-pop">
              <div className="font-pixel text-xs text-emerald-300 mb-1">
                {activeMicroEvent.propTitle}
              </div>
              <p className="text-sm text-slate-100 leading-relaxed mb-4">
                {activeMicroEvent.passerbyQuote}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const ok = onClaimWorldEncounterReward?.(
                      activeMicroEvent,
                      activeMicroEvent.costForint ?? 100,
                      `${activeMicroEvent.giftTip || 'Köszi!'} (+1 tárgy)`
                    );
                    if (ok !== false) setActiveMicroEvent(null);
                  }}
                  className="flex-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold border border-emerald-300 cursor-pointer"
                >
                  Adok {activeMicroEvent.costForint ?? 100} Ft-ot
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    setActiveMicroEvent(null);
                  }}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-600 cursor-pointer"
                >
                  Továbbmegyek
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Single-Line Guiding Instruction Bar (top-left, clickable -> opens Phone › Történet) */}
        {trackedQuest &&
          !pendingAmbush &&
          !activeDialogue &&
          !showElevatorPanel &&
          !showClockModal &&
          !isBagOpen &&
          !showMirrorEditor &&
          !showPigeonPc &&
          !pigeonCutsceneActive && (
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                onOpenQuests?.();
              }}
              title="Küldetések megnyitása"
              className="group fixed top-4 left-4 z-[1520] max-w-[min(560px,calc(100vw-32px))] h-11 pl-3 pr-2.5 rounded-xl border text-left transition-colors duration-150 cursor-pointer flex items-center gap-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.55)] backdrop-blur-md bg-[#0e1422]/85 hover:bg-[#162036]/95 border-amber-400/40 hover:border-amber-300/80 text-slate-100"
            >
              <Compass className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="text-[14px] sm:text-[15px] font-medium leading-none tracking-[0.01em] text-slate-100 whitespace-nowrap truncate">
                {trackedQuest.def.hudHint ||
                  trackedQuest.objectives.find((o) => !o.done)?.label ||
                  trackedQuest.def.title}
              </span>
              <ChevronRight className="w-4 h-4 text-amber-300/65 group-hover:text-amber-300 transition-colors shrink-0" />
            </button>
          )}

        {/* Transient Auto-Hiding Status Toast (no permanent bar!) */}
        {toastText && !pendingAmbush && !activeDialogue && !showElevatorPanel && !showClockModal && !isBagOpen && (
          <div
            aria-live="polite"
            className="fixed bottom-20 sm:bottom-5 left-1/2 -translate-x-1/2 z-[1600] pointer-events-none max-w-[calc(100vw-160px)] px-4 py-2 rounded-xl bg-[#0e1422]/94 border border-amber-400/50 text-amber-100 text-[14px] font-medium shadow-xl truncate animate-thought-pop"
          >
            {toastText}
          </div>
        )}

        {/* Optional Floating Touch D-Pad (Bottom-Left inside viewport, toggled from Phone) */}
        {showDpad && (
          <div className="absolute bottom-4 left-4 z-[1500] bg-[#0e1422]/92 border border-slate-600/80 rounded-xl p-2 shadow-xl backdrop-blur-md">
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

        {/* Optional Compact Legend Popover (toggled from Bag) */}
        {showLegend && (
          <div className="fixed bottom-20 right-4 z-[1550] w-72 bg-slate-950/96 border border-slate-600/85 p-3.5 text-xs text-slate-200 space-y-1.5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-1.5 mb-1">
              <span className="font-pixel text-xs text-amber-300">Világ Jelmagyarázat</span>
              <button
                type="button"
                onClick={() => onCloseLegend?.()}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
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

        {/* Crisp Comic-Book Hero Thought Bubble (above lighting overlay, auto-clamped via rAF) */}
        <div
          ref={thoughtAnchorRef}
          className="absolute -translate-x-1/2 -translate-y-full pointer-events-none"
          style={{
            zIndex: 1950
          }}
        >
          {thoughtBubble && !activeDialogue && !showElevatorPanel && !showClockModal && (
            <ThoughtBubble
              key={thoughtBubble.id}
              text={thoughtBubble.text}
              variant="thought"
              tailDirection="bottom"
              size="compact"
              speedMs={24}
              startDelayMs={160}
              interactive
              tailRef={thoughtTailRef}
              ariaLabel="Gondolatbuborék bezárása"
              onClick={() => {
                thoughtActiveRef.current = false;
                setThoughtBubble(null);
              }}
            />
          )}
        </div>

        {/* Retro Panelház Elevator Control Panel Modal */}
        {showElevatorPanel && isPanelFloorId(zoneId) && (
          <ElevatorPanelModal
            currentZone={zoneId}
            activeFloor={displayedElevatorFloor}
            isTravelling={elevatorMoving}
            onSelectFloor={handleSelectElevatorFloor}
            onClose={handleCloseElevatorPanel}
          />
        )}

        {/* In-Viewport RPG Dialogue Box */}
        {activeDialogue && (
          <div className="absolute bottom-3 left-3 sm:left-8 right-20 sm:right-24 z-[2000] bg-[#f6f1e4]/98 text-slate-900 border-2 border-amber-400 p-4 shadow-2xl">
            <div className="flex items-baseline justify-between gap-2 mb-1">
              <span className="font-pixel text-sm sm:text-base font-bold text-red-800">
                {activeDialogue.speaker}
              </span>
              <span className="text-xs text-slate-600">
                {activeDialogue.npc?.paidHeal
                  ? `${activeDialogue.role} · Pénzed: ${playerForint} Ft`
                  : activeDialogue.role}
              </span>
            </div>
            {(() => {
              const dialogueKey = `${activeDialogue.speaker}-${activeDialogue.lineIdx}-${activeDialogue.lines[activeDialogue.lineIdx]}`;
              const isTextDone = completedDialogueKey === dialogueKey;
              return (
                <>
                  <p
                    className="text-sm sm:text-base font-medium leading-relaxed cursor-pointer"
                    onClick={() => {
                      dialogueSkipRef.current?.();
                    }}
                  >
                    <TypewriterText
                      key={dialogueKey}
                      text={activeDialogue.lines[activeDialogue.lineIdx]}
                      speedMs={16}
                      startDelayMs={40}
                      cursorClassName="bg-red-800"
                      skipRef={dialogueSkipRef}
                      onComplete={() => setCompletedDialogueKey(dialogueKey)}
                    />
                  </p>
                  {(() => {
                    const revealClass = `transition-[opacity,transform,visibility,border-color] duration-500 ease-out motion-reduce:transition-none ${
                      isTextDone
                        ? 'opacity-100 translate-y-0 visible pointer-events-auto delay-75'
                        : 'opacity-0 translate-y-1 invisible pointer-events-none select-none'
                    }`;
                    const showChoices =
                      activeDialogue.lineIdx === activeDialogue.lines.length - 1 &&
                      Boolean(activeDialogue.choices && activeDialogue.choices.length > 0);
                    if (showChoices) {
                      return (
                        <div
                          aria-hidden={!isTextDone}
                          className={`flex flex-col sm:flex-row flex-wrap gap-2 mt-3 pt-2.5 border-t ${
                            isTextDone ? 'border-amber-400/40' : 'border-transparent'
                          } ${revealClass}`}
                        >
                          {activeDialogue.choices!.map((choice) => (
                            <button
                              key={choice.id}
                              type="button"
                              onClick={() => onSelectDialogueChoice?.(choice)}
                              className={`flex items-center gap-2 px-3.5 py-2 text-left text-xs sm:text-sm font-semibold border-2 transition-colors cursor-pointer ${
                                choice.isClueChoice
                                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-600 shadow'
                                  : 'bg-slate-900 hover:bg-slate-800 text-amber-100 border-slate-700'
                              }`}
                            >
                              {choice.badge && (
                                <span
                                  className={`px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide shrink-0 ${
                                    choice.isClueChoice
                                      ? 'bg-red-700 text-amber-100'
                                      : 'bg-slate-700 text-slate-200'
                                  }`}
                                >
                                  {choice.badge}
                                </span>
                              )}
                              <span>{choice.label}</span>
                            </button>
                          ))}
                        </div>
                      );
                    }
                    return (
                      <div
                        aria-hidden={!isTextDone}
                        className={`flex justify-end gap-2 mt-2.5 flex-wrap ${revealClass}`}
                      >
                        {activeDialogue.lineIdx === activeDialogue.lines.length - 1 &&
                          activeDialogue.npc?.paidHeal &&
                          onPaidHeal && (
                            <button
                              type="button"
                              onClick={() => onPaidHeal(activeDialogue.npc!)}
                              className={`px-4 py-1.5 font-pixel text-xs transition-colors whitespace-nowrap ${
                                playerForint >= activeDialogue.npc.paidHeal.cost
                                  ? 'bg-emerald-700 hover:bg-emerald-600 text-amber-200'
                                  : 'bg-slate-400 hover:bg-slate-500 text-slate-900'
                              }`}
                            >
                              {activeDialogue.npc.paidHeal.label} · {activeDialogue.npc.paidHeal.cost} Ft
                            </button>
                          )}
                        <button
                          type="button"
                          onClick={onAdvanceDialogue}
                          className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {activeDialogue.lineIdx < activeDialogue.lines.length - 1
                            ? 'Tovább ▶'
                            : activeDialogue.afterAction === 'shop'
                            ? 'Bolt megnyitása'
                            : activeDialogue.afterAction === 'pawn'
                            ? 'Zacis megnyitása'
                            : activeDialogue.afterAction === 'close'
                            ? 'Bezárás'
                            : activeDialogue.afterAction === 'battle'
                            ? 'Párbaj Indítása!'
                            : activeDialogue.npc?.trainerTeam &&
                              !defeatedTrainers[activeDialogue.npc.id]
                            ? 'Párbaj Indítása!'
                            : activeDialogue.npc?.cryptidEncounter
                            ? 'Kriptid Megidézése! ★'
                            : 'Bezárás'}
                        </button>
                      </div>
                    );
                  })()}
                </>
              );
            })()}
          </div>
        )}
        {/* Pigeon Window-Crash Cutscene RPG Dialogue Box */}
        {zoneId === 'room' && pigeonPhase === 'dialogue' && (
          <div className="absolute bottom-3 left-3 sm:left-8 right-20 sm:right-24 z-[2050] bg-[#f6f1e4]/98 text-slate-900 border-2 border-amber-400 p-4 shadow-2xl">
            <div className="flex items-baseline justify-between gap-2 mb-1">
              <span className="font-pixel text-sm sm:text-base font-bold text-red-800">
                {pigeonDialogueLines[pigeonLineIdx]?.speaker}
              </span>
              <span className="text-xs text-slate-600">
                {pigeonDialogueLines[pigeonLineIdx]?.role}
              </span>
            </div>
            <p className="text-sm sm:text-base font-medium leading-relaxed">
              {pigeonDialogueLines[pigeonLineIdx]?.text}
            </p>
            <div className="flex justify-end mt-2.5">
              <button
                type="button"
                onClick={handleAdvancePigeonDialogue}
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-pixel text-xs transition-colors whitespace-nowrap cursor-pointer"
              >
                {pigeonLineIdx < pigeonDialogueLines.length - 1 ? 'Tovább ▶' : 'Rendben!'}
              </button>
            </div>
          </div>
        )}

        {/* Carrier Pigeon Pokémon-PC Style Storage Modal */}
        {zoneId === 'room' && showPigeonPc && onSetPartyLead && onMoveToStorage && onWithdrawFromStorage && (
          <PigeonPcModal
            party={party}
            storage={storage}
            onSetLead={onSetPartyLead}
            onMoveToStorage={onMoveToStorage}
            onWithdrawFromStorage={onWithdrawFromStorage}
            onClose={() => setShowPigeonPc(false)}
          />
        )}

        {/* Side-by-Side Bathroom Mirror Customizer Modal */}
        {zoneId === 'bathroom' && showMirrorEditor && (
          <MirrorCustomizerModal
            appearance={effectiveAppearance}
            gender={heroGender}
            onChange={onUpdateAppearance}
            onClose={() => setShowMirrorEditor(false)}
            title="Fürdőszobai Tükör · Megjelenés és Név"
            confirmLabel="Kész"
          />
        )}

        {/* Compact Retro LED Nightstand Alarm Clock Time & Season Control Panel */}
        {zoneId === 'room' && showClockModal && onSetGameMinutes && (() => {
          const normMin = normalizeMinutes(gameMinutes);
          const clockText = formatGameClock(normMin);
          const tod = getTimeOfDayLighting(normMin, season);
          const seasonCfg = SEASONS[season];
          const seasonJumps = getSeasonPhaseJumps(season);
          const stepMinutes = (delta: number) => {
            soundFx.playSelect();
            onSetGameMinutes(normalizeMinutes(normMin + delta));
          };
          const SeasonIcon = ({ id, className }: { id: SeasonId; className?: string }) => {
            if (id === 'spring') return <Flower2 className={className} />;
            if (id === 'summer') return <Sun className={className} />;
            if (id === 'autumn') return <Leaf className={className} />;
            return <Snowflake className={className} />;
          };
          return (
            <div
              role="dialog"
              aria-label="Digitális ébresztőóra – Idő és évszak beállítása"
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className="fixed bottom-4 left-4 z-[2100] w-[min(410px,calc(100vw-6rem))] bg-[#0e0708]/97 border-2 border-red-500/75 p-3.5 shadow-[0_0_28px_rgba(255,48,38,0.28)] text-slate-100 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 border-b border-red-900/60 pb-2">
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <span
                    className="font-mono-num text-2xl sm:text-3xl font-bold leading-none tracking-wider select-none"
                    style={{
                      color: '#ff3b30',
                      textShadow: '0 0 8px rgba(255, 59, 48, 0.85), 0 0 18px rgba(255, 40, 30, 0.45)'
                    }}
                  >
                    {clockText}
                  </span>
                  <span className="font-pixel text-[11px] uppercase tracking-wide text-amber-200/90 truncate">
                    Nap {gameDay} · {tod.phaseLabel} · {seasonCfg.label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onAdvanceDay && (
                    <button
                      type="button"
                      onClick={() => onAdvanceDay()}
                      className="px-2 py-1 text-[11px] font-pixel bg-amber-950/70 hover:bg-amber-900/80 border border-amber-500/60 text-amber-200 transition-colors cursor-pointer"
                    >
                      +1 nap
                    </button>
                  )}
                  {onToggleTimePaused && (
                    <button
                      type="button"
                      onClick={() => onToggleTimePaused()}
                      className={`px-2 py-1 text-[11px] font-pixel border transition-colors cursor-pointer ${
                        timePaused
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 hover:bg-amber-500/30'
                          : 'bg-[#1f0c0e] border-red-500/60 text-red-200 hover:bg-[#2c1215]'
                      }`}
                    >
                      {timePaused ? 'Folytat' : 'Szünet'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setShowClockModal(false);
                    }}
                    className="px-2.5 py-1 text-[11px] font-pixel bg-slate-900 hover:bg-slate-800 border border-slate-600 text-slate-200 transition-colors cursor-pointer"
                  >
                    Kész
                  </button>
                </div>
              </div>

              {/* Season Selector Row */}
              {onSetSeason && (
                <div className="space-y-1.5 border-b border-red-900/45 pb-2.5">
                  <div className="flex items-center justify-between text-[10px] text-slate-300/85">
                    <span className="font-pixel uppercase tracking-wide text-red-200/85">
                      Évszak · {seasonCfg.monthLabel}
                    </span>
                    <span className="font-mono-num text-amber-200/85">
                      Nap: {tod.sunriseText}–{tod.sunsetText}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {SEASON_ORDER.map((sid) => {
                      const sc = SEASONS[sid];
                      const active = sid === season;
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => {
                            soundFx.playSelect();
                            onSetSeason(sid);
                          }}
                          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#2a1216] text-white'
                              : 'bg-[#17090b] hover:bg-[#240f12] border-red-900/65 text-slate-300'
                          }`}
                          style={active ? { borderColor: sc.accentHex, boxShadow: `0 0 10px ${sc.accentHex}33` } : undefined}
                        >
                          <span style={{ color: active ? sc.accentHex : '#94a3b8' }}>
                            <SeasonIcon id={sid} className="w-3.5 h-3.5" />
                          </span>
                          <span className="font-pixel text-[10px] leading-tight">
                            {sc.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <input
                  type="range"
                  min={0}
                  max={MINUTES_PER_DAY - 1}
                  step={1}
                  value={normMin}
                  onChange={(e) => onSetGameMinutes(Number(e.target.value))}
                  aria-label="Játékbeli idő csúszka"
                  className="w-full h-2 accent-red-500 bg-[#261012] cursor-pointer"
                />
                <div className="flex items-center justify-between text-[10px] font-mono-num text-red-300/65">
                  <span>00:00</span>
                  <span>06:00</span>
                  <span>12:00</span>
                  <span>18:00</span>
                  <span>23:59</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <input
                  type="time"
                  value={clockText}
                  onChange={(e) => {
                    const parts = e.target.value.split(':');
                    if (parts.length !== 2) return;
                    const hh = Number(parts[0]);
                    const mm = Number(parts[1]);
                    if (Number.isFinite(hh) && Number.isFinite(mm)) {
                      onSetGameMinutes(normalizeMinutes(hh * 60 + mm));
                    }
                  }}
                  aria-label="Pontos idő megadása"
                  className="px-2 py-1 bg-[#180a0b] border border-red-500/60 text-red-200 font-mono-num text-xs focus:outline-none focus:border-red-400"
                />
                {[
                  { label: '-1 ó', delta: -60 },
                  { label: '-15 p', delta: -15 },
                  { label: '+15 p', delta: 15 },
                  { label: '+1 ó', delta: 60 }
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => stepMinutes(btn.delta)}
                    className="px-2 py-1 bg-[#1e0d0f] hover:bg-[#331418] border border-red-500/45 text-red-100 font-mono-num text-[11px] transition-colors cursor-pointer"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                {seasonJumps.map((jump) => {
                  const isActive = Math.abs(normMin - jump.minutes) <= 5;
                  return (
                    <button
                      key={jump.label}
                      type="button"
                      onClick={() => {
                        soundFx.playSelect();
                        onSetGameMinutes(jump.minutes);
                      }}
                      className={`px-2 py-1 border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-red-500/25 border-red-400 text-red-100'
                          : 'bg-[#17090b] hover:bg-[#2a1114] border-red-900/70 text-slate-200'
                      }`}
                    >
                      <div className="font-mono-num text-[11px] font-bold text-red-300 leading-tight">
                        {jump.short}
                      </div>
                      <div className="text-[10px] text-slate-300/85 truncate leading-tight">
                        {jump.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
