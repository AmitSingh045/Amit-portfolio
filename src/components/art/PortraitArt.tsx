import { createWeb, ringPath, spokePath } from "@/lib/web";
import styles from "./Art.module.scss";

/** Initials printed in ink dots in front of a web. Stands in for a photo. */
export default function PortraitArt({ initials }: { initials: string }) {
  const web = createWeb({ seed: 8, spokes: 13, rings: 8, hub: 0.07, wear: 0.4 });

  return (
    <svg viewBox="0 0 400 500" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="ink" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
          <circle className={styles.knot} cx="3.5" cy="3.5" r="2.9" />
        </pattern>
        <clipPath id="plate">
          <path d="M0 0H400V500H0Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#plate)">
        <path className={styles.hole} d="M0 0H400V500H0Z" />
        <g transform="translate(296 100)">
          <path className={styles.fine} d={spokePath(web, 470)} />
          {web.nodes.map((ring, i) => (
            <path key={i} className={styles.fine} d={ringPath(ring, 470)} />
          ))}
        </g>
        <text className={styles.initials} x="26" y="462" textLength="348" lengthAdjust="spacingAndGlyphs" fill="url(#ink)">
          {initials}
        </text>
      </g>
    </svg>
  );
}
