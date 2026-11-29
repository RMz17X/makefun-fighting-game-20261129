// Duel Senja — one frame: stage, fighters, projectiles, sparks, HUD, banner.
import { STAGE } from './config.js';
import { drawStage } from './stage.js';
import { drawFighter } from './fighters.js';

function bar(ctx, x, y, w, h, frac, color, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = frac > 0.25 ? color : '#e2483d';
  const fw = Math.max(0, w * Math.min(1, frac));
  ctx.fillRect(flip ? x + w - fw : x, y, fw, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
}

function pips(ctx, x, y, won, color) {
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < won ? color : 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.arc(x + i * 18, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSpark(ctx, s) {
  const t = s.life / 12;
  if (s.kind === 'hit') {
    ctx.strokeStyle = `rgba(255,210,62,${t})`;
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.4;
      ctx.beginPath();
      ctx.moveTo(s.x + Math.cos(a) * 4, s.y + Math.sin(a) * 4);
      ctx.lineTo(s.x + Math.cos(a) * (10 + 14 * t), s.y + Math.sin(a) * (10 + 14 * t));
      ctx.stroke();
    }
    ctx.fillStyle = `rgba(255,240,160,${t})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 5 + 4 * t, 0, Math.PI * 2);
    ctx.fill();
  } else if (s.kind === 'block') {
    ctx.strokeStyle = `rgba(120,180,255,${t})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 10 + 14 * (1 - t), -Math.PI * 0.7, Math.PI * 0.6);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 5 + 9 * (1 - t), Math.PI * 0.3, Math.PI * 1.4);
    ctx.stroke();
    ctx.fillStyle = `rgba(190,220,255,${t})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 6, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - 0.5;
      ctx.beginPath();
      ctx.moveTo(s.x + Math.cos(a) * 8, s.y + Math.sin(a) * 8);
      ctx.lineTo(s.x + Math.cos(a) * (16 + 10 * t), s.y + Math.sin(a) * (16 + 10 * t));
      ctx.stroke();
    }
  } else if (s.kind === 'wind') {
    ctx.strokeStyle = `rgba(220,250,245,${t})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 6 + 8 * (1 - t), 0, Math.PI * 1.5);
    ctx.stroke();
  } else {
    // dust
    ctx.fillStyle = `rgba(180,160,140,${t * 0.6})`;
    ctx.beginPath();
    ctx.arc(s.x - 8, s.y - 4, 5, 0, Math.PI * 2);
    ctx.arc(s.x + 8, s.y - 4, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawProjectile(ctx, p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.spin);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.5, 'rgba(140,220,210,0.75)');
  g.addColorStop(1, 'rgba(140,220,210,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, 9 + i * 4, i * 2.1, i * 2.1 + Math.PI * 0.9);
    ctx.stroke();
  }
  ctx.restore();
}

export function draw(ctx, fight, frame) {
  ctx.save();
  if (fight.shake > 0) {
    ctx.translate((Math.random() - 0.5) * fight.shake * 2, (Math.random() - 0.5) * fight.shake * 2);
  }
  drawStage(ctx, frame);
  drawFighter(ctx, fight.p1, frame);
  drawFighter(ctx, fight.p2, frame);
  for (const p of fight.projectiles) drawProjectile(ctx, p);
  for (const s of fight.sparks) drawSpark(ctx, s);
  ctx.restore();

  // ---- HUD ----
  const a = fight.p1;
  const b = fight.p2;
  ctx.textBaseline = 'alphabetic';

  // Names + round pips.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(a.name, 40, 34);
  ctx.textAlign = 'right';
  ctx.fillText(b.name, 920, 34);
  pips(ctx, 40, 48, a.roundsWon, a.def.accent);
  pips(ctx, 920 - 18, 48, b.roundsWon, b.def.accent);

  // Health bars drain toward the centre.
  bar(ctx, 40, 58, 380, 18, a.hp / a.def.hp, a.def.color, false);
  bar(ctx, 540, 58, 380, 18, b.hp / b.def.hp, b.def.color, true);

  // Timer circle in the middle.
  ctx.fillStyle = '#1c1426';
  ctx.beginPath();
  ctx.arc(480, 66, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffb03a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(fight.timer / 60))), 480, 75);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = '11px sans-serif';
  ctx.fillText(`RONDE ${fight.round}`, 480, 108);

  // Meter bars + SPECIAL SIAP.
  bar(ctx, 40, 84, 180, 8, a.meter / 100, a.def.accent, false);
  bar(ctx, 740, 84, 180, 8, b.meter / 100, b.def.accent, true);
  ctx.font = 'bold 11px sans-serif';
  if (a.meter >= 50) {
    ctx.fillStyle = a.def.accent;
    ctx.textAlign = 'left';
    ctx.fillText('SPECIAL SIAP', 40, 108);
  }
  if (b.meter >= 50) {
    ctx.fillStyle = b.def.accent;
    ctx.textAlign = 'right';
    ctx.fillText('SPECIAL SIAP', 920, 108);
  }

  // Controls hint.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'P1: A/D gerak · W lompat · S block · F/G/H serang · J special      P2: ←/→ gerak · ↑ lompat · ↓ block · , . / serang · \' special',
    480, 588,
  );

  // Banner: big gold text + sub-line. Hidden during the fight after 45 frames.
  const showBanner = fight.banner
    && (fight.phase !== 'fight' || fight.phaseT <= 45);
  if (showBanner) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(fight.banner, 482, 244);
    ctx.fillStyle = '#ffb03a';
    ctx.fillText(fight.banner, 480, 242);
    if (fight.bannerSub) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(fight.bannerSub, 480, 278);
    }
  }
}
