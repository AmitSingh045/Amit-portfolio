import type { ProjectSlug } from "@/data/projects";
import { now } from "./stage";

/**
 * Which project's universe the visitor is in. The pages write it, the scene
 * reads it once per frame and tears its way there. Never React state.
 */
export const universe = {
  /** The universe to be in, or null for the city. */
  slug: null as ProjectSlug | null,
  /** The billboard the tear starts from. Without one, the middle of the screen. */
  from: null as DOMRect | null,
  /** Nothing of the city can be seen, so it need not be drawn. */
  covered: false,
  /** The project whose billboard is tearing. */
  board: null as ProjectSlug | null,
  /** 0 to 1 while a tear opens or closes on a billboard. */
  tear: 0,
  /** The stop to go back to when the city page opens again. */
  returnTo: null as ProjectSlug | null,
  /** Three numbers from the demo to its shader. What they mean is up to both. */
  signal: [0, 0, 0] as [number, number, number],
  /** When something was finished in the demo, for a ring across the page. */
  struck: -100,
};

export function enter(slug: ProjectSlug) {
  if (universe.slug === slug) return;
  universe.slug = slug;
  universe.signal = [0, 0, 0];
}

export function leave() {
  universe.slug = null;
}

export function signal(a: number, b = 0, c = 0) {
  universe.signal = [a, b, c];
}

export function strike() {
  universe.struck = now();
}

/** The billboard of a project, if the city page shows it. */
export function billboard(slug: ProjectSlug): DOMRect | null {
  const panel = document.querySelector(`[data-stop][data-slug="${slug}"] [data-panel]`);
  const rect = panel?.getBoundingClientRect();
  return rect && rect.bottom > 0 && rect.top < window.innerHeight ? rect : null;
}
