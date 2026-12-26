// What waits in the dark around the words: old webs and printed marks, seen
// only where a pulse is passing or the cursor is close.
#define PULSES 4

uniform vec2 uView;
uniform vec4 uChapter; // top and bottom on the screen, right edge of the words, columns
uniform vec3 uPulses[PULSES]; // place on the screen from the top left, age
uniform vec3 uTorch; // the cursor, and its strength
uniform float uTime;
uniform vec3 uSilk;
uniform vec3 uVolt;
uniform vec3 uFlare;

varying vec2 vScreen;

float line(float distance, float width) {
  return 1.0 - smoothstep(width * 0.5, width * 0.5 + 1.0, abs(distance));
}

float web(vec2 p, float spokes, float gap, float turn) {
  float r = length(p);
  float angle = atan(p.y, p.x) + turn;
  float part = 6.2831853 / spokes;
  float cell = floor(angle / part);
  float middle = angle - (cell + 0.5) * part;
  float spoke = (part * 0.5 - abs(middle)) * r;
  // Rings hang inwards between the spokes, each cell a little different.
  float wear = sin(cell * 12.9898) * 7.0;
  float bow = r * (1.0 + 0.16 * cos(middle / part * 3.14159)) + wear;
  float ring = abs(fract(bow / gap) - 0.5) * gap;
  float broken = step(-0.72, sin(cell * 4.1 + floor(bow / gap) * 7.3));
  return max(line(spoke, 1.1), line(gap * 0.5 - ring, 0.9) * broken * 0.75) * smoothstep(20.0, 60.0, r);
}

float dots(vec2 p, vec2 center, float size) {
  float shade = 1.0 - smoothstep(0.0, size, distance(p, center));
  vec2 q = mat2(0.7071, -0.7071, 0.7071, 0.7071) * p / 11.0;
  float r = length(fract(q) - 0.5);
  float drop = sqrt(shade) * 0.5;
  return (1.0 - smoothstep(drop - 0.08, drop + 0.08, r)) * step(0.02, shade);
}

// Speed lines, as printed around a moment that matters.
float burst(vec2 p, float inner, float outer) {
  float r = length(p);
  float angle = atan(p.y, p.x) / 6.2831853 * 72.0;
  float id = floor(angle);
  float start = inner + 60.0 * fract(sin(id * 78.233) * 43758.5);
  float along = (r - start) / (outer - start);
  float width = 0.17 * (1.0 - along) * smoothstep(0.0, 0.25, along) * step(0.0, along) * step(along, 1.0);
  return smoothstep(width, width - 0.06, abs(fract(angle) - 0.5)) * step(0.01, width);
}

void main() {
  vec2 screen = vec2(vScreen.x * 0.5 + 0.5, 0.5 - vScreen.y * 0.5) * uView;
  vec2 p = vec2(screen.x, screen.y - uChapter.x);
  float tall = uChapter.y - uChapter.x;
  if (p.y < 0.0 || p.y > tall) discard;

  float seen = uTorch.z * 0.5 * smoothstep(210.0, 0.0, distance(screen, uTorch.xy));
  float ring = 0.0;
  for (int i = 0; i < PULSES; i++) {
    float age = uPulses[i].z;
    float gap = age * 620.0 - distance(screen, uPulses[i].xy);
    float fade = exp(-age * 1.25) * step(0.0, age);
    ring += exp(-gap * gap * 0.004) * fade;
    seen += smoothstep(-10.0, 30.0, gap) * exp(-max(gap, 0.0) * 0.0042) * fade;
  }
  seen = min(seen, 1.0);
  if (seen + ring < 0.004) discard;

  // Layers at different depths, moved a little by the cursor.
  vec2 lean = (uTorch.xy / uView - 0.5) * uTorch.z;
  float silk = web(p - vec2(uView.x * 0.93, tall * 0.08) - lean * 14.0, 17.0, 47.0, 0.2);
  silk = max(silk, web(p - vec2(uView.x * 0.04, tall * 1.02) - lean * 26.0, 13.0, 61.0, 0.0) * 0.8);
  float ink = dots(p - lean * 8.0, vec2(uView.x * 0.55, tall * 0.98), min(uView.x * 0.3, 380.0));
  ink = max(ink, dots(p - lean * 8.0, vec2(uView.x * 0.99, tall * 0.62), min(uView.x * 0.24, 300.0)));
  float shout = burst(p - vec2(uView.x * 0.66, tall * 0.2) - lean * 18.0, 90.0, 330.0);

  vec3 color = uSilk * silk * 0.6 + uFlare * ink * 0.42 + uSilk * shout * 0.3;
  color = mix(color, uVolt * max(max(silk, ink * 0.5), shout * 0.6), 0.35);
  // Kept low behind the words.
  float words = 1.0 - 0.72 * smoothstep(uChapter.z + 60.0, uChapter.z - 40.0, screen.x);
  color *= seen * words;
  color += uVolt * ring * 0.2 * words;

  float edges = smoothstep(0.0, 160.0, p.y) * smoothstep(0.0, 160.0, tall - p.y);
  // Light only: added to the night, never covering it.
  gl_FragColor = vec4(color * edges, 0.0);
}
