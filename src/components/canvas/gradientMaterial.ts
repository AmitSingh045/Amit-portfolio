import { ShaderMaterial, Vector2, Vector3, Vector4 } from "three";
import vertexShader from "@/shaders/meshGradient.vert";
import fragmentShader from "@/shaders/meshGradient.frag";
import { SLAB_RADIUS } from "@/lib/stackGeometry";
import { palette, shaderParams } from "@/lib/shaderParams";
import { scrollStore } from "@/lib/scrollStore";

/** Raw sRGB, because the shader writes straight to the screen. */
export function rgb(hex: string): Vector3 {
  const n = parseInt(hex.slice(1), 16);
  return new Vector3((n >> 16) & 255, (n >> 8) & 255, n & 255).divideScalar(255);
}

const POINTS = [[0.15, 0.2], [0.8, 0.15], [0.2, 0.85], [0.95, 0.6], [0.5, 0.45], [0.72, 0.85]] as const;
const WARPS = [[0.4, 0.1], [0.6, 0.45], [0.05, 0.6], [0.7, 0.75], [0.35, 0.7], [0.9, 0.9]] as const;

const turn = ([x, y]: readonly [number, number], turns: number) =>
  new Vector2(x - 0.5, y - 0.5).rotateAround(new Vector2(), turns * Math.PI * 2).addScalar(0.5);

export function createGradient(kind: "slab" | "name", seed = 0) {
  const { ink, deep, ember, request, response, bone } = palette;
  const colors =
    kind === "slab"
      ? [rgb(deep), rgb(ink), rgb(deep), rgb(ember), rgb(deep).multiplyScalar(1.25), rgb(request)]
      : // The name is the closing image, so its letters need to stand off the page.
        [rgb(deep).lerp(rgb(response), 0.35), rgb(response), rgb(deep).lerp(rgb(response), 0.15), rgb(deep), rgb(deep).lerp(rgb(response), 0.6), rgb(request)];

  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    defines: kind === "slab" ? { SLAB: "" } : {},
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new Vector2() },
      uProgress: { value: 0 },
      uPoints: { value: POINTS.map((p) => turn(p, seed)) },
      uWarpPoints: { value: WARPS.map((p) => turn(p, seed)) },
      uColors: { value: colors },
      uResponse: { value: rgb(response) },
      uWarp: { value: shaderParams.warp },
      uAccent: { value: shaderParams.accent },
      uGrain: { value: shaderParams.grain },
      uPhase: { value: 0 },
      uAspect: { value: 1 },
      uRim: { value: new Vector4(...rgb(bone).toArray(), SLAB_RADIUS) },
      uInk: { value: rgb(ink) },
      uLight: { value: 0 },
      uDim: { value: 1 },
    },
  });
}

/** Values every gradient shares, written once per frame. */
export function updateGradient(material: ShaderMaterial, time: number, pointer: { x: number; y: number }, phase: number) {
  const { uniforms } = material;
  uniforms.uTime.value = time * shaderParams.speed;
  uniforms.uPointer.value.set(pointer.x, pointer.y);
  uniforms.uProgress.value = scrollStore.page;
  uniforms.uWarp.value = shaderParams.warp;
  uniforms.uAccent.value = shaderParams.accent;
  uniforms.uGrain.value = shaderParams.grain;
  uniforms.uPhase.value = phase;
}
