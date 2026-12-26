"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Group,
  LinearFilter,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
} from "three";
import { projects, type ProjectSlug } from "@/data/projects";
import type { Quality } from "@/lib/quality";
import { route } from "@/lib/route";
import { now, stage } from "@/lib/stage";
import { billboard, universe } from "@/lib/universe";
import engraving from "@/shaders/engraving.frag";
import halftone from "@/shaders/halftone.frag";
import ink from "@/shaders/ink.frag";
import vertex from "@/shaders/sky.vert";
import split from "@/shaders/split.frag";
import torn from "@/shaders/torn.glsl";
import head from "@/shaders/universe.glsl";
import { scenery } from "./ProjectCity";
import { rehearse } from "./rehearse";
import { shared } from "./uniforms";

/** Seconds from the first rip to an open page. */
const TEAR = 0.65;
/** Seconds without scrolling or a moving cursor before a shader is built. */
const QUIET = 1.2;

const looks: Record<ProjectSlug, string> = {
  "expense-tracker": engraving,
  "decision-app": split,
  "task-manager": halftone,
  "django-blog": ink,
};

/**
 * The four comic universes. The city is drawn once into a small picture, and
 * the shader of the current project prints that picture over the screen,
 * inside a hole that tears open from the billboard.
 */
export default function Universes({ quality }: { quality: Quality }) {
  const model = useMemo(() => {
    const picture = new WebGLRenderTarget(4, 4, { minFilter: LinearFilter, magFilter: LinearFilter });
    const signal = { value: new Vector3() };
    const common = {
      ...shared,
      uScene: { value: picture.texture },
      uView: { value: new Vector2(1, 1) },
      uBoard: { value: new Vector4(0, 0, 1, 1) },
      uCorners: { value: 0 },
      uSignal: signal,
      uPointer: { value: new Vector3() },
      uRing: { value: new Vector3(0, 0, -1) },
      uScroll: { value: 0 },
    };
    const plane = new PlaneGeometry(2, 2);
    const group = new Group();
    const sheets = projects.map(({ slug }, index) => {
      const material = new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: head + looks[slug] + torn,
        uniforms: { ...common, uTear: { value: 0 } },
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });
      const mesh = new Mesh(plane, material);
      mesh.frustumCulled = false;
      mesh.visible = false;
      return { slug, index, material, mesh, tear: 0, ready: false };
    });
    return { picture, common, plane, group, sheets, camera: new PerspectiveCamera(52, 1, 0.2, 260) };
  }, []);

  useEffect(
    () => () => {
      model.picture.dispose();
      model.plane.dispose();
      model.sheets.forEach(({ material }) => material.dispose());
      Object.assign(universe, { covered: false, tear: 0, board: null });
    },
    [model]
  );

  // Their shaders are long, and the last part of building one holds up the
  // page. That waits for a moment in which nothing moves.
  const { gl, scene, camera: eye } = useThree();
  useEffect(() => {
    let live = true;
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
    const waiting = [...model.sheets];
    /** The one that is needed now, or else the closest once nothing moves. */
    const pick = async () => {
      let scroll = stage.scroll;
      let still = now();
      while (live) {
        const pointed = stage.hover?.closest<HTMLAnchorElement>('a[href^="/projects/"]')?.pathname.split("/").pop();
        const wanted = waiting.find(({ slug }) => slug === (universe.slug ?? pointed));
        if (wanted) return wanted;
        if (stage.scroll !== scroll) still = now();
        scroll = stage.scroll;
        if (now() - Math.max(still, stage.interest.at) > QUIET) {
          return waiting.reduce((a, b) => (Math.abs(b.index - route.current) < Math.abs(a.index - route.current) ? b : a));
        }
        await wait(100);
      }
      return null;
    };
    void (async () => {
      while (waiting.length > 0) {
        const sheet = await pick();
        if (!sheet || !live) return;
        await gl.compileAsync(sheet.mesh, eye, scene);
        if (live) await rehearse(gl, sheet.mesh, eye, () => live);
        if (!live) return;
        waiting.splice(waiting.indexOf(sheet), 1);
        sheet.ready = true;
        model.group.add(sheet.mesh);
        await wait(200);
      }
    })();
    return () => {
      live = false;
    };
  }, [model, gl, scene, eye]);

  const memory = useMemo(() => ({ slug: undefined as ProjectSlug | null | undefined, frame: 0 }), []);

  useFrame(({ gl, size }, frameDelta) => {
    const { sheets, common, camera, picture } = model;
    const { slug } = universe;
    const delta = Math.min(frameDelta, 0.05);

    if (memory.slug !== slug) {
      // Opened straight from its address: there is no city to tear.
      const first = memory.slug === undefined;
      const between = Boolean(memory.slug && slug);
      memory.slug = slug;
      for (const sheet of sheets) {
        if (sheet.slug !== slug) continue;
        sheet.tear = first && sheet.ready ? 1 : 0;
      }
      if (slug) {
        const from = universe.from;
        universe.from = null;
        common.uCorners.value = between || !from ? 1 : 0;
        if (from) common.uBoard.value.set(from.x + from.width / 2, from.y + from.height / 2, from.width, from.height);
        else common.uBoard.value.set(size.width / 2, size.height / 2, size.width * 0.3, size.height * 0.4);
      } else common.uCorners.value = 0;
    }

    const current = sheets.find((sheet) => sheet.slug === slug);
    if (current?.ready) current.tear = Math.min(1, current.tear + delta / TEAR);
    let open: (typeof sheets)[number] | null = null;
    for (const sheet of sheets) {
      if (sheet !== current && sheet.tear > 0) {
        // Stays underneath until the next one covers it, or closes again.
        if (!current) sheet.tear = Math.max(0, sheet.tear - delta / TEAR);
        else if (current.tear === 1) sheet.tear = 0;
      }
      sheet.mesh.visible = sheet.tear > 0;
      sheet.mesh.renderOrder = sheet === current ? 36 : 35;
      sheet.material.uniforms.uTear.value = sheet.tear;
      if (sheet.tear > 0 && (!open || sheet === current)) open = sheet;
    }
    universe.covered = sheets.some(({ tear }) => tear === 1);
    universe.tear = open && !universe.covered ? open.tear : 0;
    universe.board = open?.slug ?? null;
    if (!open) return;

    if (!current) {
      // Closes on the billboard, which moves if the visitor scrolls on.
      const to = billboard(open.slug);
      if (to) common.uBoard.value.set(to.x + to.width / 2, to.y + to.height / 2, to.width, to.height);
      else common.uBoard.value.set(size.width / 2, size.height / 2, 40, 40);
    }

    const { pointer, pulses, scroll } = stage;
    const { uPointer, uRing, uSignal, uView, uScroll } = common;
    uView.value.set(size.width, size.height);
    uScroll.value = scroll;
    uPointer.value.set(
      pointer.x,
      pointer.y,
      MathUtils.damp(uPointer.value.z, pointer.active ? 1 : 0, 5, delta)
    );
    const [a, b, c] = universe.signal;
    uSignal.value.x = MathUtils.damp(uSignal.value.x, a, 4, delta);
    uSignal.value.y = MathUtils.damp(uSignal.value.y, b, 4, delta);
    uSignal.value.z = MathUtils.damp(uSignal.value.z, c, 4, delta);
    const ring = pulses[pulses.length - 1];
    if (universe.struck > (ring?.start ?? -100)) {
      uRing.value.set(size.width / 2, size.height * 0.45, now() - universe.struck);
    } else if (ring) uRing.value.set(ring.x, ring.y - scroll, now() - ring.start);

    // A slow drift over the avenue, a different part of it for each project.
    if (!scenery.current || (memory.frame++ % quality.printEvery !== 0 && open.tear === 1)) return;
    const width = Math.max(4, Math.round(size.width * quality.print));
    const height = Math.max(4, Math.round(size.height * quality.print));
    if (picture.width !== width || picture.height !== height) picture.setSize(width, height);
    const time = shared.uTime.value;
    const leanX = (pointer.x / size.width - 0.5) * uPointer.value.z;
    const leanY = (pointer.y / size.height - 0.5) * uPointer.value.z;
    camera.aspect = size.width / size.height;
    camera.position.set(Math.sin(time * 0.06) * 5 + leanX * 3, -15 - Math.min(12, scroll * 0.012), 34 - open.index * 62 + Math.sin(time * 0.045) * 14);
    camera.rotation.set(-0.12 - leanY * 0.04, Math.sin(time * 0.05) * 0.12 - leanX * 0.08, 0, "YXZ");
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    const fade = shared.uFade.value;
    shared.uFade.value = 1;
    gl.setRenderTarget(picture);
    gl.render(scenery.current, camera);
    gl.setRenderTarget(null);
    shared.uFade.value = fade;
  });

  return <primitive object={model.group} dispose={null} />;
}
