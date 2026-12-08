export const CONFIG = Object.freeze({
  canvasSize: 600,
  center: 300,
  lakeRadius: 220,

  playerSpeed: 150,
  monsterSpeedMultiplier: 4,

  playerRadius: 7,
  monsterRadius: 9,

  catchDistance: 12,

  orbitMinRatio: 0.22,
  orbitMaxRatio: 0.25,

  orbitTravelRequired: 0.75,
});

export const MONSTER_SPEED =
  CONFIG.playerSpeed * CONFIG.monsterSpeedMultiplier;

export const SHORE_RADIUS =
  CONFIG.lakeRadius - CONFIG.playerRadius;