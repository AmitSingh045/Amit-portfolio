/**
 * Shared, mutable values between GSAP (which writes) and the canvas (which
 * reads and smooths). Never React state: these change every frame.
 */
export const scrollStore = {
  /** 0 to 1 over the whole page. */
  page: 0,
  /** 0 to 1 as the stack moves from the hero to the journey. */
  travel: 0,
  /** Which slab the request is on, 0 to 4. */
  drop: 0,
  /** 0 to 1 as the response returns from the bottom slab to the top. */
  rise: 0,
  /** 0 is the request (orange), 1 is the response (mint). */
  phase: 0,
  /** Pointer, -1 to 1 from the centre of the window. */
  pointer: { x: 0, y: 0 },
  /** Slabs lit from the skills list. */
  lit: [] as readonly number[],
};
