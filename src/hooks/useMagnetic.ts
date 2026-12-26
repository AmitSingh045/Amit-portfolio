import type { RefObject } from "react";
import { FINE_POINTER, gsap, useGSAP } from "@/lib/gsap";

/** A soft pull towards the pointer. Used on the two main buttons only. */
export function useMagnetic(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !enabled) return;
      const mm = gsap.matchMedia();
      mm.add(FINE_POINTER, () => {
        const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
        const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
        const move = (event: PointerEvent) => {
          const box = el.getBoundingClientRect();
          const currentX = Number(gsap.getProperty(el, "x"));
          const currentY = Number(gsap.getProperty(el, "y"));
          x((event.clientX - (box.left - currentX + box.width / 2)) * 0.2);
          y((event.clientY - (box.top - currentY + box.height / 2)) * 0.2);
        };
        const leave = () => {
          x(0);
          y(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { dependencies: [enabled], scope: ref }
  );
}
