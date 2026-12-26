"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  DataTexture,
  Euler,
  FloatType,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Matrix4,
  PlaneGeometry,
  Raycaster,
  RGBAFormat,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  type Group,
} from "three";
import { createLivingWeb, type Curve } from "@/lib/livingWeb";
import type { Quality } from "@/lib/quality";
import { stage } from "@/lib/stage";
import type { Push, Vec3 } from "@/lib/threadSolver";
import { random } from "@/lib/web";
import dewFragment from "@/shaders/dew.frag";
import dewVertex from "@/shaders/dew.vert";
import packetFragment from "@/shaders/packet.frag";
import packetVertex from "@/shaders/packet.vert";
import silkFragment from "@/shaders/silk.frag";
import silkVertex from "@/shaders/silk.vert";
import thread from "@/shaders/thread.glsl";
import { shared } from "./uniforms";

const RADIUS = 8;
const STEPS = 10;
const MAX_PACKETS = 6;
const TEXTURE_WIDTH = 64;
/** The left side of the web runs away from the visitor, behind the words. */
const TILT = new Euler(-0.16, -0.42, 0.05);

const DOWN = new Vector3(0, -1, 0).applyMatrix4(new Matrix4().makeRotationFromEuler(TILT).invert());

interface Packet {
  road: Curve;
  /** Runs the curve from its last point to its first. */
  back: boolean;
  t: number;
  speed: number;
  rest: number;
}

/** A strip of STEPS quads. x is the place along the curve, y the side. */
function ribbon() {
  const position = new Float32Array((STEPS + 1) * 6);
  const index: number[] = [];
  for (let i = 0; i <= STEPS; i++) {
    position.set([i / STEPS, -1, 0, i / STEPS, 1, 0], i * 6);
    if (i < STEPS) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  }
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setIndex(index);
  return geometry;
}

function quad() {
  const geometry = new InstancedBufferGeometry();
  const plane = new PlaneGeometry(2, 2);
  geometry.index = plane.index;
  geometry.setAttribute("position", plane.getAttribute("position"));
  return geometry;
}

const instanced = (values: number[], size: number) => new InstancedBufferAttribute(new Float32Array(values), size);

function build(quality: Quality) {
  const web = createLivingWeb({
    seed: 21,
    pace: 1 / quality.steps,
    spokes: quality.spokes,
    rings: quality.rings,
    strays: quality.strays,
    loose: quality.loose,
    dew: quality.dew,
    radius: RADIUS,
    gravity: DOWN.clone().multiplyScalar(9.8).toArray() as Vec3,
  });
  const { solver, curves, dew } = web;

  // The solver writes straight into the texture the shaders read.
  const height = Math.ceil(solver.count / TEXTURE_WIDTH);
  const pixels = new Float32Array(TEXTURE_WIDTH * height * 4);
  const texture = new DataTexture(pixels, TEXTURE_WIDTH, height, RGBAFormat, FloatType);

  const packets = Array.from({ length: MAX_PACKETS }, () => new Vector4(0, 0, 0, 0));
  const uniforms = { ...shared, uPoints: { value: texture }, uPackets: { value: packets } };

  const silk = ribbon();
  silk.setAttribute("aPoints", instanced(curves.flatMap(({ points }) => points), 3));
  silk.setAttribute("aLook", instanced(curves.flatMap((c) => [c.width, c.alpha, c.seed, c.slack ? 1 : 0]), 4));
  const drops = quad();
  drops.setAttribute("aPoints", instanced(dew.flatMap(({ curve }) => curve.points), 3));
  drops.setAttribute("aDrop", instanced(dew.flatMap(({ size, phase }) => [size, phase]), 2));
  const lights = quad();
  lights.setAttribute("aIndex", instanced(packets.map((_, i) => i), 1));

  const look = { uniforms, transparent: true, depthWrite: false, side: 2 } as const;
  return {
    web,
    pixels,
    texture,
    packets,
    geometries: { silk, drops, lights },
    materials: {
      silk: new ShaderMaterial({ ...look, vertexShader: thread + silkVertex, fragmentShader: silkFragment }),
      drops: new ShaderMaterial({
        ...look,
        uniforms: { ...uniforms, uDown: { value: DOWN } },
        vertexShader: thread + dewVertex,
        fragmentShader: dewFragment,
      }),
      lights: new ShaderMaterial({
        ...look,
        vertexShader: packetVertex,
        fragmentShader: packetFragment,
        blending: AdditiveBlending,
      }),
    },
  };
}

/** Where the hub sits on the screen, and how large the web is. */
function layout(width: number, height: number) {
  const portrait = width < 768;
  const view = 2 * 10 * Math.tan(Math.PI / 8);
  const across = (view * width) / height;
  return {
    x: ((portrait ? 0.86 : 0.72) - 0.5) * across,
    y: (0.5 - (portrait ? 0.24 : 0.36)) * view,
    scale: Math.max(portrait ? 5.4 : 7, across * 0.56) / RADIUS,
  };
}

/** The web in the hero: silk, dew and the light that runs along it. */
export default function LivingWeb({ quality }: { quality: Quality }) {
  const group = useRef<Group>(null);
  const parts = useMemo(() => build(quality), [quality]);

  useEffect(
    () => () => {
      Object.values(parts.geometries).forEach((geometry) => geometry.dispose());
      Object.values(parts.materials).forEach((material) => material.dispose());
      parts.texture.dispose();
    },
    [parts]
  );

  const live = useMemo(() => {
    const next = random(3);
    const roads = [...parts.web.roads.values()];
    const packets: Packet[] = Array.from({ length: quality.packets }, () => {
      const choices = roads[Math.floor(next() * roads.length)];
      return { road: choices[0], back: false, t: next(), speed: 2 + next() * 1.6, rest: next() * 2 };
    });
    return {
      next,
      packets,
      push: { x: 0, y: 0, vx: 0, vy: 0, radius: 0.95, strength: 0 } satisfies Push as Push,
      ray: new Raycaster(),
      spot: new Vector3(),
      ndc: new Vector2(),
      toLocal: new Matrix4(),
      wait: 3,
    };
  }, [parts, quality.packets]);

  useFrame(({ camera, size }, frameDelta) => {
    if (!group.current || stage.hero >= 1) return;
    const delta = Math.min(frameDelta, 0.05);
    const { solver, roads } = parts.web;
    const { data } = solver;
    const { push, packets, next } = live;

    const { x, y, scale } = layout(size.width, size.height);
    group.current.position.set(x, y, 0);
    group.current.scale.setScalar(scale);
    group.current.updateMatrixWorld();
    live.toLocal.copy(group.current.matrixWorld).invert();

    /** Where a place on the screen meets the plane of the web. */
    const reach = (px: number, py: number) => {
      live.ray.setFromCamera(live.ndc.set((px / size.width) * 2 - 1, 1 - (py / size.height) * 2), camera);
      const { origin, direction } = live.ray.ray.applyMatrix4(live.toLocal);
      return live.spot.copy(origin).addScaledVector(direction, -origin.z / direction.z);
    };

    const { pointer } = stage;
    const spot = reach(pointer.x, pointer.y);
    if (push.strength < 0.02) {
      push.x = spot.x;
      push.y = spot.y;
    }
    const ease = 1 - Math.exp(-delta * 28);
    const before = [push.x, push.y];
    push.x += (spot.x - push.x) * ease;
    push.y += (spot.y - push.y) * ease;
    if (delta > 0) {
      push.vx = (push.x - before[0]) / delta;
      push.vy = (push.y - before[1]) / delta;
    }
    push.strength += ((pointer.active ? 1 : 0) - push.strength) * (1 - Math.exp(-delta * 9));

    for (const pluck of stage.plucks.splice(0)) {
      const { x: px, y: py } = reach(pluck.x, pluck.y);
      solver.pluck(px, py, 0.8, -17);
    }

    // Left alone, the web is still touched by the rain now and then.
    live.wait -= delta;
    if (live.wait < 0) {
      live.wait = 1.6 + next() * 2.6;
      const angle = next() * Math.PI * 2;
      const far = Math.sqrt(next()) * RADIUS * 0.8;
      solver.pluck(Math.cos(angle) * far, Math.sin(angle) * far, 0.4, -5);
    }

    solver.update(delta, push);

    packets.forEach((packet, i) => {
      const place = parts.packets[i];
      if (packet.rest > 0) {
        packet.rest -= delta;
        place.w = Math.max(0, place.w - delta * 4);
        return;
      }
      const [a, m, b] = packet.road.points.map((id) => id * 4);
      const length = Math.hypot(data[b] - data[a], data[b + 1] - data[a + 1], data[b + 2] - data[a + 2]);
      packet.t += (packet.speed * delta) / Math.max(length, 0.2);
      place.w = Math.min(1, place.w + delta * 5);
      const t = Math.min(1, packet.t);
      const u = packet.back ? 1 - t : t;
      const along = (axis: number) => {
        const pull = 2 * data[m + axis] - (data[a + axis] + data[b + axis]) / 2;
        return (1 - u) * (1 - u) * data[a + axis] + 2 * u * (1 - u) * pull + u * u * data[b + axis];
      };
      place.set(along(0), along(1), along(2), place.w);
      if (packet.t < 1) return;

      // It arrives, the crossing gives a little, and it picks another road.
      const node = packet.road.points[packet.back ? 0 : 2];
      solver.pluck(data[node * 4], data[node * 4 + 1], 0.3, -1.6);
      // Spokes are the main roads: they come twice, so it crosses the whole web.
      const onward = (roads.get(node) ?? []).filter((road) => road !== packet.road);
      const choices = [...onward, ...onward.filter(({ width }) => width > 0.02)];
      packet.road = choices[Math.floor(next() * choices.length)] ?? packet.road;
      packet.back = packet.road.points[2] === node;
      packet.t = 0;
      if (next() < 0.12) packet.rest = 0.6 + next() * 1.4;
    });

    parts.pixels.set(data);
    parts.texture.needsUpdate = true;
  });

  return (
    <group ref={group} rotation={TILT}>
      <mesh geometry={parts.geometries.silk} material={parts.materials.silk} frustumCulled={false} renderOrder={20} />
      <mesh geometry={parts.geometries.drops} material={parts.materials.drops} frustumCulled={false} renderOrder={21} />
      <mesh geometry={parts.geometries.lights} material={parts.materials.lights} frustumCulled={false} renderOrder={22} />
    </group>
  );
}
