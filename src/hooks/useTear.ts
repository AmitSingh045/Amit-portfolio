import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { ProjectSlug } from "@/data/projects";
import { billboard, enter, universe } from "@/lib/universe";

/** The tear needs this long to cover the screen, in ms. */
const COVER = 620;
/** The words of a universe fade out in this time before the city returns. */
const FADE = 180;

/**
 * Page changes that go through paper. Without the scene, or with reduced
 * motion, they are ordinary page changes.
 */
export function useTear() {
  const router = useRouter();

  const go = useCallback(
    (delay: number, change: () => void) => {
      const { dataset } = document.documentElement;
      if ("tearing" in dataset) return;
      if (dataset.canvas !== "ready") {
        change();
        return;
      }
      // Taken away by the next page, or here if that page never comes.
      dataset.tearing = "";
      window.setTimeout(change, delay);
      window.setTimeout(() => delete dataset.tearing, delay + 4000);
    },
    []
  );

  const into = useCallback(
    (slug: ProjectSlug) => {
      const href = `/projects/${slug}`;
      router.prefetch(href);
      go(COVER, () => router.push(href));
      if ("tearing" in document.documentElement.dataset) {
        universe.from = billboard(slug);
        enter(slug);
      }
    },
    [go, router]
  );

  const back = useCallback(
    (slug: ProjectSlug) => {
      universe.returnTo = slug;
      go(FADE, () => router.push("/", { scroll: false }));
    },
    [go, router]
  );

  return { into, back };
}

/** Clicks that should open a new tab or window are left to the browser. */
export const plainClick = (event: React.MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
