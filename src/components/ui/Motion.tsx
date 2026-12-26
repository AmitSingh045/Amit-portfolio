"use client";

import Lenis from "lenis";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToTarget, setLenis } from "@/lib/scroll";

/**
 * Page-wide motion: one Lenis instance on gsap.ticker, in-page links and the
 * data-speed parallax. None of it runs with reduced motion, where the browser
 * scrolls on its own.
 */
export default function Motion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      const lenis = new Lenis({ lerp: 0.11 });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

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

      // The feel of Locomotive's data-speed: below 1 lags, above 1 leads.
      gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
        const distance = (1 - Number(el.dataset.speed)) * window.innerHeight * 0.5;
        gsap.fromTo(
          el,
          { y: -distance },
          {
            y: distance,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          }
        );
      });

      return () => {
        document.removeEventListener("click", onClick);
        gsap.ticker.remove(raf);
        lenis.destroy();
        setLenis(null);
      };
    });

    // Late fonts move everything below them.
    let live = true;
    document.fonts.ready.then(() => live && ScrollTrigger.refresh());
    return () => {
      live = false;
    };
  });

  return null;
}
