// Asphalt with water on it. Where it is wet it lets the city below through,
// which is the same city upside down.
uniform float uTime;
uniform float uFade;
uniform vec3 uNight;
uniform vec3 uSteel;
uniform vec3 uLine;
uniform vec3 uSilk;
uniform vec3 uVolt;
uniform vec3 uBlood;

varying vec3 vWorld;
varying float vDepth;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// Rings where drops land, one at a time in each cell.
float drops(vec2 p) {
  vec2 id = floor(p);
  float turn = uTime * 0.9 + hash(id) * 7.0;
  float age = fract(turn);
  vec2 middle = 0.3 + 0.4 * vec2(hash(id + floor(turn)), hash(id.yx - floor(turn)));
  float r = distance(fract(p), middle);
  return smoothstep(0.05, 0.0, abs(r - age * 0.3)) * (1.0 - age) * (1.0 - age);
}

void main() {
  float pool = 0.5 + 0.5 * snoise(vec3(vWorld.xz * vec2(0.09, 0.035), 4.0));
  float grain = snoise(vec3(vWorld.xz * vec2(1.4, 0.5), 1.0));
  float grazing = 1.0 - abs(normalize(cameraPosition - vWorld).y);
  float wet = clamp(0.32 + 0.42 * smoothstep(0.25, 0.75, pool) + 0.3 * pow(grazing, 5.0) + grain * 0.04, 0.0, 0.92);

  vec3 color = mix(uNight, uSteel, 0.55 + 0.2 * grain);
  // Two worn lines down the avenue.
  float lane = smoothstep(0.16, 0.08, abs(abs(vWorld.x) - 5.2)) * step(0.4, fract(vWorld.z * 0.09));
  color = mix(color, uLine * 1.6, lane * (0.6 + 0.3 * grain));
  float close = 1.0 - smoothstep(18.0, 60.0, vDepth);
  float ring = close > 0.0 ? drops(vWorld.xz * 0.9) + drops(vWorld.xz * 0.6 + 7.3) : 0.0;
  color += uSilk * ring * close * 0.35;

  float fog = 1.0 - exp(-max(0.0, vDepth - 38.0) * 0.0135);
  float side = smoothstep(-55.0, 60.0, vWorld.x);
  vec3 air = mix(uSteel, uLine, 0.42) + mix(uVolt * 0.05, uBlood * 0.065, side);
  color = mix(color, air, fog);
  float cover = mix(1.0 - wet, 1.0, fog * 0.8);
  gl_FragColor = vec4(mix(uNight, color, uFade), mix(1.0, cover, uFade));
}
