// Duel Senja — the fighters' bodies. Pure canvas drawing: given a fighter
// and the frame, draw its silhouette in the pose its state calls for.
// Kala is broad with a headband and heavy fists; Sari is slim with a
// ponytail and long limbs. Both are drawn from simple shapes so the two
// read as different people at 300 px, not as the same puppet recolored.
import { STAGE } from "./config.js";

// Pose angles (radians, relative to the body) per state, per limb.
function poseFor(f) {
  const t = f.stateT;
  if (f.state === "down") return "down";
  if (f.state === "win") return "win";
  if (f.state === "block" || f.state === "blockstun") return "block";
  if (f.state === "hitstun") return "hurt";
  if (f.state === "attack") {
    if (f.move === "jab") return "jab";
    if (f.move === "kick") return "kick";
    if (f.move === "heavy") return "heavy";
    if (f.move === "special") return "special";
  }
  if (f.air) return "jump";
  if (f.state === "walk") return "walk";
  return "idle";
}

// A limb is a thick line from (x1,y1) to (x2,y2) with a round cap.
function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function drawFighter(ctx, f, frame) {
  const d = f.def;
  const dir = f.facing;
  const pose = poseFor(f);
  const h = d.height;
  // A hit reads as a white glow around the body, never a full white
  // recolor: the fighter's own colours must survive the hit frame, or a
  // frozen screenshot turns the victim into a white ghost. A downed
  // fighter never glows (its flash is frozen by the round-end phase).
  const glowing = f.flash > 0 && pose !== "down";
  const body = d.color;
  const dark = d.dark;

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(dir, 1);
  // Shadow on the floor (drawn in unmirrored space, so undo the scale).
  ctx.restore();
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(f.x, STAGE.groundY + 6, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(dir, 1);
  if (glowing) {
    ctx.shadowColor = "rgba(255,255,255,0.95)";
    ctx.shadowBlur = 16;
  }

  const hipY = -h * 0.52;
  const shoulderY = -h * 0.82;
  const headY = -h * 0.94;
  const bob = pose === "idle" ? Math.sin(frame / 28 + f.x) * 2 : 0;

  if (pose === "down") {
    // Lying on the ground, head to the left, feet to the right.
    ctx.rotate(0);
    limb(ctx, -30, -8, 10, -8, 16, dark); // legs
    limb(ctx, 10, -8, 34, -14, 20, body); // torso
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(-38, -12, 11, 0, Math.PI * 2);
    ctx.fill();
    // Stars circling the head.
    for (let i = 0; i < 3; i++) {
      const a = frame / 12 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = "#ffd23e";
      ctx.beginPath();
      ctx.arc(-38 + Math.cos(a) * 20, -28 + Math.sin(a) * 6, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Legs: stance depends on pose.
  const step = pose === "walk" ? Math.sin(frame / 6) * 12 : 0;
  const frontFoot = pose === "kick" ? 46 : 22 + step;
  const backFoot = pose === "kick" ? -14 : -20 - step;
  const lift = pose === "jump" ? 14 : pose === "kick" ? 26 : 0;
  limb(ctx, 0, hipY, frontFoot, -lift, 13, dark);
  limb(ctx, 0, hipY, backFoot, 0, 13, dark);

  // Torso: a trapezoid, leaning into the pose.
  const lean = pose === "heavy" ? 10 : pose === "jab" ? 8 : pose === "hurt" ? -8 : pose === "block" ? -4 : 4;
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-13, hipY);
  ctx.lineTo(13, hipY);
  ctx.lineTo(10 + lean, shoulderY + bob);
  ctx.lineTo(-10 + lean, shoulderY + bob);
  ctx.closePath();
  ctx.fill();
  // Belt / sash in the accent colour.
  ctx.fillStyle = d.accent;
  ctx.fillRect(-13, hipY - 6, 26, 6);

  // Arms.
  const armY = shoulderY + 6 + bob;
  if (pose === "jab") {
    limb(ctx, 0, armY, 52, armY - 4, 11, body); // extended fist
    limb(ctx, 0, armY + 4, -8, armY + 16, 10, dark); // guard arm
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(54, armY - 4, 7, 0, Math.PI * 2); ctx.fill();
  } else if (pose === "kick") {
    limb(ctx, 0, armY, 26, armY - 6, 11, body);
    limb(ctx, 0, armY + 4, -10, armY + 14, 10, dark);
  } else if (pose === "heavy") {
    // Both arms swinging overhead into a double-fist smash.
    limb(ctx, 0, armY, 34, armY - 34, 12, body);
    limb(ctx, 0, armY + 2, 26, armY - 30, 12, dark);
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(36, armY - 36, 8, 0, Math.PI * 2); ctx.fill();
  } else if (pose === "special") {
    // Palms forward, wind gathering between them.
    limb(ctx, 0, armY, 34, armY - 10, 11, body);
    limb(ctx, 0, armY + 4, 30, armY + 2, 11, dark);
    ctx.fillStyle = "#bfefff";
    ctx.beginPath(); ctx.arc(40, armY - 4, 8 + Math.sin(frame / 4) * 2, 0, Math.PI * 2); ctx.fill();
  } else if (pose === "block") {
    // Forearms crossed in front of the face.
    limb(ctx, 0, armY, 22, armY - 22, 11, body);
    limb(ctx, 0, armY + 4, 18, armY - 14, 11, dark);
    ctx.strokeStyle = "rgba(190,240,255,0.8)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(24, armY - 16, 20, -1.2, 1.2); ctx.stroke();
  } else if (pose === "hurt") {
    limb(ctx, 0, armY, -14, armY - 18, 11, body);
    limb(ctx, 0, armY + 4, 8, armY + 18, 10, dark);
  } else if (pose === "win") {
    limb(ctx, 0, armY, 10, armY - 42, 11, body); // fist raised
    limb(ctx, 0, armY + 4, 22, armY + 6, 10, dark);
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(10, armY - 44, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    // idle / walk / jump: guard up, fists near the chin.
    const swing = pose === "walk" ? Math.sin(frame / 6) * 4 : 0;
    limb(ctx, 0, armY, 20, armY - 12 + swing, 11, body);
    limb(ctx, 0, armY + 4, 16, armY + 2 - swing, 10, dark);
  }

  // Head.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(4 + lean * 0.3, headY + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  // Kala: red headband with tails. Sari: ponytail.
  if (d.id === "kala") {
    ctx.fillStyle = d.accent;
    ctx.fillRect(-9, headY - 6 + bob, 28, 5);
    const wave = Math.sin(frame / 8) * 4;
    limb(ctx, -8, headY - 4 + bob, -22, headY + 6 + bob + wave, 4, d.accent);
  } else {
    ctx.fillStyle = "#1a1a22";
    ctx.beginPath();
    ctx.arc(-6, headY - 6 + bob, 8, 0, Math.PI * 2);
    ctx.fill();
    const wave = Math.sin(frame / 8) * 5;
    limb(ctx, -10, headY - 2 + bob, -24, headY + 14 + bob + wave, 5, "#1a1a22");
  }
  // Eye.
  ctx.fillStyle = "#14141a";
  ctx.beginPath();
  ctx.arc(10, headY - 2 + bob, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
