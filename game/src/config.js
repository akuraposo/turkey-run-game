// Gobble Run — tuning and stage definitions.
// One place holds every number that shapes how the escape feels, so a
// balance change never means hunting through the physics or the drawing.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;

export const STAGES = [
  {
    name: 'STAGE 1 · THE FARMYARD',
    sub: 'Dawn on the farm — run before the farmer wakes up properly',
    lengthM: 900,
    baseSpeed: 340,
    skyTop: '#f7b267',
    skyMid: '#f4845f',
    skyBot: '#f7ede2',
    ground: '#8a5a2b',
    grass: '#7da05c',
    obstacleGap: [520, 900],
    knifeEvery: 3,
    ovenEvery: 0,
  },
  {
    name: 'STAGE 2 · THE BARN',
    sub: 'Through the hayloft — mind the pitchforks and the hanging knives',
    lengthM: 1100,
    baseSpeed: 400,
    skyTop: '#5b4a68',
    skyMid: '#a06b4d',
    skyBot: '#e8c07a',
    ground: '#6b4423',
    grass: '#c9a227',
    obstacleGap: [460, 780],
    knifeEvery: 2,
    ovenEvery: 0,
  },
  {
    name: 'STAGE 3 · THE KITCHEN',
    sub: 'Past the oven, past the carving knife — the back door is open!',
    lengthM: 1200,
    baseSpeed: 460,
    skyTop: '#3d2c4d',
    skyMid: '#7a3b3b',
    skyBot: '#e07856',
    ground: '#4a3226',
    grass: '#b5542d',
    obstacleGap: [400, 700],
    knifeEvery: 2,
    ovenEvery: 3,
  },
];

export const PLAYER = {
  x: 300,
  w: 86,
  h: 74,
  jumpV: 1150,
  doubleJumpV: 1000,
  gravity: 2200,
  slideTime: 0.55,
  dashTime: 0.45,
  dashSpeed: 420,
  dashCooldown: 2.6,
  invulnTime: 1.4,
};

export const FARMER = {
  startGap: 260,
  catchGap: 52,
  creepPerHit: 100,
  creepPerSecond: 9,
  recoverPerSecond: 26,
  maxGap: 330,
};

export const SCORE = {
  corn: 10,
  metre: 1,
  stageBonus: 250,
  hideBonus: 25,
  nearMiss: 15,
};

export const LIVES = 3;
export const CORN_PER_STAGE = 14;
export const HAY_PER_STAGE = 3;
