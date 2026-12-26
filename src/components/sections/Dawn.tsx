"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import styles from "./Contact.module.scss";

/** The night lifts while the chapter comes in. First blue, then the thin red line. */
export default function Dawn({ children }: { children: ReactNode }) {
  const sky = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: sky.current, start: "top 90%", end: "bottom bottom", scrub: true },
          })
          .fromTo("[data-blue]", { opacity: 0 }, { opacity: 1, duration: 0.7 }, 0)
          .fromTo("[data-red]", { opacity: 0, scaleX: 0.2 }, { opacity: 1, scaleX: 1, duration: 0.5 }, 0.5);
      });
    },
    { scope: sky }
  );

  return (
    <div ref={sky} className={styles.dawn} aria-hidden="true">
      <div data-blue="" className={styles.blue} />
      <div data-red="" className={styles.red} />
      {children}
    </div>
  );
}
