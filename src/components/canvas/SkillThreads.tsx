"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  DynamicDrawUsage,
  InstancedBufferGeometry,
  InstancedInterleavedBuffer,
  InterleavedBufferAttribute,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  type Mesh,
} from "three";
import fragment from "@/shaders/segment.frag";
import vertex from "@/shaders/segment.vert";
import { skillThreads, STRIDE } from "@/lib/skillThreads";
import { shared } from "./uniforms";

/** Draws the skill web while it moves, over the place it has in the page. */
export default function SkillThreads() {
  const mesh = useRef<Mesh>(null);
  const drawn = useRef(-1);
  const { geometry, material, buffer } = useMemo(() => {
    const geometry = new InstancedBufferGeometry();
    const strip = new PlaneGeometry(1, 1).translate(0, 0.5, 0);
    geometry.index = strip.index;
    geometry.setAttribute("position", strip.getAttribute("position"));
    const buffer = new InstancedInterleavedBuffer(skillThreads.data, STRIDE);
    buffer.setUsage(DynamicDrawUsage);
    geometry.setAttribute("aEnds", new InterleavedBufferAttribute(buffer, 4, 0));
    geometry.setAttribute("aLook", new InterleavedBufferAttribute(buffer, 2, 4));
    geometry.instanceCount = 0;
    const material = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { ...shared, uSize: { value: new Vector2(1, 1) } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: 2,
    });
    return { geometry, material, buffer };
  }, []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame(({ size }) => {
    if (!mesh.current) return;
    const { stage, count, version } = skillThreads;
    mesh.current.visible = stage !== null;
    if (!stage) return;
    const { left, top, width, height } = stage.getBoundingClientRect();
    mesh.current.position.set(left + width / 2 - size.width / 2, size.height / 2 - top - height / 2, 0);
    material.uniforms.uSize.value.set(width, height);
    if (drawn.current === version) return;
    drawn.current = version;
    geometry.instanceCount = count;
    buffer.clearUpdateRanges();
    buffer.addUpdateRange(0, count * STRIDE);
    buffer.needsUpdate = true;
  });

  return <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} renderOrder={30} visible={false} />;
}
