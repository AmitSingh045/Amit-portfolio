uniform vec2 uSize; // CSS pixels
uniform vec2 uDent;
uniform float uTouch;
uniform float uTime;
uniform float uWobble;

varying vec2 vUv;
varying vec3 vFace;
varying vec3 vNormal;

void main() {
  vUv = position.xy + vec2(0.5, 1.0);
  vFace = normal;
  vec3 at = position * vec3(uSize, 7.0);
  // Curved like a sheet held at two corners.
  at.z -= position.x * position.x * 4.0 * 16.0;
  // It gives under the cursor, and rings after a click.
  vec2 gap = (vUv - uDent) * uSize;
  float near = exp(-dot(gap, gap) / 9000.0);
  at.z -= near * uTouch * 9.0;
  at.z += sin(length(gap) * 0.045 - uTime * 17.0) * uWobble * 7.0;
  vec3 bent = normalize(vec3(normal.x + position.x * 0.7 * normal.z, normal.yz));
  vNormal = normalize(mat3(modelViewMatrix) * bent);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.0);
}
