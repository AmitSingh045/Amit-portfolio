"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { advance, Canvas, useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import { gsap } from "@/lib/gsap";
import { lowerTier, pickTier, qualities, type Tier } from "@/lib/quality";
import { listenToVisitor, stage } from "@/lib/stage";
import CameraRig from "./CameraRig";
import Curtain from "./Curtain";
import City from "./City";
import Glass from "./Glass";
import LivingWeb from "./LivingWeb";
import NameWeave from "./NameWeave";
import PortraitPlate from "./PortraitPlate";
import Rain from "./Rain";
import Sense from "./Sense";
import Sky from "./Sky";
import SpiderActor from "./SpiderActor";

interface Props {
  onReady: () => void;
  onLost: () => void;
}

/** Everything over the city. Not drawn once the visitor has scrolled past it. */
function HeroWorld({ children }: { children: ReactNode }) {
  const group = useRef<Group>(null);
  useFrame(() => {
    if (group.current) group.current.visible = stage.hero < 1;
  });
  return <group ref={group}>{children}</group>;
}

/**
 * Builds every shader at once, so none has to be built in the middle of a
 * scroll, and says when the scene has really been drawn.
 */
function Warm({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree();
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 2) onReady();
  });
  useEffect(() => {
    gl.compile(scene, camera);
  }, [gl, scene, camera]);
  return null;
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
    let last = 0;
    let watched = 0;
    let watchedFrames = 0;
    const tick = (time: number) => {
      const delta = time - last;
      last = time;
      if (document.hidden) return;
      advance(time);
      frames++;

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
  }, [tier]);

  return (
    <Canvas
      frameloop="never"
      flat
      dpr={[1, quality.pixelRatio]}
      camera={{ position: [0, 0, 10], fov: 45, near: 0.2, far: 260 }}
      resize={{ scroll: false }}
      gl={{ antialias: quality.antialias, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        // Asking for errors makes the page wait for the graphics driver.
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
        gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
      }}
    >
      <CameraRig />
      <HeroWorld>
        <Sky />
        <City columns={quality.buildings} />
        <Rain count={quality.rain} />
        <LivingWeb key={tier} quality={quality} />
        <NameWeave />
        <Curtain />
      </HeroWorld>
      <Sense />
      <Glass>
        <PortraitPlate />
        <SpiderActor />
      </Glass>
      <Warm onReady={onReady} />
    </Canvas>
  );
}
