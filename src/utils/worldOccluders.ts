import { ZoneId } from '../types/game';

export const MAP_REF_W = 1376;
export const MAP_REF_H = 768;

export interface WorldOccluder {
  id: string;
  /** Y coordinate (in 1376x768 reference pixels) where the object meets the ground.
   *  Player/NPCs with footY < this render BEHIND; footY >= this render IN FRONT. */
  footY: number;
  /** Polygon vertices in 1376x768 reference pixels outlining the object silhouette. */
  points: [number, number][];
  /** Optional translucency (e.g. glass panes on the tram shelter). */
  opacity?: number;
}

export function polygonToClipPath(points: [number, number][], refW: number = MAP_REF_W): string {
  const coords = points.map(([x, y]) => {
    const xp = ((x / refW) * 100).toFixed(3);
    const yp = ((y / MAP_REF_H) * 100).toFixed(3);
    return `${xp}% ${yp}%`;
  });
  return `polygon(${coords.join(', ')})`;
}

export interface CroppedOccluderStyle {
  left: string;
  top: string;
  width: string;
  height: string;
  backgroundSize: string;
  backgroundPosition: string;
  clipPath: string;
}

/** Computes a tight percentage-based CSS bounding box + matching background offset
 *  and normalized clipPath so occluder layers only rasterize/filter their object area. */
export function getCroppedOccluderStyle(
  points: [number, number][],
  refW: number = MAP_REF_W,
  padPx: number = 2
): CroppedOccluderStyle {
  if (points.length === 0) {
    return {
      left: '0%',
      top: '0%',
      width: '0%',
      height: '0%',
      backgroundSize: '100% 100%',
      backgroundPosition: '0% 0%',
      clipPath: 'none'
    };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  minX = Math.max(0, minX - padPx);
  minY = Math.max(0, minY - padPx);
  maxX = Math.min(refW, maxX + padPx);
  maxY = Math.min(MAP_REF_H, maxY + padPx);

  const boxW = Math.max(1, maxX - minX);
  const boxH = Math.max(1, maxY - minY);
  const availW = refW - boxW;
  const availH = MAP_REF_H - boxH;

  const posX = availW > 0.001 ? (minX / availW) * 100 : 0;
  const posY = availH > 0.001 ? (minY / availH) * 100 : 0;

  const coords = points.map(([x, y]) => {
    const xp = (((x - minX) / boxW) * 100).toFixed(3);
    const yp = (((y - minY) / boxH) * 100).toFixed(3);
    return `${xp}% ${yp}%`;
  });

  return {
    left: `${((minX / refW) * 100).toFixed(3)}%`,
    top: `${((minY / MAP_REF_H) * 100).toFixed(3)}%`,
    width: `${((boxW / refW) * 100).toFixed(3)}%`,
    height: `${((boxH / MAP_REF_H) * 100).toFixed(3)}%`,
    backgroundSize: `${((refW / boxW) * 100).toFixed(3)}% ${((MAP_REF_H / boxH) * 100).toFixed(3)}%`,
    backgroundPosition: `${posX.toFixed(4)}% ${posY.toFixed(4)}%`,
    clipPath: `polygon(${coords.join(', ')})`
  };
}

/** Pixel-tight symmetrical ornate Budapest street lamp (finial -> dome -> tapered glass -> ±3px shaft -> pedestal). */
function streetLampPoly(cx: number, headTop: number, footY: number): [number, number][] {
  const shaftStart = Math.min(headTop + 50, footY - 38);
  const shaftEnd = Math.max(shaftStart + 4, footY - 34);
  return [
    [cx - 2, headTop],
    [cx + 2, headTop],
    [cx + 3, headTop + 5],
    [cx + 7, headTop + 9],
    [cx + 12, headTop + 15],
    [cx + 11, headTop + 22],
    [cx + 8, headTop + 26],
    [cx + 6, headTop + 37],
    [cx + 4, headTop + 45],
    [cx + 3, shaftStart],
    [cx + 3, shaftEnd],
    [cx + 4, footY - 32],
    [cx + 6, footY - 26],
    [cx + 9, footY],
    [cx - 9, footY],
    [cx - 6, footY - 26],
    [cx - 4, footY - 32],
    [cx - 3, shaftEnd],
    [cx - 3, shaftStart],
    [cx - 4, headTop + 45],
    [cx - 6, headTop + 37],
    [cx - 8, headTop + 26],
    [cx - 11, headTop + 22],
    [cx - 12, headTop + 15],
    [cx - 7, headTop + 9],
    [cx - 3, headTop + 5]
  ];
}

/** Pixel-tight overhead tram catenary pole (slender ±2.5px shaft + ±4.5px lower sleeve). */
function catenaryPolePoly(cx: number, topY = 240, sleeveY = 348, footY = 396): [number, number][] {
  return [
    [cx - 2.5, topY],
    [cx + 2.5, topY],
    [cx + 2.5, sleeveY],
    [cx + 4.5, sleeveY],
    [cx + 4.5, footY],
    [cx - 4.5, footY],
    [cx - 4.5, sleeveY],
    [cx - 2.5, sleeveY]
  ];
}

/** Pixel-tight tapered stone lantern (finial -> eaves -> recessed glowing window -> sill -> shaft -> stepped base). */
function stoneLanternPoly(
  cx: number,
  top: number,
  bot: number,
  roofHalf = 13,
  baseHalf = 13
): [number, number][] {
  const winTop = top + 25;
  const winBot = top + 38;
  const sillBot = top + 49;
  const shaftTop = sillBot + 3;
  const baseTop = Math.max(shaftTop + 4, bot - 17);
  return [
    [cx - 3, top],
    [cx + 3, top],
    [cx + 5, top + 7],
    [cx + roofHalf, top + 11],
    [cx + roofHalf, top + 23],
    [cx + 10, winTop],
    [cx + 10, winBot],
    [cx + 12, winBot + 2],
    [cx + 12, sillBot],
    [cx + 8, shaftTop],
    [cx + 9, baseTop - 2],
    [cx + baseHalf, baseTop],
    [cx + baseHalf, bot],
    [cx - baseHalf, bot],
    [cx - baseHalf, baseTop],
    [cx - 9, baseTop - 2],
    [cx - 8, shaftTop],
    [cx - 12, sillBot],
    [cx - 12, winBot + 2],
    [cx - 10, winBot],
    [cx - 10, winTop],
    [cx - roofHalf, top + 23],
    [cx - roofHalf, top + 11],
    [cx - 5, top + 7]
  ];
}

function rectPoly(x1: number, y1: number, x2: number, y2: number): [number, number][] {
  return [
    [x1, y1],
    [x2, y1],
    [x2, y2],
    [x1, y2]
  ];
}

/** Builds open-slat wooden terrace railing occluders so players remain visible between balusters. */
function makeBalusterOccluders(
  prefix: string,
  footY: number,
  topY: number,
  botY: number,
  spans: [number, number][]
): WorldOccluder[] {
  return spans.map(([x1, x2], i) => ({
    id: `${prefix}_${i}`,
    footY,
    points: rectPoly(x1, topY, x2, botY)
  }));
}

/**
 * Pixel-exact 2.5D foreground occluder slices aligned to the 1376x768 HD-2D map images.
 * Each slice reuses the exact already-loaded background image with a tight clip-path polygon
 * and is Y-sorted against the player and NPCs using footY.
 */
export const WORLD_OCCLUDERS: Record<ZoneId, WorldOccluder[]> = {
  room: [],
  bathroom: [],
  panel: [],
  panel_f3: [],
  panel_lift: [],
  panel_lobby: [],
  panel_courtyard: [],
  panel_storage: [],
  panel_zugkocsma: [
    // Wooden bar counter + brass beer taps: bartender stands cleanly behind it (y=7.38, z≈583 < 600), while player walking up on row 8 (z≈626 > 600) stays in front
    {
      id: 'zugkocsma_bar_counter',
      footY: 600,
      points: [
        [978, 405],
        [1072, 412],
        [1078, 368],
        [1166, 368],
        [1172, 434],
        [1342, 488],
        [1342, 512],
        [1316, 520],
        [1312, 682],
        [1222, 706],
        [982, 560]
      ]
    },
    // Foreground Table 3 (shot glasses, bottles & ashtray): sits right beside/in front of Bandi's knees on the front-left stool
    {
      id: 'zugkocsma_table3',
      footY: 760,
      points: [
        [902, 578],
        [1156, 578],
        [1220, 646],
        [1220, 768],
        [902, 768],
        [902, 624]
      ]
    }
  ],
  panel_parking: [],
  panel_garages: [],
  panel_garage4: [
    // Wooden pawn counter desk: sits in front of Gyula (y=8.02, z≈628) but behind the hero on rows 9–10 (z>=696)
    {
      id: 'garage4_counter',
      footY: 655,
      points: [
        [754, 437],
        [870, 435],
        [888, 444],
        [910, 459],
        [931, 469],
        [948, 487],
        [952, 488],
        [964, 486],
        [999, 483],
        [1002, 494],
        [1000, 506],
        [1018, 518],
        [1021, 536],
        [1006, 540],
        [1004, 742],
        [820, 742],
        [758, 550]
      ]
    },
    // Foreground VHS milk crate on the floor: always renders in front of the player walking behind it
    {
      id: 'garage4_vhs_crate',
      footY: 768,
      points: [
        [634, 650],
        [656, 646],
        [656, 632],
        [696, 618],
        [710, 632],
        [714, 618],
        [748, 616],
        [756, 634],
        [766, 622],
        [814, 642],
        [818, 690],
        [816, 748],
        [812, 768],
        [716, 768],
        [642, 744]
      ]
    }
  ],
  panel_trafik: [
    // Checkout counter with cash register, lottery rack & lighter stand so Trafikos Pityu stands behind it
    {
      id: 'trafik_counter',
      footY: 594,
      points: [
        [247, 415],
        [312, 415],
        [324, 308],
        [434, 308],
        [458, 414],
        [484, 414],
        [486, 352],
        [580, 352],
        [584, 414],
        [592, 414],
        [594, 354],
        [664, 354],
        [666, 415],
        [1022, 415],
        [1022, 594],
        [247, 594]
      ]
    }
  ],
  panel_playground: [
    // Classic rusted red-blue tubular climbing frame (mászóka, shifted +430px)
    {
      id: 'playground_climber',
      footY: 500,
      points: [
        [660, 500],
        [660, 312],
        [708, 284],
        [858, 284],
        [898, 312],
        [898, 500]
      ]
    },
    // Steel A-frame swing set (hinta, shifted +430px)
    {
      id: 'playground_swing',
      footY: 516,
      points: [
        [1256, 516],
        [1262, 290],
        [1502, 290],
        [1542, 486],
        [1518, 486],
        [1486, 306],
        [1280, 306],
        [1274, 516]
      ]
    },
    // Wooden sandpit front rim (homokozó, shifted +430px)
    {
      id: 'playground_sandpit',
      footY: 572,
      points: [
        [832, 556],
        [874, 504],
        [1074, 504],
        [1096, 556],
        [1094, 574],
        [832, 574]
      ]
    },
    // Weathered wooden park bench with cans & brown paper sack (shifted +430px)
    {
      id: 'playground_bench',
      footY: 586,
      points: [
        [1394, 586],
        [1398, 468],
        [1638, 468],
        [1652, 586]
      ]
    },
    // Overflowing green municipal trash bin (shifted +430px)
    {
      id: 'playground_bin',
      footY: 590,
      points: [
        [1654, 588],
        [1658, 462],
        [1748, 462],
        [1750, 588]
      ]
    }
  ],
  blaha: [
    // Tram shelter roof + 4 slender metal posts + inner bench + translucent glass back panel
    {
      id: 'tram_shelter_roof',
      footY: 274,
      points: rectPoly(760, 184, 904, 216)
    },
    {
      id: 'tram_shelter_glass',
      footY: 274,
      opacity: 0.36,
      points: rectPoly(764, 216, 899, 256)
    },
    {
      id: 'tram_shelter_left_post',
      footY: 274,
      points: rectPoly(762, 216, 766, 276)
    },
    {
      id: 'tram_shelter_mid_left_post',
      footY: 274,
      points: rectPoly(807, 216, 811, 266)
    },
    {
      id: 'tram_shelter_mid_right_post',
      footY: 274,
      points: rectPoly(849, 216, 853, 260)
    },
    {
      id: 'tram_shelter_right_post',
      footY: 274,
      points: rectPoly(898, 216, 902, 276)
    },
    {
      id: 'tram_shelter_bench',
      footY: 274,
      points: rectPoly(808, 236, 892, 249)
    },
    {
      id: 'tram_shelter_bench_leg_left',
      footY: 274,
      points: rectPoly(812, 249, 818, 258)
    },
    {
      id: 'tram_shelter_bench_leg_right',
      footY: 274,
      points: rectPoly(882, 249, 888, 258)
    },

    // Upper flower planter box (foliage mound curving smoothly over wooden box)
    {
      id: 'upper_planter',
      footY: 292,
      points: [
        [420, 265],
        [432, 258],
        [446, 254],
        [462, 254],
        [476, 258],
        [486, 265],
        [486, 292],
        [420, 292]
      ]
    },

    // Upper sidewalk ornate street lamps
    {
      id: 'upper_lamp_mid',
      footY: 294,
      points: streetLampPoly(681, 176, 294)
    },
    {
      id: 'upper_lamp_right',
      footY: 290,
      points: streetLampPoly(949, 176, 290)
    },

    // Overhead tram catenary poles (exact ±2.5px upper shaft, ±4.5px sleeve)
    {
      id: 'catenary_pole_1',
      footY: 396,
      points: catenaryPolePoly(101, 240, 348, 396)
    },
    {
      id: 'catenary_pole_2',
      footY: 396,
      points: catenaryPolePoly(332, 240, 348, 396)
    },
    {
      id: 'catenary_pole_3',
      footY: 396,
      points: catenaryPolePoly(684, 240, 348, 396)
    },
    {
      id: 'catenary_pole_4',
      footY: 396,
      points: catenaryPolePoly(1036, 240, 348, 396)
    },
    {
      id: 'catenary_pole_5',
      footY: 396,
      points: catenaryPolePoly(1268, 240, 348, 396)
    },

    // South tram-side ornate street lamps
    {
      id: 'south_lamp_far_left',
      footY: 538,
      points: streetLampPoly(169, 407, 538)
    },
    {
      id: 'south_lamp_mid_left',
      footY: 498,
      points: streetLampPoly(581, 372, 498)
    },
    {
      id: 'south_lamp_mid_right',
      footY: 498,
      points: streetLampPoly(936, 372, 498)
    },
    {
      id: 'south_lamp_far_right',
      footY: 538,
      points: streetLampPoly(1207, 407, 538)
    },

    // Lower plaza flower planters & rounded barrel planter
    {
      id: 'lower_planter_left',
      footY: 508,
      points: [
        [402, 474],
        [412, 471],
        [434, 471],
        [446, 477],
        [446, 508],
        [402, 508]
      ]
    },
    {
      id: 'lower_planter_mid',
      footY: 508,
      points: [
        [462, 474],
        [468, 466],
        [478, 462],
        [489, 465],
        [497, 474],
        [502, 508],
        [462, 508]
      ]
    },
    {
      id: 'lower_planter_barrel',
      footY: 508,
      points: [
        [520, 478],
        [525, 470],
        [534, 467],
        [543, 470],
        [548, 478],
        [546, 498],
        [542, 508],
        [526, 508],
        [522, 498]
      ]
    },

    // Lower plaza foreground ornate street lamps
    {
      id: 'bottom_lamp_left',
      footY: 724,
      points: streetLampPoly(387, 587, 724)
    },
    {
      id: 'bottom_lamp_right',
      footY: 724,
      points: streetLampPoly(1001, 587, 724)
    }
  ],

  kobanya: [
    // Left wooden pub terrace railing — open slatted silhouette (player shows between bars!)
    {
      id: 'terrace_rail_left_top',
      footY: 489,
      points: [
        [625, 436],
        [631, 436],
        [631, 444],
        [811, 444],
        [811, 437],
        [818, 437],
        [818, 452],
        [625, 452]
      ]
    },
    {
      id: 'terrace_rail_left_bot',
      footY: 489,
      points: rectPoly(625, 476, 818, 482)
    },
    ...makeBalusterOccluders('terrace_rail_left_bar', 489, 452, 489, [
      [625, 631],
      [650, 656],
      [672, 678],
      [695, 701],
      [717, 723],
      [740, 746],
      [762, 768],
      [785, 791],
      [811, 818]
    ]),

    // Right wooden pub terrace railing — open slatted silhouette
    {
      id: 'terrace_rail_right_top',
      footY: 489,
      points: [
        [1039, 437],
        [1046, 437],
        [1046, 444],
        [1376, 444],
        [1376, 452],
        [1039, 452]
      ]
    },
    {
      id: 'terrace_rail_right_bot',
      footY: 489,
      points: rectPoly(1039, 476, 1376, 482)
    },
    ...makeBalusterOccluders('terrace_rail_right_bar', 489, 452, 489, [
      [1039, 1047],
      [1065, 1071],
      [1089, 1095],
      [1111, 1117],
      [1135, 1141],
      [1158, 1164],
      [1181, 1187],
      [1204, 1210],
      [1225, 1231],
      [1247, 1253],
      [1270, 1276],
      [1295, 1301],
      [1318, 1324],
      [1341, 1347],
      [1363, 1369]
    ]),

    // Standalone courtyard wooden beer barrel (curved stave profile)
    {
      id: 'courtyard_barrel',
      footY: 534,
      points: [
        [622, 470],
        [646, 470],
        [654, 484],
        [656, 506],
        [652, 526],
        [644, 534],
        [622, 534],
        [614, 522],
        [610, 502],
        [614, 482]
      ]
    },

    // Bottom foreground barrels + thin pump barrel handle (no dark floor triangles!)
    {
      id: 'bottom_barrels_left',
      footY: 760,
      points: [
        [106, 642],
        [116, 635],
        [136, 635],
        [147, 642],
        [152, 658],
        [152, 672],
        [162, 659],
        [174, 654],
        [192, 654],
        [203, 661],
        [207, 678],
        [207, 704],
        [216, 714],
        [222, 712],
        [222, 698],
        [219, 693],
        [224, 689],
        [229, 693],
        [226, 698],
        [226, 712],
        [238, 716],
        [242, 728],
        [242, 750],
        [235, 759],
        [214, 759],
        [212, 764],
        [100, 764],
        [96, 744],
        [96, 704],
        [102, 686],
        [102, 658]
      ]
    },

    // Bottom crate with crisp glowing lantern handle cutout
    {
      id: 'bottom_crate_lantern',
      footY: 764,
      points: [
        [554, 686],
        [575, 686],
        [575, 670],
        [580, 663],
        [584, 661],
        [588, 663],
        [593, 670],
        [593, 686],
        [609, 686],
        [609, 768],
        [554, 768]
      ]
    },

    // Bottom center wooden crate (exact box bounds, no extra floor strip)
    {
      id: 'bottom_crates_mid',
      footY: 748,
      points: rectPoly(766, 676, 816, 748)
    },

    // Bottom right stacked barrels + foreground railing top bar & slats
    {
      id: 'bottom_barrels_right',
      footY: 764,
      points: [
        [1236, 706],
        [1254, 702],
        [1258, 678],
        [1269, 672],
        [1284, 672],
        [1292, 680],
        [1300, 670],
        [1318, 668],
        [1332, 678],
        [1346, 668],
        [1360, 668],
        [1376, 668],
        [1376, 768],
        [1236, 768]
      ]
    }
  ],

  hortobagy: [
    // Left courtyard wooden picket fence (hugging rounded picket tips + bottom rail)
    {
      id: 'courtyard_fence_left',
      footY: 312,
      points: [
        [436, 263],
        [446, 263],
        [448, 267],
        [478, 265],
        [502, 263],
        [538, 264],
        [570, 264],
        [612, 261],
        [626, 264],
        [626, 312],
        [436, 312]
      ]
    },
    // Right courtyard picket fence & woodpile/barrels behind it (follows actual top silhouette!)
    {
      id: 'courtyard_fence_right',
      footY: 310,
      points: [
        [774, 263],
        [802, 263],
        [802, 244],
        [846, 244],
        [848, 268],
        [858, 268],
        [862, 240],
        [882, 240],
        [884, 256],
        [914, 256],
        [914, 232],
        [948, 232],
        [948, 242],
        [972, 242],
        [974, 236],
        [1044, 236],
        [1046, 250],
        [1054, 244],
        [1078, 244],
        [1086, 242],
        [1112, 242],
        [1112, 310],
        [774, 310]
      ]
    },
    // Wooden archway gate with diagonal left corner brace & open swinging right gate leaf
    {
      id: 'arch_gate_overhead',
      footY: 310,
      points: [
        [1113, 222],
        [1213, 222],
        [1213, 310],
        [1204, 310],
        [1204, 304],
        [1188, 272],
        [1188, 237],
        [1204, 240],
        [1204, 234],
        [1138, 234],
        [1121, 250],
        [1122, 304],
        [1113, 304]
      ]
    },
    // Far-right picket fence east of arch gate (hugs barrel on left + picket tops!)
    {
      id: 'courtyard_fence_far_right',
      footY: 306,
      points: [
        [1214, 264],
        [1222, 264],
        [1224, 242],
        [1246, 242],
        [1250, 264],
        [1376, 264],
        [1376, 306],
        [1214, 306]
      ]
    },

    // 5 Pixel-tight tapered Stone Lanterns (re-centered to exact pixels!)
    {
      id: 'lantern_meadow_left',
      footY: 328,
      points: stoneLanternPoly(132, 242, 328, 12, 13)
    },
    {
      id: 'lantern_gate_left',
      footY: 336,
      points: stoneLanternPoly(639, 248, 336, 13, 13)
    },
    {
      id: 'lantern_gate_right',
      footY: 336,
      points: stoneLanternPoly(894, 248, 336, 13, 13)
    },
    {
      id: 'lantern_field_center',
      footY: 568,
      points: stoneLanternPoly(815, 480, 568, 13, 13)
    },
    {
      id: 'lantern_road_east',
      footY: 466,
      points: stoneLanternPoly(1279, 380, 466, 13, 13)
    },

    // Left leafy oak tree canopy & trunk (organic leaf profile, no grass cut!)
    {
      id: 'left_road_tree',
      footY: 560,
      points: [
        [0, 344],
        [24, 348],
        [44, 358],
        [62, 368],
        [68, 382],
        [86, 386],
        [98, 400],
        [104, 418],
        [108, 434],
        [100, 452],
        [92, 466],
        [90, 486],
        [76, 496],
        [60, 506],
        [46, 500],
        [36, 514],
        [34, 534],
        [42, 548],
        [16, 558],
        [0, 558]
      ]
    },

    // Bottom-right organic leafy bush crown
    {
      id: 'bottom_right_bush',
      footY: 758,
      points: [
        [814, 764],
        [814, 738],
        [828, 722],
        [824, 704],
        [842, 692],
        [864, 694],
        [880, 676],
        [904, 670],
        [928, 678],
        [944, 694],
        [966, 690],
        [984, 704],
        [1002, 718],
        [1010, 740],
        [1012, 764]
      ]
    },

    // Diagonal wooden bridge side railings (only posts & diagonal handrails — river/planks stay clear!)
    {
      id: 'bridge_rail_left',
      footY: 734,
      points: [
        [648, 646],
        [656, 646],
        [656, 678],
        [648, 678],
        [648, 662],
        [627, 702],
        [627, 734],
        [619, 734],
        [619, 692]
      ]
    },
    {
      id: 'bridge_rail_right',
      footY: 754,
      points: [
        [763, 660],
        [771, 660],
        [771, 708],
        [763, 708],
        [763, 676],
        [739, 720],
        [739, 754],
        [731, 754],
        [731, 710]
      ]
    }
  ],

  matra_balaton: [
    // 3 Pixel-tight tapered Stone Lanterns (re-centered to exact pixels!)
    {
      id: 'lantern_west_path',
      footY: 316,
      points: stoneLanternPoly(221, 240, 316, 13, 14)
    },
    {
      id: 'lantern_pier_north',
      footY: 340,
      points: stoneLanternPoly(629, 262, 340, 14, 14)
    },
    {
      id: 'lantern_south_path',
      footY: 668,
      points: stoneLanternPoly(739, 586, 668, 14, 14)
    },

    // HERO: Serrated evergreen pine tree silhouette (28 vertices hugging every jagged bough tier!)
    {
      id: 'central_pine_tree',
      footY: 636,
      points: [
        [429, 424],
        [436, 444],
        [452, 462],
        [446, 466],
        [468, 486],
        [456, 492],
        [474, 514],
        [464, 520],
        [484, 544],
        [472, 550],
        [488, 576],
        [476, 584],
        [484, 606],
        [464, 624],
        [448, 636],
        [410, 636],
        [392, 616],
        [374, 592],
        [382, 580],
        [364, 562],
        [382, 550],
        [370, 534],
        [388, 518],
        [378, 502],
        [400, 484],
        [392, 474],
        [416, 452],
        [422, 438]
      ]
    },

    // Wooden pier front mooring pilings (exact rounded tops & heights)
    {
      id: 'pier_post_front_left',
      footY: 458,
      points: [
        [680, 417],
        [689, 417],
        [692, 421],
        [692, 458],
        [677, 458],
        [677, 421]
      ]
    },
    {
      id: 'pier_post_front_mid',
      footY: 455,
      points: [
        [751, 413],
        [759, 413],
        [762, 417],
        [762, 455],
        [748, 455],
        [748, 417]
      ]
    },
    {
      id: 'pier_post_front_right',
      footY: 454,
      points: [
        [876, 413],
        [886, 413],
        [890, 417],
        [890, 454],
        [872, 454],
        [872, 417]
      ]
    }
  ]
};
