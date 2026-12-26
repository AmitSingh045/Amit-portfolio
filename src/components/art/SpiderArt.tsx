import styles from "./Art.module.scss";

const LEGS = ["M7 -4L17 -15L25 -9", "M8 -1L20 -6L29 3", "M8 2L20 5L27 15", "M6 5L14 14L18 26"];

/** The spider sitting still: a lens, eight thin legs and one blue light. */
export default function SpiderArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-32 -32 64 64" aria-hidden="true" focusable="false">
      {[1, -1].map((side) =>
        LEGS.map((leg) => <path key={`${side}${leg}`} className={styles.leg} d={leg} transform={`scale(${side} 1)`} />)
      )}
      <ellipse className={styles.shell} cx="0" cy="12" rx="6" ry="8.5" />
      <circle className={styles.shell} r="8.5" />
      <circle className={styles.lens} r="5" />
      <circle className={styles.glint} cx="-1.8" cy="-2" r="1.3" />
    </svg>
  );
}
