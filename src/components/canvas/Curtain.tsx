"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { ShaderMaterial, Vector2 } from "three";
import fragment from "@/shaders/curtain.frag";
import vertex from "@/shaders/sky.vert";
import { stage } from "@/lib/stage";
import { opening } from "./opening";
import { shared } from "./uniforms";

/** Night between the hero and everything drawn in front of it. */
export default function Curtain() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          ...shared,
          uView: { value: new Vector2(1, 1) },
          uFloor: { value: 0 },
          uRem: { value: 16 },
          uClosed: opening.closed,
          uLit: opening.lit,
        },
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    []
  );
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => {
    material.uniforms.uRem.value = parseFloat(getComputedStyle(document.documentElement).fontSize);
  }, [material]);

  useFrame(({ size }) => {
    const hero = document.getElementById("top");
    material.uniforms.uView.value.set(size.width, size.height);
    material.uniforms.uFloor.value = (hero?.offsetHeight ?? size.height) - stage.scroll;
  });

  return (
    <mesh material={material} frustumCulled={false} renderOrder={28}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}
