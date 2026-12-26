/**
 * The moving threads of the skill web, handed from the page to the scene.
 * The page works them out, the scene draws them. At rest neither does
 * anything, and the drawing in the page takes over.
 */

/** Numbers per segment: from x, y, to x, y, opacity, and how blue it is. */
export const STRIDE = 6;
export const MOST = 1600;

export const skillThreads = {
  /** The box the threads belong to. Null while the web is at rest. */
  stage: null as HTMLElement | null,
  /** Places are parts of the box, from -0.5 to 0.5, y down. */
  data: new Float32Array(MOST * STRIDE),
  count: 0,
  /** Goes up with every change. */
  version: 0,
};

export function addSegment(ax: number, ay: number, bx: number, by: number, opacity: number, blue: number) {
  const { data, count } = skillThreads;
  if (count >= MOST) return;
  const i = count * STRIDE;
  data[i] = ax;
  data[i + 1] = ay;
  data[i + 2] = bx;
  data[i + 3] = by;
  data[i + 4] = opacity;
  data[i + 5] = blue;
  skillThreads.count++;
}
