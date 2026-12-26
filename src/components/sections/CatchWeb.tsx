"use client";

import { useEffect, useRef } from "react";
import { m } from "framer-motion";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { stage } from "@/lib/stage";
import { createWeb } from "@/lib/web";
import styles from "./CatchWeb.module.scss";

export interface Note {
  id: number;
  text: string;
  /** From the middle of the web to the middle of the form, in pixels. */
  x: number;
  y: number;
}

const SCALE = 100;
const SPOKES = 14;
const TURNS = 7;
const web = createWeb({ seed: 23, spokes: SPOKES, rings: TURNS + 1, hub: 0.16, wear: 0.35 });
const f = (value: number) => (value * SCALE).toFixed(1);

/** From where they are tied to the hub, one after the other. */
const spokes = web.angles.map((angle, i) => {
  const reach = 1.35 + ((i * 5) % 4) * 0.12;
  return `M${f(Math.cos(angle) * reach)} ${f(Math.sin(angle) * reach)}L${f(Math.cos(angle) * 0.05)} ${f(Math.sin(angle) * 0.05)}`;
});

/** One thread from the outside in, the way a real web is finished. */
const spiral = Array.from({ length: SPOKES * TURNS + 1 }, (_, step) => {
  const spoke = step % SPOKES;
  const out = TURNS - step / SPOKES;
  const inner = Math.floor(out);
  const [ax, ay] = web.nodes[inner][spoke];
  const [bx, by] = web.nodes[Math.min(TURNS, inner + 1)][spoke];
  return [ax + (bx - ax) * (out - inner), ay + (by - ay) * (out - inner)] as const;
})
  .map(([x, y], i, all) => {
    if (i === 0) return `M${f(x)} ${f(y)}`;
    const [px, py] = all[i - 1];
    return `Q${f((x + px) * 0.47)} ${f((y + py) * 0.47)} ${f(x)} ${f(y)}`;
  })
  .join("");

/** Threads that close over a note once it sticks. */
const wraps = ["M-46 -30Q0 6 44 -34", "M-50 8Q2 -16 48 12", "M-40 36Q-4 4 42 34", "M-14 -46Q10 0 -18 46", "M22 -44Q-8 2 20 44"];

const EASE = [0.22, 1, 0.36, 1] as const;

export default function CatchWeb({ note }: { note: Note | null }) {
  const root = useRef<SVGSVGElement>(null);

  // The spider spins it when the visitor arrives, and walks along with the thread.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const svg = root.current!;
        const thread = svg.querySelector<SVGPathElement>("[data-spiral]")!;
        const length = thread.getTotalLength();
        const tip = { along: 0 };
        const follow = () => {
          const matrix = svg.getScreenCTM();
          if (!matrix) return;
          const { x, y } = thread.getPointAtLength(length * tip.along).matrixTransform(matrix);
          stage.post = y > 0 && y < window.innerHeight ? { x, y } : null;
        };
        const leave = () => {
          stage.post = null;
        };
        gsap
          .timeline({ scrollTrigger: { trigger: svg, start: "center 88%", once: true }, onComplete: leave })
          .from("[data-spoke]", { strokeDashoffset: 1, duration: 0.5, ease: "power2.out", stagger: 0.05 })
          .fromTo(thread, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 5, ease: "sine.inOut" }, 0.7)
          .to(tip, { along: 1, duration: 5, ease: "sine.inOut", onUpdate: follow }, 0.7);
        return leave;
      });
    },
    { scope: root }
  );

  // It gives when the note lands.
  const caught = note?.id;
  useEffect(() => {
    if (!caught || !window.matchMedia(MOTION_OK).matches) return;
    const hit = gsap.fromTo(
      "[data-threads]",
      { scale: 0.93 },
      { scale: 1, duration: 1.5, delay: 1.45, ease: "elastic.out(1.1, 0.28)", immediateRender: false, svgOrigin: "0 0" }
    );
    return () => {
      hit.revert();
    };
  }, [caught]);

  return (
    <>
      <svg ref={root} className={styles.web} viewBox="-100 -100 200 200" focusable="false">
        <g data-threads="">
          {spokes.map((d) => (
            <path key={d} data-spoke="" className={styles.spoke} pathLength={1} d={d} />
          ))}
          <path data-spiral="" className={styles.spiral} pathLength={1} d={spiral} />
        </g>
      </svg>
      {note && (
        <m.div
          key={note.id}
          className={styles.note}
          initial={{ x: note.x, y: note.y, scale: 1.25, rotate: 0, opacity: 0 }}
          animate={{
            x: [note.x, note.x, note.x, 0],
            y: [note.y, note.y - 24, note.y - 34, 0],
            scale: [1.25, 1.25, 1.1, 0.8],
            rotate: [0, 0, -5, 372],
            opacity: [0, 1, 1, 1],
          }}
          transition={{ duration: 1.5, times: [0, 0.12, 0.55, 1], ease: ["easeOut", "easeInOut", EASE] }}
        >
          <p>{note.text}</p>
          <m.span
            className={styles.flap}
            initial={{ rotateX: 0 }}
            animate={{ rotateX: -180 }}
            transition={{ delay: 0.3, duration: 0.45, ease: "easeInOut" }}
          />
        </m.div>
      )}
      {note && (
        <svg key={`wrap ${note.id}`} className={styles.wrap} viewBox="-100 -100 200 200" focusable="false">
          {wraps.map((d, i) => (
            <m.path
              key={d}
              d={d}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ delay: 1.55 + i * 0.13, duration: 0.4, ease: "easeOut" }}
            />
          ))}
        </svg>
      )}
    </>
  );
}
