"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";
import { scrollStore } from "@/lib/scrollStore";
import { gradientBox } from "./anchors";
import { createGradient, updateGradient } from "./gradientMaterial";

/** The gradient seen through the cut-out letters in the footer. */
export default function NameGradient() {
  const mesh = useRef<Mesh>(null);
  const material = useMemo(() => createGradient("name"), []);

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ size, clock }) => {
    if (!mesh.current) return;
    const rect = gradientBox();
    mesh.current.visible = rect !== null;
    if (!rect) return;
    mesh.current.position.set(
      rect.left + rect.width / 2 - size.width / 2,
      size.height / 2 - rect.top - rect.height / 2,
      -1500
    );
    mesh.current.scale.set(rect.width, rect.height, 1);
    updateGradient(material, clock.elapsedTime, scrollStore.pointer, 1);
    material.uniforms.uAspect.value = rect.width / rect.height;
  });

  return (
    <mesh ref={mesh} material={material}>
      <planeGeometry />
    </mesh>
  );
}
