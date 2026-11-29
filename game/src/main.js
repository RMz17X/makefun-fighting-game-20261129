// Duel Senja — the browser entry point. Fixed 60 fps timestep: read the
// keys, step the fight once, draw once. With ?shot=<name> in the URL it
// instead stages one scripted moment with shots.js and draws that single
// frozen frame (how the screenshots are taken).
import { Fight } from "./engine.js";
import { draw } from "./render.js";
import { Keyboard, P1_KEYS, P2_KEYS, cpuInput } from "./input.js";
import { setupUi } from "./ui.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot) {
  const fight = stageShot(shot);
  draw(ctx, fight, 120);
  document.getElementById("title").classList.add("hidden");
} else {
  const fight = new Fight("kala", "sari");
  const kb = new Keyboard();
  let mode = "2p";
  let frame = 0;
  let endShown = false;

  const ui = setupUi({
    start(m) {
      mode = m;
      fight.startRound();
      endShown = false;
    },
    rematch() {
      fight.fighters[0].roundsWon = 0;
      fight.fighters[1].roundsWon = 0;
      fight.round = 1;
      fight.startRound();
      endShown = false;
    },
    menu() {
      fight.startRound();
      endShown = false;
    },
  });

  let last = performance.now();
  let acc = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    acc += now - last;
    last = now;
    while (acc >= 1000 / 60) {
      acc -= 1000 / 60;
      frame++;
      const i1 = kb.read(P1_KEYS);
      const i2 = mode === "cpu"
        ? cpuInput(fight, fight.fighters[1], fight.fighters[0])
        : kb.read(P2_KEYS);
      fight.step([i1, i2]);
      kb.endFrame();
      if (fight.phase === "matchEnd" && !endShown) {
        endShown = true;
        ui.showEnd(fight.winner);
      }
    }
    draw(ctx, fight, frame);
  }
  requestAnimationFrame(loop);
}
