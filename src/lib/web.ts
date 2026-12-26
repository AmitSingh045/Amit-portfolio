/**
 * Seeded web geometry in plain numbers, so the SVG stills and the WebGL web
 * can be grown from the same shape.
 */

export type Point = readonly [number, number];

/** Small seeded generator (mulberry32). The same seed gives the same web. */
export function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface WebOptions {
  seed: number;
  spokes: number;
  rings: number;
  /** Radius of the hub, as a fraction of the web. */
  hub?: number;
  /** 0 is a perfect web, 1 is a ragged one. */
  wear?: number;
}

export interface Web {
  /** Angle of each spoke, in radians. */
  angles: number[];
  /** nodes[ring][spoke], in a web of radius 1 around the origin. */
  nodes: Point[][];
}

export function createWeb({ seed, spokes, rings, hub = 0.05, wear = 0.5 }: WebOptions): Web {
  const next = random(seed);
  const jitter = (amount: number) => (next() - 0.5) * 2 * amount * wear;
  const step = (Math.PI * 2) / spokes;
  const angles = Array.from({ length: spokes }, (_, i) => i * step + jitter(step * 0.32));
  const nodes = Array.from({ length: rings }, (_, ring) => {
    const t = ring / (rings - 1);
    const radius = hub + (1 - hub) * Math.pow(t, 1.25);
    const spacing = (1 - hub) / rings;
    return angles.map((angle) => {
      const r = radius + jitter(spacing * 0.45);
      return [Math.cos(angle) * r, Math.sin(angle) * r] as const;
    });
  });
  return { angles, nodes };
}

const f = (value: number) => value.toFixed(1);

/** Ring threads sag towards the hub, as they do under their own tension. */
export function ringPath(ring: readonly Point[], scale: number, sag = 0.12): string {
  return ring
    .map(([ax, ay], i) => {
      const [bx, by] = ring[(i + 1) % ring.length];
      const cx = ((ax + bx) / 2) * (1 - sag);
      const cy = ((ay + by) / 2) * (1 - sag);
      const start = i === 0 ? `M${f(ax * scale)} ${f(ay * scale)}` : "";
      return `${start}Q${f(cx * scale)} ${f(cy * scale)} ${f(bx * scale)} ${f(by * scale)}`;
    })
    .join("");
}

/** Spokes run past the last ring, to wherever they are tied. */
export function spokePath({ angles, nodes }: Web, scale: number, reach = 1.6): string {
  return angles
    .map((angle, i) => {
      const [x, y] = nodes[0][i];
      return `M${f(x * scale)} ${f(y * scale)}L${f(Math.cos(angle) * reach * scale)} ${f(Math.sin(angle) * reach * scale)}`;
    })
    .join("");
}
