// Duel Senja — the fight itself. No DOM, no canvas: a pure state machine
// over two fighters, so node can run it headless and the browser draws it.
//
// One frame = one call to step(inputs), inputs being one object per fighter:
// { left, right, jump, block, jab, kick, heavy, special } where the attack
// fields are true only on the frame the button was pressed (edge-triggered
// by input.js, or by a test script). Phases: intro -> fight -> roundEnd ->
// intro ... -> matchEnd. The renderer only reads fields, never mutates.
import { STAGE, MOVES, FIGHTERS, PROJECTILE, HITSTOP, GRAVITY, MAX_FALL } from "./config.js";

export function makeFighter(def, x, facing) {
  return {
    def, x, y: STAGE.groundY, vx: 0, vy: 0, facing,
    hp: def.hp, meter: 0, roundsWon: 0,
    state: "idle", stateT: 0, stunLen: 0,
    move: null, moveT: 0, hasHit: false,
    air: false, flash: 0,
  };
}

export class Fight {
  constructor(p1Id = "kala", p2Id = "sari") {
    this.fighters = [
      makeFighter(FIGHTERS[p1Id], 300, 1),
      makeFighter(FIGHTERS[p2Id], STAGE.w - 300, -1),
    ];
    this.projectiles = [];
    this.sparks = [];
    this.round = 1;
    this.phase = "intro";
    this.phaseT = 0;
    this.timer = STAGE.roundTimeSec * 60;
    this.hitstop = 0;
    this.shake = 0;
    this.banner = `ROUND ${this.round}`;
    this.bannerSub = "";
    this.winner = null;
    this.frame = 0;
  }

  startRound() {
    const [a, b] = this.fighters;
    a.x = 300; b.x = STAGE.w - 300;
    for (const f of this.fighters) {
      f.y = STAGE.groundY; f.vx = 0; f.vy = 0; f.air = false;
      f.hp = f.def.hp; f.meter = 0;
      f.state = "idle"; f.stateT = 0; f.move = null; f.moveT = 0; f.flash = 0;
    }
    this.projectiles = [];
    this.sparks = [];
    this.timer = STAGE.roundTimeSec * 60;
    this.phase = "intro";
    this.phaseT = 0;
    this.banner = `ROUND ${this.round}`;
    this.bannerSub = "";
    this.winner = null;
  }

  step(inputs) {
    this.frame++;
    if (this.shake > 0) this.shake--;
    for (const s of this.sparks) s.life--;
    this.sparks = this.sparks.filter((s) => s.life > 0);

    if (this.hitstop > 0) {
      this.hitstop--;
      return;
    }

    this.phaseT++;
    if (this.phase === "intro") {
      if (this.phaseT >= 60) {
        this.phase = "fight";
        this.phaseT = 0;
        this.banner = "FIGHT!";
      }
      return;
    }
    if (this.phase === "roundEnd" || this.phase === "matchEnd") {
      if (this.phase === "roundEnd" && this.phaseT >= 150) {
        if (this.winner && this.winner.roundsWon >= STAGE.roundsToWin) {
          this.phase = "matchEnd";
          this.phaseT = 0;
          this.banner = `${this.winner.def.name} MENANG!`;
          this.bannerSub = this.winner.def.title;
        } else {
          this.round++;
          this.startRound();
        }
      }
      return;
    }

    // --- fight phase ---
    this.timer--;
    if (this.timer <= 0) {
      this.endRoundByTime();
      return;
    }

    const [a, b] = this.fighters;
    this.updateFighter(a, inputs[0], b);
    this.updateFighter(b, inputs[1], a);
    this.separate(a, b);
    this.updateProjectiles();
    this.checkKo();
  }

  updateFighter(f, inp, foe) {
    if (f.flash > 0) f.flash--;
    // Face the opponent whenever free to act.
    if (f.state === "idle" || f.state === "walk" || f.state === "block") {
      f.facing = foe.x >= f.x ? 1 : -1;
    }

    switch (f.state) {
      case "hitstun":
      case "blockstun":
      case "down":
      case "win":
        f.stateT++;
        if (f.stateT >= f.stunLen) {
          f.state = "idle";
          f.stateT = 0;
        }
        break;
      case "attack": {
        f.moveT++;
        const m = MOVES[f.move];
        // Step in only while winding up; once the move is out, the feet stop,
        // so the attacker never slides through the defender after the hit.
        f.vx = f.moveT <= m.startup ? f.facing * m.lunge : 0;
        if (f.move === "special" && f.moveT === m.startup) this.fireProjectile(f);
        if (f.moveT > m.startup && f.moveT <= m.startup + m.active && !f.hasHit) {
          this.tryHit(f, foe, m);
        }
        if (f.moveT >= m.startup + m.active + m.recovery) {
          f.state = "idle"; f.stateT = 0; f.move = null; f.moveT = 0;
        }
        break;
      }
      default: {
        // idle / walk / block: read the inputs.
        const wantBlock = inp.block && !f.air;
        if (inp.jab) this.startMove(f, "jab");
        else if (inp.kick) this.startMove(f, "kick");
        else if (inp.heavy) this.startMove(f, "heavy");
        else if (inp.special && f.meter >= MOVES.special.cost) this.startMove(f, "special");
        else if (inp.jump && !f.air) {
          f.vy = f.def.jump; f.air = true; f.state = "idle";
        } else if (wantBlock) {
          f.state = "block"; f.vx = 0;
        } else if (inp.left || inp.right) {
          const dir = inp.left ? -1 : 1;
          f.vx = dir * f.def.speed;
          f.state = "walk";
        } else {
          f.vx = 0;
          f.state = "idle";
        }
        break;
      }
    }

    // Physics: gravity, integrate, floor, stage bounds.
    if (f.air) {
      f.vy = Math.min(f.vy + GRAVITY, MAX_FALL);
      f.y += f.vy;
      if (f.y >= STAGE.groundY) {
        f.y = STAGE.groundY; f.vy = 0; f.air = false;
        this.addSpark(f.x, STAGE.groundY, "dust");
      }
    }
    f.x += f.vx;
    f.x = Math.max(STAGE.left, Math.min(STAGE.right, f.x));
  }

  startMove(f, name) {
    const m = MOVES[name];
    f.state = "attack";
    f.move = name;
    f.moveT = 0;
    f.hasHit = false;
    f.vx = f.facing * m.lunge;
    if (name === "special") f.meter -= m.cost;
  }

  tryHit(att, def, m) {
    const range = m.range * att.def.reach;
    const front = att.x + att.facing * (att.def.width / 2);
    const reachX = front + att.facing * range;
    const inFront = att.facing === 1
      ? def.x - def.def.width / 2 <= reachX && def.x + def.def.width / 2 >= front
      : def.x + def.def.width / 2 >= reachX && def.x - def.def.width / 2 <= front;
    const vertClose = Math.abs(def.y - att.y) < 110;
    if (!inFront || !vertClose) return;
    att.hasHit = true;

    const blocking = def.state === "block" && def.facing === -att.facing && !def.air;
    const dmg = Math.round(m.damage * att.def.power);
    if (blocking) {
      def.hp = Math.max(1, def.hp - 1); // chip: block never kills
      def.state = "blockstun"; def.stunLen = m.blockstun; def.stateT = 0;
      def.x += att.facing * 2;
      def.meter = Math.min(100, def.meter + 2);
      att.meter = Math.min(100, att.meter + 2);
      this.addSpark(def.x - att.facing * 20, def.y - 90, "block");
      this.hitstop = 2;
    } else {
      def.hp = Math.max(0, def.hp - dmg);
      def.state = "hitstun"; def.stunLen = m.hitstun; def.stateT = 0;
      def.flash = 4;
      def.x += att.facing * m.knock;
      def.meter = Math.min(100, def.meter + 3);
      att.meter = Math.min(100, att.meter + m.meter);
      this.addSpark(def.x - att.facing * 10, def.y - 95, "hit");
      this.hitstop = HITSTOP[att.move] ?? 3;
      this.shake = 3;
    }
  }

  fireProjectile(f) {
    this.projectiles.push({
      x: f.x + f.facing * 40,
      y: f.y - 95,
      vx: f.facing * PROJECTILE.speed,
      owner: f, life: PROJECTILE.life,
    });
    this.addSpark(f.x + f.facing * 50, f.y - 95, "wind");
  }

  updateProjectiles() {
    for (const p of this.projectiles) {
      p.x += p.vx;
      p.life--;
      const foe = this.fighters.find((f) => f !== p.owner);
      const hit = Math.abs(p.x - foe.x) < foe.def.width / 2 + 14
        && Math.abs(p.y - (foe.y - 90)) < 90;
      if (hit) {
        const blocking = foe.state === "block" && foe.facing === -p.owner.facing && !foe.air;
        if (blocking) {
          foe.hp = Math.max(1, foe.hp - PROJECTILE.chip);
          foe.state = "blockstun"; foe.stunLen = PROJECTILE.blockstun; foe.stateT = 0;
        } else {
          foe.hp = Math.max(0, foe.hp - PROJECTILE.damage);
          foe.state = "hitstun"; foe.stunLen = PROJECTILE.hitstun; foe.stateT = 0;
          foe.flash = 4;
          foe.x += Math.sign(p.vx) * PROJECTILE.knock;
        }
        this.addSpark(p.x, p.y, "hit");
        this.hitstop = HITSTOP.projectile;
        p.life = 0;
      }
      if (p.x < STAGE.left - 20 || p.x > STAGE.right + 20) p.life = 0;
    }
    this.projectiles = this.projectiles.filter((p) => p.life > 0);
  }

  separate(a, b) {
    const min = (a.def.width + b.def.width) / 2 + 4;
    const d = b.x - a.x;
    if (Math.abs(d) < min) {
      const push = (min - Math.abs(d)) / 2;
      const dir = d >= 0 ? 1 : -1;
      a.x = Math.max(STAGE.left, a.x - push * dir);
      b.x = Math.min(STAGE.right, b.x + push * dir);
    }
  }

  addSpark(x, y, kind) {
    this.sparks.push({ x, y, kind, life: kind === "dust" ? 14 : 10, max: kind === "dust" ? 14 : 10 });
  }

  checkKo() {
    const [a, b] = this.fighters;
    if (a.hp <= 0 || b.hp <= 0) {
      const win = a.hp <= 0 ? b : a;
      const lose = a.hp <= 0 ? a : b;
      lose.state = "down"; lose.stunLen = 9999; lose.stateT = 0;
      win.state = "win"; win.stunLen = 9999; win.stateT = 0;
      win.roundsWon++;
      this.winner = win;
      this.phase = "roundEnd";
      this.phaseT = 0;
      this.banner = "K.O.!";
      this.bannerSub = `${win.def.name} mengambil ronde ${this.round}`;
      this.hitstop = HITSTOP.ko;
      this.shake = 6;
    }
  }

  endRoundByTime() {
    const [a, b] = this.fighters;
    const win = a.hp === b.hp ? null : a.hp > b.hp ? a : b;
    if (win) {
      win.roundsWon++;
      win.state = "win"; win.stunLen = 9999; win.stateT = 0;
      const lose = win === a ? b : a;
      lose.state = "idle"; lose.stateT = 0;
      this.winner = win;
      this.banner = "WAKTU HABIS";
      this.bannerSub = `${win.def.name} unggul ${win.hp} vs ${lose.hp}`;
    } else {
      this.winner = null;
      this.banner = "SERI";
      this.bannerSub = "Ronde diulang, tidak ada yang menang";
    }
    this.phase = "roundEnd";
    this.phaseT = 0;
  }
}
