import { random } from "./web";

/**
 * How the spider moves. Plain numbers in, plain numbers out: the scene only
 * draws the result. Lengths are CSS pixels, measured from the middle of the
 * screen with y up and z towards the visitor. Feet stand on z = 0.
 */

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface World {
  width: number;
  height: number;
  /** 1 on a laptop, smaller on a phone. */
  size: number;
  pointer: { x: number; y: number; active: boolean };
  /** Pixels per second. */
  pointerSpeed: number;
  /** Seconds since the visitor last moved or tapped. */
  idle: number;
  /** Seconds of stillness before it leaves for its own thread. */
  patience: number;
  /** A button, link or image the cursor is on. */
  hover: Box | null;
  /** Pixels the page moved this frame, positive when scrolling down. */
  scrolled: number;
  /** It has a thread in hand, and stays close to its end. */
  working: boolean;
  /** 0 at the top of the page, 1 at the end. */
  progress: number;
  resting: boolean;
}

export type Mode = "hang" | "walk" | "leap";

export interface Leg {
  hip: Float32Array;
  knee: Float32Array;
  foot: Float32Array;
  planted: boolean;
  /** Direction of the thread this foot stands on. */
  strand: number;
}

interface LegState extends Leg {
  angle: number;
  reach: number;
  side: 1 | -1;
  group: 0 | 1;
  from: Float32Array;
  to: Float32Array;
  /** Progress of a step, 1 when the foot is down. */
  step: number;
  duration: number;
}

const FEMUR = 37;
const TIBIA = 46;
const HIP = 13;
const BODY_HEIGHT = 17;
const STRIDE = 20;
const WALK_SPEED = 860;
/** How far it keeps from the cursor. */
const DISTANCE = 54;
/** Farther than this, or faster than this, and it swings instead of walking. */
const LEAP_DISTANCE = 340;
const LEAP_SPEED = 1500;
/** The longest step in time. Slower frames are made of several. */
const STEP = 1 / 60;
/** The part of a scroll that carries the spider with the page. */
const CARRY = 0.3;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const ease = (rate: number, delta: number) => 1 - Math.exp(-rate * delta);
const turnTo = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export class Spider {
  mode: Mode = "hang";
  readonly position = new Float32Array([0, 0, BODY_HEIGHT]);
  readonly velocity = new Float32Array(3);
  /** Direction the head points, in radians. */
  heading = -Math.PI / 2;
  readonly legs: LegState[];
  /** Direction of the lens, a unit vector. */
  readonly gaze = new Float32Array([0, 0, 1]);
  /** 1 with the shutter open, 0 closed. */
  shutter = 1;
  /** The thread it hangs or swings on: its far end, and how visible it is. */
  readonly anchor = new Float32Array(2);
  thread = 1;
  /** Set for one frame when it lands. */
  landed = false;

  private readonly next = random(41);
  private time = 0;
  private sinceMode = 0;
  private length = 0;
  private lengthSpeed = 0;
  private swing = 0;
  private swingSpeed = 0;
  private scrollSpeed = 0;
  private bounce = 0;
  private bounceSpeed = 0;
  private blink = 3;
  private lane = 0;
  private laneSpeed = 0;
  /** Hangs where it stopped, instead of on its own lane by the edge. */
  private near = false;
  /** It has just finished a thread, and goes home instead of staying there. */
  private worked = false;
  /** The leg that is pointing or cleaning. */
  private raised: LegState | null = null;
  private held: { x: number; y: number } | null = null;
  private readonly leap = { from: new Float32Array(3), to: new Float32Array(2), t: 0, duration: 0.5 };

  constructor(world: World) {
    this.legs = [1, -1].flatMap((side) =>
      [0.6, 1.2, 1.88, 2.52].map((angle, i) => ({
        angle: angle * side,
        reach: [61, 55, 54, 61][i],
        side: side as 1 | -1,
        group: ((i + (side === 1 ? 0 : 1)) % 2) as 0 | 1,
        hip: new Float32Array(3),
        knee: new Float32Array(3),
        foot: new Float32Array(3),
        from: new Float32Array(3),
        to: new Float32Array(3),
        step: 1,
        duration: 0.12,
        planted: false,
        strand: 0,
      }))
    );
    this.anchor[0] = this.lane = this.laneX(world);
    this.anchor[1] = this.ceiling(world);
    this.length = this.anchor[1] - this.laneY(world);
    this.position[0] = this.anchor[0];
    this.position[1] = this.laneY(world);
    for (const leg of this.legs) this.pose(leg, world.size, 1);
  }

  /** Waits above the screen, then drops to a place and stops there. */
  drop(world: World, x: number, y: number) {
    this.setMode("hang");
    this.near = true;
    this.held = { x, y };
    this.anchor[0] = this.lane = x;
    this.length = 0;
    this.lengthSpeed = 0;
    this.position[0] = x;
    this.position[1] = this.anchor[1] = this.ceiling(world);
  }

  /** Lets go of the place given to `drop`. */
  release() {
    this.held = null;
    this.near = false;
  }

  leapTo(world: World, x: number, y: number) {
    const { from, to } = this.leap;
    from.set(this.position);
    to[0] = clamp(x, -world.width / 2 + 40, world.width / 2 - 40);
    to[1] = clamp(y, -world.height / 2 + 40, world.height / 2 - 60);
    const distance = Math.hypot(to[0] - from[0], to[1] - from[1]);
    this.leap.t = 0;
    this.leap.duration = clamp(distance / 1700, 0.26, 0.56);
    this.anchor[0] = (from[0] + to[0] * 2) / 3;
    this.anchor[1] = Math.max(from[1], to[1]) + 150 + distance * 0.35;
    this.setMode("leap");
  }

  /** Moves it on. It is as fast on a slow machine as on a quick one. */
  update(delta: number, world: World) {
    const time = Math.min(delta, 0.12);
    const steps = Math.max(1, Math.ceil(time / STEP - 0.01));
    const part = { ...world, scrolled: world.scrolled / steps };
    this.landed = false;
    for (let i = 0; i < steps; i++) this.advance(time / steps, delta / steps, part);
  }

  private advance(dt: number, delta: number, world: World) {
    this.time += dt;
    this.sinceMode += dt;
    this.scrollSpeed += (world.scrolled / Math.max(delta, 1 / 240) - this.scrollSpeed) * ease(9, dt);

    if (this.mode === "walk") this.walk(dt, world);
    else if (this.mode === "leap") this.fly(dt, world);
    else this.hang(dt, world);

    this.bounceSpeed += (-this.bounce * 420 - this.bounceSpeed * 17) * dt;
    this.bounce += this.bounceSpeed * dt;

    this.look(dt, world);
    for (const leg of this.legs) this.bend(leg, world.size);
  }

  /** Feet on the ground, for the scene and for tests. */
  get grounded(): number {
    return this.legs.filter((leg) => leg.planted).length;
  }

  private setMode(mode: Mode) {
    if (mode === this.mode) return;
    this.mode = mode;
    this.sinceMode = 0;
    this.raised = null;
    if (mode !== "walk") for (const leg of this.legs) leg.planted = false;
  }

  private laneX({ width }: World) {
    return width / 2 - (width < 768 ? 38 : Math.max(92, width * 0.075));
  }

  private laneY({ height, progress }: World) {
    return height * (0.24 - 0.5 * progress);
  }

  private ceiling({ height }: World) {
    return height / 2 + 24;
  }

  private interested(world: World) {
    return !world.resting && world.idle < world.patience;
  }

  // Hanging ------------------------------------------------------------------

  private hang(dt: number, world: World) {
    const wanted = this.held ? this.held.x : this.near ? this.anchor[0] : this.laneX(world);
    const before = this.laneSpeed;
    this.laneSpeed += ((wanted - this.lane) * 14 - this.laneSpeed * 7) * dt;
    this.lane += this.laneSpeed * dt;
    this.anchor[0] = this.lane;
    this.anchor[1] += (this.ceiling(world) - this.anchor[1]) * ease(8, dt);

    // Scroll pays the thread out and reels it in. Fast scroll stretches it.
    const goal = this.anchor[1] - (this.held ? this.held.y : this.laneY(world));
    const spring = this.held ? 46 : 26;
    this.lengthSpeed += ((goal - this.length) * spring - this.lengthSpeed * (this.held ? 8.5 : 7)) * dt;
    if (!this.held) this.lengthSpeed += clamp(this.scrollSpeed, -2600, 2600) * 0.55 * dt;
    this.length = Math.max(4, this.length + this.lengthSpeed * dt);

    const slope = -((this.laneSpeed - before) / Math.max(dt, 1e-4)) / 420;
    const breeze = Math.sin(this.time * 0.8) * 0.12;
    const kick = clamp(this.scrollSpeed / 900, -3, 3) * Math.sin(this.time * 5.2);
    this.swingSpeed += (-9 * Math.sin(this.swing) - 1.1 * this.swingSpeed + clamp(slope, -6, 6) + breeze + kick) * dt;
    this.swing = clamp(this.swing + this.swingSpeed * dt, -0.7, 0.7);

    // Long threads swing over a short arc, so it stays on its side of the page.
    const reach = Math.min(this.length, 170);
    const x = this.anchor[0] + Math.sin(this.swing) * reach;
    const y = this.anchor[1] - this.length + (1 - Math.cos(this.swing)) * reach;
    // Coming in from another mode it eases onto the thread.
    const settle = ease(4 + this.sinceMode * 26, dt);
    this.move(dt, x, y, 26 * world.size, this.held ? 1 : settle);
    this.heading += turnTo(this.heading, -Math.PI / 2 + this.swing * 0.8) * ease(6, dt);
    this.thread += (1 - this.thread) * ease(9, dt);

    for (const leg of this.legs) this.pose(leg, world.size, ease(11, dt));

    if (this.held || this.sinceMode < 0.25 || Math.abs(this.scrollSpeed) > 1200) return;
    if (this.interested(world) && world.pointer.active) {
      this.near = false;
      const [x, y] = this.stand(world);
      this.leapTo(world, x, y);
    }
  }

  // Walking ------------------------------------------------------------------

  /** Where it wants to stand: beside the cursor, or at the edge of a button. */
  private stand({ hover, pointer, width, height, size, working }: World): [number, number, number, number] {
    const [x, y] = this.position;
    if (hover) {
      const nearX = clamp(x, hover.left, hover.right);
      const nearY = clamp(y, hover.bottom, hover.top);
      let dx = x - nearX;
      let dy = y - nearY;
      // Already behind it: come out through the closest side.
      if (Math.hypot(dx, dy) < 1) {
        dx = 0;
        dy = height / 2 - hover.top > 110 ? 1 : -1;
      }
      const length = Math.hypot(dx, dy) || 1;
      const gap = 70 * size;
      const edgeX = clamp(x, hover.left, hover.right);
      const edgeY = Math.abs(dy) < 0.01 ? nearY : dy > 0 ? hover.top : hover.bottom;
      return [edgeX + (dx / length) * gap, edgeY + (dy / length) * gap, edgeX, edgeY];
    }
    let dx = x - pointer.x;
    let dy = y - pointer.y;
    const length = Math.hypot(dx, dy);
    if (length < 1) dx = 1;
    const share = ((working ? 26 : DISTANCE) * size) / (length || 1);
    dx *= share;
    dy *= share;
    // Against the edge of the screen it goes round to the other side.
    if (Math.abs(pointer.x + dx) > width / 2 - 50) dx = -dx;
    if (Math.abs(pointer.y + dy) > height / 2 - 50) dy = -dy;
    return [pointer.x + dx, pointer.y + dy, pointer.x, pointer.y];
  }

  private walk(dt: number, world: World) {
    const { size, hover } = world;
    if (world.working || world.idle < 0.5) this.worked = world.working;
    // It stands on the page, which moves a little under it.
    const carry = world.scrolled * CARRY;
    this.position[1] += carry;
    for (const leg of this.legs) {
      leg.foot[1] += carry;
      leg.from[1] += carry;
      leg.to[1] += carry;
    }

    const [goalX, goalY, faceX, faceY] = this.stand(world);
    const dx = goalX - this.position[0];
    const dy = goalY - this.position[1];
    const distance = Math.hypot(dx, dy);

    if (!this.interested(world) || Math.abs(this.scrollSpeed) > 2200) {
      this.near = !this.worked && !world.resting && Math.abs(this.scrollSpeed) < 400 && world.width >= 768;
      this.lane = this.anchor[0] = this.position[0];
      this.anchor[1] = this.ceiling(world);
      this.length = this.anchor[1] - this.position[1];
      this.lengthSpeed = this.laneSpeed = this.swing = this.swingSpeed = 0;
      this.thread = 0;
      this.setMode("hang");
      return;
    }
    if (distance > LEAP_DISTANCE || (distance > 200 && world.pointerSpeed > LEAP_SPEED)) {
      this.leapTo(world, goalX, goalY);
      return;
    }

    const speed = distance < 5 ? 0 : Math.min(distance * 9, WALK_SPEED * size);
    const agile = ease(14, dt);
    this.velocity[0] += ((dx / (distance || 1)) * speed - this.velocity[0]) * agile;
    this.velocity[1] += ((dy / (distance || 1)) * speed - this.velocity[1]) * agile;

    // The body turns first, and it only runs once it faces the right way.
    const facing =
      distance > 34 ? Math.atan2(dy, dx) : Math.atan2(faceY - this.position[1], faceX - this.position[0]);
    const turn = turnTo(this.heading, facing);
    this.heading += clamp(turn * ease(16, dt), -12 * dt, 12 * dt);
    const slow = 0.35 + 0.65 * Math.max(0, Math.cos(turn));

    // It never runs away from its own feet: a leg at full stretch holds it.
    const pace = this.freedom(this.velocity[0] * slow * dt, this.velocity[1] * slow * dt, size);
    this.position[0] += this.velocity[0] * slow * pace * dt;
    this.position[1] += this.velocity[1] * slow * pace * dt;
    // Curious up close, flat to the ground when it runs.
    const moving = Math.hypot(this.velocity[0], this.velocity[1]);
    const breath = Math.sin(this.time * 2.1) * 0.8;
    const height = (BODY_HEIGHT + 5 * Math.max(0, 1 - moving / 160) + breath + this.bounce) * size;
    this.position[2] += (height - this.position[2]) * ease(16, dt);
    this.thread *= 1 - ease(7, dt);

    this.gait(dt, size, moving, slow);
    if (distance < 40) this.gesture(dt, world, hover ? [faceX, faceY] : null);
  }

  /** The part of a move that every standing leg can follow: 1, a half or none. */
  private freedom(dx: number, dy: number, size: number): number {
    const limit = (FEMUR + TIBIA - 4) * size;
    const reach = (leg: LegState, share: number) => {
      const angle = this.heading + leg.angle * 0.92;
      return Math.hypot(
        leg.foot[0] - this.position[0] - dx * share - Math.cos(angle) * HIP * size,
        leg.foot[1] - this.position[1] - dy * share - Math.sin(angle) * HIP * size,
        this.position[2]
      );
    };
    const held = this.legs.filter((leg) => leg.planted);
    return [1, 0.5].find((share) => held.every((leg) => reach(leg, share) < Math.max(limit, reach(leg, 0)))) ?? 0;
  }

  private home(leg: LegState, size: number): [number, number] {
    const angle = this.heading + leg.angle;
    return [
      this.position[0] + Math.cos(angle) * leg.reach * size,
      this.position[1] + Math.sin(angle) * leg.reach * size,
    ];
  }

  /**
   * Two groups of four. A foot is lifted only while the whole other group is
   * down, so four feet always hold, and a foot that is down never moves.
   */
  private gait(dt: number, size: number, moving: number, slow: number) {
    const lifted = [false, false];
    for (const leg of this.legs) if (leg.step < 1) lifted[leg.group] = true;

    const strain = [0, 0];
    for (const leg of this.legs) {
      const [x, y] = this.home(leg, size);
      const off = Math.hypot(x - leg.foot[0], y - leg.foot[1]) / size;
      if (leg.step >= 1 && leg !== this.raised) strain[leg.group] = Math.max(strain[leg.group], off);
    }
    const duration = clamp(0.18 - moving / 4000, 0.05, 0.18);
    // A raised leg comes down before the other group may lift.
    const first = this.raised ? this.raised.group : strain[0] >= strain[1] ? 0 : 1;
    if (!lifted[0] && !lifted[1] && Math.max(strain[0], strain[1]) > (moving > 30 ? STRIDE : 9)) {
      for (const leg of this.legs) {
        if (leg.group !== first) continue;
        const [x, y] = this.home(leg, size);
        // Aims ahead, to where the body will be in the middle of the stance.
        const lead = duration * 1.55 * slow;
        leg.from.set(leg.foot);
        leg.to[0] = x + this.velocity[0] * lead + (this.next() - 0.5) * 5 * size;
        leg.to[1] = y + this.velocity[1] * lead + (this.next() - 0.5) * 5 * size;
        leg.to[2] = 0;
        leg.step = 0;
        leg.duration = duration * (0.92 + this.next() * 0.16);
        leg.planted = false;
      }
      this.raised = null;
    }

    for (const leg of this.legs) {
      if (leg.step >= 1) continue;
      leg.step = Math.min(1, leg.step + dt / leg.duration);
      const t = leg.step * leg.step * (3 - 2 * leg.step);
      leg.foot[0] = leg.from[0] + (leg.to[0] - leg.from[0]) * t;
      leg.foot[1] = leg.from[1] + (leg.to[1] - leg.from[1]) * t;
      leg.foot[2] = leg.from[2] * (1 - t) + Math.sin(leg.step * Math.PI) * 15 * size;
      if (leg.step < 1) continue;
      leg.foot[2] = 0;
      leg.planted = true;
      leg.strand = Math.atan2(leg.foot[1] - this.position[1], leg.foot[0] - this.position[0]) + (this.next() - 0.5);
    }
  }

  /** Points at a button, or cleans its lens when nothing happens. */
  private gesture(dt: number, world: World, point: [number, number] | null) {
    const { size, idle } = world;
    const front = this.legs.filter((leg) => Math.abs(leg.angle) < 1);
    const cleaning = !point && idle > 3 && idle % 5 < 2.4;
    if (!point && !cleaning && this.raised) {
      const leg = this.raised;
      this.raised = null;
      leg.from.set(leg.foot);
      leg.to.set([...this.home(leg, size), 0]);
      leg.step = 0;
      leg.duration = 0.16;
      return;
    }
    if ((!point && !cleaning) || this.legs.some((leg) => leg.step < 1)) return;
    const leg = point
      ? front.reduce((a, b) => {
          const reach = (l: LegState) => Math.hypot(l.hip[0] - point[0], l.hip[1] - point[1]);
          return reach(a) < reach(b) ? a : b;
        })
      : front[Math.floor(this.time / 5) % 2];
    if (this.raised && this.raised !== leg) return;
    this.raised = leg;

    const forward = [Math.cos(this.heading), Math.sin(this.heading)];
    let target: [number, number, number];
    if (point) {
      const tap = Math.max(0, Math.sin(this.time * 7)) * 5;
      const dx = point[0] - leg.hip[0];
      const dy = point[1] - leg.hip[1];
      const length = Math.hypot(dx, dy) || 1;
      const reach = Math.min(length, (62 - tap) * size);
      target = [leg.hip[0] + (dx / length) * reach, leg.hip[1] + (dy / length) * reach, 30 * size];
    } else {
      const rub = Math.sin(this.time * 13) * 5 * size;
      const ahead = 21 * size + rub;
      target = [
        this.position[0] + forward[0] * ahead - forward[1] * leg.side * 5 * size,
        this.position[1] + forward[1] * ahead + forward[0] * leg.side * 5 * size,
        this.position[2] + 15 * size,
      ];
    }
    leg.planted = false;
    // The next step of its group puts it back down.
    target.forEach((value, axis) => {
      leg.foot[axis] += (value - leg.foot[axis]) * ease(13, dt);
    });
  }

  // Leaping ------------------------------------------------------------------

  private fly(dt: number, world: World) {
    const { leap } = this;
    const { from, to } = leap;
    leap.t = Math.min(1, leap.t + dt / leap.duration);
    const t = leap.t * leap.t * (3 - 2 * leap.t);
    const distance = Math.hypot(to[0] - from[0], to[1] - from[1]);
    // Down through the bottom of the swing and up again, closer to the visitor.
    const dip = Math.sin(t * Math.PI) * Math.min(110, distance * 0.17);
    const x = from[0] + (to[0] - from[0]) * t;
    const y = from[1] + (to[1] - from[1]) * t - dip;
    const lift = Math.sin(t * Math.PI) * Math.min(230, 70 + distance * 0.22);
    const z = from[2] + (BODY_HEIGHT * world.size - from[2]) * t + lift;
    this.move(dt, x, y, z, 1);
    if (distance > 1) {
      const course = Math.atan2(this.velocity[1], this.velocity[0]);
      this.heading += turnTo(this.heading, course) * ease(10, dt);
    }
    this.thread += ((leap.t < 0.86 ? 1 : 0) - this.thread) * ease(leap.t < 0.86 ? 24 : 16, dt);
    const tucked = Math.sin(t * Math.PI);
    for (const leg of this.legs) this.pose(leg, world.size, ease(20, dt), tucked);
    if (leap.t < 1) return;

    // Lands on all feet, with the weight still coming down.
    this.landed = true;
    this.bounceSpeed = -210;
    this.velocity.fill(0);
    for (const leg of this.legs) {
      const [homeX, homeY] = this.home(leg, world.size);
      leg.from.set(leg.foot);
      leg.to.set([homeX, homeY, 0]);
      leg.step = 0;
      leg.duration = 0.07 + this.next() * 0.03;
    }
    this.setMode("walk");
  }

  // Body ---------------------------------------------------------------------

  private move(dt: number, x: number, y: number, z: number, share: number) {
    const before = [this.position[0], this.position[1], this.position[2]];
    this.position[0] += (x - this.position[0]) * share;
    this.position[1] += (y - this.position[1]) * share;
    this.position[2] += (z - this.position[2]) * share;
    if (dt <= 0) return;
    for (let axis = 0; axis < 3; axis++) this.velocity[axis] = (this.position[axis] - before[axis]) / dt;
  }

  /** Feet in the air follow the body, a little late. */
  private pose(leg: LegState, size: number, share: number, tucked = 0) {
    const back = Math.abs(leg.angle) > 2;
    const sway = Math.sin(this.time * 1.3 + leg.angle * 2) * 3;
    let along: number;
    let across: number;
    let up: number;
    if (this.mode === "hang" && back) {
      // The hind legs hold the thread above it.
      along = -58 + sway * 0.5;
      across = leg.side * 5;
      up = 3;
    } else {
      const open = 0.8 - tucked * 0.18;
      const angle = leg.angle * (1 - tucked * 0.12) + sway * 0.012;
      along = Math.cos(angle) * leg.reach * open - tucked * 16;
      across = Math.sin(angle) * leg.reach * open;
      up = -9 + sway;
    }
    const cos = Math.cos(this.heading);
    const sin = Math.sin(this.heading);
    const target = [
      this.position[0] + (cos * along - sin * across) * size,
      this.position[1] + (sin * along + cos * across) * size,
      this.position[2] + up * size,
    ];
    target.forEach((value, axis) => {
      leg.foot[axis] += (value - leg.foot[axis]) * share;
    });
    leg.step = 1;
    leg.planted = false;
  }

  /** Two-bone IK. The knee always points up and out. */
  private bend(leg: LegState, size: number) {
    const { hip, knee, foot } = leg;
    const angle = this.heading + leg.angle * 0.92;
    const outX = Math.cos(angle);
    const outY = Math.sin(angle);
    hip[0] = this.position[0] + outX * HIP * size;
    hip[1] = this.position[1] + outY * HIP * size;
    hip[2] = this.position[2] - 2 * size;

    let dx = foot[0] - hip[0];
    let dy = foot[1] - hip[1];
    let dz = foot[2] - hip[2];
    const femur = FEMUR * size;
    const tibia = TIBIA * size;
    const far = Math.hypot(dx, dy, dz) || 1;
    const length = clamp(far, tibia - femur + 1, femur + tibia - 0.5);
    dx /= far;
    dy /= far;
    dz /= far;
    if (length !== far) {
      // Out of reach after all: the foot lets go, it does not slide.
      leg.planted = false;
      foot[0] = hip[0] + dx * length;
      foot[1] = hip[1] + dy * length;
      foot[2] = hip[2] + dz * length;
    }

    const along = (femur * femur - tibia * tibia + length * length) / (2 * length);
    const height = Math.sqrt(Math.max(0, femur * femur - along * along));
    // The part of "up and out" that is square to the line from hip to foot.
    let px = outX * 0.45;
    let py = outY * 0.45;
    let pz = 1;
    const dot = px * dx + py * dy + pz * dz;
    px -= dx * dot;
    py -= dy * dot;
    pz -= dz * dot;
    const norm = Math.hypot(px, py, pz) || 1;
    knee[0] = hip[0] + dx * along + (px / norm) * height;
    knee[1] = hip[1] + dy * along + (py / norm) * height;
    knee[2] = hip[2] + dz * along + (pz / norm) * height;
  }

  private look(dt: number, world: World) {
    let x = Math.sin(this.time * 0.5) * 60;
    let y = Math.sin(this.time * 0.37) * 40 - 20;
    let z = 230;
    if (world.pointer.active && !world.resting) {
      x = world.pointer.x - this.position[0];
      y = world.pointer.y - this.position[1];
      z = Math.max(170, Math.hypot(x, y) * 1.5);
    }
    const length = Math.hypot(x, y, z);
    const share = ease(10, dt);
    this.gaze[0] += (x / length - this.gaze[0]) * share;
    this.gaze[1] += (y / length - this.gaze[1]) * share;
    this.gaze[2] += (z / length - this.gaze[2]) * share;

    this.blink -= dt;
    if (this.blink < -0.17) this.blink = 1.8 + this.next() * 4;
    const closed = this.blink < 0 ? Math.sin((-this.blink / 0.17) * Math.PI) : 0;
    this.shutter = 1 - clamp(closed, 0, 1);
  }
}
