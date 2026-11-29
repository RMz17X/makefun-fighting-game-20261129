// Duel Senja — all the numbers: stage, fighters, moves, projectile, timing.
// Frames run at 60 fps. Ranges are in px in front of the chest.
export const STAGE = { w: 960, h: 600, groundY: 520, minX: 40, maxX: 920 };
export const GRAVITY = 0.8;
export const MAX_FALL = 16;
export const ROUND_SECONDS = 60;
export const ROUNDS_TO_WIN = 2;
export const INTRO_FRAMES = 60;
export const ROUND_END_FRAMES = 150;

// startup / active / recovery in frames; range in px; dmg before power.
export const MOVES = {
  jab:     { startup: 4,  active: 3, recovery: 6,  range: 58,  dmg: 5,  hitstun: 8,  blockstun: 5, knock: 2, meter: 6,  lunge: 2 },
  kick:    { startup: 8,  active: 4, recovery: 10, range: 88,  dmg: 9,  hitstun: 12, blockstun: 7, knock: 5, meter: 9,  lunge: 3 },
  heavy:   { startup: 14, active: 4, recovery: 16, range: 112, dmg: 14, hitstun: 18, blockstun: 9, knock: 9, meter: 12, lunge: 4 },
  special: { startup: 12, active: 0, recovery: 20, range: 0,  dmg: 0,  hitstun: 0,  blockstun: 0, knock: 0, meter: 0,  lunge: 0, cost: 50 },
};

export const PROJECTILE = {
  speed: 7, damage: 12, hitstun: 14, blockstun: 8, chip: 2, knock: 6, life: 150,
};

export const HITSTOP = { jab: 3, kick: 4, heavy: 6, projectile: 4, ko: 10, block: 2 };

export const FIGHTERS = {
  // KALA — Pendekar Gunung: broad and heavy, long reach, hard hits.
  kala: {
    name: 'KALA', full: 'Pendekar Gunung',
    color: '#e2483d', dark: '#7c1d16', accent: '#ffb03a',
    speed: 3.0, jump: -13.5, hp: 100, reach: 1.15, power: 1.15,
    height: 148, width: 48,
  },
  // SARI — Penari Angin: slim and quick, short reach, lighter hits.
  sari: {
    name: 'SARI', full: 'Penari Angin',
    color: '#2aa8a0', dark: '#0f5b56', accent: '#ffd23e',
    speed: 4.2, jump: -15, hp: 100, reach: 0.9, power: 0.9,
    height: 138, width: 42,
  },
};
