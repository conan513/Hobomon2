import React, { useMemo, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { CREATURES } from '../data/creatures';
import { getStarterOrWildMovesAtLevel } from '../data/learnsets';
import { MOVES } from '../data/moves';
import {
  getSpeciesBaseStats,
  getStatBarColor,
  getTotalStats
} from '../data/statsAndNatures';
import { TYPE_META, getDefensiveMatchups } from '../data/types';
import { CreatureSpecies, CreatureType, MoveCategory } from '../types/game';
import { CsovimonComicMark } from './CsovimonLogoIntro';
import { DetailedStarterSprite } from './DetailedStarters';
import { CreatureSprite } from './PixelSprites';
import { StatHexChart } from './StatHexChart';
import tcgArtSzotyisSanyi from '../assets/images/tcg_art_szotyis_sanyi_1798643204809.jpg';
import tcgArtAluljaroArpi from '../assets/images/tcg_art_aluljaro_arpi_1798643206938.jpg';
import tcgArtFlakonosFeri from '../assets/images/tcg_art_flakonos_feri_1798643206207.jpg';

const STATIC_TCG_CARD_ART: Record<string, string> = {
  szotyis_sanyi: tcgArtSzotyisSanyi,
  aluljaro_arpi: tcgArtAluljaroArpi,
  flakonos_feri: tcgArtFlakonosFeri
};

export interface TcgCardTheme {
  frameOuter: string;
  frameBorder: string;
  surfaceBg: string;
  surfaceTop: string;
  artBg: string;
  inkDark: string;
  accentHex: string;
  energyHex: string;
  foil: boolean;
}

const CARD_SURFACE_BY_TYPE: Record<
  CreatureType,
  { bg: string; top: string; artBg: string; ink: string }
> = {
  Átlag: {
    bg: 'linear-gradient(155deg, #ece8df 0%, #cfc9bc 55%, #b8b1a3 100%)',
    top: '#ded8cb',
    artBg: 'radial-gradient(circle at 50% 62%, #f8f5ee 0%, #c8c1b3 58%, #6d665b 100%)',
    ink: '#1f1c18'
  },
  Paprika: {
    bg: 'linear-gradient(155deg, #f9d5c8 0%, #e57c5e 48%, #c0392b 100%)',
    top: '#f4b5a0',
    artBg: 'radial-gradient(circle at 50% 60%, #ffe6bf 0%, #e75c31 55%, #5c130d 100%)',
    ink: '#240c09'
  },
  Fröccs: {
    bg: 'linear-gradient(155deg, #d7f1ff 0%, #6cbde8 48%, #1e6fa6 100%)',
    top: '#b3e3fc',
    artBg: 'radial-gradient(circle at 50% 60%, #eefaff 0%, #3aa0d6 55%, #0c3556 100%)',
    ink: '#081f33'
  },
  Trafó: {
    bg: 'linear-gradient(155deg, #fff6b8 0%, #f5c93d 50%, #c88e0b 100%)',
    top: '#ffe885',
    artBg: 'radial-gradient(circle at 50% 60%, #fffbe0 0%, #f0b429 56%, #533a02 100%)',
    ink: '#241a03'
  },
  Szotyi: {
    bg: 'linear-gradient(155deg, #e1f4d7 0%, #76b865 50%, #387a33 100%)',
    top: '#c4e7b4',
    artBg: 'radial-gradient(circle at 50% 60%, #f2fce9 0%, #4da14c 54%, #193b1a 100%)',
    ink: '#0d2210'
  },
  Fagyos: {
    bg: 'linear-gradient(155deg, #e2fbff 0%, #7ad7e8 52%, #1d8aa3 100%)',
    top: '#c1f2fb',
    artBg: 'radial-gradient(circle at 50% 60%, #f4feff 0%, #45b9d1 55%, #0e3d4f 100%)',
    ink: '#07222b'
  },
  Kocsmai: {
    bg: 'linear-gradient(155deg, #f5dac3 0%, #d4824b 50%, #8f4318 100%)',
    top: '#eac09d',
    artBg: 'radial-gradient(circle at 50% 60%, #ffe6ce 0%, #b85d27 55%, #3d1c08 100%)',
    ink: '#241004'
  },
  Dohány: {
    bg: 'linear-gradient(155deg, #ead7f7 0%, #a56dc7 52%, #5c2d7a 100%)',
    top: '#d6b6ec',
    artBg: 'radial-gradient(circle at 50% 60%, #f5ebfc 0%, #844aa8 55%, #2e1440 100%)',
    ink: '#1a0a24'
  },
  Aszfalt: {
    bg: 'linear-gradient(155deg, #f3e4bd 0%, #c6a04e 52%, #7d5d19 100%)',
    top: '#e7d095',
    artBg: 'radial-gradient(circle at 50% 60%, #faf1d6 0%, #a17d2e 55%, #3b2b0a 100%)',
    ink: '#211805'
  },
  Galamb: {
    bg: 'linear-gradient(155deg, #e2e6fb 0%, #98a3df 52%, #4c57a3 100%)',
    top: '#cbd2f5',
    artBg: 'radial-gradient(circle at 50% 60%, #f3f5ff 0%, #6f7bc4 55%, #202652 100%)',
    ink: '#11152e'
  },
  Büro: {
    bg: 'linear-gradient(155deg, #f6dcf4 0%, #c876c2 52%, #7d327b 100%)',
    top: '#ebbde8',
    artBg: 'radial-gradient(circle at 50% 60%, #fdf0fc 0%, #a84ea3 55%, #3b1339 100%)',
    ink: '#220921'
  },
  Rágcsáló: {
    bg: 'linear-gradient(155deg, #eaf5cf 0%, #9dbd51 52%, #557219 100%)',
    top: '#d5eaa8',
    artBg: 'radial-gradient(circle at 50% 60%, #f6fce6 0%, #7d9e33 55%, #283809 100%)',
    ink: '#162005'
  },
  Tégla: {
    bg: 'linear-gradient(155deg, #efd7c0 0%, #b97d4b 52%, #6d3d1b 100%)',
    top: '#e1be9e',
    artBg: 'radial-gradient(circle at 50% 60%, #faeade 0%, #965b2e 55%, #381e0b 100%)',
    ink: '#211207'
  },
  Fantom: {
    bg: 'linear-gradient(155deg, #e1d8fb 0%, #8f74d8 52%, #472e8d 100%)',
    top: '#ccbcf7',
    artBg: 'radial-gradient(circle at 50% 60%, #f1ecff 0%, #6b4fc0 55%, #1d1240 100%)',
    ink: '#130b29'
  },
  Kriptid: {
    bg: 'linear-gradient(155deg, #d7e7ff 0%, #5b8fe3 50%, #1c4496 100%)',
    top: '#b7d2fc',
    artBg: 'radial-gradient(circle at 50% 60%, #ebf3ff 0%, #3164ba 55%, #0c1f4a 100%)',
    ink: '#081533'
  },
  Aluljáró: {
    bg: 'linear-gradient(155deg, #d0d7df 0%, #6d7c8d 52%, #29333e 100%)',
    top: '#b4bfcc',
    artBg: 'radial-gradient(circle at 50% 60%, #e7edf2 0%, #4b5968 55%, #11161c 100%)',
    ink: '#0f141a'
  },
  Bádog: {
    bg: 'linear-gradient(155deg, #eceeef 0%, #a5adb3 52%, #596066 100%)',
    top: '#d4d9dd',
    artBg: 'radial-gradient(circle at 50% 60%, #f7f9fa 0%, #7f888f 55%, #2c3135 100%)',
    ink: '#171a1d'
  },
  Hungarikum: {
    bg: 'linear-gradient(155deg, #fce0ec 0%, #e37ba7 52%, #a12c62 100%)',
    top: '#f7c2da',
    artBg: 'radial-gradient(circle at 50% 60%, #fff0f6 0%, #c94e84 55%, #4d102c 100%)',
    ink: '#290717'
  }
};

export function getTcgCardTheme(species: CreatureSpecies, isShiny = false): TcgCardTheme {
  const meta = TYPE_META[species.type];
  const surface = CARD_SURFACE_BY_TYPE[species.type] || CARD_SURFACE_BY_TYPE.Átlag;
  const isFoil = Boolean(isShiny || species.isLegendary || species.dexNumber <= 9);

  if (isShiny) {
    return {
      frameOuter: 'linear-gradient(135deg, #fef08a 0%, #f59e0b 28%, #fef9c3 50%, #38bdf8 76%, #eab308 100%)',
      frameBorder: '#1f1606',
      surfaceBg: surface.bg,
      surfaceTop: surface.top,
      artBg: surface.artBg,
      inkDark: surface.ink,
      accentHex: '#facc15',
      energyHex: meta.accentHex,
      foil: true
    };
  }

  if (species.isLegendary) {
    return {
      frameOuter: 'linear-gradient(135deg, #fde68a 0%, #a78bfa 34%, #e0e7ff 58%, #6366f1 100%)',
      frameBorder: '#16112b',
      surfaceBg: surface.bg,
      surfaceTop: surface.top,
      artBg: surface.artBg,
      inkDark: surface.ink,
      accentHex: '#c4b5fd',
      energyHex: meta.accentHex,
      foil: true
    };
  }

  return {
    frameOuter: 'linear-gradient(145deg, #f9dc6a 0%, #e7be3f 48%, #c99722 100%)',
    frameBorder: '#1b1507',
    surfaceBg: surface.bg,
    surfaceTop: surface.top,
    artBg: surface.artBg,
    inkDark: surface.ink,
    accentHex: meta.accentHex,
    energyHex: meta.accentHex,
    foil: isFoil
  };
}

function getStageLabel(species: CreatureSpecies): string {
  if (species.isLegendary) return 'KRIPTID';
  const st = species.evolutionStage || 1;
  if (st >= 3) return '2. FÁZIS';
  if (st === 2) return '1. FÁZIS';
  return 'ALAP';
}

function getRarityGlyph(species: CreatureSpecies, isShiny: boolean): string {
  if (isShiny) return '★';
  if (species.isLegendary) return '✦';
  if (species.rarity === 'Ritka') return '◆';
  if (species.rarity === 'Kezdő') return '●';
  return '●';
}

const CAT_SHORT: Record<MoveCategory, string> = {
  physical: 'Fiz.',
  special: 'Spec.',
  status: 'Stát.'
};

function getEvolutionChainList(sp: CreatureSpecies): { id: string; name: string; level?: number }[] {
  let root = sp;
  const seenBack = new Set<string>([root.id]);
  while (root.evolvesFrom && CREATURES[root.evolvesFrom] && !seenBack.has(root.evolvesFrom)) {
    root = CREATURES[root.evolvesFrom];
    seenBack.add(root.id);
  }
  const list: { id: string; name: string; level?: number }[] = [{ id: root.id, name: root.name }];
  const seenFwd = new Set<string>([root.id]);
  let curr = root;
  while (curr.evolvesTo && CREATURES[curr.evolvesTo] && !seenFwd.has(curr.evolvesTo)) {
    const next = CREATURES[curr.evolvesTo];
    seenFwd.add(next.id);
    list.push({ id: next.id, name: next.name, level: curr.evolveLevel });
    curr = next;
  }
  return list;
}

const TypeEnergyDot: React.FC<{ type: CreatureType; sizePx?: number }> = ({
  type,
  sizePx = 18
}) => {
  const meta = TYPE_META[type];
  return (
    <span
      title={meta.label}
      style={{
        width: sizePx,
        height: sizePx,
        background: `radial-gradient(circle at 35% 30%, #ffffff66 0%, ${meta.accentHex} 58%, #0d1117 100%)`,
        border: '1.5px solid #141920',
        fontSize: Math.max(8, Math.round(sizePx * 0.42)),
        lineHeight: 1
      }}
      className="inline-flex items-center justify-center rounded-full font-bold text-[#0e1218] shrink-0 select-none"
    >
      {meta.short.slice(0, 1)}
    </span>
  );
};

export interface CsovimonTcgCardProps {
  species: CreatureSpecies;
  /** Controlled flipped state (true shows back side). */
  flipped?: boolean;
  /** Called when the user clicks the flip button on the card. */
  onToggleFlip?: () => void;
  /** Back side content style: detailed stats/moves sheet or classic embossed Csövimon crest. */
  backMode?: 'stats' | 'brand';
  /** Display card as shiny holo variant. */
  isShiny?: boolean;
  /** Use detailed animated starter sprite artwork (ideal for starters / spotlight). */
  useStarterArt?: boolean;
  /** Freeze sprite frame for high-FPS grids inside the binder. */
  staticFrame?: boolean;
  /** Card size tier. */
  size?: 'mini' | 'regular' | 'large';
  /** Highlight border glow (e.g. selected starter). */
  selected?: boolean;
  /** Enable interactive pointer tilt + holo sheen tracking. */
  interactiveTilt?: boolean;
  /** Optional subtitle/role label displayed on starter cards. */
  roleLabel?: string;
  /** Optional binder status label (e.g. caught count). */
  caughtCount?: number;
  /** Dim/desaturate card when species is only seen (not caught) in the binder. */
  seenOnly?: boolean;
  /** Show an explicit flip button corner control. */
  showFlipControl?: boolean;
  /** Allow grabbing and dragging horizontally (mouse or touch) to spin/flip the card in 3D. */
  dragToFlip?: boolean;
  /** Play a gentle one-shot 3D peek wobble to show the card has two sides. */
  peekWiggle?: boolean;
  /** Called when the user physically flips or drags past a side change. */
  onUserFlip?: (isBack: boolean) => void;
  /** Extra CSS classes on the outer perspective wrapper. */
  className?: string;
  /** Let the card expand to fill its parent container width instead of capping at 312/360px. */
  fillContainer?: boolean;
  /** Proportional scale multiplier (base 1 = native 312px/360px layout) for crisp zoomed rendering. */
  renderScale?: number;
  /** Optional click handler on the front/back card body. */
  onClick?: () => void;
  /** Optional discovery map/set; evolution stages not present (other than current species) render as ? / ???. */
  discoveredIds?: Set<string> | Record<string, { seen?: boolean; caught?: boolean }>;
}

export const CsovimonTcgCard: React.FC<CsovimonTcgCardProps> = ({
  species,
  flipped: controlledFlipped,
  onToggleFlip,
  backMode = 'stats',
  isShiny = false,
  useStarterArt = false,
  staticFrame = false,
  size = 'regular',
  selected = false,
  interactiveTilt = false,
  roleLabel,
  caughtCount,
  seenOnly = false,
  showFlipControl = true,
  dragToFlip = false,
  peekWiggle = false,
  onUserFlip,
  fillContainer = false,
  renderScale = 1,
  className = '',
  onClick,
  discoveredIds
}) => {
  const [internalFlipped, setInternalFlipped] = useState(false);
  const isFlipped = controlledFlipped !== undefined ? controlledFlipped : internalFlipped;

  const tiltRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; gx: number; gy: number; active: boolean }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 35,
    active: false
  });

  // Real-time 3D grab-and-spin state
  const [dragState, setDragState] = useState<{
    dragging: boolean;
    angleY: number;
    angleX: number;
    usingDragAngle: boolean;
  }>({
    dragging: false,
    angleY: 0,
    angleX: 0,
    usingDragAngle: false
  });
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    vx: number;
    baseAngle: number;
    currentAngle: number;
    didDrag: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    vx: 0,
    baseAngle: 0,
    currentAngle: 0,
    didDrag: false
  });
  const prevControlledFlippedRef = useRef<boolean | undefined>(controlledFlipped);

  if (prevControlledFlippedRef.current !== controlledFlipped) {
    prevControlledFlippedRef.current = controlledFlipped;
    if (dragState.usingDragAngle && !dragRef.current.active) {
      // Reset live drag override whenever parent explicitly flips or switches card
      setDragState({
        dragging: false,
        angleY: controlledFlipped ? 180 : 0,
        angleX: 0,
        usingDragAngle: false
      });
    }
  }

  const theme = useMemo(() => getTcgCardTheme(species, isShiny), [species, isShiny]);
  const baseStats = useMemo(() => getSpeciesBaseStats(species), [species]);
  const bst = useMemo(() => getTotalStats(baseStats), [baseStats]);
  const defMatchups = useMemo(
    () => getDefensiveMatchups(species.type, species.secondaryType),
    [species.type, species.secondaryType]
  );

  const starterMoves = useMemo(() => {
    const ids = getStarterOrWildMovesAtLevel(species, 5);
    return ids
      .map((mId) => MOVES[mId])
      .filter((m): m is NonNullable<typeof m> => Boolean(m))
      .slice(0, 4);
  }, [species]);

  const featuredMoves = useMemo(() => starterMoves.slice(0, 4), [starterMoves]);

  const evoChain = useMemo(() => getEvolutionChainList(species), [species]);
  const isEvoRevealed = (id: string) => {
    if (id === species.id) return true;
    if (!discoveredIds) return false;
    if (discoveredIds instanceof Set) return discoveredIds.has(id);
    const rec = discoveredIds[id];
    return Boolean(rec?.seen || rec?.caught);
  };
  const weakPrimary = defMatchups.quad[0] || defMatchups.strong[0] || null;
  const resistPrimary = defMatchups.quarter[0] || defMatchups.weak[0] || null;

  const handleFlip = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (dragRef.current.didDrag) {
      dragRef.current.didDrag = false;
      return;
    }
    const nextBack = !isFlipped;
    setDragState({
      dragging: false,
      angleY: nextBack ? 180 : 0,
      angleX: 0,
      usingDragAngle: false
    });
    if (onToggleFlip) {
      onToggleFlip();
    } else {
      setInternalFlipped(nextBack);
    }
    onUserFlip?.(nextBack);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragToFlip) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const baseAngle = dragState.usingDragAngle
      ? dragState.angleY
      : isFlipped
      ? 180
      : 0;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      vx: 0,
      baseAngle,
      currentAngle: baseAngle,
      didDrag: false
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unsupported
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (dragToFlip && dragRef.current.active && dragRef.current.pointerId === e.pointerId) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (!dragRef.current.didDrag && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        dragRef.current.didDrag = true;
      }
      const now = performance.now();
      const dt = Math.max(1, now - dragRef.current.lastTime);
      dragRef.current.vx = (e.clientX - dragRef.current.lastX) / dt;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastTime = now;

      const nextAngleY = dragRef.current.baseAngle + dx * 0.85;
      const nextAngleX = Math.max(-12, Math.min(12, -dy * 0.08));
      dragRef.current.currentAngle = nextAngleY;

      setDragState({
        dragging: true,
        angleY: nextAngleY,
        angleX: nextAngleX,
        usingDragAngle: true
      });

      if (interactiveTilt && el) {
        const rect = el.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(rect.width, 1)));
        const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(rect.height, 1)));
        setTilt({
          rx: 0,
          ry: 0,
          gx: px * 100,
          gy: py * 100,
          active: true
        });
      }
      return;
    }

    if (!interactiveTilt || !el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(rect.width, 1)));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(rect.height, 1)));
    const maxDeg = size === 'large' ? 9 : 7;
    setTilt({
      rx: (0.5 - py) * maxDeg * 2,
      ry: (px - 0.5) * maxDeg * 2,
      gx: px * 100,
      gy: py * 100,
      active: true
    });
  };

  const finishDrag = (e?: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    if (e && dragRef.current.pointerId === e.pointerId) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    const { baseAngle, startX, currentAngle, vx, didDrag } = dragRef.current;
    dragRef.current.active = false;
    dragRef.current.pointerId = -1;

    if (!didDrag) {
      setDragState((prev) => ({ ...prev, dragging: false, angleX: 0 }));
      return;
    }

    const dx = (e ? e.clientX : dragRef.current.lastX) - startX;
    const deltaAngle = currentAngle - baseAngle;
    const baseSnap = Math.round(baseAngle / 180) * 180;
    let targetAngle = Math.round(currentAngle / 180) * 180;

    // Give short brisk flicks or modest drags a crisp single-card flip feel
    if (targetAngle === baseSnap && (Math.abs(dx) > 48 || Math.abs(vx) > 0.34)) {
      targetAngle = baseSnap + (deltaAngle >= 0 ? 180 : -180);
    }

    const wasBack = ((Math.round(baseSnap / 180) % 2) + 2) % 2 === 1;
    const isNowBack = ((Math.round(targetAngle / 180) % 2) + 2) % 2 === 1;

    setDragState({
      dragging: false,
      angleY: targetAngle,
      angleX: 0,
      usingDragAngle: true
    });

    if (isNowBack !== wasBack) {
      if (controlledFlipped === undefined) {
        setInternalFlipped(isNowBack);
      } else {
        prevControlledFlippedRef.current = isNowBack;
        if (onToggleFlip && isNowBack !== controlledFlipped) {
          onToggleFlip();
        }
      }
      onUserFlip?.(isNowBack);
    }
  };

  const handlePointerLeave = () => {
    if (dragRef.current.active) return;
    if (!interactiveTilt) return;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
  };

  const handleCardBodyClick = () => {
    if (dragRef.current.didDrag) {
      dragRef.current.didDrag = false;
      return;
    }
    onClick?.();
  };

  // Compact mini card designed strictly for the 9-pocket binder grid
  if (size === 'mini') {
    return (
      <div
        onClick={onClick}
        className={`relative w-full h-full aspect-[63/88] select-none transition-transform duration-150 ${
          onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
        } ${seenOnly ? 'grayscale-[82%] sepia-[22%] opacity-78' : ''} ${className}`}
        style={{
          borderRadius: 7,
          padding: 4,
          background: seenOnly
            ? 'linear-gradient(145deg, #646a73 0%, #3d434b 100%)'
            : theme.frameOuter,
          border: `2px solid ${selected ? '#f5b942' : theme.frameBorder}`,
          boxShadow: selected
            ? '0 0 0 2px #f5b942, 0 8px 16px rgba(0,0,0,0.55)'
            : '0 4px 10px rgba(0,0,0,0.45)'
        }}
      >
        <div
          className="relative w-full h-full flex flex-col overflow-hidden"
          style={{
            borderRadius: 4,
            background: theme.surfaceBg,
            color: theme.inkDark,
            padding: '3px 4px'
          }}
        >
          {/* Mini Header */}
          <div className="flex items-center justify-between gap-1 shrink-0" style={{ minHeight: 15 }}>
            <span
              className="font-comic-display font-extrabold truncate"
              style={{ fontSize: 10, lineHeight: 1.05 }}
            >
              {species.name}
            </span>
            <div className="flex items-center gap-0.5 shrink-0">
              <span
                className="font-mono-num font-bold"
                style={{ fontSize: 9, lineHeight: 1 }}
              >
                {baseStats.hp}
              </span>
              <TypeEnergyDot type={species.type} sizePx={11} />
            </div>
          </div>

          {/* Mini Illustration Box */}
          <div
            className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden my-0.5"
            style={{
              background: theme.artBg,
              border: '1.5px solid #2b2317',
              borderRadius: 2
            }}
          >
            {STATIC_TCG_CARD_ART[species.id] ? (
              <img
                src={STATIC_TCG_CARD_ART[species.id]}
                alt={species.name}
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-cover object-top pointer-events-none select-none"
                style={
                  isShiny
                    ? { filter: 'hue-rotate(38deg) saturate(1.25) brightness(1.06)' }
                    : undefined
                }
              />
            ) : (
              <CreatureSprite
                speciesId={species.id}
                isShiny={isShiny}
                size={64}
                showSparkles={false}
                rimTheme={species.isLegendary ? 'mystic' : 'urban'}
                staticFrame={staticFrame}
                className="max-w-[92%] max-h-[92%] object-contain"
              />
            )}
            {isShiny && (
              <span
                aria-label="Shiny"
                className="absolute top-0.5 right-0.5 font-bold text-amber-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                style={{ fontSize: 10, lineHeight: 1 }}
              >
                ★
              </span>
            )}
          </div>

          {/* Mini Footer Meta */}
          <div className="flex flex-col gap-0.5 shrink-0 pt-0.5">
            <div className="flex items-center justify-between gap-1">
              <span
                className="font-semibold truncate opacity-85"
                style={{ fontSize: 8.5, lineHeight: 1 }}
              >
                {seenOnly ? 'Látott vázlat' : TYPE_META[species.type].label}
              </span>
              <span
                className="font-mono-num font-bold opacity-80 shrink-0"
                style={{ fontSize: 8.5, lineHeight: 1 }}
              >
                #{String(species.dexNumber).padStart(3, '0')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-1 border-t border-black/15 pt-0.5">
              <span
                className="font-mono-num font-bold opacity-75"
                style={{ fontSize: 8, lineHeight: 1 }}
              >
                BST {bst}
              </span>
              <span
                className="font-bold opacity-90"
                style={{ fontSize: 8, lineHeight: 1 }}
              >
                {seenOnly
                  ? 'Nincs meg'
                  : caughtCount && caughtCount > 1
                  ? `${caughtCount}× · ${getRarityGlyph(species, isShiny)}`
                  : getRarityGlyph(species, isShiny)}
              </span>
            </div>
          </div>

          {/* Subtle holographic sheen for rare/legendary/shiny */}
          {theme.foil && !seenOnly && (
            <div className="tcg-holo-overlay tcg-holo-animated absolute inset-0 opacity-45" />
          )}
        </div>
      </div>
    );
  }

  // Regular & Large 2-Sided Flippable TCG Card
  const isLarge = size === 'large';
  const s = Math.max(0.5, renderScale);
  const px = (n: number) => Math.round(n * s * 100) / 100;
  const statEntries = [
    { label: 'HP', val: baseStats.hp },
    { label: 'Tám', val: baseStats.atk },
    { label: 'Véd', val: baseStats.def },
    { label: 'SpT', val: baseStats.spAtk },
    { label: 'SpV', val: baseStats.spDef },
    { label: 'Seb', val: baseStats.spd }
  ];

  const baseCardWidth = isLarge ? 360 : 312;
  const cardWidthStyle: React.CSSProperties = fillContainer
    ? { width: '100%' }
    : s !== 1
    ? { width: Math.round(baseCardWidth * s), maxWidth: '100%' }
    : { width: '100%', maxWidth: baseCardWidth };

  return (
    <div
      className={`tcg-perspective mx-auto select-none ${
        dragToFlip ? (dragState.dragging ? 'cursor-grabbing' : 'cursor-grab') : ''
      } ${className}`}
      style={{
        ...cardWidthStyle,
        touchAction: dragToFlip ? 'none' : undefined
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerLeave={handlePointerLeave}
    >
      <div
        ref={tiltRef}
        className="tcg-tilt-shell relative w-full aspect-[63/88]"
        style={{
          transform: dragState.dragging
            ? `rotateX(${dragState.angleX.toFixed(2)}deg) scale(1.03)`
            : interactiveTilt && tilt.active
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(1.02)`
            : 'rotateX(0deg) rotateY(0deg) scale(1)'
        }}
      >
        <div
          className={`tcg-card-inner ${!dragState.usingDragAngle && isFlipped ? 'is-flipped' : ''} ${
            peekWiggle && !dragState.usingDragAngle && !dragState.dragging ? 'animate-tcg-peek-wiggle' : ''
          }`}
          style={
            dragState.usingDragAngle
              ? {
                  transform: `rotateY(${dragState.angleY.toFixed(2)}deg)`,
                  transition: dragState.dragging
                    ? 'none'
                    : 'transform 0.56s cubic-bezier(0.22, 1, 0.36, 1)'
                }
              : undefined
          }
        >
          {/* ════════ FRONT FACE (Classic Pokémon TCG Style) ════════ */}
          <div
            onClick={handleCardBodyClick}
            className={`tcg-face overflow-hidden ${onClick && !dragToFlip ? 'cursor-pointer' : ''}`}
            style={{
              borderRadius: px(isLarge ? 18 : 15),
              padding: px(isLarge ? 10 : 8),
              background: theme.frameOuter,
              border: `${px(3)}px solid ${selected ? '#fff4c2' : theme.frameBorder}`,
              boxShadow: selected
                ? `0 0 0 ${px(3)}px #f5b942, 0 ${px(24)}px ${px(48)}px rgba(0,0,0,0.68)`
                : `0 ${px(16)}px ${px(34)}px rgba(0,0,0,0.58)`
            }}
          >
            <div
              className="relative w-full h-full flex flex-col overflow-hidden"
              style={{
                borderRadius: px(isLarge ? 10 : 8),
                background: theme.surfaceBg,
                color: theme.inkDark,
                padding: isLarge
                  ? `${px(10)}px ${px(12)}px ${px(9)}px`
                  : `${px(8)}px ${px(10)}px ${px(7)}px`
              }}
            >
              {/* Subtle cardstock grain band */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 opacity-25"
                style={{
                  height: px(56),
                  background: `linear-gradient(180deg, #ffffff 0%, transparent 100%)`
                }}
              />

              {/* Top Name / Stage / HP Bar */}
              <div
                className="relative z-10 flex items-center justify-between"
                style={{ gap: px(8), paddingBottom: px(6) }}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center" style={{ gap: px(6) }}>
                    <span
                      className="font-comic-condensed font-extrabold tracking-wider opacity-80 shrink-0"
                      style={{ fontSize: px(isLarge ? 11 : 10), lineHeight: 1 }}
                    >
                      {getStageLabel(species)}
                    </span>
                    <span
                      className="opacity-45 shrink-0"
                      style={{ fontSize: px(10), lineHeight: 1 }}
                    >
                      ·
                    </span>
                    <span
                      className="font-mono-num font-bold opacity-75 truncate"
                      style={{ fontSize: px(isLarge ? 11 : 10), lineHeight: 1 }}
                    >
                      #{String(species.dexNumber).padStart(3, '0')}
                    </span>
                  </div>
                  <h3
                    className="font-comic-display font-extrabold truncate"
                    style={{
                      fontSize: px(isLarge ? 23 : 19),
                      marginTop: px(2),
                      lineHeight: 1.04,
                      color: theme.inkDark
                    }}
                  >
                    {species.name}
                  </h3>
                </div>

                <div className="flex items-center shrink-0" style={{ gap: px(6) }}>
                  <div className="flex items-baseline" style={{ gap: px(2) }}>
                    <span
                      className="font-comic-condensed font-extrabold opacity-80"
                      style={{ fontSize: px(isLarge ? 11 : 10) }}
                    >
                      HP
                    </span>
                    <span
                      className="font-mono-num font-extrabold"
                      style={{ fontSize: px(isLarge ? 24 : 20), lineHeight: 1 }}
                    >
                      {baseStats.hp}
                    </span>
                  </div>
                  <TypeEnergyDot type={species.type} sizePx={px(isLarge ? 24 : 21)} />
                </div>
              </div>

              {/* Art Illustration Window */}
              <div
                className="relative z-10 w-full flex items-center justify-center overflow-hidden shrink-0"
                style={{
                  aspectRatio: '16 / 9.4',
                  background: theme.artBg,
                  border: `${px(2.5)}px solid #231c12`,
                  boxShadow:
                    'inset 0 2px 10px rgba(0,0,0,0.45), 0 1px 0 rgba(255,255,255,0.45)',
                  borderRadius: px(4)
                }}
              >
                {/* Radial burst behind character */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-25"
                  style={{
                    backgroundImage:
                      'repeating-conic-gradient(from 0deg at 50% 58%, rgba(255,255,255,0.22) 0deg 10deg, transparent 10deg 22deg)'
                  }}
                />
                {STATIC_TCG_CARD_ART[species.id] ? (
                  <img
                    src={STATIC_TCG_CARD_ART[species.id]}
                    alt={species.name}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="relative z-10 w-full h-full object-cover object-top pointer-events-none select-none"
                    style={
                      isShiny
                        ? { filter: 'hue-rotate(38deg) saturate(1.25) brightness(1.06)' }
                        : undefined
                    }
                  />
                ) : (
                  <div className="relative z-10 flex items-center justify-center w-full h-full overflow-hidden">
                    {useStarterArt ? (
                      <DetailedStarterSprite
                        speciesId={species.id}
                        size={Math.min(320, Math.round((isLarge ? 280 : 220) * s))}
                        isShiny={isShiny}
                        highlighted={selected}
                        animState={selected ? 'happy' : 'idle'}
                        className="!h-[98%] !w-auto max-w-full aspect-square"
                      />
                    ) : (
                      <CreatureSprite
                        speciesId={species.id}
                        isShiny={isShiny}
                        size={Math.min(320, Math.round((isLarge ? 240 : 186) * s))}
                        rimTheme={species.isLegendary ? 'mystic' : 'urban'}
                        staticFrame={staticFrame}
                        className="!h-[94%] !w-auto max-w-full object-contain"
                      />
                    )}
                  </div>
                )}

                {/* Shiny / Legendary foil sparkle inside art box */}
                {theme.foil && (
                  <div
                    className="tcg-holo-overlay tcg-holo-animated absolute inset-0"
                    style={{ opacity: isShiny ? 0.65 : 0.34 }}
                  />
                )}
              </div>

              {/* Thin Printed Caption Strip beneath Art Window */}
              <div
                className="relative z-10 flex items-center justify-between shrink-0"
                style={{
                  marginTop: px(4),
                  padding: `${px(2)}px ${px(8)}px`,
                  gap: px(8),
                  background: 'rgba(20, 16, 10, 0.14)',
                  borderRadius: px(2),
                  border: `${Math.max(1, px(1))}px solid rgba(20, 16, 10, 0.18)`,
                  fontSize: px(isLarge ? 11 : 10),
                  lineHeight: 1.2
                }}
              >
                <span className="font-semibold italic truncate">{species.title}</span>
                <span className="font-mono-num font-bold shrink-0 opacity-85">
                  BST {bst}
                </span>
              </div>

              {/* Classic TCG Moves Grid (2×2 = 2 rows × 2 cols, space reserved for 4 moves) */}
              <div
                className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden"
                style={{ paddingTop: px(6), paddingBottom: px(4) }}
              >
                <div
                  className="grid grid-cols-2 grid-rows-2 flex-1 min-h-0"
                  style={{ gap: px(5) }}
                >
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const mv = featuredMoves[slotIdx];
                    if (!mv) {
                      return <div key={`empty-slot-${slotIdx}`} aria-hidden="true" className="min-h-0" />;
                    }
                    const cat: MoveCategory = mv.category ?? (mv.power > 0 ? 'physical' : 'status');
                    return (
                      <div
                        key={mv.id}
                        className="flex flex-col min-w-0 min-h-0 overflow-hidden"
                        style={{
                          padding: `${px(4.5)}px ${px(6)}px`,
                          gap: px(2),
                          borderRadius: px(5),
                          background: 'rgba(20, 16, 10, 0.08)',
                          border: `${Math.max(1, px(1))}px solid rgba(20, 16, 10, 0.16)`
                        }}
                        title={`${mv.name} — ${CAT_SHORT[cat]} · ${mv.accuracy}% · PP ${mv.maxPp} — ${mv.description}`}
                      >
                        <div
                          className="flex items-center justify-between shrink-0"
                          style={{ gap: px(3) }}
                        >
                          <div className="flex items-center min-w-0" style={{ gap: px(3.5) }}>
                            <TypeEnergyDot type={mv.type} sizePx={px(isLarge ? 13 : 11.5)} />
                            <span
                              className="font-comic-condensed font-extrabold truncate"
                              style={{ fontSize: px(isLarge ? 11.5 : 10.2), lineHeight: 1.05 }}
                            >
                              {mv.name}
                            </span>
                          </div>
                          <span
                            className="font-mono-num font-extrabold shrink-0"
                            style={{ fontSize: px(isLarge ? 11.5 : 10.2), lineHeight: 1 }}
                          >
                            {mv.power > 0 ? mv.power : '—'}
                          </span>
                        </div>
                        <div
                          className="font-mono-num font-semibold opacity-75 truncate shrink-0"
                          style={{ fontSize: px(isLarge ? 9 : 8), lineHeight: 1.1 }}
                        >
                          {CAT_SHORT[cat]} · {mv.accuracy}% · PP {mv.maxPp}
                        </div>
                        <p
                          className="opacity-85 overflow-hidden"
                          style={{
                            fontSize: px(isLarge ? 8.8 : 7.9),
                            lineHeight: 1.18,
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical'
                          }}
                        >
                          {mv.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
                {roleLabel && (
                  <div
                    className="shrink-0 text-center font-semibold opacity-85 truncate"
                    style={{ paddingTop: px(2), fontSize: px(isLarge ? 10 : 9) }}
                  >
                    {roleLabel}
                  </div>
                )}
              </div>

              {/* Weakness / Resistance / Flip Footer */}
              <div
                className="relative z-10 mt-auto flex items-center justify-between shrink-0"
                style={{
                  paddingTop: px(6),
                  gap: px(6),
                  borderTop: `${px(2)}px solid rgba(0,0,0,0.2)`,
                  fontSize: px(isLarge ? 10.5 : 9.5),
                  lineHeight: 1
                }}
              >
                <div className="flex items-center min-w-0" style={{ gap: px(8) }}>
                  <div className="flex items-center" style={{ gap: px(4) }}>
                    <span className="font-bold opacity-75">Gyenge</span>
                    {weakPrimary ? (
                      <TypeEnergyDot type={weakPrimary} sizePx={px(13)} />
                    ) : (
                      <span className="font-bold">—</span>
                    )}
                  </div>
                  <div className="flex items-center" style={{ gap: px(4) }}>
                    <span className="font-bold opacity-75">Ellenáll</span>
                    {resistPrimary ? (
                      <TypeEnergyDot type={resistPrimary} sizePx={px(13)} />
                    ) : (
                      <span className="font-bold">—</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center shrink-0" style={{ gap: px(6) }}>
                  <span className="font-mono-num font-bold">
                    {species.dexNumber}/151 {getRarityGlyph(species, isShiny)}
                  </span>
                  {showFlipControl && (
                    <button
                      type="button"
                      onClick={handleFlip}
                      aria-label={`${species.name} kártya megfordítása`}
                      title="Hátlap mutatása (adatok és statok)"
                      className="inline-flex items-center bg-[#171d26] hover:bg-[#f5b942] text-[#f5ecd6] hover:text-[#141920] border border-[#141920] transition-colors cursor-pointer whitespace-nowrap"
                      style={{
                        gap: px(4),
                        padding: `${px(4)}px ${px(8)}px`,
                        fontSize: px(10),
                        borderRadius: px(5),
                        fontWeight: 700
                      }}
                    >
                      <RotateCw style={{ width: px(12), height: px(12) }} />
                      <span>Hátlap</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Dynamic Pointer Specular Glint */}
              {interactiveTilt && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
                  style={{
                    opacity: tilt.active ? 0.55 : 0,
                    background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.68) 0%, rgba(253,224,71,0.18) 28%, transparent 58%)`,
                    mixBlendMode: 'soft-light'
                  }}
                />
              )}
            </div>
          </div>

          {/* ════════ BACK FACE (Stats/Moves Sheet OR Classic Csövimon Crest Back) ════════ */}
          {backMode === 'brand' ? (
            <div
              onClick={handleFlip}
              className="tcg-face tcg-face-back overflow-hidden cursor-pointer"
              style={{
                borderRadius: px(isLarge ? 18 : 15),
                padding: px(isLarge ? 10 : 8),
                background: 'linear-gradient(145deg, #273e6b 0%, #152340 52%, #0e182e 100%)',
                border: `${px(3)}px solid #0e1422`,
                boxShadow: selected
                  ? `0 0 0 ${px(3)}px #f5b942, 0 ${px(24)}px ${px(48)}px rgba(0,0,0,0.68)`
                  : `0 ${px(16)}px ${px(34)}px rgba(0,0,0,0.58)`
              }}
            >
              <div
                className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden"
                style={{
                  borderRadius: px(isLarge ? 10 : 8),
                  border: `${px(2.5)}px solid #e7be3f`,
                  background:
                    'radial-gradient(circle at 50% 50%, #304d82 0%, #18294a 52%, #0e1729 100%)'
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'repeating-conic-gradient(from 0deg at 50% 50%, #f5b942 0deg 6deg, transparent 6deg 20deg)'
                  }}
                />
                <div
                  className="relative z-10 flex flex-col items-center text-center"
                  style={{ gap: px(12), paddingLeft: px(16), paddingRight: px(16) }}
                >
                  <div
                    className="font-comic-display font-extrabold tracking-wide text-[#f5ecd6]"
                    style={{
                      fontSize: px(isLarge ? 26 : 22),
                      textShadow: `0 ${px(3)}px 0 #0d121d`
                    }}
                  >
                    CSÖVIMON
                  </div>
                  <div
                    className="rounded-full bg-[#101929]/70 shadow-[0_0_24px_rgba(245,185,66,0.35)]"
                    style={{
                      padding: px(8),
                      border: `${px(2)}px solid rgba(231, 190, 63, 0.8)`
                    }}
                  >
                    <div
                      style={{
                        width: px(isLarge ? 96 : 80),
                        height: px(isLarge ? 96 : 80)
                      }}
                    >
                      <CsovimonComicMark animatePigeon className="w-full h-full" />
                    </div>
                  </div>
                  <div
                    className="font-comic-condensed font-bold tracking-[0.2em] text-[#f5b942]"
                    style={{ fontSize: px(isLarge ? 13 : 11) }}
                  >
                    BLAHA KRÓNIKÁK
                  </div>
                  {showFlipControl && (
                    <span
                      className="inline-flex items-center bg-[#f5b942] text-[#141920] font-bold"
                      style={{
                        marginTop: px(8),
                        gap: px(4),
                        padding: `${px(4)}px ${px(10)}px`,
                        fontSize: px(11),
                        borderRadius: px(5)
                      }}
                    >
                      <RotateCw style={{ width: px(12), height: px(12) }} />
                      Előlap
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div
              onClick={handleCardBodyClick}
              className="tcg-face tcg-face-back overflow-hidden"
              style={{
                borderRadius: px(isLarge ? 18 : 15),
                padding: px(isLarge ? 10 : 8),
                background: theme.frameOuter,
                border: `${px(3)}px solid ${selected ? '#fff4c2' : theme.frameBorder}`,
                boxShadow: selected
                  ? `0 0 0 ${px(3)}px #f5b942, 0 ${px(24)}px ${px(48)}px rgba(0,0,0,0.68)`
                  : `0 ${px(16)}px ${px(34)}px rgba(0,0,0,0.58)`
              }}
            >
              <div
                className="relative w-full h-full flex flex-col overflow-hidden text-zinc-900"
                style={{
                  borderRadius: px(isLarge ? 10 : 8),
                  border: `${Math.max(1, px(1.5))}px solid rgba(24, 24, 27, 0.16)`,
                  background:
                    'linear-gradient(168deg, #ffffff 0%, #fcfbf7 62%, #f4f1ea 100%)',
                  padding: isLarge
                    ? `${px(10)}px ${px(12)}px ${px(9)}px`
                    : `${px(8)}px ${px(10)}px ${px(7)}px`
                }}
              >
                {/* Back Header */}
                <div
                  className="flex items-center justify-between border-b border-zinc-200 shrink-0"
                  style={{ gap: px(8), paddingBottom: px(6) }}
                >
                  <div className="min-w-0">
                    <div
                      className="font-mono-num text-zinc-500 font-bold tracking-wide"
                      style={{ fontSize: px(9.5), lineHeight: 1 }}
                    >
                      HÁTLAP · #{String(species.dexNumber).padStart(3, '0')} · BST {bst}
                    </div>
                    <div
                      className="font-comic-display font-extrabold truncate text-zinc-950"
                      style={{
                        fontSize: px(isLarge ? 20 : 17),
                        marginTop: px(2),
                        lineHeight: 1.04
                      }}
                    >
                      {species.name}
                    </div>
                  </div>
                  <div className="flex items-center shrink-0" style={{ gap: px(4) }}>
                    <TypeEnergyDot type={species.type} sizePx={px(19)} />
                    {species.secondaryType && species.secondaryType !== species.type && (
                      <TypeEnergyDot type={species.secondaryType} sizePx={px(19)} />
                    )}
                  </div>
                </div>

                {/* Stat Hexagon + Compact Bars */}
                <div
                  className="flex items-center border-b border-zinc-200 shrink-0"
                  style={{ gap: px(8), paddingTop: px(6), paddingBottom: px(6) }}
                >
                  <div className="shrink-0">
                    <StatHexChart
                      stats={baseStats}
                      maxStat={180}
                      size={Math.round((isLarge ? 106 : 90) * s)}
                      surface="light"
                      accentColor={theme.accentHex}
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col" style={{ gap: px(4) }}>
                    {statEntries.map((st) => {
                      const pct = Math.min(100, Math.max(3, Math.round((st.val / 255) * 100)));
                      return (
                        <div key={st.label} className="flex items-center" style={{ gap: px(6) }}>
                          <span
                            className="text-zinc-600 font-semibold shrink-0"
                            style={{ fontSize: px(9.8), width: px(26), lineHeight: 1 }}
                          >
                            {st.label}
                          </span>
                          <div
                            className="flex-1 bg-zinc-200 rounded-full overflow-hidden"
                            style={{ height: px(6) }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: getStatBarColor(st.val, 160)
                              }}
                            />
                          </div>
                          <span
                            className="font-mono-num font-extrabold text-right text-zinc-900 shrink-0"
                            style={{ fontSize: px(9.8), width: px(22), lineHeight: 1 }}
                          >
                            {st.val}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Middle Info Stack (balanced rhythm, zero giant empty gaps) */}
                <div
                  className="flex-1 min-h-0 flex flex-col overflow-hidden"
                  style={{ gap: px(7), paddingTop: px(7), paddingBottom: px(6) }}
                >
                  {/* All Starting Moves (Lv.5) */}
                  <div className="shrink-0">
                    <div
                      className="font-comic-condensed font-extrabold text-zinc-800 tracking-wide"
                      style={{ fontSize: px(10.2), marginBottom: px(4), lineHeight: 1 }}
                    >
                      Kezdő mozdulatok (Lv.5)
                    </div>
                    <div className="grid grid-cols-2" style={{ gap: px(4.5) }}>
                      {starterMoves.map((mv) => (
                        <div
                          key={mv.id}
                          className="flex items-center justify-between bg-zinc-100/95 border border-zinc-200"
                          style={{
                            gap: px(4),
                            padding: `${px(4.5)}px ${px(6)}px`,
                            borderRadius: px(5)
                          }}
                          title={`${mv.name} (${mv.power > 0 ? mv.power : '—'})`}
                        >
                          <div className="flex items-center min-w-0" style={{ gap: px(4) }}>
                            <TypeEnergyDot type={mv.type} sizePx={px(11)} />
                            <span
                              className="font-comic-condensed text-zinc-900 font-bold truncate"
                              style={{ fontSize: px(9.6), lineHeight: 1.05 }}
                            >
                              {mv.name}
                            </span>
                          </div>
                          <span
                            className="font-mono-num text-zinc-800 font-extrabold shrink-0"
                            style={{ fontSize: px(9.4), lineHeight: 1 }}
                          >
                            {mv.power > 0 ? mv.power : '—'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Visual Evolution Tree (no upcoming moves) */}
                  {evoChain.length > 1 && (
                    <div
                      className="bg-stone-100/90 border border-zinc-200/90 flex flex-col shrink-0"
                      style={{
                        borderRadius: px(6),
                        padding: `${px(6)}px ${px(8)}px ${px(7)}px`,
                        gap: px(5)
                      }}
                    >
                      <div
                        className="font-comic-condensed font-extrabold text-zinc-800 tracking-wide"
                        style={{ fontSize: px(9.8), lineHeight: 1 }}
                      >
                        Fejlődési lánc
                      </div>
                      <div
                        className="flex items-start justify-between"
                        style={{ gap: px(3) }}
                      >
                        {evoChain.map((step, i) => {
                          const isCurrent = step.id === species.id;
                          const isRevealed = isEvoRevealed(step.id);
                          const artSrc = isRevealed ? STATIC_TCG_CARD_ART[step.id] : undefined;
                          const circlePx = px(isLarge ? 38 : 33);
                          return (
                            <React.Fragment key={step.id}>
                              {i > 0 && (
                                <div
                                  className="flex flex-col items-center justify-center shrink-0"
                                  style={{
                                    width: px(isLarge ? 30 : 25),
                                    height: circlePx,
                                    gap: px(1.5)
                                  }}
                                >
                                  <span
                                    className="font-mono-num font-extrabold text-amber-800 whitespace-nowrap"
                                    style={{ fontSize: px(7.6), lineHeight: 1 }}
                                  >
                                    {step.level ? `Lv.${step.level}` : '→'}
                                  </span>
                                  <div
                                    className="relative w-full flex items-center"
                                    style={{ height: px(6) }}
                                  >
                                    <div
                                      className="w-full bg-zinc-400"
                                      style={{ height: Math.max(1, px(1.5)) }}
                                    />
                                    <div
                                      aria-hidden="true"
                                      className="shrink-0"
                                      style={{
                                        width: 0,
                                        height: 0,
                                        borderTop: `${px(3)}px solid transparent`,
                                        borderBottom: `${px(3)}px solid transparent`,
                                        borderLeft: `${px(4.5)}px solid #71717a`
                                      }}
                                    />
                                  </div>
                                </div>
                              )}
                              <div
                                className="flex-1 min-w-0 flex flex-col items-center text-center"
                                style={{ gap: px(3) }}
                                title={isRevealed ? step.name : 'Ismeretlen fejlődés'}
                              >
                                <div
                                  className={`rounded-full overflow-hidden flex items-center justify-center shrink-0 ${
                                    isRevealed ? 'bg-white' : 'bg-zinc-200'
                                  }`}
                                  style={{
                                    width: circlePx,
                                    height: circlePx,
                                    border: `${px(isCurrent ? 2.5 : 1.5)}px solid ${
                                      isCurrent ? theme.accentHex : isRevealed ? '#d4d4d8' : '#a1a1aa'
                                    }`,
                                    boxShadow: isCurrent
                                      ? `0 0 0 ${px(1.5)}px rgba(24,24,27,0.12), 0 ${px(2)}px ${px(6)}px rgba(0,0,0,0.18)`
                                      : 'inset 0 1px 2px rgba(0,0,0,0.08)'
                                  }}
                                >
                                  {!isRevealed ? (
                                    <span
                                      aria-label="Ismeretlen alak"
                                      className="font-comic-display font-extrabold text-zinc-500 select-none"
                                      style={{ fontSize: px(isLarge ? 19 : 16), lineHeight: 1 }}
                                    >
                                      ?
                                    </span>
                                  ) : artSrc ? (
                                    <img
                                      src={artSrc}
                                      alt={step.name}
                                      referrerPolicy="no-referrer"
                                      draggable={false}
                                      className="w-full h-full object-cover object-top"
                                      style={
                                        isShiny
                                          ? { filter: 'hue-rotate(38deg) saturate(1.25) brightness(1.06)' }
                                          : undefined
                                      }
                                    />
                                  ) : (
                                    <CreatureSprite
                                      speciesId={step.id}
                                      isShiny={isShiny}
                                      size={Math.max(24, Math.round(circlePx * 0.92))}
                                      showSparkles={false}
                                      staticFrame
                                      className="w-[90%] h-[90%] object-contain"
                                    />
                                  )}
                                </div>
                                <span
                                  className={`font-comic-condensed w-full leading-tight break-words line-clamp-2 ${
                                    !isRevealed
                                      ? 'text-zinc-500 font-bold tracking-wider'
                                      : isCurrent
                                      ? 'text-zinc-950 font-extrabold'
                                      : 'text-zinc-600 font-semibold'
                                  }`}
                                  style={{
                                    fontSize: px(isLarge ? 8.8 : 8.1),
                                    lineHeight: 1.08
                                  }}
                                >
                                  {isRevealed ? step.name : '???'}
                                </span>
                              </div>
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Lore + Favorite Drink */}
                  <div
                    className="flex-1 min-h-0 flex flex-col justify-between bg-stone-50 border border-zinc-200/90 overflow-hidden"
                    style={{
                      borderRadius: px(6),
                      padding: `${px(6.5)}px ${px(8)}px`,
                      gap: px(4)
                    }}
                  >
                    <p
                      className="text-zinc-700 overflow-hidden"
                      style={{
                        fontSize: px(isLarge ? 10 : 9.4),
                        lineHeight: 1.32,
                        display: '-webkit-box',
                        WebkitLineClamp: 5,
                        WebkitBoxOrient: 'vertical'
                      }}
                    >
                      {species.lore}
                    </p>
                    <div
                      className="truncate text-zinc-900 font-semibold border-t border-zinc-200/80 shrink-0"
                      style={{ paddingTop: px(4), fontSize: px(9.4), lineHeight: 1.15 }}
                    >
                      <span className="text-amber-700 font-extrabold">Kedvenc:</span>{' '}
                      {species.favoriteDrink}
                    </div>
                  </div>
                </div>

                {/* Flip Back Footer */}
                <div
                  className="mt-auto border-t border-zinc-200 flex items-center justify-between shrink-0"
                  style={{ paddingTop: px(6), gap: px(8) }}
                >
                  <span
                    className="font-comic-condensed font-extrabold tracking-wider text-zinc-500"
                    style={{ fontSize: px(9.5) }}
                  >
                    CSÖVIMON TCG
                  </span>
                  {showFlipControl && (
                    <button
                      type="button"
                      onClick={handleFlip}
                      aria-label={`${species.name} kártya előlapra fordítása`}
                      className="inline-flex items-center bg-[#171d26] hover:bg-[#f5b942] text-[#f5ecd6] hover:text-[#141920] border border-[#141920] font-bold transition-colors cursor-pointer whitespace-nowrap"
                      style={{
                        gap: px(4),
                        padding: `${px(4)}px ${px(8)}px`,
                        fontSize: px(10),
                        borderRadius: px(5)
                      }}
                    >
                      <RotateCw style={{ width: px(12), height: px(12) }} />
                      <span>Előlap</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
