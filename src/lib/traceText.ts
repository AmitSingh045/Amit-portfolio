/**
 * Finds the outlines of a piece of text as it is laid out on the page, so
 * threads can be drawn exactly where its letters are.
 */

export interface Outline {
  /** x, y pairs in page pixels, evenly spaced. The loop is closed. */
  points: Float32Array;
}

const SPACING = 3;
const PAD = 4;

/** Marching squares over the alpha of the drawn letter. */
function trace(alpha: (x: number, y: number) => number, width: number, height: number): number[][] {
  const key = (x: number, y: number, side: number) => (y * width + x) * 2 + side;
  const at = (a: number, b: number) => (128 - a) / (b - a);
  const next = new Map<number, { to: number; x: number; y: number }>();

  for (let y = 0; y < height - 1; y++) {
    for (let x = 0; x < width - 1; x++) {
      const a = alpha(x, y);
      const b = alpha(x + 1, y);
      const c = alpha(x + 1, y + 1);
      const d = alpha(x, y + 1);
      const kind = (a > 127 ? 8 : 0) | (b > 127 ? 4 : 0) | (c > 127 ? 2 : 0) | (d > 127 ? 1 : 0);
      if (kind === 0 || kind === 15) continue;
      const top = { id: key(x, y, 0), x: x + at(a, b), y };
      const right = { id: key(x + 1, y, 1), x: x + 1, y: y + at(b, c) };
      const bottom = { id: key(x, y + 1, 0), x: x + at(d, c), y: y + 1 };
      const left = { id: key(x, y, 1), x, y: y + at(a, d) };
      const go = (from: typeof top, to: typeof top) => next.set(from.id, { to: to.id, x: from.x, y: from.y });
      // The letter is always on the same side of the line, so loops close.
      if (kind === 1) go(bottom, left);
      else if (kind === 2) go(right, bottom);
      else if (kind === 3) go(right, left);
      else if (kind === 4) go(top, right);
      else if (kind === 5) (go(top, left), go(bottom, right));
      else if (kind === 6) go(top, bottom);
      else if (kind === 7) go(top, left);
      else if (kind === 8) go(left, top);
      else if (kind === 9) go(bottom, top);
      else if (kind === 10) (go(left, bottom), go(right, top));
      else if (kind === 11) go(right, top);
      else if (kind === 12) go(left, right);
      else if (kind === 13) go(bottom, right);
      else go(left, bottom);
    }
  }

  const loops: number[][] = [];
  for (const start of next.keys()) {
    const loop: number[] = [];
    let id = start;
    for (let step = next.get(id); step; step = next.get(id)) {
      loop.push(step.x, step.y);
      next.delete(id);
      id = step.to;
    }
    if (loop.length > 24) loops.push(loop);
  }
  return loops;
}

function resample(loop: number[], left: number, top: number, scale: number): Float32Array {
  const count = loop.length / 2;
  const lengths = Array.from({ length: count }, (_, i) => {
    const j = (i + 1) % count;
    return Math.hypot(loop[j * 2] - loop[i * 2], loop[j * 2 + 1] - loop[i * 2 + 1]);
  });
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const parts = Math.max(8, Math.round(total / scale / SPACING));
  const points = new Float32Array(parts * 2);
  let i = 0;
  let passed = 0;
  for (let part = 0; part < parts; part++) {
    const goal = (part / parts) * total;
    while (i < count - 1 && passed + lengths[i] < goal) passed += lengths[i++];
    const t = lengths[i] ? (goal - passed) / lengths[i] : 0;
    const j = (i + 1) % count;
    points[part * 2] = left + (loop[i * 2] + (loop[j * 2] - loop[i * 2]) * t) / scale;
    points[part * 2 + 1] = top + (loop[i * 2 + 1] + (loop[j * 2 + 1] - loop[i * 2 + 1]) * t) / scale;
  }
  return points;
}

/** Canvas text knows widths only by name. */
function stretchName(percent: number): CanvasFontStretch {
  if (percent < 94) return "semi-condensed";
  return percent > 140 ? "ultra-expanded" : "normal";
}

/**
 * One line of text, fitted to a width of 1000 with its baseline at y = 0.
 * `width` is how large it is drawn to find the outlines: more is finer.
 * Null when this browser cannot draw the letters on a canvas.
 */
export function traceLine(text: string, weight: number, family: string, width: number): Outline[] | null {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context || !("fontStretch" in context)) return null;
  const set = (size: number) => {
    context.font = `${weight} ${size}px ${family}`;
    context.fontStretch = "semi-expanded";
  };
  set(100);
  const size = (100 * width) / context.measureText(text).width;
  const baseline = Math.ceil(size);
  canvas.width = width + PAD * 2;
  canvas.height = Math.ceil(size * 1.35);
  set(size);
  context.fillText(text, PAD, baseline);
  const { data, width: across, height } = context.getImageData(0, 0, canvas.width, canvas.height);
  const loops = trace((x, y) => data[(y * across + x) * 4 + 3], across, height);
  const scale = width / 1000;
  return loops.map((loop) => ({ points: resample(loop, -PAD / scale, -baseline / scale, scale) }));
}

/**
 * Letters are drawn one at a time at the place the browser gave them. Returns
 * null when this browser cannot draw the same letters on a canvas.
 */
export function traceText(element: HTMLElement): Outline[] | null {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context || !("fontStretch" in context)) return null;

  const outlines: Outline[] = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const scale = 2;

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const style = getComputedStyle(node.parentElement as Element);
    const size = parseFloat(style.fontSize);
    const text = node.textContent ?? "";
    for (let i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      canvas.width = Math.ceil((rect.width + PAD * 2 + size * 0.2) * scale);
      canvas.height = Math.ceil((rect.height + PAD * 2) * scale);
      context.scale(scale, scale);
      context.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
      context.fontStretch = stretchName(parseFloat(style.fontStretch));
      const drawn = context.measureText(text[i]);
      const spacing = parseFloat(style.letterSpacing) || 0;
      if (Math.abs(drawn.width + spacing - rect.width) > size * 0.06) return null;
      context.fillText(text[i], PAD, PAD + drawn.fontBoundingBoxAscent);
      const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
      const loops = trace((x, y) => data[(y * width + x) * 4 + 3], width, height);
      for (const loop of loops) {
        // Half a pixel, because a sample stands for the middle of its pixel.
        const left = rect.left + window.scrollX - PAD + 0.5 / scale;
        const top = rect.top + window.scrollY - PAD + 0.5 / scale;
        outlines.push({ points: resample(loop, left, top, scale) });
      }
    }
  }
  return outlines;
}
