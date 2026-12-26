"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { InstancedBufferAttribute, InstancedBufferGeometry, PlaneGeometry, ShaderMaterial } from "three";
import fragment from "@/shaders/rain.frag";
import vertex from "@/shaders/rain.vert";
import { random } from "@/lib/web";
import { shared } from "./uniforms";

/** Streaks around the camera, moved entirely in the vertex shader. */
export default function Rain({ count }: { count: number }) {
  const { geometry, material } = useMemo(() => {
    const next = random(5);
    const start = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const far = Math.pow(next(), 0.7);
      start.set([(next() - 0.5) * (14 + far * 40), next() * 30, -3 - far * 34, 15 + next() * 9], i * 4);
    }
    const geometry = new InstancedBufferGeometry();
    const strip = new PlaneGeometry(1, 1).translate(0, 0.5, 0);
    geometry.index = strip.index;
    geometry.setAttribute("position", strip.getAttribute("position"));
    geometry.setAttribute("aStart", new InstancedBufferAttribute(start, 4));
    const material = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { ...shared, uDrop: { value: 0 } },
      transparent: true,
      depthWrite: false,
      side: 2,
    });
    return { geometry, material };
  }, [count]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame(({ camera }) => {
    material.uniforms.uDrop.value = camera.position.y;
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={10} />;
}
