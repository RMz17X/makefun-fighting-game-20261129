// Duel Senja — vector bodies for Kala and Sari. One drawFighter, poses
// per state. Feet are at (f.x, f.y); facing flips the drawing.
// A hit shows as a WHITE GLOW around the body, never a full white recolor;
// a downed fighter never glows (its flash is frozen by roundEnd).
import { STAGE } from './config.js';

const SKIN = '#e8b98a';
const SKIN_DARK = '#c98f5f';
const HAIR = '#241a2e';

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// x is the centre line in facing space (positive = in front).
export function drawFighter(ctx, f, frame) {
  const d = f.def;
  const h = f.h;
  const bob = f.state === 'idle' ? Math.sin(frame * 0.08 + f.x) * 2 : 0;
  const lean = f.state === 'hitstun' || f.state === 'blockstun' ? -0.22
    : f.state === 'attack' && f.move === 'heavy' ? 0.12 : 0;

  // Floor shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(f.x, STAGE.groundY + 6, f.w * 0.75, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);
  ctx.rotate(lean);
  if (f.flash > 0 && f.state !== 'down') {
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 16;
  }

  const hipY = -h * 0.48 + bob;
  const shoulderY = -h * 0.78 + bob;
  const headY = -h * 0.88 + bob;
  const headR = d.name === 'KALA' ? 15 : 13;

  if (f.state === 'down') {
    // Lying flat, head to the left (behind), circling stars above.
    ctx.rotate(0);
    ctx.fillStyle = d.dark;
    ctx.fillRect(-h * 0.42, -14, h * 0.8, 26);
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.ellipse(-h * 0.1, -8, h * 0.3, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, -h * 0.48, -10, headR, SKIN);
    // Circling stars.
    ctx.fillStyle = '#ffd23e';
    for (let i = 0; i < 3; i++) {
      const a = frame * 0.08 + (i * Math.PI * 2) / 3;
      const sx = -h * 0.48 + Math.cos(a) * 26;
      const sy = -34 + Math.sin(a) * 7;
      ctx.beginPath();
      ctx.arc(sx, sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Legs.
  const swing = f.state === 'walk' ? Math.sin(frame * 0.3 + f.x) * 14 : 0;
  if (f.state === 'jump') {
    limb(ctx, 0, hipY, -12, hipY + 26, 9, HAIR);
    limb(ctx, 0, hipY, 12, hipY + 22, 9, HAIR);
  } else if (f.state === 'attack' && f.move === 'kick') {
    limb(ctx, 0, hipY, -10, 0, 10, HAIR);
    limb(ctx, 0, hipY, 52, -h * 0.52, 10, d.dark); // extended leg
    circle(ctx, 56, -h * 0.52, 7, SKIN);
  } else {
    limb(ctx, 0, hipY, -8 + swing, 0, 10, HAIR);
    limb(ctx, 0, hipY, 10 - swing, 0, 10, d.dark);
  }

  // Torso: broad for Kala, slim for Sari.
  const halfW = d.name === 'KALA' ? 21 : 16;
  ctx.fillStyle = d.color;
  ctx.beginPath();
  ctx.moveTo(-halfW, hipY);
  ctx.lineTo(-halfW - 2, shoulderY + 8);
  ctx.lineTo(halfW + 2, shoulderY + 8);
  ctx.lineTo(halfW, hipY);
  ctx.closePath();
  ctx.fill();
  // Sash.
  ctx.fillStyle = d.accent;
  ctx.fillRect(-halfW, hipY - 8, halfW * 2, 7);
  // Chest wrap line.
  ctx.strokeStyle = d.dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-halfW + 3, shoulderY + 20);
  ctx.lineTo(halfW - 3, shoulderY + 20);
  ctx.stroke();

  // Arms per pose.
  const front = 1; // +x is forward in facing space
  if (f.state === 'block') {
    limb(ctx, -6, shoulderY + 6, 16, shoulderY + 26, 8, SKIN);
    limb(ctx, 6, shoulderY + 6, 20, shoulderY + 2, 8, SKIN_DARK);
    // Shield arc.
    ctx.strokeStyle = 'rgba(120,180,255,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(26, shoulderY + 14, 26, -Math.PI * 0.6, Math.PI * 0.55);
    ctx.stroke();
  } else if (f.state === 'attack' && f.move === 'jab') {
    limb(ctx, -4, shoulderY + 6, -12, shoulderY + 24, 8, SKIN_DARK);
    limb(ctx, 4, shoulderY + 6, 46, shoulderY + 2, 8, SKIN); // extended fist
    circle(ctx, 48, shoulderY + 2, 6, SKIN);
  } else if (f.state === 'attack' && f.move === 'heavy') {
    limb(ctx, -4, shoulderY + 6, -14, headY - 16, 8, SKIN_DARK);
    limb(ctx, 6, shoulderY + 6, 16, headY - 20, 8, SKIN); // both arms overhead
    circle(ctx, 16, headY - 22, 7, SKIN);
  } else if (f.state === 'attack' && f.move === 'special') {
    limb(ctx, -4, shoulderY + 6, 22, shoulderY + 4, 8, SKIN);
    limb(ctx, 6, shoulderY + 6, 24, shoulderY + 14, 8, SKIN_DARK);
    // Glowing wind ball at the palms.
    const g = ctx.createRadialGradient(34, shoulderY + 8, 2, 34, shoulderY + 8, 20);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.5, 'rgba(160,230,220,0.7)');
    g.addColorStop(1, 'rgba(160,230,220,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(34, shoulderY + 8, 20, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, 34, shoulderY + 8, 8, '#eafaf7');
  } else if (f.state === 'win') {
    limb(ctx, -4, shoulderY + 6, -14, shoulderY + 26, 8, SKIN_DARK);
    limb(ctx, 6, shoulderY + 6, 14, headY - 24, 8, SKIN); // fist raised
    circle(ctx, 15, headY - 26, 7, SKIN);
  } else if (f.state === 'jump') {
    limb(ctx, -4, shoulderY + 6, -14, shoulderY + 18, 8, SKIN_DARK);
    limb(ctx, 6, shoulderY + 6, 16, shoulderY + 16, 8, SKIN);
  } else {
    // Idle / walk / hurt: guard up, forearms in front of the chest.
    const guard = f.state === 'idle' ? Math.sin(frame * 0.08 + f.x) * 2 : 0;
    limb(ctx, -4, shoulderY + 6, 12, shoulderY + 14 + guard, 8, SKIN);
    limb(ctx, 6, shoulderY + 6, 18, shoulderY + 2 + guard, 8, SKIN_DARK);
    circle(ctx, 19, shoulderY + 2 + guard, 5, SKIN);
  }

  // Head.
  circle(ctx, 2, headY, headR, SKIN);
  if (d.name === 'KALA') {
    // Headband with tails.
    ctx.fillStyle = d.color;
    ctx.fillRect(-headR - 2, headY - 8, headR * 2 + 4, 7);
    const wave = Math.sin(frame * 0.15 + f.x) * 3;
    limb(ctx, -headR, headY - 4, -headR - 18, headY + 6 + wave, 4, d.color);
    limb(ctx, -headR, headY - 2, -headR - 14, headY + 14 + wave, 4, d.accent);
    // Brow + eye.
    ctx.fillStyle = '#241a2e';
    ctx.fillRect(4, headY - 4, 6, 2);
  } else {
    // Hair + ponytail.
    ctx.fillStyle = HAIR;
    ctx.beginPath();
    ctx.arc(0, headY - 3, headR + 1, Math.PI, 0);
    ctx.fill();
    const wave = Math.sin(frame * 0.18 + f.x) * 4;
    limb(ctx, -headR + 2, headY - 6, -headR - 20, headY + 10 + wave, 5, HAIR);
    circle(ctx, -headR - 20, headY + 10 + wave, 4, HAIR);
    ctx.fillStyle = d.accent;
    ctx.fillRect(-headR - 2, headY - 9, 5, 5);
    ctx.fillStyle = '#241a2e';
    ctx.fillRect(5, headY - 4, 5, 2);
  }

  ctx.restore();
}
