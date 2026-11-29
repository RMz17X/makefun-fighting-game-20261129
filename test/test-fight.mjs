// Duel Senja — headless engine tests. node only, no DOM.
// Run: node test/test-fight.mjs
import { Fight } from '../game/src/engine.js';
import { FIGHTERS } from '../game/src/config.js';
import { idleInput } from '../game/src/input.js';

let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) { passed++; console.log(`  ok  ${name}`); }
  else { failed++; console.log(`FAIL  ${name}`); }
}

function fresh() {
  const f = new Fight(FIGHTERS.kala, FIGHTERS.sari);
  f.phase = 'fight';
  f.phaseT = 46;
  f.banner = '';
  return f;
}

function faceOff(f, x1 = 400, x2 = 550) {
  f.p1.x = x1;
  f.p2.x = x2;
  f.p1.facing = 1;
  f.p2.facing = -1;
}

function step(f, n, script) {
  for (let i = 0; i < n; i++) {
    const [a, b] = script ? script(i) : [idleInput(), idleInput()];
    f.step([a, b]);
  }
}

function jabAt(i) {
  return (frame) => (frame === i ? [{ ...idleInput(), jab: true }, idleInput()] : [idleInput(), idleInput()]);
}

// 1. Jab hits in range.
{
  const f = fresh();
  faceOff(f, 400, 500);
  step(f, 20, jabAt(0));
  check('jab hits in range (Sari hp drops)', f.p2.hp < 100);
}

// 2. Jab misses out of range.
{
  const f = fresh();
  faceOff(f, 300, 700);
  step(f, 20, jabAt(0));
  check('jab misses out of range (Sari hp stays 100)', f.p2.hp === 100);
}

// 3. Block gives chip 1 only.
{
  const f = fresh();
  faceOff(f, 400, 500);
  step(f, 20, (i) => [
    i === 0 ? { ...idleInput(), jab: true } : idleInput(),
    { ...idleInput(), block: true },
  ]);
  check('block takes chip 1 only (hp 99)', f.p2.hp === 99);
}

// 4. Block gives blockstun.
{
  const f = fresh();
  faceOff(f, 400, 500);
  step(f, 8, (i) => [
    i === 0 ? { ...idleInput(), jab: true } : idleInput(),
    { ...idleInput(), block: true },
  ]);
  check('block leaves Sari in blockstun', f.p2.state === 'blockstun' && f.p2.stateT > 0);
}

// 5. Chip can never KO (hp floors at 1).
{
  const f = fresh();
  faceOff(f);
  f.p2.hp = 1;
  step(f, 40, (i) => [
    i === 0 || i === 20 ? { ...idleInput(), jab: true } : idleInput(),
    { ...idleInput(), block: true },
  ]);
  check('chip never KOs (hp still 1, round still on)', f.p2.hp === 1 && f.phase === 'fight');
}

// 6. KO ends the round with the right winner.
{
  const f = fresh();
  faceOff(f);
  f.p2.hp = 10;
  step(f, 40, (i) => [
    i === 0 ? { ...idleInput(), heavy: true } : idleInput(),
    idleInput(),
  ]);
  check('KO ends round, Kala takes it', f.phase === 'roundEnd' && f.p1.roundsWon === 1);
}

// 7. Loser is down, winner poses.
{
  const f = fresh();
  faceOff(f);
  f.p2.hp = 10;
  step(f, 40, (i) => [
    i === 0 ? { ...idleInput(), heavy: true } : idleInput(),
    idleInput(),
  ]);
  check('loser down, winner win pose', f.p2.state === 'down' && f.p1.state === 'win');
}

// 8. Round 2 starts after roundEnd.
{
  const f = fresh();
  faceOff(f);
  f.p2.hp = 10;
  step(f, 40, (i) => [
    i === 0 ? { ...idleInput(), heavy: true } : idleInput(),
    idleInput(),
  ]);
  step(f, 160);
  check('round 2 starts after roundEnd', f.round === 2 && f.phase === 'intro');
  step(f, 60);
  check('round 2 reaches FIGHT', f.phase === 'fight' && f.p1.hp === 100 && f.p2.hp === 100);
}

// 9. Special fires a projectile.
{
  const f = fresh();
  faceOff(f, 300, 700);
  f.p1.meter = 50;
  step(f, 20, (i) => [
    i === 0 ? { ...idleInput(), special: true } : idleInput(),
    idleInput(),
  ]);
  check('special fires a projectile', f.projectiles.length === 1);
}

// 10. Projectile hits from range.
{
  const f = fresh();
  faceOff(f, 300, 700);
  f.p1.meter = 50;
  step(f, 90, (i) => [
    i === 0 ? { ...idleInput(), special: true } : idleInput(),
    idleInput(),
  ]);
  check('projectile hits from range (hp 88)', f.p2.hp === 88 && f.projectiles.length === 0);
}

// 11. Special costs 50 meter.
{
  const f = fresh();
  faceOff(f, 300, 700);
  f.p1.meter = 50;
  step(f, 20, (i) => [
    i === 0 ? { ...idleInput(), special: true } : idleInput(),
    idleInput(),
  ]);
  check('special costs 50 meter', f.p1.meter === 0);
}

// 12. Timeout gives the round to higher HP.
{
  const f = fresh();
  faceOff(f);
  f.p1.hp = 80;
  f.p2.hp = 50;
  f.timer = 3;
  step(f, 10);
  check('timeout: higher HP takes the round', f.phase === 'roundEnd' && f.p1.roundsWon === 1 && f.banner === 'WAKTU HABIS');
}

// 13. Intro holds 59 frames.
{
  const f = new Fight(FIGHTERS.kala, FIGHTERS.sari);
  step(f, 59);
  check('intro holds 59 frames', f.phase === 'intro');
}

// 14. FIGHT at frame 60.
{
  const f = new Fight(FIGHTERS.kala, FIGHTERS.sari);
  step(f, 60);
  check('FIGHT at frame 60', f.phase === 'fight' && f.banner === 'FIGHT!');
}

// 15. Best of 3: two round wins end the match.
{
  const f = fresh();
  faceOff(f);
  f.p2.hp = 10;
  step(f, 40, (i) => [
    i === 0 ? { ...idleInput(), heavy: true } : idleInput(),
    idleInput(),
  ]);
  step(f, 220); // roundEnd + intro of round 2
  faceOff(f);
  f.p2.hp = 10;
  step(f, 40, (i) => [
    i === 0 ? { ...idleInput(), heavy: true } : idleInput(),
    idleInput(),
  ]);
  step(f, 160);
  check('two round wins end the match', f.phase === 'matchEnd' && f.winner === f.p1 && f.banner === 'KALA MENANG!');
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
