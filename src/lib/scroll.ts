import type Lenis from "lenis";

/** The one Lenis instance, or null with reduced motion. Set by Motion.tsx. */
let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

export function scrollToTarget(target: number | HTMLElement) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.1 });
  } else if (typeof target === "number") {
    window.scrollTo(0, target);
  } else {
    target.scrollIntoView();
  }
}

export function lockScroll() {
  lenis?.stop();
  // Keeps the room of the scrollbar, so nothing on the page moves sideways.
  document.documentElement.style.scrollbarGutter = "stable";
  document.documentElement.style.overflow = "hidden";
}

export function unlockScroll() {
  document.documentElement.style.overflow = "";
  document.documentElement.style.scrollbarGutter = "";
  lenis?.start();
}
