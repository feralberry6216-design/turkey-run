// Tuning and stage table for Turkey Run. One place for every number the
// world, the renderer and the autopilot agree on.

export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 468;
export const ESCAPE_DISTANCE = 1000; // metres: reach it and the turkey is free
export const GRAVITY = 2500;
export const JUMP_SPEED = 1020;
export const DASH_SPEED = 820;
export const DASH_TIME = 0.45;
export const START_SPEED = 250;
export const MAX_SPEED = 540;
export const TURKEY_X = 180;

export const TURKEY = {
  width: 64,
  height: 62,
  duckHeight: 38,
  runCycle: 0.16,
};

export const FARMER = {
  width: 66,
  height: 92,
  // Farmer gap 0..100: 100 means far behind and safe, 0 means caught.
  startGap: 72,
  stumbleCost: 16,
  puddleCostPerSec: 10,
  cornGain: 1.5,
  dashGainPerSec: 6,
  regenPerSec: 1.2,
  alarmBelow: 26,
};

// Stages the run passes through: the farmyard, the barn, then the kitchen.
// Each stage shifts the palette, the scenery and what spawns.
export const STAGES = [
  {
    name: 'FARMYARD',
    from: 0,
    skyTop: '#f7b733',
    skyBottom: '#fde8a8',
    hill: '#c98a2e',
    ground: '#a0662c',
    groundDark: '#7d4e20',
    accent: '#8a5a2b',
    spawnGap: [11, 18],
    weights: { hay: 5, fence: 4, oven: 0, knife: 2, puddle: 2, corn: 5, pie: 0, feather: 0 },
  },
  {
    name: 'THE BARN',
    from: 300,
    skyTop: '#e8803a',
    skyBottom: '#f9cf7d',
    hill: '#a34d1f',
    ground: '#8a5426',
    groundDark: '#6b3f1c',
    accent: '#7c2f22',
    spawnGap: [10, 16],
    weights: { hay: 4, fence: 4, oven: 2, knife: 3, puddle: 2, corn: 5, pie: 1, feather: 0 },
  },
  {
    name: 'THE KITCHEN',
    from: 650,
    skyTop: '#d95f2b',
    skyBottom: '#f2a65e',
    hill: '#8a3d18',
    ground: '#6e4526',
    groundDark: '#54331c',
    accent: '#5c1f16',
    spawnGap: [10, 15],
    weights: { hay: 2, fence: 3, oven: 4, knife: 4, puddle: 2, corn: 4, pie: 1, feather: 1 },
  },
];

export const SCORES = { corn: 10, pie: 50, feather: 25, metre: 1 };
export const LIVES_START = 3;
export const INVINCIBLE_TIME = 1.6;
