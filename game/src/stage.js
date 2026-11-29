// Duel Senja — the temple courtyard at dusk: sky, low sun, mountains,
// two candi bentar split-gate towers, a far temple roofline, stone floor
// and two flickering torches. Pure canvas, no assets.
import { STAGE } from './config.js';

function tower(ctx, x, w, h, flip) {
  const top = STAGE.groundY - h;
  ctx.save();
  ctx.translate(x, 0);
  if (flip) ctx.scale(-1, 1);
  // Stepped body.
  ctx.fillStyle = '#5d4a6e';
  ctx.fillRect(0, top + 60, w, h - 60);
  ctx.fillStyle = '#6b5878';
  ctx.fillRect(-6, top + 110, w + 6, h - 110);
  // Arched doorway.
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.moveTo(14, STAGE.groundY);
  ctx.lineTo(14, top + 120);
  ctx.quadraticCurveTo(w / 2, top + 78, w - 14, top + 120);
  ctx.lineTo(w - 14, STAGE.groundY);
  ctx.closePath();
  ctx.fill();
  // Tiered roof.
  ctx.fillStyle = '#7d6589';
  ctx.fillRect(-10, top + 34, w + 10, 26);
  ctx.fillStyle = '#8d7599';
  ctx.fillRect(-4, top + 12, w - 8, 22);
  ctx.fillStyle = '#a68fb2';
  ctx.fillRect(w / 2 - 8, top - 8, 16, 20);
  // Stone seams.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = top + 150; y < STAGE.groundY - 8; y += 34) {
    ctx.beginPath();
    ctx.moveTo(2, y);
    ctx.lineTo(w - 2, y);
    ctx.stroke();
  }
  ctx.restore();
}

function torch(ctx, x, frame) {
  const flick = Math.sin(frame * 0.31 + x) * 2 + Math.sin(frame * 0.53 + x * 2) * 1.5;
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(x - 3, STAGE.groundY - 74, 6, 74);
  ctx.fillStyle = '#54402c';
  ctx.fillRect(x - 7, STAGE.groundY - 80, 14, 8);
  const glow = ctx.createRadialGradient(x, STAGE.groundY - 96, 2, x, STAGE.groundY - 96, 34);
  glow.addColorStop(0, 'rgba(255,180,60,0.55)');
  glow.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, STAGE.groundY - 96, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9a2e';
  ctx.beginPath();
  ctx.moveTo(x, STAGE.groundY - 118 + flick);
  ctx.quadraticCurveTo(x + 9, STAGE.groundY - 100, x, STAGE.groundY - 84);
  ctx.quadraticCurveTo(x - 9, STAGE.groundY - 100, x, STAGE.groundY - 118 + flick);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(x, STAGE.groundY - 108 + flick);
  ctx.quadraticCurveTo(x + 5, STAGE.groundY - 96, x, STAGE.groundY - 86);
  ctx.quadraticCurveTo(x - 5, STAGE.groundY - 96, x, STAGE.groundY - 108 + flick);
  ctx.fill();
}

export function drawStage(ctx, frame) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE.groundY);
  sky.addColorStop(0, '#2b1b4d');
  sky.addColorStop(0.45, '#7a2e5d');
  sky.addColorStop(0.75, '#e2703a');
  sky.addColorStop(1, '#f7a44a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE.w, STAGE.groundY);

  // Low sun.
  const sun = ctx.createRadialGradient(690, 330, 8, 690, 330, 110);
  sun.addColorStop(0, 'rgba(255,236,170,0.95)');
  sun.addColorStop(0.35, 'rgba(255,190,90,0.55)');
  sun.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(690, 330, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(690, 330, 34, 0, Math.PI * 2);
  ctx.fill();

  // Mountains.
  ctx.fillStyle = '#3d2350';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.lineTo(150, 330);
  ctx.lineTo(300, 420);
  ctx.lineTo(430, 350);
  ctx.lineTo(560, 430);
  ctx.lineTo(700, 360);
  ctx.lineTo(830, 425);
  ctx.lineTo(960, 350);
  ctx.lineTo(960, 470);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();

  // Far temple roofline.
  ctx.fillStyle = '#4a2c55';
  ctx.fillRect(380, 428, 200, 10);
  ctx.beginPath();
  ctx.moveTo(360, 430);
  ctx.lineTo(480, 388);
  ctx.lineTo(600, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(472, 372, 16, 18);

  // Candi bentar split gates.
  tower(ctx, 84, 74, 300, false);
  tower(ctx, 802, 74, 300, true);

  // Stone floor.
  const floor = ctx.createLinearGradient(0, STAGE.groundY, 0, STAGE.h);
  floor.addColorStop(0, '#4b3d55');
  floor.addColorStop(1, '#241a2e');
  ctx.fillStyle = floor;
  ctx.fillRect(0, STAGE.groundY, STAGE.w, STAGE.h - STAGE.groundY);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = STAGE.groundY + 16; y < STAGE.h; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE.w, y);
    ctx.stroke();
  }
  for (let x = 40; x < STAGE.w; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, STAGE.groundY);
    ctx.lineTo(x - 30, STAGE.h);
    ctx.stroke();
  }
  // Warm light pooling on the floor.
  const pool = ctx.createRadialGradient(480, 540, 10, 480, 540, 320);
  pool.addColorStop(0, 'rgba(255,170,80,0.14)');
  pool.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, STAGE.groundY, STAGE.w, STAGE.h - STAGE.groundY);

  torch(ctx, 168, frame);
  torch(ctx, 792, frame);
}
