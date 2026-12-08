import { CONFIG, SHORE_RADIUS } from './config.js';

export function createPlayer() {
  return {
    x: CONFIG.center,
    y: CONFIG.center,
    heading: 0,
    totalAngularTravel: 0,
  };
}

function getPolarPosition(player) {
  const x = player.x - CONFIG.center;
  const y = player.y - CONFIG.center;

  return {
    distance: Math.hypot(x, y),
    angle: Math.atan2(y, x),
  };
}

export function updatePlayer(player, keys, deltaTime) {
  let dx = 0;
  let dy = 0;

  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;

  const inputLength = Math.hypot(dx, dy);

  if (inputLength > 0) {
    dx /= inputLength;
    dy /= inputLength;

    player.heading = Math.atan2(dy, dx);
  }

  const before = getPolarPosition(player);

  const velocityX = dx * CONFIG.playerSpeed;
  const velocityY = dy * CONFIG.playerSpeed;

  player.x += velocityX * deltaTime;
  player.y += velocityY * deltaTime;

  let after = getPolarPosition(player);

  // Keep the boat inside the shoreline.
  if (after.distance > SHORE_RADIUS) {
    const scale = SHORE_RADIUS / after.distance;

    player.x = CONFIG.center +
      (player.x - CONFIG.center) * scale;

    player.y = CONFIG.center +
      (player.y - CONFIG.center) * scale;

    after = getPolarPosition(player);
  }

  // Track angular movement around the lake.
  let angularDelta = 0;

  if (before.distance > 1 && after.distance > 1) {
    angularDelta = Math.atan2(
      Math.sin(after.angle - before.angle),
      Math.cos(after.angle - before.angle),
    );

    player.totalAngularTravel += Math.abs(angularDelta);
  }

  // Calculate radial and tangential velocity.
  let radialSpeed = 0;
  let tangentialSpeed = 0;

  if (after.distance > 1) {
    const radialX = Math.cos(after.angle);
    const radialY = Math.sin(after.angle);

    radialSpeed =
      velocityX * radialX + velocityY * radialY;

    tangentialSpeed =
      -velocityX * radialY + velocityY * radialX;
  }

  return {
    distance: after.distance,
    angle: after.angle,
    angularDelta,
    radialSpeed,
    tangentialSpeed,
    atShore: after.distance >= SHORE_RADIUS - 0.01,
  };
}

// Continue a committed escape in a straight radial line.
export function movePlayerOutward(player, angle, deltaTime) {
  player.heading = angle;

  player.x += Math.cos(angle) *
    CONFIG.playerSpeed * deltaTime;

  player.y += Math.sin(angle) *
    CONFIG.playerSpeed * deltaTime;

  const dx = player.x - CONFIG.center;
  const dy = player.y - CONFIG.center;

  const distance = Math.hypot(dx, dy);

  if (distance >= SHORE_RADIUS) {
    const scale = SHORE_RADIUS / distance;

    player.x = CONFIG.center + dx * scale;
    player.y = CONFIG.center + dy * scale;
  }

  const finalDistance = Math.hypot(
    player.x - CONFIG.center,
    player.y - CONFIG.center,
  );

  return {
    distance: finalDistance,
    atShore: finalDistance >= SHORE_RADIUS - 0.01,
  };
}

export function getPlayerAngle(player) {
  return Math.atan2(
    player.y - CONFIG.center,
    player.x - CONFIG.center,
  );
}