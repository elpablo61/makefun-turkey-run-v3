// Gobble Dash — tuning constants and the autumn palette.
// One place for every number the rest of the game tunes against, so a
// balance change never means hunting through the gameplay files.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 462; // top of the ground line, in world pixels
export const GRAVITY = 2300;
export const TURKEY_RUN_SPEED = 265;
export const TURKEY_DASH_SPEED = 540;
export const TURKEY_DASH_TIME = 0.32;
export const TURKEY_DASH_COOLDOWN = 2.6;
export const TURKEY_JUMP_SPEED = 790;
export const TURKEY_WIDTH = 46;
export const TURKEY_HEIGHT = 54;
export const MAX_LIVES = 3;
export const INVULN_TIME = 1.6;
export const CORN_SCORE = 50;
export const STAGE_BONUS = 500;
export const FEATHER_SCORE = 150;

// Autumn palette — one coherent Thanksgiving set used by every scene.
export const PALETTE = {
  skyTop: '#f9a55c',
  skyMid: '#f7c873',
  skyLow: '#fbe3a1',
  sun: '#fff3c4',
  hillFar: '#c98a4b',
  hillNear: '#a86f35',
  ground: '#8a5a2b',
  groundTop: '#b5773a',
  grass: '#d99a3d',
  barnRed: '#a63d2f',
  barnDark: '#7e2c22',
  hay: '#e8b64c',
  leafOrange: '#e07b39',
  leafRed: '#c94f32',
  leafYellow: '#e9b949',
  wood: '#6e4423',
  ovenGlow: '#ff7a1a',
  knifeSteel: '#dfe6ea',
  cream: '#fff6e0',
  ink: '#3a1f0d',
  farmerShirt: '#4f7a3d',
  farmerOveralls: '#3d5a80',
  turkeyBrown: '#8b5a2b',
  turkeyDark: '#6b4423',
  featherRed: '#c94f32',
  featherOrange: '#e07b39',
  featherGold: '#e9b949',
  featherGreen: '#5d7a3a',
  featherBlue: '#3d6a8a',
};
