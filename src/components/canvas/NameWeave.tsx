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
import { stage } from "@/lib/stage";
import { shared } from "./uniforms";

const DURATION = 1.8;
/** The real letters fill in once most threads have been pulled tight. */
const FILL_AT = 0.62;
/** However slow the start was, the name is there by now. In ms. */
const LATEST = 3000;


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
      const filled = name
        .getAnimations()
        .some((fill) => Number(fill.currentTime) > (fill.effect?.getTiming().delay ?? 0));
      const found = !filled && window.scrollY < name.offsetHeight ? traceText(name) : null;
      // From here the threads decide when the letters fill, not the clock.
      root.dataset.name = found ? "weaving" : "woven";
      if (found) setOutlines(found);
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
    const { dataset } = document.documentElement;
    if (dataset.name !== "woven" && (uWeave.value > FILL_AT || performance.now() > LATEST)) dataset.name = "woven";
    // The threads arrive with the first light of the opening.
    if (!stage.awake) return;
    uWeave.value = Math.min(1, uWeave.value + (Math.min(delta, 0.05) * (stage.hurry ? 5 : 1)) / DURATION);
    uResolution.value.set(size.width, size.height);
    uScroll.value.set(window.scrollX, window.scrollY);
    uHub.value.set(size.width * 0.72, size.height * 0.36);
    uLoose.value = Math.min(46, size.width * 0.045);
    if (uWeave.value === 1) onDone();
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={30} />;
}
