"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { gsap, useGSAP } from "@/lib/gsap";
import { levels, SLAB_COUNT, SLAB_THICKNESS } from "@/lib/stackGeometry";
import { scrollStore } from "@/lib/scrollStore";
import { inView, poseFor, type Place, type Pose } from "./anchors";
import RequestLight from "./RequestLight";
import Slab from "./Slab";
import { createStackFrame } from "./stackFrame";

const PLACES: readonly Place[] = ["lead", "skills", "footer"];
const ISO_TILT = Math.atan(Math.SQRT1_2);
const MAX_TILT = (6 * Math.PI) / 180;
const HOVER = 0.1;

const damp = (from: number, to: number, rate: number, delta: number) => from + (to - from) * (1 - Math.exp(-rate * delta));

export default function Stack() {
  const group = useRef<Group>(null);
  const frame = useRef(createStackFrame());
  const place = useRef<Place>("lead");
  const presence = useRef(1);
  const settle = useRef({ open: 0.2 });

  // Arrives slightly apart, then settles with one small bounce.
  useGSAP(() => {
    gsap.to(settle.current, { open: 0, duration: 0.8, ease: "back.out(2.4)" });
  });

  useFrame((state, rawDelta) => {
    const stack = group.current;
    if (!stack) return;
    const delta = Math.min(rawDelta, 0.05);
    const { width, height } = state.size;
    const f = frame.current;

    // Pick the anchor closest to the middle of the window. If two are in view
    // at once the stack shrinks out of one before it appears in the other.
    let best: { place: Place; pose: Pose; distance: number } | null = null;
    let current: Pose | null = null;
    for (const name of PLACES) {
      const pose = poseFor(name);
      if (!inView(pose, height)) continue;
      if (name === place.current) current = pose;
      const distance = Math.abs(pose.y - height / 2);
      if (!best || distance < best.distance) best = { place: name, pose, distance };
    }
    stack.visible = best !== null;
    if (!best) return;

    let jumped = false;
    if (best.place !== place.current) {
      presence.current = current ? damp(presence.current, 0, 14, delta) : 0;
      if (presence.current < 0.03) {
        place.current = best.place;
        presence.current = current ? 0.03 : 1;
        current = best.pose;
        jumped = true;
      }
    } else {
      presence.current = damp(presence.current, 1, 10, delta);
    }
    const pose = current ?? best.pose;
    const ease = (from: number, to: number, rate: number) => (jumped ? to : damp(from, to, rate, delta));

    // Position is locked to the page. Only the pose within it is smoothed.
    stack.position.set(pose.x - width / 2, height / 2 - pose.y, 0);
    stack.scale.setScalar(pose.scale * presence.current);

    f.time = state.clock.elapsedTime;
    f.pointer.x = damp(f.pointer.x, scrollStore.pointer.x, 5, delta);
    f.pointer.y = damp(f.pointer.y, scrollStore.pointer.y, 5, delta);
    stack.rotation.set(ISO_TILT + f.pointer.y * MAX_TILT, -Math.PI / 4 + f.pointer.x * MAX_TILT, 0);

    f.open = ease(f.open, pose.open, 12);
    f.phase = ease(f.phase, pose.phase, 10);
    levels(f.open + settle.current.open, pose.active, f.levels);

    const above = Math.floor(pose.active);
    const below = Math.min(SLAB_COUNT - 1, above + 1);
    const surface = f.levels[above] + (f.levels[below] - f.levels[above]) * (pose.active - above);
    // In the footer the light rests between the slabs, not on top of them.
    const hover = place.current === "footer" ? SLAB_THICKNESS / 2 + 0.02 : SLAB_THICKNESS / 2 + HOVER;
    f.light.y = surface + hover;
    f.light.strength = ease(f.light.strength, pose.light, 8);

    const lit = place.current === "skills" ? scrollStore.lit : [];
    for (let i = 0; i < SLAB_COUNT; i++) {
      f.dim[i] = ease(f.dim[i], lit.length > 0 && !lit.includes(i) ? 0.3 : 1, 12);
    }
  }, -1);

  return (
    <group ref={group}>
      {Array.from({ length: SLAB_COUNT }, (_, i) => (
        <Slab key={i} index={i} frame={frame} />
      ))}
      <RequestLight frame={frame} />
    </group>
  );
}
