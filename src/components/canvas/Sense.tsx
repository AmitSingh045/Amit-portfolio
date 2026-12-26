"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CustomBlending, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector2, Vector3, Vector4, type Mesh } from "three";
import fragment from "@/shaders/sense.frag";
import vertex from "@/shaders/sky.vert";
import { now, pulse, stage } from "@/lib/stage";
import { shared } from "./uniforms";

/** The dark around the About chapter, and what the pulses find in it. */
export default function Sense() {
  const mesh = useRef<Mesh>(null);
  const trail = useRef({ x: 0, y: 0, at: 0 });
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          ...shared,
          uView: { value: new Vector2(1, 1) },
          uChapter: { value: new Vector4() },
          uPulses: { value: Array.from({ length: 4 }, () => new Vector3(0, 0, -1)) },
          uTorch: { value: new Vector3() },
        },
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    []
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ size }, delta) => {
    const about = document.getElementById("about");
    if (!mesh.current || !about) return;
    const { top, bottom } = about.getBoundingClientRect();
    mesh.current.visible = top < size.height && bottom > 0;
    if (!mesh.current.visible) return;

    const { uView, uChapter, uPulses, uTorch } = material.uniforms;
    const words = about.firstElementChild?.getBoundingClientRect();
    uView.value.set(size.width, size.height);
    uChapter.value.set(top, bottom, words?.right ?? 0, 0);

    const { pointer, pulses, scroll } = stage;
    const inside = pointer.active && pointer.y > top && pointer.y < bottom;
    uTorch.value.set(
      pointer.x,
      pointer.y,
      uTorch.value.z + ((inside ? 1 : 0) - uTorch.value.z) * (1 - Math.exp(-delta * 6))
    );
    // A cursor on the move sends a ring out now and then.
    const last = trail.current;
    if (inside && now() - last.at > 1.5 && Math.hypot(pointer.x - last.x, pointer.y - last.y) > 120) {
      Object.assign(last, { x: pointer.x, y: pointer.y, at: now() });
      pulse(pointer.x, pointer.y + scroll);
    }
    (uPulses.value as Vector3[]).forEach((value, i) => {
      const ring = pulses[i];
      if (ring) value.set(ring.x, ring.y - scroll, now() - ring.start);
      else value.z = -1;
    });
  });

  return (
    <mesh ref={mesh} material={material} frustumCulled={false} renderOrder={29}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}
