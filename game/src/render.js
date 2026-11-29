// Duel Senja — everything on screen: stage, fighters, projectiles, sparks,
// then the HUD (health, timer, round pips, meters) and the phase banner.
// The renderer reads the fight's fields and never writes to them, so a
// frozen frame (shots) is just one draw call of a settled fight.
import { STAGE } from "./config.js";
import { drawStage } from "./stage.js";
import { drawFighter } from "./fighters.js";

export function draw(ctx, fight, frame) {
  ctx.save();
  if (fight.shake > 0) {
    ctx.translate((Math.random() - 0.5) * fight.shake * 2, (Math.random() - 0.5) * fight.shake * 2);
  }
  drawStage(ctx, frame);
  for (const f of fight.fighters) drawFighter(ctx, f, frame);
  drawProjectiles(ctx, fight, frame);
  drawSparks(ctx, fight);
  ctx.restore();
  drawHud(ctx, fight);
  drawBanner(ctx, fight);
}

function drawProjectiles(ctx, fight, frame) {
  for (const p of fight.projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    // A spinning wind disc: three arcs chasing each other.
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = i === 0 ? "#bfefff" : "rgba(190,239,255,0.5)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      const a0 = frame / 6 + (i * Math.PI * 2) / 3;
      ctx.arc(0, 0, 16 + i * 3, a0, a0 + Math.PI * 1.1);
      ctx.stroke();
    }
    ctx.fillStyle = "#eafaff";
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawSparks(ctx, fight) {
  for (const s of fight.sparks) {
    const t = s.life / s.max;
    ctx.save();
    ctx.translate(s.x, s.y);
    if (s.kind === "dust") {
      ctx.fillStyle = `rgba(190,170,140,${t * 0.7})`;
      ctx.beginPath();
      ctx.arc(0, 0, 10 * (1 - t) + 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.kind === "block") {
      ctx.strokeStyle = `rgba(160,220,255,${t})`;
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
        ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
        ctx.stroke();
      }
    } else {
      // hit / wind: a yellow star burst.
      ctx.strokeStyle = `rgba(255,210,62,${t})`;
      ctx.fillStyle = `rgba(255,240,160,${t})`;
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4);
        ctx.lineTo(Math.cos(a) * (18 + (1 - t) * 10), Math.sin(a) * (18 + (1 - t) * 10));
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function healthBar(ctx, x, y, w, h, frac, flip, color) {
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = "#3a0d0d";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  const bw = Math.max(0, w * frac);
  if (flip) ctx.fillRect(x + w - bw, y, bw, h);
  else ctx.fillRect(x, y, bw, h);
  ctx.strokeStyle = "#f5e6c8";
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
}

function drawHud(ctx, fight) {
  const [a, b] = fight.fighters;
  const bw = 340, bh = 22, y = 18;

  // Names.
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.fillStyle = "#f5e6c8";
  ctx.textAlign = "left";
  ctx.fillText(a.def.name, 30, y + 44);
  ctx.textAlign = "right";
  ctx.fillText(b.def.name, STAGE.w - 30, y + 44);

  // Health bars drain toward the center.
  healthBar(ctx, 30, y, bw, bh, a.hp / a.def.hp, false, "#ffb03a");
  healthBar(ctx, STAGE.w - 30 - bw, y, bw, bh, b.hp / b.def.hp, true, "#ffb03a");

  // Round pips under each bar.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = a.roundsWon > i ? "#ffd23e" : "rgba(245,230,200,0.25)";
    ctx.beginPath();
    ctx.arc(44 + i * 22, y + 52, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = b.roundsWon > i ? "#ffd23e" : "rgba(245,230,200,0.25)";
    ctx.beginPath();
    ctx.arc(STAGE.w - 44 - i * 22, y + 52, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Timer in the middle.
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.beginPath();
  ctx.arc(STAGE.w / 2, y + 14, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f5e6c8";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f5e6c8";
  ctx.font = "bold 26px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(String(Math.max(0, Math.ceil(fight.timer / 60))), STAGE.w / 2, y + 23);

  // Meter bars (special gauge) under the health bars.
  const mw = 220, mh = 9, my = y + 62;
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(30, my, mw, mh);
  ctx.fillStyle = "#7fd4ff";
  ctx.fillRect(30, my, (mw * a.meter) / 100, mh);
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(STAGE.w - 30 - mw, my, mw, mh);
  ctx.fillStyle = "#7fd4ff";
  ctx.fillRect(STAGE.w - 30 - mw + (mw * (100 - b.meter)) / 100, my, (mw * b.meter) / 100, mh);
  ctx.font = "11px system-ui, sans-serif";
  ctx.fillStyle = "#cfe9ff";
  ctx.textAlign = "left";
  ctx.fillText(a.meter >= 50 ? "SPECIAL SIAP — J" : "SPECIAL", 30, my + 22);
  ctx.textAlign = "right";
  ctx.fillText(b.meter >= 50 ? "SPECIAL SIAP — '" : "SPECIAL", STAGE.w - 30, my + 22);

  // Controls hint at the bottom.
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillStyle = "rgba(245,230,200,0.75)";
  ctx.textAlign = "center";
  ctx.fillText(
    "P1: A/D gerak · W lompat · S block · F jab · G tendang · H berat · J special    |    P2: ←/→ gerak · ↑ lompat · ↓ block · , jab · . tendang · / berat · ' special",
    STAGE.w / 2, STAGE.h - 12,
  );
}

function drawBanner(ctx, fight) {
  if (fight.phase === "fight" && fight.phaseT > 45) return;
  if (!fight.banner) return;
  ctx.save();
  ctx.textAlign = "center";
  const cx = STAGE.w / 2, cy = 240;
  ctx.font = "bold 64px system-ui, sans-serif";
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillText(fight.banner, cx + 4, cy + 4);
  ctx.fillStyle = "#ffd23e";
  ctx.fillText(fight.banner, cx, cy);
  ctx.strokeStyle = "#7c1d16";
  ctx.lineWidth = 2;
  ctx.strokeText(fight.banner, cx, cy);
  if (fight.bannerSub) {
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillStyle = "#f5e6c8";
    ctx.fillText(fight.bannerSub, cx, cy + 36);
  }
  ctx.restore();
}
