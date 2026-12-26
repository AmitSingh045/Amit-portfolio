import { Vector3 } from "three";
import { clamp, damp, lerp, smoothstep } from "three/src/math/MathUtils.js";

/**
 * The flight through the city, worked out from the scroll position alone, so
 * it runs the same way forwards and backwards. The page decides where things
 * are: each billboard is placed so that, from the camera's stop, it lies
 * exactly over the box its HTML version holds.
 */

export const GROUND = -44;
/** From the camera to the billboard it has stopped at. */
export const DISTANCE = 20;
/** Vertical field of view of 45 degrees, as a height at distance 1. */
const LENS = 2 * Math.tan(Math.PI / 8);
/** Between one billboard and the next. */
const STREET = 70;
const HEIGHT = -11;
/** How far apart the tower and its billboard stand. */
const BRACKET = 2.2;
const TOWER_DEPTH = 10;
/** The arc of the swing: the steeper, the longer it floats at the top. */
const ARC = 0.98;
const DIP = 26;
/** It never comes closer to the street than this. */
const CLEARANCE = 7;
/** Degrees the view opens at full speed. */
export const FIELD = 45;
const RUSH = 17;

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Spot {
  element: HTMLElement;
  /** In CSS pixels, from the top left of the part that holds still. */
  rect: Rect;
  /** Middle of the upper edge, in the city. */
  top: Vector3;
  width: number;
  height: number;
  turn: number;
  /** Size of a CSS pixel at its distance. */
  unit: number;
}

export interface Tower {
  x: number;
  z: number;
  width: number;
  depth: number;
  top: number;
}

export interface Stop {
  slug: string;
  words: HTMLElement | null;
  /** Scroll positions between which the camera waits here. */
  enter: number;
  leave: number;
  /** Page position of the article, and its height. */
  start: number;
  length: number;
  pinned: boolean;
  /** -1 with the billboard on the left, 1 on the right, 0 in the middle. */
  side: number;
  spots: Spot[];
  tower: Tower;
}

interface Pose {
  at: Vector3;
  yaw: number;
}

export const route = {
  /** The city is on the screen. */
  active: false,
  fade: 0,
  stops: [] as Stop[],
  /** Goes up whenever the page has been measured again. */
  version: 0,
  /** The stop the camera is at or closest to. */
  current: 0,
  /** Projects whose pictures are needed: this one and the next. */
  first: 0,
  last: -1,
  /** 0 to 1 through a swing, or 1 while waiting. */
  swing: 1,
  /** 0 to 1 through the wait at a stop. */
  hold: 0,
  camera: new Vector3(),
  field: FIELD,
  pitch: 0,
  yaw: 0,
  roll: 0,
  /** Movement of the camera in units per second, smoothed. */
  velocity: new Vector3(),
  /** The thread it swings on: its far end, how far it got, how tight it is. */
  anchor: new Vector3(),
  reach: 0,
  tension: 0,
};

let section: HTMLElement | null = null;
let begin = 0;
let finish = 0;
let stale = true;
let windowHeight = 1;

const poses: [Pose, Pose] = [
  { at: new Vector3(), yaw: 0 },
  { at: new Vector3(), yaw: 0 },
];
const before = new Vector3();
const UP = new Vector3(0, 1, 0);

/** The page has changed, so its layout has to be read again. */
export function pageChanged() {
  stale = true;
}

/** Watches the layout. Returns the way to stop. */
export function followRoute(): () => void {
  stale = true;
  const mark = pageChanged;
  const observer = new ResizeObserver(mark);
  observer.observe(document.body);
  window.addEventListener("resize", mark);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", mark);
    section = null;
    Object.assign(route, { active: false, stops: [], first: 0, last: -1 });
  };
}

const stopYaw = (side: number) => -side * 0.05;

function measure(view: { width: number; height: number }) {
  stale = false;
  if (!section?.isConnected) section = document.querySelector<HTMLElement>("[data-route]");
  if (!section) {
    Object.assign(route, { stops: [], first: 0, last: -1, current: 0 });
    return;
  }
  windowHeight = window.innerHeight;
  const scroll = window.scrollY;
  const area = section.getBoundingClientRect();
  begin = area.top + scroll - windowHeight * 0.9;
  finish = area.bottom + scroll;

  route.stops = Array.from(section.querySelectorAll<HTMLElement>("[data-stop]"), (article, index) => {
    const hold = article.querySelector<HTMLElement>("[data-hold]")!;
    const panels = Array.from(article.querySelectorAll<HTMLElement>("[data-panel]"));
    const pinned = getComputedStyle(hold).position === "sticky";
    const outer = article.getBoundingClientRect();
    const start = outer.top + scroll;
    // Whatever moves the panels must not be measured with them.
    const moved = panels.map((panel) => panel.style.transform);
    panels.forEach((panel) => (panel.style.transform = ""));
    const origin = (pinned ? hold : article).getBoundingClientRect();
    const rects = panels.map((panel) => {
      const { left, top, width, height } = panel.getBoundingClientRect();
      return { left, top: top - origin.top, width, height };
    });
    panels.forEach((panel, i) => (panel.style.transform = moved[i]));

    const enter = pinned ? start : start + rects[0].top - windowHeight * 0.2;
    const leave = Math.max(enter, pinned ? start + outer.height - windowHeight : start + outer.height - windowHeight * 0.75);
    const middle = rects[0].left + rects[0].width / 2 - view.width / 2;
    const side = Math.abs(middle) < view.width * 0.05 ? 0 : Math.sign(middle);
    const yaw = stopYaw(side);
    const camera = stopPlace(index, side);
    const offset = pinned ? 0 : enter - start;

    const spots = rects.map<Spot>((rect, i) => {
      // The small ones hang closer. On a phone everything lies almost flat.
      const distance = i === 0 ? DISTANCE : DISTANCE - (pinned ? 3 + i * 1.3 : 0.5);
      const unit = (LENS * distance) / view.height;
      const top = new Vector3(
        (rect.left + rect.width / 2 - view.width / 2) * unit,
        (view.height / 2 - rect.top + offset) * unit,
        -distance
      );
      top.applyAxisAngle(UP, yaw).add(camera);
      return {
        element: panels[i],
        rect,
        top,
        width: rect.width * unit,
        height: rect.height * unit,
        turn: yaw - side * (i === 0 ? 0.09 : 0.03),
        unit,
      };
    });

    const [board] = spots;
    const highest = Math.max(...spots.map((spot) => spot.top.y));
    return {
      slug: article.dataset.slug ?? "",
      words: article.querySelector<HTMLElement>("[data-words]"),
      enter,
      leave,
      start,
      length: outer.height,
      pinned,
      side,
      spots,
      tower: {
        x: board.top.x,
        z: board.top.z - BRACKET - TOWER_DEPTH / 2,
        width: board.width * 1.1,
        depth: TOWER_DEPTH,
        top: highest + 3,
      },
    };
  });
  route.version++;
}

function stopPlace(index: number, side: number): Vector3 {
  return new Vector3(side * -1.5, HEIGHT, DISTANCE - index * STREET);
}

/** Where the camera is for a stop, while the page scrolls past it. */
function poseAt(index: number, scroll: number, pose: Pose) {
  const { stops } = route;
  if (index < 0) {
    // High over the street, before the first jump.
    pose.at.set(0, HEIGHT + 9, DISTANCE + STREET * 1.1);
    pose.yaw = 0;
    return;
  }
  if (index >= stops.length) {
    // Up and out, over the roofs.
    pose.at.set(0, HEIGHT + 30, DISTANCE - stops.length * STREET);
    pose.yaw = 0;
    return;
  }
  const { side, enter, leave, pinned } = stops[index];
  pose.at.copy(stopPlace(index, side));
  pose.yaw = stopYaw(side);
  if (pinned) {
    // Drifts in from the billboard towards the screens around it.
    const along = smoothstep(scroll, enter, leave) - 0.5;
    pose.at.x += along * side * 1.6;
    pose.at.z -= along * 2.6;
    pose.yaw -= along * side * 0.05;
    return;
  }
  // The city moves with the page, and lets go of it softly at both ends.
  const slack = windowHeight * 0.22;
  const soft = (over: number) => slack * (1 - Math.exp(-over / slack));
  const held =
    clamp(scroll, enter, leave) + (scroll > leave ? soft(scroll - leave) : scroll < enter ? -soft(enter - scroll) : 0);
  pose.at.y -= (held - enter) * ((LENS * DISTANCE) / viewHeight);
}

let viewHeight = 1;

/** Moves everything in `route` to this scroll position. */
export function travel(scroll: number, view: { width: number; height: number }, delta: number) {
  viewHeight = view.height;
  if (stale) measure(view);
  const { stops } = route;
  const wasActive = route.active;
  route.active = stops.length > 0 && scroll > begin && scroll < finish;
  if (!route.active) {
    // Close by, the first or last pictures are fetched already.
    const near = scroll > begin - windowHeight * 2 && scroll < finish + windowHeight * 0.5;
    route.first = scroll > finish ? stops.length - 1 : 0;
    route.last = near ? route.first : route.first - 1;
    route.fade = 0;
    route.reach = 0;
    route.velocity.set(0, 0, 0);
    return;
  }

  // The stop that was left last. -1 before the first.
  let from = -1;
  while (from + 1 < stops.length && scroll >= stops[from + 1].enter) from++;
  const start = from < 0 ? begin : stops[from].leave;
  const end = from + 1 < stops.length ? stops[from + 1].enter : finish;
  const waiting = from >= 0 && scroll <= stops[from].leave;
  const t = waiting ? 0 : clamp((scroll - start) / Math.max(1, end - start), 0, 1);

  const [a, b] = poses;
  poseAt(from, scroll, a);
  before.copy(route.camera);
  if (waiting) {
    route.camera.copy(a.at);
    Object.assign(route, { yaw: a.yaw, pitch: 0, roll: 0, field: FIELD, reach: 0, tension: 0 });
  } else {
    poseAt(from + 1, scroll, b);
    // A pendulum: slow to start, fast at the bottom, floating at the top.
    const angle = -ARC * Math.cos(Math.PI * t);
    const s = 0.5 + (0.5 * Math.sin(angle)) / Math.sin(ARC);
    const low = (Math.cos(angle) - Math.cos(ARC)) / (1 - Math.cos(ARC));
    route.camera.lerpVectors(a.at, b.at, s);
    route.camera.y -= low * Math.max(0, Math.min(DIP, route.camera.y - GROUND - CLEARANCE));

    // Around the tower it has just been looking at.
    let lean = from < 0 ? 0 : -stops[from].side || 1;
    if (from >= 0) {
      const { tower } = stops[from];
      const reach = a.at.z - b.at.z;
      const front = DISTANCE / reach;
      const back = (DISTANCE + BRACKET + TOWER_DEPTH + 3) / reach;
      const clear = tower.x + lean * (tower.width / 2 + 3.4);
      const straight = lerp(a.at.x, b.at.x, front);
      const push = Math.max(0, (clear - straight) * lean) * lean;
      route.camera.x += push * smoothstep(s, 0, front * 0.94) * (1 - smoothstep(s, back, Math.min(1, back + 0.5)));
    } else {
      lean = -(stops[0].side || 1);
    }
    const bank = Math.sin(Math.PI * t);
    route.yaw = lerp(a.yaw, b.yaw, smoothstep(t, 0, 1)) - lean * bank * 0.07;
    route.roll = -lean * Math.sin(2 * Math.PI * t) * 0.075;
    // Looks down into the fall, and up out of it.
    route.field = FIELD + RUSH * Math.pow(bank, 2.5);
    route.pitch = -0.2 * Math.sin(2 * Math.PI * t) - 0.09 * Math.pow(bank, 3);

    const next = stops[from + 1];
    if (next) {
      const { tower } = next;
      route.anchor.set(tower.x - (next.side || 1) * tower.width * 0.5, tower.top, tower.z + tower.depth / 2);
    } else {
      route.anchor.set(-9, HEIGHT + 62, b.at.z - 60);
    }
    route.reach = smoothstep(t, 0.02, 0.2);
    route.tension = smoothstep(t, 0.16, 0.3) * (1 - smoothstep(t, 0.78, 0.94));
  }

  route.swing = waiting ? 1 : t;
  route.current = clamp(t > 0.5 ? from + 1 : from, 0, stops.length - 1);
  route.hold = waiting && stops[from].leave > stops[from].enter ? smoothstep(scroll, stops[from].enter, stops[from].leave) : 0;
  route.first = Math.max(0, from);
  route.last = Math.min(stops.length - 1, from + 1);
  route.fade =
    smoothstep(scroll, begin, begin + windowHeight * 0.55) *
    (1 - smoothstep(scroll, finish - windowHeight * 1.05, finish - windowHeight * 0.4));

  // A jump by link or keyboard is not a movement.
  before.subVectors(route.camera, before).divideScalar(Math.max(delta, 1 / 240));
  if (!wasActive || before.length() > 400) before.set(0, 0, 0);
  route.velocity.set(
    damp(route.velocity.x, before.x, 8, delta),
    damp(route.velocity.y, before.y, 8, delta),
    damp(route.velocity.z, before.z, 8, delta)
  );
}

/** How visible the words of a stop are. They leave the view free for the swing. */
export function wordsShown(index: number): number {
  if (!route.active || route.swing === 1) return 1;
  // In a swing `first` was left behind and `last` lies ahead.
  if (index === route.last) return smoothstep(route.swing, 0.64, 0.86);
  return index === route.first ? 1 - smoothstep(route.swing, 0.08, 0.28) : 1;
}

/** Where the top left of a spot's HTML box is in the window right now. */
export function pagePlace(stop: Stop, spot: Spot, scroll: number): { x: number; y: number } {
  const y = stop.pinned
    ? scroll < stop.enter
      ? stop.start - scroll
      : Math.min(0, stop.leave - scroll)
    : stop.start - scroll;
  return { x: spot.rect.left, y: y + spot.rect.top };
}
