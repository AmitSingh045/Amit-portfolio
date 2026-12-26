uniform vec2 uSize;
uniform float uUnit; // one CSS pixel
uniform vec2 uDent;
uniform float uTouch;
uniform float uWobble;
uniform float uTime;

varying vec2 vUv;
varying vec3 vFace;
varying vec3 vNormal;
varying float vDepth;

void main() {
  vUv = position.xy + vec2(0.5, 1.0);
  vFace = normal;
  vec3 at = position * vec3(uSize, 9.0 * uUnit);
  // Curved like a sheet held at two corners.
  at.z -= position.x * position.x * 4.0 * uSize.x * 0.035;
  // It gives under the cursor, and rings after a click.
  vec2 gap = (vUv - uDent) * uSize / uUnit;
  at.z -= exp(-dot(gap, gap) / 12000.0) * uTouch * 12.0 * uUnit;
  at.z += sin(length(gap) * 0.04 - uTime * 17.0) * uWobble * 8.0 * uUnit;
  vec3 bent = normalize(vec3(normal.x + position.x * 0.28 * normal.z, normal.yz));
  vNormal = normalize(mat3(modelViewMatrix) * bent);
  vec4 view = modelViewMatrix * vec4(at, 1.0);
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}
