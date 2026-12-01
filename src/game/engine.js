import {
  CONFIG,
  MONSTER_SPEED,
  SHORE_RADIUS,
} from './config.js';

import {
  createPlayer,
  updatePlayer,
  movePlayerOutward,
  getPlayerAngle,
} from './player.js';

import {
  createMonster,
  updateMonster,
  shortestAngleDelta,
} from './monster.js';

import {
  drawLake,
  drawPlayer,
  drawEndOverlay,
} from './lake.js';

const MOVEMENT_KEYS = new Set([
  'w', 'a', 's', 'd',
  'arrowup', 'arrowdown',
  'arrowleft', 'arrowright',
]);

const STATE_LABELS = {
  playing: 'IN PROGRESS',
  escaped: 'ESCAPED',
  caught: 'INTERCEPTED',
};

export function createGame(canvas, ui = {}) {
  if (!canvas) {
    throw new Error('Game canvas #game was not found.');
  }

  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Your browser does not support Canvas 2D.');
  }

  canvas.width = CONFIG.canvasSize;
  canvas.height = CONFIG.canvasSize;

  const keys = new Set();

  let player;
  let monster;
  let state;
  let elapsed;

  let lastFrame = 0;
  let showGuide = false;
  let escapeAttempt = null;

  // Get normalized movement input.
  function getInputVector() {
    let dx = 0;
    let dy = 0;

    if (keys.has('w') || keys.has('arrowup')) dy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) dy += 1;
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright')) dx += 1;

    const length = Math.hypot(dx, dy);

    if (length > 0) {
      dx /= length;
      dy /= length;
    }

    return { dx, dy };
  }

  // Reset all game state.
  function reset() {
    player = createPlayer();
    monster = createMonster();

    state = 'playing';
    elapsed = 0;

    showGuide = false;
    escapeAttempt = null;

    keys.clear();

    if (ui.hintButton) {
      ui.hintButton.textContent = 'HINT';
      ui.hintButton.setAttribute('aria-pressed', 'false');
    }

    syncUI();
    render();
  }

  // Calculate the race and commit to an escape.
  function startEscapeAttempt() {
    const playerAngle = getPlayerAngle(player);

    const delta = shortestAngleDelta(
      monster.angle,
      playerAngle,
    );

    const direction = Math.sign(delta) || 1;

    const playerDistance = Math.hypot(
      player.x - CONFIG.center,
      player.y - CONFIG.center,
    );

    const remainingPlayerDistance =
      SHORE_RADIUS - playerDistance;

    const playerArrivalTime =
      remainingPlayerDistance / CONFIG.playerSpeed;

    const monsterTravelDistance =
      Math.abs(delta) * CONFIG.lakeRadius;

    const monsterArrivalTime =
      monsterTravelDistance / MONSTER_SPEED;

    escapeAttempt = {
      angle: playerAngle,
      direction,
      playerArrivalTime,
      monsterArrivalTime,
      elapsed: 0,
    };

    keys.clear();
  }

  // Update game simulation.
  function update(deltaTime) {
    if (state !== 'playing') return;

    elapsed += deltaTime;

    let movement;

    if (escapeAttempt) {
      // Check whether the player is steering inward.
      const input = getInputVector();

      const radialInput =
        input.dx * Math.cos(escapeAttempt.angle) +
        input.dy * Math.sin(escapeAttempt.angle);

      // Cancel the escape if the player deliberately moves inward.
      if (radialInput < -0.25) {
        escapeAttempt = null;

        movement = updatePlayer(
          player,
          keys,
          deltaTime,
        );

        // Resume normal monster pursuit.
        updateMonster(
          monster,
          getPlayerAngle(player),
          deltaTime,
        );
      } else {
        // Continue moving toward shore.
        movement = movePlayerOutward(
          player,
          escapeAttempt.angle,
          deltaTime,
        );

        // Continue the monster's pursuit.
        updateMonster(
          monster,
          escapeAttempt.angle,
          deltaTime,
          escapeAttempt.direction,
        );

        escapeAttempt.elapsed += deltaTime;
      }
    } else {
      // Normal player movement.
      movement = updatePlayer(
        player,
        keys,
        deltaTime,
      );

      const orbitMin =
        CONFIG.lakeRadius * CONFIG.orbitMinRatio;

      const orbitMax =
        CONFIG.lakeRadius * CONFIG.orbitMaxRatio;

      const inEscapeBand =
        movement.distance >= orbitMin &&
        movement.distance <= orbitMax;

      const movingMostlyOutward =
        movement.radialSpeed >= CONFIG.playerSpeed * 0.9 &&
        Math.abs(movement.tangentialSpeed) <=
          CONFIG.playerSpeed * 0.35;

      const hasBuiltAngularSeparation =
        player.totalAngularTravel >=
        CONFIG.orbitTravelRequired;

      // Start the escape when the player meets the movement conditions.
      if (
        inEscapeBand &&
        movingMostlyOutward &&
        hasBuiltAngularSeparation
      ) {
        startEscapeAttempt();

        updateMonster(
          monster,
          escapeAttempt.angle,
          deltaTime,
          escapeAttempt.direction,
        );

        escapeAttempt.elapsed += deltaTime;
      } else {
        // Normal shoreline pursuit.
        updateMonster(
          monster,
          getPlayerAngle(player),
          deltaTime,
        );
      }
    }

    // Resolve the race as soon as either arrival time is reached.
    if (escapeAttempt) {
      const playerWins =
        escapeAttempt.playerArrivalTime <
        escapeAttempt.monsterArrivalTime;

      const raceDuration = Math.min(
        escapeAttempt.playerArrivalTime,
        escapeAttempt.monsterArrivalTime,
      );

      if (escapeAttempt.elapsed >= raceDuration) {
        state = playerWins ? 'escaped' : 'caught';
        keys.clear();
      }
    }
  }

  // Update interface elements.
  function syncUI() {
    if (ui.status) {
      ui.status.textContent = STATE_LABELS[state];
    }

    if (ui.timer) {
      ui.timer.textContent = `${elapsed.toFixed(1)}s`;
    }

    if (!ui.message) return;

    if (state === 'escaped') {
      ui.message.textContent =
        'You reached shore before the monster. You escaped.';
    } else if (state === 'caught') {
      ui.message.textContent =
        'The monster reached your landing point first. Try again.';
    } else if (escapeAttempt) {
      ui.message.textContent =
        'Escape committed. Keep moving outward.';
    } else if (showGuide) {
      ui.message.textContent =
        'Orbit between 0.22R and 0.25R. Build angular separation, then commit to a straight outward dash.';
    } else {
      ui.message.textContent =
        'Circle strategically, then make a straight dash for shore. The monster moves at 4× your speed.';
    }
  }

  // Render the complete game.
  function render() {
    drawLake(ctx, showGuide);
    drawPlayer(ctx, player);

    // Position the HTML/CSS monster marker.
    if (ui.monsterElement) {
      const position = {
        x: CONFIG.center +
          Math.cos(monster.angle) * (CONFIG.lakeRadius + 8),

        y: CONFIG.center +
          Math.sin(monster.angle) * (CONFIG.lakeRadius + 8),
      };

      ui.monsterElement.style.left =
        `${(position.x / CONFIG.canvasSize) * 100}%`;

      ui.monsterElement.style.top =
        `${(position.y / CONFIG.canvasSize) * 100}%`;
    }

    if (state === 'escaped') {
      drawEndOverlay(
        ctx,
        'ESCAPED',
        'Press RESTART or R to play again',
      );
    }

    if (state === 'caught') {
      drawEndOverlay(
        ctx,
        'INTERCEPTED',
        'Press RESTART or R to try again',
      );
    }
  }

  // Keyboard input.
  function onKeyDown(event) {
    const key = event.key.toLowerCase();

    if (MOVEMENT_KEYS.has(key)) {
      event.preventDefault();

      if (state === 'playing') {
        keys.add(key);
      }
    }

    if (key === 'r') {
      reset();
    }
  }

  function onKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }

  function onBlur() {
    keys.clear();
  }

  // Main animation loop.
  function frame(timestamp) {
    const deltaTime = lastFrame === 0
      ? 0
      : Math.min((timestamp - lastFrame) / 1000, 0.033);

    lastFrame = timestamp;

    update(deltaTime);
    syncUI();
    render();

    requestAnimationFrame(frame);
  }

  // Register event listeners.
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  if (ui.resetButton) {
    ui.resetButton.addEventListener('click', reset);
  }

  if (ui.hintButton) {
    ui.hintButton.addEventListener('click', () => {
      showGuide = !showGuide;

      ui.hintButton.textContent =
        showGuide ? 'HIDE HINT' : 'HINT';

      ui.hintButton.setAttribute(
        'aria-pressed',
        String(showGuide),
      );

      syncUI();
      render();
    });
  }

  // Initialize.
  reset();
  requestAnimationFrame(frame);
}