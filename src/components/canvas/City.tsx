"use client";

import { useEffect, useMemo } from "react";
import { BoxGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4, ShaderMaterial } from "three";
import noise from "@/shaders/noise.glsl";
import fragment from "@/shaders/city.frag";
import vertex from "@/shaders/city.vert";
import { random } from "@/lib/web";
import { shared } from "./uniforms";

const GROUND = -44;
const BLOCK = 7.4;
const DEPTH = 25;

/** A city of instanced boxes, one draw call. Its windows live in the shader. */
export default function City({ columns }: { columns: number }) {
  const city = useMemo(() => {
    const next = random(77);
    const boxes: Matrix4[] = [];
    const seeds: number[] = [];
    const turn = new Matrix4().makeRotationY(0.32);
    const box = (x: number, z: number, width: number, height: number, depth: number, seed: [number, number]) => {
      boxes.push(new Matrix4().makeScale(width, height, depth).setPosition(x, 0, z).premultiply(turn));
      seeds.push(...seed);
    };
    for (let row = 0; row < DEPTH; row++) {
      for (let column = 0; column < columns; column++) {
        const x = (column - columns / 2 + 0.5) * BLOCK + (next() - 0.5) * 1.4;
        const z = -8 - row * BLOCK + (next() - 0.5) * 1.4;
        // Taller towers gather away from the camera.
        const tall = Math.pow(next(), 2.6);
        const height = 6 + next() * 7 + tall * (8 + row * 0.95);
        const width = 3.4 + next() * 2.2;
        const depth = 3.4 + next() * 2.2;
        const seed: [number, number] = [next(), next()];
        box(x, z, width, height, depth, seed);
        // Some step back towards the top, a few carry a mast.
        if (tall > 0.18) box(x, z, width * 0.66, height * (1.16 + next() * 0.14), depth * 0.66, seed);
        if (tall > 0.62) box(x, z, 0.09, height * 1.42, 0.09, [0.7, 0]);
      }
    }
    const geometry = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    geometry.setAttribute("aSeed", new InstancedBufferAttribute(new Float32Array(seeds), 2));
    const material = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: noise + fragment,
      uniforms: { ...shared },
    });
    const mesh = new InstancedMesh(geometry, material, boxes.length);
    boxes.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    mesh.position.y = GROUND;
    mesh.frustumCulled = false;
    return mesh;
  }, [columns]);

  useEffect(
    () => () => {
      city.geometry.dispose();
      (city.material as ShaderMaterial).dispose();
      city.dispose();
    },
    [city]
  );

  return <primitive object={city} dispose={null} />;
}
