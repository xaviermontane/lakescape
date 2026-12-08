import { CONFIG, SHORE_RADIUS } from './config.js';
import { getMonsterPosition } from './monster.js';

export function drawLake(ctx, showGuide) {
  const { canvasSize, center, lakeRadius } = CONFIG;

  ctx.clearRect(0, 0, canvasSize, canvasSize);

  // Background
  ctx.fillStyle = '#0b1118';
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  // Surrounding land
  ctx.beginPath();
  ctx.arc(
    center,
    center,
    lakeRadius + 17,
    0,
    Math.PI * 2,
  );

  ctx.fillStyle = '#18232b';
  ctx.fill();

  // Water
  ctx.beginPath();
  ctx.arc(
    center,
    center,
    lakeRadius,
    0,
    Math.PI * 2,
  );

  ctx.fillStyle = '#17445a';
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.strokeStyle = '#9ab9c5';
  ctx.stroke();

  // Mathematical orbit guide
  if (showGuide) {
    const innerRadius =
      lakeRadius * CONFIG.orbitMinRatio;

    const outerRadius =
      lakeRadius * CONFIG.orbitMaxRatio;

    ctx.save();

    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(221, 237, 242, 0.8)';

    for (const radius of [innerRadius, outerRadius]) {
      ctx.beginPath();
      ctx.arc(
        center,
        center,
        radius,
        0,
        Math.PI * 2,
      );

      ctx.stroke();
    }

    ctx.restore();

    ctx.fillStyle = '#d6e5eb';
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';

    ctx.fillText(
      'SAFE ORBIT BAND',
      center + outerRadius + 8,
      center - 5,
    );

    ctx.fillText(
      '0.22R – 0.25R',
      center + outerRadius + 8,
      center + 10,
    );
  }

  // Shoreline
  ctx.beginPath();
  ctx.arc(
    center,
    center,
    lakeRadius,
    0,
    Math.PI * 2,
  );

  ctx.strokeStyle = 'rgba(210, 231, 239, 0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Centre marker
  ctx.beginPath();
  ctx.arc(center, center, 2, 0, Math.PI * 2);

  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();

  // Playable boundary
  ctx.beginPath();
  ctx.arc(
    center,
    center,
    SHORE_RADIUS,
    0,
    Math.PI * 2,
  );

  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function drawPlayer(ctx, player) {
  ctx.save();

  ctx.translate(player.x, player.y);
  ctx.rotate(player.heading);

  // Boat
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(-8, -6);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-8, 6);
  ctx.closePath();

  ctx.fillStyle = '#f1f5f7';
  ctx.fill();

  ctx.strokeStyle = '#9eb6c2';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

export function drawMonster(ctx, monster) {
  const { x, y } = getMonsterPosition(monster);

  ctx.save();

  // Monster body
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#ff4545';
  ctx.fill();

  // White eyes
  ctx.fillStyle = '#ffffff';

  ctx.beginPath();
  ctx.arc(x - 4, y - 3, 3, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 3, 3, 0, Math.PI * 2);
  ctx.fill();

  // Pupils
  ctx.fillStyle = '#111111';

  ctx.beginPath();
  ctx.arc(x - 4, y - 3, 1.5, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 3, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Mouth
  ctx.beginPath();
  ctx.arc(x, y + 3, 4, 0, Math.PI);
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

export function drawEndOverlay(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(5, 10, 15, 0.78)';

  ctx.fillRect(
    0,
    0,
    CONFIG.canvasSize,
    CONFIG.canvasSize,
  );

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f1f5f7';
  ctx.font = '600 30px Arial';

  ctx.fillText(
    title,
    CONFIG.center,
    CONFIG.center - 8,
  );

  ctx.fillStyle = '#b6c5ce';
  ctx.font = '14px Arial';

  ctx.fillText(
    subtitle,
    CONFIG.center,
    CONFIG.center + 24,
  );
}