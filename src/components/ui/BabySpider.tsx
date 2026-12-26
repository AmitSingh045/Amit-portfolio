"use client";

import { useEffect, useState } from "react";
import SpiderArt from "@/components/art/SpiderArt";
import { copy } from "@/data/profile";
import styles from "./BabySpider.module.scss";

const PLACES = ["about", "skills", "contact", "footer"] as const;
type Place = (typeof PLACES)[number];
const KEY = "baby-spider";

let chosen: Place | null = null;

/** One hiding place per visit, the same one until the tab is closed. */
function hidingPlace(): Place {
  if (chosen) return chosen;
  chosen = PLACES[Math.floor(Math.random() * PLACES.length)];
  try {
    const known = PLACES.find((place) => place === sessionStorage.getItem(KEY));
    if (known) chosen = known;
    else sessionStorage.setItem(KEY, chosen);
  } catch {
    // Without storage it hides again on the next page load.
  }
  return chosen;
}

/** Hides in one of its places. Found and pressed, it waves and spins a word. */
export default function BabySpider({ place, className }: { place: Place; className?: string }) {
  const [here, setHere] = useState(false);
  const [found, setFound] = useState(false);
  useEffect(() => setHere(hidingPlace() === place), [place]);
  if (!here) return null;

  return (
    <div className={[styles.baby, className].filter(Boolean).join(" ")} data-found={found || undefined}>
      <button type="button" aria-label={copy.baby.label} onClick={() => setFound(true)}>
        <SpiderArt />
      </button>
      <svg viewBox="0 0 64 44" aria-hidden="true" focusable="false">
        {found && (
          <>
            <path pathLength={1} d="M0 34C8 34 12 26 14 14C16 4 11 2 10 10L9 36C11 24 20 18 21 27C22 33 21 37 25 36C30 35 32 28 33 23C32 31 32 37 36 36C40 35 46 34 62 36" />
            <path pathLength={1} data-dot="" d="M34 13L34.6 13.6" />
          </>
        )}
      </svg>
      <span className="visually-hidden" role="status">
        {found ? copy.baby.hello : ""}
      </span>
    </div>
  );
}
