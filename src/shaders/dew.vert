uniform float uTime;
uniform vec3 uDown;

attribute vec3 aPoints;
attribute vec2 aDrop; // size, phase

varying vec2 vUv;
varying float vShow;

void main() {
  vec4 a = point(aPoints.x);
  vec4 b = point(aPoints.z);
  float low = step(dot(a.xyz, uDown), dot(b.xyz, uDown));

  // One life: gather, slide to the lowest part of the thread, let go.
  float life = fract(uTime * (0.028 + aDrop.y * 0.02) + aDrop.y * 7.0);
  float slide = smoothstep(0.1, 0.85, life) * 0.42 + 0.12;
  vec3 at;
  vec3 along;
  float strain;
  curve(aPoints, 0.0, mix(1.0 - slide, slide, low), at, along, strain);

  float fall = max(0.0, life - 0.93) / 0.07;
  float grown = smoothstep(0.0, 0.3, life);
  float size = aDrop.x * grown;
  at += uDown * (size * 0.8 + fall * fall * 3.5);

  vShow = 1.0 - smoothstep(0.6, 1.0, fall);
  vUv = position.xy;
  vec4 view = modelViewMatrix * vec4(at, 1.0);
  // A falling drop stretches a little.
  view.xy += position.xy * size * length(modelViewMatrix[0].xyz) * vec2(1.0 - fall * 0.25, 1.1 + fall * 0.8);
  gl_Position = projectionMatrix * view;
}
