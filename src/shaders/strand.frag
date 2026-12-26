uniform vec3 uSilk;
uniform vec3 uVolt;

varying float vSide;
varying float vAlong;
varying vec2 vShow;

void main() {
  float edge = 1.0 - smoothstep(0.25, 1.2, abs(vSide));
  float ends = mix(1.0, pow(sin(vAlong * 3.14159), 2.0), vShow.y);
  vec3 color = mix(uSilk, uVolt * 1.2, vShow.y * 0.6);
  gl_FragColor = vec4(color, edge * ends * vShow.x);
}
