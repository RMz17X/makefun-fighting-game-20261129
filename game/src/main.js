// Duel Senja — fixed 60 fps loop (accumulator): read keys, step the fight,
// draw. With ?shot=<name> in the URL, stage that shot and draw the single
// frozen frame instead (no loop); the title stays hidden.
import { Fight } from './engine.js';
import { FIGHTERS } from './config.js';
import { draw } from './render.js';
import { Keyboard, P1_KEYS, P2_KEYS, readInput, cpuInput } from './input.js';
import { setupUi } from './ui.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let frame = 0;

if (shot) {
  document.getElementById('title').style.display = 'none';
  const fight = stageShot(shot);
  draw(ctx, fight, frame);
} else {
  const kb = new Keyboard();
  kb.attach();
  const ui = setupUi({
    onMode: (m) => newMatch(m),
    onRematch: () => newMatch(mode),
    onMenu: () => {
      ui.showTitle();
      ui.hideEnd();
      endShown = false;
    },
  });

  let mode = '2p';
  let endShown = false;
  let fight = new Fight(FIGHTERS.kala, FIGHTERS.sari);

  function newMatch(m) {
    mode = m;
    fight = new Fight(FIGHTERS.kala, FIGHTERS.sari);
    endShown = false;
    ui.hideTitle();
    ui.hideEnd();
  }

  let last = performance.now();
  let acc = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    acc += Math.min(now - last, 100);
    last = now;
    while (acc >= 1000 / 60) {
      acc -= 1000 / 60;
      frame++;
      const in1 = readInput(kb, P1_KEYS);
      const in2 = mode === 'cpu'
        ? cpuInput(fight, fight.p2, fight.p1)
        : readInput(kb, P2_KEYS);
      fight.step([in1, in2]);
      if (fight.phase === 'matchEnd' && !endShown) {
        ui.showEnd(fight.winner);
        endShown = true;
      }
      kb.endFrame();
    }
    draw(ctx, fight, frame);
  }
  requestAnimationFrame(loop);
}
