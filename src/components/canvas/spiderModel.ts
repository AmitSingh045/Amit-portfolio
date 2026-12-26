import {
  BufferAttribute,
  CylinderGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
} from "three";
import lensFragment from "@/shaders/lens.frag";
import lensVertex from "@/shaders/lens.vert";
import metalFragment from "@/shaders/metal.frag";
import metalVertex from "@/shaders/metal.vert";
import poolFragment from "@/shaders/pool.frag";
import poolVertex from "@/shaders/pool.vert";
import strandFragment from "@/shaders/strand.frag";
import strandVertex from "@/shaders/strand.vert";
import { shared } from "./uniforms";

export const STRANDS = 9;
/** Drawn after the hero, its curtain and the panels of the page. */
const ORDER = 50;

/** Built around the y axis from pairs of radius and height. */
const turned = (outline: [number, number][], parts: number) =>
  new LatheGeometry(
    outline.map(([radius, height]) => new Vector2(radius, height)),
    parts
  );

/** The barrel of an old lens: grip, groove, and a lip around the glass. */
const barrel = () =>
  turned(
    [
      [0, -9], [11, -9], [14.2, -6.5], [15.4, -5], [15.4, -0.5], [13.6, 0], [13.6, 1.4], [15, 2],
      [15, 5], [14.2, 7], [12.6, 8.2], [11.4, 7.6], [10.8, 4],
    ],
    48
  );

/** Overlapping plates that narrow towards the spinneret. */
function tail() {
  const outline: [number, number][] = [[0, 1]];
  const plates = 5;
  for (let i = 0; i < plates; i++) {
    const width = (t: number) => 11.6 * Math.pow(Math.sin(Math.PI * (0.2 + 0.78 * t)), 0.8) + 0.6;
    outline.push([width(i / plates), -i * 6], [width((i + 0.86) / plates) + 0.9, -(i + 0.86) * 6]);
  }
  outline.push([1.6, -32], [1.1, -37], [0, -37.5]);
  return turned(outline.reverse(), 28);
}

export function buildSpider() {
  const geometries: BufferGeometry[] = [];
  const materials: ShaderMaterial[] = [];
  const keep = <T extends BufferGeometry>(geometry: T) => (geometries.push(geometry), geometry);
  const paint = (material: ShaderMaterial) => (materials.push(material), material);

  const uniforms = {
    ...shared,
    uLit: { value: 1 },
    uBright: { value: 1 },
    uUnit: { value: 1 },
    uShutter: { value: 1 },
    uGlow: { value: 1 },
    uHeight: { value: 0 },
    uFrom: { value: Array.from({ length: STRANDS }, () => new Vector3()) },
    uTo: { value: Array.from({ length: STRANDS }, () => new Vector3()) },
    uShow: { value: Array.from({ length: STRANDS }, () => new Vector2()) },
  };
  const metal = (grip: number) =>
    paint(
      new ShaderMaterial({
        vertexShader: metalVertex,
        fragmentShader: metalFragment,
        uniforms: { ...uniforms, uGrip: { value: grip } },
        // Sorted with the see-through things, so the curtain stays behind it.
        transparent: true,
      })
    );
  const plain = metal(0);

  const root = new Group();
  const body = new Group();
  const eye = new Group();
  root.add(body);

  const housing = new Mesh(keep(barrel()), metal(1));
  housing.rotation.x = Math.PI / 2;
  const back = new Mesh(keep(tail()), plain);
  back.position.set(0, -11, -3);
  back.rotation.x = 0.1;
  const glass = new Mesh(
    keep(new SphereGeometry(11, 36, 24)),
    paint(
      new ShaderMaterial({ vertexShader: lensVertex, fragmentShader: lensFragment, uniforms, transparent: true })
    )
  );
  eye.position.z = 1.5;
  eye.add(glass);
  body.add(housing, back, eye);

  // Two short feelers under the lens.
  const feeler = keep(new CylinderGeometry(0.7, 1.5, 13, 8).translate(0, 6.5, 0));
  for (const side of [-1, 1]) {
    const mesh = new Mesh(feeler, plain);
    mesh.position.set(side * 5, 12, -4);
    mesh.rotation.set(-0.35, 0, side * 0.22);
    body.add(mesh);
  }

  // Legs: every bone and every joint is one instance. They have a material of
  // their own, because one shared with plain meshes is set up again each draw.
  const limbs = metal(0);
  const bones = new InstancedMesh(keep(new CylinderGeometry(0.55, 1, 1, 10).translate(0, 0.5, 0)), limbs, 16);
  const joints = new InstancedMesh(keep(new SphereGeometry(1, 12, 8)), limbs, 24);
  root.add(bones, joints);

  const pool = new Mesh(
    keep(new PlaneGeometry(2, 2)),
    paint(
      new ShaderMaterial({
        vertexShader: poolVertex,
        fragmentShader: poolFragment,
        uniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      })
    )
  );

  const strip = keep(new InstancedBufferGeometry());
  strip.setAttribute("position", new BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
  strip.setIndex([0, 1, 2, 2, 1, 3]);
  strip.setAttribute("aIndex", new InstancedBufferAttribute(Float32Array.from({ length: STRANDS }, (_, i) => i), 1));
  const strands = new Mesh(
    strip,
    paint(
      new ShaderMaterial({
        vertexShader: strandVertex,
        fragmentShader: strandFragment,
        uniforms,
        defines: { STRANDS },
        transparent: true,
        depthWrite: false,
        side: 2,
      })
    )
  );
  root.add(pool, strands);

  root.traverse((object) => {
    object.frustumCulled = false;
    object.renderOrder = ORDER;
  });
  pool.renderOrder = ORDER - 2;
  strands.renderOrder = ORDER - 1;

  return {
    root,
    body,
    eye,
    bones,
    joints,
    pool,
    uniforms,
    dispose() {
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      bones.dispose();
      joints.dispose();
    },
  };
}
