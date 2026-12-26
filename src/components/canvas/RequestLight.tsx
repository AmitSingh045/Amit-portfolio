"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, CanvasTexture, Color, type Group, type Mesh, type MeshBasicMaterial, type Sprite } from "three";
import { palette } from "@/lib/shaderParams";
import type { StackFrame } from "./stackFrame";

const TRAIL = 7;

function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.25, "rgba(255,255,255,0.35)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  return new CanvasTexture(canvas);
}

/** One small sphere, a sprite for its glow and a short trail of sprites. */
export default function RequestLight({ frame }: { frame: RefObject<StackFrame> }) {
  const sphere = useRef<Mesh>(null);
  const trail = useRef<Group>(null);
  const texture = useMemo(glowTexture, []);
  const colors = useMemo(
    () => ({ now: new Color(), request: new Color(palette.request), response: new Color(palette.response) }),
    []
  );

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((_, delta) => {
    const { light, phase } = frame.current;
    if (!sphere.current || !trail.current) return;
    colors.now.lerpColors(colors.request, colors.response, phase);

    sphere.current.visible = light.strength > 0.01;
    sphere.current.position.y = light.y;
    sphere.current.scale.setScalar(light.strength);
    (sphere.current.material as MeshBasicMaterial).color.copy(colors.now);

    let ahead = light.y;
    const follow = 1 - Math.exp(-Math.min(delta, 0.05) * 34);
    trail.current.children.forEach((child, i) => {
      const sprite = child as Sprite;
      if (i === 0) sprite.position.y = ahead;
      else sprite.position.y += (ahead - sprite.position.y) * follow;
      ahead = sprite.position.y;
      sprite.material.color.copy(colors.now);
      sprite.material.opacity = light.strength * (i === 0 ? 0.5 : 0.2 * (1 - i / TRAIL));
    });
  });

  return (
    <>
      {/* Drawn after its glow, which would otherwise wash the colour out. */}
      <mesh ref={sphere} renderOrder={11}>
        <sphereGeometry args={[0.028, 24, 16]} />
        <meshBasicMaterial transparent toneMapped={false} />
      </mesh>
      <group ref={trail}>
        {Array.from({ length: TRAIL }, (_, i) => (
          <sprite key={i} scale={i === 0 ? 0.34 : 0.13 - i * 0.012} renderOrder={10}>
            <spriteMaterial map={texture} blending={AdditiveBlending} depthTest={false} depthWrite={false} toneMapped={false} />
          </sprite>
        ))}
      </group>
    </>
  );
}
