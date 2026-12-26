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

  useFrame(({ camera, gl, clock, size }, delta) => {
    const { pointer, hero, view } = stage;
    Object.assign(view, { width: size.width, height: size.height });
    const x = pointer.active ? (pointer.x / view.width) * 2 - 1 : 0;
    const y = pointer.active ? 1 - (pointer.y / view.height) * 2 : 0;
    lean.current.x = MathUtils.damp(lean.current.x, x, 2.2, Math.min(delta, 0.1));
    lean.current.y = MathUtils.damp(lean.current.y, y, 2.2, Math.min(delta, 0.1));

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
