import { useId } from "react";
import {
  extent,
  levels,
  outline,
  project,
  reliefs,
  RELIEF_HEIGHT,
  SLAB_COUNT,
  SLAB_THICKNESS,
  type Point,
} from "@/lib/stackGeometry";
import styles from "./StackFallback.module.scss";

const UNIT = 200;
const RIM = outline();

const toPath = (points: readonly Point[], closed = true) =>
  `M${points.map(([x, y]) => `${(x * UNIT).toFixed(1)} ${(y * UNIT).toFixed(1)}`).join("L")}${closed ? "Z" : ""}`;

/** Convex hull, used for the silhouette of a slab. */
function hull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Point[]) => {
    const out: Point[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [a, b] = [out[out.length - 2], out[out.length - 1]];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

interface Props {
  /** 0 is closed, 1 is fully separated. */
  open?: number;
  /** The slab the request is on, counted from the top. */
  active?: number;
  lit?: readonly number[];
  light?: "request" | "response";
  /** Draw a single slab instead of the whole stack. */
  only?: number;
  /** Hidden once the WebGL stack is drawing in the same place. */
  standIn?: boolean;
  className?: string;
}

export default function StackFallback({
  open = 0,
  active = 0,
  lit,
  light,
  only,
  standIn = false,
  className,
}: Props) {
  const id = useId();
  const single = only !== undefined;
  const heights = single ? [0] : levels(open, active);
  const size = extent(open);
  const height = single ? extent(0).height * 0.72 : size.height;
  const w = size.width * UNIT + 4;
  const h = height * UNIT + 4;
  const indices = single ? [only] : Array.from({ length: SLAB_COUNT }, (_, i) => SLAB_COUNT - 1 - i);
  const lightAt = light ? project(0, heights[single ? 0 : active] + 0.13, 0) : null;

  return (
    <svg
      className={[styles.svg, className].filter(Boolean).join(" ")}
      viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`}
      aria-hidden="true"
      focusable="false"
      data-stand-in={standIn || undefined}
    >
      <defs>
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className={styles.stopInk} />
          <stop offset="0.55" className={styles.stopDeep} />
          <stop offset="1" className={styles.stopEmber} />
        </linearGradient>
        {light && (
          <radialGradient id={`${id}-glow`}>
            <stop offset="0" stopColor={`var(--${light})`} stopOpacity="0.7" />
            <stop offset="1" stopColor={`var(--${light})`} stopOpacity="0" />
          </radialGradient>
        )}
      </defs>
      {indices.map((i) => {
        const y = heights[single ? 0 : i];
        const top = y + SLAB_THICKNESS / 2;
        const upper = RIM.map(([x, z]) => project(x, top, z));
        const lower = RIM.map(([x, z]) => project(x, top - SLAB_THICKNESS, z));
        const dim = lit !== undefined && lit.length > 0 && !lit.includes(i);
        return (
          <g key={i} className={dim ? styles.dim : undefined}>
            <path className={styles.side} d={toPath(hull([...upper, ...lower]))} />
            <path className={styles.face} d={toPath(upper)} fill={`url(#${id}-face)`} />
            {reliefs[i].map((stroke, s) => (
              <path
                key={s}
                className={styles.relief}
                d={toPath(
                  stroke.points.map(([x, z]) => project(x, top + (stroke.lift ?? 0) * RELIEF_HEIGHT * (single ? 1 : 0.3), z)),
                  stroke.closed
                )}
              />
            ))}
          </g>
        );
      })}
      {lightAt && (
        <g transform={`translate(${(lightAt[0] * UNIT).toFixed(1)} ${(lightAt[1] * UNIT).toFixed(1)})`}>
          <circle r="34" fill={`url(#${id}-glow)`} />
          <circle r="6" fill={`var(--${light})`} />
        </g>
      )}
    </svg>
  );
}
