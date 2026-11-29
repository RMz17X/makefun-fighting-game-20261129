// Duel Senja — controls. Keyboard with edge detection for attacks (a jab
// fires once per press, not once per held frame), plus a simple CPU that
// plays player 2 when the human picks "Lawan CPU". The engine receives one
// plain input object per fighter per frame and knows nothing about keys.
export const P1_KEYS = {
  left: "KeyA", right: "KeyD", jump: "KeyW", block: "KeyS",
  jab: "KeyF", kick: "KeyG", heavy: "KeyH", special: "KeyJ",
};
export const P2_KEYS = {
  left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", block: "ArrowDown",
  jab: "Comma", kick: "Period", heavy: "Slash", special: "Quote",
};

const ATTACKS = ["jab", "kick", "heavy", "special"];

export class Keyboard {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      this.down.add(e.code);
      this.pressed.add(e.code);
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener("keyup", (e) => this.down.delete(e.code));
    window.addEventListener("blur", () => {
      this.down.clear();
      this.pressed.clear();
    });
  }

  read(mapping) {
    const held = (name) => this.down.has(mapping[name]);
    const hit = (name) => this.pressed.has(mapping[name]);
    return {
      left: held("left"), right: held("right"),
      jump: hit("jump"), block: held("block"),
      jab: hit("jab"), kick: hit("kick"),
      heavy: hit("heavy"), special: hit("special"),
    };
  }

  endFrame() {
    this.pressed.clear();
  }
}

export function idleInput() {
  return { left: false, right: false, jump: false, block: false, jab: false, kick: false, heavy: false, special: false };
}

// A readable opponent, not a frame-perfect one: it walks in, strikes when
// in range, blocks sometimes when it sees a wind-up, and fires its special
// from far away. Reaction uses a little randomness so it never feels scripted.
export function cpuInput(fight, me, foe) {
  const inp = idleInput();
  if (fight.phase !== "fight") return inp;
  if (me.state === "hitstun" || me.state === "blockstun" || me.state === "attack") return inp;
  const dist = Math.abs(foe.x - me.x);
  const toward = foe.x > me.x ? "right" : "left";

  if (foe.state === "attack" && dist < 170 && Math.random() < 0.35) {
    inp.block = true;
    return inp;
  }
  if (me.meter >= 50 && dist > 220 && Math.random() < 0.5) {
    inp.special = true;
    return inp;
  }
  if (dist > 95) {
    inp[toward] = true;
    if (Math.random() < 0.02) inp.jump = true;
    return inp;
  }
  // In range: pick a move. Heavy only when the foe is recovering.
  const roll = Math.random();
  if (roll < 0.45) inp.kick = true;
  else if (roll < 0.75) inp.jab = true;
  else if (foe.state === "hitstun" || foe.state === "blockstun") inp.heavy = true;
  else inp.jab = true;
  return inp;
}
