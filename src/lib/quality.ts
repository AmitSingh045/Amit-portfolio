/** How much the scene draws. Picked once at the start, lowered if it is slow. */
export type Tier = "high" | "medium" | "low";

export interface Quality {
  pixelRatio: number;
  antialias: boolean;
  /** Steps of the thread solver per second. */
  steps: number;
  spokes: number;
  rings: number;
  strays: number;
  loose: number;
  dew: number;
  packets: number;
  rain: number;
  /** Buildings across the city. */
  buildings: number;
  /** Screenshots at full size, or their small copies. */
  largeShots: boolean;
  /** Size of the city picture the universes print, per CSS pixel. */
  print: number;
  /** Draws that picture every so many frames. */
  printEvery: number;
}

export const qualities: Record<Tier, Quality> = {
  high: { pixelRatio: 1.75, antialias: true, steps: 120, spokes: 19, rings: 13, strays: 12, loose: 7, dew: 80, packets: 6, rain: 620, buildings: 30, largeShots: true, print: 1, printEvery: 1 },
  medium: { pixelRatio: 1.25, antialias: true, steps: 120, spokes: 19, rings: 13, strays: 8, loose: 5, dew: 45, packets: 5, rain: 320, buildings: 24, largeShots: true, print: 0.75, printEvery: 1 },
  low: { pixelRatio: 1, antialias: false, steps: 60, spokes: 15, rings: 11, strays: 5, loose: 3, dew: 22, packets: 3, rain: 140, buildings: 24, largeShots: false, print: 0.75, printEvery: 2 },
};

export const lowerTier: Record<Tier, Tier | null> = { high: "medium", medium: "low", low: null };

export function pickTier(): Tier {
  const { hardwareConcurrency: cores = 4 } = navigator;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  // Asked to be careful with data: the small pictures are enough.
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return "low";
  if (window.matchMedia("(pointer: coarse), (max-width: 767px)").matches) return "low";
  return cores <= 4 || memory <= 4 ? "medium" : "high";
}

export function hasWebGL(): boolean {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return context !== null;
  } catch {
    return false;
  }
}
