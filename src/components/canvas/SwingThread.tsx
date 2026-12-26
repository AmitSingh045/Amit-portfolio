"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { PlaneGeometry, ShaderMaterial, Vector3, type Mesh } from "three";
import fragment from "@/shaders/swing.frag";
import vertex from "@/shaders/swing.vert";
import { route } from "@/lib/route";
import { universe } from "@/lib/universe";
import { shared } from "./uniforms";

/** The thread the spider fires at the next tower, which the camera swings on. */
export default function SwingThread() {
  const mesh = useRef<Mesh>(null);
  const { geometry, material } = useMemo(
    () => ({
      geometry: new PlaneGeometry(1, 2, 48, 1).translate(0.5, 0, 0),
      material: new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          ...shared,
          uFrom: { value: new Vector3() },
          uTo: { value: new Vector3() },
          uReach: { value: 0 },
          uTension: { value: 0 },
          uShow: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        side: 2,
      }),
    }),
    []
  );
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame(({ camera }) => {
    if (!mesh.current) return;
    mesh.current.visible = route.active && route.reach > 0 && !universe.covered;
    if (!mesh.current.visible) return;
    const { uFrom, uTo, uReach, uTension, uShow } = material.uniforms;
    const { x, y, z } = shared.uSpider.value;
    uFrom.value.set(x, y, z).applyMatrix4(camera.matrixWorld);
    uTo.value.copy(route.anchor);
    uReach.value = route.reach;
    uTension.value = route.tension;
    uShow.value = route.fade * (1 - Math.max(0, route.swing - 0.88) / 0.12);
  });

  return <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} renderOrder={12} visible={false} />;
}
