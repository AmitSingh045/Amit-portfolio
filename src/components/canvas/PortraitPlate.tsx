"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  CanvasTexture,
  MathUtils,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  type Group,
  type Texture,
} from "three";
import fragment from "@/shaders/portrait.frag";
import vertex from "@/shaders/portrait.vert";
import { createWeb } from "@/lib/web";
import { now, stage } from "@/lib/stage";
import { shared } from "./uniforms";

const TILT = MathUtils.degToRad(8);

/** The initials in front of a web, in greys. The shader turns it into ink. */
function drawnPlate(initials: string): CanvasTexture {
  const width = 640;
  const height = 800;
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const context = canvas.getContext("2d");
  if (context) {
    const light = context.createRadialGradient(width * 0.3, height * 0.24, 0, width * 0.3, height * 0.24, height * 0.95);
    light.addColorStop(0, "#5a5a5a");
    light.addColorStop(0.55, "#1e1e1e");
    light.addColorStop(1, "#060606");
    context.fillStyle = light;
    context.fillRect(0, 0, width, height);

    const { nodes } = createWeb({ seed: 8, spokes: 13, rings: 8, hub: 0.07, wear: 0.4 });
    const at = ([x, y]: readonly [number, number]) => [width * 0.74 + x * 760, height * 0.2 + y * 760] as const;
    context.strokeStyle = "#8c8c8c";
    context.lineWidth = 4;
    context.beginPath();
    nodes[0].forEach((node, i) => {
      context.moveTo(...at(node));
      context.lineTo(...at(nodes[nodes.length - 1][i]));
    });
    for (const ring of nodes) {
      ring.forEach((node, i) => {
        const [bx, by] = at(ring[(i + 1) % ring.length]);
        const [ax, ay] = at(node);
        context.moveTo(ax, ay);
        context.quadraticCurveTo((ax + bx) * 0.46 + width * 0.0592, (ay + by) * 0.46 + height * 0.016, bx, by);
      });
    }
    context.stroke();

    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-anybody");
    context.font = `800 440px ${family}`;
    if ("fontStretch" in context) context.fontStretch = "ultra-condensed";
    context.textBaseline = "alphabetic";
    context.shadowColor = "#000";
    context.shadowBlur = 50;
    context.fillStyle = "#fff";
    const drawn = context.measureText(initials).width;
    context.save();
    context.translate(44, height - 60);
    context.scale((width - 88) / drawn, 1);
    context.fillText(initials, 0, 0);
    context.restore();
  }
  return new CanvasTexture(canvas);
}

/**
 * The portrait in About, on a curved plate over the place its HTML version
 * holds. Prints the photo in ink dots, or the drawn plate if there is none.
 */
export default function PortraitPlate() {
  const group = useRef<Group>(null);
  const [image, setImage] = useState<{ texture: Texture; ratio: number; photo: boolean } | null>(null);
  const state = useRef({ swing: 0, speed: 0, touch: 0, arrive: 0, wobble: 0, scroll: 0, struck: 0 });

  const { geometry, material } = useMemo(
    () => ({
      // Its origin is the edge it hangs from.
      geometry: new BoxGeometry(1, 1, 1, 24, 24, 1).translate(0, -0.5, 0),
      material: new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          ...shared,
          uImage: { value: null },
          uSize: { value: new Vector2(1, 1) },
          uCover: { value: new Vector2(1, 1) },
          uDent: { value: new Vector2(0.5, 0.5) },
          uCell: { value: 4 },
          uTouch: { value: 0 },
          uWobble: { value: 0 },
          uArrive: { value: 0 },
          uPhoto: { value: 0 },
        },
        transparent: true,
      }),
    }),
    []
  );
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  // Loaded when the chapter comes near, and freed when the scene goes.
  useEffect(() => {
    const frame = document.querySelector<HTMLElement>("[data-portrait]");
    if (!frame) return;
    let live = true;
    let texture: Texture | null = null;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const show = (loaded: Texture, ratio: number, photo: boolean) => {
          texture = loaded;
          if (live) setImage({ texture, ratio, photo });
          else loaded.dispose();
        };
        const picture = frame.querySelector("img");
        if (picture) {
          new TextureLoader().load(picture.src, (loaded) => {
            show(loaded, loaded.image.width / loaded.image.height, true);
          });
        } else {
          document.fonts.ready.then(() => show(drawnPlate(frame.dataset.portrait ?? ""), 0.8, false));
        }
      },
      { rootMargin: "100% 0px" }
    );
    observer.observe(frame);
    return () => {
      live = false;
      observer.disconnect();
      texture?.dispose();
    };
  }, []);

  // The HTML version steps aside only once this one can take its place.
  useEffect(() => {
    const frame = document.querySelector<HTMLElement>("[data-portrait]");
    if (!image || !frame) return;
    material.uniforms.uImage.value = image.texture;
    material.uniforms.uPhoto.value = image.photo ? 1 : 0;
    frame.dataset.printed = "";
    return () => {
      delete frame.dataset.printed;
    };
  }, [image, material]);

  useFrame(({ size }, frameDelta) => {
    const frame = document.querySelector<HTMLElement>("[data-portrait]");
    if (!group.current || !frame || !image) return;
    const { left, top, width, height } = frame.getBoundingClientRect();
    const near = top < size.height * 1.2 && top + height > -size.height * 0.2;
    group.current.visible = near;
    const plate = state.current;
    const delta = Math.min(frameDelta, 0.05);
    const scrolled = stage.scroll - plate.scroll;
    plate.scroll = stage.scroll;
    if (!near) return;

    const { uSize, uCover, uDent, uTouch, uWobble, uArrive, uCell } = material.uniforms;
    uSize.value.set(width, height);
    uCell.value = size.width < 768 ? 6 : 4;
    const ratio = width / height;
    uCover.value.set(Math.min(1, ratio / image.ratio), Math.min(1, image.ratio / ratio));

    const { pointer, pulses } = stage;
    const u = (pointer.x - left) / width;
    const v = 1 - (pointer.y - top) / height;
    const over = pointer.active && u > 0 && u < 1 && v > 0 && v < 1;
    plate.touch = MathUtils.damp(plate.touch, over ? 1 : 0, 7, delta);
    if (over) uDent.value.set(u, v);
    uTouch.value = plate.touch;

    // A click on the plate rings it.
    const ring = pulses[pulses.length - 1];
    if (over && ring && ring.start > plate.struck && now() - ring.start < 0.1) {
      plate.struck = ring.start;
      plate.wobble = 1;
    }
    plate.wobble = MathUtils.damp(plate.wobble, 0, 3.2, delta);
    uWobble.value = plate.wobble;

    const seen = top < size.height * 0.82;
    plate.arrive = MathUtils.damp(plate.arrive, seen ? 1 : 0, 2.6, delta);
    uArrive.value = plate.arrive;

    plate.speed += (-plate.swing * 46 - plate.speed * 3.4 + MathUtils.clamp(scrolled, -60, 60) * 0.32) * delta;
    plate.swing += plate.speed * delta;

    const leanX = pointer.active ? MathUtils.clamp((pointer.x - left - width / 2) / size.width, -0.5, 0.5) : 0;
    const leanY = pointer.active ? MathUtils.clamp((pointer.y - top - height / 2) / size.height, -0.5, 0.5) : 0;
    const { rotation, position } = group.current;
    rotation.x = MathUtils.damp(rotation.x, leanY * 2 * TILT + plate.swing, 5, delta);
    rotation.y = MathUtils.damp(rotation.y, leanX * 2 * TILT, 5, delta);
    // Hangs from its upper edge.
    position.set(left + width / 2 - size.width / 2, size.height / 2 - top, -8);
  });

  return (
    <group ref={group} visible={false}>
      <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={40} />
    </group>
  );
}
