import blahaBattle from '../assets/images/blaha_hd2d_battle_1798120738986.jpg';
import kobanyaBattle from '../assets/images/kobanya_arena_hd2d_1798122501338.jpg';
import hortobagyBattle from '../assets/images/hortobagy_hd2d_battle_1798120738998.jpg';
import matraBalatonBattle from '../assets/images/matra_balaton_hd2d_battle_1798120737494.jpg';
import panelBattle from '../assets/images/panel_battle_hd2d_1798141535564.jpg';
import panelBathroom from '../assets/images/panel_bathroom_hd2d_1798142075967.jpg';
import panelBedroomNight from '../assets/images/panel_bedroom_clean_1798152240670.jpg';
import bedroomWindowDay from '../assets/images/bedroom_window_day_1798152862758.jpg';
import panelEntranceAlley from '../assets/images/panel_entrance_alley_hd2d_1798141535709.jpg';
import panelF4West from '../assets/images/panel_f4_west_v2_hd2d_1798157500027.jpg';
import panelF4East from '../assets/images/panel_f4_east_v3_hd2d_1798157332772.jpg';
import topdownPanelF3 from '../assets/images/panel_f3_corridor_narrow_1798147968048.jpg';
import topdownPanelLift from '../assets/images/panel_f2_corridor_narrow_1798147970097.jpg';
import topdownPanelLobby from '../assets/images/panel_lobby_tight_1798147986746.jpg';
import topdownBlaha from '../assets/images/topdown_blaha_map_1798121213066.jpg';
import topdownKobanya from '../assets/images/topdown_kobanya_map_1798121215758.jpg';
import topdownHortobagy from '../assets/images/topdown_hortobagy_map_1798121216675.jpg';
import topdownMatraBalaton from '../assets/images/topdown_matra_balaton_map_1798121215896.jpg';
import titleBanner from '../assets/images/pixel_blaha_title_banner_1798119647268.jpg';
import { ZoneId } from '../types/game';

export const TITLE_BANNER_IMG = titleBanner;
export const BEDROOM_WINDOW_DAY_IMG = bedroomWindowDay;
export const PANEL_F4_WEST_IMG = panelF4West;
export const PANEL_F4_EAST_IMG = panelF4East;
export const PANEL_F4_SPLICE = {
  westEnd: 0.854,
  eastStart: 0.177,
  worldWidthRatio: 0.854 + (1 - 0.177), // 1.677x viewport width (2307.55 / 1376)
  westWorldFrac: 0.854 / (0.854 + (1 - 0.177)), // 0.50924
  eastWorldFrac: (1 - 0.177) / (0.854 + (1 - 0.177)), // 0.49076
  segScale: 1 / (0.854 + (1 - 0.177)) // 0.59630
} as const;

export const PANEL_INTRO_BACKDROPS = {
  bedroom: panelBedroomNight,
  bathroom: panelBathroom,
  entrance: panelEntranceAlley
};

export const BATTLE_BACKDROPS: Record<
  'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic',
  string
> = {
  panel: panelBattle,
  urban: blahaBattle,
  industrial: kobanyaBattle,
  steppe: hortobagyBattle,
  mystic: matraBalatonBattle
};

export const OVERWORLD_BACKDROPS: Record<ZoneId, string> = {
  room: panelBedroomNight,
  bathroom: panelBathroom,
  panel: panelF4West,
  panel_f3: topdownPanelF3,
  panel_lift: topdownPanelLift,
  panel_lobby: topdownPanelLobby,
  blaha: topdownBlaha,
  kobanya: topdownKobanya,
  hortobagy: topdownHortobagy,
  matra_balaton: topdownMatraBalaton
};

export interface ZoneLightingConfig {
  rimColor: string;
  ambientTint: string;
  shadowColor: string;
  particleType: 'city_dust' | 'steam_embers' | 'golden_embers' | 'fireflies' | 'indoor_dust';
  lamps: { xPct: number; yPct: number; radius: number; color: string; intensity: number }[];
  vignetteStrength: number;
}

export const ZONE_LIGHTING: Record<
  'panel' | 'urban' | 'industrial' | 'steppe' | 'mystic',
  ZoneLightingConfig
> = {
  panel: {
    rimColor: 'rgba(255, 208, 132, 0.58)',
    ambientTint: 'rgba(10, 16, 28, 0.12)',
    shadowColor: 'rgba(5, 8, 18, 0.62)',
    particleType: 'indoor_dust',
    lamps: [
      { xPct: 0.355, yPct: 0.145, radius: 175, color: '255, 198, 108', intensity: 0.34 },
      { xPct: 0.855, yPct: 0.145, radius: 165, color: '255, 198, 108', intensity: 0.32 },
      { xPct: 0.505, yPct: 0.365, radius: 205, color: '255, 182, 88', intensity: 0.38 },
      { xPct: 0.365, yPct: 0.725, radius: 160, color: '255, 205, 118', intensity: 0.34 },
      { xPct: 0.725, yPct: 0.825, radius: 185, color: '255, 214, 130', intensity: 0.36 }
    ],
    vignetteStrength: 0.38
  },
  urban: {
    rimColor: 'rgba(255, 204, 102, 0.55)',
    ambientTint: 'rgba(18, 26, 48, 0.1)',
    shadowColor: 'rgba(10, 14, 28, 0.55)',
    particleType: 'city_dust',
    lamps: [
      { xPct: 0.495, yPct: 0.27, radius: 150, color: '255, 200, 100', intensity: 0.3 },
      { xPct: 0.69, yPct: 0.27, radius: 150, color: '255, 200, 100', intensity: 0.3 },
      { xPct: 0.42, yPct: 0.53, radius: 155, color: '255, 195, 95', intensity: 0.32 },
      { xPct: 0.68, yPct: 0.53, radius: 155, color: '255, 195, 95', intensity: 0.32 },
      { xPct: 0.28, yPct: 0.81, radius: 155, color: '255, 190, 90', intensity: 0.28 },
      { xPct: 0.73, yPct: 0.81, radius: 155, color: '255, 190, 90', intensity: 0.28 }
    ],
    vignetteStrength: 0.34
  },
  industrial: {
    rimColor: 'rgba(255, 148, 77, 0.55)',
    ambientTint: 'rgba(16, 20, 38, 0.12)',
    shadowColor: 'rgba(6, 9, 20, 0.62)',
    particleType: 'steam_embers',
    lamps: [
      { xPct: 0.175, yPct: 0.33, radius: 160, color: '255, 155, 65', intensity: 0.34 },
      { xPct: 0.38, yPct: 0.33, radius: 160, color: '255, 155, 65', intensity: 0.32 },
      { xPct: 0.51, yPct: 0.33, radius: 155, color: '255, 150, 60', intensity: 0.32 },
      { xPct: 0.87, yPct: 0.33, radius: 155, color: '255, 150, 60', intensity: 0.3 },
      { xPct: 0.26, yPct: 0.72, radius: 120, color: '186, 230, 253', intensity: 0.16 },
      { xPct: 0.75, yPct: 0.72, radius: 120, color: '186, 230, 253', intensity: 0.16 }
    ],
    vignetteStrength: 0.38
  },
  steppe: {
    rimColor: 'rgba(255, 188, 92, 0.6)',
    ambientTint: 'rgba(62, 28, 12, 0.08)',
    shadowColor: 'rgba(26, 14, 8, 0.48)',
    particleType: 'golden_embers',
    lamps: [
      { xPct: 0.095, yPct: 0.36, radius: 145, color: '255, 185, 85', intensity: 0.3 },
      { xPct: 0.47, yPct: 0.38, radius: 160, color: '255, 195, 95', intensity: 0.34 },
      { xPct: 0.66, yPct: 0.38, radius: 160, color: '255, 195, 95', intensity: 0.34 },
      { xPct: 0.6, yPct: 0.69, radius: 150, color: '255, 185, 80', intensity: 0.32 },
      { xPct: 0.93, yPct: 0.52, radius: 140, color: '255, 180, 80', intensity: 0.26 }
    ],
    vignetteStrength: 0.28
  },
  mystic: {
    rimColor: 'rgba(94, 234, 212, 0.58)',
    ambientTint: 'rgba(10, 22, 42, 0.12)',
    shadowColor: 'rgba(4, 10, 22, 0.56)',
    particleType: 'fireflies',
    lamps: [
      { xPct: 0.165, yPct: 0.35, radius: 135, color: '255, 210, 120', intensity: 0.28 },
      { xPct: 0.455, yPct: 0.42, radius: 145, color: '56, 189, 248', intensity: 0.32 },
      { xPct: 0.115, yPct: 0.72, radius: 135, color: '56, 189, 248', intensity: 0.28 },
      { xPct: 0.555, yPct: 0.79, radius: 135, color: '255, 200, 110', intensity: 0.28 },
      { xPct: 0.855, yPct: 0.18, radius: 130, color: '255, 210, 120', intensity: 0.24 }
    ],
    vignetteStrength: 0.34
  }
};
