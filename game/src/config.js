// Feathered Fugitive — tuning, zones and palettes.
// The world is measured in logical units on a 480-unit-tall stage; the
// renderer scales it to whatever window the game opens in.
export const VIEW_HEIGHT = 480;
export const GROUND_Y = 408;
export const STEP = 1 / 60;

export const TURKEY_X = 200;
export const TURKEY_W = 78;
export const TURKEY_H = 68;
export const TURKEY_SLIDE_H = 40;

export const GRAVITY = 2000;
export const JUMP_VELOCITY = -950;
export const BASE_SPEED = 285;
export const MAX_SPEED = 435;
export const SPEED_PER_METRE = 0.085;
export const UNITS_PER_METRE = 28;

export const GOAL_METRES = 1500;
export const MAX_HEARTS = 3;
export const START_GAP = 62;
export const GAP_MAX = 100;

export const BEST_KEY = 'feathered-fugitive-best';

// Zones along the run. Each one changes the palette, the scenery and the
// dangers, so the run reads as farmyard -> barn -> kitchen -> freedom.
export const ZONES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    start: 0,
    end: 500,
    sky: ['#ffd98a', '#ff9e57'],
    sun: '#fff3c4',
    hillFar: '#c98a3d',
    hillNear: '#a8652a',
    ground: '#8a5a28',
    groundTop: '#b5773a',
    accent: '#7fae4c',
    hint: 'Jump the fences — grab the corn!',
  },
  {
    id: 'barn',
    name: 'THE BARN',
    start: 500,
    end: 1000,
    sky: ['#e8a06a', '#b45a3c'],
    sun: '#ffe9b0',
    hillFar: '#7d4a30',
    hillNear: '#5f3620',
    ground: '#6b4423',
    groundTop: '#8a5a2e',
    accent: '#d8b25a',
    hint: 'Slide under the beams — hide in the hay!',
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    start: 1000,
    end: 1500,
    sky: ['#f7c873', '#e07a4a'],
    sun: '#fff6d8',
    hillFar: '#8a4a2a',
    hillNear: '#6b3520',
    ground: '#7a4a26',
    groundTop: '#a86a38',
    accent: '#e8e0c8',
    hint: 'Dodge the oven and the carving knives!',
  },
];

export function zoneAt(metres) {
  for (const zone of ZONES) {
    if (metres < zone.end) return zone;
  }
  return ZONES[ZONES.length - 1];
}

// Kinds of things the run throws at Tom. `jump` means clear it in the air,
// `slide` means duck under it, `avoid` means time it (knives) or stay out
// of it (mud slows you down).
export const KIND = {
  FENCE: 'fence',
  HAYBALE: 'haybale',
  PUMPKIN: 'pumpkin',
  BEAM: 'beam',
  MUD: 'mud',
  OVEN: 'oven',
  PAN: 'pan',
  KNIFE_FALLING: 'knife-falling',
  KNIFE_STUCK: 'knife-stuck',
  KNIFE_THROWN: 'knife-thrown',
  CORN: 'corn',
  FEATHER: 'feather',
  HAYSTACK: 'haystack',
};

export const OBSTACLE_DEFS = {
  [KIND.FENCE]: { w: 26, h: 58, jump: true },
  [KIND.HAYBALE]: { w: 58, h: 52, jump: true },
  [KIND.PUMPKIN]: { w: 44, h: 40, jump: true },
  [KIND.BEAM]: { w: 46, h: 999, slide: true },
  [KIND.MUD]: { w: 110, h: 10, avoid: true },
  [KIND.OVEN]: { w: 96, h: 92, jump: true },
  [KIND.PAN]: { w: 52, h: 34, jump: true },
  [KIND.KNIFE_STUCK]: { w: 14, h: 46, jump: true },
};
