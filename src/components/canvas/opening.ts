import { MathUtils } from "three";
import { stage } from "@/lib/stage";
import { shared } from "./uniforms";

/**
 * The opening: a blue point drops on a thread, stops, and sends out one ring
 * that finds the web and the city. Two seconds, once per session. The words
 * stay in the page the whole time, and any key, tap or scroll ends it.
 */
export const opening = {
  /** 1 while the scene is dark. Read by the curtain. */
  closed: { value: 0 },
  lit: { value: 0 },
  running: false,
  time: 0,
};

const PULSE_AT = 0.85;
const RING = 0.95;
const END = 2.15;
const SEEN = "opening-seen";

export function openingWanted(): boolean {
  return document.documentElement.dataset.opening === "wait" && window.scrollY < 40;
}

/** Starts it, and returns the way to clean up. */
export function startOpening(): () => void {
  const stop = new AbortController();
  Object.assign(opening, { running: true, time: 0 });
  opening.closed.value = 1;
  opening.lit.value = 0;
  stage.awake = false;
  try {
    sessionStorage.setItem(SEEN, "yes");
  } catch {
    // Without storage it simply plays again next time.
  }
  const skip = () => {
    stage.hurry = true;
    opening.time = Math.max(opening.time, END - 0.25);
  };
  for (const type of ["wheel", "keydown", "pointerdown", "touchstart"]) {
    window.addEventListener(type, skip, { passive: true, signal: stop.signal });
  }
  return () => {
    stop.abort();
    finish();
  };
}

function finish() {
  opening.running = false;
  opening.closed.value = 0;
  shared.uPulse.value.w = 0;
  stage.awake = true;
}

/** Moves it on. x and y are the spider's place, from the bottom left. */
export function playOpening(delta: number, x: number, y: number) {
  opening.time += Math.min(delta, 0.05);
  const { time } = opening;
  const { width, height } = stage.view;
  const spread = MathUtils.clamp((time - PULSE_AT) / RING, 0, 1);
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 160;
  shared.uPulse.value.set(x, y, spread * (0.35 + 0.65 * spread) * reach, spread > 0 ? (1 - spread) ** 0.6 : 0);
  opening.lit.value = 0.55 * MathUtils.smoothstep(time, PULSE_AT, PULSE_AT + 0.2);
  opening.closed.value = 1 - MathUtils.smoothstep(time, PULSE_AT + 0.55, END);
  if (time > PULSE_AT + 0.35) stage.awake = true;
  if (time >= END) finish();
}
