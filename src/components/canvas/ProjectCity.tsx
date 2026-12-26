"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Matrix4, PlaneGeometry, ShaderMaterial, type Group } from "three";
import noise from "@/shaders/noise.glsl";
import streetFragment from "@/shaders/street.frag";
import streetVertex from "@/shaders/street.vert";
import type { Quality } from "@/lib/quality";
import { GROUND, route } from "@/lib/route";
import { universe } from "@/lib/universe";
import { random } from "@/lib/web";
import { cityBlocks, cityMaterial } from "./cityModel";
import Panels from "./Panels";
import Rain from "./Rain";
import Sky from "./Sky";
import { shared } from "./uniforms";

/** The streets alone, for the universes to print in their own way. */
export const scenery: { current: Group | null } = { current: null };

/** Half the width of the avenue the camera flies along. */
const AVENUE = 23;
const BLOCK = 10.5;
const START = 90;
const ROWS = 46;
const TOWERS = 4;

/** Blocks on both sides of the avenue, lower ones closer to it. */
function avenue() {
  const next = random(31);
  const boxes: Matrix4[] = [];
  const seeds: number[] = [];
  const box = (x: number, z: number, width: number, height: number, depth: number, seed: [number, number]) => {
    boxes.push(new Matrix4().makeScale(width, height, depth).setPosition(x, 0, z));
    seeds.push(...seed);
  };
  for (let row = 0; row < ROWS; row++) {
    // A side street now and then.
    if (row % 7 === 4) continue;
    for (const side of [-1, 1]) {
      for (let column = 0; column < 3; column++) {
        const width = 7 + next() * 2.6;
        const depth = 7.4 + next() * 2.6;
        const x = side * (AVENUE + 5 + column * 11.5 + next() * 2);
        const z = START - row * BLOCK + (next() - 0.5) * 1.6;
        const tall = Math.pow(next(), 1.9);
        const height = 17 + column * 6 + next() * 9 + tall * 30;
        const seed: [number, number] = [next(), next()];
        box(x, z, width, height, depth, seed);
        if (tall > 0.12) box(x, z, width * 0.68, height * (1.1 + next() * 0.12), depth * 0.68, seed);
        if (tall > 0.55) box(x, z, 0.14, height * 1.34, 0.14, [0.7, 0]);
      }
    }
  }
  return { boxes, seeds };
}

/**
 * The city of the projects chapter: an avenue, four towers with a billboard
 * each, and everything once more upside down under a street that is not quite
 * covering it, which is what makes the ground look wet.
 */
export default function ProjectCity({ quality }: { quality: Quality }) {
  const group = useRef<Group>(null);
  const placed = useRef(-1);

  const city = useMemo(() => {
    const { boxes, seeds } = avenue();
    const dry = cityMaterial();
    const wet = cityMaterial(true);
    const towerBoxes = Array.from({ length: TOWERS * 2 }, () => new Matrix4());
    const towerSeeds = Array.from({ length: TOWERS }, (_, i) => [0.3 + i * 0.13, 0.12, 0.3 + i * 0.13, 0.12]).flat();
    const blocks = cityBlocks(boxes, seeds, dry);
    const towers = cityBlocks(towerBoxes, towerSeeds, dry);
    // The reflections share the boxes, not the material.
    const blocksBelow = cityBlocks([], [], wet);
    const towersBelow = cityBlocks([], [], wet);
    blocksBelow.geometry.dispose();
    towersBelow.geometry.dispose();
    for (const [below, above] of [
      [blocksBelow, blocks],
      [towersBelow, towers],
    ]) {
      below.geometry = above.geometry;
      below.instanceMatrix = above.instanceMatrix;
      below.count = above.count;
      below.scale.y = -1;
    }
    const street = new ShaderMaterial({
      vertexShader: streetVertex,
      fragmentShader: noise + streetFragment,
      uniforms: shared,
      transparent: true,
      depthWrite: false,
    });
    const ground = new PlaneGeometry(260, 620).rotateX(-Math.PI / 2).translate(0, 0, -200);
    return { blocks, towers, blocksBelow, towersBelow, dry, wet, street, ground };
  }, []);

  useEffect(
    () => () => {
      for (const mesh of [city.blocks, city.towers, city.blocksBelow, city.towersBelow]) {
        mesh.geometry.dispose();
        mesh.dispose();
      }
      for (const thing of [city.dry, city.wet, city.street, city.ground]) thing.dispose();
    },
    [city]
  );

  useFrame(() => {
    if (group.current) group.current.visible = route.active && !universe.covered;
    if (placed.current === route.version) return;
    placed.current = route.version;
    const matrix = new Matrix4();
    route.stops.slice(0, TOWERS).forEach(({ tower }, i) => {
      const height = tower.top - GROUND;
      city.towers.setMatrixAt(i * 2, matrix.makeScale(tower.width, height, tower.depth).setPosition(tower.x, 0, tower.z));
      // A narrower crown, further back.
      city.towers.setMatrixAt(
        i * 2 + 1,
        matrix.makeScale(tower.width * 0.6, height + 5, tower.depth * 0.6).setPosition(tower.x, 0, tower.z - 1.5)
      );
    });
    city.towers.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group} visible={false}>
      <group ref={scenery}>
        <Sky />
        <group position-y={GROUND}>
          <primitive object={city.blocks} dispose={null} />
          <primitive object={city.towers} dispose={null} />
          <primitive object={city.blocksBelow} dispose={null} />
          <primitive object={city.towersBelow} dispose={null} />
          <mesh geometry={city.ground} material={city.street} frustumCulled={false} renderOrder={6} />
        </group>
      </group>
      <Panels large={quality.largeShots} />
      <Rain count={quality.rain} />
    </group>
  );
}
