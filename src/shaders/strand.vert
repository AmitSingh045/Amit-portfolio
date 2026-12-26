// Straight threads in CSS pixels: the one it hangs on, and one under each foot.
uniform vec3 uFrom[STRANDS];
uniform vec3 uTo[STRANDS];
uniform vec2 uShow[STRANDS]; // strength, and 1 to fade both ends
uniform vec2 uResolution;
uniform float uPixel;

attribute float aIndex;

varying float vSide;
varying float vAlong;
varying vec2 vShow;

void main() {
  int i = int(aIndex + 0.5);
  vec4 from = projectionMatrix * modelViewMatrix * vec4(uFrom[i], 1.0);
  vec4 to = projectionMatrix * modelViewMatrix * vec4(uTo[i], 1.0);
  vec2 along = normalize((to.xy / to.w - from.xy / from.w) * uResolution + vec2(1e-5));
  vec4 clip = mix(from, to, position.x);
  float reach = 1.8 * uPixel;
  clip.xy += vec2(-along.y, along.x) * position.y * reach / uResolution * 2.0 * clip.w;
  vSide = position.y * 1.8;
  vAlong = position.x;
  vShow = uShow[i];
  gl_Position = clip;
}
