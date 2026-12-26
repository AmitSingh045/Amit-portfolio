import type { ReactElement } from "react";
import type { ProjectSlug } from "@/data/projects";
import { random } from "@/lib/web";
import styles from "./Art.module.scss";

const W = 800;
const H = 560;

const path = (points: [number, number][]) =>
  `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

/** Banknote engraving: ruled lines that swell over a coin, and a rosette. */
function Engraving() {
  const cx = 500;
  const cy = 280;
  const lines = Array.from({ length: 58 }, (_, i) => {
    const base = -20 + i * 10.4;
    return path(
      Array.from({ length: 81 }, (_, j) => {
        const x = j * 10;
        const d = Math.hypot(x - cx, base - cy) / 235;
        const dome = d < 1 ? Math.sqrt(1 - d * d) : 0;
        return [x, base + 7 * Math.sin(x / 74 + i * 0.16) - dome * 46] as [number, number];
      })
    );
  });
  const rosette = Array.from({ length: 9 }, (_, i) => {
    const size = 60 + i * 13;
    return `${path(
      Array.from({ length: 145 }, (_, j) => {
        const a = (j / 144) * Math.PI * 2;
        const r = size * (1 + 0.16 * Math.cos(a * 12 + i * 0.7));
        return [cx + Math.cos(a) * r, cy - 40 + Math.sin(a) * r * 0.92] as [number, number];
      })
    )}Z`;
  });
  return (
    <>
      <path className={styles.fine} d={lines.join("")} />
      <circle className={styles.hole} cx={cx} cy={cy - 40} r="188" />
      <path className={styles.rosette} d={rosette.join("")} />
    </>
  );
}

/** One bundle of threads splits into three paths: do, delay, skip. */
function Split() {
  // Skip is drawn first, so the open paths lie over it.
  const ends = [398, 280, 162];
  return (
    <>
      {ends.map((end, branch) => (
        <path
          key={end}
          className={styles.branch}
          data-branch={2 - branch}
          d={Array.from({ length: 13 }, (_, i) => {
            const lane = i - 6;
            return path(
              Array.from({ length: 41 }, (_, j) => {
                const x = j * 20;
                const t = smooth((x - 190) / 420);
                const spread = 1.5 + 5.5 * Math.abs(smooth(x / 260) - smooth((x - 180) / 240)) + t * 3;
                return [x, 280 + (end - 280) * t + lane * spread] as [number, number];
              })
            );
          }).join("")}
        />
      ))}
      <circle className={styles.knot} cx="215" cy="280" r="7" />
    </>
  );
}

/** Halftone dots behind thick-inked comic panels. */
function Halftone() {
  const sizes = Array.from({ length: 9 }, () => "");
  for (let row = 0; row * 17 < H + 20; row++) {
    for (let col = 0; col * 20 < W + 20; col++) {
      const x = col * 20 + (row % 2) * 10;
      const y = row * 17;
      const shade = 1 - Math.min(1, Math.hypot(x - 640, y - 120) / 620);
      const size = Math.round(shade * 8);
      if (size > 0) sizes[size] += `M${x} ${y}h0`;
    }
  }
  return (
    <>
      {sizes.map((d, size) => d && <path key={size} className={styles.dots} strokeWidth={size * 1.9} d={d} />)}
      <g className={styles.panels}>
        <path d="M96 92L430 66L418 214L110 232Z" />
        <path d="M452 64L712 84L700 232L440 212Z" />
        <path data-fill d="M112 256L560 236L548 372L98 392Z" />
        <path d="M584 250L704 256L716 494L572 480Z" />
        <path d="M98 416L548 396L552 482L112 500Z" />
        <path data-tick d="M152 316l26 26l52-60" />
      </g>
    </>
  );
}

/** Loose ink that settles into ruled lines of text. */
function Ink() {
  const next = random(7);
  const lines = Array.from({ length: 19 }, (_, i) => {
    const target = 70 + i * 23.5;
    const start = 280 + (next() - 0.5) * 560;
    const swing = 40 + next() * 90;
    const phase = next() * 6;
    const end = i % 5 === 4 ? 560 : 690 + next() * 50;
    return path(
      Array.from({ length: 71 }, (_, j) => {
        const x = -10 + ((end + 10) * j) / 70;
        const t = smooth((x - 60) / 330);
        const loose = start + Math.sin(x / 62 + phase) * swing;
        return [x, loose + (target - loose) * t] as [number, number];
      })
    );
  });
  return (
    <>
      <path className={styles.ink} d={lines.join("")} />
      <path className={styles.inkTitle} d="M392 40H640" />
    </>
  );
}

const art: Record<ProjectSlug, () => ReactElement> = {
  "expense-tracker": Engraving,
  "decision-app": Split,
  "task-manager": Halftone,
  "django-blog": Ink,
};

/** The still for each project's universe. Used until, or instead of, WebGL. */
export default function ProjectArt({ slug, className }: { slug: ProjectSlug; className?: string }) {
  const Art = art[slug];
  return (
    <svg
      className={className}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <Art />
    </svg>
  );
}
