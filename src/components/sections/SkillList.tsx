"use client";

import { useState } from "react";
import type { Skill } from "@/data/skills";
import { scrollStore } from "@/lib/scrollStore";
import StackFallback from "@/components/canvas/StackFallback";
import styles from "./Skills.module.scss";

export default function SkillList({ skills }: { skills: readonly Skill[] }) {
  const [lit, setLit] = useState<readonly number[]>([]);

  const light = (slabs: readonly number[]) => {
    setLit(slabs);
    scrollStore.lit = slabs;
  };

  return (
    <div className={styles.layout}>
      <ul className={styles.list}>
        {skills.map((skill) => (
          <li
            key={skill.name}
            className={styles.row}
            // Focusable so that keyboard users can light the slabs too.
            tabIndex={0}
            onPointerEnter={() => light(skill.slabs)}
            onPointerLeave={() => light([])}
            onFocus={() => light(skill.slabs)}
            onBlur={() => light([])}
          >
            <span className={styles.name}>{skill.name}</span>
            <span className={styles.used}>{skill.usedIn}</span>
          </li>
        ))}
      </ul>
      <div className={styles.aside}>
        <div className={styles.anchor} data-stack-anchor="skills">
          <StackFallback open={0.6} lit={lit} standIn />
        </div>
      </div>
    </div>
  );
}
