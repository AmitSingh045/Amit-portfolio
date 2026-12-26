"use client";

import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, PerspectiveCamera } from "three";

/** How far in front of the camera the page lies. */
export const GLASS = 10;

/**
 * A space that moves with the camera, where one unit is one CSS pixel, the
 * middle of the screen is the origin and y points up. Whatever belongs to the
 * page instead of the city lives in here.
 */
export default function Glass({ children }: { children: ReactNode }) {
  const group = useRef<Group>(null);

  useFrame(({ camera, size }) => {
    if (!group.current) return;
    const { fov } = camera as PerspectiveCamera;
    const unit = (2 * GLASS * Math.tan((fov * Math.PI) / 360)) / size.height;
    group.current.quaternion.copy(camera.quaternion);
    group.current.position.set(0, 0, -GLASS).applyQuaternion(camera.quaternion).add(camera.position);
    group.current.scale.setScalar(unit);
    group.current.updateMatrixWorld();
  });

  return <group ref={group}>{children}</group>;
}
