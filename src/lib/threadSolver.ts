/**
 * Verlet solver for every thread in the scene, on typed arrays.
 *
 * Taut points belong to threads under tension: each one is pulled towards its
 * neighbours' displacement, so a pluck travels through the web as a wave and
 * the web always finds its shape again. Slack points hang from them and are
 * held only by the length of the thread between them.
 */

const LONGEST_FRAME = 1 / 24;
/** Tension along a taut thread. Sets the pitch and the speed of a ripple. */
const TENSION = 520;
/** Pull back to the resting shape. */
const HOME = 7;
const DAMPING = 2.1;
const SLACK_DAMPING = 0.5;
const SLACK_PASSES = 6;

export type Vec3 = [number, number, number];

export interface Push {
  x: number;
  y: number;
  /** Speed of the pointer, in units per second. */
  vx: number;
  vy: number;
  radius: number;
  /** 0 to 1, eased by the caller. */
  strength: number;
}

export class ThreadSolver {
  readonly count: number;
  /** x, y, z and strain for each point: uploaded as a texture as it is. */
  readonly data: Float32Array;
  private readonly previous: Float32Array;
  private readonly home: Float32Array;
  private readonly force: Float32Array;
  private readonly free: Uint8Array;
  private readonly slack: Uint8Array;
  private readonly taut: Uint16Array;
  private readonly ropes: Uint16Array;
  private readonly lengths: Float32Array;
  private left = 0;
  private time = 0;

  constructor(
    points: readonly { at: Vec3; pinned: boolean; slack: boolean }[],
    links: readonly (readonly [number, number])[],
    private readonly gravity: Vec3,
    /** Seconds per step. Stable up to 1/60. */
    private readonly pace = 1 / 120
  ) {
    this.count = points.length;
    this.data = new Float32Array(this.count * 4);
    this.previous = new Float32Array(this.count * 3);
    this.home = new Float32Array(this.count * 3);
    this.force = new Float32Array(this.count * 3);
    this.free = new Uint8Array(this.count);
    this.slack = new Uint8Array(this.count);
    points.forEach(({ at, pinned, slack }, i) => {
      this.data.set(at, i * 4);
      this.previous.set(at, i * 3);
      this.home.set(at, i * 3);
      this.free[i] = pinned ? 0 : 1;
      this.slack[i] = slack ? 1 : 0;
    });
    const hangs = ([, b]: readonly [number, number]) => points[b].slack;
    const ropes = links.filter(hangs);
    this.taut = Uint16Array.from(links.filter((link) => !hangs(link)).flat());
    this.ropes = Uint16Array.from(ropes.flat());
    this.lengths = Float32Array.from(ropes, ([a, b]) =>
      Math.hypot(...points[a].at.map((value, axis) => value - points[b].at[axis]))
    );
  }

  /** Gives the points around a place a sudden speed. */
  pluck(x: number, y: number, radius: number, speed: number, vx = 0, vy = 0) {
    const { data, previous, free, pace } = this;
    for (let i = 0; i < this.count; i++) {
      if (!free[i]) continue;
      const dx = data[i * 4] - x;
      const dy = data[i * 4 + 1] - y;
      const fall = Math.exp(-(dx * dx + dy * dy) / (radius * radius));
      if (fall < 0.01) continue;
      previous[i * 3] -= vx * fall * pace;
      previous[i * 3 + 1] -= vy * fall * pace;
      previous[i * 3 + 2] -= speed * fall * pace;
    }
  }

  update(delta: number, push: Push) {
    this.left = Math.min(this.left + delta, LONGEST_FRAME);
    while (this.left >= this.pace) {
      this.left -= this.pace;
      this.time += this.pace;
      this.step(push);
    }
  }

  private step({ x, y, vx, vy, radius, strength }: Push) {
    const { data, previous, home, force, free, slack, taut, ropes, lengths, gravity, time, pace } = this;
    force.fill(0);

    for (let l = 0; l < taut.length; l += 2) {
      const a = taut[l];
      const b = taut[l + 1];
      let stretch = 0;
      for (let axis = 0; axis < 3; axis++) {
        const ua = data[a * 4 + axis] - home[a * 3 + axis];
        const ub = data[b * 4 + axis] - home[b * 3 + axis];
        const pull = (ub - ua) * TENSION;
        force[a * 3 + axis] += pull;
        force[b * 3 + axis] -= pull;
        stretch += (ub - ua) * (ub - ua);
      }
      // Strain rises at once and drains slowly, so a pull leaves a red trace.
      stretch = Math.sqrt(stretch);
      if (stretch > data[a * 4 + 3]) data[a * 4 + 3] = stretch;
      if (stretch > data[b * 4 + 3]) data[b * 4 + 3] = stretch;
    }

    const reach = radius * radius;
    const keep = 1 - DAMPING * pace;
    const keepSlack = 1 - SLACK_DAMPING * pace;
    const drain = 1 - 3.2 * pace;

    for (let i = 0; i < this.count; i++) {
      if (!free[i]) continue;
      const d = i * 4;
      const p = i * 3;
      const px = data[d];
      const py = data[d + 1];
      const pz = data[d + 2];
      let fx = force[p];
      let fy = force[p + 1];
      let fz = force[p + 2];

      if (strength > 0.001) {
        const dx = px - x;
        const dy = py - y;
        const square = dx * dx + dy * dy;
        if (square < reach * 5) {
          const fall = Math.exp(-square / reach) * strength;
          const away = 1 / Math.sqrt(square + 0.05);
          fx += (dx * away * 95 + vx * 9) * fall;
          fy += (dy * away * 95 + vy * 9) * fall;
          fz -= (120 + Math.min(Math.hypot(vx, vy), 20) * 5) * fall;
        }
      }

      let hold = keep;
      if (slack[i]) {
        const breeze = Math.sin(time * 0.7 + py * 0.6) * 0.8;
        fx += gravity[0] + breeze;
        fy += gravity[1];
        fz += gravity[2] + breeze * 0.6;
        hold = keepSlack;
      } else {
        // A slow breath of wind through the whole web.
        fx -= (px - home[p]) * HOME;
        fy -= (py - home[p + 1]) * HOME;
        fz -= (pz - home[p + 2]) * HOME;
        fz += Math.sin(time * 0.9 + home[p] * 0.45 + home[p + 1] * 0.3) * 0.9;
        data[d + 3] *= drain;
      }

      data[d] = px + (px - previous[p]) * hold + fx * pace * pace;
      data[d + 1] = py + (py - previous[p + 1]) * hold + fy * pace * pace;
      data[d + 2] = pz + (pz - previous[p + 2]) * hold + fz * pace * pace;
      previous[p] = px;
      previous[p + 1] = py;
      previous[p + 2] = pz;
    }

    for (let pass = 0; pass < SLACK_PASSES; pass++) {
      for (let l = 0; l < lengths.length; l++) {
        const a = ropes[l * 2] * 4;
        const b = ropes[l * 2 + 1] * 4;
        const dx = data[b] - data[a];
        const dy = data[b + 1] - data[a + 1];
        const dz = data[b + 2] - data[a + 2];
        const length = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const hung = slack[ropes[l * 2]];
        // The top of a rope belongs to the web, which it is too light to move.
        const share = ((length - lengths[l]) / length) * (hung ? 0.5 : 1);
        if (hung) {
          data[a] += dx * share;
          data[a + 1] += dy * share;
          data[a + 2] += dz * share;
        }
        data[b] -= dx * share;
        data[b + 1] -= dy * share;
        data[b + 2] -= dz * share;
      }
    }
  }
}
