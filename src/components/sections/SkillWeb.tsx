"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import TearLink from "@/components/project/TearLink";
import { copy } from "@/data/profile";
import { projects } from "@/data/projects";
import { crossings, focusSkill, relations, usedIn, whereUsed } from "@/data/skills";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap } from "@/lib/gsap";
import { closeSound, note, openSound } from "@/lib/notes";
import { addSegment, skillThreads } from "@/lib/skillThreads";
import { ThreadSolver, type Push } from "@/lib/threadSolver";
import styles from "./SkillWeb.module.scss";

const SPOKES = 24;
const RINGS = 7;
const HUB = 0.2;
/** Where the spokes are tied, past the last ring. */
const TIED = 1.24;
/** The drawing: the last ring has this radius. CSS stretches it to the page. */
const SCALE = 500;
/** The solver was tuned for a web of about this radius. */
const UNIT = 7;
/** Size of the last ring, in parts of the stage. The rest is for the corners. */
const WIDE = 0.44;
const TALL = 0.4;
/** Pieces of a sounding thread, when the scene draws it. */
const PIECES = 14;
/** Seconds after the last touch until the web has come to rest. */
const RING_OUT = 3.6;

type Place = readonly [number, number];

const place = (ring: number, spoke: number): Place => {
  const radius = ring >= RINGS ? TIED : HUB + ((1 - HUB) * ring) / (RINGS - 1);
  const angle = (spoke / SPOKES) * Math.PI * 2;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
};
/** Points of the solver: ring by ring, then the ends of the spokes. */
const index = (ring: number, spoke: number) => ring * SPOKES + (spoke % SPOKES);

const points = Array.from({ length: (RINGS + 1) * SPOKES }, (_, i) => place(Math.floor(i / SPOKES), i % SPOKES));

/** Everything that can be at the end of a thread. */
interface Knot {
  at: Place;
  /** Its point in the solver, or -1 for what does not move. */
  point: number;
}
const CORNERS: readonly Place[] = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];
const knots = new Map<string, Knot>([
  [focusSkill, { at: [0, 0], point: -1 }],
  ...crossings.map(({ skill, ring, spoke }) => [skill, { at: place(ring, spoke), point: index(ring, spoke) }] as const),
  ...projects.map(({ slug }, i) => {
    const [x, y] = CORNERS[i];
    return [slug, { at: [(x * 0.485) / WIDE, (y * 0.46) / TALL], point: -1 }] as const;
  }),
]);

const skills = [focusSkill, ...crossings.map(({ skill }) => skill)];
const threads = [
  ...relations.map(([a, b]) => ({ a, b, project: false })),
  ...skills.flatMap((a) => usedIn(a).map(({ slug }) => ({ a, b: slug as string, project: true }))),
];

const f = (value: number) => (value * SCALE).toFixed(1);
const at = (i: number, data?: Float32Array): Place => {
  if (!data) return points[i];
  // Towards the visitor is a little larger, which makes a ripple visible.
  const near = 1 + data[i * 4 + 2] * 0.05;
  return [(data[i * 4] / UNIT) * near, (data[i * 4 + 1] / UNIT) * near];
};

function webPath(data?: Float32Array): string {
  let path = "";
  for (let spoke = 0; spoke < SPOKES; spoke++) {
    for (let ring = 0; ring <= RINGS; ring++) {
      const [x, y] = at(index(ring, spoke), data);
      path += `${ring ? "L" : "M"}${f(x)} ${f(y)}`;
    }
  }
  return path;
}

function ringsPath(data?: Float32Array): string {
  let path = "";
  for (let ring = 0; ring < RINGS; ring++) {
    for (let spoke = 0; spoke < SPOKES; spoke++) {
      const [ax, ay] = at(index(ring, spoke), data);
      const [bx, by] = at(index(ring, spoke + 1), data);
      if (spoke === 0) path += `M${f(ax)} ${f(ay)}`;
      path += `Q${f((ax + bx) * 0.47)} ${f((ay + by) * 0.47)} ${f(bx)} ${f(by)}`;
    }
  }
  return path;
}

/** A thread between two knots, bent sideways by `bow` while it sounds. */
function threadPath([ax, ay]: Place, [bx, by]: Place, bow: number): string {
  const length = Math.hypot(bx - ax, by - ay) || 1;
  const cx = (ax + bx) / 2 - ((by - ay) / length) * bow;
  const cy = (ay + by) / 2 + ((bx - ax) / length) * bow;
  return `M${f(ax)} ${f(ay)}Q${f(cx)} ${f(cy)} ${f(bx)} ${f(by)}`;
}

/** The same drawing as segments for the scene, which draws them much faster. */
function sendThreads(data: Float32Array, ends: readonly (readonly [Place, Place])[], bows: Float32Array, active: string) {
  skillThreads.count = 0;
  const small = window.innerWidth < 768;
  const line = (ax: number, ay: number, bx: number, by: number, opacity: number, blue: number) =>
    addSegment(ax * WIDE, ay * TALL, bx * WIDE, by * TALL, opacity, blue);
  for (let i = 0; i < RINGS * SPOKES; i++) {
    const [ax, ay] = at(i, data);
    const [ox, oy] = at(i + SPOKES, data);
    line(ax, ay, ox, oy, 0.2, 0);
    // Rings sag a little towards the hub.
    const [bx, by] = at(index(Math.floor(i / SPOKES), (i % SPOKES) + 1), data);
    const pieces = small ? 2 : 4;
    let x = ax;
    let y = ay;
    for (let j = 1; j <= pieces; j++) {
      const share = j / pieces;
      const pull = 1 - 0.12 * share * (1 - share);
      const nx = (ax + (bx - ax) * share) * pull;
      const ny = (ay + (by - ay) * share) * pull;
      line(x, y, nx, ny, 0.2, 0);
      x = nx;
      y = ny;
    }
  }
  threads.forEach((thread, t) => {
    const lit = touches(thread, active);
    if (thread.project && (small || !lit)) return;
    const [[ax, ay], [bx, by]] = ends[t];
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const pieces = bows[t] === 0 ? 1 : PIECES;
    let x = ax;
    let y = ay;
    for (let i = 1; i <= pieces; i++) {
      const share = i / pieces;
      const bow = 2 * share * (1 - share) * bows[t];
      const nx = ax + (bx - ax) * share - ((by - ay) / length) * bow;
      const ny = ay + (by - ay) * share + ((bx - ax) / length) * bow;
      line(x, y, nx, ny, lit ? 1 : 0.55, lit ? 1 : 0);
      x = nx;
      y = ny;
    }
  });
  skillThreads.version++;
}

const style = ([x, y]: Place) =>
  ({ left: `${(50 + x * WIDE * 100).toFixed(2)}%`, top: `${(50 + y * TALL * 100).toFixed(2)}%` }) as CSSProperties;

const touches = (thread: { a: string; b: string }, skill: string | null) => thread.a === skill || thread.b === skill;

/**
 * The web that can be played. Picking a skill plucks its thread, lights the
 * ones it is tied to and says where it was used. The same shape moves in a
 * solver, which sleeps when nobody touches it.
 */
export default function SkillWeb() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState<string | null>(null);
  const [sound, setSound] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const play = useRef<(skill: string) => void>(() => {});
  const last = useRef({ skill: "", at: 0 });

  useEffect(() => {
    const root = stage.current;
    if (!root || reduced) return;
    const spokes = root.querySelector<SVGPathElement>("[data-spokes]")!;
    const rings = root.querySelector<SVGPathElement>("[data-rings]")!;
    const lines = Array.from(root.querySelectorAll<SVGPathElement>("[data-thread]"));
    const buttons = new Map(
      Array.from(root.querySelectorAll<HTMLElement>("[data-skill]"), (button) => [button.dataset.skill ?? "", button])
    );
    const solver = new ThreadSolver(
      points.map(([x, y], i) => ({ at: [x * UNIT, y * UNIT, 0], pinned: i >= RINGS * SPOKES, slack: false })),
      points.flatMap((_, i) => {
        const ring = Math.floor(i / SPOKES);
        if (ring >= RINGS) return [];
        return [[i, i + SPOKES] as const, [i, index(ring, (i % SPOKES) + 1)] as const];
      }),
      [0, 0, 0],
      window.innerWidth < 768 ? 1 / 60 : 1 / 120
    );
    const push: Push = { x: 0, y: 0, vx: 0, vy: 0, radius: 0.8, strength: 0 };
    const struck = new Float32Array(threads.length).fill(-100);
    let clock = 0;
    let until = 0;
    let running = false;
    let picked = "";
    const shifts = new Float32Array(crossings.length * 2);
    const bows = new Float32Array(threads.length);

    const draw = () => {
      const { data } = solver;
      const { clientWidth, clientHeight } = root;
      const where = ({ at: still, point }: Knot) => (point < 0 ? still : at(point, data));
      const ends = threads.map(({ a, b }) => [where(knots.get(a)!), where(knots.get(b)!)] as const);
      threads.forEach((_, i) => {
        const age = clock - struck[i];
        bows[i] = age < RING_OUT ? Math.sin(age * 46) * Math.exp(-age * 2.6) * 0.045 : 0;
      });
      if (document.documentElement.dataset.canvas === "ready") {
        sendThreads(data, ends, bows, picked);
        skillThreads.stage = root;
        root.dataset.playing = "";
      } else {
        spokes.setAttribute("d", webPath(data));
        rings.setAttribute("d", ringsPath(data));
        lines.forEach((line, i) => line.setAttribute("d", threadPath(...ends[i], bows[i])));
      }
      crossings.forEach(({ skill }, i) => {
        const knot = knots.get(skill)!;
        const [x, y] = where(knot);
        const button = buttons.get(skill);
        if (!button) return;
        const dx = (x - knot.at[0]) * WIDE * clientWidth;
        const dy = (y - knot.at[1]) * TALL * clientHeight;
        // Most names hardly move. Each one that does costs a restyle.
        if (Math.abs(dx - shifts[i * 2]) + Math.abs(dy - shifts[i * 2 + 1]) < 0.5) return;
        shifts[i * 2] = dx;
        shifts[i * 2 + 1] = dy;
        button.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
    };
    const step = (_: number, elapsed: number) => {
      const delta = Math.min(elapsed / 1000, 0.05);
      clock += delta;
      push.strength *= Math.exp(-delta * 7);
      solver.update(delta, push);
      draw();
      if (clock < until) return;
      rest();
    };
    // Back to the drawing in the page, which has kept its shape.
    const rest = () => {
      running = false;
      gsap.ticker.remove(step);
      skillThreads.stage = null;
      delete root.dataset.playing;
    };
    const wake = () => {
      until = clock + RING_OUT;
      if (running) return;
      running = true;
      gsap.ticker.add(step);
    };

    play.current = (skill) => {
      picked = skill;
      const [x, y] = knots.get(skill)!.at;
      const reach = Math.hypot(x, y) || 1;
      solver.pluck(x * UNIT, y * UNIT, 1.5, 16, (x / reach) * 13, (y / reach) * 13 + 5);
      threads.forEach((thread, i) => {
        if (touches(thread, skill)) struck[i] = clock;
      });
      wake();
    };

    // The cursor drags the threads it crosses.
    const onMove = ({ pointerType, clientX, clientY, movementX, movementY }: PointerEvent) => {
      if (pointerType === "touch") return;
      const { left, top, width, height } = root.getBoundingClientRect();
      push.x = (((clientX - left) / width - 0.5) / WIDE) * UNIT;
      push.y = (((clientY - top) / height - 0.5) / TALL) * UNIT;
      push.vx = gsap.utils.clamp(-14, 14, movementX * 0.9);
      push.vy = gsap.utils.clamp(-14, 14, movementY * 0.9);
      push.strength = 0.55;
      wake();
    };
    root.addEventListener("pointermove", onMove);
    return () => {
      root.removeEventListener("pointermove", onMove);
      rest();
      play.current = () => {};
    };
  }, [reduced]);

  useEffect(() => closeSound, []);

  const pick = (skill: string) => {
    // A click also moves the focus, and must not sound twice.
    const time = performance.now();
    if (last.current.skill === skill && time - last.current.at < 320) return;
    last.current = { skill, at: time };
    setActive(skill);
    play.current(skill);
    if (!sound) return;
    const step = (name: string) => skills.indexOf(name) % 15;
    note(step(skill));
    relations
      .filter(([a, b]) => a === skill || b === skill)
      .forEach(([a, b], i) => note(step(a === skill ? b : a), 0.35, 0.09 * (i + 1)));
  };

  const toggle = () => {
    if (sound) {
      closeSound();
    } else {
      openSound();
      note(5, 0.8, 0.05);
    }
    setSound(!sound);
  };

  const lit = threads.filter((thread) => touches(thread, active));
  const near = (name: string) => lit.some((thread) => touches(thread, name));

  const button = (skill: string, className: string, extra?: string) => (
    <button
      type="button"
      className={className}
      style={style(knots.get(skill)!.at)}
      data-skill={skill}
      data-state={skill === active ? "active" : near(skill) ? "near" : undefined}
      aria-pressed={skill === active}
      onClick={() => pick(skill)}
      onFocus={() => pick(skill)}
      onPointerEnter={(event) => event.pointerType !== "touch" && pick(skill)}
    >
      <span>{skill}</span>
      {extra && <small>{extra}</small>}
    </button>
  );

  return (
    <div className={styles.play}>
      <div ref={stage} className={styles.stage} role="group" aria-label={copy.skills.web}>
        <svg
          className={styles.web}
          viewBox={`${-SCALE} ${-SCALE} ${SCALE * 2} ${SCALE * 2}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path data-spokes="" className={styles.frame} d={webPath()} />
          <path data-rings="" className={styles.frame} d={ringsPath()} />
          {threads.map((thread) => (
            <path
              key={`${thread.a} ${thread.b}`}
              data-thread=""
              data-project={thread.project || undefined}
              data-lit={touches(thread, active) || undefined}
              className={styles.thread}
              d={threadPath(knots.get(thread.a)!.at, knots.get(thread.b)!.at, 0)}
            />
          ))}
        </svg>
        {button(focusSkill, styles.focus, copy.skills.focus)}
        <ul>
          {crossings.map(({ skill }) => (
            <li key={skill}>{button(skill, styles.skill)}</li>
          ))}
        </ul>
        <ul className={styles.projects}>
          {projects.map(({ slug, name }, i) => (
            <li key={slug} data-corner={i} data-near={near(slug) || undefined}>
              <TearLink slug={slug}>{name}</TearLink>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.below}>
        <p role="status">{active ? whereUsed(active) : copy.skills.hint}</p>
        <button type="button" className={styles.sound} onClick={toggle}>
          {sound ? copy.skills.soundOff : copy.skills.soundOn}
        </button>
      </div>
    </div>
  );
}
