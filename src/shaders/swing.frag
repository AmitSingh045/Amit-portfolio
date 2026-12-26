uniform float uTension;
uniform float uShow;
uniform float uTime;
uniform vec3 uSilk;
uniform vec3 uFlare;

varying float vSide;
varying float vAlong;

void main() {
  float edge = 1.0 - smoothstep(0.3, 1.0, abs(vSide));
  // Tension runs up the thread as red.
  float run = 0.5 + 0.5 * sin(vAlong * 26.0 - uTime * 12.0);
  vec3 color = mix(uSilk, uFlare, uTension * (0.35 + 0.45 * run));
  gl_FragColor = vec4(color, edge * uShow);
}
