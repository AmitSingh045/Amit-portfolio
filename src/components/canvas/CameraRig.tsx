"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils } from "three";
import { stage } from "@/lib/stage";
import { shared } from "./uniforms";

const PITCH = -0.13;
const DROP = 11;

/**
 * Moves the camera and the uniforms everything shares. Mounted first, so the
 * rest of the scene always reads this frame's values.
 */
export default function CameraRig() {
  const lean = useRef({ x: 0, y: 0 });

  useFrame(({ camera, gl, clock }, delta) => {
    const { pointer, hero } = stage;
    lean.current.x = MathUtils.damp(lean.current.x, pointer.active ? pointer.x : 0, 2.2, Math.min(delta, 0.1));
    lean.current.y = MathUtils.damp(lean.current.y, pointer.active ? pointer.y : 0, 2.2, Math.min(delta, 0.1));

    // Scrolling lets the camera sink towards the city.
    camera.position.set(lean.current.x * 0.5, lean.current.y * 0.28 - hero * DROP, 10);
    camera.rotation.set(PITCH - lean.current.y * 0.012 - hero * 0.16, -lean.current.x * 0.03, 0);
    camera.updateMatrixWorld();

    shared.uTime.value = clock.elapsedTime;
    shared.uFade.value = 1 - MathUtils.smoothstep(hero, 0.55, 0.98);
    gl.getDrawingBufferSize(shared.uResolution.value);
    shared.uPixel.value = gl.getPixelRatio();
  });

  return null;
}
