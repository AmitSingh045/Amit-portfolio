"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Mesh,
  ShaderMaterial,
  Texture,
  Vector2,
  Vector3,
  type Camera,
} from "three";
import noise from "@/shaders/noise.glsl";
import fragment from "@/shaders/panel.frag";
import vertex from "@/shaders/panel.vert";
import strandFragment from "@/shaders/strand.frag";
import strandVertex from "@/shaders/strand.vert";
import { GROUND, pagePlace, route, wordsShown, type Spot, type Stop } from "@/lib/route";
import { now, stage } from "@/lib/stage";
import { shared } from "./uniforms";

const MOST = 3;
const TILT = MathUtils.degToRad(8);
/** Seconds until the last thread around a picture is cut. */
const UNWRAP = 1.5;
const LAYERS = 10;

/** Decoded away from the main thread, so a picture never costs a frame. */
async function loadTexture(url: string, signal: AbortSignal): Promise<Texture> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  const bitmap = await createImageBitmap(await response.blob(), { imageOrientation: "flipY" });
  const texture = new Texture(bitmap);
  texture.flipY = false;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  texture.addEventListener("dispose", () => bitmap.close());
  return texture;
}

/** One hanging picture, with its own movement. */
class Panel {
  readonly root = new Group();
  readonly mirror: Mesh | null;
  readonly material: ShaderMaterial;
  private readonly mesh: Mesh;
  private request: AbortController | null = null;
  private texture: Texture | null = null;
  private element: HTMLElement | null = null;
  private wrap = 1;
  private touch = 0;
  private wobble = 0;
  private struck = 0;
  private swing = 0;
  private speed = 0;
  private wasOpen = false;
  private readonly middle = new Vector3();

  constructor(
    geometry: BoxGeometry,
    readonly index: number
  ) {
    this.material = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: noise + fragment,
      uniforms: {
        ...shared,
        uImage: { value: null },
        uInk: { value: 0 },
        uReady: { value: 0 },
        uWrap: { value: 1 },
        uTilt: { value: new Vector2() },
        uDeep: { value: 0 },
        uSize: { value: new Vector2(1, 1) },
        uUnit: { value: 1 },
        uDent: { value: new Vector2(0.5, 0.5) },
        uTouch: { value: 0 },
        uWobble: { value: 0 },
      },
    });
    this.mesh = new Mesh(geometry, this.material);
    this.root.add(this.mesh);
    this.mesh.frustumCulled = false;
    // The billboard also shines on the wet street.
    this.mirror = index === 0 ? new Mesh(geometry, this.material) : null;
    if (this.mirror) this.mirror.frustumCulled = false;
  }

  /** Fetches the small picture, then the large one. Frees both when not wanted. */
  want(element: HTMLElement | null, large: boolean) {
    if (element === this.element) return;
    this.drop();
    this.element = element;
    if (!element) return;
    const { large: full, small } = element.dataset;
    this.material.uniforms.uInk.value = full ? 0 : 1;
    const files = [small, large || !small ? full : undefined].filter((url) => url !== undefined);
    const request = new AbortController();
    this.request = request;
    void (async () => {
      for (const file of files) {
        const texture = await loadTexture(file, request.signal);
        if (request.signal.aborted) {
          texture.dispose();
          return;
        }
        this.texture?.dispose();
        this.texture = texture;
        this.material.uniforms.uImage.value = texture;
        this.material.uniforms.uReady.value = 1;
      }
    })().catch(() => {
      // Without the picture the page shows its own again.
      if (!request.signal.aborted) element.dataset.failed = "";
    });
  }

  drop() {
    this.request?.abort();
    this.request = null;
    this.texture?.dispose();
    this.texture = null;
    if (this.element) this.element.style.transform = "";
    this.element = null;
    this.wrap = 1;
    this.material.uniforms.uImage.value = null;
    this.material.uniforms.uReady.value = 0;
  }

  update(stop: Stop, spot: Spot, at: number, camera: Camera, delta: number) {
    const { uniforms } = this.material;
    const { pointer, view, pulses } = stage;
    const open = stage.open === spot.element;
    this.root.visible = !open && !("failed" in spot.element.dataset);
    if (this.mirror) this.mirror.visible = this.root.visible;
    uniforms.uSize.value.set(spot.width, spot.height);
    uniforms.uUnit.value = spot.unit;

    // The HTML button lies over the panel, wherever the camera sees it.
    const here = route.current === at;
    this.middle.set(0, -spot.height / 2, 0).applyMatrix4(this.root.matrixWorld);
    const depth = -this.middle.clone().applyMatrix4(camera.matrixWorldInverse).z;
    this.middle.project(camera);
    const x = (this.middle.x * 0.5 + 0.5) * view.width;
    const y = (0.5 - this.middle.y * 0.5) * view.height;
    const lens = 2 * Math.tan(MathUtils.degToRad(route.field / 2));
    const scale = ((spot.width / spot.unit) * (spot.unit * view.height)) / (lens * Math.max(1, depth)) / spot.rect.width;
    const width = spot.rect.width * scale;
    const height = spot.rect.height * scale;
    if (here && depth > 4 && !open) {
      const page = pagePlace(stop, spot, stage.scroll);
      const left = x - (page.x + spot.rect.width / 2);
      const top = y - (page.y + spot.rect.height / 2);
      spot.element.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) scale(${scale.toFixed(4)})`;
    } else if (!here && spot.element.style.transform) {
      spot.element.style.transform = "";
    }

    const u = (pointer.x - x) / width + 0.5;
    const v = 0.5 - (pointer.y - y) / height;
    const over = here && pointer.active && stage.hover === spot.element;
    this.touch = MathUtils.damp(this.touch, over ? 1 : 0, 7, delta);
    if (over) uniforms.uDent.value.set(u, v);
    uniforms.uTouch.value = this.touch;

    // It rings when it is clicked, and when it comes back to its threads.
    const ring = pulses[pulses.length - 1];
    if ((over && ring && ring.start > this.struck && now() - ring.start < 0.1) || (this.wasOpen && !open)) {
      this.struck = now();
      this.wobble = 1;
    }
    this.wasOpen = open;
    this.wobble = MathUtils.damp(this.wobble, 0, 3, delta);
    uniforms.uWobble.value = this.wobble;

    // The silk is cut when the camera arrives, one picture after the other.
    const ready = uniforms.uReady.value + uniforms.uInk.value > 0;
    const arrived = here && (route.swing > 0.8 || this.wrap < 1);
    if (arrived && ready) this.wrap = Math.max(0, this.wrap - delta / (UNWRAP + this.index * 0.35));
    else if (!here) this.wrap = 1;
    uniforms.uWrap.value = this.wrap;

    const leanX = pointer.active ? MathUtils.clamp((pointer.x - x) / view.width, -0.5, 0.5) * 2 : 0;
    const leanY = pointer.active ? MathUtils.clamp((pointer.y - y) / view.height, -0.5, 0.5) * 2 : 0;
    uniforms.uDeep.value = stop.pinned ? LAYERS : 0;
    const { uTilt } = uniforms;
    uTilt.value.x = MathUtils.damp(uTilt.value.x, leanX + (route.hold - 0.5) * 0.5, 5, delta);
    uTilt.value.y = MathUtils.damp(uTilt.value.y, -leanY, 5, delta);

    // The billboard is bolted to its tower. The others hang and swing.
    const loose = this.index === 0 ? 0.3 : 1;
    const { rotation, position } = this.root;
    const pull = MathUtils.clamp(route.velocity.z + route.velocity.y, -50, 50) * 0.09;
    this.speed += (-this.swing * 30 - this.speed * 2.4 + pull * loose) * delta;
    this.swing += this.speed * delta;
    rotation.x = MathUtils.damp(rotation.x, leanY * TILT * loose, 5, delta) + this.swing * delta * 5;
    rotation.y = MathUtils.damp(rotation.y, spot.turn + leanX * TILT * loose, 5, delta);
    position.copy(spot.top);
    this.root.updateMatrixWorld();
    if (this.mirror) {
      this.mirror.position.set(position.x, 2 * GROUND - position.y, position.z);
      this.mirror.rotation.set(-rotation.x, rotation.y, 0);
      this.mirror.scale.y = -1;
    }
  }

  dispose() {
    this.drop();
    this.material.dispose();
  }
}

/** The screenshots around the four towers, and the threads they hang on. */
export default function Panels({ large }: { large: boolean }) {

  const model = useMemo(() => {
    // Its origin is the edge it hangs from.
    const geometry = new BoxGeometry(1, 1, 1, 28, 20, 1).translate(0, -0.5, 0);
    const panels = Array.from({ length: 4 }, () => Array.from({ length: MOST }, (_, i) => new Panel(geometry, i)));

    // Two threads for each picture that hangs, for the stop in view.
    const count = (MOST - 1) * 2;
    const threads = new BufferGeometry();
    const position: number[] = [];
    const index: number[] = [];
    const faces: number[] = [];
    for (let i = 0; i < count; i++) {
      position.push(0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0);
      index.push(i, i, i, i);
      faces.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
    }
    threads.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    threads.setAttribute("aIndex", new BufferAttribute(new Float32Array(index), 1));
    threads.setIndex(faces);
    const silk = new ShaderMaterial({
      vertexShader: strandVertex,
      fragmentShader: strandFragment,
      defines: { STRANDS: count },
      uniforms: {
        ...shared,
        uFrom: { value: Array.from({ length: count }, () => new Vector3()) },
        uTo: { value: Array.from({ length: count }, () => new Vector3(0, 1, 0)) },
        uShow: { value: Array.from({ length: count }, () => new Vector2()) },
      },
      transparent: true,
      depthWrite: false,
      side: 2,
    });
    const group = new Group();
    for (const panel of panels.flat()) {
      group.add(panel.root);
      if (panel.mirror) group.add(panel.mirror);
    }
    const lines = new Mesh(threads, silk);
    lines.frustumCulled = false;
    lines.renderOrder = 7;
    group.add(lines);
    return { geometry, panels, threads, silk, group };
  }, []);

  useEffect(
    () => () => {
      for (const panel of model.panels.flat()) panel.dispose();
      for (const stop of route.stops) if (stop.words) stop.words.style.opacity = "";
      model.geometry.dispose();
      model.threads.dispose();
      model.silk.dispose();
    },
    [model]
  );

  useFrame(({ camera }, frameDelta) => {
    const delta = Math.min(frameDelta, 0.05);
    model.panels.forEach((panels, at) => {
      const stop = route.stops[at];
      if (stop?.words) {
        const shown = wordsShown(at);
        const opacity = shown === 1 ? "" : shown.toFixed(2);
        if (stop.words.style.opacity !== opacity) stop.words.style.opacity = opacity;
      }
      const wanted = stop && at >= route.first && at <= route.last;
      for (const panel of panels) {
        const spot = stop?.spots[panel.index];
        panel.want(wanted && spot ? spot.element : null, large);
        panel.root.visible = false;
        if (panel.mirror) panel.mirror.visible = false;
        if (route.active && wanted && spot) panel.update(stop, spot, at, camera, delta);
      }
    });

    const { uFrom, uTo, uShow } = model.silk.uniforms;
    const stop = route.stops[route.current];
    (uShow.value as Vector2[]).forEach((show, i) => {
      const panel = model.panels[route.current]?.[1 + (i >> 1)];
      const spot = stop?.spots[1 + (i >> 1)];
      const visible = route.active && panel?.root.visible && spot && camera.position.z - spot.top.z > 7;
      show.set(visible ? 0.75 * route.fade : 0, 0);
      if (!visible) return;
      const from = uFrom.value[i] as Vector3;
      from.set((i % 2 ? 0.42 : -0.42) * spot.width, 0, 0).applyMatrix4(panel.root.matrixWorld);
      // Those below the billboard hang from its edge, the others from the roof.
      const [board] = stop.spots;
      if (spot.top.y < board.top.y) {
        // Straight up on the screen, although the billboard is further away.
        const z = board.top.z + 0.3;
        const further = (camera.position.z - z) / (camera.position.z - from.z);
        const { x, y } = camera.position;
        uTo.value[i].set(x + (from.x - x) * further, y + (from.y - y) * further + 1.3, z);
      }
      else uTo.value[i].set(from.x, from.y + 24, from.z - 1.5);
    });
  });

  return <primitive object={model.group} dispose={null} />;
}
