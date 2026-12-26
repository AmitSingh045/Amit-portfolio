import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Keep in sync with the `pinned` mixin in styles/_mixins.scss. */
export const PINNED_QUERY = `(min-width: 1024px) and (min-height: 640px) and ${MOTION_OK}`;
export const FINE_POINTER = `(hover: hover) and (pointer: fine) and ${MOTION_OK}`;

/** Closest GSAP match for cubic-bezier(0.22, 1, 0.36, 1). */
export const EASE = "quint.out";

export { gsap, ScrollTrigger, useGSAP };
