uniform float uTime;
uniform float uFade;
uniform float uWet; // 1 for its reflection in the street
uniform vec3 uNight;
uniform vec3 uSteel;
uniform vec3 uLine;
uniform vec3 uSilk;
uniform vec3 uVolt;
uniform vec3 uFlare;
uniform vec3 uBlood;

varying vec3 vWorld;
varying vec3 vFace;
varying vec3 vBox;
varying vec3 vSize;
varying vec2 vSeed;
varying float vDepth;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  float up = step(0.5, vFace.y);
  float across = abs(vFace.x) > 0.5 ? vBox.z : vBox.x;
  float fromTop = vSize.y - vBox.y;
  // Water drags the picture sideways, more the further it reaches down.
  across += uWet * (sin(vBox.y * 1.7 - uTime * 1.3) * 0.12 + sin(vBox.y * 0.6 + uTime * 0.7) * 0.2);

  // Walls darken with height, and catch the street light at the bottom.
  float street = exp(-vBox.y * 0.42);
  vec3 color = mix(uNight * 0.75, uSteel, 0.35 + 0.65 * abs(vFace.x));
  color += mix(uLine, mix(uVolt, uFlare, step(0.62, vSeed.x)) * 0.5, 0.3) * street * 0.55;
  color = mix(color, mix(uSteel, uLine, 0.35), up);

  // A wet rim along the roof.
  float rim = up > 0.5 ? 0.0 : 1.0 - smoothstep(0.0, 0.05 + vDepth * 0.0022, fromTop);
  color += uLine * rim * 0.9;

  // Windows. Beyond a few pixels each they blend into an even glow, which
  // stops them from flickering when the camera moves.
  vec2 cell = vec2(across / 0.42, vBox.y / 0.58);
  vec2 id = floor(cell);
  vec2 part = fract(cell);
  float size = max(fwidth(cell.x), fwidth(cell.y));
  float sharp = 1.0 - smoothstep(0.35, 1.0, size);
  vec2 soft = vec2(size) * 0.6 + 0.02;
  vec2 box = smoothstep(vec2(0.2) - soft, vec2(0.2) + soft, part) * (1.0 - smoothstep(vec2(0.74) - soft, vec2(0.74) + soft, part));
  // On wet ground a lit window turns into an upright streak.
  box.y = mix(box.y, 0.55, uWet);
  float roll = hash(id + vSeed * 91.0 + vFace.x * 17.0);
  float floorLit = step(0.86, hash(vec2(id.y, vSeed.y * 53.0)));
  float share = 0.06 + vSeed.y * 0.13 + floorLit * 0.4;
  float lit = step(1.0 - share, roll);
  float blink = step(0.993, hash(id + floor(uTime * 0.25 + roll * 9.0)));
  lit = abs(lit - blink * 0.8);
  // Up close: piers and floors in the wall, glass that is never quite black,
  // a bar across each window and blinds at different heights.
  float near = 1.0 - smoothstep(0.03, 0.12, size);
  float wall = (1.0 - up) * near * (1.0 - uWet);
  float pier = step(3.5, mod(id.x + floor(vSeed.x * 4.0), 5.0));
  lit *= mix(1.0, 1.0 - pier, near);
  color += uLine * wall * (smoothstep(0.86, 0.9, part.y) * 0.16 + pier * 0.12);
  color += uLine * wall * (1.0 - pier) * box.x * box.y * (0.2 + 0.25 * roll);
  float bar = 1.0 - smoothstep(0.02, 0.02 + soft.x, abs(part.x - 0.47)) * 1.0;
  float blind = step(0.74 - 0.5 * fract(roll * 53.0), part.y) * step(0.4, fract(roll * 29.0));
  float inside = (1.0 - bar * 0.8) * (1.0 - blind * 0.72) * (0.35 + 0.65 * part.y) * 0.72;
  lit *= mix(1.0, inside, near);
  float window = mix(share * 0.3, lit * box.x * box.y, sharp) * (1.0 - up) * step(0.5, fromTop);
  float kind = hash(id.yx + vSeed * 13.0);
  vec3 lamp = mix(uSilk, uVolt, step(0.9, kind) * 0.7);
  lamp *= 0.62 + 0.3 * fract(roll * 71.0);
  lamp = mix(lamp, uFlare, step(kind, 0.05) * 0.85);
  color += lamp * window * (0.6 + 0.6 * fract(roll * 37.0));

  // Fog lies in the streets and drifts between the towers.
  float drift = snoise(vec3(vWorld.xz * 0.035 + vec2(uTime * 0.05, 0.0), uTime * 0.03));
  float low = exp(-max(0.0, vWorld.y + 40.0) * (0.17 - drift * 0.04));
  float far = 1.0 - exp(-max(0.0, vDepth - 38.0) * 0.0135);
  float fog = clamp(far + low * (0.3 + 0.24 * drift), 0.0, 1.0);
  float side = smoothstep(-55.0, 60.0, vWorld.x);
  vec3 air = mix(uSteel, uLine, 0.42) + mix(uVolt * 0.05, uBlood * 0.065, side);
  color = mix(color, air, fog);

  color = mix(uNight, color, uFade);
  gl_FragColor = vec4(color, 1.0);
}
