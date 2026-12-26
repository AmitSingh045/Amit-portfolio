uniform float uFade;
uniform vec3 uVolt;
uniform vec3 uSilk;
varying vec2 vUv;
varying float vShow;

void main() {
  float r = length(vUv);
  float glow = pow(max(0.0, 1.0 - r), 3.0);
  float core = 1.0 - smoothstep(0.07, 0.14, r);
  gl_FragColor = vec4(uVolt * glow * 0.75 + uSilk * core * 0.9, 1.0) * vShow * uFade;
}
