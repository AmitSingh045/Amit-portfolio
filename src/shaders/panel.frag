// A screenshot on a hanging plate, or ink when there is none.
uniform sampler2D uImage;
uniform float uInk;
uniform float uReady;
uniform float uWrap; // 1 wrapped in silk, 0 free
uniform vec2 uTilt; // -1 to 1
uniform float uDeep; // most the layers may move, in CSS pixels
uniform vec2 uSize;
uniform float uUnit;
uniform float uTime;
uniform float uFade;
uniform vec3 uNight;
uniform vec3 uSteel;
uniform vec3 uLine;
uniform vec3 uSilk;
uniform vec3 uMist;
uniform vec3 uFlare;

varying vec2 vUv;
varying vec3 vFace;
varying vec3 vNormal;
varying float vDepth;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

// Three planes, told apart by how light their surroundings are: the empty
// background, the cards on it, and what shines on the cards. Read from a very
// small copy, so the step between two planes is wider than a line of text and
// never bends a word.
float plane(vec2 uv) {
  float light = luma(textureLod(uImage, uv, 6.8).rgb);
  return 0.5 * smoothstep(0.03, 0.12, light) + 0.5 * smoothstep(0.12, 0.6, light);
}

vec3 picture(vec2 uv, vec2 pixels) {
  vec2 lean = uTilt * uDeep / pixels;
  vec2 at = uv - lean * (plane(uv) - 0.5);
  at = uv - lean * (plane(at) - 0.5);
  return texture2D(uImage, at, uWrap * 5.0).rgb;
}

// Loose strokes on the left that settle into lines of writing.
vec3 ink(vec2 uv) {
  float settled = smoothstep(0.06, 0.52, uv.x);
  float loose = 1.0 - settled;
  float flow = snoise(vec3(uv * vec2(1.6, 1.1), uTime * 0.07));
  float swirl = snoise(vec3(uv * vec2(3.4, 2.6) + flow, 4.0 + uTime * 0.09));
  float rows = 17.0;
  float y = uv.y + loose * (flow * 0.3 + swirl * 0.12);
  float row = floor(y * rows);
  float part = fract(y * rows) - 0.5;
  float soft = fwidth(y * rows);
  // Letters are small waves with gaps between the words.
  float x = uv.x * 150.0;
  float letter = (sin(x * 1.9 + row * 7.0) * 0.5 + sin(x * 3.1 + row * 3.0) * 0.5) * 0.17 * settled;
  float word = smoothstep(-0.52, -0.4, snoise(vec3(uv.x * 17.0, row * 3.7, 2.0)));
  // Measured across the stroke, not straight up, which keeps it even.
  float slope = (cos(x * 1.9 + row * 7.0) * 0.95 + cos(x * 3.1 + row * 3.0) * 1.55) * 0.17 * settled * 150.0 / rows * uSize.y / uSize.x;
  float width = mix(0.05 + 0.1 * abs(swirl), 0.045, settled);
  float stroke = 1.0 - smoothstep(width, width + soft * 1.4, abs(part - letter) / sqrt(1.0 + slope * slope));
  float end = 0.9 - 0.3 * step(0.8, fract(row * 0.2 + 0.05)) - hash(vec2(row, 3.0)) * 0.06;
  float page = step(1.5, row) * step(row, rows - 4.5);
  stroke *= mix(1.0, word, settled) * mix(1.0, page * (1.0 - smoothstep(end, end + 0.004, uv.x)), settled);

  vec3 color = mix(uNight, uSteel, 0.65 + 0.25 * flow);
  color = mix(color, uSilk, stroke * (0.45 + 0.45 * settled) * smoothstep(0.0, 0.05, uv.x));
  // The title, already dry.
  vec2 title = abs(uv - vec2(0.67, 0.855)) - vec2(0.19, 0.014);
  float bar = 1.0 - smoothstep(0.0, fwidth(uv.y) * 1.5, max(title.x, title.y));
  return mix(color, uFlare, bar);
}

// One layer of the silk it arrives in. Each strand is cut at its own moment
// and pulls back from the cut.
float strands(vec2 p, float turn, float gap, float seed) {
  float c = cos(turn);
  float s = sin(turn);
  vec2 q = vec2(c * p.x + s * p.y, c * p.y - s * p.x);
  q.y += sin(q.x * 0.006 + seed) * 16.0;
  float id = floor(q.y / gap);
  float when = hash(vec2(id, seed)) * 0.72;
  float gone = smoothstep(when, when + 0.28, 1.0 - uWrap);
  float cut = (hash(vec2(seed, id)) - 0.3) * 700.0;
  float left = smoothstep(gone * 900.0 - 60.0, gone * 900.0, abs(q.x - cut) + 0.001);
  float away = abs(fract(q.y / gap) - 0.5) * gap;
  // Far off, strands thinner than a pixel become an even haze.
  float size = max(1.0, max(fwidth(p.x), fwidth(p.y)));
  float line = mix(1.0 - smoothstep(0.5, 0.5 + size, away), 1.4 / gap * 2.0, smoothstep(1.8, 5.0, size));
  return line * left * (1.0 - gone) * step(0.001, uWrap);
}

void main() {
  vec2 pixels = uSize / uUnit;
  vec2 p = vUv * pixels;
  if (min(p.x + pixels.y - p.y, pixels.x - p.x + p.y) < 20.0) discard;

  vec3 color;
  if (vFace.z < 0.5) {
    // The cut edge of the plate, and its plain back.
    float light = 0.35 + 0.65 * max(0.0, normalize(vNormal).y);
    color = mix(uSteel, uSilk, vFace.z < -0.5 ? 0.05 : light * 0.6);
  } else {
    color = uSteel;
    if (uInk > 0.5) color = ink(vUv);
    else if (uReady > 0.5) color = picture(vUv, pixels);
    // A lit rim, so a dark screen still stands out from a dark wall.
    float rim = min(min(p.x, pixels.x - p.x), min(p.y, pixels.y - p.y));
    rim = min(rim, (min(p.x + pixels.y - p.y, pixels.x - p.x + p.y) - 20.0) * 0.7071);
    color = mix(color, uMist, (1.0 - smoothstep(1.0, 2.2, rim)) * 0.75);
    color = mix(color, uLine, uWrap * 0.55);

    float silk = 0.0;
    if (uWrap > 0.001) {
      silk = strands(p, 0.5, 23.0, 1.0) * 0.8 + strands(p, -0.62, 29.0, 2.0) + strands(p, 1.4, 41.0, 3.0) * 0.7;
      silk += strands(p, -0.1, 37.0, 4.0) * 0.6;
    }
    color = mix(color, uSilk, min(silk, 1.0) * 0.85);
    float gleam = pow(max(0.0, dot(normalize(vNormal), normalize(vec3(-0.35, 0.45, 0.8)))), 30.0);
    color += uSilk * gleam * 0.05;
  }

  // Rain and mist between here and there.
  float air = 1.0 - exp(-max(0.0, vDepth - 26.0) * 0.012);
  color = mix(color, mix(uSteel, uLine, 0.5), air);
  gl_FragColor = vec4(mix(uNight, color, uFade), 1.0);
}
