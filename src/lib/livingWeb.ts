import { ThreadSolver, type Vec3 } from "./threadSolver";
import { createWeb, random, type WebOptions } from "./web";

export interface LivingWebOptions extends WebOptions {
  /** Radius of the last ring, in world units. */
  radius: number;
  /** Threads that run forwards and backwards out of the web. */
  strays: number;
  /** Broken threads that hang and swing. */
  loose: number;
  dew: number;
  gravity: Vec3;
  /** Seconds per step of the solver. */
  pace: number;
}

/** One drawn curve: its three points, and how it looks. */
export interface Curve {
  points: [number, number, number];
  width: number;
  alpha: number;
  seed: number;
  /** Slack threads are smoothed across their points, taut ones pass through. */
  slack: boolean;
}

export interface LivingWeb {
  solver: ThreadSolver;
  curves: Curve[];
  /** Where light can go from each crossing. */
  roads: Map<number, Curve[]>;
  dew: { curve: Curve; size: number; phase: number }[];
}

const SAG = 0.06;
/** Spokes are tied this far out, well beyond the edge of the screen. */
const REACH = 2.1;

export function createLivingWeb(options: LivingWebOptions): LivingWeb {
  const { radius, spokes, seed } = options;
  const web = createWeb(options);
  const next = random(seed + 7);
  const points: { at: Vec3; pinned: boolean; slack: boolean }[] = [];
  const links: [number, number][] = [];
  const curves: Curve[] = [];

  const add = (at: Vec3, pinned = false, slack = false) => points.push({ at, pinned, slack }) - 1;

  const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];

  /** A taut thread between two points, in `parts` curves. */
  const stretch = (from: number, to: number, parts: number, width: number, alpha: number, sag = 0) => {
    const a = points[from].at;
    const b = points[to].at;
    const tone = next();
    let last = from;
    for (let part = 0; part < parts; part++) {
      const middle = mix(a, b, (part + 0.5) / parts);
      const m = add([middle[0] * (1 - sag), middle[1] * (1 - sag), middle[2]]);
      const end = part === parts - 1 ? to : add(mix(a, b, (part + 1) / parts));
      links.push([last, m], [m, end]);
      curves.push({ points: [last, m, end], width, alpha, seed: tone, slack: false });
      last = end;
    }
  };

  // A shallow bowl: the hub sits a little further away than the rim.
  const nodes = web.nodes.map((ring) =>
    ring.map(([x, y]) => add([x * radius, y * radius, -0.9 * (1 - Math.min(1, Math.hypot(x, y)))]))
  );

  web.angles.forEach((angle, i) => {
    for (let ring = 0; ring < nodes.length - 1; ring++) {
      stretch(nodes[ring][i], nodes[ring + 1][i], 1, 0.021, 0.8);
    }
    const anchor = add([Math.cos(angle) * REACH * radius, Math.sin(angle) * REACH * radius, (next() - 0.5) * 5], true);
    stretch(nodes[nodes.length - 1][i], anchor, 5, 0.024, 0.8);
  });

  nodes.forEach((ring, r) => {
    ring.forEach((node, i) => {
      // A web that has been lived in: a few threads are missing.
      if (r > 2 && next() < 0.035) return;
      stretch(node, ring[(i + 1) % spokes], 1, 0.014, r % 3 === 1 ? 0.36 : 0.6, SAG);
    });
  });

  for (let i = 0; i < options.strays; i++) {
    const ring = 2 + Math.floor(next() * (nodes.length - 3));
    const spoke = Math.floor(next() * spokes);
    const angle = web.angles[spoke] + (next() - 0.5) * 0.9;
    const far = radius * (1.5 + next() * 0.5);
    // Two out of three run away from the visitor, the others pass close by.
    const depth = i % 3 === 0 ? 5 + next() * 2 : -(5 + next() * 9);
    stretch(nodes[ring][spoke], add([Math.cos(angle) * far, Math.sin(angle) * far, depth], true), 6, 0.018, 0.55);
  }

  const down = Math.hypot(...options.gravity);
  for (let i = 0; i < options.loose; i++) {
    const ring = 3 + Math.floor(next() * (nodes.length - 4));
    let last = nodes[ring][Math.floor(next() * spokes)];
    const part = (0.9 + next() * 1.5) / 9;
    const tone = next();
    const chain = [last];
    for (let j = 0; j < 9; j++) {
      const [x, y, z] = points[last].at;
      const [gx, gy, gz] = options.gravity;
      const point = add([x + (gx / down) * part, y + (gy / down) * part, z + (gz / down) * part], false, true);
      links.push([last, point]);
      chain.push(point);
      last = point;
    }
    for (let j = 1; j < chain.length - 1; j++) {
      curves.push({ points: [chain[j - 1], chain[j], chain[j + 1]], width: 0.013, alpha: 0.6, seed: tone, slack: true });
    }
  }

  const crossings = new Set(nodes.flat());
  const between = curves.filter(({ points: [a, , b] }) => crossings.has(a) && crossings.has(b));
  // Not the innermost ring, where a light would only run in circles.
  const hub = new Set(nodes[0]);
  const roads = new Map<number, Curve[]>();
  for (const curve of between) {
    if (hub.has(curve.points[0]) || hub.has(curve.points[2])) continue;
    for (const node of [curve.points[0], curve.points[2]]) {
      roads.set(node, [...(roads.get(node) ?? []), curve]);
    }
  }

  // Dew gathers on the longer threads of the spiral.
  const wet = between.filter(({ points: [a, , b], width }) => {
    const length = Math.hypot(...points[a].at.map((value, axis) => value - points[b].at[axis]));
    return width < 0.02 && length > radius * 0.09;
  });
  const dew = Array.from({ length: options.dew }, () => ({
    curve: wet[Math.floor(next() * wet.length)],
    size: 0.045 + Math.pow(next(), 2.5) * 0.075,
    phase: next(),
  }));

  return { solver: new ThreadSolver(points, links, options.gravity, options.pace), curves, roads, dew };
}
