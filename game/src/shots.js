// Duel Senja — staged screenshots. Each shot builds a real Fight, skips
// the intro (phase fight, banner hidden), sets the scene, then runs the
// engine with scripted inputs until the wanted moment freezes.
// Loaded with ?shot=<name>: main.js draws the single frozen frame.
import { Fight } from './engine.js';
import { FIGHTERS } from './config.js';
import { idleInput } from './input.js';

function baseFight() {
  const fight = new Fight(FIGHTERS.kala, FIGHTERS.sari);
  fight.phase = 'fight';
  fight.phaseT = 46;
  fight.banner = '';
  fight.bannerSub = '';
  return fight;
}

function place(fight, p1, p2, timerSeconds) {
  Object.assign(fight.p1, p1);
  Object.assign(fight.p2, p2);
  fight.p1.facing = fight.p2.x >= fight.p1.x ? 1 : -1;
  fight.p2.facing = fight.p1.x >= fight.p2.x ? 1 : -1;
  fight.timer = timerSeconds * 60;
}

function run(fight, script, breakWhen, maxFrames = 600) {
  for (let i = 0; i < maxFrames; i++) {
    const [a, b] = script(i);
    fight.step([a, b]);
    if (breakWhen(fight, i)) return fight;
  }
  return fight;
}

const heavyAt2 = (i) => (i === 2 ? { ...idleInput(), heavy: true } : idleInput());

export function stageShot(name) {
  if (name === 'duel') {
    // Cover: Kala's heavy lands on Sari, spark flying, a visible gap.
    const fight = baseFight();
    place(fight,
      { x: 400, hp: 78, meter: 40 },
      { x: 550, hp: 64, meter: 55 }, 42);
    return run(fight,
      (i) => [heavyAt2(i), idleInput()],
      (fg) => fg.hitstop > 0);
  }

  if (name === 'special') {
    // Sari's wind disc mid-flight while Kala jumps clear.
    const fight = baseFight();
    place(fight,
      { x: 700, hp: 88, meter: 0 },
      { x: 300, hp: 100, meter: 50 }, 42);
    return run(fight,
      (i) => [
        i === 2 ? { ...idleInput(), jump: true } : idleInput(),
        i === 5 ? { ...idleInput(), special: true } : idleInput(),
      ],
      (fg) => fg.projectiles.some((p) => p.x > 480));
  }

  if (name === 'ko') {
    // Kala's heavy finishes Sari: K.O.! banner, winner standing, loser down.
    const fight = baseFight();
    place(fight,
      { x: 400, hp: 41, meter: 65 },
      { x: 550, hp: 10, meter: 30 }, 18);
    return run(fight,
      (i) => [heavyAt2(i), idleInput()],
      (fg) => fg.phase === 'roundEnd' && fg.phaseT >= 25);
  }

  if (name === 'block') {
    // Sari guards Kala's heavy: blue block spark on the guard.
    const fight = baseFight();
    place(fight,
      { x: 400, hp: 90, meter: 35 },
      { x: 550, hp: 82, meter: 60 }, 50);
    return run(fight,
      (i) => [heavyAt2(i), { ...idleInput(), block: true }],
      (fg) => fg.p2.state === 'blockstun');
  }

  return baseFight();
}
