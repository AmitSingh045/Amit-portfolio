/**
 * What the scene knows about the visitor, written by listeners and read once
 * per frame. Never React state. Places are in CSS pixels from the top left.
 */

export interface Place {
  x: number;
  y: number;
}

/** A ring of spider sense, fixed to the page. */
export interface Pulse extends Place {
  /** When it started, on the clock of performance.now(), in seconds. */
  start: number;
}

export const stage = {
  /** Size of the canvas, which on a phone is taller than the window. */
  view: { width: 1, height: 1 },
  /** The cursor, or a finger that is down. */
  pointer: { x: 0, y: 0, active: false },
  /** The last place that was pointed at or tapped, and when. */
  interest: { x: 0, y: 0, at: -100, touch: false },
  /** Taps and clicks waiting to pluck the web. */
  plucks: [] as Place[],
  /** Finished taps and clicks, for the spider. */
  taps: [] as Place[],
  /** Rings that are still spreading, newest last. */
  pulses: [] as Pulse[],
  /** A button, link or image under the cursor. */
  hover: null as Element | null,
  scroll: 0,
  /** 0 at the top of the page, 1 at the end. */
  progress: 0,
  /** How far the hero has been scrolled away: 0 to 1. */
  hero: 0,
  /** Where the page has work for the spider: the end of a thread it is spinning. */
  post: null as Place | null,
  /** The picture that has come forward, so its panel is not drawn twice. */
  open: null as Element | null,
  /** The visitor asked the spider to rest. */
  resting: false,
  /** False while the opening plays. */
  awake: true,
  /** The visitor skipped the opening, so nothing should keep them waiting. */
  hurry: false,
  /** Reads the scroll position again, after a page change. */
  look: () => {},
};

const MAX_PULSES = 4;
const POINTABLE = "a, button, img, input, textarea, [data-point]";

export const now = () => performance.now() / 1000;

export function pulse(x: number, pageY: number) {
  stage.pulses.push({ x, y: pageY, start: now() });
  if (stage.pulses.length > MAX_PULSES) stage.pulses.shift();
}

/** Starts listening. Returns the way to stop. */
export function listenToVisitor(): () => void {
  const stop = new AbortController();
  const options = { passive: true, signal: stop.signal };
  const { pointer, interest } = stage;
  let down: Place | null = null;

  const notice = (x: number, y: number, touch: boolean) => Object.assign(interest, { x, y, at: now(), touch });
  const rest = () => {
    pointer.active = false;
    stage.hover = null;
  };

  window.addEventListener(
    "pointermove",
    ({ pointerType, clientX: x, clientY: y }) => {
      if (pointerType === "touch") return;
      Object.assign(pointer, { x, y, active: true });
      notice(x, y, false);
    },
    options
  );
  // Touch events carry on while the page scrolls, pointer events do not.
  const onTouch = ({ touches: [touch] }: TouchEvent) =>
    Object.assign(pointer, { x: touch.clientX, y: touch.clientY, active: true });
  window.addEventListener("touchstart", onTouch, options);
  window.addEventListener("touchmove", onTouch, options);
  window.addEventListener("touchend", rest, options);
  window.addEventListener("touchcancel", rest, options);

  window.addEventListener(
    "pointerdown",
    ({ button, clientX: x, clientY: y }) => {
      if (button !== 0) return;
      down = { x, y };
      stage.plucks.push(down);
    },
    options
  );
  // A press that did not turn into a scroll.
  window.addEventListener(
    "pointerup",
    ({ pointerType, clientX: x, clientY: y }) => {
      if (!down || Math.hypot(x - down.x, y - down.y) > 12) return;
      down = null;
      stage.taps.push({ x, y });
      pulse(x, y + window.scrollY);
      notice(x, y, pointerType === "touch");
    },
    options
  );
  window.addEventListener(
    "pointerover",
    ({ pointerType, target }) => {
      if (pointerType !== "touch") stage.hover = (target as Element).closest?.(POINTABLE) ?? null;
    },
    options
  );
  document.documentElement.addEventListener("pointerleave", rest, options);

  const onScroll = () => {
    const hero = document.getElementById("top")?.offsetHeight;
    const end = document.documentElement.scrollHeight - window.innerHeight;
    stage.scroll = window.scrollY;
    // Pages without a hero never show it.
    stage.hero = hero ? Math.min(1, Math.max(0, window.scrollY / hero)) : 1;
    stage.progress = end > 0 ? Math.min(1, Math.max(0, window.scrollY / end)) : 0;
  };
  onScroll();
  stage.look = onScroll;
  window.addEventListener("scroll", onScroll, options);
  window.addEventListener("resize", onScroll, options);

  return () => {
    stop.abort();
    stage.look = () => {};
    rest();
    stage.plucks.length = stage.taps.length = stage.pulses.length = 0;
  };
}
