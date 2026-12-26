/**
 * What the scene knows about the visitor, written by listeners and read once
 * per frame. Never React state.
 */
export const stage = {
  /** Pointer in normalised device coordinates, y up. */
  pointer: { x: 0, y: 0, active: false },
  /** Taps and clicks waiting to pluck the web. */
  plucks: [] as { x: number; y: number }[],
  /** How far the hero has been scrolled away: 0 to 1. */
  hero: 0,
};

const place = (x: number, y: number) => ({
  x: (x / window.innerWidth) * 2 - 1,
  y: 1 - (y / window.innerHeight) * 2,
});

/** Starts listening. Returns the way to stop. */
export function listenToVisitor(): () => void {
  const { pointer } = stage;
  const move = (x: number, y: number) => Object.assign(pointer, place(x, y), { active: true });
  const rest = () => {
    pointer.active = false;
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "touch") move(event.clientX, event.clientY);
  };
  // Touch events carry on while the page scrolls, pointer events do not.
  const onTouch = (event: TouchEvent) => move(event.touches[0].clientX, event.touches[0].clientY);
  const onDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    stage.plucks.push(place(event.clientX, event.clientY));
  };
  const onScroll = () => {
    const height = document.getElementById("top")?.offsetHeight ?? window.innerHeight;
    stage.hero = Math.min(1, Math.max(0, window.scrollY / height));
  };

  onScroll();
  const passive = { passive: true };
  window.addEventListener("pointermove", onMove, passive);
  window.addEventListener("pointerdown", onDown, passive);
  window.addEventListener("touchstart", onTouch, passive);
  window.addEventListener("touchmove", onTouch, passive);
  window.addEventListener("touchend", rest, passive);
  window.addEventListener("touchcancel", rest, passive);
  document.documentElement.addEventListener("pointerleave", rest);
  window.addEventListener("scroll", onScroll, passive);
  window.addEventListener("resize", onScroll, passive);

  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("touchstart", onTouch);
    window.removeEventListener("touchmove", onTouch);
    window.removeEventListener("touchend", rest);
    window.removeEventListener("touchcancel", rest);
    document.documentElement.removeEventListener("pointerleave", rest);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    rest();
    stage.plucks.length = 0;
  };
}
