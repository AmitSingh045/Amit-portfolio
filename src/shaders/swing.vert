uniform vec3 uFrom;
uniform vec3 uTo;
uniform float uReach;
uniform float uTension;
uniform float uTime;
uniform vec2 uResolution;
uniform float uPixel;

varying float vSide;
varying float vAlong;

vec4 place(float t) {
  vec3 tip = mix(uFrom, uTo, uReach);
  vec3 at = mix(uFrom, tip, t);
  // Loose it hangs and whips, tight it only hums.
  float slack = 1.0 - uTension;
  float belly = sin(t * 3.14159);
  at.y -= belly * slack * 5.0;
  at.x += sin(t * 9.0 - uTime * 14.0) * belly * (slack * uReach * 0.5 + 0.03);
  return projectionMatrix * viewMatrix * vec4(at, 1.0);
}

void main() {
  vec4 clip = place(position.x);
  vec4 next = place(position.x + 0.02);
  vec2 along = normalize((next.xy / next.w - clip.xy / clip.w) * uResolution + vec2(1e-5));
  float reach = mix(2.6, 1.3, position.x) * uPixel;
  clip.xy += vec2(-along.y, along.x) * position.y * reach / uResolution * 2.0 * clip.w;
  vSide = position.y;
  vAlong = position.x;
  gl_Position = clip;
}
