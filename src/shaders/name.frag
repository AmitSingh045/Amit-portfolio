uniform vec3 uSilk;
uniform vec3 uFlare;
uniform vec3 uVolt;

varying float vSide;
varying float vHead;
varying float vPull;
varying float vAlpha;

void main() {
  if (vHead < 0.0) discard;
  float edge = 1.0 - smoothstep(0.55, 1.5, abs(vSide));
  float tip = exp(-vHead * 26.0) * step(vHead, 0.6);
  vec3 color = mix(uSilk, uFlare, vPull);
  color = mix(color, uVolt * 1.2, tip);
  gl_FragColor = vec4(color, edge * vAlpha * (0.85 + 0.15 * max(tip, vPull)));
}
