"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

interface Props {
  className?: string;
  facts: readonly string[];
}

/** Facts on threads. Each one is a pendulum: scrolling and the cursor push it. */
export default function Facts({ className, facts }: Props) {
  const list = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (min-width: 768px)`, () => {
        const items = gsap.utils.toArray<HTMLElement>("li", list.current);
        const bobs = items.map((item, i) => ({
          angle: 0,
          speed: 0,
          pitch: 3.1 - i * 0.35,
          turn: gsap.quickSetter(item, "rotation", "deg"),
        }));
        let scroll = window.scrollY;
        let near = false;
        const watcher = new IntersectionObserver(([entry]) => {
          near = entry.isIntersecting;
          scroll = window.scrollY;
        });
        if (list.current) watcher.observe(list.current);

        const swing = (time: number, elapsed: number) => {
          if (!near) return;
          const delta = Math.min(elapsed / 1000, 0.04);
          const moved = gsap.utils.clamp(-50, 50, window.scrollY - scroll);
          scroll = window.scrollY;
          bobs.forEach((bob, i) => {
            const side = i % 2 ? 1 : -1;
            const breeze = Math.sin(time * 0.9 + i * 2) * 3;
            bob.speed += (-bob.angle * bob.pitch * bob.pitch - bob.speed * 0.9 + breeze + moved * side * 3) * delta;
            bob.angle += bob.speed * delta;
            bob.turn(bob.angle);
          });
        };
        const push = (event: PointerEvent) => {
          const index = items.indexOf(event.currentTarget as HTMLElement);
          bobs[index].speed += gsap.utils.clamp(-26, 26, -event.movementX * 2.4);
        };
        gsap.ticker.add(swing);
        items.forEach((item) => item.addEventListener("pointerenter", push));
        return () => {
          gsap.ticker.remove(swing);
          watcher.disconnect();
          items.forEach((item) => item.removeEventListener("pointerenter", push));
          gsap.set(items, { clearProps: "transform" });
        };
      });
    },
    { scope: list }
  );

  return (
    <ul ref={list} className={className}>
      {facts.map((fact) => (
        <li key={fact}>{fact}</li>
      ))}
    </ul>
  );
}
