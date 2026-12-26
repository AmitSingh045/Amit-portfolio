import { createWeb, ringPath, spokePath, type WebOptions } from "@/lib/web";
import styles from "./Art.module.scss";

interface Props extends WebOptions {
  className?: string;
  /** Blue points where a packet of light is passing a crossing. */
  packets?: number;
  reach?: number;
}

const SCALE = 500;

/** A still web. Also what the site shows when WebGL is not available. */
export default function WebArt({ className, packets = 0, reach, ...options }: Props) {
  const web = createWeb(options);
  const lit = Array.from({ length: packets }, (_, i) => {
    const ring = web.nodes[2 + ((i * 3) % (web.nodes.length - 2))];
    return ring[(i * 5 + 2) % ring.length];
  });

  return (
    <svg
      className={className}
      viewBox={`${-SCALE} ${-SCALE} ${SCALE * 2} ${SCALE * 2}`}
      aria-hidden="true"
      focusable="false"
      overflow="visible"
    >
      <path className={styles.spokes} d={spokePath(web, SCALE, reach)} />
      {web.nodes.map((ring, i) => (
        <path key={i} className={styles.ring} data-soft={i % 3 === 1 || undefined} d={ringPath(ring, SCALE)} />
      ))}
      {lit.map(([x, y], i) => (
        <g key={i} transform={`translate(${(x * SCALE).toFixed(1)} ${(y * SCALE).toFixed(1)})`}>
          <circle className={styles.packetGlow} r="9" />
          <circle className={styles.packet} r="2.6" />
        </g>
      ))}
    </svg>
  );
}
