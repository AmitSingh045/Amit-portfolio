"use client";

import Lenis from "lenis";
import { EASE, gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToTarget, setLenis } from "@/lib/scroll";
import { scrollStore } from "@/lib/scrollStore";

/**
 * Page-wide motion: one Lenis instance on gsap.ticker, the heading reveal and
 * the data-speed parallax. None of it runs with reduced motion. Rendered last,
 * so the journey's pin exists before these triggers measure the page.
 */
export default function Motion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      const lenis = new Lenis({ lerp: 0.11 });
      setLenis(lenis);
      lenis.on("scroll", () => {
        scrollStore.page = lenis.progress || 0;
        ScrollTrigger.update();
      });
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      const onPointer = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        scrollStore.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
        scrollStore.pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      // In-page links go through Lenis. Without it the browser handles them.
      const onClick = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
        const hash = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')?.hash;
        const target = hash && document.getElementById(hash.slice(1));
        if (!target) return;
        event.preventDefault();
        window.history.pushState(null, "", hash);
        // Wait for the mobile menu to close and unlock the page.
        window.setTimeout(() => {
          if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
          target.focus({ preventScroll: true });
          scrollToTarget(target);
        });
      };
      document.addEventListener("click", onClick);

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: 120 },
          {
            yPercent: 0,
            duration: 0.85,
            ease: EASE,
            scrollTrigger: { trigger: el.parentElement, start: "top 90%", once: true },
          }
        );
      });

      // The feel of Locomotive's data-speed: below 1 lags, above 1 leads.
      gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
        const distance = (1 - Number(el.dataset.speed)) * window.innerHeight * 0.5;
        gsap.fromTo(
          el,
          { y: -distance },
          { y: distance, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } }
        );
      });

      return () => {
        document.removeEventListener("click", onClick);
        window.removeEventListener("pointermove", onPointer);
        gsap.ticker.remove(raf);
        lenis.destroy();
        setLenis(null);
      };
    });

    // Late fonts and a growing demo both move everything below them.
    let live = true;
    let timer = 0;
    let height = 0;
    document.fonts.ready.then(() => live && ScrollTrigger.refresh());
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.height);
      if (height && next !== height) {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
      }
      height = next;
    });
    const main = document.getElementById("main");
    if (main) observer.observe(main);

    return () => {
      live = false;
      window.clearTimeout(timer);
      observer.disconnect();
    };
  });

  return null;
}
