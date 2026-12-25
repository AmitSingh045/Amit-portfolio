"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import vertexShader from "@/shaders/meshGradient.vert";
import fragmentShader from "@/shaders/meshGradient.frag";
import { useShaderTheme } from "@/providers/ShaderThemeProvider";
import styles from "./ShaderBackground.module.scss";

function GradientPlane() {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { viewport, size } = useThree();
  const { palette, scrollProgressRef } = useShaderTheme();

  // Normalized [0..1] pointer coordinates with lerped target
  const targetMouseRef = useRef(new THREE.Vector2(0.5, 0.5));
  const currentMouseRef = useRef(new THREE.Vector2(0.5, 0.5));
  const currentScrollRef = useRef(0);

  const targetColors = useMemo(
    () => ({
      c1: new THREE.Color(palette.color1),
      c2: new THREE.Color(palette.color2),
      c3: new THREE.Color(palette.color3),
    }),
    [palette.color1, palette.color2, palette.color3]
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(1440, 900) },
      uScrollProgress: { value: 0 },
      uColor1: { value: new THREE.Color(palette.color1) },
      uColor2: { value: new THREE.Color(palette.color2) },
      uColor3: { value: new THREE.Color(palette.color3) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const nx = THREE.MathUtils.clamp(e.clientX / window.innerWidth, 0, 1);
      const ny = THREE.MathUtils.clamp(
        1 - e.clientY / window.innerHeight,
        0,
        1
      );
      targetMouseRef.current.set(nx, ny);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  useFrame((state, delta) => {
    const mat = materialRef.current;
    if (!mat) return;

    const clampedDelta = Math.min(delta, 0.05);
    const lerpFactor = 1 - Math.exp(-clampedDelta * 4.5);
    const colorLerpFactor = 1 - Math.exp(-clampedDelta * 3.2);

    currentMouseRef.current.lerp(targetMouseRef.current, lerpFactor);
    currentScrollRef.current = THREE.MathUtils.lerp(
      currentScrollRef.current,
      scrollProgressRef.current,
      lerpFactor
    );

    mat.uniforms.uTime.value = state.clock.getElapsedTime();
    mat.uniforms.uMouse.value.copy(currentMouseRef.current);
    mat.uniforms.uResolution.value.set(size.width, size.height);
    mat.uniforms.uScrollProgress.value = currentScrollRef.current;

    (mat.uniforms.uColor1.value as THREE.Color).lerp(
      targetColors.c1,
      colorLerpFactor
    );
    (mat.uniforms.uColor2.value as THREE.Color).lerp(
      targetColors.c2,
      colorLerpFactor
    );
    (mat.uniforms.uColor3.value as THREE.Color).lerp(
      targetColors.c3,
      colorLerpFactor
    );
  });

  return (
    <mesh
      ref={meshRef}
      scale={[viewport.width * 1.15, viewport.height * 1.15, 1]}
    >
      <planeGeometry args={[1, 1, 64, 64]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}

export default function ShaderBackground() {
  const [webglError, setWebglError] = useState(false);

  return (
    <div className={styles.wrapper} aria-hidden="true">
      {!webglError ? (
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 1.8], fov: 45, near: 0.1, far: 10 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              setWebglError(true);
            });
          }}
        >
          <GradientPlane />
        </Canvas>
      ) : (
        <div className={styles.fallbackGradient} />
      )}
    </div>
  );
}
