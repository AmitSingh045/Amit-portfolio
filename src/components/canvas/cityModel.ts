import { BoxGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4, ShaderMaterial } from "three";
import noise from "@/shaders/noise.glsl";
import fragment from "@/shaders/city.frag";
import vertex from "@/shaders/city.vert";
import { shared } from "./uniforms";

export const cityMaterial = (wet = false) =>
  new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: noise + fragment,
    uniforms: { ...shared, uWet: { value: wet ? 1 : 0 } },
  });

/** Boxes that stand on the ground, one draw call. Their windows are painted by the shader. */
export function cityBlocks(boxes: Matrix4[], seeds: number[], material: ShaderMaterial): InstancedMesh<BoxGeometry, ShaderMaterial> {
  const geometry = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  geometry.setAttribute("aSeed", new InstancedBufferAttribute(new Float32Array(seeds), 2));
  const mesh = new InstancedMesh(geometry, material, boxes.length);
  boxes.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
  mesh.frustumCulled = false;
  return mesh;
}
