import { random } from "@/lib/web";
import styles from "./Art.module.scss";

const WIDTH = 1600;
const HEIGHT = 360;

function layer(seed: number, minHeight: number, maxHeight: number, lights: number) {
  const next = random(seed);
  let x = -20;
  let shape = `M-20 ${HEIGHT}`;
  let windows = "";
  while (x < WIDTH + 20) {
    const width = 34 + Math.round(next() * 58);
    const height = Math.round(minHeight + Math.pow(next(), 1.6) * (maxHeight - minHeight));
    const top = HEIGHT - height;
    shape += `V${top}`;
    // Some roofs step up to a mast.
    if (next() > 0.72) {
      const mid = Math.round(width / 2);
      shape += `h${mid - 8}v-14h7v-26h2v26h7v14`;
    }
    shape += `H${x + width}`;
    for (let wy = top + 14; wy < HEIGHT - 8; wy += 13) {
      for (let wx = x + 9; wx < x + width - 8; wx += 11) {
        if (next() < lights) windows += `M${wx} ${wy}h3`;
      }
    }
    x += width;
  }
  return { shape: `${shape}V${HEIGHT}Z`, windows };
}

/** Night city, two layers deep, with a few windows still lit. */
export default function Skyline({ className }: { className?: string }) {
  const far = layer(11, 90, 300, 0.05);
  const near = layer(29, 30, 190, 0.09);

  return (
    <svg
      className={className}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <path className={styles.cityFar} d={far.shape} />
      <path className={styles.windowsFar} d={far.windows} />
      <path className={styles.cityNear} d={near.shape} />
      <path className={styles.windowsNear} d={near.windows} />
    </svg>
  );
}
