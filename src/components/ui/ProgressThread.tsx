"use client";

import { useEffect, useRef, useState } from "react";
import SpiderArt from "@/components/art/SpiderArt";
import { chapters, copy } from "@/data/profile";
import styles from "./ProgressThread.module.scss";

/**
 * How far the visitor has come, as a thread with a knot for each chapter.
 * When the living spider is not there, a still one sits at the current knot.
 */
export default function ProgressThread() {
  const spun = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const sections = chapters.map(({ href }) => document.querySelector<HTMLElement>(href));
    const onScroll = () => {
      const line = window.innerHeight * 0.45;
      let index = 0;
      let within = 0;
      sections.forEach((section, i) => {
        if (!section) return;
        const { top, height } = section.getBoundingClientRect();
        if (top > line) return;
        index = i;
        within = Math.min(1, (line - top) / height);
      });
      const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const first = index === 0 ? Math.max(0, within - 0.45) / 0.55 : within;
      const share = end ? 1 : Math.min(1, (index + first) / (sections.length - 1));
      if (spun.current) spun.current.style.transform = `scaleY(${share.toFixed(4)})`;
      setCurrent(index);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <nav className={styles.rail} aria-label={copy.chapters}>
      <span ref={spun} className={styles.spun} />
      <ul className={styles.knots}>
        {chapters.map(({ label, href }, i) => (
          <li key={href}>
            <a href={href} className={styles.knot} aria-current={i === current ? "true" : undefined}>
              <span className={styles.label}>{label}</span>
            </a>
          </li>
        ))}
      </ul>
      <span className={styles.still} style={{ top: `${(current / (chapters.length - 1)) * 100}%` }}>
        <SpiderArt />
      </span>
    </nav>
  );
}
