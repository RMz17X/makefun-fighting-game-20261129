// Duel Senja — keyboard input with edge detection, plus the CPU opponent.
// Attack and jump keys are edge-triggered (a press, not a hold); block and
// movement read the held state. main.js calls kb.endFrame() each tick.
import { MOVES } from './config.js';

export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', kick: 'KeyG', heavy: 'KeyH', special: 'KeyJ',
};
export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'Comma', kick: 'Period', heavy: 'Slash', special: 'Quote',
};

const GAME_CODES = new Set([
  ...Object.values(P1_KEYS), ...Object.values(P2_KEYS), 'Space',
]);

export function idleInput() {
  return {
    left: false, right: false, jump: false, block: false,
    jab: false, kick: false, heavy: false, special: false,
  };
}

export class Keyboard {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
  }

  attach() {
    window.addEventListener('keydown', (e) => {
      if (GAME_CODES.has(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.down.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.down.delete(e.code));
    window.addEventListener('blur', () => { this.down.clear(); this.pressed.clear(); });
  }

  isDown(code) { return this.down.has(code); }
  wasPressed(code) { return this.pressed.has(code); }
  endFrame() { this.pressed.clear(); }
}

export function readInput(kb, keys) {
  return {
    left: kb.isDown(keys.left),
    right: kb.isDown(keys.right),
    jump: kb.wasPressed(keys.jump),
    block: kb.isDown(keys.block),
    jab: kb.wasPressed(keys.jab),
    kick: kb.wasPressed(keys.kick),
    heavy: kb.wasPressed(keys.heavy),
    special: kb.wasPressed(keys.special),
  };
}

// CPU: walks in, strikes in range, sometimes guards a wind-up, fires its
// special from far away when the meter is full.
export function cpuInput(fight, me, foe) {
  const out = idleInput();
  if (me.state !== 'idle' && me.state !== 'walk' && me.state !== 'block') return out;
  const dx = foe.x - me.x;
  const adist = Math.abs(dx);
  const gap = adist - (me.w + foe.w) / 2;

  // Guard a visible wind-up.
  if (foe.state === 'attack' && foe.move && foe.moveT <= MOVES[foe.move].startup
    && adist < 220 && Math.random() < 0.35) {
    out.block = true;
    return out;
  }
  // Wind special from far away.
  if (me.meter >= 50 && adist > 260 && Math.random() < 0.06) {
    out.special = true;
    return out;
  }
  if (gap > 96) {
    out.left = dx < 0;
    out.right = dx > 0;
    if (adist > 320 && Math.random() < 0.015) out.jump = true;
    return out;
  }
  // In range: pick a strike by distance.
  const r = Math.random();
  if (gap > 70 && r < 0.5) out.heavy = true;
  else if (gap > 40 && r < 0.75) out.kick = true;
  else if (r < 0.85) out.jab = true;
  else out.block = true;
  return out;
}
