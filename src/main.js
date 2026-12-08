import './style.css';
import { createGame } from './game/engine.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');

createGame(canvas, {
  status: document.querySelector('#game-status'),
  timer: document.querySelector('#game-time'),
  message: document.querySelector('#game-message'),
  resetButton: document.querySelector('#reset'),
  hintButton: document.querySelector('#hint'),
  monsterElement: document.querySelector('#monster'),
});

const SIZE = 600;
const CENTER = SIZE / 2;
const LAKE_RADIUS = 220;

canvas.width = SIZE;
canvas.height = SIZE;

// Game configuration
const PLAYER_SPEED = 3;

const player = {
  x: CENTER,
  y: CENTER,
  radius: 8,
};

// Input handling
const keys = new Set();

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();

  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
    event.preventDefault();
    keys.add(key);
  }
});

window.addEventListener('keyup', (event) => {
  keys.delete(event.key.toLowerCase());
});

// Player movement
function update() {
  let dx = 0;
  let dy = 0;

  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;

  // Normalize diagonal movement
  const magnitude = Math.hypot(dx, dy);

  if (magnitude > 0) {
    dx /= magnitude;
    dy /= magnitude;
  }

  player.x += dx * PLAYER_SPEED;
  player.y += dy * PLAYER_SPEED;

  // Keep player inside the lake
  const distance = Math.hypot(
    player.x - CENTER,
    player.y - CENTER
  );

  const maxDistance = LAKE_RADIUS - player.radius;

  if (distance > maxDistance) {
    const angle = Math.atan2(
      player.y - CENTER,
      player.x - CENTER
    );

    player.x = CENTER + Math.cos(angle) * maxDistance;
    player.y = CENTER + Math.sin(angle) * maxDistance;
  }
}

// Rendering
function draw() {
  ctx.clearRect(0, 0, SIZE, SIZE);

  // Lake
  ctx.beginPath();
  ctx.arc(CENTER, CENTER, LAKE_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = '#173b52';
  ctx.fill();

  ctx.strokeStyle = '#8bb5c9';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Player
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fillStyle = '#e5e7eb';
  ctx.fill();
}

// Main game loop
function gameLoop() {
  update();
  draw();

  requestAnimationFrame(gameLoop);
}

// Reset
document.querySelector('#reset').addEventListener('click', () => {
  player.x = CENTER;
  player.y = CENTER;
});

// Start
gameLoop();