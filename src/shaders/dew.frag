uniform float uFade;
uniform vec3 uSteel;
uniform vec3 uLine;
uniform vec3 uSilk;
uniform vec3 uVolt;
uniform vec3 uFlare;

varying vec2 vUv;
varying float vShow;

void main() {
  float r = length(vUv);
  float soft = fwidth(r);
  float mask = 1.0 - smoothstep(1.0 - soft * 1.5, 1.0, r);
  if (mask < 0.01) discard;

  // A drop is a small lens, so the world stands on its head inside it:
  // the lit city above, the dark sky below.
  float bend = sqrt(max(0.0, 1.0 - r * r));
  vec2 seen = -vUv * (1.4 - bend * 0.6);
  vec3 color = mix(uLine * 1.7, uSteel, smoothstep(-0.5, 0.5, seen.y));
  float city = smoothstep(0.15, -0.55, seen.y) * smoothstep(1.35, 0.3, r + 0.35);
  color += mix(uVolt, uFlare, smoothstep(-0.7, 0.7, seen.x)) * city * 0.75;
  color += uSilk * pow(1.0 - bend, 2.2) * 0.7;

  float spark = 1.0 - smoothstep(0.0, 0.3, length(vUv - vec2(-0.32, 0.42)));
  color += uSilk * spark * 1.3;
  float bounce = 1.0 - smoothstep(0.0, 0.5, length(vUv - vec2(0.3, -0.5)));
  color += uSilk * bounce * 0.45;

  gl_FragColor = vec4(color, mask * vShow * uFade * 0.94);
}
