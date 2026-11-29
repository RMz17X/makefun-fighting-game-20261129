// Duel Senja — the stage. A temple courtyard at dusk, drawn in layers:
// sky, sun, mountains, the split gate (candi bentar), torches, stone floor.
// Nothing here moves with the fighters; the torch flames flicker with the
// frame so a frozen screenshot still shows a living stage.
import { STAGE } from "./config.js";

export function drawStage(ctx, frame) {
  const { w, h, groundY } = STAGE;

  // Sky: dusk gradient, deep purple up top to burnt orange at the horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, "#2b1b4d");
  sky.addColorStop(0.55, "#7a2e5d");
  sky.addColorStop(0.85, "#e2703a");
  sky.addColorStop(1, "#f7a44a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, groundY);

  // Low sun.
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath();
  ctx.arc(w - 180, 150, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,217,138,0.25)";
  ctx.beginPath();
  ctx.arc(w - 180, 150, 62, 0, Math.PI * 2);
  ctx.fill();

  // Mountains.
  ctx.fillStyle = "#4a2a5e";
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(120, 330);
  ctx.lineTo(260, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#3c2150";
  ctx.beginPath();
  ctx.moveTo(180, groundY);
  ctx.lineTo(360, 300);
  ctx.lineTo(560, groundY);
  ctx.closePath();
  ctx.fill();

  // Candi bentar — the split gate, two mirrored towers.
  drawGateTower(ctx, 150, groundY);
  drawGateTower(ctx, w - 150, groundY, true);

  // Far temple roofline between the towers.
  ctx.fillStyle = "#2e1a42";
  ctx.beginPath();
  ctx.moveTo(340, groundY);
  ctx.lineTo(360, 420);
  ctx.lineTo(420, 380);
  ctx.lineTo(480, 420);
  ctx.lineTo(500, 380);
  ctx.lineTo(560, 420);
  ctx.lineTo(580, 380);
  ctx.lineTo(620, groundY);
  ctx.closePath();
  ctx.fill();

  // Stone floor.
  ctx.fillStyle = "#5c4a3a";
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.fillStyle = "#6b5847";
  ctx.fillRect(0, groundY, w, 10);
  // Floor tiles.
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 2;
  for (let x = 0; x <= w; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, groundY + 10);
    ctx.lineTo(x - 30, h);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, groundY + 46);
  ctx.lineTo(w, groundY + 46);
  ctx.stroke();

  // Torches flanking the fight.
  drawTorch(ctx, 90, groundY, frame);
  drawTorch(ctx, w - 90, groundY, frame);
}

function drawGateTower(ctx, cx, groundY, mirror = false) {
  const dir = mirror ? -1 : 1;
  ctx.fillStyle = "#33224e";
  // Stepped tower: three receding tiers.
  const tiers = [
    { y: groundY - 170, w: 90, h: 170 },
    { y: groundY - 230, w: 64, h: 62 },
    { y: groundY - 268, w: 40, h: 40 },
  ];
  for (const t of tiers) {
    ctx.fillRect(cx - t.w / 2, t.y, t.w, t.h);
  }
  // Arched doorway.
  ctx.fillStyle = "#1c1030";
  ctx.beginPath();
  ctx.moveTo(cx - 16, groundY);
  ctx.lineTo(cx - 16, groundY - 90);
  ctx.arc(cx, groundY - 90, 16, Math.PI, 0);
  ctx.lineTo(cx + 16, groundY);
  ctx.closePath();
  ctx.fill();
  // A small flame in the doorway.
  ctx.fillStyle = "#ffb03a";
  ctx.beginPath();
  ctx.arc(cx, groundY - 30, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawTorch(ctx, x, groundY, frame) {
  ctx.fillStyle = "#3a2a1e";
  ctx.fillRect(x - 4, groundY - 78, 8, 78);
  ctx.fillStyle = "#5c4a3a";
  ctx.fillRect(x - 8, groundY - 84, 16, 8);
  // Flickering flame.
  const flick = Math.sin(frame / 5 + x) * 3;
  ctx.fillStyle = "#ff9a2a";
  ctx.beginPath();
  ctx.moveTo(x - 7, groundY - 84);
  ctx.quadraticCurveTo(x + flick, groundY - 112, x, groundY - 104 - Math.abs(flick));
  ctx.quadraticCurveTo(x - flick, groundY - 112, x + 7, groundY - 84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,180,80,0.18)";
  ctx.beginPath();
  ctx.arc(x, groundY - 96, 26, 0, Math.PI * 2);
  ctx.fill();
}
