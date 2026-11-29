// Duel Senja — tunables: stage, fighters, moves.
// One file, no imports: every other module reads its numbers from here,
// so balance changes never touch the engine or the renderer.
export const STAGE = {
  w: 960,
  h: 600,
  groundY: 520,
  left: 40,
  right: 920,
  roundTimeSec: 60,
  roundsToWin: 2,
};

// A move's frames are counted at 60 fps. startup = frames before the hit
// can land, active = frames the hitbox is live, recovery = frames after.
// range is the reach in front of the fighter's chest, knock is the push
// on hit, meter is gained by the attacker on a clean hit.
export const MOVES = {
  jab: {
    startup: 4, active: 3, recovery: 6,
    range: 58, damage: 5, hitstun: 8, blockstun: 5,
    knock: 2, meter: 6, lunge: 2,
  },
  kick: {
    startup: 8, active: 4, recovery: 10,
    range: 88, damage: 9, hitstun: 12, blockstun: 7,
    knock: 5, meter: 9, lunge: 3,
  },
  heavy: {
    startup: 14, active: 4, recovery: 16,
    range: 112, damage: 14, hitstun: 18, blockstun: 9,
    knock: 9, meter: 12, lunge: 4,
  },
  special: {
    startup: 12, active: 0, recovery: 20,
    range: 0, damage: 0, hitstun: 0, blockstun: 0,
    knock: 0, meter: 0, lunge: 0, cost: 50,
  },
};

export const PROJECTILE = {
  speed: 7, damage: 12, hitstun: 14, blockstun: 8, chip: 2, knock: 6, life: 150,
};

// Two silhouettes that read at a glance: Kala is broad and heavy, Sari is
// slim and quick. reach/power multiply the move table; speed is walk px/frame.
export const FIGHTERS = {
  kala: {
    id: "kala", name: "KALA", title: "Pendekar Gunung",
    color: "#e2483d", dark: "#7c1d16", accent: "#ffb03a",
    speed: 3.0, jump: -13.5, hp: 100,
    reach: 1.15, power: 1.15, height: 148, width: 48,
  },
  sari: {
    id: "sari", name: "SARI", title: "Penari Angin",
    color: "#2aa8a0", dark: "#0f5b56", accent: "#ffd23e",
    speed: 4.2, jump: -15, hp: 100,
    reach: 0.9, power: 0.9, height: 138, width: 42,
  },
};

export const HITSTOP = { jab: 3, kick: 4, heavy: 6, projectile: 4, ko: 10 };
export const GRAVITY = 0.8;
export const MAX_FALL = 16;
