// Duel Senja — the fight itself. No DOM here: this file runs in node too,
// so the headless tests import it directly.
//
// Phases: intro (60 frames, banner ROUND n) -> fight (banner FIGHT!) ->
// roundEnd (150 frames) -> next round intro, or matchEnd once a fighter
// has 2 round wins. Fighter x/y are the feet; y grows downwards.
import {
  STAGE, MOVES, PROJECTILE, HITSTOP, GRAVITY, MAX_FALL,
  ROUND_SECONDS, ROUNDS_TO_WIN, INTRO_FRAMES, ROUND_END_FRAMES,
} from './config.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function makeFighter(def, x, facing) {
  return {
    def, name: def.name,
    x, y: STAGE.groundY, vx: 0, vy: 0, facing,
    hp: def.hp, meter: 0, roundsWon: 0,
    state: 'idle', stateT: 0, move: null, moveT: 0, hasHit: false,
    air: false, flash: 0, stunLen: 0,
    w: def.width, h: def.height,
  };
}

export class Fight {
  constructor(def1, def2) {
    this.def1 = def1;
    this.def2 = def2;
    this.p1 = makeFighter(def1, 380, 1);
    this.p2 = makeFighter(def2, 580, -1);
    this.round = 1;
    this.phase = 'intro';
    this.phaseT = 0;
    this.timer = ROUND_SECONDS * 60;
    this.hitstop = 0;
    this.shake = 0;
    this.sparks = [];
    this.projectiles = [];
    this.banner = `ROUND ${this.round}`;
    this.bannerSub = '';
    this.winner = null;
    this.roundReplay = false;
  }

  startRound() {
    const w1 = this.p1.roundsWon;
    const w2 = this.p2.roundsWon;
    this.p1 = makeFighter(this.def1, 380, 1);
    this.p2 = makeFighter(this.def2, 580, -1);
    this.p1.roundsWon = w1;
    this.p2.roundsWon = w2;
    this.phase = 'intro';
    this.phaseT = 0;
    this.timer = ROUND_SECONDS * 60;
    this.hitstop = 0;
    this.shake = 0;
    this.sparks = [];
    this.projectiles = [];
    this.banner = `ROUND ${this.round}`;
    this.bannerSub = '';
    this.roundReplay = false;
  }

  step(inputs) {
    this.updateSparks();
    if (this.hitstop > 0) { this.hitstop--; return; }
    if (this.shake > 0) this.shake--;
    this.phaseT++;

    if (this.phase === 'intro') {
      if (this.phaseT >= INTRO_FRAMES) {
        this.phase = 'fight';
        this.phaseT = 0;
        this.banner = 'FIGHT!';
        this.bannerSub = '';
      }
      return;
    }
    if (this.phase === 'roundEnd') {
      if (this.phaseT >= ROUND_END_FRAMES) {
        if (this.winner) {
          this.phase = 'matchEnd';
          this.phaseT = 0;
          this.banner = `${this.winner.name} MENANG!`;
          this.bannerSub = `${this.winner.name} memenangkan duel`;
        } else if (this.roundReplay) {
          this.startRound();
        } else {
          this.round++;
          this.startRound();
        }
      }
      return;
    }
    if (this.phase === 'matchEnd') return;

    // fight
    this.timer--;
    if (this.timer <= 0) { this.endRoundByTime(); return; }
    this.updateFighter(this.p1, this.p2, inputs[0]);
    this.updateFighter(this.p2, this.p1, inputs[1]);
    this.separate();
    this.updateProjectiles();
  }

  updateFighter(f, foe, input) {
    if (f.flash > 0) f.flash--;
    if (f.state === 'down' || f.state === 'win') return;

    if (f.state === 'hitstun' || f.state === 'blockstun') {
      f.stateT--;
      f.vx = 0;
      if (f.stateT <= 0) { f.state = 'idle'; f.stateT = 0; }
      this.applyPhysics(f);
      return;
    }

    if (f.state === 'attack') {
      const mv = MOVES[f.move];
      f.moveT++;
      // Lunge only while the move is still winding up; a lunge that runs
      // the whole move slides the attacker through the defender.
      f.vx = f.moveT <= mv.startup ? f.facing * mv.lunge : 0;
      if (f.move !== 'special' && !f.hasHit
        && f.moveT > mv.startup && f.moveT <= mv.startup + mv.active) {
        this.tryHit(f, foe);
      }
      if (f.move === 'special' && f.moveT === mv.startup + 1) this.fireProjectile(f);
      if (f.moveT >= mv.startup + mv.active + mv.recovery) {
        f.state = 'idle'; f.move = null; f.moveT = 0; f.vx = 0;
      }
      this.applyPhysics(f);
      return;
    }

    // Free: face the opponent, then act on this frame's input.
    f.facing = foe.x >= f.x ? 1 : -1;
    if (f.air) {
      if (input.left) f.vx = -f.def.speed * 0.7;
      else if (input.right) f.vx = f.def.speed * 0.7;
      else f.vx = 0;
      this.applyPhysics(f);
      return;
    }
    if (input.block) { f.state = 'block'; f.vx = 0; return; }
    if (input.jump) {
      f.vy = f.def.jump; f.air = true; f.state = 'jump'; f.vx = 0;
      this.applyPhysics(f);
      return;
    }
    if (input.jab) return this.startMove(f, 'jab');
    if (input.kick) return this.startMove(f, 'kick');
    if (input.heavy) return this.startMove(f, 'heavy');
    if (input.special) return this.startMove(f, 'special');
    if (input.left) { f.vx = -f.def.speed; f.state = 'walk'; }
    else if (input.right) { f.vx = f.def.speed; f.state = 'walk'; }
    else { f.vx = 0; f.state = 'idle'; }
    this.applyPhysics(f);
  }

  startMove(f, name) {
    if (name === 'special') {
      if (f.meter < MOVES.special.cost) return;
      f.meter -= MOVES.special.cost;
    }
    f.state = 'attack';
    f.move = name;
    f.moveT = 0;
    f.hasHit = false;
    f.vx = 0;
  }

  // One hit check per move, during its active frames.
  tryHit(att, def) {
    const mv = MOVES[att.move];
    const frontX = att.x + att.facing * (att.w / 2);
    const gap = Math.abs(def.x - att.x) - (att.w + def.w) / 2;
    const inFront = (def.x - att.x) * att.facing > -(def.w / 2);
    const vertical = Math.abs(def.y - att.y) < 110;
    if (!inFront || gap > mv.range * att.def.reach || !vertical) return;
    att.hasHit = true;

    const blocking = def.state === 'block' && def.facing === -att.facing && !def.air;
    const sparkY = att.y - att.h * 0.6;
    if (blocking) {
      // Chip 1, and a block never kills: hp floors at 1.
      def.hp = Math.max(1, def.hp - 1);
      def.state = 'blockstun';
      def.stateT = mv.blockstun;
      def.move = null;
      def.moveT = 0;
      def.x = clamp(def.x + att.facing * 4, STAGE.minX, STAGE.maxX);
      this.addSpark(frontX + att.facing * 10, sparkY, 'block');
      this.hitstop = HITSTOP.block;
      att.meter = Math.min(100, att.meter + 2);
      def.meter = Math.min(100, def.meter + 3);
      return;
    }

    const dmg = Math.round(mv.dmg * att.def.power);
    def.hp -= dmg;
    def.state = 'hitstun';
    def.stateT = mv.hitstun;
    def.stunLen = mv.hitstun;
    def.move = null;
    def.moveT = 0;
    def.flash = 4;
    def.x = clamp(def.x + att.facing * mv.knock, STAGE.minX, STAGE.maxX);
    this.addSpark(frontX + att.facing * 12, sparkY, 'hit');
    this.hitstop = HITSTOP[att.move];
    this.shake = 3;
    att.meter = Math.min(100, att.meter + mv.meter);
    def.meter = Math.min(100, def.meter + 3);
    if (def.hp <= 0) { def.hp = 0; this.checkKo(att, def); }
  }

  fireProjectile(f) {
    this.projectiles.push({
      x: f.x + f.facing * (f.w / 2 + 14),
      y: f.y - f.h * 0.62,
      vx: f.facing * PROJECTILE.speed,
      facing: f.facing,
      owner: f,
      life: PROJECTILE.life,
      spin: 0,
    });
    this.addSpark(f.x + f.facing * (f.w / 2 + 14), f.y - f.h * 0.62, 'wind');
  }

  updateProjectiles() {
    const foeOf = (p) => (p.owner === this.p1 ? this.p2 : this.p1);
    this.projectiles = this.projectiles.filter((p) => {
      p.x += p.vx;
      p.life--;
      p.spin += 0.35;
      if (p.life <= 0 || p.x < STAGE.minX - 20 || p.x > STAGE.maxX + 20) return false;
      const foe = foeOf(p);
      const inBox = Math.abs(p.x - foe.x) < foe.w / 2 + 12
        && Math.abs(p.y - (foe.y - foe.h / 2)) < foe.h / 2 + 10;
      if (!inBox) return true;
      const blocking = foe.state === 'block' && foe.facing === -p.facing && !foe.air;
      if (blocking) {
        foe.hp = Math.max(1, foe.hp - PROJECTILE.chip);
        foe.state = 'blockstun';
        foe.stateT = PROJECTILE.blockstun;
        foe.move = null;
        foe.moveT = 0;
        this.addSpark(p.x, p.y, 'block');
        this.hitstop = HITSTOP.block;
        foe.meter = Math.min(100, foe.meter + 3);
      } else {
        foe.hp -= PROJECTILE.damage;
        foe.state = 'hitstun';
        foe.stateT = PROJECTILE.hitstun;
        foe.stunLen = PROJECTILE.hitstun;
        foe.move = null;
        foe.moveT = 0;
        foe.flash = 4;
        foe.x = clamp(foe.x + p.facing * PROJECTILE.knock, STAGE.minX, STAGE.maxX);
        this.addSpark(p.x, p.y, 'hit');
        this.hitstop = HITSTOP.projectile;
        this.shake = 3;
        p.owner.meter = Math.min(100, p.owner.meter + 9);
        foe.meter = Math.min(100, foe.meter + 3);
        if (foe.hp <= 0) { foe.hp = 0; this.checkKo(p.owner, foe); }
      }
      return false;
    });
  }

  // Fighters never overlap: push apart to (w1+w2)/2 + 4.
  separate() {
    const a = this.p1;
    const b = this.p2;
    const minDist = (a.w + b.w) / 2 + 4;
    const overlap = minDist - Math.abs(a.x - b.x);
    if (overlap > 0 && Math.abs(a.y - b.y) < 110) {
      const push = overlap / 2;
      const dir = a.x <= b.x ? -1 : 1;
      a.x = clamp(a.x + dir * push, STAGE.minX, STAGE.maxX);
      b.x = clamp(b.x - dir * push, STAGE.minX, STAGE.maxX);
    }
  }

  applyPhysics(f) {
    const wasAir = f.air;
    const fallSpeed = f.vy;
    f.x += f.vx;
    if (f.air) {
      f.vy = Math.min(f.vy + GRAVITY, MAX_FALL);
      f.y += f.vy;
      if (f.y >= STAGE.groundY) {
        f.y = STAGE.groundY;
        f.vy = 0;
        f.air = false;
        if (f.state === 'jump') f.state = 'idle';
        if (wasAir && fallSpeed > 8) this.addSpark(f.x, STAGE.groundY, 'dust');
      }
    }
    f.x = clamp(f.x, STAGE.minX, STAGE.maxX);
  }

  addSpark(x, y, kind) {
    this.sparks.push({ x, y, kind, life: kind === 'dust' ? 18 : 12 });
  }

  updateSparks() {
    for (const s of this.sparks) s.life--;
    this.sparks = this.sparks.filter((s) => s.life > 0);
  }

  checkKo(winner, loser) {
    loser.state = 'down';
    loser.move = null;
    loser.moveT = 0;
    loser.vx = 0;
    loser.flash = 0;
    winner.state = 'win';
    winner.move = null;
    winner.moveT = 0;
    winner.vx = 0;
    winner.roundsWon++;
    this.phase = 'roundEnd';
    this.phaseT = 0;
    this.banner = 'K.O.!';
    this.bannerSub = `${winner.name} mengambil ronde ${this.round}`;
    this.hitstop = HITSTOP.ko;
    this.shake = 6;
    this.projectiles = [];
    if (winner.roundsWon >= ROUNDS_TO_WIN) this.winner = winner;
  }

  endRoundByTime() {
    const a = this.p1;
    const b = this.p2;
    this.projectiles = [];
    this.phase = 'roundEnd';
    this.phaseT = 0;
    if (a.hp === b.hp) {
      // A draw replays the round with no winner.
      this.banner = 'SERI!';
      this.bannerSub = 'Ronde diulang';
      this.roundReplay = true;
      return;
    }
    const winner = a.hp > b.hp ? a : b;
    winner.state = 'win';
    winner.move = null;
    winner.moveT = 0;
    winner.vx = 0;
    winner.roundsWon++;
    this.banner = 'WAKTU HABIS';
    this.bannerSub = `${winner.name} mengambil ronde ${this.round}`;
    if (winner.roundsWon >= ROUNDS_TO_WIN) this.winner = winner;
  }
}
