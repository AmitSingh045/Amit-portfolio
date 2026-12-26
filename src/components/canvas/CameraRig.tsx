"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, Vector3, type PerspectiveCamera } from "three";
import { FIELD, followRoute, route, travel } from "@/lib/route";
import { stage } from "@/lib/stage";
import { universe } from "@/lib/universe";
import { shared } from "./uniforms";

const PITCH = -0.13;
const DROP = 11;
const middle = new Vector3();

/**
 * Moves the camera and the uniforms everything shares. Mounted first, so the
 * rest of the scene always reads this frame's values.
 */
export default function CameraRig() {
  const lean = useRef({ x: 0, y: 0 });

  useEffect(followRoute, []);

  useFrame(({ camera, gl, clock, size }, delta) => {
    const { pointer, hero, view } = stage;
    Object.assign(view, { width: size.width, height: size.height });
    const x = pointer.active ? (pointer.x / view.width) * 2 - 1 : 0;
    const y = pointer.active ? 1 - (pointer.y / view.height) * 2 : 0;
    lean.current.x = MathUtils.damp(lean.current.x, x, 2.2, Math.min(delta, 0.1));
    lean.current.y = MathUtils.damp(lean.current.y, y, 2.2, Math.min(delta, 0.1));

    travel(stage.scroll, view, Math.min(delta, 0.1));
    camera.rotation.order = "YXZ";
    const { x: leanX, y: leanY } = lean.current;
    if (route.active) {
      camera.position.copy(route.camera);
      camera.position.x += leanX * 0.45;
      camera.position.y += leanY * 0.25;
      // Through the paper, towards the billboard that is tearing.
      const board = universe.tear > 0 && route.stops.find(({ slug }) => slug === universe.board)?.spots[0];
      if (board) {
        const { x, y, z } = board.top;
        middle.set(x, y - board.height / 2, z);
        camera.position.lerp(middle, 0.55 * universe.tear * universe.tear);
      }
      camera.rotation.set(route.pitch + leanY * 0.006, route.yaw - leanX * 0.012, route.roll);
    } else {
      // Scrolling lets the camera sink towards the city.
      camera.position.set(leanX * 0.5, leanY * 0.28 - hero * DROP, 10);
      camera.rotation.set(PITCH - leanY * 0.012 - hero * 0.16, -leanX * 0.03, 0);
    }
    const lens = camera as PerspectiveCamera;
    const field = route.active ? route.field : FIELD;
    if (lens.fov !== field) {
      lens.fov = field;
      lens.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();

    shared.uTime.value = clock.elapsedTime;
    shared.uFade.value = route.active ? route.fade : 1 - MathUtils.smoothstep(hero, 0.55, 0.98);
    gl.getDrawingBufferSize(shared.uResolution.value);
    shared.uPixel.value = gl.getPixelRatio();
  });

  return null;
}
