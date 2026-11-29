// Duel Senja — staged screenshots. Each shot builds a real Fight, sets the
// scene (positions, health, meter, timer), then runs the engine with
// scripted inputs until the exact moment the screenshot wants, and stops.
// What the browser draws is a genuine simulation frame, never a mock-up.
import { Fight } from "./engine.js";
import { idleInput } from "./input.js";

function skipIntro(fight) {
  fight.phase = "fight";
  fight.phaseT = 46; // past the FIGHT! banner, so no banner shows
  fight.banner = "";
}

function setScene(fight, { aHp, bHp, aMeter, bMeter, seconds, aX, bX }) {
  const [a, b] = fight.fighters;
  if (aHp !== undefined) a.hp = aHp;
  if (bHp !== undefined) b.hp = bHp;
  if (aMeter !== undefined) a.meter = aMeter;
  if (bMeter !== undefined) b.meter = bMeter;
  if (seconds !== undefined) fight.timer = seconds * 60;
  if (aX !== undefined) a.x = aX;
  if (bX !== undefined) b.x = bX;
}

export function stageShot(name) {
  const fight = new Fight("kala", "sari");
  skipIntro(fight);

  if (name === "duel") {
    // Cover: Kala's heavy lands on Sari from range, spark frozen by hitstop.
    // Staged wide apart with no walk-in: the heavy's reach does the work,
    // so the two bodies stay apart and the range reads in the frame.
    setScene(fight, { aHp: 78, bHp: 64, aMeter: 40, bMeter: 55, seconds: 42, aX: 400, bX: 550 });
    for (let f = 0; f < 300; f++) {
      const i1 = idleInput();
      if (f === 2) i1.heavy = true;
      fight.step([i1, idleInput()]);
      if (fight.hitstop > 0) break;
    }
    return fight;
  }

  if (name === "special") {
    // Sari fires her wind projectile while Kala jumps over it, mid-flight.
    setScene(fight, { aHp: 88, bHp: 71, aMeter: 20, bMeter: 50, seconds: 35, aX: 700, bX: 300 });
    for (let f = 0; f < 300; f++) {
      const i1 = idleInput();
      const i2 = idleInput();
      if (f === 2) i1.jump = true;
      if (f === 5) i2.special = true;
      fight.step([i1, i2]);
      if (fight.projectiles.length > 0 && fight.projectiles[0].x > 480) break;
    }
    return fight;
  }

  if (name === "ko") {
    // Sari is one hit from defeat; Kala's heavy ends the round from range.
    setScene(fight, { aHp: 41, bHp: 10, aMeter: 65, bMeter: 30, seconds: 18, aX: 400, bX: 550 });
    for (let f = 0; f < 400; f++) {
      const i1 = idleInput();
      if (f === 2) i1.heavy = true;
      fight.step([i1, idleInput()]);
      if (fight.phase === "roundEnd" && fight.phaseT >= 25) break;
    }
    return fight;
  }

  if (name === "block") {
    // Sari holds block as Kala's heavy crashes into her guard from range.
    setScene(fight, { aHp: 90, bHp: 82, aMeter: 35, bMeter: 60, seconds: 50, aX: 400, bX: 550 });
    for (let f = 0; f < 300; f++) {
      const i1 = idleInput();
      const i2 = idleInput();
      i2.block = true;
      if (f === 2) i1.heavy = true;
      fight.step([i1, i2]);
      if (fight.fighters[1].state === "blockstun") break;
    }
    return fight;
  }

  return fight;
}
