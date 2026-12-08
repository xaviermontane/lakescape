import { CONFIG, MONSTER_SPEED } from './config.js';

export function createMonster() {
  return {
    angle: 0,
  };
}

export function normalizeAngle(angle) {
  return Math.atan2(
    Math.sin(angle),
    Math.cos(angle),
  );
}

// Signed shortest rotation between two angles.
export function shortestAngleDelta(fromAngle, toAngle) {
  return normalizeAngle(toAngle - fromAngle);
}

export function updateMonster(
  monster,
  targetAngle,
  deltaTime,
  lockedDirection = null,
) {
  const shortestDelta = shortestAngleDelta(
    monster.angle,
    targetAngle,
  );

  const direction =
    lockedDirection ?? Math.sign(shortestDelta);

  if (direction === 0) return true;

  let remainingAngle;

  if (lockedDirection === null) {
    remainingAngle = Math.abs(shortestDelta);
  } else if (direction > 0) {
    remainingAngle =
      (targetAngle - monster.angle + Math.PI * 2) %
      (Math.PI * 2);
  } else {
    remainingAngle =
      (monster.angle - targetAngle + Math.PI * 2) %
      (Math.PI * 2);
  }

  // Convert linear speed into angular speed.
  const angularStep =
    (MONSTER_SPEED / CONFIG.lakeRadius) * deltaTime;

  // Stop exactly at target instead of overshooting.
  if (remainingAngle <= angularStep) {
    monster.angle = normalizeAngle(targetAngle);
    return true;
  }

  monster.angle = normalizeAngle(
    monster.angle + direction * angularStep,
  );

  return false;
}

export function getMonsterPosition(monster) {
  const radius = CONFIG.lakeRadius + 8;

  return {
    x: CONFIG.center + Math.cos(monster.angle) * radius,
    y: CONFIG.center + Math.sin(monster.angle) * radius,
  };
}

export function getShorelineGap(playerAngle, monsterAngle) {
  return Math.abs(
    shortestAngleDelta(monsterAngle, playerAngle),
  ) * CONFIG.lakeRadius;
}