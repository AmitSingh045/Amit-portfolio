uniform float uTime;
uniform float uFade;
uniform float uHorizon;
uniform float uAspect;
uniform vec3 uNight;
uniform vec3 uSteel;
uniform vec3 uLine;
uniform vec3 uVolt;
uniform vec3 uBlood;

varying vec2 vScreen;

void main() {
  float height = vScreen.y - uHorizon;
  vec2 p = vec2(vScreen.x * uAspect, vScreen.y * 1.6 - uHorizon);

  // Cloud, pushed out of shape by a second layer of cloud.
  float warp = snoise(vec3(p * 0.45, uTime * 0.02));
  float cloud = snoise(vec3(p * vec2(0.55, 0.9) + warp * 0.75 + vec2(uTime * 0.012, 0.0), 3.0 + uTime * 0.016));
  float fine = snoise(vec3(p * vec2(1.5, 2.4) - warp, 9.0 + uTime * 0.03));
  float fog = 0.5 + 0.38 * cloud + 0.12 * fine;

  float glow = exp(-abs(height) * 2.3);
  vec3 color = mix(uNight, uSteel, fog * 0.55);
  color = mix(color, uLine, glow * fog * 0.95);
  // The city lights the underside of the cloud, blue one side, red the other.
  float side = smoothstep(-0.75, 0.95, vScreen.x + warp * 0.35);
  color += mix(uVolt * 0.1, uBlood * 0.12, side) * glow * fog * 1.3;

  color = mix(uNight, color, uFade);
  color += (interleavedGradientNoise(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(color, 1.0);
}
