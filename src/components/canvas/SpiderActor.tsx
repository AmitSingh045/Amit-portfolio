"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, Matrix4, Quaternion, Vector3 } from "three";
import { Spider, type Box, type World } from "@/lib/spider";
import { route } from "@/lib/route";
import { now, pulse, stage } from "@/lib/stage";
import { opening, openingWanted, playOpening, startOpening } from "./opening";
import { buildSpider } from "./spiderModel";
import { shared } from "./uniforms";

const UP = new Vector3(0, 1, 0);
const FORWARD = new Vector3(0, 0, 1);
/** Seconds between the pulses it sends out by itself in the About chapter. */
const SENSE = 4.2;

/** Draws the spider, and tells it what is happening on the page. */
export default function SpiderActor() {
  const model = useMemo(buildSpider, []);
  useEffect(() => () => model.dispose(), [model]);

  const spider = useRef<Spider | null>(null);
  const memory = useRef({ scroll: 0, x: 0, y: 0, speed: 0, sense: 1 });
  const tools = useMemo(
    () => ({
      matrix: new Matrix4(),
      from: new Vector3(),
      to: new Vector3(),
      scale: new Vector3(),
      turn: new Quaternion(),
    }),
    []
  );

  // Before the first frame, so not even an early key press is missed.
  useLayoutEffect(() => {
    memory.current.scroll = window.scrollY;
    if (openingWanted()) return startOpening();
  }, []);

  useFrame((_, delta) => {
    const { width, height } = stage.view;
    const last = memory.current;
    const { pointer, interest, hover } = stage;
    const toX = (x: number) => x - width / 2;
    const toY = (y: number) => height / 2 - y;

    const moved = Math.hypot(pointer.x - last.x, pointer.y - last.y) / Math.max(delta, 1 / 240);
    last.speed += (moved - last.speed) * 0.4;
    last.x = pointer.x;
    last.y = pointer.y;

    let box: Box | null = null;
    if (hover?.isConnected) {
      const { left, right, top, bottom } = hover.getBoundingClientRect();
      // Large pictures and fields are ground to stand on, not things to point at.
      if (bottom - top < height * 0.4) box = { left: toX(left), right: toX(right), top: toY(top), bottom: toY(bottom) };
    }

    const post = stage.resting ? null : stage.post;
    if (post) box = null;
    const idle = post ? 0 : now() - interest.at;
    const world: World = {
      width,
      height,
      size: width < 768 ? 0.72 : 1,
      pointer: {
        x: toX(post?.x ?? interest.x),
        y: toY(post?.y ?? interest.y),
        active: post ? true : interest.touch ? idle < 3 : pointer.active,
      },
      pointerSpeed: post ? 0 : last.speed,
      idle,
      patience: interest.touch ? 3 : 8,
      hover: box,
      working: post !== null,
      scrolled: stage.scroll - last.scroll,
      progress: stage.progress,
      resting: stage.resting,
    };
    last.scroll = stage.scroll;

    if (!spider.current) {
      spider.current = new Spider(world);
      if (opening.running) {
        const portrait = width < 768;
        spider.current.drop(world, width * (portrait ? 0.24 : 0.12), height * (portrait ? 0.3 : 0.1));
      }
    }
    const creature = spider.current;
    const { position, legs } = creature;
    const { uniforms } = model;

    if (opening.running) {
      playOpening(delta, position[0] + width / 2, position[1] + height / 2);
      if (!opening.running) creature.release();
      stage.taps.length = 0;
    }
    for (const tap of stage.taps.splice(0)) {
      // A tap on a button is for the button. The spider only points at it.
      if (!stage.resting && !box) creature.leapTo(world, toX(tap.x), toY(tap.y));
    }

    creature.update(delta, world);
    if (creature.landed) stage.plucks.push({ x: position[0] + width / 2, y: height / 2 - position[1] });

    const about = document.getElementById("about")?.getBoundingClientRect();
    last.sense -= delta;
    if (about && about.top < height * 0.6 && about.bottom > height * 0.3 && last.sense < 0) {
      last.sense = SENSE;
      pulse(position[0] + width / 2, height / 2 - position[1] + stage.scroll);
    }

    // Body, leaning into its movement.
    const { size } = world;
    const { body, eye, bones, joints, pool } = model;
    body.position.set(position[0], position[1], position[2]);
    body.scale.setScalar(size);
    body.rotation.set(0, 0, creature.heading - Math.PI / 2);
    const pace = MathUtils.clamp(Math.hypot(creature.velocity[0], creature.velocity[1]) / 900, 0, 1);
    body.rotateX(-0.1 - pace * 0.3);
    tools.turn.copy(body.quaternion).invert();
    tools.to.set(creature.gaze[0], creature.gaze[1], creature.gaze[2]).applyQuaternion(tools.turn).normalize();
    eye.quaternion.setFromUnitVectors(FORWARD, tools.to);

    const place = (index: number, a: Float32Array, b: Float32Array, thickness: number) => {
      tools.from.fromArray(a);
      tools.to.fromArray(b).sub(tools.from);
      const length = tools.to.length();
      tools.turn.setFromUnitVectors(UP, tools.to.divideScalar(length || 1));
      tools.scale.set(thickness * size, length, thickness * size);
      bones.setMatrixAt(index, tools.matrix.compose(tools.from, tools.turn, tools.scale));
    };
    const joint = (index: number, at: Float32Array, radius: number) => {
      tools.matrix.makeScale(radius * size, radius * size, radius * size).setPosition(at[0], at[1], at[2]);
      joints.setMatrixAt(index, tools.matrix);
    };
    legs.forEach((leg, i) => {
      place(i * 2, leg.hip, leg.knee, 2.7);
      place(i * 2 + 1, leg.knee, leg.foot, 1.9);
      joint(i * 3, leg.hip, 3.1);
      joint(i * 3 + 1, leg.knee, 2.6);
      joint(i * 3 + 2, leg.foot, 1.5);
      // Each foot on the ground stands on a thread that only its light shows.
      if (leg.planted) {
        const x = Math.cos(leg.strand) * 74 * size;
        const y = Math.sin(leg.strand) * 74 * size;
        uniforms.uFrom.value[i + 1].set(leg.foot[0] - x, leg.foot[1] - y, 0);
        uniforms.uTo.value[i + 1].set(leg.foot[0] + x, leg.foot[1] + y, 0);
      }
      const show = uniforms.uShow.value[i + 1];
      show.set(show.x + ((leg.planted ? 0.75 : 0) - show.x) * Math.min(1, delta * 16), 1);
    });
    bones.instanceMatrix.needsUpdate = true;
    joints.instanceMatrix.needsUpdate = true;

    // The thread leaves from the end of its tail.
    const tail = 45 * size;
    uniforms.uFrom.value[0].set(
      position[0] - Math.cos(creature.heading) * tail,
      position[1] - Math.sin(creature.heading) * tail,
      position[2]
    );
    uniforms.uTo.value[0].set(creature.anchor[0], creature.anchor[1], 0);
    uniforms.uShow.value[0].set(creature.thread * 0.85 * (1 - route.reach), 0);

    const { mode } = creature;
    const rise = MathUtils.clamp((position[2] / size - 17) / 180, 0, 1);
    pool.position.set(position[0], position[1], -1);
    pool.scale.setScalar(150 * size * (1 + rise * 0.4));
    uniforms.uHeight.value = rise;
    uniforms.uGlow.value = 0.35 + 0.65 * creature.shutter;
    uniforms.uShutter.value = creature.shutter;
    // Over the busy city of the hero, and in the dark of About, it needs more light.
    const early = about ? MathUtils.smoothstep(about.bottom, height * 0.2, height * 0.8) : 0;
    uniforms.uBright.value = 1 + 0.75 * early;
    uniforms.uLit.value = opening.running ? 1 - opening.closed.value * (1 - opening.lit.value * 0.6) : 1 + 0.9 * early;

    // Tells the rest of the scene where its light is.
    const unit = model.root.getWorldScale(tools.scale).x;
    uniforms.uUnit.value = unit;
    const strength = mode === "hang" ? 0.8 : 1;
    shared.uSpider.value.set(
      position[0] * unit,
      position[1] * unit,
      (position[2] + 14 * size) * unit - 10,
      strength * (0.5 + 0.5 * creature.shutter)
    );
  });

  return <primitive object={model.root} dispose={null} />;
}
