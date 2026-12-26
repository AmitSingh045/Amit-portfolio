"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, type Group } from "three";
import { universe } from "@/lib/universe";
import Rain from "./Rain";

const fade = { value: 0 };

/** The rain goes on over the skills, thins out, and stops before dawn. */
export default function LastRain({ count }: { count: number }) {
  const group = useRef<Group>(null);

  useFrame(({ size }) => {
    if (!group.current) return;
    const skills = document.getElementById("skills")?.getBoundingClientRect();
    fade.value = skills
      ? MathUtils.smoothstep(size.height * 0.9 - skills.top, 0, size.height * 0.7) *
        MathUtils.smoothstep(skills.bottom, size.height * 0.45, size.height * 1.3)
      : 0;
    group.current.visible = fade.value > 0 && !universe.covered;
  });

  return (
    <group ref={group} visible={false}>
      <Rain count={count} fade={fade} />
    </group>
  );
}
