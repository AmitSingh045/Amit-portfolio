"use client";

import { useEffect } from "react";
import { advance, Canvas } from "@react-three/fiber";
import { gsap } from "@/lib/gsap";
import { palette } from "@/lib/shaderParams";
import { hasWork } from "./anchors";
import NameGradient from "./NameGradient";
import Stack from "./Stack";

interface Props {
  maxPixelRatio: number;
  onReady: () => void;
  onLost: () => void;
}

/**
 * Rendering is driven by gsap.ticker, after Lenis and ScrollTrigger have run,
 * so the stack never trails the page by a frame. One world unit is one pixel.
 */
export default function Scene({ maxPixelRatio, onReady, onLost }: Props) {
  useEffect(() => {
    let idle = false;
    let frames = 0;
    const tick = (time: number) => {
      if (document.hidden) return;
      const work = hasWork();
      if (!work && idle) return;
      idle = !work; // draws one empty frame before resting
      advance(time);
      if (++frames === 2) onReady();
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [onReady]);

  return (
    <Canvas
      frameloop="never"
      orthographic
      flat
      dpr={[1, maxPixelRatio]}
      camera={{ position: [0, 0, 2000], near: 1, far: 4000, zoom: 1 }}
      resize={{ scroll: false }}
      gl={{ antialias: true, alpha: false }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
      }}
    >
      <color attach="background" args={[palette.ink]} />
      <Stack />
      <NameGradient />
    </Canvas>
  );
}
