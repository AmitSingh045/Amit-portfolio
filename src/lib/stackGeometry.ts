/**
 * One description of the stack, used by the WebGL scene and by the SVG
 * fallback, so the two line up exactly when one replaces the other.
 *
 * Units: a slab is 1 wide and 1 deep. x runs down-right on screen, z runs
 * down-left, y is up.
 */

export type Point = readonly [number, number];

export interface Stroke {
  points: readonly Point[];
  closed?: boolean;
  /** Height above the slab, as a fraction of RELIEF_HEIGHT. */
  lift?: number;
}

export const SLAB_COUNT = 5;
export const SLAB_THICKNESS = 0.07;
export const SLAB_RADIUS = 0.08;
export const RELIEF_HEIGHT = 0.05;

const CLOSED_SPAN = 0.52;
const OPEN_SPAN = 1.54;

const COS30 = Math.SQRT1_2;
const DEPTH = 1 / Math.sqrt(6);
const RISE = Math.sqrt(2 / 3);

/** True isometric projection. Screen y points down. */
export function project(x: number, y: number, z: number): Point {
  return [(x - z) * COS30, (x + z) * DEPTH - y * RISE];
}

export function spanFor(open: number): number {
  return CLOSED_SPAN + (OPEN_SPAN - CLOSED_SPAN) * open;
}

/** Size of the projected stack, in slab units. */
export function extent(open: number): { width: number; height: number } {
  return {
    width: Math.SQRT2,
    height: RISE * (spanFor(open) + SLAB_THICKNESS) + 2 * DEPTH,
  };
}

/** Pixels per slab unit so that the stack fits inside a box. */
export function fitScale(width: number, height: number, open: number): number {
  const size = extent(open);
  return Math.min(width / size.width, height / size.height);
}

/**
 * Height of each slab, top to bottom, centred on zero. The gap above the
 * active slab grows and the others shrink, so its top face is in view.
 */
export function levels(open: number, active: number, out: number[] = []): number[] {
  const span = spanFor(open);
  let total = 0;
  const weight = (i: number) => 0.2 + open * Math.max(0, 1 - Math.abs(active - i));
  for (let i = 1; i < SLAB_COUNT; i++) total += weight(i);
  let y = span / 2;
  out[0] = y;
  for (let i = 1; i < SLAB_COUNT; i++) {
    y -= (weight(i) / total) * span;
    out[i] = y;
  }
  return out;
}

function arc(cx: number, cy: number, r: number, from: number, to: number, steps: number): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
  });
}

function circle(cx: number, cy: number, r: number, steps = 24, lift?: number): Stroke {
  return { points: arc(cx, cy, r, 0, Math.PI * 2, steps).slice(0, -1), closed: true, lift };
}

function rect(x0: number, y0: number, x1: number, y1: number): Stroke {
  return { points: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], closed: true };
}

const line = (...points: Point[]): Stroke => ({ points });

/** Outline of a slab seen from above. */
export function outline(steps = 5): Point[] {
  const c = 0.5 - SLAB_RADIUS;
  const q = Math.PI / 2;
  return [
    ...arc(c, c, SLAB_RADIUS, 0, q, steps),
    ...arc(-c, c, SLAB_RADIUS, q, 2 * q, steps),
    ...arc(-c, -c, SLAB_RADIUS, 2 * q, 3 * q, steps),
    ...arc(c, -c, SLAB_RADIUS, 3 * q, 4 * q, steps),
  ];
}

/** What identifies each layer: window, branching path, table, discs, arrow. */
export const reliefs: readonly (readonly Stroke[])[] = [
  [
    rect(-0.34, -0.3, 0.34, 0.3),
    line([-0.34, -0.17], [0.34, -0.17]),
    circle(-0.28, -0.235, 0.018, 10),
    circle(-0.215, -0.235, 0.018, 10),
    circle(-0.15, -0.235, 0.018, 10),
    line([-0.24, -0.06], [0.1, -0.06]),
    line([-0.24, 0.03], [0.22, 0.03]),
    rect(-0.24, 0.12, -0.04, 0.21),
  ],
  [
    circle(-0.31, 0, 0.045, 16),
    line([-0.265, 0], [-0.08, 0]),
    line([-0.08, 0], [0.06, -0.24], [0.25, -0.24]),
    line([-0.08, 0], [0.25, 0]),
    line([-0.08, 0], [0.06, 0.24], [0.25, 0.24]),
    circle(0.295, -0.24, 0.045, 16),
    rect(0.25, -0.045, 0.34, 0.045),
    circle(0.295, 0.24, 0.045, 16),
  ],
  [
    rect(-0.34, -0.28, 0.34, 0.28),
    line([-0.34, -0.14], [0.34, -0.14]),
    line([-0.34, 0], [0.34, 0]),
    line([-0.34, 0.14], [0.34, 0.14]),
    line([-0.12, -0.28], [-0.12, 0.28]),
    circle(-0.27, -0.07, 0.025, 12),
    line([-0.245, -0.07], [-0.17, -0.07]),
    circle(-0.27, 0.07, 0.025, 12),
    line([-0.245, 0.07], [-0.17, 0.07]),
    circle(-0.27, 0.21, 0.025, 12),
    line([-0.245, 0.21], [-0.17, 0.21]),
  ],
  [circle(0, 0, 0.3, 36, 0), circle(0, 0, 0.3, 36, 1), circle(0, 0, 0.3, 36, 2), circle(0, 0, 0.1, 20, 2)],
  [
    {
      points: [
        [0.28, 0.2],
        [-0.02, 0.2],
        ...arc(-0.02, 0.02, 0.18, Math.PI / 2, (3 * Math.PI) / 2, 14),
        [0.24, -0.16],
      ],
    },
    line([0.13, -0.27], [0.25, -0.16], [0.13, -0.05]),
  ],
];
