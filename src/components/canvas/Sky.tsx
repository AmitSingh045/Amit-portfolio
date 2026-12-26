"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, PerspectiveCamera, ShaderMaterial } from "three";
import noise from "@/shaders/noise.glsl";
import fragment from "@/shaders/sky.frag";
import vertex from "@/shaders/sky.vert";
import { shared } from "./uniforms";

/** Slow cloud over the city, with its light caught underneath. */
export default function Sky() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: noise + fragment,
        uniforms: { ...shared, uHorizon: { value: 0 }, uAspect: { value: 1 } },
        depthWrite: false,
      }),
    []
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ camera, size }) => {
    const { fov } = camera as PerspectiveCamera;
    material.uniforms.uHorizon.value = Math.tan(-camera.rotation.x) / Math.tan(MathUtils.degToRad(fov / 2));
    material.uniforms.uAspect.value = size.width / size.height;
  });

  return (
    <mesh material={material} frustumCulled={false} renderOrder={5}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}
