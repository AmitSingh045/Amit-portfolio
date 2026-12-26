"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap } from "@/lib/gsap";

const WIDTH = 1000;
const BASELINE = 76;
/** Points along the string that carries the letters. */
const PARTS = 100;
const GAP = WIDTH / PARTS;
/** How far the loose thread hangs down in the middle. */
const SLACK = 9;
const PACE = 1 / 240;
/** Speed of a wave: parts per second, squared. */
const PULL = 90 * 90;

/**
 * The name across the full width. Without scripts or with reduced motion it is
 * SVG text. Otherwise the letters become one thread, tied at both ends, and a
 * pluck runs through all of them.
 */
export default function FooterName({ name }: { name: string }) {
  const root = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const svg = root.current;
    const text = svg?.querySelector("text");
    if (!svg || !text || reduced) return;
    const stop = new AbortController();
    let remove = () => {};

    const start = async () => {
      const { traceLine } = await import("@/lib/traceText");
      await document.fonts.ready;
      if (stop.signal.aborted) return;
      const { fontWeight, fontFamily } = getComputedStyle(text);
      const outlines = traceLine(name, Number(fontWeight), fontFamily, gsap.utils.clamp(900, 2000, Math.round(svg.clientWidth * 1.6)));
      if (!outlines?.length) return;

      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const height = new Float32Array(PARTS + 1);
      const before = new Float32Array(PARTS + 1);
      let loose = 0;
      let left = 0;
      let running = false;

      const offset = (x: number) => {
        const place = gsap.utils.clamp(0, PARTS - 0.001, x / GAP);
        const i = Math.floor(place);
        const share = x / WIDTH;
        return height[i] + (height[i + 1] - height[i]) * (place - i) + 4 * share * (1 - share) * SLACK * loose;
      };
      const draw = () => {
        let d = "";
        // The thread itself, from one end of the page to the other.
        for (let i = 0; i <= PARTS; i++) d += `${i ? "L" : "M"}${i * GAP} ${(BASELINE + offset(i * GAP)).toFixed(1)}`;
        for (const { points } of outlines) {
          for (let i = 0; i < points.length; i += 2) {
            const x = points[i];
            d += `${i ? "L" : "M"}${x.toFixed(1)} ${(BASELINE + points[i + 1] + offset(x)).toFixed(1)}`;
          }
          d += "Z";
        }
        path.setAttribute("d", d);
      };
      const tick = (_: number, elapsed: number) => {
        const delta = Math.min(elapsed / 1000, 1 / 24);
        loose += (1 - loose) * (1 - Math.exp(-delta * 1.6));
        left += delta;
        let energy = 0;
        for (; left >= PACE; left -= PACE) {
          energy = 0;
          let previous = 0;
          for (let i = 1; i < PARTS; i++) {
            const now = height[i];
            const pull = previous + height[i + 1] - 2 * now;
            const speed = (now - before[i]) * (1 - 1.7 * PACE);
            height[i] = now + speed + (pull * PULL - now * 26) * PACE * PACE;
            before[i] = now;
            previous = now;
            energy = Math.max(energy, Math.abs(now), Math.abs(speed) / PACE / 40);
          }
        }
        draw();
        if (energy > 0.06 || loose < 0.995) return;
        running = false;
        gsap.ticker.remove(tick);
      };
      const wake = () => {
        if (running) return;
        running = true;
        left = 0;
        gsap.ticker.add(tick);
      };
      const pluck = (clientX: number, speed: number) => {
        const { left: edge, width } = svg.getBoundingClientRect();
        const middle = ((clientX - edge) / width) * PARTS;
        for (let i = 1; i < PARTS; i++) before[i] -= speed * PACE * Math.exp(-(((i - middle) / 3.2) ** 2));
        wake();
      };

      draw();
      text.style.display = "none";
      svg.append(path);
      wake();
      const options = { passive: true, signal: stop.signal };
      svg.addEventListener("pointerdown", ({ clientX }) => pluck(clientX, 1100), options);
      svg.addEventListener(
        "pointermove",
        ({ pointerType, clientX, movementX, movementY }) => {
          if (pointerType === "touch") return;
          const push = movementY * 34 + Math.abs(movementX) * 5;
          pluck(clientX, gsap.utils.clamp(-700, 700, push));
        },
        options
      );
      remove = () => {
        gsap.ticker.remove(tick);
        path.remove();
        text.style.display = "";
      };
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void start();
      },
      { rootMargin: "20% 0px" }
    );
    observer.observe(svg);
    return () => {
      stop.abort();
      observer.disconnect();
      remove();
    };
  }, [name, reduced]);

  return (
    <svg ref={root} viewBox={`0 0 ${WIDTH} 96`} aria-hidden="true" focusable="false">
      <rect width={WIDTH} height="96" fill="transparent" />
      <text x="0" y={BASELINE} textLength={WIDTH} lengthAdjust="spacingAndGlyphs">
        {name}
      </text>
    </svg>
  );
}
