"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { InstancedBufferAttribute, InstancedBufferGeometry, PlaneGeometry, ShaderMaterial, Vector3 } from "three";
import fragment from "@/shaders/rain.frag";
import vertex from "@/shaders/rain.vert";
import { route } from "@/lib/route";
import { random } from "@/lib/web";
import { shared } from "./uniforms";

/** Streaks around the camera, moved entirely in the vertex shader. */
export default function Rain({ count, fade = shared.uFade }: { count: number; fade?: { value: number } }) {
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
      uniforms: { ...shared, uFade: fade, uFrom: { value: new Vector3() }, uWind: { value: new Vector3() } },
      transparent: true,
      depthWrite: false,
      side: 2,
    });
    return { geometry, material };
  }, [count, fade]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame(({ camera }) => {
    // It stands still in the world while the camera moves through it.
    material.uniforms.uFrom.value.copy(camera.position);
    material.uniforms.uWind.value.copy(route.velocity).clampLength(0, 60);
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={10} />;
}
