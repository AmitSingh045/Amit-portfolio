import { fitScale } from "@/lib/stackGeometry";
import { scrollStore } from "@/lib/scrollStore";

/**
 * The page decides where the stack goes. Elements marked data-stack-anchor
 * reserve the space, and the stack is drawn over whichever one is in view.
 */
export type Place = "lead" | "skills" | "footer";

export interface Pose {
  x: number;
  y: number;
  scale: number;
  open: number;
  active: number;
  phase: number;
  light: number;
}

const SKILLS_OPEN = 0.6;

const box = (name: string) => {
  const el = document.querySelector(`[data-stack-anchor="${name}"]`);
  const rect = el?.getBoundingClientRect();
  return rect && rect.width > 0 ? rect : null;
};

const centre = (rect: DOMRect) => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function poseFor(place: Place): Pose | null {
  const { drop, rise, phase, travel } = scrollStore;

  if (place === "lead") {
    const hero = box("hero");
    if (!hero) return null;
    const start = { ...centre(hero), scale: fitScale(hero.width, hero.height, 0) };
    const journey = box("journey");
    if (!journey) return { ...start, open: 0, active: 0, phase: 0, light: 1 };
    const end = { ...centre(journey), scale: fitScale(journey.width, journey.height, 1) };
    const t = travel * travel * (3 - 2 * travel);
    return {
      x: mix(start.x, end.x, t),
      y: mix(start.y, end.y, t),
      scale: mix(start.scale, end.scale, t),
      open: t,
      active: drop * (1 - rise),
      phase,
      light: 1,
    };
  }

  const rect = box(place);
  if (!rect) return null;
  const open = place === "skills" ? SKILLS_OPEN : 0;
  return {
    ...centre(rect),
    scale: fitScale(rect.width, rect.height, open),
    open,
    active: place === "skills" ? 0 : 2,
    phase: 1,
    light: place === "skills" ? 0 : 1,
  };
}

export function inView(pose: Pose | null, height: number): pose is Pose {
  if (!pose) return false;
  const reach = pose.scale * 1.15;
  return pose.y + reach > 0 && pose.y - reach < height;
}

export function gradientBox(): DOMRect | null {
  const rect = document.querySelector("[data-gradient-anchor]")?.getBoundingClientRect();
  return rect && rect.bottom > 0 && rect.top < window.innerHeight ? rect : null;
}

/** Anything to draw? If not, the render loop rests. */
export function hasWork(): boolean {
  const height = window.innerHeight;
  return Boolean(gradientBox()) || (["lead", "skills", "footer"] as const).some((place) => inView(poseFor(place), height));
}
