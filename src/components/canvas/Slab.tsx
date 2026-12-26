"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  Matrix4,
  ShaderMaterial,
  type Group,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { outline, RELIEF_HEIGHT, reliefs, SLAB_THICKNESS, type Stroke } from "@/lib/stackGeometry";
import { palette } from "@/lib/shaderParams";
import { createGradient, rgb, updateGradient } from "./gradientMaterial";
import type { StackFrame } from "./stackFrame";

const LINE_WIDTH = 0.008;

/**
 * A rounded box, built directly: the outline is convex, so its top is a fan.
 * The underside is never seen and is left out. Group 0 is the top, 1 the sides.
 */
function slabGeometry() {
  const rim = outline(8);
  const h = SLAB_THICKNESS / 2;
  const positions: number[] = [];
  const normals: number[] = [];

  rim.forEach(([ax, az], i) => {
    const [bx, bz] = rim[(i + 1) % rim.length];
    positions.push(0, h, 0, bx, h, bz, ax, h, az);
    normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
  });
  const topCount = positions.length / 3;

  rim.forEach(([ax, az], i) => {
    const [bx, bz] = rim[(i + 1) % rim.length];
    const length = Math.hypot(bx - ax, bz - az);
    const normal = [(bz - az) / length, 0, (ax - bx) / length];
    positions.push(ax, h, az, bx, h, bz, bx, -h, bz, ax, h, az, bx, -h, bz, ax, -h, az);
    for (let n = 0; n < 6; n++) normals.push(...normal);
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.addGroup(0, topCount, 0);
  geometry.addGroup(topCount, positions.length / 3 - topCount, 1);
  return geometry;
}

function bars({ points, closed }: Stroke): BufferGeometry[] {
  const count = closed ? points.length : points.length - 1;
  return Array.from({ length: count }, (_, i) => {
    const [ax, az] = points[i];
    const [bx, bz] = points[(i + 1) % points.length];
    const length = Math.hypot(bx - ax, bz - az);
    return new BoxGeometry(length + LINE_WIDTH, 0.35, LINE_WIDTH).applyMatrix4(
      new Matrix4().makeRotationY(-Math.atan2(bz - az, bx - ax)).setPosition((ax + bx) / 2, 0.175, (az + bz) / 2)
    );
  });
}

/** Unit height. The slab scales it up as the stack opens. */
function reliefGeometry(index: number) {
  return merge(reliefs[index].flatMap((stroke) => bars(stroke).map((bar) => bar.translate(0, (stroke.lift ?? 0) * 0.36, 0))));
}

/** The solid discs of the database layer, inside their outlines. */
const discGeometry = () =>
  merge([0, 1, 2].map((i) => new CylinderGeometry(0.297, 0.297, 0.3, 48).translate(0, 0.15 + i * 0.36, 0)));

function merge(parts: BufferGeometry[]) {
  const merged = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return merged;
}

const solidVertex = /* glsl */ `
  varying vec3 vNormalLocal;
  varying vec3 vPos;
  void main() {
    vNormalLocal = normal;
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

// Matte, with one fixed light: tops brightest, right side darkest.
const solidFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uEdge;
  uniform vec3 uInk;
  uniform float uDim;
  uniform float uBottom;
  varying vec3 vNormalLocal;
  varying vec3 vPos;
  void main() {
    vec3 n = normalize(vNormalLocal);
    float shade = 0.62 + 0.38 * max(n.y, 0.0) + 0.3 * max(n.z, 0.0);
    vec3 color = uColor * shade;
    float px = fwidth(vPos.y);
    color = mix(color, uEdge, 1.0 - smoothstep(px, px * 2.0, vPos.y - uBottom));
    gl_FragColor = vec4(mix(uInk, color, uDim), 1.0);
  }`;

function solid(color: string, edge: string, bottom: number) {
  return new ShaderMaterial({
    vertexShader: solidVertex,
    fragmentShader: solidFragment,
    uniforms: {
      uColor: { value: rgb(color) },
      uEdge: { value: rgb(edge) },
      uInk: { value: rgb(palette.ink) },
      uDim: { value: 1 },
      uBottom: { value: bottom },
    },
  });
}

export default function Slab({ index, frame }: { index: number; frame: RefObject<StackFrame> }) {
  const group = useRef<Group>(null);
  const relief = useRef<Group>(null);
  const hasDiscs = index === 3;

  const parts = useMemo(
    () => ({
      body: slabGeometry(),
      relief: reliefGeometry(index),
      face: createGradient("slab", index * 0.21),
      side: solid(palette.slab, palette.edge, -SLAB_THICKNESS / 2),
      line: solid(palette.bone, palette.bone, -1),
      discs: discGeometry(),
      disc: solid(palette.edge, palette.edge, -1),
    }),
    [index]
  );

  useEffect(() => () => Object.values(parts).forEach((part) => part.dispose()), [parts]);

  useFrame(() => {
    const { levels, open, light, dim, phase, pointer, time } = frame.current;
    if (!group.current || !relief.current) return;
    const y = levels[index];
    group.current.position.y = y;
    relief.current.scale.y = RELIEF_HEIGHT * (0.3 + 0.7 * Math.min(1, Math.max(0, open)));

    updateGradient(parts.face, time, pointer, phase);
    const distance = light.y - y - SLAB_THICKNESS / 2;
    parts.face.uniforms.uLight.value = light.strength * Math.exp(-distance * distance * 60);
    for (const material of [parts.face, parts.side, parts.line, parts.disc]) material.uniforms.uDim.value = dim[index];
  });

  return (
    <group ref={group}>
      <mesh geometry={parts.body} material={[parts.face, parts.side]} />
      <group ref={relief} position-y={SLAB_THICKNESS / 2}>
        <mesh geometry={parts.relief} material={parts.line} />
        {hasDiscs && <mesh geometry={parts.discs} material={parts.disc} />}
      </group>
    </group>
  );
}
