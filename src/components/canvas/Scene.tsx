"use client";

import { useEffect, useState } from "react";
import { advance, Canvas } from "@react-three/fiber";
import { gsap } from "@/lib/gsap";
import { lowerTier, pickTier, qualities, type Tier } from "@/lib/quality";
import { listenToVisitor, stage } from "@/lib/stage";
import CameraRig from "./CameraRig";
import City from "./City";
import LivingWeb from "./LivingWeb";
import NameWeave from "./NameWeave";
import Rain from "./Rain";
import Sky from "./Sky";

interface Props {
  onReady: () => void;
  onLost: () => void;
}

/** Longer than this per frame, for two seconds, and the scene gets simpler. */
const SLOW_FRAME = 1 / 42;
const PATIENCE = 2;

/**
 * Rendering is driven by gsap.ticker, after Lenis and ScrollTrigger have run,
 * so the scene never trails the page by a frame.
 */
export default function Scene({ onReady, onLost }: Props) {
  const [tier, setTier] = useState<Tier>(pickTier);
  const quality = qualities[tier];

  useEffect(() => listenToVisitor(), []);

  useEffect(() => {
    let frames = 0;
    let resting = false;
    let last = 0;
    let watched = 0;
    let watchedFrames = 0;
    const tick = (time: number) => {
      const delta = time - last;
      last = time;
      if (document.hidden) return;
      const gone = stage.hero >= 1;
      if (gone && resting) return;
      resting = gone; // draws one empty frame before resting
      advance(time);
      if (++frames === 2) onReady();

      // Leaves out the first second, and gaps from a hidden tab.
      if (frames < 60 || delta > 0.5) return;
      watched += delta;
      watchedFrames++;
      if (watched < PATIENCE) return;
      const slow = watched / watchedFrames > SLOW_FRAME;
      watched = 0;
      watchedFrames = 0;
      const next = lowerTier[tier];
      if (slow && next) setTier(next);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [onReady, tier]);

  return (
    <Canvas
      frameloop="never"
      flat
      dpr={[1, quality.pixelRatio]}
      camera={{ position: [0, 0, 10], fov: 45, near: 0.2, far: 260 }}
      resize={{ scroll: false }}
      gl={{ antialias: quality.antialias, alpha: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
      }}
    >
      <CameraRig />
      <Sky />
      <City columns={quality.buildings} />
      <Rain count={quality.rain} />
      <LivingWeb key={tier} quality={quality} />
      <NameWeave />
    </Canvas>
  );
}
