"use client";

import { useEffect, useMemo, useState } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  ShaderMaterial,
  Vector2,
} from "three";
import { traceText, type Outline } from "@/lib/traceText";
import fragment from "@/shaders/name.frag";
import vertex from "@/shaders/name.vert";
import { shared } from "./uniforms";

const DURATION = 2.3;
/** The real letters fill in once most threads have been pulled tight. */
const FILL_AT = 0.7;
/** When the heading fills on its own, in ms. Matches Hero.module.scss. */
const FILL_DELAY = 1800;

function weave(outlines: Outline[]) {
  const segments: number[] = [];
  const places: number[] = [];
  outlines.forEach(({ points }, i) => {
    const count = points.length / 2;
    const delay = i / outlines.length;
    for (let a = 0; a < count; a++) {
      const b = (a + 1) % count;
      segments.push(points[a * 2], points[a * 2 + 1], points[b * 2], points[b * 2 + 1]);
      places.push(a / count, (a + 1) / count, delay);
    }
  });
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  geometry.setAttribute("aSegment", new InstancedBufferAttribute(new Float32Array(segments), 4));
  geometry.setAttribute("aPlace", new InstancedBufferAttribute(new Float32Array(places), 3));
  return geometry;
}

/**
 * Threads trace the letters of the name and pull tight on them, then the real
 * heading fills in. The words are HTML all along: `data-name` on the root
 * only says how much of their fill to show.
 */
export default function NameWeave() {
  const [outlines, setOutlines] = useState<Outline[] | null>(null);

  useEffect(() => {
    let live = true;
    const root = document.documentElement;
    const start = async () => {
      await document.fonts.ready;
      const name = document.getElementById("hero-title");
      // Too late, already filled, or already scrolled past: leave the name be.
      if (!live || !name || root.dataset.name !== "wait") return;
      const filled = name.getAnimations().some((fill) => Number(fill.currentTime) > FILL_DELAY);
      const found = !filled && window.scrollY < name.offsetHeight ? traceText(name) : null;
      if (found) setOutlines(found);
      else root.dataset.name = "woven";
    };
    start();
    return () => {
      live = false;
    };
  }, []);

  return outlines && <Threads outlines={outlines} onDone={() => setOutlines(null)} />;
}

function Threads({ outlines, onDone }: { outlines: Outline[]; onDone: () => void }) {
  const { geometry, material } = useMemo(
    () => ({
      geometry: weave(outlines),
      material: new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          ...shared,
          uResolution: { value: new Vector2(1, 1) },
          uScroll: { value: new Vector2() },
          uHub: { value: new Vector2() },
          uWeave: { value: 0 },
          uLoose: { value: 46 },
        },
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: 2,
      }),
    }),
    [outlines]
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame(({ size }, delta) => {
    const { uWeave, uResolution, uScroll, uHub, uLoose } = material.uniforms;
    uWeave.value = Math.min(1, uWeave.value + Math.min(delta, 0.05) / DURATION);
    uResolution.value.set(size.width, size.height);
    uScroll.value.set(window.scrollX, window.scrollY);
    uHub.value.set(size.width * 0.72, size.height * 0.36);
    uLoose.value = Math.min(46, size.width * 0.045);
    if (uWeave.value > FILL_AT) document.documentElement.dataset.name = "woven";
    if (uWeave.value === 1) onDone();
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={30} />;
}
