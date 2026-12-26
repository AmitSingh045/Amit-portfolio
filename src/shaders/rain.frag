uniform float uFade;
uniform vec3 uSilk;

varying float vAlong;
varying float vShow;

void main() {
  float shape = smoothstep(0.0, 0.7, vAlong) * (1.0 - smoothstep(0.9, 1.0, vAlong));
  gl_FragColor = vec4(uSilk, shape * vShow * 0.15 * uFade);
}
