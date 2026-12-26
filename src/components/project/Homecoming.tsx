"use client";

import { useLayoutEffect } from "react";
import { stage } from "@/lib/stage";
import { universe } from "@/lib/universe";

/** Back from a universe, the city opens at the billboard the visitor left. */
export default function Homecoming() {
  useLayoutEffect(() => {
    delete document.documentElement.dataset.tearing;
    const slug = universe.returnTo;
    universe.returnTo = null;
    const stop = slug && document.querySelector<HTMLElement>(`[data-stop][data-slug="${slug}"]`);
    if (!stop) return;
    const pinned = getComputedStyle(stop.querySelector("[data-hold]")!).position === "sticky";
    const top = stop.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: pinned ? top + (stop.offsetHeight - window.innerHeight) / 2 : top - 90, behavior: "instant" });
    stage.look();
    document.getElementById("main")?.focus({ preventScroll: true });
  }, []);

  return null;
}
