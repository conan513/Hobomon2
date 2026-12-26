import React, { useEffect, useRef } from 'react';
import { ZoneId } from '../types/game';
import { SeasonId, getTimeOfDayLighting } from '../utils/timeOfDay';

interface OutdoorSeasonCanvasProps {
  zoneId: ZoneId;
  season: SeasonId;
  gameMinutes: number;
  className?: string;
}

const REF_W = 1376;
const REF_H = 768;

// Deterministic PRNG so every zone's petals, leaves, and snowdrifts stay locked to exact spots
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashKey(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** A contoured surface line [x, y][] that receives cel-shaded, ink-outlined snow accumulation. */
interface ContourSnowCap {
  /** Baseline points resting directly ON the drawn surface edge (left to right). */
  pts: [number, number][];
  /** Peak thickness (px) rising above the surface edge. */
  thick: number;
  /** Slight overhang below the edge (px) for fluffy rounded lips. */
  lip?: number;
  /** Optional rounded end taper (0..1, higher = softer tapered ends). */
  taper?: number;
}

/** A closed polygon area filled with snow (e.g., sandpit, sidewalk slab snow bank, shrub mound). */
interface SnowPolygon {
  pts: [number, number][];
  /** Shade strength (0.5..1). */
  alpha?: number;
  /** True for thick outlined snow mounds (stronger ink edge). */
  outlined?: boolean;
}

/** A wind-swept pocket [cx, cy, rx, ry, density] where leaves, petals, or snow drifts gather naturally. */
type DriftPocket = [number, number, number, number, number?];

interface ZoneSeasonGeometry {
  /** Reference pixel width (default 1376; 2307 for wide scrolling panel exterior panoramas). */
  refW?: number;
  /** Top Y of main walkable ground / sidewalk (used for summer heat bake & perspective scaling). */
  groundTopY: number;
  /** Horizontal curb or wall-to-ground seam line(s) where snow/leaves/petals bank naturally. */
  seamBands: { y: number; x0: number; x1: number; thick: number; soft?: boolean }[];
  /** True for straight-on eye-level panel exterior zones. */
  frontFacing: boolean;
  /** True when the scene has NO overhanging building soffit (receives heavier open-sky snow). */
  openSky: boolean;
  /** Background/non-occluder contoured snow caps (roofs, awnings, railings, fences, signs). */
  snowCaps: ContourSnowCap[];
  /** Contoured closed snow polygons (e.g. sidewalk banks, sandpit blanket, planter bush caps). */
  snowPolys: SnowPolygon[];
  /** Y-sorted foreground occluder snow caps (rendered at the occluder's own zIndex!). */
  occluderCaps: Record<string, ContourSnowCap[]>;
  /** Optional Y-sorted closed snow polygons tied to an occluder (e.g., sandpit interior). */
  occluderPolys?: Record<string, SnowPolygon[]>;
  /** Optional small resting leaves/petals atop occluder surfaces in autumn/spring. */
  occluderDust?: Record<string, [number, number, number, number][]>;
  /** Wind-swept pockets for petals, leaves & subtle low snow banks. */
  drifts: DriftPocket[];
  /** Areas [x0, y0, x1, y1] kept relatively clear of thick ground snow (e.g. car bays, trodden center lane). */
  clearPaths?: [number, number, number, number][];
  /** Explicit pixel bands where scattered spring petals / autumn leaves sit (avoids floating on walls/cars!). */
  scatterZones: [number, number, number, number, number][];
}

const ZONE_SEASON_GEOMETRY: Partial<Record<ZoneId, ZoneSeasonGeometry>> = {
  panel_courtyard: {
    refW: 2307,
    groundTopY: 548,
    frontFacing: true,
    openSky: false,
    seamBands: [
      { y: 552, x0: 386, x1: 710, thick: 12 },
      { y: 554, x0: 798, x1: 1012, thick: 10 },
      { y: 554, x0: 1230, x1: 1600, thick: 11 },
      { y: 556, x0: 1600, x1: 1898, thick: 13 },
      { y: 552, x0: 1916, x1: 2307, thick: 12 }
    ],
    snowCaps: [
      // Entrance concrete canopy awning (shifted +430px)
      { pts: [[948, 232], [1116, 231], [1284, 232]], thick: 9, lip: 3, taper: 0.7 },
      // Blue bin slightly open lid rim (shifted +430px)
      { pts: [[731, 469], [762, 466], [788, 471]], thick: 5, lip: 2, taper: 0.8 },
      // Wooden bench backrest top (shifted +430px)
      { pts: [[804, 472], [876, 471], [930, 472]], thick: 6, lip: 2, taper: 0.72 },
      // Floral pillow top (shifted +430px)
      { pts: [[936, 460], [964, 456], [992, 462]], thick: 6, lip: 2, taper: 0.82 },
      // Electrical box top edge (shifted +430px)
      { pts: [[1350, 310], [1428, 309]], thick: 6, lip: 2, taper: 0.75 },
      // Green dumpster open slanted lid (shifted +430px)
      { pts: [[1652, 384], [1722, 391], [1786, 398]], thick: 8.5, lip: 2.5, taper: 0.7 },
      // Right corner barred iron fence top rail
      { pts: [[1918, 383], [2112, 382], [2305, 383]], thick: 5.5, lip: 2, taper: 0.8 }
    ],
    snowPolys: [
      // Organic blown snow sitting inside/atop planter bushes (shifted +430px)
      {
        pts: [
          [1352, 498], [1368, 488], [1388, 492], [1412, 480], [1434, 486],
          [1458, 478], [1478, 486], [1488, 498], [1474, 504], [1428, 502],
          [1386, 505], [1356, 504]
        ],
        alpha: 0.94,
        outlined: true
      },
      // Left edge sidewalk corner snowbank
      {
        pts: [[0, 588], [86, 594], [168, 598], [248, 608], [180, 616], [88, 620], [0, 624]],
        alpha: 0.95,
        outlined: true
      },
      // Right edge sidewalk corner snowbank
      {
        pts: [[2042, 606], [2124, 598], [2216, 594], [2307, 590], [2307, 622], [2200, 620], [2088, 616]],
        alpha: 0.95,
        outlined: true
      },
      // Foreground left edge snowbank
      {
        pts: [[0, 704], [96, 710], [198, 724], [296, 738], [388, 756], [412, 768], [0, 768]],
        alpha: 0.96,
        outlined: true
      },
      // Foreground right edge snowbank
      {
        pts: [[1896, 768], [1948, 744], [2048, 726], [2174, 712], [2307, 702], [2307, 768]],
        alpha: 0.96,
        outlined: true
      }
    ],
    occluderCaps: {},
    drifts: [
      [190, 568, 134, 22, 1.0],
      [570, 568, 128, 22, 1.0],
      [858, 566, 118, 18, 0.85],
      [1412, 568, 124, 20, 0.9],
      [1686, 570, 128, 22, 1.0],
      [2120, 568, 138, 22, 1.0],
      [148, 736, 148, 26, 1.1],
      [2156, 734, 152, 26, 1.1]
    ],
    scatterZones: [
      [0, 560, 2307, 764, 1.0]
    ]
  },

  panel_storage: {
    refW: 2307,
    groundTopY: 548,
    frontFacing: true,
    openSky: false,
    seamBands: [
      { y: 552, x0: 0, x1: 420, thick: 12 },
      { y: 552, x0: 430, x1: 740, thick: 12 },
      { y: 554, x0: 990, x1: 1290, thick: 9 },
      { y: 554, x0: 1484, x1: 1806, thick: 13 },
      { y: 554, x0: 1995, x1: 2307, thick: 12 }
    ],
    snowCaps: [
      // Top frame of locked wire-mesh gate (shifted +430px)
      { pts: [[806, 224], [1065, 223], [1324, 224]], thick: 8, lip: 2.5, taper: 0.65 },
      // Grey recycling bin top rim (shifted +430px)
      { pts: [[1398, 495], [1440, 493], [1480, 495]], thick: 6, lip: 2, taper: 0.75 },
      // Right ash bin rim (shifted +430px)
      { pts: [[1700, 488], [1725, 487], [1748, 488]], thick: 4.5, lip: 1.5, taper: 0.8 },
      // Right wall pipe top (shifted +430px)
      { pts: [[1668, 412], [1806, 412]], thick: 5, lip: 2, taper: 0.6 },
      // Wooden pallet top edges (shifted +430px)
      { pts: [[692, 449], [766, 449]], thick: 5, lip: 1.5, taper: 0.8 },
      // Right wing rusted locked cabinet top
      { pts: [[1824, 420], [1898, 419], [1974, 420]], thick: 7, lip: 2.2, taper: 0.72 }
    ],
    snowPolys: [
      // Low sidewalk corner snowbank left edge
      {
        pts: [[0, 590], [88, 596], [184, 604], [254, 612], [164, 618], [68, 622], [0, 624]],
        alpha: 0.95,
        outlined: true
      },
      // Low sidewalk corner snowbank right edge
      {
        pts: [[2042, 608], [2128, 600], [2216, 594], [2307, 592], [2307, 624], [2204, 622], [2098, 618]],
        alpha: 0.95,
        outlined: true
      },
      // Foreground left/right sidewalk snow corners
      {
        pts: [[0, 706], [116, 714], [224, 728], [326, 744], [396, 768], [0, 768]],
        alpha: 0.96,
        outlined: true
      },
      {
        pts: [[1918, 768], [1996, 740], [2112, 724], [2222, 712], [2307, 704], [2307, 768]],
        alpha: 0.96,
        outlined: true
      }
    ],
    occluderCaps: {},
    drifts: [
      [182, 572, 138, 22, 1.0],
      [588, 572, 132, 22, 1.0],
      [916, 568, 128, 18, 0.85],
      [1318, 572, 132, 20, 0.9],
      [1664, 568, 136, 22, 1.0],
      [2120, 570, 140, 22, 1.0],
      [148, 738, 148, 26, 1.1],
      [2156, 736, 148, 26, 1.1]
    ],
    scatterZones: [
      [0, 562, 2307, 764, 1.0]
    ]
  },

  panel_parking: {
    refW: 2307,
    groundTopY: 600,
    frontFacing: true,
    openSky: false,
    seamBands: [
      // Broken natural curb snow ridges across all wide bays
      { y: 600, x0: 0, x1: 215, thick: 12, soft: true },
      { y: 600, x0: 365, x1: 665, thick: 12, soft: true },
      { y: 601, x0: 728, x1: 882, thick: 10, soft: true },
      { y: 601, x0: 1366, x1: 1556, thick: 11, soft: true },
      { y: 601, x0: 1940, x1: 2210, thick: 12, soft: true }
    ],
    snowCaps: [
      // Continuous left wing + center corrugated garage roofs
      { pts: [[0, 338], [220, 338], [430, 338], [620, 337], [830, 337], [946, 338]], thick: 8.5, lip: 2.5, taper: 0.35 },
      // Center-right corrugated garage roof (shifted +430px)
      { pts: [[1460, 353], [1520, 344], [1616, 344], [1710, 344]], thick: 7.5, lip: 2.5, taper: 0.5 },
      // Nemzeti Dohánybolt left eave, raised signboard top, and right eave
      { pts: [[1808, 344], [1846, 344]], thick: 6.5, lip: 2, taper: 0.6 },
      { pts: [[1846, 327], [2050, 326], [2254, 327]], thick: 7.5, lip: 2.2, taper: 0.45 },
      { pts: [[2254, 344], [2292, 344]], thick: 6.5, lip: 2, taper: 0.6 },
      // Tilted blue "P" parking sign top (shifted +430px)
      { pts: [[949, 287], [970, 284], [992, 282]], thick: 6.5, lip: 2, taper: 0.85 },
      // Wire-mesh fence top bar (shifted +430px)
      { pts: [[1714, 372], [1764, 371], [1806, 372]], thick: 6, lip: 2, taper: 0.55 }
    ],
    snowPolys: [
      // Left wing curb snowbank
      {
        pts: [
          [0, 590], [68, 595], [142, 591], [224, 597], [308, 594], [380, 600],
          [346, 616], [244, 618], [136, 622], [52, 620], [0, 626]
        ],
        alpha: 0.96,
        outlined: true
      },
      // Center-left curb snowbank (shifted +430px)
      {
        pts: [
          [430, 588], [478, 594], [538, 590], [606, 596], [674, 594], [740, 599], [804, 596], [872, 602],
          [852, 616], [778, 614], [698, 619], [616, 615], [534, 621], [468, 620], [430, 626]
        ],
        alpha: 0.96,
        outlined: true
      },
      // Center-right curb snowbank (shifted +430px)
      {
        pts: [
          [1358, 598], [1408, 593], [1468, 597], [1526, 593], [1562, 600],
          [1546, 615], [1488, 614], [1432, 619], [1374, 614], [1346, 608]
        ],
        alpha: 0.96,
        outlined: true
      },
      // Right wing curb snowbank along base of Nemzeti Dohánybolt (clear of doorway)
      {
        pts: [
          [1920, 600], [1998, 597], [2088, 600], [2188, 597], [2307, 599],
          [2307, 620], [2184, 616], [2048, 619], [1938, 612]
        ],
        alpha: 0.96,
        outlined: true
      },
      // Sculpted foreground sidewalk left corner snowbank
      {
        pts: [
          [0, 694], [76, 700], [148, 714], [228, 718], [304, 734], [382, 744], [432, 768], [0, 768]
        ],
        alpha: 0.96,
        outlined: true
      },
      // Sculpted foreground sidewalk right corner snowbank
      {
        pts: [
          [1874, 768], [1932, 744], [2008, 734], [2088, 718], [2168, 712], [2242, 700], [2307, 694], [2307, 768]
        ],
        alpha: 0.96,
        outlined: true
      }
    ],
    // Exact Y-sorted vehicle & sign caps rendered AT each occluder's zIndex (shifted +430px)!
    occluderCaps: {
      parking_lada: [
        { pts: [[578, 476], [606, 473], [636, 470]], thick: 6, lip: 2, taper: 0.85 },
        { pts: [[684, 424], [742, 420], [802, 424]], thick: 8.5, lip: 2.5, taper: 0.82 },
        { pts: [[856, 466], [906, 470], [953, 476]], thick: 6.5, lip: 2, taper: 0.86 }
      ],
      parking_golf: [
        { pts: [[1072, 424], [1126, 420], [1178, 423]], thick: 8.5, lip: 2.5, taper: 0.85 },
        { pts: [[1216, 462], [1266, 470], [1312, 478]], thick: 6.5, lip: 2, taper: 0.86 }
      ],
      parking_reserved_sign: [
        { pts: [[1268, 523], [1288, 522], [1306, 523]], thick: 4.5, lip: 1.5, taper: 0.85 }
      ],
      parking_van: [
        { pts: [[1436, 392], [1548, 389], [1664, 391]], thick: 10, lip: 3, taper: 0.78 },
        { pts: [[1375, 459], [1401, 456], [1426, 453]], thick: 5.5, lip: 1.8, taper: 0.85 }
      ]
    },
    occluderDust: {
      parking_lada: [[725, 423, 18, 6], [898, 468, 16, 5]],
      parking_golf: [[1124, 422, 16, 6], [1260, 469, 14, 5]],
      parking_van: [[1510, 391, 24, 7], [1610, 391, 20, 6]]
    },
    drifts: [
      [182, 608, 126, 16, 0.9],
      [548, 608, 118, 16, 0.9],
      [888, 608, 108, 14, 0.8],
      [1426, 608, 114, 15, 0.9],
      [1706, 608, 116, 16, 1.0],
      [2120, 608, 134, 16, 1.0],
      [166, 738, 158, 26, 1.1],
      [2138, 736, 162, 26, 1.1]
    ],
    // Keep petals/leaves focused on the sidewalk + edge curb + open garage bays & asphalt gaps (stop before trafik booth)
    scatterZones: [
      [0, 604, 2307, 764, 1.0],
      [0, 520, 575, 602, 0.55],
      [955, 520, 1046, 602, 0.55],
      [1325, 520, 1386, 602, 0.5],
      [1685, 520, 1800, 602, 0.55]
    ]
  },

  panel_playground: {
    refW: 2307,
    groundTopY: 468,
    frontFacing: true,
    openSky: true,
    seamBands: [
      // Fence concrete wall base seam across full 2307px panorama
      { y: 468, x0: 0, x1: 1056, thick: 14 },
      { y: 468, x0: 1184, x1: 2307, thick: 14 },
      // Broken natural sidewalk curb snow ridges
      { y: 602, x0: 0, x1: 680, thick: 12, soft: true },
      { y: 602, x0: 820, x1: 1260, thick: 11, soft: true },
      { y: 602, x0: 1460, x1: 2307, thick: 12, soft: true }
    ],
    snowCaps: [
      // Left concrete fence wall top ledges (extended left + shifted +430px)
      { pts: [[0, 362], [320, 362], [658, 362]], thick: 7, lip: 2, taper: 0.45 },
      { pts: [[896, 362], [976, 362], [1054, 362]], thick: 7, lip: 2, taper: 0.5 },
      // Right concrete fence wall top ledges (shifted +430px + extended right)
      { pts: [[1184, 362], [1220, 362], [1256, 362]], thick: 7, lip: 2, taper: 0.5 },
      { pts: [[1512, 362], [1880, 362], [2307, 362]], thick: 7, lip: 2, taper: 0.45 },
      // Lamp post lantern peaked roof caps (center two shifted +430px + right wing lamp)
      { pts: [[621, 152], [642, 136], [663, 152]], thick: 5, lip: 1.5, taper: 0.85 },
      { pts: [[1565, 152], [1586, 136], [1607, 152]], thick: 5, lip: 1.5, taper: 0.85 },
      { pts: [[2069, 152], [2090, 136], [2111, 152]], thick: 5, lip: 1.5, taper: 0.85 },
      // Seesaw plank (shifted +430px)
      { pts: [[508, 456], [646, 508], [782, 558]], thick: 5.5, lip: 1.5, taper: 0.82 }
    ],
    snowPolys: [
      // Left wing snowbank hugging park fence & bushes
      {
        pts: [
          [0, 466], [142, 470], [286, 466], [430, 468], [430, 514], [286, 504], [140, 510], [0, 516]
        ],
        alpha: 0.94,
        outlined: true
      },
      // Center-left snowbank hugging bushes & back wall (shifted +430px)
      {
        pts: [
          [430, 466], [508, 468], [592, 474], [674, 488], [756, 492], [816, 504],
          [772, 520], [678, 514], [586, 502], [498, 506], [430, 518]
        ],
        alpha: 0.94,
        outlined: true
      },
      // Left sidewalk corner drift hugging concrete seam
      {
        pts: [
          [0, 582], [148, 586], [296, 580], [430, 582], [582, 580], [658, 588], [728, 594], [774, 602],
          [698, 608], [568, 606], [386, 610], [186, 610], [0, 614]
        ],
        alpha: 0.95,
        outlined: true
      },
      // Right snow drift tucked behind swing & bushes (shifted +430px + extended right)
      {
        pts: [
          [1186, 472], [1278, 470], [1366, 476], [1454, 472], [1554, 474], [1664, 466], [1980, 468], [2307, 466],
          [2307, 514], [1960, 504], [1688, 502], [1574, 510], [1448, 504], [1318, 506], [1204, 502]
        ],
        alpha: 0.94,
        outlined: true
      },
      // Low wavy drift along right curb below bench & bin (shifted +430px + extended right)
      {
        pts: [
          [1242, 598], [1342, 592], [1458, 596], [1582, 592], [1768, 594], [2060, 590], [2307, 588],
          [2307, 614], [2040, 610], [1676, 610], [1536, 612], [1394, 610], [1254, 608]
        ],
        alpha: 0.95,
        outlined: true
      },
      // Bush top snow pillows resting directly on bush crowns (shifted +430px)
      {
        pts: [[430, 424], [468, 412], [518, 420], [568, 434], [598, 446], [548, 448], [488, 442], [430, 444]],
        alpha: 0.94,
        outlined: true
      },
      {
        pts: [[1632, 432], [1678, 412], [1732, 398], [1806, 394], [1806, 424], [1728, 430], [1658, 442]],
        alpha: 0.94,
        outlined: true
      },
      // Foreground sidewalk corner banks (keeping trodden center clear!)
      {
        pts: [[0, 700], [116, 708], [228, 722], [326, 736], [408, 752], [448, 768], [0, 768]],
        alpha: 0.96,
        outlined: true
      },
      {
        pts: [[1868, 768], [1936, 746], [2028, 730], [2128, 718], [2222, 706], [2307, 698], [2307, 768]],
        alpha: 0.96,
        outlined: true
      }
    ],
    // Exact Y-sorted snow caps on playground equipment (shifted +430px)!
    occluderCaps: {
      playground_climber: [
        { pts: [[698, 304], [732, 287], [772, 288], [802, 302]], thick: 5.5, lip: 1.5, taper: 0.85 },
        { pts: [[742, 302], [782, 286], [822, 289], [852, 304]], thick: 5.5, lip: 1.5, taper: 0.85 }
      ],
      playground_swing: [
        { pts: [[1255, 291], [1378, 290], [1500, 291]], thick: 7, lip: 2, taper: 0.78 },
        { pts: [[1298, 456], [1328, 457], [1354, 456]], thick: 4, lip: 1, taper: 0.85 },
        { pts: [[1386, 444], [1422, 448], [1454, 451]], thick: 4, lip: 1, taper: 0.85 }
      ],
      playground_bench: [
        { pts: [[1398, 476], [1504, 475], [1612, 476]], thick: 6.5, lip: 2, taper: 0.75 },
        { pts: [[1398, 524], [1522, 523], [1648, 524]], thick: 5.5, lip: 1.5, taper: 0.75 }
      ],
      playground_bin: [
        { pts: [[1658, 466], [1698, 465], [1736, 468]], thick: 6.5, lip: 2, taper: 0.78 }
      ]
    },
    occluderPolys: {
      playground_sandpit: [
        {
          pts: [
            [838, 548], [916, 504], [1084, 504], [1046, 548],
            [992, 544], [934, 550], [876, 546]
          ],
          alpha: 0.96,
          outlined: true
        }
      ]
    },
    drifts: [
      [186, 566, 138, 24, 1.0],
      [576, 566, 134, 24, 1.0],
      [822, 586, 128, 22, 0.9],
      [1186, 536, 124, 22, 0.85],
      [1512, 588, 148, 24, 1.0],
      [2080, 568, 152, 24, 1.0],
      [162, 738, 156, 28, 1.1],
      [2144, 736, 156, 28, 1.1]
    ],
    scatterZones: [
      [0, 472, 2307, 764, 1.15]
    ]
  },

  blaha: {
    groundTopY: 168,
    frontFacing: false,
    openSky: true,
    seamBands: [],
    snowCaps: [],
    snowPolys: [
      { pts: [[0, 170], [220, 180], [286, 232], [176, 266], [0, 272]], alpha: 0.56, outlined: true },
      { pts: [[1096, 174], [1376, 170], [1376, 272], [1166, 260], [1082, 222]], alpha: 0.56, outlined: true },
      { pts: [[0, 566], [192, 578], [286, 636], [240, 728], [0, 742]], alpha: 0.62, outlined: true },
      { pts: [[1088, 744], [1062, 650], [1174, 582], [1376, 568], [1376, 744]], alpha: 0.62, outlined: true }
    ],
    occluderCaps: {
      tram_shelter_roof: [
        { pts: [[760, 185], [832, 183], [904, 185]], thick: 8, lip: 2.5, taper: 0.7 }
      ]
    },
    drifts: [
      [140, 210, 160, 42, 1.0],
      [1240, 210, 160, 42, 1.0],
      [158, 648, 195, 52, 1.1],
      [1222, 648, 195, 52, 1.1]
    ],
    scatterZones: [
      [0, 175, 1376, 756, 1.1]
    ]
  },

  kobanya: {
    groundTopY: 184,
    frontFacing: false,
    openSky: true,
    seamBands: [],
    snowCaps: [],
    snowPolys: [
      { pts: [[0, 188], [250, 194], [304, 248], [166, 290], [0, 298]], alpha: 0.58, outlined: true },
      { pts: [[1112, 192], [1376, 188], [1376, 300], [1188, 286], [1090, 242]], alpha: 0.58, outlined: true },
      { pts: [[0, 594], [220, 610], [298, 686], [238, 768], [0, 768]], alpha: 0.64, outlined: true }
    ],
    occluderCaps: {},
    drifts: [
      [150, 240, 180, 48, 1.0],
      [1210, 240, 180, 48, 1.0],
      [172, 668, 192, 54, 1.1]
    ],
    scatterZones: [
      [0, 188, 1376, 758, 1.15]
    ]
  },

  hortobagy: {
    groundTopY: 190,
    frontFacing: false,
    openSky: true,
    seamBands: [],
    snowCaps: [],
    snowPolys: [
      { pts: [[0, 192], [290, 200], [342, 266], [204, 316], [0, 326]], alpha: 0.62, outlined: true },
      { pts: [[1076, 200], [1376, 192], [1376, 336], [1166, 322], [1052, 268]], alpha: 0.62, outlined: true },
      { pts: [[0, 586], [236, 598], [326, 672], [268, 768], [0, 768]], alpha: 0.66, outlined: true },
      { pts: [[1040, 768], [1028, 676], [1142, 596], [1376, 582], [1376, 768]], alpha: 0.66, outlined: true }
    ],
    occluderCaps: {},
    drifts: [
      [210, 260, 210, 52, 1.0],
      [1180, 280, 210, 52, 1.0],
      [216, 648, 220, 56, 1.1],
      [1156, 654, 210, 54, 1.1]
    ],
    scatterZones: [
      [0, 192, 1376, 758, 1.25]
    ]
  },

  matra_balaton: {
    groundTopY: 185,
    frontFacing: false,
    openSky: true,
    seamBands: [],
    snowCaps: [],
    snowPolys: [
      { pts: [[0, 186], [248, 196], [298, 252], [168, 294], [0, 304]], alpha: 0.6, outlined: true },
      { pts: [[1102, 190], [1376, 186], [1376, 302], [1182, 286], [1082, 240]], alpha: 0.6, outlined: true },
      { pts: [[0, 590], [220, 608], [296, 682], [224, 768], [0, 768]], alpha: 0.65, outlined: true }
    ],
    occluderCaps: {},
    drifts: [
      [180, 235, 190, 48, 1.0],
      [1200, 235, 190, 48, 1.0],
      [196, 658, 200, 52, 1.1]
    ],
    scatterZones: [
      [0, 186, 1376, 758, 1.2]
    ]
  }
};

/** Builds a smooth closed SVG/Canvas contour polygon for a cel-shaded snow cap resting flush on `cap.pts`. */
function buildContourCapPath(cap: ContourSnowCap, seed: number): { top: [number, number][]; bot: [number, number][] } {
  const { pts, thick, lip = 2, taper = 0.8 } = cap;
  const rand = mulberry32(seed);
  // Resample polyline uniformly for natural bumpy snow mounding
  const samples = Math.max(8, Math.min(28, Math.round(
    pts.reduce((acc, p, i) => (i === 0 ? 0 : acc + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])), 0) / 14
  )));
  const segLens: number[] = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segLens.push(total);
  }
  const sampleAt = (t: number): [number, number] => {
    const d = t * total;
    for (let i = 1; i < segLens.length; i++) {
      if (d <= segLens[i] || i === segLens.length - 1) {
        const span = Math.max(0.001, segLens[i] - segLens[i - 1]);
        const u = (d - segLens[i - 1]) / span;
        return [
          pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u,
          pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u
        ];
      }
    }
    return pts[pts.length - 1];
  };

  const top: [number, number][] = [];
  const bot: [number, number][] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const [bx, by] = sampleAt(t);
    // Smooth organic sine envelope tapering neatly down at both ends (zero chopped rectangular edges!)
    const edgeEnv = Math.pow(Math.sin(t * Math.PI), 0.55 * taper + 0.15);
    const wave = 0.68 + 0.24 * Math.sin(t * Math.PI * (3 + Math.floor(rand() * 2))) + rand() * 0.22;
    const h = thick * edgeEnv * wave;
    const l = lip * (0.2 + 0.8 * edgeEnv) * (0.7 + rand() * 0.5);
    top.push([bx, by - h]);
    bot.push([bx, by + l]);
  }
  return { top, bot };
}

function traceSmoothPolygon(ctx: CanvasRenderingContext2D, pts: [number, number][]) {
  if (pts.length < 3) return;
  ctx.beginPath();
  const last = pts[pts.length - 1];
  const first = pts[0];
  ctx.moveTo((last[0] + first[0]) * 0.5, (last[1] + first[1]) * 0.5);
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i];
    const next = pts[(i + 1) % pts.length];
    ctx.quadraticCurveTo(cur[0], cur[1], (cur[0] + next[0]) * 0.5, (cur[1] + next[1]) * 0.5);
  }
  ctx.closePath();
}

function ptsToSmoothSvgPath(pts: [number, number][]): string {
  if (pts.length < 3) return '';
  const last = pts[pts.length - 1];
  const first = pts[0];
  let d = `M ${((last[0] + first[0]) * 0.5).toFixed(1)} ${((last[1] + first[1]) * 0.5).toFixed(1)}`;
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i];
    const next = pts[(i + 1) % pts.length];
    d += ` Q ${cur[0].toFixed(1)} ${cur[1].toFixed(1)} ${((cur[0] + next[0]) * 0.5).toFixed(1)} ${((cur[1] + next[1]) * 0.5).toFixed(1)}`;
  }
  return `${d} Z`;
}

function drawCelSnowCap(ctx: CanvasRenderingContext2D, cap: ContourSnowCap, seed: number) {
  const { top, bot } = buildContourCapPath(cap, seed);
  const loop = [...top, ...bot.slice().reverse()];

  // Soft contact drop shadow directly beneath the snow lip
  ctx.save();
  ctx.translate(0, 1.8);
  traceSmoothPolygon(ctx, loop);
  ctx.fillStyle = 'rgba(22, 34, 52, 0.34)';
  ctx.fill();
  ctx.restore();

  // Cel-shaded cool-blue-to-crisp-white snow body
  const minY = Math.min(...top.map((p) => p[1]));
  const maxY = Math.max(...bot.map((p) => p[1]));
  const g = ctx.createLinearGradient(0, minY, 0, maxY + 1);
  g.addColorStop(0, '#eef5fc');
  g.addColorStop(0.58, '#d4e2f2');
  g.addColorStop(1, '#9fb6cf');

  traceSmoothPolygon(ctx, loop);
  ctx.fillStyle = g;
  ctx.fill();

  // Crisp subtle top specular rim inside the cap
  ctx.save();
  traceSmoothPolygon(ctx, loop);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  top.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y + 1.2) : ctx.lineTo(x, y + 1.2)));
  ctx.stroke();
  ctx.restore();

  // Comic dark ink outline matching the HD-2D background art!
  traceSmoothPolygon(ctx, loop);
  ctx.strokeStyle = 'rgba(26, 34, 44, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawCelSnowPoly(ctx: CanvasRenderingContext2D, poly: SnowPolygon) {
  const { pts, alpha = 0.96, outlined = true } = poly;
  // Snowbanks MUST read as solid, matte, powdery 3D drifts — never translucent water puddles!
  const solidAlpha = Math.max(0.92, alpha);
  const minY = Math.min(...pts.map((p) => p[1]));
  const maxY = Math.max(...pts.map((p) => p[1]));
  const minX = Math.min(...pts.map((p) => p[0]));
  const maxX = Math.max(...pts.map((p) => p[0]));
  const spanH = Math.max(8, maxY - minY);

  // 1. Crisp grounded dark contact shadow directly underneath the snowbank volume
  ctx.save();
  ctx.translate(0, 3);
  traceSmoothPolygon(ctx, pts);
  ctx.fillStyle = 'rgba(18, 26, 36, 0.44)';
  ctx.fill();
  ctx.restore();

  // 2. Solid opaque vertical shaded base wall (gives instant 3D thickness like real piled snow!)
  ctx.save();
  traceSmoothPolygon(ctx, pts);
  const baseG = ctx.createLinearGradient(0, minY, 0, maxY + 1);
  baseG.addColorStop(0, `rgba(222, 234, 246, ${solidAlpha.toFixed(3)})`);
  baseG.addColorStop(0.55, `rgba(196, 214, 234, ${solidAlpha.toFixed(3)})`);
  baseG.addColorStop(1, `rgba(150, 174, 200, ${solidAlpha.toFixed(3)})`);
  ctx.fillStyle = baseG;
  ctx.fill();

  // 3. Raised bright matte white top snow crust clipped inside the drift silhouette
  ctx.clip();
  ctx.save();
  ctx.translate(0, -Math.max(2.5, Math.min(7, spanH * 0.22)));
  traceSmoothPolygon(ctx, pts);
  const topG = ctx.createLinearGradient(0, minY, 0, maxY);
  topG.addColorStop(0, '#f4f8fc');
  topG.addColorStop(0.7, '#e4edf6');
  topG.addColorStop(1, '#cfdceb');
  ctx.fillStyle = topG;
  ctx.fill();
  ctx.restore();

  // 4. Subtle sculpted comic drift-contour lines & powdery dry stipple inside the bank
  const pr = mulberry32(Math.round(minX * 13 + minY * 7 + pts.length * 31));
  ctx.strokeStyle = 'rgba(128, 152, 180, 0.36)';
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  const ridges = Math.max(1, Math.min(4, Math.floor((maxX - minX) / 140)));
  for (let i = 0; i < ridges; i++) {
    const rx = minX + ((i + 0.22 + pr() * 0.45) / ridges) * (maxX - minX);
    const ry = minY + spanH * (0.35 + pr() * 0.32);
    const rw = 18 + pr() * 26;
    ctx.beginPath();
    ctx.moveTo(rx - rw * 0.5, ry + 2);
    ctx.quadraticCurveTo(rx, ry - 4 - pr() * 3, rx + rw * 0.5, ry + 1);
    ctx.stroke();
  }

  // Dry powdery white grain highlights scattered across the top snow crust
  const grains = Math.max(14, Math.min(60, Math.round((maxX - minX) * 0.14)));
  for (let i = 0; i < grains; i++) {
    const gx = minX + pr() * (maxX - minX);
    const gy = minY + pr() * (spanH * 0.78);
    ctx.fillStyle = pr() > 0.35 ? 'rgba(255, 255, 255, 0.78)' : 'rgba(148, 170, 196, 0.42)';
    const sz = pr() > 0.7 ? 2.2 : 1.4;
    ctx.fillRect(Math.round(gx), Math.round(gy), sz, sz);
  }
  ctx.restore();

  // 5. Crisp dark comic ink outline matching the game's HD-2D illustration style
  if (outlined) {
    traceSmoothPolygon(ctx, pts);
    ctx.strokeStyle = 'rgba(24, 34, 46, 0.80)';
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  // 6. Small crumbly dry snow tufts breaking outward along the drift perimeter (kills smooth puddle look!)
  const rimRand = mulberry32(Math.round(minX * 29 + maxY * 11));
  const tufts = Math.max(6, Math.min(18, Math.round(pts.length * 1.4)));
  for (let i = 0; i < tufts; i++) {
    const p = pts[Math.floor(rimRand() * pts.length)];
    const tx = p[0] + (rimRand() - 0.5) * 18;
    const ty = p[1] + (rimRand() - 0.45) * 9;
    const r = 1.3 + rimRand() * 1.8;
    ctx.fillStyle = '#e7eff8';
    ctx.strokeStyle = 'rgba(26, 36, 48, 0.58)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(tx, ty, r * 1.35, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

const staticLayerCache = new Map<string, HTMLCanvasElement>();

function pickInScatterZones(
  zones: [number, number, number, number, number][],
  rand: () => number
): [number, number] {
  let totalW = 0;
  for (const [, , , , w] of zones) totalW += w;
  let r = rand() * totalW;
  for (const [x0, y0, x1, y1, w] of zones) {
    r -= w;
    if (r <= 0) {
      return [
        x0 + rand() * (x1 - x0),
        y0 + Math.pow(rand(), 0.9) * (y1 - y0)
      ];
    }
  }
  const [x0, y0, x1, y1] = zones[0];
  return [x0 + rand() * (x1 - x0), y0 + rand() * (y1 - y0)];
}

function getStaticSeasonCanvas(zoneId: ZoneId, season: SeasonId): HTMLCanvasElement | null {
  const geo = ZONE_SEASON_GEOMETRY[zoneId];
  if (!geo || season === 'summer') return null;
  const refW = geo.refW ?? REF_W;
  const wideScale = refW / REF_W;
  const cacheKey = `v5|${zoneId}|${season}`;
  const existing = staticLayerCache.get(cacheKey);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = refW;
  c.height = REF_H;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  const rand = mulberry32(hashKey(cacheKey));
  const gy0 = geo.groundTopY;
  const gh = REF_H - gy0;

  if (season === 'spring') {
    const petalCols = ['#f6c1d5', '#ef9dbb', '#fff1f5', '#e8b0cc', '#e5bddb', '#d9eecc'];
    const baseCount = Math.round((geo.frontFacing ? 175 : 220) * wideScale);

    // 1. Subtle soft morning-green & warm blossom tint below horizon (gradual feathered top!)
    const tint = ctx.createLinearGradient(0, Math.max(0, gy0 - 40), 0, REF_H);
    tint.addColorStop(0, 'rgba(218, 240, 200, 0)');
    tint.addColorStop(0.25, 'rgba(218, 238, 198, 0.06)');
    tint.addColorStop(1, 'rgba(232, 198, 218, 0.08)');
    ctx.fillStyle = tint;
    ctx.fillRect(0, Math.max(0, gy0 - 40), refW, REF_H - Math.max(0, gy0 - 40));

    const drawPetal = (px: number, py: number, w: number, h: number, ang: number, col: string) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      // Ground shadow
      ctx.fillStyle = 'rgba(20, 24, 30, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0.9, 1.3, w * 0.56, h * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      // Ink-outlined petal matching comic art style
      ctx.fillStyle = col;
      ctx.strokeStyle = 'rgba(42, 28, 36, 0.55)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-w * 0.55, 0);
      ctx.quadraticCurveTo(0, -h * 0.9, w * 0.55, -h * 0.08);
      ctx.quadraticCurveTo(0, h * 0.82, -w * 0.55, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    // 2. Tiny fresh green moss/sprouts poking near seams
    for (const band of geo.seamBands) {
      const tufts = Math.round((band.x1 - band.x0) / 140);
      for (let i = 0; i < tufts; i++) {
        const tx = band.x0 + 24 + rand() * (band.x1 - band.x0 - 48);
        const ty = band.y + 1 + rand() * 4;
        ctx.fillStyle = rand() > 0.5 ? '#6e9a4e' : '#58823e';
        ctx.strokeStyle = 'rgba(22, 30, 18, 0.6)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(tx - 4, ty);
        ctx.lineTo(tx - 2, ty - 5 - rand() * 3);
        ctx.lineTo(tx + 1, ty);
        ctx.lineTo(tx + 4, ty - 4 - rand() * 3);
        ctx.lineTo(tx + 6, ty);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // 3. Scattered petals restricted strictly to walkable scatterZones
    for (let i = 0; i < baseCount; i++) {
      const [px, py] = pickInScatterZones(geo.scatterZones, rand);
      const depth = Math.max(0, Math.min(1, (py - gy0) / Math.max(1, gh)));
      const w = (3.4 + rand() * 4.2) * (0.72 + depth * 0.62);
      const h = (1.8 + rand() * 2.2) * (0.72 + depth * 0.52);
      drawPetal(px, py, w, h, (rand() - 0.5) * 1.8, petalCols[Math.floor(rand() * petalCols.length)]);
    }

    // 4. Denser blossom drifts tucked along seams & wind corners
    for (const [cx, cy, rx, ry, dens = 1] of geo.drifts) {
      const cnt = Math.round((24 + rand() * 14) * dens);
      for (let i = 0; i < cnt; i++) {
        const a = rand() * Math.PI * 2;
        const r = Math.pow(rand(), 0.62);
        const px = cx + Math.cos(a) * rx * r;
        const py = Math.max(gy0 - 20, Math.min(REF_H - 4, cy + Math.sin(a) * ry * r));
        drawPetal(px, py, 3.6 + rand() * 4.4, 2.0 + rand() * 2.2, (rand() - 0.5) * 2.0, petalCols[Math.floor(rand() * petalCols.length)]);
      }
    }
  } else if (season === 'autumn') {
    const leafCols = ['#cf8b2c', '#b95c24', '#8e3924', '#9e6f32', '#6e5c34', '#d9a446', '#7a3f22'];
    const baseCount = Math.round((geo.frontFacing ? 175 : 230) * wideScale);

    // 1. Feathered damp amber-ochre autumn wash (no hard horizontal edge!)
    const tint = ctx.createLinearGradient(0, Math.max(0, gy0 - 44), 0, REF_H);
    tint.addColorStop(0, 'rgba(138, 78, 30, 0)');
    tint.addColorStop(0.28, 'rgba(132, 74, 28, 0.09)');
    tint.addColorStop(1, 'rgba(86, 44, 20, 0.14)');
    ctx.fillStyle = tint;
    ctx.fillRect(0, Math.max(0, gy0 - 44), refW, REF_H - Math.max(0, gy0 - 44));

    const drawLeaf = (px: number, py: number, size: number, ang: number, col: string) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      // Ground shadow
      ctx.fillStyle = 'rgba(18, 12, 8, 0.30)';
      ctx.beginPath();
      ctx.ellipse(1.2, 1.8, size * 0.72, size * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ink-outlined cel-shaded autumn leaf (slightly lobed oak/maple silhouette!)
      ctx.fillStyle = col;
      ctx.strokeStyle = 'rgba(26, 16, 10, 0.74)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-size * 0.8, 0);
      ctx.quadraticCurveTo(-size * 0.35, -size * 0.56, 0, -size * 0.34);
      ctx.quadraticCurveTo(size * 0.38, -size * 0.52, size * 0.8, 0);
      ctx.quadraticCurveTo(size * 0.38, size * 0.48, 0, size * 0.34);
      ctx.quadraticCurveTo(-size * 0.35, size * 0.52, -size * 0.8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny crisp center vein
      ctx.strokeStyle = 'rgba(255, 224, 158, 0.35)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-size * 0.62, 0);
      ctx.lineTo(size * 0.52, 0);
      ctx.stroke();
      ctx.restore();
    };

    for (let i = 0; i < baseCount; i++) {
      const [px, py] = pickInScatterZones(geo.scatterZones, rand);
      const depth = Math.max(0, Math.min(1, (py - gy0) / Math.max(1, gh)));
      const size = (4.8 + rand() * 5.2) * (0.72 + depth * 0.58);
      drawLeaf(px, py, size, (rand() - 0.5) * Math.PI, leafCols[Math.floor(rand() * leafCols.length)]);
    }

    // Thick wind-swept leaf piles tucked against curbs, walls & corners
    for (const [cx, cy, rx, ry, dens = 1] of geo.drifts) {
      const cnt = Math.round((28 + rand() * 16) * dens);
      for (let i = 0; i < cnt; i++) {
        const a = rand() * Math.PI * 2;
        const r = Math.pow(rand(), 0.58);
        const px = cx + Math.cos(a) * rx * r;
        const py = Math.max(gy0 - 20, Math.min(REF_H - 4, cy + Math.sin(a) * ry * r));
        drawLeaf(px, py, 5.2 + rand() * 5.4, (rand() - 0.5) * Math.PI, leafCols[Math.floor(rand() * leafCols.length)]);
      }
    }
  } else if (season === 'winter') {
    // 1. Subtle crisp winter cold-air tint (no watery flat glaze over pavement!)
    const frost = ctx.createLinearGradient(0, 0, 0, REF_H);
    frost.addColorStop(0, 'rgba(176, 202, 232, 0.12)');
    frost.addColorStop(0.65, 'rgba(186, 212, 240, 0.06)');
    frost.addColorStop(1, 'rgba(198, 220, 244, 0.08)');
    ctx.fillStyle = frost;
    ctx.fillRect(0, 0, refW, REF_H);

    // 2. Dry powdery snow dusting on open-sky ground only (minimal on covered soffits)
    if (geo.openSky) {
      const dustStart = Math.max(0, gy0 - 10);
      const g = ctx.createLinearGradient(0, dustStart, 0, REF_H);
      g.addColorStop(0, 'rgba(226, 238, 250, 0)');
      g.addColorStop(0.22, 'rgba(224, 236, 248, 0.18)');
      g.addColorStop(1, 'rgba(228, 238, 248, 0.22)');
      ctx.fillStyle = g;
      ctx.fillRect(0, dustStart, refW, REF_H - dustStart);
    }

    // 3. Dry crumbly snow-flake clumps & frost grains tucked along drifts (NO oval puddle blobs!)
    const clumpCount = Math.round((geo.openSky ? 54 : 30) * wideScale);
    for (let i = 0; i < clumpCount; i++) {
      const [cx, cy] = pickInScatterZones(geo.scatterZones, rand);
      const pebbles = 2 + Math.floor(rand() * 4);
      for (let p = 0; p < pebbles; p++) {
        const px = cx + (rand() - 0.5) * 18;
        const py = cy + (rand() - 0.5) * 7;
        const sz = 1.2 + rand() * 2.0;
        ctx.fillStyle = rand() > 0.3 ? '#e8f1fa' : '#d2dfee';
        ctx.fillRect(Math.round(px), Math.round(py), Math.round(sz * 1.3), Math.max(1, Math.round(sz * 0.8)));
      }
    }

    // 4. Solid, opaque, powdery 3D snowbanks piled along curbs, corners, sandpits & railings!
    for (const poly of geo.snowPolys) {
      drawCelSnowPoly(ctx, poly);
    }

    // 5. Seam snow ridges tucked directly into wall/curb joints
    geo.seamBands.forEach((b, idx) => {
      drawCelSnowCap(
        ctx,
        { pts: [[b.x0, b.y], [(b.x0 + b.x1) * 0.5, b.y - 0.5], [b.x1, b.y]], thick: b.soft ? b.thick * 0.48 : b.thick * 0.55, lip: 2.5, taper: 0.55 },
        hashKey(`${cacheKey}|seam|${idx}`)
      );
    });

    // 6. Contoured, ink-outlined cel-shaded snow caps on non-occluder ledges/roofs/railings/fences
    geo.snowCaps.forEach((cap, idx) => {
      drawCelSnowCap(ctx, cap, hashKey(`${cacheKey}|cap|${idx}`));
    });

    // 7. Crisp powdery frost specks across ground corners & wind drifts
    ctx.fillStyle = '#f2f7fc';
    const frostSpeckCount = Math.round(160 * wideScale);
    for (let i = 0; i < frostSpeckCount; i++) {
      const [sx, sy] = pickInScatterZones(geo.scatterZones, rand);
      const sz = rand() > 0.82 ? 2 : 1.4;
      ctx.globalAlpha = 0.55 + rand() * 0.4;
      ctx.fillRect(Math.round(sx), Math.round(sy), sz, sz);
    }
    ctx.globalAlpha = 1;
  }

  staticLayerCache.set(cacheKey, c);
  return c;
}

/**
 * Y-sorted seasonal overlay rendered AT each foreground occluder's exact zIndex
 * so cars, benches, bins, swings, and the sandpit hold crisp snow caps (or resting petals/leaves)
 * that correctly occlude the player walking behind them!
 * Cropped tightly to the geometry bounding box with zero CSS filter passes.
 */
export const OccluderSeasonLayer: React.FC<{
  zoneId: ZoneId;
  occluderId: string;
  season: SeasonId;
  gameMinutes: number;
  zIndex: number;
}> = ({ zoneId, occluderId, season, gameMinutes, zIndex }) => {
  const geo = ZONE_SEASON_GEOMETRY[zoneId];
  if (!geo || season === 'summer') return null;

  const tod = getTimeOfDayLighting(gameMinutes, season);
  const ambientOpacity =
    season === 'winter'
      ? Math.max(0.76, Math.min(1, 0.78 + tod.exteriorDayMix * 0.22))
      : Math.max(0.6, Math.min(1, 0.66 + tod.exteriorDayMix * 0.34));
  const refW = geo.refW ?? REF_W;

  if (season === 'winter') {
    const caps = geo.occluderCaps[occluderId] || [];
    const polys = geo.occluderPolys?.[occluderId] || [];
    if (caps.length === 0 && polys.length === 0) return null;

    // Compute tight bounding box so browser composites only the tiny snow cap area instead of 2307x768!
    let minX = refW, minY = REF_H, maxX = 0, maxY = 0;
    const expand = (x: number, y: number, pad = 0) => {
      if (x - pad < minX) minX = x - pad;
      if (y - pad < minY) minY = y - pad;
      if (x + pad > maxX) maxX = x + pad;
      if (y + pad > maxY) maxY = y + pad;
    };
    polys.forEach((poly) => poly.pts.forEach(([x, y]) => expand(x, y, 6)));
    caps.forEach((cap) => cap.pts.forEach(([x, y]) => expand(x, y, cap.thick + (cap.lip ?? 2) + 8)));
    minX = Math.max(0, Math.floor(minX));
    minY = Math.max(0, Math.floor(minY));
    maxX = Math.min(refW, Math.ceil(maxX));
    maxY = Math.min(REF_H, Math.ceil(maxY));
    const boxW = Math.max(1, maxX - minX);
    const boxH = Math.max(1, maxY - minY);

    const gradId = `snow-cap-${zoneId}-${occluderId}`;
    return (
      <svg
        viewBox={`${minX} ${minY} ${boxW} ${boxH}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={{
          left: `${(minX / refW) * 100}%`,
          top: `${(minY / REF_H) * 100}%`,
          width: `${(boxW / refW) * 100}%`,
          height: `${(boxH / REF_H) * 100}%`,
          zIndex,
          opacity: ambientOpacity
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#eff6fd" />
            <stop offset="60%" stopColor="#d2e1f1" />
            <stop offset="100%" stopColor="#9ab2cc" />
          </linearGradient>
        </defs>
        {polys.map((poly, i) => {
          const d = ptsToSmoothSvgPath(poly.pts);
          return (
            <g key={`p-${i}`}>
              <path d={d} transform="translate(0,2)" fill="rgba(26,38,54,0.28)" />
              <path
                d={d}
                fill={`url(#${gradId})`}
                fillOpacity={poly.alpha ?? 0.88}
                stroke={poly.outlined === false ? 'none' : 'rgba(26,34,44,0.74)'}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </g>
          );
        })}
        {caps.map((cap, i) => {
          const { top, bot } = buildContourCapPath(cap, hashKey(`${zoneId}|${occluderId}|${i}`));
          const loop = [...top, ...bot.slice().reverse()];
          const d = ptsToSmoothSvgPath(loop);
          const highlightD = top
            .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(y + 1.4).toFixed(1)}`)
            .join(' ');
          return (
            <g key={`c-${i}`}>
              <path d={d} transform="translate(0,1.8)" fill="rgba(20,32,48,0.34)" />
              <path
                d={d}
                fill={`url(#${gradId})`}
                stroke="rgba(24,32,42,0.82)"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d={highlightD}
                fill="none"
                stroke="rgba(255,255,255,0.72)"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </g>
          );
        })}
      </svg>
    );
  }

  // Tiny scattered autumn leaves / spring petals resting on car roofs & hoods
  const dust = geo.occluderDust?.[occluderId];
  if (!dust || dust.length === 0) return null;
  let minX = refW, minY = REF_H, maxX = 0, maxY = 0;
  for (const [cx, cy, rx, ry] of dust) {
    if (cx - rx - 12 < minX) minX = cx - rx - 12;
    if (cy - ry - 12 < minY) minY = cy - ry - 12;
    if (cx + rx + 12 > maxX) maxX = cx + rx + 12;
    if (cy + ry + 12 > maxY) maxY = cy + ry + 12;
  }
  minX = Math.max(0, Math.floor(minX));
  minY = Math.max(0, Math.floor(minY));
  maxX = Math.min(refW, Math.ceil(maxX));
  maxY = Math.min(REF_H, Math.ceil(maxY));
  const boxW = Math.max(1, maxX - minX);
  const boxH = Math.max(1, maxY - minY);

  const cols =
    season === 'autumn'
      ? ['#cf8b2c', '#b95c24', '#8e3924', '#d9a446']
      : ['#f6c1d5', '#fff1f5', '#ef9dbb', '#e8b0cc'];
  const rand = mulberry32(hashKey(`${zoneId}|${occluderId}|${season}`));

  return (
    <svg
      viewBox={`${minX} ${minY} ${boxW} ${boxH}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute pointer-events-none"
      style={{
        left: `${(minX / refW) * 100}%`,
        top: `${(minY / REF_H) * 100}%`,
        width: `${(boxW / refW) * 100}%`,
        height: `${(boxH / REF_H) * 100}%`,
        zIndex,
        opacity: ambientOpacity
      }}
    >
      {dust.map(([cx, cy, rx, ry], gi) => {
        const items: React.ReactNode[] = [];
        const cnt = season === 'autumn' ? 5 : 4;
        for (let k = 0; k < cnt; k++) {
          const px = cx + (rand() - 0.5) * rx * 2;
          const py = cy + (rand() - 0.5) * ry;
          const size = season === 'autumn' ? 4.2 + rand() * 2.8 : 2.8 + rand() * 1.8;
          const rot = Math.round((rand() - 0.5) * 90);
          const col = cols[Math.floor(rand() * cols.length)];
          items.push(
            <ellipse
              key={`${gi}-${k}`}
              cx={px.toFixed(1)}
              cy={py.toFixed(1)}
              rx={size.toFixed(1)}
              ry={(size * 0.48).toFixed(1)}
              fill={col}
              stroke="rgba(30,20,16,0.65)"
              strokeWidth="0.7"
              transform={`rotate(${rot} ${px.toFixed(1)} ${py.toFixed(1)})`}
            />
          );
        }
        return items;
      })}
    </svg>
  );
};

// Cached radial glow sprite for summer heat haze (avoids creating 10-14 radial gradients per frame!)
let cachedHeatGlowSprite: HTMLCanvasElement | null = null;
function getHeatGlowSprite(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (cachedHeatGlowSprite) return cachedHeatGlowSprite;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const gctx = c.getContext('2d');
  if (!gctx) return null;
  gctx.save();
  gctx.scale(2, 1);
  const rg = gctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  rg.addColorStop(0, 'rgba(255, 234, 176, 1)');
  rg.addColorStop(0.55, 'rgba(255, 198, 112, 0.42)');
  rg.addColorStop(1, 'rgba(255, 180, 90, 0)');
  gctx.fillStyle = rg;
  gctx.fillRect(0, 0, 64, 64);
  gctx.restore();
  cachedHeatGlowSprite = c;
  return c;
}

const SEASON_ANIM_INTERVAL_MS = 42; // ~24fps for smooth ambient heat haze & snow glints at 4x lower CPU cost

export const OutdoorSeasonCanvas: React.FC<OutdoorSeasonCanvasProps> = ({
  zoneId,
  season,
  gameMinutes,
  className = ''
}) => {
  const staticRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<HTMLCanvasElement | null>(null);
  const minutesRef = useRef<number>(gameMinutes);
  minutesRef.current = gameMinutes;

  const geo = ZONE_SEASON_GEOMETRY[zoneId];
  const refW = geo?.refW ?? REF_W;
  const tod = getTimeOfDayLighting(gameMinutes, season);
  const dayMixBucket = Math.round(tod.exteriorDayMix * 20) / 20;

  // 1. Static season canvas: painted ONCE per zone/season change (zero rAF loop, zero per-frame ctx.filter!)
  useEffect(() => {
    const c = staticRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, refW, REF_H);
    if (!geo || season === 'summer') return;

    const layerCanvas = getStaticSeasonCanvas(zoneId, season);
    if (layerCanvas) {
      ctx.drawImage(layerCanvas, 0, 0);
    }
  }, [zoneId, season, geo, refW]);

  // 2. Lightweight half-res animated overlay (~24fps, ONLY mounted for summer heat haze & winter glints!)
  useEffect(() => {
    const c = animRef.current;
    if (!c || !geo || (season !== 'summer' && season !== 'winter')) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const scale = 0.5;
    const aw = Math.max(1, Math.round(refW * scale));
    const ah = Math.max(1, Math.round(REF_H * scale));
    if (c.width !== aw || c.height !== ah) {
      c.width = aw;
      c.height = ah;
    }

    const wideScale = refW / REF_W;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const heatSprite = season === 'summer' ? getHeatGlowSprite() : null;

    let rafId = 0;
    let lastDraw = 0;

    const drawFrame = (now: number) => {
      const curTod = getTimeOfDayLighting(minutesRef.current, season);
      const t = now * 0.001;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, refW, REF_H);

      if (season === 'summer') {
        const heatStrength = 0.25 + curTod.exteriorDayMix * 0.75;
        const gy0 = geo.groundTopY;
        const gh = REF_H - gy0;

        // Radiant concrete heat bake
        const bake = ctx.createLinearGradient(0, gy0 - 125, 0, REF_H);
        bake.addColorStop(0, 'rgba(255, 204, 122, 0)');
        bake.addColorStop(0.32, `rgba(255, 212, 134, ${(0.12 * heatStrength).toFixed(3)})`);
        bake.addColorStop(0.68, `rgba(255, 192, 96, ${(0.08 * heatStrength).toFixed(3)})`);
        bake.addColorStop(1, `rgba(255, 174, 72, ${(0.05 * heatStrength).toFixed(3)})`);
        ctx.fillStyle = bake;
        ctx.fillRect(0, Math.max(0, gy0 - 125), refW, gh + Math.min(125, gy0));

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Cached glow sprite blits instead of allocating radial gradients every frame
        if (heatSprite) {
          const ribbonCount = Math.round((geo.frontFacing ? 9 : 7) * wideScale);
          for (let i = 0; i < ribbonCount; i++) {
            const frac = i / ribbonCount;
            const phase = t * (1.35 + (i % 3) * 0.28) + i * 1.53;
            const riseY = prefersReduced ? 0 : Math.sin(phase * 0.85) * 10;
            const ry = gy0 - 52 + frac * (gh * 0.85 + 48) + riseY;
            const rx = refW * (0.08 + ((i * 0.21) % 0.84)) + (prefersReduced ? 0 : Math.sin(phase) * 32);
            const rw = 148 + (i % 4) * 52;
            const rh = 11 + (i % 3) * 5;
            const alpha =
              (0.026 + (prefersReduced ? 0.012 : (0.5 + 0.5 * Math.sin(phase * 1.2)) * 0.044)) *
              heatStrength;
            ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
            ctx.drawImage(heatSprite, rx - rw, ry - rh, rw * 2, rh * 2);
          }
          ctx.globalAlpha = 1;
        }

        if (!prefersReduced) {
          const streakCount = Math.round(12 * wideScale);
          ctx.lineWidth = 2;
          for (let i = 0; i < streakCount; i++) {
            const ly = gy0 - 58 + (i % 6) * 24 + Math.sin(t * 2.2 + i * 1.1) * 4;
            const lx = ((i * 211 + t * 52) % (refW + 260)) - 130;
            const lw = 95 + (i % 3) * 48;
            const la = 0.046 * heatStrength * (1 - (i % 6) / 8);
            ctx.strokeStyle = `rgba(255, 240, 196, ${Math.max(0, la).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.quadraticCurveTo(lx + lw * 0.5, ly + Math.sin(t * 3.1 + i) * 3.5, lx + lw, ly);
            ctx.stroke();
          }

          ctx.fillStyle = 'rgba(255, 238, 186, 0.85)';
          const moteCount = Math.round(14 * wideScale);
          for (let i = 0; i < moteCount; i++) {
            const driftT = (t * (0.04 + (i % 4) * 0.015) + i * 0.13) % 1;
            const mx = ((i * 197 + 44) % (refW - 60)) + 30 + Math.sin(t * 0.9 + i) * 14;
            const my = REF_H - 12 - driftT * (gh + 90);
            ctx.globalAlpha = Math.sin(driftT * Math.PI) * 0.48 * heatStrength;
            ctx.fillRect(Math.round(mx), Math.round(my), 3, 3);
          }
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      } else if (season === 'winter' && !prefersReduced) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        const glintCount = Math.round(12 * wideScale);
        for (let i = 0; i < glintCount; i++) {
          const twinkle = Math.sin(t * (1.8 + (i % 4) * 0.5) + i * 2.13);
          if (twinkle < 0.78) continue;
          const sx = ((i * 217 + 68) % (refW - 60)) + 30;
          const sy = Math.min(
            REF_H - 16,
            geo.groundTopY + 12 + ((i * 89 + 29) % Math.max(20, REF_H - geo.groundTopY - 28))
          );
          ctx.globalAlpha = (twinkle - 0.78) * 3.8;
          ctx.fillRect(sx, sy, 3, 3);
        }
        ctx.globalAlpha = 1;
      }
    };

    const tick = (now: number) => {
      if (!document.hidden && now - lastDraw >= SEASON_ANIM_INTERVAL_MS) {
        lastDraw = now;
        drawFrame(now);
      }
      rafId = requestAnimationFrame(tick);
    };

    drawFrame(0);
    if (prefersReduced && season !== 'summer') return;
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [zoneId, season, geo, refW]);

  if (!geo) return null;

  // Dim static snow smoothly at night without any per-frame ctx.filter!
  const staticStyle: React.CSSProperties | undefined =
    season === 'winter'
      ? { opacity: Math.max(0.76, Math.min(1, 0.78 + dayMixBucket * 0.22)) }
      : season === 'spring' || season === 'autumn'
      ? { opacity: Math.max(0.55, Math.min(1, 0.62 + dayMixBucket * 0.38)) }
      : undefined;

  return (
    <>
      {season !== 'summer' && (
        <canvas
          ref={staticRef}
          width={refW}
          height={REF_H}
          style={staticStyle}
          className={`pointer-events-none ${className}`}
          aria-hidden="true"
        />
      )}
      {(season === 'summer' || season === 'winter') && (
        <canvas
          ref={animRef}
          className={`pointer-events-none ${className}`}
          aria-hidden="true"
        />
      )}
    </>
  );
};
